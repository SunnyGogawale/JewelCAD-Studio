/**
 * JewelCAD Studio
 * File: web/src/components/layout/MobileDrawer.jsx
 *
 * Phase 2 — Centralized Mobile Drawer Integration
 *
 * Navigation ownership:
 * - MobileDrawer owns automatic drawer closing.
 * - Sidebar owns navigation item presentation.
 * - External onNavigate callbacks own navigation when supplied.
 * - A callback returning false rejects the requested action.
 *
 * Compatibility:
 * - Known previous public exports are preserved.
 * - Existing registered routes remain authoritative.
 * - Exact previous source compatibility and runtime behavior
 *   require local verification.
 */

import { memo, useCallback, useEffect, useId, useMemo, useRef } from "react";

import { Box, Drawer, SwipeableDrawer, useMediaQuery } from "@mui/material";

import { useTheme } from "@mui/material/styles";

import { useLocation, useNavigate } from "react-router-dom";

import {
  MobileSidebar,
  resolveSidebarDimensions,
  normalizeSidebarNavigation,
  getAvailableSidebarItems,
} from "./Sidebar.jsx";

import {
  DEFAULT_REGISTERED_PATHS,
  SIDEBAR_NAVIGATION_GROUPS,
  normalizeNavigationPath,
  createRegisteredPathSet,
  isRegisteredNavigationPath,
  getNavigationFeatureFlags,
} from "../../config/navigationConfig.js";

/* =========================================================
 * 1. Public constants
 * ======================================================= */

export const MOBILE_DRAWER_VERSION = "2.0.0";

export const MOBILE_DRAWER_VARIANTS = Object.freeze({
  STANDARD: "standard",
  SWIPEABLE: "swipeable",
});

export const MOBILE_DRAWER_ANCHORS = Object.freeze({
  LEFT: "left",
  RIGHT: "right",
  AUTO: "auto",
});

export const MOBILE_DRAWER_CLOSE_REASONS = Object.freeze({
  BACKDROP_CLICK: "backdropClick",
  ESCAPE_KEY_DOWN: "escapeKeyDown",
  NAVIGATION: "navigation",
  ROUTE_CHANGE: "routeChange",
  BREAKPOINT_CHANGE: "breakpointChange",
  CLOSE_BUTTON: "closeButton",
  SWIPE: "swipe",
  PROGRAMMATIC: "programmatic",
});

export const MOBILE_DRAWER_OPEN_REASONS = Object.freeze({
  SWIPE: "swipe",
  PROGRAMMATIC: "programmatic",
});

export const MOBILE_DRAWER_IDS = Object.freeze({
  root: "jewelcad-mobile-sidebar",
  paper: "jewelcad-mobile-drawer-paper",
  navigation: "jewelcad-mobile-drawer-navigation",
});

export const MOBILE_DRAWER_TEST_IDS = Object.freeze({
  root: "app-layout-mobile-drawer",
  paper: "mobile-drawer-paper",
  content: "mobile-drawer-content",
  sidebar: "mobile-drawer-sidebar",
});

export const MOBILE_DRAWER_DEFAULTS = Object.freeze({
  open: false,

  variant: MOBILE_DRAWER_VARIANTS.SWIPEABLE,

  anchor: MOBILE_DRAWER_ANCHORS.AUTO,

  width: 300,

  minimumWidth: 240,

  maximumWidth: 420,

  viewportMargin: 24,

  desktopBreakpoint: "md",

  closeOnNavigation: true,

  closeOnRouteChange: true,

  closeOnDesktop: true,

  closeOnBackdrop: true,

  closeOnEscape: true,

  enableSwipe: true,

  enableSwipeToOpen: false,

  enableDiscovery: false,

  keepMounted: false,

  restoreFocus: true,

  autoFocus: true,

  enforceFocus: true,

  lockScroll: true,

  swipeAreaWidth: 20,

  hysteresis: 0.52,

  minFlingVelocity: 450,

  enterDuration: 225,

  exitDuration: 195,

  showUnavailableModules: true,

  showBrand: true,

  showFooter: true,

  showVersion: true,

  showGroupLabels: true,

  enforceFeatureFlags: true,

  enforceRoles: false,

  ariaLabel: "Mobile application navigation",
});

const EMPTY_OBJECT = Object.freeze({});

const EMPTY_ARRAY = Object.freeze([]);

export const MOBILE_DRAWER_DEFAULT_REGISTERED_PATHS = DEFAULT_REGISTERED_PATHS;

export const MOBILE_DRAWER_NAVIGATION_GROUPS = SIDEBAR_NAVIGATION_GROUPS;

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

function nonNegativeNumber(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : fallback;
}

function booleanValue(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function mergeSx(...values) {
  return values
    .flat(Infinity)
    .filter(
      (value) => value !== null && value !== undefined && value !== false,
    );
}

/* =========================================================
 * 3. Variant and anchor normalization
 * ======================================================= */

export function normalizeMobileDrawerVariant(value) {
  return Object.values(MOBILE_DRAWER_VARIANTS).includes(value)
    ? value
    : MOBILE_DRAWER_DEFAULTS.variant;
}

export function resolveMobileDrawerAnchor(
  anchor = MOBILE_DRAWER_ANCHORS.AUTO,
  direction = "ltr",
) {
  if (anchor === MOBILE_DRAWER_ANCHORS.LEFT) {
    return MOBILE_DRAWER_ANCHORS.LEFT;
  }

  if (anchor === MOBILE_DRAWER_ANCHORS.RIGHT) {
    return MOBILE_DRAWER_ANCHORS.RIGHT;
  }

  return direction === "rtl"
    ? MOBILE_DRAWER_ANCHORS.RIGHT
    : MOBILE_DRAWER_ANCHORS.LEFT;
}

/**
 * Material UI internally mirrors horizontal drawer anchors
 * when the theme direction is RTL.
 *
 * Convert the desired physical anchor to the corresponding
 * Material UI anchor to avoid double RTL mirroring.
 */

export function resolveMobileDrawerMuiAnchor(
  physicalAnchor,
  direction = "ltr",
) {
  if (direction !== "rtl") {
    return physicalAnchor;
  }

  return physicalAnchor === "right" ? "left" : "right";
}

export function normalizeMobileDrawerBreakpoint(breakpoint, theme) {
  const keys = theme?.breakpoints?.keys ?? ["xs", "sm", "md", "lg", "xl"];

  return keys.includes(breakpoint)
    ? breakpoint
    : MOBILE_DRAWER_DEFAULTS.desktopBreakpoint;
}

/* =========================================================
 * 4. Centralized navigation compatibility
 * ======================================================= */

export const normalizeHeaderPath = normalizeNavigationPath;

export const isRegisteredHeaderPath = isRegisteredNavigationPath;

export { createRegisteredPathSet };

export function createMobileDrawerRegisteredPaths(
  registeredPaths = MOBILE_DRAWER_DEFAULT_REGISTERED_PATHS,
) {
  return createRegisteredPathSet(registeredPaths);
}

export function validateMobileDrawerNavigation(
  path,
  registeredPaths = MOBILE_DRAWER_DEFAULT_REGISTERED_PATHS,
) {
  const normalized = normalizeNavigationPath(path);

  const registered =
    normalized !== null &&
    isRegisteredNavigationPath(normalized, registeredPaths);

  return Object.freeze({
    valid: registered,

    path: normalized,

    registered,

    reason: !normalized
      ? "Invalid navigation path"
      : !registered
        ? "Navigation route is not registered"
        : null,
  });
}

/* =========================================================
 * 5. Normalize drawer options
 * ======================================================= */

export function normalizeMobileDrawerOptions(options = EMPTY_OBJECT) {
  const source = isObject(options) ? options : EMPTY_OBJECT;

  const minimumWidth = positiveNumber(
    source.minimumWidth,
    MOBILE_DRAWER_DEFAULTS.minimumWidth,
  );

  const closeOnBackdrop =
    source.closeOnBackdropClick ?? source.closeOnBackdrop;

  const closeOnEscape = source.closeOnEscapeKeyDown ?? source.closeOnEscape;

  const maximumWidth = Math.max(
    minimumWidth,
    positiveNumber(source.maximumWidth, MOBILE_DRAWER_DEFAULTS.maximumWidth),
  );

  const width = clamp(
    positiveNumber(source.width, MOBILE_DRAWER_DEFAULTS.width),
    minimumWidth,
    maximumWidth,
  );

  const booleanOptions = [
    "open",
    "closeOnNavigation",
    "closeOnRouteChange",
    "closeOnDesktop",
    "enableSwipe",
    "enableSwipeToOpen",
    "enableDiscovery",
    "keepMounted",
    "restoreFocus",
    "autoFocus",
    "enforceFocus",
    "lockScroll",
    "showUnavailableModules",
    "showBrand",
    "showFooter",
    "showVersion",
    "showGroupLabels",
    "enforceFeatureFlags",
    "enforceRoles",
  ];

  const result = {
    ...MOBILE_DRAWER_DEFAULTS,
    ...source,

    variant: normalizeMobileDrawerVariant(source.variant),

    anchor: Object.values(MOBILE_DRAWER_ANCHORS).includes(source.anchor)
      ? source.anchor
      : MOBILE_DRAWER_DEFAULTS.anchor,

    width,

    minimumWidth,

    maximumWidth,

    closeOnBackdrop: booleanValue(
      closeOnBackdrop,
      MOBILE_DRAWER_DEFAULTS.closeOnBackdrop,
    ),

    closeOnEscape: booleanValue(
      closeOnEscape,
      MOBILE_DRAWER_DEFAULTS.closeOnEscape,
    ),

    viewportMargin: nonNegativeNumber(
      source.viewportMargin,
      MOBILE_DRAWER_DEFAULTS.viewportMargin,
    ),

    swipeAreaWidth: positiveNumber(
      source.swipeAreaWidth,
      MOBILE_DRAWER_DEFAULTS.swipeAreaWidth,
    ),

    hysteresis: clamp(
      nonNegativeNumber(source.hysteresis, MOBILE_DRAWER_DEFAULTS.hysteresis),
      0,
      1,
    ),

    minFlingVelocity: positiveNumber(
      source.minFlingVelocity,
      MOBILE_DRAWER_DEFAULTS.minFlingVelocity,
    ),

    enterDuration: nonNegativeNumber(
      source.enterDuration,
      MOBILE_DRAWER_DEFAULTS.enterDuration,
    ),

    exitDuration: nonNegativeNumber(
      source.exitDuration,
      MOBILE_DRAWER_DEFAULTS.exitDuration,
    ),

    disabled: source.disabled === true,
  };

  for (const key of booleanOptions) {
    result[key] = booleanValue(source[key], MOBILE_DRAWER_DEFAULTS[key]);
  }

  return Object.freeze(result);
}

/* =========================================================
 * 6. Centralized dimensions
 * ======================================================= */

export function resolveMobileDrawerDimensions(theme, overrides = EMPTY_OBJECT) {
  const layout = theme?.jewelcad?.layout ?? EMPTY_OBJECT;

  const sidebarDimensions = resolveSidebarDimensions(theme, overrides);

  const minimumWidth = positiveNumber(
    overrides.minimumWidth,
    MOBILE_DRAWER_DEFAULTS.minimumWidth,
  );

  const maximumWidth = Math.max(
    minimumWidth,
    positiveNumber(overrides.maximumWidth, MOBILE_DRAWER_DEFAULTS.maximumWidth),
  );

  const width = clamp(
    positiveNumber(
      overrides.width,
      positiveNumber(layout.mobileDrawerWidth, sidebarDimensions.mobileWidth),
    ),
    minimumWidth,
    maximumWidth,
  );

  const viewportMargin = nonNegativeNumber(
    overrides.viewportMargin,
    MOBILE_DRAWER_DEFAULTS.viewportMargin,
  );

  return Object.freeze({
    width,

    minimumWidth,

    maximumWidth,

    viewportMargin,

    maxViewportWidth: `max(0px, calc(100vw - ${viewportMargin}px))`,

    headerHeight: sidebarDimensions.mobileHeaderHeight,

    minimumTouchTarget: Math.max(44, sidebarDimensions.minimumTouchTarget),

    iconSize: sidebarDimensions.iconSize,
  });
}

/* =========================================================
 * 7. Transition configuration
 * ======================================================= */

export function resolveMobileDrawerTransition(theme, options = EMPTY_OBJECT) {
  const reducedMotion =
    options.reducedMotion === true ||
    theme?.jewelcad?.metadata?.reducedMotion === true ||
    theme?.jewelcad?.reducedMotion === true;

  return Object.freeze({
    enter: reducedMotion
      ? 0
      : nonNegativeNumber(
          options.enterDuration,
          theme?.transitions?.duration?.enteringScreen ??
            MOBILE_DRAWER_DEFAULTS.enterDuration,
        ),

    exit: reducedMotion
      ? 0
      : nonNegativeNumber(
          options.exitDuration,
          theme?.transitions?.duration?.leavingScreen ??
            MOBILE_DRAWER_DEFAULTS.exitDuration,
        ),
  });
}

/* =========================================================
 * 8. Swipe configuration
 * ======================================================= */

export function resolveMobileDrawerSwipeConfiguration(options = EMPTY_OBJECT) {
  const normalized = normalizeMobileDrawerOptions(options);

  const enabled =
    normalized.variant === MOBILE_DRAWER_VARIANTS.SWIPEABLE &&
    normalized.enableSwipe &&
    options.reducedMotion !== true &&
    options.isDesktop !== true &&
    !normalized.disabled;

  return Object.freeze({
    enabled,

    disableSwipeToOpen: !enabled || !normalized.enableSwipeToOpen,

    disableDiscovery: !enabled || !normalized.enableDiscovery,

    disableBackdropTransition: options.reducedMotion === true,

    swipeAreaWidth: normalized.swipeAreaWidth,

    hysteresis: normalized.hysteresis,

    minFlingVelocity: normalized.minFlingVelocity,
  });
}

/* =========================================================
 * 9. Close reason validation
 * ======================================================= */

export function canCloseMobileDrawer(reason, options = EMPTY_OBJECT) {
  switch (reason) {
    case MOBILE_DRAWER_CLOSE_REASONS.BACKDROP_CLICK:
      return (
        (options.closeOnBackdropClick ?? options.closeOnBackdrop) !== false
      );

    case MOBILE_DRAWER_CLOSE_REASONS.ESCAPE_KEY_DOWN:
      return (options.closeOnEscapeKeyDown ?? options.closeOnEscape) !== false;

    case MOBILE_DRAWER_CLOSE_REASONS.NAVIGATION:
      return options.closeOnNavigation !== false;

    case MOBILE_DRAWER_CLOSE_REASONS.ROUTE_CHANGE:
      return options.closeOnRouteChange !== false;

    case MOBILE_DRAWER_CLOSE_REASONS.BREAKPOINT_CHANGE:
      return options.closeOnDesktop !== false;

    case MOBILE_DRAWER_CLOSE_REASONS.SWIPE:
      return options.enableSwipe !== false;

    case MOBILE_DRAWER_CLOSE_REASONS.CLOSE_BUTTON:
    case MOBILE_DRAWER_CLOSE_REASONS.PROGRAMMATIC:
      return true;

    default:
      return false;
  }
}

/* =========================================================
 * 10. Drawer visibility
 * ======================================================= */

export function resolveMobileDrawerVisibility(options = EMPTY_OBJECT) {
  const disabled = options.disabled === true;

  const desktopBlocked =
    options.isDesktop === true && options.closeOnDesktop !== false;

  return Object.freeze({
    visible: !disabled && !desktopBlocked,

    open: options.open === true && !disabled && !desktopBlocked,

    disabled,

    desktopBlocked,

    shouldClose: options.open === true && (disabled || desktopBlocked),
  });
}

/* =========================================================
 * 11. Centralized drawer styles
 * ======================================================= */

export function createMobileDrawerStyles(theme, options = EMPTY_OBJECT) {
  const dimensions =
    options.dimensions ?? resolveMobileDrawerDimensions(theme, options);

  const reducedMotion = options.reducedMotion === true;

  const anchor = resolveMobileDrawerAnchor(options.anchor, theme.direction);

  const dark = theme.palette.mode === "dark";

  const border = `1px solid ${theme.palette.divider}`;

  const safeAreaProperty = anchor === "right" ? "paddingRight" : "paddingLeft";

  const safeAreaValue =
    anchor === "right"
      ? "env(safe-area-inset-right, 0px)"
      : "env(safe-area-inset-left, 0px)";

  return {
    root: {
      zIndex: theme.zIndex.drawer,

      "@media (prefers-reduced-motion: reduce)": {
        "& .MuiDrawer-paper, & .MuiBackdrop-root": {
          transitionDuration: "0ms !important",
        },
      },
    },

    paper: {
      display: "flex",

      flexDirection: "column",

      boxSizing: "border-box",

      width: dimensions.width,

      maxWidth: dimensions.maxViewportWidth,

      minWidth: 0,

      height: "100%",

      maxHeight: "100dvh",

      overflow: "hidden",

      backgroundColor: "background.paper",

      backgroundImage: "none",

      color: "text.primary",

      borderLeft: anchor === "right" ? border : "none",

      borderRight: anchor === "left" ? border : "none",

      boxShadow: theme.shadows[16],

      paddingTop: "env(safe-area-inset-top, 0px)",

      [safeAreaProperty]: safeAreaValue,

      transitionDuration: reducedMotion ? "0ms !important" : undefined,

      "@media (forced-colors: active)": {
        borderColor: "CanvasText",

        boxShadow: "none",
      },
    },

    content: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      minHeight: 0,

      minWidth: 0,

      width: "100%",

      overflow: "hidden",
    },

    sidebar: {
      flex: "1 1 auto",

      minHeight: 0,

      minWidth: 0,

      width: "100%",

      height: "100%",

      maxWidth: "100%",

      border: 0,

      overflow: "hidden",
    },

    backdrop: {
      backgroundColor: dark ? "rgba(0, 0, 0, 0.68)" : "rgba(15, 23, 42, 0.48)",

      transitionDuration: reducedMotion ? "0ms !important" : undefined,

      "@media (forced-colors: active)": {
        backgroundColor: "Canvas",

        opacity: 0.7,
      },
    },

    additionalContent: {
      flexShrink: 0,

      minWidth: 0,

      maxHeight: "30%",

      overflowY: "auto",

      borderTop: border,
    },
  };
}

/* =========================================================
 * 12. Navigation target resolution
 * ======================================================= */

export function resolveMobileDrawerNavigationTarget(
  path,
  options = EMPTY_OBJECT,
) {
  const route = validateMobileDrawerNavigation(
    path,
    options.registeredPaths ?? MOBILE_DRAWER_DEFAULT_REGISTERED_PATHS,
  );

  if (!route.valid) {
    return Object.freeze({
      ...route,
      available: false,
      item: null,
    });
  }

  const groups =
    options.resolvedGroups ??
    normalizeSidebarNavigation(
      options.navigationGroups ?? MOBILE_DRAWER_NAVIGATION_GROUPS,

      options.registeredPaths ?? MOBILE_DRAWER_DEFAULT_REGISTERED_PATHS,

      true,

      {
        featureFlags: options.featureFlags,

        currentRoles: options.currentRoles,

        enforceRoles: options.enforceRoles === true,

        enforceFeatureFlags: options.enforceFeatureFlags !== false,
      },
    );

  const item =
    getAvailableSidebarItems(groups).find(
      (entry) => entry.path === route.path,
    ) ?? null;

  return Object.freeze({
    ...route,

    valid: item !== null,

    available: item !== null,

    item,

    reason: item ? null : "Navigation module is unavailable",
  });
}

/* =========================================================
 * 13. Drawer controller
 *
 * A single controller handles all closing requests.
 *
 * Accepted close requests are deduplicated until the
 * controlled open state changes to false.
 *
 * Explicit close rejection does not permanently lock
 * future close requests.
 * ======================================================= */

export function useMobileDrawerController({
  open = false,

  onOpen,

  onClose,

  onNavigate,

  registeredPaths = MOBILE_DRAWER_DEFAULT_REGISTERED_PATHS,

  navigationGroups = MOBILE_DRAWER_NAVIGATION_GROUPS,

  featureFlags,

  currentRoles,

  enforceRoles = false,

  enforceFeatureFlags = true,

  desktopBreakpoint = MOBILE_DRAWER_DEFAULTS.desktopBreakpoint,

  closeOnNavigation = true,

  closeOnRouteChange = true,

  closeOnDesktop = true,

  closeOnBackdrop = true,

  closeOnEscape = true,

  enableSwipe = true,

  enableSwipeToOpen = false,

  reducedMotion,

  disabled = false,
} = EMPTY_OBJECT) {
  const theme = useTheme();

  const location = useLocation();

  const navigate = useNavigate();

  const breakpoint = normalizeMobileDrawerBreakpoint(desktopBreakpoint, theme);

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

  const closeRequestedRef = useRef(false);

  const previousLocationRef = useRef(location.key);

  /*
   * Tracks an internally initiated navigation so its
   * resulting route change cannot override an explicit
   * closeOnNavigation=false configuration.
   */

  const pendingNavigationRef = useRef(null);

  const registered = useMemo(
    () => createMobileDrawerRegisteredPaths(registeredPaths),
    [registeredPaths],
  );

  const resolvedFeatureFlags = useMemo(
    () => getNavigationFeatureFlags(featureFlags),
    [featureFlags],
  );

  const resolvedGroups = useMemo(
    () =>
      normalizeSidebarNavigation(
        navigationGroups,

        registered,

        true,

        {
          featureFlags: resolvedFeatureFlags,

          currentRoles,

          enforceRoles,

          enforceFeatureFlags,
        },
      ),

    [
      navigationGroups,
      registered,
      resolvedFeatureFlags,
      currentRoles,
      enforceRoles,
      enforceFeatureFlags,
    ],
  );

  const closeOptions = useMemo(
    () => ({
      closeOnNavigation,
      closeOnRouteChange,
      closeOnDesktop,
      closeOnBackdrop,
      closeOnEscape,
      enableSwipe,
    }),

    [
      closeOnNavigation,
      closeOnRouteChange,
      closeOnDesktop,
      closeOnBackdrop,
      closeOnEscape,
      enableSwipe,
    ],
  );

  const visibility = resolveMobileDrawerVisibility({
    open,
    disabled,
    isDesktop,
    closeOnDesktop,
  });

  const requestClose = useCallback(
    (event, reason = MOBILE_DRAWER_CLOSE_REASONS.PROGRAMMATIC) => {
      if (!open || closeRequestedRef.current || typeof onClose !== "function") {
        return false;
      }

      if (!canCloseMobileDrawer(reason, closeOptions)) {
        return false;
      }

      closeRequestedRef.current = true;

      try {
        const accepted = onClose(event, reason);

        if (accepted === false) {
          closeRequestedRef.current = false;

          return false;
        }

        return true;
      } catch (error) {
        closeRequestedRef.current = false;

        throw error;
      }
    },

    [open, onClose, closeOptions],
  );

  const requestOpen = useCallback(
    (event, reason = MOBILE_DRAWER_OPEN_REASONS.PROGRAMMATIC) => {
      if (
        open ||
        disabled ||
        (isDesktop && closeOnDesktop) ||
        typeof onOpen !== "function"
      ) {
        return false;
      }

      if (
        reason === MOBILE_DRAWER_OPEN_REASONS.SWIPE &&
        (!enableSwipe || !enableSwipeToOpen || resolvedReducedMotion)
      ) {
        return false;
      }

      return onOpen(event, reason) !== false;
    },

    [
      open,
      disabled,
      isDesktop,
      closeOnDesktop,
      onOpen,
      enableSwipe,
      enableSwipeToOpen,
      resolvedReducedMotion,
    ],
  );

  /*
   * Reset the closing lock after the parent acknowledges
   * a successful close by updating the controlled state.
   */

  useEffect(() => {
    if (!open) {
      closeRequestedRef.current = false;

      pendingNavigationRef.current = null;
    }
  }, [open]);

  /*
   * Close when the drawer becomes disabled or the
   * viewport crosses the desktop breakpoint.
   */

  useEffect(() => {
    if (!open) {
      return;
    }

    if (disabled) {
      requestClose(undefined, MOBILE_DRAWER_CLOSE_REASONS.PROGRAMMATIC);

      return;
    }

    if (isDesktop && closeOnDesktop) {
      requestClose(undefined, MOBILE_DRAWER_CLOSE_REASONS.BREAKPOINT_CHANGE);
    }
  }, [open, disabled, isDesktop, closeOnDesktop, requestClose]);

  /*
   * External route changes close the drawer independently.
   *
   * An internally initiated navigation is governed by
   * closeOnNavigation rather than closeOnRouteChange.
   */

  useEffect(() => {
    const previousKey = previousLocationRef.current;

    const changed = previousKey !== location.key;

    previousLocationRef.current = location.key;

    if (!changed) {
      return;
    }

    const pending = pendingNavigationRef.current;

    pendingNavigationRef.current = null;

    if (!open) {
      return;
    }

    const initiatedByDrawer =
      pending !== null &&
      pending.fromKey === previousKey &&
      pending.path === normalizeNavigationPath(location.pathname);

    if (initiatedByDrawer && closeOnNavigation) {
      return;
    }

    if (closeOnRouteChange) {
      requestClose(undefined, MOBILE_DRAWER_CLOSE_REASONS.ROUTE_CHANGE);
    }
  }, [
    location.key,
    location.pathname,
    open,
    closeOnNavigation,
    closeOnRouteChange,
    requestClose,
  ]);

  const navigateTo = useCallback(
    (path, options) => {
      if (
        !open ||
        disabled ||
        (isDesktop && closeOnDesktop) ||
        closeRequestedRef.current
      ) {
        return false;
      }

      const target = resolveMobileDrawerNavigationTarget(path, {
        registeredPaths: registered,

        resolvedGroups,
      });

      if (!target.valid) {
        return false;
      }

      pendingNavigationRef.current = {
        path: target.path,

        fromKey: location.key,
      };

      try {
        if (typeof onNavigate === "function") {
          const accepted = onNavigate(target.path, options);

          if (accepted === false) {
            pendingNavigationRef.current = null;

            return false;
          }
        } else {
          navigate(target.path, options);
        }
      } catch (error) {
        pendingNavigationRef.current = null;

        throw error;
      }

      if (closeOnNavigation) {
        requestClose(undefined, MOBILE_DRAWER_CLOSE_REASONS.NAVIGATION);
      }

      return true;
    },

    [
      open,
      disabled,
      isDesktop,
      closeOnDesktop,
      registered,
      resolvedGroups,
      location.key,
      onNavigate,
      navigate,
      closeOnNavigation,
      requestClose,
    ],
  );

  const handleDrawerClose = useCallback(
    (event, reason) => {
      const resolvedReason = reason ?? MOBILE_DRAWER_CLOSE_REASONS.SWIPE;

      return requestClose(event, resolvedReason);
    },

    [requestClose],
  );

  const handleDrawerOpen = useCallback(
    (event) => requestOpen(event, MOBILE_DRAWER_OPEN_REASONS.SWIPE),

    [requestOpen],
  );

  const handleSidebarClose = useCallback(
    (event) => requestClose(event, MOBILE_DRAWER_CLOSE_REASONS.CLOSE_BUTTON),

    [requestClose],
  );

  return {
    open: visibility.open,

    visible: visibility.visible,

    visibility,

    pathname: location.pathname,

    locationKey: location.key,

    isDesktop,

    desktopBreakpoint: breakpoint,

    reducedMotion: resolvedReducedMotion,

    direction: theme.direction,

    registeredPaths: registered,

    navigationGroups,

    resolvedGroups,

    featureFlags: resolvedFeatureFlags,

    currentRoles,

    enforceRoles,

    enforceFeatureFlags,

    requestClose,

    requestOpen,

    navigateTo,

    handleDrawerClose,

    handleDrawerOpen,

    handleSidebarClose,
  };
}

/* =========================================================
 * 14. Modal accessibility configuration
 * ======================================================= */

export function createMobileDrawerModalProps(options = EMPTY_OBJECT) {
  return {
    keepMounted: options.keepMounted === true,

    disableRestoreFocus: options.restoreFocus === false,

    disableAutoFocus: options.autoFocus === false,

    disableEnforceFocus: options.enforceFocus === false,

    disableScrollLock: options.lockScroll === false,
  };
}

/* =========================================================
 * 15. Material UI slot configuration
 * ======================================================= */

export function createMobileDrawerSlotProps(options = EMPTY_OBJECT) {
  const styles = options.styles ?? EMPTY_OBJECT;

  const labelledBy =
    typeof options.ariaLabelledBy === "string"
      ? options.ariaLabelledBy.trim()
      : "";

  const ariaLabel =
    typeof options.ariaLabel === "string" && options.ariaLabel.trim()
      ? options.ariaLabel.trim()
      : MOBILE_DRAWER_DEFAULTS.ariaLabel;

  return {
    paper: {
      id: options.paperId ?? MOBILE_DRAWER_IDS.paper,

      role: "dialog",

      "aria-modal": true,

      "aria-label": labelledBy ? undefined : ariaLabel,

      "aria-labelledby": labelledBy || undefined,

      "data-testid": MOBILE_DRAWER_TEST_IDS.paper,

      sx: mergeSx(styles.paper, options.paperSx),
    },

    backdrop: {
      transitionDuration: options.reducedMotion === true ? 0 : undefined,

      sx: mergeSx(styles.backdrop, options.backdropSx),
    },
  };
}

/* =========================================================
 * 16. Drawer content
 *
 * Sidebar receives original navigation definitions.
 * Never pass previously normalized groups as the source
 * when feature flags or roles can change.
 *
 * Automatic drawer closing belongs to MobileDrawer.
 * ======================================================= */

export const MobileDrawerContent = memo(function MobileDrawerContent({
  sidebarId,

  navigationGroups = MOBILE_DRAWER_NAVIGATION_GROUPS,

  registeredPaths = MOBILE_DRAWER_DEFAULT_REGISTERED_PATHS,

  pathname,

  featureFlags,

  currentRoles,

  enforceRoles = false,

  enforceFeatureFlags = true,

  showUnavailableModules = true,

  showBrand = true,

  showFooter = true,

  showVersion = true,

  showGroupLabels = true,

  reducedMotion = false,

  onNavigate,

  onClose,

  dimensions,

  styles,

  brandName,

  brandSubtitle,

  footerContent,

  sidebarSx,

  children,
}) {
  return (
    <Box data-testid={MOBILE_DRAWER_TEST_IDS.content} sx={styles.content}>
      <Box data-testid={MOBILE_DRAWER_TEST_IDS.sidebar} sx={styles.sidebar}>
        <MobileSidebar
          id={sidebarId}
          navigationGroups={navigationGroups}
          registeredPaths={registeredPaths}
          pathname={pathname}
          collapsed={false}
          responsive={false}
          persistPreference={false}
          showCollapseButton={false}
          navigationOwner="parent"
          closeOnNavigation={false}
          featureFlags={featureFlags}
          currentRoles={currentRoles}
          enforceRoles={enforceRoles}
          enforceFeatureFlags={enforceFeatureFlags}
          showUnavailableModules={showUnavailableModules}
          showBrand={showBrand}
          showFooter={showFooter}
          showVersion={showVersion}
          showGroupLabels={showGroupLabels}
          reducedMotion={reducedMotion}
          onNavigate={onNavigate}
          onClose={onClose}
          dimensions={{
            mobileWidth: dimensions.width,

            mobileHeaderHeight: dimensions.headerHeight,

            minimumTouchTarget: dimensions.minimumTouchTarget,

            iconSize: dimensions.iconSize,
          }}
          brandName={brandName}
          brandSubtitle={brandSubtitle}
          footerContent={footerContent}
          sx={mergeSx(styles.sidebar, sidebarSx)}
        />
      </Box>

      {children && <Box sx={styles.additionalContent}>{children}</Box>}
    </Box>
  );
});

/* =========================================================
 * 17. Main MobileDrawer component
 * ======================================================= */

export const MobileDrawer = memo(function MobileDrawer({
  id,

  open = MOBILE_DRAWER_DEFAULTS.open,

  onOpen,

  onClose,

  onNavigate,

  navigationGroups,

  groups,

  registeredPaths = MOBILE_DRAWER_DEFAULT_REGISTERED_PATHS,

  variant = MOBILE_DRAWER_DEFAULTS.variant,

  anchor = MOBILE_DRAWER_DEFAULTS.anchor,

  desktopBreakpoint = MOBILE_DRAWER_DEFAULTS.desktopBreakpoint,

  width,

  minimumWidth,

  maximumWidth,

  viewportMargin,

  closeOnNavigation = MOBILE_DRAWER_DEFAULTS.closeOnNavigation,

  closeOnRouteChange = MOBILE_DRAWER_DEFAULTS.closeOnRouteChange,

  closeOnDesktop = MOBILE_DRAWER_DEFAULTS.closeOnDesktop,

  closeOnBackdrop,

  closeOnEscape,

  closeOnBackdropClick,

  closeOnEscapeKeyDown,

  enableSwipe = MOBILE_DRAWER_DEFAULTS.enableSwipe,

  enableSwipeToOpen = MOBILE_DRAWER_DEFAULTS.enableSwipeToOpen,

  enableDiscovery = MOBILE_DRAWER_DEFAULTS.enableDiscovery,

  keepMounted = MOBILE_DRAWER_DEFAULTS.keepMounted,

  restoreFocus = MOBILE_DRAWER_DEFAULTS.restoreFocus,

  autoFocus = MOBILE_DRAWER_DEFAULTS.autoFocus,

  enforceFocus = MOBILE_DRAWER_DEFAULTS.enforceFocus,

  lockScroll = MOBILE_DRAWER_DEFAULTS.lockScroll,

  swipeAreaWidth,

  hysteresis,

  minFlingVelocity,

  enterDuration,

  exitDuration,

  featureFlags,

  currentRoles,

  enforceRoles = MOBILE_DRAWER_DEFAULTS.enforceRoles,

  enforceFeatureFlags = MOBILE_DRAWER_DEFAULTS.enforceFeatureFlags,

  showUnavailableModules = MOBILE_DRAWER_DEFAULTS.showUnavailableModules,

  showBrand = MOBILE_DRAWER_DEFAULTS.showBrand,

  showFooter = MOBILE_DRAWER_DEFAULTS.showFooter,

  showVersion = MOBILE_DRAWER_DEFAULTS.showVersion,

  showGroupLabels = MOBILE_DRAWER_DEFAULTS.showGroupLabels,

  ariaLabel = MOBILE_DRAWER_DEFAULTS.ariaLabel,

  ariaLabelledBy,

  reducedMotion,

  disabled = false,

  brandName,

  brandSubtitle,

  footerContent,

  container,

  sx,

  paperSx,

  backdropSx,

  sidebarSx,

  children,
}) {
  const theme = useTheme();

  const generatedId = useId();

  const rootId = id ?? MOBILE_DRAWER_IDS.root;

  const paperId = `${rootId}-paper-${generatedId}`;

  const sidebarId = `${rootId}-navigation-${generatedId}`;

  const sourceGroups =
    navigationGroups ?? groups ?? MOBILE_DRAWER_NAVIGATION_GROUPS;

  const resolvedCloseOnBackdrop =
    closeOnBackdropClick ??
    closeOnBackdrop ??
    MOBILE_DRAWER_DEFAULTS.closeOnBackdrop;

  const resolvedCloseOnEscape =
    closeOnEscapeKeyDown ??
    closeOnEscape ??
    MOBILE_DRAWER_DEFAULTS.closeOnEscape;

  const controller = useMobileDrawerController({
    open,
    onOpen,
    onClose,
    onNavigate,
    registeredPaths,
    navigationGroups: sourceGroups,
    featureFlags,
    currentRoles,
    enforceRoles,
    enforceFeatureFlags,
    desktopBreakpoint,
    closeOnNavigation,
    closeOnRouteChange,
    closeOnDesktop,
    closeOnBackdrop: resolvedCloseOnBackdrop,
    closeOnEscape: resolvedCloseOnEscape,
    enableSwipe,
    enableSwipeToOpen,
    reducedMotion,
    disabled,
  });

  const normalizedVariant = normalizeMobileDrawerVariant(variant);

  const physicalAnchor = resolveMobileDrawerAnchor(anchor, theme.direction);

  const muiAnchor = resolveMobileDrawerMuiAnchor(
    physicalAnchor,
    theme.direction,
  );

  const dimensions = useMemo(
    () =>
      resolveMobileDrawerDimensions(theme, {
        width,
        minimumWidth,
        maximumWidth,
        viewportMargin,
      }),

    [theme, width, minimumWidth, maximumWidth, viewportMargin],
  );

  const transitionDuration = useMemo(
    () =>
      resolveMobileDrawerTransition(theme, {
        enterDuration,
        exitDuration,
        reducedMotion: controller.reducedMotion,
      }),

    [theme, enterDuration, exitDuration, controller.reducedMotion],
  );

  const swipeConfiguration = useMemo(
    () =>
      resolveMobileDrawerSwipeConfiguration({
        variant: normalizedVariant,

        enableSwipe,
        enableSwipeToOpen,
        enableDiscovery,
        swipeAreaWidth,
        hysteresis,
        minFlingVelocity,
        disabled,

        reducedMotion: controller.reducedMotion,

        isDesktop: controller.isDesktop,
      }),

    [
      normalizedVariant,
      enableSwipe,
      enableSwipeToOpen,
      enableDiscovery,
      swipeAreaWidth,
      hysteresis,
      minFlingVelocity,
      disabled,
      controller.reducedMotion,
      controller.isDesktop,
    ],
  );

  const styles = useMemo(
    () =>
      createMobileDrawerStyles(theme, {
        dimensions,
        anchor: physicalAnchor,
        reducedMotion: controller.reducedMotion,
      }),

    [theme, dimensions, physicalAnchor, controller.reducedMotion],
  );

  const modalProps = useMemo(
    () =>
      createMobileDrawerModalProps({
        keepMounted,
        restoreFocus,
        autoFocus,
        enforceFocus,
        lockScroll,
      }),

    [keepMounted, restoreFocus, autoFocus, enforceFocus, lockScroll],
  );

  const slotProps = useMemo(
    () =>
      createMobileDrawerSlotProps({
        styles,
        paperId,
        ariaLabel,
        ariaLabelledBy,
        paperSx,
        backdropSx,
        reducedMotion: controller.reducedMotion,
      }),

    [
      styles,
      paperId,
      ariaLabel,
      ariaLabelledBy,
      paperSx,
      backdropSx,
      controller.reducedMotion,
    ],
  );

  /*
   * Keep the same drawer implementation while open
   * whenever possible. Reduced-motion changes may
   * switch the swipeable implementation to Drawer.
   */

  const useSwipeable = swipeConfiguration.enabled;

  const sharedProps = {
    id: rootId,

    open: controller.open,

    anchor: muiAnchor,

    onClose: controller.handleDrawerClose,

    variant: "temporary",

    transitionDuration,

    ModalProps: modalProps,

    slotProps,

    disableEscapeKeyDown: !resolvedCloseOnEscape,

    container,

    "data-testid": MOBILE_DRAWER_TEST_IDS.root,

    "data-mobile-drawer-version": MOBILE_DRAWER_VERSION,

    "data-open": String(controller.open),

    "data-anchor": physicalAnchor,

    "data-theme": theme.palette.mode,

    "data-reduced-motion": String(controller.reducedMotion),

    "data-swipe-enabled": String(useSwipeable),

    sx: mergeSx(styles.root, sx),
  };

  const content = (
    <MobileDrawerContent
      sidebarId={sidebarId}
      navigationGroups={sourceGroups}
      registeredPaths={controller.registeredPaths}
      pathname={controller.pathname}
      featureFlags={controller.featureFlags}
      currentRoles={currentRoles}
      enforceRoles={enforceRoles}
      enforceFeatureFlags={enforceFeatureFlags}
      showUnavailableModules={showUnavailableModules}
      showBrand={showBrand}
      showFooter={showFooter}
      showVersion={showVersion}
      showGroupLabels={showGroupLabels}
      reducedMotion={controller.reducedMotion}
      onNavigate={controller.navigateTo}
      onClose={controller.handleSidebarClose}
      dimensions={dimensions}
      styles={styles}
      brandName={brandName}
      brandSubtitle={brandSubtitle}
      footerContent={footerContent}
      sidebarSx={sidebarSx}
    >
      {children}
    </MobileDrawerContent>
  );

  /*
   * Do not immediately unmount an open modal when the
   * viewport changes. Pass open=false so Material UI
   * can perform its normal modal cleanup.
   */

  if (useSwipeable) {
    return (
      <SwipeableDrawer
        {...sharedProps}
        onOpen={controller.handleDrawerOpen}
        disableSwipeToOpen={swipeConfiguration.disableSwipeToOpen}
        disableDiscovery={swipeConfiguration.disableDiscovery}
        disableBackdropTransition={swipeConfiguration.disableBackdropTransition}
        swipeAreaWidth={swipeConfiguration.swipeAreaWidth}
        hysteresis={swipeConfiguration.hysteresis}
        minFlingVelocity={swipeConfiguration.minFlingVelocity}
      >
        {content}
      </SwipeableDrawer>
    );
  }

  return <Drawer {...sharedProps}>{content}</Drawer>;
});

/* =========================================================
 * 18. Public drawer variants
 * ======================================================= */

export const StandardMobileDrawer = memo(function StandardMobileDrawer(props) {
  return (
    <MobileDrawer
      {...props}
      variant={MOBILE_DRAWER_VARIANTS.STANDARD}
      enableSwipe={false}
    />
  );
});

export const SwipeableMobileDrawer = memo(
  function SwipeableMobileDrawer(props) {
    return (
      <MobileDrawer {...props} variant={MOBILE_DRAWER_VARIANTS.SWIPEABLE} />
    );
  },
);

export const TabletNavigationDrawer = memo(
  function TabletNavigationDrawer(props) {
    return (
      <MobileDrawer
        {...props}
        desktopBreakpoint={props.desktopBreakpoint ?? "lg"}
      />
    );
  },
);

/* =========================================================
 * 19. Configuration validation
 * ======================================================= */

export function validateMobileDrawerConfiguration(options = EMPTY_OBJECT) {
  const errors = [];

  const warnings = [];

  if (!isObject(options)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Drawer configuration must be an object."]),

      warnings: EMPTY_ARRAY,
    });
  }

  if (
    options.variant !== undefined &&
    !Object.values(MOBILE_DRAWER_VARIANTS).includes(options.variant)
  ) {
    errors.push("Unsupported mobile drawer variant.");
  }

  if (
    options.anchor !== undefined &&
    !Object.values(MOBILE_DRAWER_ANCHORS).includes(options.anchor)
  ) {
    errors.push("Unsupported mobile drawer anchor.");
  }

  if (
    options.registeredPaths !== undefined &&
    !Array.isArray(options.registeredPaths) &&
    !(options.registeredPaths instanceof Set)
  ) {
    errors.push("Registered paths must be an array or Set.");
  }

  const groups = options.navigationGroups ?? options.groups;

  if (groups !== undefined && !Array.isArray(groups)) {
    errors.push("Navigation groups must be an array.");
  }

  const booleanProperties = [
    "open",
    "disabled",
    "closeOnNavigation",
    "closeOnRouteChange",
    "closeOnDesktop",
    "closeOnBackdrop",
    "closeOnEscape",
    "closeOnBackdropClick",
    "closeOnEscapeKeyDown",
    "enableSwipe",
    "enableSwipeToOpen",
    "enableDiscovery",
    "keepMounted",
    "restoreFocus",
    "autoFocus",
    "enforceFocus",
    "lockScroll",
    "showUnavailableModules",
    "showBrand",
    "showFooter",
    "showVersion",
    "showGroupLabels",
    "enforceRoles",
    "enforceFeatureFlags",
    "reducedMotion",
  ];

  for (const key of booleanProperties) {
    if (options[key] !== undefined && typeof options[key] !== "boolean") {
      errors.push(`${key} must be a boolean.`);
    }
  }

  const callbacks = ["onOpen", "onClose", "onNavigate"];

  for (const key of callbacks) {
    if (options[key] !== undefined && typeof options[key] !== "function") {
      errors.push(`${key} must be a function.`);
    }
  }

  const positiveProperties = [
    "width",
    "minimumWidth",
    "maximumWidth",
    "swipeAreaWidth",
    "minFlingVelocity",
  ];

  for (const key of positiveProperties) {
    if (
      options[key] !== undefined &&
      (typeof options[key] !== "number" ||
        !Number.isFinite(options[key]) ||
        options[key] <= 0)
    ) {
      errors.push(`${key} must be a positive number.`);
    }
  }

  const nonNegativeProperties = [
    "viewportMargin",
    "enterDuration",
    "exitDuration",
  ];

  for (const key of nonNegativeProperties) {
    if (
      options[key] !== undefined &&
      (typeof options[key] !== "number" ||
        !Number.isFinite(options[key]) ||
        options[key] < 0)
    ) {
      errors.push(`${key} must be a non-negative number.`);
    }
  }

  if (
    options.minimumWidth !== undefined &&
    options.maximumWidth !== undefined &&
    options.minimumWidth > options.maximumWidth
  ) {
    errors.push("Minimum width cannot exceed maximum width.");
  }

  if (
    options.hysteresis !== undefined &&
    (typeof options.hysteresis !== "number" ||
      !Number.isFinite(options.hysteresis) ||
      options.hysteresis < 0 ||
      options.hysteresis > 1)
  ) {
    errors.push("Swipe hysteresis must be between 0 and 1.");
  }

  if (options.open === true && typeof options.onClose !== "function") {
    warnings.push("An open controlled drawer requires an onClose callback.");
  }

  if (
    options.enableSwipeToOpen === true &&
    typeof options.onOpen !== "function"
  ) {
    warnings.push("Swipe-to-open requires an onOpen callback.");
  }

  if (options.enforceRoles === true && !options.currentRoles) {
    warnings.push("Role filtering is enabled without current roles.");
  }

  if (options.enforceFocus === false) {
    warnings.push(
      "Disabling modal focus enforcement may reduce accessibility.",
    );
  }

  if (options.restoreFocus === false) {
    warnings.push("The parent must restore keyboard focus after closing.");
  }

  const closeOnBackdrop =
    options.closeOnBackdropClick ?? options.closeOnBackdrop;

  const closeOnEscape = options.closeOnEscapeKeyDown ?? options.closeOnEscape;

  if (
    closeOnBackdrop === false &&
    closeOnEscape === false &&
    options.enableSwipe === false &&
    options.showBrand === false
  ) {
    warnings.push("Provide an alternative accessible drawer close control.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    options: normalizeMobileDrawerOptions(options),
  });
}

/* =========================================================
 * 20. Diagnostics
 * ======================================================= */

export function getMobileDrawerDiagnostics() {
  return Object.freeze({
    version: MOBILE_DRAWER_VERSION,

    defaults: MOBILE_DRAWER_DEFAULTS,

    variants: MOBILE_DRAWER_VARIANTS,

    anchors: MOBILE_DRAWER_ANCHORS,

    closeReasons: MOBILE_DRAWER_CLOSE_REASONS,

    features: Object.freeze({
      centralizedNavigation: true,

      centralizedSidebar: true,

      directHeaderDependency: false,

      directAppLayoutDependency: false,

      registeredRouteValidation: true,

      featureFlagIntegration: true,

      optionalRoleFiltering: true,

      serverAuthorization: false,

      standardDrawer: true,

      swipeableDrawer: true,

      controlledOpenState: true,

      navigationOwnership: true,

      duplicateCloseProtection: true,

      closeOnNavigation: true,

      closeOnRouteChange: true,

      closeOnDesktop: true,

      backdropHandling: true,

      escapeHandling: true,

      focusRestorationConfiguration: true,

      focusEnforcementConfiguration: true,

      scrollLockConfiguration: true,

      centralizedThemeTokens: true,

      responsiveWidth: true,

      safeAreaSupport: true,

      lightDarkThemeSupport: true,

      rtlConfiguration: true,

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
 * 21. Self-checks
 * ======================================================= */

export function runMobileDrawerSelfChecks() {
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

  check(
    "Default variant is swipeable",
    () => normalizeMobileDrawerVariant() === "swipeable",
  );

  check(
    "Standard variant is supported",
    () => normalizeMobileDrawerVariant("standard") === "standard",
  );

  check(
    "Invalid variant falls back safely",
    () => normalizeMobileDrawerVariant("invalid") === "swipeable",
  );

  check(
    "LTR automatic anchor is left",
    () => resolveMobileDrawerAnchor("auto", "ltr") === "left",
  );

  check(
    "RTL automatic anchor is right",
    () => resolveMobileDrawerAnchor("auto", "rtl") === "right",
  );

  check(
    "Explicit physical anchor is preserved",
    () => resolveMobileDrawerAnchor("left", "rtl") === "left",
  );

  check(
    "RTL Material UI anchor avoids double mirroring",
    () => resolveMobileDrawerMuiAnchor("right", "rtl") === "left",
  );

  check(
    "Dashboard route is registered",
    () => validateMobileDrawerNavigation("/dashboard").valid,
  );

  check(
    "Unregistered workspace route is rejected",
    () => !validateMobileDrawerNavigation("/workspace").valid,
  );

  check(
    "External URLs are rejected",
    () => !validateMobileDrawerNavigation("https://example.com").valid,
  );

  check(
    "Protocol-relative URLs are rejected",
    () => !validateMobileDrawerNavigation("//example.com").valid,
  );

  check(
    "Registered path Set is supported",
    () =>
      validateMobileDrawerNavigation("/dashboard", new Set(["/dashboard"]))
        .valid,
  );

  check("Navigation closing is enabled by default", () =>
    canCloseMobileDrawer("navigation"),
  );

  check(
    "Navigation closing can be disabled",
    () =>
      !canCloseMobileDrawer("navigation", {
        closeOnNavigation: false,
      }),
  );

  check(
    "Route-change closing can be disabled",
    () =>
      !canCloseMobileDrawer("routeChange", {
        closeOnRouteChange: false,
      }),
  );

  check(
    "Backdrop closing can be disabled",
    () =>
      !canCloseMobileDrawer("backdropClick", {
        closeOnBackdrop: false,
      }),
  );

  check(
    "Escape closing can be disabled",
    () =>
      !canCloseMobileDrawer("escapeKeyDown", {
        closeOnEscape: false,
      }),
  );

  check("Explicit close button remains available", () =>
    canCloseMobileDrawer("closeButton", {
      closeOnNavigation: false,
      closeOnBackdrop: false,
      closeOnEscape: false,
    }),
  );

  check(
    "Unknown close reasons are rejected",
    () => !canCloseMobileDrawer("invalid"),
  );

  check(
    "Desktop breakpoint closes drawer",
    () =>
      resolveMobileDrawerVisibility({
        open: true,
        isDesktop: true,
        closeOnDesktop: true,
      }).shouldClose,
  );

  check(
    "Desktop closure can be disabled",
    () =>
      resolveMobileDrawerVisibility({
        open: true,
        isDesktop: true,
        closeOnDesktop: false,
      }).open,
  );

  check(
    "Disabled drawer is not open",
    () =>
      !resolveMobileDrawerVisibility({
        open: true,
        disabled: true,
      }).open,
  );

  check(
    "Reduced motion disables swipe gestures",
    () =>
      !resolveMobileDrawerSwipeConfiguration({
        reducedMotion: true,
      }).enabled,
  );

  check(
    "Standard drawer disables swipe gestures",
    () =>
      !resolveMobileDrawerSwipeConfiguration({
        variant: "standard",
      }).enabled,
  );

  check(
    "Swipe-to-open is disabled by default",
    () => resolveMobileDrawerSwipeConfiguration().disableSwipeToOpen,
  );

  check(
    "Swipe-to-open can be enabled",
    () =>
      !resolveMobileDrawerSwipeConfiguration({
        enableSwipeToOpen: true,
      }).disableSwipeToOpen,
  );

  check("Reduced motion removes transitions", () => {
    const transition = resolveMobileDrawerTransition(null, {
      reducedMotion: true,
    });

    return transition.enter === 0 && transition.exit === 0;
  });

  check(
    "Focus restoration is enabled by default",
    () => createMobileDrawerModalProps().disableRestoreFocus === false,
  );

  check(
    "Modal focus enforcement is enabled",
    () => createMobileDrawerModalProps().disableEnforceFocus === false,
  );

  check(
    "Modal scroll locking is enabled",
    () => createMobileDrawerModalProps().disableScrollLock === false,
  );

  check(
    "Drawer width respects minimum bounds",
    () =>
      normalizeMobileDrawerOptions({
        width: 100,
        minimumWidth: 240,
      }).width === 240,
  );

  check(
    "Drawer width respects maximum bounds",
    () =>
      normalizeMobileDrawerOptions({
        width: 1000,
        maximumWidth: 420,
      }).width === 420,
  );

  check(
    "Invalid hysteresis is rejected",
    () =>
      !validateMobileDrawerConfiguration({
        hysteresis: 2,
      }).valid,
  );

  check(
    "Invalid width range is rejected",
    () =>
      !validateMobileDrawerConfiguration({
        minimumWidth: 500,
        maximumWidth: 200,
      }).valid,
  );

  check("Registered route still requires module availability", () => {
    const target = resolveMobileDrawerNavigationTarget("/workspace", {
      registeredPaths: ["/workspace"],

      navigationGroups: [
        {
          id: "design",
          label: "Design",
          items: [
            {
              id: "workspace",
              label: "Workspace",
              path: "/workspace",
              feature: "cadWorkspace",
            },
          ],
        },
      ],

      featureFlags: {
        cadWorkspace: false,
      },
    });

    return !target.valid;
  });

  check("Normalized options are immutable", () =>
    Object.isFrozen(normalizeMobileDrawerOptions()),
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
 * 22. Compatibility exports
 * ======================================================= */

export const AppMobileDrawer = MobileDrawer;

export const ApplicationMobileDrawer = MobileDrawer;

export const MobileNavigationDrawer = MobileDrawer;

export const AppLayoutMobileDrawer = MobileDrawer;

export const validateMobileDrawer = validateMobileDrawerConfiguration;

/* =========================================================
 * 23. Public drawer service
 * ======================================================= */

export const mobileDrawerService = Object.freeze({
  version: MOBILE_DRAWER_VERSION,

  defaults: MOBILE_DRAWER_DEFAULTS,

  variants: MOBILE_DRAWER_VARIANTS,

  anchors: MOBILE_DRAWER_ANCHORS,

  closeReasons: MOBILE_DRAWER_CLOSE_REASONS,

  openReasons: MOBILE_DRAWER_OPEN_REASONS,

  ids: MOBILE_DRAWER_IDS,

  testIds: MOBILE_DRAWER_TEST_IDS,

  normalizeVariant: normalizeMobileDrawerVariant,

  resolveAnchor: resolveMobileDrawerAnchor,

  resolveMuiAnchor: resolveMobileDrawerMuiAnchor,

  normalizeBreakpoint: normalizeMobileDrawerBreakpoint,

  normalizeOptions: normalizeMobileDrawerOptions,

  createRegisteredPaths: createMobileDrawerRegisteredPaths,

  validateNavigation: validateMobileDrawerNavigation,

  resolveNavigationTarget: resolveMobileDrawerNavigationTarget,

  resolveDimensions: resolveMobileDrawerDimensions,

  resolveTransition: resolveMobileDrawerTransition,

  resolveSwipeConfiguration: resolveMobileDrawerSwipeConfiguration,

  canClose: canCloseMobileDrawer,

  resolveVisibility: resolveMobileDrawerVisibility,

  createStyles: createMobileDrawerStyles,

  createModalProps: createMobileDrawerModalProps,

  createSlotProps: createMobileDrawerSlotProps,

  validate: validateMobileDrawerConfiguration,

  validateConfiguration: validateMobileDrawerConfiguration,

  diagnostics: getMobileDrawerDiagnostics,

  runSelfChecks: runMobileDrawerSelfChecks,
});

export default MobileDrawer;

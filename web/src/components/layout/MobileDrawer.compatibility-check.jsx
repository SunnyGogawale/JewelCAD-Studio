/**
 * JewelCAD Studio
 *
 * File: web/src/components/layout/MobileDrawer.jsx
 * Phase 2 — Reusable Mobile Navigation Drawer
 *
 * Integration decisions:
 * - Reuses the existing MobileSidebar component.
 * - AppLayout remains responsible for controlling drawer state.
 * - Uses Material UI Drawer and SwipeableDrawer.
 * - Uses the centralized application theme.
 * - Dashboard remains the only default registered route.
 * - No authentication or business logic changes.
 *
 * Pending:
 * - Final AppLayout integration.
 * - Dedicated component and browser tests.
 * - Runtime verification against existing project files.
 */

import { memo, useCallback, useEffect, useId, useMemo, useRef } from "react";

import { Box, Drawer, SwipeableDrawer, useMediaQuery } from "@mui/material";

import { useTheme } from "@mui/material/styles";

import { useLocation, useNavigate } from "react-router-dom";

import {
  MobileSidebar,
  resolveSidebarDimensions,
  SIDEBAR_NAVIGATION_GROUPS,
  SIDEBAR_DEFAULT_REGISTERED_PATHS,
} from "./Sidebar.jsx";

import { normalizeHeaderPath, createRegisteredPathSet } from "./Header.jsx";

/* =========================================================
 * 1. Constants
 * ======================================================= */

export const MOBILE_DRAWER_VERSION = "1.0.0";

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
  BACKDROP: "backdropClick",
  ESCAPE: "escapeKeyDown",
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

  transitionEnterDuration: 225,

  transitionExitDuration: 195,

  showUnavailableModules: true,

  showBrand: true,

  showFooter: true,

  showVersion: true,

  showGroupLabels: true,

  ariaLabel: "Mobile application navigation",
});

const EMPTY_OBJECT = Object.freeze({});

const VALID_BREAKPOINTS = Object.freeze(["xs", "sm", "md", "lg", "xl"]);

/* =========================================================
 * 2. Utility functions
 * ======================================================= */

function normalizeText(value, fallback = "") {
  return typeof value === "string" ? value.trim() || fallback : fallback;
}

function normalizeSx(value) {
  if (Array.isArray(value)) {
    return value;
  }

  return value ? [value] : [];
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

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

/* =========================================================
 * 3. Drawer variant and anchor normalization
 * ======================================================= */

export function normalizeMobileDrawerVariant(variant) {
  return Object.values(MOBILE_DRAWER_VARIANTS).includes(variant)
    ? variant
    : MOBILE_DRAWER_DEFAULTS.variant;
}

export function resolveMobileDrawerAnchor(
  anchor = MOBILE_DRAWER_ANCHORS.AUTO,
  direction = "ltr",
) {
  if (
    anchor === MOBILE_DRAWER_ANCHORS.LEFT ||
    anchor === MOBILE_DRAWER_ANCHORS.RIGHT
  ) {
    return anchor;
  }

  return direction === "rtl"
    ? MOBILE_DRAWER_ANCHORS.RIGHT
    : MOBILE_DRAWER_ANCHORS.LEFT;
}

export function normalizeMobileDrawerBreakpoint(breakpoint, theme) {
  const availableBreakpoints = theme?.breakpoints?.keys ?? VALID_BREAKPOINTS;

  return availableBreakpoints.includes(breakpoint)
    ? breakpoint
    : MOBILE_DRAWER_DEFAULTS.desktopBreakpoint;
}

/* =========================================================
 * 4. Drawer configuration
 * ======================================================= */

export function normalizeMobileDrawerOptions(options = EMPTY_OBJECT) {
  const source =
    options && typeof options === "object" ? options : EMPTY_OBJECT;

  const defaults = MOBILE_DRAWER_DEFAULTS;

  const minimumWidth = positiveNumber(
    source.minimumWidth,
    defaults.minimumWidth,
  );

  const maximumWidth = Math.max(
    minimumWidth,
    positiveNumber(source.maximumWidth, defaults.maximumWidth),
  );

  return Object.freeze({
    open: source.open === true,

    variant: normalizeMobileDrawerVariant(source.variant),

    anchor: Object.values(MOBILE_DRAWER_ANCHORS).includes(source.anchor)
      ? source.anchor
      : defaults.anchor,

    width: clamp(
      positiveNumber(source.width, defaults.width),
      minimumWidth,
      maximumWidth,
    ),

    minimumWidth,

    maximumWidth,

    viewportMargin: clamp(
      nonNegativeNumber(source.viewportMargin, defaults.viewportMargin),
      0,
      64,
    ),

    desktopBreakpoint: VALID_BREAKPOINTS.includes(source.desktopBreakpoint)
      ? source.desktopBreakpoint
      : defaults.desktopBreakpoint,

    closeOnNavigation: normalizeBoolean(
      source.closeOnNavigation,
      defaults.closeOnNavigation,
    ),

    closeOnRouteChange: normalizeBoolean(
      source.closeOnRouteChange,
      defaults.closeOnRouteChange,
    ),

    closeOnDesktop: normalizeBoolean(
      source.closeOnDesktop,
      defaults.closeOnDesktop,
    ),

    closeOnBackdrop: normalizeBoolean(
      source.closeOnBackdrop,
      defaults.closeOnBackdrop,
    ),

    closeOnEscape: normalizeBoolean(
      source.closeOnEscape,
      defaults.closeOnEscape,
    ),

    enableSwipe: normalizeBoolean(source.enableSwipe, defaults.enableSwipe),

    enableSwipeToOpen: normalizeBoolean(
      source.enableSwipeToOpen,
      defaults.enableSwipeToOpen,
    ),

    enableDiscovery: normalizeBoolean(
      source.enableDiscovery,
      defaults.enableDiscovery,
    ),

    keepMounted: normalizeBoolean(source.keepMounted, defaults.keepMounted),

    restoreFocus: normalizeBoolean(source.restoreFocus, defaults.restoreFocus),

    autoFocus: normalizeBoolean(source.autoFocus, defaults.autoFocus),

    enforceFocus: normalizeBoolean(source.enforceFocus, defaults.enforceFocus),

    lockScroll: normalizeBoolean(source.lockScroll, defaults.lockScroll),

    swipeAreaWidth: clamp(
      positiveNumber(source.swipeAreaWidth, defaults.swipeAreaWidth),
      8,
      48,
    ),

    hysteresis: clamp(
      positiveNumber(source.hysteresis, defaults.hysteresis),
      0.1,
      0.9,
    ),

    minFlingVelocity: positiveNumber(
      source.minFlingVelocity,
      defaults.minFlingVelocity,
    ),

    transitionEnterDuration: nonNegativeNumber(
      source.transitionEnterDuration,
      defaults.transitionEnterDuration,
    ),

    transitionExitDuration: nonNegativeNumber(
      source.transitionExitDuration,
      defaults.transitionExitDuration,
    ),

    ariaLabel: normalizeText(source.ariaLabel, defaults.ariaLabel),
  });
}

/* =========================================================
 * 5. Registered navigation routes
 * ======================================================= */

export function createMobileDrawerRegisteredPaths(
  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,
) {
  return createRegisteredPathSet(
    registeredPaths instanceof Set ? [...registeredPaths] : registeredPaths,
  );
}

export function validateMobileDrawerNavigation(
  path,
  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,
) {
  const normalizedPath = normalizeHeaderPath(path);

  if (!normalizedPath) {
    return Object.freeze({
      valid: false,
      path: null,
      registered: false,
      reason: "Invalid navigation path",
    });
  }

  const registered = createMobileDrawerRegisteredPaths(registeredPaths);

  const available = registered.has(normalizedPath);

  return Object.freeze({
    valid: available,

    path: normalizedPath,

    registered: available,

    reason: available ? "" : "Unregistered navigation route",
  });
}

/* =========================================================
 * 6. Centralized theme dimensions
 * ======================================================= */

export function resolveMobileDrawerDimensions(theme, overrides = EMPTY_OBJECT) {
  const sidebarDimensions = resolveSidebarDimensions(theme);

  const layout = theme.jewelcad?.layout ?? EMPTY_OBJECT;

  const accessibility = theme.jewelcad?.accessibility ?? EMPTY_OBJECT;

  const options = normalizeMobileDrawerOptions({
    ...overrides,

    width:
      overrides.width ??
      layout.mobileDrawerWidth ??
      sidebarDimensions.mobileWidth,
  });

  return Object.freeze({
    width: options.width,

    minimumWidth: options.minimumWidth,

    maximumWidth: options.maximumWidth,

    viewportMargin: options.viewportMargin,

    maxViewportWidth: `calc(100vw - ${options.viewportMargin}px)`,

    headerHeight: positiveNumber(
      layout.mobileHeaderHeight,
      sidebarDimensions.mobileHeaderHeight,
    ),

    minimumTouchTarget: Math.max(
      44,
      positiveNumber(
        accessibility.minimumTouchTarget,
        sidebarDimensions.minimumTouchTarget,
      ),
    ),
  });
}

/* =========================================================
 * 7. Transition configuration
 * ======================================================= */

export function resolveMobileDrawerTransition(theme, options = EMPTY_OBJECT) {
  const reducedMotion =
    options.reducedMotion === true ||
    theme.jewelcad?.metadata?.reducedMotion === true;

  if (reducedMotion) {
    return Object.freeze({
      enter: 0,
      exit: 0,
    });
  }

  return Object.freeze({
    enter: nonNegativeNumber(
      options.transitionEnterDuration,

      theme.transitions?.duration?.enteringScreen ??
        MOBILE_DRAWER_DEFAULTS.transitionEnterDuration,
    ),

    exit: nonNegativeNumber(
      options.transitionExitDuration,

      theme.transitions?.duration?.leavingScreen ??
        MOBILE_DRAWER_DEFAULTS.transitionExitDuration,
    ),
  });
}

/* =========================================================
 * 8. Swipe configuration
 * ======================================================= */

export function resolveMobileDrawerSwipeConfiguration(options = EMPTY_OBJECT) {
  const normalized = normalizeMobileDrawerOptions(options);

  const reducedMotion = options.reducedMotion === true;

  const desktop = options.isDesktop === true;

  const swipeEnabled =
    normalized.variant === MOBILE_DRAWER_VARIANTS.SWIPEABLE &&
    normalized.enableSwipe &&
    !desktop &&
    !reducedMotion;

  return Object.freeze({
    enabled: swipeEnabled,

    disableSwipeToOpen: !swipeEnabled || !normalized.enableSwipeToOpen,

    disableDiscovery: !swipeEnabled || !normalized.enableDiscovery,

    disableBackdropTransition: reducedMotion,

    swipeAreaWidth: normalized.swipeAreaWidth,

    hysteresis: normalized.hysteresis,

    minFlingVelocity: normalized.minFlingVelocity,
  });
}

/* =========================================================
 * 9. Drawer close policy
 * ======================================================= */

export function canCloseMobileDrawer(reason, options = EMPTY_OBJECT) {
  const normalized = normalizeMobileDrawerOptions(options);

  switch (reason) {
    case MOBILE_DRAWER_CLOSE_REASONS.BACKDROP:
      return normalized.closeOnBackdrop;

    case MOBILE_DRAWER_CLOSE_REASONS.ESCAPE:
      return normalized.closeOnEscape;

    case MOBILE_DRAWER_CLOSE_REASONS.NAVIGATION:
      return normalized.closeOnNavigation;

    case MOBILE_DRAWER_CLOSE_REASONS.ROUTE_CHANGE:
      return normalized.closeOnRouteChange;

    case MOBILE_DRAWER_CLOSE_REASONS.BREAKPOINT_CHANGE:
      return normalized.closeOnDesktop;

    default:
      return true;
  }
}

/* =========================================================
 * 10. Centralized drawer styles
 * ======================================================= */

export function createMobileDrawerStyles(theme, options = EMPTY_OBJECT) {
  const dimensions =
    options.dimensions ?? resolveMobileDrawerDimensions(theme, options);

  const anchor = resolveMobileDrawerAnchor(options.anchor, theme.direction);

  const reducedMotion =
    options.reducedMotion === true ||
    theme.jewelcad?.metadata?.reducedMotion === true;

  const highContrast = theme.jewelcad?.metadata?.highContrast === true;

  const focusColor =
    theme.jewelcad?.accessibility?.focus?.color ??
    theme.jewelcad?.accessibility?.focusColor ??
    theme.palette.primary.main;

  const borderSide = anchor === "left" ? "borderRight" : "borderLeft";

  return {
    root: {
      zIndex: theme.zIndex?.drawer ?? 1200,
    },

    paper: {
      display: "flex",

      flexDirection: "column",

      width: dimensions.width,

      maxWidth: dimensions.maxViewportWidth,

      minWidth: 0,

      height: "100%",

      maxHeight: "100dvh",

      boxSizing: "border-box",

      overflow: "hidden",

      overscrollBehavior: "contain",

      backgroundColor: "background.paper",

      backgroundImage: "none",

      color: "text.primary",

      borderRadius: 0,

      [borderSide]: "1px solid",

      borderColor: highContrast ? "text.primary" : "divider",

      boxShadow: highContrast ? "none" : theme.shadows?.[16],

      outline: "none",

      "&:focus-visible": {
        outline: `2px solid ${focusColor}`,

        outlineOffset: "-2px",
      },

      "@media (forced-colors: active)": {
        borderColor: "CanvasText",

        boxShadow: "none",

        "&:focus-visible": {
          outline: "2px solid Highlight",
        },
      },

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none !important",

        animation: "none !important",
      },

      ...(reducedMotion
        ? {
            transition: "none !important",

            animation: "none !important",
          }
        : {}),
    },

    content: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      width: "100%",

      height: "100%",

      minWidth: 0,

      minHeight: 0,

      overflow: "hidden",

      boxSizing: "border-box",

      paddingTop: "env(safe-area-inset-top, 0px)",

      paddingBottom: "env(safe-area-inset-bottom, 0px)",

      paddingLeft: anchor === "left" ? "env(safe-area-inset-left, 0px)" : 0,

      paddingRight: anchor === "right" ? "env(safe-area-inset-right, 0px)" : 0,
    },

    sidebar: {
      width: "100%",

      maxWidth: "100%",

      height: "100%",

      flex: "1 1 auto",

      minHeight: 0,

      minWidth: 0,

      border: 0,

      overflow: "hidden",

      transition: reducedMotion ? "none" : undefined,
    },

    backdrop: {
      backgroundColor:
        theme.palette.mode === "dark"
          ? "rgba(0, 0, 0, 0.65)"
          : "rgba(15, 23, 42, 0.45)",

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none !important",
      },

      ...(reducedMotion
        ? {
            transition: "none !important",
          }
        : {}),
    },
  };
}

/* =========================================================
 * 11. Responsive drawer state
 * ======================================================= */

export function resolveMobileDrawerVisibility({
  open = false,

  isDesktop = false,

  closeOnDesktop = true,

  disabled = false,
} = {}) {
  if (disabled) {
    return false;
  }

  if (isDesktop && closeOnDesktop) {
    return false;
  }

  return open === true;
}

/* =========================================================
 * 12. Drawer controller
 * ======================================================= */

export function useMobileDrawerController({
  open = false,

  onOpen,

  onClose,

  onNavigate,

  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,

  desktopBreakpoint = MOBILE_DRAWER_DEFAULTS.desktopBreakpoint,

  closeOnNavigation = true,

  closeOnRouteChange = true,

  closeOnDesktop = true,

  closeOnBackdrop = true,

  closeOnEscape = true,

  reducedMotion: explicitReducedMotion,

  disabled = false,
} = {}) {
  const theme = useTheme();

  const location = useLocation();

  const navigate = useNavigate();

  const breakpoint = normalizeMobileDrawerBreakpoint(desktopBreakpoint, theme);

  const isDesktop = useMediaQuery(theme.breakpoints.up(breakpoint), {
    noSsr: true,
  });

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

  const registered = useMemo(
    () => createMobileDrawerRegisteredPaths(registeredPaths),

    [registeredPaths],
  );

  const closeRequestedRef = useRef(false);

  const previousLocationRef = useRef(location.key);

  const effectiveOpen = resolveMobileDrawerVisibility({
    open,
    isDesktop,
    closeOnDesktop,
    disabled,
  });

  const closePolicy = useMemo(
    () => ({
      closeOnNavigation,
      closeOnRouteChange,
      closeOnDesktop,
      closeOnBackdrop,
      closeOnEscape,
    }),

    [
      closeOnNavigation,
      closeOnRouteChange,
      closeOnDesktop,
      closeOnBackdrop,
      closeOnEscape,
    ],
  );

  useEffect(() => {
    if (!open) {
      closeRequestedRef.current = false;
    }
  }, [open]);

  const requestClose = useCallback(
    (event, reason = MOBILE_DRAWER_CLOSE_REASONS.PROGRAMMATIC) => {
      if (!open || closeRequestedRef.current || typeof onClose !== "function") {
        return false;
      }

      if (!canCloseMobileDrawer(reason, closePolicy)) {
        return false;
      }

      closeRequestedRef.current = true;

      try {
        const result = onClose(event, reason);

        if (result === false) {
          closeRequestedRef.current = false;

          return false;
        }

        return true;
      } catch (error) {
        closeRequestedRef.current = false;

        throw error;
      }
    },

    [open, onClose, closePolicy],
  );

  const requestOpen = useCallback(
    (event, reason = MOBILE_DRAWER_OPEN_REASONS.PROGRAMMATIC) => {
      if (open || disabled || isDesktop || typeof onOpen !== "function") {
        return false;
      }

      closeRequestedRef.current = false;

      return onOpen(event, reason) !== false;
    },

    [open, disabled, isDesktop, onOpen],
  );

  /* Close when React Router changes location. */

  useEffect(() => {
    const previousLocation = previousLocationRef.current;

    previousLocationRef.current = location.key;

    if (open && closeOnRouteChange && previousLocation !== location.key) {
      requestClose(undefined, MOBILE_DRAWER_CLOSE_REASONS.ROUTE_CHANGE);
    }
  }, [location.key, open, closeOnRouteChange, requestClose]);

  /* Close when the desktop sidebar becomes available. */

  useEffect(() => {
    if (open && isDesktop && closeOnDesktop) {
      requestClose(undefined, MOBILE_DRAWER_CLOSE_REASONS.BREAKPOINT_CHANGE);
    }
  }, [open, isDesktop, closeOnDesktop, requestClose]);

  const navigateTo = useCallback(
    (path, navigationOptions) => {
      const validation = validateMobileDrawerNavigation(path, registered);

      if (!validation.valid) {
        return false;
      }

      if (typeof onNavigate === "function") {
        const result = onNavigate(validation.path, navigationOptions);

        if (result === false) {
          return false;
        }
      } else {
        navigate(validation.path, navigationOptions);
      }

      if (closeOnNavigation) {
        requestClose(undefined, MOBILE_DRAWER_CLOSE_REASONS.NAVIGATION);
      }

      return true;
    },

    [registered, onNavigate, navigate, closeOnNavigation, requestClose],
  );

  const handleDrawerClose = useCallback(
    (event, reason) =>
      requestClose(event, reason ?? MOBILE_DRAWER_CLOSE_REASONS.SWIPE),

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
    open: effectiveOpen,

    requestedOpen: open,

    pathname: location.pathname,

    isDesktop,

    isMobile: !isDesktop,

    breakpoint,

    reducedMotion,

    registeredPaths: registered,

    requestOpen,

    requestClose,

    navigateTo,

    handleDrawerClose,

    handleDrawerOpen,

    handleSidebarClose,
  };
}

/* =========================================================
 * 13. Mobile drawer content
 * ======================================================= */

export const MobileDrawerContent = memo(function MobileDrawerContent({
  id,

  navigationGroups = SIDEBAR_NAVIGATION_GROUPS,

  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,

  pathname,

  onNavigate,

  onClose,

  dimensions,

  reducedMotion = false,

  showUnavailableModules = true,

  showBrand = true,

  showFooter = true,

  showVersion = true,

  showGroupLabels = true,

  brandName,

  brandSubtitle,

  footerContent,

  styles,

  sidebarSx,

  children,
}) {
  return (
    <Box data-testid={MOBILE_DRAWER_TEST_IDS.content} sx={styles.content}>
      <MobileSidebar
        id={id}
        navigationGroups={navigationGroups}
        registeredPaths={registeredPaths}
        pathname={pathname}
        collapsed={false}
        responsive={false}
        persistPreference={false}
        showCollapseButton={false}
        showUnavailableModules={showUnavailableModules}
        showBrand={showBrand}
        showFooter={showFooter}
        showVersion={showVersion}
        showGroupLabels={showGroupLabels}
        reducedMotion={reducedMotion}
        onNavigate={onNavigate}
        /*
         * MobileDrawer owns navigation closure.
         * Sidebar receives a close handler only for its
         * explicit close button. Repeated closure requests
         * are deduplicated by the drawer controller.
         */

        onClose={onClose}
        dimensions={{
          mobileWidth: dimensions.width,

          mobileHeaderHeight: dimensions.headerHeight,
        }}
        brandName={brandName}
        brandSubtitle={brandSubtitle}
        footerContent={footerContent}
        sx={[styles.sidebar, ...normalizeSx(sidebarSx)]}
      />

      {children}
    </Box>
  );
});

/* =========================================================
 * 14. Modal configuration
 * ======================================================= */

export function createMobileDrawerModalProps(options = EMPTY_OBJECT) {
  const normalized = normalizeMobileDrawerOptions(options);

  return {
    keepMounted: normalized.keepMounted,

    disableAutoFocus: !normalized.autoFocus,

    disableEnforceFocus: !normalized.enforceFocus,

    disableRestoreFocus: !normalized.restoreFocus,

    disableScrollLock: !normalized.lockScroll,
  };
}

/* =========================================================
 * 15. Drawer slot configuration
 * ======================================================= */

export function createMobileDrawerSlotProps({
  id,

  ariaLabel = MOBILE_DRAWER_DEFAULTS.ariaLabel,

  ariaLabelledBy,

  styles,

  transitionDuration,

  paperSx,

  backdropSx,
} = {}) {
  return {
    paper: {
      id,

      role: "dialog",

      "aria-modal": true,

      "aria-label": ariaLabelledBy ? undefined : ariaLabel,

      "aria-labelledby": ariaLabelledBy,

      "data-testid": MOBILE_DRAWER_TEST_IDS.paper,

      sx: [styles?.paper ?? {}, ...normalizeSx(paperSx)],
    },

    backdrop: {
      sx: [styles?.backdrop ?? {}, ...normalizeSx(backdropSx)],

      transitionDuration,
    },
  };
}

/* =========================================================
 * 16. Main reusable MobileDrawer component
 * ======================================================= */

export const MobileDrawer = memo(function MobileDrawer({
  id = MOBILE_DRAWER_IDS.root,

  open = MOBILE_DRAWER_DEFAULTS.open,

  onOpen,

  onClose,

  onNavigate,

  navigationGroups = SIDEBAR_NAVIGATION_GROUPS,

  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,

  variant = MOBILE_DRAWER_DEFAULTS.variant,

  anchor = MOBILE_DRAWER_DEFAULTS.anchor,

  desktopBreakpoint = MOBILE_DRAWER_DEFAULTS.desktopBreakpoint,

  width,

  minimumWidth = MOBILE_DRAWER_DEFAULTS.minimumWidth,

  maximumWidth = MOBILE_DRAWER_DEFAULTS.maximumWidth,

  viewportMargin = MOBILE_DRAWER_DEFAULTS.viewportMargin,

  closeOnNavigation = MOBILE_DRAWER_DEFAULTS.closeOnNavigation,

  closeOnRouteChange = MOBILE_DRAWER_DEFAULTS.closeOnRouteChange,

  closeOnDesktop = MOBILE_DRAWER_DEFAULTS.closeOnDesktop,

  closeOnBackdrop = MOBILE_DRAWER_DEFAULTS.closeOnBackdrop,

  closeOnEscape = MOBILE_DRAWER_DEFAULTS.closeOnEscape,

  enableSwipe = MOBILE_DRAWER_DEFAULTS.enableSwipe,

  enableSwipeToOpen = MOBILE_DRAWER_DEFAULTS.enableSwipeToOpen,

  enableDiscovery = MOBILE_DRAWER_DEFAULTS.enableDiscovery,

  keepMounted = MOBILE_DRAWER_DEFAULTS.keepMounted,

  restoreFocus = MOBILE_DRAWER_DEFAULTS.restoreFocus,

  autoFocus = MOBILE_DRAWER_DEFAULTS.autoFocus,

  enforceFocus = MOBILE_DRAWER_DEFAULTS.enforceFocus,

  lockScroll = MOBILE_DRAWER_DEFAULTS.lockScroll,

  swipeAreaWidth = MOBILE_DRAWER_DEFAULTS.swipeAreaWidth,

  hysteresis = MOBILE_DRAWER_DEFAULTS.hysteresis,

  minFlingVelocity = MOBILE_DRAWER_DEFAULTS.minFlingVelocity,

  transitionEnterDuration,

  transitionExitDuration,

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

  const paperId = `${id}-paper-${generatedId}`;

  const sidebarId = `${id}-navigation-${generatedId}`;

  const controller = useMobileDrawerController({
    open,
    onOpen,
    onClose,
    onNavigate,
    registeredPaths,
    desktopBreakpoint,
    closeOnNavigation,
    closeOnRouteChange,
    closeOnDesktop,
    closeOnBackdrop,
    closeOnEscape,
    reducedMotion,
    disabled,
  });

  const resolvedAnchor = resolveMobileDrawerAnchor(anchor, theme.direction);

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
        reducedMotion: controller.reducedMotion,

        transitionEnterDuration,

        transitionExitDuration,
      }),

    [
      theme,
      controller.reducedMotion,
      transitionEnterDuration,
      transitionExitDuration,
    ],
  );

  const swipeConfiguration = useMemo(
    () =>
      resolveMobileDrawerSwipeConfiguration({
        variant,
        enableSwipe,

        enableSwipeToOpen: enableSwipeToOpen && typeof onOpen === "function",

        enableDiscovery,
        swipeAreaWidth,
        hysteresis,
        minFlingVelocity,

        reducedMotion: controller.reducedMotion,

        isDesktop: controller.isDesktop,
      }),

    [
      variant,
      enableSwipe,
      enableSwipeToOpen,
      onOpen,
      enableDiscovery,
      swipeAreaWidth,
      hysteresis,
      minFlingVelocity,
      controller.reducedMotion,
      controller.isDesktop,
    ],
  );

  const styles = useMemo(
    () =>
      createMobileDrawerStyles(theme, {
        dimensions,

        anchor: resolvedAnchor,

        reducedMotion: controller.reducedMotion,
      }),

    [theme, dimensions, resolvedAnchor, controller.reducedMotion],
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

  const slotProps = createMobileDrawerSlotProps({
    id: paperId,
    ariaLabel,
    ariaLabelledBy,
    styles,
    transitionDuration,
    paperSx,
    backdropSx,
  });

  /*
   * Prevent hidden swipe areas from remaining active
   * on desktop screens or when the drawer is disabled.
   */

  if (disabled || (controller.isDesktop && closeOnDesktop)) {
    return null;
  }

  /*
   * Material UI handles:
   * - Modal focus trapping
   * - Initial focus
   * - Focus restoration
   * - Backdrop dismissal
   * - Escape keyboard handling
   * - Body scroll locking
   *
   * Do not introduce a competing manual focus trap.
   */

  const sharedProps = {
    id,

    open: controller.open,

    anchor: resolvedAnchor,

    onClose: controller.handleDrawerClose,

    variant: "temporary",

    transitionDuration,

    ModalProps: modalProps,

    slotProps,

    disableEscapeKeyDown: !closeOnEscape,

    container,

    "data-testid": MOBILE_DRAWER_TEST_IDS.root,

    "data-mobile-drawer-version": MOBILE_DRAWER_VERSION,

    "data-open": String(controller.open),

    "data-anchor": resolvedAnchor,

    "data-theme": theme.palette.mode,

    "data-reduced-motion": String(controller.reducedMotion),

    "data-swipe-enabled": String(swipeConfiguration.enabled),

    sx: [styles.root, ...normalizeSx(sx)],
  };

  const content = (
    <MobileDrawerContent
      id={sidebarId}
      navigationGroups={navigationGroups}
      registeredPaths={[...controller.registeredPaths]}
      pathname={controller.pathname}
      onNavigate={controller.navigateTo}
      onClose={controller.handleSidebarClose}
      dimensions={dimensions}
      reducedMotion={controller.reducedMotion}
      showUnavailableModules={showUnavailableModules}
      showBrand={showBrand}
      showFooter={showFooter}
      showVersion={showVersion}
      showGroupLabels={showGroupLabels}
      brandName={brandName}
      brandSubtitle={brandSubtitle}
      footerContent={footerContent}
      styles={styles}
      sidebarSx={sidebarSx}
    >
      {children}
    </MobileDrawerContent>
  );

  if (swipeConfiguration.enabled) {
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

MobileDrawer.displayName = "MobileDrawer";

/* =========================================================
 * 17. Standard mobile drawer variant
 * ======================================================= */

export const StandardMobileDrawer = memo(function StandardMobileDrawer(props) {
  return (
    <MobileDrawer
      {...props}
      variant={MOBILE_DRAWER_VARIANTS.STANDARD}
      enableSwipe={false}
      enableSwipeToOpen={false}
      enableDiscovery={false}
    />
  );
});

/* =========================================================
 * 18. Swipeable mobile drawer variant
 * ======================================================= */

export const SwipeableMobileDrawer = memo(function SwipeableMobileDrawer({
  enableSwipe = true,

  enableSwipeToOpen = false,

  ...props
}) {
  return (
    <MobileDrawer
      {...props}
      variant={MOBILE_DRAWER_VARIANTS.SWIPEABLE}
      enableSwipe={enableSwipe}
      enableSwipeToOpen={enableSwipeToOpen}
    />
  );
});

/* =========================================================
 * 19. Tablet navigation drawer variant
 *
 * Remains available below the lg breakpoint.
 * The parent layout must use the same breakpoint.
 * ======================================================= */

export const TabletNavigationDrawer = memo(function TabletNavigationDrawer({
  desktopBreakpoint = "lg",

  ...props
}) {
  return <MobileDrawer {...props} desktopBreakpoint={desktopBreakpoint} />;
});

/* =========================================================
 * 20. Configuration validation
 * ======================================================= */

export function validateMobileDrawerConfiguration(options = EMPTY_OBJECT) {
  const errors = [];

  const warnings = [];

  const normalized = normalizeMobileDrawerOptions(options);

  if (options.open !== undefined && typeof options.open !== "boolean") {
    errors.push("Drawer open state must be a boolean.");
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
    options.desktopBreakpoint !== undefined &&
    !VALID_BREAKPOINTS.includes(options.desktopBreakpoint)
  ) {
    errors.push("Unsupported desktop breakpoint.");
  }

  if (
    options.width !== undefined &&
    (typeof options.width !== "number" ||
      !Number.isFinite(options.width) ||
      options.width <= 0)
  ) {
    errors.push("Drawer width must be a positive number.");
  }

  if (
    options.minimumWidth !== undefined &&
    options.maximumWidth !== undefined &&
    options.minimumWidth > options.maximumWidth
  ) {
    errors.push("Minimum drawer width cannot exceed maximum width.");
  }

  if (options.open === true && typeof options.onClose !== "function") {
    warnings.push("Controlled open drawer requires an onClose callback.");
  }

  if (
    options.enableSwipeToOpen === true &&
    typeof options.onOpen !== "function"
  ) {
    warnings.push("Swipe-to-open requires an onOpen callback.");
  }

  if (options.restoreFocus === false) {
    warnings.push("Automatic focus restoration is disabled.");
  }

  if (options.enforceFocus === false) {
    warnings.push("Modal focus enforcement is disabled.");
  }

  if (options.autoFocus === false) {
    warnings.push("Automatic modal focus is disabled.");
  }

  if (
    options.closeOnBackdrop === false &&
    options.closeOnEscape === false &&
    options.showBrand === false
  ) {
    warnings.push("Provide an alternative accessible drawer close control.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    options: normalized,
  });
}

/* =========================================================
 * 21. Diagnostics
 * ======================================================= */

export function getMobileDrawerDiagnostics() {
  return Object.freeze({
    version: MOBILE_DRAWER_VERSION,

    defaults: MOBILE_DRAWER_DEFAULTS,

    variants: MOBILE_DRAWER_VARIANTS,

    anchors: MOBILE_DRAWER_ANCHORS,

    closeReasons: MOBILE_DRAWER_CLOSE_REASONS,

    validation: validateMobileDrawerConfiguration(),

    features: Object.freeze({
      reusableComponent: true,

      controlledOpenState: true,

      responsiveMobileNavigation: true,

      tabletNavigationVariant: true,

      existingSidebarIntegration: true,

      standardDrawer: true,

      swipeableDrawer: true,

      swipeToOpen: true,

      swipeToClose: true,

      backdropDismissal: true,

      escapeKeyHandling: true,

      routeChangeClosure: true,

      desktopBreakpointClosure: true,

      registeredRouteValidation: true,

      centralizedTheme: true,

      lightMode: true,

      darkMode: true,

      rtlSupport: true,

      reducedMotionSupport: true,

      highContrastSupport: true,

      forcedColorsSupport: true,

      safeAreaSupport: true,

      focusTrap: true,

      focusRestoration: true,

      scrollLock: true,

      appLayoutIntegrationVerified: false,

      runtimeVerified: false,

      browserRenderingVerified: false,

      swipeGesturesVerified: false,

      accessibilityCertified: false,
    }),
  });
}

/* =========================================================
 * 22. Self-checks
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
    "Default configuration is valid",

    () => validateMobileDrawerConfiguration().valid,
  );

  check(
    "Drawer is closed by default",

    () => normalizeMobileDrawerOptions().open === false,
  );

  check(
    "LTR automatically uses left anchor",

    () => resolveMobileDrawerAnchor("auto", "ltr") === "left",
  );

  check(
    "RTL automatically uses right anchor",

    () => resolveMobileDrawerAnchor("auto", "rtl") === "right",
  );

  check(
    "Explicit anchor takes precedence",

    () => resolveMobileDrawerAnchor("left", "rtl") === "left",
  );

  check(
    "Invalid variant uses default",

    () =>
      normalizeMobileDrawerVariant("unknown") ===
      MOBILE_DRAWER_DEFAULTS.variant,
  );

  check(
    "Drawer is visible on mobile when open",

    () =>
      resolveMobileDrawerVisibility({
        open: true,
        isDesktop: false,
      }),
  );

  check(
    "Drawer closes on desktop by default",

    () =>
      !resolveMobileDrawerVisibility({
        open: true,
        isDesktop: true,
      }),
  );

  check(
    "Desktop closure can be disabled",

    () =>
      resolveMobileDrawerVisibility({
        open: true,
        isDesktop: true,
        closeOnDesktop: false,
      }),
  );

  check(
    "Disabled drawer remains hidden",

    () =>
      !resolveMobileDrawerVisibility({
        open: true,
        disabled: true,
      }),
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
    "Additional registered routes are accepted",

    () =>
      validateMobileDrawerNavigation("/projects", ["/dashboard", "/projects"])
        .valid,
  );

  check(
    "External navigation URL is rejected",

    () => !validateMobileDrawerNavigation("https://example.com").valid,
  );

  check(
    "Backdrop closure is enabled by default",

    () => canCloseMobileDrawer(MOBILE_DRAWER_CLOSE_REASONS.BACKDROP),
  );

  check(
    "Backdrop closure can be disabled",

    () =>
      !canCloseMobileDrawer(MOBILE_DRAWER_CLOSE_REASONS.BACKDROP, {
        closeOnBackdrop: false,
      }),
  );

  check(
    "Escape closure can be disabled",

    () =>
      !canCloseMobileDrawer(MOBILE_DRAWER_CLOSE_REASONS.ESCAPE, {
        closeOnEscape: false,
      }),
  );

  check(
    "Route navigation closure can be disabled",

    () =>
      !canCloseMobileDrawer(MOBILE_DRAWER_CLOSE_REASONS.NAVIGATION, {
        closeOnNavigation: false,
      }),
  );

  check(
    "Swipe gestures are enabled by default",

    () => resolveMobileDrawerSwipeConfiguration().enabled,
  );

  check(
    "Swipe-to-open is disabled by default",

    () => resolveMobileDrawerSwipeConfiguration().disableSwipeToOpen,
  );

  check(
    "Reduced motion disables swipe gestures",

    () =>
      !resolveMobileDrawerSwipeConfiguration({
        reducedMotion: true,
      }).enabled,
  );

  check(
    "Desktop disables swipe gestures",

    () =>
      !resolveMobileDrawerSwipeConfiguration({
        isDesktop: true,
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
    "Focus restoration is enabled by default",

    () => createMobileDrawerModalProps().disableRestoreFocus === false,
  );

  check(
    "Focus enforcement is enabled by default",

    () => createMobileDrawerModalProps().disableEnforceFocus === false,
  );

  check(
    "Scroll locking is enabled by default",

    () => createMobileDrawerModalProps().disableScrollLock === false,
  );

  check(
    "Reduced motion removes transition durations",

    () => {
      const duration = resolveMobileDrawerTransition(
        {},
        {
          reducedMotion: true,
        },
      );

      return duration.enter === 0 && duration.exit === 0;
    },
  );

  check(
    "Drawer width respects maximum width",

    () =>
      normalizeMobileDrawerOptions({
        width: 1000,
      }).width === MOBILE_DRAWER_DEFAULTS.maximumWidth,
  );

  check(
    "Drawer width respects minimum width",

    () =>
      normalizeMobileDrawerOptions({
        width: 100,
      }).width === MOBILE_DRAWER_DEFAULTS.minimumWidth,
  );

  check(
    "Default configuration is immutable",

    () => Object.isFrozen(MOBILE_DRAWER_DEFAULTS),
  );

  check(
    "Normalized configuration is immutable",

    () => Object.isFrozen(normalizeMobileDrawerOptions()),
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
 * 23. Public exports
 * ======================================================= */

export const AppMobileDrawer = MobileDrawer;

export const ApplicationMobileDrawer = MobileDrawer;

export const MobileNavigationDrawer = MobileDrawer;

export const AppLayoutMobileDrawer = MobileDrawer;

export const validateMobileDrawer = validateMobileDrawerConfiguration;

export const mobileDrawerService = Object.freeze({
  version: MOBILE_DRAWER_VERSION,

  defaults: MOBILE_DRAWER_DEFAULTS,

  variants: MOBILE_DRAWER_VARIANTS,

  anchors: MOBILE_DRAWER_ANCHORS,

  ids: MOBILE_DRAWER_IDS,

  testIds: MOBILE_DRAWER_TEST_IDS,

  closeReasons: MOBILE_DRAWER_CLOSE_REASONS,

  openReasons: MOBILE_DRAWER_OPEN_REASONS,

  normalizeVariant: normalizeMobileDrawerVariant,

  normalizeOptions: normalizeMobileDrawerOptions,

  normalizeBreakpoint: normalizeMobileDrawerBreakpoint,

  resolveAnchor: resolveMobileDrawerAnchor,

  resolveDimensions: resolveMobileDrawerDimensions,

  resolveTransition: resolveMobileDrawerTransition,

  resolveSwipeConfiguration: resolveMobileDrawerSwipeConfiguration,

  resolveVisibility: resolveMobileDrawerVisibility,

  createRegisteredPaths: createMobileDrawerRegisteredPaths,

  validateNavigation: validateMobileDrawerNavigation,

  canClose: canCloseMobileDrawer,

  createStyles: createMobileDrawerStyles,

  createModalProps: createMobileDrawerModalProps,

  createSlotProps: createMobileDrawerSlotProps,

  validate: validateMobileDrawerConfiguration,

  diagnostics: getMobileDrawerDiagnostics,

  runSelfChecks: runMobileDrawerSelfChecks,
});

export default MobileDrawer;

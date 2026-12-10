/**
 * JewelCAD Studio
 *
 * File: web/src/components/layout/SidebarItem.jsx
 * Phase 2 — Reusable Sidebar Navigation Item
 *
 * Integration:
 * - Compatible with existing SidebarNavigationItem props.
 * - Uses existing Sidebar icon and route utilities.
 * - Uses Material UI centralized theme.
 * - Registered routes are validated before navigation.
 * - Unavailable modules remain disabled.
 * - No authentication or business logic changes.
 *
 * Pending:
 * Sidebar.jsx must integrate this component in a later step.
 * During integration, shared utilities must be extracted into
 * navigationConfig.js to avoid circular module dependencies.
 *
 * Verification:
 * Source code has not been executed against the local project.
 */

import { forwardRef, memo, useCallback, useMemo } from "react";

import {
  Box,
  Chip,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  useMediaQuery,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import { Link, useLocation } from "react-router-dom";

import {
  resolveSidebarIcon,
  isSidebarRouteActive,
  resolveSidebarDimensions,
  createSidebarStyles,
  SIDEBAR_DEFAULT_REGISTERED_PATHS,
} from "./Sidebar.jsx";

import { normalizeHeaderPath, createRegisteredPathSet } from "./Header.jsx";

/* =========================================================
 * 1. Constants
 * ======================================================= */

export const SIDEBAR_ITEM_VERSION = "1.0.0";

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
  collapsed: false,
  exact: false,
  selected: false,
  showBadge: true,
  showDisabledIndicator: true,
  showUnavailableLabel: false,
  showTooltip: true,
  validateRegisteredRoute: true,
  minimumTouchTarget: 44,
  compactHeight: 44,
  standardHeight: 48,
  workspaceHeight: 44,
  maximumBadgeCount: 99,
  tooltipEnterDelay: 350,
  tooltipLeaveDelay: 0,
  variant: SIDEBAR_ITEM_VARIANTS.STANDARD,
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

const EMPTY_OBJECT = Object.freeze({});

const EMPTY_ITEM = Object.freeze({
  id: "",
  label: "",
  path: "",
  available: false,
  disabled: true,
});

/* =========================================================
 * 2. General utilities
 * ======================================================= */

function normalizeText(value, fallback = "") {
  if (typeof value !== "string") {
    return fallback;
  }

  return value.trim() || fallback;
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

function normalizeBoolean(value, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/* =========================================================
 * 3. Variant normalization
 * ======================================================= */

export function normalizeSidebarItemVariant(variant) {
  return Object.values(SIDEBAR_ITEM_VARIANTS).includes(variant)
    ? variant
    : SIDEBAR_ITEM_VARIANTS.STANDARD;
}

export function normalizeSidebarItemBadgeColor(color) {
  return SIDEBAR_ITEM_BADGE_COLORS.includes(color) ? color : "primary";
}

/* =========================================================
 * 4. Route validation
 * ======================================================= */

export function validateSidebarItemRoute(
  path,
  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,
) {
  const normalizedPath = normalizeHeaderPath(path);

  if (!normalizedPath) {
    return Object.freeze({
      valid: false,
      registered: false,
      path: null,
      reason: "Invalid navigation path",
    });
  }

  const registered = createRegisteredPathSet(
    registeredPaths instanceof Set ? [...registeredPaths] : registeredPaths,
  );

  const exists = registered.has(normalizedPath);

  return Object.freeze({
    valid: exists,
    registered: exists,
    path: normalizedPath,
    reason: exists ? "" : "Coming soon",
  });
}

export function isSidebarItemRouteRegistered(path, registeredPaths) {
  return validateSidebarItemRoute(path, registeredPaths).registered;
}

/* =========================================================
 * 5. Badge normalization
 * ======================================================= */

export function normalizeSidebarItemBadge(
  badge,
  maximumCount = SIDEBAR_ITEM_DEFAULTS.maximumBadgeCount,
) {
  const maximum =
    Number.isSafeInteger(maximumCount) && maximumCount > 0
      ? maximumCount
      : SIDEBAR_ITEM_DEFAULTS.maximumBadgeCount;

  const configuration = isObject(badge) ? badge : { value: badge };

  const value =
    configuration.value ?? configuration.count ?? configuration.label;

  const color = normalizeSidebarItemBadgeColor(configuration.color);

  const variant = configuration.variant === "filled" ? "filled" : "outlined";

  if (
    configuration.hidden === true ||
    value === null ||
    value === undefined ||
    value === false
  ) {
    return Object.freeze({
      visible: false,
      label: "",
      accessibleLabel: "",
      color,
      variant,
    });
  }

  if (typeof value === "number") {
    if (
      !Number.isSafeInteger(value) ||
      value < 0 ||
      (value === 0 && configuration.showZero !== true)
    ) {
      return Object.freeze({
        visible: false,
        label: "",
        accessibleLabel: "",
        color,
        variant,
      });
    }

    return Object.freeze({
      visible: true,

      label: value > maximum ? `${maximum}+` : String(value),

      accessibleLabel: normalizeText(
        configuration.accessibleLabel,
        `${value} notifications`,
      ),

      color,

      variant,
    });
  }

  const label = normalizeText(value);

  return Object.freeze({
    visible: Boolean(label),

    label,

    accessibleLabel: normalizeText(configuration.accessibleLabel, label),

    color,

    variant,
  });
}

/* =========================================================
 * 6. Navigation item normalization
 * ======================================================= */

export function normalizeSidebarItem(
  item = EMPTY_ITEM,
  options = EMPTY_OBJECT,
) {
  const source = isObject(item) ? item : EMPTY_ITEM;

  const id = normalizeText(source.id);

  const label = normalizeText(source.label);

  const path = normalizeHeaderPath(source.path);

  const validItem = Boolean(id && label && path);

  const hasRegisteredPaths = options.registeredPaths !== undefined;

  /*
   * Explicit registered paths take precedence.
   * Previously normalized Sidebar items may carry a
   * registeredRoute flag from the parent configuration.
   */

  const registered = hasRegisteredPaths
    ? isSidebarItemRouteRegistered(path, options.registeredPaths)
    : typeof source.registeredRoute === "boolean"
      ? source.registeredRoute
      : isSidebarItemRouteRegistered(path, SIDEBAR_DEFAULT_REGISTERED_PATHS);

  const available =
    validItem &&
    registered &&
    source.available !== false &&
    source.disabled !== true &&
    options.disabled !== true;

  const disabledReason = available
    ? ""
    : normalizeText(
        options.disabledReason ?? source.disabledReason,

        !validItem
          ? "Invalid navigation item"
          : !registered
            ? "Coming soon"
            : "Unavailable",
      );

  const badge = normalizeSidebarItemBadge(
    options.badge ?? source.badge,

    options.maximumBadgeCount,
  );

  return Object.freeze({
    ...source,

    id,

    label,

    path,

    valid: validItem,

    iconKey: normalizeText(source.iconKey, id),

    icon: resolveSidebarIcon(source.iconKey ?? id, source.icon),

    description: normalizeText(source.description),

    registeredRoute: registered,

    available,

    disabled: !available,

    disabledReason,

    hidden: source.hidden === true || options.hidden === true,

    exact: normalizeBoolean(options.exact, source.exact === true),

    badge,
  });
}

/* =========================================================
 * 7. Active state resolution
 * ======================================================= */

export function resolveSidebarItemActiveState({
  item = EMPTY_ITEM,
  pathname,
  selected,
  exact,
} = {}) {
  if (item.disabled === true || item.available !== true || !item.path) {
    return false;
  }

  if (typeof selected === "boolean") {
    return selected;
  }

  return isSidebarRouteActive(
    pathname,

    item.path,

    normalizeBoolean(exact, item.exact === true),
  );
}

export function resolveSidebarItemState({
  item = EMPTY_ITEM,
  selected = false,
} = {}) {
  if (item.disabled === true || item.available !== true) {
    return SIDEBAR_ITEM_STATES.DISABLED;
  }

  return selected ? SIDEBAR_ITEM_STATES.ACTIVE : SIDEBAR_ITEM_STATES.DEFAULT;
}

/* =========================================================
 * 8. Accessible label generation
 * ======================================================= */

export function createSidebarItemAccessibleLabel({
  item = EMPTY_ITEM,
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
  item = EMPTY_ITEM,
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
 * 9. Theme dimensions
 * ======================================================= */

export function resolveSidebarItemDimensions(theme, options = EMPTY_OBJECT) {
  const sidebarDimensions = resolveSidebarDimensions(theme);

  const accessibility = theme.jewelcad?.accessibility ?? EMPTY_OBJECT;

  const variant = normalizeSidebarItemVariant(options.variant);

  const minimumTouchTarget = Math.max(
    SIDEBAR_ITEM_DEFAULTS.minimumTouchTarget,

    positiveNumber(
      accessibility.minimumTouchTarget,

      sidebarDimensions.minimumTouchTarget,
    ),
  );

  const variantHeight =
    variant === SIDEBAR_ITEM_VARIANTS.COMPACT
      ? SIDEBAR_ITEM_DEFAULTS.compactHeight
      : variant === SIDEBAR_ITEM_VARIANTS.WORKSPACE
        ? SIDEBAR_ITEM_DEFAULTS.workspaceHeight
        : SIDEBAR_ITEM_DEFAULTS.standardHeight;

  return Object.freeze({
    minimumTouchTarget,

    height: Math.max(
      minimumTouchTarget,

      positiveNumber(options.height, variantHeight),
    ),

    iconSize: positiveNumber(
      options.iconSize,

      sidebarDimensions.iconSize,
    ),

    collapsedWidth: sidebarDimensions.collapsedWidth,

    badgeHeight: 20,

    collapsedBadgeSize: 18,

    borderRadius: positiveNumber(theme.shape?.borderRadius, 8),
  });
}

/* =========================================================
 * 10. Centralized component styles
 * ======================================================= */

export function createSidebarItemStyles(theme, options = EMPTY_OBJECT) {
  const collapsed = options.collapsed === true;

  const reducedMotion =
    options.reducedMotion === true ||
    theme.jewelcad?.metadata?.reducedMotion === true;

  const highContrast = theme.jewelcad?.metadata?.highContrast === true;

  const dimensions = resolveSidebarItemDimensions(theme, options);

  const baseStyles = createSidebarStyles(theme, {
    collapsed,
    reducedMotion,
  });

  const primary = theme.palette.primary.main;

  const focusColor =
    theme.jewelcad?.accessibility?.focus?.color ??
    theme.jewelcad?.accessibility?.focusColor ??
    primary;

  const focusWidth = highContrast ? 3 : 2;

  return {
    root: {
      ...baseStyles.itemContainer,

      position: "relative",

      listStyle: "none",

      minWidth: 0,

      maxWidth: "100%",
    },

    tooltipWrapper: {
      display: "block",

      width: "100%",

      minWidth: 0,
    },

    button: {
      ...baseStyles.item,

      position: "relative",

      display: "flex",

      minHeight: dimensions.height,

      width: "100%",

      minWidth: 0,

      maxWidth: "100%",

      justifyContent: collapsed ? "center" : "flex-start",

      textDecoration: "none",

      fontFamily: "inherit",

      borderRadius: `${dimensions.borderRadius}px`,

      overflow: "visible",

      "&:focus-visible, &.Mui-focusVisible": {
        outline: `${focusWidth}px solid ${focusColor}`,

        outlineOffset: "-3px",
      },

      '&[aria-disabled="true"]': {
        cursor: "not-allowed",
      },

      "&.Mui-selected": {
        ...baseStyles.item["&.Mui-selected"],

        fontWeight: 600,

        borderColor: highContrast ? primary : alpha(primary, 0.24),
      },

      "@media (pointer: coarse)": {
        minHeight: Math.max(dimensions.height, 48),
      },

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",

        animation: "none",
      },

      "@media (forced-colors: active)": {
        "&.Mui-selected": {
          borderColor: "Highlight",

          color: "Highlight",
        },

        "&.Mui-disabled": {
          color: "GrayText",

          opacity: 1,
        },

        "&:focus-visible, &.Mui-focusVisible": {
          outline: "2px solid Highlight",
        },
      },

      ...(reducedMotion
        ? {
            transition: "none",

            animation: "none",
          }
        : {}),
    },

    icon: {
      ...baseStyles.itemIcon,

      position: "relative",

      display: "flex",

      alignItems: "center",

      justifyContent: "center",

      flexShrink: 0,

      minWidth: collapsed ? 0 : 28,

      color: "inherit",

      "& .MuiSvgIcon-root": {
        fontSize: dimensions.iconSize,
      },
    },

    text: {
      ...baseStyles.itemText,

      flex: "1 1 auto",

      minWidth: 0,

      my: 0,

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
      ...baseStyles.selectedItemText,

      "& .MuiListItemText-primary": {
        fontWeight: 650,
      },
    },

    badge: {
      ...baseStyles.itemBadge,

      flexShrink: 0,

      minWidth: 20,

      maxWidth: 72,

      height: dimensions.badgeHeight,

      fontSize: "0.625rem",

      fontWeight: 650,

      fontVariantNumeric: "tabular-nums",

      "& .MuiChip-label": {
        px: 0.75,

        overflow: "hidden",

        textOverflow: "ellipsis",

        whiteSpace: "nowrap",
      },
    },

    collapsedBadge: {
      position: "absolute",

      insetBlockStart: -7,

      insetInlineEnd: -9,

      zIndex: 1,

      minWidth: dimensions.collapsedBadgeSize,

      height: dimensions.collapsedBadgeSize,

      maxWidth: 32,

      px: 0.375,

      fontSize: "0.5625rem",

      fontWeight: 700,

      fontVariantNumeric: "tabular-nums",

      pointerEvents: "none",

      "& .MuiChip-label": {
        px: 0.25,
      },
    },

    disabledIndicator: {
      ...baseStyles.lockedIcon,

      flexShrink: 0,

      fontSize: 13,

      color: "inherit",
    },

    unavailableLabel: {
      flexShrink: 0,

      maxWidth: 64,

      height: 20,

      fontSize: "0.625rem",

      "& .MuiChip-label": {
        px: 0.75,
      },
    },
  };
}

/* =========================================================
 * 11. Navigation event utilities
 * ======================================================= */

export function isModifiedSidebarNavigationEvent(event) {
  return Boolean(
    event &&
      (event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        (typeof event.button === "number" && event.button !== 0)),
  );
}

export function canNavigateSidebarItem(item) {
  return Boolean(
    item &&
      item.valid === true &&
      item.registeredRoute === true &&
      item.available === true &&
      item.disabled !== true &&
      item.hidden !== true &&
      item.path,
  );
}

/* =========================================================
 * 12. Sidebar item controller
 * ======================================================= */

export function useSidebarItemController({
  item = EMPTY_ITEM,
  pathname,
  selected,
  exact,
  collapsed = false,
  disabled,
  disabledReason,
  hidden,
  registeredPaths,
  badge,
  maximumBadgeCount,
  reducedMotion: explicitReducedMotion,
  showBadge = true,
  showTooltip = true,
  showDescriptionTooltip = false,
  onNavigate,
  onClick,
} = {}) {
  const theme = useTheme();

  const location = useLocation();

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

  const normalizedItem = useMemo(
    () =>
      normalizeSidebarItem(item, {
        exact,
        disabled,
        disabledReason,
        hidden,
        registeredPaths,
        badge,
        maximumBadgeCount,
      }),

    [
      item,
      exact,
      disabled,
      disabledReason,
      hidden,
      registeredPaths,
      badge,
      maximumBadgeCount,
    ],
  );

  const effectivePathname = pathname ?? location.pathname;

  const active = resolveSidebarItemActiveState({
    item: normalizedItem,

    pathname: effectivePathname,

    selected,

    exact,
  });

  const state = resolveSidebarItemState({
    item: normalizedItem,

    selected: active,
  });

  const accessibleLabel = createSidebarItemAccessibleLabel({
    item: normalizedItem,

    badge: normalizedItem.badge,

    showBadge,
  });

  const tooltip = createSidebarItemTooltip({
    item: normalizedItem,

    collapsed,

    showTooltip,

    showDescription: showDescriptionTooltip,
  });

  const handleClick = useCallback(
    (event) => {
      if (!canNavigateSidebarItem(normalizedItem)) {
        event.preventDefault();

        event.stopPropagation();

        return;
      }

      const clickResult = onClick?.(event, normalizedItem);

      if (clickResult === false || event.defaultPrevented) {
        event.preventDefault();

        return;
      }

      /*
       * Preserve native link behavior for opening a route
       * in a new tab or window.
       */

      if (isModifiedSidebarNavigationEvent(event)) {
        return;
      }

      /*
       * Existing Sidebar.jsx supplies an onNavigate
       * controller. When provided, it owns navigation.
       * Otherwise React Router Link handles navigation.
       */

      if (typeof onNavigate === "function") {
        event.preventDefault();

        onNavigate(normalizedItem.path);
      }
    },

    [normalizedItem, onNavigate, onClick],
  );

  return {
    item: normalizedItem,

    pathname: effectivePathname,

    active,

    state,

    collapsed,

    reducedMotion,

    accessibleLabel,

    tooltip,

    canNavigate: canNavigateSidebarItem(normalizedItem),

    handleClick,
  };
}

/* =========================================================
 * 13. Reusable notification badge
 * ======================================================= */

export const SidebarItemBadge = memo(function SidebarItemBadge({
  badge,
  collapsed = false,
  styles,
  sx,
}) {
  if (!badge?.visible) {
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
      sx={[
        styles.badge,

        collapsed ? styles.collapsedBadge : {},

        ...normalizeSx(sx),
      ]}
    />
  );
});

/* =========================================================
 * 14. Reusable navigation icon
 * ======================================================= */

export const SidebarItemIcon = memo(function SidebarItemIcon({
  item,
  collapsed = false,
  showBadge = true,
  styles,
  sx,
}) {
  const Icon = resolveSidebarIcon(
    item.iconKey ?? item.id,

    item.icon,
  );

  return (
    <ListItemIcon
      aria-hidden="true"
      data-testid={SIDEBAR_ITEM_TEST_IDS.icon}
      sx={[styles.icon, ...normalizeSx(sx)]}
    >
      <Icon fontSize="small" aria-hidden="true" focusable="false" />

      {collapsed && showBadge && !item.disabled && (
        <SidebarItemBadge badge={item.badge} collapsed styles={styles} />
      )}
    </ListItemIcon>
  );
});

/* =========================================================
 * 15. Navigation label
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
      sx={[
        styles.text,

        selected ? styles.selectedText : {},

        ...normalizeSx(sx),
      ]}
    />
  );
});

/* =========================================================
 * 16. Disabled module indicator
 * ======================================================= */

export const SidebarItemDisabledIndicator = memo(
  function SidebarItemDisabledIndicator({
    showLabel = false,
    label = "Soon",
    styles,
  }) {
    const LockIcon = resolveSidebarIcon("locked");

    if (showLabel) {
      return (
        <Chip
          component="span"
          size="small"
          label={label}
          variant="outlined"
          aria-hidden="true"
          data-testid={SIDEBAR_ITEM_TEST_IDS.unavailableLabel}
          sx={styles.unavailableLabel}
        />
      );
    }

    return (
      <LockIcon
        aria-hidden="true"
        focusable="false"
        data-testid={SIDEBAR_ITEM_TEST_IDS.disabledIndicator}
        sx={styles.disabledIndicator}
      />
    );
  },
);

/* =========================================================
 * 17. Sidebar item tooltip
 * ======================================================= */

export const SidebarItemTooltip = memo(function SidebarItemTooltip({
  title,
  placement = "right",
  reducedMotion = false,
  enterDelay = SIDEBAR_ITEM_DEFAULTS.tooltipEnterDelay,
  leaveDelay = SIDEBAR_ITEM_DEFAULTS.tooltipLeaveDelay,
  styles,
  children,
}) {
  return (
    <Tooltip
      title={title || ""}
      placement={placement}
      disableInteractive
      disableHoverListener={!title}
      disableFocusListener={!title}
      disableTouchListener={!title}
      enterDelay={reducedMotion ? 0 : enterDelay}
      leaveDelay={leaveDelay}
      slotProps={{
        transition: {
          timeout: reducedMotion ? 0 : undefined,
        },
      }}
    >
      <Box component="span" sx={styles.tooltipWrapper}>
        {children}
      </Box>
    </Tooltip>
  );
});

/* =========================================================
 * 18. Main SidebarItem component
 * ======================================================= */

export const SidebarItem = memo(
  forwardRef(function SidebarItem(
    {
      item = EMPTY_ITEM,

      pathname,

      selected,

      exact,

      collapsed = SIDEBAR_ITEM_DEFAULTS.collapsed,

      variant = SIDEBAR_ITEM_DEFAULTS.variant,

      registeredPaths,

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

      unavailableLabel = "Soon",

      reducedMotion,

      tooltipPlacement,

      tooltipEnterDelay,

      tooltipLeaveDelay,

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

    const normalizedVariant = normalizeSidebarItemVariant(variant);

    const controller = useSidebarItemController({
      item,
      pathname,
      selected,
      exact,
      collapsed,
      disabled,
      disabledReason,
      hidden,
      registeredPaths,
      badge,
      maximumBadgeCount,
      reducedMotion,
      showBadge,
      showTooltip,
      showDescriptionTooltip,
      onNavigate,
      onClick,
    });

    const navigationItem = controller.item;

    const styles = useMemo(() => {
      const generated = createSidebarItemStyles(theme, {
        collapsed,

        variant: normalizedVariant,

        reducedMotion: controller.reducedMotion,

        height,

        iconSize,
      });

      /*
       * Compatibility with existing Sidebar.jsx
       * style slot names.
       */

      return {
        ...generated,

        root: [parentStyles?.itemContainer ?? {}, generated.root],

        button: [parentStyles?.item ?? {}, generated.button],

        icon: [parentStyles?.itemIcon ?? {}, generated.icon],

        text: [parentStyles?.itemText ?? {}, generated.text],

        selectedText: [
          parentStyles?.selectedItemText ?? {},

          generated.selectedText,
        ],

        badge: [parentStyles?.itemBadge ?? {}, generated.badge],

        disabledIndicator: [
          parentStyles?.lockedIcon ?? {},

          generated.disabledIndicator,
        ],
      };
    }, [
      theme,
      collapsed,
      normalizedVariant,
      controller.reducedMotion,
      height,
      iconSize,
      parentStyles,
    ]);

    const placement =
      tooltipPlacement ?? (theme.direction === "rtl" ? "left" : "right");

    if (navigationItem.hidden || !navigationItem.valid) {
      return null;
    }

    const available = controller.canNavigate;

    const active = controller.active && available;

    /*
     * Enabled items use actual React Router links.
     * Disabled items have no href or navigation target.
     */

    const navigationProps = available
      ? {
          component: Link,

          to: navigationItem.path,
        }
      : {
          component: "button",

          type: "button",

          disabled: true,

          tabIndex: -1,
        };

    return (
      <ListItem
        disablePadding
        data-testid={SIDEBAR_ITEM_TEST_IDS.root}
        data-item-id={navigationItem.id}
        data-state={controller.state}
        sx={[...normalizeSx(styles.root), ...normalizeSx(sx)]}
      >
        <SidebarItemTooltip
          title={controller.tooltip}
          placement={placement}
          reducedMotion={controller.reducedMotion}
          enterDelay={tooltipEnterDelay}
          leaveDelay={tooltipLeaveDelay}
          styles={styles}
        >
          <ListItemButton
            {...navigationProps}
            ref={ref}
            selected={active}
            disabled={!available}
            aria-label={controller.accessibleLabel}
            aria-current={active ? "page" : undefined}
            aria-disabled={!available ? true : undefined}
            onClick={controller.handleClick}
            data-testid={testId}
            data-navigation-id={navigationItem.id}
            data-navigation-path={navigationItem.path}
            data-available={String(available)}
            data-selected={String(active)}
            data-collapsed={String(collapsed)}
            data-variant={normalizedVariant}
            data-theme={theme.palette.mode}
            data-reduced-motion={String(controller.reducedMotion)}
            sx={[...normalizeSx(styles.button), ...normalizeSx(buttonSx)]}
          >
            <SidebarItemIcon
              item={navigationItem}
              collapsed={collapsed}
              showBadge={showBadge}
              styles={{
                ...styles,

                icon: normalizeSx(styles.icon),
              }}
              sx={iconSx}
            />

            {!collapsed && (
              <>
                <SidebarItemLabel
                  label={navigationItem.label}
                  selected={active}
                  styles={styles}
                  sx={labelSx}
                />

                {available && showBadge && (
                  <SidebarItemBadge
                    badge={navigationItem.badge}
                    styles={styles}
                    sx={badgeSx}
                  />
                )}

                {!available && showDisabledIndicator && (
                  <SidebarItemDisabledIndicator
                    showLabel={showUnavailableLabel}
                    label={unavailableLabel}
                    styles={styles}
                  />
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
 * 19. Compact sidebar item
 * ======================================================= */

export const CompactSidebarItem = memo(function CompactSidebarItem(props) {
  return <SidebarItem {...props} variant={SIDEBAR_ITEM_VARIANTS.COMPACT} />;
});

/* =========================================================
 * 20. Workspace sidebar item
 * ======================================================= */

export const WorkspaceSidebarItem = memo(function WorkspaceSidebarItem({
  collapsed = true,
  ...props
}) {
  return (
    <SidebarItem
      {...props}
      collapsed={collapsed}
      variant={SIDEBAR_ITEM_VARIANTS.WORKSPACE}
    />
  );
});

/* =========================================================
 * 21. Sidebar item configuration validation
 * ======================================================= */

export function validateSidebarItemConfiguration(item, options = EMPTY_OBJECT) {
  const errors = [];

  const warnings = [];

  if (!isObject(item)) {
    errors.push("Sidebar item must be an object.");
  }

  const normalized = normalizeSidebarItem(item, options);

  if (!normalized.id) {
    errors.push("Sidebar item ID is required.");
  }

  if (!normalized.label) {
    errors.push("Sidebar item label is required.");
  }

  if (!normalized.path) {
    errors.push("A valid internal navigation path is required.");
  }

  if (normalized.path && !normalized.registeredRoute) {
    warnings.push(`Unregistered route: ${normalized.path}`);
  }

  if (
    options.variant !== undefined &&
    !Object.values(SIDEBAR_ITEM_VARIANTS).includes(options.variant)
  ) {
    errors.push("Unsupported sidebar item variant.");
  }

  if (
    options.collapsed !== undefined &&
    typeof options.collapsed !== "boolean"
  ) {
    errors.push("Collapsed state must be a boolean.");
  }

  if (options.selected !== undefined && typeof options.selected !== "boolean") {
    errors.push("Selected state must be a boolean.");
  }

  if (
    options.maximumBadgeCount !== undefined &&
    (!Number.isSafeInteger(options.maximumBadgeCount) ||
      options.maximumBadgeCount <= 0)
  ) {
    errors.push("Maximum badge count must be a positive integer.");
  }

  if (
    options.registeredPaths !== undefined &&
    !Array.isArray(options.registeredPaths) &&
    !(options.registeredPaths instanceof Set)
  ) {
    errors.push("Registered paths must be an array or Set.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    item: normalized,

    canNavigate: canNavigateSidebarItem(normalized),
  });
}

/* =========================================================
 * 22. Diagnostics
 * ======================================================= */

export function getSidebarItemDiagnostics() {
  return Object.freeze({
    version: SIDEBAR_ITEM_VERSION,

    defaults: SIDEBAR_ITEM_DEFAULTS,

    variants: SIDEBAR_ITEM_VARIANTS,

    states: SIDEBAR_ITEM_STATES,

    features: Object.freeze({
      reusableComponent: true,

      centralizedIconRegistry: true,

      centralizedTheme: true,

      lightMode: true,

      darkMode: true,

      expandedNavigation: true,

      collapsedNavigation: true,

      activeRouteHighlighting: true,

      nestedRouteMatching: true,

      exactRouteMatching: true,

      registeredRouteValidation: true,

      disabledUpcomingModules: true,

      reactRouterLinks: true,

      modifiedClickSupport: true,

      notificationBadges: true,

      collapsedNotificationBadges: true,

      keyboardNavigation: true,

      accessibleLabels: true,

      ariaCurrentPage: true,

      disabledNavigationProtection: true,

      minimumTouchTargets: true,

      reducedMotionSupport: true,

      highContrastSupport: true,

      forcedColorsSupport: true,

      rtlSupport: true,

      controlledSelection: true,

      sidebarIntegrationVerified: false,

      runtimeVerified: false,

      browserRenderingVerified: false,

      accessibilityCertified: false,
    }),
  });
}

/* =========================================================
 * 23. Self-checks
 * ======================================================= */

export function runSidebarItemSelfChecks() {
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

  const dashboard = {
    id: "dashboard",

    label: "Dashboard",

    path: "/dashboard",

    iconKey: "dashboard",
  };

  const projects = {
    id: "projects",

    label: "Projects",

    path: "/projects",

    iconKey: "projects",
  };

  const registeredPaths = ["/dashboard", "/projects"];

  const dashboardItem = normalizeSidebarItem(dashboard, {
    registeredPaths,
  });

  const projectsItem = normalizeSidebarItem(projects, {
    registeredPaths,
  });

  check(
    "Valid dashboard configuration",

    () => validateSidebarItemConfiguration(dashboard).valid,
  );

  check(
    "Dashboard route is registered",

    () => isSidebarItemRouteRegistered("/dashboard"),
  );

  check(
    "Unregistered routes are disabled",

    () => normalizeSidebarItem(projects).disabled,
  );

  check(
    "Registered project route is enabled",

    () => projectsItem.available,
  );

  check(
    "Registered dashboard can navigate",

    () => canNavigateSidebarItem(dashboardItem),
  );

  check(
    "Explicit disabled state prevents navigation",

    () =>
      !canNavigateSidebarItem(
        normalizeSidebarItem({
          ...dashboard,

          disabled: true,
        }),
      ),
  );

  check(
    "Exact dashboard route is active",

    () =>
      resolveSidebarItemActiveState({
        item: dashboardItem,

        pathname: "/dashboard",
      }),
  );

  check(
    "Nested project route is active",

    () =>
      resolveSidebarItemActiveState({
        item: projectsItem,

        pathname: "/projects/123",
      }),
  );

  check(
    "Similar route prefix is not active",

    () =>
      !resolveSidebarItemActiveState({
        item: projectsItem,

        pathname: "/projects-archive",
      }),
  );

  check(
    "Exact matching excludes nested routes",

    () =>
      !resolveSidebarItemActiveState({
        item: projectsItem,

        pathname: "/projects/123",

        exact: true,
      }),
  );

  check(
    "Controlled selection takes precedence",

    () =>
      !resolveSidebarItemActiveState({
        item: dashboardItem,

        pathname: "/dashboard",

        selected: false,
      }),
  );

  check(
    "Disabled items cannot become active",

    () =>
      !resolveSidebarItemActiveState({
        item: normalizeSidebarItem(projects),

        pathname: "/projects",

        selected: true,
      }),
  );

  check(
    "Numeric badge is supported",

    () => normalizeSidebarItemBadge(12).label === "12",
  );

  check(
    "Large badge count is capped",

    () => normalizeSidebarItemBadge(150).label === "99+",
  );

  check(
    "Zero badge is hidden by default",

    () => !normalizeSidebarItemBadge(0).visible,
  );

  check(
    "Explicit zero badge can be displayed",

    () =>
      normalizeSidebarItemBadge({
        count: 0,

        showZero: true,
      }).visible,
  );

  check(
    "Negative badge counts are rejected",

    () => !normalizeSidebarItemBadge(-1).visible,
  );

  check(
    "Text badge is supported",

    () => normalizeSidebarItemBadge("New").label === "New",
  );

  check(
    "Collapsed navigation includes tooltip",

    () =>
      createSidebarItemTooltip({
        item: dashboardItem,

        collapsed: true,
      }) === "Dashboard",
  );

  check(
    "Expanded navigation avoids duplicate tooltip",

    () =>
      createSidebarItemTooltip({
        item: dashboardItem,

        collapsed: false,
      }) === "",
  );

  check(
    "Unavailable tooltip includes reason",

    () =>
      createSidebarItemTooltip({
        item: normalizeSidebarItem(projects),
      }).includes("Coming soon"),
  );

  check(
    "External URL is rejected",

    () => !validateSidebarItemRoute("https://example.com").valid,
  );

  check(
    "Protocol-relative URL is rejected",

    () => !validateSidebarItemRoute("//example.com").valid,
  );

  check(
    "Normalized item is immutable",

    () => Object.isFrozen(dashboardItem),
  );

  check(
    "Invalid variant uses standard fallback",

    () =>
      normalizeSidebarItemVariant("unknown") === SIDEBAR_ITEM_VARIANTS.STANDARD,
  );

  check(
    "Modified navigation event is recognized",

    () =>
      isModifiedSidebarNavigationEvent({
        ctrlKey: true,

        button: 0,
      }),
  );

  check(
    "Normal navigation event is recognized",

    () =>
      !isModifiedSidebarNavigationEvent({
        ctrlKey: false,

        button: 0,
      }),
  );

  check(
    "Hidden navigation cannot be activated",

    () =>
      !canNavigateSidebarItem(
        normalizeSidebarItem({
          ...dashboard,

          hidden: true,
        }),
      ),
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

export const SidebarNavigationItem = SidebarItem;

export const NavigationItem = SidebarItem;

export const AppSidebarItem = SidebarItem;

export const validateSidebarItem = validateSidebarItemConfiguration;

export const sidebarItemService = Object.freeze({
  version: SIDEBAR_ITEM_VERSION,

  defaults: SIDEBAR_ITEM_DEFAULTS,

  variants: SIDEBAR_ITEM_VARIANTS,

  states: SIDEBAR_ITEM_STATES,

  testIds: SIDEBAR_ITEM_TEST_IDS,

  normalizeVariant: normalizeSidebarItemVariant,

  normalizeBadgeColor: normalizeSidebarItemBadgeColor,

  normalizeBadge: normalizeSidebarItemBadge,

  normalizeItem: normalizeSidebarItem,

  validateRoute: validateSidebarItemRoute,

  isRouteRegistered: isSidebarItemRouteRegistered,

  resolveActiveState: resolveSidebarItemActiveState,

  resolveState: resolveSidebarItemState,

  createAccessibleLabel: createSidebarItemAccessibleLabel,

  createTooltip: createSidebarItemTooltip,

  resolveDimensions: resolveSidebarItemDimensions,

  createStyles: createSidebarItemStyles,

  canNavigate: canNavigateSidebarItem,

  isModifiedNavigationEvent: isModifiedSidebarNavigationEvent,

  validate: validateSidebarItemConfiguration,

  diagnostics: getSidebarItemDiagnostics,

  runSelfChecks: runSidebarItemSelfChecks,
});

export default SidebarItem;

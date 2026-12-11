/**
 * JewelCAD Studio
 * Phase 2 — Reusable UI Components
 *
 * File: web/src/components/common/SectionHeader.jsx
 *
 * Dependencies:
 * - React
 * - Material UI
 * - Material UI Icons
 * - PageHeader.jsx
 * - Centralized JewelCAD Material UI theme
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
  Chip,
  Collapse,
  Divider,
  IconButton,
  Paper,
  Skeleton,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { ExpandLessRounded, ExpandMoreRounded } from "@mui/icons-material";

import { alpha } from "@mui/material/styles";

import { DEFAULT_REGISTERED_PATHS } from "../../config/navigationConfig";

import {
  PAGE_HEADER_DEFAULTS,
  PageHeaderActionButton,
  PageHeaderRefreshButton,
  PageHeaderStatusChip,
  mergePageHeaderSx,
  normalizePageHeaderAction,
  normalizePageHeaderActions,
  resolvePageHeaderThemeTokens,
} from "./PageHeader";

/* =========================================================
 * 1. Component constants
 * ======================================================= */

export const SECTION_HEADER_VERSION = "1.0.0";

export const SECTION_HEADER_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  PANEL: "panel",
  WORKSPACE: "workspace",
  ELEVATED: "elevated",
});

export const SECTION_HEADER_ALIGNMENTS = Object.freeze({
  START: "start",
  CENTER: "center",
  END: "end",
});

export const SECTION_HEADER_EXPANSION_REASONS = Object.freeze({
  TOGGLE: "toggle",
  PROGRAMMATIC: "programmatic",
});

export const SECTION_HEADER_DEFAULTS = Object.freeze({
  title: "",
  subtitle: "",
  description: "",

  variant: SECTION_HEADER_VARIANTS.STANDARD,

  titleComponent: "h2",

  alignment: SECTION_HEADER_ALIGNMENTS.CENTER,

  loading: false,
  refreshing: false,
  disabled: false,

  collapsible: false,
  defaultExpanded: true,

  mountOnEnter: false,
  unmountOnExit: false,

  showDivider: false,
  showContentDivider: false,
  showRefreshButton: false,
  showCount: true,
  showBadge: true,
  showZeroCount: true,
  showExpandButton: true,

  disableActionsWhenCollapsed: false,

  maximumCount: 999,

  minimumTouchTarget: 44,

  iconSize: 22,

  transitionDuration: 200,

  sticky: false,
  stickyOffset: 0,

  expandLabel: "Expand section",
  collapseLabel: "Collapse section",
  refreshLabel: "Refresh section",

  loadingLabel: "Loading section",
  refreshingLabel: "Refreshing section",

  enforceRegisteredRoutes: true,
});

export const SECTION_HEADER_TEST_IDS = Object.freeze({
  root: "section-header",
  header: "section-header-main",
  title: "section-header-title",
  subtitle: "section-header-subtitle",
  description: "section-header-description",
  icon: "section-header-icon",
  badge: "section-header-badge",
  count: "section-header-count",
  status: "section-header-status",
  actions: "section-header-actions",
  primaryAction: "section-header-primary-action",
  secondaryAction: "section-header-secondary-action",
  refreshButton: "section-header-refresh-button",
  expandButton: "section-header-expand-button",
  content: "section-header-content",
  collapse: "section-header-collapse",
  divider: "section-header-divider",
  loading: "section-header-loading",
  additionalContent: "section-header-additional-content",
  expansionError: "section-header-expansion-error",
});

const ALLOWED_TITLE_COMPONENTS = Object.freeze([
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "div",
  "p",
]);

const ALLOWED_CHIP_COLORS = Object.freeze([
  "default",
  "primary",
  "secondary",
  "success",
  "warning",
  "error",
  "info",
]);

/* =========================================================
 * 2. General utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeText(value, fallback = "") {
  if (typeof value === "string") {
    return value.trim();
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
    value !== null && value !== undefined && value !== false && value !== ""
  );
}

function isRenderableIcon(value) {
  return (
    isValidElement(value) ||
    typeof value === "function" ||
    (isRecord(value) && Boolean(value.$$typeof))
  );
}

function renderIcon(icon, props = {}) {
  if (isValidElement(icon)) {
    return icon;
  }

  if (!isRenderableIcon(icon)) {
    return null;
  }

  const IconComponent = icon;

  return <IconComponent aria-hidden="true" focusable="false" {...props} />;
}

/* =========================================================
 * 3. Configuration normalization
 * ======================================================= */

export function normalizeSectionHeaderVariant(value) {
  const variant = normalizeText(
    value,
    SECTION_HEADER_DEFAULTS.variant,
  ).toLowerCase();

  return Object.values(SECTION_HEADER_VARIANTS).includes(variant)
    ? variant
    : SECTION_HEADER_DEFAULTS.variant;
}

export function normalizeSectionHeaderAlignment(value) {
  return Object.values(SECTION_HEADER_ALIGNMENTS).includes(value)
    ? value
    : SECTION_HEADER_DEFAULTS.alignment;
}

export function normalizeSectionHeaderTitleComponent(value) {
  return ALLOWED_TITLE_COMPONENTS.includes(value)
    ? value
    : SECTION_HEADER_DEFAULTS.titleComponent;
}

/* =========================================================
 * 4. Item count normalization
 * ======================================================= */

export function normalizeSectionHeaderCount(value, options = {}) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    return null;
  }

  const maximumCount = Math.floor(
    normalizeNumber(
      options.maximumCount,
      SECTION_HEADER_DEFAULTS.maximumCount,
      1,
      Number.MAX_SAFE_INTEGER,
    ),
  );

  const singularLabel = normalizeText(options.singularLabel) || "item";

  const pluralLabel = normalizeText(options.pluralLabel) || "items";

  const label = value === 1 ? singularLabel : pluralLabel;

  const formattedCount =
    value > maximumCount
      ? `${maximumCount.toLocaleString()}+`
      : value.toLocaleString();

  return Object.freeze({
    value,

    label,

    formattedCount,

    displayLabel:
      options.showCountLabel === true
        ? `${formattedCount} ${label}`
        : formattedCount,

    ariaLabel: `${value.toLocaleString()} ${label}`,

    hidden: value === 0 && options.showZeroCount === false,
  });
}

/* =========================================================
 * 5. Badge normalization
 * ======================================================= */

export function normalizeSectionHeaderBadge(value) {
  if (value === null || value === undefined || value === false) {
    return null;
  }

  const source = isRecord(value) ? value : { label: value };

  const label = normalizeText(source.label ?? source.text ?? source.value);

  if (!label || source.hidden === true) {
    return null;
  }

  return Object.freeze({
    label,

    color: ALLOWED_CHIP_COLORS.includes(source.color)
      ? source.color
      : "default",

    variant: source.variant === "filled" ? "filled" : "outlined",

    icon: isRenderableIcon(source.icon) ? source.icon : null,

    ariaLabel: normalizeText(source.ariaLabel) || label,
  });
}

/* =========================================================
 * 6. Centralized theme integration
 * ======================================================= */

export function resolveSectionHeaderThemeTokens(theme, options = {}) {
  const sharedTokens = resolvePageHeaderThemeTokens(theme, options);

  const jewelcad = theme.jewelcad ?? {};

  const layout = jewelcad.layout ?? {};

  const accessibility = jewelcad.accessibility ?? {};

  const metadata = jewelcad.metadata ?? {};

  return Object.freeze({
    ...sharedTokens,

    reducedMotion:
      sharedTokens.reducedMotion ||
      options.reducedMotion === true ||
      metadata.reducedMotion === true ||
      accessibility.reducedMotion === true,

    panelRadius: normalizeNumber(
      layout.panelRadius ?? sharedTokens.panelRadius,
      8,
      0,
      32,
    ),

    minimumTouchTarget: normalizeNumber(
      accessibility.minimumTouchTarget ??
        accessibility.minTouchTarget ??
        sharedTokens.minimumTouchTarget,
      44,
      44,
      64,
    ),

    focusRingWidth: normalizeNumber(accessibility.focusRingWidth, 2, 2, 4),

    focusRingOffset: normalizeNumber(accessibility.focusRingOffset, 2, 1, 6),

    colors: Object.freeze({
      ...sharedTokens.colors,

      actionHover: theme.palette.action.hover,

      actionSelected: theme.palette.action.selected,

      error: theme.palette.error.main,
    }),
  });
}

/* =========================================================
 * 7. Responsive dimensions
 * ======================================================= */

export function resolveSectionHeaderDimensions(variant, options = {}) {
  const normalizedVariant = normalizeSectionHeaderVariant(variant);

  const compact = normalizedVariant === SECTION_HEADER_VARIANTS.COMPACT;

  const workspace = normalizedVariant === SECTION_HEADER_VARIANTS.WORKSPACE;

  const dense = compact || workspace;

  return Object.freeze({
    minimumTouchTarget: normalizeNumber(
      options.minimumTouchTarget,
      SECTION_HEADER_DEFAULTS.minimumTouchTarget,
      44,
      64,
    ),

    iconSize: normalizeNumber(options.iconSize, dense ? 20 : 22, 16, 40),

    iconContainerSize: normalizeNumber(
      options.iconContainerSize,
      dense ? 36 : 44,
      32,
      64,
    ),

    horizontalPadding: normalizeNumber(
      options.horizontalPadding,
      dense ? 1.5 : 2,
      0,
      6,
    ),

    verticalPadding: normalizeNumber(
      options.verticalPadding,
      dense ? 1 : 1.75,
      0,
      6,
    ),

    contentPadding: normalizeNumber(
      options.contentPadding,
      dense ? 1.5 : 2,
      0,
      8,
    ),

    contentGap: dense ? 1 : 1.5,

    actionGap: 1,

    titleVariant: dense ? "subtitle1" : "h6",

    transitionDuration: normalizeNumber(
      options.transitionDuration,
      SECTION_HEADER_DEFAULTS.transitionDuration,
      0,
      1000,
    ),
  });
}

/* =========================================================
 * 8. Centralized styles
 * ======================================================= */

export function createSectionHeaderStyles(theme, options = {}) {
  const variant = normalizeSectionHeaderVariant(options.variant);

  const alignment = normalizeSectionHeaderAlignment(options.alignment);

  const tokens = resolveSectionHeaderThemeTokens(theme, options);

  const dimensions = resolveSectionHeaderDimensions(variant, {
    minimumTouchTarget: tokens.minimumTouchTarget,

    ...options.dimensions,
  });

  const panel = variant === SECTION_HEADER_VARIANTS.PANEL;

  const workspace = variant === SECTION_HEADER_VARIANTS.WORKSPACE;

  const elevated = variant === SECTION_HEADER_VARIANTS.ELEVATED;

  const contained = panel || workspace || elevated;

  const alignmentMap = {
    start: "flex-start",
    center: "center",
    end: "flex-end",
  };

  const transition = tokens.reducedMotion
    ? "none"
    : theme.transitions.create(
        ["background-color", "border-color", "color", "box-shadow"],
        {
          duration: dimensions.transitionDuration,
        },
      );

  const focusStyles = {
    "&:focus-visible, &.Mui-focusVisible": {
      outline: `${tokens.focusRingWidth}px solid ${tokens.colors.focus}`,

      outlineOffset: `${tokens.focusRingOffset}px`,
    },
  };

  return {
    root: {
      display: "flex",

      flexDirection: "column",

      width: "100%",

      minWidth: 0,

      boxSizing: "border-box",

      position: "relative",

      backgroundColor: contained ? tokens.colors.surface : "transparent",

      backgroundImage: "none",

      border: contained ? `1px solid ${tokens.colors.divider}` : "none",

      borderRadius: contained ? `${tokens.panelRadius}px` : 0,

      boxShadow: elevated ? theme.shadows[1] : "none",

      transition,

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },
    },

    header: {
      position: options.sticky ? "sticky" : "relative",

      top: options.sticky
        ? normalizeNumber(options.stickyOffset, 0, 0, 500)
        : undefined,

      zIndex: options.sticky ? theme.zIndex.appBar - 2 : "auto",

      display: "flex",

      flexDirection: "column",

      gap: dimensions.contentGap,

      minWidth: 0,

      px: contained
        ? {
            xs: 1.5,
            sm: dimensions.horizontalPadding,
          }
        : 0,

      py: contained ? dimensions.verticalPadding : 0.5,

      backgroundColor: options.sticky ? tokens.colors.surface : "transparent",

      borderStartStartRadius: contained ? `${tokens.panelRadius}px` : 0,

      borderStartEndRadius: contained ? `${tokens.panelRadius}px` : 0,
    },

    mainRow: {
      display: "flex",

      flexDirection: {
        xs: "column",
        sm: "row",
      },

      alignItems: {
        xs: "stretch",
        sm: alignmentMap[alignment],
      },

      justifyContent: "space-between",

      gap: dimensions.contentGap,

      minWidth: 0,
    },

    headingGroup: {
      display: "flex",

      alignItems: "flex-start",

      flex: "1 1 auto",

      minWidth: 0,

      gap: {
        xs: 1,
        sm: 1.5,
      },
    },

    headingContent: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      minWidth: 0,

      gap: 0.375,
    },

    titleRow: {
      display: "flex",

      flexWrap: "wrap",

      alignItems: "center",

      columnGap: 1,

      rowGap: 0.5,

      minWidth: 0,
    },

    title: {
      color: tokens.colors.text,

      fontWeight: 650,

      letterSpacing: "-0.015em",

      lineHeight: 1.35,

      minWidth: 0,

      overflowWrap: "anywhere",
    },

    subtitle: {
      color: tokens.colors.secondaryText,

      fontWeight: 500,

      lineHeight: 1.5,

      overflowWrap: "anywhere",
    },

    description: {
      color: tokens.colors.secondaryText,

      lineHeight: 1.65,

      maxWidth: "80ch",

      overflowWrap: "anywhere",
    },

    iconContainer: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      flexShrink: 0,

      width: dimensions.iconContainerSize,

      height: dimensions.iconContainerSize,

      borderRadius: `${tokens.panelRadius}px`,

      color: tokens.colors.primary,

      backgroundColor: alpha(
        tokens.colors.primary,
        tokens.mode === "dark" ? 0.16 : 0.08,
      ),

      border: `1px solid ${alpha(tokens.colors.primary, 0.16)}`,

      "& .MuiSvgIcon-root": {
        fontSize: dimensions.iconSize,
      },
    },

    actions: {
      display: "flex",

      alignItems: "center",

      justifyContent: {
        xs: "flex-start",
        sm: "flex-end",
      },

      flexWrap: "wrap",

      flex: "0 1 auto",

      gap: dimensions.actionGap,

      minWidth: 0,

      maxWidth: "100%",
    },

    actionButton: {
      minHeight: dimensions.minimumTouchTarget,

      minWidth: 0,

      maxWidth: "100%",

      px: 1.75,

      py: 0.75,

      fontWeight: 600,

      textTransform: "none",

      whiteSpace: "normal",

      overflowWrap: "anywhere",

      borderRadius: `${tokens.panelRadius}px`,

      boxShadow: "none",

      transition,

      "&:hover": {
        boxShadow: "none",
      },

      ...focusStyles,
    },

    iconButton: {
      width: dimensions.minimumTouchTarget,

      height: dimensions.minimumTouchTarget,

      flexShrink: 0,

      borderRadius: `${tokens.panelRadius}px`,

      color: tokens.colors.secondaryText,

      border: `1px solid ${tokens.colors.divider}`,

      transition,

      "&:hover": {
        color: tokens.colors.primary,

        backgroundColor: tokens.colors.actionHover,
      },

      ...focusStyles,
    },

    expandButton: {
      width: dimensions.minimumTouchTarget,

      height: dimensions.minimumTouchTarget,

      flexShrink: 0,

      borderRadius: `${tokens.panelRadius}px`,

      color: tokens.colors.secondaryText,

      transition,

      "&:hover": {
        color: tokens.colors.primary,

        backgroundColor: tokens.colors.actionHover,
      },

      ...focusStyles,
    },

    count: {
      height: "auto",

      minHeight: 24,

      maxWidth: "100%",

      fontWeight: 600,

      fontVariantNumeric: "tabular-nums",

      color: tokens.colors.secondaryText,

      backgroundColor: tokens.colors.actionSelected,

      "& .MuiChip-label": {
        px: 1,

        py: 0.25,

        whiteSpace: "normal",

        overflowWrap: "anywhere",
      },
    },

    badge: {
      height: "auto",

      minHeight: 24,

      maxWidth: "100%",

      fontWeight: 600,

      "& .MuiChip-label": {
        py: 0.25,

        whiteSpace: "normal",

        overflowWrap: "anywhere",
      },
    },

    status: {
      height: "auto",

      minHeight: 24,

      maxWidth: "100%",

      fontWeight: 600,

      "& .MuiChip-label": {
        py: 0.25,

        whiteSpace: "normal",

        overflowWrap: "anywhere",
      },
    },

    divider: {
      borderColor: tokens.colors.divider,
    },

    collapse: {
      minWidth: 0,

      "& .MuiCollapse-wrapper": {
        minWidth: 0,
      },

      "& .MuiCollapse-wrapperInner": {
        minWidth: 0,
      },
    },

    content: {
      minWidth: 0,

      width: "100%",

      boxSizing: "border-box",

      p: contained
        ? {
            xs: 1.5,
            sm: dimensions.contentPadding,
          }
        : 0,

      pt: contained ? dimensions.contentPadding : dimensions.contentGap,
    },

    additionalContent: {
      width: "100%",

      minWidth: 0,
    },

    error: {
      color: tokens.colors.error,

      fontSize: "0.8125rem",

      overflowWrap: "anywhere",
    },

    visuallyHidden: {
      position: "absolute",

      width: 1,

      height: 1,

      padding: 0,

      margin: "-1px",

      overflow: "hidden",

      clip: "rect(0, 0, 0, 0)",

      whiteSpace: "nowrap",

      border: 0,
    },
  };
}

/* =========================================================
 * 9. Controlled and uncontrolled expansion
 * ======================================================= */

export function useSectionHeaderExpansion({
  collapsible = false,

  expanded,

  defaultExpanded = true,

  disabled = false,

  loading = false,

  onExpandedChange,

  onExpand,

  onCollapse,

  onExpansionError,
} = {}) {
  const controlled = typeof expanded === "boolean";

  const [internalExpanded, setInternalExpanded] = useState(
    () => defaultExpanded !== false,
  );

  const resolvedExpanded =
    !collapsible || (controlled ? expanded : internalExpanded);

  const expandedRef = useRef(resolvedExpanded);

  const mountedRef = useRef(false);

  const pendingRef = useRef(null);

  const [pending, setPending] = useState(false);

  const [error, setError] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    expandedRef.current = resolvedExpanded;
  }, [resolvedExpanded]);

  const releasePending = useCallback((requestToken) => {
    if (pendingRef.current !== requestToken) {
      return;
    }

    pendingRef.current = null;

    if (mountedRef.current) {
      setPending(false);
    }
  }, []);

  const requestExpanded = useCallback(
    async (
      nextExpanded,
      event,
      reason = SECTION_HEADER_EXPANSION_REASONS.PROGRAMMATIC,
    ) => {
      const previousExpanded = expandedRef.current;

      if (
        !collapsible ||
        disabled ||
        loading ||
        pendingRef.current !== null ||
        typeof nextExpanded !== "boolean" ||
        nextExpanded === previousExpanded
      ) {
        return false;
      }

      const requestToken = {};

      pendingRef.current = requestToken;

      if (mountedRef.current) {
        setPending(true);

        setError(null);
      }

      const details = {
        event,

        reason,

        previousExpanded,

        expanded: nextExpanded,

        controlled,
      };

      try {
        if (typeof onExpandedChange === "function") {
          const result = await onExpandedChange(nextExpanded, details);

          if (result === false) {
            return false;
          }
        }

        const currentExpanded = expandedRef.current;

        if (
          !mountedRef.current ||
          (currentExpanded !== previousExpanded &&
            (!controlled || currentExpanded !== nextExpanded))
        ) {
          return false;
        }

        if (!controlled) {
          setInternalExpanded(nextExpanded);
        }

        const observer = nextExpanded ? onExpand : onCollapse;

        if (typeof observer === "function") {
          try {
            await observer(details);
          } catch (observerError) {
            if (mountedRef.current) {
              setError("Section changed, but its notification failed.");
            }

            if (typeof onExpansionError === "function") {
              try {
                await onExpansionError(observerError, details);
              } catch {
                // Prevent unhandled reporting errors.
              }
            }
          }
        }

        return true;
      } catch (caughtError) {
        if (mountedRef.current) {
          setError("Unable to change section visibility.");
        }

        if (typeof onExpansionError === "function") {
          try {
            await onExpansionError(caughtError, details);
          } catch {
            // Error reporting must not cause
            // an unhandled promise rejection.
          }
        }

        return false;
      } finally {
        releasePending(requestToken);
      }
    },
    [
      collapsible,
      disabled,
      loading,
      controlled,
      onExpandedChange,
      onExpand,
      onCollapse,
      onExpansionError,
      releasePending,
    ],
  );

  const toggleExpanded = useCallback(
    (event) =>
      requestExpanded(
        !expandedRef.current,
        event,
        SECTION_HEADER_EXPANSION_REASONS.TOGGLE,
      ),
    [requestExpanded],
  );

  return {
    controlled,

    expanded: resolvedExpanded,

    pending,

    error,

    requestExpanded,

    toggleExpanded,
  };
}

/* =========================================================
 * 10. Count indicator
 * ======================================================= */

export const SectionHeaderCount = memo(function SectionHeaderCount({
  count,

  maximumCount = SECTION_HEADER_DEFAULTS.maximumCount,

  showZeroCount = true,

  showCountLabel = false,

  singularLabel = "item",

  pluralLabel = "items",

  sx,
}) {
  const normalizedCount = useMemo(
    () =>
      normalizeSectionHeaderCount(count, {
        maximumCount,
        showZeroCount,
        showCountLabel,
        singularLabel,
        pluralLabel,
      }),
    [
      count,
      maximumCount,
      showZeroCount,
      showCountLabel,
      singularLabel,
      pluralLabel,
    ],
  );

  if (!normalizedCount || normalizedCount.hidden) {
    return null;
  }

  return (
    <Chip
      size="small"
      label={normalizedCount.displayLabel}
      aria-label={normalizedCount.ariaLabel}
      data-count={normalizedCount.value}
      data-testid={SECTION_HEADER_TEST_IDS.count}
      sx={sx}
    />
  );
});

/* =========================================================
 * 11. Badge indicator
 * ======================================================= */

export const SectionHeaderBadge = memo(function SectionHeaderBadge({
  badge,
  sx,
}) {
  const normalizedBadge = useMemo(
    () => normalizeSectionHeaderBadge(badge),
    [badge],
  );

  if (!normalizedBadge) {
    return null;
  }

  return (
    <Chip
      size="small"
      label={normalizedBadge.label}
      color={normalizedBadge.color}
      variant={normalizedBadge.variant}
      icon={renderIcon(normalizedBadge.icon) || undefined}
      aria-label={normalizedBadge.ariaLabel}
      data-testid={SECTION_HEADER_TEST_IDS.badge}
      sx={sx}
    />
  );
});

/* =========================================================
 * 12. Expand and collapse control
 * ======================================================= */

export const SectionHeaderExpandButton = memo(
  forwardRef(function SectionHeaderExpandButton(
    {
      expanded = true,

      pending = false,

      disabled = false,

      controlsId,

      title,

      expandLabel = SECTION_HEADER_DEFAULTS.expandLabel,

      collapseLabel = SECTION_HEADER_DEFAULTS.collapseLabel,

      onToggle,

      sx,
    },
    ref,
  ) {
    const label = expanded ? collapseLabel : expandLabel;

    const accessibleLabel = title ? `${label}: ${title}` : label;

    const ToggleIcon = expanded ? ExpandLessRounded : ExpandMoreRounded;

    return (
      <Tooltip title={accessibleLabel} enterDelay={350} disableInteractive>
        <Box
          component="span"
          sx={{
            display: "inline-flex",

            flexShrink: 0,
          }}
        >
          <IconButton
            ref={ref}
            type="button"
            aria-label={accessibleLabel}
            aria-expanded={expanded}
            aria-controls={controlsId}
            aria-busy={pending || undefined}
            disabled={disabled || pending || typeof onToggle !== "function"}
            onClick={onToggle}
            data-testid={SECTION_HEADER_TEST_IDS.expandButton}
            sx={sx}
          >
            <ToggleIcon aria-hidden="true" />
          </IconButton>
        </Box>
      </Tooltip>
    );
  }),
);

SectionHeaderExpandButton.displayName = "SectionHeaderExpandButton";

/* =========================================================
 * 13. Heading content
 * ======================================================= */

export const SectionHeaderHeading = memo(function SectionHeaderHeading({
  title,

  titleId,

  subtitle,

  subtitleId,

  description,

  descriptionId,

  titleComponent = "h2",

  icon,

  status,

  badge,

  count,

  showBadge = true,

  showCount = true,

  showZeroCount = true,

  showCountLabel = false,

  maximumCount = 999,

  countSingularLabel = "item",

  countPluralLabel = "items",

  dimensions,

  styles,

  reducedMotion = false,

  titleSlot,

  subtitleSlot,

  descriptionSlot,

  iconSlot,

  statusSlot,

  badgeSlot,

  countSlot,

  titleSx,

  subtitleSx,

  descriptionSx,

  iconSx,

  statusSx,

  badgeSx,

  countSx,
}) {
  const hasIcon = hasContent(iconSlot) || isRenderableIcon(icon);

  return (
    <Box sx={styles.headingGroup}>
      {hasIcon && (
        <Box
          aria-hidden="true"
          data-testid={SECTION_HEADER_TEST_IDS.icon}
          sx={mergePageHeaderSx(styles.iconContainer, iconSx)}
        >
          {iconSlot ?? renderIcon(icon)}
        </Box>
      )}

      <Box sx={styles.headingContent}>
        <Box sx={styles.titleRow}>
          {(title || hasContent(titleSlot)) && (
            <Typography
              id={titleId}
              component={normalizeSectionHeaderTitleComponent(titleComponent)}
              variant={dimensions.titleVariant}
              data-testid={SECTION_HEADER_TEST_IDS.title}
              sx={mergePageHeaderSx(styles.title, titleSx)}
            >
              {titleSlot ?? title}
            </Typography>
          )}

          {showCount &&
            (countSlot ?? (
              <SectionHeaderCount
                count={count}
                maximumCount={maximumCount}
                showZeroCount={showZeroCount}
                showCountLabel={showCountLabel}
                singularLabel={countSingularLabel}
                pluralLabel={countPluralLabel}
                sx={mergePageHeaderSx(styles.count, countSx)}
              />
            ))}

          {showBadge &&
            (badgeSlot ?? (
              <SectionHeaderBadge
                badge={badge}
                sx={mergePageHeaderSx(styles.badge, badgeSx)}
              />
            ))}

          {statusSlot ??
            (status ? (
              <Box
                data-testid={SECTION_HEADER_TEST_IDS.status}
                sx={{
                  display: "inline-flex",

                  maxWidth: "100%",
                }}
              >
                <PageHeaderStatusChip
                  status={status}
                  reducedMotion={reducedMotion}
                  styles={styles.status}
                  sx={statusSx}
                />
              </Box>
            ) : null)}
        </Box>

        {(subtitle || hasContent(subtitleSlot)) && (
          <Typography
            id={subtitleId}
            component="div"
            variant="body2"
            data-testid={SECTION_HEADER_TEST_IDS.subtitle}
            sx={mergePageHeaderSx(styles.subtitle, subtitleSx)}
          >
            {subtitleSlot ?? subtitle}
          </Typography>
        )}

        {(description || hasContent(descriptionSlot)) && (
          <Typography
            id={descriptionId}
            component="div"
            variant="body2"
            data-testid={SECTION_HEADER_TEST_IDS.description}
            sx={mergePageHeaderSx(styles.description, descriptionSx)}
          >
            {descriptionSlot ?? description}
          </Typography>
        )}
      </Box>
    </Box>
  );
});

/* =========================================================
 * 14. Section actions
 *
 * Reuses PageHeader action controls to preserve
 * consistent navigation and async action behavior.
 * ======================================================= */

export const SectionHeaderActions = memo(function SectionHeaderActions({
  primaryAction,

  secondaryActions = [],

  showRefreshButton = false,

  refreshLabel,

  onRefresh,

  refreshing = false,

  disabled = false,

  loading = false,

  onNavigate,

  onActionError,

  beforeActions,

  afterActions,

  actions,

  actionsSlot,

  expansionControl,

  reducedMotion = false,

  styles,

  sx,
}) {
  const hasActions =
    Boolean(primaryAction) ||
    secondaryActions.length > 0 ||
    showRefreshButton ||
    hasContent(beforeActions) ||
    hasContent(afterActions) ||
    hasContent(actions) ||
    hasContent(actionsSlot) ||
    hasContent(expansionControl);

  if (!hasActions) {
    return null;
  }

  return (
    <Box
      role="group"
      aria-label="Section actions"
      data-testid={SECTION_HEADER_TEST_IDS.actions}
      sx={mergePageHeaderSx(styles.actions, sx)}
    >
      {beforeActions}

      {actionsSlot ?? (
        <>
          {showRefreshButton && (
            <Box
              data-testid={SECTION_HEADER_TEST_IDS.refreshButton}
              sx={{
                display: "inline-flex",
              }}
            >
              <PageHeaderRefreshButton
                label={refreshLabel}
                onRefresh={onRefresh}
                refreshing={refreshing}
                disabled={disabled || loading}
                onActionError={onActionError}
                styles={styles}
                reducedMotion={reducedMotion}
              />
            </Box>
          )}

          {secondaryActions.map((action) => (
            <Box
              key={action.id}
              data-testid={SECTION_HEADER_TEST_IDS.secondaryAction}
              sx={{
                minWidth: 0,

                maxWidth: "100%",
              }}
            >
              <PageHeaderActionButton
                action={action}
                disabled={disabled}
                loading={loading}
                onNavigate={onNavigate}
                onActionError={onActionError}
                styles={styles}
                reducedMotion={reducedMotion}
              />
            </Box>
          ))}

          {primaryAction && (
            <Box
              data-testid={SECTION_HEADER_TEST_IDS.primaryAction}
              sx={{
                minWidth: 0,

                maxWidth: "100%",
              }}
            >
              <PageHeaderActionButton
                action={primaryAction}
                primary
                disabled={disabled}
                loading={loading}
                onNavigate={onNavigate}
                onActionError={onActionError}
                styles={styles}
                reducedMotion={reducedMotion}
              />
            </Box>
          )}

          {actions}
        </>
      )}

      {afterActions}

      {expansionControl}
    </Box>
  );
});

/* =========================================================
 * 15. Loading skeleton
 * ======================================================= */

export const SectionHeaderSkeleton = memo(function SectionHeaderSkeleton({
  showIcon = true,

  showSubtitle = false,

  showDescription = false,

  showActions = true,

  showCount = false,

  reducedMotion = false,

  loadingLabel = SECTION_HEADER_DEFAULTS.loadingLabel,

  dimensions,

  styles,
}) {
  const animation = reducedMotion ? false : "wave";

  return (
    <Box
      role="status"
      aria-label={loadingLabel}
      aria-live="polite"
      data-testid={SECTION_HEADER_TEST_IDS.loading}
      sx={styles.mainRow}
    >
      <Box sx={styles.headingGroup}>
        {showIcon && (
          <Skeleton
            animation={animation}
            variant="rounded"
            width={dimensions.iconContainerSize}
            height={dimensions.iconContainerSize}
            aria-hidden="true"
            sx={{
              flexShrink: 0,
            }}
          />
        )}

        <Box sx={styles.headingContent}>
          <Box sx={styles.titleRow}>
            <Skeleton
              animation={animation}
              variant="text"
              width="60%"
              height={30}
              aria-hidden="true"
            />

            {showCount && (
              <Skeleton
                animation={animation}
                variant="rounded"
                width={36}
                height={24}
                aria-hidden="true"
              />
            )}
          </Box>

          {showSubtitle && (
            <Skeleton
              animation={animation}
              variant="text"
              width="45%"
              height={22}
              aria-hidden="true"
            />
          )}

          {showDescription && (
            <Skeleton
              animation={animation}
              variant="text"
              width="80%"
              height={22}
              aria-hidden="true"
            />
          )}
        </Box>
      </Box>

      {showActions && (
        <Box sx={styles.actions}>
          <Skeleton
            animation={animation}
            variant="rounded"
            width={dimensions.minimumTouchTarget}
            height={dimensions.minimumTouchTarget}
            aria-hidden="true"
          />

          <Skeleton
            animation={animation}
            variant="rounded"
            width={104}
            height={dimensions.minimumTouchTarget}
            aria-hidden="true"
          />
        </Box>
      )}
    </Box>
  );
});

/* =========================================================
 * 16. Section content
 * ======================================================= */

export const SectionHeaderContent = memo(
  forwardRef(function SectionHeaderContent(
    {
      id,

      titleId,

      ariaLabel,

      hasTitle = true,

      collapsible = false,

      expanded = true,

      mountOnEnter = false,

      unmountOnExit = false,

      showContentDivider = false,

      reducedMotion = false,

      transitionDuration = 200,

      styles,

      contentSx,

      collapseSx,

      children,
    },
    ref,
  ) {
    const content = (
      <Box
        ref={ref}
        id={id}
        role={collapsible ? "region" : undefined}
        aria-labelledby={
          collapsible && hasTitle && !ariaLabel ? titleId : undefined
        }
        aria-label={
          collapsible
            ? ariaLabel || (hasTitle ? undefined : "Section content")
            : undefined
        }
        aria-hidden={collapsible && !expanded ? true : undefined}
        inert={collapsible && !expanded ? true : undefined}
        data-testid={SECTION_HEADER_TEST_IDS.content}
        sx={mergePageHeaderSx(styles.content, contentSx)}
      >
        {children}
      </Box>
    );

    const sectionContent = (
      <>
        {showContentDivider && <Divider sx={styles.divider} />}

        {content}
      </>
    );

    if (!collapsible) {
      return sectionContent;
    }

    return (
      <Collapse
        in={expanded}
        timeout={reducedMotion ? 0 : transitionDuration}
        collapsedSize={0}
        mountOnEnter={mountOnEnter}
        unmountOnExit={unmountOnExit}
        data-testid={SECTION_HEADER_TEST_IDS.collapse}
        sx={mergePageHeaderSx(styles.collapse, collapseSx)}
      >
        {sectionContent}
      </Collapse>
    );
  }),
);

SectionHeaderContent.displayName = "SectionHeaderContent";

/* =========================================================
 * 17. Focus management
 *
 * Restores focus to the expansion control when
 * a focused element is inside a closing section.
 * ======================================================= */

export function useSectionHeaderFocusManagement({
  expanded,

  collapsible,

  contentRef,

  expandButtonRef,

  headerRef,

  restoreFocus = true,
}) {
  const previousExpandedRef = useRef(expanded);

  const focusWithinContentRef = useRef(false);

  useEffect(() => {
    if (!collapsible || !restoreFocus || typeof document === "undefined") {
      return undefined;
    }

    const handleFocusIn = (event) => {
      focusWithinContentRef.current = Boolean(
        contentRef.current?.contains(event.target),
      );
    };

    document.addEventListener("focusin", handleFocusIn);

    return () => {
      document.removeEventListener("focusin", handleFocusIn);
    };
  }, [collapsible, restoreFocus, contentRef]);

  useEffect(() => {
    const wasExpanded = previousExpandedRef.current;

    previousExpandedRef.current = expanded;

    if (
      !collapsible ||
      !restoreFocus ||
      !wasExpanded ||
      expanded ||
      typeof document === "undefined"
    ) {
      return;
    }

    const activeElement = document.activeElement;

    const contentContainsFocus = contentRef.current?.contains(activeElement);

    const focusWasLost =
      activeElement === document.body && focusWithinContentRef.current;

    if (!contentContainsFocus && !focusWasLost) {
      return;
    }

    const expandButton = expandButtonRef.current;

    const focusTarget =
      expandButton && !expandButton.disabled ? expandButton : headerRef.current;

    focusTarget?.focus({
      preventScroll: true,
    });

    focusWithinContentRef.current = false;
  }, [
    expanded,
    collapsible,
    restoreFocus,
    contentRef,
    expandButtonRef,
    headerRef,
  ]);
}

/* =========================================================
 * 18. SectionHeader controller
 * ======================================================= */

export function useSectionHeaderController(options = {}) {
  const theme = useTheme();

  const systemReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    {
      noSsr: true,
    },
  );

  const variant = normalizeSectionHeaderVariant(options.variant);

  const alignment = normalizeSectionHeaderAlignment(options.alignment);

  const title = normalizeText(options.title);

  const subtitle = normalizeText(options.subtitle);

  const description = normalizeText(options.description);

  const reducedMotion =
    systemReducedMotion ||
    options.reducedMotion === true ||
    theme.jewelcad?.metadata?.reducedMotion === true ||
    theme.jewelcad?.accessibility?.reducedMotion === true;

  const registeredPaths = options.registeredPaths ?? DEFAULT_REGISTERED_PATHS;

  const enforceRegisteredRoutes = options.enforceRegisteredRoutes !== false;

  const navigationOptions = useMemo(
    () => ({
      registeredPaths,
      enforceRegisteredRoutes,
    }),
    [registeredPaths, enforceRegisteredRoutes],
  );

  const primaryAction = useMemo(
    () =>
      normalizePageHeaderAction(options.primaryAction, {
        ...navigationOptions,

        defaultVariant: "contained",

        defaultColor: "primary",
      }),
    [options.primaryAction, navigationOptions],
  );

  const secondaryActions = useMemo(
    () =>
      normalizePageHeaderActions(
        options.secondaryActions ?? options.secondaryAction,
        {
          ...navigationOptions,

          defaultVariant: "outlined",

          defaultColor: "primary",
        },
      ),
    [options.secondaryActions, options.secondaryAction, navigationOptions],
  );

  const tokens = useMemo(
    () => resolveSectionHeaderThemeTokens(theme, { reducedMotion }),
    [theme, reducedMotion],
  );

  const dimensions = useMemo(
    () =>
      resolveSectionHeaderDimensions(variant, {
        minimumTouchTarget: tokens.minimumTouchTarget,

        iconSize: options.iconSize,

        transitionDuration: options.transitionDuration,

        ...options.dimensions,
      }),
    [
      variant,
      tokens.minimumTouchTarget,
      options.iconSize,
      options.transitionDuration,
      options.dimensions,
    ],
  );

  const styles = useMemo(
    () =>
      createSectionHeaderStyles(theme, {
        variant,

        alignment,

        reducedMotion,

        sticky: options.sticky,

        stickyOffset: options.stickyOffset,

        dimensions,
      }),
    [
      theme,
      variant,
      alignment,
      reducedMotion,
      options.sticky,
      options.stickyOffset,
      dimensions,
    ],
  );

  const expansion = useSectionHeaderExpansion({
    collapsible: options.collapsible,

    expanded: options.expanded,

    defaultExpanded: options.defaultExpanded,

    disabled: options.disabled,

    loading: options.loading,

    onExpandedChange: options.onExpandedChange,

    onExpand: options.onExpand,

    onCollapse: options.onCollapse,

    onExpansionError: options.onExpansionError,
  });

  return {
    theme,

    tokens,

    variant,

    alignment,

    title,

    subtitle,

    description,

    reducedMotion,

    dimensions,

    styles,

    primaryAction,

    secondaryActions,

    expansion,
  };
}

/* =========================================================
 * 19. Main SectionHeader component
 * ======================================================= */

const SectionHeader = memo(
  forwardRef(function SectionHeader(
    {
      id,

      title = SECTION_HEADER_DEFAULTS.title,

      subtitle = SECTION_HEADER_DEFAULTS.subtitle,

      description = SECTION_HEADER_DEFAULTS.description,

      titleComponent = SECTION_HEADER_DEFAULTS.titleComponent,

      variant = SECTION_HEADER_DEFAULTS.variant,

      alignment = SECTION_HEADER_DEFAULTS.alignment,

      icon,

      status,

      badge,

      count,

      itemCount,

      showCount = SECTION_HEADER_DEFAULTS.showCount,

      showBadge = SECTION_HEADER_DEFAULTS.showBadge,

      showZeroCount = SECTION_HEADER_DEFAULTS.showZeroCount,

      showCountLabel = false,

      maximumCount = SECTION_HEADER_DEFAULTS.maximumCount,

      countSingularLabel = "item",

      countPluralLabel = "items",

      primaryAction,

      secondaryAction,

      secondaryActions,

      actions,

      beforeActions,

      afterActions,

      showRefreshButton = SECTION_HEADER_DEFAULTS.showRefreshButton,

      refreshLabel = SECTION_HEADER_DEFAULTS.refreshLabel,

      onRefresh,

      refreshing = SECTION_HEADER_DEFAULTS.refreshing,

      collapsible = SECTION_HEADER_DEFAULTS.collapsible,

      expanded,

      defaultExpanded = SECTION_HEADER_DEFAULTS.defaultExpanded,

      onExpandedChange,

      onExpand,

      onCollapse,

      onExpansionError,

      showExpandButton = SECTION_HEADER_DEFAULTS.showExpandButton,

      expandLabel = SECTION_HEADER_DEFAULTS.expandLabel,

      collapseLabel = SECTION_HEADER_DEFAULTS.collapseLabel,

      mountOnEnter = SECTION_HEADER_DEFAULTS.mountOnEnter,

      unmountOnExit = SECTION_HEADER_DEFAULTS.unmountOnExit,

      restoreFocusOnCollapse = true,

      disableActionsWhenCollapsed = SECTION_HEADER_DEFAULTS.disableActionsWhenCollapsed,

      loading = SECTION_HEADER_DEFAULTS.loading,

      disabled = SECTION_HEADER_DEFAULTS.disabled,

      loadingLabel = SECTION_HEADER_DEFAULTS.loadingLabel,

      refreshingLabel = SECTION_HEADER_DEFAULTS.refreshingLabel,

      showDivider = SECTION_HEADER_DEFAULTS.showDivider,

      showContentDivider = SECTION_HEADER_DEFAULTS.showContentDivider,

      sticky = SECTION_HEADER_DEFAULTS.sticky,

      stickyOffset = SECTION_HEADER_DEFAULTS.stickyOffset,

      registeredPaths = DEFAULT_REGISTERED_PATHS,

      enforceRegisteredRoutes = SECTION_HEADER_DEFAULTS.enforceRegisteredRoutes,

      onNavigate,

      onActionError,

      reducedMotion = false,

      transitionDuration,

      iconSize,

      dimensions,

      titleSlot,

      subtitleSlot,

      descriptionSlot,

      iconSlot,

      statusSlot,

      badgeSlot,

      countSlot,

      actionsSlot,

      loadingSlot,

      additionalContent,

      content,

      children,

      ariaLabel,

      contentAriaLabel,

      titleSx,

      subtitleSx,

      descriptionSx,

      iconSx,

      statusSx,

      badgeSx,

      countSx,

      headerSx,

      actionsSx,

      expandButtonSx,

      additionalContentSx,

      contentSx,

      collapseSx,

      sx,
    },
    ref,
  ) {
    const generatedId = useId();

    const sectionId = normalizeText(id) || `jewelcad-section-${generatedId}`;

    const titleId = `${sectionId}-title`;

    const subtitleId = `${sectionId}-subtitle`;

    const descriptionId = `${sectionId}-description`;

    const contentId = `${sectionId}-content`;

    const headerRef = useRef(null);

    const contentRef = useRef(null);

    const expandButtonRef = useRef(null);

    const resolvedContent = content ?? children;

    const hasSectionContent = hasContent(resolvedContent);

    const effectiveCollapsible = collapsible && hasSectionContent;

    const controller = useSectionHeaderController({
      title,

      subtitle,

      description,

      variant,

      alignment,

      primaryAction,

      secondaryAction,

      secondaryActions,

      registeredPaths,

      enforceRegisteredRoutes,

      collapsible: effectiveCollapsible,

      expanded,

      defaultExpanded,

      onExpandedChange,

      onExpand,

      onCollapse,

      onExpansionError,

      loading,

      disabled,

      reducedMotion,

      transitionDuration,

      sticky,

      stickyOffset,

      iconSize,

      dimensions,
    });

    const {
      styles,

      dimensions: resolvedDimensions,

      expansion,

      reducedMotion: resolvedReducedMotion,
    } = controller;

    useSectionHeaderFocusManagement({
      expanded: expansion.expanded,

      collapsible: effectiveCollapsible,

      contentRef,

      expandButtonRef,

      headerRef,

      restoreFocus: restoreFocusOnCollapse,
    });

    const hasTitle = Boolean(controller.title) || hasContent(titleSlot);

    const hasSubtitle =
      Boolean(controller.subtitle) || hasContent(subtitleSlot);

    const hasDescription =
      Boolean(controller.description) || hasContent(descriptionSlot);

    const describedBy = [
      hasSubtitle ? subtitleId : null,

      hasDescription ? descriptionId : null,
    ]
      .filter(Boolean)
      .join(" ");

    const resolvedCount = count ?? itemCount;

    const actionsDisabled =
      disabled || (disableActionsWhenCollapsed && !expansion.expanded);

    const handleToggle = useCallback(
      (event) => {
        void expansion.toggleExpanded(event);
      },
      [expansion.toggleExpanded],
    );

    /*
     * Keep aria-controls valid when the content
     * region has not yet mounted or is unmounted.
     */

    const [hasMountedContent, setHasMountedContent] = useState(
      () => !mountOnEnter || expansion.expanded,
    );

    useEffect(() => {
      if (expansion.expanded) {
        setHasMountedContent(true);
      }
    }, [expansion.expanded]);

    const contentRegionAvailable =
      expansion.expanded ||
      (!unmountOnExit && (!mountOnEnter || hasMountedContent));

    const expansionControl =
      effectiveCollapsible && showExpandButton ? (
        <SectionHeaderExpandButton
          ref={expandButtonRef}
          expanded={expansion.expanded}
          pending={expansion.pending}
          disabled={disabled || loading}
          controlsId={contentRegionAvailable ? contentId : undefined}
          title={controller.title}
          expandLabel={expandLabel}
          collapseLabel={collapseLabel}
          onToggle={handleToggle}
          sx={mergePageHeaderSx(styles.expandButton, expandButtonSx)}
        />
      ) : null;

    const contained = [
      SECTION_HEADER_VARIANTS.PANEL,

      SECTION_HEADER_VARIANTS.WORKSPACE,

      SECTION_HEADER_VARIANTS.ELEVATED,
    ].includes(controller.variant);

    const RootComponent = contained ? Paper : Box;

    return (
      <RootComponent
        ref={ref}
        id={sectionId}
        component="section"
        aria-labelledby={
          !loading && hasTitle && !ariaLabel ? titleId : undefined
        }
        aria-label={
          loading
            ? loadingLabel
            : normalizeText(ariaLabel) || (hasTitle ? undefined : "Section")
        }
        aria-describedby={!loading && describedBy ? describedBy : undefined}
        aria-busy={loading || refreshing || expansion.pending || undefined}
        data-testid={SECTION_HEADER_TEST_IDS.root}
        data-variant={controller.variant}
        data-expanded={
          effectiveCollapsible ? String(expansion.expanded) : undefined
        }
        data-theme={controller.tokens.mode}
        sx={mergePageHeaderSx(styles.root, sx)}
      >
        <Box
          ref={headerRef}
          component="div"
          tabIndex={-1}
          data-testid={SECTION_HEADER_TEST_IDS.header}
          sx={mergePageHeaderSx(styles.header, headerSx)}
        >
          {loading ? (
            (loadingSlot ?? (
              <SectionHeaderSkeleton
                showIcon={isRenderableIcon(icon) || hasContent(iconSlot)}
                showSubtitle={hasSubtitle}
                showDescription={hasDescription}
                showCount={showCount && resolvedCount !== undefined}
                showActions={
                  Boolean(controller.primaryAction) ||
                  controller.secondaryActions.length > 0 ||
                  showRefreshButton ||
                  effectiveCollapsible ||
                  hasContent(actions) ||
                  hasContent(actionsSlot)
                }
                reducedMotion={resolvedReducedMotion}
                loadingLabel={loadingLabel}
                dimensions={resolvedDimensions}
                styles={styles}
              />
            ))
          ) : (
            <>
              <Box sx={styles.mainRow}>
                <SectionHeaderHeading
                  title={controller.title}
                  titleId={titleId}
                  subtitle={controller.subtitle}
                  subtitleId={subtitleId}
                  description={controller.description}
                  descriptionId={descriptionId}
                  titleComponent={titleComponent}
                  icon={icon}
                  status={status}
                  badge={badge}
                  count={resolvedCount}
                  showCount={showCount}
                  showBadge={showBadge}
                  showZeroCount={showZeroCount}
                  showCountLabel={showCountLabel}
                  maximumCount={maximumCount}
                  countSingularLabel={countSingularLabel}
                  countPluralLabel={countPluralLabel}
                  dimensions={resolvedDimensions}
                  styles={styles}
                  reducedMotion={resolvedReducedMotion}
                  titleSlot={titleSlot}
                  subtitleSlot={subtitleSlot}
                  descriptionSlot={descriptionSlot}
                  iconSlot={iconSlot}
                  statusSlot={statusSlot}
                  badgeSlot={badgeSlot}
                  countSlot={countSlot}
                  titleSx={titleSx}
                  subtitleSx={subtitleSx}
                  descriptionSx={descriptionSx}
                  iconSx={iconSx}
                  statusSx={statusSx}
                  badgeSx={badgeSx}
                  countSx={countSx}
                />

                <SectionHeaderActions
                  primaryAction={controller.primaryAction}
                  secondaryActions={controller.secondaryActions}
                  showRefreshButton={showRefreshButton}
                  refreshLabel={refreshLabel}
                  onRefresh={onRefresh}
                  refreshing={refreshing}
                  disabled={actionsDisabled}
                  loading={loading}
                  onNavigate={onNavigate}
                  onActionError={onActionError}
                  beforeActions={beforeActions}
                  afterActions={afterActions}
                  actions={actions}
                  actionsSlot={actionsSlot}
                  expansionControl={expansionControl}
                  reducedMotion={resolvedReducedMotion}
                  styles={styles}
                  sx={actionsSx}
                />
              </Box>

              {hasContent(additionalContent) && (
                <Box
                  data-testid={SECTION_HEADER_TEST_IDS.additionalContent}
                  sx={mergePageHeaderSx(
                    styles.additionalContent,
                    additionalContentSx,
                  )}
                >
                  {additionalContent}
                </Box>
              )}

              {expansion.error && (
                <Typography
                  role="alert"
                  data-testid={SECTION_HEADER_TEST_IDS.expansionError}
                  sx={styles.error}
                >
                  {expansion.error}
                </Typography>
              )}
            </>
          )}
        </Box>

        {showDivider && (
          <Divider
            data-testid={SECTION_HEADER_TEST_IDS.divider}
            sx={styles.divider}
          />
        )}

        {hasSectionContent && (
          <SectionHeaderContent
            ref={contentRef}
            id={contentId}
            titleId={titleId}
            ariaLabel={
              contentAriaLabel || (loading ? "Section content" : undefined)
            }
            hasTitle={hasTitle && !loading}
            collapsible={effectiveCollapsible}
            expanded={expansion.expanded}
            mountOnEnter={mountOnEnter}
            unmountOnExit={unmountOnExit}
            showContentDivider={showContentDivider && !showDivider}
            reducedMotion={resolvedReducedMotion}
            transitionDuration={resolvedDimensions.transitionDuration}
            styles={styles}
            contentSx={contentSx}
            collapseSx={collapseSx}
          >
            {resolvedContent}
          </SectionHeaderContent>
        )}

        <Box
          role="status"
          aria-live="polite"
          aria-atomic="true"
          sx={styles.visuallyHidden}
        >
          {refreshing ? refreshingLabel : ""}
        </Box>
      </RootComponent>
    );
  }),
);

SectionHeader.displayName = "SectionHeader";

/* =========================================================
 * 20. Standard SectionHeader
 * ======================================================= */

export const StandardSectionHeader = memo(
  forwardRef(function StandardSectionHeader(props, ref) {
    return (
      <SectionHeader
        {...props}
        ref={ref}
        variant={SECTION_HEADER_VARIANTS.STANDARD}
      />
    );
  }),
);

StandardSectionHeader.displayName = "StandardSectionHeader";

/* =========================================================
 * 21. Compact SectionHeader
 * ======================================================= */

export const CompactSectionHeader = memo(
  forwardRef(function CompactSectionHeader(props, ref) {
    return (
      <SectionHeader
        titleComponent="h3"
        {...props}
        ref={ref}
        variant={SECTION_HEADER_VARIANTS.COMPACT}
      />
    );
  }),
);

CompactSectionHeader.displayName = "CompactSectionHeader";

/* =========================================================
 * 22. Panel SectionHeader
 * ======================================================= */

export const PanelSectionHeader = memo(
  forwardRef(function PanelSectionHeader(props, ref) {
    return (
      <SectionHeader
        showContentDivider
        {...props}
        ref={ref}
        variant={SECTION_HEADER_VARIANTS.PANEL}
      />
    );
  }),
);

PanelSectionHeader.displayName = "PanelSectionHeader";

/* =========================================================
 * 23. CAD Workspace SectionHeader
 * ======================================================= */

export const WorkspaceSectionHeader = memo(
  forwardRef(function WorkspaceSectionHeader(props, ref) {
    return (
      <SectionHeader
        titleComponent="h3"
        showContentDivider
        {...props}
        ref={ref}
        variant={SECTION_HEADER_VARIANTS.WORKSPACE}
      />
    );
  }),
);

WorkspaceSectionHeader.displayName = "WorkspaceSectionHeader";

/* =========================================================
 * 24. Elevated SectionHeader
 * ======================================================= */

export const ElevatedSectionHeader = memo(
  forwardRef(function ElevatedSectionHeader(props, ref) {
    return (
      <SectionHeader
        showContentDivider
        {...props}
        ref={ref}
        variant={SECTION_HEADER_VARIANTS.ELEVATED}
      />
    );
  }),
);

ElevatedSectionHeader.displayName = "ElevatedSectionHeader";

/* =========================================================
 * 25. Collapsible section
 * ======================================================= */

export const CollapsibleSectionHeader = memo(
  forwardRef(function CollapsibleSectionHeader(props, ref) {
    return (
      <SectionHeader
        variant={SECTION_HEADER_VARIANTS.PANEL}
        showContentDivider
        defaultExpanded
        {...props}
        ref={ref}
        collapsible
      />
    );
  }),
);

CollapsibleSectionHeader.displayName = "CollapsibleSectionHeader";

/* =========================================================
 * 26. Configuration validation
 * ======================================================= */

export function validateSectionHeaderConfiguration(configuration = {}) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,

      errors: ["SectionHeader configuration must be an object."],

      warnings: [],
    };
  }

  if (
    !normalizeText(configuration.title) &&
    !hasContent(configuration.titleSlot) &&
    !normalizeText(configuration.ariaLabel) &&
    !configuration.loading
  ) {
    warnings.push("Provide a section title or accessible label.");
  }

  if (
    configuration.variant !== undefined &&
    !Object.values(SECTION_HEADER_VARIANTS).includes(configuration.variant)
  ) {
    errors.push("Invalid SectionHeader variant.");
  }

  if (
    configuration.alignment !== undefined &&
    !Object.values(SECTION_HEADER_ALIGNMENTS).includes(configuration.alignment)
  ) {
    errors.push("Invalid SectionHeader alignment.");
  }

  if (
    configuration.titleComponent !== undefined &&
    !ALLOWED_TITLE_COMPONENTS.includes(configuration.titleComponent)
  ) {
    errors.push("Invalid section heading component.");
  }

  const booleanProperties = [
    "collapsible",
    "expanded",
    "defaultExpanded",
    "loading",
    "refreshing",
    "disabled",
    "mountOnEnter",
    "unmountOnExit",
    "showExpandButton",
    "showRefreshButton",
    "showCount",
    "showBadge",
    "showDivider",
    "showContentDivider",
    "restoreFocusOnCollapse",
    "disableActionsWhenCollapsed",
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

  const callbackNames = [
    "onExpandedChange",
    "onExpand",
    "onCollapse",
    "onExpansionError",
    "onRefresh",
    "onNavigate",
    "onActionError",
  ];

  for (const name of callbackNames) {
    if (
      configuration[name] !== undefined &&
      configuration[name] !== null &&
      typeof configuration[name] !== "function"
    ) {
      errors.push(`${name} must be a function.`);
    }
  }

  const count = configuration.count ?? configuration.itemCount;

  if (
    count !== undefined &&
    count !== null &&
    !normalizeSectionHeaderCount(count)
  ) {
    errors.push("Item count must be a non-negative safe integer.");
  }

  if (
    configuration.maximumCount !== undefined &&
    (!Number.isSafeInteger(configuration.maximumCount) ||
      configuration.maximumCount < 1)
  ) {
    errors.push("maximumCount must be a positive safe integer.");
  }

  if (
    configuration.showRefreshButton &&
    typeof configuration.onRefresh !== "function"
  ) {
    warnings.push("Refresh requires an onRefresh callback.");
  }

  if (
    configuration.collapsible &&
    !hasContent(configuration.content ?? configuration.children)
  ) {
    warnings.push("Collapsible sections require section content.");
  }

  if (
    configuration.collapsible &&
    typeof configuration.expanded === "boolean" &&
    typeof configuration.onExpandedChange !== "function"
  ) {
    warnings.push(
      "Controlled expansion requires onExpandedChange to update its parent state.",
    );
  }

  if (
    configuration.collapsible &&
    configuration.showExpandButton === false &&
    typeof configuration.expanded !== "boolean"
  ) {
    warnings.push(
      "A hidden expansion control should use controlled expansion with an accessible external control.",
    );
  }

  if (configuration.unmountOnExit === true) {
    warnings.push("Unmounting collapsed content resets its local React state.");
  }

  if (configuration.enforceRegisteredRoutes === false) {
    warnings.push("Registered route enforcement is disabled.");
  }

  const navigationOptions = {
    registeredPaths: configuration.registeredPaths ?? DEFAULT_REGISTERED_PATHS,

    enforceRegisteredRoutes:
      configuration.enforceRegisteredRoutes ??
      PAGE_HEADER_DEFAULTS.enforceRegisteredRoutes,
  };

  if (configuration.primaryAction) {
    const action = normalizePageHeaderAction(
      configuration.primaryAction,
      navigationOptions,
    );

    if (!action) {
      errors.push("Invalid primary action configuration.");
    } else {
      if (action.disabled) {
        warnings.push("Primary action is currently disabled.");
      }

      if (
        action.path &&
        action.onClick &&
        typeof configuration.onNavigate !== "function"
      ) {
        warnings.push(
          "An action containing path and onClick requires explicit navigation handling.",
        );
      }
    }
  }

  const secondaryActions =
    configuration.secondaryActions ?? configuration.secondaryAction;

  if (secondaryActions) {
    const sourceActions = Array.isArray(secondaryActions)
      ? secondaryActions
      : [secondaryActions];

    const normalizedActions = normalizePageHeaderActions(
      sourceActions,
      navigationOptions,
    );

    if (normalizedActions.length !== sourceActions.length) {
      warnings.push(
        "Invalid, hidden or duplicate secondary actions were excluded.",
      );
    }
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 27. Component diagnostics
 * ======================================================= */

export function getSectionHeaderDiagnostics() {
  return Object.freeze({
    component: "SectionHeader",

    version: SECTION_HEADER_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    variants: Object.freeze(Object.values(SECTION_HEADER_VARIANTS)),

    capabilities: Object.freeze({
      responsiveLayout: true,

      centralizedTheme: true,

      centralizedNavigation: true,

      pageHeaderCompatibility: true,

      registeredRouteValidation: true,

      primaryActions: true,

      secondaryActions: true,

      asynchronousRefresh: true,

      duplicateActionProtection: true,

      controlledExpansion: true,

      uncontrolledExpansion: true,

      expansionVeto: true,

      expansionErrorHandling: true,

      focusRestoration: true,

      collapsedContentInert: true,

      optionalContentUnmounting: true,

      statusIndicators: true,

      badges: true,

      itemCounts: true,

      loadingSkeleton: true,

      customContentSlots: true,

      lightTheme: true,

      darkTheme: true,

      systemTheme: true,

      rtlSupport: true,

      reducedMotion: true,

      forwardedRef: true,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,

      runtimeVerified: false,

      integrationVerified: false,

      accessibilityCertified: false,

      automatedTestingDeferred: true,
    }),
  });
}

/* =========================================================
 * 28. Compatibility aliases
 * ======================================================= */

export const ApplicationSectionHeader = SectionHeader;

export const DashboardSectionHeader = StandardSectionHeader;

export const ModuleSectionHeader = StandardSectionHeader;

export const CadSectionHeader = WorkspaceSectionHeader;

export const PropertyPanelHeader = WorkspaceSectionHeader;

export const CollapsibleSection = CollapsibleSectionHeader;

export const SectionPanel = PanelSectionHeader;

export const validateSectionHeader = validateSectionHeaderConfiguration;

export const getSectionHeaderDimensions = resolveSectionHeaderDimensions;

/* =========================================================
 * 29. Centralized SectionHeader service
 * ======================================================= */

export const sectionHeaderService = Object.freeze({
  version: SECTION_HEADER_VERSION,

  variants: SECTION_HEADER_VARIANTS,

  alignments: SECTION_HEADER_ALIGNMENTS,

  defaults: SECTION_HEADER_DEFAULTS,

  expansionReasons: SECTION_HEADER_EXPANSION_REASONS,

  normalizeVariant: normalizeSectionHeaderVariant,

  normalizeAlignment: normalizeSectionHeaderAlignment,

  normalizeTitleComponent: normalizeSectionHeaderTitleComponent,

  normalizeCount: normalizeSectionHeaderCount,

  normalizeBadge: normalizeSectionHeaderBadge,

  resolveThemeTokens: resolveSectionHeaderThemeTokens,

  resolveDimensions: resolveSectionHeaderDimensions,

  createStyles: createSectionHeaderStyles,

  validateConfiguration: validateSectionHeaderConfiguration,

  getDiagnostics: getSectionHeaderDiagnostics,
});

/* =========================================================
 * 30. Default export
 * ======================================================= */

export default SectionHeader;

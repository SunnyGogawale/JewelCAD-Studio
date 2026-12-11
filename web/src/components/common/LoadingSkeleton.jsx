/**
 * JewelCAD Studio
 * Phase 2 — Centralized Loading Skeleton System
 *
 * File: web/src/components/common/LoadingSkeleton.jsx
 *
 * React JSX + Material UI
 * No additional npm dependencies.
 */

import { forwardRef, memo, useEffect, useMemo, useRef, useState } from "react";

import {
  Box,
  Divider,
  Paper,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { alpha } from "@mui/material/styles";

import { ViewInArOutlined } from "@mui/icons-material";

/* =========================================================
 * 1. Constants
 * ======================================================= */

export const LOADING_SKELETON_VERSION = "1.0.0";

export const LOADING_SKELETON_TYPES = Object.freeze({
  TEXT: "text",
  CIRCULAR: "circular",
  RECTANGULAR: "rectangular",
  ROUNDED: "rounded",

  PAGE_HEADER: "page-header",
  SECTION_HEADER: "section-header",

  STAT_CARD: "stat-card",
  STAT_GRID: "stat-grid",
  DASHBOARD: "dashboard",

  TABLE: "table",
  LIST: "list",
  FORM: "form",
  DIALOG: "dialog",

  CARD: "card",
  CARD_GRID: "card-grid",

  PROJECT_CARD: "project-card",
  PROJECT_GRID: "project-grid",

  GEMSTONE_CARD: "gemstone-card",
  GEMSTONE_GRID: "gemstone-grid",

  MATERIAL_CARD: "material-card",
  MATERIAL_GRID: "material-grid",

  CHART: "chart",

  WORKSPACE: "workspace",
  VIEWPORT: "viewport",
  TOOLBAR: "toolbar",
  PROPERTIES_PANEL: "properties-panel",
  LAYER_TREE: "layer-tree",

  MANUFACTURING: "manufacturing",
  EXPORT_HISTORY: "export-history",

  CUSTOM: "custom",
});

export const LOADING_SKELETON_ANIMATIONS = Object.freeze({
  WAVE: "wave",
  PULSE: "pulse",
  NONE: false,
});

export const LOADING_SKELETON_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  OUTLINED: "outlined",
  ELEVATED: "elevated",
  WORKSPACE: "workspace",
});

export const LOADING_SKELETON_DEFAULTS = Object.freeze({
  type: "text",

  variant: "standard",

  animation: "wave",

  loading: true,

  delay: 150,

  minimumDuration: 300,

  reserveSpace: true,

  rows: 5,

  columns: 4,

  count: 4,

  spacing: 2,

  label: "Loading content...",

  announce: true,

  showLabel: false,

  reducedMotion: false,

  fullWidth: true,

  showHeader: true,

  showFooter: false,

  showToolbar: true,

  showAvatar: false,

  showActions: true,

  showDivider: true,

  minimumTouchTarget: 44,

  maximumItems: 100,
});

export const LOADING_SKELETON_TEST_IDS = Object.freeze({
  root: "loading-skeleton",
  primitive: "loading-skeleton-primitive",
  pageHeader: "loading-skeleton-page-header",
  sectionHeader: "loading-skeleton-section-header",
  statCard: "loading-skeleton-stat-card",
  statGrid: "loading-skeleton-stat-grid",
  dashboard: "loading-skeleton-dashboard",
  table: "loading-skeleton-table",
  list: "loading-skeleton-list",
  form: "loading-skeleton-form",
  dialog: "loading-skeleton-dialog",
  card: "loading-skeleton-card",
  cardGrid: "loading-skeleton-card-grid",
  chart: "loading-skeleton-chart",
  workspace: "loading-skeleton-workspace",
  viewport: "loading-skeleton-viewport",
  toolbar: "loading-skeleton-toolbar",
  properties: "loading-skeleton-properties",
  layerTree: "loading-skeleton-layer-tree",
});

const EMPTY_OBJECT = Object.freeze({});

const VISUALLY_HIDDEN = Object.freeze({
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
});

const TEXT_WIDTHS = Object.freeze([
  "92%",
  "75%",
  "86%",
  "62%",
  "95%",
  "70%",
  "82%",
  "56%",
]);

const DEFAULT_RESPONSIVE_COLUMNS = Object.freeze({
  xs: 1,
  sm: 2,
  md: 3,
  lg: 4,
});

/* =========================================================
 * 2. Utility functions
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function clampNumber(value, fallback, minimum, maximum) {
  const number = Number.isFinite(value) ? value : fallback;

  return Math.min(maximum, Math.max(minimum, number));
}

function normalizeDimension(value, fallback) {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return `${value}px`;
  }

  if (typeof value === "string" && value.trim()) {
    return value;
  }

  return fallback;
}

function createItems(count, maximum = 100) {
  const size = Math.floor(clampNumber(count, 1, 0, maximum));

  return Array.from({ length: size }, (_, index) => index);
}

function resolveSlot(slot, context) {
  return typeof slot === "function" ? slot(context) : slot;
}

export function mergeLoadingSkeletonSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

export function normalizeLoadingSkeletonType(type) {
  return Object.values(LOADING_SKELETON_TYPES).includes(type)
    ? type
    : LOADING_SKELETON_DEFAULTS.type;
}

export function normalizeLoadingSkeletonVariant(variant) {
  return Object.values(LOADING_SKELETON_VARIANTS).includes(variant)
    ? variant
    : LOADING_SKELETON_DEFAULTS.variant;
}

export function normalizeLoadingSkeletonAnimation(animation) {
  if (animation === false || animation === "none") {
    return false;
  }

  return ["wave", "pulse"].includes(animation)
    ? animation
    : LOADING_SKELETON_DEFAULTS.animation;
}

export function normalizeLoadingSkeletonCount(
  count,
  fallback = 4,
  maximum = 100,
) {
  return Math.floor(clampNumber(count, fallback, 0, maximum));
}

export function normalizeLoadingSkeletonDuration(duration, fallback = 0) {
  return Math.round(clampNumber(duration, fallback, 0, 60000));
}

/* =========================================================
 * 3. Responsive grid utilities
 * ======================================================= */

export function normalizeSkeletonGridColumns(
  columns,
  fallback = DEFAULT_RESPONSIVE_COLUMNS,
) {
  if (Number.isFinite(columns)) {
    return Math.floor(clampNumber(columns, 1, 1, 12));
  }

  if (!isRecord(columns)) {
    return fallback;
  }

  const result = {};

  ["xs", "sm", "md", "lg", "xl"].forEach((breakpoint) => {
    if (Number.isFinite(columns[breakpoint])) {
      result[breakpoint] = Math.floor(
        clampNumber(columns[breakpoint], 1, 1, 12),
      );
    }
  });

  if (Object.keys(result).length === 0) {
    return fallback;
  }

  return {
    xs: 1,
    ...result,
  };
}

export function createSkeletonGridTemplate(columns) {
  const normalized = normalizeSkeletonGridColumns(columns);

  if (typeof normalized === "number") {
    return `repeat(${normalized}, minmax(0, 1fr))`;
  }

  return Object.fromEntries(
    Object.entries(normalized).map(([breakpoint, count]) => [
      breakpoint,
      `repeat(${count}, minmax(0, 1fr))`,
    ]),
  );
}

export function getSkeletonTextWidth(index, widths = TEXT_WIDTHS) {
  const source =
    Array.isArray(widths) && widths.length > 0 ? widths : TEXT_WIDTHS;

  return source[Math.abs(index) % source.length];
}

/* =========================================================
 * 4. Centralized theme integration
 * ======================================================= */

export function resolveLoadingSkeletonThemeTokens(
  theme,
  reducedMotion = false,
) {
  const jewelcad = theme.jewelcad ?? EMPTY_OBJECT;

  const tokens = jewelcad.tokens ?? EMPTY_OBJECT;

  const layout = jewelcad.layout ?? tokens.layout ?? EMPTY_OBJECT;

  const workspace = jewelcad.workspace ?? tokens.workspace ?? EMPTY_OBJECT;

  const accessibility =
    jewelcad.accessibility ?? tokens.accessibility ?? EMPTY_OBJECT;

  const mode = theme.palette.mode;

  const dark = mode === "dark";

  return {
    mode,

    direction: theme.direction ?? "ltr",

    surface: theme.palette.background.paper,

    background: theme.palette.background.default,

    divider: theme.palette.divider,

    text: theme.palette.text.primary,

    secondaryText: theme.palette.text.secondary,

    primary: theme.palette.primary.main,

    skeletonColor: alpha(theme.palette.text.primary, dark ? 0.1 : 0.075),

    waveColor: alpha(theme.palette.text.primary, dark ? 0.09 : 0.055),

    radius: clampNumber(layout.panelRadius, 8, 0, 32),

    cardRadius: clampNumber(layout.cardRadius ?? layout.panelRadius, 12, 0, 32),

    toolbarHeight: clampNumber(
      workspace.toolbarHeight ?? layout.workspaceToolbarHeight,
      48,
      36,
      100,
    ),

    leftToolbarWidth: clampNumber(
      workspace.leftToolbarWidth ?? layout.workspaceLeftWidth,
      72,
      48,
      120,
    ),

    rightPanelWidth: clampNumber(
      workspace.rightPanelWidth ?? layout.workspaceRightWidth,
      320,
      220,
      600,
    ),

    bottomPanelHeight: clampNumber(
      workspace.bottomPanelHeight ?? layout.workspaceBottomHeight,
      220,
      80,
      500,
    ),

    minimumTouchTarget: clampNumber(
      accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
      44,
      44,
      80,
    ),

    reducedMotion:
      reducedMotion ||
      jewelcad.reducedMotion === true ||
      jewelcad.metadata?.reducedMotion === true,

    highContrast:
      jewelcad.highContrast === true ||
      jewelcad.metadata?.highContrast === true,

    forcedColors:
      jewelcad.forcedColors === true ||
      jewelcad.metadata?.forcedColors === true,
  };
}

export function resolveLoadingSkeletonDimensions(
  theme,
  dimensions = EMPTY_OBJECT,
) {
  const tokens = resolveLoadingSkeletonThemeTokens(theme);

  const source = dimensions ?? EMPTY_OBJECT;

  return {
    radius: clampNumber(source.radius, tokens.radius, 0, 40),

    cardRadius: clampNumber(source.cardRadius, tokens.cardRadius, 0, 40),

    cardHeight: clampNumber(source.cardHeight, 180, 80, 800),

    statCardHeight: clampNumber(source.statCardHeight, 156, 80, 500),

    tableRowHeight: clampNumber(source.tableRowHeight, 56, 32, 120),

    tableHeaderHeight: clampNumber(source.tableHeaderHeight, 52, 32, 100),

    fieldHeight: clampNumber(source.fieldHeight, 56, 32, 100),

    avatarSize: clampNumber(source.avatarSize, 44, 20, 100),

    toolbarHeight: clampNumber(
      source.toolbarHeight,
      tokens.toolbarHeight,
      36,
      120,
    ),

    leftToolbarWidth: clampNumber(
      source.leftToolbarWidth,
      tokens.leftToolbarWidth,
      48,
      120,
    ),

    rightPanelWidth: clampNumber(
      source.rightPanelWidth,
      tokens.rightPanelWidth,
      220,
      600,
    ),

    bottomPanelHeight: clampNumber(
      source.bottomPanelHeight,
      tokens.bottomPanelHeight,
      80,
      500,
    ),

    viewportHeight: clampNumber(source.viewportHeight, 480, 200, 1600),

    minimumTouchTarget: tokens.minimumTouchTarget,
  };
}

/* =========================================================
 * 5. Centralized skeleton styles
 * ======================================================= */

export function createLoadingSkeletonStyles(
  theme,
  { variant = "standard", reducedMotion = false, dimensions } = EMPTY_OBJECT,
) {
  const tokens = resolveLoadingSkeletonThemeTokens(theme, reducedMotion);

  const sizes = resolveLoadingSkeletonDimensions(theme, dimensions);

  const compact = variant === "compact";

  const outlined = variant === "outlined" || variant === "workspace";

  return {
    root: {
      position: "relative",

      minWidth: 0,

      width: "100%",

      color: "text.secondary",

      direction: tokens.direction,

      pointerEvents: "none",
    },

    primitive: {
      display: "block",

      maxWidth: "100%",

      backgroundColor: tokens.skeletonColor,

      "&.MuiSkeleton-wave::after": {
        background: `linear-gradient(
          90deg,
          transparent,
          ${tokens.waveColor},
          transparent
        )`,
      },

      ...(tokens.direction === "rtl"
        ? {
            "&.MuiSkeleton-wave::after": {
              animationDirection: "reverse",
            },
          }
        : {}),

      ...(tokens.reducedMotion
        ? {
            animation: "none !important",

            "&::after": {
              animation: "none !important",
            },
          }
        : {}),

      "@media (forced-colors: active)": {
        backgroundColor: "Canvas",

        border: "1px solid GrayText",

        animation: "none",

        "&::after": {
          display: "none",
        },
      },
    },

    surface: {
      minWidth: 0,

      overflow: "hidden",

      backgroundColor: "background.paper",

      backgroundImage: "none",

      borderRadius: `${sizes.cardRadius}px`,

      border: outlined ? "1px solid" : "none",

      borderColor: "divider",

      boxShadow: variant === "elevated" ? theme.shadows[4] : "none",
    },

    card: {
      minWidth: 0,

      minHeight: `${sizes.cardHeight}px`,

      p: compact ? 1.5 : 2,

      display: "flex",

      flexDirection: "column",

      gap: compact ? 1 : 1.5,
    },

    statCard: {
      minWidth: 0,

      minHeight: `${sizes.statCardHeight}px`,

      p: compact ? 1.5 : 2,

      display: "flex",

      flexDirection: "column",

      justifyContent: "space-between",

      gap: 1.5,
    },

    grid: {
      display: "grid",

      minWidth: 0,

      width: "100%",

      alignItems: "stretch",
    },

    header: {
      display: "flex",

      flexWrap: "wrap",

      alignItems: "center",

      justifyContent: "space-between",

      gap: 2,

      minWidth: 0,
    },

    headerText: {
      flex: "1 1 240px",

      minWidth: 0,
    },

    headerActions: {
      display: "flex",

      alignItems: "center",

      flexWrap: "wrap",

      gap: 1,
    },

    tableContainer: {
      width: "100%",

      minWidth: 0,

      overflowX: "auto",
    },

    tableRow: {
      display: "grid",

      alignItems: "center",

      gap: 2,

      px: 2,

      minHeight: `${sizes.tableRowHeight}px`,

      borderBottom: "1px solid",

      borderColor: "divider",
    },

    tableHeader: {
      minHeight: `${sizes.tableHeaderHeight}px`,

      backgroundColor: alpha(theme.palette.text.primary, 0.025),
    },

    listItem: {
      display: "flex",

      alignItems: "center",

      gap: 1.5,

      minWidth: 0,

      py: compact ? 1 : 1.5,
    },

    form: {
      display: "grid",

      minWidth: 0,

      alignItems: "start",
    },

    field: {
      display: "flex",

      flexDirection: "column",

      gap: 0.75,

      minWidth: 0,
    },

    toolbar: {
      display: "flex",

      alignItems: "center",

      gap: 1,

      minHeight: `${sizes.toolbarHeight}px`,

      px: 1.5,

      py: 0.75,

      minWidth: 0,

      overflow: "hidden",

      borderBottom: "1px solid",

      borderColor: "divider",

      backgroundColor: "background.paper",
    },

    panel: {
      minWidth: 0,

      overflow: "hidden",

      backgroundColor: "background.paper",
    },

    panelHeader: {
      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      gap: 1,

      minHeight: `${sizes.toolbarHeight}px`,

      px: 1.5,

      borderBottom: "1px solid",

      borderColor: "divider",
    },

    panelContent: {
      p: 1.5,

      minWidth: 0,
    },

    viewport: {
      position: "relative",

      display: "flex",

      alignItems: "center",

      justifyContent: "center",

      minWidth: 0,

      minHeight: `${sizes.viewportHeight}px`,

      overflow: "hidden",

      backgroundColor: "background.default",

      backgroundImage: `
        linear-gradient(
          ${alpha(tokens.text, 0.035)} 1px,
          transparent 1px
        ),
        linear-gradient(
          90deg,
          ${alpha(tokens.text, 0.035)} 1px,
          transparent 1px
        )
      `,

      backgroundSize: "24px 24px",

      "@media (forced-colors: active)": {
        backgroundImage: "none",
      },
    },

    viewportCenter: {
      display: "flex",

      alignItems: "center",

      flexDirection: "column",

      gap: 2,

      color: "text.secondary",
    },

    viewportIcon: {
      fontSize: 64,

      color: alpha(tokens.text, 0.2),
    },

    label: {
      color: "text.secondary",

      textAlign: "center",

      fontSize: "0.8125rem",

      fontWeight: 500,
    },
  };
}

/* =========================================================
 * 6. Theme and reduced-motion hook
 * ======================================================= */

export function useLoadingSkeletonTheme({
  variant = "standard",
  animation = "wave",
  reducedMotion = false,
  dimensions,
} = EMPTY_OBJECT) {
  const theme = useTheme();

  const systemReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    {
      noSsr: true,
    },
  );

  const tokens = useMemo(
    () =>
      resolveLoadingSkeletonThemeTokens(
        theme,
        reducedMotion || systemReducedMotion,
      ),
    [theme, reducedMotion, systemReducedMotion],
  );

  const sizes = useMemo(
    () => resolveLoadingSkeletonDimensions(theme, dimensions),
    [theme, dimensions],
  );

  const styles = useMemo(
    () =>
      createLoadingSkeletonStyles(theme, {
        variant: normalizeLoadingSkeletonVariant(variant),

        reducedMotion: tokens.reducedMotion,

        dimensions,
      }),
    [theme, variant, tokens.reducedMotion, dimensions],
  );

  return {
    theme,

    tokens,

    sizes,

    styles,

    reducedMotion: tokens.reducedMotion,

    animation:
      tokens.reducedMotion || tokens.forcedColors
        ? false
        : normalizeLoadingSkeletonAnimation(animation),
  };
}

/* =========================================================
 * 7. Delayed loading visibility
 * ======================================================= */

export function useDelayedLoading(
  loading,
  {
    delay = LOADING_SKELETON_DEFAULTS.delay,

    minimumDuration = LOADING_SKELETON_DEFAULTS.minimumDuration,
  } = EMPTY_OBJECT,
) {
  const active = Boolean(loading);

  const resolvedDelay = normalizeLoadingSkeletonDuration(delay, 150);

  const resolvedMinimumDuration = normalizeLoadingSkeletonDuration(
    minimumDuration,
    300,
  );

  const [visible, setVisible] = useState(() => active && resolvedDelay === 0);

  const visibleSinceRef = useRef(null);

  const loadingSinceRef = useRef(null);

  useEffect(() => {
    let timer;

    const now = Date.now();

    if (active) {
      if (loadingSinceRef.current === null) {
        loadingSinceRef.current = now;
      }

      if (visible) {
        if (visibleSinceRef.current === null) {
          visibleSinceRef.current = now;
        }
      } else {
        const elapsed = now - loadingSinceRef.current;

        const remaining = Math.max(0, resolvedDelay - elapsed);

        timer = setTimeout(() => {
          visibleSinceRef.current = Date.now();

          setVisible(true);
        }, remaining);
      }
    } else {
      loadingSinceRef.current = null;

      if (visible) {
        const elapsed = now - (visibleSinceRef.current ?? now);

        const remaining = Math.max(0, resolvedMinimumDuration - elapsed);

        timer = setTimeout(() => {
          visibleSinceRef.current = null;

          setVisible(false);
        }, remaining);
      } else {
        visibleSinceRef.current = null;
      }
    }

    return () => {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    };
  }, [active, visible, resolvedDelay, resolvedMinimumDuration]);

  return {
    loading: active,

    visible,

    waiting: active && !visible,

    settling: !active && visible,

    ready: !active && !visible,
  };
}

export const useSkeletonLoading = useDelayedLoading;

/* =========================================================
 * 8. Primitive skeleton
 * ======================================================= */

export const SkeletonPrimitive = memo(
  forwardRef(function SkeletonPrimitive(
    {
      type = "text",

      width = "100%",

      height,

      radius,

      animation = "wave",

      reducedMotion = false,

      sx,

      ...rest
    },
    ref,
  ) {
    const skeletonTheme = useLoadingSkeletonTheme({
      animation,
      reducedMotion,
    });

    const variant = ["text", "circular", "rectangular", "rounded"].includes(
      type,
    )
      ? type
      : "text";

    const defaultHeight =
      variant === "circular" ? 40 : variant === "text" ? 20 : 48;

    const resolvedHeight = normalizeDimension(height, `${defaultHeight}px`);

    const resolvedWidth = normalizeDimension(
      width,
      variant === "circular" ? resolvedHeight : "100%",
    );

    return (
      <Skeleton
        {...rest}
        ref={ref}
        variant={variant}
        animation={skeletonTheme.animation}
        width={resolvedWidth}
        height={resolvedHeight}
        aria-hidden="true"
        data-testid={LOADING_SKELETON_TEST_IDS.primitive}
        sx={mergeLoadingSkeletonSx(
          skeletonTheme.styles.primitive,

          radius !== undefined
            ? {
                borderRadius: normalizeDimension(radius, "8px"),
              }
            : {},

          sx,
        )}
      />
    );
  }),
);

/* =========================================================
 * 9. Primitive wrappers
 * ======================================================= */

export const TextSkeleton = memo(function TextSkeleton({
  lines = 1,

  width = "100%",

  height = 20,

  widths,

  spacing = 0.5,

  sx,

  ...props
}) {
  const items = createItems(lines, 30);

  return (
    <Stack spacing={spacing} sx={sx} aria-hidden="true">
      {items.map((index) => (
        <SkeletonPrimitive
          {...props}
          key={index}
          type="text"
          width={
            items.length === 1 ? width : getSkeletonTextWidth(index, widths)
          }
          height={height}
        />
      ))}
    </Stack>
  );
});

export const CircularSkeleton = memo(function CircularSkeleton({
  size = 44,

  ...props
}) {
  return (
    <SkeletonPrimitive {...props} type="circular" width={size} height={size} />
  );
});

export const RectangularSkeleton = memo(function RectangularSkeleton(props) {
  return <SkeletonPrimitive {...props} type="rectangular" />;
});

export const RoundedSkeleton = memo(function RoundedSkeleton(props) {
  return <SkeletonPrimitive {...props} type="rounded" />;
});

export const AvatarSkeleton = CircularSkeleton;

export const ButtonSkeleton = memo(function ButtonSkeleton({
  width = 100,

  height = 44,

  ...props
}) {
  return (
    <RoundedSkeleton {...props} width={width} height={height} radius={8} />
  );
});

export const ChipSkeleton = memo(function ChipSkeleton({
  width = 80,

  height = 26,

  ...props
}) {
  return (
    <RoundedSkeleton {...props} width={width} height={height} radius={999} />
  );
});

/* =========================================================
 * 10. Skeleton surface
 * ======================================================= */

export const SkeletonSurface = memo(function SkeletonSurface({
  children,

  variant = "outlined",

  dimensions,

  reducedMotion,

  sx,

  ...rest
}) {
  const { styles } = useLoadingSkeletonTheme({
    variant,
    dimensions,
    reducedMotion,
  });

  return (
    <Paper
      {...rest}
      elevation={0}
      aria-hidden="true"
      sx={mergeLoadingSkeletonSx(styles.surface, sx)}
    >
      {children}
    </Paper>
  );
});

/* =========================================================
 * 11. Responsive skeleton grid
 * ======================================================= */

export const SkeletonGrid = memo(function SkeletonGrid({
  children,

  columns = DEFAULT_RESPONSIVE_COLUMNS,

  spacing = 2,

  sx,
}) {
  return (
    <Box
      aria-hidden="true"
      sx={mergeLoadingSkeletonSx(
        {
          display: "grid",

          width: "100%",

          minWidth: 0,

          gap: spacing,

          alignItems: "stretch",

          gridTemplateColumns: createSkeletonGridTemplate(columns),
        },
        sx,
      )}
    >
      {children}
    </Box>
  );
});

/* =========================================================
 * 12. PageHeader skeleton
 * ======================================================= */

export const PageHeaderSkeleton = memo(function PageHeaderSkeleton({
  showBreadcrumbs = true,

  showSubtitle = true,

  showIcon = false,

  showActions = true,

  actionCount = 2,

  animation = "wave",

  reducedMotion = false,

  variant = "standard",

  sx,
}) {
  const { styles } = useLoadingSkeletonTheme({
    variant,
    animation,
    reducedMotion,
  });

  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <Stack
      spacing={1.5}
      aria-hidden="true"
      data-testid={LOADING_SKELETON_TEST_IDS.pageHeader}
      sx={sx}
    >
      {showBreadcrumbs && (
        <Stack direction="row" spacing={1} alignItems="center">
          <TextSkeleton {...primitiveProps} width={64} height={16} />

          <TextSkeleton {...primitiveProps} width={10} height={16} />

          <TextSkeleton {...primitiveProps} width={100} height={16} />
        </Stack>
      )}

      <Box sx={styles.header}>
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={styles.headerText}
        >
          {showIcon && (
            <RoundedSkeleton
              {...primitiveProps}
              width={48}
              height={48}
              radius={10}
            />
          )}

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <TextSkeleton
              {...primitiveProps}
              width="70%"
              height={36}
              sx={{
                maxWidth: 320,
              }}
            />

            {showSubtitle && (
              <TextSkeleton
                {...primitiveProps}
                width="90%"
                height={22}
                sx={{
                  maxWidth: 460,
                }}
              />
            )}
          </Box>
        </Stack>

        {showActions && (
          <Box sx={styles.headerActions}>
            {createItems(actionCount, 8).map((index) => (
              <ButtonSkeleton
                {...primitiveProps}
                key={index}
                width={index === 0 ? 100 : 132}
              />
            ))}
          </Box>
        )}
      </Box>
    </Stack>
  );
});

/* =========================================================
 * 13. SectionHeader skeleton
 * ======================================================= */

export const SectionHeaderSkeleton = memo(function SectionHeaderSkeleton({
  showSubtitle = false,

  showIcon = false,

  showCount = true,

  showActions = true,

  actionCount = 1,

  showDivider = false,

  animation = "wave",

  reducedMotion = false,

  sx,
}) {
  const { styles } = useLoadingSkeletonTheme({
    animation,
    reducedMotion,
  });

  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <Stack
      spacing={1.5}
      aria-hidden="true"
      data-testid={LOADING_SKELETON_TEST_IDS.sectionHeader}
      sx={sx}
    >
      <Box sx={styles.header}>
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{
            flex: "1 1 180px",
            minWidth: 0,
          }}
        >
          {showIcon && (
            <RoundedSkeleton {...primitiveProps} width={28} height={28} />
          )}

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              maxWidth: 260,
            }}
          >
            <TextSkeleton {...primitiveProps} width="90%" height={28} />

            {showSubtitle && (
              <TextSkeleton {...primitiveProps} width="100%" height={18} />
            )}
          </Box>

          {showCount && (
            <ChipSkeleton {...primitiveProps} width={38} height={24} />
          )}
        </Stack>

        {showActions && (
          <Box sx={styles.headerActions}>
            {createItems(actionCount, 6).map((index) => (
              <ButtonSkeleton
                {...primitiveProps}
                key={index}
                width={88}
                height={36}
              />
            ))}
          </Box>
        )}
      </Box>

      {showDivider && <Divider />}
    </Stack>
  );
});

/* =========================================================
 * 14. Dashboard statistic card
 * ======================================================= */

export const StatCardSkeleton = memo(function StatCardSkeleton({
  showIcon = true,

  showTrend = true,

  showComparison = true,

  showSparkline = false,

  showProgress = false,

  variant = "outlined",

  animation = "wave",

  reducedMotion = false,

  dimensions,

  sx,
}) {
  const { styles } = useLoadingSkeletonTheme({
    variant,
    animation,
    reducedMotion,
    dimensions,
  });

  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <SkeletonSurface
      variant={variant}
      dimensions={dimensions}
      data-testid={LOADING_SKELETON_TEST_IDS.statCard}
      sx={mergeLoadingSkeletonSx(styles.statCard, sx)}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
      >
        <TextSkeleton
          {...primitiveProps}
          width="65%"
          height={22}
          sx={{ flex: 1 }}
        />

        {showIcon && (
          <RoundedSkeleton
            {...primitiveProps}
            width={44}
            height={44}
            radius={10}
          />
        )}
      </Stack>

      <Stack spacing={0.5}>
        <TextSkeleton {...primitiveProps} width="55%" height={40} />

        {showComparison && (
          <TextSkeleton {...primitiveProps} width="78%" height={18} />
        )}
      </Stack>

      {(showTrend || showSparkline) && (
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          justifyContent="space-between"
        >
          {showTrend && <ChipSkeleton {...primitiveProps} width={76} />}

          {showSparkline && (
            <RoundedSkeleton {...primitiveProps} width="42%" height={32} />
          )}
        </Stack>
      )}

      {showProgress && (
        <RoundedSkeleton
          {...primitiveProps}
          width="100%"
          height={6}
          radius={999}
        />
      )}
    </SkeletonSurface>
  );
});

/* =========================================================
 * 15. Statistics grid
 * ======================================================= */

export const StatGridSkeleton = memo(function StatGridSkeleton({
  count = 4,

  columns = {
    xs: 1,
    sm: 2,
    lg: 4,
  },

  spacing = 2,

  cardProps = EMPTY_OBJECT,

  sx,

  ...props
}) {
  return (
    <SkeletonGrid columns={columns} spacing={spacing} sx={sx}>
      {createItems(count, 24).map((index) => (
        <StatCardSkeleton {...props} {...cardProps} key={index} />
      ))}
    </SkeletonGrid>
  );
});

/* =========================================================
 * 16. Chart skeleton
 * ======================================================= */

const CHART_BAR_HEIGHTS = Object.freeze([
  42, 65, 51, 83, 60, 92, 73, 56, 86, 68, 95, 78,
]);

export const ChartSkeleton = memo(function ChartSkeleton({
  height = 320,

  chartType = "bar",

  bars = 8,

  showHeader = true,

  showLegend = true,

  animation = "wave",

  reducedMotion = false,

  variant = "outlined",

  sx,
}) {
  const primitiveProps = {
    animation,
    reducedMotion,
  };

  const chartHeight = clampNumber(height, 320, 120, 1000);

  const pie = chartType === "pie" || chartType === "donut";

  return (
    <SkeletonSurface
      variant={variant}
      data-testid={LOADING_SKELETON_TEST_IDS.chart}
      sx={mergeLoadingSkeletonSx(
        {
          p: 2,
        },
        sx,
      )}
    >
      <Stack spacing={2}>
        {showHeader && (
          <SectionHeaderSkeleton
            {...primitiveProps}
            showCount={false}
            showActions
          />
        )}

        <Box
          sx={{
            height: `${chartHeight}px`,

            display: "flex",

            alignItems: pie ? "center" : "flex-end",

            justifyContent: pie ? "center" : "space-between",

            gap: 1.5,

            minWidth: 0,
          }}
        >
          {pie ? (
            <CircularSkeleton
              {...primitiveProps}
              size={Math.min(chartHeight - 16, 240)}
              sx={{
                maxWidth: "100%",

                aspectRatio: "1 / 1",
              }}
            />
          ) : (
            createItems(bars, 24).map((index) => (
              <RoundedSkeleton
                {...primitiveProps}
                key={index}
                width="100%"
                height={`${
                  CHART_BAR_HEIGHTS[index % CHART_BAR_HEIGHTS.length]
                }%`}
                sx={{
                  flex: "1 1 0",
                  minWidth: 0,
                }}
              />
            ))
          )}
        </Box>

        {!pie && (
          <Stack direction="row" justifyContent="space-between" spacing={1}>
            {createItems(Math.min(bars, 8), 8).map((index) => (
              <TextSkeleton
                {...primitiveProps}
                key={index}
                width={32}
                height={16}
              />
            ))}
          </Stack>
        )}

        {showLegend && (
          <Stack
            direction="row"
            spacing={2}
            justifyContent="center"
            flexWrap="wrap"
            useFlexGap
          >
            {createItems(3).map((index) => (
              <Stack
                key={index}
                direction="row"
                spacing={0.75}
                alignItems="center"
              >
                <CircularSkeleton {...primitiveProps} size={10} />

                <TextSkeleton {...primitiveProps} width={64} height={16} />
              </Stack>
            ))}
          </Stack>
        )}
      </Stack>
    </SkeletonSurface>
  );
});

/* =========================================================
 * 17. DataTable desktop skeleton
 * ======================================================= */

export const DesktopTableSkeleton = memo(function DesktopTableSkeleton({
  rows = 5,

  columns = 5,

  showHeader = true,

  showToolbar = true,

  showPagination = true,

  showSelection = false,

  showActions = true,

  showAvatar = false,

  columnWidths,

  animation = "wave",

  reducedMotion = false,

  variant = "outlined",

  dimensions,

  sx,
}) {
  const { styles } = useLoadingSkeletonTheme({
    variant,
    animation,
    reducedMotion,
    dimensions,
  });

  const columnCount = normalizeLoadingSkeletonCount(columns, 5, 20);

  const primitiveProps = {
    animation,
    reducedMotion,
  };

  const dataColumns = createItems(Math.max(1, columnCount), 20);

  const gridTemplateColumns = [
    ...(showSelection ? ["32px"] : []),

    ...dataColumns.map((index) =>
      normalizeDimension(columnWidths?.[index], "minmax(90px, 1fr)"),
    ),

    ...(showActions ? ["48px"] : []),
  ].join(" ");

  return (
    <SkeletonSurface
      variant={variant}
      dimensions={dimensions}
      data-testid={LOADING_SKELETON_TEST_IDS.table}
      sx={sx}
    >
      {showToolbar && (
        <Box
          sx={{
            p: 2,

            display: "flex",

            alignItems: "center",

            justifyContent: "space-between",

            gap: 2,

            flexWrap: "wrap",
          }}
        >
          <RoundedSkeleton
            {...primitiveProps}
            width="100%"
            height={44}
            sx={{
              maxWidth: 320,
            }}
          />

          <Stack direction="row" spacing={1}>
            <ButtonSkeleton {...primitiveProps} width={90} />

            <ButtonSkeleton {...primitiveProps} width={44} />

            <ButtonSkeleton {...primitiveProps} width={44} />
          </Stack>
        </Box>
      )}

      <Box sx={styles.tableContainer}>
        <Box
          sx={{
            minWidth: Math.max(
              420,
              dataColumns.length * 112 +
                (showSelection ? 48 : 0) +
                (showActions ? 64 : 0),
            ),
          }}
        >
          {showHeader && (
            <Box
              sx={mergeLoadingSkeletonSx(styles.tableRow, styles.tableHeader, {
                gridTemplateColumns,
              })}
            >
              {showSelection && (
                <RoundedSkeleton {...primitiveProps} width={20} height={20} />
              )}

              {dataColumns.map((columnIndex) => (
                <TextSkeleton
                  {...primitiveProps}
                  key={columnIndex}
                  width="72%"
                  height={20}
                />
              ))}

              {showActions && (
                <TextSkeleton {...primitiveProps} width={40} height={20} />
              )}
            </Box>
          )}

          {createItems(rows, 100).map((rowIndex) => (
            <Box
              key={rowIndex}
              sx={mergeLoadingSkeletonSx(styles.tableRow, {
                gridTemplateColumns,
              })}
            >
              {showSelection && (
                <RoundedSkeleton {...primitiveProps} width={20} height={20} />
              )}

              {dataColumns.map((columnIndex) => (
                <Stack
                  key={columnIndex}
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{
                    minWidth: 0,
                  }}
                >
                  {showAvatar && columnIndex === 0 && (
                    <CircularSkeleton {...primitiveProps} size={32} />
                  )}

                  <TextSkeleton
                    {...primitiveProps}
                    width={getSkeletonTextWidth(rowIndex + columnIndex)}
                    height={22}
                    sx={{
                      flex: 1,
                      minWidth: 0,
                    }}
                  />
                </Stack>
              ))}

              {showActions && (
                <RoundedSkeleton
                  {...primitiveProps}
                  width={32}
                  height={32}
                  radius={8}
                />
              )}
            </Box>
          ))}
        </Box>
      </Box>

      {showPagination && (
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          justifyContent="flex-end"
          sx={{
            p: 1.5,
          }}
        >
          <TextSkeleton {...primitiveProps} width={100} height={18} />

          <TextSkeleton {...primitiveProps} width={70} height={18} />

          <RoundedSkeleton {...primitiveProps} width={32} height={32} />

          <RoundedSkeleton {...primitiveProps} width={32} height={32} />
        </Stack>
      )}
    </SkeletonSurface>
  );
});

/* =========================================================
 * 18. DataTable mobile skeleton
 * ======================================================= */

export const MobileTableSkeleton = memo(function MobileTableSkeleton({
  rows = 5,

  columns = 4,

  showToolbar = true,

  showSelection = false,

  showActions = true,

  showPagination = true,

  animation = "wave",

  reducedMotion = false,

  sx,
}) {
  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <Stack spacing={1.5} aria-hidden="true" sx={sx}>
      {showToolbar && (
        <Stack spacing={1}>
          <RoundedSkeleton {...primitiveProps} height={44} />

          <Stack direction="row" spacing={1}>
            <ButtonSkeleton {...primitiveProps} width={100} />

            <ButtonSkeleton {...primitiveProps} width={44} />
          </Stack>
        </Stack>
      )}

      {createItems(rows, 100).map((rowIndex) => (
        <SkeletonSurface
          key={rowIndex}
          sx={{
            p: 2,
          }}
        >
          <Stack spacing={1.5}>
            <Stack direction="row" alignItems="center" spacing={1}>
              {showSelection && (
                <RoundedSkeleton {...primitiveProps} width={20} height={20} />
              )}

              <TextSkeleton
                {...primitiveProps}
                width="80%"
                height={28}
                sx={{
                  flex: 1,
                }}
              />

              {showActions && (
                <RoundedSkeleton {...primitiveProps} width={36} height={36} />
              )}
            </Stack>

            <Divider />

            {createItems(columns, 12).map((columnIndex) => (
              <Stack
                key={columnIndex}
                direction="row"
                spacing={2}
                alignItems="center"
                justifyContent="space-between"
              >
                <TextSkeleton {...primitiveProps} width="38%" height={18} />

                <TextSkeleton {...primitiveProps} width="45%" height={22} />
              </Stack>
            ))}
          </Stack>
        </SkeletonSurface>
      ))}

      {showPagination && (
        <Stack
          direction="row"
          spacing={2}
          justifyContent="center"
          alignItems="center"
        >
          <RoundedSkeleton {...primitiveProps} width={36} height={36} />

          <TextSkeleton {...primitiveProps} width={90} height={20} />

          <RoundedSkeleton {...primitiveProps} width={36} height={36} />
        </Stack>
      )}
    </Stack>
  );
});

/* =========================================================
 * 19. Responsive DataTable skeleton
 * ======================================================= */

export const DataTableSkeleton = memo(function DataTableSkeleton({
  mobileCardLayout = true,

  mobileBreakpoint = "sm",

  ...props
}) {
  const theme = useTheme();

  const breakpoint = theme.breakpoints.keys.includes(mobileBreakpoint)
    ? mobileBreakpoint
    : "sm";

  const mobile = useMediaQuery(theme.breakpoints.down(breakpoint), {
    noSsr: true,
  });

  if (mobile && mobileCardLayout) {
    return <MobileTableSkeleton {...props} />;
  }

  return <DesktopTableSkeleton {...props} />;
});

/* =========================================================
 * 20. List skeleton
 * ======================================================= */

export const ListSkeleton = memo(function ListSkeleton({
  rows = 5,

  showAvatar = true,

  showSecondaryText = true,

  showActions = true,

  showDivider = true,

  avatarSize = 44,

  variant = "standard",

  animation = "wave",

  reducedMotion = false,

  sx,
}) {
  const { styles } = useLoadingSkeletonTheme({
    variant,
    animation,
    reducedMotion,
  });

  const primitiveProps = {
    animation,
    reducedMotion,
  };

  const items = createItems(rows, 100);

  return (
    <Box
      aria-hidden="true"
      data-testid={LOADING_SKELETON_TEST_IDS.list}
      sx={sx}
    >
      {items.map((index) => (
        <Box key={index}>
          <Box sx={styles.listItem}>
            {showAvatar && (
              <CircularSkeleton {...primitiveProps} size={avatarSize} />
            )}

            <Box
              sx={{
                flex: 1,
                minWidth: 0,
              }}
            >
              <TextSkeleton
                {...primitiveProps}
                width={getSkeletonTextWidth(index)}
                height={24}
              />

              {showSecondaryText && (
                <TextSkeleton {...primitiveProps} width="58%" height={18} />
              )}
            </Box>

            {showActions && (
              <RoundedSkeleton {...primitiveProps} width={36} height={36} />
            )}
          </Box>

          {showDivider && index < items.length - 1 && <Divider />}
        </Box>
      ))}
    </Box>
  );
});

/* =========================================================
 * 21. Form field skeleton
 * ======================================================= */

export const FormFieldSkeleton = memo(function FormFieldSkeleton({
  showLabel = true,

  showHelperText = false,

  multiline = false,

  multilineRows = 3,

  height = 56,

  labelWidth = 100,

  animation = "wave",

  reducedMotion = false,

  sx,
}) {
  const primitiveProps = {
    animation,
    reducedMotion,
  };

  const fieldHeight = multiline
    ? Math.max(height, clampNumber(multilineRows, 3, 1, 12) * 24 + 24)
    : height;

  return (
    <Stack spacing={0.75} aria-hidden="true" sx={sx}>
      {showLabel && (
        <TextSkeleton {...primitiveProps} width={labelWidth} height={18} />
      )}

      <RoundedSkeleton
        {...primitiveProps}
        width="100%"
        height={fieldHeight}
        radius={8}
      />

      {showHelperText && (
        <TextSkeleton {...primitiveProps} width="65%" height={16} />
      )}
    </Stack>
  );
});

/* =========================================================
 * 22. Form skeleton
 * ======================================================= */

export const FormSkeleton = memo(function FormSkeleton({
  fields = 6,

  columns = {
    xs: 1,
    sm: 2,
  },

  spacing = 2,

  showHeader = false,

  showActions = true,

  showHelperText = false,

  showLabels = true,

  showMultiline = false,

  fieldHeight = 56,

  fieldDefinitions,

  animation = "wave",

  reducedMotion = false,

  sx,
}) {
  const primitiveProps = {
    animation,
    reducedMotion,
  };

  const definitions = Array.isArray(fieldDefinitions)
    ? fieldDefinitions.slice(0, 100)
    : createItems(fields, 100).map((index) => ({
        id: index,

        multiline: showMultiline && index === fields - 1,
      }));

  return (
    <Stack
      spacing={spacing}
      aria-hidden="true"
      data-testid={LOADING_SKELETON_TEST_IDS.form}
      sx={sx}
    >
      {showHeader && (
        <SectionHeaderSkeleton
          {...primitiveProps}
          showActions={false}
          showCount={false}
        />
      )}

      <SkeletonGrid columns={columns} spacing={spacing}>
        {definitions.map((definition, index) => {
          const field = definition ?? EMPTY_OBJECT;

          return (
            <FormFieldSkeleton
              {...primitiveProps}
              key={field.id ?? index}
              height={field.height ?? fieldHeight}
              showLabel={field.showLabel ?? showLabels}
              showHelperText={field.showHelperText ?? showHelperText}
              multiline={Boolean(field.multiline)}
              multilineRows={field.multilineRows}
              labelWidth={field.labelWidth ?? 100}
              sx={{
                gridColumn:
                  field.fullWidth || field.multiline ? "1 / -1" : undefined,
              }}
            />
          );
        })}
      </SkeletonGrid>

      {showActions && (
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <ButtonSkeleton {...primitiveProps} width={100} />

          <ButtonSkeleton {...primitiveProps} width={124} />
        </Stack>
      )}
    </Stack>
  );
});

/* =========================================================
 * 23. ResponsiveDialog content skeleton
 *
 * This component is dialog content, not another modal.
 * ResponsiveDialog remains responsible for focus trapping.
 * ======================================================= */

export const DialogSkeleton = memo(function DialogSkeleton({
  fields = 4,

  columns = {
    xs: 1,
    sm: 2,
  },

  showHeader = true,

  showFooter = true,

  showIcon = true,

  animation = "wave",

  reducedMotion = false,

  sx,
}) {
  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <Stack
      spacing={2.5}
      aria-hidden="true"
      data-testid={LOADING_SKELETON_TEST_IDS.dialog}
      sx={sx}
    >
      {showHeader && (
        <>
          <Stack direction="row" spacing={1.5} alignItems="center">
            {showIcon && (
              <RoundedSkeleton
                {...primitiveProps}
                width={44}
                height={44}
                radius={10}
              />
            )}

            <Box
              sx={{
                flex: 1,
                minWidth: 0,
              }}
            >
              <TextSkeleton {...primitiveProps} width="70%" height={28} />

              <TextSkeleton {...primitiveProps} width="90%" height={18} />
            </Box>

            <RoundedSkeleton {...primitiveProps} width={36} height={36} />
          </Stack>

          <Divider />
        </>
      )}

      <FormSkeleton
        {...primitiveProps}
        fields={fields}
        columns={columns}
        showActions={false}
      />

      {showFooter && (
        <>
          <Divider />

          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <ButtonSkeleton {...primitiveProps} width={100} />

            <ButtonSkeleton {...primitiveProps} width={120} />
          </Stack>
        </>
      )}
    </Stack>
  );
});

/* =========================================================
 * 24. Generic content card
 * ======================================================= */

export const CardSkeleton = memo(function CardSkeleton({
  showImage = true,

  imageHeight = 160,

  showTitle = true,

  showDescription = true,

  descriptionLines = 2,

  showStatus = true,

  showActions = true,

  showMetadata = false,

  metadataCount = 2,

  variant = "outlined",

  animation = "wave",

  reducedMotion = false,

  dimensions,

  sx,
}) {
  const { styles } = useLoadingSkeletonTheme({
    variant,
    animation,
    reducedMotion,
    dimensions,
  });

  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <SkeletonSurface
      variant={variant}
      dimensions={dimensions}
      data-testid={LOADING_SKELETON_TEST_IDS.card}
      sx={mergeLoadingSkeletonSx(styles.card, sx)}
    >
      {showImage && (
        <RoundedSkeleton {...primitiveProps} height={imageHeight} radius={8} />
      )}

      {(showTitle || showStatus) && (
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          justifyContent="space-between"
        >
          {showTitle && (
            <TextSkeleton
              {...primitiveProps}
              width="90%"
              height={28}
              sx={{
                flex: 1,
                minWidth: 0,
              }}
            />
          )}

          {showStatus && <ChipSkeleton {...primitiveProps} width={64} />}
        </Stack>
      )}

      {showDescription && (
        <TextSkeleton
          {...primitiveProps}
          lines={descriptionLines}
          height={18}
        />
      )}

      {showMetadata && (
        <Stack spacing={0.75}>
          {createItems(metadataCount, 12).map((index) => (
            <Stack
              key={index}
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              spacing={1}
            >
              <TextSkeleton {...primitiveProps} width="40%" height={18} />

              <TextSkeleton {...primitiveProps} width="32%" height={20} />
            </Stack>
          ))}
        </Stack>
      )}

      {showActions && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1}
          sx={{
            mt: "auto",
            pt: 0.5,
          }}
        >
          <ButtonSkeleton {...primitiveProps} width={100} height={36} />

          <RoundedSkeleton {...primitiveProps} width={36} height={36} />
        </Stack>
      )}
    </SkeletonSurface>
  );
});

/* =========================================================
 * 25. Project card skeleton
 * ======================================================= */

export const ProjectCardSkeleton = memo(function ProjectCardSkeleton({
  imageHeight = 180,

  animation = "wave",

  reducedMotion = false,

  sx,

  ...props
}) {
  return (
    <CardSkeleton
      showImage
      imageHeight={imageHeight}
      showTitle
      showStatus
      showDescription
      descriptionLines={2}
      showMetadata
      metadataCount={2}
      showActions
      {...props}
      animation={animation}
      reducedMotion={reducedMotion}
      sx={sx}
    />
  );
});

/* =========================================================
 * 26. Gemstone card skeleton
 * ======================================================= */

export const GemstoneCardSkeleton = memo(function GemstoneCardSkeleton({
  imageHeight = 160,

  animation = "wave",

  reducedMotion = false,

  variant = "outlined",

  sx,
}) {
  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <SkeletonSurface
      variant={variant}
      sx={mergeLoadingSkeletonSx(
        {
          p: 2,

          display: "flex",

          flexDirection: "column",

          gap: 1.5,

          minWidth: 0,
        },
        sx,
      )}
    >
      <Box
        sx={{
          position: "relative",

          display: "flex",

          alignItems: "center",

          justifyContent: "center",

          height: normalizeDimension(imageHeight, "160px"),

          backgroundColor: "background.default",

          borderRadius: 2,
        }}
      >
        <RoundedSkeleton
          {...primitiveProps}
          width={88}
          height={88}
          radius={18}
          sx={{
            transform: "rotate(45deg)",
          }}
        />

        <Box
          sx={{
            position: "absolute",

            top: 12,

            insetInlineEnd: 12,
          }}
        >
          <ChipSkeleton {...primitiveProps} width={58} />
        </Box>
      </Box>

      <TextSkeleton {...primitiveProps} width="80%" height={26} />

      <TextSkeleton {...primitiveProps} width="55%" height={18} />

      <Divider />

      <SkeletonGrid columns={2} spacing={1.5}>
        {createItems(4).map((index) => (
          <Stack key={index} spacing={0.5}>
            <TextSkeleton {...primitiveProps} width="65%" height={16} />

            <TextSkeleton {...primitiveProps} width="85%" height={22} />
          </Stack>
        ))}
      </SkeletonGrid>

      <ButtonSkeleton
        {...primitiveProps}
        width="100%"
        height={40}
        sx={{
          mt: "auto",
        }}
      />
    </SkeletonSurface>
  );
});

/* =========================================================
 * 27. Material Master card skeleton
 * ======================================================= */

export const MaterialCardSkeleton = memo(function MaterialCardSkeleton({
  animation = "wave",

  reducedMotion = false,

  variant = "outlined",

  sx,
}) {
  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <SkeletonSurface
      variant={variant}
      sx={mergeLoadingSkeletonSx(
        {
          p: 2,
        },
        sx,
      )}
    >
      <Stack spacing={2}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <CircularSkeleton {...primitiveProps} size={56} />

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <TextSkeleton {...primitiveProps} width="85%" height={26} />

            <TextSkeleton {...primitiveProps} width="60%" height={18} />
          </Box>

          <ChipSkeleton {...primitiveProps} width={60} />
        </Stack>

        <RoundedSkeleton {...primitiveProps} height={72} />

        {createItems(3).map((index) => (
          <Stack
            key={index}
            direction="row"
            justifyContent="space-between"
            spacing={2}
          >
            <TextSkeleton {...primitiveProps} width="45%" height={18} />

            <TextSkeleton {...primitiveProps} width="35%" height={22} />
          </Stack>
        ))}

        <Divider />

        <Stack direction="row" spacing={1} justifyContent="space-between">
          <ButtonSkeleton {...primitiveProps} width={90} height={36} />

          <RoundedSkeleton {...primitiveProps} width={36} height={36} />
        </Stack>
      </Stack>
    </SkeletonSurface>
  );
});

/* =========================================================
 * 28. Card grid skeleton
 * ======================================================= */

const CARD_COMPONENTS = Object.freeze({
  card: CardSkeleton,
  project: ProjectCardSkeleton,
  gemstone: GemstoneCardSkeleton,
  material: MaterialCardSkeleton,
});

export const CardGridSkeleton = memo(function CardGridSkeleton({
  count = 8,

  columns = DEFAULT_RESPONSIVE_COLUMNS,

  spacing = 2,

  cardType = "card",

  cardProps = EMPTY_OBJECT,

  sx,

  ...props
}) {
  const Component = Object.prototype.hasOwnProperty.call(
    CARD_COMPONENTS,
    cardType,
  )
    ? CARD_COMPONENTS[cardType]
    : CardSkeleton;

  return (
    <SkeletonGrid columns={columns} spacing={spacing} sx={sx}>
      {createItems(count, 60).map((index) => (
        <Component {...props} {...cardProps} key={index} />
      ))}
    </SkeletonGrid>
  );
});

export const ProjectGridSkeleton = memo(function ProjectGridSkeleton(props) {
  return (
    <CardGridSkeleton
      count={6}
      columns={{
        xs: 1,
        sm: 2,
        lg: 3,
      }}
      {...props}
      cardType="project"
    />
  );
});

export const GemstoneGridSkeleton = memo(function GemstoneGridSkeleton(props) {
  return (
    <CardGridSkeleton
      count={8}
      columns={{
        xs: 1,
        sm: 2,
        md: 3,
        xl: 4,
      }}
      {...props}
      cardType="gemstone"
    />
  );
});

export const MaterialGridSkeleton = memo(function MaterialGridSkeleton(props) {
  return (
    <CardGridSkeleton
      count={6}
      columns={{
        xs: 1,
        sm: 2,
        lg: 3,
      }}
      {...props}
      cardType="material"
    />
  );
});

/* =========================================================
 * 29. Dashboard skeleton
 * ======================================================= */

export const DashboardSkeleton = memo(function DashboardSkeleton({
  statCount = 8,

  statColumns = {
    xs: 1,
    sm: 2,
    lg: 4,
  },

  showHeader = true,

  showCharts = true,

  showTable = true,

  showRecentProjects = false,

  tableRows = 5,

  chartHeight = 260,

  spacing = 3,

  animation = "wave",

  reducedMotion = false,

  sx,
}) {
  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <Stack
      spacing={spacing}
      aria-hidden="true"
      data-testid={LOADING_SKELETON_TEST_IDS.dashboard}
      sx={sx}
    >
      {showHeader && <PageHeaderSkeleton {...primitiveProps} />}

      <StatGridSkeleton
        {...primitiveProps}
        count={statCount}
        columns={statColumns}
        showTrend
        showSparkline
      />

      {showCharts && (
        <SkeletonGrid
          columns={{
            xs: 1,
            lg: 2,
          }}
          spacing={2}
        >
          <ChartSkeleton
            {...primitiveProps}
            height={chartHeight}
            chartType="bar"
          />

          <ChartSkeleton
            {...primitiveProps}
            height={chartHeight}
            chartType="donut"
          />
        </SkeletonGrid>
      )}

      {showRecentProjects && (
        <Stack spacing={2}>
          <SectionHeaderSkeleton {...primitiveProps} />

          <ProjectGridSkeleton {...primitiveProps} count={3} />
        </Stack>
      )}

      {showTable && (
        <Stack spacing={2}>
          <SectionHeaderSkeleton {...primitiveProps} />

          <DataTableSkeleton
            {...primitiveProps}
            rows={tableRows}
            columns={5}
            showToolbar={false}
          />
        </Stack>
      )}
    </Stack>
  );
});

/* =========================================================
 * 30. CAD toolbar skeleton
 * ======================================================= */

export const ToolbarSkeleton = memo(function ToolbarSkeleton({
  orientation = "horizontal",

  count = 8,

  showDivider = true,

  showTitle = false,

  animation = "wave",

  reducedMotion = false,

  dimensions,

  sx,
}) {
  const { styles, sizes } = useLoadingSkeletonTheme({
    variant: "workspace",
    animation,
    reducedMotion,
    dimensions,
  });

  const vertical = orientation === "vertical";

  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <Box
      aria-hidden="true"
      data-testid={LOADING_SKELETON_TEST_IDS.toolbar}
      sx={mergeLoadingSkeletonSx(
        styles.toolbar,

        vertical
          ? {
              flexDirection: "column",

              alignItems: "center",

              justifyContent: "flex-start",

              width: `${sizes.leftToolbarWidth}px`,

              height: "100%",

              minHeight: 0,

              px: 0.75,

              py: 1,

              borderBottom: 0,

              borderInlineEnd: "1px solid",

              borderColor: "divider",
            }
          : {},

        sx,
      )}
    >
      {showTitle && !vertical && (
        <TextSkeleton {...primitiveProps} width={110} height={22} />
      )}

      {createItems(count, 24).map((index) => (
        <Box
          key={index}
          sx={{
            display: "flex",

            flexDirection: vertical ? "column" : "row",

            alignItems: "center",

            gap: 1,

            flexShrink: 0,
          }}
        >
          {showDivider && index > 0 && index % 4 === 0 && (
            <Divider
              orientation={vertical ? "horizontal" : "vertical"}
              flexItem
              sx={
                vertical
                  ? {
                      width: 32,
                    }
                  : {
                      height: 28,
                      alignSelf: "center",
                    }
              }
            />
          )}

          <RoundedSkeleton
            {...primitiveProps}
            width={32}
            height={32}
            radius={6}
          />
        </Box>
      ))}
    </Box>
  );
});

/* =========================================================
 * 31. CAD viewport skeleton
 *
 * Visual placeholder only.
 * Does not initialize Three.js or OpenCascade.
 * ======================================================= */

export const ViewportSkeleton = memo(function ViewportSkeleton({
  height,

  showViewCube = true,

  showAxes = true,

  showStatusBar = true,

  showGrid = true,

  showCenterIcon = true,

  showCenterLabel = true,

  label = "Preparing workspace...",

  animation = "wave",

  reducedMotion = false,

  dimensions,

  sx,
}) {
  const { styles, sizes, tokens } = useLoadingSkeletonTheme({
    variant: "workspace",
    animation,
    reducedMotion,
    dimensions,
  });

  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <Box
      aria-hidden="true"
      data-testid={LOADING_SKELETON_TEST_IDS.viewport}
      sx={mergeLoadingSkeletonSx(
        styles.viewport,

        {
          minHeight: normalizeDimension(height, `${sizes.viewportHeight}px`),

          backgroundImage: showGrid ? styles.viewport.backgroundImage : "none",
        },

        sx,
      )}
    >
      {showViewCube && (
        <Box
          sx={{
            position: "absolute",

            top: 16,

            insetInlineEnd: 16,
          }}
        >
          <RoundedSkeleton
            {...primitiveProps}
            width={56}
            height={56}
            radius={8}
          />
        </Box>
      )}

      <Box sx={styles.viewportCenter}>
        {showCenterIcon && <ViewInArOutlined sx={styles.viewportIcon} />}

        <RoundedSkeleton
          {...primitiveProps}
          width={140}
          height={6}
          radius={999}
        />

        {showCenterLabel && (
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
        )}
      </Box>

      {showAxes && (
        <Box
          sx={{
            position: "absolute",

            bottom: showStatusBar ? 48 : 20,

            insetInlineStart: 20,

            width: 44,

            height: 44,

            color: alpha(tokens.text, 0.35),
          }}
        >
          <Box
            component="svg"
            viewBox="0 0 44 44"
            width="44"
            height="44"
            aria-hidden="true"
          >
            <g
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            >
              <path d="M14 30 L14 5" />

              <path d="M14 30 L39 30" />

              <path d="M14 30 L4 40" />
            </g>

            <circle cx="14" cy="30" r="3" fill="currentColor" />
          </Box>
        </Box>
      )}

      {showStatusBar && (
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          sx={{
            position: "absolute",

            bottom: 0,

            insetInlineStart: 0,

            insetInlineEnd: 0,

            height: 32,

            px: 1.5,

            backgroundColor: "background.paper",

            borderTop: "1px solid",

            borderColor: "divider",
          }}
        >
          <TextSkeleton {...primitiveProps} width={64} height={16} />

          <TextSkeleton {...primitiveProps} width={88} height={16} />

          <Box sx={{ flex: 1 }} />

          <TextSkeleton {...primitiveProps} width={70} height={16} />
        </Stack>
      )}
    </Box>
  );
});

/* =========================================================
 * 32. CAD properties panel skeleton
 * ======================================================= */

export const PropertiesPanelSkeleton = memo(function PropertiesPanelSkeleton({
  sections = 3,

  fieldsPerSection = 3,

  showHeader = true,

  showTabs = true,

  animation = "wave",

  reducedMotion = false,

  dimensions,

  sx,
}) {
  const { styles } = useLoadingSkeletonTheme({
    variant: "workspace",
    animation,
    reducedMotion,
    dimensions,
  });

  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <Box
      aria-hidden="true"
      data-testid={LOADING_SKELETON_TEST_IDS.properties}
      sx={mergeLoadingSkeletonSx(styles.panel, sx)}
    >
      {showHeader && (
        <Box sx={styles.panelHeader}>
          <TextSkeleton {...primitiveProps} width={120} height={22} />

          <RoundedSkeleton {...primitiveProps} width={28} height={28} />
        </Box>
      )}

      {showTabs && (
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            px: 1.5,
            py: 1,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <TextSkeleton {...primitiveProps} width="45%" height={20} />

          <TextSkeleton {...primitiveProps} width="35%" height={20} />
        </Stack>
      )}

      <Stack spacing={2} sx={styles.panelContent}>
        {createItems(sections, 12).map((sectionIndex) => (
          <Stack key={sectionIndex} spacing={1.5}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <TextSkeleton {...primitiveProps} width="55%" height={22} />

              <RoundedSkeleton {...primitiveProps} width={20} height={20} />
            </Stack>

            {createItems(fieldsPerSection, 12).map((fieldIndex) => (
              <Stack
                key={fieldIndex}
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1}
              >
                <TextSkeleton {...primitiveProps} width="40%" height={18} />

                <RoundedSkeleton {...primitiveProps} width="52%" height={34} />
              </Stack>
            ))}

            <Divider />
          </Stack>
        ))}
      </Stack>
    </Box>
  );
});

/* =========================================================
 * 33. CAD layer tree skeleton
 * ======================================================= */

const DEFAULT_LAYER_DEPTHS = Object.freeze([0, 1, 1, 2, 0, 1, 0, 1]);

export const LayerTreeSkeleton = memo(function LayerTreeSkeleton({
  rows = 8,

  depths = DEFAULT_LAYER_DEPTHS,

  showHeader = true,

  showSearch = true,

  showVisibility = true,

  showLock = true,

  animation = "wave",

  reducedMotion = false,

  dimensions,

  sx,
}) {
  const { styles } = useLoadingSkeletonTheme({
    variant: "workspace",
    animation,
    reducedMotion,
    dimensions,
  });

  const primitiveProps = {
    animation,
    reducedMotion,
  };

  const resolvedDepths =
    Array.isArray(depths) && depths.length > 0 ? depths : DEFAULT_LAYER_DEPTHS;

  return (
    <Box
      aria-hidden="true"
      data-testid={LOADING_SKELETON_TEST_IDS.layerTree}
      sx={mergeLoadingSkeletonSx(styles.panel, sx)}
    >
      {showHeader && (
        <Box sx={styles.panelHeader}>
          <TextSkeleton {...primitiveProps} width={100} height={22} />

          <Stack direction="row" spacing={0.75}>
            <RoundedSkeleton {...primitiveProps} width={24} height={24} />

            <RoundedSkeleton {...primitiveProps} width={24} height={24} />
          </Stack>
        </Box>
      )}

      <Stack
        spacing={0.75}
        sx={{
          p: 1.5,
        }}
      >
        {showSearch && (
          <RoundedSkeleton
            {...primitiveProps}
            height={36}
            sx={{
              mb: 1,
            }}
          />
        )}

        {createItems(rows, 60).map((index) => {
          const depth = clampNumber(
            resolvedDepths[index % resolvedDepths.length],
            0,
            0,
            5,
          );

          return (
            <Stack
              key={index}
              direction="row"
              spacing={0.75}
              alignItems="center"
              sx={{
                minWidth: 0,

                minHeight: 32,

                paddingInlineStart: `${depth * 16}px`,
              }}
            >
              <RoundedSkeleton {...primitiveProps} width={12} height={12} />

              <RoundedSkeleton {...primitiveProps} width={18} height={18} />

              <TextSkeleton
                {...primitiveProps}
                width="85%"
                height={18}
                sx={{
                  flex: 1,
                  minWidth: 0,
                }}
              />

              {showVisibility && (
                <CircularSkeleton {...primitiveProps} size={16} />
              )}

              {showLock && (
                <RoundedSkeleton {...primitiveProps} width={14} height={16} />
              )}
            </Stack>
          );
        })}
      </Stack>
    </Box>
  );
});

/* =========================================================
 * 34. Complete CAD workspace skeleton
 * ======================================================= */

export const WorkspaceSkeleton = memo(function WorkspaceSkeleton({
  showTopToolbar = true,

  showLeftToolbar = true,

  showRightPanel = true,

  showLayerTree = true,

  showProperties = true,

  showBottomPanel = false,

  viewportHeight,

  animation = "wave",

  reducedMotion = false,

  dimensions,

  sx,
}) {
  const { sizes, styles } = useLoadingSkeletonTheme({
    variant: "workspace",
    animation,
    reducedMotion,
    dimensions,
  });

  const primitiveProps = {
    animation,
    reducedMotion,
    dimensions,
  };

  const desktopColumns = [
    ...(showLeftToolbar ? [`${sizes.leftToolbarWidth}px`] : []),

    "minmax(0, 1fr)",

    ...(showRightPanel ? [`${sizes.rightPanelWidth}px`] : []),
  ].join(" ");

  return (
    <SkeletonSurface
      variant="workspace"
      dimensions={dimensions}
      data-testid={LOADING_SKELETON_TEST_IDS.workspace}
      sx={mergeLoadingSkeletonSx(
        {
          width: "100%",

          minWidth: 0,

          overflow: "hidden",
        },
        sx,
      )}
    >
      {showTopToolbar && (
        <ToolbarSkeleton {...primitiveProps} count={10} showTitle />
      )}

      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",

            md: showLeftToolbar
              ? `${sizes.leftToolbarWidth}px minmax(0, 1fr)`
              : "minmax(0, 1fr)",

            lg: desktopColumns,
          },

          minWidth: 0,
        }}
      >
        {showLeftToolbar && (
          <ToolbarSkeleton
            {...primitiveProps}
            orientation="vertical"
            count={10}
            sx={{
              display: {
                xs: "none",
                md: "flex",
              },
            }}
          />
        )}

        <ViewportSkeleton {...primitiveProps} height={viewportHeight} />

        {showRightPanel && (
          <Box
            sx={{
              ...styles.panel,

              display: {
                xs: "none",
                lg: "block",
              },

              borderInlineStart: "1px solid",

              borderColor: "divider",
            }}
          >
            {showLayerTree && (
              <LayerTreeSkeleton {...primitiveProps} rows={5} />
            )}

            {showLayerTree && showProperties && <Divider />}

            {showProperties && (
              <PropertiesPanelSkeleton
                {...primitiveProps}
                sections={2}
                fieldsPerSection={3}
              />
            )}
          </Box>
        )}
      </Box>

      {showBottomPanel && (
        <Box
          sx={{
            borderTop: "1px solid",

            borderColor: "divider",

            minHeight: `${sizes.bottomPanelHeight}px`,
          }}
        >
          <ToolbarSkeleton {...primitiveProps} count={4} showTitle />

          <Box sx={{ p: 2 }}>
            <TextSkeleton {...primitiveProps} lines={4} height={18} />
          </Box>
        </Box>
      )}
    </SkeletonSurface>
  );
});

/* =========================================================
 * 35. Manufacturing validation skeleton
 * ======================================================= */

export const ManufacturingSkeleton = memo(function ManufacturingSkeleton({
  rows = 6,

  showHeader = true,

  animation = "wave",

  reducedMotion = false,

  sx,
}) {
  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <Stack spacing={2.5} aria-hidden="true" sx={sx}>
      {showHeader && <PageHeaderSkeleton {...primitiveProps} />}

      <StatGridSkeleton
        {...primitiveProps}
        count={4}
        showTrend={false}
        showProgress
      />

      <SkeletonGrid
        columns={{
          xs: 1,
          lg: 2,
        }}
        spacing={2}
      >
        <ViewportSkeleton
          {...primitiveProps}
          height={320}
          showStatusBar={false}
          label="Preparing validation preview..."
        />

        <SkeletonSurface
          sx={{
            p: 2,
          }}
        >
          <SectionHeaderSkeleton {...primitiveProps} showActions={false} />

          <ListSkeleton
            {...primitiveProps}
            rows={5}
            showAvatar
            showActions={false}
          />
        </SkeletonSurface>
      </SkeletonGrid>

      <DataTableSkeleton
        {...primitiveProps}
        rows={rows}
        columns={5}
        showToolbar={false}
      />
    </Stack>
  );
});

/* =========================================================
 * 36. Export History skeleton
 * ======================================================= */

export const ExportHistorySkeleton = memo(function ExportHistorySkeleton({
  rows = 6,

  showHeader = true,

  animation = "wave",

  reducedMotion = false,

  sx,
}) {
  const primitiveProps = {
    animation,
    reducedMotion,
  };

  return (
    <Stack spacing={2.5} aria-hidden="true" sx={sx}>
      {showHeader && <PageHeaderSkeleton {...primitiveProps} />}

      <StatGridSkeleton
        {...primitiveProps}
        count={3}
        columns={{
          xs: 1,
          sm: 3,
        }}
        showTrend={false}
      />

      <DataTableSkeleton
        {...primitiveProps}
        rows={rows}
        columns={6}
        showToolbar
        showActions
      />
    </Stack>
  );
});

/* =========================================================
 * 37. Skeleton registry
 * ======================================================= */

export const LOADING_SKELETON_REGISTRY = Object.freeze({
  text: TextSkeleton,

  circular: CircularSkeleton,

  rectangular: RectangularSkeleton,

  rounded: RoundedSkeleton,

  "page-header": PageHeaderSkeleton,

  "section-header": SectionHeaderSkeleton,

  "stat-card": StatCardSkeleton,

  "stat-grid": StatGridSkeleton,

  dashboard: DashboardSkeleton,

  table: DataTableSkeleton,

  list: ListSkeleton,

  form: FormSkeleton,

  dialog: DialogSkeleton,

  card: CardSkeleton,

  "card-grid": CardGridSkeleton,

  "project-card": ProjectCardSkeleton,

  "project-grid": ProjectGridSkeleton,

  "gemstone-card": GemstoneCardSkeleton,

  "gemstone-grid": GemstoneGridSkeleton,

  "material-card": MaterialCardSkeleton,

  "material-grid": MaterialGridSkeleton,

  chart: ChartSkeleton,

  workspace: WorkspaceSkeleton,

  viewport: ViewportSkeleton,

  toolbar: ToolbarSkeleton,

  "properties-panel": PropertiesPanelSkeleton,

  "layer-tree": LayerTreeSkeleton,

  manufacturing: ManufacturingSkeleton,

  "export-history": ExportHistorySkeleton,
});

export function getLoadingSkeletonComponent(type) {
  const normalized = normalizeLoadingSkeletonType(type);

  return LOADING_SKELETON_REGISTRY[normalized] ?? TextSkeleton;
}

/* =========================================================
 * 38. Layout reservation
 * ======================================================= */

export const LOADING_SKELETON_RESERVED_HEIGHTS = Object.freeze({
  text: 20,

  circular: 44,

  rectangular: 48,

  rounded: 48,

  "page-header": 90,

  "section-header": 48,

  "stat-card": 156,

  "stat-grid": 156,

  dashboard: 720,

  table: 420,

  list: 320,

  form: 300,

  dialog: 320,

  card: 280,

  "card-grid": 280,

  "project-card": 360,

  "project-grid": 360,

  "gemstone-card": 340,

  "gemstone-grid": 340,

  "material-card": 300,

  "material-grid": 300,

  chart: 380,

  workspace: 540,

  viewport: 480,

  toolbar: 48,

  "properties-panel": 420,

  "layer-tree": 320,

  manufacturing: 760,

  "export-history": 620,

  custom: 0,
});

export function getLoadingSkeletonReservedHeight(type, height) {
  if (height !== undefined) {
    return normalizeDimension(height, "0px");
  }

  const normalized = normalizeLoadingSkeletonType(type);

  return `${LOADING_SKELETON_RESERVED_HEIGHTS[normalized] ?? 0}px`;
}

/* =========================================================
 * 39. Accessible loading announcement
 * ======================================================= */

export const SkeletonAnnouncement = memo(function SkeletonAnnouncement({
  loading,

  announce = true,

  label = "Loading content...",

  readyLabel = "",

  announceReady = false,
}) {
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    if (loading) {
      setHasLoaded(true);
    }
  }, [loading]);

  if (!announce) {
    return null;
  }

  return (
    <Box
      role="status"
      aria-live="polite"
      aria-atomic="true"
      sx={VISUALLY_HIDDEN}
    >
      {loading ? label : announceReady && hasLoaded ? readyLabel : ""}
    </Box>
  );
});

/* =========================================================
 * 40. Main LoadingSkeleton component
 * ======================================================= */

export const LoadingSkeleton = memo(
  forwardRef(function LoadingSkeleton(
    {
      id,

      type = "text",

      variant = "standard",

      loading = true,

      animation = "wave",

      reducedMotion = false,

      delay = LOADING_SKELETON_DEFAULTS.delay,

      minimumDuration = LOADING_SKELETON_DEFAULTS.minimumDuration,

      reserveSpace = true,

      reservedHeight,

      width = "100%",

      height,

      minimumHeight,

      fullWidth = true,

      announce = true,

      announceReady = false,

      label = "Loading content...",

      readyLabel = "Content loaded.",

      showLabel = false,

      keepPreviousContent = false,

      dimensions,

      skeletonProps = EMPTY_OBJECT,

      skeletonSlot,

      waitingSlot,

      beforeSkeleton,

      afterSkeleton,

      labelSlot,

      children,

      sx,

      skeletonSx,

      contentSx,

      labelSx,

      ...rest
    },
    ref,
  ) {
    const resolvedType = normalizeLoadingSkeletonType(type);

    const resolvedVariant = normalizeLoadingSkeletonVariant(variant);

    const timing = useDelayedLoading(loading, {
      delay,
      minimumDuration,
    });

    const skeletonTheme = useLoadingSkeletonTheme({
      variant: resolvedVariant,
      animation,
      reducedMotion,
      dimensions,
    });

    const Component = getLoadingSkeletonComponent(resolvedType);

    const context = {
      ...timing,

      type: resolvedType,

      variant: resolvedVariant,

      animation: skeletonTheme.animation,

      reducedMotion: skeletonTheme.reducedMotion,

      theme: skeletonTheme.theme,

      tokens: skeletonTheme.tokens,

      dimensions: skeletonTheme.sizes,
    };

    const primitive = ["text", "circular", "rectangular", "rounded"].includes(
      resolvedType,
    );

    const resolvedMinimumHeight =
      minimumHeight !== undefined
        ? normalizeDimension(minimumHeight, "0px")
        : reserveSpace &&
            (timing.waiting || timing.visible) &&
            !keepPreviousContent
          ? getLoadingSkeletonReservedHeight(
              resolvedType,
              reservedHeight ?? height,
            )
          : undefined;

    const showPrevious =
      keepPreviousContent && children !== undefined && children !== null;

    const showSkeleton = timing.visible && !showPrevious;

    const showContent = timing.ready || showPrevious;

    const componentProps = {
      ...rest,

      ...skeletonProps,

      variant: resolvedVariant,

      animation: skeletonTheme.animation,

      reducedMotion: skeletonTheme.reducedMotion,

      dimensions,

      ...(primitive
        ? {
            width,

            ...(height !== undefined ? { height } : {}),
          }
        : {}),

      sx: mergeLoadingSkeletonSx(skeletonProps.sx, skeletonSx),
    };

    return (
      <Box
        ref={ref}
        id={id}
        data-testid={LOADING_SKELETON_TEST_IDS.root}
        data-type={resolvedType}
        data-variant={resolvedVariant}
        data-loading={timing.loading}
        data-visible={timing.visible}
        data-theme={skeletonTheme.tokens.mode}
        sx={mergeLoadingSkeletonSx(
          {
            position: "relative",

            minWidth: 0,

            width: fullWidth ? "100%" : normalizeDimension(width, "auto"),

            minHeight: resolvedMinimumHeight,

            direction: skeletonTheme.tokens.direction,
          },
          sx,
        )}
      >
        <SkeletonAnnouncement
          loading={timing.loading || timing.settling}
          announce={announce}
          label={label}
          readyLabel={readyLabel}
          announceReady={announceReady}
        />

        <Box aria-busy={timing.loading || timing.settling} sx={contentSx}>
          {showContent && resolveSlot(children, context)}

          {timing.waiting && !showPrevious && resolveSlot(waitingSlot, context)}

          {showSkeleton && (
            <Box aria-hidden="true" sx={skeletonTheme.styles.root}>
              {resolveSlot(beforeSkeleton, context)}

              {skeletonSlot !== undefined ? (
                resolveSlot(skeletonSlot, context)
              ) : resolvedType === "custom" ? null : (
                <Component {...componentProps} />
              )}

              {showLabel && (
                <Box
                  sx={mergeLoadingSkeletonSx(
                    {
                      mt: 2,
                    },
                    labelSx,
                  )}
                >
                  {labelSlot !== undefined ? (
                    resolveSlot(labelSlot, context)
                  ) : (
                    <Typography variant="body2" sx={skeletonTheme.styles.label}>
                      {label}
                    </Typography>
                  )}
                </Box>
              )}

              {resolveSlot(afterSkeleton, context)}
            </Box>
          )}
        </Box>
      </Box>
    );
  }),
);

LoadingSkeleton.displayName = "LoadingSkeleton";

/* =========================================================
 * 41. Loading boundary
 *
 * Preserves existing content during background refresh
 * when keepPreviousContent is enabled.
 * ======================================================= */

export const SkeletonBoundary = memo(function SkeletonBoundary({
  loading = false,

  refreshing = false,

  keepPreviousContent = true,

  children,

  ...props
}) {
  return (
    <LoadingSkeleton
      {...props}
      loading={loading || refreshing}
      keepPreviousContent={refreshing && !loading && keepPreviousContent}
    >
      {children}
    </LoadingSkeleton>
  );
});

/* =========================================================
 * 42. Module-specific loading boundaries
 * ======================================================= */

export const DashboardLoadingSkeleton = memo(
  function DashboardLoadingSkeleton(props) {
    return <LoadingSkeleton {...props} type="dashboard" />;
  },
);

export const ProjectLoadingSkeleton = memo(
  function ProjectLoadingSkeleton(props) {
    return <LoadingSkeleton {...props} type="project-grid" />;
  },
);

export const GemstoneLoadingSkeleton = memo(
  function GemstoneLoadingSkeleton(props) {
    return <LoadingSkeleton {...props} type="gemstone-grid" />;
  },
);

export const MaterialLoadingSkeleton = memo(
  function MaterialLoadingSkeleton(props) {
    return <LoadingSkeleton {...props} type="material-grid" />;
  },
);

export const WorkspaceLoadingSkeleton = memo(
  function WorkspaceLoadingSkeleton(props) {
    return <LoadingSkeleton {...props} type="workspace" />;
  },
);

export const ManufacturingLoadingSkeleton = memo(
  function ManufacturingLoadingSkeleton(props) {
    return <LoadingSkeleton {...props} type="manufacturing" />;
  },
);

export const ExportLoadingSkeleton = memo(
  function ExportLoadingSkeleton(props) {
    return <LoadingSkeleton {...props} type="export-history" />;
  },
);

/* =========================================================
 * 43. Configuration validation
 * ======================================================= */

export function validateLoadingSkeletonConfiguration(
  configuration = EMPTY_OBJECT,
) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,

      errors: ["Skeleton configuration must be an object."],

      warnings,
    };
  }

  if (
    configuration.type !== undefined &&
    !Object.values(LOADING_SKELETON_TYPES).includes(configuration.type)
  ) {
    errors.push("Unsupported skeleton type.");
  }

  if (
    configuration.variant !== undefined &&
    !Object.values(LOADING_SKELETON_VARIANTS).includes(configuration.variant)
  ) {
    errors.push("Unsupported skeleton variant.");
  }

  if (
    configuration.animation !== undefined &&
    !["wave", "pulse", "none", false].includes(configuration.animation)
  ) {
    errors.push("Unsupported skeleton animation.");
  }

  ["delay", "minimumDuration"].forEach((name) => {
    const value = configuration[name];

    if (
      value !== undefined &&
      (!Number.isFinite(value) || value < 0 || value > 60000)
    ) {
      errors.push(`${name} must be between 0 and 60000 milliseconds.`);
    }
  });

  ["rows", "count", "fields", "lines"].forEach((name) => {
    const value = configuration[name];

    if (
      value !== undefined &&
      (!Number.isInteger(value) || value < 0 || value > 100)
    ) {
      errors.push(`${name} must be an integer between 0 and 100.`);
    }
  });

  if (
    configuration.loading !== undefined &&
    typeof configuration.loading !== "boolean"
  ) {
    errors.push("loading must be a boolean.");
  }

  if (
    configuration.type === "custom" &&
    configuration.skeletonSlot === undefined
  ) {
    warnings.push("Custom skeletons require a skeletonSlot.");
  }

  if (
    configuration.keepPreviousContent &&
    configuration.children === undefined
  ) {
    warnings.push("keepPreviousContent requires existing content.");
  }

  if (configuration.reserveSpace === false) {
    warnings.push("Disabling space reservation may introduce layout shifts.");
  }

  if (configuration.delay > 1000) {
    warnings.push(
      "Long loading delays may leave content areas temporarily blank.",
    );
  }

  return {
    valid: errors.length === 0,

    errors,

    warnings,
  };
}

/* =========================================================
 * 44. Diagnostics
 * ======================================================= */

export function getLoadingSkeletonDiagnostics() {
  return Object.freeze({
    component: "LoadingSkeleton",

    version: LOADING_SKELETON_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    types: Object.values(LOADING_SKELETON_TYPES),

    variants: Object.values(LOADING_SKELETON_VARIANTS),

    animations: ["wave", "pulse", false],

    capabilities: Object.freeze({
      primitiveSkeletons: true,

      dashboardSkeletons: true,

      statisticCardSkeletons: true,

      pageHeaderSkeletons: true,

      sectionHeaderSkeletons: true,

      desktopTableSkeletons: true,

      mobileTableSkeletons: true,

      formSkeletons: true,

      dialogContentSkeletons: true,

      projectCardSkeletons: true,

      gemstoneCardSkeletons: true,

      materialCardSkeletons: true,

      responsiveCardGrids: true,

      chartSkeletons: true,

      cadWorkspaceSkeletons: true,

      viewportPlaceholders: true,

      toolbarSkeletons: true,

      propertiesPanelSkeletons: true,

      layerTreeSkeletons: true,

      manufacturingSkeletons: true,

      exportHistorySkeletons: true,

      delayedVisibility: true,

      minimumDisplayDuration: true,

      configurableSpaceReservation: true,

      previousContentPreservation: true,

      centralizedTheme: true,

      workspaceThemeTokenFallbacks: true,

      reducedMotion: true,

      rtlAwareLayout: true,

      forcedColorsSupport: true,

      accessibleLoadingAnnouncements: true,

      configurableContentSlots: true,

      additionalDependencies: false,

      automaticBackendRequests: false,

      nativeCadOperations: false,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,

      localImplementationVerified: false,

      runtimeVerified: false,

      integrationVerified: false,

      accessibilityCertified: false,

      layoutShiftMeasured: false,

      automatedTestingDeferred: true,
    }),
  });
}

/* =========================================================
 * 45. Compatibility aliases
 * ======================================================= */

export const AppSkeleton = LoadingSkeleton;

export const CommonSkeleton = LoadingSkeleton;

export const BaseSkeleton = SkeletonPrimitive;

export const LoadingPlaceholder = LoadingSkeleton;

export const SkeletonLoader = LoadingSkeleton;

export const LoadingBoundary = SkeletonBoundary;

export const TableSkeleton = DataTableSkeleton;

export const StatisticsSkeleton = StatGridSkeleton;

export const DashboardCardSkeleton = StatCardSkeleton;

export const ResponsiveDialogSkeleton = DialogSkeleton;

export const CADWorkspaceSkeleton = WorkspaceSkeleton;

export const CADViewportSkeleton = ViewportSkeleton;

export const CADToolbarSkeleton = ToolbarSkeleton;

export const CADPropertiesSkeleton = PropertiesPanelSkeleton;

export const CADLayerTreeSkeleton = LayerTreeSkeleton;

export const ProjectLibrarySkeleton = ProjectGridSkeleton;

export const GemstoneLibrarySkeleton = GemstoneGridSkeleton;

export const MaterialMasterSkeleton = MaterialGridSkeleton;

export const ManufacturingValidationSkeleton = ManufacturingSkeleton;

/* =========================================================
 * 46. Centralized skeleton service
 * ======================================================= */

export const loadingSkeletonService = Object.freeze({
  version: LOADING_SKELETON_VERSION,

  defaults: LOADING_SKELETON_DEFAULTS,

  types: LOADING_SKELETON_TYPES,

  variants: LOADING_SKELETON_VARIANTS,

  animations: LOADING_SKELETON_ANIMATIONS,

  registry: LOADING_SKELETON_REGISTRY,

  reservedHeights: LOADING_SKELETON_RESERVED_HEIGHTS,

  normalizeType: normalizeLoadingSkeletonType,

  normalizeVariant: normalizeLoadingSkeletonVariant,

  normalizeAnimation: normalizeLoadingSkeletonAnimation,

  normalizeCount: normalizeLoadingSkeletonCount,

  normalizeDuration: normalizeLoadingSkeletonDuration,

  normalizeGridColumns: normalizeSkeletonGridColumns,

  createGridTemplate: createSkeletonGridTemplate,

  getTextWidth: getSkeletonTextWidth,

  resolveThemeTokens: resolveLoadingSkeletonThemeTokens,

  resolveDimensions: resolveLoadingSkeletonDimensions,

  createStyles: createLoadingSkeletonStyles,

  getComponent: getLoadingSkeletonComponent,

  getReservedHeight: getLoadingSkeletonReservedHeight,

  mergeSx: mergeLoadingSkeletonSx,

  validateConfiguration: validateLoadingSkeletonConfiguration,

  getDiagnostics: getLoadingSkeletonDiagnostics,
});

/* =========================================================
 * 47. Implementation decisions and verification status
 *
 * Source code delivered: Yes.
 * Existing source files modified: None.
 * Additional dependencies: None.
 * Automated testing: Deferred.
 * Local runtime verification: Pending.
 *
 * 1. LoadingSkeleton is the centralized loading boundary.
 *    Individual skeleton components are visual placeholders
 *    and do not independently manage loading timing.
 *
 * 2. Default visibility delay is 150 milliseconds.
 *    Default minimum display duration is 300 milliseconds.
 *    Both values are configurable.
 *
 * 3. Delayed visibility prevents unnecessary skeleton
 *    flashes for short-running operations.
 *
 * 4. Minimum display duration may intentionally delay
 *    the appearance of completed content.
 *
 * 5. Skeleton heights are approximate layout reservations.
 *    Supply reservedHeight or minimumHeight matching the
 *    actual module to minimize cumulative layout shift.
 *
 * 6. Responsive grid layouts use CSS Grid and Material UI
 *    breakpoint-aware styles.
 *
 * 7. Centralized theme integration reads theme.jewelcad
 *    metadata and standard Material UI palette values.
 *
 * 8. workspaceTokens.js is consumed indirectly through
 *    centralized theme metadata. Missing or differently
 *    named workspace tokens use safe dimension fallbacks.
 *    Exact token mappings require local verification.
 *
 * 9. Light, dark and system theme resolution remains the
 *    responsibility of the existing ThemeContext provider.
 *
 * 10. System reduced-motion preferences disable wave
 *     and pulse animations.
 *
 * 11. Full RTL behavior requires the application's
 *     existing RTL theme and styling configuration.
 *
 * 12. Decorative skeletons are hidden from assistive
 *     technology. LoadingSkeleton provides a separate
 *     accessible live-region announcement.
 *
 * 13. Standalone skeleton components require the owning
 *     module to provide aria-busy and loading announcements
 *     when they are not inside LoadingSkeleton.
 *
 * 14. Custom skeleton slots must contain noninteractive
 *     decorative placeholders only.
 *
 * 15. DataTableSkeleton supports desktop tables and mobile
 *     card layouts without modifying DataTable.jsx.
 *
 * 16. DialogSkeleton is content only. It does not open a
 *     modal or duplicate ResponsiveDialog focus handling.
 *     Disable its header/footer when the real dialog
 *     already renders those sections.
 *
 * 17. PageHeader, SectionHeader, StatCard, DataTable and
 *     ResponsiveDialog can consume these skeleton exports
 *     through their existing loading slots or future
 *     explicit integration steps.
 *
 * 18. Existing components are not automatically replaced
 *     or modified by creating this source file.
 *
 * 19. keepPreviousContent retains the supplied content
 *     during loading. It does not cache previous data.
 *
 * 20. Retained content remains interactive. Consumers
 *     must disable unsafe mutations during refresh.
 *
 * 21. CAD viewport and geometry placeholders do not
 *     initialize a renderer, geometry worker or CAD kernel.
 *
 * 22. Manufacturing skeletons do not represent successful
 *     geometry validation or manufacturing certification.
 *
 * 23. Chart placeholders are decorative. The chartType
 *     option supports bar and circular layouts; other
 *     chart types fall back to the bar layout.
 *
 * 24. Individual skeleton item counts are bounded to
 *     avoid unnecessarily large placeholder trees.
 *
 * 25. Workspace panels are hidden at smaller breakpoints
 *     to prioritize the viewport placeholder.
 *
 * 26. A loading boundary may unmount its children during
 *     initial loading. Use keepPreviousContent where
 *     preserving mounted component state is necessary.
 *
 * 27. Existing module dimensions, mobile layouts,
 *     accessibility behavior and theme integration
 *     have not been verified against the local application.
 *
 * 28. No backend API requests, business logic changes,
 *     CAD mutations or additional packages are introduced.
 * ======================================================= */

export default LoadingSkeleton;

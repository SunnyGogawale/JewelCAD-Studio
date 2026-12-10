// web/src/theme/designTokens.js

import appConfig from "../config/appConfig.js";
import { getPalette } from "./palette.js";

/**
 * JewelCAD Studio — Phase 2, Step 2.1.1
 *
 * Centralized semantic design tokens.
 *
 * Dependencies:
 * - Phase 1 palette.js
 * - Phase 1 appConfig.js
 *
 * Design decisions:
 * - Preserve the existing Phase 1 color palette.
 * - Use an 8px spacing foundation.
 * - Use a compact desktop CAD interface.
 * - Maintain accessible mobile touch targets.
 * - Keep all design token collections immutable.
 *
 * Verification boundaries:
 * - Integration with the local Phase 1 files is unverified.
 * - getPalette(mode) is expected to return an MUI-compatible palette.
 * - Contrast helpers do not constitute WCAG certification.
 * - No CAD operations or existing business logic are modified.
 */

/* =========================================================
 * Design system metadata
 * ======================================================= */

export const DESIGN_TOKEN_VERSION = "2.0.0";

export const DESIGN_TOKEN_NAME = "JewelCAD Studio Design Tokens";

export const THEME_MODES = Object.freeze({
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
});

export const SUPPORTED_THEME_MODES = Object.freeze(Object.values(THEME_MODES));

export const DEFAULT_THEME_MODE =
  appConfig.theme?.defaultMode ?? THEME_MODES.DARK;

/* =========================================================
 * Utility functions
 * ======================================================= */

export function deepFreeze(value, visited = new WeakSet()) {
  if (value === null || typeof value !== "object" || visited.has(value)) {
    return value;
  }

  visited.add(value);

  for (const key of Reflect.ownKeys(value)) {
    deepFreeze(value[key], visited);
  }

  return Object.freeze(value);
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function finiteNumber(value, fallback, minimum, maximum) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeBoolean(value, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

export function normalizeThemeMode(mode, fallback = THEME_MODES.DARK) {
  const normalizedFallback = SUPPORTED_THEME_MODES.includes(fallback)
    ? fallback
    : THEME_MODES.DARK;

  if (typeof mode !== "string") {
    return normalizedFallback;
  }

  const normalized = mode.trim().toLowerCase();

  return SUPPORTED_THEME_MODES.includes(normalized)
    ? normalized
    : normalizedFallback;
}

export function getSystemThemeMode(
  matchMedia = typeof window !== "undefined"
    ? window.matchMedia?.bind(window)
    : undefined,
) {
  if (typeof matchMedia !== "function") {
    return THEME_MODES.DARK;
  }

  try {
    return matchMedia("(prefers-color-scheme: dark)").matches
      ? THEME_MODES.DARK
      : THEME_MODES.LIGHT;
  } catch {
    return THEME_MODES.DARK;
  }
}

export function resolveThemeMode(mode = DEFAULT_THEME_MODE, systemMode) {
  const normalized = normalizeThemeMode(mode);

  if (normalized !== THEME_MODES.SYSTEM) {
    return normalized;
  }

  if (systemMode === THEME_MODES.LIGHT || systemMode === THEME_MODES.DARK) {
    return systemMode;
  }

  return getSystemThemeMode();
}

/* =========================================================
 * Color utilities
 * ======================================================= */

export function normalizeHexColor(color) {
  if (typeof color !== "string") {
    throw new TypeError("Color must be a hexadecimal string.");
  }

  const normalized = color.trim();

  if (/^#[0-9a-f]{6}$/i.test(normalized)) {
    return normalized.toUpperCase();
  }

  if (/^#[0-9a-f]{3}$/i.test(normalized)) {
    return (
      "#" +
      normalized
        .slice(1)
        .split("")
        .map((character) => character.repeat(2))
        .join("")
        .toUpperCase()
    );
  }

  throw new TypeError(`Invalid hexadecimal color: ${color}`);
}

export function hexToRgb(color) {
  const normalized = normalizeHexColor(color);

  return deepFreeze({
    r: Number.parseInt(normalized.slice(1, 3), 16),
    g: Number.parseInt(normalized.slice(3, 5), 16),
    b: Number.parseInt(normalized.slice(5, 7), 16),
  });
}

export function withAlpha(color, opacity = 1) {
  if (
    typeof opacity !== "number" ||
    !Number.isFinite(opacity) ||
    opacity < 0 ||
    opacity > 1
  ) {
    throw new RangeError("Opacity must be between 0 and 1.");
  }

  const { r, g, b } = hexToRgb(color);

  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function linearizeColorChannel(channel) {
  const normalized = channel / 255;

  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

export function getRelativeLuminance(color) {
  const { r, g, b } = hexToRgb(color);

  return (
    0.2126 * linearizeColorChannel(r) +
    0.7152 * linearizeColorChannel(g) +
    0.0722 * linearizeColorChannel(b)
  );
}

export function getContrastRatio(foreground, background) {
  const first = getRelativeLuminance(foreground);
  const second = getRelativeLuminance(background);

  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);

  return (lighter + 0.05) / (darker + 0.05);
}

export function meetsContrastRequirement(
  foreground,
  background,
  minimumRatio = 4.5,
) {
  if (
    typeof minimumRatio !== "number" ||
    !Number.isFinite(minimumRatio) ||
    minimumRatio < 1 ||
    minimumRatio > 21
  ) {
    throw new RangeError("Contrast ratio must be between 1 and 21.");
  }

  return getContrastRatio(foreground, background) >= minimumRatio;
}

export function getAccessibleTextColor(
  background,
  lightColor = "#FFFFFF",
  darkColor = "#111827",
) {
  const lightContrast = getContrastRatio(lightColor, background);

  const darkContrast = getContrastRatio(darkColor, background);

  return lightContrast >= darkContrast
    ? normalizeHexColor(lightColor)
    : normalizeHexColor(darkColor);
}

function resolveHexColor(value, fallback) {
  try {
    return normalizeHexColor(value);
  } catch {
    return normalizeHexColor(fallback);
  }
}

/* =========================================================
 * Primitive color tokens
 * ======================================================= */

export const PRIMITIVE_COLORS = deepFreeze({
  neutral: {
    0: "#FFFFFF",
    50: "#F8FAFC",
    100: "#F1F5F9",
    200: "#E2E8F0",
    300: "#CBD5E1",
    400: "#94A3B8",
    500: "#64748B",
    600: "#475569",
    700: "#334155",
    800: "#1E293B",
    900: "#0F172A",
    950: "#020617",
    1000: "#000000",
  },

  gray: {
    50: "#F9FAFB",
    100: "#F3F4F6",
    200: "#E5E7EB",
    300: "#D1D5DB",
    400: "#9CA3AF",
    500: "#6B7280",
    600: "#4B5563",
    700: "#374151",
    800: "#1F2937",
    900: "#111827",
    950: "#030712",
  },

  teal: {
    50: "#F0FDFA",
    100: "#CCFBF1",
    200: "#99F6E4",
    300: "#5EEAD4",
    400: "#2DD4BF",
    500: "#14B8A6",
    600: "#0D9488",
    700: "#0F766E",
    800: "#115E59",
    900: "#134E4A",
    950: "#042F2E",
  },

  gold: {
    50: "#FFF9E8",
    100: "#FCEEC5",
    200: "#F5DFA0",
    300: "#E9C975",
    400: "#D9B45B",
    500: "#C9A227",
    600: "#A88420",
    700: "#89691B",
    800: "#6A5017",
    900: "#493611",
  },

  green: {
    50: "#F0FDF4",
    100: "#DCFCE7",
    300: "#86EFAC",
    400: "#4ADE80",
    500: "#22C55E",
    600: "#16A34A",
    700: "#15803D",
    800: "#166534",
    900: "#14532D",
  },

  red: {
    50: "#FEF2F2",
    100: "#FEE2E2",
    300: "#FCA5A5",
    400: "#F87171",
    500: "#EF4444",
    600: "#DC2626",
    700: "#B91C1C",
    800: "#991B1B",
    900: "#7F1D1D",
  },

  amber: {
    50: "#FFFBEB",
    100: "#FEF3C7",
    300: "#FCD34D",
    400: "#FBBF24",
    500: "#F59E0B",
    600: "#D97706",
    700: "#B45309",
    800: "#92400E",
    900: "#78350F",
  },

  blue: {
    50: "#EFF6FF",
    100: "#DBEAFE",
    300: "#93C5FD",
    400: "#60A5FA",
    500: "#3B82F6",
    600: "#2563EB",
    700: "#1D4ED8",
    800: "#1E40AF",
    900: "#1E3A8A",
  },

  purple: {
    100: "#F3E8FF",
    300: "#D8B4FE",
    400: "#C084FC",
    500: "#A855F7",
    600: "#9333EA",
    700: "#7E22CE",
    900: "#581C87",
  },

  jewellery: {
    yellowGold: "#D4AF37",
    roseGold: "#B76E79",
    whiteGold: "#E5E4E2",
    silver: "#C0C0C0",
    platinum: "#D8DCE3",

    diamond: "#DDF5FF",
    ruby: "#C41E3A",
    emerald: "#168A53",
    sapphire: "#2455A4",
    amethyst: "#9966CC",
    pearl: "#F4EFE7",
  },
});

/* =========================================================
 * Phase 1 palette fallback values
 *
 * The existing palette remains authoritative.
 * These values are used only for absent semantic fields.
 * ======================================================= */

export const BASE_PALETTE_FALLBACKS = deepFreeze({
  light: {
    primary: "#0F766E",
    secondary: "#89691B",

    background: "#F8FAFC",
    paper: "#FFFFFF",

    textPrimary: "#111827",
    textSecondary: "#64748B",

    divider: "#E2E8F0",

    success: "#15803D",
    warning: "#B45309",
    error: "#B91C1C",
    info: "#1D4ED8",
  },

  dark: {
    primary: "#0D9488",
    secondary: "#D9B45B",

    background: "#111827",
    paper: "#1F2937",

    textPrimary: "#F3F4F6",
    textSecondary: "#9CA3AF",

    divider: "#374151",

    success: "#4ADE80",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#60A5FA",
  },
});

/* =========================================================
 * Phase 1 palette integration
 * ======================================================= */

export function resolvePhaseOnePalette(mode) {
  const resolvedMode = resolveThemeMode(mode);

  const source = getPalette(resolvedMode);

  if (!isPlainObject(source)) {
    throw new TypeError("Phase 1 getPalette() must return a palette object.");
  }

  const palette = isPlainObject(source.palette) ? source.palette : source;

  const fallback = BASE_PALETTE_FALLBACKS[resolvedMode];

  return deepFreeze({
    mode: resolvedMode,

    primary: resolveHexColor(palette.primary?.main, fallback.primary),

    primaryLight: resolveHexColor(
      palette.primary?.light,
      PRIMITIVE_COLORS.teal[400],
    ),

    primaryDark: resolveHexColor(
      palette.primary?.dark,
      PRIMITIVE_COLORS.teal[800],
    ),

    secondary: resolveHexColor(palette.secondary?.main, fallback.secondary),

    background: resolveHexColor(
      palette.background?.default,
      fallback.background,
    ),

    paper: resolveHexColor(palette.background?.paper, fallback.paper),

    textPrimary: resolveHexColor(palette.text?.primary, fallback.textPrimary),

    textSecondary: resolveHexColor(
      palette.text?.secondary,
      fallback.textSecondary,
    ),

    divider: resolveHexColor(palette.divider, fallback.divider),

    success: resolveHexColor(palette.success?.main, fallback.success),

    warning: resolveHexColor(palette.warning?.main, fallback.warning),

    error: resolveHexColor(palette.error?.main, fallback.error),

    info: resolveHexColor(palette.info?.main, fallback.info),
  });
}

/* =========================================================
 * Spacing tokens
 * ======================================================= */

export const SPACING_BASE = 8;

export const SPACING_TOKENS = deepFreeze({
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,

  scale: {
    0: 0,
    0.25: 2,
    0.5: 4,
    0.75: 6,
    1: 8,
    1.5: 12,
    2: 16,
    2.5: 20,
    3: 24,
    4: 32,
    5: 40,
    6: 48,
    7: 56,
    8: 64,
    10: 80,
    12: 96,
    16: 128,
  },

  component: {
    iconGap: 8,
    buttonGap: 8,
    formGap: 16,
    fieldGap: 12,
    cardPadding: 24,
    cardPaddingCompact: 16,
    sectionGap: 32,
    toolbarGap: 4,
    panelPadding: 12,
    panelSectionGap: 16,
    tableCellHorizontal: 16,
    tableCellVertical: 12,
    dialogPadding: 24,
  },

  page: {
    mobile: 16,
    tablet: 24,
    desktop: 32,
    wideDesktop: 40,
  },
});

export function spacing(...values) {
  const factors = values.length > 0 ? values : [1];

  return factors
    .map((value) => {
      if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new TypeError("Spacing factors must be finite numbers.");
      }

      return `${value * SPACING_BASE}px`;
    })
    .join(" ");
}

/* =========================================================
 * Typography tokens
 * ======================================================= */

export const TYPOGRAPHY_TOKENS = deepFreeze({
  fontFamily: {
    primary:
      appConfig.theme?.typography?.fontFamily ??
      '"Inter", "Roboto", "Arial", sans-serif',

    heading: '"Inter", "Roboto", "Arial", sans-serif',

    monospace: '"JetBrains Mono", "SFMono-Regular", Consolas, monospace',

    numeric: '"Inter", "Roboto", "Arial", sans-serif',
  },

  fontSize: {
    root: 16,
    xxs: 10,
    xs: 11,
    sm: 12,
    bodySmall: 13,
    body: 14,
    bodyLarge: 16,
    subtitle: 18,
    h6: 20,
    h5: 24,
    h4: 28,
    h3: 32,
    h2: 40,
    h1: 48,
    display: 56,
  },

  fontWeight: {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extraBold: 800,
  },

  lineHeight: {
    compact: 1.2,
    heading: 1.25,
    normal: 1.5,
    relaxed: 1.65,
    spacious: 1.8,
  },

  letterSpacing: {
    tighter: "-0.04em",
    tight: "-0.02em",
    normal: "0em",
    wide: "0.025em",
    wider: "0.05em",
    uppercase: "0.08em",
  },

  variants: {
    display: {
      fontSize: 56,
      fontWeight: 700,
      lineHeight: 1.15,
      letterSpacing: "-0.04em",
    },

    h1: {
      fontSize: 48,
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: "-0.035em",
    },

    h2: {
      fontSize: 40,
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: "-0.03em",
    },

    h3: {
      fontSize: 32,
      fontWeight: 600,
      lineHeight: 1.25,
      letterSpacing: "-0.025em",
    },

    h4: {
      fontSize: 28,
      fontWeight: 600,
      lineHeight: 1.3,
      letterSpacing: "-0.02em",
    },

    h5: {
      fontSize: 24,
      fontWeight: 600,
      lineHeight: 1.35,
      letterSpacing: "-0.015em",
    },

    h6: {
      fontSize: 20,
      fontWeight: 600,
      lineHeight: 1.4,
      letterSpacing: "-0.01em",
    },

    subtitle1: {
      fontSize: 16,
      fontWeight: 600,
      lineHeight: 1.5,
    },

    subtitle2: {
      fontSize: 14,
      fontWeight: 600,
      lineHeight: 1.5,
    },

    body1: {
      fontSize: 14,
      fontWeight: 400,
      lineHeight: 1.6,
    },

    body2: {
      fontSize: 13,
      fontWeight: 400,
      lineHeight: 1.5,
    },

    button: {
      fontSize: 13,
      fontWeight: 600,
      lineHeight: 1.5,
      textTransform: "none",
    },

    caption: {
      fontSize: 12,
      fontWeight: 400,
      lineHeight: 1.5,
    },

    overline: {
      fontSize: 11,
      fontWeight: 600,
      lineHeight: 1.5,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
    },

    numeric: {
      fontSize: 13,
      fontWeight: 500,
      lineHeight: 1.4,
      fontVariantNumeric: "tabular-nums",
    },

    workspaceLabel: {
      fontSize: 12,
      fontWeight: 500,
      lineHeight: 1.4,
    },

    workspaceValue: {
      fontSize: 12,
      fontWeight: 500,
      lineHeight: 1.4,
      fontVariantNumeric: "tabular-nums",
    },

    command: {
      fontSize: 12,
      fontWeight: 400,
      lineHeight: 1.6,
      fontVariantNumeric: "tabular-nums",
    },
  },
});

/* =========================================================
 * Border and radius tokens
 * ======================================================= */

export const BORDER_TOKENS = deepFreeze({
  width: {
    none: 0,
    thin: 1,
    medium: 2,
    thick: 3,
    heavy: 4,
  },

  style: {
    solid: "solid",
    dashed: "dashed",
    dotted: "dotted",
    none: "none",
  },

  radius: {
    none: 0,
    xs: 2,
    sm: 4,
    md: 6,
    lg: 8,
    xl: 12,
    xxl: 16,
    card: 12,
    button: 8,
    input: 8,
    dialog: 16,
    workspace: 4,
    pill: 9999,
    circle: "50%",
  },

  focus: {
    width: 2,
    offset: 2,
    style: "solid",
  },

  divider: {
    width: 1,
    style: "solid",
  },
});

/* =========================================================
 * Opacity tokens
 * ======================================================= */

export const OPACITY_TOKENS = deepFreeze({
  transparent: 0,
  subtle: 0.04,
  hover: 0.08,
  selected: 0.12,
  active: 0.16,
  pressed: 0.2,
  disabled: 0.38,
  disabledBackground: 0.12,
  muted: 0.6,
  overlay: 0.64,
  strongOverlay: 0.8,
  opaque: 1,

  workspace: {
    minorGrid: 0.35,
    majorGrid: 0.65,
    hiddenObject: 0.15,
    ghostObject: 0.25,
    lockedObject: 0.65,
    selectionFill: 0.12,
    hoverFill: 0.08,
  },
});

/* =========================================================
 * Elevation and shadow tokens
 * ======================================================= */

export const ELEVATION_TOKENS = deepFreeze({
  none: 0,
  surface: 1,
  card: 2,
  raisedCard: 3,
  header: 4,
  dropdown: 8,
  drawer: 12,
  popover: 16,
  dialog: 24,
});

const SHADOW_RECIPES = deepFreeze({
  none: [],

  xs: [[0, 1, 2, 0, 0.06]],

  sm: [
    [0, 1, 3, 0, 0.1],
    [0, 1, 2, -1, 0.1],
  ],

  md: [
    [0, 4, 6, -1, 0.1],
    [0, 2, 4, -2, 0.1],
  ],

  lg: [
    [0, 10, 15, -3, 0.12],
    [0, 4, 6, -4, 0.12],
  ],

  xl: [
    [0, 20, 25, -5, 0.15],
    [0, 8, 10, -6, 0.12],
  ],

  xxl: [[0, 25, 50, -12, 0.25]],
});

function createShadow(recipe, color, intensity = 1) {
  if (recipe.length === 0) {
    return "none";
  }

  return recipe
    .map(([x, y, blur, spread, opacity]) => {
      const alpha = Math.min(1, opacity * intensity);

      return [
        `${x}px`,
        `${y}px`,
        `${blur}px`,
        `${spread}px`,
        withAlpha(color, alpha),
      ].join(" ");
    })
    .join(", ");
}

export function createShadowTokens(mode, highContrast = false) {
  const dark = resolveThemeMode(mode) === THEME_MODES.DARK;

  const shadowColor = dark ? "#000000" : "#0F172A";

  const intensity = dark ? 2.5 : 1;

  const levels = Object.fromEntries(
    Object.entries(SHADOW_RECIPES).map(([name, recipe]) => [
      name,
      highContrast ? "none" : createShadow(recipe, shadowColor, intensity),
    ]),
  );

  return deepFreeze({
    ...levels,

    card: levels.sm,
    raisedCard: levels.md,
    header: levels.sm,
    dropdown: levels.lg,
    drawer: levels.xl,
    popover: levels.lg,
    dialog: levels.xxl,

    inset: highContrast
      ? "none"
      : `inset 0 1px 2px ${withAlpha(shadowColor, dark ? 0.35 : 0.08)}`,
  });
}

/* =========================================================
 * Responsive breakpoint tokens
 * ======================================================= */

const configuredBreakpoints = appConfig.theme?.breakpoints ?? {};

export const BREAKPOINT_TOKENS = deepFreeze({
  xs: configuredBreakpoints.xs ?? 0,
  sm: configuredBreakpoints.sm ?? 600,
  md: configuredBreakpoints.md ?? 900,
  lg: configuredBreakpoints.lg ?? 1200,
  xl: configuredBreakpoints.xl ?? 1536,
});

export const RESPONSIVE_TOKENS = deepFreeze({
  breakpoints: BREAKPOINT_TOKENS,

  minimumViewportWidth: appConfig.theme?.layout?.minimumViewportWidth ?? 320,

  contentMaxWidth: {
    compact: 640,
    form: 960,
    standard: 1440,
    wide: 1920,
    full: "100%",
  },

  dashboardColumns: {
    xs: 1,
    sm: 2,
    md: 3,
    lg: 4,
    xl: 4,
  },

  projectColumns: {
    xs: 1,
    sm: 2,
    md: 3,
    lg: 4,
    xl: 5,
  },

  pagePadding: {
    xs: 16,
    sm: 24,
    md: 24,
    lg: 32,
    xl: 40,
  },

  sectionGap: {
    xs: 16,
    sm: 24,
    md: 24,
    lg: 32,
    xl: 32,
  },

  touchTarget: {
    mobile: 44,
    tablet: 44,
    desktop: 32,
  },

  sidebar: {
    mobile: "drawer",
    tablet: "collapsed",
    desktop: "expanded",
  },

  workspace: {
    mobile: "drawer-panels",
    tablet: "collapsible-panels",
    desktop: "docked-panels",
  },
});

/* =========================================================
 * Application layout tokens
 * ======================================================= */

const configuredLayout = appConfig.theme?.layout ?? {};

export const LAYOUT_TOKENS = deepFreeze({
  application: {
    minimumWidth: configuredLayout.minimumViewportWidth ?? 320,

    minimumHeight: 320,

    contentWidth: "100%",

    contentMaxWidth: 1920,

    pagePadding: RESPONSIVE_TOKENS.pagePadding,
  },

  header: {
    desktopHeight: configuredLayout.headerHeight ?? 64,

    mobileHeight: configuredLayout.mobileHeaderHeight ?? 56,

    horizontalPadding: 16,
    actionGap: 8,
  },

  sidebar: {
    expandedWidth: configuredLayout.sidebarWidth ?? 260,

    collapsedWidth: configuredLayout.sidebarCollapsedWidth ?? 72,

    mobileWidth: 280,

    itemHeight: 44,
    itemHeightCompact: 36,
    itemGap: 4,
    horizontalPadding: 12,
    groupGap: 20,
    iconSize: 20,
  },

  footer: {
    height: configuredLayout.footerHeight ?? 32,

    horizontalPadding: 16,
  },

  workspace: {
    menuBarHeight: 36,

    toolbarHeight: configuredLayout.workspaceToolbarHeight ?? 48,

    leftToolbarWidth: configuredLayout.workspaceLeftToolbarWidth ?? 72,

    rightPanelWidth: configuredLayout.workspaceRightPanelWidth ?? 320,

    rightPanelMinimumWidth: 240,

    rightPanelMaximumWidth: 560,

    bottomPanelHeight: configuredLayout.workspaceBottomPanelHeight ?? 220,

    bottomPanelMinimumHeight: 120,

    bottomPanelMaximumHeight: 480,

    statusBarHeight: 28,

    panelHeaderHeight: 36,

    panelSectionHeaderHeight: 32,

    resizeHandleWidth: 6,

    minimumViewportWidth: 240,

    minimumViewportHeight: 240,

    toolButtonSize: 36,

    mobileToolButtonSize: 44,

    propertyInputHeight: 32,

    treeRowHeight: 30,

    panelPadding: 12,

    toolbarGap: 4,

    panelGap: 0,
  },

  dialog: {
    xs: 360,
    sm: 480,
    md: 640,
    lg: 960,
    xl: 1280,
  },

  form: {
    minimumFieldWidth: 160,
    maximumWidth: 960,
    fieldGap: 16,
    sectionGap: 24,
  },
});

/* =========================================================
 * Component size tokens
 * ======================================================= */

export const COMPONENT_SIZE_TOKENS = deepFreeze({
  button: {
    small: {
      height: 32,
      paddingX: 12,
      fontSize: 12,
      iconSize: 16,
    },

    medium: {
      height: 40,
      paddingX: 16,
      fontSize: 13,
      iconSize: 18,
    },

    large: {
      height: 48,
      paddingX: 24,
      fontSize: 14,
      iconSize: 20,
    },
  },

  iconButton: {
    small: 28,
    medium: 36,
    large: 44,
    touch: 44,
  },

  input: {
    compact: 32,
    small: 36,
    medium: 44,
    large: 52,
  },

  chip: {
    small: 22,
    medium: 28,
    large: 32,
  },

  avatar: {
    xs: 24,
    sm: 32,
    md: 40,
    lg: 48,
    xl: 64,
  },

  icon: {
    xs: 12,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  table: {
    compactRow: 36,
    standardRow: 48,
    comfortableRow: 56,
    headerHeight: 44,
  },

  scrollbar: {
    width: 8,
    compactWidth: 6,
    radius: 8,
  },

  tooltip: {
    maximumWidth: 320,
    fontSize: 12,
    enterDelay: 400,
    leaveDelay: 100,
  },

  skeleton: {
    textHeight: 16,
    titleHeight: 28,
    cardHeight: 160,
  },
});

/* =========================================================
 * Motion and transition tokens
 * ======================================================= */

export const MOTION_TOKENS = deepFreeze({
  duration: {
    none: 0,
    instant: 75,
    shortest: 150,
    shorter: 200,
    short: 250,
    standard: 300,
    complex: 375,
    slow: 450,
    slower: 600,
  },

  easing: {
    standard: "cubic-bezier(0.4, 0, 0.2, 1)",

    emphasized: "cubic-bezier(0.2, 0, 0, 1)",

    enter: "cubic-bezier(0, 0, 0.2, 1)",

    exit: "cubic-bezier(0.4, 0, 1, 1)",

    easeInOut: "cubic-bezier(0.4, 0, 0.2, 1)",

    linear: "linear",
  },

  transition: {
    hover: 150,
    focus: 150,
    theme: 200,
    sidebar: 250,
    drawer: 300,
    dialog: 250,
    panel: 200,
    tooltip: 150,
  },

  reducedMotion: {
    duration: 0,
    easing: "linear",
    disableDecorativeAnimation: true,
    disableSmoothScrolling: true,
  },
});

export function createMotionTokens({
  reducedMotion = false,
  animationsEnabled = true,
} = {}) {
  const enabled = animationsEnabled && !reducedMotion;

  const duration = Object.fromEntries(
    Object.entries(MOTION_TOKENS.duration).map(([key, value]) => [
      key,
      enabled ? value : 0,
    ]),
  );

  const transition = Object.fromEntries(
    Object.entries(MOTION_TOKENS.transition).map(([key, value]) => [
      key,
      enabled ? value : 0,
    ]),
  );

  return deepFreeze({
    enabled,
    reducedMotion,
    duration,
    transition,

    easing: enabled
      ? MOTION_TOKENS.easing
      : Object.fromEntries(
          Object.keys(MOTION_TOKENS.easing).map((key) => [key, "linear"]),
        ),

    smoothScrolling: enabled,

    decorativeAnimations: enabled,
  });
}

/* =========================================================
 * Z-index tokens
 * ======================================================= */

export const Z_INDEX_TOKENS = deepFreeze({
  base: 0,

  viewport: 1,

  viewportGrid: 2,

  viewportOverlay: 10,

  viewportControls: 20,

  selectionOverlay: 30,

  workspaceToolbar: 40,

  workspacePanel: 50,

  workspaceResizeHandle: 60,

  workspaceContextMenu: 100,

  mobileStepper: 1000,

  speedDial: 1050,

  appBar: 1100,

  drawer: 1200,

  modal: 1300,

  snackbar: 1400,

  tooltip: 1500,

  applicationLoader: 1600,

  fatalError: 1700,

  accessibilityOverlay: 1800,
});

/* =========================================================
 * Accessibility tokens
 * ======================================================= */

export const ACCESSIBILITY_TOKENS = deepFreeze({
  contrast: {
    normalText: 4.5,
    largeText: 3,
    nonText: 3,
    enhancedNormalText: 7,
    enhancedLargeText: 4.5,
  },

  focus: {
    ringWidth: 2,
    ringOffset: 2,
    highContrastRingWidth: 3,
    highContrastRingOffset: 3,
    keyboardOnly: true,
  },

  touchTarget: {
    minimum: 24,
    preferred: 44,
    mobile: 44,
  },

  fontScale: {
    minimum: 0.875,
    maximum: 2,
    default: 1,
    step: 0.125,
  },

  keyboard: {
    enableVisibleFocus: true,
    enableSkipLinks: true,
    enableEscapeDismissal: true,
    preserveFocusAfterDialog: true,
  },

  screenReader: {
    liveRegion: "polite",
    errorLiveRegion: "assertive",
    atomicAnnouncements: true,
  },

  preferences: {
    respectReducedMotion: true,
    respectForcedColors: true,
    respectSystemColorScheme: true,
  },

  status: {
    requireTextLabel: true,
    requireNonColorIndicator: true,
  },

  certification: {
    wcagCertified: false,
    automatedAuditRequired: true,
    manualAuditRequired: true,
  },
});

/* =========================================================
 * Semantic surface colors
 * ======================================================= */

function createSurfaceColors(palette, highContrast) {
  const dark = palette.mode === THEME_MODES.DARK;

  return {
    application: palette.background,

    page: palette.background,

    paper: palette.paper,

    card: palette.paper,

    elevated: dark ? "#273449" : "#FFFFFF",

    recessed: dark ? "#0B1220" : "#F1F5F9",

    sidebar: palette.paper,

    header: palette.paper,

    footer: palette.paper,

    panel: palette.paper,

    toolbar: dark ? "#263244" : "#F8FAFC",

    input: dark ? "#111827" : "#FFFFFF",

    disabled: withAlpha(palette.textPrimary, OPACITY_TOKENS.disabledBackground),

    inverse: dark ? "#F8FAFC" : "#111827",

    overlay: withAlpha("#000000", dark ? 0.72 : 0.48),

    scrim: withAlpha("#000000", 0.64),

    focus: withAlpha(palette.primary, highContrast ? 0.24 : 0.08),
  };
}

/* =========================================================
 * Semantic text colors
 * ======================================================= */

function createTextColors(palette, highContrast) {
  const dark = palette.mode === THEME_MODES.DARK;

  const primary = highContrast
    ? dark
      ? "#FFFFFF"
      : "#000000"
    : palette.textPrimary;

  const secondary = highContrast
    ? dark
      ? "#E5E7EB"
      : "#374151"
    : palette.textSecondary;

  return {
    primary,
    secondary,

    muted: dark ? "#9CA3AF" : "#64748B",

    tertiary: dark ? "#94A3B8" : "#64748B",

    disabled: withAlpha(primary, OPACITY_TOKENS.disabled),

    placeholder: secondary,

    inverse: dark ? "#111827" : "#FFFFFF",

    link: dark ? "#5EEAD4" : "#0F766E",

    linkHover: dark ? "#99F6E4" : "#115E59",

    onPrimary: getAccessibleTextColor(palette.primary),

    onSecondary: getAccessibleTextColor(palette.secondary),

    numeric: primary,

    code: dark ? "#99F6E4" : "#115E59",
  };
}

/* =========================================================
 * Semantic border colors
 * ======================================================= */

function createBorderColors(palette, highContrast) {
  const dark = palette.mode === THEME_MODES.DARK;

  return {
    default: highContrast ? (dark ? "#D1D5DB" : "#374151") : palette.divider,

    subtle: dark ? "#273449" : "#F1F5F9",

    strong: dark ? "#64748B" : "#94A3B8",

    divider: palette.divider,

    input: highContrast
      ? dark
        ? "#D1D5DB"
        : "#374151"
      : dark
        ? "#64748B"
        : "#94A3B8",

    inputHover: dark ? "#94A3B8" : "#64748B",

    selected: palette.primary,

    focus: dark ? "#5EEAD4" : "#0F766E",

    error: palette.error,

    success: palette.success,

    warning: palette.warning,

    disabled: withAlpha(palette.textPrimary, 0.12),
  };
}

/* =========================================================
 * Interaction state colors
 * ======================================================= */

function createInteractionColors(palette, highContrast) {
  const dark = palette.mode === THEME_MODES.DARK;

  const focusColor = highContrast
    ? dark
      ? "#FFFFFF"
      : "#000000"
    : dark
      ? "#5EEAD4"
      : "#0F766E";

  return {
    default: "transparent",

    hover: withAlpha(palette.textPrimary, OPACITY_TOKENS.hover),

    active: withAlpha(palette.primary, OPACITY_TOKENS.active),

    pressed: withAlpha(palette.primary, OPACITY_TOKENS.pressed),

    selected: withAlpha(palette.primary, OPACITY_TOKENS.selected),

    selectedHover: withAlpha(palette.primary, 0.2),

    focus: withAlpha(palette.primary, 0.16),

    focusRing: focusColor,

    focusOutline: `${highContrast ? 3 : 2}px solid ${focusColor}`,

    disabled: withAlpha(palette.textPrimary, OPACITY_TOKENS.disabled),

    disabledBackground: withAlpha(
      palette.textPrimary,
      OPACITY_TOKENS.disabledBackground,
    ),

    drag: withAlpha(palette.primary, 0.24),

    dropTarget: withAlpha(palette.primary, 0.12),

    primary: {
      default: palette.primary,

      hover: dark ? "#14B8A6" : "#115E59",

      pressed: dark ? "#0F766E" : "#134E4A",

      foreground: getAccessibleTextColor(palette.primary),

      hoverForeground: getAccessibleTextColor(dark ? "#14B8A6" : "#115E59"),

      pressedForeground: getAccessibleTextColor(dark ? "#0F766E" : "#134E4A"),
    },
  };
}

/* =========================================================
 * Semantic feedback colors
 * ======================================================= */

function createFeedbackState({ main, foreground, background, border }) {
  return {
    main,
    foreground,
    background,
    border,

    contrastText: getAccessibleTextColor(main),
  };
}

function createFeedbackColors(palette) {
  const dark = palette.mode === THEME_MODES.DARK;

  return {
    success: createFeedbackState({
      main: palette.success,

      foreground: dark ? "#86EFAC" : "#166534",

      background: dark ? "#123524" : "#F0FDF4",

      border: dark ? "#15803D" : "#86EFAC",
    }),

    warning: createFeedbackState({
      main: palette.warning,

      foreground: dark ? "#FCD34D" : "#92400E",

      background: dark ? "#3A2A12" : "#FFFBEB",

      border: dark ? "#B45309" : "#FCD34D",
    }),

    error: createFeedbackState({
      main: palette.error,

      foreground: dark ? "#FCA5A5" : "#991B1B",

      background: dark ? "#401C24" : "#FEF2F2",

      border: dark ? "#B91C1C" : "#FCA5A5",
    }),

    info: createFeedbackState({
      main: palette.info,

      foreground: dark ? "#93C5FD" : "#1E40AF",

      background: dark ? "#172C4C" : "#EFF6FF",

      border: dark ? "#1D4ED8" : "#93C5FD",
    }),

    neutral: createFeedbackState({
      main: palette.textSecondary,

      foreground: palette.textPrimary,

      background: dark ? "#374151" : "#F1F5F9",

      border: palette.divider,
    }),
  };
}

/* =========================================================
 * Status color tokens
 *
 * Presentation only.
 * No lifecycle transitions are implemented here.
 * ======================================================= */

function createStatusColors(feedback) {
  return {
    project: {
      draft: feedback.neutral,
      in_review: feedback.info,
      approved: feedback.success,
      rejected: feedback.error,
      production_exported: feedback.success,
      archived: feedback.neutral,
    },

    user: {
      active: feedback.success,
      inactive: feedback.neutral,
      invited: feedback.info,
      suspended: feedback.warning,
      locked: feedback.error,
      archived: feedback.neutral,
    },

    validation: {
      pending: feedback.neutral,
      running: feedback.info,
      passed: feedback.success,
      warning: feedback.warning,
      failed: feedback.error,
      unavailable: feedback.neutral,
    },

    kernel: {
      idle: feedback.neutral,
      initializing: feedback.info,
      ready: feedback.success,
      unverified: feedback.warning,
      unavailable: feedback.neutral,
      unsupported: feedback.warning,
      failed: feedback.error,
      recovering: feedback.warning,
      disposed: feedback.neutral,
    },

    worker: {
      idle: feedback.neutral,
      ready: feedback.success,
      busy: feedback.info,
      cancelled: feedback.warning,
      failed: feedback.error,
      terminated: feedback.neutral,
    },

    network: {
      online: feedback.success,
      offline: feedback.warning,
      reconnecting: feedback.info,
      unknown: feedback.neutral,
    },

    persistence: {
      saved: feedback.success,
      saving: feedback.info,
      unsaved: feedback.warning,
      conflict: feedback.error,
      failed: feedback.error,
    },
  };
}

/* =========================================================
 * CAD workspace colors
 * ======================================================= */

function createWorkspaceColors(palette, highContrast) {
  const dark = palette.mode === THEME_MODES.DARK;

  const axisColors = appConfig.grid?.axisColors ?? {};

  return {
    viewport: {
      background: dark ? "#111827" : "#F1F5F9",

      backgroundTop: dark ? "#1B2535" : "#FFFFFF",

      backgroundBottom: dark ? "#0B1220" : "#E2E8F0",

      border: palette.divider,

      crosshair: dark ? "#E5E7EB" : "#334155",

      origin: dark ? "#FFFFFF" : "#111827",

      label: palette.textPrimary,

      labelBackground: withAlpha(palette.paper, 0.9),
    },

    grid: {
      minor: dark ? "#334155" : "#CBD5E1",

      major: dark ? "#64748B" : "#94A3B8",

      center: dark ? "#94A3B8" : "#64748B",

      minorOpacity: highContrast ? 0.8 : OPACITY_TOKENS.workspace.minorGrid,

      majorOpacity: highContrast ? 1 : OPACITY_TOKENS.workspace.majorGrid,
    },

    axes: {
      x: resolveHexColor(axisColors.x, "#EF4444"),

      y: resolveHexColor(axisColors.y, "#22C55E"),

      z: resolveHexColor(axisColors.z, "#3B82F6"),

      labels: {
        x: dark ? "#FCA5A5" : "#B91C1C",
        y: dark ? "#86EFAC" : "#166534",
        z: dark ? "#93C5FD" : "#1D4ED8",
      },
    },

    geometry: {
      default: dark ? "#B8C4D4" : "#64748B",

      edge: dark ? "#CBD5E1" : "#334155",

      vertex: dark ? "#E2E8F0" : "#1E293B",

      wireframe: dark ? "#94A3B8" : "#475569",

      hidden: "#64748B",

      locked: "#94A3B8",

      ghost: "#94A3B8",

      construction: dark ? "#A78BFA" : "#7C3AED",

      preview: dark ? "#5EEAD4" : "#0F766E",

      invalid: dark ? "#F87171" : "#DC2626",

      hiddenOpacity: OPACITY_TOKENS.workspace.hiddenObject,

      ghostOpacity: OPACITY_TOKENS.workspace.ghostObject,

      lockedOpacity: OPACITY_TOKENS.workspace.lockedObject,
    },

    selection: {
      object: dark ? "#2DD4BF" : "#0F766E",

      face: dark ? "#5EEAD4" : "#0D9488",

      edge: "#F59E0B",

      vertex: "#FBBF24",

      hover: dark ? "#93C5FD" : "#2563EB",

      outline: dark ? "#2DD4BF" : "#0F766E",

      fill: withAlpha(palette.primary, OPACITY_TOKENS.workspace.selectionFill),

      marquee: withAlpha(palette.primary, 0.16),

      marqueeBorder: palette.primary,
    },

    transform: {
      x: resolveHexColor(axisColors.x, "#EF4444"),

      y: resolveHexColor(axisColors.y, "#22C55E"),

      z: resolveHexColor(axisColors.z, "#3B82F6"),

      active: "#FBBF24",

      hover: "#FCD34D",

      uniform: dark ? "#E5E7EB" : "#374151",

      disabled: "#64748B",
    },

    snapping: {
      endpoint: "#22C55E",
      midpoint: "#3B82F6",
      center: "#A855F7",
      intersection: "#F59E0B",
      nearest: "#14B8A6",
      perpendicular: "#EC4899",
      tangent: "#06B6D4",
      grid: "#94A3B8",
      active: "#FBBF24",
    },

    measurement: {
      line: dark ? "#FCD34D" : "#92400E",

      text: dark ? "#FDE68A" : "#78350F",

      extension: dark ? "#CBD5E1" : "#64748B",

      angle: dark ? "#C084FC" : "#7E22CE",

      background: withAlpha(palette.paper, 0.95),
    },

    viewCube: {
      background: palette.paper,

      face: dark ? "#374151" : "#E2E8F0",

      faceHover: dark ? "#475569" : "#CBD5E1",

      faceActive: palette.primary,

      label: palette.textPrimary,

      activeLabel: getAccessibleTextColor(palette.primary),

      border: palette.divider,
    },

    panels: {
      background: palette.paper,

      header: dark ? "#263244" : "#F1F5F9",

      divider: palette.divider,

      resizeHandle: palette.divider,

      resizeHandleHover: palette.primary,

      resizeHandleActive: palette.primary,
    },

    toolbar: {
      background: palette.paper,

      icon: palette.textSecondary,

      iconActive: dark ? "#5EEAD4" : "#0F766E",

      activeBackground: withAlpha(palette.primary, 0.16),

      hoverBackground: withAlpha(palette.textPrimary, 0.08),

      disabledIcon: withAlpha(palette.textPrimary, 0.38),

      divider: palette.divider,
    },

    objectTree: {
      text: palette.textPrimary,

      secondaryText: palette.textSecondary,

      selectedBackground: withAlpha(palette.primary, 0.16),

      hoverBackground: withAlpha(palette.textPrimary, 0.08),

      group: dark ? "#FCD34D" : "#92400E",

      solid: dark ? "#5EEAD4" : "#0F766E",

      mesh: dark ? "#93C5FD" : "#1D4ED8",

      curve: dark ? "#C084FC" : "#7E22CE",

      gemstone: dark ? "#BAE6FD" : "#0369A1",

      locked: palette.textSecondary,

      invalid: palette.error,
    },

    command: {
      background: dark ? "#0B1220" : "#F8FAFC",

      text: palette.textPrimary,

      prompt: dark ? "#5EEAD4" : "#0F766E",

      success: palette.success,

      warning: palette.warning,

      error: palette.error,

      info: palette.info,
    },
  };
}

/* =========================================================
 * Jewellery presentation tokens
 *
 * These colors are visual approximations only.
 * They do not represent verified physical material data,
 * gemstone optical properties, purity or metal density.
 * ======================================================= */

export const JEWELLERY_TOKENS = deepFreeze({
  metals: {
    yellowGold: {
      label: "Yellow Gold",
      color: PRIMITIVE_COLORS.jewellery.yellowGold,
      highlight: "#F5DFA0",
      shadow: "#89691B",
    },

    roseGold: {
      label: "Rose Gold",
      color: PRIMITIVE_COLORS.jewellery.roseGold,
      highlight: "#E7B5B0",
      shadow: "#804A50",
    },

    whiteGold: {
      label: "White Gold",
      color: PRIMITIVE_COLORS.jewellery.whiteGold,
      highlight: "#FFFFFF",
      shadow: "#9CA3AF",
    },

    silver: {
      label: "Silver",
      color: PRIMITIVE_COLORS.jewellery.silver,
      highlight: "#F3F4F6",
      shadow: "#6B7280",
    },

    platinum: {
      label: "Platinum",
      color: PRIMITIVE_COLORS.jewellery.platinum,
      highlight: "#F8FAFC",
      shadow: "#94A3B8",
    },
  },

  gemstones: {
    diamond: PRIMITIVE_COLORS.jewellery.diamond,
    ruby: PRIMITIVE_COLORS.jewellery.ruby,
    emerald: PRIMITIVE_COLORS.jewellery.emerald,
    sapphire: PRIMITIVE_COLORS.jewellery.sapphire,
    amethyst: PRIMITIVE_COLORS.jewellery.amethyst,
    pearl: PRIMITIVE_COLORS.jewellery.pearl,
  },

  categories: {
    ring: "#0D9488",
    earring: "#9333EA",
    pendant: "#2563EB",
    necklace: "#D97706",
    bracelet: "#DB2777",
    bangle: "#0891B2",
  },

  preview: {
    materialColorsAreIllustrative: true,
    physicallyVerified: false,
    manufacturingCertified: false,
  },
});

/* =========================================================
 * Semantic color token factory
 * ======================================================= */

export function createSemanticColors(mode, { highContrast = false } = {}) {
  const palette = resolvePhaseOnePalette(mode);

  const dark = palette.mode === THEME_MODES.DARK;

  const feedback = createFeedbackColors(palette);

  return deepFreeze({
    mode: palette.mode,

    brand: {
      primary: palette.primary,

      primaryLight: palette.primaryLight,

      primaryDark: palette.primaryDark,

      secondary: palette.secondary,

      accent: dark ? "#2DD4BF" : "#0F766E",

      luxuryAccent: dark ? "#D9B45B" : "#89691B",

      onPrimary: getAccessibleTextColor(palette.primary),

      onSecondary: getAccessibleTextColor(palette.secondary),
    },

    surface: createSurfaceColors(palette, highContrast),

    text: createTextColors(palette, highContrast),

    border: createBorderColors(palette, highContrast),

    interaction: createInteractionColors(palette, highContrast),

    feedback,

    status: createStatusColors(feedback),

    workspace: createWorkspaceColors(palette, highContrast),

    scrollbar: {
      track: "transparent",

      thumb: dark ? "#475569" : "#CBD5E1",

      thumbHover: dark ? "#64748B" : "#94A3B8",
    },

    chart: {
      primary: palette.primary,
      secondary: palette.secondary,
      tertiary: "#3B82F6",

      series: [
        "#0D9488",
        "#C9A227",
        "#3B82F6",
        "#A855F7",
        "#F59E0B",
        "#EC4899",
        "#22C55E",
        "#06B6D4",
      ],

      grid: palette.divider,

      label: palette.textSecondary,
    },
  });
}

/* =========================================================
 * Typography scaling
 * ======================================================= */

export function pixelsToRem(
  pixels,
  rootFontSize = TYPOGRAPHY_TOKENS.fontSize.root,
) {
  if (typeof pixels !== "number" || !Number.isFinite(pixels) || pixels < 0) {
    throw new TypeError("Font size must be a finite non-negative number.");
  }

  if (
    typeof rootFontSize !== "number" ||
    !Number.isFinite(rootFontSize) ||
    rootFontSize <= 0
  ) {
    throw new RangeError("Root font size must be greater than zero.");
  }

  return `${pixels / rootFontSize}rem`;
}

export function createTypographyTokens(fontScale = 1) {
  const scale = finiteNumber(
    fontScale,
    ACCESSIBILITY_TOKENS.fontScale.default,
    ACCESSIBILITY_TOKENS.fontScale.minimum,
    ACCESSIBILITY_TOKENS.fontScale.maximum,
  );

  const variants = Object.fromEntries(
    Object.entries(TYPOGRAPHY_TOKENS.variants).map(([name, variant]) => [
      name,
      {
        ...variant,

        fontFamily:
          name === "command"
            ? TYPOGRAPHY_TOKENS.fontFamily.monospace
            : name === "numeric" || name === "workspaceValue"
              ? TYPOGRAPHY_TOKENS.fontFamily.numeric
              : TYPOGRAPHY_TOKENS.fontFamily.primary,

        fontSize: pixelsToRem(variant.fontSize * scale),
      },
    ]),
  );

  return deepFreeze({
    ...TYPOGRAPHY_TOKENS,

    fontScale: scale,

    variants,
  });
}

/* =========================================================
 * Design token option normalization
 * ======================================================= */

export function normalizeDesignTokenOptions(options = {}) {
  if (!isPlainObject(options)) {
    throw new TypeError("Design token options must be an object.");
  }

  const mode = normalizeThemeMode(options.mode ?? DEFAULT_THEME_MODE);

  const resolvedMode = resolveThemeMode(mode, options.systemMode);

  const fontScale = finiteNumber(
    options.fontScale,
    ACCESSIBILITY_TOKENS.fontScale.default,
    ACCESSIBILITY_TOKENS.fontScale.minimum,
    ACCESSIBILITY_TOKENS.fontScale.maximum,
  );

  return deepFreeze({
    mode,

    resolvedMode,

    fontScale,

    highContrast: normalizeBoolean(options.highContrast, false),

    reducedMotion: normalizeBoolean(options.reducedMotion, false),

    animationsEnabled: normalizeBoolean(
      options.animationsEnabled,
      appConfig.theme?.animations?.enabled ?? true,
    ),

    direction: options.direction === "rtl" ? "rtl" : "ltr",
  });
}

/* =========================================================
 * Complete design token factory
 * ======================================================= */

export function createDesignTokens(options = {}) {
  const normalized = normalizeDesignTokenOptions(options);

  const colors = createSemanticColors(normalized.resolvedMode, {
    highContrast: normalized.highContrast,
  });

  const typography = createTypographyTokens(normalized.fontScale);

  const shadows = createShadowTokens(
    normalized.resolvedMode,
    normalized.highContrast,
  );

  const motion = createMotionTokens({
    reducedMotion: normalized.reducedMotion,

    animationsEnabled: normalized.animationsEnabled,
  });

  return deepFreeze({
    metadata: {
      name: DESIGN_TOKEN_NAME,

      version: DESIGN_TOKEN_VERSION,

      mode: normalized.mode,

      resolvedMode: normalized.resolvedMode,

      direction: normalized.direction,

      fontScale: normalized.fontScale,

      highContrast: normalized.highContrast,

      reducedMotion: normalized.reducedMotion,

      animationsEnabled: motion.enabled,
    },

    primitives: PRIMITIVE_COLORS,

    colors,

    typography,

    spacing: SPACING_TOKENS,

    borders: BORDER_TOKENS,

    opacity: OPACITY_TOKENS,

    elevation: ELEVATION_TOKENS,

    shadows,

    breakpoints: BREAKPOINT_TOKENS,

    responsive: RESPONSIVE_TOKENS,

    layout: LAYOUT_TOKENS,

    components: COMPONENT_SIZE_TOKENS,

    motion,

    zIndex: Z_INDEX_TOKENS,

    accessibility: ACCESSIBILITY_TOKENS,

    jewellery: JEWELLERY_TOKENS,

    workspace: {
      colors: colors.workspace,

      layout: LAYOUT_TOKENS.workspace,

      typography: {
        label: typography.variants.workspaceLabel,

        value: typography.variants.workspaceValue,

        command: typography.variants.command,
      },

      borderRadius: BORDER_TOKENS.radius.workspace,

      focusRing: colors.interaction.focusOutline,

      reducedMotion: normalized.reducedMotion,
    },
  });
}

/* =========================================================
 * Cached design token access
 * ======================================================= */

const MAXIMUM_CACHE_ENTRIES = 32;

const tokenCache = new Map();

function createCacheKey(options) {
  return JSON.stringify([
    options.mode,
    options.resolvedMode,
    options.fontScale,
    options.highContrast,
    options.reducedMotion,
    options.animationsEnabled,
    options.direction,
  ]);
}

export function getDesignTokens(options = {}) {
  const normalized = normalizeDesignTokenOptions(options);

  const cacheKey = createCacheKey(normalized);

  if (tokenCache.has(cacheKey)) {
    const cached = tokenCache.get(cacheKey);

    tokenCache.delete(cacheKey);

    tokenCache.set(cacheKey, cached);

    return cached;
  }

  const tokens = createDesignTokens({
    ...normalized,

    systemMode: normalized.resolvedMode,
  });

  tokenCache.set(cacheKey, tokens);

  if (tokenCache.size > MAXIMUM_CACHE_ENTRIES) {
    const oldestKey = tokenCache.keys().next().value;

    tokenCache.delete(oldestKey);
  }

  return tokens;
}

export function clearDesignTokenCache() {
  tokenCache.clear();
}

export function getDesignTokenCacheDiagnostics() {
  return deepFreeze({
    entries: tokenCache.size,

    maximumEntries: MAXIMUM_CACHE_ENTRIES,

    evictionPolicy: "LRU",
  });
}

/* =========================================================
 * CSS custom property generation
 * ======================================================= */

export function createDesignTokenCssVariables(tokens = getDesignTokens()) {
  const { colors, typography, layout, borders, shadows, motion } = tokens;

  return deepFreeze({
    "--jc-token-version": DESIGN_TOKEN_VERSION,

    "--jc-color-primary": colors.brand.primary,

    "--jc-color-primary-light": colors.brand.primaryLight,

    "--jc-color-primary-dark": colors.brand.primaryDark,

    "--jc-color-secondary": colors.brand.secondary,

    "--jc-color-accent": colors.brand.accent,

    "--jc-color-gold": colors.brand.luxuryAccent,

    "--jc-background": colors.surface.application,

    "--jc-paper": colors.surface.paper,

    "--jc-surface-card": colors.surface.card,

    "--jc-surface-elevated": colors.surface.elevated,

    "--jc-surface-recessed": colors.surface.recessed,

    "--jc-text-primary": colors.text.primary,

    "--jc-text-secondary": colors.text.secondary,

    "--jc-text-disabled": colors.text.disabled,

    "--jc-text-link": colors.text.link,

    "--jc-border": colors.border.default,

    "--jc-divider": colors.border.divider,

    "--jc-focus-color": colors.interaction.focusRing,

    "--jc-focus-outline": colors.interaction.focusOutline,

    "--jc-hover-background": colors.interaction.hover,

    "--jc-selected-background": colors.interaction.selected,

    "--jc-active-background": colors.interaction.active,

    "--jc-success": colors.feedback.success.main,

    "--jc-warning": colors.feedback.warning.main,

    "--jc-error": colors.feedback.error.main,

    "--jc-info": colors.feedback.info.main,

    "--jc-font-family": typography.fontFamily.primary,

    "--jc-font-monospace": typography.fontFamily.monospace,

    "--jc-font-scale": String(typography.fontScale),

    "--jc-font-size-body": typography.variants.body1.fontSize,

    "--jc-font-size-caption": typography.variants.caption.fontSize,

    "--jc-spacing-unit": `${SPACING_BASE}px`,

    "--jc-radius-sm": `${borders.radius.sm}px`,

    "--jc-radius-md": `${borders.radius.md}px`,

    "--jc-radius-lg": `${borders.radius.lg}px`,

    "--jc-radius-card": `${borders.radius.card}px`,

    "--jc-shadow-card": shadows.card,

    "--jc-shadow-dialog": shadows.dialog,

    "--jc-shadow-dropdown": shadows.dropdown,

    "--jc-header-height": `${layout.header.desktopHeight}px`,

    "--jc-mobile-header-height": `${layout.header.mobileHeight}px`,

    "--jc-sidebar-width": `${layout.sidebar.expandedWidth}px`,

    "--jc-sidebar-collapsed-width": `${layout.sidebar.collapsedWidth}px`,

    "--jc-footer-height": `${layout.footer.height}px`,

    "--jc-workspace-menu-height": `${layout.workspace.menuBarHeight}px`,

    "--jc-workspace-toolbar-height": `${layout.workspace.toolbarHeight}px`,

    "--jc-workspace-left-toolbar-width": `${layout.workspace.leftToolbarWidth}px`,

    "--jc-workspace-right-panel-width": `${layout.workspace.rightPanelWidth}px`,

    "--jc-workspace-bottom-panel-height": `${layout.workspace.bottomPanelHeight}px`,

    "--jc-workspace-status-bar-height": `${layout.workspace.statusBarHeight}px`,

    "--jc-workspace-background": colors.workspace.viewport.background,

    "--jc-workspace-panel-background": colors.workspace.panels.background,

    "--jc-workspace-grid-minor": colors.workspace.grid.minor,

    "--jc-workspace-grid-major": colors.workspace.grid.major,

    "--jc-workspace-axis-x": colors.workspace.axes.x,

    "--jc-workspace-axis-y": colors.workspace.axes.y,

    "--jc-workspace-axis-z": colors.workspace.axes.z,

    "--jc-workspace-selection": colors.workspace.selection.object,

    "--jc-workspace-measurement": colors.workspace.measurement.line,

    "--jc-scrollbar-thumb": colors.scrollbar.thumb,

    "--jc-scrollbar-thumb-hover": colors.scrollbar.thumbHover,

    "--jc-transition-standard": `${motion.duration.standard}ms`,

    "--jc-transition-fast": `${motion.duration.shortest}ms`,

    "--jc-transition-easing": motion.easing.standard,
  });
}

/* =========================================================
 * Material UI token adapter
 *
 * Returns theme options only.
 * Does not create another ThemeProvider.
 * Does not replace the existing Phase 1 theme.
 * ======================================================= */

export function createMuiDesignTokenOptions(tokens = getDesignTokens()) {
  const { colors, typography, borders, breakpoints, motion, zIndex } = tokens;

  const muiTypographyVariants = [
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "subtitle1",
    "subtitle2",
    "body1",
    "body2",
    "button",
    "caption",
    "overline",
  ];

  const variants = Object.fromEntries(
    muiTypographyVariants.map((variant) => [
      variant,
      typography.variants[variant],
    ]),
  );

  return deepFreeze({
    direction: tokens.metadata.direction,

    spacing: SPACING_BASE,

    palette: {
      mode: tokens.metadata.resolvedMode,

      primary: {
        main: colors.brand.primary,

        light: colors.brand.primaryLight,

        dark: colors.brand.primaryDark,

        contrastText: colors.brand.onPrimary,
      },

      secondary: {
        main: colors.brand.secondary,

        contrastText: colors.brand.onSecondary,
      },

      background: {
        default: colors.surface.application,

        paper: colors.surface.paper,
      },

      text: {
        primary: colors.text.primary,

        secondary: colors.text.secondary,

        disabled: colors.text.disabled,
      },

      divider: colors.border.divider,

      success: {
        main: colors.feedback.success.main,

        contrastText: colors.feedback.success.contrastText,
      },

      warning: {
        main: colors.feedback.warning.main,

        contrastText: colors.feedback.warning.contrastText,
      },

      error: {
        main: colors.feedback.error.main,

        contrastText: colors.feedback.error.contrastText,
      },

      info: {
        main: colors.feedback.info.main,

        contrastText: colors.feedback.info.contrastText,
      },

      action: {
        active: colors.text.secondary,

        hover: colors.interaction.hover,

        selected: colors.interaction.selected,

        disabled: colors.interaction.disabled,

        disabledBackground: colors.interaction.disabledBackground,

        focus: colors.interaction.focus,

        hoverOpacity: OPACITY_TOKENS.hover,

        selectedOpacity: OPACITY_TOKENS.selected,

        disabledOpacity: OPACITY_TOKENS.disabled,

        focusOpacity: 0.16,

        activatedOpacity: OPACITY_TOKENS.active,
      },
    },

    typography: {
      fontFamily: typography.fontFamily.primary,

      htmlFontSize: typography.fontSize.root,

      fontSize: typography.fontSize.body,

      fontWeightLight: typography.fontWeight.light,

      fontWeightRegular: typography.fontWeight.regular,

      fontWeightMedium: typography.fontWeight.medium,

      fontWeightBold: typography.fontWeight.bold,

      ...variants,
    },

    shape: {
      borderRadius: borders.radius.lg,
    },

    breakpoints: {
      values: {
        ...breakpoints,
      },
    },

    transitions: {
      duration: {
        shortest: motion.duration.shortest,

        shorter: motion.duration.shorter,

        short: motion.duration.short,

        standard: motion.duration.standard,

        complex: motion.duration.complex,

        enteringScreen: motion.transition.drawer,

        leavingScreen: motion.transition.panel,
      },

      easing: {
        easeInOut: motion.easing.easeInOut,

        easeOut: motion.easing.enter,

        easeIn: motion.easing.exit,

        sharp: motion.easing.standard,
      },
    },

    zIndex: {
      mobileStepper: zIndex.mobileStepper,

      speedDial: zIndex.speedDial,

      appBar: zIndex.appBar,

      drawer: zIndex.drawer,

      modal: zIndex.modal,

      snackbar: zIndex.snackbar,

      tooltip: zIndex.tooltip,
    },
  });
}

/* =========================================================
 * Safe design token lookup
 * ======================================================= */

const UNSAFE_PROPERTY_NAMES = new Set([
  "__proto__",
  "prototype",
  "constructor",
]);

export function getDesignToken(path, fallback, tokens = getDesignTokens()) {
  if (typeof path !== "string" || path.trim().length === 0) {
    return fallback;
  }

  const segments = path.trim().split(".");

  let current = tokens;

  for (const segment of segments) {
    if (
      UNSAFE_PROPERTY_NAMES.has(segment) ||
      segment.length === 0 ||
      current === null ||
      typeof current !== "object" ||
      !Object.hasOwn(current, segment)
    ) {
      return fallback;
    }

    current = current[segment];
  }

  return current ?? fallback;
}

/* =========================================================
 * Status token lookup
 * ======================================================= */

export function getStatusTokens(category, status, options = {}) {
  const tokens = getDesignTokens(options);

  if (
    typeof category !== "string" ||
    typeof status !== "string" ||
    UNSAFE_PROPERTY_NAMES.has(category) ||
    UNSAFE_PROPERTY_NAMES.has(status)
  ) {
    return tokens.colors.feedback.neutral;
  }

  const categories = tokens.colors.status;

  if (!Object.hasOwn(categories, category)) {
    return tokens.colors.feedback.neutral;
  }

  const statuses = categories[category];

  return Object.hasOwn(statuses, status)
    ? statuses[status]
    : tokens.colors.feedback.neutral;
}

/* =========================================================
 * Design token validation
 * ======================================================= */

export function validateDesignTokens(tokens = getDesignTokens()) {
  const errors = [];

  const warnings = [];

  const contrastChecks = [];

  if (!isPlainObject(tokens)) {
    return deepFreeze({
      valid: false,

      errors: ["Design tokens must be an object."],

      warnings: [],

      contrastChecks: [],

      accessibilityCertified: false,
    });
  }

  const requiredSections = [
    "metadata",
    "primitives",
    "colors",
    "typography",
    "spacing",
    "borders",
    "opacity",
    "elevation",
    "shadows",
    "breakpoints",
    "responsive",
    "layout",
    "components",
    "motion",
    "zIndex",
    "accessibility",
    "jewellery",
    "workspace",
  ];

  for (const section of requiredSections) {
    if (!isPlainObject(tokens[section])) {
      errors.push(`Missing or invalid token section: ${section}`);
    }
  }

  if (errors.length > 0) {
    return deepFreeze({
      valid: false,
      errors,
      warnings,
      contrastChecks,
      accessibilityCertified: false,
    });
  }

  if (
    ![THEME_MODES.LIGHT, THEME_MODES.DARK].includes(
      tokens.metadata.resolvedMode,
    )
  ) {
    errors.push("Resolved theme mode must be light or dark.");
  }

  const breakpointValues = [
    tokens.breakpoints.xs,
    tokens.breakpoints.sm,
    tokens.breakpoints.md,
    tokens.breakpoints.lg,
    tokens.breakpoints.xl,
  ];

  if (
    breakpointValues.some(
      (value) =>
        typeof value !== "number" || !Number.isFinite(value) || value < 0,
    )
  ) {
    errors.push("Breakpoints must be finite non-negative numbers.");
  } else {
    for (let index = 1; index < breakpointValues.length; index += 1) {
      if (breakpointValues[index] <= breakpointValues[index - 1]) {
        errors.push("Responsive breakpoints must be strictly increasing.");

        break;
      }
    }
  }

  const workspaceLayout = tokens.layout.workspace;

  if (
    workspaceLayout.rightPanelMinimumWidth > workspaceLayout.rightPanelWidth ||
    workspaceLayout.rightPanelWidth > workspaceLayout.rightPanelMaximumWidth
  ) {
    errors.push("Workspace right panel width is outside its limits.");
  }

  if (
    workspaceLayout.bottomPanelMinimumHeight >
      workspaceLayout.bottomPanelHeight ||
    workspaceLayout.bottomPanelHeight > workspaceLayout.bottomPanelMaximumHeight
  ) {
    errors.push("Workspace bottom panel height is outside its limits.");
  }

  if (
    tokens.components.iconButton.touch < tokens.accessibility.touchTarget.mobile
  ) {
    errors.push("Mobile icon button touch target is too small.");
  }

  if (
    tokens.metadata.reducedMotion &&
    Object.values(tokens.motion.duration).some((duration) => duration !== 0)
  ) {
    errors.push("Reduced-motion duration tokens must be zero.");
  }

  const colorPairs = [
    {
      name: "Primary text on application background",

      foreground: tokens.colors.text.primary,

      background: tokens.colors.surface.application,

      minimum: 4.5,
    },

    {
      name: "Primary text on paper",

      foreground: tokens.colors.text.primary,

      background: tokens.colors.surface.paper,

      minimum: 4.5,
    },

    {
      name: "Secondary text on paper",

      foreground: tokens.colors.text.secondary,

      background: tokens.colors.surface.paper,

      minimum: 4.5,
    },

    {
      name: "Primary button foreground",

      foreground: tokens.colors.brand.onPrimary,

      background: tokens.colors.brand.primary,

      minimum: 4.5,
    },

    {
      name: "Primary button hover foreground",

      foreground: tokens.colors.interaction.primary.hoverForeground,

      background: tokens.colors.interaction.primary.hover,

      minimum: 4.5,
    },

    {
      name: "Primary button pressed foreground",

      foreground: tokens.colors.interaction.primary.pressedForeground,

      background: tokens.colors.interaction.primary.pressed,

      minimum: 4.5,
    },

    {
      name: "Focus indicator on paper",

      foreground: tokens.colors.interaction.focusRing,

      background: tokens.colors.surface.paper,

      minimum: 3,
    },
  ];

  for (const pair of colorPairs) {
    try {
      const ratio = getContrastRatio(pair.foreground, pair.background);

      const passed = ratio >= pair.minimum;

      contrastChecks.push({
        name: pair.name,

        foreground: pair.foreground,

        background: pair.background,

        ratio: Number(ratio.toFixed(3)),

        minimum: pair.minimum,

        passed,
      });

      if (!passed) {
        warnings.push(
          `${pair.name} contrast ${ratio.toFixed(
            2,
          )}:1 is below ${pair.minimum}:1.`,
        );
      }
    } catch {
      errors.push(`Invalid contrast colors: ${pair.name}`);
    }
  }

  if (!Object.isFrozen(tokens)) {
    errors.push("Design token configuration must be immutable.");
  }

  return deepFreeze({
    valid: errors.length === 0,

    contrastChecksPassed:
      contrastChecks.length > 0 &&
      contrastChecks.every((check) => check.passed),

    errors,

    warnings,

    contrastChecks,

    accessibilityCertified: false,
  });
}

/* =========================================================
 * Preconfigured light and dark design tokens
 * ======================================================= */

export const LIGHT_DESIGN_TOKENS = getDesignTokens({
  mode: THEME_MODES.LIGHT,
});

export const DARK_DESIGN_TOKENS = getDesignTokens({
  mode: THEME_MODES.DARK,
});

export const HIGH_CONTRAST_LIGHT_TOKENS = getDesignTokens({
  mode: THEME_MODES.LIGHT,

  highContrast: true,
});

export const HIGH_CONTRAST_DARK_TOKENS = getDesignTokens({
  mode: THEME_MODES.DARK,

  highContrast: true,
});

export const REDUCED_MOTION_LIGHT_TOKENS = getDesignTokens({
  mode: THEME_MODES.LIGHT,

  reducedMotion: true,
});

export const REDUCED_MOTION_DARK_TOKENS = getDesignTokens({
  mode: THEME_MODES.DARK,

  reducedMotion: true,
});

/* =========================================================
 * Default design tokens
 * ======================================================= */

export const DEFAULT_DESIGN_TOKENS = getDesignTokens({
  mode: DEFAULT_THEME_MODE,
});

export const DESIGN_TOKENS = DEFAULT_DESIGN_TOKENS;

/* =========================================================
 * Design token diagnostics
 * ======================================================= */

export function getDesignTokenDiagnostics(options = {}) {
  const tokens = getDesignTokens(options);

  const validation = validateDesignTokens(tokens);

  return deepFreeze({
    name: DESIGN_TOKEN_NAME,

    version: DESIGN_TOKEN_VERSION,

    mode: tokens.metadata.mode,

    resolvedMode: tokens.metadata.resolvedMode,

    fontScale: tokens.metadata.fontScale,

    highContrast: tokens.metadata.highContrast,

    reducedMotion: tokens.metadata.reducedMotion,

    animationsEnabled: tokens.metadata.animationsEnabled,

    immutable: Object.isFrozen(tokens),

    sectionCount: Object.keys(tokens).length,

    cache: getDesignTokenCacheDiagnostics(),

    validation,

    nativeGeometryVerified: false,

    manufacturingCertified: false,

    accessibilityCertified: false,
  });
}

/* =========================================================
 * Development self-checks
 *
 * These checks execute only when explicitly invoked.
 * ======================================================= */

export function runDesignTokenSelfChecks() {
  const light = getDesignTokens({
    mode: THEME_MODES.LIGHT,
  });

  const dark = getDesignTokens({
    mode: THEME_MODES.DARK,
  });

  const reducedMotion = getDesignTokens({
    mode: THEME_MODES.DARK,
    reducedMotion: true,
  });

  const systemLight = getDesignTokens({
    mode: THEME_MODES.SYSTEM,
    systemMode: THEME_MODES.LIGHT,
  });

  const systemDark = getDesignTokens({
    mode: THEME_MODES.SYSTEM,
    systemMode: THEME_MODES.DARK,
  });

  const checks = [
    {
      name: "Light theme resolves correctly",

      passed: light.metadata.resolvedMode === THEME_MODES.LIGHT,
    },

    {
      name: "Dark theme resolves correctly",

      passed: dark.metadata.resolvedMode === THEME_MODES.DARK,
    },

    {
      name: "System light resolves correctly",

      passed: systemLight.metadata.resolvedMode === THEME_MODES.LIGHT,
    },

    {
      name: "System dark resolves correctly",

      passed: systemDark.metadata.resolvedMode === THEME_MODES.DARK,
    },

    {
      name: "Light and dark surfaces differ",

      passed:
        light.colors.surface.application !== dark.colors.surface.application,
    },

    {
      name: "Root token configuration is immutable",

      passed: Object.isFrozen(light) && Object.isFrozen(dark),
    },

    {
      name: "Nested token configuration is immutable",

      passed:
        Object.isFrozen(dark.colors.workspace) &&
        Object.isFrozen(dark.typography.variants) &&
        Object.isFrozen(dark.layout.workspace),
    },

    {
      name: "Reduced motion disables durations",

      passed: Object.values(reducedMotion.motion.duration).every(
        (duration) => duration === 0,
      ),
    },

    {
      name: "Spacing uses an 8px foundation",

      passed:
        spacing(1) === "8px" &&
        spacing(2) === "16px" &&
        spacing(1, 2) === "8px 16px",
    },

    {
      name: "Hexadecimal normalization",

      passed: normalizeHexColor("#abc") === "#AABBCC",
    },

    {
      name: "Alpha color generation",

      passed: withAlpha("#FFFFFF", 0.5) === "rgba(255, 255, 255, 0.5)",
    },

    {
      name: "Black and white contrast ratio",

      passed: getContrastRatio("#FFFFFF", "#000000") === 21,
    },

    {
      name: "Identical colors have unit contrast",

      passed: getContrastRatio("#FFFFFF", "#FFFFFF") === 1,
    },

    {
      name: "Safe token lookup",

      passed:
        getDesignToken("colors.brand.primary", null, dark) ===
        dark.colors.brand.primary,
    },

    {
      name: "Unsafe property access is rejected",

      passed:
        getDesignToken("__proto__.constructor", "blocked", dark) === "blocked",
    },

    {
      name: "Missing token fallback",

      passed: getDesignToken("unknown.token", "fallback", dark) === "fallback",
    },

    {
      name: "CSS variable generation",

      passed:
        createDesignTokenCssVariables(dark)["--jc-color-primary"] ===
        dark.colors.brand.primary,
    },

    {
      name: "Material UI palette integration",

      passed:
        createMuiDesignTokenOptions(light).palette.mode === THEME_MODES.LIGHT,
    },

    {
      name: "Design token cache reuses references",

      passed:
        getDesignTokens({
          mode: THEME_MODES.DARK,
        }) ===
        getDesignTokens({
          mode: THEME_MODES.DARK,
        }),
    },

    {
      name: "Light token structure validation",

      passed: validateDesignTokens(light).valid,
    },

    {
      name: "Dark token structure validation",

      passed: validateDesignTokens(dark).valid,
    },

    {
      name: "Mobile touch target minimum",

      passed: dark.components.iconButton.touch >= 44,
    },

    {
      name: "Unknown status uses neutral presentation",

      passed:
        getStatusTokens("project", "unknown", { mode: THEME_MODES.DARK }) ===
        dark.colors.feedback.neutral,
    },

    {
      name: "Jewellery colors are illustrative",

      passed:
        dark.jewellery.preview.physicallyVerified === false &&
        dark.jewellery.preview.manufacturingCertified === false,
    },
  ];

  const passedCount = checks.filter((check) => check.passed).length;

  return deepFreeze({
    passed: passedCount === checks.length,

    total: checks.length,

    passedCount,

    failedCount: checks.length - passedCount,

    checks,

    nativeGeometryVerified: false,

    manufacturingCertified: false,

    accessibilityCertified: false,
  });
}

/* =========================================================
 * Public design token service
 * ======================================================= */

export const designTokenService = deepFreeze({
  name: DESIGN_TOKEN_NAME,

  version: DESIGN_TOKEN_VERSION,

  modes: THEME_MODES,

  supportedModes: SUPPORTED_THEME_MODES,

  defaults: DEFAULT_DESIGN_TOKENS,

  light: LIGHT_DESIGN_TOKENS,

  dark: DARK_DESIGN_TOKENS,

  create: createDesignTokens,

  get: getDesignTokens,

  getToken: getDesignToken,

  getStatus: getStatusTokens,

  normalizeOptions: normalizeDesignTokenOptions,

  resolveMode: resolveThemeMode,

  createCssVariables: createDesignTokenCssVariables,

  createMuiOptions: createMuiDesignTokenOptions,

  validate: validateDesignTokens,

  diagnostics: getDesignTokenDiagnostics,

  clearCache: clearDesignTokenCache,

  cacheDiagnostics: getDesignTokenCacheDiagnostics,

  runSelfChecks: runDesignTokenSelfChecks,

  spacing,

  pixelsToRem,

  normalizeHexColor,

  hexToRgb,

  withAlpha,

  getRelativeLuminance,

  getContrastRatio,

  meetsContrastRequirement,

  getAccessibleTextColor,
});

export default DEFAULT_DESIGN_TOKENS;

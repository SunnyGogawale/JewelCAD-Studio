/**
 * File: web/src/theme/index.js
 *
 * JewelCAD Studio
 * Phase 2 — Centralized Material UI Theme Integration
 *
 * Integrates:
 * - Phase 1 palette.js
 * - designTokens.js
 * - typography.js
 * - componentOverrides.js
 * - shadows.js
 * - iconRegistry.jsx
 * - workspaceTokens.js
 *
 * Compatibility:
 * - Preserves the Phase 1 theme architecture.
 * - Preserves existing application configuration.
 * - Does not modify CAD or manufacturing business logic.
 *
 * Verification limitations:
 * - Previous module export signatures require local verification.
 * - ThemeContext compatibility must be regression tested.
 * - Browser rendering and accessibility remain unverified.
 * - No native CAD or manufacturing certification is implied.
 */

import { createTheme, responsiveFontSizes } from "@mui/material/styles";

import appConfig from "../config/appConfig.js";

import * as paletteSystem from "./palette.js";
import * as designSystem from "./designTokens.js";
import * as typographySystem from "./typography.js";
import * as componentSystem from "./componentOverrides.js";
import * as shadowSystem from "./shadows.js";
import * as iconSystem from "./iconRegistry.jsx";

import {
  getWorkspaceTokens,
  createWorkspaceCssVariables,
  getWorkspaceRendererTokens,
  validateWorkspaceTokens,
} from "./workspaceTokens.js";

/* =========================================================
 * Design system metadata
 * ======================================================= */

export const THEME_VERSION = "2.0.0";

export const THEME_NAME = "JewelCAD Studio";

export const DESIGN_SYSTEM_NAME =
  paletteSystem.DESIGN_SYSTEM_NAME ?? "JewelCAD Studio Design System";

export const DESIGN_SYSTEM_VERSION =
  designSystem.DESIGN_SYSTEM_VERSION ?? THEME_VERSION;

export const THEME_MODES = Object.freeze({
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
});

export const SUPPORTED_THEME_MODES = Object.freeze([
  THEME_MODES.LIGHT,
  THEME_MODES.DARK,
  THEME_MODES.SYSTEM,
]);

export const DEFAULT_THEME_MODE =
  appConfig.theme?.defaultMode === "light" ? "light" : "dark";

export const THEME_DENSITIES = Object.freeze({
  COMFORTABLE: "comfortable",
  COMPACT: "compact",
});

/* =========================================================
 * Immutable configuration utilities
 * ======================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function freezeDeep(value) {
  if (!Array.isArray(value) && !isPlainObject(value)) {
    return value;
  }

  Object.values(value).forEach(freezeDeep);

  return Object.freeze(value);
}

function cloneConfiguration(value) {
  if (Array.isArray(value)) {
    return value.map(cloneConfiguration);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        cloneConfiguration(item),
      ]),
    );
  }

  return value;
}

function mergeConfiguration(...sources) {
  const result = {};

  for (const source of sources) {
    if (!isPlainObject(source)) {
      continue;
    }

    for (const [key, value] of Object.entries(source)) {
      if (["__proto__", "prototype", "constructor"].includes(key)) {
        continue;
      }

      if (value === undefined) {
        continue;
      }

      result[key] = isPlainObject(value)
        ? mergeConfiguration(result[key], value)
        : cloneConfiguration(value);
    }
  }

  return result;
}

function clampNumber(value, fallback, minimum, maximum) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(maximum, Math.max(minimum, value))
    : fallback;
}

/* =========================================================
 * Theme preference normalization
 * ======================================================= */

export const DEFAULT_THEME_OPTIONS = freezeDeep({
  mode: DEFAULT_THEME_MODE,
  systemMode: DEFAULT_THEME_MODE,
  highContrast: false,
  reducedMotion: false,
  forcedColors: false,
  fontScale: 1,
  responsiveTypography: true,
  animationsEnabled: true,
  density: THEME_DENSITIES.COMFORTABLE,
  direction: "ltr",
});

export function normalizeThemeMode(mode, fallback = DEFAULT_THEME_MODE) {
  return SUPPORTED_THEME_MODES.includes(mode) ? mode : fallback;
}

export function getSystemThemeMode() {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return DEFAULT_THEME_MODE;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function resolveThemeMode(
  mode = DEFAULT_THEME_MODE,
  systemMode = getSystemThemeMode(),
) {
  const normalized = normalizeThemeMode(mode);

  if (normalized === THEME_MODES.SYSTEM) {
    return systemMode === THEME_MODES.LIGHT
      ? THEME_MODES.LIGHT
      : THEME_MODES.DARK;
  }

  return normalized;
}

export function normalizeThemeOptions(options = {}) {
  let source = {};

  if (typeof options === "string") {
    source = { mode: options };
  } else if (isPlainObject(options)) {
    source = options;
  }

  const requestedMode = normalizeThemeMode(source.requestedMode ?? source.mode);

  const systemMode =
    source.systemMode === "light" || source.systemMode === "dark"
      ? source.systemMode
      : getSystemThemeMode();

  const animationsEnabled = source.animationsEnabled !== false;

  return freezeDeep({
    mode: resolveThemeMode(requestedMode, systemMode),

    requestedMode,
    systemMode,

    highContrast: source.highContrast === true || source.forcedColors === true,

    reducedMotion: source.reducedMotion === true || !animationsEnabled,

    forcedColors: source.forcedColors === true,

    fontScale: clampNumber(source.fontScale, 1, 0.85, 2),

    responsiveTypography: source.responsiveTypography !== false,

    animationsEnabled,

    density:
      source.density === THEME_DENSITIES.COMPACT
        ? THEME_DENSITIES.COMPACT
        : THEME_DENSITIES.COMFORTABLE,

    direction: source.direction === "rtl" ? "rtl" : "ltr",
  });
}

/* =========================================================
 * Theme dependency adapters
 *
 * Supports the known factory naming conventions from
 * the previous theme modules.
 *
 * Factory availability does not establish compatibility.
 * Invalid or missing configurations fail explicitly.
 * ======================================================= */

export class ThemeIntegrationError extends Error {
  constructor(moduleName, message, cause) {
    super(`[JewelCAD Theme: ${moduleName}] ${message}`, { cause });

    this.name = "ThemeIntegrationError";
    this.moduleName = moduleName;
  }
}

function resolveFactory(module, names) {
  const name = names.find(
    (candidate) => typeof module[candidate] === "function",
  );

  return name
    ? Object.freeze({
        name,
        factory: module[name],
      })
    : null;
}

const THEME_FACTORIES = Object.freeze({
  palette: resolveFactory(paletteSystem, ["getPalette", "createPalette"]),

  legacyTokens: resolveFactory(paletteSystem, [
    "getDesignTokens",
    "createDesignTokens",
  ]),

  design: resolveFactory(designSystem, [
    "getDesignTokens",
    "createDesignTokens",
  ]),

  typography: resolveFactory(typographySystem, [
    "getTypographyConfiguration",
    "createTypographyConfiguration",
    "getTypography",
    "createTypography",
  ]),

  components: resolveFactory(componentSystem, [
    "getComponentOverrides",
    "createComponentOverrides",
    "getComponentOverrideConfiguration",
  ]),

  shadows: resolveFactory(shadowSystem, [
    "getShadowConfiguration",
    "createShadowConfiguration",
    "getShadows",
    "createShadows",
  ]),
});

export function getThemeIntegrationStatus() {
  return freezeDeep({
    ...Object.fromEntries(
      Object.entries(THEME_FACTORIES).map(([name, dependency]) => [
        name,
        {
          available: dependency !== null,
          factory: dependency?.name ?? null,
        },
      ]),
    ),

    icons: {
      available: Boolean(
        iconSystem.ICON_SIZES &&
          iconSystem.ICON_CONTEXT_SIZES &&
          iconSystem.ICON_BUTTON_SIZES &&
          iconSystem.CAD_TOOL_ICON_MAP &&
          iconSystem.CAMERA_VIEW_ICON_MAP,
      ),
    },

    workspace: {
      available: typeof getWorkspaceTokens === "function",
    },
  });
}

function invokeFactory(
  name,
  options,
  { required = true, modeArgument = false } = {},
) {
  const dependency = THEME_FACTORIES[name];

  if (!dependency) {
    if (!required) {
      return null;
    }

    throw new ThemeIntegrationError(
      name,
      "Required theme factory is unavailable.",
    );
  }

  try {
    const result = modeArgument
      ? dependency.factory(options.mode, options)
      : dependency.factory(options);

    if (!isPlainObject(result) && !Array.isArray(result)) {
      throw new TypeError(
        "Factory must return a configuration object or array.",
      );
    }

    return result;
  } catch (error) {
    throw new ThemeIntegrationError(
      name,
      `Factory ${dependency.name} failed.`,
      error,
    );
  }
}

/* =========================================================
 * Phase 1 compatible palette defaults
 * ======================================================= */

const BASE_PALETTES = freezeDeep({
  dark: {
    mode: "dark",

    primary: {
      main: "#0D9488",
      light: "#5EEAD4",
      dark: "#0F766E",
      contrastText: "#071C1B",
    },

    secondary: {
      main: "#D4B477",
      light: "#F1D9A6",
      dark: "#A88B52",
      contrastText: "#111827",
    },

    background: {
      default: "#111827",
      paper: "#1F2937",
    },

    text: {
      primary: "#F3F4F6",
      secondary: "#CBD5E1",
      disabled: "#9CA3AF",
    },

    divider: "#374151",

    error: {
      main: "#F87171",
    },

    warning: {
      main: "#FBBF24",
    },

    success: {
      main: "#4ADE80",
    },

    info: {
      main: "#60A5FA",
    },

    action: {
      active: "#CBD5E1",
      hover: "rgba(148, 163, 184, 0.10)",
      selected: "rgba(45, 212, 191, 0.14)",
      disabled: "rgba(203, 213, 225, 0.38)",
      disabledBackground: "rgba(148, 163, 184, 0.12)",
      focus: "rgba(45, 212, 191, 0.20)",
      hoverOpacity: 0.08,
      selectedOpacity: 0.14,
      disabledOpacity: 0.38,
      focusOpacity: 0.12,
      activatedOpacity: 0.16,
    },
  },

  light: {
    mode: "light",

    primary: {
      main: "#0F766E",
      light: "#14B8A6",
      dark: "#115E59",
      contrastText: "#FFFFFF",
    },

    secondary: {
      main: "#94712E",
      light: "#C8A96A",
      dark: "#72531E",
      contrastText: "#FFFFFF",
    },

    background: {
      default: "#F8FAFC",
      paper: "#FFFFFF",
    },

    text: {
      primary: "#111827",
      secondary: "#475569",
      disabled: "#64748B",
    },

    divider: "#E2E8F0",

    error: {
      main: "#B91C1C",
    },

    warning: {
      main: "#92400E",
    },

    success: {
      main: "#15803D",
    },

    info: {
      main: "#1D4ED8",
    },

    action: {
      active: "#334155",
      hover: "rgba(51, 65, 85, 0.06)",
      selected: "rgba(15, 118, 110, 0.10)",
      disabled: "rgba(51, 65, 85, 0.38)",
      disabledBackground: "rgba(51, 65, 85, 0.10)",
      focus: "rgba(15, 118, 110, 0.14)",
      hoverOpacity: 0.06,
      selectedOpacity: 0.1,
      disabledOpacity: 0.38,
      focusOpacity: 0.12,
      activatedOpacity: 0.12,
    },
  },
});

/* =========================================================
 * Palette composition
 * ======================================================= */

function applyHighContrastPalette(palette, options) {
  if (!options.highContrast) {
    return palette;
  }

  const dark = options.mode === "dark";

  return mergeConfiguration(palette, {
    text: {
      primary: dark ? "#FFFFFF" : "#000000",
      secondary: dark ? "#F1F5F9" : "#1E293B",
    },

    divider: dark ? "#CBD5E1" : "#334155",

    primary: {
      main: dark ? "#67E8F9" : "#075985",
      contrastText: dark ? "#000000" : "#FFFFFF",
    },
  });
}

export function createThemePalette(options = {}, designTokens = {}) {
  const normalized = normalizeThemeOptions(options);

  /*
   * Phase 1 getPalette is expected to accept a mode
   * followed by optional configuration.
   */

  const legacy = invokeFactory("palette", normalized, {
    required: false,
    modeArgument: true,
  });

  const legacyPalette = legacy?.palette ?? legacy ?? {};

  const semanticPalette = designTokens.muiPalette ?? designTokens.palette ?? {};

  const palette = mergeConfiguration(
    BASE_PALETTES[normalized.mode],
    legacyPalette,
    semanticPalette,
    {
      mode: normalized.mode,
    },
  );

  return applyHighContrastPalette(palette, normalized);
}

/* =========================================================
 * Responsive breakpoints
 * ======================================================= */

export const THEME_BREAKPOINTS = freezeDeep({
  xs: 0,
  sm: 600,
  md: 900,
  lg: 1200,
  xl: 1536,
});

export function createThemeBreakpoints() {
  const configured = appConfig.theme?.breakpoints ?? {};

  const values = mergeConfiguration(
    THEME_BREAKPOINTS,
    configured.values ?? configured,
  );

  const keys = ["xs", "sm", "md", "lg", "xl"];

  const valid = keys.every((key, index) => {
    const value = values[key];

    return (
      typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0 &&
      (index === 0 || value > values[keys[index - 1]])
    );
  });

  if (!valid || values.xs !== 0) {
    throw new ThemeIntegrationError(
      "breakpoints",
      "Breakpoints must be finite and strictly increasing.",
    );
  }

  return {
    values: Object.fromEntries(keys.map((key) => [key, values[key]])),
  };
}

/* =========================================================
 * Application layout
 * ======================================================= */

export const DEFAULT_THEME_LAYOUT = freezeDeep({
  sidebarWidth: 260,
  sidebarCollapsedWidth: 72,
  headerHeight: 64,
  mobileHeaderHeight: 56,
  footerHeight: 32,

  workspaceToolbarHeight: 48,
  workspaceLeftToolbarWidth: 72,
  workspaceRightPanelWidth: 320,
  workspaceBottomPanelHeight: 220,

  minimumViewportWidth: 320,

  contentPadding: {
    mobile: 16,
    tablet: 24,
    desktop: 32,
  },

  contentMaximumWidth: 1600,

  drawer: {
    mobileWidth: 280,
    maximumWidth: "90vw",
  },

  panel: {
    borderRadius: 8,
    padding: 16,
  },
});

export function createThemeLayout(designTokens = {}, legacyTokens = {}) {
  return freezeDeep(
    mergeConfiguration(
      DEFAULT_THEME_LAYOUT,
      appConfig.theme?.layout,
      legacyTokens.layout,
      designTokens.layout,
    ),
  );
}

/* =========================================================
 * Typography composition
 * ======================================================= */

const TYPOGRAPHY_VARIANTS = Object.freeze([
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
]);

function extractMuiTypography(configuration) {
  const typography =
    configuration.muiTypography ?? configuration.typography ?? configuration;

  if (!isPlainObject(typography)) {
    throw new ThemeIntegrationError(
      "typography",
      "Invalid Material UI typography configuration.",
    );
  }

  return typography;
}

export function createThemeTypography(options = {}, designTokens = {}) {
  const normalized = normalizeThemeOptions(options);

  const configuration = invokeFactory("typography", {
    ...normalized,
    designTokens,
  });

  const supplied = extractMuiTypography(configuration);

  const typography = mergeConfiguration(
    {
      fontFamily: "Inter, Arial, sans-serif",

      fontSize: 14,

      htmlFontSize: 16,

      fontWeightLight: 300,
      fontWeightRegular: 400,
      fontWeightMedium: 500,
      fontWeightBold: 700,

      button: {
        textTransform: "none",
        fontWeight: 600,
      },
    },
    supplied,
  );

  return {
    mui: typography,

    semantic: configuration.semantic ?? configuration.tokens ?? {},

    workspace:
      configuration.workspace ?? configuration.workspaceTypography ?? {},

    configuration,
  };
}

/* =========================================================
 * Elevation and shadow composition
 * ======================================================= */

function extractMuiShadows(configuration) {
  if (Array.isArray(configuration)) {
    return configuration;
  }

  return (
    configuration.muiShadows ?? configuration.shadows ?? configuration.elevation
  );
}

export function createThemeShadows(options = {}, designTokens = {}) {
  const normalized = normalizeThemeOptions(options);

  const configuration = invokeFactory("shadows", {
    ...normalized,
    designTokens,
  });

  const shadows = extractMuiShadows(configuration);

  if (
    !Array.isArray(shadows) ||
    shadows.length !== 25 ||
    shadows.some((shadow) => typeof shadow !== "string") ||
    shadows[0] !== "none"
  ) {
    throw new ThemeIntegrationError(
      "shadows",
      "Material UI requires exactly 25 valid shadow levels, starting with none.",
    );
  }

  return {
    mui: normalized.highContrast ? Array(25).fill("none") : [...shadows],

    semantic: configuration.semantic ?? configuration.surfaces ?? {},

    interaction: configuration.interaction ?? {},

    workspace: configuration.workspace ?? {},

    configuration,
  };
}

/* =========================================================
 * Theme spacing
 * ======================================================= */

export function createThemeSpacing(designTokens = {}) {
  const configured =
    designTokens.spacing?.base ??
    designTokens.spacing?.unit ??
    designTokens.spacing?.baseUnit ??
    8;

  return clampNumber(configured, 8, 2, 16);
}

/* =========================================================
 * Theme shape
 * ======================================================= */

export function createThemeShape(designTokens = {}) {
  const configured =
    designTokens.shape?.borderRadius ??
    designTokens.borders?.radius?.md ??
    designTokens.radius?.md ??
    8;

  return {
    borderRadius: clampNumber(configured, 8, 0, 24),
  };
}

/* =========================================================
 * Theme transitions
 * ======================================================= */

export const THEME_TRANSITIONS = freezeDeep({
  easing: {
    easeInOut: "cubic-bezier(0.4, 0, 0.2, 1)",

    easeOut: "cubic-bezier(0, 0, 0.2, 1)",

    easeIn: "cubic-bezier(0.4, 0, 1, 1)",

    sharp: "cubic-bezier(0.4, 0, 0.6, 1)",
  },

  duration: {
    shortest: 100,
    shorter: 150,
    short: 200,
    standard: 250,
    complex: 300,
    enteringScreen: 225,
    leavingScreen: 195,
  },
});

export function createThemeTransitions(options = {}, designTokens = {}) {
  const normalized = normalizeThemeOptions(options);

  const transitions = mergeConfiguration(
    THEME_TRANSITIONS,
    designTokens.transitions,
  );

  if (normalized.reducedMotion) {
    transitions.duration = Object.fromEntries(
      Object.keys(transitions.duration).map((key) => [key, 0]),
    );
  }

  return transitions;
}

/* =========================================================
 * Application stacking order
 * ======================================================= */

export const THEME_Z_INDEX = freezeDeep({
  mobileStepper: 1000,
  fab: 1050,
  speedDial: 1050,
  appBar: 1100,
  drawer: 1200,
  modal: 1300,
  snackbar: 1400,
  tooltip: 1500,
});

/* =========================================================
 * Icon registry integration
 * ======================================================= */

export function createThemeIconConfiguration() {
  const required = [
    "ICON_SIZES",
    "ICON_CONTEXT_SIZES",
    "ICON_BUTTON_SIZES",
    "CAD_TOOL_ICON_MAP",
    "CAMERA_VIEW_ICON_MAP",
  ];

  const missing = required.filter((name) => !iconSystem[name]);

  if (missing.length > 0) {
    throw new ThemeIntegrationError(
      "icons",
      `Missing icon exports: ${missing.join(", ")}`,
    );
  }

  return freezeDeep(
    cloneConfiguration({
      sizes: iconSystem.ICON_SIZES,

      contextSizes: iconSystem.ICON_CONTEXT_SIZES,

      buttonSizes: iconSystem.ICON_BUTTON_SIZES,

      tools: iconSystem.CAD_TOOL_ICON_MAP,

      cameraViews: iconSystem.CAMERA_VIEW_ICON_MAP,

      categories: iconSystem.ICON_CATEGORIES ?? {},

      accessibility: {
        decorativeIconsHidden: true,
        interactiveIconsRequireLabels: true,
        tooltipDoesNotReplaceAccessibleName: true,
      },
    }),
  );
}

/* =========================================================
 * Accessibility configuration
 * ======================================================= */

export function createThemeAccessibility(options = {}, workspace) {
  const normalized = normalizeThemeOptions(options);

  return freezeDeep({
    highContrast: normalized.highContrast,
    reducedMotion: normalized.reducedMotion,
    forcedColors: normalized.forcedColors,
    fontScale: normalized.fontScale,

    minimumTouchTarget: 44,
    preferredTouchTarget: 48,

    focus: {
      color: workspace.colors.interaction.focus,

      width: normalized.highContrast ? 3 : 2,

      offset: 2,

      style: "solid",
    },

    contrastTargets: {
      normalText: 4.5,
      largeText: 3,
      nonText: 3,
    },

    keyboard: {
      visibleFocusRequired: true,
      skipNavigationRequired: true,
      modalFocusManagementRequired: true,
    },

    motion: {
      decorativeAnimationsEnabled: !normalized.reducedMotion,

      respectSystemPreference: true,
    },

    accessibilityCertified: false,
  });
}

/* =========================================================
 * Application styles
 * ======================================================= */

function createApplicationStyles(palette, layout, accessibility) {
  const focus = accessibility.focus;

  return freezeDeep({
    root: {
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      minHeight: "100dvh",

      backgroundColor: palette.background.default,

      color: palette.text.primary,
    },

    shell: {
      display: "flex",
      flex: "1 1 auto",
      minWidth: 0,
      minHeight: 0,
    },

    header: {
      minHeight: layout.headerHeight,

      backgroundColor: palette.background.paper,

      color: palette.text.primary,

      borderBottom: `1px solid ${palette.divider}`,
    },

    sidebar: {
      width: layout.sidebarWidth,
      flexShrink: 0,

      backgroundColor: palette.background.paper,

      borderInlineEnd: `1px solid ${palette.divider}`,
    },

    sidebarCollapsed: {
      width: layout.sidebarCollapsedWidth,
    },

    main: {
      flex: "1 1 auto",
      minWidth: 0,
      minHeight: 0,
    },

    content: {
      width: "100%",
      maxWidth: layout.contentMaximumWidth,
      marginInline: "auto",

      padding: {
        xs: `${layout.contentPadding.mobile}px`,
        sm: `${layout.contentPadding.tablet}px`,
        lg: `${layout.contentPadding.desktop}px`,
      },
    },

    footer: {
      minHeight: layout.footerHeight,

      backgroundColor: palette.background.paper,

      color: palette.text.secondary,

      borderTop: `1px solid ${palette.divider}`,
    },

    navigationItem: {
      borderRadius: "8px",
      color: palette.text.secondary,

      "&:hover": {
        backgroundColor: palette.action.hover,
      },

      '&.Mui-selected, &[aria-current="page"]': {
        color: palette.primary.main,
        backgroundColor: palette.action.selected,
        fontWeight: 600,
      },

      "&:focus-visible, &.Mui-focusVisible": {
        outline: `${focus.width}px solid ${focus.color}`,

        outlineOffset: focus.offset,
      },
    },
  });
}

/* =========================================================
 * Dashboard styles
 * ======================================================= */

function createDashboardStyles(palette, shadows) {
  return freezeDeep({
    root: {
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      gap: {
        xs: "16px",
        md: "24px",
      },
    },

    header: {
      display: "flex",

      flexDirection: {
        xs: "column",
        sm: "row",
      },

      alignItems: {
        xs: "stretch",
        sm: "center",
      },

      justifyContent: "space-between",
      gap: "16px",
    },

    statisticsGrid: {
      display: "grid",

      gridTemplateColumns: {
        xs: "minmax(0, 1fr)",
        sm: "repeat(2, minmax(0, 1fr))",
        lg: "repeat(4, minmax(0, 1fr))",
      },

      gap: "16px",
    },

    card: {
      minWidth: 0,
      height: "100%",
      padding: "20px",
      borderRadius: "12px",

      backgroundColor: palette.background.paper,

      border: `1px solid ${palette.divider}`,

      boxShadow: shadows[1],
    },

    cardTitle: {
      color: palette.text.secondary,
      fontSize: "0.875rem",
      fontWeight: 500,
    },

    cardValue: {
      color: palette.text.primary,
      fontSize: "1.75rem",
      fontWeight: 700,
      fontVariantNumeric: "tabular-nums",
    },

    section: {
      minWidth: 0,
      borderRadius: "12px",
      backgroundColor: palette.background.paper,
      border: `1px solid ${palette.divider}`,
    },

    emptyState: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      minHeight: 200,
      padding: "24px",
      color: palette.text.secondary,
    },
  });
}

/* =========================================================
 * Scrollbar and keyboard shortcut styles
 * ======================================================= */

function createScrollbarStyles(palette) {
  return freezeDeep({
    scrollbarWidth: "thin",

    scrollbarColor: `${palette.text.disabled} transparent`,

    "&::-webkit-scrollbar": {
      width: 8,
      height: 8,
    },

    "&::-webkit-scrollbar-thumb": {
      backgroundColor: palette.text.disabled,
      borderRadius: "8px",
      border: "2px solid transparent",
      backgroundClip: "padding-box",
    },

    "&::-webkit-scrollbar-track": {
      backgroundColor: "transparent",
    },
  });
}

function createKeyboardShortcutStyles(palette) {
  return freezeDeep({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 22,
    minHeight: 22,
    padding: "2px 6px",
    borderRadius: "4px",
    border: `1px solid ${palette.divider}`,

    backgroundColor: palette.background.default,

    color: palette.text.secondary,

    fontFamily: '"SFMono-Regular", Consolas, monospace',

    fontSize: "0.6875rem",
    fontWeight: 500,
    lineHeight: 1.4,
    whiteSpace: "nowrap",
  });
}

/* =========================================================
 * Global accessibility styles
 * ======================================================= */

function createGlobalStyles(options, palette, accessibility, cssVariables) {
  const focus = accessibility.focus;

  return {
    ":root": {
      ...cssVariables,
      colorScheme: options.mode,
    },

    html: {
      minWidth: 0,
      colorScheme: options.mode,
      WebkitTextSizeAdjust: "100%",
    },

    body: {
      margin: 0,
      minWidth: 0,
      backgroundColor: palette.background.default,
      color: palette.text.primary,
    },

    "*, *::before, *::after": {
      boxSizing: "border-box",
    },

    ":focus-visible": {
      outline: `${focus.width}px solid ${focus.color}`,

      outlineOffset: focus.offset,
    },

    "::selection": {
      backgroundColor: palette.primary.main,
      color: palette.primary.contrastText,
    },

    '[data-jewelcad-numeric="true"]': {
      fontVariantNumeric: "tabular-nums",
    },

    "@media (prefers-reduced-motion: reduce)": {
      html: {
        scrollBehavior: "auto",
      },

      '[data-decorative-animation="true"]': {
        animation: "none !important",
        transition: "none !important",
      },
    },

    "@media (forced-colors: active)": {
      ":focus-visible": {
        outline: "2px solid Highlight",
        boxShadow: "none",
      },

      '[aria-selected="true"], [aria-pressed="true"]': {
        outline: "2px solid Highlight",
      },
    },

    ...(options.reducedMotion
      ? {
          '[data-decorative-animation="true"]': {
            animation: "none !important",
            transition: "none !important",
          },
        }
      : {}),
  };
}

/* =========================================================
 * Component override composition
 *
 * Preserves function-based MUI style overrides.
 * Avoids JSON serialization of theme callbacks.
 * ======================================================= */

function composeStyleOverrides(previous, next) {
  if (previous === undefined) {
    return next;
  }

  if (next === undefined) {
    return previous;
  }

  if (
    typeof previous === "function" ||
    typeof next === "function" ||
    Array.isArray(previous) ||
    Array.isArray(next)
  ) {
    return (parameters) => [
      typeof previous === "function" ? previous(parameters) : previous,

      typeof next === "function" ? next(parameters) : next,
    ];
  }

  return mergeConfiguration(previous, next);
}

function composeComponents(previous = {}, next = {}) {
  const result = cloneConfiguration(previous);

  for (const [name, configuration] of Object.entries(next)) {
    const existing = result[name] ?? {};

    const merged = mergeConfiguration(existing, configuration);

    const previousStyles = existing.styleOverrides ?? {};

    const nextStyles = configuration.styleOverrides ?? {};

    const slots = new Set([
      ...Object.keys(previousStyles),
      ...Object.keys(nextStyles),
    ]);

    if (slots.size > 0) {
      merged.styleOverrides = Object.fromEntries(
        [...slots].map((slot) => [
          slot,

          composeStyleOverrides(previousStyles[slot], nextStyles[slot]),
        ]),
      );
    }

    if (existing.variants || configuration.variants) {
      merged.variants = [
        ...(existing.variants ?? []),
        ...(configuration.variants ?? []),
      ];
    }

    result[name] = merged;
  }

  return result;
}

function createAccessibilityOverrides(options, accessibility) {
  const focus = accessibility.focus;

  const focusStyle = {
    outline: `${focus.width}px solid ${focus.color}`,

    outlineOffset: focus.offset,
  };

  const touchTarget = {
    "@media (pointer: coarse)": {
      minHeight: accessibility.minimumTouchTarget,
      minWidth: accessibility.minimumTouchTarget,
    },
  };

  const motionStyle = options.reducedMotion
    ? {
        transition: "none",
      }
    : {};

  return {
    MuiButtonBase: {
      styleOverrides: {
        root: {
          "&.Mui-focusVisible": focusStyle,
          ...motionStyle,
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          ...touchTarget,
        },
      },
    },

    MuiIconButton: {
      styleOverrides: {
        root: {
          ...touchTarget,
        },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderWidth: options.highContrast ? 3 : 2,
          },
        },
      },
    },

    MuiTab: {
      styleOverrides: {
        root: {
          "&.Mui-focusVisible": focusStyle,
          ...touchTarget,
        },
      },
    },

    MuiMenuItem: {
      styleOverrides: {
        root: {
          "&.Mui-focusVisible": focusStyle,
          ...touchTarget,
        },
      },
    },

    MuiTooltip: {
      defaultProps: {
        enterDelay: 400,
        enterNextDelay: 100,
      },
    },

    ...(options.reducedMotion
      ? {
          MuiSkeleton: {
            defaultProps: {
              animation: false,
            },
          },

          MuiDialog: {
            defaultProps: {
              transitionDuration: 0,
            },
          },

          MuiDrawer: {
            defaultProps: {
              transitionDuration: 0,
            },
          },

          MuiCollapse: {
            defaultProps: {
              timeout: 0,
            },
          },

          MuiSnackbar: {
            defaultProps: {
              transitionDuration: 0,
            },
          },
        }
      : {}),
  };
}

export function createThemeComponentOverrides(options, dependencies) {
  const configuration = invokeFactory("components", {
    ...options,

    designTokens: dependencies.designTokens,

    typography: dependencies.typography.mui,

    shadows: dependencies.shadows.mui,

    palette: dependencies.palette,

    workspace: dependencies.workspace,

    theme: dependencies.baseTheme,
  });

  const supplied =
    configuration.components ?? configuration.overrides ?? configuration;

  if (!isPlainObject(supplied)) {
    throw new ThemeIntegrationError(
      "components",
      "Invalid Material UI component override configuration.",
    );
  }

  const componentNames = Object.keys(supplied);

  if (
    componentNames.length === 0 ||
    componentNames.some((name) => !name.startsWith("Mui"))
  ) {
    throw new ThemeIntegrationError(
      "components",
      "Expected a non-empty map of Mui component names.",
    );
  }

  const globalStyles = createGlobalStyles(
    options,
    dependencies.palette,
    dependencies.accessibility,
    dependencies.cssVariables,
  );

  const globalOverrides = {
    MuiCssBaseline: {
      styleOverrides: globalStyles,
    },
  };

  const accessibilityOverrides = createAccessibilityOverrides(
    options,
    dependencies.accessibility,
  );

  /*
   * MuiCssBaseline accepts a complete style object
   * or callback, rather than normal component slots.
   */

  const baseline = supplied.MuiCssBaseline?.styleOverrides;

  const components = composeComponents(supplied, accessibilityOverrides);

  components.MuiCssBaseline = {
    ...components.MuiCssBaseline,

    styleOverrides: composeStyleOverrides(
      baseline,
      globalOverrides.MuiCssBaseline.styleOverrides,
    ),
  };

  return components;
}

/* =========================================================
 * CSS variable generation
 * ======================================================= */

function toKebabCase(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replaceAll("_", "-")
    .toLowerCase();
}

function appendCssVariables(target, source, prefix) {
  if (!isPlainObject(source)) {
    return;
  }

  for (const [key, value] of Object.entries(source)) {
    const name = `${prefix}-${toKebabCase(key)}`;

    if (isPlainObject(value)) {
      appendCssVariables(target, value, name);
    } else if (typeof value === "string" || typeof value === "number") {
      target[name] = String(value);
    }
  }
}

function resolveLegacyCssVariables(options) {
  if (typeof paletteSystem.createThemeCssVariables !== "function") {
    return {};
  }

  const variables = paletteSystem.createThemeCssVariables(
    options.mode,
    options,
  );

  return isPlainObject(variables) ? variables : {};
}

function buildThemeCssVariables(
  options,
  palette,
  designTokens,
  layout,
  workspace,
) {
  const variables = mergeConfiguration(
    resolveLegacyCssVariables(options),

    designTokens.cssVariables,

    createWorkspaceCssVariables(options),
  );

  appendCssVariables(
    variables,
    {
      primary: palette.primary,
      secondary: palette.secondary,
      background: palette.background,
      text: palette.text,
      divider: palette.divider,
      success: palette.success,
      warning: palette.warning,
      error: palette.error,
      info: palette.info,
    },
    "--jc-color",
  );

  for (const [name, value] of Object.entries(layout)) {
    if (typeof value === "number") {
      variables[`--jc-layout-${toKebabCase(name)}`] = `${value}px`;
    }
  }

  variables["--jc-font-scale"] = String(options.fontScale);

  variables["--jc-color-scheme"] = options.mode;

  variables["--jc-focus-color"] = workspace.colors.interaction.focus;

  variables["--jc-focus-width"] = options.highContrast ? "3px" : "2px";

  variables["--jc-sidebar-width"] = `${layout.sidebarWidth}px`;

  variables["--jc-sidebar-collapsed-width"] =
    `${layout.sidebarCollapsedWidth}px`;

  variables["--jc-header-height"] = `${layout.headerHeight}px`;

  variables["--jc-mobile-header-height"] = `${layout.mobileHeaderHeight}px`;

  variables["--jc-footer-height"] = `${layout.footerHeight}px`;

  variables["--jc-workspace-toolbar-height"] =
    `${layout.workspaceToolbarHeight}px`;

  return freezeDeep(variables);
}

/* =========================================================
 * Theme metadata
 * ======================================================= */

function createThemeMetadata(options) {
  return freezeDeep({
    name: THEME_NAME,
    version: THEME_VERSION,
    designSystemName: DESIGN_SYSTEM_NAME,
    designSystemVersion: DESIGN_SYSTEM_VERSION,

    mode: options.mode,
    requestedMode: options.requestedMode,
    systemMode: options.systemMode,

    highContrast: options.highContrast,
    reducedMotion: options.reducedMotion,
    forcedColors: options.forcedColors,

    fontScale: options.fontScale,
    density: options.density,

    responsiveTypography: options.responsiveTypography,

    direction: options.direction,

    nativeCadVerified: false,
    manufacturingCertified: false,
    accessibilityCertified: false,
  });
}

/* =========================================================
 * Resolve theme dependencies
 * ======================================================= */

function resolveThemeDependencies(options) {
  const legacyTokens =
    invokeFactory("legacyTokens", options, {
      required: false,
      modeArgument: true,
    }) ?? {};

  const designTokens = invokeFactory("design", options);

  const palette = createThemePalette(options, designTokens);

  const typography = createThemeTypography(options, designTokens);

  const shadows = createThemeShadows(options, designTokens);

  const workspace = getWorkspaceTokens(options);

  const layout = createThemeLayout(designTokens, legacyTokens);

  const icons = createThemeIconConfiguration();

  const accessibility = createThemeAccessibility(options, workspace);

  const cssVariables = buildThemeCssVariables(
    options,
    palette,
    designTokens,
    layout,
    workspace,
  );

  return {
    legacyTokens,
    designTokens,
    palette,
    typography,
    shadows,
    workspace,
    layout,
    icons,
    accessibility,
    cssVariables,
  };
}

/* =========================================================
 * Material UI base theme
 * ======================================================= */

function createBaseThemeOptions(options, dependencies) {
  return {
    direction: options.direction,

    palette: dependencies.palette,

    typography: dependencies.typography.mui,

    shadows: dependencies.shadows.mui,

    spacing: createThemeSpacing(dependencies.designTokens),

    shape: createThemeShape(dependencies.designTokens),

    breakpoints: createThemeBreakpoints(),

    transitions: createThemeTransitions(options, dependencies.designTokens),

    zIndex: {
      ...THEME_Z_INDEX,
    },
  };
}

/* =========================================================
 * JewelCAD custom theme extension
 *
 * Retains the existing theme.jewelcad contract.
 * Only custom configuration is frozen.
 * MUI's generated theme remains compatible with MUI.
 * ======================================================= */

function createJewelCadExtension(options, dependencies) {
  const {
    legacyTokens,
    designTokens,
    palette,
    typography,
    shadows,
    workspace,
    layout,
    icons,
    accessibility,
    cssVariables,
  } = dependencies;

  const colors = mergeConfiguration(
    legacyTokens.colors,

    designTokens.colors,

    {
      primary: palette.primary,
      secondary: palette.secondary,
      background: palette.background,
      text: palette.text,
      divider: palette.divider,
      workspace: workspace.colors,
    },
  );

  return freezeDeep({
    metadata: createThemeMetadata(options),

    tokens: mergeConfiguration(legacyTokens, designTokens),

    colors,

    layout,

    accessibility,

    typography: {
      semantic: typography.semantic,
      workspace: workspace.typography,
    },

    elevation: {
      levels: [...shadows.mui],
      semantic: shadows.semantic,
      interaction: shadows.interaction,
      workspace: workspace.shadows,
    },

    icons,

    workspace,

    renderer: getWorkspaceRendererTokens(options),

    styles: {
      application: createApplicationStyles(palette, layout, accessibility),

      dashboard: createDashboardStyles(palette, shadows.mui),

      workspace: workspace.styles,

      scrollbar: createScrollbarStyles(palette),

      keyboardShortcut: createKeyboardShortcutStyles(palette),
    },

    cssVariables,

    integration: getThemeIntegrationStatus(),
  });
}

/* =========================================================
 * Centralized Material UI theme factory
 * ======================================================= */

export function createJewelCadTheme(options = {}) {
  const normalized = normalizeThemeOptions(options);

  const dependencies = resolveThemeDependencies(normalized);

  const baseOptions = createBaseThemeOptions(normalized, dependencies);

  /*
   * Two-pass composition provides a complete MUI
   * base theme to component override factories.
   */

  const baseTheme = createTheme(baseOptions);

  const components = createThemeComponentOverrides(normalized, {
    ...dependencies,
    baseTheme,
  });

  let theme = createTheme({
    ...baseOptions,
    components,
  });

  if (normalized.responsiveTypography) {
    const variants = TYPOGRAPHY_VARIANTS.filter((variant) => {
      const fontSize = theme.typography[variant]?.fontSize;

      return (
        typeof fontSize === "number" ||
        (typeof fontSize === "string" &&
          /^\d+(\.\d+)?(px|rem|em)$/.test(fontSize))
      );
    });

    theme = responsiveFontSizes(theme, {
      breakpoints: ["sm", "md", "lg"],
      factor: 2,
      disableAlign: true,
      variants,
    });
  }

  const extension = createJewelCadExtension(normalized, dependencies);

  /*
   * Assign the extension after responsiveFontSizes
   * so immutable metadata is not changed by MUI.
   */

  theme.jewelcad = extension;

  return theme;
}

/* =========================================================
 * Theme cache
 * ======================================================= */

const themeCache = new Map();

export const MAXIMUM_THEME_CACHE_ENTRIES = 32;

function createThemeCacheKey(options) {
  return JSON.stringify([
    options.mode,
    options.requestedMode,
    options.systemMode,
    options.highContrast,
    options.reducedMotion,
    options.forcedColors,
    options.fontScale,
    options.responsiveTypography,
    options.animationsEnabled,
    options.density,
    options.direction,
  ]);
}

export function getTheme(options = {}) {
  const normalized = normalizeThemeOptions(options);

  const key = createThemeCacheKey(normalized);

  if (themeCache.has(key)) {
    const cached = themeCache.get(key);

    themeCache.delete(key);
    themeCache.set(key, cached);

    return cached;
  }

  const theme = createJewelCadTheme(normalized);

  if (themeCache.size >= MAXIMUM_THEME_CACHE_ENTRIES) {
    const oldestKey = themeCache.keys().next().value;

    themeCache.delete(oldestKey);
  }

  themeCache.set(key, theme);

  return theme;
}

export function clearThemeCache() {
  themeCache.clear();
}

export function getThemeCacheDiagnostics() {
  return freezeDeep({
    size: themeCache.size,
    maximumEntries: MAXIMUM_THEME_CACHE_ENTRIES,
  });
}

/* =========================================================
 * Phase 1 compatible theme accessors
 * ======================================================= */

function isJewelCadTheme(value) {
  return Boolean(
    value?.palette && value?.typography && value?.jewelcad?.metadata,
  );
}

function resolveTheme(value = {}) {
  return isJewelCadTheme(value) ? value : getTheme(value);
}

export function getThemeMetadata(options = {}) {
  return resolveTheme(options).jewelcad.metadata;
}

export function getThemeCssVariables(options = {}) {
  return resolveTheme(options).jewelcad.cssVariables;
}

export function createThemeCssVariables(options = {}) {
  return getThemeCssVariables(options);
}

export function getThemeTokens(options = {}) {
  return resolveTheme(options).jewelcad.tokens;
}

export function getThemeColors(options = {}) {
  return resolveTheme(options).jewelcad.colors;
}

export function getThemeLayout(options = {}) {
  return resolveTheme(options).jewelcad.layout;
}

export function getThemeAccessibility(options = {}) {
  return resolveTheme(options).jewelcad.accessibility;
}

export function getApplicationStyles(options = {}) {
  return resolveTheme(options).jewelcad.styles.application;
}

export function getDashboardStyles(options = {}) {
  return resolveTheme(options).jewelcad.styles.dashboard;
}

export function getWorkspaceStyles(options = {}) {
  return resolveTheme(options).jewelcad.styles.workspace;
}

export function getScrollbarStyles(options = {}) {
  return resolveTheme(options).jewelcad.styles.scrollbar;
}

export function getKeyboardShortcutStyles(options = {}) {
  return resolveTheme(options).jewelcad.styles.keyboardShortcut;
}

export function getThemeWorkspace(options = {}) {
  return resolveTheme(options).jewelcad.workspace;
}

export function getThemeRendererTokens(options = {}) {
  return resolveTheme(options).jewelcad.renderer;
}

export function getThemeIcons(options = {}) {
  return resolveTheme(options).jewelcad.icons;
}

export function getThemeElevation(options = {}) {
  return resolveTheme(options).jewelcad.elevation;
}

export function getThemeTypography(options = {}) {
  return resolveTheme(options).typography;
}

export function getThemeComponents(options = {}) {
  return resolveTheme(options).components;
}

/* =========================================================
 * Theme mode convenience factories
 * ======================================================= */

export function getLightTheme(options = {}) {
  return getTheme({
    ...options,
    requestedMode: "light",
    mode: "light",
  });
}

export function getDarkTheme(options = {}) {
  return getTheme({
    ...options,
    requestedMode: "dark",
    mode: "dark",
  });
}

export function getSystemTheme(options = {}) {
  return getTheme({
    ...options,
    requestedMode: "system",
    mode: "system",
  });
}

export function getHighContrastTheme(options = {}) {
  return getTheme({
    ...options,
    highContrast: true,
  });
}

export function getReducedMotionTheme(options = {}) {
  return getTheme({
    ...options,
    reducedMotion: true,
  });
}

export function getCompactTheme(options = {}) {
  return getTheme({
    ...options,
    density: THEME_DENSITIES.COMPACT,
  });
}

/* =========================================================
 * Theme validation
 * ======================================================= */

function validateRequiredComponents(theme) {
  const required = [
    "MuiButton",
    "MuiIconButton",
    "MuiCard",
    "MuiPaper",
    "MuiTextField",
    "MuiOutlinedInput",
    "MuiSelect",
    "MuiAutocomplete",
    "MuiCheckbox",
    "MuiRadio",
    "MuiSwitch",
    "MuiTabs",
    "MuiTab",
    "MuiTable",
    "MuiTableCell",
    "MuiDialog",
    "MuiDrawer",
    "MuiMenu",
    "MuiMenuItem",
    "MuiTooltip",
    "MuiChip",
    "MuiAlert",
    "MuiSnackbar",
    "MuiAccordion",
    "MuiSkeleton",
    "MuiCircularProgress",
    "MuiLinearProgress",
    "MuiCssBaseline",
  ];

  return required.filter((name) => !theme.components?.[name]);
}

function validateThemeStructure(theme) {
  const errors = [];

  if (!["light", "dark"].includes(theme.palette?.mode)) {
    errors.push("Invalid MUI palette mode.");
  }

  if (theme.shadows?.length !== 25 || theme.shadows[0] !== "none") {
    errors.push("Invalid MUI shadow configuration.");
  }

  if (typeof theme.spacing !== "function") {
    errors.push("MUI spacing is unavailable.");
  }

  if (
    typeof theme.breakpoints?.up !== "function" ||
    typeof theme.breakpoints?.down !== "function"
  ) {
    errors.push("MUI breakpoint helpers are unavailable.");
  }

  if (typeof theme.transitions?.create !== "function") {
    errors.push("MUI transition helpers are unavailable.");
  }

  if (
    !Object.isFrozen(theme.jewelcad) ||
    !Object.isFrozen(theme.jewelcad.metadata) ||
    !Object.isFrozen(theme.jewelcad.workspace)
  ) {
    errors.push("Custom theme configuration must be immutable.");
  }

  return errors;
}

export function validateTheme(options = {}) {
  try {
    const theme = resolveTheme(options);

    const metadata = theme.jewelcad.metadata;

    const errors = validateThemeStructure(theme);

    const missingComponents = validateRequiredComponents(theme);

    if (missingComponents.length > 0) {
      errors.push(
        `Missing component overrides: ${missingComponents.join(", ")}`,
      );
    }

    const workspace = validateWorkspaceTokens({
      mode: metadata.mode,
      highContrast: metadata.highContrast,
      reducedMotion: metadata.reducedMotion,
      forcedColors: metadata.forcedColors,
      fontScale: metadata.fontScale,
      density: metadata.density,
    });

    errors.push(...workspace.errors);

    if (metadata.reducedMotion) {
      const nonzero = Object.values(theme.transitions.duration).some(
        (duration) => duration !== 0,
      );

      if (nonzero) {
        errors.push("Reduced motion transition durations must be zero.");
      }
    }

    if (
      metadata.highContrast &&
      theme.shadows.some((shadow) => shadow !== "none")
    ) {
      errors.push(
        "Decorative elevation must be disabled in high contrast mode.",
      );
    }

    if (theme.palette.mode !== theme.jewelcad.workspace.metadata.mode) {
      errors.push("Application and workspace theme modes differ.");
    }

    return freezeDeep({
      valid: errors.length === 0,

      mode: metadata.mode,

      errors,

      warnings: [
        ...workspace.warnings,

        "Theme validation does not replace browser integration testing.",

        "Rendered accessibility and native CAD capabilities remain unverified.",
      ],

      integration: getThemeIntegrationStatus(),

      workspace,

      browserRenderingVerified: false,
      accessibilityCertified: false,
      nativeCadVerified: false,
    });
  } catch (error) {
    return freezeDeep({
      valid: false,

      errors: [
        error instanceof Error ? error.message : "Theme initialization failed.",
      ],

      warnings: [],

      integration: getThemeIntegrationStatus(),

      browserRenderingVerified: false,
      accessibilityCertified: false,
      nativeCadVerified: false,
    });
  }
}

/* =========================================================
 * Theme diagnostics
 * ======================================================= */

export function getThemeDiagnostics(options = {}) {
  const theme = resolveTheme(options);

  return freezeDeep({
    metadata: theme.jewelcad.metadata,

    paletteMode: theme.palette.mode,

    shadowCount: theme.shadows.length,

    componentCount: Object.keys(theme.components ?? {}).length,

    workspaceStyleCount: Object.keys(theme.jewelcad.styles.workspace).length,

    cssVariableCount: Object.keys(theme.jewelcad.cssVariables).length,

    breakpointValues: cloneConfiguration(theme.breakpoints.values),

    cache: getThemeCacheDiagnostics(),

    integration: getThemeIntegrationStatus(),

    validation: validateTheme(theme),

    browserRenderingVerified: false,
    nativeCadVerified: false,
    accessibilityCertified: false,
    manufacturingCertified: false,
  });
}

/* =========================================================
 * Theme self-checks
 * ======================================================= */

export function runThemeSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      checks.push({
        name,
        passed: callback() === true,
      });
    } catch (error) {
      checks.push({
        name,
        passed: false,

        error:
          error instanceof Error
            ? error.message
            : "Unknown verification error.",
      });
    }
  }

  check(
    "Light theme initialization",
    () => getLightTheme().palette.mode === "light",
  );

  check(
    "Dark theme initialization",
    () => getDarkTheme().palette.mode === "dark",
  );

  check(
    "System mode resolves light",
    () =>
      getSystemTheme({
        systemMode: "light",
      }).palette.mode === "light",
  );

  check(
    "System mode resolves dark",
    () =>
      getSystemTheme({
        systemMode: "dark",
      }).palette.mode === "dark",
  );

  check(
    "Light and dark backgrounds differ",
    () =>
      getLightTheme().palette.background.default !==
      getDarkTheme().palette.background.default,
  );

  check(
    "Material UI elevation has 25 levels",
    () => getDarkTheme().shadows.length === 25,
  );

  check(
    "Elevation level zero is none",
    () => getDarkTheme().shadows[0] === "none",
  );

  check("High contrast disables decorative elevation", () =>
    getHighContrastTheme().shadows.every((shadow) => shadow === "none"),
  );

  check("Reduced motion disables theme transitions", () =>
    Object.values(getReducedMotionTheme().transitions.duration).every(
      (duration) => duration === 0,
    ),
  );

  check(
    "Theme cache returns stable references",
    () => getDarkTheme() === getDarkTheme(),
  );

  check("Custom theme metadata is immutable", () =>
    Object.isFrozen(getDarkTheme().jewelcad.metadata),
  );

  check("Custom workspace configuration is immutable", () =>
    Object.isFrozen(getDarkTheme().jewelcad.workspace),
  );

  check(
    "Minimum font scale",
    () =>
      normalizeThemeOptions({
        fontScale: 0.1,
      }).fontScale === 0.85,
  );

  check(
    "Maximum font scale",
    () =>
      normalizeThemeOptions({
        fontScale: 10,
      }).fontScale === 2,
  );

  check(
    "Compact workspace density",
    () => getCompactTheme().jewelcad.workspace.options.density === "compact",
  );

  check(
    "RTL theme direction",
    () =>
      getTheme({
        direction: "rtl",
      }).direction === "rtl",
  );

  check(
    "Material UI spacing helper",
    () => typeof getDarkTheme().spacing(2) === "string",
  );

  check(
    "Material UI breakpoint helper",
    () => typeof getDarkTheme().breakpoints.up("md") === "string",
  );

  check(
    "Workspace mode matches application mode",
    () => getLightTheme().jewelcad.workspace.metadata.mode === "light",
  );

  check(
    "Workspace preserves Z-up coordinate system",
    () => getThemeWorkspace().coordinateSystem.upAxis === "Z",
  );

  check(
    "Workspace preserves XY ground plane",
    () => getThemeWorkspace().coordinateSystem.groundPlane === "XY",
  );

  check("Application styles available", () =>
    Boolean(getApplicationStyles().root),
  );

  check("Dashboard styles available", () =>
    Boolean(getDashboardStyles().statisticsGrid),
  );

  check("Workspace styles available", () =>
    Boolean(getWorkspaceStyles().viewport),
  );

  check(
    "Icon registry available",
    () => Object.keys(getThemeIcons().tools).length > 0,
  );

  check("CSS variables available", () =>
    Boolean(getThemeCssVariables()["--jc-workspace-viewport-background"]),
  );

  check("Global Material UI overrides available", () =>
    Boolean(getThemeComponents().MuiCssBaseline),
  );

  check(
    "Light theme configuration validation",
    () =>
      validateTheme({
        mode: "light",
      }).valid,
  );

  check(
    "Dark theme configuration validation",
    () =>
      validateTheme({
        mode: "dark",
      }).valid,
  );

  const passedCount = checks.filter((item) => item.passed).length;

  return freezeDeep({
    passed: passedCount === checks.length,

    total: checks.length,

    passedCount,

    failedCount: checks.length - passedCount,

    checks,

    browserRenderingVerified: false,
    accessibilityCertified: false,
    nativeCadVerified: false,
  });
}

/* =========================================================
 * Existing Phase 1 public exports
 * ======================================================= */

export const lightTheme = getLightTheme();

export const darkTheme = getDarkTheme();

export const defaultTheme =
  DEFAULT_THEME_MODE === "light" ? lightTheme : darkTheme;

/* =========================================================
 * Public theme service
 * ======================================================= */

export const themeService = Object.freeze({
  name: THEME_NAME,
  version: THEME_VERSION,

  create: createJewelCadTheme,
  get: getTheme,

  getLight: getLightTheme,
  getDark: getDarkTheme,
  getSystem: getSystemTheme,

  getHighContrast: getHighContrastTheme,
  getReducedMotion: getReducedMotionTheme,
  getCompact: getCompactTheme,

  normalizeOptions: normalizeThemeOptions,
  normalizeMode: normalizeThemeMode,
  resolveMode: resolveThemeMode,
  getSystemMode: getSystemThemeMode,

  getMetadata: getThemeMetadata,
  getTokens: getThemeTokens,
  getColors: getThemeColors,
  getLayout: getThemeLayout,

  getTypography: getThemeTypography,
  getElevation: getThemeElevation,
  getIcons: getThemeIcons,
  getComponents: getThemeComponents,

  getAccessibility: getThemeAccessibility,

  getApplicationStyles,
  getDashboardStyles,
  getWorkspaceStyles,
  getScrollbarStyles,
  getKeyboardShortcutStyles,

  getWorkspace: getThemeWorkspace,
  getRendererTokens: getThemeRendererTokens,

  getCssVariables: getThemeCssVariables,
  createCssVariables: createThemeCssVariables,

  getIntegrationStatus: getThemeIntegrationStatus,

  validate: validateTheme,

  diagnostics: getThemeDiagnostics,

  runSelfChecks: runThemeSelfChecks,

  clearCache: clearThemeCache,

  getCacheDiagnostics: getThemeCacheDiagnostics,
});

/* =========================================================
 * Compatibility aliases
 * ======================================================= */

export const createAppTheme = createJewelCadTheme;

export const createApplicationTheme = createJewelCadTheme;

export const getAppTheme = getTheme;

export const getApplicationTheme = getTheme;

export const getDesignTokens = getThemeTokens;

export const getPalette = (options = {}) => resolveTheme(options).palette;

/* =========================================================
 * Default export
 *
 * Maintains compatibility with the Phase 1 default
 * Material UI theme export.
 * ======================================================= */

export default defaultTheme;

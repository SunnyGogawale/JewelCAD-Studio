// web/src/theme/shadows.js

import { alpha } from "@mui/material/styles";

import {
  getDesignTokens,
  deepFreeze,
  DEFAULT_THEME_MODE,
} from "./designTokens.js";

/**
 * JewelCAD Studio
 * Phase 2 — Step 2.1.4
 *
 * Centralized Material UI elevation and shadow system.
 *
 * Integration notes:
 * - Existing theme files and business logic remain unchanged.
 * - Theme factory integration is required to activate these shadows.
 * - Elevation values are proposed design defaults.
 * - Existing designTokens.js export compatibility must be verified.
 * - CSS object highlighting applies to interface elements only.
 * - Actual 3D object highlighting belongs to the CAD rendering layer.
 * - Local execution, visual regression and accessibility verification
 *   remain pending.
 */

/* =========================================================
 * Shadow system metadata
 * ======================================================= */

export const SHADOW_SYSTEM_NAME = "JewelCAD Studio Elevation System";

export const SHADOW_SYSTEM_VERSION = "2.0.0";

export const MIN_ELEVATION = 0;

export const MAX_ELEVATION = 24;

export const ELEVATION_COUNT = 25;

export const DEFAULT_SHADOW_INTENSITY = 1;

export const MIN_SHADOW_INTENSITY = 0;

export const MAX_SHADOW_INTENSITY = 2;

/* =========================================================
 * Elevation hierarchy
 * ======================================================= */

export const ELEVATION_LEVELS = deepFreeze({
  NONE: 0,

  FLAT_SURFACE: 0,

  SUBTLE: 1,

  CARD: 2,

  HOVERED_CARD: 3,

  RAISED_SURFACE: 4,

  NAVIGATION_PANEL: 4,

  TOOLBAR: 4,

  FLOATING_TOOLBAR: 6,

  DROPDOWN: 6,

  MENU: 8,

  POPOVER: 8,

  CONTEXT_MENU: 9,

  WORKSPACE_OVERLAY: 10,

  FLOATING_PANEL: 10,

  TOOLTIP: 12,

  DIALOG: 16,

  DRAWER: 16,

  SNACKBAR: 18,

  MODAL: 20,

  CRITICAL_OVERLAY: 24,
});

/* =========================================================
 * Light and dark shadow foundations
 * ======================================================= */

export const SHADOW_COLOR_TOKENS = deepFreeze({
  light: {
    umbra: "#0F172A",

    penumbra: "#1E293B",

    ambient: "#334155",

    focus: "#0F766E",

    selection: "#0F766E",

    hover: "#0D9488",

    error: "#DC2626",

    warning: "#B45309",

    success: "#15803D",

    info: "#0369A1",

    surfaceBorder: "#CBD5E1",

    contrastBorder: "#334155",

    opacity: {
      umbra: 0.12,

      penumbra: 0.08,

      ambient: 0.06,

      focus: 0.24,

      selection: 0.2,

      hover: 0.12,

      status: 0.18,
    },
  },

  dark: {
    umbra: "#000000",

    penumbra: "#020617",

    ambient: "#000000",

    focus: "#2DD4BF",

    selection: "#2DD4BF",

    hover: "#14B8A6",

    error: "#F87171",

    warning: "#FBBF24",

    success: "#4ADE80",

    info: "#38BDF8",

    surfaceBorder: "#374151",

    contrastBorder: "#CBD5E1",

    opacity: {
      umbra: 0.32,

      penumbra: 0.24,

      ambient: 0.18,

      focus: 0.3,

      selection: 0.24,

      hover: 0.16,

      status: 0.24,
    },
  },
});

/* =========================================================
 * All 25 Material UI elevation definitions
 *
 * Layer format:
 * [offsetX, offsetY, blurRadius, spreadRadius]
 *
 * Each elevation contains:
 * - Umbra
 * - Penumbra
 * - Ambient
 * ======================================================= */

export const ELEVATION_GEOMETRY = deepFreeze([
  // Elevation 0
  null,

  // Elevation 1
  {
    umbra: [0, 1, 2, -1],
    penumbra: [0, 1, 3, 0],
    ambient: [0, 1, 4, 0],
  },

  // Elevation 2
  {
    umbra: [0, 2, 4, -1],
    penumbra: [0, 2, 6, 0],
    ambient: [0, 1, 8, 0],
  },

  // Elevation 3
  {
    umbra: [0, 3, 6, -2],
    penumbra: [0, 3, 8, 0],
    ambient: [0, 2, 10, 0],
  },

  // Elevation 4
  {
    umbra: [0, 4, 8, -2],
    penumbra: [0, 4, 10, 0],
    ambient: [0, 2, 12, 0],
  },

  // Elevation 5
  {
    umbra: [0, 5, 10, -3],
    penumbra: [0, 5, 12, 0],
    ambient: [0, 3, 14, 0],
  },

  // Elevation 6
  {
    umbra: [0, 6, 12, -3],
    penumbra: [0, 6, 14, 0],
    ambient: [0, 3, 16, 0],
  },

  // Elevation 7
  {
    umbra: [0, 7, 14, -4],
    penumbra: [0, 7, 16, 0],
    ambient: [0, 4, 18, 0],
  },

  // Elevation 8
  {
    umbra: [0, 8, 16, -4],
    penumbra: [0, 8, 18, 0],
    ambient: [0, 4, 20, 0],
  },

  // Elevation 9
  {
    umbra: [0, 9, 18, -5],
    penumbra: [0, 9, 20, 0],
    ambient: [0, 5, 22, 0],
  },

  // Elevation 10
  {
    umbra: [0, 10, 20, -5],
    penumbra: [0, 10, 22, 0],
    ambient: [0, 5, 24, 0],
  },

  // Elevation 11
  {
    umbra: [0, 11, 22, -6],
    penumbra: [0, 11, 24, 0],
    ambient: [0, 6, 26, 0],
  },

  // Elevation 12
  {
    umbra: [0, 12, 24, -6],
    penumbra: [0, 12, 26, 0],
    ambient: [0, 6, 28, 0],
  },

  // Elevation 13
  {
    umbra: [0, 13, 26, -7],
    penumbra: [0, 13, 28, 0],
    ambient: [0, 7, 30, 0],
  },

  // Elevation 14
  {
    umbra: [0, 14, 28, -7],
    penumbra: [0, 14, 30, 0],
    ambient: [0, 7, 32, 0],
  },

  // Elevation 15
  {
    umbra: [0, 15, 30, -8],
    penumbra: [0, 15, 32, 0],
    ambient: [0, 8, 34, 0],
  },

  // Elevation 16
  {
    umbra: [0, 16, 32, -8],
    penumbra: [0, 16, 34, 0],
    ambient: [0, 8, 36, 0],
  },

  // Elevation 17
  {
    umbra: [0, 17, 34, -9],
    penumbra: [0, 17, 36, 0],
    ambient: [0, 9, 38, 0],
  },

  // Elevation 18
  {
    umbra: [0, 18, 36, -9],
    penumbra: [0, 18, 38, 0],
    ambient: [0, 9, 40, 0],
  },

  // Elevation 19
  {
    umbra: [0, 19, 38, -10],
    penumbra: [0, 19, 40, 0],
    ambient: [0, 10, 42, 0],
  },

  // Elevation 20
  {
    umbra: [0, 20, 40, -10],
    penumbra: [0, 20, 42, 0],
    ambient: [0, 10, 44, 0],
  },

  // Elevation 21
  {
    umbra: [0, 21, 42, -11],
    penumbra: [0, 21, 44, 0],
    ambient: [0, 11, 46, 0],
  },

  // Elevation 22
  {
    umbra: [0, 22, 44, -11],
    penumbra: [0, 22, 46, 0],
    ambient: [0, 11, 48, 0],
  },

  // Elevation 23
  {
    umbra: [0, 23, 46, -12],
    penumbra: [0, 23, 48, 0],
    ambient: [0, 12, 50, 0],
  },

  // Elevation 24
  {
    umbra: [0, 24, 48, -12],
    penumbra: [0, 24, 50, 0],
    ambient: [0, 12, 52, 0],
  },
]);

/* =========================================================
 * Semantic elevation mapping
 * ======================================================= */

export const SEMANTIC_ELEVATIONS = deepFreeze({
  none: ELEVATION_LEVELS.NONE,

  surface: ELEVATION_LEVELS.FLAT_SURFACE,

  paper: ELEVATION_LEVELS.SUBTLE,

  card: ELEVATION_LEVELS.CARD,

  cardHover: ELEVATION_LEVELS.HOVERED_CARD,

  raisedSurface: ELEVATION_LEVELS.RAISED_SURFACE,

  navigationPanel: ELEVATION_LEVELS.NAVIGATION_PANEL,

  sidebar: ELEVATION_LEVELS.NAVIGATION_PANEL,

  header: ELEVATION_LEVELS.SUBTLE,

  footer: ELEVATION_LEVELS.NONE,

  toolbar: ELEVATION_LEVELS.TOOLBAR,

  floatingToolbar: ELEVATION_LEVELS.FLOATING_TOOLBAR,

  dropdown: ELEVATION_LEVELS.DROPDOWN,

  autocomplete: ELEVATION_LEVELS.DROPDOWN,

  menu: ELEVATION_LEVELS.MENU,

  popover: ELEVATION_LEVELS.POPOVER,

  contextMenu: ELEVATION_LEVELS.CONTEXT_MENU,

  tooltip: ELEVATION_LEVELS.TOOLTIP,

  dialog: ELEVATION_LEVELS.DIALOG,

  drawer: ELEVATION_LEVELS.DRAWER,

  snackbar: ELEVATION_LEVELS.SNACKBAR,

  modal: ELEVATION_LEVELS.MODAL,

  criticalOverlay: ELEVATION_LEVELS.CRITICAL_OVERLAY,

  workspacePanel: ELEVATION_LEVELS.SUBTLE,

  workspaceToolbar: ELEVATION_LEVELS.TOOLBAR,

  workspaceOverlay: ELEVATION_LEVELS.WORKSPACE_OVERLAY,

  workspaceFloatingPanel: ELEVATION_LEVELS.FLOATING_PANEL,

  workspaceCommandConsole: ELEVATION_LEVELS.SUBTLE,

  workspaceStatusBar: ELEVATION_LEVELS.NONE,

  workspacePropertiesPanel: ELEVATION_LEVELS.SUBTLE,

  workspaceObjectTree: ELEVATION_LEVELS.SUBTLE,

  workspaceMeasurementBadge: ELEVATION_LEVELS.CARD,

  workspaceViewCube: ELEVATION_LEVELS.RAISED_SURFACE,

  workspaceTransformGizmo: ELEVATION_LEVELS.CARD,

  workspaceSelectionOverlay: ELEVATION_LEVELS.CARD,
});

/* =========================================================
 * Focus and interaction geometry
 * ======================================================= */

export const SHADOW_INTERACTION_TOKENS = deepFreeze({
  focusRingWidth: 2,

  focusRingOffset: 2,

  highContrastFocusRingWidth: 3,

  focusHaloWidth: 4,

  selectionRingWidth: 2,

  selectionHaloWidth: 5,

  hoverRingWidth: 1,

  hoverHaloWidth: 3,

  statusRingWidth: 1,

  statusHaloWidth: 3,

  highContrastBorderWidth: 2,

  insetBorderWidth: 1,
});

/* =========================================================
 * Internal utilities
 * ======================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

function normalizeFiniteNumber(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function resolveColor(value, fallback) {
  if (typeof value !== "string" || value.trim().length === 0) {
    return fallback;
  }

  try {
    alpha(value, 0.5);

    return value;
  } catch {
    return fallback;
  }
}

function createTransparentColor(color, opacity, fallback = "#000000") {
  const normalizedOpacity = clamp(normalizeFiniteNumber(opacity, 1), 0, 1);

  return alpha(resolveColor(color, fallback), normalizedOpacity);
}

function normalizeMode(mode) {
  return ["light", "dark", "system"].includes(mode) ? mode : DEFAULT_THEME_MODE;
}

function resolveMode(mode, systemMode) {
  if (mode === "light" || mode === "dark") {
    return mode;
  }

  if (systemMode === "light" || systemMode === "dark") {
    return systemMode;
  }

  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  return DEFAULT_THEME_MODE === "light" ? "light" : "dark";
}

/* =========================================================
 * Elevation normalization
 * ======================================================= */

export function isValidElevation(value) {
  return (
    Number.isInteger(value) && value >= MIN_ELEVATION && value <= MAX_ELEVATION
  );
}

export function normalizeElevation(value = 0) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return MIN_ELEVATION;
  }

  return clamp(Math.round(value), MIN_ELEVATION, MAX_ELEVATION);
}

export function assertValidElevation(value) {
  if (!isValidElevation(value)) {
    throw new RangeError(
      `Elevation must be an integer between ${MIN_ELEVATION} and ${MAX_ELEVATION}.`,
    );
  }

  return value;
}

export function normalizeShadowIntensity(value = DEFAULT_SHADOW_INTENSITY) {
  return clamp(
    normalizeFiniteNumber(value, DEFAULT_SHADOW_INTENSITY),
    MIN_SHADOW_INTENSITY,
    MAX_SHADOW_INTENSITY,
  );
}

/* =========================================================
 * Configuration normalization
 * ======================================================= */

export function normalizeShadowOptions(options = {}) {
  if (!isPlainObject(options)) {
    throw new TypeError("Shadow configuration options must be an object.");
  }

  const mode = normalizeMode(options.mode);

  const resolvedMode = resolveMode(mode, options.systemMode);

  const designTokens = getDesignTokens({
    mode: resolvedMode,

    systemMode: resolvedMode,

    highContrast: options.highContrast,

    reducedMotion: options.reducedMotion,
  });

  return deepFreeze({
    mode,

    resolvedMode,

    highContrast: normalizeBoolean(options.highContrast, false),

    reducedMotion: normalizeBoolean(options.reducedMotion, false),

    enableElevation: normalizeBoolean(options.enableElevation, true),

    enableInteractionGlow: normalizeBoolean(
      options.enableInteractionGlow,
      true,
    ),

    enableWorkspaceShadows: normalizeBoolean(
      options.enableWorkspaceShadows,
      true,
    ),

    intensity: normalizeShadowIntensity(options.intensity),

    designTokens,
  });
}

/* =========================================================
 * Existing design token integration
 * ======================================================= */

export function resolveShadowColors(designTokens, mode = DEFAULT_THEME_MODE) {
  const resolvedMode = resolveMode(mode);

  const fallback = SHADOW_COLOR_TOKENS[resolvedMode];

  const colors = designTokens?.colors ?? {};

  const semantic = colors.semantic ?? {};

  const interaction = colors.interaction ?? {};

  const shadow = colors.shadow ?? {};

  const border = colors.border ?? {};

  return deepFreeze({
    umbra: resolveColor(shadow.umbra, fallback.umbra),

    penumbra: resolveColor(shadow.penumbra, fallback.penumbra),

    ambient: resolveColor(shadow.ambient, fallback.ambient),

    focus: resolveColor(interaction.focusRing, fallback.focus),

    selection: resolveColor(
      interaction.selectedBorder ?? colors.workspace?.selection?.outline,
      fallback.selection,
    ),

    hover: resolveColor(interaction.hoverBorder, fallback.hover),

    error: resolveColor(
      semantic.error?.main ?? colors.error?.main,
      fallback.error,
    ),

    warning: resolveColor(
      semantic.warning?.main ?? colors.warning?.main,
      fallback.warning,
    ),

    success: resolveColor(
      semantic.success?.main ?? colors.success?.main,
      fallback.success,
    ),

    info: resolveColor(semantic.info?.main ?? colors.info?.main, fallback.info),

    surfaceBorder: resolveColor(border.default, fallback.surfaceBorder),

    contrastBorder: resolveColor(border.strong, fallback.contrastBorder),

    opacity: {
      ...fallback.opacity,
    },
  });
}

/* =========================================================
 * Shadow layer generation
 * ======================================================= */

export function createShadowLayer(geometry, color, opacity = 1) {
  if (
    !Array.isArray(geometry) ||
    geometry.length !== 4 ||
    !geometry.every(Number.isFinite) ||
    geometry[2] < 0
  ) {
    throw new TypeError(
      "Shadow geometry must contain valid x, y, blur and spread values.",
    );
  }

  const [offsetX, offsetY, blurRadius, spreadRadius] = geometry;

  const resolvedColor = createTransparentColor(color, opacity);

  return [
    `${offsetX}px`,
    `${offsetY}px`,
    `${blurRadius}px`,
    `${spreadRadius}px`,
    resolvedColor,
  ].join(" ");
}

/* =========================================================
 * Shadow composition
 * ======================================================= */

export function combineShadows(...shadows) {
  const values = shadows
    .flat(Infinity)
    .filter(
      (shadow) =>
        typeof shadow === "string" &&
        shadow.trim().length > 0 &&
        shadow.trim() !== "none",
    );

  return values.length > 0 ? values.join(", ") : "none";
}

export function createRingShadow(color, width = 1, opacity = 1, inset = false) {
  const normalizedWidth = clamp(normalizeFiniteNumber(width, 1), 0, 24);

  if (normalizedWidth === 0) {
    return "none";
  }

  const shadowColor = createTransparentColor(color, opacity);

  return `${inset ? "inset " : ""}0 0 0 ${normalizedWidth}px ${shadowColor}`;
}

/* =========================================================
 * Individual elevation generation
 * ======================================================= */

function buildElevationShadow(elevation, options, colors) {
  const level = normalizeElevation(elevation);

  if (level === 0 || !options.enableElevation || options.intensity === 0) {
    return "none";
  }

  if (options.highContrast) {
    return createRingShadow(
      colors.contrastBorder,
      level >= ELEVATION_LEVELS.DIALOG ? 2 : 1,
      1,
    );
  }

  const geometry = ELEVATION_GEOMETRY[level];

  const intensity = options.intensity;

  const umbra = createShadowLayer(
    geometry.umbra,
    colors.umbra,
    colors.opacity.umbra * intensity,
  );

  const penumbra = createShadowLayer(
    geometry.penumbra,
    colors.penumbra,
    colors.opacity.penumbra * intensity,
  );

  const ambient = createShadowLayer(
    geometry.ambient,
    colors.ambient,
    colors.opacity.ambient * intensity,
  );

  return combineShadows(umbra, penumbra, ambient);
}

export function createElevationShadow(elevation, rawOptions = {}) {
  const options = normalizeShadowOptions(rawOptions);

  const colors = resolveShadowColors(
    options.designTokens,
    options.resolvedMode,
  );

  return buildElevationShadow(elevation, options, colors);
}

/* =========================================================
 * Complete Material UI shadows array
 * ======================================================= */

function buildMuiShadows(options, colors) {
  const shadows = Array.from(
    { length: ELEVATION_COUNT },

    (_, elevation) => buildElevationShadow(elevation, options, colors),
  );

  return deepFreeze(shadows);
}

export function createMuiShadows(rawOptions = {}) {
  const options = normalizeShadowOptions(rawOptions);

  const colors = resolveShadowColors(
    options.designTokens,
    options.resolvedMode,
  );

  return buildMuiShadows(options, colors);
}

/* =========================================================
 * Semantic surface shadows
 * ======================================================= */

function buildSemanticShadows(shadows, options) {
  const semantic = {};

  for (const [name, elevation] of Object.entries(SEMANTIC_ELEVATIONS)) {
    const workspaceShadow = name.startsWith("workspace");

    semantic[name] =
      workspaceShadow && !options.enableWorkspaceShadows
        ? "none"
        : shadows[elevation];
  }

  return deepFreeze(semantic);
}

export function createSemanticShadows(rawOptions = {}) {
  const options = normalizeShadowOptions(rawOptions);

  const colors = resolveShadowColors(
    options.designTokens,
    options.resolvedMode,
  );

  const shadows = buildMuiShadows(options, colors);

  return buildSemanticShadows(shadows, options);
}

/* =========================================================
 * Focus, selection and status shadows
 * ======================================================= */

function createInteractionHalo(color, width, haloWidth, opacity, options) {
  const ring = createRingShadow(color, width, 1);

  if (options.highContrast || !options.enableInteractionGlow) {
    return ring;
  }

  const halo = createRingShadow(color, haloWidth, opacity * options.intensity);

  return combineShadows(ring, halo);
}

function buildInteractionShadows(options, colors) {
  const tokens = SHADOW_INTERACTION_TOKENS;

  const focusWidth = options.highContrast
    ? tokens.highContrastFocusRingWidth
    : tokens.focusRingWidth;

  return deepFreeze({
    none: "none",

    focus: createInteractionHalo(
      colors.focus,
      focusWidth,
      tokens.focusHaloWidth,
      colors.opacity.focus,
      options,
    ),

    focusInset: createRingShadow(colors.focus, focusWidth, 1, true),

    focusSubtle: createRingShadow(colors.focus, focusWidth, 1),

    selection: createInteractionHalo(
      colors.selection,
      tokens.selectionRingWidth,
      tokens.selectionHaloWidth,
      colors.opacity.selection,
      options,
    ),

    selectionInset: createRingShadow(
      colors.selection,
      tokens.selectionRingWidth,
      1,
      true,
    ),

    hover: createInteractionHalo(
      colors.hover,
      tokens.hoverRingWidth,
      tokens.hoverHaloWidth,
      colors.opacity.hover,
      options,
    ),

    error: createInteractionHalo(
      colors.error,
      tokens.statusRingWidth,
      tokens.statusHaloWidth,
      colors.opacity.status,
      options,
    ),

    warning: createInteractionHalo(
      colors.warning,
      tokens.statusRingWidth,
      tokens.statusHaloWidth,
      colors.opacity.status,
      options,
    ),

    success: createInteractionHalo(
      colors.success,
      tokens.statusRingWidth,
      tokens.statusHaloWidth,
      colors.opacity.status,
      options,
    ),

    info: createInteractionHalo(
      colors.info,
      tokens.statusRingWidth,
      tokens.statusHaloWidth,
      colors.opacity.status,
      options,
    ),

    disabled: "none",

    pressed: createRingShadow(colors.umbra, 1, colors.opacity.umbra, true),

    surfaceBorder: createRingShadow(
      colors.surfaceBorder,
      tokens.insetBorderWidth,
      1,
      true,
    ),

    highContrastBorder: createRingShadow(
      colors.contrastBorder,
      tokens.highContrastBorderWidth,
      1,
      true,
    ),
  });
}

export function createInteractionShadows(rawOptions = {}) {
  const options = normalizeShadowOptions(rawOptions);

  const colors = resolveShadowColors(
    options.designTokens,
    options.resolvedMode,
  );

  return buildInteractionShadows(options, colors);
}

/* =========================================================
 * Directional navigation shadows
 * ======================================================= */

function buildDirectionalShadows(options, colors) {
  if (!options.enableElevation || options.intensity === 0) {
    return deepFreeze({
      top: "none",

      right: "none",

      bottom: "none",

      left: "none",

      insetTop: "none",

      insetRight: "none",

      insetBottom: "none",

      insetLeft: "none",
    });
  }

  const color = createTransparentColor(
    colors.umbra,
    colors.opacity.umbra * options.intensity,
  );

  const border = colors.contrastBorder;

  if (options.highContrast) {
    return deepFreeze({
      top: `0 -1px 0 0 ${border}`,

      right: `1px 0 0 0 ${border}`,

      bottom: `0 1px 0 0 ${border}`,

      left: `-1px 0 0 0 ${border}`,

      insetTop: `inset 0 1px 0 0 ${border}`,

      insetRight: `inset -1px 0 0 0 ${border}`,

      insetBottom: `inset 0 -1px 0 0 ${border}`,

      insetLeft: `inset 1px 0 0 0 ${border}`,
    });
  }

  return deepFreeze({
    top: `0 -4px 12px -4px ${color}`,

    right: `4px 0 12px -4px ${color}`,

    bottom: `0 4px 12px -4px ${color}`,

    left: `-4px 0 12px -4px ${color}`,

    insetTop: `inset 0 6px 8px -6px ${color}`,

    insetRight: `inset -6px 0 8px -6px ${color}`,

    insetBottom: `inset 0 -6px 8px -6px ${color}`,

    insetLeft: `inset 6px 0 8px -6px ${color}`,
  });
}

export function createDirectionalShadows(rawOptions = {}) {
  const options = normalizeShadowOptions(rawOptions);

  const colors = resolveShadowColors(
    options.designTokens,
    options.resolvedMode,
  );

  return buildDirectionalShadows(options, colors);
}

/* =========================================================
 * CAD workspace semantic shadows
 *
 * These are CSS shadows for workspace interface elements.
 * They do not modify Three.js meshes, CAD geometry,
 * manufacturing dimensions or native kernel state.
 * ======================================================= */

function buildWorkspaceShadows(semantic, interaction, directional, options) {
  const enabled = options.enableWorkspaceShadows;

  const surface = (name) => (enabled ? (semantic[name] ?? "none") : "none");

  return deepFreeze({
    viewport: "none",

    viewportBorder: interaction.surfaceBorder,

    viewportFocused: interaction.focusInset,

    viewportInactive: interaction.surfaceBorder,

    leftToolbar: surface("workspaceToolbar"),

    topToolbar: surface("workspaceToolbar"),

    floatingToolbar: enabled ? semantic.floatingToolbar : "none",

    rightPropertiesPanel: surface("workspacePropertiesPanel"),

    objectTree: surface("workspaceObjectTree"),

    layersPanel: surface("workspacePanel"),

    materialsPanel: surface("workspacePanel"),

    gemstonePanel: surface("workspacePanel"),

    commandConsole: surface("workspaceCommandConsole"),

    statusBar: surface("workspaceStatusBar"),

    floatingPanel: surface("workspaceFloatingPanel"),

    overlay: surface("workspaceOverlay"),

    contextMenu: enabled ? semantic.contextMenu : "none",

    measurementBadge: surface("workspaceMeasurementBadge"),

    viewCube: surface("workspaceViewCube"),

    transformGizmo: surface("workspaceTransformGizmo"),

    selectionOverlay: surface("workspaceSelectionOverlay"),

    selectedObject: interaction.selection,

    selectedObjectTreeItem: interaction.selectionInset,

    hoveredObject: interaction.hover,

    activeTool: interaction.selectionInset,

    focusedTool: interaction.focus,

    pressedTool: interaction.pressed,

    disabledTool: interaction.disabled,

    snappingIndicator: interaction.info,

    constraintIndicator: interaction.info,

    validGeometryIndicator: interaction.success,

    invalidGeometryIndicator: interaction.error,

    warningIndicator: interaction.warning,

    resizeHandle: "none",

    activeResizeHandle: interaction.focusInset,

    panelDivider: interaction.surfaceBorder,

    scrollTop: enabled ? directional.insetTop : "none",

    scrollBottom: enabled ? directional.insetBottom : "none",

    scrollLeft: enabled ? directional.insetLeft : "none",

    scrollRight: enabled ? directional.insetRight : "none",
  });
}

/* =========================================================
 * Complete shadow configuration
 * ======================================================= */

function buildShadowConfiguration(options) {
  const colors = resolveShadowColors(
    options.designTokens,
    options.resolvedMode,
  );

  const shadows = buildMuiShadows(options, colors);

  const semantic = buildSemanticShadows(shadows, options);

  const interaction = buildInteractionShadows(options, colors);

  const directional = buildDirectionalShadows(options, colors);

  const workspace = buildWorkspaceShadows(
    semantic,
    interaction,
    directional,
    options,
  );

  return deepFreeze({
    metadata: {
      name: SHADOW_SYSTEM_NAME,

      version: SHADOW_SYSTEM_VERSION,

      mode: options.mode,

      resolvedMode: options.resolvedMode,

      highContrast: options.highContrast,

      reducedMotion: options.reducedMotion,

      intensity: options.intensity,

      elevationEnabled: options.enableElevation,

      interactionGlowEnabled: options.enableInteractionGlow,

      workspaceShadowsEnabled: options.enableWorkspaceShadows,

      elevationCount: ELEVATION_COUNT,

      minimumElevation: MIN_ELEVATION,

      maximumElevation: MAX_ELEVATION,

      accessibilityCertified: false,

      browserRenderingVerified: false,
    },

    colors,

    shadows,

    semantic,

    interaction,

    directional,

    workspace,

    tokens: {
      elevations: ELEVATION_LEVELS,

      geometry: ELEVATION_GEOMETRY,

      semanticElevations: SEMANTIC_ELEVATIONS,

      interaction: SHADOW_INTERACTION_TOKENS,
    },
  });
}

export function createShadowConfiguration(rawOptions = {}) {
  return buildShadowConfiguration(normalizeShadowOptions(rawOptions));
}

/* =========================================================
 * Configuration cache
 * ======================================================= */

const MAXIMUM_CACHE_ENTRIES = 32;

const shadowConfigurationCache = new Map();

function createCacheKey(options) {
  return JSON.stringify([
    options.mode,

    options.resolvedMode,

    options.highContrast,

    options.reducedMotion,

    options.enableElevation,

    options.enableInteractionGlow,

    options.enableWorkspaceShadows,

    options.intensity,

    resolveShadowColors(options.designTokens, options.resolvedMode),
  ]);
}

export function getShadowConfiguration(rawOptions = {}) {
  const options = normalizeShadowOptions(rawOptions);

  const key = createCacheKey(options);

  if (shadowConfigurationCache.has(key)) {
    const cached = shadowConfigurationCache.get(key);

    shadowConfigurationCache.delete(key);

    shadowConfigurationCache.set(key, cached);

    return cached;
  }

  const configuration = buildShadowConfiguration(options);

  shadowConfigurationCache.set(key, configuration);

  if (shadowConfigurationCache.size > MAXIMUM_CACHE_ENTRIES) {
    const oldestKey = shadowConfigurationCache.keys().next().value;

    shadowConfigurationCache.delete(oldestKey);
  }

  return configuration;
}

export function clearShadowConfigurationCache() {
  shadowConfigurationCache.clear();
}

export function getShadowCacheDiagnostics() {
  return deepFreeze({
    entries: shadowConfigurationCache.size,

    maximumEntries: MAXIMUM_CACHE_ENTRIES,

    evictionPolicy: "LRU",
  });
}

/* =========================================================
 * Public shadow accessors
 * ======================================================= */

export function getMuiShadows(options = {}) {
  return getShadowConfiguration(options).shadows;
}

export function getElevationShadow(elevation = 0, options = {}) {
  const level = normalizeElevation(elevation);

  return getMuiShadows(options)[level];
}

export function getSemanticShadows(options = {}) {
  return getShadowConfiguration(options).semantic;
}

export function getSemanticShadow(name, options = {}) {
  const shadows = getSemanticShadows(options);

  return Object.hasOwn(shadows, name) ? shadows[name] : "none";
}

export function getInteractionShadows(options = {}) {
  return getShadowConfiguration(options).interaction;
}

export function getInteractionShadow(name, options = {}) {
  const shadows = getInteractionShadows(options);

  return Object.hasOwn(shadows, name) ? shadows[name] : "none";
}

export function getDirectionalShadows(options = {}) {
  return getShadowConfiguration(options).directional;
}

export function getDirectionalShadow(direction, options = {}) {
  const shadows = getDirectionalShadows(options);

  return Object.hasOwn(shadows, direction) ? shadows[direction] : "none";
}

export function getWorkspaceShadows(options = {}) {
  return getShadowConfiguration(options).workspace;
}

export function getWorkspaceShadow(name, options = {}) {
  const shadows = getWorkspaceShadows(options);

  return Object.hasOwn(shadows, name) ? shadows[name] : "none";
}

export function getSemanticElevation(name) {
  return Object.hasOwn(SEMANTIC_ELEVATIONS, name)
    ? SEMANTIC_ELEVATIONS[name]
    : MIN_ELEVATION;
}

export function isSupportedSemanticShadow(name) {
  return typeof name === "string" && Object.hasOwn(SEMANTIC_ELEVATIONS, name);
}

/* =========================================================
 * Accessible focus styles
 *
 * Outline is retained independently of decorative shadows.
 * Forced-colors mode does not depend on box-shadow.
 * ======================================================= */

export function createFocusShadowStyles(rawOptions = {}) {
  const configuration = getShadowConfiguration(rawOptions);

  const { metadata, colors, interaction } = configuration;

  const width = metadata.highContrast
    ? SHADOW_INTERACTION_TOKENS.highContrastFocusRingWidth
    : SHADOW_INTERACTION_TOKENS.focusRingWidth;

  const offset = SHADOW_INTERACTION_TOKENS.focusRingOffset;

  return deepFreeze({
    outline: `${width}px solid ${colors.focus}`,

    outlineOffset: offset,

    boxShadow: interaction.focus,

    "@media (forced-colors: active)": {
      outline: `${width}px solid Highlight`,

      outlineOffset: offset,

      boxShadow: "none",
    },
  });
}

export function createFocusVisibleShadowStyles(options = {}) {
  return deepFreeze({
    "&:focus-visible, &.Mui-focusVisible": createFocusShadowStyles(options),
  });
}

/* =========================================================
 * Selected object interface styles
 * ======================================================= */

export function createSelectedObjectStyles(rawOptions = {}) {
  const configuration = getShadowConfiguration(rawOptions);

  const { colors, interaction } = configuration;

  return deepFreeze({
    outline: `2px solid ${colors.selection}`,

    outlineOffset: -2,

    boxShadow: interaction.selection,

    backgroundColor: createTransparentColor(colors.selection, 0.08),

    "@media (forced-colors: active)": {
      outline: "2px solid Highlight",

      boxShadow: "none",

      backgroundColor: "Canvas",
    },
  });
}

/* =========================================================
 * Interactive surface elevation styles
 * ======================================================= */

export function createInteractiveSurfaceStyles({
  elevation = ELEVATION_LEVELS.CARD,

  hoverElevation = ELEVATION_LEVELS.HOVERED_CARD,

  ...options
} = {}) {
  const configuration = getShadowConfiguration(options);

  const { metadata, shadows, colors } = configuration;

  const baseShadow = shadows[normalizeElevation(elevation)];

  const hoverShadow = shadows[normalizeElevation(hoverElevation)];

  return deepFreeze({
    boxShadow: baseShadow,

    transition: metadata.reducedMotion
      ? "none"
      : "box-shadow 150ms ease, border-color 150ms ease",

    "@media (hover: hover)": {
      '&:hover:not([aria-disabled="true"]):not(:disabled):not(.Mui-disabled)': {
        boxShadow: hoverShadow,

        borderColor: colors.focus,
      },
    },

    ...createFocusVisibleShadowStyles(options),

    '&[aria-selected="true"], &[aria-pressed="true"]': {
      ...createSelectedObjectStyles(options),
    },

    '&:disabled, &[aria-disabled="true"], &.Mui-disabled': {
      boxShadow: "none",
    },

    "@media (prefers-reduced-motion: reduce)": {
      transition: "none",
    },

    "@media (forced-colors: active)": {
      boxShadow: "none",

      border: "1px solid CanvasText",
    },
  });
}

/* =========================================================
 * Status indicator styles
 * ======================================================= */

const SUPPORTED_STATUS_SHADOWS = deepFreeze([
  "error",

  "warning",

  "success",

  "info",
]);

export function createStatusShadowStyles(status, options = {}) {
  if (!SUPPORTED_STATUS_SHADOWS.includes(status)) {
    return deepFreeze({
      boxShadow: "none",
    });
  }

  const configuration = getShadowConfiguration(options);

  return deepFreeze({
    borderColor: configuration.colors[status],

    boxShadow: configuration.interaction[status],

    "@media (forced-colors: active)": {
      borderColor: "CanvasText",

      boxShadow: "none",
    },
  });
}

/* =========================================================
 * Workspace-specific style helpers
 * ======================================================= */

export function createWorkspaceShadowStyles(rawOptions = {}) {
  const configuration = getShadowConfiguration(rawOptions);

  const { metadata, colors, workspace } = configuration;

  const transition = metadata.reducedMotion
    ? "none"
    : "box-shadow 150ms ease, border-color 150ms ease";

  const surfaceStyle = (boxShadow) => ({
    boxShadow,

    borderColor: colors.surfaceBorder,

    "@media (forced-colors: active)": {
      boxShadow: "none",

      borderColor: "CanvasText",
    },
  });

  return deepFreeze({
    viewport: {
      ...surfaceStyle(workspace.viewport),

      "&:focus-visible": {
        ...createFocusShadowStyles(rawOptions),
      },
    },

    toolbar: surfaceStyle(workspace.topToolbar),

    floatingToolbar: surfaceStyle(workspace.floatingToolbar),

    propertiesPanel: surfaceStyle(workspace.rightPropertiesPanel),

    objectTree: surfaceStyle(workspace.objectTree),

    floatingPanel: surfaceStyle(workspace.floatingPanel),

    commandConsole: surfaceStyle(workspace.commandConsole),

    measurementBadge: surfaceStyle(workspace.measurementBadge),

    viewCube: surfaceStyle(workspace.viewCube),

    overlay: surfaceStyle(workspace.overlay),

    toolButton: {
      boxShadow: "none",

      transition,

      ...createFocusVisibleShadowStyles(rawOptions),

      '&[aria-pressed="true"]': {
        boxShadow: workspace.activeTool,

        borderColor: colors.selection,
      },

      "&:active:not(:disabled)": {
        boxShadow: workspace.pressedTool,
      },

      "&:disabled, &.Mui-disabled": {
        boxShadow: "none",
      },

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },

      "@media (forced-colors: active)": {
        boxShadow: "none",

        '&[aria-pressed="true"]': {
          outline: "2px solid Highlight",

          outlineOffset: -2,

          boxShadow: "none",
        },
      },
    },

    treeItem: {
      boxShadow: "none",

      transition,

      '&[aria-selected="true"]': {
        boxShadow: workspace.selectedObjectTreeItem,

        outline: `1px solid ${colors.selection}`,

        outlineOffset: -1,
      },

      ...createFocusVisibleShadowStyles(rawOptions),

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },

      "@media (forced-colors: active)": {
        '&[aria-selected="true"]': {
          outline: "2px solid Highlight",

          boxShadow: "none",
        },
      },
    },

    selectedObject: createSelectedObjectStyles(rawOptions),

    hoveredObject: {
      boxShadow: workspace.hoveredObject,

      "@media (forced-colors: active)": {
        boxShadow: "none",

        outline: "1px solid Highlight",
      },
    },

    resizeHandle: {
      boxShadow: "none",

      ...createFocusVisibleShadowStyles(rawOptions),

      '&[data-resizing="true"]': {
        boxShadow: workspace.activeResizeHandle,

        backgroundColor: colors.focus,
      },
    },

    validGeometryIndicator: createStatusShadowStyles("success", rawOptions),

    invalidGeometryIndicator: createStatusShadowStyles("error", rawOptions),

    warningIndicator: createStatusShadowStyles("warning", rawOptions),
  });
}

/* =========================================================
 * CSS custom property integration
 * ======================================================= */

function toKebabCase(value) {
  return value.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

export function createShadowCssVariables(rawOptions = {}) {
  const configuration = getShadowConfiguration(rawOptions);

  const variables = {};

  configuration.shadows.forEach((shadow, elevation) => {
    variables[`--jc-shadow-${elevation}`] = shadow;
  });

  const groups = {
    surface: configuration.semantic,

    interaction: configuration.interaction,

    directional: configuration.directional,

    workspace: configuration.workspace,
  };

  for (const [group, shadows] of Object.entries(groups)) {
    for (const [name, shadow] of Object.entries(shadows)) {
      const key = toKebabCase(name);

      variables[`--jc-shadow-${group}-${key}`] = shadow;
    }
  }

  variables["--jc-focus-ring-color"] = configuration.colors.focus;

  variables["--jc-selection-ring-color"] = configuration.colors.selection;

  variables["--jc-shadow-intensity"] = String(configuration.metadata.intensity);

  variables["--jc-focus-ring-width"] = configuration.metadata.highContrast
    ? "3px"
    : "2px";

  return deepFreeze(variables);
}

/* =========================================================
 * Material UI theme integration adapter
 *
 * Returns only the theme options owned by this module.
 * Existing theme configuration remains unchanged.
 * ======================================================= */

export function createShadowThemeOptions(options = {}) {
  const configuration = getShadowConfiguration(options);

  return {
    // Fresh array for Material UI theme construction.
    // The centralized source configuration stays immutable.
    shadows: [...configuration.shadows],
  };
}

/* =========================================================
 * Extended JewelCAD theme shadow metadata
 * ======================================================= */

export function createJewelCadShadowOptions(options = {}) {
  const configuration = getShadowConfiguration(options);

  return deepFreeze({
    metadata: configuration.metadata,

    elevations: ELEVATION_LEVELS,

    semantic: configuration.semantic,

    interaction: configuration.interaction,

    directional: configuration.directional,

    workspace: configuration.workspace,

    colors: configuration.colors,

    cssVariables: createShadowCssVariables(options),
  });
}

/* =========================================================
 * Validation helpers
 * ======================================================= */

export function validateMuiShadows(shadows) {
  const errors = [];

  if (!Array.isArray(shadows)) {
    return deepFreeze({
      valid: false,

      errors: ["Material UI shadows must be an array."],

      count: 0,
    });
  }

  if (shadows.length !== ELEVATION_COUNT) {
    errors.push(
      `Material UI requires exactly ${ELEVATION_COUNT} shadow values.`,
    );
  }

  if (shadows[0] !== "none") {
    errors.push("Elevation zero must be none.");
  }

  for (let index = 0; index < shadows.length; index += 1) {
    const shadow = shadows[index];

    if (typeof shadow !== "string" || shadow.trim().length === 0) {
      errors.push(`Invalid shadow at elevation ${index}.`);

      continue;
    }

    if (/NaN|undefined|Infinity|\[object Object\]/.test(shadow)) {
      errors.push(`Malformed shadow at elevation ${index}.`);
    }
  }

  return deepFreeze({
    valid: errors.length === 0,

    errors,

    count: shadows.length,

    cssRenderingVerified: false,
  });
}

function validateSemanticMapping(configuration) {
  const errors = [];

  for (const [name, elevation] of Object.entries(SEMANTIC_ELEVATIONS)) {
    if (!isValidElevation(elevation)) {
      errors.push(`Invalid semantic elevation: ${name}.`);

      continue;
    }

    if (!Object.hasOwn(configuration.semantic, name)) {
      errors.push(`Missing semantic shadow: ${name}.`);

      continue;
    }

    const workspaceDisabled =
      name.startsWith("workspace") &&
      !configuration.metadata.workspaceShadowsEnabled;

    const expected = workspaceDisabled
      ? "none"
      : configuration.shadows[elevation];

    if (configuration.semantic[name] !== expected) {
      errors.push(`Semantic shadow mismatch: ${name}.`);
    }
  }

  return errors;
}

/* =========================================================
 * Complete configuration validation
 * ======================================================= */

export function validateShadowConfiguration(
  configuration = getShadowConfiguration(),
) {
  const errors = [];

  const warnings = [];

  if (
    !isPlainObject(configuration) ||
    !isPlainObject(configuration.metadata) ||
    !isPlainObject(configuration.semantic) ||
    !isPlainObject(configuration.interaction) ||
    !isPlainObject(configuration.workspace) ||
    !isPlainObject(configuration.directional) ||
    !isPlainObject(configuration.colors)
  ) {
    return deepFreeze({
      valid: false,

      errors: ["Invalid shadow configuration."],

      warnings,

      accessibilityCertified: false,
    });
  }

  const muiValidation = validateMuiShadows(configuration.shadows);

  errors.push(...muiValidation.errors);

  if (!muiValidation.valid) {
    return deepFreeze({
      valid: false,

      errors,

      warnings,

      accessibilityCertified: false,
    });
  }

  errors.push(...validateSemanticMapping(configuration));

  const { metadata } = configuration;

  if (!["light", "dark"].includes(metadata.resolvedMode)) {
    errors.push("Invalid resolved theme mode.");
  }

  if (
    !Number.isFinite(metadata.intensity) ||
    metadata.intensity < MIN_SHADOW_INTENSITY ||
    metadata.intensity > MAX_SHADOW_INTENSITY
  ) {
    errors.push("Invalid shadow intensity.");
  }

  if (
    !Object.isFrozen(configuration) ||
    !Object.isFrozen(configuration.shadows) ||
    !Object.isFrozen(configuration.semantic) ||
    !Object.isFrozen(configuration.interaction) ||
    !Object.isFrozen(configuration.workspace)
  ) {
    errors.push("Shadow configuration must be immutable.");
  }

  if (!metadata.elevationEnabled || metadata.intensity === 0) {
    if (configuration.shadows.some((shadow) => shadow !== "none")) {
      errors.push("Decorative elevation shadows must be disabled.");
    }
  }

  if (configuration.interaction.focus === "none") {
    errors.push("Keyboard focus indication must remain available.");
  }

  if (configuration.interaction.selection === "none") {
    errors.push("Selection indication must remain available.");
  }

  if (
    !metadata.workspaceShadowsEnabled &&
    configuration.workspace.floatingToolbar !== "none"
  ) {
    errors.push("Workspace decorative shadows must be disabled.");
  }

  if (metadata.highContrast) {
    warnings.push(
      "High contrast requires browser and forced-colors verification.",
    );
  }

  if (!metadata.interactionGlowEnabled) {
    warnings.push(
      "Decorative interaction halos are disabled; solid focus rings remain enabled.",
    );
  }

  return deepFreeze({
    valid: errors.length === 0,

    errors,

    warnings,

    elevationCount: configuration.shadows.length,

    semanticShadowCount: Object.keys(configuration.semantic).length,

    interactionShadowCount: Object.keys(configuration.interaction).length,

    workspaceShadowCount: Object.keys(configuration.workspace).length,

    browserRenderingVerified: false,

    accessibilityCertified: false,
  });
}

/* =========================================================
 * Preconfigured shadow systems
 * ======================================================= */

export const LIGHT_SHADOW_CONFIGURATION = getShadowConfiguration({
  mode: "light",
});

export const DARK_SHADOW_CONFIGURATION = getShadowConfiguration({
  mode: "dark",
});

export const LIGHT_HIGH_CONTRAST_SHADOW_CONFIGURATION = getShadowConfiguration({
  mode: "light",

  highContrast: true,
});

export const DARK_HIGH_CONTRAST_SHADOW_CONFIGURATION = getShadowConfiguration({
  mode: "dark",

  highContrast: true,
});

export const FLAT_SHADOW_CONFIGURATION = getShadowConfiguration({
  mode: DEFAULT_THEME_MODE,

  enableElevation: false,
});

export const REDUCED_MOTION_SHADOW_CONFIGURATION = getShadowConfiguration({
  mode: DEFAULT_THEME_MODE,

  reducedMotion: true,
});

export const DEFAULT_SHADOW_CONFIGURATION = getShadowConfiguration({
  mode: DEFAULT_THEME_MODE,
});

/* =========================================================
 * Material UI shadow arrays
 * ======================================================= */

export const LIGHT_SHADOWS = LIGHT_SHADOW_CONFIGURATION.shadows;

export const DARK_SHADOWS = DARK_SHADOW_CONFIGURATION.shadows;

export const LIGHT_HIGH_CONTRAST_SHADOWS =
  LIGHT_HIGH_CONTRAST_SHADOW_CONFIGURATION.shadows;

export const DARK_HIGH_CONTRAST_SHADOWS =
  DARK_HIGH_CONTRAST_SHADOW_CONFIGURATION.shadows;

export const FLAT_SHADOWS = FLAT_SHADOW_CONFIGURATION.shadows;

export const DEFAULT_SHADOWS = DEFAULT_SHADOW_CONFIGURATION.shadows;

export const SHADOWS = DEFAULT_SHADOWS;

/* =========================================================
 * Semantic shadow exports
 * ======================================================= */

export const LIGHT_SEMANTIC_SHADOWS = LIGHT_SHADOW_CONFIGURATION.semantic;

export const DARK_SEMANTIC_SHADOWS = DARK_SHADOW_CONFIGURATION.semantic;

export const DEFAULT_SEMANTIC_SHADOWS = DEFAULT_SHADOW_CONFIGURATION.semantic;

export const SEMANTIC_SHADOWS = DEFAULT_SEMANTIC_SHADOWS;

/* =========================================================
 * Interaction shadow exports
 * ======================================================= */

export const LIGHT_INTERACTION_SHADOWS = LIGHT_SHADOW_CONFIGURATION.interaction;

export const DARK_INTERACTION_SHADOWS = DARK_SHADOW_CONFIGURATION.interaction;

export const DEFAULT_INTERACTION_SHADOWS =
  DEFAULT_SHADOW_CONFIGURATION.interaction;

export const INTERACTION_SHADOWS = DEFAULT_INTERACTION_SHADOWS;

/* =========================================================
 * CAD workspace shadow exports
 * ======================================================= */

export const LIGHT_WORKSPACE_SHADOWS = LIGHT_SHADOW_CONFIGURATION.workspace;

export const DARK_WORKSPACE_SHADOWS = DARK_SHADOW_CONFIGURATION.workspace;

export const DEFAULT_WORKSPACE_SHADOWS = DEFAULT_SHADOW_CONFIGURATION.workspace;

export const WORKSPACE_SHADOWS = DEFAULT_WORKSPACE_SHADOWS;

/* =========================================================
 * Directional shadow exports
 * ======================================================= */

export const LIGHT_DIRECTIONAL_SHADOWS = LIGHT_SHADOW_CONFIGURATION.directional;

export const DARK_DIRECTIONAL_SHADOWS = DARK_SHADOW_CONFIGURATION.directional;

export const DEFAULT_DIRECTIONAL_SHADOWS =
  DEFAULT_SHADOW_CONFIGURATION.directional;

/* =========================================================
 * Diagnostics
 * ======================================================= */

export function getShadowDiagnostics(options = {}) {
  const configuration = getShadowConfiguration(options);

  return deepFreeze({
    ...configuration.metadata,

    immutable: Object.isFrozen(configuration),

    elevationCount: configuration.shadows.length,

    semanticShadowCount: Object.keys(configuration.semantic).length,

    interactionShadowCount: Object.keys(configuration.interaction).length,

    workspaceShadowCount: Object.keys(configuration.workspace).length,

    directionalShadowCount: Object.keys(configuration.directional).length,

    cssVariableCount: Object.keys(createShadowCssVariables(options)).length,

    cache: getShadowCacheDiagnostics(),

    validation: validateShadowConfiguration(configuration),

    browserRenderingVerified: false,

    visualRegressionVerified: false,

    accessibilityCertified: false,

    nativeCadVerified: false,
  });
}

/* =========================================================
 * Development self-checks
 * ======================================================= */

export function runShadowSelfChecks() {
  const light = getShadowConfiguration({
    mode: "light",
  });

  const dark = getShadowConfiguration({
    mode: "dark",
  });

  const highContrast = getShadowConfiguration({
    mode: "dark",

    highContrast: true,
  });

  const flat = getShadowConfiguration({
    mode: "dark",

    enableElevation: false,
  });

  const noGlow = getShadowConfiguration({
    mode: "dark",

    enableInteractionGlow: false,
  });

  const noWorkspace = getShadowConfiguration({
    mode: "dark",

    enableWorkspaceShadows: false,
  });

  const zeroIntensity = getShadowConfiguration({
    mode: "dark",

    intensity: 0,
  });

  const focusStyles = createFocusShadowStyles({
    mode: "dark",

    highContrast: true,
  });

  const reducedMotionStyles = createInteractiveSurfaceStyles({
    mode: "dark",

    reducedMotion: true,
  });

  const cssVariables = createShadowCssVariables({
    mode: "dark",
  });

  const checks = [
    {
      name: "Light configuration validation",

      passed: validateShadowConfiguration(light).valid,
    },

    {
      name: "Dark configuration validation",

      passed: validateShadowConfiguration(dark).valid,
    },

    {
      name: "Exactly 25 light elevation levels",

      passed: light.shadows.length === 25,
    },

    {
      name: "Exactly 25 dark elevation levels",

      passed: dark.shadows.length === 25,
    },

    {
      name: "Elevation zero is none",

      passed: light.shadows[0] === "none" && dark.shadows[0] === "none",
    },

    {
      name: "Maximum elevation exists",

      passed:
        typeof dark.shadows[24] === "string" && dark.shadows[24] !== "none",
    },

    {
      name: "Light and dark shadows are different",

      passed: light.shadows[8] !== dark.shadows[8],
    },

    {
      name: "Negative elevation is normalized",

      passed: normalizeElevation(-10) === 0,
    },

    {
      name: "Excessive elevation is normalized",

      passed: normalizeElevation(100) === 24,
    },

    {
      name: "Invalid elevation is normalized",

      passed: normalizeElevation(Number.NaN) === 0,
    },

    {
      name: "Semantic card mapping",

      passed: dark.semantic.card === dark.shadows[ELEVATION_LEVELS.CARD],
    },

    {
      name: "Semantic dialog mapping",

      passed: dark.semantic.dialog === dark.shadows[ELEVATION_LEVELS.DIALOG],
    },

    {
      name: "Semantic menu mapping",

      passed: dark.semantic.menu === dark.shadows[ELEVATION_LEVELS.MENU],
    },

    {
      name: "Workspace floating toolbar mapping",

      passed: dark.workspace.floatingToolbar === dark.semantic.floatingToolbar,
    },

    {
      name: "High contrast configuration validation",

      passed: validateShadowConfiguration(highContrast).valid,
    },

    {
      name: "High contrast uses solid elevation borders",

      passed: highContrast.shadows[8].startsWith("0 0 0 1px"),
    },

    {
      name: "Flat configuration disables elevation",

      passed: flat.shadows.every((shadow) => shadow === "none"),
    },

    {
      name: "Zero intensity disables decorative elevation",

      passed: zeroIntensity.shadows.every((shadow) => shadow === "none"),
    },

    {
      name: "Focus remains available without elevation",

      passed: flat.interaction.focus !== "none",
    },

    {
      name: "Focus remains available at zero intensity",

      passed: zeroIntensity.interaction.focus !== "none",
    },

    {
      name: "Focus remains available without glow",

      passed: noGlow.interaction.focus !== "none",
    },

    {
      name: "Workspace decorative shadows can be disabled",

      passed:
        noWorkspace.workspace.floatingToolbar === "none" &&
        noWorkspace.workspace.overlay === "none" &&
        noWorkspace.workspace.contextMenu === "none",
    },

    {
      name: "Workspace selection remains available",

      passed: noWorkspace.workspace.selectedObject !== "none",
    },

    {
      name: "Forced-colors focus fallback exists",

      passed:
        focusStyles["@media (forced-colors: active)"].outline ===
        "3px solid Highlight",
    },

    {
      name: "Reduced motion disables shadow transitions",

      passed: reducedMotionStyles.transition === "none",
    },

    {
      name: "CSS variables include elevation zero",

      passed: cssVariables["--jc-shadow-0"] === "none",
    },

    {
      name: "CSS variables include elevation 24",

      passed: cssVariables["--jc-shadow-24"] === dark.shadows[24],
    },

    {
      name: "CSS variables include workspace toolbar",

      passed:
        typeof cssVariables["--jc-shadow-workspace-floating-toolbar"] ===
        "string",
    },

    {
      name: "Unknown semantic shadow is rejected",

      passed: getSemanticShadow("unknown-shadow") === "none",
    },

    {
      name: "Unsafe property names are rejected",

      passed:
        getSemanticShadow("__proto__") === "none" &&
        getInteractionShadow("constructor") === "none",
    },

    {
      name: "Configuration is immutable",

      passed:
        Object.isFrozen(dark) &&
        Object.isFrozen(dark.shadows) &&
        Object.isFrozen(dark.workspace) &&
        Object.isFrozen(dark.interaction),
    },

    {
      name: "Configuration cache reuses references",

      passed:
        getShadowConfiguration({
          mode: "dark",
        }) ===
        getShadowConfiguration({
          mode: "dark",
        }),
    },

    {
      name: "Material UI theme adapter returns 25 shadows",

      passed:
        createShadowThemeOptions({
          mode: "dark",
        }).shadows.length === 25,
    },

    {
      name: "Theme adapter does not expose mutable source array",

      passed:
        createShadowThemeOptions({
          mode: "dark",
        }).shadows !== dark.shadows,
    },

    {
      name: "Accessibility certification is not fabricated",

      passed: dark.metadata.accessibilityCertified === false,
    },

    {
      name: "Browser verification is not fabricated",

      passed: dark.metadata.browserRenderingVerified === false,
    },
  ];

  const passedCount = checks.filter((check) => check.passed).length;

  return deepFreeze({
    passed: passedCount === checks.length,

    total: checks.length,

    passedCount,

    failedCount: checks.length - passedCount,

    checks,

    browserRenderingVerified: false,

    visualRegressionVerified: false,

    accessibilityCertified: false,
  });
}

/* =========================================================
 * Public shadow service
 * ======================================================= */

export const shadowService = deepFreeze({
  name: SHADOW_SYSTEM_NAME,

  version: SHADOW_SYSTEM_VERSION,

  defaults: DEFAULT_SHADOW_CONFIGURATION,

  light: LIGHT_SHADOW_CONFIGURATION,

  dark: DARK_SHADOW_CONFIGURATION,

  flat: FLAT_SHADOW_CONFIGURATION,

  highContrast: {
    light: LIGHT_HIGH_CONTRAST_SHADOW_CONFIGURATION,

    dark: DARK_HIGH_CONTRAST_SHADOW_CONFIGURATION,
  },

  reducedMotion: REDUCED_MOTION_SHADOW_CONFIGURATION,

  elevationLevels: ELEVATION_LEVELS,

  elevationGeometry: ELEVATION_GEOMETRY,

  semanticElevations: SEMANTIC_ELEVATIONS,

  interactionTokens: SHADOW_INTERACTION_TOKENS,

  create: createShadowConfiguration,

  get: getShadowConfiguration,

  createMuiShadows,

  getMuiShadows,

  createElevationShadow,

  getElevationShadow,

  createSemanticShadows,

  getSemanticShadows,

  getSemanticShadow,

  createInteractionShadows,

  getInteractionShadows,

  getInteractionShadow,

  createDirectionalShadows,

  getDirectionalShadows,

  getDirectionalShadow,

  getWorkspaceShadows,

  getWorkspaceShadow,

  getSemanticElevation,

  isSupportedSemanticShadow,

  createShadowLayer,

  createRingShadow,

  combineShadows,

  createFocusShadowStyles,

  createFocusVisibleShadowStyles,

  createSelectedObjectStyles,

  createInteractiveSurfaceStyles,

  createStatusShadowStyles,

  createWorkspaceShadowStyles,

  createCssVariables: createShadowCssVariables,

  createThemeOptions: createShadowThemeOptions,

  createJewelCadOptions: createJewelCadShadowOptions,

  normalizeOptions: normalizeShadowOptions,

  normalizeElevation,

  normalizeShadowIntensity,

  isValidElevation,

  assertValidElevation,

  resolveColors: resolveShadowColors,

  validateMuiShadows,

  validate: validateShadowConfiguration,

  diagnostics: getShadowDiagnostics,

  clearCache: clearShadowConfigurationCache,

  cacheDiagnostics: getShadowCacheDiagnostics,

  runSelfChecks: runShadowSelfChecks,
});

export default DEFAULT_SHADOWS;

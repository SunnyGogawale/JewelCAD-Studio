/**
 * File: web/src/theme/workspaceTokens.js
 *
 * JewelCAD Studio
 * Phase 2 — CAD Workspace Design System
 *
 * Completes the pending workspace token implementation
 * originally scheduled for Step 2.1.4.
 *
 * Integration:
 * - designTokens.js
 * - typography.js
 * - componentOverrides.js
 * - shadows.js
 * - iconRegistry.jsx
 * - Phase 1 application configuration
 *
 * Design decisions:
 * - Right-handed coordinate system with Z-up and XY grid.
 * - Dark and light workspace palettes.
 * - Responsive panel dimensions are presentation defaults.
 * - Manufacturing tolerances and CAD business logic are unchanged.
 * - Existing theme exports require local compatibility verification.
 * - Browser rendering and native CAD verification remain pending.
 */

import * as designSystem from "./designTokens.js";
import * as typographySystem from "./typography.js";
import * as componentSystem from "./componentOverrides.js";
import * as shadowSystem from "./shadows.js";

import {
  ICON_SIZES,
  ICON_CONTEXT_SIZES,
  ICON_BUTTON_SIZES,
  CAD_TOOL_ICON_MAP,
  CAMERA_VIEW_ICON_MAP,
} from "./iconRegistry.jsx";

import appConfig from "../config/appConfig.js";

/* =========================================================
 * Metadata
 * ======================================================= */

export const WORKSPACE_TOKEN_VERSION = "2.0.0";

export const WORKSPACE_DESIGN_SYSTEM_NAME =
  "JewelCAD Studio Workspace Design System";

/* =========================================================
 * Immutable configuration utilities
 * ======================================================= */

function freezeDeep(value) {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
    return value;
  }

  Object.values(value).forEach(freezeDeep);

  return Object.freeze(value);
}

function cloneConfiguration(value) {
  if (Array.isArray(value)) {
    return value.map(cloneConfiguration);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        cloneConfiguration(item),
      ]),
    );
  }

  return value;
}

function resolveNumber(value, fallback, min, max) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

function resolveColor(value, fallback) {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function resolveCssValue(value, fallback) {
  return typeof value === "string" || typeof value === "number"
    ? value
    : fallback;
}

/* =========================================================
 * Supported modes
 * ======================================================= */

export const WORKSPACE_THEME_MODES = freezeDeep({
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
});

export const SUPPORTED_WORKSPACE_THEME_MODES = Object.freeze(
  Object.values(WORKSPACE_THEME_MODES),
);

export const DEFAULT_WORKSPACE_THEME_MODE =
  appConfig.theme?.defaultMode === "light" ? "light" : "dark";

export function resolveWorkspaceThemeMode(
  mode = DEFAULT_WORKSPACE_THEME_MODE,
  systemMode = DEFAULT_WORKSPACE_THEME_MODE,
) {
  if (mode === "system") {
    return systemMode === "light" ? "light" : "dark";
  }

  return mode === "light" || mode === "dark"
    ? mode
    : DEFAULT_WORKSPACE_THEME_MODE;
}

/* =========================================================
 * Coordinate presentation
 *
 * These tokens describe visualization conventions.
 * They do not modify the CAD coordinate system.
 * ======================================================= */

export const WORKSPACE_COORDINATE_SYSTEM = freezeDeep({
  handedness: "right",
  upAxis: "Z",
  groundPlane: "XY",

  axes: {
    x: {
      label: "X",
      direction: [1, 0, 0],
    },

    y: {
      label: "Y",
      direction: [0, 1, 0],
    },

    z: {
      label: "Z",
      direction: [0, 0, 1],
    },
  },

  planes: {
    xy: "XY",
    xz: "XZ",
    yz: "YZ",
  },
});

/* =========================================================
 * Dark workspace palette
 * ======================================================= */

export const DARK_WORKSPACE_COLORS = freezeDeep({
  application: {
    background: "#111827",
    foreground: "#F3F4F6",
    muted: "#9CA3AF",
    accent: "#2DD4BF",
  },

  viewport: {
    background: "#101722",
    backgroundTop: "#1B2534",
    backgroundBottom: "#101722",
    foreground: "#E5E7EB",
    border: "#374151",
    vignette: "#080D16",
    emptyState: "#9CA3AF",
    loadingOverlay: "rgba(8, 13, 22, 0.82)",
    contextLostOverlay: "rgba(8, 13, 22, 0.94)",
  },

  surface: {
    toolbar: "#1F2937",
    panel: "#1F2937",
    panelHeader: "#182231",
    panelFooter: "#182231",
    elevated: "#283548",
    recessed: "#111827",
    input: "#111827",
    overlay: "#202C3C",
    floating: "#263445",
    divider: "#374151",
    border: "#475569",
  },

  text: {
    primary: "#F3F4F6",
    secondary: "#CBD5E1",
    muted: "#9CA3AF",
    disabled: "#6B7280",
    inverse: "#111827",
    link: "#5EEAD4",
    placeholder: "#94A3B8",
  },

  grid: {
    minor: "#344154",
    major: "#526176",
    origin: "#94A3B8",
    construction: "#64748B",
    groundPlane: "#182231",
    minorOpacity: 0.42,
    majorOpacity: 0.7,
    originOpacity: 0.9,
  },

  axes: {
    x: "#F87171",
    y: "#4ADE80",
    z: "#60A5FA",
    negativeX: "#991B1B",
    negativeY: "#166534",
    negativeZ: "#1E40AF",
    origin: "#F8FAFC",
    label: "#F8FAFC",
  },

  geometry: {
    default: "#B8C3D1",
    solid: "#CBD5E1",
    edge: "#475569",
    wireframe: "#A5B4C7",
    vertex: "#E2E8F0",
    construction: "#94A3B8",
    sketch: "#5EEAD4",
    sketchUnderConstrained: "#60A5FA",
    sketchFullyConstrained: "#4ADE80",
    sketchOverConstrained: "#F87171",
    invalid: "#F87171",
    hidden: "#64748B",
    locked: "#94A3B8",
    ghost: "#64748B",
    preview: "#2DD4BF",
    section: "#FBBF24",
  },

  selection: {
    object: "#2DD4BF",
    face: "#5EEAD4",
    edge: "#FBBF24",
    vertex: "#FDE68A",
    hover: "#93C5FD",
    outline: "#5EEAD4",
    active: "#2DD4BF",
    fill: "rgba(45, 212, 191, 0.16)",
    boxFill: "rgba(96, 165, 250, 0.12)",
    boxBorder: "#60A5FA",
    crossingFill: "rgba(74, 222, 128, 0.12)",
    crossingBorder: "#4ADE80",
    invalid: "#F87171",
  },

  transform: {
    x: "#F87171",
    y: "#4ADE80",
    z: "#60A5FA",
    active: "#FBBF24",
    center: "#F8FAFC",
    planeXY: "#FACC15",
    planeXZ: "#C084FC",
    planeYZ: "#22D3EE",
    rotationGuide: "#94A3B8",
    scaleGuide: "#CBD5E1",
  },

  snapping: {
    endpoint: "#4ADE80",
    midpoint: "#FBBF24",
    center: "#60A5FA",
    intersection: "#C084FC",
    tangent: "#22D3EE",
    perpendicular: "#F472B6",
    nearest: "#E2E8F0",
    grid: "#94A3B8",
    active: "#5EEAD4",
    invalid: "#F87171",
  },

  measurement: {
    line: "#FBBF24",
    extension: "#94A3B8",
    arrow: "#FBBF24",
    label: "#F8FAFC",
    value: "#FDE68A",
    unit: "#CBD5E1",
    background: "#172131",
    border: "#64748B",
    warning: "#FBBF24",
    invalid: "#F87171",
  },

  interaction: {
    hover: "rgba(148, 163, 184, 0.10)",
    pressed: "rgba(148, 163, 184, 0.18)",
    selected: "rgba(45, 212, 191, 0.14)",
    selectedBorder: "#2DD4BF",
    selectedText: "#5EEAD4",
    focus: "#5EEAD4",
    disabled: "#6B7280",
    disabledBackground: "#1B2432",
    dragTarget: "rgba(45, 212, 191, 0.10)",
    dragBorder: "#2DD4BF",
  },

  status: {
    success: "#4ADE80",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#60A5FA",
    pending: "#CBD5E1",
    unavailable: "#94A3B8",
    neutral: "#9CA3AF",
  },

  console: {
    background: "#0B1220",
    foreground: "#E2E8F0",
    prompt: "#5EEAD4",
    command: "#F8FAFC",
    output: "#CBD5E1",
    timestamp: "#94A3B8",
    success: "#4ADE80",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#93C5FD",
    border: "#374151",
    caret: "#5EEAD4",
    selection: "rgba(45, 212, 191, 0.20)",
  },

  jewellery: {
    yellowGold: "#E4C478",
    roseGold: "#D99B8F",
    whiteGold: "#E2E8F0",
    silver: "#CBD5E1",
    platinum: "#B8C4D4",
    gemstone: "#67E8F9",
    diamond: "#E0F2FE",
    ruby: "#FB7185",
    emerald: "#34D399",
    sapphire: "#60A5FA",
  },
});

/* =========================================================
 * Light workspace palette
 * ======================================================= */

export const LIGHT_WORKSPACE_COLORS = freezeDeep({
  application: {
    background: "#F8FAFC",
    foreground: "#111827",
    muted: "#64748B",
    accent: "#0F766E",
  },

  viewport: {
    background: "#E9EEF4",
    backgroundTop: "#F8FAFC",
    backgroundBottom: "#E2E8F0",
    foreground: "#1E293B",
    border: "#CBD5E1",
    vignette: "#CBD5E1",
    emptyState: "#475569",
    loadingOverlay: "rgba(248, 250, 252, 0.88)",
    contextLostOverlay: "rgba(248, 250, 252, 0.96)",
  },

  surface: {
    toolbar: "#FFFFFF",
    panel: "#FFFFFF",
    panelHeader: "#F1F5F9",
    panelFooter: "#F1F5F9",
    elevated: "#FFFFFF",
    recessed: "#E9EEF4",
    input: "#FFFFFF",
    overlay: "#FFFFFF",
    floating: "#FFFFFF",
    divider: "#E2E8F0",
    border: "#CBD5E1",
  },

  text: {
    primary: "#111827",
    secondary: "#334155",
    muted: "#64748B",
    disabled: "#94A3B8",
    inverse: "#FFFFFF",
    link: "#0F766E",
    placeholder: "#64748B",
  },

  grid: {
    minor: "#AAB8C8",
    major: "#64748B",
    origin: "#475569",
    construction: "#94A3B8",
    groundPlane: "#E2E8F0",
    minorOpacity: 0.45,
    majorOpacity: 0.72,
    originOpacity: 0.9,
  },

  axes: {
    x: "#B91C1C",
    y: "#15803D",
    z: "#1D4ED8",
    negativeX: "#FCA5A5",
    negativeY: "#86EFAC",
    negativeZ: "#93C5FD",
    origin: "#1E293B",
    label: "#1E293B",
  },

  geometry: {
    default: "#94A3B8",
    solid: "#CBD5E1",
    edge: "#334155",
    wireframe: "#475569",
    vertex: "#1E293B",
    construction: "#64748B",
    sketch: "#0F766E",
    sketchUnderConstrained: "#1D4ED8",
    sketchFullyConstrained: "#15803D",
    sketchOverConstrained: "#B91C1C",
    invalid: "#B91C1C",
    hidden: "#94A3B8",
    locked: "#64748B",
    ghost: "#94A3B8",
    preview: "#0D9488",
    section: "#92400E",
  },

  selection: {
    object: "#0F766E",
    face: "#0D9488",
    edge: "#92400E",
    vertex: "#B45309",
    hover: "#2563EB",
    outline: "#0F766E",
    active: "#0F766E",
    fill: "rgba(15, 118, 110, 0.12)",
    boxFill: "rgba(37, 99, 235, 0.10)",
    boxBorder: "#2563EB",
    crossingFill: "rgba(21, 128, 61, 0.10)",
    crossingBorder: "#15803D",
    invalid: "#B91C1C",
  },

  transform: {
    x: "#B91C1C",
    y: "#15803D",
    z: "#1D4ED8",
    active: "#B45309",
    center: "#1E293B",
    planeXY: "#A16207",
    planeXZ: "#7E22CE",
    planeYZ: "#0E7490",
    rotationGuide: "#64748B",
    scaleGuide: "#475569",
  },

  snapping: {
    endpoint: "#15803D",
    midpoint: "#92400E",
    center: "#1D4ED8",
    intersection: "#7E22CE",
    tangent: "#0E7490",
    perpendicular: "#BE185D",
    nearest: "#334155",
    grid: "#64748B",
    active: "#0F766E",
    invalid: "#B91C1C",
  },

  measurement: {
    line: "#92400E",
    extension: "#64748B",
    arrow: "#92400E",
    label: "#111827",
    value: "#78350F",
    unit: "#475569",
    background: "#FFFFFF",
    border: "#94A3B8",
    warning: "#92400E",
    invalid: "#B91C1C",
  },

  interaction: {
    hover: "rgba(51, 65, 85, 0.06)",
    pressed: "rgba(51, 65, 85, 0.12)",
    selected: "rgba(15, 118, 110, 0.10)",
    selectedBorder: "#0F766E",
    selectedText: "#0F766E",
    focus: "#0F766E",
    disabled: "#94A3B8",
    disabledBackground: "#F1F5F9",
    dragTarget: "rgba(15, 118, 110, 0.08)",
    dragBorder: "#0F766E",
  },

  status: {
    success: "#15803D",
    warning: "#92400E",
    error: "#B91C1C",
    info: "#1D4ED8",
    pending: "#475569",
    unavailable: "#64748B",
    neutral: "#64748B",
  },

  console: {
    background: "#F8FAFC",
    foreground: "#1E293B",
    prompt: "#0F766E",
    command: "#111827",
    output: "#334155",
    timestamp: "#64748B",
    success: "#15803D",
    warning: "#92400E",
    error: "#B91C1C",
    info: "#1D4ED8",
    border: "#CBD5E1",
    caret: "#0F766E",
    selection: "rgba(15, 118, 110, 0.14)",
  },

  jewellery: {
    yellowGold: "#C8A44D",
    roseGold: "#B9786D",
    whiteGold: "#D5DCE5",
    silver: "#B8C4D4",
    platinum: "#A8B4C4",
    gemstone: "#0891B2",
    diamond: "#DBEAFE",
    ruby: "#BE123C",
    emerald: "#047857",
    sapphire: "#1D4ED8",
  },
});

/* =========================================================
 * Responsive layout dimensions
 * ======================================================= */

const applicationLayout = appConfig.theme?.layout ?? {};

export const WORKSPACE_BREAKPOINTS = freezeDeep({
  xs: 0,
  sm: 600,
  md: 900,
  lg: 1200,
  xl: 1536,
});

export const WORKSPACE_LAYOUT = freezeDeep({
  desktop: {
    minimumWidth: 1200,

    headerHeight: resolveNumber(applicationLayout.headerHeight, 64, 48, 96),

    menuBarHeight: 32,

    toolbarHeight: resolveNumber(
      applicationLayout.workspaceToolbarHeight,
      48,
      36,
      72,
    ),

    leftToolbarWidth: 72,
    leftToolbarCollapsedWidth: 48,

    rightPanelWidth: 320,
    rightPanelMinimumWidth: 260,
    rightPanelMaximumWidth: 480,

    objectTreeWidth: 280,
    objectTreeMinimumWidth: 220,
    objectTreeMaximumWidth: 420,

    bottomPanelHeight: 220,
    bottomPanelMinimumHeight: 120,
    bottomPanelMaximumHeight: 480,

    statusBarHeight: 30,
    minimumViewportWidth: 320,
    minimumViewportHeight: 280,

    resizeHandleWidth: 6,
    panelGap: 1,
  },

  tablet: {
    minimumWidth: 600,
    maximumWidth: 1199,
    headerHeight: 56,
    menuBarHeight: 32,
    toolbarHeight: 48,
    leftToolbarWidth: 56,
    rightPanelWidth: 300,
    objectTreeWidth: 260,
    bottomPanelHeight: 180,
    statusBarHeight: 30,
    minimumViewportWidth: 280,
    minimumViewportHeight: 240,
    resizeHandleWidth: 8,
    panelGap: 1,
    overlayPropertiesPanel: true,
    overlayObjectTree: true,
  },

  mobile: {
    minimumWidth: 320,
    maximumWidth: 599,
    headerHeight: 56,
    menuBarHeight: 0,
    toolbarHeight: 52,
    leftToolbarWidth: 0,
    rightPanelWidth: "100%",
    objectTreeWidth: "100%",
    bottomPanelHeight: 180,
    bottomSheetMaximumHeight: "70dvh",
    statusBarHeight: 32,
    minimumViewportWidth: 0,
    minimumViewportHeight: 200,
    resizeHandleWidth: 12,
    panelGap: 0,
    overlayPropertiesPanel: true,
    overlayObjectTree: true,
    horizontalToolbar: true,
  },
});

export function getWorkspaceLayout(viewportWidth) {
  if (
    typeof viewportWidth !== "number" ||
    !Number.isFinite(viewportWidth) ||
    viewportWidth < 0
  ) {
    return WORKSPACE_LAYOUT.desktop;
  }

  if (viewportWidth < WORKSPACE_BREAKPOINTS.sm) {
    return WORKSPACE_LAYOUT.mobile;
  }

  if (viewportWidth < WORKSPACE_BREAKPOINTS.lg) {
    return WORKSPACE_LAYOUT.tablet;
  }

  return WORKSPACE_LAYOUT.desktop;
}

/* =========================================================
 * Workspace spacing
 * ======================================================= */

export const WORKSPACE_SPACING = freezeDeep({
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,

  panelPadding: 12,
  sectionPadding: 12,
  toolbarPadding: 6,
  toolbarGap: 4,
  controlGap: 8,
  fieldGap: 10,
  treeIndent: 16,
  overlayOffset: 12,
  viewportPadding: 16,
});

/* =========================================================
 * Borders and corner radii
 * ======================================================= */

export const WORKSPACE_BORDERS = freezeDeep({
  width: {
    none: 0,
    thin: 1,
    medium: 2,
    strong: 3,
  },

  radius: {
    none: 0,
    xs: 2,
    sm: 4,
    md: 6,
    lg: 8,
    xl: 12,
    pill: 999,
  },

  styles: {
    solid: "solid",
    dashed: "dashed",
    dotted: "dotted",
  },
});

/* =========================================================
 * Workspace stacking order
 *
 * Values remain below standard MUI modal layers.
 * ======================================================= */

export const WORKSPACE_Z_INDEX = freezeDeep({
  viewport: 0,
  viewportCanvas: 1,
  viewportLabels: 5,
  viewportControls: 10,
  selectionOverlay: 15,
  measurementOverlay: 20,
  orientationCube: 25,
  floatingToolbar: 30,
  resizeHandle: 40,
  panel: 50,
  panelHeader: 55,
  statusBar: 60,
  localPopover: 100,
  dragPreview: 110,
  localLoadingOverlay: 120,
  contextLostOverlay: 130,
});

/* =========================================================
 * Viewport presentation
 * ======================================================= */

export const VIEWPORT_PRESENTATION = freezeDeep({
  background: {
    type: "gradient",
    gradientAngle: 180,
    vignetteEnabled: false,
  },

  canvas: {
    display: "block",
    width: "100%",
    height: "100%",
    minimumHeight: 0,
    overflow: "hidden",
    touchAction: "none",
  },

  edge: {
    width: 1,
    selectedWidth: 2,
    hoveredWidth: 2,
  },

  vertex: {
    size: 5,
    selectedSize: 8,
    hoveredSize: 7,
  },

  geometryOpacity: {
    solid: 1,
    ghost: 0.25,
    preview: 0.55,
    construction: 0.65,
    hidden: 0.12,
  },

  overlay: {
    padding: 8,
    radius: 6,
    opacity: 0.96,
  },

  emptyState: {
    iconSize: 48,
    maximumWidth: 360,
    padding: 24,
  },

  orientationCube: {
    desktopSize: 88,
    tabletSize: 72,
    mobileSize: 56,
    offset: 12,
    labelFontSize: 11,
    borderWidth: 1,
  },

  viewLabel: {
    fontSize: 12,
    fontWeight: 600,
    paddingX: 10,
    paddingY: 5,
  },
});

/* =========================================================
 * Grid appearance
 *
 * Actual grid dimensions and snapping increments remain
 * controlled by the existing Phase 1 configuration.
 * ======================================================= */

export const WORKSPACE_GRID_TOKENS = freezeDeep({
  plane: WORKSPACE_COORDINATE_SYSTEM.groundPlane,

  defaultVisible: true,

  majorLineWidth: 1,
  minorLineWidth: 1,
  originLineWidth: 2,

  constructionLineWidth: 1,
  constructionDashSize: 4,
  constructionGapSize: 3,

  adaptiveDisplay: {
    enabled: true,
    minimumScreenSpacingPx: 8,
    maximumScreenSpacingPx: 100,
  },

  fade: {
    enabled: true,
    minimumOpacity: 0.12,
    maximumOpacity: 0.85,
  },

  originMarker: {
    size: 6,
    borderWidth: 1,
  },
});

/* =========================================================
 * Axis presentation
 * ======================================================= */

export const WORKSPACE_AXIS_TOKENS = freezeDeep({
  visible: true,
  positiveLineWidth: 2,
  negativeLineWidth: 1,
  negativeLineDashed: true,
  negativeOpacity: 0.5,

  label: {
    fontSize: 12,
    fontWeight: 700,
    offset: 6,
  },

  origin: {
    size: 5,
    borderWidth: 1,
  },

  gizmo: {
    desktopSize: 84,
    mobileSize: 56,
    lineWidth: 2,
    endpointRadius: 5,
    labelSize: 11,
    padding: 10,
  },
});

/* =========================================================
 * Selection appearance
 * ======================================================= */

export const WORKSPACE_SELECTION_TOKENS = freezeDeep({
  outlineWidth: 2,
  highContrastOutlineWidth: 3,
  hoverOutlineWidth: 1.5,
  selectedEdgeWidth: 2.5,
  selectedVertexSize: 8,

  faceOpacity: 0.22,
  objectOpacity: 0.18,
  hoverOpacity: 0.1,

  boundingBox: {
    lineWidth: 1,
    dashSize: 5,
    gapSize: 3,
    handleSize: 6,
  },

  marquee: {
    borderWidth: 1,
    crossingBorderStyle: "dashed",
    windowBorderStyle: "solid",
    pointerEvents: "none",
  },

  highlight: {
    glowEnabled: true,
    glowRadius: 6,
    glowOpacity: 0.2,
  },
});

/* =========================================================
 * Transform gizmo presentation
 * ======================================================= */

export const WORKSPACE_TRANSFORM_TOKENS = freezeDeep({
  screenSize: 92,
  mobileScreenSize: 72,
  axisLineWidth: 2,
  axisHandleRadius: 4,
  centerHandleSize: 8,
  rotationRingWidth: 2,
  planeOpacity: 0.18,
  hoveredPlaneOpacity: 0.35,
  activeOpacity: 1,
  inactiveOpacity: 0.65,
  disabledOpacity: 0.3,

  labels: {
    fontSize: 11,
    fontWeight: 600,
    offset: 8,
  },
});

/* =========================================================
 * Snap indicator presentation
 * ======================================================= */

export const WORKSPACE_SNAP_TOKENS = freezeDeep({
  markerSize: 10,
  activeMarkerSize: 13,
  strokeWidth: 1.5,
  activeStrokeWidth: 2,

  label: {
    visible: true,
    fontSize: 11,
    fontWeight: 500,
    offsetX: 12,
    offsetY: 12,
    paddingX: 6,
    paddingY: 3,
  },

  shapes: {
    endpoint: "square",
    midpoint: "triangle",
    center: "circle",
    intersection: "cross",
    tangent: "diamond",
    perpendicular: "right-angle",
    nearest: "hourglass",
    grid: "crosshair",
  },
});

/* =========================================================
 * Toolbar tokens
 * ======================================================= */

export const WORKSPACE_TOOLBAR_TOKENS = freezeDeep({
  top: {
    height: 48,
    padding: 6,
    gap: 4,
    iconSize: ICON_CONTEXT_SIZES.workspaceToolbar,
    buttonSize: ICON_BUTTON_SIZES.medium,
    dividerHeight: 24,
    dividerWidth: 1,
  },

  left: {
    width: 72,
    collapsedWidth: 48,
    padding: 6,
    gap: 4,
    iconSize: ICON_CONTEXT_SIZES.workspaceToolbar,
    buttonSize: ICON_BUTTON_SIZES.medium,
    groupGap: 10,
  },

  floating: {
    padding: 6,
    gap: 4,
    radius: 8,
    iconSize: ICON_SIZES.md,
    buttonSize: ICON_BUTTON_SIZES.small,
    offset: 12,
  },

  compact: {
    padding: 4,
    gap: 2,
    iconSize: ICON_CONTEXT_SIZES.workspaceCompact,
    buttonSize: ICON_BUTTON_SIZES.compact,
  },

  mobile: {
    height: 52,
    padding: 4,
    gap: 4,
    iconSize: ICON_SIZES.lg,
    buttonSize: ICON_BUTTON_SIZES.touch,
  },

  tooltip: {
    enterDelay: 400,
    enterNextDelay: 100,
    leaveDelay: 0,
    maximumWidth: 280,
    placement: "bottom",
  },
});

/* =========================================================
 * Panel tokens
 * ======================================================= */

export const WORKSPACE_PANEL_TOKENS = freezeDeep({
  headerHeight: 40,
  footerHeight: 40,
  padding: 12,
  sectionGap: 16,
  sectionHeaderHeight: 34,
  dividerWidth: 1,

  resizeHandle: {
    visualWidth: 2,
    hitAreaWidth: 8,
    touchHitAreaWidth: 16,
    horizontalCursor: "col-resize",
    verticalCursor: "row-resize",
  },

  scrollbar: {
    width: 8,
    height: 8,
    radius: 8,
  },

  collapsed: {
    width: 44,
    headerHeight: 36,
  },

  emptyState: {
    padding: 16,
    iconSize: ICON_SIZES.xxl,
    gap: 8,
  },
});

/* =========================================================
 * Properties inspector
 * ======================================================= */

export const WORKSPACE_PROPERTY_TOKENS = freezeDeep({
  section: {
    headerHeight: 34,
    padding: 12,
    gap: 10,
  },

  field: {
    height: 34,
    compactHeight: 30,
    touchHeight: 44,
    labelWidth: 96,
    minimumInputWidth: 72,
    gap: 8,
    radius: 4,
    borderWidth: 1,
  },

  numericField: {
    height: 32,
    minimumWidth: 76,
    unitWidth: 30,
    stepperWidth: 22,
    textAlign: "right",
    fontVariantNumeric: "tabular-nums",
  },

  vectorField: {
    columns: 3,
    gap: 6,
    axisLabelWidth: 16,
    minimumInputWidth: 52,
  },

  slider: {
    trackHeight: 4,
    thumbSize: 14,
    touchThumbSize: 20,
  },

  materialSwatch: {
    size: 28,
    radius: 4,
    borderWidth: 1,
  },

  readonly: {
    opacity: 0.85,
    cursor: "default",
  },

  invalid: {
    borderWidth: 2,
    messageGap: 4,
  },
});

/* =========================================================
 * Object tree
 * ======================================================= */

export const WORKSPACE_OBJECT_TREE_TOKENS = freezeDeep({
  rowHeight: 32,
  compactRowHeight: 28,
  touchRowHeight: 44,

  paddingX: 8,
  indentation: 16,
  maximumVisualDepth: 12,
  rowGap: 1,
  rowRadius: 4,

  iconSize: ICON_CONTEXT_SIZES.objectTree,
  actionIconSize: ICON_SIZES.sm,
  actionButtonSize: ICON_BUTTON_SIZES.compact,

  expandControl: {
    size: 24,
    iconSize: ICON_SIZES.sm,
  },

  connector: {
    visible: true,
    width: 1,
    style: "solid",
  },

  dragAndDrop: {
    indicatorHeight: 2,
    targetBorderWidth: 1,
    previewOpacity: 0.8,
  },

  label: {
    truncate: true,
    minimumWidth: 0,
    fontWeight: 500,
  },

  hiddenObjectOpacity: 0.55,
  lockedObjectOpacity: 0.8,

  selected: {
    indicatorWidth: 3,
    fontWeight: 600,
  },
});

/* =========================================================
 * Command console
 * ======================================================= */

export const WORKSPACE_CONSOLE_TOKENS = freezeDeep({
  minimumHeight: 120,
  defaultHeight: 220,
  maximumHeight: 480,

  headerHeight: 34,
  inputHeight: 36,
  touchInputHeight: 44,

  padding: 10,
  outputGap: 4,
  promptGap: 8,

  fontFamily: '"JetBrains Mono", "SFMono-Regular", Consolas, monospace',

  fontSize: 12,
  lineHeight: 1.65,
  fontWeight: 400,

  timestamp: {
    visible: true,
    fontSize: 11,
    minimumWidth: 76,
  },

  autocomplete: {
    maximumHeight: 240,
    rowHeight: 32,
    padding: 4,
    radius: 6,
  },

  scrollbar: {
    width: 8,
    height: 8,
  },

  output: {
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    fontVariantNumeric: "tabular-nums",
  },
});

/* =========================================================
 * Measurement labels
 *
 * Formatting precision and unit conversion are handled
 * by the existing measurement configuration.
 * ======================================================= */

export const WORKSPACE_MEASUREMENT_TOKENS = freezeDeep({
  lineWidth: 1.5,
  extensionLineWidth: 1,
  extensionDashSize: 4,
  extensionGapSize: 3,

  arrowSize: 7,
  endpointSize: 4,

  label: {
    fontSize: 12,
    fontWeight: 600,
    unitFontSize: 10,
    paddingX: 8,
    paddingY: 4,
    borderWidth: 1,
    radius: 4,
    minimumWidth: 36,
    offset: 8,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },

  highContrast: {
    lineWidth: 2.5,
    labelBorderWidth: 2,
  },

  mobile: {
    labelFontSize: 13,
    unitFontSize: 11,
    paddingX: 8,
    paddingY: 5,
  },
});

/* =========================================================
 * Status bar
 * ======================================================= */

export const WORKSPACE_STATUS_BAR_TOKENS = freezeDeep({
  height: 30,
  mobileHeight: 32,
  paddingX: 10,
  gap: 12,
  fontSize: 11,

  indicator: {
    size: 7,
    iconSize: ICON_SIZES.xs,
    gap: 6,
  },

  coordinates: {
    minimumWidth: 180,
    gap: 10,
    fontVariantNumeric: "tabular-nums",
  },

  divider: {
    width: 1,
    height: 16,
  },
});

/* =========================================================
 * Workspace cursors
 * ======================================================= */

export const WORKSPACE_CURSORS = freezeDeep({
  default: "default",
  select: "default",
  hover: "pointer",
  pan: "grab",
  panning: "grabbing",
  orbit: "grab",
  orbiting: "grabbing",
  sketch: "crosshair",
  measurement: "crosshair",
  move: "move",
  rotate: "crosshair",
  scale: "nwse-resize",
  resizeHorizontal: "col-resize",
  resizeVertical: "row-resize",
  zoomIn: "zoom-in",
  zoomOut: "zoom-out",
  loading: "progress",
  disabled: "not-allowed",
  text: "text",
});

/* =========================================================
 * Motion and transitions
 * ======================================================= */

export const WORKSPACE_MOTION = freezeDeep({
  duration: {
    instant: 0,
    shortest: 100,
    short: 150,
    standard: 200,
    panel: 240,
    tooltip: 150,
    cameraPresentation: 250,
  },

  easing: {
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    enter: "cubic-bezier(0, 0, 0.2, 1)",
    exit: "cubic-bezier(0.4, 0, 1, 1)",
  },

  animations: {
    panel: true,
    toolbar: true,
    tooltip: true,
    selectionPulse: false,
    statusPulse: false,
    decorativeGlow: false,
  },
});

/* =========================================================
 * Accessibility tokens
 * ======================================================= */

export const WORKSPACE_ACCESSIBILITY = freezeDeep({
  minimumTouchTarget: 44,
  preferredTouchTarget: 48,

  focus: {
    width: 2,
    highContrastWidth: 3,
    offset: 2,
    style: "solid",
  },

  typography: {
    minimumFontScale: 0.85,
    maximumFontScale: 2,
    defaultFontScale: 1,
  },

  contrastTargets: {
    normalText: 4.5,
    largeText: 3,
    interactiveBoundary: 3,
  },

  keyboard: {
    visibleFocusRequired: true,
    trapFocusOnlyInModal: true,
    allowEscapeFromViewport: true,
  },

  reducedMotion: {
    disableDecorativeAnimations: true,
    disableSelectionPulse: true,
    disablePanelTransitions: true,
    disableCameraPresentationTransitions: true,
  },

  highContrast: {
    increaseBorderWidth: true,
    increaseSelectionOutline: true,
    disableDecorativeShadows: true,
    disableDecorativeGlow: true,
    useTextAndShapeIndicators: true,
  },

  forcedColors: {
    background: "Canvas",
    foreground: "CanvasText",
    border: "CanvasText",
    focus: "Highlight",
    selected: "Highlight",
    selectedText: "HighlightText",
    disabled: "GrayText",
  },

  colorOnlyIndicatorsAllowed: false,

  accessibilityCertified: false,
});

/* =========================================================
 * Fallback typography
 * ======================================================= */

const FALLBACK_TYPOGRAPHY = freezeDeep({
  fontFamily: "Inter, Arial, sans-serif",

  panelTitle: {
    fontSize: 13,
    fontWeight: 600,
    lineHeight: 1.4,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: 600,
    lineHeight: 1.4,
  },

  label: {
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.5,
  },

  value: {
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.5,
    fontVariantNumeric: "tabular-nums",
  },

  caption: {
    fontSize: 11,
    fontWeight: 400,
    lineHeight: 1.5,
  },

  command: {
    fontFamily: WORKSPACE_CONSOLE_TOKENS.fontFamily,
    fontSize: 12,
    fontWeight: 400,
    lineHeight: 1.65,
    fontVariantNumeric: "tabular-nums",
  },

  measurement: {
    fontSize: 12,
    fontWeight: 600,
    lineHeight: 1.4,
    fontVariantNumeric: "tabular-nums",
  },

  axis: {
    fontSize: 12,
    fontWeight: 700,
    lineHeight: 1.2,
  },

  status: {
    fontSize: 11,
    fontWeight: 500,
    lineHeight: 1.4,
    fontVariantNumeric: "tabular-nums",
  },
});

/* =========================================================
 * Theme dependency integration
 *
 * Namespace imports avoid assuming that every previous
 * module exposes exactly the same named factory.
 *
 * Missing factories are reported by validation rather
 * than being represented as successful integration.
 * ======================================================= */

function resolveFactory(module, candidates) {
  const name = candidates.find(
    (candidate) => typeof module[candidate] === "function",
  );

  return name
    ? {
        name,
        factory: module[name],
      }
    : null;
}

const THEME_FACTORIES = Object.freeze({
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

export function getWorkspaceIntegrationStatus() {
  return freezeDeep(
    Object.fromEntries(
      Object.entries(THEME_FACTORIES).map(([name, dependency]) => [
        name,
        {
          available: dependency !== null,
          factory: dependency?.name ?? null,
        },
      ]),
    ),
  );
}

function invokeThemeFactory(dependency, options) {
  if (!dependency) {
    return null;
  }

  return dependency.factory(options);
}

/* =========================================================
 * Normalize workspace options
 * ======================================================= */

export function normalizeWorkspaceOptions(options = {}) {
  const requestedMode = typeof options === "string" ? options : options.mode;

  const source = typeof options === "object" && options !== null ? options : {};

  const mode = resolveWorkspaceThemeMode(requestedMode, source.systemMode);

  return freezeDeep({
    mode,

    requestedMode: SUPPORTED_WORKSPACE_THEME_MODES.includes(requestedMode)
      ? requestedMode
      : DEFAULT_WORKSPACE_THEME_MODE,

    systemMode: source.systemMode === "light" ? "light" : "dark",

    highContrast: source.highContrast === true,
    reducedMotion: source.reducedMotion === true,
    forcedColors: source.forcedColors === true,

    fontScale: resolveNumber(
      source.fontScale,
      WORKSPACE_ACCESSIBILITY.typography.defaultFontScale,
      WORKSPACE_ACCESSIBILITY.typography.minimumFontScale,
      WORKSPACE_ACCESSIBILITY.typography.maximumFontScale,
    ),

    density: source.density === "compact" ? "compact" : "comfortable",
  });
}

/* =========================================================
 * Semantic palette integration
 * ======================================================= */

function integrateSemanticColors(colors, designTokens) {
  const semantic = designTokens?.colors ?? {};

  const text = semantic.text ?? {};
  const interaction = semantic.interaction ?? {};
  const workspace = semantic.workspace ?? {};

  const accent = resolveColor(
    interaction.selectedBorder,
    colors.application.accent,
  );

  return {
    ...colors,

    application: {
      ...colors.application,
      accent,
    },

    text: {
      ...colors.text,

      primary: resolveColor(text.primary, colors.text.primary),

      secondary: resolveColor(text.secondary, colors.text.secondary),

      muted: resolveColor(text.muted, colors.text.muted),
    },

    viewport: {
      ...colors.viewport,

      background: resolveColor(
        workspace.viewport?.background,
        colors.viewport.background,
      ),
    },

    interaction: {
      ...colors.interaction,

      focus: resolveColor(interaction.focusRing, colors.interaction.focus),

      selectedBorder: accent,
    },
  };
}

/* =========================================================
 * High contrast palette adjustments
 * ======================================================= */

function applyHighContrastColors(colors, mode) {
  const dark = mode === "dark";

  const foreground = dark ? "#FFFFFF" : "#000000";

  const border = dark ? "#CBD5E1" : "#334155";

  const focus = dark ? "#67E8F9" : "#075985";

  return {
    ...colors,

    text: {
      ...colors.text,
      primary: foreground,
      secondary: dark ? "#F1F5F9" : "#1E293B",
      muted: dark ? "#CBD5E1" : "#334155",
    },

    surface: {
      ...colors.surface,
      border,
      divider: border,
    },

    viewport: {
      ...colors.viewport,
      foreground,
      border,
    },

    grid: {
      ...colors.grid,
      majorOpacity: 0.9,
      originOpacity: 1,
    },

    interaction: {
      ...colors.interaction,
      focus,
      selectedBorder: focus,
      selectedText: focus,
    },

    selection: {
      ...colors.selection,
      outline: focus,
      active: focus,
    },

    measurement: {
      ...colors.measurement,
      label: foreground,
      border,
    },

    console: {
      ...colors.console,
      foreground,
      border,
    },
  };
}

/* =========================================================
 * Workspace color factory
 * ======================================================= */

export function createWorkspaceColors(options = {}, designTokens = null) {
  const configuration = normalizeWorkspaceOptions(options);

  const base =
    configuration.mode === "light"
      ? LIGHT_WORKSPACE_COLORS
      : DARK_WORKSPACE_COLORS;

  const integrated = integrateSemanticColors(base, designTokens);

  const colors = configuration.highContrast
    ? applyHighContrastColors(integrated, configuration.mode)
    : integrated;

  return freezeDeep(cloneConfiguration(colors));
}

/* =========================================================
 * Typography integration
 * ======================================================= */

function resolveTypographyVariant(candidate, fallback, scale) {
  const source = candidate && typeof candidate === "object" ? candidate : {};

  const result = {
    ...fallback,
    ...source,
  };

  if (typeof result.fontSize === "number") {
    result.fontSize = result.fontSize * scale;
  }

  return result;
}

export function createWorkspaceTypography(
  options = {},
  typographyConfiguration = null,
) {
  const configuration = normalizeWorkspaceOptions(options);

  const source =
    typographyConfiguration?.workspace ??
    typographyConfiguration?.workspaceTypography ??
    {};

  const mui =
    typographyConfiguration?.muiTypography ??
    typographyConfiguration?.typography ??
    {};

  const variants = {};

  for (const [name, fallback] of Object.entries(FALLBACK_TYPOGRAPHY)) {
    if (name === "fontFamily") {
      continue;
    }

    /*
     * Existing workspace variants are assumed to have
     * already received their configured font scale.
     * Only fallback variants are scaled here.
     */

    const hasExistingVariant = source[name] && typeof source[name] === "object";

    variants[name] = resolveTypographyVariant(
      source[name],
      fallback,
      hasExistingVariant ? 1 : configuration.fontScale,
    );
  }

  return freezeDeep(
    cloneConfiguration({
      fontFamily: mui.fontFamily ?? FALLBACK_TYPOGRAPHY.fontFamily,

      fontScale: configuration.fontScale,

      ...variants,
    }),
  );
}

/* =========================================================
 * Shadow integration
 * ======================================================= */

export function createWorkspaceShadows(
  options = {},
  shadowConfiguration = null,
  colors = createWorkspaceColors(options),
) {
  const configuration = normalizeWorkspaceOptions(options);

  const dark = configuration.mode === "dark";

  const surface =
    shadowConfiguration?.surfaces ?? shadowConfiguration?.semantic ?? {};

  const interaction = shadowConfiguration?.interaction ?? {};

  const workspace = shadowConfiguration?.workspace ?? {};

  const fallback = {
    panel: dark
      ? "0 2px 8px rgba(0, 0, 0, 0.24)"
      : "0 2px 8px rgba(15, 23, 42, 0.08)",

    floating: dark
      ? "0 8px 24px rgba(0, 0, 0, 0.36)"
      : "0 8px 24px rgba(15, 23, 42, 0.14)",

    overlay: dark
      ? "0 12px 32px rgba(0, 0, 0, 0.42)"
      : "0 12px 32px rgba(15, 23, 42, 0.16)",
  };

  const highContrast = configuration.highContrast || configuration.forcedColors;

  return freezeDeep({
    panel: highContrast
      ? "none"
      : resolveCssValue(workspace.panel ?? surface.panel, fallback.panel),

    toolbar: highContrast
      ? "none"
      : resolveCssValue(workspace.toolbar, fallback.panel),

    floatingToolbar: highContrast
      ? "none"
      : resolveCssValue(workspace.floatingToolbar, fallback.floating),

    overlay: highContrast
      ? "none"
      : resolveCssValue(workspace.overlay, fallback.overlay),

    measurementLabel: highContrast ? "none" : fallback.panel,

    focus: highContrast
      ? "none"
      : resolveCssValue(
          interaction.focus,
          `0 0 0 2px ${colors.interaction.focus}`,
        ),

    selected: highContrast
      ? "none"
      : resolveCssValue(
          interaction.selectionInset,
          `inset 0 0 0 1px ${colors.selection.outline}`,
        ),
  });
}

/* =========================================================
 * Reduced motion configuration
 * ======================================================= */

export function createWorkspaceMotion(options = {}) {
  const configuration = normalizeWorkspaceOptions(options);

  if (!configuration.reducedMotion) {
    return WORKSPACE_MOTION;
  }

  return freezeDeep({
    duration: Object.fromEntries(
      Object.keys(WORKSPACE_MOTION.duration).map((key) => [key, 0]),
    ),

    easing: WORKSPACE_MOTION.easing,

    animations: Object.fromEntries(
      Object.keys(WORKSPACE_MOTION.animations).map((key) => [key, false]),
    ),
  });
}

/* =========================================================
 * Workspace icon integration
 * ======================================================= */

export const WORKSPACE_ICON_TOKENS = freezeDeep({
  sizes: cloneConfiguration(ICON_SIZES),

  contextSizes: cloneConfiguration(ICON_CONTEXT_SIZES),

  buttonSizes: cloneConfiguration(ICON_BUTTON_SIZES),

  tools: cloneConfiguration(CAD_TOOL_ICON_MAP),

  cameraViews: cloneConfiguration(CAMERA_VIEW_ICON_MAP),
});

/* =========================================================
 * Component style factory
 *
 * Returns MUI-compatible sx configuration.
 * Existing global component overrides remain unchanged.
 * ======================================================= */

export function createWorkspaceComponentStyles(tokens) {
  const { colors, typography, shadows, motion, options } = tokens;

  const focusWidth = options.highContrast
    ? WORKSPACE_ACCESSIBILITY.focus.highContrastWidth
    : WORKSPACE_ACCESSIBILITY.focus.width;

  const borderWidth = options.highContrast ? 2 : 1;

  const compact = options.density === "compact";

  const focusStyle = {
    outline: `${focusWidth}px solid ${colors.interaction.focus}`,
    outlineOffset: WORKSPACE_ACCESSIBILITY.focus.offset,
    boxShadow: shadows.focus,
  };

  const reducedMotionStyle = {
    "@media (prefers-reduced-motion: reduce)": {
      transition: "none",
      animation: "none",
      scrollBehavior: "auto",
    },
  };

  const forcedColorsStyle = {
    "@media (forced-colors: active)": {
      color: "CanvasText",
      backgroundColor: "Canvas",
      borderColor: "CanvasText",
      boxShadow: "none",

      "&:focus-visible, &.Mui-focusVisible": {
        outline: "2px solid Highlight",
        boxShadow: "none",
      },
    },
  };

  return freezeDeep({
    root: {
      display: "flex",
      flexDirection: "column",
      width: "100%",
      height: "100%",
      minWidth: 0,
      minHeight: 0,
      overflow: "hidden",
      backgroundColor: colors.application.background,
      color: colors.text.primary,
      fontFamily: typography.fontFamily,
      ...reducedMotionStyle,
    },

    viewport: {
      position: "relative",
      flex: "1 1 auto",
      minWidth: 0,
      minHeight: 0,
      overflow: "hidden",

      backgroundColor: colors.viewport.background,

      backgroundImage:
        options.highContrast || options.forcedColors
          ? "none"
          : `linear-gradient(
              180deg,
              ${colors.viewport.backgroundTop},
              ${colors.viewport.backgroundBottom}
            )`,

      isolation: "isolate",
      ...forcedColorsStyle,
    },

    canvas: {
      display: "block",
      width: "100%",
      height: "100%",
      outline: "none",

      "&:focus-visible": focusStyle,
    },

    toolbar: {
      display: "flex",
      alignItems: "center",
      gap: "4px",
      padding: "6px",
      flexShrink: 0,

      backgroundColor: colors.surface.toolbar,

      borderBottom: `${borderWidth}px solid ${colors.surface.divider}`,

      color: colors.text.primary,
      boxShadow: shadows.toolbar,

      ...reducedMotionStyle,
      ...forcedColorsStyle,
    },

    verticalToolbar: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "4px",
      padding: "6px",
      minHeight: 0,
      overflowY: "auto",

      backgroundColor: colors.surface.toolbar,

      borderRight: `${borderWidth}px solid ${colors.surface.divider}`,

      ...forcedColorsStyle,
    },

    toolButton: {
      width: compact ? 32 : 40,
      height: compact ? 32 : 40,
      minWidth: compact ? 32 : 40,
      minHeight: compact ? 32 : 40,

      borderRadius: "6px",
      color: colors.text.secondary,

      border: `${borderWidth}px solid transparent`,

      transition: `${motion.duration.short}ms ${motion.easing.standard}`,

      "&:hover": {
        backgroundColor: colors.interaction.hover,
        color: colors.text.primary,
      },

      "&:active": {
        backgroundColor: colors.interaction.pressed,
      },

      '&[aria-pressed="true"], &[data-selected="true"]': {
        backgroundColor: colors.interaction.selected,
        borderColor: colors.interaction.selectedBorder,
        color: colors.interaction.selectedText,
        boxShadow: shadows.selected,
      },

      "&:focus-visible, &.Mui-focusVisible": focusStyle,

      "&:disabled, &.Mui-disabled": {
        color: colors.interaction.disabled,
        cursor: "not-allowed",
      },

      "@media (pointer: coarse)": {
        minWidth: 48,
        minHeight: 48,
      },

      ...reducedMotionStyle,
      ...forcedColorsStyle,
    },

    panel: {
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      minHeight: 0,
      overflow: "hidden",

      backgroundColor: colors.surface.panel,
      color: colors.text.primary,

      border: `${borderWidth}px solid ${colors.surface.divider}`,

      boxShadow: shadows.panel,

      ...forcedColorsStyle,
    },

    panelHeader: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",

      minHeight: WORKSPACE_PANEL_TOKENS.headerHeight,

      padding: "6px 12px",

      backgroundColor: colors.surface.panelHeader,

      borderBottom: `${borderWidth}px solid ${colors.surface.divider}`,

      ...typography.panelTitle,
    },

    panelContent: {
      flex: "1 1 auto",
      minWidth: 0,
      minHeight: 0,
      overflow: "auto",
      padding: "12px",
    },

    panelFooter: {
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
      gap: "8px",
      padding: "8px 12px",

      backgroundColor: colors.surface.panelFooter,

      borderTop: `${borderWidth}px solid ${colors.surface.divider}`,
    },

    sectionHeader: {
      display: "flex",
      alignItems: "center",
      minHeight: 34,
      gap: "6px",
      color: colors.text.primary,
      ...typography.sectionTitle,
    },

    propertyLabel: {
      color: colors.text.secondary,
      minWidth: 0,
      overflowWrap: "anywhere",
      ...typography.label,
    },

    propertyValue: {
      color: colors.text.primary,
      minWidth: 0,
      ...typography.value,
    },

    numericInput: {
      color: colors.text.primary,
      backgroundColor: colors.surface.input,
      fontVariantNumeric: "tabular-nums",

      "& .MuiInputBase-input": {
        padding: "6px 8px",
        textAlign: "right",
        ...typography.value,
      },

      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: colors.surface.border,
        borderWidth,
      },

      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: colors.text.secondary,
      },

      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: colors.interaction.focus,
        borderWidth: 2,
      },

      "&.Mui-error .MuiOutlinedInput-notchedOutline": {
        borderColor: colors.status.error,
        borderWidth: 2,
      },
    },

    objectTree: {
      display: "flex",
      flexDirection: "column",
      minHeight: 0,
      minWidth: 0,
      overflow: "auto",
      padding: "4px",
      gap: "1px",
    },

    objectTreeRow: {
      display: "flex",
      alignItems: "center",
      minWidth: 0,

      minHeight: compact
        ? WORKSPACE_OBJECT_TREE_TOKENS.compactRowHeight
        : WORKSPACE_OBJECT_TREE_TOKENS.rowHeight,

      padding: "2px 8px",
      gap: "6px",
      borderRadius: "4px",
      borderInlineStart: "3px solid transparent",

      color: colors.text.primary,

      "&:hover": {
        backgroundColor: colors.interaction.hover,
      },

      '&[aria-selected="true"]': {
        backgroundColor: colors.interaction.selected,
        borderInlineStartColor: colors.interaction.selectedBorder,
        color: colors.interaction.selectedText,
        fontWeight: 600,
      },

      "&:focus-visible": focusStyle,

      "@media (pointer: coarse)": {
        minHeight: 44,
      },

      ...forcedColorsStyle,
    },

    objectTreeLabel: {
      flex: "1 1 auto",
      minWidth: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      ...typography.label,
    },

    floatingToolbar: {
      position: "absolute",
      display: "flex",
      alignItems: "center",
      gap: "4px",
      padding: "6px",
      borderRadius: "8px",

      backgroundColor: colors.surface.floating,

      border: `${borderWidth}px solid ${colors.surface.border}`,

      boxShadow: shadows.floatingToolbar,
      zIndex: WORKSPACE_Z_INDEX.floatingToolbar,

      ...forcedColorsStyle,
    },

    commandConsole: {
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      minHeight: 0,
      overflow: "hidden",

      backgroundColor: colors.console.background,
      color: colors.console.foreground,

      borderTop: `${borderWidth}px solid ${colors.console.border}`,

      ...typography.command,
      ...forcedColorsStyle,
    },

    commandOutput: {
      flex: "1 1 auto",
      minHeight: 0,
      overflow: "auto",
      padding: "10px",
      whiteSpace: "pre-wrap",
      overflowWrap: "anywhere",
      fontVariantNumeric: "tabular-nums",
      ...typography.command,
    },

    commandInput: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      minHeight: 36,
      padding: "4px 10px",

      color: colors.console.command,

      borderTop: `${borderWidth}px solid ${colors.console.border}`,

      caretColor: colors.console.caret,

      "&:focus-within": {
        borderTopColor: colors.interaction.focus,
      },

      "@media (pointer: coarse)": {
        minHeight: 44,
      },
    },

    commandPrompt: {
      color: colors.console.prompt,
      flexShrink: 0,
      fontWeight: 600,
      ...typography.command,
    },

    measurementLabel: {
      display: "inline-flex",
      alignItems: "baseline",
      gap: "4px",
      padding: "4px 8px",

      color: colors.measurement.label,
      backgroundColor: colors.measurement.background,

      border: `${borderWidth}px solid ${colors.measurement.border}`,

      borderRadius: "4px",
      boxShadow: shadows.measurementLabel,
      whiteSpace: "nowrap",
      pointerEvents: "none",
      ...typography.measurement,
    },

    measurementValue: {
      color: colors.measurement.value,
      fontVariantNumeric: "tabular-nums",
      fontWeight: 600,
    },

    measurementUnit: {
      color: colors.measurement.unit,
      fontSize: "0.85em",
      fontWeight: 400,
    },

    statusBar: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      minHeight: 30,
      padding: "4px 10px",
      flexShrink: 0,

      backgroundColor: colors.surface.panelFooter,
      color: colors.text.secondary,

      borderTop: `${borderWidth}px solid ${colors.surface.divider}`,

      ...typography.status,
      ...forcedColorsStyle,
    },

    selectionMarquee: {
      position: "absolute",
      pointerEvents: "none",
      backgroundColor: colors.selection.boxFill,

      border: `${borderWidth}px solid ${colors.selection.boxBorder}`,

      zIndex: WORKSPACE_Z_INDEX.selectionOverlay,
    },

    crossingMarquee: {
      position: "absolute",
      pointerEvents: "none",
      backgroundColor: colors.selection.crossingFill,

      border: `${borderWidth}px dashed ${colors.selection.crossingBorder}`,

      zIndex: WORKSPACE_Z_INDEX.selectionOverlay,
    },

    resizeHandle: {
      flexShrink: 0,
      backgroundColor: "transparent",
      touchAction: "none",

      '&:hover, &[data-resizing="true"]': {
        backgroundColor: colors.interaction.selectedBorder,
      },

      "&:focus-visible": focusStyle,
    },

    loadingOverlay: {
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.viewport.loadingOverlay,
      zIndex: WORKSPACE_Z_INDEX.localLoadingOverlay,
    },

    contextLostOverlay: {
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      textAlign: "center",

      backgroundColor: colors.viewport.contextLostOverlay,

      color: colors.text.primary,

      zIndex: WORKSPACE_Z_INDEX.contextLostOverlay,
    },

    scrollbar: {
      scrollbarWidth: "thin",

      scrollbarColor: `${colors.surface.border} transparent`,

      "&::-webkit-scrollbar": {
        width: 8,
        height: 8,
      },

      "&::-webkit-scrollbar-thumb": {
        backgroundColor: colors.surface.border,
        borderRadius: "8px",
      },

      "&::-webkit-scrollbar-track": {
        backgroundColor: "transparent",
      },
    },
  });
}

/* =========================================================
 * Workspace token factory
 * ======================================================= */

export function createWorkspaceTokens(options = {}) {
  const configuration = normalizeWorkspaceOptions(options);

  const designTokens = invokeThemeFactory(
    THEME_FACTORIES.design,
    configuration,
  );

  const typographyConfiguration = invokeThemeFactory(
    THEME_FACTORIES.typography,
    configuration,
  );

  const shadowConfiguration = invokeThemeFactory(
    THEME_FACTORIES.shadows,
    configuration,
  );

  const colors = createWorkspaceColors(configuration, designTokens);

  const typography = createWorkspaceTypography(
    configuration,
    typographyConfiguration,
  );

  const shadows = createWorkspaceShadows(
    configuration,
    shadowConfiguration,
    colors,
  );

  const motion = createWorkspaceMotion(configuration);

  const tokens = {
    metadata: {
      name: WORKSPACE_DESIGN_SYSTEM_NAME,
      version: WORKSPACE_TOKEN_VERSION,
      mode: configuration.mode,
      highContrast: configuration.highContrast,
      reducedMotion: configuration.reducedMotion,
      forcedColors: configuration.forcedColors,
      fontScale: configuration.fontScale,
      density: configuration.density,
    },

    options: configuration,

    colors,
    typography,
    shadows,
    motion,

    coordinateSystem: WORKSPACE_COORDINATE_SYSTEM,
    breakpoints: WORKSPACE_BREAKPOINTS,
    layout: WORKSPACE_LAYOUT,
    spacing: WORKSPACE_SPACING,
    borders: WORKSPACE_BORDERS,
    zIndex: WORKSPACE_Z_INDEX,

    viewport: VIEWPORT_PRESENTATION,
    grid: WORKSPACE_GRID_TOKENS,
    axes: WORKSPACE_AXIS_TOKENS,
    selection: WORKSPACE_SELECTION_TOKENS,
    transform: WORKSPACE_TRANSFORM_TOKENS,
    snapping: WORKSPACE_SNAP_TOKENS,

    toolbar: WORKSPACE_TOOLBAR_TOKENS,
    panel: WORKSPACE_PANEL_TOKENS,
    properties: WORKSPACE_PROPERTY_TOKENS,
    objectTree: WORKSPACE_OBJECT_TREE_TOKENS,
    console: WORKSPACE_CONSOLE_TOKENS,
    measurement: WORKSPACE_MEASUREMENT_TOKENS,
    statusBar: WORKSPACE_STATUS_BAR_TOKENS,

    cursors: WORKSPACE_CURSORS,
    icons: WORKSPACE_ICON_TOKENS,
    accessibility: WORKSPACE_ACCESSIBILITY,

    integration: getWorkspaceIntegrationStatus(),
  };

  return freezeDeep({
    ...tokens,
    styles: createWorkspaceComponentStyles(tokens),
  });
}

/* =========================================================
 * Workspace token cache
 * ======================================================= */

const workspaceTokenCache = new Map();

const MAXIMUM_CACHE_ENTRIES = 32;

function createWorkspaceCacheKey(options) {
  return JSON.stringify([
    options.mode,
    options.requestedMode,
    options.systemMode,
    options.highContrast,
    options.reducedMotion,
    options.forcedColors,
    options.fontScale,
    options.density,
  ]);
}

export function getWorkspaceTokens(options = {}) {
  const normalized = normalizeWorkspaceOptions(options);

  const key = createWorkspaceCacheKey(normalized);

  if (workspaceTokenCache.has(key)) {
    const cached = workspaceTokenCache.get(key);

    workspaceTokenCache.delete(key);
    workspaceTokenCache.set(key, cached);

    return cached;
  }

  const tokens = createWorkspaceTokens({
    ...normalized,
    mode: normalized.requestedMode,
  });

  if (workspaceTokenCache.size >= MAXIMUM_CACHE_ENTRIES) {
    const oldestKey = workspaceTokenCache.keys().next().value;

    workspaceTokenCache.delete(oldestKey);
  }

  workspaceTokenCache.set(key, tokens);

  return tokens;
}

export function clearWorkspaceTokenCache() {
  workspaceTokenCache.clear();
}

/* =========================================================
 * Theme-specific workspace tokens
 * ======================================================= */

export function getLightWorkspaceTokens(options = {}) {
  return getWorkspaceTokens({
    ...options,
    mode: "light",
  });
}

export function getDarkWorkspaceTokens(options = {}) {
  return getWorkspaceTokens({
    ...options,
    mode: "dark",
  });
}

export function getHighContrastWorkspaceTokens(options = {}) {
  return getWorkspaceTokens({
    ...options,
    highContrast: true,
  });
}

export function getWorkspaceTokensFromTheme(theme) {
  const metadata = theme?.jewelcad?.metadata ?? {};

  return getWorkspaceTokens({
    mode: theme?.palette?.mode,

    highContrast: metadata.highContrast === true,

    reducedMotion: metadata.reducedMotion === true,

    forcedColors: metadata.forcedColors === true,

    fontScale: metadata.fontScale,

    density: metadata.density,
  });
}

/* =========================================================
 * Existing component override integration
 *
 * Existing overrides are resolved independently so that
 * workspace token generation does not mutate them.
 *
 * The application's theme composition step must merge
 * these overrides into the active MUI theme.
 * ======================================================= */

export function getWorkspaceComponentOverrides(options = {}) {
  const configuration = normalizeWorkspaceOptions(options);

  const existing = invokeThemeFactory(
    THEME_FACTORIES.components,
    configuration,
  );

  if (!existing) {
    return Object.freeze({});
  }

  return freezeDeep(cloneConfiguration(existing.components ?? existing));
}

/* =========================================================
 * Workspace style accessors
 * ======================================================= */

export function getWorkspaceStyles(options = {}) {
  return getWorkspaceTokens(options).styles;
}

export function getWorkspaceStyle(name, options = {}) {
  const styles = getWorkspaceStyles(options);

  return Object.hasOwn(styles, name) ? styles[name] : Object.freeze({});
}

export function getWorkspaceViewportColors(options = {}) {
  return getWorkspaceTokens(options).colors.viewport;
}

export function getWorkspaceGridColors(options = {}) {
  return getWorkspaceTokens(options).colors.grid;
}

export function getWorkspaceAxisColors(options = {}) {
  return getWorkspaceTokens(options).colors.axes;
}

export function getWorkspaceSelectionColors(options = {}) {
  return getWorkspaceTokens(options).colors.selection;
}

export function getWorkspaceMeasurementColors(options = {}) {
  return getWorkspaceTokens(options).colors.measurement;
}

export function getWorkspaceConsoleColors(options = {}) {
  return getWorkspaceTokens(options).colors.console;
}

/* =========================================================
 * Safe axis color lookup
 * ======================================================= */

export function getWorkspaceAxisColor(axis, options = {}) {
  const colors = getWorkspaceAxisColors(options);

  const normalized = typeof axis === "string" ? axis.toLowerCase() : "";

  if (["x", "y", "z"].includes(normalized)) {
    return colors[normalized];
  }

  return colors.origin;
}

/* =========================================================
 * Console severity color lookup
 * ======================================================= */

export function getConsoleSeverityColor(severity, options = {}) {
  const colors = getWorkspaceConsoleColors(options);

  const allowed = [
    "success",
    "warning",
    "error",
    "info",
    "command",
    "output",
    "timestamp",
  ];

  return allowed.includes(severity) ? colors[severity] : colors.foreground;
}

/* =========================================================
 * Geometry presentation adapter
 *
 * Renderer-neutral values for future Three.js components.
 *
 * Screen-space widths may require Line2 or custom shaders;
 * standard WebGL lineWidth is not reliable across GPUs.
 * ======================================================= */

export function getWorkspaceRendererTokens(options = {}) {
  const tokens = getWorkspaceTokens(options);

  return freezeDeep({
    background: tokens.colors.viewport.background,

    grid: {
      minorColor: tokens.colors.grid.minor,
      majorColor: tokens.colors.grid.major,
      originColor: tokens.colors.grid.origin,

      minorOpacity: tokens.colors.grid.minorOpacity,
      majorOpacity: tokens.colors.grid.majorOpacity,

      plane: tokens.coordinateSystem.groundPlane,
    },

    axes: {
      x: tokens.colors.axes.x,
      y: tokens.colors.axes.y,
      z: tokens.colors.axes.z,
    },

    geometry: {
      ...tokens.colors.geometry,

      opacity: tokens.viewport.geometryOpacity,
    },

    selection: {
      ...tokens.colors.selection,

      outlineWidth: tokens.options.highContrast
        ? tokens.selection.highContrastOutlineWidth
        : tokens.selection.outlineWidth,

      faceOpacity: tokens.selection.faceOpacity,
      vertexSize: tokens.selection.selectedVertexSize,
    },

    transform: {
      ...tokens.colors.transform,
      ...tokens.transform,
    },

    snapping: {
      colors: tokens.colors.snapping,
      ...tokens.snapping,
    },

    measurement: {
      colors: tokens.colors.measurement,
      ...tokens.measurement,
    },

    coordinateSystem: tokens.coordinateSystem,

    reducedMotion: tokens.options.reducedMotion,

    highContrast: tokens.options.highContrast,

    nativeCadVerified: false,
  });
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

function appendColorVariables(target, source, prefix) {
  for (const [key, value] of Object.entries(source)) {
    const name = `${prefix}-${toKebabCase(key)}`;

    if (value && typeof value === "object" && !Array.isArray(value)) {
      appendColorVariables(target, value, name);
    } else if (typeof value === "string" || typeof value === "number") {
      target[name] = String(value);
    }
  }
}

export function createWorkspaceCssVariables(options = {}) {
  const tokens = getWorkspaceTokens(options);

  const variables = {};

  appendColorVariables(variables, tokens.colors, "--jc-workspace");

  for (const [key, value] of Object.entries(tokens.spacing)) {
    variables[`--jc-workspace-spacing-${toKebabCase(key)}`] = `${value}px`;
  }

  for (const [key, value] of Object.entries(tokens.borders.radius)) {
    variables[`--jc-workspace-radius-${toKebabCase(key)}`] = `${value}px`;
  }

  for (const [key, value] of Object.entries(tokens.zIndex)) {
    variables[`--jc-workspace-z-${toKebabCase(key)}`] = String(value);
  }

  for (const [key, value] of Object.entries(tokens.layout.desktop)) {
    if (typeof value === "number") {
      variables[`--jc-workspace-layout-${toKebabCase(key)}`] = `${value}px`;
    }
  }

  for (const [key, value] of Object.entries(tokens.motion.duration)) {
    variables[`--jc-workspace-duration-${toKebabCase(key)}`] = `${value}ms`;
  }

  for (const [key, value] of Object.entries(tokens.shadows)) {
    variables[`--jc-workspace-shadow-${toKebabCase(key)}`] = String(value);
  }

  variables["--jc-workspace-font-scale"] = String(tokens.options.fontScale);

  variables["--jc-workspace-font-family"] = tokens.typography.fontFamily;

  variables["--jc-workspace-console-font-family"] =
    tokens.typography.command.fontFamily;

  variables["--jc-workspace-focus-width"] = tokens.options.highContrast
    ? "3px"
    : "2px";

  return freezeDeep(variables);
}

/* =========================================================
 * Color contrast utilities
 *
 * Supports opaque hexadecimal colors.
 * Alpha compositing and rendered browser contrast require
 * separate integration and accessibility tests.
 * ======================================================= */

function parseHexColor(color) {
  if (typeof color !== "string" || !/^#[0-9a-f]{6}$/i.test(color)) {
    return null;
  }

  return [
    Number.parseInt(color.slice(1, 3), 16),
    Number.parseInt(color.slice(3, 5), 16),
    Number.parseInt(color.slice(5, 7), 16),
  ];
}

function linearizeColorChannel(channel) {
  const normalized = channel / 255;

  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

export function getRelativeLuminance(color) {
  const rgb = parseHexColor(color);

  if (!rgb) {
    return null;
  }

  const [red, green, blue] = rgb.map(linearizeColorChannel);

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function getWorkspaceContrastRatio(foreground, background) {
  const first = getRelativeLuminance(foreground);

  const second = getRelativeLuminance(background);

  if (first === null || second === null) {
    return null;
  }

  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export function validateWorkspaceContrast(options = {}) {
  const tokens = getWorkspaceTokens(options);

  const { colors } = tokens;

  const pairs = [
    ["Panel primary text", colors.text.primary, colors.surface.panel, 4.5],

    ["Panel secondary text", colors.text.secondary, colors.surface.panel, 4.5],

    ["Console output", colors.console.output, colors.console.background, 4.5],

    ["Console prompt", colors.console.prompt, colors.console.background, 4.5],

    ["Console error", colors.console.error, colors.console.background, 4.5],

    [
      "Measurement value",
      colors.measurement.value,
      colors.measurement.background,
      4.5,
    ],

    [
      "Measurement unit",
      colors.measurement.unit,
      colors.measurement.background,
      4.5,
    ],

    ["Focus indicator", colors.interaction.focus, colors.surface.panel, 3],

    ["Viewport X axis", colors.axes.x, colors.viewport.background, 3],

    ["Viewport Y axis", colors.axes.y, colors.viewport.background, 3],

    ["Viewport Z axis", colors.axes.z, colors.viewport.background, 3],

    [
      "Selection outline",
      colors.selection.outline,
      colors.viewport.background,
      3,
    ],
  ];

  const checks = pairs.map(([name, foreground, background, minimum]) => {
    const ratio = getWorkspaceContrastRatio(foreground, background);

    return {
      name,
      foreground,
      background,
      minimum,

      ratio: ratio === null ? null : Number(ratio.toFixed(2)),

      passed: ratio !== null && ratio >= minimum,
    };
  });

  return freezeDeep({
    mode: tokens.options.mode,
    passed: checks.every((check) => check.passed),
    checks,
    browserContrastVerified: false,
    accessibilityCertified: false,
  });
}

/* =========================================================
 * Configuration validation
 * ======================================================= */

export function validateWorkspaceTokens(options = {}) {
  const tokens = getWorkspaceTokens(options);

  const errors = [];
  const warnings = [];

  if (!Object.isFrozen(tokens)) {
    errors.push("Workspace tokens must be immutable.");
  }

  if (!Object.isFrozen(tokens.colors)) {
    errors.push("Workspace colors must be immutable.");
  }

  if (!Object.isFrozen(tokens.styles)) {
    errors.push("Workspace styles must be immutable.");
  }

  if (!["light", "dark"].includes(tokens.metadata.mode)) {
    errors.push("Invalid workspace theme mode.");
  }

  if (tokens.coordinateSystem.upAxis !== "Z") {
    errors.push("Workspace up-axis must be Z.");
  }

  if (tokens.coordinateSystem.groundPlane !== "XY") {
    errors.push("Workspace ground plane must be XY.");
  }

  if (appConfig.camera?.upAxis && appConfig.camera.upAxis !== "Z") {
    errors.push("Phase 1 camera configuration conflicts with Z-up.");
  }

  if (appConfig.grid?.plane && appConfig.grid.plane !== "XY") {
    errors.push("Phase 1 grid configuration conflicts with XY plane.");
  }

  const requiredGroups = [
    "viewport",
    "surface",
    "text",
    "grid",
    "axes",
    "geometry",
    "selection",
    "transform",
    "snapping",
    "measurement",
    "interaction",
    "status",
    "console",
    "jewellery",
  ];

  for (const group of requiredGroups) {
    if (!tokens.colors[group]) {
      errors.push(`Missing workspace color group: ${group}`);
    }
  }

  const desktop = tokens.layout.desktop;

  if (
    desktop.rightPanelWidth < desktop.rightPanelMinimumWidth ||
    desktop.rightPanelWidth > desktop.rightPanelMaximumWidth
  ) {
    errors.push("Default properties panel width is outside its bounds.");
  }

  if (
    desktop.bottomPanelHeight < desktop.bottomPanelMinimumHeight ||
    desktop.bottomPanelHeight > desktop.bottomPanelMaximumHeight
  ) {
    errors.push("Default console height is outside its bounds.");
  }

  if (
    tokens.toolbar.mobile.buttonSize < tokens.accessibility.minimumTouchTarget
  ) {
    errors.push("Mobile toolbar touch target is too small.");
  }

  if (tokens.options.reducedMotion) {
    const nonzeroDurations = Object.values(tokens.motion.duration).some(
      (duration) => duration !== 0,
    );

    if (nonzeroDurations) {
      errors.push("Reduced motion requires zero presentation durations.");
    }
  }

  for (const [name, integration] of Object.entries(tokens.integration)) {
    if (!integration.available) {
      errors.push(`Missing compatible ${name} theme factory.`);
    }
  }

  const contrast = validateWorkspaceContrast(options);

  for (const check of contrast.checks) {
    if (!check.passed) {
      errors.push(`Contrast check failed: ${check.name}`);
    }
  }

  warnings.push(
    "Browser rendering, keyboard interaction, WebGL appearance and responsive layouts require integration tests.",
  );

  warnings.push(
    "Workspace tokens do not establish CAD operation readiness or manufacturing certification.",
  );

  return freezeDeep({
    valid: errors.length === 0,
    mode: tokens.metadata.mode,
    errors,
    warnings,
    contrast,
    integration: tokens.integration,
    nativeCadVerified: false,
    browserRenderingVerified: false,
    accessibilityCertified: false,
  });
}

/* =========================================================
 * Workspace self-checks
 * ======================================================= */

export function runWorkspaceTokenSelfChecks() {
  const light = getLightWorkspaceTokens();
  const dark = getDarkWorkspaceTokens();

  const reduced = getWorkspaceTokens({
    mode: "dark",
    reducedMotion: true,
  });

  const highContrast = getWorkspaceTokens({
    mode: "dark",
    highContrast: true,
  });

  const compact = getWorkspaceTokens({
    mode: "dark",
    density: "compact",
  });

  const checks = [
    {
      name: "Light workspace configuration",
      passed: light.metadata.mode === "light",
    },

    {
      name: "Dark workspace configuration",
      passed: dark.metadata.mode === "dark",
    },

    {
      name: "Distinct viewport palettes",
      passed:
        light.colors.viewport.background !== dark.colors.viewport.background,
    },

    {
      name: "System mode resolves light",
      passed: resolveWorkspaceThemeMode("system", "light") === "light",
    },

    {
      name: "System mode resolves dark",
      passed: resolveWorkspaceThemeMode("system", "dark") === "dark",
    },

    {
      name: "Immutable workspace configuration",
      passed: Object.isFrozen(dark),
    },

    {
      name: "Immutable nested color tokens",
      passed: Object.isFrozen(dark.colors.selection),
    },

    {
      name: "Immutable nested styles",
      passed: Object.isFrozen(dark.styles.toolButton),
    },

    {
      name: "Cached workspace configuration",
      passed: getDarkWorkspaceTokens() === dark,
    },

    {
      name: "Z-up coordinate convention",
      passed: dark.coordinateSystem.upAxis === "Z",
    },

    {
      name: "XY ground plane",
      passed: dark.coordinateSystem.groundPlane === "XY",
    },

    {
      name: "Mobile responsive layout",
      passed: getWorkspaceLayout(375) === WORKSPACE_LAYOUT.mobile,
    },

    {
      name: "Tablet responsive layout",
      passed: getWorkspaceLayout(768) === WORKSPACE_LAYOUT.tablet,
    },

    {
      name: "Desktop responsive layout",
      passed: getWorkspaceLayout(1440) === WORKSPACE_LAYOUT.desktop,
    },

    {
      name: "Mobile touch target",
      passed: dark.toolbar.mobile.buttonSize >= 44,
    },

    {
      name: "Reduced motion durations",
      passed: Object.values(reduced.motion.duration).every(
        (duration) => duration === 0,
      ),
    },

    {
      name: "Reduced motion animations",
      passed: Object.values(reduced.motion.animations).every(
        (enabled) => enabled === false,
      ),
    },

    {
      name: "High contrast disables decorative shadows",
      passed: highContrast.shadows.floatingToolbar === "none",
    },

    {
      name: "Compact toolbar dimensions",
      passed: compact.styles.toolButton.width < dark.styles.toolButton.width,
    },

    {
      name: "Minimum font scale enforced",
      passed:
        normalizeWorkspaceOptions({
          fontScale: 0.1,
        }).fontScale === 0.85,
    },

    {
      name: "Maximum font scale enforced",
      passed:
        normalizeWorkspaceOptions({
          fontScale: 10,
        }).fontScale === 2,
    },

    {
      name: "Axis color lookup",
      passed:
        getWorkspaceAxisColor("X", {
          mode: "dark",
        }) === dark.colors.axes.x,
    },

    {
      name: "Unknown axis uses origin color",
      passed:
        getWorkspaceAxisColor("invalid", {
          mode: "dark",
        }) === dark.colors.axes.origin,
    },

    {
      name: "Unknown style lookup is safe",
      passed: Object.keys(getWorkspaceStyle("__proto__")).length === 0,
    },

    {
      name: "CSS variable generation",
      passed:
        createWorkspaceCssVariables({
          mode: "dark",
        })["--jc-workspace-viewport-background"] ===
        dark.colors.viewport.background,
    },

    {
      name: "Renderer coordinate convention",
      passed:
        getWorkspaceRendererTokens({
          mode: "dark",
        }).coordinateSystem.upAxis === "Z",
    },

    {
      name: "Black and white contrast ratio",
      passed: getWorkspaceContrastRatio("#000000", "#FFFFFF") === 21,
    },

    {
      name: "Unsupported contrast input is rejected",
      passed: getWorkspaceContrastRatio("transparent", "#FFFFFF") === null,
    },

    {
      name: "Light theme contrast checks",
      passed: validateWorkspaceContrast({
        mode: "light",
      }).passed,
    },

    {
      name: "Dark theme contrast checks",
      passed: validateWorkspaceContrast({
        mode: "dark",
      }).passed,
    },

    {
      name: "Light configuration validation",
      passed: validateWorkspaceTokens({
        mode: "light",
      }).valid,
    },

    {
      name: "Dark configuration validation",
      passed: validateWorkspaceTokens({
        mode: "dark",
      }).valid,
    },
  ];

  const passedCount = checks.filter((check) => check.passed).length;

  return freezeDeep({
    passed: passedCount === checks.length,
    total: checks.length,
    passedCount,
    failedCount: checks.length - passedCount,
    checks,
    nativeCadVerified: false,
    browserRenderingVerified: false,
    accessibilityCertified: false,
  });
}

/* =========================================================
 * Workspace diagnostics
 * ======================================================= */

export function getWorkspaceTokenDiagnostics(options = {}) {
  const tokens = getWorkspaceTokens(options);

  return freezeDeep({
    metadata: tokens.metadata,

    coordinateSystem: tokens.coordinateSystem,

    colorGroups: Object.keys(tokens.colors),

    styleCount: Object.keys(tokens.styles).length,

    cssVariableCount: Object.keys(createWorkspaceCssVariables(options)).length,

    cache: {
      size: workspaceTokenCache.size,
      maximumEntries: MAXIMUM_CACHE_ENTRIES,
    },

    integration: tokens.integration,

    validation: validateWorkspaceTokens(options),

    nativeCadVerified: false,
    manufacturingCertified: false,
    browserRenderingVerified: false,
    accessibilityCertified: false,
  });
}

/* =========================================================
 * Public workspace design system service
 * ======================================================= */

export const workspaceTokenService = Object.freeze({
  name: WORKSPACE_DESIGN_SYSTEM_NAME,
  version: WORKSPACE_TOKEN_VERSION,

  create: createWorkspaceTokens,
  get: getWorkspaceTokens,

  getLight: getLightWorkspaceTokens,
  getDark: getDarkWorkspaceTokens,

  getHighContrast: getHighContrastWorkspaceTokens,

  getFromTheme: getWorkspaceTokensFromTheme,

  getLayout: getWorkspaceLayout,

  getStyles: getWorkspaceStyles,
  getStyle: getWorkspaceStyle,

  getRendererTokens: getWorkspaceRendererTokens,

  getComponentOverrides: getWorkspaceComponentOverrides,

  getViewportColors: getWorkspaceViewportColors,

  getGridColors: getWorkspaceGridColors,

  getAxisColors: getWorkspaceAxisColors,

  getAxisColor: getWorkspaceAxisColor,

  getSelectionColors: getWorkspaceSelectionColors,

  getMeasurementColors: getWorkspaceMeasurementColors,

  getConsoleColors: getWorkspaceConsoleColors,

  getConsoleSeverityColor,

  createCssVariables: createWorkspaceCssVariables,

  getIntegrationStatus: getWorkspaceIntegrationStatus,

  validate: validateWorkspaceTokens,

  validateContrast: validateWorkspaceContrast,

  runSelfChecks: runWorkspaceTokenSelfChecks,

  diagnostics: getWorkspaceTokenDiagnostics,

  clearCache: clearWorkspaceTokenCache,
});

export default workspaceTokenService;


// web/src/features/cad/theme/workspaceTokens.js

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.1.7
 *
 * Centralized CAD workspace design tokens.
 *
 * Integration contract:
 * - Consumes the existing Material UI theme.
 * - Does not create a separate Material UI theme.
 * - Supports light and dark modes.
 * - Contains only serializable design tokens.
 * - Does not instantiate Three.js resources.
 *
 * Assumptions:
 * - The existing application uses Material UI ThemeProvider.
 * - The existing theme exposes standard MUI palette,
 *   typography, spacing, shape and breakpoint properties.
 * - The proposed file path and local theme contracts
 *   remain unverified.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

import {
  alpha,
  darken,
  lighten,
  getContrastRatio,
} from '@mui/material/styles';

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_TOKEN_VERSION = '1.0.0';

export const WORKSPACE_THEME_MODES = Object.freeze({
  LIGHT: 'light',
  DARK: 'dark',
});

export const WORKSPACE_COORDINATE_SYSTEM =
  Object.freeze({
    handedness: 'right',
    upAxis: 'Y',
    lengthUnit: 'mm',
    rotationUnit: 'rad',
  });

const DEFAULT_FONT_FAMILY =
  '"Inter", "Roboto", "Helvetica", "Arial", sans-serif';

const DEFAULT_MONOSPACE_FONT =
  '"JetBrains Mono", "Fira Code", "Consolas", monospace';

const EMPTY_OPTIONS = Object.freeze({});

// ============================================================
// 2. IMMUTABLE TOKEN UTILITIES
// ============================================================

const isPlainObject = (value) => {
  if (
    value === null ||
    typeof value !== 'object'
  ) {
    return false;
  }

  const prototype =
    Object.getPrototypeOf(value);

  return (
    prototype === Object.prototype ||
    prototype === null
  );
};

const deepFreeze = (value) => {
  if (
    !value ||
    typeof value !== 'object' ||
    Object.isFrozen(value)
  ) {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
};

const clamp = (
  value,
  minimum,
  maximum
) =>
  Math.min(
    Math.max(value, minimum),
    maximum
  );

const safeNumber = (
  value,
  fallback,
  minimum = 0,
  maximum = Number.MAX_SAFE_INTEGER
) =>
  typeof value === 'number' &&
  Number.isFinite(value)
    ? clamp(value, minimum, maximum)
    : fallback;

const safeString = (
  value,
  fallback
) =>
  typeof value === 'string' &&
  value.trim().length > 0
    ? value.trim()
    : fallback;

const resolveMode = (
  theme,
  requestedMode
) => {
  if (
    requestedMode ===
      WORKSPACE_THEME_MODES.LIGHT ||
    requestedMode ===
      WORKSPACE_THEME_MODES.DARK
  ) {
    return requestedMode;
  }

  return theme?.palette?.mode === 'dark'
    ? WORKSPACE_THEME_MODES.DARK
    : WORKSPACE_THEME_MODES.LIGHT;
};

// ============================================================
// 3. COLOR UTILITIES
// ============================================================

const normalizeColor = (
  value,
  fallback
) => {
  if (
    typeof value !== 'string' ||
    value.trim().length === 0
  ) {
    return fallback;
  }

  try {
    getContrastRatio(
      value.trim(),
      '#FFFFFF'
    );

    return value.trim();
  } catch {
    return fallback;
  }
};

const safeAlpha = (
  color,
  opacity,
  fallback = 'rgba(0, 0, 0, 0)'
) => {
  try {
    return alpha(
      color,
      clamp(opacity, 0, 1)
    );
  } catch {
    return fallback;
  }
};

const safeLighten = (
  color,
  coefficient,
  fallback = color
) => {
  try {
    return lighten(
      color,
      clamp(coefficient, 0, 1)
    );
  } catch {
    return fallback;
  }
};

const safeDarken = (
  color,
  coefficient,
  fallback = color
) => {
  try {
    return darken(
      color,
      clamp(coefficient, 0, 1)
    );
  } catch {
    return fallback;
  }
};

const safeContrastRatio = (
  foreground,
  background
) => {
  try {
    return getContrastRatio(
      foreground,
      background
    );
  } catch {
    return 0;
  }
};

const resolveContrastText = (
  background,
  preferredColor,
  minimumRatio = 4.5
) => {
  if (
    safeContrastRatio(
      preferredColor,
      background
    ) >= minimumRatio
  ) {
    return preferredColor;
  }

  const whiteRatio =
    safeContrastRatio(
      '#FFFFFF',
      background
    );

  const blackRatio =
    safeContrastRatio(
      '#000000',
      background
    );

  return whiteRatio >= blackRatio
    ? '#FFFFFF'
    : '#000000';
};

// ============================================================
// 4. FALLBACK PALETTES
// ============================================================

export const WORKSPACE_FALLBACK_PALETTES =
  deepFreeze({
    light: {
      primary: '#0C7075',
      primaryLight: '#0F969C',
      primaryDark: '#072E33',

      secondary: '#294D61',

      background: '#F1F7F7',
      paper: '#FFFFFF',

      textPrimary: '#05161A',
      textSecondary: '#5D6B6B',

      divider: '#D5E5E5',

      success: '#16803C',
      warning: '#A65B00',
      error: '#C62828',
      info: '#1565C0',

      viewport: '#E8EEEE',
      viewportSecondary: '#DCE5E5',

      gridMajor: '#879B9E',
      gridMinor: '#B9C9CA',

      objectDefault: '#A6B8BF',
      objectSelected: '#0C7075',
      objectHovered: '#0F969C',
      objectLocked: '#77838A',
      objectInactive: '#B7C2C7',
    },

    dark: {
      primary: '#0F969C',
      primaryLight: '#6DA5C0',
      primaryDark: '#0C7075',

      secondary: '#6DA5C0',

      background: '#05161A',
      paper: '#072E33',

      textPrimary: '#F1F7F7',
      textSecondary: '#BDD7D8',

      divider: '#294D61',

      success: '#66BB6A',
      warning: '#FFB74D',
      error: '#EF5350',
      info: '#64B5F6',

      viewport: '#10191D',
      viewportSecondary: '#17272D',

      gridMajor: '#526970',
      gridMinor: '#304249',

      objectDefault: '#B6C5CC',
      objectSelected: '#20BFC5',
      objectHovered: '#6DA5C0',
      objectLocked: '#66777F',
      objectInactive: '#53656C',
    },
  });

// ============================================================
// 5. SHARED CAD SEMANTIC COLORS
// ============================================================

export const WORKSPACE_AXIS_COLORS =
  deepFreeze({
    light: {
      x: '#C62828',
      y: '#16803C',
      z: '#1565C0',
    },

    dark: {
      x: '#FF5252',
      y: '#69F078',
      z: '#64B5F6',
    },
  });

export const WORKSPACE_MATERIAL_PRESETS =
  deepFreeze({
    default: {
      color: '#B6C5CC',
      metalness: 0.35,
      roughness: 0.42,
      opacity: 1,
      transparent: false,
    },

    gold: {
      color: '#D4AF37',
      metalness: 0.92,
      roughness: 0.25,
      opacity: 1,
      transparent: false,
    },

    roseGold: {
      color: '#B76E79',
      metalness: 0.88,
      roughness: 0.28,
      opacity: 1,
      transparent: false,
    },

    silver: {
      color: '#C0C0C0',
      metalness: 0.9,
      roughness: 0.24,
      opacity: 1,
      transparent: false,
    },

    platinum: {
      color: '#E5E4E2',
      metalness: 0.92,
      roughness: 0.2,
      opacity: 1,
      transparent: false,
    },

    gemstonePreview: {
      color: '#C6E8FF',
      metalness: 0,
      roughness: 0.12,
      opacity: 0.72,
      transparent: true,
    },
  });

// ============================================================
// 6. WORKSPACE DIMENSION TOKENS
// ============================================================

export const WORKSPACE_DIMENSIONS =
  deepFreeze({
    header: {
      height: 56,
      compactHeight: 48,
    },

    toolbar: {
      height: 48,
      compactHeight: 44,
      verticalWidth: 48,
      buttonSize: 36,
      compactButtonSize: 32,
      iconSize: 20,
      compactIconSize: 18,
      gap: 4,
    },

    objectExplorer: {
      defaultWidth: 260,
      minimumWidth: 200,
      maximumWidth: 420,
      collapsedWidth: 48,
    },

    propertiesPanel: {
      defaultWidth: 300,
      minimumWidth: 240,
      maximumWidth: 480,
      collapsedWidth: 48,
    },

    layersPanel: {
      defaultHeight: 220,
      minimumHeight: 120,
      maximumHeight: 480,
    },

    panel: {
      headerHeight: 40,
      footerHeight: 36,
      sectionGap: 12,
      contentPadding: 12,
      resizeHandleWidth: 6,
    },

    statusBar: {
      height: 28,
      compactHeight: 32,
      iconSize: 14,
      itemGap: 12,
    },

    viewport: {
      minimumWidth: 280,
      minimumHeight: 240,
      overlayPadding: 12,
      orientationCubeSize: 84,
      compactOrientationCubeSize: 64,
    },

    tree: {
      rowHeight: 32,
      compactRowHeight: 28,
      indentSize: 16,
      iconSize: 18,
    },

    input: {
      height: 34,
      compactHeight: 30,
      minimumWidth: 64,
      labelWidth: 88,
    },

    touch: {
      minimumTargetSize: 44,
    },

    dialog: {
      smallWidth: 360,
      mediumWidth: 560,
      largeWidth: 800,
    },
  });

// ============================================================
// 7. BASE SPACING AND TYPOGRAPHY
// ============================================================

const resolveSpacing = (theme) => {
  const spacing = (factor) => {
    if (
      typeof theme?.spacing === 'function'
    ) {
      try {
        const result = theme.spacing(factor);

        if (
          typeof result === 'string' ||
          (
            typeof result === 'number' &&
            Number.isFinite(result)
          )
        ) {
          return result;
        }
      } catch {
        // Fall back to standard MUI spacing.
      }
    }

    return `${factor * 8}px`;
  };

  return {
    none: 0,
    xxs: spacing(0.25),
    xs: spacing(0.5),
    sm: spacing(1),
    md: spacing(1.5),
    lg: spacing(2),
    xl: spacing(3),
    xxl: spacing(4),
  };
};

const resolveTypography = (theme) => {
  const typography =
    theme?.typography ?? {};

  return {
    fontFamily: safeString(
      typography.fontFamily,
      DEFAULT_FONT_FAMILY
    ),

    monospaceFontFamily:
      DEFAULT_MONOSPACE_FONT,

    fontSize: {
      caption: 10,
      small: 11,
      body: 12,
      label: 12,
      button: 12,
      heading: 14,
      title: 16,
      numeric: 12,
    },

    fontWeight: {
      regular: safeNumber(
        typography.fontWeightRegular,
        400,
        100,
        900
      ),

      medium: safeNumber(
        typography.fontWeightMedium,
        500,
        100,
        900
      ),

      bold: safeNumber(
        typography.fontWeightBold,
        700,
        100,
        900
      ),
    },

    lineHeight: {
      compact: 1.2,
      normal: 1.5,
      relaxed: 1.7,
    },

    numeric: {
      fontFamily: DEFAULT_MONOSPACE_FONT,
      fontVariantNumeric: 'tabular-nums',
      fontFeatureSettings: '"tnum"',
    },
  };
};

// ============================================================
// 8. MATERIAL UI PALETTE RESOLUTION
// ============================================================

const resolvePalette = (
  theme,
  mode
) => {
  const fallback =
    WORKSPACE_FALLBACK_PALETTES[mode];

  // Do not mix light-mode global colors into a dark-mode
  // workspace, or vice versa.
  const palette =
    theme?.palette?.mode === mode
      ? theme.palette
      : {};

  return {
    primary: normalizeColor(
      palette.primary?.main,
      fallback.primary
    ),

    primaryLight: normalizeColor(
      palette.primary?.light,
      fallback.primaryLight
    ),

    primaryDark: normalizeColor(
      palette.primary?.dark,
      fallback.primaryDark
    ),

    secondary: normalizeColor(
      palette.secondary?.main,
      fallback.secondary
    ),

    background: normalizeColor(
      palette.background?.default,
      fallback.background
    ),

    paper: normalizeColor(
      palette.background?.paper,
      fallback.paper
    ),

    textPrimary: normalizeColor(
      palette.text?.primary,
      fallback.textPrimary
    ),

    textSecondary: normalizeColor(
      palette.text?.secondary,
      fallback.textSecondary
    ),

    divider: normalizeColor(
      palette.divider,
      fallback.divider
    ),

    success: normalizeColor(
      palette.success?.main,
      fallback.success
    ),

    warning: normalizeColor(
      palette.warning?.main,
      fallback.warning
    ),

    error: normalizeColor(
      palette.error?.main,
      fallback.error
    ),

    info: normalizeColor(
      palette.info?.main,
      fallback.info
    ),

    viewport: fallback.viewport,

    viewportSecondary:
      fallback.viewportSecondary,

    gridMajor: fallback.gridMajor,
    gridMinor: fallback.gridMinor,

    objectDefault: fallback.objectDefault,
    objectSelected: fallback.objectSelected,
    objectHovered: fallback.objectHovered,
    objectLocked: fallback.objectLocked,
    objectInactive: fallback.objectInactive,
  };
};

// ============================================================
// 9. WORKSPACE SURFACE TOKENS
// ============================================================

const createSurfaceTokens = (
  palette,
  mode
) => {
  const dark = mode === 'dark';

  const hover = safeAlpha(
    palette.primary,
    dark ? 0.16 : 0.08
  );

  const selected = safeAlpha(
    palette.primary,
    dark ? 0.24 : 0.14
  );

  return {
    root: {
      background: palette.background,
      color: palette.textPrimary,
    },

    header: {
      background: palette.paper,
      color: palette.textPrimary,
      borderColor: palette.divider,
    },

    toolbar: {
      background: palette.paper,
      color: palette.textPrimary,
      borderColor: palette.divider,

      button: {
        default: 'transparent',
        hover,
        active: selected,
        activeColor: palette.primary,
        disabledOpacity: 0.38,
      },
    },

    sidebar: {
      background: palette.paper,
      color: palette.textPrimary,
      borderColor: palette.divider,
    },

    panel: {
      background: palette.paper,
      color: palette.textPrimary,
      borderColor: palette.divider,

      headerBackground: dark
        ? safeLighten(palette.paper, 0.035)
        : safeDarken(palette.paper, 0.025),

      sectionBackground: dark
        ? safeAlpha('#FFFFFF', 0.025)
        : safeAlpha('#000000', 0.025),

      hoverBackground: hover,
      selectedBackground: selected,
    },

    statusBar: {
      background: palette.paper,
      color: palette.textSecondary,
      borderColor: palette.divider,
      activeColor: palette.primary,
    },

    resizeHandle: {
      default: palette.divider,
      hover: palette.primary,
      active: palette.primaryLight,
    },

    scrollbar: {
      track: 'transparent',

      thumb: safeAlpha(
        palette.textSecondary,
        0.28
      ),

      thumbHover: safeAlpha(
        palette.textSecondary,
        0.48
      ),

      width: 6,
    },

    overlay: {
      background: safeAlpha(
        palette.paper,
        0.94
      ),

      borderColor: palette.divider,

      backdrop: safeAlpha(
        '#000000',
        dark ? 0.65 : 0.4
      ),
    },
  };
};

// ============================================================
// 10. VIEWPORT TOKENS
// ============================================================

const createViewportTokens = (
  palette,
  mode
) => {
  const dark = mode === 'dark';

  return {
    background: palette.viewport,

    secondaryBackground:
      palette.viewportSecondary,

    gradient: {
      enabled: true,
      top: palette.viewportSecondary,
      bottom: palette.viewport,
    },

    borderColor: palette.divider,

    focusBorderColor: palette.primary,

    inactiveOpacity: 0.7,

    cursor: {
      default: 'default',
      select: 'crosshair',
      move: 'move',
      translate: 'move',
      rotate: 'crosshair',
      scale: 'nwse-resize',
      pan: 'grab',
      orbit: 'grab',
      zoom: 'zoom-in',
      dragging: 'grabbing',
      disabled: 'not-allowed',
    },

    lighting: {
      ambientColor: '#FFFFFF',
      ambientIntensity: dark ? 0.65 : 0.8,

      hemisphereSkyColor: '#FFFFFF',

      hemisphereGroundColor: dark
        ? '#28343B'
        : '#AAB8BE',

      hemisphereIntensity: 0.8,

      directionalColor: '#FFFFFF',
      directionalIntensity: 1.8,

      fillColor: '#DCEEFF',
      fillIntensity: 0.65,
    },

    render: {
      antialias: true,
      minimumDevicePixelRatio: 1,
      maximumDevicePixelRatio: 2,
      shadows: false,
      transparentBackground: false,
    },

    overlay: {
      background: safeAlpha(
        palette.paper,
        0.9
      ),

      color: palette.textPrimary,
      borderColor: palette.divider,
    },
  };
};

// ============================================================
// 11. GRID TOKENS
// ============================================================

const createGridTokens = (
  palette,
  mode
) => ({
  major: {
    color: palette.gridMajor,
    opacity: mode === 'dark' ? 0.72 : 0.65,
    lineWidth: 1,
  },

  minor: {
    color: palette.gridMinor,
    opacity: mode === 'dark' ? 0.45 : 0.55,
    lineWidth: 1,
  },

  origin: {
    color: palette.textSecondary,
    opacity: 0.9,
    markerSize: 5,
  },

  labels: {
    color: resolveContrastText(
      palette.viewport,
      palette.textSecondary
    ),

    fontSize: 10,
    opacity: 0.85,
  },

  fade: {
    enabled: true,
    minimumOpacity: 0.05,
    maximumOpacity: 1,
  },
});

// ============================================================
// 12. AXIS TOKENS
// ============================================================

const createAxisTokens = (
  palette,
  mode
) => {
  const colors =
    WORKSPACE_AXIS_COLORS[mode];

  return {
    x: {
      color: colors.x,
      label: 'X',
      direction: [1, 0, 0],
    },

    y: {
      color: colors.y,
      label: 'Y',
      direction: [0, 1, 0],
    },

    z: {
      color: colors.z,
      label: 'Z',
      direction: [0, 0, 1],
    },

    originColor: palette.textSecondary,

    negativeAxisOpacity: 0.4,

    positiveAxisOpacity: 1,

    lineWidth: 1,

    labelFontSize: 12,

    labelFontWeight: 600,

    orientationCube: {
      background: palette.paper,
      color: palette.textPrimary,
      borderColor: palette.divider,
      hoverColor: palette.primaryLight,
      activeColor: palette.primary,

      labels: {
        front: 'FRONT',
        back: 'BACK',
        top: 'TOP',
        bottom: 'BOTTOM',
        left: 'LEFT',
        right: 'RIGHT',
      },
    },
  };
};

// ============================================================
// 13. CONSTRUCTION PLANE TOKENS
// ============================================================

const createConstructionPlaneTokens = (
  palette,
  mode
) => ({
  defaultColor: palette.primary,

  activeColor: palette.primaryLight,

  inactiveColor: palette.textSecondary,

  fillOpacity:
    mode === 'dark' ? 0.1 : 0.08,

  borderOpacity: 0.75,

  inactiveOpacity: 0.3,

  borderWidth: 1,

  labelColor: resolveContrastText(
    palette.viewport,
    palette.textPrimary
  ),

  labelFontSize: 11,

  planes: {
    xy: {
      normal: [0, 0, 1],
      color: WORKSPACE_AXIS_COLORS[mode].z,
    },

    xz: {
      normal: [0, 1, 0],
      color: WORKSPACE_AXIS_COLORS[mode].y,
    },

    yz: {
      normal: [1, 0, 0],
      color: WORKSPACE_AXIS_COLORS[mode].x,
    },
  },
});

// ============================================================
// 14. PREVIEW OBJECT TOKENS
// ============================================================

const createObjectTokens = (
  palette
) => ({
  default: {
    ...WORKSPACE_MATERIAL_PRESETS.default,
    color: palette.objectDefault,
  },

  selected: {
    color: palette.objectSelected,
    outlineColor: palette.primaryLight,
    outlineWidth: 2,
    emissiveColor: palette.objectSelected,
    emissiveIntensity: 0.12,
    opacity: 1,
  },

  hovered: {
    color: palette.objectHovered,
    outlineColor: palette.primaryLight,
    outlineWidth: 1,
    emissiveIntensity: 0.06,
    opacity: 1,
  },

  locked: {
    color: palette.objectLocked,
    opacity: 0.85,
    outlineColor: palette.warning,
    showLockIndicator: true,
  },

  inactive: {
    color: palette.objectInactive,
    opacity: 0.45,
    transparent: true,
  },

  hidden: {
    opacity: 0,
    visible: false,
  },

  wireframe: {
    color: palette.textSecondary,
    opacity: 0.8,
    lineWidth: 1,
  },

  boundingBox: {
    color: palette.primary,
    opacity: 0.8,
    lineWidth: 1,
    dashed: true,
  },

  selectionBox: {
    fill: safeAlpha(
      palette.primary,
      0.12
    ),

    border: palette.primary,
    borderWidth: 1,
  },

  materials: {
    ...WORKSPACE_MATERIAL_PRESETS,
  },
});

// ============================================================
// 15. TRANSFORMATION GIZMO TOKENS
// ============================================================

const createGizmoTokens = (
  palette,
  mode
) => {
  const axis =
    WORKSPACE_AXIS_COLORS[mode];

  return {
    colors: {
      x: axis.x,
      y: axis.y,
      z: axis.z,

      xy: axis.z,
      xz: axis.y,
      yz: axis.x,

      uniform: palette.textPrimary,

      hovered: '#FFD54F',
      active: '#FFB300',

      disabled: palette.textSecondary,
    },

    opacity: {
      default: 0.9,
      hovered: 1,
      active: 1,
      disabled: 0.25,
      plane: 0.3,
    },

    size: {
      default: 1,
      minimum: 0.5,
      maximum: 2,
    },

    translate: {
      arrowLength: 1,
      arrowHeadSize: 0.15,
      planeSize: 0.25,
    },

    rotate: {
      ringRadius: 1,
      ringThickness: 0.035,
      ringSegments: 64,
    },

    scale: {
      handleSize: 0.12,
      centerHandleSize: 0.16,
    },

    labels: {
      color: palette.textPrimary,
      background: palette.paper,
      fontSize: 11,
      fontFamily: DEFAULT_MONOSPACE_FONT,
    },
  };
};

// ============================================================
// 16. OBJECT EXPLORER TOKENS
// ============================================================

const createExplorerTokens = (
  palette,
  mode
) => ({
  row: {
    background: 'transparent',

    hoverBackground: safeAlpha(
      palette.primary,
      0.08
    ),

    selectedBackground: safeAlpha(
      palette.primary,
      mode === 'dark' ? 0.22 : 0.12
    ),

    selectedBorderColor: palette.primary,

    color: palette.textPrimary,

    secondaryColor: palette.textSecondary,

    disabledOpacity: 0.45,

    lockedColor: palette.warning,
  },

  icons: {
    default: palette.textSecondary,
    selected: palette.primary,
    visible: palette.textPrimary,
    hidden: palette.textSecondary,
    locked: palette.warning,
    unlocked: palette.textSecondary,
    group: palette.secondary,
  },

  emptyState: {
    color: palette.textSecondary,
    iconColor: palette.divider,
  },

  connector: {
    color: palette.divider,
    width: 1,
  },
});

// ============================================================
// 17. PROPERTIES PANEL TOKENS
// ============================================================

const createPropertiesTokens = (
  palette,
  mode
) => ({
  label: {
    color: palette.textSecondary,
    fontSize: 11,
  },

  value: {
    color: palette.textPrimary,
    fontSize: 12,
    fontFamily: DEFAULT_MONOSPACE_FONT,
  },

  input: {
    background: mode === 'dark'
      ? safeAlpha('#000000', 0.16)
      : safeAlpha('#000000', 0.025),

    color: palette.textPrimary,

    borderColor: palette.divider,

    hoverBorderColor: palette.textSecondary,

    focusBorderColor: palette.primary,

    errorBorderColor: palette.error,

    disabledOpacity: 0.45,
  },

  axes: {
    x: WORKSPACE_AXIS_COLORS[mode].x,
    y: WORKSPACE_AXIS_COLORS[mode].y,
    z: WORKSPACE_AXIS_COLORS[mode].z,
  },

  section: {
    titleColor: palette.textPrimary,
    borderColor: palette.divider,
    fontSize: 12,
    fontWeight: 600,
  },

  validation: {
    error: palette.error,
    warning: palette.warning,
    success: palette.success,
  },
});

// ============================================================
// 18. SNAPPING VISUAL TOKENS
// ============================================================

const createSnappingTokens = (
  palette
) => ({
  enabledColor: palette.primary,

  disabledColor: palette.textSecondary,

  point: {
    color: palette.primaryLight,
    size: 6,
    opacity: 1,
  },

  guide: {
    color: palette.primary,
    opacity: 0.75,
    dashed: true,
    lineWidth: 1,
  },

  indicator: {
    background: palette.paper,
    color: palette.textPrimary,
    borderColor: palette.primary,
    fontSize: 11,
  },
});

// ============================================================
// 19. RESPONSIVE TOKENS
// ============================================================

const resolveResponsiveTokens = (
  theme
) => {
  const defaults = {
    xs: 0,
    sm: 600,
    md: 900,
    lg: 1200,
    xl: 1536,
  };

  const source =
    theme?.breakpoints?.values ?? {};

  const values = {
    xs: safeNumber(source.xs, defaults.xs),
    sm: safeNumber(source.sm, defaults.sm),
    md: safeNumber(source.md, defaults.md),
    lg: safeNumber(source.lg, defaults.lg),
    xl: safeNumber(source.xl, defaults.xl),
  };

  const ordered =
    values.xs < values.sm &&
    values.sm < values.md &&
    values.md < values.lg &&
    values.lg < values.xl;

  const breakpoints =
    ordered ? values : defaults;

  return {
    breakpoints,

    mobile: {
      maximumWidth: breakpoints.sm - 1,
      toolbarOrientation: 'horizontal',
      objectExplorerMode: 'drawer',
      propertiesPanelMode: 'drawer',
      layersPanelMode: 'drawer',
      compactStatusBar: true,
    },

    tablet: {
      minimumWidth: breakpoints.sm,
      maximumWidth: breakpoints.lg - 1,
      toolbarOrientation: 'vertical',
      objectExplorerMode: 'collapsible',
      propertiesPanelMode: 'drawer',
      layersPanelMode: 'collapsible',
      compactStatusBar: true,
    },

    desktop: {
      minimumWidth: breakpoints.lg,
      toolbarOrientation: 'vertical',
      objectExplorerMode: 'docked',
      propertiesPanelMode: 'docked',
      layersPanelMode: 'docked',
      compactStatusBar: false,
    },
  };
};

// ============================================================
// 20. BORDER RADIUS TOKENS
// ============================================================

const resolveRadiusTokens = (
  theme
) => {
  const base = safeNumber(
    theme?.shape?.borderRadius,
    4,
    0,
    24
  );

  return {
    none: 0,
    small: base,
    medium: base * 1.5,
    large: base * 2,
    extraLarge: base * 3,
    round: 9999,
  };
};

// ============================================================
// 21. SHADOW TOKENS
// ============================================================

const resolveShadowTokens = (
  theme,
  mode
) => {
  const shadows =
    Array.isArray(theme?.shadows)
      ? theme.shadows
      : [];

  const dark = mode === 'dark';

  return {
    none: 'none',

    toolbar: safeString(
      shadows[1],
      dark
        ? '0 1px 4px rgba(0,0,0,0.35)'
        : '0 1px 4px rgba(0,0,0,0.08)'
    ),

    panel: safeString(
      shadows[2],
      dark
        ? '0 2px 8px rgba(0,0,0,0.4)'
        : '0 2px 8px rgba(0,0,0,0.1)'
    ),

    floating: safeString(
      shadows[4],
      dark
        ? '0 4px 16px rgba(0,0,0,0.5)'
        : '0 4px 16px rgba(0,0,0,0.14)'
    ),

    dialog: safeString(
      shadows[8],
      dark
        ? '0 8px 32px rgba(0,0,0,0.6)'
        : '0 8px 32px rgba(0,0,0,0.2)'
    ),
  };
};

// ============================================================
// 22. Z-INDEX TOKENS
// ============================================================

const resolveZIndexTokens = (
  theme
) => {
  const source =
    theme?.zIndex ?? {};

  const appBar = safeNumber(
    source.appBar,
    1100,
    100,
    100000
  );

  const drawer = safeNumber(
    source.drawer,
    1200,
    appBar + 1,
    100001
  );

  const modal = safeNumber(
    source.modal,
    1300,
    drawer + 1,
    100002
  );

  const snackbar = safeNumber(
    source.snackbar,
    1400,
    modal + 1,
    100003
  );

  const tooltip = safeNumber(
    source.tooltip,
    1500,
    snackbar + 1,
    100004
  );

  return {
    viewport: 0,
    viewportGrid: 1,
    viewportOverlay: 10,
    orientationCube: 20,
    floatingControls: 30,
    panel: 40,
    toolbar: 50,
    statusBar: 60,
    resizeHandle: 70,

    appBar,
    drawer,
    modal,
    snackbar,
    tooltip,
  };
};

// ============================================================
// 23. TRANSITION TOKENS
// ============================================================

const resolveTransitionTokens = (
  theme,
  reducedMotion
) => {
  const duration =
    theme?.transitions?.duration ?? {};

  const easing =
    theme?.transitions?.easing ?? {};

  const resolveDuration = (
    value,
    fallback
  ) =>
    reducedMotion
      ? 0
      : safeNumber(
          value,
          fallback,
          0,
          2000
        );

  return {
    reducedMotion,

    duration: {
      instant: 0,

      fast: resolveDuration(
        duration.shortest,
        100
      ),

      normal: resolveDuration(
        duration.short,
        200
      ),

      slow: resolveDuration(
        duration.standard,
        300
      ),

      panel: resolveDuration(
        duration.enteringScreen,
        225
      ),

      camera: reducedMotion ? 0 : 250,
    },

    easing: {
      standard: safeString(
        easing.easeInOut,
        'cubic-bezier(0.4, 0, 0.2, 1)'
      ),

      enter: safeString(
        easing.easeOut,
        'cubic-bezier(0, 0, 0.2, 1)'
      ),

      exit: safeString(
        easing.easeIn,
        'cubic-bezier(0.4, 0, 1, 1)'
      ),

      linear: 'linear',
    },
  };
};

// ============================================================
// 24. ACCESSIBILITY TOKENS
// ============================================================

const createAccessibilityTokens = (
  palette,
  reducedMotion
) => ({
  minimumTextContrast: 4.5,

  minimumLargeTextContrast: 3,

  minimumNonTextContrast: 3,

  minimumTouchTarget:
    WORKSPACE_DIMENSIONS.touch.minimumTargetSize,

  focus: {
    color: palette.primary,
    width: 2,
    offset: 2,
    style: 'solid',

    outline: `2px solid ${palette.primary}`,
  },

  reducedMotion,

  selectedState: {
    useColor: true,
    useOutline: true,
    useAccessibleLabel: true,
  },

  lockedState: {
    useColor: true,
    useIcon: true,
    useAccessibleLabel: true,
  },

  disabledOpacity: 0.38,
});

// ============================================================
// 25. STATUS AND FEEDBACK TOKENS
// ============================================================

const createFeedbackTokens = (
  palette
) => {
  const createStatus = (color) => ({
    color,

    background: safeAlpha(
      color,
      0.12
    ),

    borderColor: safeAlpha(
      color,
      0.4
    ),

    contrastText: resolveContrastText(
      color,
      '#FFFFFF'
    ),
  });

  return {
    success: createStatus(
      palette.success
    ),

    warning: createStatus(
      palette.warning
    ),

    error: createStatus(
      palette.error
    ),

    info: createStatus(
      palette.info
    ),

    ready: createStatus(
      palette.success
    ),

    busy: createStatus(
      palette.info
    ),

    unsupported: createStatus(
      palette.warning
    ),

    disabled: {
      color: palette.textSecondary,

      background: safeAlpha(
        palette.textSecondary,
        0.08
      ),
    },
  };
};

// ============================================================
// 26. CENTRAL WORKSPACE TOKEN FACTORY
// ============================================================

export const createWorkspaceTokens = (
  theme,
  options = EMPTY_OPTIONS
) => {
  const normalizedOptions =
    isPlainObject(options)
      ? options
      : EMPTY_OPTIONS;

  const mode = resolveMode(
    theme,
    normalizedOptions.mode
  );

  const reducedMotion =
    normalizedOptions.reducedMotion === true;

  const palette = resolvePalette(
    theme,
    mode
  );

  const tokens = {
    version: WORKSPACE_TOKEN_VERSION,

    mode,

    isDark: mode === 'dark',

    coordinateSystem:
      WORKSPACE_COORDINATE_SYSTEM,

    palette,

    dimensions:
      WORKSPACE_DIMENSIONS,

    spacing:
      resolveSpacing(theme),

    typography:
      resolveTypography(theme),

    radius:
      resolveRadiusTokens(theme),

    shadows:
      resolveShadowTokens(theme, mode),

    zIndex:
      resolveZIndexTokens(theme),

    transitions:
      resolveTransitionTokens(
        theme,
        reducedMotion
      ),

    responsive:
      resolveResponsiveTokens(theme),

    surfaces:
      createSurfaceTokens(
        palette,
        mode
      ),

    viewport:
      createViewportTokens(
        palette,
        mode
      ),

    grid:
      createGridTokens(
        palette,
        mode
      ),

    axes:
      createAxisTokens(
        palette,
        mode
      ),

    constructionPlane:
      createConstructionPlaneTokens(
        palette,
        mode
      ),

    objects:
      createObjectTokens(palette),

    gizmos:
      createGizmoTokens(
        palette,
        mode
      ),

    explorer:
      createExplorerTokens(
        palette,
        mode
      ),

    properties:
      createPropertiesTokens(
        palette,
        mode
      ),

    snapping:
      createSnappingTokens(palette),

    accessibility:
      createAccessibilityTokens(
        palette,
        reducedMotion
      ),

    feedback:
      createFeedbackTokens(palette),
  };

  return deepFreeze(tokens);
};

// ============================================================
// 27. DEFAULT LIGHT AND DARK TOKENS
// ============================================================

export const LIGHT_WORKSPACE_TOKENS =
  createWorkspaceTokens(
    undefined,
    {
      mode: WORKSPACE_THEME_MODES.LIGHT,
    }
  );

export const DARK_WORKSPACE_TOKENS =
  createWorkspaceTokens(
    undefined,
    {
      mode: WORKSPACE_THEME_MODES.DARK,
    }
  );

export const DEFAULT_WORKSPACE_TOKENS =
  LIGHT_WORKSPACE_TOKENS;

// ============================================================
// 28. OPTIMIZED THEME TOKEN CACHE
// ============================================================

let workspaceTokenCache =
  new WeakMap();

const fallbackTokenCache = new Map([
  ['light:false', LIGHT_WORKSPACE_TOKENS],
  ['dark:false', DARK_WORKSPACE_TOKENS],
]);

const createCacheKey = (
  mode,
  reducedMotion
) =>
  `${mode}:${reducedMotion === true}`;

export const resolveWorkspaceTokens = (
  theme,
  options = EMPTY_OPTIONS
) => {
  const normalizedOptions =
    isPlainObject(options)
      ? options
      : EMPTY_OPTIONS;

  const mode = resolveMode(
    theme,
    normalizedOptions.mode
  );

  const reducedMotion =
    normalizedOptions.reducedMotion === true;

  const cacheKey = createCacheKey(
    mode,
    reducedMotion
  );

  if (
    !theme ||
    typeof theme !== 'object'
  ) {
    if (
      !fallbackTokenCache.has(cacheKey)
    ) {
      fallbackTokenCache.set(
        cacheKey,

        createWorkspaceTokens(
          undefined,
          {
            mode,
            reducedMotion,
          }
        )
      );
    }

    return fallbackTokenCache.get(
      cacheKey
    );
  }

  let themeCache =
    workspaceTokenCache.get(theme);

  if (!themeCache) {
    themeCache = new Map();

    workspaceTokenCache.set(
      theme,
      themeCache
    );
  }

  if (!themeCache.has(cacheKey)) {
    themeCache.set(
      cacheKey,

      createWorkspaceTokens(
        theme,
        {
          mode,
          reducedMotion,
        }
      )
    );
  }

  return themeCache.get(cacheKey);
};

export const clearWorkspaceTokenCache = (
  theme
) => {
  if (
    theme &&
    typeof theme === 'object'
  ) {
    return workspaceTokenCache.delete(
      theme
    );
  }

  workspaceTokenCache = new WeakMap();

  fallbackTokenCache.clear();

  fallbackTokenCache.set(
    'light:false',
    LIGHT_WORKSPACE_TOKENS
  );

  fallbackTokenCache.set(
    'dark:false',
    DARK_WORKSPACE_TOKENS
  );

  return true;
};

// ============================================================
// 29. TOKEN PATH ACCESS
// ============================================================

const BLOCKED_PATH_SEGMENTS =
  new Set([
    '__proto__',
    'prototype',
    'constructor',
  ]);

export const getWorkspaceToken = (
  tokens,
  path,
  fallback = undefined
) => {
  if (
    !tokens ||
    typeof path !== 'string' ||
    path.trim().length === 0
  ) {
    return fallback;
  }

  const segments =
    path.split('.');

  let current = tokens;

  for (const segment of segments) {
    if (
      !segment ||
      BLOCKED_PATH_SEGMENTS.has(segment) ||
      current === null ||
      typeof current !== 'object' ||
      !Object.prototype.hasOwnProperty.call(
        current,
        segment
      )
    ) {
      return fallback;
    }

    current = current[segment];
  }

  return current === undefined
    ? fallback
    : current;
};

// ============================================================
// 30. RESPONSIVE LAYOUT RESOLUTION
// ============================================================

export const resolveWorkspaceLayout = (
  tokens,
  viewportWidth
) => {
  const source =
    tokens ?? DEFAULT_WORKSPACE_TOKENS;

  const width = safeNumber(
    viewportWidth,
    1200
  );

  const {
    breakpoints,
    mobile,
    tablet,
    desktop,
  } = source.responsive;

  if (width < breakpoints.sm) {
    return mobile;
  }

  if (width < breakpoints.lg) {
    return tablet;
  }

  return desktop;
};

// ============================================================
// 31. PANEL DIMENSION VALIDATION
// ============================================================

export const resolveWorkspacePanelWidth = (
  panel,
  requestedWidth,
  tokens = DEFAULT_WORKSPACE_TOKENS
) => {
  const supportedPanels = {
    objectExplorer:
      tokens.dimensions.objectExplorer,

    properties:
      tokens.dimensions.propertiesPanel,

    propertiesPanel:
      tokens.dimensions.propertiesPanel,
  };

  if (
    !Object.prototype.hasOwnProperty.call(
      supportedPanels,
      panel
    )
  ) {
    return null;
  }

  const dimensions =
    supportedPanels[panel];

  return safeNumber(
    requestedWidth,
    dimensions.defaultWidth,
    dimensions.minimumWidth,
    dimensions.maximumWidth
  );
};

export const resolveWorkspaceLayersHeight = (
  requestedHeight,
  tokens = DEFAULT_WORKSPACE_TOKENS
) => {
  const dimensions =
    tokens.dimensions.layersPanel;

  return safeNumber(
    requestedHeight,
    dimensions.defaultHeight,
    dimensions.minimumHeight,
    dimensions.maximumHeight
  );
};

// ============================================================
// 32. PREVIEW MATERIAL RESOLUTION
// ============================================================

export const resolveWorkspaceMaterial = (
  materialName = 'default',
  tokens = DEFAULT_WORKSPACE_TOKENS
) => {
  if (materialName === 'default') {
    return tokens.objects.default;
  }

  const materials =
    tokens.objects.materials;

  if (
    typeof materialName !== 'string' ||
    !Object.prototype.hasOwnProperty.call(
      materials,
      materialName
    )
  ) {
    return tokens.objects.default;
  }

  return materials[materialName];
};

// ============================================================
// 33. OBJECT VISUAL STATE RESOLUTION
// ============================================================

export const resolveWorkspaceObjectStyle = (
  state = EMPTY_OPTIONS,
  tokens = DEFAULT_WORKSPACE_TOKENS
) => {
  const objectState =
    isPlainObject(state)
      ? state
      : EMPTY_OPTIONS;

  const base = resolveWorkspaceMaterial(
    objectState.material,
    tokens
  );

  if (objectState.visible === false) {
    return {
      ...base,
      ...tokens.objects.hidden,
      transparent: true,
      visualState: 'hidden',
    };
  }

  if (objectState.locked === true) {
    return {
      ...base,
      ...tokens.objects.locked,
      transparent: true,
      visualState: 'locked',
    };
  }

  if (objectState.selected === true) {
    return {
      ...base,
      ...tokens.objects.selected,
      transparent: false,
      visualState: 'selected',
    };
  }

  if (objectState.hovered === true) {
    return {
      ...base,
      ...tokens.objects.hovered,
      transparent: false,
      visualState: 'hovered',
    };
  }

  if (objectState.inactive === true) {
    return {
      ...base,
      ...tokens.objects.inactive,
      visualState: 'inactive',
    };
  }

  return {
    ...base,
    visualState: 'default',
  };
};

// ============================================================
// 34. MATERIAL UI SX TOKEN FACTORIES
// ============================================================

export const createWorkspaceRootSx = (
  tokens = DEFAULT_WORKSPACE_TOKENS
) => ({
  display: 'flex',
  flexDirection: 'column',
  flex: '1 1 auto',

  width: '100%',
  height: '100%',

  minWidth: 0,
  minHeight: 0,

  overflow: 'hidden',

  position: 'relative',

  backgroundColor:
    tokens.surfaces.root.background,

  color:
    tokens.surfaces.root.color,

  fontFamily:
    tokens.typography.fontFamily,
});

export const createWorkspaceToolbarSx = (
  tokens = DEFAULT_WORKSPACE_TOKENS,
  orientation = 'horizontal'
) => {
  const vertical =
    orientation === 'vertical';

  return {
    display: 'flex',

    flexDirection:
      vertical ? 'column' : 'row',

    alignItems: 'center',

    flexShrink: 0,

    width: vertical
      ? tokens.dimensions.toolbar.verticalWidth
      : '100%',

    height: vertical
      ? '100%'
      : tokens.dimensions.toolbar.height,

    gap: `${tokens.dimensions.toolbar.gap}px`,

    padding: tokens.spacing.xs,

    backgroundColor:
      tokens.surfaces.toolbar.background,

    color:
      tokens.surfaces.toolbar.color,

    borderColor:
      tokens.surfaces.toolbar.borderColor,

    borderStyle: 'solid',

    borderWidth:
      vertical ? '0 1px 0 0' : '0 0 1px 0',

    overflowX:
      vertical ? 'hidden' : 'auto',

    overflowY:
      vertical ? 'auto' : 'hidden',

    zIndex:
      tokens.zIndex.toolbar,
  };
};

export const createWorkspaceToolButtonSx = (
  tokens = DEFAULT_WORKSPACE_TOKENS,
  active = false
) => ({
  width:
    tokens.dimensions.toolbar.buttonSize,

  height:
    tokens.dimensions.toolbar.buttonSize,

  minWidth:
    tokens.dimensions.toolbar.buttonSize,

  flexShrink: 0,

  padding: 0,

  borderRadius:
    `${tokens.radius.small}px`,

  color: active
    ? tokens.surfaces.toolbar.button.activeColor
    : tokens.palette.textSecondary,

  backgroundColor: active
    ? tokens.surfaces.toolbar.button.active
    : tokens.surfaces.toolbar.button.default,

  transition: [
    `background-color ${tokens.transitions.duration.fast}ms`,
    `color ${tokens.transitions.duration.fast}ms`,
  ].join(', '),

  '&:hover': {
    backgroundColor:
      tokens.surfaces.toolbar.button.hover,
  },

  '&.Mui-focusVisible': {
    outline:
      tokens.accessibility.focus.outline,

    outlineOffset:
      tokens.accessibility.focus.offset,
  },

  '&.Mui-disabled': {
    opacity:
      tokens.accessibility.disabledOpacity,
  },

  '& .MuiSvgIcon-root': {
    fontSize:
      tokens.dimensions.toolbar.iconSize,
  },
});

export const createWorkspacePanelSx = (
  tokens = DEFAULT_WORKSPACE_TOKENS,
  side = 'left'
) => ({
  display: 'flex',
  flexDirection: 'column',

  minWidth: 0,
  minHeight: 0,

  flexShrink: 0,

  overflow: 'hidden',

  backgroundColor:
    tokens.surfaces.panel.background,

  color:
    tokens.surfaces.panel.color,

  borderStyle: 'solid',

  borderColor:
    tokens.surfaces.panel.borderColor,

  borderWidth:
    side === 'right'
      ? '0 0 0 1px'
      : side === 'bottom'
        ? '1px 0 0 0'
        : '0 1px 0 0',

  zIndex:
    tokens.zIndex.panel,
});

export const createWorkspacePanelHeaderSx = (
  tokens = DEFAULT_WORKSPACE_TOKENS
) => ({
  display: 'flex',

  alignItems: 'center',

  justifyContent: 'space-between',

  flexShrink: 0,

  height:
    tokens.dimensions.panel.headerHeight,

  paddingInline:
    tokens.spacing.md,

  backgroundColor:
    tokens.surfaces.panel.headerBackground,

  borderBottom:
    `1px solid ${tokens.palette.divider}`,

  fontSize:
    tokens.typography.fontSize.label,

  fontWeight:
    tokens.typography.fontWeight.medium,
});

export const createWorkspaceViewportSx = (
  tokens = DEFAULT_WORKSPACE_TOKENS
) => ({
  position: 'relative',

  display: 'flex',

  flex: '1 1 auto',

  minWidth: 0,

  minHeight:
    tokens.dimensions.viewport.minimumHeight,

  overflow: 'hidden',

  backgroundColor:
    tokens.viewport.background,

  backgroundImage:
    tokens.viewport.gradient.enabled
      ? `linear-gradient(
          180deg,
          ${tokens.viewport.gradient.top},
          ${tokens.viewport.gradient.bottom}
        )`
      : 'none',

  outline: 'none',

  '&:focus-visible': {
    outline:
      tokens.accessibility.focus.outline,

    outlineOffset: -2,
  },

  '& canvas': {
    display: 'block',
    width: '100%',
    height: '100%',
    touchAction: 'none',
  },
});

export const createWorkspaceStatusBarSx = (
  tokens = DEFAULT_WORKSPACE_TOKENS
) => ({
  display: 'flex',

  alignItems: 'center',

  flexShrink: 0,

  height:
    tokens.dimensions.statusBar.height,

  gap:
    `${tokens.dimensions.statusBar.itemGap}px`,

  paddingInline:
    tokens.spacing.md,

  backgroundColor:
    tokens.surfaces.statusBar.background,

  color:
    tokens.surfaces.statusBar.color,

  borderTop:
    `1px solid ${tokens.surfaces.statusBar.borderColor}`,

  fontSize:
    tokens.typography.fontSize.small,

  fontVariantNumeric: 'tabular-nums',

  overflowX: 'auto',
  overflowY: 'hidden',

  whiteSpace: 'nowrap',

  zIndex:
    tokens.zIndex.statusBar,
});

export const createWorkspaceScrollbarSx = (
  tokens = DEFAULT_WORKSPACE_TOKENS
) => ({
  scrollbarWidth: 'thin',

  scrollbarColor:
    `${tokens.surfaces.scrollbar.thumb} transparent`,

  '&::-webkit-scrollbar': {
    width:
      `${tokens.surfaces.scrollbar.width}px`,

    height:
      `${tokens.surfaces.scrollbar.width}px`,
  },

  '&::-webkit-scrollbar-track': {
    background:
      tokens.surfaces.scrollbar.track,
  },

  '&::-webkit-scrollbar-thumb': {
    background:
      tokens.surfaces.scrollbar.thumb,

    borderRadius:
      `${tokens.radius.round}px`,
  },

  '&::-webkit-scrollbar-thumb:hover': {
    background:
      tokens.surfaces.scrollbar.thumbHover,
  },
});

// ============================================================
// 35. TOKEN SERIALIZATION VALIDATION
// ============================================================

const isSerializable = (
  value,
  ancestors = new WeakSet()
) => {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean'
  ) {
    return true;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value);
  }

  if (
    typeof value !== 'object' ||
    (
      !Array.isArray(value) &&
      !isPlainObject(value)
    )
  ) {
    return false;
  }

  if (ancestors.has(value)) {
    return false;
  }

  ancestors.add(value);

  const valid =
    Object.values(value).every(
      (entry) =>
        isSerializable(
          entry,
          ancestors
        )
    );

  ancestors.delete(value);

  return valid;
};

// ============================================================
// 36. WORKSPACE TOKEN VALIDATION
// ============================================================

export const validateWorkspaceTokens = (
  tokens
) => {
  const errors = [];
  const warnings = [];

  if (!isPlainObject(tokens)) {
    return {
      valid: false,
      errors: [
        'Workspace tokens must be a plain object.',
      ],
      warnings,
    };
  }

  const requiredSections = [
    'palette',
    'dimensions',
    'spacing',
    'typography',
    'radius',
    'shadows',
    'zIndex',
    'transitions',
    'responsive',
    'surfaces',
    'viewport',
    'grid',
    'axes',
    'constructionPlane',
    'objects',
    'gizmos',
    'explorer',
    'properties',
    'snapping',
    'accessibility',
    'feedback',
  ];

  for (
    const section of requiredSections
  ) {
    if (!isPlainObject(tokens[section])) {
      errors.push(
        `Missing or invalid token section: ${section}`
      );
    }
  }

  if (
    !Object.values(
      WORKSPACE_THEME_MODES
    ).includes(tokens.mode)
  ) {
    errors.push(
      'Invalid workspace theme mode.'
    );
  }

  if (!isSerializable(tokens)) {
    errors.push(
      'Workspace tokens contain non-serializable values.'
    );
  }

  if (!Object.isFrozen(tokens)) {
    warnings.push(
      'Workspace token root is not immutable.'
    );
  }

  const coordinateSystem =
    tokens.coordinateSystem;

  if (
    coordinateSystem?.handedness !== 'right' ||
    coordinateSystem?.upAxis !== 'Y' ||
    coordinateSystem?.lengthUnit !== 'mm' ||
    coordinateSystem?.rotationUnit !== 'rad'
  ) {
    errors.push(
      'Workspace coordinate system contract is invalid.'
    );
  }

  if (tokens.dimensions) {
    const panels = [
      tokens.dimensions.objectExplorer,
      tokens.dimensions.propertiesPanel,
    ];

    for (const panel of panels) {
      if (
        !panel ||
        !Number.isFinite(panel.minimumWidth) ||
        !Number.isFinite(panel.defaultWidth) ||
        !Number.isFinite(panel.maximumWidth) ||
        panel.minimumWidth >
          panel.defaultWidth ||
        panel.defaultWidth >
          panel.maximumWidth
      ) {
        errors.push(
          'Invalid workspace panel width constraints.'
        );
      }
    }
  }

  if (tokens.zIndex) {
    const {
      appBar,
      drawer,
      modal,
      snackbar,
      tooltip,
    } = tokens.zIndex;

    if (
      !(
        appBar < drawer &&
        drawer < modal &&
        modal < snackbar &&
        snackbar < tooltip
      )
    ) {
      errors.push(
        'Invalid workspace overlay stacking order.'
      );
    }
  }

  if (tokens.palette) {
    const textContrast =
      safeContrastRatio(
        tokens.palette.textPrimary,
        tokens.palette.paper
      );

    if (textContrast < 4.5) {
      warnings.push(
        'Primary text contrast is below 4.5:1.'
      );
    }

    const secondaryContrast =
      safeContrastRatio(
        tokens.palette.textSecondary,
        tokens.palette.paper
      );

    if (secondaryContrast < 4.5) {
      warnings.push(
        'Secondary text contrast is below 4.5:1.'
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
};

// ============================================================
// 37. THEME INTEGRATION DIAGNOSTICS
// ============================================================

export const getWorkspaceThemeDiagnostics = (
  theme,
  options = EMPTY_OPTIONS
) => {
  const tokens =
    resolveWorkspaceTokens(
      theme,
      options
    );

  const validation =
    validateWorkspaceTokens(tokens);

  const warnings = [
    ...validation.warnings,
  ];

  const hasMaterialUITheme =
    Boolean(
      theme?.palette &&
      theme?.typography &&
      typeof theme?.spacing === 'function' &&
      theme?.breakpoints
    );

  if (!hasMaterialUITheme) {
    warnings.push(
      'Standard Material UI theme contract not detected. Fallback tokens are active.'
    );
  }

  if (
    theme?.palette?.mode &&
    theme.palette.mode !== tokens.mode
  ) {
    warnings.push(
      'Requested workspace mode differs from the application theme mode.'
    );
  }

  const contrast = {
    primaryText:
      safeContrastRatio(
        tokens.palette.textPrimary,
        tokens.palette.paper
      ),

    secondaryText:
      safeContrastRatio(
        tokens.palette.textSecondary,
        tokens.palette.paper
      ),

    focusIndicator:
      safeContrastRatio(
        tokens.accessibility.focus.color,
        tokens.palette.paper
      ),

    xAxis:
      safeContrastRatio(
        tokens.axes.x.color,
        tokens.viewport.background
      ),

    yAxis:
      safeContrastRatio(
        tokens.axes.y.color,
        tokens.viewport.background
      ),

    zAxis:
      safeContrastRatio(
        tokens.axes.z.color,
        tokens.viewport.background
      ),
  };

  if (contrast.focusIndicator < 3) {
    warnings.push(
      'Focus indicator contrast requires review.'
    );
  }

  for (
    const axis of [
      'xAxis',
      'yAxis',
      'zAxis',
    ]
  ) {
    if (contrast[axis] < 3) {
      warnings.push(
        `${axis} contrast requires viewport review.`
      );
    }
  }

  return {
    status: !validation.valid
      ? 'invalid'
      : warnings.length > 0
        ? 'warning'
        : 'healthy',

    version:
      WORKSPACE_TOKEN_VERSION,

    mode:
      tokens.mode,

    hasMaterialUITheme,

    usesFallbackPalette:
      !theme?.palette ||
      theme.palette.mode !== tokens.mode,

    immutable:
      Object.isFrozen(tokens),

    serializable:
      isSerializable(tokens),

    reducedMotion:
      tokens.accessibility.reducedMotion,

    coordinateSystem: {
      ...tokens.coordinateSystem,
    },

    contrast,

    tokenSections:
      Object.keys(tokens),

    materialPresets:
      Object.keys(tokens.objects.materials),

    errors:
      validation.errors,

    warnings,

    sourceContractsVerified: false,

    localBuildVerified: false,

    deferredPhase3Steps: 5,

    capabilities: {
      exactCadModelling: false,
      geometryWorkerExecution: false,
      geometryExport: false,
      manufacturingValidation: false,
      projectPersistence: false,
      projectIntegration: false,
      backendIntegration: false,
    },
  };
};

// ============================================================
// 38. PUBLIC DEFAULT EXPORT
// ============================================================

export default resolveWorkspaceTokens;

import { createTheme, responsiveFontSizes } from '@mui/material/styles';

import appConfig from '../config/appConfig.js';

import {
  DESIGN_SYSTEM_NAME,
  DESIGN_SYSTEM_VERSION,
  DEFAULT_THEME_MODE,
  THEME_MODES,
  SUPPORTED_THEME_MODES,
  deepFreeze,
  getPalette,
  getDesignTokens,
  resolveThemeMode,
  normalizeThemeMode,
  getSystemThemeMode,
  createThemeCssVariables,
  withAlpha,
} from './palette.js';

/* =========================================================
   JEWELCAD STUDIO
   CENTRALIZED MATERIAL UI THEME
========================================================= */

export const THEME_VERSION = '1.0.0';

export const THEME_CACHE_MAX_SIZE = 16;

const config = appConfig.theme;

/* =========================================================
   BREAKPOINTS
========================================================= */

export const THEME_BREAKPOINTS = deepFreeze({
  xs: config.breakpoints?.xs ?? 0,
  sm: config.breakpoints?.sm ?? 600,
  md: config.breakpoints?.md ?? 900,
  lg: config.breakpoints?.lg ?? 1200,
  xl: config.breakpoints?.xl ?? 1536,
});

/* =========================================================
   SPACING SYSTEM
========================================================= */

export const SPACING_UNIT = 8;

export const SPACING_TOKENS = deepFreeze({
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
});

/* =========================================================
   BORDER RADIUS
========================================================= */

export const RADIUS_TOKENS = deepFreeze({
  none: 0,
  xs: 2,
  sm: 4,
  md: config.shape?.borderRadius ?? 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  round: 9999,
});

/* =========================================================
   APPLICATION LAYOUT
========================================================= */

export const LAYOUT_TOKENS = deepFreeze({
  sidebar: {
    width: config.layout?.sidebarWidth ?? 260,
    collapsedWidth: config.layout?.sidebarCollapsedWidth ?? 72,
    mobileWidth: 280,
  },

  header: {
    height: config.layout?.headerHeight ?? 64,
    mobileHeight: config.layout?.mobileHeaderHeight ?? 56,
  },

  footer: {
    height: config.layout?.footerHeight ?? 32,
  },

  content: {
    maximumWidth: 1920,
    padding: {
      xs: 12,
      sm: 16,
      md: 24,
      lg: 32,
    },
  },

  workspace: {
    toolbarHeight: config.layout?.workspaceToolbarHeight ?? 48,

    leftToolbarWidth: config.layout?.workspaceLeftToolbarWidth ?? 72,

    rightPanelWidth: config.layout?.workspaceRightPanelWidth ?? 320,

    bottomPanelHeight: config.layout?.workspaceBottomPanelHeight ?? 220,

    minimumViewportWidth: config.layout?.minimumViewportWidth ?? 320,

    statusBarHeight: 28,

    panelHeaderHeight: 40,

    commandBarHeight: 36,

    minimumPanelWidth: 200,

    maximumPanelWidth: 480,

    resizeHandleWidth: 6,

    toolButtonSize: 40,

    compactToolButtonSize: 32,

    viewCubeSize: 88,
  },
});

/* =========================================================
   Z-INDEX SYSTEM
========================================================= */

export const Z_INDEX_TOKENS = deepFreeze({
  viewport: 0,
  viewportGrid: 1,
  viewportGeometry: 2,
  viewportOverlay: 10,
  viewportControls: 20,
  viewportViewCube: 30,
  workspacePanel: 40,
  workspaceToolbar: 50,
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
});

/* =========================================================
   TYPOGRAPHY TOKENS
========================================================= */

export const TYPOGRAPHY_TOKENS = deepFreeze({
  fontFamily: config.typography?.fontFamily ?? '"Inter", "Roboto", "Arial", sans-serif',

  monospaceFontFamily: '"JetBrains Mono", "SFMono-Regular", Consolas, monospace',

  fontSize: config.typography?.fontSize ?? 14,

  fontWeightLight: config.typography?.fontWeightLight ?? 300,

  fontWeightRegular: config.typography?.fontWeightRegular ?? 400,

  fontWeightMedium: config.typography?.fontWeightMedium ?? 500,

  fontWeightSemiBold: 600,

  fontWeightBold: config.typography?.fontWeightBold ?? 700,

  lineHeight: {
    compact: 1.2,
    normal: 1.5,
    relaxed: 1.7,
  },

  letterSpacing: {
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    uppercase: '0.06em',
  },
});

/* =========================================================
   ANIMATION TOKENS
========================================================= */

export const ANIMATION_TOKENS = deepFreeze({
  enabled: config.animations?.enabled !== false,

  respectReducedMotion: config.animations?.respectReducedMotion !== false,

  duration: {
    shortest: config.animations?.duration?.shortest ?? 150,

    shorter: config.animations?.duration?.shorter ?? 200,

    short: 250,

    standard: config.animations?.duration?.standard ?? 300,

    complex: config.animations?.duration?.complex ?? 375,

    enteringScreen: 225,

    leavingScreen: 195,
  },

  easing: {
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
  },
});

/* =========================================================
   ACCESSIBILITY TOKENS
========================================================= */

export const ACCESSIBILITY_TOKENS = deepFreeze({
  focusRingWidth: 2,
  focusRingOffset: 3,

  highContrastFocusRingWidth: 3,

  minimumInteractiveSize: 24,

  recommendedTouchTargetSize: 44,

  minimumFontScale: 0.85,

  maximumFontScale: 1.5,

  defaultFontScale: 1,

  reducedMotionDuration: 0,

  keyboardNavigationEnabled: true,

  colorOnlyStatusIndicatorsAllowed: false,
});

/* =========================================================
   COMPONENT SIZE TOKENS
========================================================= */

export const COMPONENT_SIZE_TOKENS = deepFreeze({
  button: {
    small: 32,
    medium: 40,
    large: 48,
  },

  input: {
    small: 36,
    medium: 44,
  },

  iconButton: {
    small: 28,
    medium: 36,
    large: 44,
  },

  chip: {
    small: 24,
    medium: 30,
  },

  table: {
    headerHeight: 44,
    rowHeight: 48,
    compactRowHeight: 36,
  },

  avatar: {
    small: 28,
    medium: 36,
    large: 48,
  },
});

/* =========================================================
   SYSTEM REDUCED MOTION
========================================================= */

export function getSystemReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function resolveReducedMotion(
  preference = 'system',
  systemPreference = getSystemReducedMotion(),
) {
  if (!ANIMATION_TOKENS.enabled) {
    return true;
  }

  if (preference === true || preference === 'reduce') {
    return true;
  }

  if (ANIMATION_TOKENS.respectReducedMotion && systemPreference) {
    return true;
  }

  return false;
}

export function subscribeToReducedMotion(listener, { emitInitial = true } = {}) {
  if (typeof listener !== 'function') {
    throw new TypeError('Reduced motion listener must be a function.');
  }

  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    if (emitInitial) {
      listener(false);
    }

    return () => {};
  }

  const query = window.matchMedia('(prefers-reduced-motion: reduce)');

  const handleChange = (event) => {
    listener(event.matches);
  };

  if (emitInitial) {
    handleChange(query);
  }

  if (typeof query.addEventListener === 'function') {
    query.addEventListener('change', handleChange);

    return () => {
      query.removeEventListener('change', handleChange);
    };
  }

  query.addListener?.(handleChange);

  return () => {
    query.removeListener?.(handleChange);
  };
}

/* =========================================================
   THEME OPTION NORMALIZATION
========================================================= */

export function normalizeFontScale(value = 1) {
  if (!Number.isFinite(value)) {
    return ACCESSIBILITY_TOKENS.defaultFontScale;
  }

  const clamped = Math.min(
    ACCESSIBILITY_TOKENS.maximumFontScale,
    Math.max(ACCESSIBILITY_TOKENS.minimumFontScale, value),
  );

  return Math.round(clamped * 100) / 100;
}

export function normalizeThemeOptions(options = {}) {
  if (typeof options === 'string') {
    return normalizeThemeOptions({ mode: options });
  }

  if (!options || typeof options !== 'object') {
    throw new TypeError('Theme options must be an object or theme mode.');
  }

  const mode = normalizeThemeMode(options.mode ?? DEFAULT_THEME_MODE);

  const systemMode =
    options.systemMode === THEME_MODES.LIGHT || options.systemMode === THEME_MODES.DARK
      ? options.systemMode
      : getSystemThemeMode();

  const reducedMotion = resolveReducedMotion(
    options.reducedMotion ?? 'system',
    options.systemReducedMotion ?? getSystemReducedMotion(),
  );

  return {
    mode,
    systemMode,

    resolvedMode: resolveThemeMode(mode, systemMode),

    highContrast: options.highContrast === true,

    reducedMotion,

    fontScale: normalizeFontScale(options.fontScale),

    responsiveTypography: options.responsiveTypography ?? config.responsive ?? true,

    direction: options.direction === 'rtl' ? 'rtl' : 'ltr',
  };
}

/* =========================================================
   RESPONSIVE TYPOGRAPHY FACTORY
========================================================= */

export function createTypography(fontScale = 1) {
  const scale = normalizeFontScale(fontScale);

  const rem = (pixels) => `${Number(((pixels / 16) * scale).toFixed(4))}rem`;

  const heading = (size, weight = 600, lineHeight = 1.3) => ({
    fontSize: rem(size),
    fontWeight: weight,
    lineHeight,
    letterSpacing: '-0.025em',
  });

  return {
    fontFamily: TYPOGRAPHY_TOKENS.fontFamily,

    htmlFontSize: 16,

    fontSize: TYPOGRAPHY_TOKENS.fontSize,

    fontWeightLight: TYPOGRAPHY_TOKENS.fontWeightLight,

    fontWeightRegular: TYPOGRAPHY_TOKENS.fontWeightRegular,

    fontWeightMedium: TYPOGRAPHY_TOKENS.fontWeightMedium,

    fontWeightBold: TYPOGRAPHY_TOKENS.fontWeightBold,

    h1: heading(40, 700, 1.2),

    h2: heading(32, 700, 1.25),

    h3: heading(28, 600, 1.3),

    h4: heading(24, 600, 1.35),

    h5: heading(20, 600, 1.4),

    h6: heading(18, 600, 1.4),

    subtitle1: {
      fontSize: rem(16),
      fontWeight: 600,
      lineHeight: 1.5,
    },

    subtitle2: {
      fontSize: rem(14),
      fontWeight: 600,
      lineHeight: 1.5,
    },

    body1: {
      fontSize: rem(14),
      fontWeight: 400,
      lineHeight: 1.6,
    },

    body2: {
      fontSize: rem(13),
      fontWeight: 400,
      lineHeight: 1.6,
    },

    button: {
      fontSize: rem(13),
      fontWeight: 600,
      lineHeight: 1.5,
      textTransform: 'none',
      letterSpacing: '0.01em',
    },

    caption: {
      fontSize: rem(12),
      fontWeight: 400,
      lineHeight: 1.5,
    },

    overline: {
      fontSize: rem(11),
      fontWeight: 600,
      lineHeight: 1.6,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
    },

    pageTitle: heading(28, 700),

    sectionTitle: heading(18, 600),

    panelTitle: heading(13, 600),

    toolbarLabel: {
      fontSize: rem(11),
      fontWeight: 500,
      lineHeight: 1.4,
    },

    metricValue: {
      fontSize: rem(30),
      fontWeight: 700,
      lineHeight: 1.2,
      fontVariantNumeric: 'tabular-nums',
    },

    metricLabel: {
      fontSize: rem(12),
      fontWeight: 500,
      lineHeight: 1.5,
    },

    measurement: {
      fontFamily: TYPOGRAPHY_TOKENS.monospaceFontFamily,
      fontSize: rem(12),
      fontWeight: 500,
      fontVariantNumeric: 'tabular-nums',
      lineHeight: 1.5,
    },

    command: {
      fontFamily: TYPOGRAPHY_TOKENS.monospaceFontFamily,
      fontSize: rem(12),
      lineHeight: 1.6,
    },

    statusLabel: {
      fontSize: rem(11),
      fontWeight: 600,
      lineHeight: 1.4,
    },

    keyboardShortcut: {
      fontFamily: TYPOGRAPHY_TOKENS.monospaceFontFamily,
      fontSize: rem(11),
      lineHeight: 1.4,
    },
  };
}

/* =========================================================
   MATERIAL UI SHADOW FACTORY
========================================================= */

export function createShadows(mode = DEFAULT_THEME_MODE) {
  const palette = getPalette(mode);

  const dark = palette.mode === THEME_MODES.DARK;

  const color = dark ? '#000000' : '#0F172A';

  const shadows = ['none'];

  for (let level = 1; level <= 24; level += 1) {
    const y = Math.max(1, Math.round(level * 0.75));

    const blur = Math.round(level * 2.5 + 2);

    const opacity = Math.min(dark ? 0.42 : 0.2, (dark ? 0.14 : 0.045) + level * 0.009);

    shadows.push(
      [
        `0 ${y}px ${blur}px ${withAlpha(color, opacity)}`,
        `0 1px 3px ${withAlpha(color, opacity / 2)}`,
      ].join(', '),
    );
  }

  shadows[1] = palette.elevation.xs;
  shadows[2] = palette.elevation.sm;
  shadows[4] = palette.elevation.md;
  shadows[8] = palette.elevation.lg;
  shadows[16] = palette.elevation.xl;
  shadows[24] = palette.elevation.dialog;

  return shadows;
}

/* =========================================================
   TRANSITION FACTORY
========================================================= */

export function createTransitions(reducedMotion = false) {
  const duration = Object.fromEntries(
    Object.entries(ANIMATION_TOKENS.duration).map(([name, value]) => [
      name,
      reducedMotion ? 0 : value,
    ]),
  );

  return {
    duration,

    easing: {
      ...ANIMATION_TOKENS.easing,
    },
  };
}

/* =========================================================
   FOCUS INDICATOR
========================================================= */

export function createFocusVisibleStyles(theme) {
  const highContrast = theme.palette.accessibility.highContrast;

  return {
    outline: `${
      highContrast
        ? ACCESSIBILITY_TOKENS.highContrastFocusRingWidth
        : ACCESSIBILITY_TOKENS.focusRingWidth
    }px solid ${theme.palette.accessibility.focusRing}`,

    outlineOffset: ACCESSIBILITY_TOKENS.focusRingOffset,
  };
}

/* =========================================================
   SCROLLBAR STYLING
========================================================= */

export function createScrollbarStyles(theme) {
  const surfaces = theme.palette.surfaces;

  return {
    scrollbarWidth: 'thin',

    scrollbarColor: `${surfaces.scrollbarThumb} ${surfaces.scrollbarTrack}`,

    '&::-webkit-scrollbar': {
      width: 8,
      height: 8,
    },

    '&::-webkit-scrollbar-track': {
      backgroundColor: surfaces.scrollbarTrack,
    },

    '&::-webkit-scrollbar-thumb': {
      backgroundColor: surfaces.scrollbarThumb,
      borderRadius: RADIUS_TOKENS.round,
      border: `2px solid ${surfaces.scrollbarTrack}`,
    },

    '&::-webkit-scrollbar-thumb:hover': {
      backgroundColor: surfaces.scrollbarThumbHover,
    },

    '&::-webkit-scrollbar-corner': {
      backgroundColor: surfaces.scrollbarTrack,
    },
  };
}

/* =========================================================
   GLOBAL CSS VARIABLES
========================================================= */

export function createGlobalThemeVariables(theme) {
  return {
    ...createThemeCssVariables(theme.palette.mode, {
      highContrast: theme.palette.accessibility.highContrast,
    }),

    '--jc-spacing-unit': `${SPACING_UNIT}px`,

    '--jc-radius-sm': `${RADIUS_TOKENS.sm}px`,

    '--jc-radius-md': `${RADIUS_TOKENS.md}px`,

    '--jc-radius-lg': `${RADIUS_TOKENS.lg}px`,

    '--jc-radius-xl': `${RADIUS_TOKENS.xl}px`,

    '--jc-sidebar-width': `${LAYOUT_TOKENS.sidebar.width}px`,

    '--jc-sidebar-collapsed-width': `${LAYOUT_TOKENS.sidebar.collapsedWidth}px`,

    '--jc-header-height': `${LAYOUT_TOKENS.header.height}px`,

    '--jc-mobile-header-height': `${LAYOUT_TOKENS.header.mobileHeight}px`,

    '--jc-workspace-toolbar-height': `${LAYOUT_TOKENS.workspace.toolbarHeight}px`,

    '--jc-workspace-left-toolbar-width': `${LAYOUT_TOKENS.workspace.leftToolbarWidth}px`,

    '--jc-workspace-right-panel-width': `${LAYOUT_TOKENS.workspace.rightPanelWidth}px`,

    '--jc-workspace-bottom-panel-height': `${LAYOUT_TOKENS.workspace.bottomPanelHeight}px`,

    '--jc-workspace-status-bar-height': `${LAYOUT_TOKENS.workspace.statusBarHeight}px`,

    '--jc-transition-shortest': `${theme.transitions.duration.shortest}ms`,

    '--jc-transition-standard': `${theme.transitions.duration.standard}ms`,

    '--jc-font-family': TYPOGRAPHY_TOKENS.fontFamily,

    '--jc-monospace-font-family': TYPOGRAPHY_TOKENS.monospaceFontFamily,
  };
}

/* =========================================================
   GLOBAL BASELINE STYLES
========================================================= */

function createBaselineStyles(theme, options) {
  const palette = theme.palette;

  return {
    ':root': {
      ...createGlobalThemeVariables(theme),

      colorScheme: palette.mode,
    },

    html: {
      boxSizing: 'border-box',
      width: '100%',
      minHeight: '100%',
      WebkitTextSizeAdjust: '100%',
    },

    '*, *::before, *::after': {
      boxSizing: 'inherit',
    },

    body: {
      margin: 0,
      width: '100%',
      minHeight: '100vh',

      backgroundColor: palette.background.default,

      color: palette.text.primary,

      fontFamily: TYPOGRAPHY_TOKENS.fontFamily,

      WebkitFontSmoothing: 'antialiased',

      MozOsxFontSmoothing: 'grayscale',

      ...createScrollbarStyles(theme),
    },

    '#root': {
      width: '100%',
      minHeight: '100vh',
    },

    'button, input, textarea, select': {
      fontFamily: 'inherit',
    },

    'button, [role="button"]': {
      WebkitTapHighlightColor: 'transparent',
    },

    a: {
      color: palette.typographyColors.link,
      textDecorationThickness: '1px',
      textUnderlineOffset: '3px',
    },

    'a:hover': {
      color: palette.typographyColors.linkHover,
    },

    'a:focus-visible': {
      ...createFocusVisibleStyles(theme),
    },

    'img, video': {
      maxWidth: '100%',
    },

    '::selection': {
      backgroundColor: palette.surfaces.sidebarSelected,
      color: palette.typographyColors.selected,
    },

    '.jc-scrollable': {
      ...createScrollbarStyles(theme),
      overflow: 'auto',
      minHeight: 0,
      minWidth: 0,
    },

    '.jc-visually-hidden': {
      position: 'absolute',
      width: 1,
      height: 1,
      padding: 0,
      margin: -1,
      overflow: 'hidden',
      clip: 'rect(0, 0, 0, 0)',
      whiteSpace: 'nowrap',
      border: 0,
    },

    '.jc-skip-link': {
      position: 'fixed',
      top: 8,
      left: 8,
      padding: theme.spacing(1.5, 2),
      borderRadius: RADIUS_TOKENS.md,
      backgroundColor: palette.primary.main,
      color: palette.primary.contrastText,
      zIndex: Z_INDEX_TOKENS.fatalError,
      transform: 'translateY(-200%)',

      '&:focus': {
        transform: 'translateY(0)',
        ...createFocusVisibleStyles(theme),
      },
    },

    '.jc-numeric': {
      fontVariantNumeric: 'tabular-nums',
    },

    '.jc-monospace': {
      fontFamily: TYPOGRAPHY_TOKENS.monospaceFontFamily,
      fontVariantNumeric: 'tabular-nums',
    },

    ...(options.reducedMotion
      ? {
          '*, *::before, *::after': {
            boxSizing: 'inherit',
            animationDuration: '0.01ms !important',
            animationIterationCount: '1 !important',
            transitionDuration: '0.01ms !important',
            scrollBehavior: 'auto !important',
          },
        }
      : {}),

    ...(ANIMATION_TOKENS.respectReducedMotion
      ? {
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              animationDuration: '0.01ms !important',
              animationIterationCount: '1 !important',
              transitionDuration: '0.01ms !important',
              scrollBehavior: 'auto !important',
            },
          },
        }
      : {}),

    '@media (forced-colors: active)': {
      ':focus-visible': {
        outline: '2px solid Highlight',
        outlineOffset: 3,
      },

      '.jc-status-chip': {
        border: '1px solid CanvasText',
      },
    },
  };
}

/* =========================================================
   BUTTON COMPONENT OVERRIDES
========================================================= */

function createButtonComponents(theme, options) {
  const palette = theme.palette;

  return {
    MuiButtonBase: {
      defaultProps: {
        disableRipple: options.reducedMotion,
      },

      styleOverrides: {
        root: {
          '&.Mui-focusVisible': {
            ...createFocusVisibleStyles(theme),
          },
        },
      },
    },

    MuiButton: {
      defaultProps: {
        disableElevation: true,
        size: 'medium',
        variant: 'contained',
      },

      styleOverrides: {
        root: {
          borderRadius: RADIUS_TOKENS.md,
          fontWeight: 600,
          textTransform: 'none',
          whiteSpace: 'nowrap',

          transition: theme.transitions.create([
            'background-color',
            'border-color',
            'box-shadow',
            'color',
          ]),

          '&.Mui-disabled': {
            opacity: 1,
          },
        },

        sizeSmall: {
          minHeight: COMPONENT_SIZE_TOKENS.button.small,
          padding: theme.spacing(0.5, 1.5),
          fontSize: '0.75rem',
        },

        sizeMedium: {
          minHeight: COMPONENT_SIZE_TOKENS.button.medium,
          padding: theme.spacing(1, 2),
        },

        sizeLarge: {
          minHeight: COMPONENT_SIZE_TOKENS.button.large,
          padding: theme.spacing(1.25, 3),
        },

        containedPrimary: {
          backgroundColor: palette.primary.main,
          color: palette.primary.contrastText,

          '&:hover': {
            backgroundColor: palette.primary.dark,
            color: palette.getContrastText(palette.primary.dark),
          },
        },

        outlined: {
          borderWidth: 1,
        },

        outlinedPrimary: {
          borderColor: palette.primary.main,

          '&:hover': {
            borderColor: palette.primary.main,
            backgroundColor: palette.interaction.hover,
          },
        },

        text: {
          '&:hover': {
            backgroundColor: palette.interaction.hover,
          },
        },

        startIcon: {
          marginRight: theme.spacing(1),
        },

        endIcon: {
          marginLeft: theme.spacing(1),
        },
      },
    },

    MuiIconButton: {
      defaultProps: {
        size: 'medium',
      },

      styleOverrides: {
        root: {
          borderRadius: RADIUS_TOKENS.md,
          color: palette.text.secondary,

          '&:hover': {
            color: palette.text.primary,
            backgroundColor: palette.interaction.hover,
          },

          '&.Mui-focusVisible': {
            ...createFocusVisibleStyles(theme),
          },

          '@media (pointer: coarse)': {
            minWidth: ACCESSIBILITY_TOKENS.recommendedTouchTargetSize,

            minHeight: ACCESSIBILITY_TOKENS.recommendedTouchTargetSize,
          },
        },

        sizeSmall: {
          width: COMPONENT_SIZE_TOKENS.iconButton.small,
          height: COMPONENT_SIZE_TOKENS.iconButton.small,
        },

        sizeMedium: {
          width: COMPONENT_SIZE_TOKENS.iconButton.medium,
          height: COMPONENT_SIZE_TOKENS.iconButton.medium,
        },

        sizeLarge: {
          width: COMPONENT_SIZE_TOKENS.iconButton.large,
          height: COMPONENT_SIZE_TOKENS.iconButton.large,
        },
      },
    },

    MuiButtonGroup: {
      defaultProps: {
        disableElevation: true,
      },

      styleOverrides: {
        root: {
          borderRadius: RADIUS_TOKENS.md,
        },

        grouped: {
          minWidth: 36,
        },
      },
    },

    MuiToggleButton: {
      styleOverrides: {
        root: {
          color: palette.text.secondary,
          borderColor: palette.borders.default,
          textTransform: 'none',
          borderRadius: RADIUS_TOKENS.sm,

          '&:hover': {
            backgroundColor: palette.interaction.hover,
          },

          '&.Mui-selected': {
            color: palette.typographyColors.selected,
            backgroundColor: palette.interaction.selected,

            '&:hover': {
              backgroundColor: palette.interaction.selectedHover,
            },
          },
        },
      },
    },

    MuiToggleButtonGroup: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS_TOKENS.md,
        },

        grouped: {
          minHeight: 32,
        },
      },
    },

    MuiFab: {
      styleOverrides: {
        root: {
          boxShadow: palette.elevation.md,
        },
      },
    },
  };
}

/* =========================================================
   SURFACE COMPONENT OVERRIDES
========================================================= */

function createSurfaceComponents(theme) {
  const palette = theme.palette;

  return {
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },

      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: palette.background.paper,
        },

        rounded: {
          borderRadius: RADIUS_TOKENS.md,
        },

        outlined: {
          borderColor: palette.borders.default,
        },
      },
    },

    MuiCard: {
      defaultProps: {
        elevation: 0,
      },

      styleOverrides: {
        root: {
          borderRadius: RADIUS_TOKENS.lg,

          border: `1px solid ${palette.borders.default}`,

          backgroundColor: palette.surfaces.card,

          backgroundImage: 'none',

          boxShadow: palette.elevation.xs,

          transition: theme.transitions.create(['box-shadow', 'border-color']),

          '&.jc-interactive-card:hover': {
            borderColor: palette.borders.hover,
            boxShadow: palette.elevation.md,
          },
        },
      },
    },

    MuiCardHeader: {
      styleOverrides: {
        root: {
          padding: theme.spacing(2, 2, 1),
        },

        title: {
          fontSize: '1rem',
          fontWeight: 600,
        },

        subheader: {
          fontSize: '0.8125rem',
          color: palette.text.secondary,
        },
      },
    },

    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: theme.spacing(2),

          '&:last-child': {
            paddingBottom: theme.spacing(2),
          },
        },
      },
    },

    MuiCardActions: {
      styleOverrides: {
        root: {
          padding: theme.spacing(1, 2, 2),
        },
      },
    },

    MuiCardActionArea: {
      styleOverrides: {
        root: {
          borderRadius: 'inherit',

          '&.Mui-focusVisible': {
            outlineOffset: -3,
          },
        },
      },
    },

    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: palette.divider,
        },
      },
    },

    MuiAccordion: {
      defaultProps: {
        disableGutters: true,
        elevation: 0,
      },

      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderBottom: `1px solid ${palette.divider}`,

          '&::before': {
            display: 'none',
          },

          '&.Mui-expanded': {
            margin: 0,
          },
        },
      },
    },

    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          minHeight: 40,
          padding: theme.spacing(0, 1.5),

          '&.Mui-expanded': {
            minHeight: 40,
          },
        },

        content: {
          margin: theme.spacing(1, 0),

          '&.Mui-expanded': {
            margin: theme.spacing(1, 0),
          },
        },
      },
    },

    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          padding: theme.spacing(1.5),
        },
      },
    },
  };
}

/* =========================================================
   FORM COMPONENT OVERRIDES
========================================================= */

function createFormComponents(theme) {
  const palette = theme.palette;

  return {
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        size: 'small',
        fullWidth: true,
      },
    },

    MuiFormControl: {
      defaultProps: {
        size: 'small',
        variant: 'outlined',
      },
    },

    MuiFormLabel: {
      styleOverrides: {
        root: {
          color: palette.text.secondary,
          fontWeight: 500,

          '&.Mui-focused': {
            color: palette.primary.main,
          },

          '&.Mui-error': {
            color: palette.error.main,
          },
        },

        asterisk: {
          color: palette.error.main,
        },
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
        },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: palette.surfaces.input,

          borderRadius: RADIUS_TOKENS.md,

          transition: theme.transitions.create(['border-color', 'background-color', 'box-shadow']),

          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: palette.borders.hover,
          },

          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: palette.primary.main,
            borderWidth: 2,
          },

          '&.Mui-error .MuiOutlinedInput-notchedOutline': {
            borderColor: palette.error.main,
          },

          '&.Mui-disabled': {
            backgroundColor: palette.surfaces.inputDisabled,
          },

          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
            borderColor: palette.borders.disabled,
          },
        },

        notchedOutline: {
          borderColor: palette.accessibility.highContrast
            ? palette.borders.interactive
            : palette.borders.default,
        },

        input: {
          fontSize: '0.875rem',

          '&::placeholder': {
            color: palette.typographyColors.placeholder,
            opacity: 1,
          },
        },

        inputSizeSmall: {
          paddingTop: 9,
          paddingBottom: 9,
        },
      },
    },

    MuiInputBase: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
        },

        input: {
          fontVariantNumeric: 'tabular-nums',
        },
      },
    },

    MuiFormHelperText: {
      styleOverrides: {
        root: {
          fontSize: '0.75rem',
          lineHeight: 1.5,
          marginTop: 5,
        },
      },
    },

    MuiSelect: {
      defaultProps: {
        size: 'small',
      },

      styleOverrides: {
        select: {
          fontSize: '0.875rem',
        },

        icon: {
          color: palette.text.secondary,
        },
      },
    },

    MuiAutocomplete: {
      defaultProps: {
        size: 'small',
        autoHighlight: true,
      },

      styleOverrides: {
        paper: {
          border: `1px solid ${palette.borders.default}`,
          borderRadius: RADIUS_TOKENS.md,
          boxShadow: palette.elevation.lg,
        },

        listbox: {
          padding: theme.spacing(0.5),
          ...createScrollbarStyles(theme),
        },

        option: {
          borderRadius: RADIUS_TOKENS.sm,
          fontSize: '0.8125rem',
          minHeight: 36,

          '&[aria-selected="true"]': {
            backgroundColor: palette.interaction.selected,
          },

          '&.Mui-focused': {
            backgroundColor: palette.interaction.hover,
          },
        },
      },
    },

    MuiCheckbox: {
      defaultProps: {
        size: 'small',
        color: 'primary',
      },

      styleOverrides: {
        root: {
          padding: 7,

          '&.Mui-focusVisible': {
            ...createFocusVisibleStyles(theme),
          },
        },
      },
    },

    MuiRadio: {
      defaultProps: {
        size: 'small',
        color: 'primary',
      },

      styleOverrides: {
        root: {
          padding: 7,
        },
      },
    },

    MuiSwitch: {
      defaultProps: {
        size: 'small',
        color: 'primary',
      },

      styleOverrides: {
        root: {
          padding: 6,
        },

        track: {
          borderRadius: 20,
        },

        switchBase: {
          '&.Mui-focusVisible .MuiSwitch-thumb': {
            outline: `2px solid ${palette.accessibility.focusRing}`,
            outlineOffset: 3,
          },
        },
      },
    },

    MuiSlider: {
      defaultProps: {
        size: 'small',
        color: 'primary',
      },

      styleOverrides: {
        root: {
          paddingTop: 12,
          paddingBottom: 12,
        },

        thumb: {
          width: 14,
          height: 14,

          '&.Mui-focusVisible': {
            ...createFocusVisibleStyles(theme),
          },
        },

        rail: {
          backgroundColor: palette.borders.strong,
          opacity: 1,
        },

        valueLabel: {
          backgroundColor: palette.surfaces.tooltip,
          color: palette.typographyColors.tooltip,
          borderRadius: RADIUS_TOKENS.sm,
        },
      },
    },

    MuiFormControlLabel: {
      styleOverrides: {
        label: {
          fontSize: '0.8125rem',
        },
      },
    },
  };
}

/* =========================================================
   TABLE COMPONENT OVERRIDES
========================================================= */

function createTableComponents(theme) {
  const palette = theme.palette;

  return {
    MuiTableContainer: {
      styleOverrides: {
        root: {
          width: '100%',
          overflowX: 'auto',

          borderRadius: RADIUS_TOKENS.md,

          border: `1px solid ${palette.borders.default}`,

          ...createScrollbarStyles(theme),
        },
      },
    },

    MuiTable: {
      defaultProps: {
        size: 'small',
      },

      styleOverrides: {
        root: {
          backgroundColor: palette.surfaces.table,
          borderCollapse: 'separate',
          borderSpacing: 0,
        },
      },
    },

    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: palette.surfaces.tableHeader,
        },
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: theme.spacing(1.25, 2),
          fontSize: '0.8125rem',
          borderBottom: `1px solid ${palette.divider}`,
        },

        head: {
          height: COMPONENT_SIZE_TOKENS.table.headerHeight,

          backgroundColor: palette.surfaces.tableHeader,

          color: palette.text.secondary,

          fontWeight: 600,

          whiteSpace: 'nowrap',
        },

        body: {
          color: palette.text.primary,
          fontVariantNumeric: 'tabular-nums',
        },

        sizeSmall: {
          padding: theme.spacing(0.875, 1.5),
        },

        stickyHeader: {
          backgroundColor: palette.surfaces.tableHeader,
          zIndex: 2,
        },
      },
    },

    MuiTableRow: {
      defaultProps: {
        hover: true,
      },

      styleOverrides: {
        root: {
          height: COMPONENT_SIZE_TOKENS.table.rowHeight,

          '&.MuiTableRow-hover:hover': {
            backgroundColor: palette.surfaces.tableHover,
          },

          '&.Mui-selected': {
            backgroundColor: palette.surfaces.tableSelected,

            '&:hover': {
              backgroundColor: palette.interaction.selectedHover,
            },
          },

          '&:last-child .MuiTableCell-body': {
            borderBottom: 0,
          },
        },

        head: {
          height: COMPONENT_SIZE_TOKENS.table.headerHeight,
        },
      },
    },

    MuiTableSortLabel: {
      styleOverrides: {
        root: {
          fontWeight: 600,

          '&.Mui-active': {
            color: palette.primary.main,
          },

          '&.Mui-active .MuiTableSortLabel-icon': {
            color: palette.primary.main,
          },
        },
      },
    },

    MuiTablePagination: {
      styleOverrides: {
        root: {
          borderTop: `1px solid ${palette.divider}`,
          color: palette.text.secondary,
        },

        toolbar: {
          minHeight: 48,
        },

        selectLabel: {
          fontSize: '0.75rem',
        },

        displayedRows: {
          fontSize: '0.75rem',
          fontVariantNumeric: 'tabular-nums',
        },
      },
    },

    MuiPagination: {
      defaultProps: {
        size: 'small',
        shape: 'rounded',
        color: 'primary',
      },
    },

    MuiPaginationItem: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS_TOKENS.sm,

          '&.Mui-selected': {
            fontWeight: 600,
          },
        },
      },
    },
  };
}

/* =========================================================
   DIALOG AND OVERLAY COMPONENTS
========================================================= */

function createOverlayComponents(theme, options) {
  const palette = theme.palette;

  return {
    MuiDialog: {
      defaultProps: {
        fullWidth: true,
        maxWidth: 'sm',

        transitionDuration: options.reducedMotion ? 0 : undefined,
      },

      styleOverrides: {
        paper: {
          borderRadius: RADIUS_TOKENS.xl,

          backgroundColor: palette.surfaces.dialog,

          backgroundImage: 'none',

          border: `1px solid ${palette.borders.default}`,

          boxShadow: palette.elevation.dialog,

          [theme.breakpoints.down('sm')]: {
            margin: theme.spacing(2),
            maxWidth: `calc(100% - ${theme.spacing(4)})`,
          },
        },
      },
    },

    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: '1.125rem',
          fontWeight: 600,
          padding: theme.spacing(2.5, 3),
          borderBottom: `1px solid ${palette.divider}`,
        },
      },
    },

    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: theme.spacing(2.5, 3),
          ...createScrollbarStyles(theme),

          '&.MuiDialogContent-dividers': {
            borderColor: palette.divider,
          },
        },
      },
    },

    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: theme.spacing(2, 3),
          gap: theme.spacing(1),
          borderTop: `1px solid ${palette.divider}`,

          [theme.breakpoints.down('sm')]: {
            flexWrap: 'wrap',
          },
        },
      },
    },

    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: palette.interaction.overlay,
        },

        invisible: {
          backgroundColor: 'transparent',
        },
      },
    },

    MuiPopover: {
      styleOverrides: {
        paper: {
          borderRadius: RADIUS_TOKENS.md,
          border: `1px solid ${palette.borders.default}`,
          backgroundColor: palette.surfaces.popover,
          boxShadow: palette.elevation.lg,
        },
      },
    },

    MuiMenu: {
      styleOverrides: {
        paper: {
          minWidth: 160,
          backgroundColor: palette.surfaces.menu,
          borderRadius: RADIUS_TOKENS.md,
          border: `1px solid ${palette.borders.default}`,
          boxShadow: palette.elevation.lg,
        },

        list: {
          padding: theme.spacing(0.5),
        },
      },
    },

    MuiMenuItem: {
      defaultProps: {
        dense: true,
      },

      styleOverrides: {
        root: {
          minHeight: 36,
          padding: theme.spacing(0.875, 1.25),
          borderRadius: RADIUS_TOKENS.sm,
          fontSize: '0.8125rem',

          '&:hover': {
            backgroundColor: palette.interaction.hover,
          },

          '&.Mui-selected': {
            color: palette.typographyColors.selected,
            backgroundColor: palette.interaction.selected,

            '&:hover': {
              backgroundColor: palette.interaction.selectedHover,
            },
          },
        },
      },
    },

    MuiTooltip: {
      defaultProps: {
        arrow: true,
        enterDelay: 400,
        enterNextDelay: 150,
        leaveDelay: 0,
      },

      styleOverrides: {
        tooltip: {
          maxWidth: 320,
          padding: theme.spacing(0.75, 1.25),
          borderRadius: RADIUS_TOKENS.sm,
          fontSize: '0.75rem',
          fontWeight: 500,
          lineHeight: 1.5,
          backgroundColor: palette.surfaces.tooltip,
          color: palette.typographyColors.tooltip,
          boxShadow: palette.elevation.sm,
        },

        arrow: {
          color: palette.surfaces.tooltip,
        },
      },
    },

    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: palette.surfaces.sidebar,
          backgroundImage: 'none',
          borderColor: palette.borders.default,
          ...createScrollbarStyles(theme),
        },

        paperAnchorDockedLeft: {
          borderRight: `1px solid ${palette.divider}`,
        },

        paperAnchorDockedRight: {
          borderLeft: `1px solid ${palette.divider}`,
        },
      },
    },
  };
}

/* =========================================================
   NAVIGATION COMPONENTS
========================================================= */

function createNavigationComponents(theme) {
  const palette = theme.palette;

  return {
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
        color: 'default',
      },

      styleOverrides: {
        root: {
          backgroundColor: palette.surfaces.header,
          color: palette.text.primary,
          backgroundImage: 'none',
          borderBottom: `1px solid ${palette.divider}`,
        },
      },
    },

    MuiToolbar: {
      styleOverrides: {
        root: {
          minHeight: LAYOUT_TOKENS.header.height,

          [theme.breakpoints.down('sm')]: {
            minHeight: LAYOUT_TOKENS.header.mobileHeight,
          },
        },

        dense: {
          minHeight: LAYOUT_TOKENS.workspace.toolbarHeight,
        },
      },
    },

    MuiList: {
      styleOverrides: {
        root: {
          paddingTop: 4,
          paddingBottom: 4,
        },
      },
    },

    MuiListItemButton: {
      styleOverrides: {
        root: {
          minHeight: 42,

          padding: theme.spacing(1, 1.5),

          borderRadius: RADIUS_TOKENS.md,

          margin: theme.spacing(0.25, 0.75),

          color: palette.text.secondary,

          '&:hover': {
            color: palette.text.primary,
            backgroundColor: palette.surfaces.sidebarHover,
          },

          '&.Mui-selected': {
            backgroundColor: palette.surfaces.sidebarSelected,
            color: palette.typographyColors.selected,

            '& .MuiListItemIcon-root': {
              color: palette.primary.main,
            },

            '& .MuiListItemText-primary': {
              fontWeight: 600,
            },

            '&:hover': {
              backgroundColor: palette.surfaces.sidebarSelected,
            },
          },
        },
      },
    },

    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minWidth: 36,
          color: 'inherit',
        },
      },
    },

    MuiListItemText: {
      styleOverrides: {
        primary: {
          fontSize: '0.8125rem',
          fontWeight: 500,
        },

        secondary: {
          fontSize: '0.75rem',
        },
      },
    },

    MuiListSubheader: {
      styleOverrides: {
        root: {
          backgroundColor: 'transparent',
          color: palette.typographyColors.tertiary,
          fontSize: '0.6875rem',
          fontWeight: 600,
          lineHeight: '32px',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        },
      },
    },

    MuiBreadcrumbs: {
      styleOverrides: {
        root: {
          fontSize: '0.75rem',
          color: palette.text.secondary,
        },

        separator: {
          marginLeft: 6,
          marginRight: 6,
          color: palette.typographyColors.tertiary,
        },
      },
    },

    MuiLink: {
      defaultProps: {
        underline: 'hover',
      },

      styleOverrides: {
        root: {
          color: palette.typographyColors.link,

          '&:hover': {
            color: palette.typographyColors.linkHover,
          },

          '&:focus-visible': {
            ...createFocusVisibleStyles(theme),
          },
        },
      },
    },

    MuiTabs: {
      defaultProps: {
        textColor: 'primary',
        indicatorColor: 'primary',
        variant: 'scrollable',
        scrollButtons: 'auto',
      },

      styleOverrides: {
        root: {
          minHeight: 44,
          borderBottom: `1px solid ${palette.divider}`,
        },

        indicator: {
          height: 3,
          borderRadius: '3px 3px 0 0',
        },
      },
    },

    MuiTab: {
      defaultProps: {
        disableRipple: true,
      },

      styleOverrides: {
        root: {
          minHeight: 44,
          minWidth: 72,
          padding: theme.spacing(1, 2),
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.8125rem',

          '&.Mui-selected': {
            fontWeight: 600,
          },
        },
      },
    },

    MuiBottomNavigation: {
      styleOverrides: {
        root: {
          height: 60,
          borderTop: `1px solid ${palette.divider}`,
          backgroundColor: palette.surfaces.paper,
        },
      },
    },

    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          minWidth: 48,

          '&.Mui-selected': {
            color: palette.primary.main,
          },
        },

        label: {
          fontSize: '0.6875rem',

          '&.Mui-selected': {
            fontSize: '0.75rem',
          },
        },
      },
    },
  };
}

/* =========================================================
   FEEDBACK AND STATUS COMPONENTS
========================================================= */

function createFeedbackComponents(theme, options) {
  const palette = theme.palette;

  return {
    MuiChip: {
      defaultProps: {
        size: 'small',
        variant: 'filled',
      },

      styleOverrides: {
        root: {
          fontSize: '0.6875rem',
          fontWeight: 600,
          borderRadius: RADIUS_TOKENS.sm,
        },

        sizeSmall: {
          height: COMPONENT_SIZE_TOKENS.chip.small,
        },

        sizeMedium: {
          height: COMPONENT_SIZE_TOKENS.chip.medium,
        },

        filledDefault: {
          backgroundColor: palette.semantic.neutral.background,
          color: palette.semantic.neutral.foreground,
        },

        filledSuccess: {
          backgroundColor: palette.semantic.success.background,
          color: palette.semantic.success.foreground,
        },

        filledError: {
          backgroundColor: palette.semantic.error.background,
          color: palette.semantic.error.foreground,
        },

        filledWarning: {
          backgroundColor: palette.semantic.warning.background,
          color: palette.semantic.warning.foreground,
        },

        filledInfo: {
          backgroundColor: palette.semantic.info.background,
          color: palette.semantic.info.foreground,
        },
      },
    },

    MuiAlert: {
      defaultProps: {
        variant: 'standard',
      },

      styleOverrides: {
        root: {
          borderRadius: RADIUS_TOKENS.md,
          fontSize: '0.8125rem',
          alignItems: 'flex-start',
        },

        standardSuccess: {
          backgroundColor: palette.semantic.success.background,
          color: palette.semantic.success.foreground,
        },

        standardError: {
          backgroundColor: palette.semantic.error.background,
          color: palette.semantic.error.foreground,
        },

        standardWarning: {
          backgroundColor: palette.semantic.warning.background,
          color: palette.semantic.warning.foreground,
        },

        standardInfo: {
          backgroundColor: palette.semantic.info.background,
          color: palette.semantic.info.foreground,
        },

        icon: {
          alignItems: 'center',
        },
      },
    },

    MuiAlertTitle: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          fontSize: '0.875rem',
        },
      },
    },

    MuiSnackbar: {
      defaultProps: {
        anchorOrigin: {
          vertical: 'bottom',
          horizontal: 'right',
        },
      },

      styleOverrides: {
        root: {
          zIndex: Z_INDEX_TOKENS.snackbar,
        },
      },
    },

    MuiSnackbarContent: {
      styleOverrides: {
        root: {
          backgroundColor: palette.surfaces.tooltip,
          color: palette.typographyColors.tooltip,
          borderRadius: RADIUS_TOKENS.md,
          boxShadow: palette.elevation.lg,
        },
      },
    },

    MuiSkeleton: {
      defaultProps: {
        animation: options.reducedMotion ? false : 'wave',
      },

      styleOverrides: {
        root: {
          backgroundColor: palette.surfaces.skeleton,
        },

        rounded: {
          borderRadius: RADIUS_TOKENS.md,
        },
      },
    },

    MuiCircularProgress: {
      defaultProps: {
        color: 'primary',
        thickness: 4,
        disableShrink: options.reducedMotion,
      },
    },

    MuiLinearProgress: {
      defaultProps: {
        color: 'primary',
      },

      styleOverrides: {
        root: {
          height: 5,
          borderRadius: RADIUS_TOKENS.round,
          backgroundColor: palette.surfaces.skeleton,
        },

        bar: {
          borderRadius: RADIUS_TOKENS.round,
        },
      },
    },

    MuiBadge: {
      styleOverrides: {
        badge: {
          fontSize: '0.625rem',
          fontWeight: 600,
          minWidth: 17,
          height: 17,
        },
      },
    },

    MuiAvatar: {
      styleOverrides: {
        root: {
          width: COMPONENT_SIZE_TOKENS.avatar.medium,
          height: COMPONENT_SIZE_TOKENS.avatar.medium,
          fontSize: '0.875rem',
          fontWeight: 600,
          backgroundColor: palette.primary.main,
          color: palette.primary.contrastText,
        },

        rounded: {
          borderRadius: RADIUS_TOKENS.md,
        },
      },
    },

    MuiAvatarGroup: {
      styleOverrides: {
        avatar: {
          borderColor: palette.background.paper,
        },
      },
    },
  };
}

/* =========================================================
   TYPOGRAPHY COMPONENT CONFIGURATION
========================================================= */

function createTypographyComponents() {
  return {
    MuiTypography: {
      defaultProps: {
        variantMapping: {
          h1: 'h1',
          h2: 'h2',
          h3: 'h3',
          h4: 'h4',
          h5: 'h5',
          h6: 'h6',

          subtitle1: 'p',
          subtitle2: 'p',

          body1: 'p',
          body2: 'p',

          pageTitle: 'h1',
          sectionTitle: 'h2',
          panelTitle: 'h3',

          toolbarLabel: 'span',
          metricValue: 'span',
          metricLabel: 'span',
          measurement: 'span',
          command: 'code',
          statusLabel: 'span',
          keyboardShortcut: 'kbd',
        },
      },
    },
  };
}

/* =========================================================
   STEP COMPONENT OVERRIDES
========================================================= */

function createStepperComponents(theme) {
  return {
    MuiStepLabel: {
      styleOverrides: {
        label: {
          fontSize: '0.8125rem',

          '&.Mui-active': {
            fontWeight: 600,
          },

          '&.Mui-completed': {
            fontWeight: 500,
          },
        },
      },
    },

    MuiStepIcon: {
      styleOverrides: {
        root: {
          color: theme.palette.borders.strong,

          '&.Mui-active': {
            color: theme.palette.primary.main,
          },

          '&.Mui-completed': {
            color: theme.palette.success.main,
          },
        },
      },
    },

    MuiStepConnector: {
      styleOverrides: {
        line: {
          borderColor: theme.palette.borders.default,
        },
      },
    },
  };
}

/* =========================================================
   CENTRALIZED COMPONENT OVERRIDES
========================================================= */

export function createComponentOverrides(theme, options = {}) {
  return {
    MuiCssBaseline: {
      styleOverrides: createBaselineStyles(theme, options),
    },

    ...createButtonComponents(theme, options),

    ...createSurfaceComponents(theme),

    ...createFormComponents(theme),

    ...createTableComponents(theme),

    ...createOverlayComponents(theme, options),

    ...createNavigationComponents(theme),

    ...createFeedbackComponents(theme, options),

    ...createTypographyComponents(),

    ...createStepperComponents(theme),
  };
}

/* =========================================================
   CAD WORKSPACE CONTAINER STYLES
========================================================= */

function createWorkspaceContainerStyles(theme) {
  const palette = theme.palette;

  return {
    root: {
      display: 'flex',
      flexDirection: 'column',

      width: '100%',
      height: '100%',

      minWidth: 0,
      minHeight: 0,

      overflow: 'hidden',

      backgroundColor: palette.surfaces.application,

      color: palette.text.primary,
    },

    content: {
      display: 'flex',
      flex: '1 1 auto',
      minWidth: 0,
      minHeight: 0,
      overflow: 'hidden',
    },

    viewport: {
      position: 'relative',

      flex: '1 1 auto',

      minWidth: 0,
      minHeight: 0,

      overflow: 'hidden',

      isolation: 'isolate',

      backgroundColor: palette.cad.viewport.background,

      '& canvas': {
        display: 'block',
        width: '100%',
        height: '100%',
      },
    },

    viewportOverlay: {
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      zIndex: Z_INDEX_TOKENS.viewportOverlay,
    },

    viewportControls: {
      position: 'absolute',
      top: 12,
      left: 12,
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(0.5),
      pointerEvents: 'auto',
      zIndex: Z_INDEX_TOKENS.viewportControls,
    },

    viewportControlGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(0.5),

      padding: theme.spacing(0.5),

      backgroundColor: palette.cad.viewport.overlayBackground,

      border: `1px solid ${palette.cad.viewport.overlayBorder}`,

      borderRadius: RADIUS_TOKENS.md,

      boxShadow: palette.elevation.sm,
    },

    viewportLabel: {
      padding: theme.spacing(0.5, 1),

      backgroundColor: palette.cad.viewport.overlayBackground,

      color: palette.cad.viewport.overlayText,

      borderRadius: RADIUS_TOKENS.sm,

      fontSize: '0.6875rem',

      fontWeight: 600,
    },

    viewCube: {
      position: 'absolute',
      top: 12,
      right: 12,

      width: LAYOUT_TOKENS.workspace.viewCubeSize,

      height: LAYOUT_TOKENS.workspace.viewCubeSize,

      pointerEvents: 'auto',

      zIndex: Z_INDEX_TOKENS.viewportViewCube,
    },

    loadingOverlay: {
      position: 'absolute',
      inset: 0,

      display: 'flex',
      flexDirection: 'column',

      alignItems: 'center',
      justifyContent: 'center',

      gap: theme.spacing(2),

      backgroundColor: palette.cad.viewport.loading.background,

      color: palette.cad.viewport.loading.text,

      zIndex: Z_INDEX_TOKENS.viewportControls + 1,
    },
  };
}

/* =========================================================
   CAD WORKSPACE TOOLBAR STYLES
========================================================= */

function createWorkspaceToolbarStyles(theme) {
  const palette = theme.palette;

  return {
    top: {
      display: 'flex',
      alignItems: 'center',
      flexShrink: 0,

      minHeight: LAYOUT_TOKENS.workspace.toolbarHeight,

      padding: theme.spacing(0.5, 1),

      gap: theme.spacing(0.5),

      backgroundColor: palette.surfaces.toolbar,

      borderBottom: `1px solid ${palette.divider}`,

      overflowX: 'auto',

      zIndex: Z_INDEX_TOKENS.workspaceToolbar,

      ...createScrollbarStyles(theme),
    },

    left: {
      display: 'flex',
      flexDirection: 'column',

      alignItems: 'center',

      flexShrink: 0,

      width: LAYOUT_TOKENS.workspace.leftToolbarWidth,

      padding: theme.spacing(1, 0.5),

      gap: theme.spacing(0.75),

      backgroundColor: palette.surfaces.toolbar,

      borderRight: `1px solid ${palette.divider}`,

      overflowY: 'auto',

      ...createScrollbarStyles(theme),
    },

    group: {
      display: 'flex',
      alignItems: 'center',
      flexShrink: 0,
      gap: theme.spacing(0.5),
    },

    verticalGroup: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: theme.spacing(0.5),
      width: '100%',
    },

    button: {
      width: LAYOUT_TOKENS.workspace.toolButtonSize,

      height: LAYOUT_TOKENS.workspace.toolButtonSize,

      borderRadius: RADIUS_TOKENS.md,

      color: palette.text.secondary,

      border: '1px solid transparent',

      flexShrink: 0,

      '&:hover': {
        backgroundColor: palette.surfaces.toolbarHover,
        color: palette.text.primary,
      },

      '&.Mui-selected, &[aria-pressed="true"]': {
        backgroundColor: palette.surfaces.toolbarSelected,

        color: palette.typographyColors.selected,

        borderColor: palette.borders.selected,
      },

      '&:focus-visible': {
        ...createFocusVisibleStyles(theme),
      },

      '&:disabled, &.Mui-disabled': {
        color: palette.text.disabled,
      },
    },

    compactButton: {
      width: LAYOUT_TOKENS.workspace.compactToolButtonSize,
      height: LAYOUT_TOKENS.workspace.compactToolButtonSize,
      borderRadius: RADIUS_TOKENS.sm,
    },

    separator: {
      flexShrink: 0,
      width: 1,
      height: 24,
      margin: theme.spacing(0, 0.5),
      backgroundColor: palette.divider,
    },

    verticalSeparator: {
      width: '80%',
      height: 1,
      margin: theme.spacing(0.5, 0),
      backgroundColor: palette.divider,
    },

    label: {
      fontSize: '0.625rem',
      lineHeight: 1.3,
      textAlign: 'center',
      color: palette.text.secondary,
    },
  };
}

/* =========================================================
   CAD WORKSPACE PANEL STYLES
========================================================= */

function createWorkspacePanelStyles(theme) {
  const palette = theme.palette;

  return {
    root: {
      display: 'flex',
      flexDirection: 'column',
      minWidth: 0,
      minHeight: 0,

      backgroundColor: palette.surfaces.panel,

      overflow: 'hidden',
    },

    right: {
      width: LAYOUT_TOKENS.workspace.rightPanelWidth,

      flexShrink: 0,

      minHeight: 0,

      display: 'flex',
      flexDirection: 'column',

      backgroundColor: palette.surfaces.panel,

      borderLeft: `1px solid ${palette.borders.panel}`,

      overflow: 'hidden',
    },

    bottom: {
      display: 'flex',
      flexDirection: 'column',

      height: LAYOUT_TOKENS.workspace.bottomPanelHeight,

      flexShrink: 0,

      minWidth: 0,

      backgroundColor: palette.surfaces.panel,

      borderTop: `1px solid ${palette.borders.panel}`,

      overflow: 'hidden',
    },

    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',

      minHeight: LAYOUT_TOKENS.workspace.panelHeaderHeight,

      flexShrink: 0,

      padding: theme.spacing(0.5, 1.5),

      backgroundColor: palette.surfaces.panelHeader,

      borderBottom: `1px solid ${palette.divider}`,
    },

    title: {
      fontSize: '0.8125rem',
      fontWeight: 600,
      color: palette.text.primary,
    },

    body: {
      flex: '1 1 auto',
      minHeight: 0,
      minWidth: 0,

      overflow: 'auto',

      ...createScrollbarStyles(theme),
    },

    section: {
      padding: theme.spacing(1.5),
      borderBottom: `1px solid ${palette.divider}`,
    },

    sectionTitle: {
      fontSize: '0.6875rem',
      fontWeight: 600,
      letterSpacing: '0.04em',
      textTransform: 'uppercase',
      color: palette.text.secondary,
      marginBottom: theme.spacing(1),
    },

    propertyRow: {
      display: 'grid',

      gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)',

      alignItems: 'center',

      gap: theme.spacing(1),

      minHeight: 34,

      marginBottom: theme.spacing(0.5),
    },

    propertyLabel: {
      fontSize: '0.75rem',
      color: palette.text.secondary,
      overflowWrap: 'anywhere',
    },

    propertyValue: {
      minWidth: 0,

      fontSize: '0.75rem',

      color: palette.text.primary,

      fontVariantNumeric: 'tabular-nums',
    },

    emptyState: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',

      gap: theme.spacing(1),

      padding: theme.spacing(3),

      color: palette.text.secondary,

      textAlign: 'center',
    },
  };
}

/* =========================================================
   CAD OBJECT EXPLORER AND FEATURE TREE
========================================================= */

function createObjectExplorerStyles(theme) {
  const palette = theme.palette;

  return {
    root: {
      minWidth: 0,
      minHeight: 0,
      overflow: 'auto',
      ...createScrollbarStyles(theme),
    },

    row: {
      display: 'flex',
      alignItems: 'center',

      gap: theme.spacing(0.5),

      minHeight: 32,

      padding: theme.spacing(0.25, 0.75),

      border: '1px solid transparent',

      borderRadius: RADIUS_TOKENS.sm,

      color: palette.text.secondary,

      cursor: 'pointer',

      '&:hover': {
        backgroundColor: palette.interaction.hover,
      },

      '&[aria-selected="true"]': {
        backgroundColor: palette.interaction.selected,

        color: palette.typographyColors.selected,

        borderColor: palette.borders.selected,
      },

      '&:focus-visible': {
        ...createFocusVisibleStyles(theme),
        outlineOffset: -2,
      },
    },

    name: {
      flex: '1 1 auto',
      minWidth: 0,

      fontSize: '0.75rem',

      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },

    icon: {
      flexShrink: 0,
      fontSize: 16,
      color: 'inherit',
    },

    hiddenObject: {
      opacity: 0.55,
    },

    lockedObject: {
      color: palette.cad.geometry.locked,
    },

    invalidObject: {
      color: palette.cad.geometry.invalid,
    },

    staleFeature: {
      color: palette.cad.geometry.stale,
    },

    suppressedFeature: {
      color: palette.cad.geometry.suppressed,
      textDecoration: 'line-through',
    },

    layerSwatch: {
      width: 12,
      height: 12,
      flexShrink: 0,
      borderRadius: 3,
      border: `1px solid ${palette.borders.interactive}`,
    },

    treeConnector: {
      borderLeft: `1px solid ${palette.borders.default}`,
    },
  };
}

/* =========================================================
   CAD STATUS BAR AND COMMAND LINE
========================================================= */

function createWorkspaceStatusStyles(theme) {
  const palette = theme.palette;

  return {
    statusBar: {
      display: 'flex',
      alignItems: 'center',
      flexShrink: 0,

      minHeight: LAYOUT_TOKENS.workspace.statusBarHeight,

      gap: theme.spacing(1.5),

      padding: theme.spacing(0.25, 1.5),

      backgroundColor: palette.surfaces.statusBar,

      borderTop: `1px solid ${palette.divider}`,

      color: palette.text.secondary,

      fontSize: '0.6875rem',

      overflowX: 'auto',

      whiteSpace: 'nowrap',
    },

    statusItem: {
      display: 'inline-flex',
      alignItems: 'center',
      flexShrink: 0,
      gap: theme.spacing(0.5),
    },

    statusDot: {
      width: 7,
      height: 7,
      borderRadius: '50%',
      flexShrink: 0,
      backgroundColor: 'currentColor',
    },

    coordinates: {
      fontFamily: TYPOGRAPHY_TOKENS.monospaceFontFamily,
      fontSize: '0.6875rem',
      fontVariantNumeric: 'tabular-nums',
    },

    commandBar: {
      display: 'flex',
      alignItems: 'center',

      minHeight: LAYOUT_TOKENS.workspace.commandBarHeight,

      gap: theme.spacing(1),

      padding: theme.spacing(0.5, 1.5),

      backgroundColor: palette.surfaces.commandLine,

      borderTop: `1px solid ${palette.divider}`,
    },

    commandPrompt: {
      fontFamily: TYPOGRAPHY_TOKENS.monospaceFontFamily,
      fontSize: '0.75rem',
      color: palette.primary.main,
    },

    commandInput: {
      flex: '1 1 auto',
      minWidth: 0,

      backgroundColor: 'transparent',

      color: palette.text.primary,

      border: 0,

      padding: theme.spacing(0.5),

      fontFamily: TYPOGRAPHY_TOKENS.monospaceFontFamily,

      fontSize: '0.75rem',

      '&:focus-visible': {
        ...createFocusVisibleStyles(theme),
        outlineOffset: 0,
      },
    },

    commandHistory: {
      padding: theme.spacing(1.5),
      fontFamily: TYPOGRAPHY_TOKENS.monospaceFontFamily,
      fontSize: '0.75rem',
      lineHeight: 1.7,
      whiteSpace: 'pre-wrap',
      overflowWrap: 'anywhere',
      overflow: 'auto',
      ...createScrollbarStyles(theme),
    },
  };
}

/* =========================================================
   CAD RESIZE HANDLES
========================================================= */

function createResizeHandleStyles(theme) {
  const palette = theme.palette;

  const common = {
    flexShrink: 0,
    backgroundColor: 'transparent',
    zIndex: Z_INDEX_TOKENS.workspaceResizeHandle,
    touchAction: 'none',

    '&:hover, &[data-resizing="true"]': {
      backgroundColor: palette.primary.main,
    },

    '&:focus-visible': {
      ...createFocusVisibleStyles(theme),
      outlineOffset: -1,
    },
  };

  return {
    vertical: {
      ...common,
      width: LAYOUT_TOKENS.workspace.resizeHandleWidth,
      cursor: 'col-resize',
    },

    horizontal: {
      ...common,
      height: LAYOUT_TOKENS.workspace.resizeHandleWidth,
      cursor: 'row-resize',
    },
  };
}

/* =========================================================
   CAD MEASUREMENT AND AXIS LABEL STYLES
========================================================= */

function createMeasurementStyles(theme) {
  const palette = theme.palette;

  return {
    label: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: theme.spacing(0.5),

      padding: theme.spacing(0.5, 0.75),

      backgroundColor: palette.cad.measurement.labelBackground,

      color: palette.cad.measurement.text,

      border: `1px solid ${palette.cad.measurement.labelBorder}`,

      borderRadius: RADIUS_TOKENS.sm,

      fontFamily: TYPOGRAPHY_TOKENS.monospaceFontFamily,

      fontSize: '0.6875rem',

      fontVariantNumeric: 'tabular-nums',

      whiteSpace: 'nowrap',

      pointerEvents: 'none',
    },

    xAxis: {
      color: palette.cad.viewport.orientation.xLabel,
      fontWeight: 700,
    },

    yAxis: {
      color: palette.cad.viewport.orientation.yLabel,
      fontWeight: 700,
    },

    zAxis: {
      color: palette.cad.viewport.orientation.zLabel,
      fontWeight: 700,
    },

    invalid: {
      color: palette.cad.measurement.invalid,
    },

    toleranceExceeded: {
      color: palette.cad.measurement.toleranceExceeded,
      fontWeight: 600,
    },
  };
}

/* =========================================================
   CENTRALIZED CAD WORKSPACE STYLES
========================================================= */

export function createCadWorkspaceStyles(theme) {
  return {
    container: createWorkspaceContainerStyles(theme),

    toolbar: createWorkspaceToolbarStyles(theme),

    panel: createWorkspacePanelStyles(theme),

    objectExplorer: createObjectExplorerStyles(theme),

    status: createWorkspaceStatusStyles(theme),

    resizeHandle: createResizeHandleStyles(theme),

    measurement: createMeasurementStyles(theme),
  };
}

/* =========================================================
   APPLICATION SHELL STYLES
========================================================= */

export function createApplicationShellStyles(theme) {
  const palette = theme.palette;

  return {
    root: {
      display: 'flex',
      minHeight: '100vh',
      width: '100%',
      backgroundColor: palette.background.default,
    },

    sidebar: {
      display: 'flex',
      flexDirection: 'column',

      width: LAYOUT_TOKENS.sidebar.width,

      flexShrink: 0,

      backgroundColor: palette.surfaces.sidebar,

      borderRight: `1px solid ${palette.divider}`,

      transition: theme.transitions.create('width'),

      overflow: 'hidden',
    },

    collapsedSidebar: {
      width: LAYOUT_TOKENS.sidebar.collapsedWidth,
    },

    sidebarBrand: {
      display: 'flex',
      alignItems: 'center',

      minHeight: LAYOUT_TOKENS.header.height,

      gap: theme.spacing(1.5),

      padding: theme.spacing(1.5, 2),

      borderBottom: `1px solid ${palette.divider}`,
    },

    sidebarNavigation: {
      flex: '1 1 auto',
      minHeight: 0,
      overflowY: 'auto',
      ...createScrollbarStyles(theme),
    },

    main: {
      display: 'flex',
      flexDirection: 'column',

      flex: '1 1 auto',

      minWidth: 0,

      minHeight: '100vh',
    },

    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',

      minHeight: LAYOUT_TOKENS.header.height,

      padding: theme.spacing(0, 3),

      backgroundColor: palette.surfaces.header,

      borderBottom: `1px solid ${palette.divider}`,

      [theme.breakpoints.down('sm')]: {
        minHeight: LAYOUT_TOKENS.header.mobileHeight,
        padding: theme.spacing(0, 1.5),
      },
    },

    content: {
      flex: '1 1 auto',
      minWidth: 0,

      padding: theme.spacing(3),

      [theme.breakpoints.down('md')]: {
        padding: theme.spacing(2),
      },

      [theme.breakpoints.down('sm')]: {
        padding: theme.spacing(1.5),
      },
    },

    contentContainer: {
      width: '100%',
      maxWidth: LAYOUT_TOKENS.content.maximumWidth,
      marginInline: 'auto',
    },

    footer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',

      minHeight: LAYOUT_TOKENS.footer.height,

      padding: theme.spacing(0.5, 2),

      borderTop: `1px solid ${palette.divider}`,

      backgroundColor: palette.surfaces.footer,

      color: palette.text.secondary,

      fontSize: '0.6875rem',
    },
  };
}

/* =========================================================
   STATUS CHIP STYLE FACTORY
========================================================= */

export function createStatusChipStyles(theme, status, category = 'project') {
  const palette = theme.palette;

  const registries = {
    project: palette.statuses.project,
    revision: palette.statuses.revision,
    service: palette.statuses.service,
    autosave: palette.statuses.autosave,
    recovery: palette.statuses.recovery,

    validation: palette.manufacturing.statuses,

    severity: palette.manufacturing.severity,
  };

  const registry = Object.hasOwn(registries, category) ? registries[category] : registries.project;

  const normalized = String(status ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  const fallback = {
    color: palette.semantic.neutral.foreground,
    background: palette.semantic.neutral.background,
    border: palette.semantic.neutral.border,
  };

  const token = Object.hasOwn(registry, normalized)
    ? registry[normalized]
    : (registry.unknown ?? fallback);

  return {
    color: token.color,

    backgroundColor: token.background,

    border: `1px solid ${token.border}`,

    borderRadius: RADIUS_TOKENS.sm,

    fontWeight: 600,

    fontSize: '0.6875rem',

    '& .MuiChip-icon': {
      color: token.icon ?? token.color,
    },

    '& .MuiChip-deleteIcon': {
      color: token.color,
    },
  };
}

/* =========================================================
   KEYBOARD SHORTCUT STYLES
========================================================= */

export function createKeyboardShortcutStyles(theme) {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',

    minWidth: 20,
    minHeight: 20,

    padding: theme.spacing(0.25, 0.625),

    backgroundColor: theme.palette.surfaces.recessed,

    color: theme.palette.text.secondary,

    border: `1px solid ${theme.palette.borders.default}`,

    borderBottomWidth: 2,

    borderRadius: RADIUS_TOKENS.xs,

    fontFamily: TYPOGRAPHY_TOKENS.monospaceFontFamily,

    fontSize: '0.625rem',

    lineHeight: 1.2,

    whiteSpace: 'nowrap',
  };
}

/* =========================================================
   DASHBOARD STYLE FACTORY
========================================================= */

export function createDashboardStyles(theme) {
  const palette = theme.palette;

  return {
    page: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(3),
      minWidth: 0,
    },

    pageHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: theme.spacing(2),
    },

    statisticsGrid: {
      display: 'grid',

      gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',

      gap: theme.spacing(2),

      [theme.breakpoints.down('lg')]: {
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      },

      [theme.breakpoints.down('sm')]: {
        gridTemplateColumns: 'minmax(0, 1fr)',
      },
    },

    statisticCard: {
      minWidth: 0,

      padding: theme.spacing(2.5),

      borderRadius: RADIUS_TOKENS.lg,

      border: `1px solid ${palette.borders.default}`,

      backgroundColor: palette.surfaces.card,

      boxShadow: palette.elevation.xs,
    },

    statisticIcon: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',

      width: 44,
      height: 44,

      borderRadius: RADIUS_TOKENS.md,

      color: palette.primary.main,

      backgroundColor: palette.interaction.selected,
    },

    statisticValue: {
      ...theme.typography.metricValue,
      color: palette.text.primary,
    },

    statisticLabel: {
      ...theme.typography.metricLabel,
      color: palette.text.secondary,
    },

    chartCard: {
      minWidth: 0,

      padding: theme.spacing(2),

      backgroundColor: palette.surfaces.card,

      border: `1px solid ${palette.borders.default}`,

      borderRadius: RADIUS_TOKENS.lg,
    },

    emptyState: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',

      gap: theme.spacing(1.5),

      padding: theme.spacing(6, 2),

      textAlign: 'center',

      color: palette.text.secondary,
    },
  };
}

/* =========================================================
   THEME METADATA
========================================================= */

function createThemeMetadata(options) {
  return {
    name: DESIGN_SYSTEM_NAME,

    version: THEME_VERSION,

    designSystemVersion: DESIGN_SYSTEM_VERSION,

    mode: options.resolvedMode,

    highContrast: options.highContrast,

    reducedMotion: options.reducedMotion,

    fontScale: options.fontScale,

    responsiveTypography: options.responsiveTypography,

    direction: options.direction,
  };
}

/* =========================================================
   CUSTOM JEWELCAD THEME EXTENSIONS
========================================================= */

function createJewelCadExtensions(theme, options) {
  return {
    metadata: deepFreeze(createThemeMetadata(options)),

    tokens: deepFreeze({
      spacing: SPACING_TOKENS,
      radius: RADIUS_TOKENS,
      layout: LAYOUT_TOKENS,
      typography: TYPOGRAPHY_TOKENS,
      animation: ANIMATION_TOKENS,
      accessibility: ACCESSIBILITY_TOKENS,
      components: COMPONENT_SIZE_TOKENS,
      zIndex: Z_INDEX_TOKENS,
    }),

    colors: getDesignTokens(options.resolvedMode),

    layout: LAYOUT_TOKENS,

    accessibility: deepFreeze({
      highContrast: options.highContrast,
      reducedMotion: options.reducedMotion,
      fontScale: options.fontScale,

      focusVisible: createFocusVisibleStyles(theme),
    }),

    styles: {
      application: createApplicationShellStyles(theme),

      dashboard: createDashboardStyles(theme),

      workspace: createCadWorkspaceStyles(theme),

      scrollbar: createScrollbarStyles(theme),

      keyboardShortcut: createKeyboardShortcutStyles(theme),
    },

    cssVariables: createGlobalThemeVariables(theme),
  };
}

/* =========================================================
   BASE MATERIAL UI THEME OPTIONS
========================================================= */

function createBaseThemeOptions(options) {
  return {
    direction: options.direction,

    palette: getPalette(options.resolvedMode, {
      highContrast: options.highContrast,
    }),

    breakpoints: {
      values: {
        ...THEME_BREAKPOINTS,
      },
    },

    spacing: SPACING_UNIT,

    shape: {
      borderRadius: RADIUS_TOKENS.md,
    },

    typography: createTypography(options.fontScale),

    shadows: createShadows(options.resolvedMode),

    transitions: createTransitions(options.reducedMotion),

    zIndex: {
      mobileStepper: Z_INDEX_TOKENS.mobileStepper,
      speedDial: Z_INDEX_TOKENS.speedDial,
      appBar: Z_INDEX_TOKENS.appBar,
      drawer: Z_INDEX_TOKENS.drawer,
      modal: Z_INDEX_TOKENS.modal,
      snackbar: Z_INDEX_TOKENS.snackbar,
      tooltip: Z_INDEX_TOKENS.tooltip,
    },
  };
}

/* =========================================================
   THEME FACTORY

   Two-stage creation ensures component overrides receive
   the fully initialized Material UI theme utilities.
========================================================= */

export function createJewelCadTheme(options = {}) {
  const normalized = normalizeThemeOptions(options);

  let theme = createTheme(createBaseThemeOptions(normalized));

  if (normalized.responsiveTypography) {
    theme = responsiveFontSizes(theme, {
      breakpoints: ['sm', 'md', 'lg'],

      factor: 2,

      disableAlign: false,

      variants: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'pageTitle', 'sectionTitle', 'metricValue'],
    });
  }

  theme = createTheme(theme, {
    components: createComponentOverrides(theme, normalized),
  });

  theme.jewelcad = createJewelCadExtensions(theme, normalized);

  return theme;
}

/* =========================================================
   THEME CACHE

   Cache keys include all options affecting theme output.
   Native CAD geometry is never stored in this cache.
========================================================= */

const themeCache = new Map();

export function createThemeCacheKey(options = {}) {
  const normalized = normalizeThemeOptions(options);

  return JSON.stringify({
    version: THEME_VERSION,

    mode: normalized.resolvedMode,

    highContrast: normalized.highContrast,

    reducedMotion: normalized.reducedMotion,

    fontScale: normalized.fontScale,

    responsiveTypography: normalized.responsiveTypography,

    direction: normalized.direction,
  });
}

function enforceThemeCacheLimit() {
  while (themeCache.size > THEME_CACHE_MAX_SIZE) {
    const oldestKey = themeCache.keys().next().value;

    themeCache.delete(oldestKey);
  }
}

export function getTheme(options = {}) {
  const normalized = normalizeThemeOptions(options);

  const key = createThemeCacheKey(normalized);

  if (themeCache.has(key)) {
    const cachedTheme = themeCache.get(key);

    themeCache.delete(key);
    themeCache.set(key, cachedTheme);

    return cachedTheme;
  }

  const theme = createJewelCadTheme(normalized);

  themeCache.set(key, theme);

  enforceThemeCacheLimit();

  return theme;
}

export function clearThemeCache() {
  themeCache.clear();
}

export function getThemeCacheSize() {
  return themeCache.size;
}

export function getThemeCacheStatistics() {
  return {
    size: themeCache.size,

    maximumSize: THEME_CACHE_MAX_SIZE,

    evictionPolicy: 'least-recently-used',

    keys: [...themeCache.keys()],
  };
}

/* =========================================================
   LIGHT AND DARK THEME FACTORIES
========================================================= */

export function createLightTheme(options = {}) {
  return createJewelCadTheme({
    ...options,
    mode: THEME_MODES.LIGHT,
  });
}

export function createDarkTheme(options = {}) {
  return createJewelCadTheme({
    ...options,
    mode: THEME_MODES.DARK,
  });
}

export function getLightTheme(options = {}) {
  return getTheme({
    ...options,
    mode: THEME_MODES.LIGHT,
  });
}

export function getDarkTheme(options = {}) {
  return getTheme({
    ...options,
    mode: THEME_MODES.DARK,
  });
}

export function getSystemTheme(options = {}) {
  return getTheme({
    ...options,
    mode: THEME_MODES.SYSTEM,
  });
}

export function getHighContrastTheme(mode = DEFAULT_THEME_MODE, options = {}) {
  return getTheme({
    ...options,
    mode,
    highContrast: true,
  });
}

export function getReducedMotionTheme(mode = DEFAULT_THEME_MODE, options = {}) {
  return getTheme({
    ...options,
    mode,
    reducedMotion: true,
  });
}

/* =========================================================
   THEME ACCESSORS
========================================================= */

export function getWorkspaceStyles(theme = getTheme()) {
  return theme.jewelcad.styles.workspace;
}

export function getApplicationStyles(theme = getTheme()) {
  return theme.jewelcad.styles.application;
}

export function getDashboardStyles(theme = getTheme()) {
  return theme.jewelcad.styles.dashboard;
}

export function getThemeMetadata(theme = getTheme()) {
  return theme.jewelcad.metadata;
}

export function getThemeCssVariables(theme = getTheme()) {
  return {
    ...theme.jewelcad.cssVariables,
  };
}

/* =========================================================
   SAFE THEME TOKEN LOOKUP
========================================================= */

const FORBIDDEN_THEME_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

export function getThemeToken(theme, path, fallback = undefined) {
  if (!theme || typeof path !== 'string' || path.length === 0 || path.length > 256) {
    return fallback;
  }

  const segments = path.split('.');

  let current = theme;

  for (const segment of segments) {
    if (
      !segment ||
      FORBIDDEN_THEME_KEYS.has(segment) ||
      current === null ||
      typeof current !== 'object' ||
      !Object.hasOwn(current, segment)
    ) {
      return fallback;
    }

    current = current[segment];
  }

  return current ?? fallback;
}

/* =========================================================
   THEME VALIDATION
========================================================= */

function validateThemeStructure(theme, errors) {
  if (theme.palette?.mode !== THEME_MODES.LIGHT && theme.palette?.mode !== THEME_MODES.DARK) {
    errors.push('Invalid resolved theme mode.');
  }

  if (!Array.isArray(theme.shadows) || theme.shadows.length !== 25) {
    errors.push('Material UI requires exactly 25 shadow entries.');
  }

  if (typeof theme.spacing !== 'function') {
    errors.push('Theme spacing utility is missing.');
  }

  if (typeof theme.breakpoints?.up !== 'function') {
    errors.push('Theme breakpoint utility is missing.');
  }

  if (typeof theme.transitions?.create !== 'function') {
    errors.push('Theme transition utility is missing.');
  }

  if (!theme.components?.MuiCssBaseline) {
    errors.push('Global CSS baseline is missing.');
  }

  if (!theme.jewelcad?.styles?.workspace) {
    errors.push('CAD workspace styles are missing.');
  }

  if (!theme.palette?.cad?.viewport) {
    errors.push('CAD viewport palette is missing.');
  }

  if (!theme.palette?.manufacturing?.statuses) {
    errors.push('Manufacturing validation colors are missing.');
  }
}

function validateThemeAccessibility(theme, errors) {
  if (!theme.jewelcad?.accessibility) {
    errors.push('Accessibility configuration is missing.');
    return;
  }

  if (!theme.palette?.accessibility?.focusRing) {
    errors.push('Focus ring color is missing.');
  }

  if (theme.jewelcad.accessibility.reducedMotion) {
    const durations = Object.values(theme.transitions?.duration ?? {});

    if (durations.some((duration) => duration !== 0)) {
      errors.push('Reduced motion theme contains nonzero transition durations.');
    }
  }
}

export function validateTheme(theme) {
  const errors = [];

  if (!theme || typeof theme !== 'object') {
    return {
      valid: false,
      errors: ['Theme must be an object.'],
    };
  }

  validateThemeStructure(theme, errors);

  validateThemeAccessibility(theme, errors);

  return {
    valid: errors.length === 0,
    errors,
  };
}

/* =========================================================
   IMMUTABLE THEME CONFIGURATION
========================================================= */

export const THEME_CONFIG = deepFreeze({
  name: DESIGN_SYSTEM_NAME,

  version: THEME_VERSION,

  designSystemVersion: DESIGN_SYSTEM_VERSION,

  defaultMode: DEFAULT_THEME_MODE,

  supportedModes: [...SUPPORTED_THEME_MODES],

  spacingUnit: SPACING_UNIT,

  spacing: SPACING_TOKENS,

  radius: RADIUS_TOKENS,

  layout: LAYOUT_TOKENS,

  typography: TYPOGRAPHY_TOKENS,

  breakpoints: THEME_BREAKPOINTS,

  animation: ANIMATION_TOKENS,

  accessibility: ACCESSIBILITY_TOKENS,

  componentSizes: COMPONENT_SIZE_TOKENS,

  zIndex: Z_INDEX_TOKENS,

  cache: {
    enabled: true,
    maximumSize: THEME_CACHE_MAX_SIZE,
    evictionPolicy: 'least-recently-used',
  },

  features: {
    themeSwitcher: config.enableThemeSwitcher !== false,

    persistence: config.persistTheme !== false,

    responsiveTypography: config.responsive !== false,

    highContrast: true,

    reducedMotion: true,

    systemTheme: true,

    cssVariables: true,

    cadWorkspaceStyles: true,
  },
});

/* =========================================================
   PRECONFIGURED THEMES

   Deterministic initial themes.
   Browser preferences are resolved by getTheme() or
   the upcoming ThemeContext provider.
========================================================= */

export const lightTheme = getTheme({
  mode: THEME_MODES.LIGHT,
  systemMode: THEME_MODES.LIGHT,
  systemReducedMotion: false,
  reducedMotion: false,
});

export const darkTheme = getTheme({
  mode: THEME_MODES.DARK,
  systemMode: THEME_MODES.DARK,
  systemReducedMotion: false,
  reducedMotion: false,
});

export const defaultTheme = getTheme({
  mode: DEFAULT_THEME_MODE,
  systemMode: THEME_MODES.DARK,
  systemReducedMotion: false,
  reducedMotion: false,
});

/* =========================================================
   CENTRALIZED THEME SERVICE
========================================================= */

export const themeService = Object.freeze({
  createJewelCadTheme,

  getTheme,

  createLightTheme,

  createDarkTheme,

  getLightTheme,

  getDarkTheme,

  getSystemTheme,

  getHighContrastTheme,

  getReducedMotionTheme,

  normalizeThemeOptions,

  normalizeFontScale,

  resolveReducedMotion,

  getSystemReducedMotion,

  subscribeToReducedMotion,

  createThemeCacheKey,

  clearThemeCache,

  getThemeCacheSize,

  getThemeCacheStatistics,

  createTypography,

  createShadows,

  createTransitions,

  createComponentOverrides,

  createFocusVisibleStyles,

  createScrollbarStyles,

  createGlobalThemeVariables,

  createCadWorkspaceStyles,

  createApplicationShellStyles,

  createDashboardStyles,

  createStatusChipStyles,

  createKeyboardShortcutStyles,

  getWorkspaceStyles,

  getApplicationStyles,

  getDashboardStyles,

  getThemeMetadata,

  getThemeCssVariables,

  getThemeToken,

  validateTheme,
});

/* =========================================================
   PUBLIC RE-EXPORTS
========================================================= */

export {
  THEME_MODES,
  DEFAULT_THEME_MODE,
  SUPPORTED_THEME_MODES,
  getPalette,
  getDesignTokens,
  resolveThemeMode,
  normalizeThemeMode,
  getSystemThemeMode,
} from './palette.js';

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default defaultTheme;

/* =========================================================
   IMPLEMENTATION NOTES

   1. Existing appConfig.js and palette.js remain unchanged.

   2. Material UI v7 createTheme is used.

   3. The established JewelCAD light/dark palette remains
      the authoritative source of application colors.

   4. Spacing uses an 8px base unit. Additional component
      dimensions, radii and z-index values are selected
      design defaults.

   5. Immutable design tokens are separated from Material
      UI theme instances. Cached theme instances must be
      treated as read-only by consuming components.

   6. Theme caching uses a bounded 16-entry LRU cache.

   7. Browser preference subscriptions and persistent theme
      state will be connected in ThemeContext.jsx.

   8. CssBaseline must be mounted by the application
      provider for global styles and CSS variables to apply.

   9. CAD workspace styles are reusable style objects.
      They must be consumed through sx or styled components
      when workspace UI components are implemented.

   10. CSS z-index values do not control Three.js rendering
       order, depth testing or native CAD geometry.

   11. Resize handles require keyboard-operable separator
       behavior and accessible names in their UI components.

   12. High contrast mode improves selected design tokens.
       Complete WCAG compliance requires component-level
       keyboard, contrast and screen-reader testing.

   13. Reduced motion styling applies to DOM components.
       Three.js animations and camera transitions must
       independently respect the reduced motion setting.

   14. No Redux, Zustand, storage, authentication or CAD
       geometry business logic is modified.

   15. Source code has not been executed against the local
       repository. Syntax, lint, Material UI compatibility
       and browser rendering verification remain pending.
========================================================= */

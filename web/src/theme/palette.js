import appConfig from '../config/appConfig.js';
import * as cadConstants from '../constants/cadConstants.js';

/* =========================================================
   JEWELCAD STUDIO
   CENTRALIZED DESIGN SYSTEM
========================================================= */

export const DESIGN_SYSTEM_NAME = 'JewelCAD Studio';

export const DESIGN_SYSTEM_VERSION = '1.0.0';

/* =========================================================
   IMMUTABILITY UTILITIES
========================================================= */

export function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
}

/* =========================================================
   THEME MODES
========================================================= */

export const THEME_MODES = deepFreeze({
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
});

export const SUPPORTED_THEME_MODES = deepFreeze([
  THEME_MODES.LIGHT,
  THEME_MODES.DARK,
  THEME_MODES.SYSTEM,
]);

export const DEFAULT_THEME_MODE = SUPPORTED_THEME_MODES.includes(appConfig.theme.defaultMode)
  ? appConfig.theme.defaultMode
  : THEME_MODES.DARK;

export const THEME_MODE_LABELS = deepFreeze({
  light: 'Light',
  dark: 'Dark',
  system: 'System',
});

/* =========================================================
   CORE BRAND COLORS
========================================================= */

export const BRAND_COLORS = deepFreeze({
  primary: {
    50: '#F0FDFA',
    100: '#CCFBF1',
    200: '#99F6E4',
    300: '#5EEAD4',
    400: '#2DD4BF',
    500: '#14B8A6',
    600: '#0D9488',
    700: '#0F766E',
    800: '#115E59',
    900: '#134E4A',
    950: '#042F2E',
  },

  secondary: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
    950: '#451A03',
  },

  luxury: {
    gold: '#D4AF37',
    champagne: '#F7E7CE',
    roseGold: '#B76E79',
    silver: '#C0C0C0',
    platinum: '#E5E4E2',
    bronze: '#CD7F32',
  },

  black: '#000000',
  white: '#FFFFFF',
  transparent: 'transparent',
});

/* =========================================================
   NEUTRAL COLOR SCALE
========================================================= */

export const NEUTRAL_COLORS = deepFreeze({
  0: '#FFFFFF',
  50: '#F8FAFC',
  100: '#F1F5F9',
  200: '#E2E8F0',
  300: '#CBD5E1',
  400: '#94A3B8',
  500: '#64748B',
  600: '#475569',
  700: '#334155',
  800: '#1E293B',
  900: '#0F172A',
  950: '#020617',
});

/* =========================================================
   PROFESSIONAL CAD GRAY SCALE
========================================================= */

export const CAD_GRAY_COLORS = deepFreeze({
  50: '#F9FAFB',
  100: '#F3F4F6',
  200: '#E5E7EB',
  300: '#D1D5DB',
  400: '#9CA3AF',
  500: '#6B7280',
  600: '#4B5563',
  700: '#374151',
  800: '#1F2937',
  900: '#111827',
  950: '#030712',
});

/* =========================================================
   SEMANTIC COLOR SCALES
========================================================= */

export const SEMANTIC_COLORS = deepFreeze({
  success: {
    50: '#F0FDF4',
    100: '#DCFCE7',
    200: '#BBF7D0',
    300: '#86EFAC',
    400: '#4ADE80',
    500: '#22C55E',
    600: '#16A34A',
    700: '#15803D',
    800: '#166534',
    900: '#14532D',
  },

  error: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',
    500: '#EF4444',
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D',
  },

  warning: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },

  info: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
  },

  critical: {
    light: '#BE123C',
    main: '#E11D48',
    dark: '#FB7185',
  },

  purple: {
    light: '#F3E8FF',
    main: '#9333EA',
    dark: '#C084FC',
  },
});

/* =========================================================
   COLOR VALIDATION
========================================================= */

export function isHexColor(value) {
  return typeof value === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
}

export function normalizeHexColor(value) {
  if (!isHexColor(value)) {
    throw new TypeError('Expected a valid three-digit or six-digit hex color.');
  }

  const hex = value.slice(1);

  if (hex.length === 3) {
    return `#${hex
      .split('')
      .map((character) => character.repeat(2))
      .join('')
      .toUpperCase()}`;
  }

  return `#${hex.toUpperCase()}`;
}

function assertRange(value, minimum, maximum, label) {
  if (!Number.isFinite(value) || value < minimum || value > maximum) {
    throw new RangeError(`${label} must be between ${minimum} and ${maximum}.`);
  }

  return value;
}

/* =========================================================
   COLOR CONVERSION
========================================================= */

export function hexToRgb(color) {
  const hex = normalizeHexColor(color).slice(1);

  return {
    r: Number.parseInt(hex.slice(0, 2), 16),
    g: Number.parseInt(hex.slice(2, 4), 16),
    b: Number.parseInt(hex.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }) {
  return `#${[r, g, b]
    .map((channel) =>
      Math.round(assertRange(channel, 0, 255, 'RGB channel'))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
    .toUpperCase()}`;
}

export function hexToRgbArray(color) {
  const { r, g, b } = hexToRgb(color);

  return [r, g, b];
}

export function hexToNormalizedRgb(color) {
  const { r, g, b } = hexToRgb(color);

  return [r / 255, g / 255, b / 255];
}

/* =========================================================
   ALPHA AND COLOR BLENDING
========================================================= */

export function withAlpha(color, opacity = 1) {
  assertRange(opacity, 0, 1, 'Opacity');

  const { r, g, b } = hexToRgb(color);

  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export function mixColors(first, second, amount = 0.5) {
  assertRange(amount, 0, 1, 'Mix amount');

  const firstRgb = hexToRgb(first);
  const secondRgb = hexToRgb(second);

  return rgbToHex({
    r: firstRgb.r + (secondRgb.r - firstRgb.r) * amount,
    g: firstRgb.g + (secondRgb.g - firstRgb.g) * amount,
    b: firstRgb.b + (secondRgb.b - firstRgb.b) * amount,
  });
}

export function lightenColor(color, amount = 0.1) {
  return mixColors(color, BRAND_COLORS.white, amount);
}

export function darkenColor(color, amount = 0.1) {
  return mixColors(color, BRAND_COLORS.black, amount);
}

export function compositeColor(foreground, background, opacity = 1) {
  return mixColors(background, foreground, opacity);
}

/* =========================================================
   WCAG ACCESSIBILITY CONSTANTS
========================================================= */

export const ACCESSIBILITY_CONTRAST = deepFreeze({
  AA_NORMAL_TEXT: 4.5,
  AA_LARGE_TEXT: 3,
  AAA_NORMAL_TEXT: 7,
  AAA_LARGE_TEXT: 4.5,
  NON_TEXT_COMPONENT: 3,
  FOCUS_INDICATOR: 3,
});

/* =========================================================
   WCAG RELATIVE LUMINANCE
========================================================= */

function linearizeSrgb(channel) {
  const normalized = channel / 255;

  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

export function getRelativeLuminance(color) {
  const { r, g, b } = hexToRgb(color);

  return 0.2126 * linearizeSrgb(r) + 0.7152 * linearizeSrgb(g) + 0.0722 * linearizeSrgb(b);
}

export function getContrastRatio(first, second) {
  const firstLuminance = getRelativeLuminance(first);
  const secondLuminance = getRelativeLuminance(second);

  const lighter = Math.max(firstLuminance, secondLuminance);

  const darker = Math.min(firstLuminance, secondLuminance);

  return (lighter + 0.05) / (darker + 0.05);
}

export function getContrastText(background) {
  const whiteRatio = getContrastRatio(background, BRAND_COLORS.white);

  const blackRatio = getContrastRatio(background, BRAND_COLORS.black);

  return whiteRatio >= blackRatio ? BRAND_COLORS.white : BRAND_COLORS.black;
}

export function meetsContrastRequirement(
  foreground,
  background,
  minimumRatio = ACCESSIBILITY_CONTRAST.AA_NORMAL_TEXT,
) {
  assertRange(minimumRatio, 1, 21, 'Contrast ratio');

  return getContrastRatio(foreground, background) >= minimumRatio;
}

export function getContrastReport(foreground, background) {
  const ratio = getContrastRatio(foreground, background);

  return {
    foreground: normalizeHexColor(foreground),
    background: normalizeHexColor(background),

    ratio: Number(ratio.toFixed(3)),

    aaNormal: ratio >= ACCESSIBILITY_CONTRAST.AA_NORMAL_TEXT,

    aaLarge: ratio >= ACCESSIBILITY_CONTRAST.AA_LARGE_TEXT,

    aaaNormal: ratio >= ACCESSIBILITY_CONTRAST.AAA_NORMAL_TEXT,

    aaaLarge: ratio >= ACCESSIBILITY_CONTRAST.AAA_LARGE_TEXT,

    nonText: ratio >= ACCESSIBILITY_CONTRAST.NON_TEXT_COMPONENT,
  };
}

export function ensureAccessibleForeground(
  foreground,
  background,
  minimumRatio = ACCESSIBILITY_CONTRAST.AA_NORMAL_TEXT,
) {
  const normalized = normalizeHexColor(foreground);

  assertRange(minimumRatio, 1, 21, 'Contrast ratio');

  if (meetsContrastRequirement(normalized, background, minimumRatio)) {
    return normalized;
  }

  const target = getContrastText(background);

  if (!meetsContrastRequirement(target, background, minimumRatio)) {
    throw new RangeError('Requested contrast cannot be achieved on this background.');
  }

  let lower = 0;
  let upper = 1;
  let result = target;

  for (let iteration = 0; iteration < 24; iteration += 1) {
    const amount = (lower + upper) / 2;

    const candidate = mixColors(normalized, target, amount);

    if (meetsContrastRequirement(candidate, background, minimumRatio)) {
      result = candidate;
      upper = amount;
    } else {
      lower = amount;
    }
  }

  return result;
}

/* =========================================================
   THEME MODE UTILITIES
========================================================= */

export function isValidThemeMode(mode) {
  return SUPPORTED_THEME_MODES.includes(mode);
}

export function normalizeThemeMode(mode, fallback = DEFAULT_THEME_MODE) {
  const normalized = typeof mode === 'string' ? mode.trim().toLowerCase() : null;

  if (isValidThemeMode(normalized)) {
    return normalized;
  }

  return isValidThemeMode(fallback) ? fallback : THEME_MODES.DARK;
}

export function getSystemThemeMode() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return THEME_MODES.DARK;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? THEME_MODES.DARK
    : THEME_MODES.LIGHT;
}

export function resolveThemeMode(mode = DEFAULT_THEME_MODE, systemMode = getSystemThemeMode()) {
  const normalized = normalizeThemeMode(mode);

  if (normalized === THEME_MODES.SYSTEM) {
    return systemMode === THEME_MODES.LIGHT ? THEME_MODES.LIGHT : THEME_MODES.DARK;
  }

  return normalized;
}

export function isDarkTheme(mode, systemMode) {
  return resolveThemeMode(mode, systemMode) === THEME_MODES.DARK;
}

export function isLightTheme(mode, systemMode) {
  return resolveThemeMode(mode, systemMode) === THEME_MODES.LIGHT;
}

export function getOppositeThemeMode(mode, systemMode) {
  return isDarkTheme(mode, systemMode) ? THEME_MODES.LIGHT : THEME_MODES.DARK;
}

export function getNextThemeMode(mode) {
  const normalized = normalizeThemeMode(mode);

  const index = SUPPORTED_THEME_MODES.indexOf(normalized);

  return SUPPORTED_THEME_MODES[(index + 1) % SUPPORTED_THEME_MODES.length];
}

export function subscribeToSystemTheme(listener, { emitInitial = true } = {}) {
  if (typeof listener !== 'function') {
    throw new TypeError('Theme listener must be a function.');
  }

  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    if (emitInitial) {
      listener(THEME_MODES.DARK);
    }

    return () => {};
  }

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function handleChange(event) {
    listener(event.matches ? THEME_MODES.DARK : THEME_MODES.LIGHT);
  }

  if (emitInitial) {
    handleChange(mediaQuery);
  }

  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }

  mediaQuery.addListener?.(handleChange);

  return () => {
    mediaQuery.removeListener?.(handleChange);
  };
}

/* =========================================================
   XYZ AXIS COLOR INTEGRATION
========================================================= */

const configuredAxisColors = appConfig.grid.axisColors ?? {};

const constantAxisColors = cadConstants.AXIS_COLORS ?? cadConstants.CAD_AXIS_COLORS ?? {};

function resolveAxisColor(axis, fallback) {
  const candidates = [
    configuredAxisColors[axis],
    constantAxisColors[axis],
    constantAxisColors[axis.toUpperCase()],
    fallback,
  ];

  return normalizeHexColor(candidates.find(isHexColor));
}

export const AXIS_COLORS = deepFreeze({
  x: resolveAxisColor('x', '#EF4444'),
  y: resolveAxisColor('y', '#22C55E'),
  z: resolveAxisColor('z', '#3B82F6'),
});

export const AXIS_COLOR_LABELS = deepFreeze({
  x: 'X Axis',
  y: 'Y Axis',
  z: 'Z Axis',
});

/* =========================================================
   LIGHT THEME SURFACES
========================================================= */

export const LIGHT_SURFACES = deepFreeze({
  application: '#F8FAFC',
  paper: '#FFFFFF',
  canvas: '#F1F5F9',

  sidebar: '#FFFFFF',
  sidebarHover: '#F1F5F9',
  sidebarSelected: '#CCFBF1',

  header: '#FFFFFF',
  footer: '#F8FAFC',

  toolbar: '#FFFFFF',
  toolbarHover: '#F1F5F9',
  toolbarSelected: '#CCFBF1',

  panel: '#FFFFFF',
  panelSecondary: '#F8FAFC',
  panelHeader: '#F1F5F9',

  card: '#FFFFFF',
  cardHover: '#F8FAFC',

  elevated: '#FFFFFF',
  recessed: '#F1F5F9',

  input: '#FFFFFF',
  inputHover: '#F8FAFC',
  inputDisabled: '#F1F5F9',

  dialog: '#FFFFFF',
  popover: '#FFFFFF',
  menu: '#FFFFFF',

  table: '#FFFFFF',
  tableHeader: '#F1F5F9',
  tableStripe: '#F8FAFC',
  tableHover: '#F0FDFA',
  tableSelected: '#CCFBF1',

  tooltip: '#111827',

  statusBar: '#F1F5F9',
  commandLine: '#FFFFFF',

  scrollbarTrack: '#F1F5F9',
  scrollbarThumb: '#CBD5E1',
  scrollbarThumbHover: '#94A3B8',

  skeleton: '#E2E8F0',
  skeletonHighlight: '#F8FAFC',
});

/* =========================================================
   DARK THEME SURFACES
========================================================= */

export const DARK_SURFACES = deepFreeze({
  application: '#111827',
  paper: '#1F2937',
  canvas: '#0B1120',

  sidebar: '#111827',
  sidebarHover: '#1F2937',
  sidebarSelected: '#134E4A',

  header: '#111827',
  footer: '#111827',

  toolbar: '#1F2937',
  toolbarHover: '#374151',
  toolbarSelected: '#134E4A',

  panel: '#1F2937',
  panelSecondary: '#111827',
  panelHeader: '#182230',

  card: '#1F2937',
  cardHover: '#273449',

  elevated: '#273449',
  recessed: '#0B1120',

  input: '#111827',
  inputHover: '#182230',
  inputDisabled: '#273449',

  dialog: '#1F2937',
  popover: '#273449',
  menu: '#1F2937',

  table: '#1F2937',
  tableHeader: '#111827',
  tableStripe: '#182230',
  tableHover: '#273449',
  tableSelected: '#134E4A',

  tooltip: '#F3F4F6',

  statusBar: '#111827',
  commandLine: '#0B1120',

  scrollbarTrack: '#111827',
  scrollbarThumb: '#4B5563',
  scrollbarThumbHover: '#6B7280',

  skeleton: '#374151',
  skeletonHighlight: '#4B5563',
});

/* =========================================================
   TYPOGRAPHY COLORS
========================================================= */

export const LIGHT_TEXT_COLORS = deepFreeze({
  primary: '#111827',
  secondary: '#475569',
  tertiary: '#64748B',
  disabled: '#94A3B8',
  placeholder: '#64748B',

  inverse: '#FFFFFF',

  heading: '#0F172A',
  subtitle: '#334155',
  caption: '#64748B',

  link: '#0F766E',
  linkHover: '#115E59',
  linkVisited: '#7E22CE',

  selected: '#115E59',
  accent: '#0F766E',

  success: '#166534',
  error: '#B91C1C',
  warning: '#92400E',
  info: '#1D4ED8',

  tooltip: '#FFFFFF',
  code: '#0F766E',
});

export const DARK_TEXT_COLORS = deepFreeze({
  primary: '#F3F4F6',
  secondary: '#CBD5E1',
  tertiary: '#9CA3AF',
  disabled: '#6B7280',
  placeholder: '#9CA3AF',

  inverse: '#111827',

  heading: '#F8FAFC',
  subtitle: '#E2E8F0',
  caption: '#9CA3AF',

  link: '#5EEAD4',
  linkHover: '#99F6E4',
  linkVisited: '#D8B4FE',

  selected: '#CCFBF1',
  accent: '#2DD4BF',

  success: '#86EFAC',
  error: '#FCA5A5',
  warning: '#FCD34D',
  info: '#93C5FD',

  tooltip: '#111827',
  code: '#5EEAD4',
});

/* =========================================================
   BORDER AND DIVIDER COLORS
========================================================= */

export const LIGHT_BORDER_COLORS = deepFreeze({
  default: '#E2E8F0',
  subtle: '#F1F5F9',
  strong: '#CBD5E1',
  interactive: '#64748B',

  divider: '#E2E8F0',

  hover: '#94A3B8',
  focus: '#0F766E',
  selected: '#0D9488',

  disabled: '#E2E8F0',

  success: '#16A34A',
  error: '#DC2626',
  warning: '#D97706',
  info: '#2563EB',

  panel: '#E2E8F0',
  viewport: '#CBD5E1',
});

export const DARK_BORDER_COLORS = deepFreeze({
  default: '#374151',
  subtle: '#273449',
  strong: '#4B5563',
  interactive: '#94A3B8',

  divider: '#374151',

  hover: '#6B7280',
  focus: '#2DD4BF',
  selected: '#14B8A6',

  disabled: '#374151',

  success: '#4ADE80',
  error: '#F87171',
  warning: '#FBBF24',
  info: '#60A5FA',

  panel: '#374151',
  viewport: '#4B5563',
});

/* =========================================================
   INTERACTION OPACITY TOKENS
========================================================= */

export const OPACITY_TOKENS = deepFreeze({
  disabled: 0.38,
  disabledBackground: 0.12,

  hoverLight: 0.04,
  hoverDark: 0.08,

  selectedLight: 0.12,
  selectedDark: 0.16,

  focusLight: 0.12,
  focusDark: 0.16,

  activatedLight: 0.12,
  activatedDark: 0.24,

  overlayLight: 0.4,
  overlayDark: 0.65,

  ghostGeometry: 0.2,
  transparentGeometry: 0.35,
  hiddenGeometry: 0.08,

  gridMinor: 0.35,
  gridMajor: 0.65,

  selectionFill: 0.18,
  hoverFill: 0.1,
});

/* =========================================================
   LIGHT INTERACTION COLORS
========================================================= */

export const LIGHT_INTERACTION_COLORS = deepFreeze({
  hover: withAlpha('#111827', 0.04),

  selected: withAlpha('#0D9488', 0.12),

  selectedHover: withAlpha('#0D9488', 0.18),

  focus: withAlpha('#0F766E', 0.12),

  focusRing: '#0F766E',

  focusRingSoft: withAlpha('#0F766E', 0.24),

  pressed: withAlpha('#0F766E', 0.2),

  disabled: withAlpha('#111827', 0.38),

  disabledBackground: withAlpha('#111827', 0.12),

  overlay: withAlpha('#000000', 0.4),

  dragOverlay: withAlpha('#0D9488', 0.12),

  dropTarget: '#0F766E',

  ripple: withAlpha('#0D9488', 0.2),
});

/* =========================================================
   DARK INTERACTION COLORS
========================================================= */

export const DARK_INTERACTION_COLORS = deepFreeze({
  hover: withAlpha('#FFFFFF', 0.08),

  selected: withAlpha('#14B8A6', 0.16),

  selectedHover: withAlpha('#14B8A6', 0.24),

  focus: withAlpha('#2DD4BF', 0.16),

  focusRing: '#5EEAD4',

  focusRingSoft: withAlpha('#2DD4BF', 0.24),

  pressed: withAlpha('#2DD4BF', 0.24),

  disabled: withAlpha('#FFFFFF', 0.38),

  disabledBackground: withAlpha('#FFFFFF', 0.12),

  overlay: withAlpha('#000000', 0.65),

  dragOverlay: withAlpha('#2DD4BF', 0.16),

  dropTarget: '#5EEAD4',

  ripple: withAlpha('#2DD4BF', 0.24),
});

/* =========================================================
   LIGHT SEMANTIC TOKENS
========================================================= */

export const LIGHT_SEMANTIC_TOKENS = deepFreeze({
  success: {
    main: '#15803D',
    light: '#4ADE80',
    dark: '#166534',
    contrastText: '#FFFFFF',

    background: '#DCFCE7',
    foreground: '#166534',
    border: '#86EFAC',
    icon: '#15803D',
  },

  error: {
    main: '#B91C1C',
    light: '#F87171',
    dark: '#991B1B',
    contrastText: '#FFFFFF',

    background: '#FEE2E2',
    foreground: '#991B1B',
    border: '#FCA5A5',
    icon: '#DC2626',
  },

  warning: {
    main: '#B45309',
    light: '#FBBF24',
    dark: '#92400E',
    contrastText: '#FFFFFF',

    background: '#FEF3C7',
    foreground: '#92400E',
    border: '#FCD34D',
    icon: '#B45309',
  },

  info: {
    main: '#1D4ED8',
    light: '#60A5FA',
    dark: '#1E40AF',
    contrastText: '#FFFFFF',

    background: '#DBEAFE',
    foreground: '#1E40AF',
    border: '#93C5FD',
    icon: '#2563EB',
  },

  critical: {
    main: '#BE123C',
    background: '#FFE4E6',
    foreground: '#9F1239',
    border: '#FDA4AF',
    icon: '#BE123C',
  },

  neutral: {
    main: '#475569',
    background: '#F1F5F9',
    foreground: '#334155',
    border: '#CBD5E1',
    icon: '#64748B',
  },
});

/* =========================================================
   DARK SEMANTIC TOKENS
========================================================= */

export const DARK_SEMANTIC_TOKENS = deepFreeze({
  success: {
    main: '#4ADE80',
    light: '#86EFAC',
    dark: '#22C55E',
    contrastText: '#052E16',

    background: '#14532D',
    foreground: '#BBF7D0',
    border: '#166534',
    icon: '#4ADE80',
  },

  error: {
    main: '#F87171',
    light: '#FCA5A5',
    dark: '#EF4444',
    contrastText: '#450A0A',

    background: '#7F1D1D',
    foreground: '#FECACA',
    border: '#991B1B',
    icon: '#F87171',
  },

  warning: {
    main: '#FBBF24',
    light: '#FCD34D',
    dark: '#F59E0B',
    contrastText: '#451A03',

    background: '#78350F',
    foreground: '#FDE68A',
    border: '#92400E',
    icon: '#FBBF24',
  },

  info: {
    main: '#60A5FA',
    light: '#93C5FD',
    dark: '#3B82F6',
    contrastText: '#172554',

    background: '#1E3A8A',
    foreground: '#BFDBFE',
    border: '#1E40AF',
    icon: '#60A5FA',
  },

  critical: {
    main: '#FB7185',
    background: '#881337',
    foreground: '#FECDD3',
    border: '#9F1239',
    icon: '#FB7185',
  },

  neutral: {
    main: '#94A3B8',
    background: '#374151',
    foreground: '#E5E7EB',
    border: '#4B5563',
    icon: '#9CA3AF',
  },
});

/* =========================================================
   CAD VIEWPORT - LIGHT MODE
========================================================= */

export const LIGHT_VIEWPORT_COLORS = deepFreeze({
  background: '#E8EDF3',

  backgroundTop: '#F8FAFC',
  backgroundBottom: '#DCE4ED',

  canvas: '#E8EDF3',

  ambientLight: '#FFFFFF',
  hemisphereSky: '#FFFFFF',
  hemisphereGround: '#CBD5E1',

  directionalLight: '#FFFFFF',
  fillLight: '#E0F2FE',

  ground: '#E2E8F0',
  shadow: '#64748B',

  horizon: '#CBD5E1',

  origin: '#334155',

  crosshair: '#334155',

  border: '#CBD5E1',
  activeBorder: '#0F766E',

  overlayBackground: withAlpha('#FFFFFF', 0.92),

  overlayText: '#111827',

  overlayBorder: withAlpha('#64748B', 0.3),

  viewCube: {
    background: '#FFFFFF',
    face: '#E2E8F0',
    faceHover: '#CCFBF1',
    faceActive: '#99F6E4',
    edge: '#94A3B8',
    corner: '#64748B',
    text: '#111827',
    shadow: '#CBD5E1',
  },

  orientation: {
    x: AXIS_COLORS.x,
    y: AXIS_COLORS.y,
    z: AXIS_COLORS.z,

    xLabel: '#B91C1C',
    yLabel: '#166534',
    zLabel: '#1D4ED8',

    inactive: '#94A3B8',
  },

  loading: {
    background: withAlpha('#F8FAFC', 0.9),
    spinner: '#0F766E',
    text: '#334155',
  },
});

/* =========================================================
   CAD VIEWPORT - DARK MODE
========================================================= */

export const DARK_VIEWPORT_COLORS = deepFreeze({
  background: '#0B1120',

  backgroundTop: '#1E293B',
  backgroundBottom: '#020617',

  canvas: '#0B1120',

  ambientLight: '#FFFFFF',
  hemisphereSky: '#E2E8F0',
  hemisphereGround: '#475569',

  directionalLight: '#FFFFFF',
  fillLight: '#DBEAFE',

  ground: '#111827',
  shadow: '#000000',

  horizon: '#334155',

  origin: '#CBD5E1',

  crosshair: '#E5E7EB',

  border: '#374151',
  activeBorder: '#2DD4BF',

  overlayBackground: withAlpha('#111827', 0.92),

  overlayText: '#F3F4F6',

  overlayBorder: withAlpha('#94A3B8', 0.25),

  viewCube: {
    background: '#1F2937',
    face: '#374151',
    faceHover: '#115E59',
    faceActive: '#0F766E',
    edge: '#6B7280',
    corner: '#9CA3AF',
    text: '#F3F4F6',
    shadow: '#000000',
  },

  orientation: {
    x: AXIS_COLORS.x,
    y: AXIS_COLORS.y,
    z: AXIS_COLORS.z,

    xLabel: '#FCA5A5',
    yLabel: '#86EFAC',
    zLabel: '#93C5FD',

    inactive: '#64748B',
  },

  loading: {
    background: withAlpha('#0B1120', 0.9),
    spinner: '#2DD4BF',
    text: '#CBD5E1',
  },
});

/* =========================================================
   CAD GRID COLORS
========================================================= */

export const LIGHT_GRID_COLORS = deepFreeze({
  minor: '#CBD5E1',
  major: '#94A3B8',
  center: '#64748B',

  xAxis: AXIS_COLORS.x,
  yAxis: AXIS_COLORS.y,
  zAxis: AXIS_COLORS.z,

  origin: '#334155',

  activePlane: '#0D9488',
  inactivePlane: '#94A3B8',

  planeFill: withAlpha('#0D9488', 0.06),

  minorOpacity: 0.35,
  majorOpacity: 0.65,
  axisOpacity: 0.9,

  label: '#475569',
});

export const DARK_GRID_COLORS = deepFreeze({
  minor: '#263449',
  major: '#475569',
  center: '#64748B',

  xAxis: AXIS_COLORS.x,
  yAxis: AXIS_COLORS.y,
  zAxis: AXIS_COLORS.z,

  origin: '#E2E8F0',

  activePlane: '#2DD4BF',
  inactivePlane: '#64748B',

  planeFill: withAlpha('#2DD4BF', 0.08),

  minorOpacity: 0.4,
  majorOpacity: 0.65,
  axisOpacity: 0.95,

  label: '#94A3B8',
});

/* =========================================================
   CAD SELECTION COLORS
========================================================= */

export const LIGHT_SELECTION_COLORS = deepFreeze({
  selected: '#0D9488',
  selectedOutline: '#0F766E',
  selectedFill: withAlpha('#0D9488', 0.18),

  primarySelection: '#0F766E',
  secondarySelection: '#2563EB',

  multiSelection: '#7C3AED',

  hover: '#0284C7',
  hoverOutline: '#0369A1',
  hoverFill: withAlpha('#0284C7', 0.1),

  preselection: '#0891B2',

  vertex: '#DC2626',
  edge: '#2563EB',
  face: '#0D9488',

  activeVertex: '#F59E0B',
  activeEdge: '#D97706',
  activeFace: '#F59E0B',

  boxSelection: {
    border: '#2563EB',
    fill: withAlpha('#2563EB', 0.1),
  },

  crossingSelection: {
    border: '#15803D',
    fill: withAlpha('#15803D', 0.1),
  },

  invalidSelection: '#DC2626',
  lockedSelection: '#64748B',
});

export const DARK_SELECTION_COLORS = deepFreeze({
  selected: '#2DD4BF',
  selectedOutline: '#5EEAD4',
  selectedFill: withAlpha('#2DD4BF', 0.18),

  primarySelection: '#5EEAD4',
  secondarySelection: '#60A5FA',

  multiSelection: '#C084FC',

  hover: '#38BDF8',
  hoverOutline: '#7DD3FC',
  hoverFill: withAlpha('#38BDF8', 0.12),

  preselection: '#22D3EE',

  vertex: '#F87171',
  edge: '#60A5FA',
  face: '#2DD4BF',

  activeVertex: '#FBBF24',
  activeEdge: '#FCD34D',
  activeFace: '#FBBF24',

  boxSelection: {
    border: '#60A5FA',
    fill: withAlpha('#60A5FA', 0.14),
  },

  crossingSelection: {
    border: '#4ADE80',
    fill: withAlpha('#4ADE80', 0.14),
  },

  invalidSelection: '#F87171',
  lockedSelection: '#94A3B8',
});

/* =========================================================
   CAD GEOMETRY STATE COLORS
========================================================= */

export const LIGHT_GEOMETRY_COLORS = deepFreeze({
  default: '#94A3B8',

  solid: '#B8C2CC',
  surface: '#93C5FD',
  mesh: '#A5B4FC',

  curve: '#2563EB',
  sketch: '#0F766E',
  point: '#DC2626',

  wireframe: '#475569',
  edge: '#64748B',
  vertex: '#334155',

  construction: '#7C3AED',
  reference: '#64748B',

  valid: '#15803D',
  invalid: '#DC2626',
  warning: '#D97706',

  pending: '#64748B',
  generating: '#2563EB',
  regenerating: '#0891B2',

  stale: '#B45309',
  suppressed: '#94A3B8',
  hidden: '#CBD5E1',
  locked: '#64748B',

  ghost: '#CBD5E1',
  transparent: '#94A3B8',

  booleanPreview: '#0891B2',
  booleanUnion: '#16A34A',
  booleanSubtract: '#DC2626',
  booleanIntersect: '#7C3AED',

  sectionPlane: '#0EA5E9',
  sectionCap: '#0F766E',

  errorOutline: '#B91C1C',
  warningOutline: '#B45309',

  normal: '#2563EB',
  reversedNormal: '#DC2626',

  boundingBox: '#7C3AED',

  opacity: {
    solid: 1,
    surface: 0.85,
    ghost: 0.2,
    transparent: 0.35,
    suppressed: 0.15,
    preview: 0.5,
  },
});

export const DARK_GEOMETRY_COLORS = deepFreeze({
  default: '#CBD5E1',

  solid: '#CBD5E1',
  surface: '#60A5FA',
  mesh: '#A5B4FC',

  curve: '#60A5FA',
  sketch: '#2DD4BF',
  point: '#F87171',

  wireframe: '#CBD5E1',
  edge: '#94A3B8',
  vertex: '#F3F4F6',

  construction: '#C084FC',
  reference: '#94A3B8',

  valid: '#4ADE80',
  invalid: '#F87171',
  warning: '#FBBF24',

  pending: '#94A3B8',
  generating: '#60A5FA',
  regenerating: '#22D3EE',

  stale: '#FBBF24',
  suppressed: '#64748B',
  hidden: '#475569',
  locked: '#94A3B8',

  ghost: '#64748B',
  transparent: '#CBD5E1',

  booleanPreview: '#22D3EE',
  booleanUnion: '#4ADE80',
  booleanSubtract: '#F87171',
  booleanIntersect: '#C084FC',

  sectionPlane: '#38BDF8',
  sectionCap: '#2DD4BF',

  errorOutline: '#FCA5A5',
  warningOutline: '#FCD34D',

  normal: '#60A5FA',
  reversedNormal: '#F87171',

  boundingBox: '#C084FC',

  opacity: {
    solid: 1,
    surface: 0.85,
    ghost: 0.2,
    transparent: 0.35,
    suppressed: 0.15,
    preview: 0.5,
  },
});

/* =========================================================
   TRANSFORMATION GIZMO COLORS
========================================================= */

export const TRANSFORM_GIZMO_COLORS = deepFreeze({
  translate: {
    x: AXIS_COLORS.x,
    y: AXIS_COLORS.y,
    z: AXIS_COLORS.z,

    xy: '#EAB308',
    yz: '#06B6D4',
    xz: '#A855F7',

    xyz: '#FFFFFF',
  },

  rotate: {
    x: AXIS_COLORS.x,
    y: AXIS_COLORS.y,
    z: AXIS_COLORS.z,

    screen: '#EAB308',
    free: '#CBD5E1',
  },

  scale: {
    x: AXIS_COLORS.x,
    y: AXIS_COLORS.y,
    z: AXIS_COLORS.z,

    uniform: '#EAB308',
  },

  hover: '#FDE047',
  active: '#FBBF24',

  disabled: '#64748B',

  opacity: {
    normal: 1,
    inactive: 0.35,
    plane: 0.25,
    disabled: 0.15,
  },
});

/* =========================================================
   SNAPPING COLORS
========================================================= */

export const LIGHT_SNAPPING_COLORS = deepFreeze({
  grid: '#0F766E',
  endpoint: '#15803D',
  midpoint: '#2563EB',
  center: '#7C3AED',
  intersection: '#DC2626',
  tangent: '#0891B2',
  perpendicular: '#B45309',
  parallel: '#9333EA',
  nearest: '#475569',
  vertex: '#15803D',
  edge: '#2563EB',
  face: '#0D9488',
  angle: '#D97706',

  active: '#0F766E',
  invalid: '#DC2626',

  marker: '#FFFFFF',
  guide: '#64748B',

  labelBackground: '#FFFFFF',
  labelText: '#111827',
});

export const DARK_SNAPPING_COLORS = deepFreeze({
  grid: '#2DD4BF',
  endpoint: '#4ADE80',
  midpoint: '#60A5FA',
  center: '#C084FC',
  intersection: '#F87171',
  tangent: '#22D3EE',
  perpendicular: '#FBBF24',
  parallel: '#D8B4FE',
  nearest: '#CBD5E1',
  vertex: '#4ADE80',
  edge: '#60A5FA',
  face: '#2DD4BF',
  angle: '#FBBF24',

  active: '#5EEAD4',
  invalid: '#F87171',

  marker: '#111827',
  guide: '#94A3B8',

  labelBackground: '#1F2937',
  labelText: '#F3F4F6',
});

/* =========================================================
   SKETCH AND CONSTRAINT COLORS
========================================================= */

export const LIGHT_SKETCH_COLORS = deepFreeze({
  default: '#2563EB',

  underConstrained: '#2563EB',
  fullyConstrained: '#15803D',
  overConstrained: '#DC2626',

  conflicting: '#B91C1C',

  construction: '#7C3AED',
  reference: '#64748B',

  dimension: '#334155',
  dimensionText: '#111827',

  constraint: '#0F766E',
  constraintHover: '#0891B2',

  selected: '#0D9488',
  hovered: '#0284C7',

  preview: '#0891B2',
  invalidPreview: '#DC2626',

  closedProfile: withAlpha('#0D9488', 0.12),
  openProfile: withAlpha('#F59E0B', 0.1),
});

export const DARK_SKETCH_COLORS = deepFreeze({
  default: '#60A5FA',

  underConstrained: '#60A5FA',
  fullyConstrained: '#4ADE80',
  overConstrained: '#F87171',

  conflicting: '#FCA5A5',

  construction: '#C084FC',
  reference: '#94A3B8',

  dimension: '#CBD5E1',
  dimensionText: '#F3F4F6',

  constraint: '#2DD4BF',
  constraintHover: '#22D3EE',

  selected: '#5EEAD4',
  hovered: '#38BDF8',

  preview: '#22D3EE',
  invalidPreview: '#F87171',

  closedProfile: withAlpha('#2DD4BF', 0.16),
  openProfile: withAlpha('#FBBF24', 0.12),
});

/* =========================================================
   MEASUREMENT AND DIMENSION COLORS
========================================================= */

export const LIGHT_MEASUREMENT_COLORS = deepFreeze({
  distance: '#1D4ED8',
  angle: '#7C3AED',
  radius: '#0F766E',
  diameter: '#0891B2',
  area: '#15803D',
  volume: '#B45309',

  dimensionLine: '#334155',
  extensionLine: '#64748B',

  arrow: '#334155',
  marker: '#0F766E',

  text: '#111827',
  labelBackground: '#FFFFFF',
  labelBorder: '#CBD5E1',

  active: '#0D9488',
  invalid: '#DC2626',
  toleranceExceeded: '#B91C1C',
});

export const DARK_MEASUREMENT_COLORS = deepFreeze({
  distance: '#60A5FA',
  angle: '#C084FC',
  radius: '#2DD4BF',
  diameter: '#22D3EE',
  area: '#4ADE80',
  volume: '#FBBF24',

  dimensionLine: '#CBD5E1',
  extensionLine: '#94A3B8',

  arrow: '#E5E7EB',
  marker: '#5EEAD4',

  text: '#F3F4F6',
  labelBackground: '#1F2937',
  labelBorder: '#4B5563',

  active: '#2DD4BF',
  invalid: '#F87171',
  toleranceExceeded: '#FCA5A5',
});

/* =========================================================
   VIEWPORT DISPLAY MODE COLORS
========================================================= */

export const VIEWPORT_MODE_COLORS = deepFreeze({
  light: {
    shaded: {
      surface: '#B8C2CC',
      edge: '#64748B',
      background: '#E8EDF3',
      opacity: 1,
    },

    wireframe: {
      surface: '#CBD5E1',
      edge: '#334155',
      background: '#F8FAFC',
      opacity: 0.05,
    },

    rendered: {
      surface: '#D4AF37',
      edge: '#64748B',
      background: '#E2E8F0',
      opacity: 1,
    },

    ghosted: {
      surface: '#94A3B8',
      edge: '#64748B',
      background: '#F1F5F9',
      opacity: 0.25,
    },

    xray: {
      surface: '#60A5FA',
      edge: '#1D4ED8',
      background: '#E8EDF3',
      opacity: 0.2,
    },

    technical: {
      surface: '#FFFFFF',
      edge: '#111827',
      background: '#F8FAFC',
      opacity: 1,
    },
  },

  dark: {
    shaded: {
      surface: '#CBD5E1',
      edge: '#94A3B8',
      background: '#0B1120',
      opacity: 1,
    },

    wireframe: {
      surface: '#64748B',
      edge: '#E2E8F0',
      background: '#020617',
      opacity: 0.05,
    },

    rendered: {
      surface: '#D4AF37',
      edge: '#94A3B8',
      background: '#0B1120',
      opacity: 1,
    },

    ghosted: {
      surface: '#94A3B8',
      edge: '#CBD5E1',
      background: '#0B1120',
      opacity: 0.25,
    },

    xray: {
      surface: '#60A5FA',
      edge: '#93C5FD',
      background: '#020617',
      opacity: 0.2,
    },

    technical: {
      surface: '#374151',
      edge: '#F3F4F6',
      background: '#111827',
      opacity: 1,
    },
  },
});

/* =========================================================
   METAL PREVIEW DESIGN TOKENS

   Visual approximation only.
   Not calibrated physical material specifications.
========================================================= */

export const METAL_PREVIEW_COLORS = deepFreeze({
  yellowGold: {
    label: 'Yellow Gold',
    color: '#D4AF37',
    highlight: '#FDE68A',
    shadow: '#92721D',
    metalness: 1,
    roughness: 0.18,
  },

  gold24k: {
    label: '24K Yellow Gold',
    color: '#E6B422',
    highlight: '#FFE082',
    shadow: '#A67C00',
    metalness: 1,
    roughness: 0.16,
  },

  gold22k: {
    label: '22K Yellow Gold',
    color: '#E0B53D',
    highlight: '#FDE68A',
    shadow: '#A67C24',
    metalness: 1,
    roughness: 0.18,
  },

  gold18k: {
    label: '18K Yellow Gold',
    color: '#D4AF37',
    highlight: '#F5D77B',
    shadow: '#92721D',
    metalness: 1,
    roughness: 0.2,
  },

  gold14k: {
    label: '14K Yellow Gold',
    color: '#C9A646',
    highlight: '#EBD18B',
    shadow: '#8F7132',
    metalness: 1,
    roughness: 0.22,
  },

  whiteGold: {
    label: 'White Gold',
    color: '#E2E4E8',
    highlight: '#FFFFFF',
    shadow: '#94A3B8',
    metalness: 1,
    roughness: 0.18,
  },

  roseGold: {
    label: 'Rose Gold',
    color: '#B76E79',
    highlight: '#F4B8A8',
    shadow: '#874B55',
    metalness: 1,
    roughness: 0.2,
  },

  silver: {
    label: 'Silver',
    color: '#C0C0C0',
    highlight: '#FFFFFF',
    shadow: '#808080',
    metalness: 1,
    roughness: 0.16,
  },

  sterlingSilver: {
    label: 'Sterling Silver',
    color: '#D6D8DC',
    highlight: '#FFFFFF',
    shadow: '#94A3B8',
    metalness: 1,
    roughness: 0.22,
  },

  platinum: {
    label: 'Platinum',
    color: '#E5E4E2',
    highlight: '#FFFFFF',
    shadow: '#9CA3AF',
    metalness: 1,
    roughness: 0.2,
  },

  palladium: {
    label: 'Palladium',
    color: '#CED4DA',
    highlight: '#F8FAFC',
    shadow: '#94A3B8',
    metalness: 1,
    roughness: 0.22,
  },

  titanium: {
    label: 'Titanium',
    color: '#878B91',
    highlight: '#CBD5E1',
    shadow: '#475569',
    metalness: 1,
    roughness: 0.3,
  },

  copper: {
    label: 'Copper',
    color: '#B87333',
    highlight: '#F0B27A',
    shadow: '#7C451F',
    metalness: 1,
    roughness: 0.25,
  },

  brass: {
    label: 'Brass',
    color: '#B5A642',
    highlight: '#E8D98B',
    shadow: '#80732D',
    metalness: 1,
    roughness: 0.3,
  },

  bronze: {
    label: 'Bronze',
    color: '#CD7F32',
    highlight: '#E9B17C',
    shadow: '#8A4F21',
    metalness: 1,
    roughness: 0.3,
  },

  stainlessSteel: {
    label: 'Stainless Steel',
    color: '#A7B0BA',
    highlight: '#F1F5F9',
    shadow: '#64748B',
    metalness: 1,
    roughness: 0.24,
  },

  rhodium: {
    label: 'Rhodium',
    color: '#E5E7EB',
    highlight: '#FFFFFF',
    shadow: '#9CA3AF',
    metalness: 1,
    roughness: 0.12,
  },

  wax: {
    label: 'Casting Wax',
    color: '#2563EB',
    highlight: '#93C5FD',
    shadow: '#1E40AF',
    metalness: 0,
    roughness: 0.65,
  },

  resin: {
    label: 'Casting Resin',
    color: '#16A34A',
    highlight: '#86EFAC',
    shadow: '#166534',
    metalness: 0,
    roughness: 0.45,
  },

  default: {
    label: 'Default Material',
    color: '#B8C2CC',
    highlight: '#F1F5F9',
    shadow: '#64748B',
    metalness: 0.2,
    roughness: 0.4,
  },
});

/* =========================================================
   GEMSTONE PREVIEW DESIGN TOKENS

   Optical values are illustrative rendering defaults.
   Actual gemstones require verified material properties.
========================================================= */

export const GEMSTONE_PREVIEW_COLORS = deepFreeze({
  diamond: {
    label: 'Diamond',
    color: '#FFFFFF',
    highlight: '#E0F2FE',
    shadow: '#94A3B8',
    ior: 2.417,
    transmission: 1,
    roughness: 0.02,
    metalness: 0,
  },

  ruby: {
    label: 'Ruby',
    color: '#BE123C',
    highlight: '#FDA4AF',
    shadow: '#881337',
    ior: 1.765,
    transmission: 0.9,
    roughness: 0.04,
    metalness: 0,
  },

  sapphire: {
    label: 'Blue Sapphire',
    color: '#1D4ED8',
    highlight: '#93C5FD',
    shadow: '#172554',
    ior: 1.765,
    transmission: 0.9,
    roughness: 0.04,
    metalness: 0,
  },

  emerald: {
    label: 'Emerald',
    color: '#059669',
    highlight: '#6EE7B7',
    shadow: '#064E3B',
    ior: 1.58,
    transmission: 0.85,
    roughness: 0.05,
    metalness: 0,
  },

  amethyst: {
    label: 'Amethyst',
    color: '#9333EA',
    highlight: '#D8B4FE',
    shadow: '#581C87',
    ior: 1.544,
    transmission: 0.9,
    roughness: 0.04,
    metalness: 0,
  },

  aquamarine: {
    label: 'Aquamarine',
    color: '#67E8F9',
    highlight: '#CFFAFE',
    shadow: '#0891B2',
    ior: 1.577,
    transmission: 0.95,
    roughness: 0.03,
    metalness: 0,
  },

  topaz: {
    label: 'Blue Topaz',
    color: '#38BDF8',
    highlight: '#BAE6FD',
    shadow: '#0369A1',
    ior: 1.62,
    transmission: 0.95,
    roughness: 0.03,
    metalness: 0,
  },

  citrine: {
    label: 'Citrine',
    color: '#F59E0B',
    highlight: '#FDE68A',
    shadow: '#B45309',
    ior: 1.544,
    transmission: 0.9,
    roughness: 0.04,
    metalness: 0,
  },

  garnet: {
    label: 'Garnet',
    color: '#991B1B',
    highlight: '#F87171',
    shadow: '#450A0A',
    ior: 1.78,
    transmission: 0.8,
    roughness: 0.05,
    metalness: 0,
  },

  peridot: {
    label: 'Peridot',
    color: '#84CC16',
    highlight: '#D9F99D',
    shadow: '#3F6212',
    ior: 1.67,
    transmission: 0.9,
    roughness: 0.04,
    metalness: 0,
  },

  tourmaline: {
    label: 'Pink Tourmaline',
    color: '#EC4899',
    highlight: '#FBCFE8',
    shadow: '#9D174D',
    ior: 1.64,
    transmission: 0.85,
    roughness: 0.04,
    metalness: 0,
  },

  tanzanite: {
    label: 'Tanzanite',
    color: '#6366F1',
    highlight: '#C7D2FE',
    shadow: '#312E81',
    ior: 1.69,
    transmission: 0.9,
    roughness: 0.04,
    metalness: 0,
  },

  morganite: {
    label: 'Morganite',
    color: '#F9A8D4',
    highlight: '#FCE7F3',
    shadow: '#DB2777',
    ior: 1.58,
    transmission: 0.95,
    roughness: 0.03,
    metalness: 0,
  },

  moissanite: {
    label: 'Moissanite',
    color: '#F8FAFC',
    highlight: '#E0E7FF',
    shadow: '#94A3B8',
    ior: 2.65,
    transmission: 1,
    roughness: 0.02,
    metalness: 0,
  },

  cubicZirconia: {
    label: 'Cubic Zirconia',
    color: '#F1F5F9',
    highlight: '#FFFFFF',
    shadow: '#CBD5E1',
    ior: 2.16,
    transmission: 1,
    roughness: 0.03,
    metalness: 0,
  },

  pearl: {
    label: 'Pearl',
    color: '#FFF8E7',
    highlight: '#FFFFFF',
    shadow: '#D6D3D1',
    ior: 1.53,
    transmission: 0,
    roughness: 0.24,
    metalness: 0,
  },

  opal: {
    label: 'Opal',
    color: '#E0F2FE',
    highlight: '#F0FDFA',
    shadow: '#A5B4FC',
    ior: 1.45,
    transmission: 0.35,
    roughness: 0.15,
    metalness: 0,
  },

  onyx: {
    label: 'Black Onyx',
    color: '#171717',
    highlight: '#525252',
    shadow: '#000000',
    ior: 1.54,
    transmission: 0,
    roughness: 0.12,
    metalness: 0,
  },

  default: {
    label: 'Default Gemstone',
    color: '#E0F2FE',
    highlight: '#FFFFFF',
    shadow: '#94A3B8',
    ior: 1.5,
    transmission: 0.8,
    roughness: 0.08,
    metalness: 0,
  },
});

/* =========================================================
   JEWELLERY SETTING PREVIEW COLORS
========================================================= */

export const JEWELLERY_SETTING_COLORS = deepFreeze({
  prong: '#D4AF37',
  bezel: '#C0C0C0',
  pave: '#E5E4E2',
  channel: '#D4AF37',
  flush: '#C9A646',
  tension: '#878B91',
  halo: '#E2E4E8',

  selected: '#14B8A6',
  preview: '#38BDF8',

  interference: '#EF4444',
  clearanceWarning: '#F59E0B',
  validClearance: '#22C55E',
});

/* =========================================================
   STATUS TOKEN FACTORY
========================================================= */

function createStatusToken(semantic, label, indicator) {
  return {
    label,
    color: semantic.foreground,
    background: semantic.background,
    border: semantic.border,
    icon: semantic.icon,
    indicator,
  };
}

/* =========================================================
   PROJECT AND REVISION STATUS COLORS
========================================================= */

function createProjectStatusColors(semantic) {
  return {
    draft: createStatusToken(semantic.neutral, 'Draft', 'circle'),

    in_review: createStatusToken(semantic.info, 'In Review', 'clock'),

    approved: createStatusToken(semantic.success, 'Approved', 'check-circle'),

    rejected: createStatusToken(semantic.error, 'Rejected', 'x-circle'),

    production_exported: createStatusToken(semantic.success, 'Production Exported', 'check-circle'),

    archived: createStatusToken(semantic.neutral, 'Archived', 'archive'),

    superseded: createStatusToken(semantic.warning, 'Superseded', 'history'),

    unknown: createStatusToken(semantic.neutral, 'Unknown', 'help-circle'),
  };
}

export const PROJECT_STATUS_COLORS = deepFreeze({
  light: createProjectStatusColors(LIGHT_SEMANTIC_TOKENS),

  dark: createProjectStatusColors(DARK_SEMANTIC_TOKENS),
});

/* =========================================================
   MANUFACTURING VALIDATION STATUS COLORS
========================================================= */

function createValidationStatusColors(semantic) {
  return {
    pending: createStatusToken(semantic.neutral, 'Pending', 'clock'),

    running: createStatusToken(semantic.info, 'Validating', 'loader'),

    passed: createStatusToken(semantic.success, 'Passed', 'check-circle'),

    warning: createStatusToken(semantic.warning, 'Warning', 'alert-triangle'),

    failed: createStatusToken(semantic.error, 'Failed', 'x-circle'),

    unavailable: createStatusToken(semantic.neutral, 'Unavailable', 'minus-circle'),

    critical: createStatusToken(semantic.critical, 'Critical', 'alert-octagon'),

    unknown: createStatusToken(semantic.neutral, 'Unknown', 'help-circle'),
  };
}

export const VALIDATION_STATUS_COLORS = deepFreeze({
  light: createValidationStatusColors(LIGHT_SEMANTIC_TOKENS),

  dark: createValidationStatusColors(DARK_SEMANTIC_TOKENS),
});

/* =========================================================
   MANUFACTURING VALIDATION SEVERITY COLORS
========================================================= */

function createSeverityColors(semantic) {
  return {
    info: createStatusToken(semantic.info, 'Information', 'info'),

    warning: createStatusToken(semantic.warning, 'Warning', 'alert-triangle'),

    error: createStatusToken(semantic.error, 'Error', 'x-circle'),

    critical: createStatusToken(semantic.critical, 'Critical', 'alert-octagon'),
  };
}

export const VALIDATION_SEVERITY_COLORS = deepFreeze({
  light: createSeverityColors(LIGHT_SEMANTIC_TOKENS),

  dark: createSeverityColors(DARK_SEMANTIC_TOKENS),
});

/* =========================================================
   MANUFACTURING ISSUE COLORS
========================================================= */

export const MANUFACTURING_ISSUE_COLORS = deepFreeze({
  light: {
    wallThickness: '#DC2626',
    minimumFeature: '#B91C1C',

    prongThickness: '#D97706',
    prongHeight: '#B45309',

    gemstoneClearance: '#EA580C',
    gemstoneCollision: '#BE123C',

    nonManifold: '#DC2626',
    openEdge: '#DB2777',
    selfIntersection: '#9333EA',

    invalidSolid: '#991B1B',
    disconnectedSolid: '#7C3AED',

    reversedNormal: '#DC2626',
    duplicateGeometry: '#D97706',

    engravingDepth: '#B45309',

    validRegion: '#15803D',
    warningRegion: '#D97706',
    invalidRegion: '#DC2626',

    unverifiedRegion: '#64748B',

    highlightOpacity: 0.5,
    overlayOpacity: 0.25,
  },

  dark: {
    wallThickness: '#F87171',
    minimumFeature: '#FCA5A5',

    prongThickness: '#FBBF24',
    prongHeight: '#FCD34D',

    gemstoneClearance: '#FB923C',
    gemstoneCollision: '#FB7185',

    nonManifold: '#F87171',
    openEdge: '#F472B6',
    selfIntersection: '#C084FC',

    invalidSolid: '#FCA5A5',
    disconnectedSolid: '#A78BFA',

    reversedNormal: '#F87171',
    duplicateGeometry: '#FBBF24',

    engravingDepth: '#FCD34D',

    validRegion: '#4ADE80',
    warningRegion: '#FBBF24',
    invalidRegion: '#F87171',

    unverifiedRegion: '#94A3B8',

    highlightOpacity: 0.5,
    overlayOpacity: 0.3,
  },
});

/* =========================================================
   WALL THICKNESS VISUALIZATION

   Normalized visualization stops only.
   No manufacturing thresholds are defined by the palette.
========================================================= */

export const THICKNESS_HEATMAP_COLORS = deepFreeze([
  {
    position: 0,
    color: '#DC2626',
    label: 'Lowest',
  },
  {
    position: 0.25,
    color: '#F97316',
    label: 'Low',
  },
  {
    position: 0.5,
    color: '#FACC15',
    label: 'Medium',
  },
  {
    position: 0.75,
    color: '#22C55E',
    label: 'High',
  },
  {
    position: 1,
    color: '#0EA5E9',
    label: 'Highest',
  },
]);

export function getHeatmapColor(value) {
  assertRange(value, 0, 1, 'Heatmap value');

  for (let index = 1; index < THICKNESS_HEATMAP_COLORS.length; index += 1) {
    const previous = THICKNESS_HEATMAP_COLORS[index - 1];

    const current = THICKNESS_HEATMAP_COLORS[index];

    if (value <= current.position) {
      const amount = (value - previous.position) / (current.position - previous.position);

      return mixColors(previous.color, current.color, amount);
    }
  }

  return THICKNESS_HEATMAP_COLORS.at(-1).color;
}

/* =========================================================
   APPLICATION SERVICE STATUS COLORS
========================================================= */

function createServiceStatusColors(semantic) {
  return {
    idle: createStatusToken(semantic.neutral, 'Idle', 'circle'),

    disabled: createStatusToken(semantic.neutral, 'Disabled', 'minus-circle'),

    initializing: createStatusToken(semantic.info, 'Initializing', 'loader'),

    starting: createStatusToken(semantic.info, 'Starting', 'loader'),

    ready: createStatusToken(semantic.success, 'Ready', 'check-circle'),

    running: createStatusToken(semantic.success, 'Running', 'activity'),

    busy: createStatusToken(semantic.info, 'Busy', 'loader'),

    restarting: createStatusToken(semantic.warning, 'Restarting', 'refresh-cw'),

    online: createStatusToken(semantic.success, 'Online', 'wifi'),

    offline: createStatusToken(semantic.error, 'Offline', 'wifi-off'),

    degraded: createStatusToken(semantic.warning, 'Degraded', 'alert-triangle'),

    failed: createStatusToken(semantic.error, 'Failed', 'x-circle'),

    unavailable: createStatusToken(semantic.neutral, 'Unavailable', 'minus-circle'),

    terminated: createStatusToken(semantic.neutral, 'Terminated', 'square'),

    disposed: createStatusToken(semantic.neutral, 'Disposed', 'archive'),

    unknown: createStatusToken(semantic.neutral, 'Unknown', 'help-circle'),
  };
}

export const SERVICE_STATUS_COLORS = deepFreeze({
  light: createServiceStatusColors(LIGHT_SEMANTIC_TOKENS),

  dark: createServiceStatusColors(DARK_SEMANTIC_TOKENS),
});

/* =========================================================
   AUTOSAVE AND RECOVERY STATUS COLORS
========================================================= */

function createAutosaveStatusColors(semantic) {
  return {
    idle: createStatusToken(semantic.neutral, 'Idle', 'circle'),

    dirty: createStatusToken(semantic.warning, 'Unsaved Changes', 'edit'),

    pending: createStatusToken(semantic.info, 'Pending Save', 'clock'),

    saving: createStatusToken(semantic.info, 'Saving', 'loader'),

    saved: createStatusToken(semantic.success, 'Saved', 'check-circle'),

    retrying: createStatusToken(semantic.warning, 'Retrying', 'refresh-cw'),

    paused: createStatusToken(semantic.neutral, 'Paused', 'pause-circle'),

    offline: createStatusToken(semantic.warning, 'Offline', 'wifi-off'),

    conflict: createStatusToken(semantic.error, 'Revision Conflict', 'alert-triangle'),

    failed: createStatusToken(semantic.error, 'Save Failed', 'x-circle'),

    disabled: createStatusToken(semantic.neutral, 'Disabled', 'minus-circle'),

    available: createStatusToken(semantic.info, 'Recovery Available', 'history'),

    restoring: createStatusToken(semantic.info, 'Restoring', 'loader'),

    restored: createStatusToken(semantic.success, 'Restored', 'check-circle'),

    corrupted: createStatusToken(semantic.critical, 'Corrupted', 'alert-octagon'),

    discarded: createStatusToken(semantic.neutral, 'Discarded', 'trash'),

    expired: createStatusToken(semantic.neutral, 'Expired', 'clock'),

    unknown: createStatusToken(semantic.neutral, 'Unknown', 'help-circle'),
  };
}

export const AUTOSAVE_STATUS_COLORS = deepFreeze({
  light: createAutosaveStatusColors(LIGHT_SEMANTIC_TOKENS),

  dark: createAutosaveStatusColors(DARK_SEMANTIC_TOKENS),
});

/* =========================================================
   CAD LAYER COLORS
========================================================= */

export const LAYER_COLORS = deepFreeze([
  '#0D9488',
  '#2563EB',
  '#9333EA',
  '#DB2777',
  '#DC2626',
  '#EA580C',
  '#CA8A04',
  '#16A34A',
  '#0891B2',
  '#4F46E5',
  '#64748B',
  '#D4AF37',
]);

export const DEFAULT_LAYER_COLOR = LAYER_COLORS[0];

export function getLayerColor(index = 0) {
  if (!Number.isSafeInteger(index)) {
    throw new TypeError('Layer index must be a safe integer.');
  }

  const normalized = ((index % LAYER_COLORS.length) + LAYER_COLORS.length) % LAYER_COLORS.length;

  return LAYER_COLORS[normalized];
}

/* =========================================================
   DATA VISUALIZATION COLORS
========================================================= */

export const LIGHT_CHART_COLORS = deepFreeze({
  series: [
    '#0F766E',
    '#2563EB',
    '#7C3AED',
    '#DB2777',
    '#B45309',
    '#15803D',
    '#0891B2',
    '#DC2626',
    '#64748B',
    '#CA8A04',
  ],

  primary: '#0F766E',
  secondary: '#B45309',

  positive: '#15803D',
  negative: '#B91C1C',

  grid: '#E2E8F0',
  axis: '#64748B',

  label: '#475569',
  title: '#111827',

  tooltipBackground: '#FFFFFF',
  tooltipBorder: '#CBD5E1',
  tooltipText: '#111827',

  areaFill: withAlpha('#0D9488', 0.12),
});

export const DARK_CHART_COLORS = deepFreeze({
  series: [
    '#2DD4BF',
    '#60A5FA',
    '#C084FC',
    '#F472B6',
    '#FBBF24',
    '#4ADE80',
    '#22D3EE',
    '#F87171',
    '#94A3B8',
    '#FDE047',
  ],

  primary: '#2DD4BF',
  secondary: '#FBBF24',

  positive: '#4ADE80',
  negative: '#F87171',

  grid: '#374151',
  axis: '#94A3B8',

  label: '#CBD5E1',
  title: '#F3F4F6',

  tooltipBackground: '#1F2937',
  tooltipBorder: '#4B5563',
  tooltipText: '#F3F4F6',

  areaFill: withAlpha('#2DD4BF', 0.16),
});

/* =========================================================
   ELEVATION AND SHADOW TOKENS
========================================================= */

export const LIGHT_SHADOW_TOKENS = deepFreeze({
  none: 'none',

  xs: '0 1px 2px rgba(15, 23, 42, 0.05)',

  sm: '0 2px 6px rgba(15, 23, 42, 0.06)',

  md: '0 4px 12px rgba(15, 23, 42, 0.08)',

  lg: '0 8px 24px rgba(15, 23, 42, 0.12)',

  xl: '0 16px 40px rgba(15, 23, 42, 0.16)',

  panel: '0 2px 12px rgba(15, 23, 42, 0.08)',

  dialog: '0 24px 64px rgba(15, 23, 42, 0.2)',

  focus: '0 0 0 3px rgba(15, 118, 110, 0.24)',

  glow: '0 0 16px rgba(13, 148, 136, 0.2)',
});

export const DARK_SHADOW_TOKENS = deepFreeze({
  none: 'none',

  xs: '0 1px 2px rgba(0, 0, 0, 0.2)',

  sm: '0 2px 6px rgba(0, 0, 0, 0.25)',

  md: '0 4px 12px rgba(0, 0, 0, 0.3)',

  lg: '0 8px 24px rgba(0, 0, 0, 0.35)',

  xl: '0 16px 40px rgba(0, 0, 0, 0.45)',

  panel: '0 2px 12px rgba(0, 0, 0, 0.3)',

  dialog: '0 24px 64px rgba(0, 0, 0, 0.55)',

  focus: '0 0 0 3px rgba(45, 212, 191, 0.24)',

  glow: '0 0 20px rgba(45, 212, 191, 0.16)',
});

/* =========================================================
   GRADIENT TOKENS
========================================================= */

export const LIGHT_GRADIENTS = deepFreeze({
  brand: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)',

  gold: 'linear-gradient(135deg, #92721D 0%, #D4AF37 50%, #FDE68A 100%)',

  application: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',

  card: 'linear-gradient(145deg, #FFFFFF 0%, #F1F5F9 100%)',

  viewport: 'linear-gradient(180deg, #F8FAFC 0%, #DCE4ED 100%)',

  selected: 'linear-gradient(135deg, #F0FDFA 0%, #CCFBF1 100%)',

  skeleton: 'linear-gradient(90deg, #E2E8F0 25%, #F8FAFC 50%, #E2E8F0 75%)',
});

export const DARK_GRADIENTS = deepFreeze({
  brand: 'linear-gradient(135deg, #115E59 0%, #0D9488 100%)',

  gold: 'linear-gradient(135deg, #78350F 0%, #D4AF37 50%, #FDE68A 100%)',

  application: 'linear-gradient(180deg, #111827 0%, #0B1120 100%)',

  card: 'linear-gradient(145deg, #1F2937 0%, #182230 100%)',

  viewport: 'linear-gradient(180deg, #1E293B 0%, #020617 100%)',

  selected: 'linear-gradient(135deg, #134E4A 0%, #115E59 100%)',

  skeleton: 'linear-gradient(90deg, #374151 25%, #4B5563 50%, #374151 75%)',
});

/* =========================================================
   CENTRALIZED LIGHT DESIGN TOKENS
========================================================= */

export const LIGHT_DESIGN_TOKENS = deepFreeze({
  mode: THEME_MODES.LIGHT,

  brand: BRAND_COLORS,
  neutral: NEUTRAL_COLORS,

  surfaces: LIGHT_SURFACES,
  text: LIGHT_TEXT_COLORS,
  borders: LIGHT_BORDER_COLORS,
  interaction: LIGHT_INTERACTION_COLORS,
  semantic: LIGHT_SEMANTIC_TOKENS,

  opacity: OPACITY_TOKENS,
  shadows: LIGHT_SHADOW_TOKENS,
  gradients: LIGHT_GRADIENTS,

  charts: LIGHT_CHART_COLORS,

  cad: {
    viewport: LIGHT_VIEWPORT_COLORS,
    grid: LIGHT_GRID_COLORS,
    axes: AXIS_COLORS,
    selection: LIGHT_SELECTION_COLORS,
    geometry: LIGHT_GEOMETRY_COLORS,
    transform: TRANSFORM_GIZMO_COLORS,
    snapping: LIGHT_SNAPPING_COLORS,
    sketch: LIGHT_SKETCH_COLORS,
    measurement: LIGHT_MEASUREMENT_COLORS,
    viewportModes: VIEWPORT_MODE_COLORS.light,
    layers: LAYER_COLORS,
  },

  jewellery: {
    metals: METAL_PREVIEW_COLORS,
    gemstones: GEMSTONE_PREVIEW_COLORS,
    settings: JEWELLERY_SETTING_COLORS,
  },

  manufacturing: {
    statuses: VALIDATION_STATUS_COLORS.light,
    severity: VALIDATION_SEVERITY_COLORS.light,
    issues: MANUFACTURING_ISSUE_COLORS.light,
    heatmap: THICKNESS_HEATMAP_COLORS,
  },

  statuses: {
    project: PROJECT_STATUS_COLORS.light,
    revision: PROJECT_STATUS_COLORS.light,
    service: SERVICE_STATUS_COLORS.light,
    autosave: AUTOSAVE_STATUS_COLORS.light,
    recovery: AUTOSAVE_STATUS_COLORS.light,
  },
});

/* =========================================================
   CENTRALIZED DARK DESIGN TOKENS
========================================================= */

export const DARK_DESIGN_TOKENS = deepFreeze({
  mode: THEME_MODES.DARK,

  brand: BRAND_COLORS,
  neutral: NEUTRAL_COLORS,

  surfaces: DARK_SURFACES,
  text: DARK_TEXT_COLORS,
  borders: DARK_BORDER_COLORS,
  interaction: DARK_INTERACTION_COLORS,
  semantic: DARK_SEMANTIC_TOKENS,

  opacity: OPACITY_TOKENS,
  shadows: DARK_SHADOW_TOKENS,
  gradients: DARK_GRADIENTS,

  charts: DARK_CHART_COLORS,

  cad: {
    viewport: DARK_VIEWPORT_COLORS,
    grid: DARK_GRID_COLORS,
    axes: AXIS_COLORS,
    selection: DARK_SELECTION_COLORS,
    geometry: DARK_GEOMETRY_COLORS,
    transform: TRANSFORM_GIZMO_COLORS,
    snapping: DARK_SNAPPING_COLORS,
    sketch: DARK_SKETCH_COLORS,
    measurement: DARK_MEASUREMENT_COLORS,
    viewportModes: VIEWPORT_MODE_COLORS.dark,
    layers: LAYER_COLORS,
  },

  jewellery: {
    metals: METAL_PREVIEW_COLORS,
    gemstones: GEMSTONE_PREVIEW_COLORS,
    settings: JEWELLERY_SETTING_COLORS,
  },

  manufacturing: {
    statuses: VALIDATION_STATUS_COLORS.dark,
    severity: VALIDATION_SEVERITY_COLORS.dark,
    issues: MANUFACTURING_ISSUE_COLORS.dark,
    heatmap: THICKNESS_HEATMAP_COLORS,
  },

  statuses: {
    project: PROJECT_STATUS_COLORS.dark,
    revision: PROJECT_STATUS_COLORS.dark,
    service: SERVICE_STATUS_COLORS.dark,
    autosave: AUTOSAVE_STATUS_COLORS.dark,
    recovery: AUTOSAVE_STATUS_COLORS.dark,
  },
});

/* =========================================================
   DESIGN TOKEN REGISTRY
========================================================= */

export const DESIGN_TOKENS = deepFreeze({
  light: LIGHT_DESIGN_TOKENS,
  dark: DARK_DESIGN_TOKENS,
});

export function getDesignTokens(mode = DEFAULT_THEME_MODE, systemMode) {
  return DESIGN_TOKENS[resolveThemeMode(mode, systemMode)];
}

/* =========================================================
   MATERIAL UI PALETTE COLOR FACTORY
========================================================= */

function createMuiColor({ main, light, dark, contrastText }) {
  const normalizedMain = normalizeHexColor(main);

  const resolvedContrastText =
    contrastText && meetsContrastRequirement(contrastText, normalizedMain)
      ? contrastText
      : getContrastText(normalizedMain);

  return {
    main: normalizedMain,

    light: normalizeHexColor(light ?? lightenColor(normalizedMain, 0.2)),

    dark: normalizeHexColor(dark ?? darkenColor(normalizedMain, 0.2)),

    contrastText: resolvedContrastText,
  };
}

/* =========================================================
   MATERIAL UI PALETTE FACTORY
========================================================= */

export function createPalette(
  mode = DEFAULT_THEME_MODE,
  { systemMode, highContrast = false } = {},
) {
  const resolvedMode = resolveThemeMode(mode, systemMode);

  const dark = resolvedMode === THEME_MODES.DARK;

  const tokens = getDesignTokens(resolvedMode);

  const primary = createMuiColor({
    main: dark ? BRAND_COLORS.primary[400] : BRAND_COLORS.primary[700],

    light: dark ? BRAND_COLORS.primary[200] : BRAND_COLORS.primary[500],

    dark: dark ? BRAND_COLORS.primary[600] : BRAND_COLORS.primary[900],

    contrastText: dark ? '#042F2E' : '#FFFFFF',
  });

  const secondary = createMuiColor({
    main: dark ? BRAND_COLORS.secondary[400] : BRAND_COLORS.secondary[700],

    light: dark ? BRAND_COLORS.secondary[200] : BRAND_COLORS.secondary[500],

    dark: dark ? BRAND_COLORS.secondary[600] : BRAND_COLORS.secondary[900],

    contrastText: dark ? '#451A03' : '#FFFFFF',
  });

  const minimumTextContrast = highContrast
    ? ACCESSIBILITY_CONTRAST.AAA_NORMAL_TEXT
    : ACCESSIBILITY_CONTRAST.AA_NORMAL_TEXT;

  const textPrimary = ensureAccessibleForeground(
    tokens.text.primary,
    tokens.surfaces.paper,
    minimumTextContrast,
  );

  const textSecondary = ensureAccessibleForeground(
    tokens.text.secondary,
    tokens.surfaces.paper,
    minimumTextContrast,
  );

  const divider = highContrast
    ? ensureAccessibleForeground(
        tokens.borders.interactive,
        tokens.surfaces.paper,
        ACCESSIBILITY_CONTRAST.NON_TEXT_COMPONENT,
      )
    : tokens.borders.divider;

  return {
    mode: resolvedMode,

    common: {
      black: BRAND_COLORS.black,
      white: BRAND_COLORS.white,
    },

    primary,

    secondary,

    error: createMuiColor(tokens.semantic.error),

    warning: createMuiColor(tokens.semantic.warning),

    info: createMuiColor(tokens.semantic.info),

    success: createMuiColor(tokens.semantic.success),

    grey: {
      ...CAD_GRAY_COLORS,

      A100: '#F3F4F6',
      A200: '#E5E7EB',
      A400: '#9CA3AF',
      A700: '#374151',
    },

    background: {
      default: tokens.surfaces.application,
      paper: tokens.surfaces.paper,
    },

    text: {
      primary: textPrimary,
      secondary: textSecondary,
      disabled: tokens.text.disabled,
    },

    divider,

    contrastThreshold: ACCESSIBILITY_CONTRAST.AA_NORMAL_TEXT,

    tonalOffset: {
      light: 0.2,
      dark: 0.3,
    },

    action: {
      active: tokens.text.secondary,

      hover: tokens.interaction.hover,

      hoverOpacity: dark ? OPACITY_TOKENS.hoverDark : OPACITY_TOKENS.hoverLight,

      selected: tokens.interaction.selected,

      selectedOpacity: dark ? OPACITY_TOKENS.selectedDark : OPACITY_TOKENS.selectedLight,

      disabled: tokens.interaction.disabled,

      disabledBackground: tokens.interaction.disabledBackground,

      disabledOpacity: OPACITY_TOKENS.disabled,

      focus: tokens.interaction.focus,

      focusOpacity: dark ? OPACITY_TOKENS.focusDark : OPACITY_TOKENS.focusLight,

      activatedOpacity: dark ? OPACITY_TOKENS.activatedDark : OPACITY_TOKENS.activatedLight,
    },

    /*
     * JewelCAD custom Material UI palette extensions.
     */

    neutral: {
      main: dark ? '#94A3B8' : '#475569',
      light: '#CBD5E1',
      dark: '#334155',
      contrastText: dark ? '#111827' : '#FFFFFF',
    },

    gold: createMuiColor({
      main: BRAND_COLORS.luxury.gold,
      light: '#FDE68A',
      dark: '#92721D',
    }),

    critical: createMuiColor({
      main: tokens.semantic.critical.main,
    }),

    brand: structuredClone(tokens.brand),

    surfaces: structuredClone(tokens.surfaces),

    typographyColors: {
      ...tokens.text,
      primary: textPrimary,
      secondary: textSecondary,
    },

    borders: {
      ...tokens.borders,
      divider,
    },

    interaction: structuredClone(tokens.interaction),

    semantic: structuredClone(tokens.semantic),

    charts: structuredClone(tokens.charts),

    cad: structuredClone(tokens.cad),

    jewellery: structuredClone(tokens.jewellery),

    manufacturing: structuredClone(tokens.manufacturing),

    statuses: structuredClone(tokens.statuses),

    gradients: structuredClone(tokens.gradients),

    elevation: structuredClone(tokens.shadows),

    opacity: structuredClone(tokens.opacity),

    accessibility: {
      highContrast: Boolean(highContrast),

      minimumTextContrast,

      minimumNonTextContrast: ACCESSIBILITY_CONTRAST.NON_TEXT_COMPONENT,

      focusRing: ensureAccessibleForeground(
        tokens.interaction.focusRing,
        tokens.surfaces.paper,
        ACCESSIBILITY_CONTRAST.FOCUS_INDICATOR,
      ),
    },
  };
}

/* =========================================================
   IMMUTABLE MATERIAL UI PALETTES
========================================================= */

export const LIGHT_PALETTE = deepFreeze(createPalette(THEME_MODES.LIGHT));

export const DARK_PALETTE = deepFreeze(createPalette(THEME_MODES.DARK));

export const LIGHT_HIGH_CONTRAST_PALETTE = deepFreeze(
  createPalette(THEME_MODES.LIGHT, {
    highContrast: true,
  }),
);

export const DARK_HIGH_CONTRAST_PALETTE = deepFreeze(
  createPalette(THEME_MODES.DARK, {
    highContrast: true,
  }),
);

export const PALETTES = deepFreeze({
  light: LIGHT_PALETTE,
  dark: DARK_PALETTE,
});

export const HIGH_CONTRAST_PALETTES = deepFreeze({
  light: LIGHT_HIGH_CONTRAST_PALETTE,
  dark: DARK_HIGH_CONTRAST_PALETTE,
});

/* =========================================================
   PALETTE ACCESSOR

   Returns a mutable copy suitable for MUI createTheme.
   Immutable source design tokens remain unchanged.
========================================================= */

export function getPalette(mode = DEFAULT_THEME_MODE, { systemMode, highContrast = false } = {}) {
  const resolvedMode = resolveThemeMode(mode, systemMode);

  const source = highContrast ? HIGH_CONTRAST_PALETTES : PALETTES;

  return structuredClone(source[resolvedMode]);
}

/* =========================================================
   CAD COLOR ACCESSORS
========================================================= */

export function getCadColors(mode = DEFAULT_THEME_MODE, systemMode) {
  return getDesignTokens(mode, systemMode).cad;
}

export function getViewportColors(mode, systemMode) {
  return getCadColors(mode, systemMode).viewport;
}

export function getGridColors(mode, systemMode) {
  return getCadColors(mode, systemMode).grid;
}

export function getSelectionColors(mode, systemMode) {
  return getCadColors(mode, systemMode).selection;
}

export function getGeometryColors(mode, systemMode) {
  return getCadColors(mode, systemMode).geometry;
}

export function getSnappingColors(mode, systemMode) {
  return getCadColors(mode, systemMode).snapping;
}

export function getSketchColors(mode, systemMode) {
  return getCadColors(mode, systemMode).sketch;
}

export function getMeasurementColors(mode, systemMode) {
  return getCadColors(mode, systemMode).measurement;
}

export function getAxisColor(axis) {
  const normalized = String(axis).toLowerCase();

  return Object.hasOwn(AXIS_COLORS, normalized) ? AXIS_COLORS[normalized] : null;
}

export function getViewportModeColors(
  viewportMode = 'shaded',
  mode = DEFAULT_THEME_MODE,
  systemMode,
) {
  const colors = getCadColors(mode, systemMode).viewportModes;

  return Object.hasOwn(colors, viewportMode) ? colors[viewportMode] : colors.shaded;
}

/* =========================================================
   MATERIAL PREVIEW ACCESSORS
========================================================= */

function normalizeLookupKey(value) {
  return String(value ?? '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
}

function findPreviewToken(registry, identifier) {
  const normalized = normalizeLookupKey(identifier);

  for (const [key, token] of Object.entries(registry)) {
    if (normalizeLookupKey(key) === normalized || normalizeLookupKey(token.label) === normalized) {
      return token;
    }
  }

  return registry.default;
}

export function getMetalPreview(identifier) {
  return findPreviewToken(METAL_PREVIEW_COLORS, identifier);
}

export function getGemstonePreview(identifier) {
  return findPreviewToken(GEMSTONE_PREVIEW_COLORS, identifier);
}

export function getMetalColor(identifier) {
  return getMetalPreview(identifier).color;
}

export function getGemstoneColor(identifier) {
  return getGemstonePreview(identifier).color;
}

export function getMetalMaterialOptions(identifier) {
  const preview = getMetalPreview(identifier);

  return {
    color: preview.color,
    metalness: preview.metalness,
    roughness: preview.roughness,
  };
}

export function getGemstoneMaterialOptions(identifier) {
  const preview = getGemstonePreview(identifier);

  return {
    color: preview.color,
    metalness: preview.metalness,
    roughness: preview.roughness,
    transmission: preview.transmission,
    ior: preview.ior,
  };
}

/* =========================================================
   STATUS COLOR ACCESSORS
========================================================= */

function getStatusToken(registry, status, fallback) {
  const normalized = String(status ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  return Object.hasOwn(registry, normalized) ? registry[normalized] : fallback;
}

export function getProjectStatusColor(status, mode = DEFAULT_THEME_MODE, systemMode) {
  const registry = getDesignTokens(mode, systemMode).statuses.project;

  return getStatusToken(registry, status, registry.unknown);
}

export function getRevisionStatusColor(status, mode = DEFAULT_THEME_MODE, systemMode) {
  return getProjectStatusColor(status, mode, systemMode);
}

export function getValidationStatusColor(status, mode = DEFAULT_THEME_MODE, systemMode) {
  const registry = getDesignTokens(mode, systemMode).manufacturing.statuses;

  return getStatusToken(registry, status, registry.unknown);
}

export function getValidationSeverityColor(severity, mode = DEFAULT_THEME_MODE, systemMode) {
  const tokens = getDesignTokens(mode, systemMode);

  return getStatusToken(
    tokens.manufacturing.severity,
    severity,
    createStatusToken(tokens.semantic.neutral, 'Unknown Severity', 'help-circle'),
  );
}

export function getServiceStatusColor(status, mode = DEFAULT_THEME_MODE, systemMode) {
  const registry = getDesignTokens(mode, systemMode).statuses.service;

  return getStatusToken(registry, status, registry.unknown);
}

export function getAutosaveStatusColor(status, mode = DEFAULT_THEME_MODE, systemMode) {
  const registry = getDesignTokens(mode, systemMode).statuses.autosave;

  return getStatusToken(registry, status, registry.unknown);
}

export function getRecoveryStatusColor(status, mode = DEFAULT_THEME_MODE, systemMode) {
  return getAutosaveStatusColor(status, mode, systemMode);
}

export function getSemanticColor(severity, mode = DEFAULT_THEME_MODE, systemMode) {
  const registry = getDesignTokens(mode, systemMode).semantic;

  return Object.hasOwn(registry, severity) ? registry[severity] : registry.neutral;
}

/* =========================================================
   CHART COLOR ACCESSORS
========================================================= */

export function getChartColors(mode = DEFAULT_THEME_MODE, systemMode) {
  return getDesignTokens(mode, systemMode).charts;
}

export function getChartSeriesColor(index, mode = DEFAULT_THEME_MODE, systemMode) {
  if (!Number.isSafeInteger(index)) {
    throw new TypeError('Chart series index must be a safe integer.');
  }

  const { series } = getChartColors(mode, systemMode);

  const normalized = ((index % series.length) + series.length) % series.length;

  return series[normalized];
}

/* =========================================================
   SAFE DESIGN TOKEN LOOKUP
========================================================= */

const unsafeTokenKeys = new Set(['__proto__', 'constructor', 'prototype']);

export function getDesignToken(path, mode = DEFAULT_THEME_MODE, fallback = undefined) {
  if (typeof path !== 'string' || path.length === 0 || path.length > 256) {
    return fallback;
  }

  const segments = path.split('.');

  if (segments.some((segment) => !segment || unsafeTokenKeys.has(segment))) {
    return fallback;
  }

  let current = getDesignTokens(mode);

  for (const segment of segments) {
    if (current === null || typeof current !== 'object' || !Object.hasOwn(current, segment)) {
      return fallback;
    }

    current = current[segment];
  }

  return current ?? fallback;
}

/* =========================================================
   CSS CUSTOM PROPERTY GENERATION
========================================================= */

export function createThemeCssVariables(
  mode = DEFAULT_THEME_MODE,
  { systemMode, highContrast = false } = {},
) {
  const palette = getPalette(mode, {
    systemMode,
    highContrast,
  });

  return {
    '--jc-primary': palette.primary.main,

    '--jc-primary-light': palette.primary.light,

    '--jc-primary-dark': palette.primary.dark,

    '--jc-primary-contrast': palette.primary.contrastText,

    '--jc-secondary': palette.secondary.main,

    '--jc-gold': palette.gold.main,

    '--jc-background': palette.background.default,

    '--jc-paper': palette.background.paper,

    '--jc-text-primary': palette.text.primary,

    '--jc-text-secondary': palette.text.secondary,

    '--jc-text-disabled': palette.text.disabled,

    '--jc-border': palette.borders.default,

    '--jc-divider': palette.divider,

    '--jc-sidebar': palette.surfaces.sidebar,

    '--jc-header': palette.surfaces.header,

    '--jc-footer': palette.surfaces.footer,

    '--jc-toolbar': palette.surfaces.toolbar,

    '--jc-panel': palette.surfaces.panel,

    '--jc-card': palette.surfaces.card,

    '--jc-input': palette.surfaces.input,

    '--jc-dialog': palette.surfaces.dialog,

    '--jc-hover': palette.interaction.hover,

    '--jc-selected': palette.interaction.selected,

    '--jc-focus-ring': palette.accessibility.focusRing,

    '--jc-success': palette.success.main,

    '--jc-warning': palette.warning.main,

    '--jc-error': palette.error.main,

    '--jc-info': palette.info.main,

    '--jc-critical': palette.critical.main,

    '--jc-viewport-background': palette.cad.viewport.background,

    '--jc-viewport-background-top': palette.cad.viewport.backgroundTop,

    '--jc-viewport-background-bottom': palette.cad.viewport.backgroundBottom,

    '--jc-grid-minor': palette.cad.grid.minor,

    '--jc-grid-major': palette.cad.grid.major,

    '--jc-axis-x': palette.cad.axes.x,

    '--jc-axis-y': palette.cad.axes.y,

    '--jc-axis-z': palette.cad.axes.z,

    '--jc-cad-selection': palette.cad.selection.selected,

    '--jc-cad-selection-outline': palette.cad.selection.selectedOutline,

    '--jc-cad-hover': palette.cad.selection.hover,

    '--jc-cad-geometry': palette.cad.geometry.default,

    '--jc-cad-geometry-valid': palette.cad.geometry.valid,

    '--jc-cad-geometry-invalid': palette.cad.geometry.invalid,

    '--jc-cad-geometry-warning': palette.cad.geometry.warning,

    '--jc-scrollbar-track': palette.surfaces.scrollbarTrack,

    '--jc-scrollbar-thumb': palette.surfaces.scrollbarThumb,

    '--jc-scrollbar-thumb-hover': palette.surfaces.scrollbarThumbHover,

    '--jc-shadow-sm': palette.elevation.sm,

    '--jc-shadow-md': palette.elevation.md,

    '--jc-shadow-lg': palette.elevation.lg,

    '--jc-gradient-brand': palette.gradients.brand,

    '--jc-gradient-viewport': palette.gradients.viewport,
  };
}

/* =========================================================
   CSS VARIABLE SERIALIZATION
========================================================= */

export function serializeThemeCssVariables(mode = DEFAULT_THEME_MODE, options = {}) {
  const variables = createThemeCssVariables(mode, options);

  return Object.entries(variables)
    .map(([key, value]) => `${key}: ${value};`)
    .join('\n');
}

/* =========================================================
   ACCESSIBILITY AUDIT
========================================================= */

export function auditPaletteContrast(mode = DEFAULT_THEME_MODE, options = {}) {
  const palette = getPalette(mode, options);

  const checks = [
    {
      name: 'Primary button text',
      foreground: palette.primary.contrastText,
      background: palette.primary.main,
    },

    {
      name: 'Secondary button text',
      foreground: palette.secondary.contrastText,
      background: palette.secondary.main,
    },

    {
      name: 'Primary text on paper',
      foreground: palette.text.primary,
      background: palette.background.paper,
    },

    {
      name: 'Primary text on application',
      foreground: palette.text.primary,
      background: palette.background.default,
    },

    {
      name: 'Secondary text on paper',
      foreground: palette.text.secondary,
      background: palette.background.paper,
    },

    {
      name: 'Secondary text on application',
      foreground: palette.text.secondary,
      background: palette.background.default,
    },

    {
      name: 'Sidebar text',
      foreground: palette.typographyColors.primary,
      background: palette.surfaces.sidebar,
    },

    {
      name: 'Selected sidebar text',
      foreground: palette.typographyColors.selected,
      background: palette.surfaces.sidebarSelected,
    },

    {
      name: 'Table header text',
      foreground: palette.text.primary,
      background: palette.surfaces.tableHeader,
    },

    {
      name: 'Tooltip text',
      foreground: palette.typographyColors.tooltip,
      background: palette.surfaces.tooltip,
    },

    {
      name: 'Input placeholder',
      foreground: palette.typographyColors.placeholder,
      background: palette.surfaces.input,
    },

    {
      name: 'Link text',
      foreground: palette.typographyColors.link,
      background: palette.background.paper,
    },

    {
      name: 'Focus indicator',
      foreground: palette.accessibility.focusRing,
      background: palette.background.paper,
      minimumRatio: ACCESSIBILITY_CONTRAST.FOCUS_INDICATOR,
    },
  ];

  for (const [severity, semantic] of Object.entries(palette.semantic)) {
    checks.push({
      name: `${severity} semantic text`,
      foreground: semantic.foreground,
      background: semantic.background,
    });
  }

  const results = checks.map((check) => {
    const minimumRatio = check.minimumRatio ?? ACCESSIBILITY_CONTRAST.AA_NORMAL_TEXT;

    const ratio = getContrastRatio(check.foreground, check.background);

    return {
      ...check,

      ratio: Number(ratio.toFixed(3)),

      minimumRatio,

      passed: ratio >= minimumRatio,
    };
  });

  const passed = results.filter((result) => result.passed).length;

  return {
    mode: palette.mode,

    highContrast: palette.accessibility.highContrast,

    total: results.length,

    passed,

    failed: results.length - passed,

    success: passed === results.length,

    results,
  };
}

/* =========================================================
   COLOR PALETTE VALIDATION
========================================================= */

export function validatePalette(palette) {
  const errors = [];

  if (!palette || typeof palette !== 'object') {
    return {
      valid: false,
      errors: ['Palette must be an object.'],
    };
  }

  if (![THEME_MODES.LIGHT, THEME_MODES.DARK].includes(palette.mode)) {
    errors.push('Invalid palette mode.');
  }

  const requiredColors = ['primary', 'secondary', 'success', 'error', 'warning', 'info'];

  for (const name of requiredColors) {
    const color = palette[name];

    if (!color) {
      errors.push(`Missing ${name} palette.`);
      continue;
    }

    for (const property of ['main', 'light', 'dark', 'contrastText']) {
      if (!isHexColor(color[property])) {
        errors.push(`Invalid ${name}.${property} color.`);
      }
    }

    if (
      isHexColor(color.main) &&
      isHexColor(color.contrastText) &&
      !meetsContrastRequirement(color.contrastText, color.main)
    ) {
      errors.push(`${name} contrast text does not meet WCAG AA.`);
    }
  }

  if (!isHexColor(palette.background?.default)) {
    errors.push('Invalid application background.');
  }

  if (!isHexColor(palette.background?.paper)) {
    errors.push('Invalid paper background.');
  }

  if (!isHexColor(palette.text?.primary)) {
    errors.push('Invalid primary text color.');
  }

  if (!isHexColor(palette.text?.secondary)) {
    errors.push('Invalid secondary text color.');
  }

  for (const axis of ['x', 'y', 'z']) {
    if (!isHexColor(palette.cad?.axes?.[axis])) {
      errors.push(`Invalid ${axis} axis color.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/* =========================================================
   CENTRALIZED DESIGN SYSTEM CONFIGURATION
========================================================= */

export const DESIGN_SYSTEM_CONFIG = deepFreeze({
  name: DESIGN_SYSTEM_NAME,

  version: DESIGN_SYSTEM_VERSION,

  defaultMode: DEFAULT_THEME_MODE,

  supportedModes: SUPPORTED_THEME_MODES,

  modeLabels: THEME_MODE_LABELS,

  contrast: ACCESSIBILITY_CONTRAST,

  themeSwitcherEnabled: appConfig.theme.enableThemeSwitcher,

  persistTheme: appConfig.theme.persistTheme,

  respectReducedMotion: appConfig.theme.animations.respectReducedMotion,

  primaryBrandColor: BRAND_COLORS.primary[600],

  secondaryBrandColor: BRAND_COLORS.luxury.gold,

  coordinateSystem: {
    handedness: 'right',
    upAxis: 'Z',
    gridPlane: 'XY',
    axisColors: AXIS_COLORS,
  },

  materialPreviews: {
    physicallyCalibrated: false,
    manufacturingCertified: false,
  },

  accessibility: {
    supportsHighContrast: true,
    supportsSystemTheme: true,
    statusLabelsRequired: true,
    statusIndicatorsRequired: true,
    colorOnlyStatusIndicatorsAllowed: false,
  },
});

/* =========================================================
   CENTRALIZED PALETTE SERVICE
========================================================= */

export const paletteService = Object.freeze({
  createPalette,
  getPalette,
  getDesignTokens,
  getDesignToken,

  isValidThemeMode,
  normalizeThemeMode,
  resolveThemeMode,
  getSystemThemeMode,
  subscribeToSystemTheme,

  isDarkTheme,
  isLightTheme,
  getOppositeThemeMode,
  getNextThemeMode,

  getCadColors,
  getViewportColors,
  getGridColors,
  getSelectionColors,
  getGeometryColors,
  getSnappingColors,
  getSketchColors,
  getMeasurementColors,
  getAxisColor,
  getViewportModeColors,

  getMetalPreview,
  getGemstonePreview,
  getMetalColor,
  getGemstoneColor,
  getMetalMaterialOptions,
  getGemstoneMaterialOptions,

  getProjectStatusColor,
  getRevisionStatusColor,
  getValidationStatusColor,
  getValidationSeverityColor,
  getServiceStatusColor,
  getAutosaveStatusColor,
  getRecoveryStatusColor,
  getSemanticColor,

  getLayerColor,
  getChartColors,
  getChartSeriesColor,
  getHeatmapColor,

  isHexColor,
  normalizeHexColor,
  hexToRgb,
  rgbToHex,
  hexToRgbArray,
  hexToNormalizedRgb,

  withAlpha,
  mixColors,
  lightenColor,
  darkenColor,
  compositeColor,

  getRelativeLuminance,
  getContrastRatio,
  getContrastText,
  getContrastReport,
  meetsContrastRequirement,
  ensureAccessibleForeground,

  createThemeCssVariables,
  serializeThemeCssVariables,

  auditPaletteContrast,
  validatePalette,
});

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default Object.freeze({
  config: DESIGN_SYSTEM_CONFIG,

  modes: THEME_MODES,

  defaultMode: DEFAULT_THEME_MODE,

  light: LIGHT_PALETTE,

  dark: DARK_PALETTE,

  palettes: PALETTES,

  highContrastPalettes: HIGH_CONTRAST_PALETTES,

  tokens: DESIGN_TOKENS,

  brand: BRAND_COLORS,

  neutral: NEUTRAL_COLORS,

  semantic: SEMANTIC_COLORS,

  axes: AXIS_COLORS,

  metals: METAL_PREVIEW_COLORS,

  gemstones: GEMSTONE_PREVIEW_COLORS,

  service: paletteService,
});

/* =========================================================
   IMPLEMENTATION NOTES

   1. The established JewelCAD teal, charcoal and white
      design system is preserved.

   2. Gold and amber are selected as secondary luxury
      accents. Accessible primary button shades differ
      between light and dark modes.

   3. appConfig.grid.axisColors is authoritative.
      Recognized cadConstants axis exports are secondary
      fallbacks.

   4. The exact cadConstants.js export contract has not
      been independently verified.

   5. Metal and gemstone colors and optical parameters
      are illustrative preview defaults, not verified
      physical or manufacturing material specifications.

   6. Manufacturing heatmap colors do not define
      manufacturing acceptance thresholds.

   7. Manufacturing status colors never determine
      validation results or production export eligibility.

   8. High contrast mode adjusts core text, dividers
      and focus colors. Full component-level accessibility
      must be verified after Material UI theme integration.

   9. WCAG helpers evaluate opaque hexadecimal colors.
      Composite transparent colors against their actual
      background before evaluating contrast.

   10. Color tokens must be combined with labels, icons
       and other non-color indicators where appropriate.

   11. Source design tokens are immutable. getPalette()
       returns an independent mutable copy for createTheme.

   12. No browser storage, Redux state, Zustand state,
       DOM mutations or CAD geometry are managed here.

   13. No previous source files have been modified.

   14. Syntax checks, ESLint, contrast audits and Material UI
       integration tests have not been executed locally.
========================================================= */

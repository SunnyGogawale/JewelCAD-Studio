// web/src/theme/typography.js

import {
  TYPOGRAPHY_TOKENS,
  BREAKPOINT_TOKENS,
  ACCESSIBILITY_TOKENS,
  DEFAULT_THEME_MODE,
  getDesignTokens,
  deepFreeze,
  pixelsToRem,
} from "./designTokens.js";

/**
 * JewelCAD Studio
 * Phase 2 — Step 2.1.2
 *
 * Centralized Material UI typography configuration.
 *
 * Design decisions:
 * - Reuse Phase 2.1.1 design tokens.
 * - Use responsive heading sizes.
 * - Use tabular numerals for CAD measurements.
 * - Use monospace typography for command interfaces.
 * - Apply font scaling exactly once.
 * - Preserve browser-controlled root font sizing.
 * - Maintain immutable typography configuration.
 * - Use the same typography hierarchy in light and dark modes.
 *
 * Verification boundaries:
 * - Local integration and execution remain unverified.
 * - Font families use system fallbacks until font assets are installed.
 * - Custom MUI variants require integration in Step 2.1.6.
 * - Responsive font scaling must not be applied twice.
 * - Accessibility certification requires browser and manual testing.
 * - No existing files or business logic are modified.
 */

/* =========================================================
 * Typography metadata
 * ======================================================= */

export const TYPOGRAPHY_VERSION = "2.0.0";

export const TYPOGRAPHY_NAME = "JewelCAD Studio Typography System";

export const TYPOGRAPHY_DENSITIES = deepFreeze({
  COMPACT: "compact",
  STANDARD: "standard",
  COMFORTABLE: "comfortable",
});

export const DEFAULT_TYPOGRAPHY_DENSITY = TYPOGRAPHY_DENSITIES.STANDARD;

export const SUPPORTED_TYPOGRAPHY_DENSITIES = deepFreeze(
  Object.values(TYPOGRAPHY_DENSITIES),
);

/* =========================================================
 * Font family configuration
 * ======================================================= */

export const FONT_FAMILIES = deepFreeze({
  primary: TYPOGRAPHY_TOKENS.fontFamily.primary,

  heading: TYPOGRAPHY_TOKENS.fontFamily.heading,

  monospace: TYPOGRAPHY_TOKENS.fontFamily.monospace,

  numeric: TYPOGRAPHY_TOKENS.fontFamily.numeric,

  system: '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif',

  fallback: "Arial, Helvetica, sans-serif",
});

export const FONT_WEIGHTS = deepFreeze({
  ...TYPOGRAPHY_TOKENS.fontWeight,
});

export const FONT_SIZES = deepFreeze({
  ...TYPOGRAPHY_TOKENS.fontSize,
});

export const LINE_HEIGHTS = deepFreeze({
  ...TYPOGRAPHY_TOKENS.lineHeight,
});

export const LETTER_SPACING = deepFreeze({
  ...TYPOGRAPHY_TOKENS.letterSpacing,
});

/* =========================================================
 * Standard Material UI variants
 * ======================================================= */

export const STANDARD_TYPOGRAPHY_VARIANTS = deepFreeze([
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

/* =========================================================
 * Custom application typography variants
 * ======================================================= */

export const CUSTOM_TYPOGRAPHY_VARIANTS = deepFreeze([
  "display",
  "pageTitle",
  "pageSubtitle",
  "sectionTitle",
  "sectionSubtitle",
  "cardTitle",
  "cardSubtitle",
  "statisticValue",
  "statisticLabel",
  "navigationLabel",
  "navigationGroup",
  "tableHeader",
  "tableCell",
  "formLabel",
  "formHelper",
  "dialogTitle",
  "dialogDescription",
  "emptyStateTitle",
  "emptyStateDescription",
  "statusLabel",
  "badgeLabel",
  "numeric",
  "numericSmall",
  "numericLarge",
  "currency",
  "percentage",
  "workspaceLabel",
  "workspaceValue",
  "workspaceTitle",
  "workspaceSubtitle",
  "workspaceMenu",
  "workspaceToolbar",
  "workspacePanelTitle",
  "workspaceSectionTitle",
  "workspaceTreeItem",
  "workspaceTreeMetadata",
  "workspacePropertyLabel",
  "workspacePropertyValue",
  "workspaceStatus",
  "measurementValue",
  "measurementUnit",
  "measurementLabel",
  "coordinateValue",
  "dimensionValue",
  "angleValue",
  "toleranceValue",
  "command",
  "commandInput",
  "commandPrompt",
  "commandOutput",
  "commandError",
  "commandWarning",
  "commandSuccess",
  "keyboardShortcut",
  "codeInline",
  "codeBlock",
  "tooltipText",
]);

export const ALL_TYPOGRAPHY_VARIANTS = deepFreeze([
  ...STANDARD_TYPOGRAPHY_VARIANTS,
  ...CUSTOM_TYPOGRAPHY_VARIANTS,
]);

/* =========================================================
 * Numeric typography
 * ======================================================= */

export const NUMERIC_FONT_FEATURES = deepFreeze({
  fontVariantNumeric: "tabular-nums lining-nums",

  fontFeatureSettings: '"tnum" 1, "lnum" 1',

  fontKerning: "normal",
});

export const MONOSPACE_FONT_FEATURES = deepFreeze({
  fontVariantNumeric: "tabular-nums lining-nums",

  fontFeatureSettings: '"tnum" 1, "lnum" 1, "liga" 0, "calt" 0',

  fontVariantLigatures: "none",

  fontKerning: "none",
});

/* =========================================================
 * Responsive typography scale
 *
 * Values are unscaled CSS pixel sizes.
 * They are converted to rem after applying fontScale.
 * ======================================================= */

export const RESPONSIVE_FONT_SIZES = deepFreeze({
  display: {
    xs: 32,
    sm: 40,
    md: 48,
    lg: 56,
    xl: 56,
  },

  h1: {
    xs: 30,
    sm: 36,
    md: 40,
    lg: 48,
    xl: 48,
  },

  h2: {
    xs: 26,
    sm: 30,
    md: 36,
    lg: 40,
    xl: 40,
  },

  h3: {
    xs: 24,
    sm: 26,
    md: 30,
    lg: 32,
    xl: 32,
  },

  h4: {
    xs: 22,
    sm: 24,
    md: 26,
    lg: 28,
    xl: 28,
  },

  h5: {
    xs: 20,
    sm: 22,
    md: 24,
    lg: 24,
    xl: 24,
  },

  h6: {
    xs: 18,
    sm: 18,
    md: 20,
    lg: 20,
    xl: 20,
  },

  pageTitle: {
    xs: 24,
    sm: 28,
    md: 30,
    lg: 32,
    xl: 32,
  },

  sectionTitle: {
    xs: 18,
    sm: 20,
    md: 20,
    lg: 22,
    xl: 22,
  },

  statisticValue: {
    xs: 24,
    sm: 28,
    md: 30,
    lg: 32,
    xl: 36,
  },

  dialogTitle: {
    xs: 18,
    sm: 20,
    md: 22,
    lg: 22,
    xl: 24,
  },

  emptyStateTitle: {
    xs: 18,
    sm: 20,
    md: 22,
    lg: 24,
    xl: 24,
  },
});

/* =========================================================
 * Typography density configuration
 * ======================================================= */

export const TYPOGRAPHY_DENSITY_CONFIG = deepFreeze({
  compact: {
    bodyFontSize: 13,
    bodySmallFontSize: 12,
    tableFontSize: 12,
    workspaceFontSize: 12,
    workspaceSmallFontSize: 11,
    lineHeight: 1.4,
  },

  standard: {
    bodyFontSize: 14,
    bodySmallFontSize: 13,
    tableFontSize: 13,
    workspaceFontSize: 12,
    workspaceSmallFontSize: 11,
    lineHeight: 1.5,
  },

  comfortable: {
    bodyFontSize: 16,
    bodySmallFontSize: 14,
    tableFontSize: 14,
    workspaceFontSize: 14,
    workspaceSmallFontSize: 12,
    lineHeight: 1.65,
  },
});

/* =========================================================
 * Semantic HTML element mapping
 * ======================================================= */

export const TYPOGRAPHY_VARIANT_MAPPING = deepFreeze({
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",

  subtitle1: "p",
  subtitle2: "p",

  body1: "p",
  body2: "p",

  button: "span",
  caption: "span",
  overline: "span",

  display: "h1",

  pageTitle: "h1",
  pageSubtitle: "p",

  sectionTitle: "h2",
  sectionSubtitle: "p",

  cardTitle: "h3",
  cardSubtitle: "p",

  statisticValue: "span",
  statisticLabel: "span",

  navigationLabel: "span",
  navigationGroup: "span",

  tableHeader: "span",
  tableCell: "span",

  formLabel: "span",
  formHelper: "span",

  dialogTitle: "h2",
  dialogDescription: "p",

  emptyStateTitle: "h2",
  emptyStateDescription: "p",

  statusLabel: "span",
  badgeLabel: "span",

  numeric: "span",
  numericSmall: "span",
  numericLarge: "span",

  currency: "span",
  percentage: "span",

  workspaceLabel: "span",
  workspaceValue: "span",

  workspaceTitle: "h1",
  workspaceSubtitle: "p",

  workspaceMenu: "span",
  workspaceToolbar: "span",

  workspacePanelTitle: "h2",
  workspaceSectionTitle: "h3",

  workspaceTreeItem: "span",
  workspaceTreeMetadata: "span",

  workspacePropertyLabel: "span",
  workspacePropertyValue: "span",

  workspaceStatus: "span",

  measurementValue: "span",
  measurementUnit: "span",
  measurementLabel: "span",

  coordinateValue: "span",
  dimensionValue: "span",
  angleValue: "span",
  toleranceValue: "span",

  command: "span",
  commandInput: "span",
  commandPrompt: "span",
  commandOutput: "span",

  commandError: "span",
  commandWarning: "span",
  commandSuccess: "span",

  keyboardShortcut: "kbd",

  codeInline: "code",
  codeBlock: "pre",

  tooltipText: "span",
});

/* =========================================================
 * Typography accessibility configuration
 * ======================================================= */

export const TYPOGRAPHY_ACCESSIBILITY = deepFreeze({
  minimumFontScale: ACCESSIBILITY_TOKENS.fontScale.minimum,

  maximumFontScale: ACCESSIBILITY_TOKENS.fontScale.maximum,

  defaultFontScale: ACCESSIBILITY_TOKENS.fontScale.default,

  recommendedBodyFontSize: 14,

  recommendedMobileBodyFontSize: 16,

  recommendedInputFontSize: 16,

  minimumCompactWorkspaceFontSize: 11,

  minimumBodyLineHeight: 1.5,

  maximumReadableLineLength: "75ch",

  preferredReadableLineLength: "65ch",

  preserveBrowserZoom: true,

  preserveBrowserFontPreferences: true,

  allowTextWrapping: true,

  avoidFixedTextContainerHeight: true,

  supportTextResize: true,

  supportHighContrast: true,

  supportRightToLeft: true,

  preventColorOnlyStatus: true,

  useSemanticHeadingHierarchy: true,

  accessibilityCertified: false,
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

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

function assertPositiveNumber(value, name) {
  if (!isFiniteNumber(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite positive number.`);
  }
}

function assertNonNegativeNumber(value, name) {
  if (!isFiniteNumber(value) || value < 0) {
    throw new RangeError(`${name} must be a finite non-negative number.`);
  }
}

/* =========================================================
 * Font scale normalization
 * ======================================================= */

export function normalizeFontScale(fontScale = 1) {
  if (!isFiniteNumber(fontScale)) {
    return TYPOGRAPHY_ACCESSIBILITY.defaultFontScale;
  }

  return clamp(
    fontScale,
    TYPOGRAPHY_ACCESSIBILITY.minimumFontScale,
    TYPOGRAPHY_ACCESSIBILITY.maximumFontScale,
  );
}

export function normalizeTypographyDensity(
  density = DEFAULT_TYPOGRAPHY_DENSITY,
) {
  if (typeof density !== "string") {
    return DEFAULT_TYPOGRAPHY_DENSITY;
  }

  const normalized = density.trim().toLowerCase();

  return SUPPORTED_TYPOGRAPHY_DENSITIES.includes(normalized)
    ? normalized
    : DEFAULT_TYPOGRAPHY_DENSITY;
}

/* =========================================================
 * Font size conversion
 * ======================================================= */

export function scaleFontSize(fontSize, fontScale = 1) {
  assertNonNegativeNumber(fontSize, "Font size");

  return fontSize * normalizeFontScale(fontScale);
}

export function fontSizeToRem(fontSize, fontScale = 1) {
  return pixelsToRem(scaleFontSize(fontSize, fontScale), FONT_SIZES.root);
}

export function remToPixels(remValue, rootFontSize = FONT_SIZES.root) {
  assertPositiveNumber(rootFontSize, "Root font size");

  if (
    typeof remValue !== "string" ||
    !/^\d+(?:\.\d+)?rem$/.test(remValue.trim())
  ) {
    throw new TypeError("Font size must be a non-negative rem value.");
  }

  return Number.parseFloat(remValue) * rootFontSize;
}

/* =========================================================
 * Typography option normalization
 * ======================================================= */

export function normalizeTypographyOptions(options = {}) {
  if (!isPlainObject(options)) {
    throw new TypeError("Typography options must be an object.");
  }

  const designTokens = getDesignTokens({
    mode: options.mode ?? DEFAULT_THEME_MODE,

    systemMode: options.systemMode,

    fontScale: normalizeFontScale(options.fontScale),

    highContrast: normalizeBoolean(options.highContrast, false),

    reducedMotion: normalizeBoolean(options.reducedMotion, false),

    direction: options.direction === "rtl" ? "rtl" : "ltr",
  });

  return deepFreeze({
    mode: designTokens.metadata.mode,

    resolvedMode: designTokens.metadata.resolvedMode,

    fontScale: designTokens.metadata.fontScale,

    highContrast: designTokens.metadata.highContrast,

    reducedMotion: designTokens.metadata.reducedMotion,

    direction: designTokens.metadata.direction,

    density: normalizeTypographyDensity(options.density),

    responsive: normalizeBoolean(options.responsive, true),

    enableCustomVariants: normalizeBoolean(options.enableCustomVariants, true),

    enableNumericFeatures: normalizeBoolean(
      options.enableNumericFeatures,
      true,
    ),

    enableMonospaceFeatures: normalizeBoolean(
      options.enableMonospaceFeatures,
      true,
    ),

    designTokens,
  });
}

/* =========================================================
 * Responsive font size factory
 * ======================================================= */

export function createResponsiveFontSize(sizes, fontScale = 1) {
  if (!isPlainObject(sizes)) {
    throw new TypeError("Responsive font sizes must be an object.");
  }

  const breakpoints = ["xs", "sm", "md", "lg", "xl"];

  const result = {};

  let previousSize;

  for (const breakpoint of breakpoints) {
    const size = sizes[breakpoint];

    if (size === undefined) {
      continue;
    }

    assertPositiveNumber(size, `${breakpoint} font size`);

    const convertedSize = fontSizeToRem(size, fontScale);

    if (previousSize === undefined) {
      result.fontSize = convertedSize;

      previousSize = convertedSize;

      if (breakpoint === "xs") {
        continue;
      }
    }

    if (convertedSize === previousSize) {
      continue;
    }

    const minimumWidth = BREAKPOINT_TOKENS[breakpoint];

    result[`@media (min-width:${minimumWidth}px)`] = {
      fontSize: convertedSize,
    };

    previousSize = convertedSize;
  }

  if (!result.fontSize) {
    throw new TypeError("At least one responsive font size is required.");
  }

  return deepFreeze(result);
}

/* =========================================================
 * Base typography style factory
 * ======================================================= */

export function createTypographyStyle({
  fontFamily = FONT_FAMILIES.primary,
  fontSize = FONT_SIZES.body,
  fontWeight = FONT_WEIGHTS.regular,
  lineHeight = LINE_HEIGHTS.normal,
  letterSpacing = LETTER_SPACING.normal,
  fontScale = 1,
  textTransform = "none",
  numeric = false,
  monospace = false,
  enableNumericFeatures = true,
  enableMonospaceFeatures = true,
  responsiveSizes,
  responsive = true,
  additionalStyles = {},
} = {}) {
  assertPositiveNumber(fontSize, "Font size");

  assertPositiveNumber(fontWeight, "Font weight");

  assertPositiveNumber(lineHeight, "Line height");

  if (typeof fontFamily !== "string" || fontFamily.trim().length === 0) {
    throw new TypeError("Font family must be a non-empty string.");
  }

  if (!isPlainObject(additionalStyles)) {
    throw new TypeError("Additional styles must be an object.");
  }

  const numericFeatures =
    numeric && enableNumericFeatures ? NUMERIC_FONT_FEATURES : {};

  const monospaceFeatures =
    monospace && enableMonospaceFeatures ? MONOSPACE_FONT_FEATURES : {};

  const responsiveStyles =
    responsive && responsiveSizes
      ? createResponsiveFontSize(responsiveSizes, fontScale)
      : {};

  return deepFreeze({
    fontFamily,

    fontSize: fontSizeToRem(fontSize, fontScale),

    fontWeight,

    lineHeight,

    letterSpacing,

    textTransform,

    ...numericFeatures,

    ...monospaceFeatures,

    ...responsiveStyles,

    ...additionalStyles,
  });
}

/* =========================================================
 * Standard typography variants
 * ======================================================= */

export function createStandardTypographyVariants(options = {}) {
  const normalized = normalizeTypographyOptions(options);

  const density = TYPOGRAPHY_DENSITY_CONFIG[normalized.density];

  const variants = {};

  for (const name of STANDARD_TYPOGRAPHY_VARIANTS) {
    const source = TYPOGRAPHY_TOKENS.variants[name];

    if (!source) {
      throw new Error(`Missing Phase 2.1.1 typography token: ${name}`);
    }

    const heading = /^h[1-6]$/.test(name);

    let fontSize = source.fontSize;

    let lineHeight = source.lineHeight;

    if (name === "body1") {
      fontSize = density.bodyFontSize;

      lineHeight = Math.max(
        density.lineHeight,
        TYPOGRAPHY_ACCESSIBILITY.minimumBodyLineHeight,
      );
    }

    if (name === "body2") {
      fontSize = density.bodySmallFontSize;

      lineHeight = Math.max(
        density.lineHeight,
        TYPOGRAPHY_ACCESSIBILITY.minimumBodyLineHeight,
      );
    }

    variants[name] = createTypographyStyle({
      fontFamily: heading ? FONT_FAMILIES.heading : FONT_FAMILIES.primary,

      fontSize,

      fontWeight: source.fontWeight,

      lineHeight,

      letterSpacing: source.letterSpacing ?? LETTER_SPACING.normal,

      textTransform: source.textTransform ?? "none",

      fontScale: normalized.fontScale,

      responsive: normalized.responsive,

      responsiveSizes: RESPONSIVE_FONT_SIZES[name],
    });
  }

  return deepFreeze(variants);
}

/* =========================================================
 * Application typography definitions
 * ======================================================= */

function getApplicationDefinitions(density) {
  return {
    display: {
      fontSize: 56,
      fontWeight: 700,
      lineHeight: 1.15,
      letterSpacing: "-0.04em",
      family: "heading",
    },

    pageTitle: {
      fontSize: 32,
      fontWeight: 700,
      lineHeight: 1.25,
      letterSpacing: "-0.025em",
      family: "heading",
    },

    pageSubtitle: {
      fontSize: density.bodyFontSize,
      fontWeight: 400,
      lineHeight: 1.6,
      colorRole: "secondary",
    },

    sectionTitle: {
      fontSize: 22,
      fontWeight: 600,
      lineHeight: 1.35,
      letterSpacing: "-0.015em",
      family: "heading",
    },

    sectionSubtitle: {
      fontSize: 13,
      fontWeight: 400,
      lineHeight: 1.6,
      colorRole: "secondary",
    },

    cardTitle: {
      fontSize: 16,
      fontWeight: 600,
      lineHeight: 1.4,
      letterSpacing: "-0.01em",
    },

    cardSubtitle: {
      fontSize: 13,
      fontWeight: 400,
      lineHeight: 1.5,
      colorRole: "secondary",
    },

    statisticValue: {
      fontSize: 32,
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: "-0.025em",
      family: "numeric",
      numeric: true,
    },

    statisticLabel: {
      fontSize: 13,
      fontWeight: 500,
      lineHeight: 1.5,
      colorRole: "secondary",
    },

    navigationLabel: {
      fontSize: 13,
      fontWeight: 500,
      lineHeight: 1.5,
    },

    navigationGroup: {
      fontSize: 11,
      fontWeight: 600,
      lineHeight: 1.5,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      colorRole: "secondary",
    },

    tableHeader: {
      fontSize: 12,
      fontWeight: 600,
      lineHeight: 1.5,
      letterSpacing: "0.025em",
    },

    tableCell: {
      fontSize: density.tableFontSize,
      fontWeight: 400,
      lineHeight: 1.5,
    },

    formLabel: {
      fontSize: 13,
      fontWeight: 500,
      lineHeight: 1.5,
    },

    formHelper: {
      fontSize: 12,
      fontWeight: 400,
      lineHeight: 1.5,
      colorRole: "secondary",
    },

    dialogTitle: {
      fontSize: 22,
      fontWeight: 600,
      lineHeight: 1.35,
      family: "heading",
    },

    dialogDescription: {
      fontSize: 14,
      fontWeight: 400,
      lineHeight: 1.65,
      colorRole: "secondary",
    },

    emptyStateTitle: {
      fontSize: 24,
      fontWeight: 600,
      lineHeight: 1.35,
      family: "heading",
    },

    emptyStateDescription: {
      fontSize: 14,
      fontWeight: 400,
      lineHeight: 1.65,
      colorRole: "secondary",
    },

    statusLabel: {
      fontSize: 12,
      fontWeight: 600,
      lineHeight: 1.4,
    },

    badgeLabel: {
      fontSize: 11,
      fontWeight: 600,
      lineHeight: 1.4,
    },

    tooltipText: {
      fontSize: 12,
      fontWeight: 400,
      lineHeight: 1.5,
    },
  };
}

/* =========================================================
 * Numeric and measurement definitions
 * ======================================================= */

function getNumericDefinitions(density) {
  const workspaceSize = density.workspaceFontSize;

  return {
    numeric: {
      fontSize: 13,
      fontWeight: 500,
      lineHeight: 1.4,
      family: "numeric",
      numeric: true,
    },

    numericSmall: {
      fontSize: 12,
      fontWeight: 500,
      lineHeight: 1.4,
      family: "numeric",
      numeric: true,
    },

    numericLarge: {
      fontSize: 24,
      fontWeight: 600,
      lineHeight: 1.3,
      family: "numeric",
      numeric: true,
    },

    currency: {
      fontSize: 14,
      fontWeight: 600,
      lineHeight: 1.5,
      family: "numeric",
      numeric: true,
    },

    percentage: {
      fontSize: 13,
      fontWeight: 600,
      lineHeight: 1.4,
      family: "numeric",
      numeric: true,
    },

    measurementValue: {
      fontSize: workspaceSize + 1,
      fontWeight: 600,
      lineHeight: 1.5,
      family: "numeric",
      numeric: true,
    },

    measurementUnit: {
      fontSize: workspaceSize,
      fontWeight: 400,
      lineHeight: 1.5,
      colorRole: "secondary",
    },

    measurementLabel: {
      fontSize: workspaceSize,
      fontWeight: 500,
      lineHeight: 1.5,
      colorRole: "secondary",
    },

    coordinateValue: {
      fontSize: workspaceSize,
      fontWeight: 500,
      lineHeight: 1.5,
      family: "monospace",
      numeric: true,
      monospace: true,
    },

    dimensionValue: {
      fontSize: workspaceSize + 1,
      fontWeight: 500,
      lineHeight: 1.5,
      family: "numeric",
      numeric: true,
    },

    angleValue: {
      fontSize: workspaceSize,
      fontWeight: 500,
      lineHeight: 1.5,
      family: "numeric",
      numeric: true,
    },

    toleranceValue: {
      fontSize: workspaceSize,
      fontWeight: 500,
      lineHeight: 1.5,
      family: "monospace",
      numeric: true,
      monospace: true,
    },
  };
}

/* =========================================================
 * CAD workspace typography definitions
 * ======================================================= */

function getWorkspaceDefinitions(density) {
  const size = density.workspaceFontSize;

  const smallSize = density.workspaceSmallFontSize;

  return {
    workspaceLabel: {
      fontSize: size,
      fontWeight: 500,
      lineHeight: 1.4,
      colorRole: "secondary",
    },

    workspaceValue: {
      fontSize: size,
      fontWeight: 500,
      lineHeight: 1.4,
      family: "numeric",
      numeric: true,
    },

    workspaceTitle: {
      fontSize: 16,
      fontWeight: 600,
      lineHeight: 1.4,
      letterSpacing: "-0.01em",
    },

    workspaceSubtitle: {
      fontSize: smallSize,
      fontWeight: 400,
      lineHeight: 1.5,
      colorRole: "secondary",
    },

    workspaceMenu: {
      fontSize: size,
      fontWeight: 500,
      lineHeight: 1.5,
    },

    workspaceToolbar: {
      fontSize: smallSize,
      fontWeight: 500,
      lineHeight: 1.4,
    },

    workspacePanelTitle: {
      fontSize: size + 1,
      fontWeight: 600,
      lineHeight: 1.4,
    },

    workspaceSectionTitle: {
      fontSize: size,
      fontWeight: 600,
      lineHeight: 1.4,
    },

    workspaceTreeItem: {
      fontSize: size,
      fontWeight: 400,
      lineHeight: 1.5,
    },

    workspaceTreeMetadata: {
      fontSize: smallSize,
      fontWeight: 400,
      lineHeight: 1.4,
      colorRole: "secondary",
    },

    workspacePropertyLabel: {
      fontSize: size,
      fontWeight: 500,
      lineHeight: 1.5,
      colorRole: "secondary",
    },

    workspacePropertyValue: {
      fontSize: size,
      fontWeight: 500,
      lineHeight: 1.5,
      family: "numeric",
      numeric: true,
    },

    workspaceStatus: {
      fontSize: smallSize,
      fontWeight: 500,
      lineHeight: 1.4,
      numeric: true,
    },
  };
}

/* =========================================================
 * Command console typography definitions
 * ======================================================= */

function getCommandDefinitions(density) {
  const size = density.workspaceFontSize;

  const common = {
    fontSize: size,

    fontWeight: 400,

    lineHeight: 1.65,

    family: "monospace",

    monospace: true,

    numeric: true,
  };

  return {
    command: {
      ...common,
    },

    commandInput: {
      ...common,

      fontWeight: 500,
    },

    commandPrompt: {
      ...common,

      fontWeight: 600,

      colorRole: "commandPrompt",
    },

    commandOutput: {
      ...common,

      additionalStyles: {
        whiteSpace: "pre-wrap",

        overflowWrap: "anywhere",
      },
    },

    commandError: {
      ...common,

      colorRole: "error",

      additionalStyles: {
        whiteSpace: "pre-wrap",

        overflowWrap: "anywhere",
      },
    },

    commandWarning: {
      ...common,

      colorRole: "warning",

      additionalStyles: {
        whiteSpace: "pre-wrap",

        overflowWrap: "anywhere",
      },
    },

    commandSuccess: {
      ...common,

      colorRole: "success",

      additionalStyles: {
        whiteSpace: "pre-wrap",

        overflowWrap: "anywhere",
      },
    },

    keyboardShortcut: {
      ...common,

      fontSize: 11,

      fontWeight: 500,

      lineHeight: 1.4,
    },

    codeInline: {
      ...common,

      fontSize: 12,

      colorRole: "code",
    },

    codeBlock: {
      ...common,

      fontSize: 13,

      additionalStyles: {
        whiteSpace: "pre-wrap",

        overflowWrap: "anywhere",

        margin: 0,
      },
    },
  };
}

/* =========================================================
 * Semantic typography colors
 * ======================================================= */

function resolveTypographyColor(colorRole, designTokens) {
  const { colors } = designTokens;

  const colorMap = {
    primary: colors.text.primary,

    secondary: colors.text.secondary,

    muted: colors.text.muted,

    code: colors.text.code,

    success: colors.feedback.success.foreground,

    warning: colors.feedback.warning.foreground,

    error: colors.feedback.error.foreground,

    info: colors.feedback.info.foreground,

    commandPrompt: colors.workspace.command.prompt,
  };

  if (typeof colorRole !== "string" || !Object.hasOwn(colorMap, colorRole)) {
    return undefined;
  }

  return colorMap[colorRole];
}

/* =========================================================
 * Custom typography definition factory
 * ======================================================= */

export function createCustomTypographyDefinitions(
  density = DEFAULT_TYPOGRAPHY_DENSITY,
) {
  const normalizedDensity = normalizeTypographyDensity(density);

  const configuration = TYPOGRAPHY_DENSITY_CONFIG[normalizedDensity];

  return deepFreeze({
    ...getApplicationDefinitions(configuration),

    ...getNumericDefinitions(configuration),

    ...getWorkspaceDefinitions(configuration),

    ...getCommandDefinitions(configuration),
  });
}

/* =========================================================
 * Custom typography variant factory
 * ======================================================= */

function createCustomVariant(name, definition, options) {
  const {
    fontSize,
    fontWeight,
    lineHeight,
    letterSpacing,
    family,
    numeric,
    monospace,
    colorRole,
    textTransform,
    additionalStyles = {},
  } = definition;

  const fontFamily =
    typeof family === "string" && Object.hasOwn(FONT_FAMILIES, family)
      ? FONT_FAMILIES[family]
      : FONT_FAMILIES.primary;

  const color = resolveTypographyColor(colorRole, options.designTokens);

  return createTypographyStyle({
    fontFamily,

    fontSize,

    fontWeight,

    lineHeight,

    letterSpacing: letterSpacing ?? LETTER_SPACING.normal,

    textTransform: textTransform ?? "none",

    fontScale: options.fontScale,

    numeric: numeric === true,

    monospace: monospace === true,

    enableNumericFeatures: options.enableNumericFeatures,

    enableMonospaceFeatures: options.enableMonospaceFeatures,

    responsive: options.responsive,

    responsiveSizes: RESPONSIVE_FONT_SIZES[name],

    additionalStyles: {
      ...(color ? { color } : {}),

      ...additionalStyles,
    },
  });
}

export function createCustomTypographyVariants(options = {}) {
  const normalized = normalizeTypographyOptions(options);

  if (!normalized.enableCustomVariants) {
    return deepFreeze({});
  }

  const definitions = createCustomTypographyDefinitions(normalized.density);

  const variants = {};

  for (const name of CUSTOM_TYPOGRAPHY_VARIANTS) {
    const definition = definitions[name];

    if (!definition) {
      throw new Error(`Missing custom typography definition: ${name}`);
    }

    variants[name] = createCustomVariant(name, definition, normalized);
  }

  return deepFreeze(variants);
}

/* =========================================================
 * Complete Material UI typography factory
 * ======================================================= */

export function createMuiTypography(options = {}) {
  const normalized = normalizeTypographyOptions(options);

  const standard = createStandardTypographyVariants(normalized);

  const custom = createCustomTypographyVariants(normalized);

  return deepFreeze({
    fontFamily: FONT_FAMILIES.primary,

    htmlFontSize: FONT_SIZES.root,

    /*
     * Keep MUI's base font size unscaled.
     * Individual variant sizes already include fontScale.
     */
    fontSize: FONT_SIZES.body,

    fontWeightLight: FONT_WEIGHTS.light,

    fontWeightRegular: FONT_WEIGHTS.regular,

    fontWeightMedium: FONT_WEIGHTS.medium,

    fontWeightBold: FONT_WEIGHTS.bold,

    allVariants: {
      fontFamily: FONT_FAMILIES.primary,

      fontKerning: "normal",

      fontVariantLigatures: "common-ligatures",
    },

    ...standard,

    ...custom,
  });
}

/* =========================================================
 * Text wrapping and truncation utilities
 * ======================================================= */

export const TEXT_LAYOUT_STYLES = deepFreeze({
  singleLine: {
    minWidth: 0,

    maxWidth: "100%",

    overflow: "hidden",

    textOverflow: "ellipsis",

    whiteSpace: "nowrap",
  },

  multiline: {
    minWidth: 0,

    maxWidth: "100%",

    whiteSpace: "normal",

    overflowWrap: "anywhere",
  },

  preserveWhitespace: {
    whiteSpace: "pre-wrap",

    overflowWrap: "anywhere",
  },

  numeric: {
    ...NUMERIC_FONT_FEATURES,

    whiteSpace: "nowrap",
  },

  readable: {
    maxWidth: TYPOGRAPHY_ACCESSIBILITY.preferredReadableLineLength,

    lineHeight: 1.65,

    overflowWrap: "anywhere",
  },

  screenReaderOnly: {
    position: "absolute",

    width: "1px",

    height: "1px",

    padding: 0,

    margin: "-1px",

    overflow: "hidden",

    clip: "rect(0, 0, 0, 0)",

    clipPath: "inset(50%)",

    whiteSpace: "nowrap",

    border: 0,
  },
});

export function createLineClampStyles(lines = 2) {
  if (!Number.isInteger(lines) || lines < 1 || lines > 20) {
    throw new RangeError("Line clamp must be an integer between 1 and 20.");
  }

  if (lines === 1) {
    return TEXT_LAYOUT_STYLES.singleLine;
  }

  return deepFreeze({
    display: "-webkit-box",

    WebkitBoxOrient: "vertical",

    WebkitLineClamp: lines,

    overflow: "hidden",

    textOverflow: "ellipsis",

    overflowWrap: "anywhere",
  });
}

/* =========================================================
 * Application typography style collections
 * ======================================================= */

export function createApplicationTypographyStyles(typography) {
  return deepFreeze({
    page: {
      title: typography.pageTitle,

      subtitle: typography.pageSubtitle,

      sectionTitle: typography.sectionTitle,

      sectionSubtitle: typography.sectionSubtitle,
    },

    card: {
      title: typography.cardTitle,

      subtitle: typography.cardSubtitle,
    },

    dashboard: {
      statisticValue: typography.statisticValue,

      statisticLabel: typography.statisticLabel,
    },

    navigation: {
      label: typography.navigationLabel,

      group: typography.navigationGroup,
    },

    table: {
      header: typography.tableHeader,

      cell: typography.tableCell,
    },

    form: {
      label: typography.formLabel,

      helper: typography.formHelper,
    },

    dialog: {
      title: typography.dialogTitle,

      description: typography.dialogDescription,
    },

    emptyState: {
      title: typography.emptyStateTitle,

      description: typography.emptyStateDescription,
    },

    status: {
      label: typography.statusLabel,

      badge: typography.badgeLabel,
    },
  });
}

/* =========================================================
 * Workspace typography style collections
 * ======================================================= */

export function createWorkspaceTypographyStyles(typography) {
  return deepFreeze({
    title: typography.workspaceTitle,

    subtitle: typography.workspaceSubtitle,

    label: typography.workspaceLabel,

    value: typography.workspaceValue,

    menu: typography.workspaceMenu,

    toolbar: typography.workspaceToolbar,

    panel: {
      title: typography.workspacePanelTitle,

      sectionTitle: typography.workspaceSectionTitle,
    },

    objectTree: {
      item: typography.workspaceTreeItem,

      metadata: typography.workspaceTreeMetadata,
    },

    property: {
      label: typography.workspacePropertyLabel,

      value: typography.workspacePropertyValue,
    },

    status: typography.workspaceStatus,

    measurement: {
      label: typography.measurementLabel,

      value: typography.measurementValue,

      unit: typography.measurementUnit,

      dimension: typography.dimensionValue,

      coordinate: typography.coordinateValue,

      angle: typography.angleValue,

      tolerance: typography.toleranceValue,
    },

    command: {
      base: typography.command,

      input: typography.commandInput,

      prompt: typography.commandPrompt,

      output: typography.commandOutput,

      error: typography.commandError,

      warning: typography.commandWarning,

      success: typography.commandSuccess,
    },

    keyboardShortcut: typography.keyboardShortcut,
  });
}

/* =========================================================
 * Material UI typography component defaults
 *
 * Actual theme integration is deferred to Step 2.1.6.
 * ======================================================= */

export function createTypographyComponentOptions(options = {}) {
  const normalized = normalizeTypographyOptions(options);

  const typography = createMuiTypography(normalized);

  const mapping = normalized.enableCustomVariants
    ? TYPOGRAPHY_VARIANT_MAPPING
    : Object.fromEntries(
        STANDARD_TYPOGRAPHY_VARIANTS.map((variant) => [
          variant,
          TYPOGRAPHY_VARIANT_MAPPING[variant],
        ]),
      );

  return deepFreeze({
    MuiTypography: {
      defaultProps: {
        variantMapping: mapping,
      },

      styleOverrides: {
        root: {
          minWidth: 0,
        },
      },
    },

    MuiInputBase: {
      styleOverrides: {
        input: {
          fontFamily: FONT_FAMILIES.primary,

          fontSize: fontSizeToRem(FONT_SIZES.body, normalized.fontScale),

          /*
           * Avoid automatic focus zoom on mobile Safari.
           * Do not disable user-controlled browser zoom.
           */
          "@media (pointer: coarse)": {
            fontSize: fontSizeToRem(
              TYPOGRAPHY_ACCESSIBILITY.recommendedInputFontSize,

              Math.max(1, normalized.fontScale),
            ),
          },
        },
      },
    },

    MuiFormLabel: {
      styleOverrides: {
        root: typography.formLabel ?? typography.body2,
      },
    },

    MuiFormHelperText: {
      styleOverrides: {
        root: typography.formHelper ?? typography.caption,
      },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: typography.tooltipText ?? typography.caption,
      },
    },

    MuiTableCell: {
      styleOverrides: {
        head: typography.tableHeader ?? typography.subtitle2,

        body: typography.tableCell ?? typography.body2,
      },
    },

    MuiDialogTitle: {
      styleOverrides: {
        root: typography.dialogTitle ?? typography.h6,
      },
    },

    MuiDialogContentText: {
      styleOverrides: {
        root: typography.dialogDescription ?? typography.body1,
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          ...typography.button,

          textTransform: "none",
        },
      },
    },
  });
}

/* =========================================================
 * Typography CSS custom properties
 *
 * Uses a typography-specific namespace to avoid
 * overwriting Phase 1 and Step 2.1.1 variables.
 * ======================================================= */

export function createTypographyCssVariables(options = {}) {
  const normalized = normalizeTypographyOptions(options);

  const typography = createMuiTypography(normalized);

  const variables = {
    "--jc-typography-version": TYPOGRAPHY_VERSION,

    "--jc-typography-font-family": FONT_FAMILIES.primary,

    "--jc-typography-heading-family": FONT_FAMILIES.heading,

    "--jc-typography-monospace-family": FONT_FAMILIES.monospace,

    "--jc-typography-numeric-family": FONT_FAMILIES.numeric,

    "--jc-typography-font-scale": String(normalized.fontScale),

    "--jc-typography-weight-regular": String(FONT_WEIGHTS.regular),

    "--jc-typography-weight-medium": String(FONT_WEIGHTS.medium),

    "--jc-typography-weight-semibold": String(FONT_WEIGHTS.semibold),

    "--jc-typography-weight-bold": String(FONT_WEIGHTS.bold),

    "--jc-typography-line-height-normal": String(LINE_HEIGHTS.normal),

    "--jc-typography-line-height-heading": String(LINE_HEIGHTS.heading),

    "--jc-typography-readable-width":
      TYPOGRAPHY_ACCESSIBILITY.preferredReadableLineLength,
  };

  for (const variant of ALL_TYPOGRAPHY_VARIANTS) {
    const style = typography[variant];

    if (!style) {
      continue;
    }

    const name = variant.replace(
      /[A-Z]/g,
      (character) => `-${character.toLowerCase()}`,
    );

    variables[`--jc-typography-${name}-size`] = style.fontSize;

    variables[`--jc-typography-${name}-weight`] = String(style.fontWeight);

    variables[`--jc-typography-${name}-line-height`] = String(style.lineHeight);
  }

  return deepFreeze(variables);
}

/* =========================================================
 * Complete typography configuration
 * ======================================================= */

export function createTypographyConfiguration(options = {}) {
  const normalized = normalizeTypographyOptions(options);

  const typography = createMuiTypography(normalized);

  return deepFreeze({
    metadata: {
      name: TYPOGRAPHY_NAME,

      version: TYPOGRAPHY_VERSION,

      mode: normalized.mode,

      resolvedMode: normalized.resolvedMode,

      fontScale: normalized.fontScale,

      density: normalized.density,

      direction: normalized.direction,

      highContrast: normalized.highContrast,

      reducedMotion: normalized.reducedMotion,

      responsive: normalized.responsive,

      customVariantsEnabled: normalized.enableCustomVariants,

      numericFeaturesEnabled: normalized.enableNumericFeatures,

      monospaceFeaturesEnabled: normalized.enableMonospaceFeatures,
    },

    typography,

    variants: normalized.enableCustomVariants
      ? ALL_TYPOGRAPHY_VARIANTS
      : STANDARD_TYPOGRAPHY_VARIANTS,

    variantMapping: normalized.enableCustomVariants
      ? TYPOGRAPHY_VARIANT_MAPPING
      : Object.fromEntries(
          STANDARD_TYPOGRAPHY_VARIANTS.map((name) => [
            name,
            TYPOGRAPHY_VARIANT_MAPPING[name],
          ]),
        ),

    fontFamilies: FONT_FAMILIES,

    fontWeights: FONT_WEIGHTS,

    fontSizes: FONT_SIZES,

    lineHeights: LINE_HEIGHTS,

    letterSpacing: LETTER_SPACING,

    responsiveFontSizes: RESPONSIVE_FONT_SIZES,

    densityConfiguration: TYPOGRAPHY_DENSITY_CONFIG[normalized.density],

    styles: {
      application: normalized.enableCustomVariants
        ? createApplicationTypographyStyles(typography)
        : {},

      workspace: normalized.enableCustomVariants
        ? createWorkspaceTypographyStyles(typography)
        : {},

      text: TEXT_LAYOUT_STYLES,
    },

    components: createTypographyComponentOptions(normalized),

    cssVariables: createTypographyCssVariables(normalized),

    accessibility: TYPOGRAPHY_ACCESSIBILITY,
  });
}

/* =========================================================
 * Typography configuration cache
 * ======================================================= */

const MAXIMUM_CACHE_ENTRIES = 32;

const typographyCache = new Map();

function createTypographyCacheKey(options) {
  return JSON.stringify([
    options.mode,

    options.resolvedMode,

    options.fontScale,

    options.density,

    options.direction,

    options.highContrast,

    options.reducedMotion,

    options.responsive,

    options.enableCustomVariants,

    options.enableNumericFeatures,

    options.enableMonospaceFeatures,
  ]);
}

export function getTypographyConfiguration(options = {}) {
  const normalized = normalizeTypographyOptions(options);

  const cacheKey = createTypographyCacheKey(normalized);

  if (typographyCache.has(cacheKey)) {
    const configuration = typographyCache.get(cacheKey);

    typographyCache.delete(cacheKey);

    typographyCache.set(cacheKey, configuration);

    return configuration;
  }

  const configuration = createTypographyConfiguration({
    ...normalized,

    systemMode: normalized.resolvedMode,
  });

  typographyCache.set(cacheKey, configuration);

  if (typographyCache.size > MAXIMUM_CACHE_ENTRIES) {
    const oldestKey = typographyCache.keys().next().value;

    typographyCache.delete(oldestKey);
  }

  return configuration;
}

export function clearTypographyCache() {
  typographyCache.clear();
}

export function getTypographyCacheDiagnostics() {
  return deepFreeze({
    entries: typographyCache.size,

    maximumEntries: MAXIMUM_CACHE_ENTRIES,

    evictionPolicy: "LRU",
  });
}

/* =========================================================
 * Public typography accessors
 * ======================================================= */

export function getTypography(options = {}) {
  return getTypographyConfiguration(options).typography;
}

export function isTypographyVariant(variant) {
  return (
    typeof variant === "string" && ALL_TYPOGRAPHY_VARIANTS.includes(variant)
  );
}

export function getTypographyVariant(
  variant,
  options = {},
  fallback = "body1",
) {
  const typography = getTypography(options);

  if (isTypographyVariant(variant) && Object.hasOwn(typography, variant)) {
    return typography[variant];
  }

  if (isTypographyVariant(fallback) && Object.hasOwn(typography, fallback)) {
    return typography[fallback];
  }

  return typography.body1;
}

export function getTypographyVariantElement(variant, fallback = "span") {
  if (!isTypographyVariant(variant)) {
    return fallback;
  }

  return TYPOGRAPHY_VARIANT_MAPPING[variant] ?? fallback;
}

export function getApplicationTypography(options = {}) {
  return getTypographyConfiguration(options).styles.application;
}

export function getWorkspaceTypography(options = {}) {
  return getTypographyConfiguration(options).styles.workspace;
}

export function getMeasurementTypography(options = {}) {
  return getWorkspaceTypography(options).measurement;
}

export function getCommandTypography(options = {}) {
  return getWorkspaceTypography(options).command;
}

/* =========================================================
 * Material UI theme integration adapter
 *
 * This module does not create a ThemeProvider.
 * ======================================================= */

export function createTypographyThemeOptions(options = {}) {
  const configuration = getTypographyConfiguration(options);

  return deepFreeze({
    typography: configuration.typography,

    components: configuration.components,
  });
}

/* =========================================================
 * Typography validation helpers
 * ======================================================= */

function validateVariantStyle(name, style, errors) {
  if (!isPlainObject(style)) {
    errors.push(`Missing or invalid typography variant: ${name}`);

    return;
  }

  if (
    typeof style.fontFamily !== "string" ||
    style.fontFamily.trim().length === 0
  ) {
    errors.push(`${name}: invalid font family.`);
  }

  if (
    typeof style.fontSize !== "string" ||
    !/^\d+(?:\.\d+)?rem$/.test(style.fontSize) ||
    Number.parseFloat(style.fontSize) <= 0
  ) {
    errors.push(`${name}: invalid rem font size.`);
  }

  if (
    !isFiniteNumber(style.fontWeight) ||
    style.fontWeight < 100 ||
    style.fontWeight > 900
  ) {
    errors.push(`${name}: invalid font weight.`);
  }

  if (!isFiniteNumber(style.lineHeight) || style.lineHeight < 1) {
    errors.push(`${name}: invalid line height.`);
  }

  if (!Object.isFrozen(style)) {
    errors.push(`${name}: typography style must be immutable.`);
  }
}

function validateResponsiveStyles(name, style, errors) {
  const entries = Object.entries(style)
    .filter(([key]) => key.startsWith("@media"))
    .map(([key, value]) => {
      const match = key.match(/^@media \(min-width:(\d+(?:\.\d+)?)px\)$/);

      return {
        breakpoint: match ? Number(match[1]) : Number.NaN,

        fontSize: value?.fontSize,
      };
    })
    .sort((first, second) => first.breakpoint - second.breakpoint);

  let previousFontSize = Number.parseFloat(style.fontSize);

  for (const entry of entries) {
    if (!Number.isFinite(entry.breakpoint) || entry.breakpoint < 0) {
      errors.push(`${name}: invalid responsive breakpoint.`);

      continue;
    }

    if (
      typeof entry.fontSize !== "string" ||
      !/^\d+(?:\.\d+)?rem$/.test(entry.fontSize)
    ) {
      errors.push(`${name}: invalid responsive font size.`);

      continue;
    }

    const currentFontSize = Number.parseFloat(entry.fontSize);

    if (currentFontSize < previousFontSize) {
      errors.push(
        `${name}: responsive heading size decreases at a larger breakpoint.`,
      );
    }

    previousFontSize = currentFontSize;
  }
}

/* =========================================================
 * Typography configuration validation
 * ======================================================= */

export function validateTypographyConfiguration(
  configuration = getTypographyConfiguration(),
) {
  const errors = [];

  const warnings = [];

  if (
    !isPlainObject(configuration) ||
    !isPlainObject(configuration.metadata) ||
    !isPlainObject(configuration.typography)
  ) {
    return deepFreeze({
      valid: false,

      errors: ["Invalid typography configuration."],

      warnings: [],

      variantCount: 0,

      accessibilityCertified: false,
    });
  }

  const { metadata, typography } = configuration;

  const expectedVariants = metadata.customVariantsEnabled
    ? ALL_TYPOGRAPHY_VARIANTS
    : STANDARD_TYPOGRAPHY_VARIANTS;

  for (const name of expectedVariants) {
    validateVariantStyle(name, typography[name], errors);

    if (isPlainObject(typography[name])) {
      validateResponsiveStyles(name, typography[name], errors);
    }

    if (!configuration.variantMapping?.[name]) {
      errors.push(`${name}: missing semantic element mapping.`);
    }
  }

  if (
    !isFiniteNumber(metadata.fontScale) ||
    metadata.fontScale < TYPOGRAPHY_ACCESSIBILITY.minimumFontScale ||
    metadata.fontScale > TYPOGRAPHY_ACCESSIBILITY.maximumFontScale
  ) {
    errors.push("Font scale is outside supported limits.");
  }

  if (!SUPPORTED_TYPOGRAPHY_DENSITIES.includes(metadata.density)) {
    errors.push("Unsupported typography density.");
  }

  if (typography.htmlFontSize !== FONT_SIZES.root) {
    errors.push("Root font-size conversion baseline changed.");
  }

  if (typography.fontSize !== FONT_SIZES.body) {
    errors.push("MUI base font size must remain unscaled.");
  }

  for (const name of ["body1", "body2"]) {
    if (
      typography[name]?.lineHeight <
      TYPOGRAPHY_ACCESSIBILITY.minimumBodyLineHeight
    ) {
      errors.push(`${name}: body line height is too small.`);
    }
  }

  if (metadata.customVariantsEnabled && metadata.numericFeaturesEnabled) {
    const numericVariants = [
      "numeric",

      "numericSmall",

      "numericLarge",

      "statisticValue",

      "measurementValue",

      "coordinateValue",

      "dimensionValue",

      "angleValue",

      "toleranceValue",

      "workspacePropertyValue",
    ];

    for (const name of numericVariants) {
      if (!typography[name]?.fontVariantNumeric?.includes("tabular-nums")) {
        errors.push(`${name}: missing tabular numeric styling.`);
      }
    }
  }

  if (metadata.customVariantsEnabled && metadata.monospaceFeaturesEnabled) {
    const commandVariants = [
      "command",

      "commandInput",

      "commandPrompt",

      "commandOutput",

      "commandError",

      "commandWarning",

      "commandSuccess",
    ];

    for (const name of commandVariants) {
      if (typography[name]?.fontFamily !== FONT_FAMILIES.monospace) {
        errors.push(`${name}: expected monospace font family.`);
      }

      if (typography[name]?.fontVariantLigatures !== "none") {
        errors.push(`${name}: command ligatures must be disabled.`);
      }
    }
  }

  if (!Object.isFrozen(configuration) || !Object.isFrozen(typography)) {
    errors.push("Typography configuration must be immutable.");
  }

  if (metadata.fontScale < TYPOGRAPHY_ACCESSIBILITY.defaultFontScale) {
    warnings.push("Font scale below 1 may reduce readability.");
  }

  if (metadata.density === TYPOGRAPHY_DENSITIES.COMPACT) {
    warnings.push(
      "Compact typography requires additional mobile readability testing.",
    );
  }

  return deepFreeze({
    valid: errors.length === 0,

    errors,

    warnings,

    variantCount: expectedVariants.length,

    accessibilityCertified: false,
  });
}

/* =========================================================
 * Preconfigured typography configurations
 * ======================================================= */

export const LIGHT_TYPOGRAPHY_CONFIGURATION = getTypographyConfiguration({
  mode: "light",
});

export const DARK_TYPOGRAPHY_CONFIGURATION = getTypographyConfiguration({
  mode: "dark",
});

export const COMPACT_TYPOGRAPHY_CONFIGURATION = getTypographyConfiguration({
  mode: DEFAULT_THEME_MODE,

  density: TYPOGRAPHY_DENSITIES.COMPACT,
});

export const COMFORTABLE_TYPOGRAPHY_CONFIGURATION = getTypographyConfiguration({
  mode: DEFAULT_THEME_MODE,

  density: TYPOGRAPHY_DENSITIES.COMFORTABLE,
});

export const HIGH_CONTRAST_TYPOGRAPHY_CONFIGURATION =
  getTypographyConfiguration({
    mode: DEFAULT_THEME_MODE,

    highContrast: true,
  });

export const LARGE_TEXT_TYPOGRAPHY_CONFIGURATION = getTypographyConfiguration({
  mode: DEFAULT_THEME_MODE,

  fontScale: 1.25,

  density: TYPOGRAPHY_DENSITIES.COMFORTABLE,
});

export const DEFAULT_TYPOGRAPHY_CONFIGURATION = getTypographyConfiguration({
  mode: DEFAULT_THEME_MODE,

  density: DEFAULT_TYPOGRAPHY_DENSITY,
});

/* =========================================================
 * Preconfigured typography objects
 * ======================================================= */

export const LIGHT_TYPOGRAPHY = LIGHT_TYPOGRAPHY_CONFIGURATION.typography;

export const DARK_TYPOGRAPHY = DARK_TYPOGRAPHY_CONFIGURATION.typography;

export const COMPACT_TYPOGRAPHY = COMPACT_TYPOGRAPHY_CONFIGURATION.typography;

export const COMFORTABLE_TYPOGRAPHY =
  COMFORTABLE_TYPOGRAPHY_CONFIGURATION.typography;

export const DEFAULT_TYPOGRAPHY = DEFAULT_TYPOGRAPHY_CONFIGURATION.typography;

export const TYPOGRAPHY = DEFAULT_TYPOGRAPHY;

/* =========================================================
 * Typography diagnostics
 * ======================================================= */

export function getTypographyDiagnostics(options = {}) {
  const configuration = getTypographyConfiguration(options);

  return deepFreeze({
    name: TYPOGRAPHY_NAME,

    version: TYPOGRAPHY_VERSION,

    ...configuration.metadata,

    standardVariantCount: STANDARD_TYPOGRAPHY_VARIANTS.length,

    customVariantCount: configuration.metadata.customVariantsEnabled
      ? CUSTOM_TYPOGRAPHY_VARIANTS.length
      : 0,

    totalVariantCount: configuration.variants.length,

    immutable: Object.isFrozen(configuration),

    fontAssetsVerified: false,

    browserRenderingVerified: false,

    accessibilityCertified: false,

    cache: getTypographyCacheDiagnostics(),

    validation: validateTypographyConfiguration(configuration),
  });
}

/* =========================================================
 * Development self-checks
 *
 * Execute only when explicitly requested.
 * ======================================================= */

export function runTypographySelfChecks() {
  const light = getTypographyConfiguration({
    mode: "light",
  });

  const dark = getTypographyConfiguration({
    mode: "dark",
  });

  const scaled = getTypographyConfiguration({
    mode: "dark",

    fontScale: 1.5,
  });

  const compact = getTypographyConfiguration({
    mode: "dark",

    density: "compact",
  });

  const comfortable = getTypographyConfiguration({
    mode: "dark",

    density: "comfortable",
  });

  const nonResponsive = getTypographyConfiguration({
    mode: "dark",

    responsive: false,
  });

  const standardOnly = getTypographyConfiguration({
    mode: "dark",

    enableCustomVariants: false,
  });

  const noNumericFeatures = getTypographyConfiguration({
    mode: "dark",

    enableNumericFeatures: false,

    enableMonospaceFeatures: false,
  });

  const checks = [
    {
      name: "Light typography validation",

      passed: validateTypographyConfiguration(light).valid,
    },

    {
      name: "Dark typography validation",

      passed: validateTypographyConfiguration(dark).valid,
    },

    {
      name: "Standard Material UI variants",

      passed: STANDARD_TYPOGRAPHY_VARIANTS.every((name) =>
        Object.hasOwn(dark.typography, name),
      ),
    },

    {
      name: "Custom CAD typography variants",

      passed: CUSTOM_TYPOGRAPHY_VARIANTS.every((name) =>
        Object.hasOwn(dark.typography, name),
      ),
    },

    {
      name: "Light and dark font sizes match",

      passed:
        light.typography.body1.fontSize === dark.typography.body1.fontSize,
    },

    {
      name: "Semantic theme colors differ",

      passed:
        light.typography.pageSubtitle.color !==
        dark.typography.pageSubtitle.color,
    },

    {
      name: "Root font-size baseline is preserved",

      passed: scaled.typography.htmlFontSize === FONT_SIZES.root,
    },

    {
      name: "MUI base font size is not double-scaled",

      passed: scaled.typography.fontSize === FONT_SIZES.body,
    },

    {
      name: "Font scaling applies exactly once",

      passed:
        Math.abs(remToPixels(scaled.typography.body1.fontSize) - 14 * 1.5) <
        0.000001,
    },

    {
      name: "Minimum font scale normalization",

      passed:
        normalizeFontScale(0) === TYPOGRAPHY_ACCESSIBILITY.minimumFontScale,
    },

    {
      name: "Maximum font scale normalization",

      passed:
        normalizeFontScale(100) === TYPOGRAPHY_ACCESSIBILITY.maximumFontScale,
    },

    {
      name: "Invalid font scale fallback",

      passed:
        normalizeFontScale(Number.NaN) ===
        TYPOGRAPHY_ACCESSIBILITY.defaultFontScale,
    },

    {
      name: "Responsive heading media queries",

      passed: Object.keys(dark.typography.h1).some((key) =>
        key.startsWith("@media"),
      ),
    },

    {
      name: "Responsive typography can be disabled",

      passed: !Object.keys(nonResponsive.typography.h1).some((key) =>
        key.startsWith("@media"),
      ),
    },

    {
      name: "Compact density reduces body font size",

      passed:
        remToPixels(compact.typography.body1.fontSize) <
        remToPixels(dark.typography.body1.fontSize),
    },

    {
      name: "Comfortable density increases body font size",

      passed:
        remToPixels(comfortable.typography.body1.fontSize) >
        remToPixels(dark.typography.body1.fontSize),
    },

    {
      name: "Numeric typography uses tabular numerals",

      passed:
        dark.typography.measurementValue.fontVariantNumeric.includes(
          "tabular-nums",
        ),
    },

    {
      name: "Command console uses monospace fonts",

      passed: dark.typography.command.fontFamily === FONT_FAMILIES.monospace,
    },

    {
      name: "Command ligatures are disabled",

      passed: dark.typography.command.fontVariantLigatures === "none",
    },

    {
      name: "Numeric features can be disabled",

      passed: !Object.hasOwn(
        noNumericFeatures.typography.numeric,
        "fontVariantNumeric",
      ),
    },

    {
      name: "Custom variants can be disabled",

      passed: !Object.hasOwn(standardOnly.typography, "workspaceLabel"),
    },

    {
      name: "Page title semantic mapping",

      passed: getTypographyVariantElement("pageTitle") === "h1",
    },

    {
      name: "Keyboard shortcut semantic mapping",

      passed: getTypographyVariantElement("keyboardShortcut") === "kbd",
    },

    {
      name: "Unknown variant fallback",

      passed:
        getTypographyVariant("unknownVariant", { mode: "dark" }) ===
        dark.typography.body1,
    },

    {
      name: "Unsafe variant names are rejected",

      passed:
        !isTypographyVariant("__proto__") &&
        !isTypographyVariant("constructor"),
    },

    {
      name: "Typography configuration is immutable",

      passed:
        Object.isFrozen(dark) &&
        Object.isFrozen(dark.typography) &&
        Object.isFrozen(dark.typography.workspaceLabel),
    },

    {
      name: "Typography cache reuses references",

      passed:
        getTypographyConfiguration({
          mode: "dark",
        }) ===
        getTypographyConfiguration({
          mode: "dark",
        }),
    },

    {
      name: "Typography CSS variable generation",

      passed:
        dark.cssVariables["--jc-typography-body1-size"] ===
        dark.typography.body1.fontSize,
    },

    {
      name: "Material UI variant mapping integration",

      passed:
        dark.components.MuiTypography.defaultProps.variantMapping
          .workspacePanelTitle === "h2",
    },

    {
      name: "Single-line truncation styles",

      passed: createLineClampStyles(1).textOverflow === "ellipsis",
    },

    {
      name: "Multiline truncation styles",

      passed: createLineClampStyles(3).WebkitLineClamp === 3,
    },

    {
      name: "Body line height supports readability",

      passed: dark.typography.body1.lineHeight >= 1.5,
    },

    {
      name: "Measurement style collection",

      passed:
        dark.styles.workspace.measurement.value ===
        dark.typography.measurementValue,
    },

    {
      name: "Command style collection",

      passed:
        dark.styles.workspace.command.output === dark.typography.commandOutput,
    },

    {
      name: "Accessibility certification is not fabricated",

      passed: dark.accessibility.accessibilityCertified === false,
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

    accessibilityCertified: false,
  });
}

/* =========================================================
 * Public typography service
 * ======================================================= */

export const typographyService = deepFreeze({
  name: TYPOGRAPHY_NAME,

  version: TYPOGRAPHY_VERSION,

  defaults: DEFAULT_TYPOGRAPHY_CONFIGURATION,

  light: LIGHT_TYPOGRAPHY_CONFIGURATION,

  dark: DARK_TYPOGRAPHY_CONFIGURATION,

  compact: COMPACT_TYPOGRAPHY_CONFIGURATION,

  comfortable: COMFORTABLE_TYPOGRAPHY_CONFIGURATION,

  variants: ALL_TYPOGRAPHY_VARIANTS,

  standardVariants: STANDARD_TYPOGRAPHY_VARIANTS,

  customVariants: CUSTOM_TYPOGRAPHY_VARIANTS,

  variantMapping: TYPOGRAPHY_VARIANT_MAPPING,

  fontFamilies: FONT_FAMILIES,

  fontWeights: FONT_WEIGHTS,

  fontSizes: FONT_SIZES,

  create: createTypographyConfiguration,

  get: getTypographyConfiguration,

  getTypography,

  getVariant: getTypographyVariant,

  getVariantElement: getTypographyVariantElement,

  isVariant: isTypographyVariant,

  getApplication: getApplicationTypography,

  getWorkspace: getWorkspaceTypography,

  getMeasurement: getMeasurementTypography,

  getCommand: getCommandTypography,

  createMuiTypography,

  createThemeOptions: createTypographyThemeOptions,

  createComponentOptions: createTypographyComponentOptions,

  createCssVariables: createTypographyCssVariables,

  createStyle: createTypographyStyle,

  createResponsiveFontSize,

  createLineClampStyles,

  normalizeFontScale,

  normalizeDensity: normalizeTypographyDensity,

  normalizeOptions: normalizeTypographyOptions,

  scaleFontSize,

  fontSizeToRem,

  remToPixels,

  validate: validateTypographyConfiguration,

  diagnostics: getTypographyDiagnostics,

  clearCache: clearTypographyCache,

  cacheDiagnostics: getTypographyCacheDiagnostics,

  runSelfChecks: runTypographySelfChecks,
});

export default DEFAULT_TYPOGRAPHY;

/**
 * JewelCAD Studio
 * Phase 2 — Reusable UI Components
 *
 * File: web/src/components/common/StatCard.jsx
 *
 * Dependencies:
 * - React
 * - Material UI
 * - Material UI Icons
 * - React Router DOM
 * - Centralized JewelCAD theme
 * - Centralized navigation configuration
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
  Button,
  ButtonBase,
  Chip,
  CircularProgress,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  ArrowDownwardRounded,
  ArrowUpwardRounded,
  ErrorOutlineRounded,
  HorizontalRuleRounded,
  InsightsRounded,
  Inventory2Outlined,
  NavigateBeforeRounded,
  NavigateNextRounded,
  RefreshRounded,
} from "@mui/icons-material";

import { alpha } from "@mui/material/styles";

import { Link as RouterLink, useInRouterContext } from "react-router-dom";

import {
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
  createRegisteredPathSet,
} from "../../config/navigationConfig";

/* =========================================================
 * 1. Component constants
 * ======================================================= */

export const STAT_CARD_VERSION = "1.0.0";

export const STAT_CARD_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  OUTLINED: "outlined",
  ELEVATED: "elevated",
  WORKSPACE: "workspace",
});

export const STAT_CARD_STATES = Object.freeze({
  READY: "ready",
  LOADING: "loading",
  EMPTY: "empty",
  ERROR: "error",
});

export const STAT_CARD_FORMATS = Object.freeze({
  NUMBER: "number",
  INTEGER: "integer",
  DECIMAL: "decimal",
  CURRENCY: "currency",
  PERCENTAGE: "percentage",
  WEIGHT: "weight",
  COMPACT: "compact",
  TEXT: "text",
});

export const STAT_CARD_TRENDS = Object.freeze({
  UP: "up",
  DOWN: "down",
  NEUTRAL: "neutral",
});

export const STAT_CARD_TREND_POLARITIES = Object.freeze({
  POSITIVE: "positive",
  NEGATIVE: "negative",
  NEUTRAL: "neutral",
});

export const STAT_CARD_WEIGHT_UNITS = Object.freeze({
  GRAM: "g",
  MILLIGRAM: "mg",
  KILOGRAM: "kg",
  CARAT: "ct",
  TROY_OUNCE: "oz t",
});

export const STAT_CARD_COLORS = Object.freeze([
  "primary",
  "secondary",
  "success",
  "warning",
  "error",
  "info",
  "inherit",
]);

export const STAT_CARD_DEFAULTS = Object.freeze({
  title: "Statistic",

  variant: STAT_CARD_VARIANTS.STANDARD,

  format: STAT_CARD_FORMATS.NUMBER,

  locale: "en-IN",

  currency: "INR",

  weightUnit: STAT_CARD_WEIGHT_UNITS.GRAM,

  minimumFractionDigits: 0,

  maximumFractionDigits: 2,

  percentageScale: 100,

  animationDuration: 650,

  animate: true,

  color: "primary",

  showIcon: true,

  showTrend: true,

  showComparison: true,

  showSparkline: true,

  showProgress: true,

  showNavigationIndicator: true,

  higherIsBetter: true,

  loading: false,

  refreshing: false,

  disabled: false,

  clickable: false,

  emptyValue: "—",

  emptyMessage: "No data available",

  errorMessage: "Unable to load statistic",

  retryLabel: "Retry",

  loadingLabel: "Loading statistic",

  refreshingLabel: "Refreshing statistic",

  enforceRegisteredRoutes: true,

  minimumTouchTarget: 44,

  minimumHeight: 156,

  sparklineWidth: 160,

  sparklineHeight: 48,

  maximumSparklinePoints: 120,

  progressMinimum: 0,

  progressMaximum: 100,
});

export const STAT_CARD_TEST_IDS = Object.freeze({
  root: "stat-card",
  content: "stat-card-content",
  title: "stat-card-title",
  value: "stat-card-value",
  subtitle: "stat-card-subtitle",
  description: "stat-card-description",
  icon: "stat-card-icon",
  trend: "stat-card-trend",
  comparison: "stat-card-comparison",
  sparkline: "stat-card-sparkline",
  progress: "stat-card-progress",
  progressLabel: "stat-card-progress-label",
  loading: "stat-card-loading",
  refreshing: "stat-card-refreshing",
  empty: "stat-card-empty",
  error: "stat-card-error",
  retry: "stat-card-retry",
  navigation: "stat-card-navigation",
  badge: "stat-card-badge",
  footer: "stat-card-footer",
});

/* =========================================================
 * 2. General utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function normalizeText(value, fallback = "") {
  if (typeof value === "string") {
    return value.trim();
  }

  if (isFiniteNumber(value)) {
    return String(value);
  }

  return fallback;
}

function hasContent(value) {
  return (
    value !== undefined && value !== null && value !== false && value !== ""
  );
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeNumber(value, fallback, minimum, maximum) {
  return isFiniteNumber(value) ? clamp(value, minimum, maximum) : fallback;
}

function normalizeBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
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

export function mergeStatCardSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

/* =========================================================
 * 3. Configuration normalization
 * ======================================================= */

export function normalizeStatCardVariant(value) {
  return Object.values(STAT_CARD_VARIANTS).includes(value)
    ? value
    : STAT_CARD_DEFAULTS.variant;
}

export function normalizeStatCardFormat(value) {
  return Object.values(STAT_CARD_FORMATS).includes(value)
    ? value
    : STAT_CARD_DEFAULTS.format;
}

export function normalizeStatCardColor(value) {
  return STAT_CARD_COLORS.includes(value) ? value : STAT_CARD_DEFAULTS.color;
}

export function normalizeStatCardWeightUnit(value) {
  return Object.values(STAT_CARD_WEIGHT_UNITS).includes(value)
    ? value
    : STAT_CARD_DEFAULTS.weightUnit;
}

export function normalizeStatCardLocale(value) {
  const locale = normalizeText(value, STAT_CARD_DEFAULTS.locale);

  try {
    return Intl.getCanonicalLocales(locale)[0] || STAT_CARD_DEFAULTS.locale;
  } catch {
    return STAT_CARD_DEFAULTS.locale;
  }
}

export function normalizeStatCardCurrency(value) {
  const currency = normalizeText(
    value,
    STAT_CARD_DEFAULTS.currency,
  ).toUpperCase();

  return /^[A-Z]{3}$/.test(currency) ? currency : STAT_CARD_DEFAULTS.currency;
}

/* =========================================================
 * 4. Number formatting configuration
 * ======================================================= */

export function normalizeStatCardFormatOptions(options = {}) {
  const format = normalizeStatCardFormat(options.format);

  const minimumFractionDigits = Math.floor(
    normalizeNumber(
      options.minimumFractionDigits,
      STAT_CARD_DEFAULTS.minimumFractionDigits,
      0,
      20,
    ),
  );

  const maximumFractionDigits = Math.max(
    minimumFractionDigits,
    Math.floor(
      normalizeNumber(
        options.maximumFractionDigits,
        STAT_CARD_DEFAULTS.maximumFractionDigits,
        0,
        20,
      ),
    ),
  );

  return Object.freeze({
    format,

    locale: normalizeStatCardLocale(options.locale),

    currency: normalizeStatCardCurrency(options.currency),

    weightUnit: normalizeStatCardWeightUnit(options.weightUnit),

    minimumFractionDigits:
      format === STAT_CARD_FORMATS.INTEGER ? 0 : minimumFractionDigits,

    maximumFractionDigits:
      format === STAT_CARD_FORMATS.INTEGER ? 0 : maximumFractionDigits,

    percentageScale: options.percentageScale === 1 ? 1 : 100,

    useGrouping: options.useGrouping !== false,

    currencyDisplay: ["symbol", "narrowSymbol", "code", "name"].includes(
      options.currencyDisplay,
    )
      ? options.currencyDisplay
      : "symbol",

    prefix: normalizeText(options.prefix),

    suffix: normalizeText(options.suffix),

    emptyValue: normalizeText(
      options.emptyValue,
      STAT_CARD_DEFAULTS.emptyValue,
    ),

    formatter:
      typeof options.formatter === "function" ? options.formatter : null,
  });
}

/* =========================================================
 * 5. Number formatting
 * ======================================================= */

export function createStatCardNumberFormatter(options = {}) {
  const configuration = normalizeStatCardFormatOptions(options);

  const {
    format,
    locale,
    currency,
    currencyDisplay,
    minimumFractionDigits,
    maximumFractionDigits,
    useGrouping,
  } = configuration;

  const intlOptions = {
    minimumFractionDigits,
    maximumFractionDigits,
    useGrouping,
  };

  switch (format) {
    case STAT_CARD_FORMATS.CURRENCY:
      intlOptions.style = "currency";
      intlOptions.currency = currency;
      intlOptions.currencyDisplay = currencyDisplay;
      break;

    case STAT_CARD_FORMATS.PERCENTAGE:
      intlOptions.style = "percent";
      break;

    case STAT_CARD_FORMATS.COMPACT:
      intlOptions.notation = "compact";
      intlOptions.compactDisplay = "short";
      break;

    default:
      intlOptions.style = "decimal";
  }

  try {
    return new Intl.NumberFormat(locale, intlOptions);
  } catch {
    return new Intl.NumberFormat(STAT_CARD_DEFAULTS.locale, {
      maximumFractionDigits: 2,
    });
  }
}

export function formatStatCardValue(value, options = {}) {
  const configuration = normalizeStatCardFormatOptions(options);

  if (value === null || value === undefined || value === "") {
    return configuration.emptyValue;
  }

  if (configuration.formatter) {
    try {
      const result = configuration.formatter(value, configuration);

      if (typeof result === "string" || isFiniteNumber(result)) {
        return String(result);
      }
    } catch {
      // Fall back to standard formatting.
    }
  }

  if (configuration.format === STAT_CARD_FORMATS.TEXT) {
    return (
      `${configuration.prefix}` +
      `${normalizeText(value, configuration.emptyValue)}` +
      `${configuration.suffix}`
    );
  }

  if (!isFiniteNumber(value)) {
    return configuration.emptyValue;
  }

  const formatter = createStatCardNumberFormatter(configuration);

  let normalizedValue = value;

  if (configuration.format === STAT_CARD_FORMATS.PERCENTAGE) {
    normalizedValue = value / configuration.percentageScale;
  }

  const formattedValue = formatter.format(normalizedValue);

  const weightSuffix =
    configuration.format === STAT_CARD_FORMATS.WEIGHT
      ? ` ${configuration.weightUnit}`
      : "";

  return (
    `${configuration.prefix}` +
    `${formattedValue}` +
    `${weightSuffix}` +
    `${configuration.suffix}`
  );
}

/* =========================================================
 * 6. Jewellery weight conversion
 *
 * Display conversion only.
 * Does not calculate jewellery manufacturing weight.
 * ======================================================= */

export const STAT_CARD_WEIGHT_TO_GRAMS = Object.freeze({
  g: 1,
  mg: 0.001,
  kg: 1000,
  ct: 0.2,
  "oz t": 31.1034768,
});

export function convertStatCardWeight(value, fromUnit = "g", toUnit = "g") {
  if (
    !isFiniteNumber(value) ||
    value < 0 ||
    !Object.hasOwn(STAT_CARD_WEIGHT_TO_GRAMS, fromUnit) ||
    !Object.hasOwn(STAT_CARD_WEIGHT_TO_GRAMS, toUnit)
  ) {
    return null;
  }

  const grams = value * STAT_CARD_WEIGHT_TO_GRAMS[fromUnit];

  const convertedValue = grams / STAT_CARD_WEIGHT_TO_GRAMS[toUnit];

  return Number.isFinite(convertedValue) ? convertedValue : null;
}

/* =========================================================
 * 7. Comparison calculations
 * ======================================================= */

export function calculateStatCardDifference(currentValue, previousValue) {
  if (!isFiniteNumber(currentValue) || !isFiniteNumber(previousValue)) {
    return null;
  }

  const difference = currentValue - previousValue;

  return Number.isFinite(difference) ? difference : null;
}

export function calculateStatCardPercentageChange(currentValue, previousValue) {
  if (!isFiniteNumber(currentValue) || !isFiniteNumber(previousValue)) {
    return null;
  }

  if (previousValue === 0) {
    return currentValue === 0 ? 0 : null;
  }

  const difference = currentValue - previousValue;

  const percentage = (difference / Math.abs(previousValue)) * 100;

  return Number.isFinite(percentage) ? percentage : null;
}

export function resolveStatCardTrendDirection(value, threshold = 0.000001) {
  if (!isFiniteNumber(value)) {
    return STAT_CARD_TRENDS.NEUTRAL;
  }

  const normalizedThreshold = isFiniteNumber(threshold)
    ? Math.abs(threshold)
    : 0.000001;

  if (Math.abs(value) <= normalizedThreshold) {
    return STAT_CARD_TRENDS.NEUTRAL;
  }

  return value > 0 ? STAT_CARD_TRENDS.UP : STAT_CARD_TRENDS.DOWN;
}

export function resolveStatCardTrendPolarity(direction, higherIsBetter = true) {
  if (
    direction !== STAT_CARD_TRENDS.UP &&
    direction !== STAT_CARD_TRENDS.DOWN
  ) {
    return STAT_CARD_TREND_POLARITIES.NEUTRAL;
  }

  const positive = higherIsBetter
    ? direction === STAT_CARD_TRENDS.UP
    : direction === STAT_CARD_TRENDS.DOWN;

  return positive
    ? STAT_CARD_TREND_POLARITIES.POSITIVE
    : STAT_CARD_TREND_POLARITIES.NEGATIVE;
}

/* =========================================================
 * 8. Trend normalization
 * ======================================================= */

export function normalizeStatCardTrend(trend, options = {}) {
  if (trend === false) {
    return null;
  }

  const source = isRecord(trend)
    ? trend
    : isFiniteNumber(trend)
      ? { percentage: trend }
      : {};

  const currentValue = options.value;

  const previousValue = source.previousValue ?? options.previousValue;

  const calculatedDifference = calculateStatCardDifference(
    currentValue,
    previousValue,
  );

  const calculatedPercentage = calculateStatCardPercentageChange(
    currentValue,
    previousValue,
  );

  const percentage = isFiniteNumber(source.percentage)
    ? source.percentage
    : isFiniteNumber(options.percentageChange)
      ? options.percentageChange
      : calculatedPercentage;

  const difference = isFiniteNumber(source.difference)
    ? source.difference
    : calculatedDifference;

  const directionValue = percentage ?? difference;

  const explicitDirection = Object.values(STAT_CARD_TRENDS).includes(
    source.direction,
  )
    ? source.direction
    : null;

  const explicitLabel = normalizeText(source.label);

  if (directionValue === null && !explicitDirection && !explicitLabel) {
    return null;
  }

  const direction =
    explicitDirection ?? resolveStatCardTrendDirection(directionValue);

  const higherIsBetter = normalizeBoolean(
    source.higherIsBetter,
    options.higherIsBetter !== false,
  );

  const polarity = Object.values(STAT_CARD_TREND_POLARITIES).includes(
    source.polarity,
  )
    ? source.polarity
    : resolveStatCardTrendPolarity(direction, higherIsBetter);

  const locale = normalizeStatCardLocale(options.locale);

  const formattedPercentage =
    percentage === null
      ? null
      : new Intl.NumberFormat(locale, {
          style: "percent",
          maximumFractionDigits: 2,
          signDisplay: "exceptZero",
        }).format(percentage / 100);

  const formattedDifference =
    difference === null
      ? null
      : new Intl.NumberFormat(locale, {
          maximumFractionDigits: 2,
          signDisplay: "exceptZero",
        }).format(difference);

  const label =
    explicitLabel ||
    formattedPercentage ||
    formattedDifference ||
    (direction === STAT_CARD_TRENDS.UP
      ? "Increased"
      : direction === STAT_CARD_TRENDS.DOWN
        ? "Decreased"
        : "No change");

  return Object.freeze({
    percentage,

    difference,

    previousValue,

    direction,

    polarity,

    higherIsBetter,

    label,

    comparisonLabel: normalizeText(
      source.comparisonLabel ?? options.comparisonLabel,
    ),

    ariaLabel: normalizeText(source.ariaLabel) || `${label}, ${polarity} trend`,
  });
}

/* =========================================================
 * 9. Progress normalization
 * ======================================================= */

export function normalizeStatCardProgress(progress, options = {}) {
  if (progress === undefined || progress === null || progress === false) {
    return null;
  }

  const source = isRecord(progress) ? progress : { value: progress };

  const minimum = isFiniteNumber(source.minimum)
    ? source.minimum
    : STAT_CARD_DEFAULTS.progressMinimum;

  const maximum = isFiniteNumber(source.maximum)
    ? source.maximum
    : STAT_CARD_DEFAULTS.progressMaximum;

  if (!isFiniteNumber(source.value) || maximum <= minimum) {
    return null;
  }

  const boundedValue = clamp(source.value, minimum, maximum);

  const percentage = ((boundedValue - minimum) / (maximum - minimum)) * 100;

  if (!Number.isFinite(percentage)) {
    return null;
  }

  const locale = normalizeStatCardLocale(options.locale);

  const formattedPercentage = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(percentage / 100);

  return Object.freeze({
    value: boundedValue,

    rawValue: source.value,

    minimum,

    maximum,

    percentage,

    formattedPercentage,

    label: normalizeText(source.label),

    description: normalizeText(source.description),

    color: normalizeStatCardColor(source.color ?? options.color),

    showValue: source.showValue !== false,

    ariaLabel:
      normalizeText(source.ariaLabel) ||
      normalizeText(source.label) ||
      "Statistic progress",
  });
}

/* =========================================================
 * 10. Sparkline data normalization
 *
 * Invalid values remain gaps instead of being
 * converted into artificial zero measurements.
 * ======================================================= */

export function normalizeStatCardSparkline(data, options = {}) {
  const source = Array.isArray(data) ? { data } : isRecord(data) ? data : {};

  if (!Array.isArray(source.data)) {
    return null;
  }

  const maximumPoints = Math.floor(
    normalizeNumber(
      source.maximumPoints ?? options.maximumPoints,
      STAT_CARD_DEFAULTS.maximumSparklinePoints,
      2,
      500,
    ),
  );

  const values = source.data.slice(-maximumPoints).map((item) => {
    const value = isRecord(item) ? item.value : item;

    return isFiniteNumber(value) ? value : null;
  });

  const validValues = values.filter(isFiniteNumber);

  if (validValues.length < 2) {
    return null;
  }

  const minimum = Math.min(...validValues);

  const maximum = Math.max(...validValues);

  return Object.freeze({
    values: Object.freeze(values),

    minimum,

    maximum,

    color: normalizeStatCardColor(source.color ?? options.color),

    width: normalizeNumber(
      source.width,
      STAT_CARD_DEFAULTS.sparklineWidth,
      80,
      800,
    ),

    height: normalizeNumber(
      source.height,
      STAT_CARD_DEFAULTS.sparklineHeight,
      24,
      160,
    ),

    strokeWidth: normalizeNumber(source.strokeWidth, 2, 1, 5),

    showArea: source.showArea !== false,

    showLastPoint: source.showLastPoint !== false,

    ariaLabel: normalizeText(source.ariaLabel) || "Historical statistic trend",
  });
}

/* =========================================================
 * 11. Sparkline SVG geometry
 * ======================================================= */

export function createStatCardSparklineGeometry(configuration) {
  if (
    !configuration ||
    !Array.isArray(configuration.values) ||
    configuration.values.length < 2
  ) {
    return null;
  }

  const { values, minimum, maximum, width, height } = configuration;

  const padding = 5;

  const drawableWidth = width - padding * 2;

  const drawableHeight = height - padding * 2;

  const scale = Math.max(Math.abs(minimum), Math.abs(maximum), 1);

  const scaledMinimum = minimum / scale;

  const scaledMaximum = maximum / scale;

  const range = scaledMaximum - scaledMinimum;

  const points = values.map((value, index) => {
    if (!isFiniteNumber(value)) {
      return null;
    }

    const x = padding + (index / (values.length - 1)) * drawableWidth;

    const y =
      range === 0
        ? height / 2
        : height -
          padding -
          ((value / scale - scaledMinimum) / range) * drawableHeight;

    return {
      x,
      y,
      value,
    };
  });

  const segments = [];

  let currentSegment = [];

  for (const point of points) {
    if (point === null) {
      if (currentSegment.length > 0) {
        segments.push(currentSegment);

        currentSegment = [];
      }

      continue;
    }

    currentSegment.push(point);
  }

  if (currentSegment.length > 0) {
    segments.push(currentSegment);
  }

  const linePaths = segments.map((segment) =>
    segment
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"} ` +
          `${point.x.toFixed(2)} ` +
          `${point.y.toFixed(2)}`,
      )
      .join(" "),
  );

  const baseline = height - padding;

  const areaPaths = segments
    .filter((segment) => segment.length > 1)
    .map((segment) => {
      const first = segment[0];

      const last = segment[segment.length - 1];

      const line = segment
        .map(
          (point, index) =>
            `${index === 0 ? "M" : "L"} ` +
            `${point.x.toFixed(2)} ` +
            `${point.y.toFixed(2)}`,
        )
        .join(" ");

      return (
        `${line} ` +
        `L ${last.x.toFixed(2)} ${baseline} ` +
        `L ${first.x.toFixed(2)} ${baseline} Z`
      );
    });

  const validPoints = points.filter(Boolean);

  return {
    points,

    linePaths,

    areaPaths,

    lastPoint: validPoints[validPoints.length - 1] ?? null,
  };
}

/* =========================================================
 * 12. Registered navigation
 * ======================================================= */

export function resolveStatCardNavigation(path, options = {}) {
  const normalizedPath = normalizeNavigationPath(path);

  if (!normalizedPath) {
    return Object.freeze({
      path: null,
      registered: false,
      available: false,
      reason: "Invalid navigation path",
    });
  }

  const registeredPaths = createRegisteredPathSet(
    options.registeredPaths ?? DEFAULT_REGISTERED_PATHS,
  );

  const registered = registeredPaths.has(normalizedPath);

  const available = registered || options.enforceRegisteredRoutes === false;

  return Object.freeze({
    path: normalizedPath,

    registered,

    available,

    reason: available ? null : "Destination is not registered",
  });
}

export function isModifiedStatCardNavigationEvent(event) {
  return Boolean(
    event?.metaKey ||
    event?.ctrlKey ||
    event?.shiftKey ||
    event?.altKey ||
    (typeof event?.button === "number" && event.button !== 0),
  );
}

/* =========================================================
 * 13. State resolution
 * ======================================================= */

export function resolveStatCardState(options = {}) {
  if (options.loading === true) {
    return STAT_CARD_STATES.LOADING;
  }

  if (
    options.error === true ||
    options.error instanceof Error ||
    (typeof options.error === "string" && options.error.trim().length > 0) ||
    isRecord(options.error)
  ) {
    return STAT_CARD_STATES.ERROR;
  }

  if (options.empty === true) {
    return STAT_CARD_STATES.EMPTY;
  }

  if (options.valueSlot !== undefined) {
    return STAT_CARD_STATES.READY;
  }

  if (
    options.value === null ||
    options.value === undefined ||
    options.value === ""
  ) {
    return STAT_CARD_STATES.EMPTY;
  }

  const format = normalizeStatCardFormat(options.format);

  if (format !== STAT_CARD_FORMATS.TEXT && !isFiniteNumber(options.value)) {
    return STAT_CARD_STATES.EMPTY;
  }

  if (format === STAT_CARD_FORMATS.TEXT && !normalizeText(options.value)) {
    return STAT_CARD_STATES.EMPTY;
  }

  return STAT_CARD_STATES.READY;
}

/* =========================================================
 * 14. Centralized theme integration
 * ======================================================= */

export function resolveStatCardPaletteColor(theme, color) {
  const normalizedColor = normalizeStatCardColor(color);

  if (normalizedColor === "inherit") {
    return theme.palette.text.secondary;
  }

  return theme.palette[normalizedColor]?.main ?? theme.palette.primary.main;
}

export function resolveStatCardThemeTokens(theme, options = {}) {
  const jewelcad = theme.jewelcad ?? {};

  const layout = jewelcad.layout ?? {};

  const accessibility = jewelcad.accessibility ?? {};

  const metadata = jewelcad.metadata ?? {};

  const accent = resolveStatCardPaletteColor(theme, options.color);

  const mode = theme.palette.mode;

  const darkMode = mode === "dark";

  return Object.freeze({
    mode,

    darkMode,

    direction: theme.direction ?? "ltr",

    reducedMotion:
      options.reducedMotion === true ||
      jewelcad.reducedMotion === true ||
      metadata.reducedMotion === true ||
      accessibility.reducedMotion === true,

    highContrast:
      jewelcad.highContrast === true || metadata.highContrast === true,

    radius: normalizeNumber(layout.panelRadius, 8, 0, 32),

    minimumTouchTarget: normalizeNumber(
      accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
      STAT_CARD_DEFAULTS.minimumTouchTarget,
      44,
      64,
    ),

    focusRingWidth: normalizeNumber(accessibility.focusRingWidth, 2, 2, 4),

    focusRingOffset: normalizeNumber(accessibility.focusRingOffset, 2, 1, 6),

    colors: Object.freeze({
      accent,

      surface: theme.palette.background.paper,

      background: theme.palette.background.default,

      text: theme.palette.text.primary,

      secondaryText: theme.palette.text.secondary,

      divider: theme.palette.divider,

      disabled: theme.palette.action.disabled,

      hover: theme.palette.action.hover,

      selected: theme.palette.action.selected,

      focus: theme.palette.primary.main,

      success: theme.palette.success.main,

      warning: theme.palette.warning.main,

      error: theme.palette.error.main,

      info: theme.palette.info.main,
    }),
  });
}

/* =========================================================
 * 15. Responsive dimensions
 * ======================================================= */

export function resolveStatCardDimensions(variant, options = {}) {
  const normalizedVariant = normalizeStatCardVariant(variant);

  const dense =
    normalizedVariant === STAT_CARD_VARIANTS.COMPACT ||
    normalizedVariant === STAT_CARD_VARIANTS.WORKSPACE;

  return Object.freeze({
    minimumHeight: normalizeNumber(
      options.minimumHeight,
      dense ? 116 : 156,
      72,
      600,
    ),

    padding: normalizeNumber(options.padding, dense ? 1.5 : 2.25, 0, 8),

    gap: dense ? 1 : 1.5,

    iconContainerSize: normalizeNumber(
      options.iconContainerSize,
      dense ? 36 : 44,
      28,
      72,
    ),

    iconSize: normalizeNumber(options.iconSize, dense ? 20 : 24, 16, 40),

    minimumTouchTarget: normalizeNumber(options.minimumTouchTarget, 44, 44, 64),

    progressHeight: normalizeNumber(
      options.progressHeight,
      dense ? 4 : 6,
      3,
      16,
    ),

    valueVariant: dense ? "h5" : "h4",

    transitionDuration: normalizeNumber(
      options.transitionDuration,
      180,
      0,
      1000,
    ),
  });
}

/* =========================================================
 * 16. Centralized component styles
 * ======================================================= */

export function createStatCardStyles(theme, options = {}) {
  const variant = normalizeStatCardVariant(options.variant);

  const tokens = resolveStatCardThemeTokens(theme, options);

  const dimensions = resolveStatCardDimensions(variant, {
    minimumTouchTarget: tokens.minimumTouchTarget,

    ...options.dimensions,
  });

  const elevated = variant === STAT_CARD_VARIANTS.ELEVATED;

  const workspace = variant === STAT_CARD_VARIANTS.WORKSPACE;

  const outlined = variant === STAT_CARD_VARIANTS.OUTLINED;

  const interactive = options.interactive === true;

  const transition = tokens.reducedMotion
    ? "none"
    : theme.transitions.create(
        ["background-color", "border-color", "box-shadow"],
        {
          duration: dimensions.transitionDuration,
        },
      );

  const focusStyles = {
    "&:focus-visible, &.Mui-focusVisible": {
      outline: `${tokens.focusRingWidth}px solid ` + `${tokens.colors.focus}`,

      outlineOffset: `${tokens.focusRingOffset}px`,
    },
  };

  return {
    root: {
      position: "relative",

      display: "flex",

      flexDirection: "column",

      alignItems: "stretch",

      justifyContent: "flex-start",

      width: "100%",

      height: "100%",

      minWidth: 0,

      minHeight: dimensions.minimumHeight,

      boxSizing: "border-box",

      borderRadius: `${tokens.radius}px`,

      backgroundColor: tokens.colors.surface,

      backgroundImage: "none",

      border: `1px solid ${tokens.colors.divider}`,

      boxShadow: elevated
        ? theme.shadows[3]
        : outlined || workspace
          ? "none"
          : theme.shadows[1],

      textAlign: "start",

      color: tokens.colors.text,

      transition,

      ...(interactive && {
        cursor: "pointer",

        "&:hover": {
          borderColor: alpha(tokens.colors.accent, 0.7),

          backgroundColor: alpha(
            tokens.colors.accent,
            tokens.darkMode ? 0.08 : 0.035,
          ),

          boxShadow: elevated ? theme.shadows[5] : theme.shadows[2],
        },

        ...focusStyles,
      }),

      "&.Mui-disabled": {
        cursor: "default",

        pointerEvents: "none",

        opacity: 0.65,
      },

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },

      "@media (forced-colors: active)": {
        border: "1px solid CanvasText",
      },
    },

    content: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      gap: dimensions.gap,

      width: "100%",

      minWidth: 0,

      boxSizing: "border-box",

      p: {
        xs: Math.min(dimensions.padding, 1.75),

        sm: dimensions.padding,
      },
    },

    header: {
      display: "flex",

      alignItems: "flex-start",

      justifyContent: "space-between",

      gap: 1,

      minWidth: 0,
    },

    heading: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      gap: 0.5,

      minWidth: 0,
    },

    title: {
      color: tokens.colors.secondaryText,

      fontWeight: 600,

      lineHeight: 1.5,

      overflowWrap: "anywhere",
    },

    subtitle: {
      color: tokens.colors.secondaryText,

      fontSize: "0.75rem",

      overflowWrap: "anywhere",
    },

    iconContainer: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      flexShrink: 0,

      width: dimensions.iconContainerSize,

      height: dimensions.iconContainerSize,

      color: tokens.colors.accent,

      backgroundColor: alpha(
        tokens.colors.accent,
        tokens.darkMode ? 0.16 : 0.08,
      ),

      border: `1px solid ${alpha(tokens.colors.accent, 0.16)}`,

      borderRadius: `${tokens.radius}px`,

      "& .MuiSvgIcon-root": {
        fontSize: dimensions.iconSize,
      },
    },

    valueRow: {
      display: "flex",

      alignItems: "flex-end",

      justifyContent: "space-between",

      flexWrap: "wrap",

      gap: 1,

      minWidth: 0,
    },

    value: {
      color: tokens.colors.text,

      fontWeight: 700,

      fontVariantNumeric: "tabular-nums",

      letterSpacing: "-0.035em",

      lineHeight: 1.2,

      minWidth: 0,

      maxWidth: "100%",

      overflowWrap: "anywhere",

      fontSize: workspace
        ? {
            xs: "1.25rem",
            sm: "1.5rem",
          }
        : {
            xs: "1.5rem",
            sm: "1.75rem",
            lg: "2rem",
          },
    },

    description: {
      color: tokens.colors.secondaryText,

      lineHeight: 1.6,

      overflowWrap: "anywhere",
    },

    trendRow: {
      display: "flex",

      alignItems: "center",

      flexWrap: "wrap",

      gap: 0.75,

      minWidth: 0,
    },

    trend: {
      display: "inline-flex",

      alignItems: "center",

      gap: 0.375,

      maxWidth: "100%",

      px: 0.75,

      py: 0.375,

      borderRadius: 1,

      fontSize: "0.75rem",

      fontWeight: 700,

      fontVariantNumeric: "tabular-nums",

      overflowWrap: "anywhere",

      "& .MuiSvgIcon-root": {
        fontSize: 16,

        flexShrink: 0,
      },
    },

    comparison: {
      color: tokens.colors.secondaryText,

      fontSize: "0.75rem",

      lineHeight: 1.5,

      overflowWrap: "anywhere",
    },

    sparkline: {
      display: "block",

      width: "100%",

      maxWidth: "100%",

      minWidth: 0,

      overflow: "hidden",

      direction: "ltr",

      "& svg": {
        display: "block",

        width: "100%",

        height: "auto",
      },
    },

    progressContainer: {
      display: "flex",

      flexDirection: "column",

      gap: 0.75,

      minWidth: 0,
    },

    progressHeader: {
      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      flexWrap: "wrap",

      gap: 0.75,

      minWidth: 0,
    },

    progressLabel: {
      color: tokens.colors.secondaryText,

      fontWeight: 500,

      fontSize: "0.75rem",

      overflowWrap: "anywhere",
    },

    progressValue: {
      color: tokens.colors.text,

      fontWeight: 600,

      fontSize: "0.75rem",

      fontVariantNumeric: "tabular-nums",
    },

    progress: {
      height: dimensions.progressHeight,

      borderRadius: 999,

      backgroundColor: alpha(tokens.colors.accent, 0.12),

      "& .MuiLinearProgress-bar": {
        borderRadius: 999,

        transition: tokens.reducedMotion ? "none" : undefined,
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

    footer: {
      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      flexWrap: "wrap",

      gap: 1,

      mt: "auto",

      minWidth: 0,
    },

    navigationIndicator: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      flexShrink: 0,

      color: tokens.colors.accent,

      "& .MuiSvgIcon-root": {
        fontSize: 20,
      },
    },

    stateContainer: {
      display: "flex",

      flexDirection: "column",

      alignItems: "flex-start",

      justifyContent: "center",

      flex: "1 1 auto",

      gap: 1,

      minWidth: 0,
    },

    stateIcon: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      width: 36,

      height: 36,

      borderRadius: `${tokens.radius}px`,

      color: tokens.colors.secondaryText,

      backgroundColor: tokens.colors.hover,
    },

    emptyValue: {
      color: tokens.colors.secondaryText,

      fontWeight: 600,
    },

    stateMessage: {
      color: tokens.colors.secondaryText,

      fontSize: "0.8125rem",

      lineHeight: 1.6,

      overflowWrap: "anywhere",
    },

    retryButton: {
      minHeight: dimensions.minimumTouchTarget,

      textTransform: "none",

      fontWeight: 600,

      ...focusStyles,
    },

    refreshing: {
      display: "inline-flex",

      alignItems: "center",

      gap: 0.5,

      color: tokens.colors.secondaryText,
    },

    visuallyHidden: {
      position: "absolute",

      width: 1,

      height: 1,

      p: 0,

      m: "-1px",

      overflow: "hidden",

      clip: "rect(0, 0, 0, 0)",

      whiteSpace: "nowrap",

      border: 0,
    },
  };
}

/* =========================================================
 * 17. Animated statistic hook
 *
 * Animation is visual only.
 * Original values remain unchanged.
 * ======================================================= */

export function useAnimatedStatCardValue(value, options = {}) {
  const enabled = options.enabled !== false;

  const reducedMotion = options.reducedMotion === true;

  const duration = normalizeNumber(
    options.duration,
    STAT_CARD_DEFAULTS.animationDuration,
    0,
    5000,
  );

  const animateFromZero = options.animateFromZero === true;

  const initialValue =
    enabled && !reducedMotion && animateFromZero && isFiniteNumber(value)
      ? 0
      : value;

  const [animatedValue, setAnimatedValue] = useState(initialValue);

  const currentValueRef = useRef(initialValue);

  useEffect(() => {
    const target = value;

    if (
      !enabled ||
      reducedMotion ||
      duration === 0 ||
      !isFiniteNumber(target) ||
      typeof window === "undefined" ||
      typeof window.requestAnimationFrame !== "function"
    ) {
      currentValueRef.current = target;

      setAnimatedValue(target);

      return undefined;
    }

    const start = isFiniteNumber(currentValueRef.current)
      ? currentValueRef.current
      : animateFromZero
        ? 0
        : target;

    if (start === target) {
      setAnimatedValue(target);

      return undefined;
    }

    let frameId = null;

    let startTime = null;

    let cancelled = false;

    const update = (timestamp) => {
      if (cancelled) {
        return;
      }

      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;

      const progress = clamp(elapsed / duration, 0, 1);

      const easedProgress = 1 - Math.pow(1 - progress, 3);

      const nextValue =
        progress >= 1
          ? target
          : start * (1 - easedProgress) + target * easedProgress;

      currentValueRef.current = nextValue;

      setAnimatedValue(nextValue);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(update);
      }
    };

    frameId = window.requestAnimationFrame(update);

    return () => {
      cancelled = true;

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [value, enabled, reducedMotion, duration, animateFromZero]);

  return !enabled || reducedMotion || duration === 0 || !isFiniteNumber(value)
    ? value
    : animatedValue;
}

/* =========================================================
 * 18. Statistic value component
 * ======================================================= */

export const StatCardValue = memo(function StatCardValue({
  value,

  formatOptions,

  animate = true,

  animateFromZero = false,

  animationDuration = STAT_CARD_DEFAULTS.animationDuration,

  reducedMotion = false,

  variant = "h4",

  valueSlot,

  styles,

  sx,
}) {
  const animatedValue = useAnimatedStatCardValue(value, {
    enabled:
      animate &&
      formatOptions.format !== STAT_CARD_FORMATS.TEXT &&
      !hasContent(valueSlot),

    duration: animationDuration,

    reducedMotion,

    animateFromZero,
  });

  const formattedValue = useMemo(
    () => formatStatCardValue(animatedValue, formatOptions),
    [animatedValue, formatOptions],
  );

  const finalValue = useMemo(
    () => formatStatCardValue(value, formatOptions),
    [value, formatOptions],
  );

  return (
    <Typography
      component="div"
      variant={variant}
      data-testid={STAT_CARD_TEST_IDS.value}
      sx={mergeStatCardSx(styles.value, sx)}
    >
      {hasContent(valueSlot) ? (
        valueSlot
      ) : (
        <>
          <Box component="span" aria-hidden="true">
            {formattedValue}
          </Box>

          <Box component="span" sx={styles.visuallyHidden}>
            {finalValue}
          </Box>
        </>
      )}
    </Typography>
  );
});

/* =========================================================
 * 19. Trend indicator
 * ======================================================= */

export const StatCardTrend = memo(function StatCardTrend({
  trend,

  styles,

  sx,
}) {
  const theme = useTheme();

  if (!trend) {
    return null;
  }

  const direction = trend.direction;

  const TrendIcon =
    direction === STAT_CARD_TRENDS.UP
      ? ArrowUpwardRounded
      : direction === STAT_CARD_TRENDS.DOWN
        ? ArrowDownwardRounded
        : HorizontalRuleRounded;

  const color =
    trend.polarity === STAT_CARD_TREND_POLARITIES.POSITIVE
      ? theme.palette.success.main
      : trend.polarity === STAT_CARD_TREND_POLARITIES.NEGATIVE
        ? theme.palette.error.main
        : theme.palette.text.secondary;

  return (
    <Box
      component="span"
      aria-label={trend.ariaLabel}
      data-direction={direction}
      data-polarity={trend.polarity}
      data-testid={STAT_CARD_TEST_IDS.trend}
      sx={mergeStatCardSx(
        styles.trend,
        {
          color,

          backgroundColor: alpha(color, 0.1),
        },
        sx,
      )}
    >
      <TrendIcon aria-hidden="true" />

      <Box component="span">{trend.label}</Box>
    </Box>
  );
});

/* =========================================================
 * 20. Comparison indicator
 * ======================================================= */

export const StatCardComparison = memo(function StatCardComparison({
  previousValue,

  comparisonLabel,

  formatOptions,

  showPreviousValue = true,

  styles,

  sx,
}) {
  const hasPreviousValue =
    isFiniteNumber(previousValue) ||
    (formatOptions.format === STAT_CARD_FORMATS.TEXT &&
      hasContent(previousValue));

  if (!hasPreviousValue && !comparisonLabel) {
    return null;
  }

  const formattedPreviousValue =
    hasPreviousValue && showPreviousValue
      ? formatStatCardValue(previousValue, formatOptions)
      : "";

  const label = comparisonLabel || (formattedPreviousValue ? "Previous:" : "");

  return (
    <Typography
      component="span"
      variant="caption"
      data-testid={STAT_CARD_TEST_IDS.comparison}
      sx={mergeStatCardSx(styles.comparison, sx)}
    >
      {[label, formattedPreviousValue].filter(Boolean).join(" ")}
    </Typography>
  );
});

/* =========================================================
 * 21. SVG sparkline component
 * ======================================================= */

export const StatCardSparkline = memo(function StatCardSparkline({
  configuration,

  styles,

  sx,
}) {
  const theme = useTheme();

  const generatedId = useId();

  const gradientId = `stat-sparkline-${generatedId}`;

  const geometry = useMemo(
    () => createStatCardSparklineGeometry(configuration),
    [configuration],
  );

  if (!configuration || !geometry) {
    return null;
  }

  const color = resolveStatCardPaletteColor(theme, configuration.color);

  const { width, height, strokeWidth, showArea, showLastPoint, ariaLabel } =
    configuration;

  return (
    <Box
      data-testid={STAT_CARD_TEST_IDS.sparkline}
      sx={mergeStatCardSx(
        styles.sparkline,
        {
          maxWidth: width,
        },
        sx,
      )}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
      >
        <title>{ariaLabel}</title>

        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />

            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {showArea &&
          geometry.areaPaths.map((path, index) => (
            <path
              key={`area-${index}`}
              d={path}
              fill={`url(#${gradientId})`}
              stroke="none"
            />
          ))}

        {geometry.linePaths.map((path, index) => (
          <path
            key={`line-${index}`}
            d={path}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}

        {geometry.points.map((point, index) => {
          if (!point) {
            return null;
          }

          const previous = geometry.points[index - 1];

          const next = geometry.points[index + 1];

          if (previous || next) {
            return null;
          }

          return (
            <circle
              key={`point-${index}`}
              cx={point.x}
              cy={point.y}
              r={2}
              fill={color}
            />
          );
        })}

        {showLastPoint && geometry.lastPoint && (
          <circle
            cx={geometry.lastPoint.x}
            cy={geometry.lastPoint.y}
            r={3}
            fill={color}
            stroke={theme.palette.background.paper}
            strokeWidth={1.5}
          />
        )}
      </svg>
    </Box>
  );
});

/* =========================================================
 * 22. Progress component
 * ======================================================= */

export const StatCardProgress = memo(function StatCardProgress({
  progress,

  styles,

  sx,
}) {
  const theme = useTheme();

  if (!progress) {
    return null;
  }

  const color = resolveStatCardPaletteColor(theme, progress.color);

  return (
    <Box
      data-testid={STAT_CARD_TEST_IDS.progress}
      sx={mergeStatCardSx(styles.progressContainer, sx)}
    >
      {(progress.label || progress.showValue) && (
        <Box sx={styles.progressHeader}>
          <Typography
            component="span"
            variant="caption"
            data-testid={STAT_CARD_TEST_IDS.progressLabel}
            sx={styles.progressLabel}
          >
            {progress.label}
          </Typography>

          {progress.showValue && (
            <Typography
              component="span"
              variant="caption"
              sx={styles.progressValue}
            >
              {progress.formattedPercentage}
            </Typography>
          )}
        </Box>
      )}

      <LinearProgress
        variant="determinate"
        value={progress.percentage}
        aria-label={progress.ariaLabel}
        aria-valuemin={progress.minimum}
        aria-valuemax={progress.maximum}
        aria-valuenow={progress.value}
        aria-valuetext={progress.formattedPercentage}
        sx={mergeStatCardSx(styles.progress, {
          backgroundColor: alpha(color, 0.12),

          "& .MuiLinearProgress-bar": {
            backgroundColor: color,
          },
        })}
      />

      {progress.description && (
        <Typography component="span" variant="caption" sx={styles.comparison}>
          {progress.description}
        </Typography>
      )}
    </Box>
  );
});

/* =========================================================
 * 23. Badge component
 * ======================================================= */

export const StatCardBadge = memo(function StatCardBadge({
  badge,

  styles,

  sx,
}) {
  if (badge === null || badge === undefined || badge === false) {
    return null;
  }

  const source = isRecord(badge) ? badge : { label: badge };

  const label = normalizeText(source.label);

  if (!label || source.hidden === true) {
    return null;
  }

  const color = [
    "default",
    "primary",
    "secondary",
    "success",
    "warning",
    "error",
    "info",
  ].includes(source.color)
    ? source.color
    : "default";

  return (
    <Chip
      size="small"
      label={label}
      color={color}
      variant={source.variant === "filled" ? "filled" : "outlined"}
      icon={renderIcon(source.icon) ?? undefined}
      data-testid={STAT_CARD_TEST_IDS.badge}
      sx={mergeStatCardSx(styles.badge, sx)}
    />
  );
});

/* =========================================================
 * 24. Card heading
 * ======================================================= */

export const StatCardHeading = memo(function StatCardHeading({
  title,

  titleId,

  subtitle,

  icon,

  badge,

  showIcon = true,

  titleComponent = "h3",

  titleSlot,

  subtitleSlot,

  iconSlot,

  badgeSlot,

  styles,

  titleSx,

  subtitleSx,

  iconSx,

  badgeSx,
}) {
  const resolvedTitleComponent = ["h2", "h3", "h4", "h5", "h6", "div"].includes(
    titleComponent,
  )
    ? titleComponent
    : "h3";

  return (
    <Box sx={styles.header}>
      <Box sx={styles.heading}>
        <Typography
          id={titleId}
          component={resolvedTitleComponent}
          variant="body2"
          data-testid={STAT_CARD_TEST_IDS.title}
          sx={mergeStatCardSx(styles.title, titleSx)}
        >
          {titleSlot ?? title}
        </Typography>

        {(hasContent(subtitleSlot) || hasContent(subtitle)) && (
          <Typography
            component="div"
            variant="caption"
            data-testid={STAT_CARD_TEST_IDS.subtitle}
            sx={mergeStatCardSx(styles.subtitle, subtitleSx)}
          >
            {subtitleSlot ?? subtitle}
          </Typography>
        )}

        {(hasContent(badgeSlot) || hasContent(badge)) && (
          <Box
            sx={{
              display: "flex",

              flexWrap: "wrap",

              minWidth: 0,
            }}
          >
            {badgeSlot ?? (
              <StatCardBadge badge={badge} styles={styles} sx={badgeSx} />
            )}
          </Box>
        )}
      </Box>

      {showIcon && (
        <Box
          aria-hidden="true"
          data-testid={STAT_CARD_TEST_IDS.icon}
          sx={mergeStatCardSx(styles.iconContainer, iconSx)}
        >
          {iconSlot ?? renderIcon(icon) ?? <InsightsRounded />}
        </Box>
      )}
    </Box>
  );
});

/* =========================================================
 * 25. Loading skeleton
 * ======================================================= */

export const StatCardSkeleton = memo(function StatCardSkeleton({
  reducedMotion = false,

  showIcon = true,

  showTrend = true,

  showSparkline = false,

  showProgress = false,

  loadingLabel = STAT_CARD_DEFAULTS.loadingLabel,

  dimensions,

  styles,
}) {
  const animation = reducedMotion ? false : "wave";

  return (
    <Box
      role="status"
      aria-label={loadingLabel}
      data-testid={STAT_CARD_TEST_IDS.loading}
      sx={styles.content}
    >
      <Box sx={styles.header}>
        <Box sx={styles.heading}>
          <Skeleton
            variant="text"
            animation={animation}
            width="65%"
            height={22}
            aria-hidden="true"
          />

          <Skeleton
            variant="text"
            animation={animation}
            width="40%"
            height={16}
            aria-hidden="true"
          />
        </Box>

        {showIcon && (
          <Skeleton
            variant="rounded"
            animation={animation}
            width={dimensions.iconContainerSize}
            height={dimensions.iconContainerSize}
            aria-hidden="true"
            sx={{
              flexShrink: 0,
            }}
          />
        )}
      </Box>

      <Skeleton
        variant="text"
        animation={animation}
        width="55%"
        height={44}
        aria-hidden="true"
      />

      {showTrend && (
        <Box sx={styles.trendRow}>
          <Skeleton
            variant="rounded"
            animation={animation}
            width={56}
            height={22}
            aria-hidden="true"
          />

          <Skeleton
            variant="text"
            animation={animation}
            width="35%"
            height={18}
            aria-hidden="true"
          />
        </Box>
      )}

      {showSparkline && (
        <Skeleton
          variant="rounded"
          animation={animation}
          width="100%"
          height={40}
          aria-hidden="true"
        />
      )}

      {showProgress && (
        <Skeleton
          variant="rounded"
          animation={animation}
          width="100%"
          height={dimensions.progressHeight}
          aria-hidden="true"
        />
      )}
    </Box>
  );
});

/* =========================================================
 * 26. Empty state
 * ======================================================= */

export const StatCardEmptyState = memo(function StatCardEmptyState({
  emptyValue = STAT_CARD_DEFAULTS.emptyValue,

  message = STAT_CARD_DEFAULTS.emptyMessage,

  icon,

  emptySlot,

  styles,
}) {
  return (
    <Box data-testid={STAT_CARD_TEST_IDS.empty} sx={styles.stateContainer}>
      {emptySlot ?? (
        <>
          <Box sx={styles.stateIcon}>
            {renderIcon(icon) ?? (
              <Inventory2Outlined aria-hidden="true" fontSize="small" />
            )}
          </Box>

          <Typography component="div" variant="h5" sx={styles.emptyValue}>
            {emptyValue}
          </Typography>

          <Typography component="div" variant="body2" sx={styles.stateMessage}>
            {message}
          </Typography>
        </>
      )}
    </Box>
  );
});

/* =========================================================
 * 27. Asynchronous retry controller
 * ======================================================= */

function releaseStatCardActionPending(pendingRef, requestToken, mountedRef, setPending) {
  if (pendingRef.current !== requestToken) {
    return;
  }

  pendingRef.current = null;

  if (mountedRef.current) {
    setPending(false);
  }
}

export function useStatCardRetry({
  onRetry,

  onActionError,

  disabled = false,
} = {}) {
  const mountedRef = useRef(false);

  const pendingRef = useRef(null);

  const [retrying, setRetrying] = useState(false);

  const [retryError, setRetryError] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const retry = useCallback(
    async (event) => {
      event?.stopPropagation();

      if (
        disabled ||
        pendingRef.current !== null ||
        typeof onRetry !== "function"
      ) {
        return false;
      }

      const requestToken = {};

      pendingRef.current = requestToken;

      if (mountedRef.current) {
        setRetrying(true);

        setRetryError(null);
      }

      try {
        const result = await onRetry(event);

        return result !== false;
      } catch (error) {
        if (mountedRef.current) {
          setRetryError("Retry failed. Please try again.");
        }

        if (typeof onActionError === "function") {
          try {
            await onActionError(error, {
              action: "retry",
            });
          } catch {
            // Prevent reporting errors from
            // causing unhandled rejections.
          }
        }

        return false;
      } finally {
        releaseStatCardActionPending(
          pendingRef,
          requestToken,
          mountedRef,
          setRetrying,
        );
      }
    },
    [disabled, onRetry, onActionError],
  );

  return {
    retry,

    retrying,

    retryError,
  };
}

/* =========================================================
 * 28. Error state
 * ======================================================= */

export const StatCardErrorState = memo(function StatCardErrorState({
  message = STAT_CARD_DEFAULTS.errorMessage,

  retryLabel = STAT_CARD_DEFAULTS.retryLabel,

  onRetry,

  onActionError,

  disabled = false,

  reducedMotion = false,

  errorSlot,

  styles,
}) {
  const theme = useTheme();

  const {
    retry,

    retrying,

    retryError,
  } = useStatCardRetry({
    onRetry,
    onActionError,
    disabled,
  });

  return (
    <Box data-testid={STAT_CARD_TEST_IDS.error} sx={styles.stateContainer}>
      {errorSlot ?? (
        <>
          <Box
            aria-hidden="true"
            sx={mergeStatCardSx(styles.stateIcon, {
              color: theme.palette.error.main,

              backgroundColor: alpha(theme.palette.error.main, 0.1),
            })}
          >
            <ErrorOutlineRounded fontSize="small" />
          </Box>

          <Typography
            component="div"
            role="alert"
            variant="body2"
            sx={mergeStatCardSx(styles.stateMessage, {
              color: theme.palette.error.main,
            })}
          >
            {message}
          </Typography>

          {typeof onRetry === "function" && (
            <Button
              type="button"
              size="small"
              variant="outlined"
              disabled={disabled || retrying}
              onClick={retry}
              aria-busy={retrying || undefined}
              startIcon={
                retrying ? (
                  reducedMotion ? null : (
                    <CircularProgress size={14} color="inherit" />
                  )
                ) : (
                  <RefreshRounded />
                )
              }
              data-testid={STAT_CARD_TEST_IDS.retry}
              sx={styles.retryButton}
            >
              {retrying ? "Retrying…" : retryLabel}
            </Button>
          )}

          {retryError && (
            <Typography role="alert" variant="caption" color="error">
              {retryError}
            </Typography>
          )}
        </>
      )}
    </Box>
  );
});

/* =========================================================
 * 29. Refreshing indicator
 * ======================================================= */

export const StatCardRefreshingIndicator = memo(
  function StatCardRefreshingIndicator({
    refreshing = false,

    label = STAT_CARD_DEFAULTS.refreshingLabel,

    reducedMotion = false,

    styles,
  }) {
    if (!refreshing) {
      return null;
    }

    return (
      <Box
        role="status"
        aria-live="polite"
        data-testid={STAT_CARD_TEST_IDS.refreshing}
        sx={styles.refreshing}
      >
        {reducedMotion ? (
          <RefreshRounded fontSize="small" aria-hidden="true" />
        ) : (
          <CircularProgress size={12} thickness={5} aria-hidden="true" />
        )}

        <Typography component="span" variant="caption">
          {label}
        </Typography>
      </Box>
    );
  },
);

/* =========================================================
 * 30. Navigation controller
 *
 * Native RouterLink behavior is preserved when
 * no custom navigation handler is supplied.
 *
 * Custom onNavigate owns navigation.
 * Returning false cancels the requested action.
 * ======================================================= */

export function useStatCardNavigation({
  path,

  registeredPaths,

  enforceRegisteredRoutes = true,

  clickable = false,

  disabled = false,

  state = STAT_CARD_STATES.READY,

  onClick,

  onNavigate,

  onActionError,
} = {}) {
  const inRouter = useInRouterContext();

  const navigation = useMemo(
    () =>
      resolveStatCardNavigation(path, {
        registeredPaths,
        enforceRegisteredRoutes,
      }),
    [path, registeredPaths, enforceRegisteredRoutes],
  );

  const hasPath = hasContent(path);

  const hasClickHandler = typeof onClick === "function";

  const hasNavigationHandler = typeof onNavigate === "function";

  const requestedInteraction = clickable || hasPath || hasClickHandler;

  const canNavigate =
    hasPath && navigation.available && (inRouter || hasNavigationHandler);

  const interactive =
    requestedInteraction &&
    state === STAT_CARD_STATES.READY &&
    (hasPath ? canNavigate : hasClickHandler);

  const nativeLink =
    interactive &&
    canNavigate &&
    inRouter &&
    !hasNavigationHandler &&
    !hasClickHandler;

  const mountedRef = useRef(false);

  const pendingRef = useRef(null);

  const [pending, setPending] = useState(false);

  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleClick = useCallback(
    async (event) => {
      if (disabled || !interactive || pendingRef.current !== null) {
        event.preventDefault();

        return;
      }

      if (nativeLink) {
        return;
      }

      if (isModifiedStatCardNavigationEvent(event)) {
        event.preventDefault();

        return;
      }

      event.preventDefault();

      const requestToken = {};

      pendingRef.current = requestToken;

      if (mountedRef.current) {
        setPending(true);

        setActionError(null);
      }

      try {
        if (hasClickHandler) {
          const result = await onClick(event, {
            path: navigation.path,
            registered: navigation.registered,
          });

          if (result === false) {
            return;
          }
        }

        if (canNavigate && hasNavigationHandler) {
          await onNavigate(navigation.path, {
            event,

            source: "stat-card",

            registered: navigation.registered,
          });
        }
      } catch (error) {
        if (mountedRef.current) {
          setActionError("Unable to complete card action.");
        }

        if (typeof onActionError === "function") {
          try {
            await onActionError(error, {
              action: "card-click",

              path: navigation.path,
            });
          } catch {
            // Prevent unhandled reporting errors.
          }
        }
      } finally {
        releaseStatCardActionPending(
          pendingRef,
          requestToken,
          mountedRef,
          setPending,
        );
      }
    },
    [
      disabled,
      interactive,
      nativeLink,
      hasClickHandler,
      hasNavigationHandler,
      canNavigate,
      navigation,
      onClick,
      onNavigate,
      onActionError,
    ],
  );

  return {
    navigation,

    inRouter,

    interactive,

    nativeLink,

    pending,

    actionError,

    disabled: disabled || pending,

    handleClick,
  };
}

/* =========================================================
 * 31. Main StatCard controller
 * ======================================================= */

export function useStatCardController(options = {}) {
  const theme = useTheme();

  const systemReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    {
      noSsr: true,
    },
  );

  const variant = normalizeStatCardVariant(options.variant);

  const color = normalizeStatCardColor(options.color);

  const reducedMotion =
    systemReducedMotion ||
    options.reducedMotion === true ||
    theme.jewelcad?.reducedMotion === true ||
    theme.jewelcad?.metadata?.reducedMotion === true ||
    theme.jewelcad?.accessibility?.reducedMotion === true;

  const formatOptions = useMemo(
    () =>
      normalizeStatCardFormatOptions({
        format: options.format,

        locale: options.locale,

        currency: options.currency,

        currencyDisplay: options.currencyDisplay,

        weightUnit: options.weightUnit,

        minimumFractionDigits: options.minimumFractionDigits,

        maximumFractionDigits: options.maximumFractionDigits,

        percentageScale: options.percentageScale,

        useGrouping: options.useGrouping,

        prefix: options.prefix,

        suffix: options.suffix,

        emptyValue: options.emptyValue,

        formatter: options.formatter,
      }),
    [
      options.format,
      options.locale,
      options.currency,
      options.currencyDisplay,
      options.weightUnit,
      options.minimumFractionDigits,
      options.maximumFractionDigits,
      options.percentageScale,
      options.useGrouping,
      options.prefix,
      options.suffix,
      options.emptyValue,
      options.formatter,
    ],
  );

  const state = resolveStatCardState({
    value: options.value,

    valueSlot: options.valueSlot,

    format: formatOptions.format,

    loading: options.loading,

    error: options.error,

    empty: options.empty,
  });

  const trend = useMemo(
    () =>
      normalizeStatCardTrend(options.trend, {
        value: options.value,

        previousValue: options.previousValue,

        percentageChange: options.percentageChange,

        higherIsBetter: options.higherIsBetter,

        comparisonLabel: options.comparisonLabel,

        locale: formatOptions.locale,
      }),
    [
      options.trend,
      options.value,
      options.previousValue,
      options.percentageChange,
      options.higherIsBetter,
      options.comparisonLabel,
      formatOptions.locale,
    ],
  );

  const progress = useMemo(
    () =>
      normalizeStatCardProgress(options.progress, {
        color,

        locale: formatOptions.locale,
      }),
    [options.progress, color, formatOptions.locale],
  );

  const sparkline = useMemo(
    () =>
      normalizeStatCardSparkline(options.sparkline, {
        color,

        maximumPoints: options.maximumSparklinePoints,
      }),
    [options.sparkline, color, options.maximumSparklinePoints],
  );

  const navigation = useStatCardNavigation({
    path: options.path,

    registeredPaths: options.registeredPaths,

    enforceRegisteredRoutes: options.enforceRegisteredRoutes,

    clickable: options.clickable,

    disabled: options.disabled,

    state,

    onClick: options.onClick,

    onNavigate: options.onNavigate,

    onActionError: options.onActionError,
  });

  const tokens = useMemo(
    () =>
      resolveStatCardThemeTokens(theme, {
        color,
        reducedMotion,
      }),
    [theme, color, reducedMotion],
  );

  const dimensions = useMemo(
    () =>
      resolveStatCardDimensions(variant, {
        minimumTouchTarget: tokens.minimumTouchTarget,

        ...options.dimensions,
      }),
    [variant, tokens.minimumTouchTarget, options.dimensions],
  );

  const styles = useMemo(
    () =>
      createStatCardStyles(theme, {
        variant,

        color,

        reducedMotion,

        dimensions,

        interactive: navigation.interactive && !navigation.disabled,
      }),
    [
      theme,
      variant,
      color,
      reducedMotion,
      dimensions,
      navigation.interactive,
      navigation.disabled,
    ],
  );

  return {
    theme,

    tokens,

    variant,

    color,

    state,

    formatOptions,

    trend,

    progress,

    sparkline,

    navigation,

    reducedMotion,

    dimensions,

    styles,
  };
}

/* =========================================================
 * 32. Main StatCard component
 * ======================================================= */

const StatCard = memo(
  forwardRef(function StatCard(
    {
      id,

      title = STAT_CARD_DEFAULTS.title,

      titleComponent = "h3",

      value,

      subtitle,

      description,

      icon,

      badge,

      variant = STAT_CARD_DEFAULTS.variant,

      color = STAT_CARD_DEFAULTS.color,

      format = STAT_CARD_DEFAULTS.format,

      locale = STAT_CARD_DEFAULTS.locale,

      currency = STAT_CARD_DEFAULTS.currency,

      currencyDisplay = "symbol",

      weightUnit = STAT_CARD_DEFAULTS.weightUnit,

      minimumFractionDigits = STAT_CARD_DEFAULTS.minimumFractionDigits,

      maximumFractionDigits = STAT_CARD_DEFAULTS.maximumFractionDigits,

      percentageScale = STAT_CARD_DEFAULTS.percentageScale,

      useGrouping = true,

      prefix,

      suffix,

      formatter,

      previousValue,

      comparisonLabel,

      percentageChange,

      trend,

      higherIsBetter = STAT_CARD_DEFAULTS.higherIsBetter,

      showTrend = STAT_CARD_DEFAULTS.showTrend,

      showComparison = STAT_CARD_DEFAULTS.showComparison,

      showPreviousValue = true,

      sparkline,

      sparklineData,

      showSparkline = STAT_CARD_DEFAULTS.showSparkline,

      maximumSparklinePoints = STAT_CARD_DEFAULTS.maximumSparklinePoints,

      progress,

      showProgress = STAT_CARD_DEFAULTS.showProgress,

      showIcon = STAT_CARD_DEFAULTS.showIcon,

      showNavigationIndicator = STAT_CARD_DEFAULTS.showNavigationIndicator,

      navigationLabel,

      animate = STAT_CARD_DEFAULTS.animate,

      animateFromZero = false,

      animationDuration = STAT_CARD_DEFAULTS.animationDuration,

      loading = STAT_CARD_DEFAULTS.loading,

      refreshing = STAT_CARD_DEFAULTS.refreshing,

      empty = false,

      error,

      emptyValue = STAT_CARD_DEFAULTS.emptyValue,

      emptyMessage = STAT_CARD_DEFAULTS.emptyMessage,

      emptyIcon,

      errorMessage = STAT_CARD_DEFAULTS.errorMessage,

      retryLabel = STAT_CARD_DEFAULTS.retryLabel,

      loadingLabel = STAT_CARD_DEFAULTS.loadingLabel,

      refreshingLabel = STAT_CARD_DEFAULTS.refreshingLabel,

      onRetry,

      disabled = STAT_CARD_DEFAULTS.disabled,

      clickable = STAT_CARD_DEFAULTS.clickable,

      path,

      to,

      registeredPaths = DEFAULT_REGISTERED_PATHS,

      enforceRegisteredRoutes = STAT_CARD_DEFAULTS.enforceRegisteredRoutes,

      onClick,

      onNavigate,

      onActionError,

      reducedMotion = false,

      dimensions,

      titleSlot,

      subtitleSlot,

      valueSlot,

      descriptionSlot,

      iconSlot,

      badgeSlot,

      trendSlot,

      comparisonSlot,

      sparklineSlot,

      progressSlot,

      loadingSlot,

      emptySlot,

      errorSlot,

      footer,

      footerSlot,

      additionalContent,

      children,

      ariaLabel,

      titleSx,

      subtitleSx,

      valueSx,

      descriptionSx,

      iconSx,

      badgeSx,

      trendSx,

      comparisonSx,

      sparklineSx,

      progressSx,

      footerSx,

      contentSx,

      sx,
    },
    ref,
  ) {
    const generatedId = useId();

    const cardId = normalizeText(id) || `jewelcad-stat-card-${generatedId}`;

    const titleId = `${cardId}-title`;

    const descriptionId = `${cardId}-description`;

    const resolvedTitle =
      normalizeText(title, STAT_CARD_DEFAULTS.title) ||
      STAT_CARD_DEFAULTS.title;

    const controller = useStatCardController({
      value,

      valueSlot,

      variant,

      color,

      format,

      locale,

      currency,

      currencyDisplay,

      weightUnit,

      minimumFractionDigits,

      maximumFractionDigits,

      percentageScale,

      useGrouping,

      prefix,

      suffix,

      formatter,

      emptyValue,

      previousValue,

      comparisonLabel,

      percentageChange,

      trend,

      higherIsBetter,

      sparkline: sparkline ?? sparklineData,

      maximumSparklinePoints,

      progress,

      loading,

      empty,

      error,

      disabled,

      clickable,

      path: path ?? to,

      registeredPaths,

      enforceRegisteredRoutes,

      onClick,

      onNavigate,

      onActionError,

      reducedMotion,

      dimensions,
    });

    const {
      state,

      tokens,

      styles,

      formatOptions,

      navigation,

      dimensions: resolvedDimensions,

      reducedMotion: resolvedReducedMotion,
    } = controller;

    const ready = state === STAT_CARD_STATES.READY;

    const isLoading = state === STAT_CARD_STATES.LOADING;

    const hasDescription =
      hasContent(descriptionSlot) || hasContent(description);

    const hasFooter = hasContent(footerSlot) || hasContent(footer);

    const hasAdditionalContent =
      hasContent(additionalContent) || hasContent(children);

    const NavigationIcon =
      tokens.direction === "rtl" ? NavigateBeforeRounded : NavigateNextRounded;

    const accessibleValue =
      ready && !hasContent(valueSlot)
        ? formatStatCardValue(value, formatOptions)
        : "";

    const accessibleCardLabel =
      normalizeText(ariaLabel) ||
      (navigation.interactive
        ? [resolvedTitle, accessibleValue, normalizeText(navigationLabel)]
            .filter(Boolean)
            .join(", ")
        : undefined);

    /*
     * Custom slots may contain interactive elements.
     * Do not wrap arbitrary custom content inside
     * a button or link.
     */

    const hasCustomContent = [
      titleSlot,
      subtitleSlot,
      valueSlot,
      descriptionSlot,
      iconSlot,
      badgeSlot,
      trendSlot,
      comparisonSlot,
      sparklineSlot,
      progressSlot,
      footerSlot,
      footer,
      additionalContent,
      children,
    ].some(hasContent);

    const useDedicatedAction = navigation.interactive && hasCustomContent;

    const wholeCardInteractive = navigation.interactive && !useDedicatedAction;

    const RootComponent = wholeCardInteractive ? ButtonBase : Paper;

    const interactiveProps = wholeCardInteractive
      ? {
          component: navigation.nativeLink ? RouterLink : "button",

          ...(navigation.nativeLink
            ? {
                to: navigation.navigation.path,
              }
            : {
                type: "button",
              }),

          disabled: navigation.disabled,

          disableRipple: resolvedReducedMotion,

          onClick: navigation.handleClick,
        }
      : {
          component: "article",

          elevation: 0,
        };

    const showNavigation = navigation.interactive && showNavigationIndicator;

    const readyContent = (
      <>
        <Box sx={styles.valueRow}>
          <StatCardValue
            value={value}
            formatOptions={formatOptions}
            animate={animate}
            animateFromZero={animateFromZero}
            animationDuration={animationDuration}
            reducedMotion={resolvedReducedMotion}
            variant={resolvedDimensions.valueVariant}
            valueSlot={valueSlot}
            styles={styles}
            sx={valueSx}
          />

          {showNavigation && wholeCardInteractive && (
            <Box
              aria-hidden="true"
              data-testid={STAT_CARD_TEST_IDS.navigation}
              sx={styles.navigationIndicator}
            >
              <NavigationIcon />
            </Box>
          )}
        </Box>

        {((showTrend && (controller.trend || hasContent(trendSlot))) ||
          (showComparison &&
            (hasContent(comparisonSlot) ||
              hasContent(previousValue) ||
              hasContent(comparisonLabel) ||
              hasContent(controller.trend?.previousValue) ||
              hasContent(controller.trend?.comparisonLabel)))) && (
          <Box sx={styles.trendRow}>
            {showTrend &&
              (trendSlot ?? (
                <StatCardTrend
                  trend={controller.trend}
                  styles={styles}
                  sx={trendSx}
                />
              ))}

            {showComparison &&
              (comparisonSlot ?? (
                <StatCardComparison
                  previousValue={
                    previousValue ?? controller.trend?.previousValue
                  }
                  comparisonLabel={
                    comparisonLabel ?? controller.trend?.comparisonLabel
                  }
                  showPreviousValue={showPreviousValue}
                  formatOptions={formatOptions}
                  styles={styles}
                  sx={comparisonSx}
                />
              ))}
          </Box>
        )}

        {hasDescription && (
          <Typography
            id={descriptionId}
            component="div"
            variant="body2"
            data-testid={STAT_CARD_TEST_IDS.description}
            sx={mergeStatCardSx(styles.description, descriptionSx)}
          >
            {descriptionSlot ?? description}
          </Typography>
        )}

        {showSparkline &&
          (sparklineSlot ?? (
            <StatCardSparkline
              configuration={controller.sparkline}
              styles={styles}
              sx={sparklineSx}
            />
          ))}

        {showProgress &&
          (progressSlot ?? (
            <StatCardProgress
              progress={controller.progress}
              styles={styles}
              sx={progressSx}
            />
          ))}

        {hasAdditionalContent && (
          <Box
            sx={{
              minWidth: 0,

              width: "100%",
            }}
          >
            {additionalContent ?? children}
          </Box>
        )}

        {(hasFooter || useDedicatedAction) && (
          <Box
            data-testid={STAT_CARD_TEST_IDS.footer}
            sx={mergeStatCardSx(styles.footer, footerSx)}
          >
            {footerSlot ?? footer}

            {useDedicatedAction && (
              <Button
                size="small"
                variant="text"
                component={navigation.nativeLink ? RouterLink : "button"}
                {...(navigation.nativeLink
                  ? {
                      to: navigation.navigation.path,
                    }
                  : {
                      type: "button",
                    })}
                disabled={navigation.disabled}
                onClick={navigation.handleClick}
                endIcon={showNavigation ? <NavigationIcon /> : undefined}
                aria-label={accessibleCardLabel}
                data-testid={STAT_CARD_TEST_IDS.navigation}
                sx={styles.retryButton}
              >
                {navigationLabel || "View details"}
              </Button>
            )}
          </Box>
        )}
      </>
    );

    return (
      <RootComponent
        {...interactiveProps}
        ref={ref}
        id={cardId}
        aria-label={isLoading ? loadingLabel : accessibleCardLabel}
        aria-labelledby={
          !isLoading && !accessibleCardLabel ? titleId : undefined
        }
        aria-describedby={ready && hasDescription ? descriptionId : undefined}
        aria-busy={isLoading || refreshing || navigation.pending || undefined}
        data-testid={STAT_CARD_TEST_IDS.root}
        data-variant={controller.variant}
        data-state={state}
        data-theme={tokens.mode}
        data-clickable={String(navigation.interactive)}
        sx={mergeStatCardSx(
          styles.root,
          useDedicatedAction
            ? {
                cursor: "default",
              }
            : null,
          sx,
        )}
      >
        {isLoading ? (
          (loadingSlot ?? (
            <StatCardSkeleton
              reducedMotion={resolvedReducedMotion}
              showIcon={showIcon}
              showTrend={showTrend}
              showSparkline={
                showSparkline && hasContent(sparkline ?? sparklineData)
              }
              showProgress={showProgress && hasContent(progress)}
              loadingLabel={loadingLabel}
              dimensions={resolvedDimensions}
              styles={styles}
            />
          ))
        ) : (
          <Box
            data-testid={STAT_CARD_TEST_IDS.content}
            sx={mergeStatCardSx(styles.content, contentSx)}
          >
            <StatCardHeading
              title={resolvedTitle}
              titleId={titleId}
              titleComponent={titleComponent}
              subtitle={subtitle}
              icon={icon}
              badge={badge}
              showIcon={showIcon}
              titleSlot={titleSlot}
              subtitleSlot={subtitleSlot}
              iconSlot={iconSlot}
              badgeSlot={badgeSlot}
              styles={styles}
              titleSx={titleSx}
              subtitleSx={subtitleSx}
              iconSx={iconSx}
              badgeSx={badgeSx}
            />

            {ready && readyContent}

            {state === STAT_CARD_STATES.EMPTY && (
              <StatCardEmptyState
                emptyValue={emptyValue}
                message={emptyMessage}
                icon={emptyIcon}
                emptySlot={emptySlot}
                styles={styles}
              />
            )}

            {state === STAT_CARD_STATES.ERROR && (
              <StatCardErrorState
                message={errorMessage}
                retryLabel={retryLabel}
                onRetry={onRetry}
                onActionError={onActionError}
                disabled={disabled || refreshing}
                reducedMotion={resolvedReducedMotion}
                errorSlot={errorSlot}
                styles={styles}
              />
            )}

            <StatCardRefreshingIndicator
              refreshing={refreshing}
              label={refreshingLabel}
              reducedMotion={resolvedReducedMotion}
              styles={styles}
            />

            {navigation.actionError && (
              <Typography
                component="div"
                variant="caption"
                role="alert"
                color="error"
              >
                {navigation.actionError}
              </Typography>
            )}
          </Box>
        )}
      </RootComponent>
    );
  }),
);

StatCard.displayName = "StatCard";

/* =========================================================
 * 33. Standard variant
 * ======================================================= */

export const StandardStatCard = memo(
  forwardRef(function StandardStatCard(props, ref) {
    return (
      <StatCard {...props} ref={ref} variant={STAT_CARD_VARIANTS.STANDARD} />
    );
  }),
);

StandardStatCard.displayName = "StandardStatCard";

/* =========================================================
 * 34. Compact variant
 * ======================================================= */

export const CompactStatCard = memo(
  forwardRef(function CompactStatCard(props, ref) {
    return (
      <StatCard {...props} ref={ref} variant={STAT_CARD_VARIANTS.COMPACT} />
    );
  }),
);

CompactStatCard.displayName = "CompactStatCard";

/* =========================================================
 * 35. Outlined variant
 * ======================================================= */

export const OutlinedStatCard = memo(
  forwardRef(function OutlinedStatCard(props, ref) {
    return (
      <StatCard {...props} ref={ref} variant={STAT_CARD_VARIANTS.OUTLINED} />
    );
  }),
);

OutlinedStatCard.displayName = "OutlinedStatCard";

/* =========================================================
 * 36. Elevated variant
 * ======================================================= */

export const ElevatedStatCard = memo(
  forwardRef(function ElevatedStatCard(props, ref) {
    return (
      <StatCard {...props} ref={ref} variant={STAT_CARD_VARIANTS.ELEVATED} />
    );
  }),
);

ElevatedStatCard.displayName = "ElevatedStatCard";

/* =========================================================
 * 37. CAD workspace variant
 * ======================================================= */

export const WorkspaceStatCard = memo(
  forwardRef(function WorkspaceStatCard(props, ref) {
    return (
      <StatCard
        animate={false}
        showIcon={false}
        showSparkline={false}
        {...props}
        ref={ref}
        variant={STAT_CARD_VARIANTS.WORKSPACE}
      />
    );
  }),
);

WorkspaceStatCard.displayName = "WorkspaceStatCard";

/* =========================================================
 * 38. Currency statistic
 * ======================================================= */

export const CurrencyStatCard = memo(
  forwardRef(function CurrencyStatCard(props, ref) {
    return (
      <StatCard
        currency="INR"
        minimumFractionDigits={2}
        maximumFractionDigits={2}
        {...props}
        ref={ref}
        format={STAT_CARD_FORMATS.CURRENCY}
      />
    );
  }),
);

CurrencyStatCard.displayName = "CurrencyStatCard";

/* =========================================================
 * 39. Jewellery weight statistic
 * ======================================================= */

export const WeightStatCard = memo(
  forwardRef(function WeightStatCard(props, ref) {
    return (
      <StatCard
        weightUnit="g"
        minimumFractionDigits={3}
        maximumFractionDigits={3}
        animate={false}
        {...props}
        ref={ref}
        format={STAT_CARD_FORMATS.WEIGHT}
      />
    );
  }),
);

WeightStatCard.displayName = "WeightStatCard";

/* =========================================================
 * 40. Percentage statistic
 * ======================================================= */

export const PercentageStatCard = memo(
  forwardRef(function PercentageStatCard(props, ref) {
    return (
      <StatCard
        percentageScale={100}
        maximumFractionDigits={2}
        {...props}
        ref={ref}
        format={STAT_CARD_FORMATS.PERCENTAGE}
      />
    );
  }),
);

PercentageStatCard.displayName = "PercentageStatCard";

/* =========================================================
 * 41. Responsive StatCard grid
 * ======================================================= */

export const StatCardGrid = memo(
  forwardRef(function StatCardGrid(
    {
      children,

      columns = {
        xs: 1,
        sm: 2,
        lg: 4,
      },

      gap = {
        xs: 1.5,
        sm: 2,
        lg: 2.5,
      },

      sx,

      ...rest
    },
    ref,
  ) {
    const gridTemplateColumns =
      typeof columns === "number"
        ? `repeat(${clamp(Math.floor(columns) || 1, 1, 12)}, minmax(0, 1fr))`
        : Object.fromEntries(
            Object.entries(isRecord(columns) ? columns : { xs: 1 })
              .filter(([breakpoint]) =>
                ["xs", "sm", "md", "lg", "xl"].includes(breakpoint),
              )
              .map(([breakpoint, count]) => [
                breakpoint,

                `repeat(${Math.floor(
                  normalizeNumber(count, 1, 1, 12),
                )}, minmax(0, 1fr))`,
              ]),
          );

    return (
      <Box
        {...rest}
        ref={ref}
        sx={mergeStatCardSx(
          {
            display: "grid",

            gridTemplateColumns,

            gap,

            width: "100%",

            minWidth: 0,

            alignItems: "stretch",

            "& > *": {
              minWidth: 0,
            },
          },
          sx,
        )}
      >
        {children}
      </Box>
    );
  }),
);

StatCardGrid.displayName = "StatCardGrid";

/* =========================================================
 * 42. StatCard group
 * ======================================================= */

export const StatCardGroup = memo(function StatCardGroup({
  title,

  description,

  columns,

  gap,

  children,

  sx,

  gridSx,
}) {
  const generatedId = useId();

  const titleId = `stat-card-group-${generatedId}`;

  return (
    <Stack
      component="section"
      spacing={2}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : "Statistics"}
      sx={mergeStatCardSx(
        {
          width: "100%",

          minWidth: 0,
        },
        sx,
      )}
    >
      {(title || description) && (
        <Box sx={{ minWidth: 0 }}>
          {title && (
            <Typography
              id={titleId}
              component="h2"
              variant="h6"
              fontWeight={650}
              sx={{
                overflowWrap: "anywhere",
              }}
            >
              {title}
            </Typography>
          )}

          {description && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                overflowWrap: "anywhere",
              }}
            >
              {description}
            </Typography>
          )}
        </Box>
      )}

      <StatCardGrid columns={columns} gap={gap} sx={gridSx}>
        {children}
      </StatCardGrid>
    </Stack>
  );
});

/* =========================================================
 * 43. Configuration validation
 * ======================================================= */

export function validateStatCardConfiguration(configuration = {}) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,

      errors: ["StatCard configuration must be an object."],

      warnings: [],
    };
  }

  if (
    !normalizeText(configuration.title) &&
    !hasContent(configuration.titleSlot)
  ) {
    warnings.push("Provide a meaningful statistic title.");
  }

  if (
    configuration.variant !== undefined &&
    !Object.values(STAT_CARD_VARIANTS).includes(configuration.variant)
  ) {
    errors.push("Invalid StatCard variant.");
  }

  if (
    configuration.format !== undefined &&
    !Object.values(STAT_CARD_FORMATS).includes(configuration.format)
  ) {
    errors.push("Invalid StatCard format.");
  }

  if (
    configuration.color !== undefined &&
    !STAT_CARD_COLORS.includes(configuration.color)
  ) {
    errors.push("Invalid StatCard color.");
  }

  if (
    configuration.weightUnit !== undefined &&
    !Object.values(STAT_CARD_WEIGHT_UNITS).includes(configuration.weightUnit)
  ) {
    errors.push("Invalid jewellery weight unit.");
  }

  if (
    configuration.percentageScale !== undefined &&
    configuration.percentageScale !== 1 &&
    configuration.percentageScale !== 100
  ) {
    errors.push("percentageScale must be 1 or 100.");
  }

  const booleanProperties = [
    "loading",
    "refreshing",
    "empty",
    "disabled",
    "clickable",
    "animate",
    "animateFromZero",
    "showIcon",
    "showTrend",
    "showComparison",
    "showSparkline",
    "showProgress",
    "higherIsBetter",
    "reducedMotion",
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

  const callbackProperties = [
    "formatter",
    "onClick",
    "onNavigate",
    "onRetry",
    "onActionError",
  ];

  for (const name of callbackProperties) {
    if (
      configuration[name] !== undefined &&
      configuration[name] !== null &&
      typeof configuration[name] !== "function"
    ) {
      errors.push(`${name} must be a function.`);
    }
  }

  const fractionProperties = ["minimumFractionDigits", "maximumFractionDigits"];

  for (const name of fractionProperties) {
    const value = configuration[name];

    if (
      value !== undefined &&
      (!Number.isInteger(value) || value < 0 || value > 20)
    ) {
      errors.push(`${name} must be an integer from 0 to 20.`);
    }
  }

  if (
    isFiniteNumber(configuration.minimumFractionDigits) &&
    isFiniteNumber(configuration.maximumFractionDigits) &&
    configuration.minimumFractionDigits > configuration.maximumFractionDigits
  ) {
    errors.push(
      "Minimum fraction digits cannot exceed maximum fraction digits.",
    );
  }

  if (
    configuration.animationDuration !== undefined &&
    (!isFiniteNumber(configuration.animationDuration) ||
      configuration.animationDuration < 0 ||
      configuration.animationDuration > 5000)
  ) {
    errors.push("Animation duration must be between 0 and 5000 milliseconds.");
  }

  const format = normalizeStatCardFormat(configuration.format);

  if (
    hasContent(configuration.value) &&
    !hasContent(configuration.valueSlot) &&
    format !== STAT_CARD_FORMATS.TEXT &&
    !isFiniteNumber(configuration.value)
  ) {
    errors.push("Numeric statistics require a finite number.");
  }

  if (
    format === STAT_CARD_FORMATS.WEIGHT &&
    isFiniteNumber(configuration.value) &&
    configuration.value < 0
  ) {
    warnings.push(
      "Negative weight requires an explicit business interpretation.",
    );
  }

  if (
    configuration.previousValue === 0 &&
    isFiniteNumber(configuration.value) &&
    configuration.value !== 0 &&
    !isFiniteNumber(configuration.percentageChange)
  ) {
    warnings.push(
      "Percentage change is undefined when the previous value is zero.",
    );
  }

  if (
    hasContent(configuration.progress) &&
    !normalizeStatCardProgress(configuration.progress)
  ) {
    errors.push("Invalid progress configuration.");
  }

  if (
    hasContent(configuration.sparkline ?? configuration.sparklineData) &&
    !normalizeStatCardSparkline(
      configuration.sparkline ?? configuration.sparklineData,
    )
  ) {
    warnings.push(
      "Sparkline requires at least two finite numeric measurements.",
    );
  }

  const path = configuration.path ?? configuration.to;

  if (hasContent(path)) {
    const navigation = resolveStatCardNavigation(path, {
      registeredPaths: configuration.registeredPaths,

      enforceRegisteredRoutes: configuration.enforceRegisteredRoutes,
    });

    if (!navigation.path) {
      errors.push("Invalid StatCard navigation path.");
    } else if (!navigation.available) {
      warnings.push(
        "Card navigation is disabled because the destination is not registered.",
      );
    }

    if (
      typeof configuration.onClick === "function" &&
      typeof configuration.onNavigate !== "function"
    ) {
      warnings.push(
        "When path and onClick are combined, onClick must handle navigation or provide onNavigate.",
      );
    }
  }

  if (
    configuration.clickable === true &&
    !hasContent(path) &&
    typeof configuration.onClick !== "function"
  ) {
    warnings.push("Clickable cards require a valid path or onClick handler.");
  }

  if (configuration.enforceRegisteredRoutes === false) {
    warnings.push("Registered route enforcement is disabled.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 44. Component diagnostics
 * ======================================================= */

export function getStatCardDiagnostics() {
  return Object.freeze({
    component: "StatCard",

    version: STAT_CARD_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    variants: Object.freeze(Object.values(STAT_CARD_VARIANTS)),

    formats: Object.freeze(Object.values(STAT_CARD_FORMATS)),

    weightUnits: Object.freeze(Object.values(STAT_CARD_WEIGHT_UNITS)),

    capabilities: Object.freeze({
      responsiveLayout: true,

      responsiveCardGrid: true,

      centralizedTheme: true,

      centralizedNavigation: true,

      registeredRouteValidation: true,

      numericFormatting: true,

      currencyFormatting: true,

      percentageFormatting: true,

      jewelleryWeightFormatting: true,

      displayWeightConversion: true,

      compactNumberFormatting: true,

      customFormatter: true,

      positiveNegativeNeutralTrends: true,

      comparisonValues: true,

      animatedStatistics: true,

      svgSparklines: true,

      sparklineMissingDataGaps: true,

      progressIndicators: true,

      loadingSkeleton: true,

      refreshingIndicator: true,

      emptyState: true,

      errorState: true,

      asynchronousRetry: true,

      asynchronousCardActions: true,

      duplicateActionProtection: true,

      customContentSlots: true,

      lightTheme: true,

      darkTheme: true,

      systemTheme: true,

      rtlSupport: true,

      reducedMotion: true,

      keyboardInteraction: true,

      forwardedRef: true,

      additionalDependencies: false,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,

      runtimeVerified: false,

      integrationVerified: false,

      accessibilityCertified: false,

      manufacturingCertified: false,

      automatedTestingDeferred: true,
    }),
  });
}

/* =========================================================
 * 45. Compatibility aliases
 * ======================================================= */

export const StatisticCard = StatCard;

export const StatisticsCard = StatCard;

export const MetricCard = StatCard;

export const KpiCard = StatCard;

export const DashboardStatCard = StandardStatCard;

export const ProjectStatCard = StandardStatCard;

export const CadStatCard = WorkspaceStatCard;

export const JewelleryWeightCard = WeightStatCard;

export const CostStatCard = CurrencyStatCard;

export const StatisticsGrid = StatCardGrid;

export const StatisticsGroup = StatCardGroup;

export const validateStatCard = validateStatCardConfiguration;

export const getStatCardDimensions = resolveStatCardDimensions;

/* =========================================================
 * 46. Centralized StatCard service
 * ======================================================= */

export const statCardService = Object.freeze({
  version: STAT_CARD_VERSION,

  variants: STAT_CARD_VARIANTS,

  states: STAT_CARD_STATES,

  formats: STAT_CARD_FORMATS,

  trends: STAT_CARD_TRENDS,

  trendPolarities: STAT_CARD_TREND_POLARITIES,

  weightUnits: STAT_CARD_WEIGHT_UNITS,

  defaults: STAT_CARD_DEFAULTS,

  normalizeVariant: normalizeStatCardVariant,

  normalizeFormat: normalizeStatCardFormat,

  normalizeColor: normalizeStatCardColor,

  normalizeFormatOptions: normalizeStatCardFormatOptions,

  createNumberFormatter: createStatCardNumberFormatter,

  formatValue: formatStatCardValue,

  convertWeight: convertStatCardWeight,

  calculateDifference: calculateStatCardDifference,

  calculatePercentageChange: calculateStatCardPercentageChange,

  resolveTrendDirection: resolveStatCardTrendDirection,

  resolveTrendPolarity: resolveStatCardTrendPolarity,

  normalizeTrend: normalizeStatCardTrend,

  normalizeProgress: normalizeStatCardProgress,

  normalizeSparkline: normalizeStatCardSparkline,

  createSparklineGeometry: createStatCardSparklineGeometry,

  resolveNavigation: resolveStatCardNavigation,

  resolveState: resolveStatCardState,

  resolveThemeTokens: resolveStatCardThemeTokens,

  resolveDimensions: resolveStatCardDimensions,

  createStyles: createStatCardStyles,

  validateConfiguration: validateStatCardConfiguration,

  getDiagnostics: getStatCardDiagnostics,
});

/* =========================================================
 * 47. Default export
 * ======================================================= */

export default StatCard;

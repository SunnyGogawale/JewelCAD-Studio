/**
 * File: web/src/theme/theme.test.js
 *
 * JewelCAD Studio
 * Phase 2 — Centralized Theme Integration Testing
 *
 * Test framework: Vitest
 *
 * Verification status:
 * - Tests have been authored but not executed.
 * - Existing theme module contracts require local verification.
 * - Browser rendering and WCAG compliance require separate tests.
 * - No native CAD or manufacturing verification is implied.
 * - No existing implementation files are modified.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getContrastRatio } from "@mui/material/styles";

import defaultTheme, {
  THEME_NAME,
  THEME_VERSION,
  THEME_MODES,
  THEME_DENSITIES,
  DEFAULT_THEME_MODE,
  DEFAULT_THEME_OPTIONS,
  SUPPORTED_THEME_MODES,
  MAXIMUM_THEME_CACHE_ENTRIES,
  THEME_BREAKPOINTS,
  THEME_Z_INDEX,
  ThemeIntegrationError,
  lightTheme,
  darkTheme,
  themeService,
  createJewelCadTheme,
  createAppTheme,
  createApplicationTheme,
  getTheme,
  getAppTheme,
  getApplicationTheme,
  getLightTheme,
  getDarkTheme,
  getSystemTheme,
  getHighContrastTheme,
  getReducedMotionTheme,
  getCompactTheme,
  normalizeThemeMode,
  normalizeThemeOptions,
  resolveThemeMode,
  getSystemThemeMode,
  getThemeMetadata,
  getThemeTokens,
  getThemeColors,
  getThemeLayout,
  getThemeAccessibility,
  getThemeCssVariables,
  createThemeCssVariables,
  getThemeTypography,
  getThemeComponents,
  getThemeElevation,
  getThemeIcons,
  getThemeWorkspace,
  getThemeRendererTokens,
  getApplicationStyles,
  getDashboardStyles,
  getWorkspaceStyles,
  getScrollbarStyles,
  getKeyboardShortcutStyles,
  getThemeIntegrationStatus,
  getThemeCacheDiagnostics,
  getThemeDiagnostics,
  clearThemeCache,
  validateTheme,
  runThemeSelfChecks,
  createThemeBreakpoints,
  createThemeLayout,
  createThemeSpacing,
  createThemeShape,
  createThemeTransitions,
  createThemeIconConfiguration,
} from "./index.js";

import * as designTokensModule from "./designTokens.js";

import * as typographyModule from "./typography.js";

import * as componentOverridesModule from "./componentOverrides.js";

import * as shadowsModule from "./shadows.js";

import * as iconRegistryModule from "./iconRegistry.jsx";

import {
  getWorkspaceTokens,
  createWorkspaceCssVariables,
  getWorkspaceRendererTokens,
  validateWorkspaceTokens,
} from "./workspaceTokens.js";

import appConfig from "../config/appConfig.js";

/* =========================================================
 * Test configuration
 * ======================================================= */

const TEST_MODES = Object.freeze(["light", "dark"]);

const REQUIRED_COMPONENTS = Object.freeze([
  "MuiButton",
  "MuiButtonBase",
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
]);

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

const REQUIRED_PALETTE_COLORS = Object.freeze([
  "primary",
  "secondary",
  "error",
  "warning",
  "success",
  "info",
]);

const REQUIRED_INTEGRATIONS = Object.freeze([
  "palette",
  "legacyTokens",
  "design",
  "typography",
  "components",
  "shadows",
  "icons",
  "workspace",
]);

const PHASE_ONE_EXPORTS = Object.freeze([
  "getTheme",
  "createJewelCadTheme",
  "getThemeMetadata",
  "getThemeCssVariables",
  "getWorkspaceStyles",
  "getApplicationStyles",
  "getDashboardStyles",
  "defaultTheme",
  "lightTheme",
  "darkTheme",
  "themeService",
]);

/* =========================================================
 * Test utilities
 * ======================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function expectDeepFrozen(value, visited = new WeakSet()) {
  if (!Array.isArray(value) && !isPlainObject(value)) {
    return;
  }

  if (visited.has(value)) {
    return;
  }

  visited.add(value);

  expect(Object.isFrozen(value)).toBe(true);

  for (const child of Object.values(value)) {
    expectDeepFrozen(child, visited);
  }
}

function expectNonEmptyObject(value) {
  expect(value).toBeDefined();

  expect(value).not.toBeNull();

  expect(typeof value).toBe("object");

  expect(Array.isArray(value)).toBe(false);

  expect(Object.keys(value).length).toBeGreaterThan(0);
}

function expectValidCssColor(value) {
  expect(typeof value).toBe("string");

  expect(value.trim().length).toBeGreaterThan(0);

  expect(value).toMatch(
    /^(#|rgba?\(|hsla?\(|color\(|oklch\(|var\(|transparent$|[a-z]+$)/i,
  );
}

function expectValidFontSize(value) {
  if (typeof value === "number") {
    expect(Number.isFinite(value)).toBe(true);

    expect(value).toBeGreaterThan(0);

    return;
  }

  expect(typeof value).toBe("string");

  expect(value.trim().length).toBeGreaterThan(0);

  expect(value).toMatch(/^(?:\d*\.?\d+(?:px|rem|em|%)|clamp\(|calc\(|var\()/);
}

function expectMinimumContrast(foreground, background, minimum = 4.5) {
  const ratio = getContrastRatio(foreground, background);

  expect(Number.isFinite(ratio)).toBe(true);

  expect(
    ratio,
    `${foreground} on ${background}: ${ratio.toFixed(2)}:1`,
  ).toBeGreaterThanOrEqual(minimum);
}

function createMatchMediaMock(prefersDark) {
  return vi.fn((query) => ({
    matches: query === "(prefers-color-scheme: dark)" ? prefersDark : false,

    media: query,

    onchange: null,

    addListener: vi.fn(),

    removeListener: vi.fn(),

    addEventListener: vi.fn(),

    removeEventListener: vi.fn(),

    dispatchEvent: vi.fn(() => true),
  }));
}

function getNumericFontSize(value) {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value !== "string") {
    throw new TypeError("Expected a numeric or CSS font size.");
  }

  const match = value.match(/^(\d*\.?\d+)(px|rem|em)$/);

  if (!match) {
    throw new TypeError(`Cannot resolve font size without a browser: ${value}`);
  }

  const numericValue = Number(match[1]);

  return match[2] === "px" ? numericValue : numericValue * 16;
}

function expectValidCssVariables(variables) {
  expectNonEmptyObject(variables);

  for (const [name, value] of Object.entries(variables)) {
    expect(name).toMatch(/^--[a-zA-Z0-9_-]+$/);

    expect(["string", "number"].includes(typeof value)).toBe(true);

    expect(String(value).trim().length).toBeGreaterThan(0);

    expect(String(value)).not.toContain("[object Object]");

    expect(String(value)).not.toBe("undefined");

    expect(String(value)).not.toBe("NaN");
  }
}

function expectComponentConfiguration(theme, componentName) {
  const configuration = theme.components[componentName];

  expect(configuration, `Missing ${componentName}`).toBeDefined();

  expectNonEmptyObject(configuration);

  const supportedKeys = ["defaultProps", "styleOverrides", "variants"];

  expect(supportedKeys.some((key) => key in configuration)).toBe(true);
}

function getStyleConfiguration(style, theme, ownerState = {}) {
  if (typeof style === "function") {
    return style({
      theme,
      ownerState,
    });
  }

  return style;
}

function collectStyleProperty(style, property, values = []) {
  if (Array.isArray(style)) {
    for (const item of style) {
      collectStyleProperty(item, property, values);
    }

    return values;
  }

  if (!isPlainObject(style)) {
    return values;
  }

  for (const [key, value] of Object.entries(style)) {
    if (key === property) {
      values.push(value);
    }

    if (isPlainObject(value) || Array.isArray(value)) {
      collectStyleProperty(value, property, values);
    }
  }

  return values;
}

/* =========================================================
 * Test lifecycle
 * ======================================================= */

beforeEach(() => {
  clearThemeCache();
});

afterEach(() => {
  clearThemeCache();

  vi.restoreAllMocks();

  vi.unstubAllGlobals();
});

/* =========================================================
 * 1. Theme metadata and configuration
 * ======================================================= */

describe("Theme metadata and configuration", () => {
  it("defines the JewelCAD Studio theme name", () => {
    expect(THEME_NAME).toBe("JewelCAD Studio");
  });

  it("defines a valid semantic version", () => {
    expect(THEME_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("supports light, dark and system modes", () => {
    expect(THEME_MODES).toEqual({
      LIGHT: "light",
      DARK: "dark",
      SYSTEM: "system",
    });

    expect(SUPPORTED_THEME_MODES).toEqual(["light", "dark", "system"]);
  });

  it("defines comfortable and compact densities", () => {
    expect(THEME_DENSITIES).toEqual({
      COMFORTABLE: "comfortable",
      COMPACT: "compact",
    });
  });

  it("uses a valid default theme mode", () => {
    expect(TEST_MODES).toContain(DEFAULT_THEME_MODE);
  });

  it("respects centralized application configuration", () => {
    const expectedMode =
      appConfig.theme?.defaultMode === "light" ? "light" : "dark";

    expect(DEFAULT_THEME_MODE).toBe(expectedMode);
  });

  it("exposes immutable default options", () => {
    expectDeepFrozen(DEFAULT_THEME_OPTIONS);
  });

  it("provides valid default accessibility options", () => {
    expect(DEFAULT_THEME_OPTIONS).toMatchObject({
      highContrast: false,
      reducedMotion: false,
      fontScale: 1,
      animationsEnabled: true,
      responsiveTypography: true,
      density: "comfortable",
      direction: "ltr",
    });
  });
});

/* =========================================================
 * 2. Theme dependency integration
 * ======================================================= */

describe("Theme dependency integration", () => {
  it("loads all Phase 2 theme modules", () => {
    const modules = [
      designTokensModule,
      typographyModule,
      componentOverridesModule,
      shadowsModule,
      iconRegistryModule,
    ];

    for (const module of modules) {
      expect(Object.keys(module).length).toBeGreaterThan(0);
    }
  });

  it.each(REQUIRED_INTEGRATIONS)(
    "integrates the %s dependency",
    (dependency) => {
      const status = getThemeIntegrationStatus();

      expect(status[dependency]).toBeDefined();

      expect(
        status[dependency].available,
        `Theme dependency unavailable: ${dependency}`,
      ).toBe(true);
    },
  );

  it("exposes immutable integration diagnostics", () => {
    expectDeepFrozen(getThemeIntegrationStatus());
  });

  it("defines a descriptive integration error", () => {
    const cause = new Error("Invalid configuration");

    const error = new ThemeIntegrationError(
      "typography",
      "Configuration failed",
      cause,
    );

    expect(error).toBeInstanceOf(Error);

    expect(error.name).toBe("ThemeIntegrationError");

    expect(error.moduleName).toBe("typography");

    expect(error.cause).toBe(cause);

    expect(error.message).toContain("Configuration failed");
  });
});

/* =========================================================
 * 3. Theme mode normalization
 * ======================================================= */

describe("Theme mode normalization", () => {
  it.each(["light", "dark", "system"])("preserves valid mode %s", (mode) => {
    expect(normalizeThemeMode(mode)).toBe(mode);
  });

  it.each([undefined, null, "", "invalid", "LIGHT", 123, {}, []])(
    "handles invalid mode %j",
    (mode) => {
      expect(normalizeThemeMode(mode)).toBe(DEFAULT_THEME_MODE);
    },
  );

  it("supports an explicit fallback mode", () => {
    expect(normalizeThemeMode("invalid", "light")).toBe("light");
  });

  it("resolves explicit light mode", () => {
    expect(resolveThemeMode("light", "dark")).toBe("light");
  });

  it("resolves explicit dark mode", () => {
    expect(resolveThemeMode("dark", "light")).toBe("dark");
  });

  it("resolves system light mode", () => {
    expect(resolveThemeMode("system", "light")).toBe("light");
  });

  it("resolves system dark mode", () => {
    expect(resolveThemeMode("system", "dark")).toBe("dark");
  });
});

/* =========================================================
 * 4. Theme option normalization
 * ======================================================= */

describe("Theme option normalization", () => {
  it("normalizes missing options", () => {
    const options = normalizeThemeOptions();

    expect(TEST_MODES).toContain(options.mode);

    expect(options.fontScale).toBe(1);

    expect(options.direction).toBe("ltr");
  });

  it("accepts a string mode", () => {
    expect(normalizeThemeOptions("light").mode).toBe("light");
  });

  it("handles null options", () => {
    expect(normalizeThemeOptions(null).mode).toBe(DEFAULT_THEME_MODE);
  });

  it("preserves the requested system mode", () => {
    const options = normalizeThemeOptions({
      mode: "system",
      systemMode: "light",
    });

    expect(options).toMatchObject({
      requestedMode: "system",
      systemMode: "light",
      mode: "light",
    });
  });

  it("clamps font scale to its minimum", () => {
    expect(
      normalizeThemeOptions({
        fontScale: 0.1,
      }).fontScale,
    ).toBe(0.85);
  });

  it("clamps font scale to its maximum", () => {
    expect(
      normalizeThemeOptions({
        fontScale: 10,
      }).fontScale,
    ).toBe(2);
  });

  it.each([NaN, Infinity, -Infinity, null, undefined, "1.5"])(
    "rejects invalid font scale %j",
    (fontScale) => {
      expect(
        normalizeThemeOptions({
          fontScale,
        }).fontScale,
      ).toBe(1);
    },
  );

  it("preserves a valid custom font scale", () => {
    expect(
      normalizeThemeOptions({
        fontScale: 1.25,
      }).fontScale,
    ).toBe(1.25);
  });

  it("supports compact density", () => {
    expect(
      normalizeThemeOptions({
        density: "compact",
      }).density,
    ).toBe("compact");
  });

  it("normalizes invalid density", () => {
    expect(
      normalizeThemeOptions({
        density: "invalid",
      }).density,
    ).toBe("comfortable");
  });

  it("supports RTL direction", () => {
    expect(
      normalizeThemeOptions({
        direction: "rtl",
      }).direction,
    ).toBe("rtl");
  });

  it("normalizes invalid direction", () => {
    expect(
      normalizeThemeOptions({
        direction: "invalid",
      }).direction,
    ).toBe("ltr");
  });

  it("enables reduced motion when animations are disabled", () => {
    const options = normalizeThemeOptions({
      animationsEnabled: false,
    });

    expect(options.animationsEnabled).toBe(false);

    expect(options.reducedMotion).toBe(true);
  });

  it("enables high contrast for forced colors", () => {
    const options = normalizeThemeOptions({
      forcedColors: true,
    });

    expect(options.forcedColors).toBe(true);

    expect(options.highContrast).toBe(true);
  });

  it("does not mutate supplied options", () => {
    const input = Object.freeze({
      mode: "light",
      fontScale: 1.5,
      highContrast: true,
    });

    expect(() => {
      normalizeThemeOptions(input);
    }).not.toThrow();

    expect(input).toEqual({
      mode: "light",
      fontScale: 1.5,
      highContrast: true,
    });
  });

  it("returns immutable normalized options", () => {
    expectDeepFrozen(
      normalizeThemeOptions({
        mode: "dark",
      }),
    );
  });
});

/* =========================================================
 * 5. Light and dark theme creation
 * ======================================================= */

describe.each(TEST_MODES)("%s theme creation", (mode) => {
  it("creates a complete Material UI theme", () => {
    const theme = createJewelCadTheme({
      mode,
    });

    expect(theme.palette.mode).toBe(mode);

    expectNonEmptyObject(theme.typography);

    expectNonEmptyObject(theme.components);

    expectNonEmptyObject(theme.jewelcad);

    expect(theme.shadows).toHaveLength(25);
  });

  it("creates valid theme metadata", () => {
    const metadata = getThemeMetadata({
      mode,
    });

    expect(metadata).toMatchObject({
      name: THEME_NAME,
      version: THEME_VERSION,
      mode,
      requestedMode: mode,
      fontScale: 1,
      direction: "ltr",
    });
  });

  it("exposes a functional spacing helper", () => {
    const theme = getTheme({ mode });

    expect(typeof theme.spacing).toBe("function");

    expect(typeof theme.spacing(2)).toBe("string");
  });

  it("exposes functional breakpoint helpers", () => {
    const theme = getTheme({ mode });

    expect(typeof theme.breakpoints.up).toBe("function");

    expect(typeof theme.breakpoints.down).toBe("function");

    expect(theme.breakpoints.up("md")).toContain("900px");
  });

  it("exposes a functional transition helper", () => {
    const theme = getTheme({ mode });

    expect(typeof theme.transitions.create).toBe("function");

    expect(theme.transitions.create("opacity")).toContain("opacity");
  });

  it("exposes valid shape configuration", () => {
    const theme = getTheme({ mode });

    expect(Number.isFinite(theme.shape.borderRadius)).toBe(true);

    expect(theme.shape.borderRadius).toBeGreaterThanOrEqual(0);
  });

  it("preserves the Material UI direction", () => {
    expect(
      getTheme({
        mode,
        direction: "rtl",
      }).direction,
    ).toBe("rtl");
  });
});

describe("Light and dark theme differences", () => {
  it("uses different application backgrounds", () => {
    expect(getLightTheme().palette.background.default).not.toBe(
      getDarkTheme().palette.background.default,
    );
  });

  it("uses different paper backgrounds", () => {
    expect(getLightTheme().palette.background.paper).not.toBe(
      getDarkTheme().palette.background.paper,
    );
  });

  it("uses different primary text colors", () => {
    expect(getLightTheme().palette.text.primary).not.toBe(
      getDarkTheme().palette.text.primary,
    );
  });

  it("maintains independent theme instances", () => {
    expect(getLightTheme()).not.toBe(getDarkTheme());
  });
});

/* =========================================================
 * 6. System theme preference
 * ======================================================= */

describe("System theme preference", () => {
  it("detects a dark operating system preference", () => {
    vi.stubGlobal("matchMedia", createMatchMediaMock(true));

    expect(getSystemThemeMode()).toBe("dark");
  });

  it("detects a light operating system preference", () => {
    vi.stubGlobal("matchMedia", createMatchMediaMock(false));

    expect(getSystemThemeMode()).toBe("light");
  });

  it("uses a safe fallback without matchMedia", () => {
    vi.stubGlobal("matchMedia", undefined);

    expect(getSystemThemeMode()).toBe(DEFAULT_THEME_MODE);
  });

  it.each(TEST_MODES)("creates a system theme resolved to %s", (systemMode) => {
    const theme = getSystemTheme({
      systemMode,
    });

    expect(theme.palette.mode).toBe(systemMode);

    expect(theme.jewelcad.metadata).toMatchObject({
      requestedMode: "system",
      systemMode,
      mode: systemMode,
    });
  });

  it("does not override an explicit user mode", () => {
    vi.stubGlobal("matchMedia", createMatchMediaMock(true));

    expect(getTheme({ mode: "light" }).palette.mode).toBe("light");
  });

  it("recalculates system mode after preference changes", () => {
    vi.stubGlobal("matchMedia", createMatchMediaMock(true));

    const dark = getSystemTheme();

    vi.stubGlobal("matchMedia", createMatchMediaMock(false));

    const light = getSystemTheme();

    expect(dark.palette.mode).toBe("dark");

    expect(light.palette.mode).toBe("light");

    expect(dark).not.toBe(light);
  });
});

/* =========================================================
 * 7. Palette integration
 * ======================================================= */

describe.each(TEST_MODES)("%s palette integration", (mode) => {
  it.each(REQUIRED_PALETTE_COLORS)("defines the %s semantic color", (color) => {
    const palette = getTheme({
      mode,
    }).palette;

    expectNonEmptyObject(palette[color]);

    expectValidCssColor(palette[color].main);
  });

  it("defines application surface colors", () => {
    const palette = getTheme({
      mode,
    }).palette;

    expectValidCssColor(palette.background.default);

    expectValidCssColor(palette.background.paper);
  });

  it("defines text colors", () => {
    const palette = getTheme({
      mode,
    }).palette;

    expectValidCssColor(palette.text.primary);

    expectValidCssColor(palette.text.secondary);

    expectValidCssColor(palette.text.disabled);
  });

  it("defines interactive states", () => {
    const palette = getTheme({
      mode,
    }).palette;

    const states = [
      "active",
      "hover",
      "selected",
      "disabled",
      "disabledBackground",
      "focus",
    ];

    for (const state of states) {
      expectValidCssColor(palette.action[state]);
    }
  });

  it("defines valid interaction opacities", () => {
    const action = getTheme({
      mode,
    }).palette.action;

    const keys = [
      "hoverOpacity",
      "selectedOpacity",
      "disabledOpacity",
      "focusOpacity",
      "activatedOpacity",
    ];

    for (const key of keys) {
      expect(action[key]).toBeGreaterThanOrEqual(0);

      expect(action[key]).toBeLessThanOrEqual(1);
    }
  });

  it("provides a valid divider color", () => {
    expectValidCssColor(getTheme({ mode }).palette.divider);
  });

  it("preserves semantic design tokens", () => {
    expectNonEmptyObject(getThemeTokens({ mode }));

    expectNonEmptyObject(getThemeColors({ mode }));
  });
});

/* =========================================================
 * 8. Typography integration
 * ======================================================= */

describe.each(TEST_MODES)("%s typography integration", (mode) => {
  it("provides a valid font family", () => {
    const typography = getThemeTypography({
      mode,
    });

    expect(typeof typography.fontFamily).toBe("string");

    expect(typography.fontFamily.length).toBeGreaterThan(0);
  });

  it.each(TYPOGRAPHY_VARIANTS)(
    "defines the %s typography variant",
    (variant) => {
      const typography = getThemeTypography({
        mode,
      });

      expectNonEmptyObject(typography[variant]);

      expectValidFontSize(typography[variant].fontSize);
    },
  );

  it("defines valid base font sizes", () => {
    const typography = getThemeTypography({
      mode,
    });

    expect(typography.fontSize).toBeGreaterThan(0);

    expect(typography.htmlFontSize).toBeGreaterThan(0);
  });

  it("provides valid font weight hierarchy", () => {
    const typography = getThemeTypography({
      mode,
    });

    expect(typography.fontWeightLight).toBeLessThanOrEqual(
      typography.fontWeightRegular,
    );

    expect(typography.fontWeightRegular).toBeLessThanOrEqual(
      typography.fontWeightMedium,
    );

    expect(typography.fontWeightMedium).toBeLessThanOrEqual(
      typography.fontWeightBold,
    );
  });

  it("preserves non-uppercase button typography", () => {
    const typography = getThemeTypography({
      mode,
    });

    expect(typography.button.textTransform).toBe("none");
  });

  it("provides the Material UI pxToRem helper", () => {
    const typography = getThemeTypography({
      mode,
    });

    expect(typeof typography.pxToRem).toBe("function");

    expect(typography.pxToRem(16)).toMatch(/rem$/);
  });

  it("supports disabling responsive typography", () => {
    const theme = getTheme({
      mode,
      responsiveTypography: false,
    });

    expect(theme.jewelcad.metadata.responsiveTypography).toBe(false);

    expectValidFontSize(theme.typography.h1.fontSize);
  });

  it("preserves CAD workspace typography", () => {
    const theme = getTheme({ mode });

    expectNonEmptyObject(theme.jewelcad.typography.workspace);

    expect(theme.jewelcad.typography.workspace).toEqual(
      theme.jewelcad.workspace.typography,
    );
  });

  it("uses tabular numeric dashboard values", () => {
    const styles = getDashboardStyles({
      mode,
    });

    expect(styles.cardValue.fontVariantNumeric).toBe("tabular-nums");
  });

  it("provides keyboard shortcut typography", () => {
    const styles = getKeyboardShortcutStyles({
      mode,
    });

    expect(styles.fontFamily).toContain("monospace");

    expectValidFontSize(styles.fontSize);

    expect(styles.whiteSpace).toBe("nowrap");
  });

  it("increases body typography for larger font scale", () => {
    const normal = getTheme({
      mode,
      fontScale: 1,
      responsiveTypography: false,
    });

    const enlarged = getTheme({
      mode,
      fontScale: 1.5,
      responsiveTypography: false,
    });

    const normalSize = getNumericFontSize(normal.typography.body1.fontSize);

    const enlargedSize = getNumericFontSize(enlarged.typography.body1.fontSize);

    expect(enlargedSize).toBeGreaterThan(normalSize);

    expect(enlarged.jewelcad.metadata.fontScale).toBe(1.5);
  });
});

/* =========================================================
 * 9. Elevation and shadows
 * ======================================================= */

describe.each(TEST_MODES)("%s elevation and shadow integration", (mode) => {
  it("provides all 25 Material UI shadow levels", () => {
    const theme = getTheme({ mode });

    expect(theme.shadows).toHaveLength(25);
  });

  it("uses no shadow at elevation zero", () => {
    expect(getTheme({ mode }).shadows[0]).toBe("none");
  });

  it("provides valid shadow strings", () => {
    const shadows = getTheme({
      mode,
    }).shadows;

    for (const shadow of shadows) {
      expect(typeof shadow).toBe("string");

      expect(shadow.trim().length).toBeGreaterThan(0);
    }
  });

  it("provides decorative surface elevation", () => {
    const shadows = getTheme({
      mode,
    }).shadows;

    expect(shadows.slice(1).some((shadow) => shadow !== "none")).toBe(true);
  });

  it("preserves semantic elevation configuration", () => {
    const elevation = getThemeElevation({
      mode,
    });

    expect(elevation.levels).toHaveLength(25);

    expectNonEmptyObject(elevation.semantic);

    expectNonEmptyObject(elevation.interaction);

    expectNonEmptyObject(elevation.workspace);
  });

  it("matches custom and Material UI elevation levels", () => {
    const theme = getTheme({ mode });

    expect(theme.jewelcad.elevation.levels).toEqual(theme.shadows);
  });

  it("removes decorative elevation in high contrast mode", () => {
    const theme = getHighContrastTheme({
      mode,
    });

    expect(theme.shadows).toHaveLength(25);

    expect(theme.shadows.every((shadow) => shadow === "none")).toBe(true);
  });

  it("keeps custom elevation immutable", () => {
    expectDeepFrozen(getThemeElevation({ mode }));
  });
});

/* =========================================================
 * 10. Material UI component overrides
 * ======================================================= */

describe.each(TEST_MODES)("%s Material UI component overrides", (mode) => {
  it.each(REQUIRED_COMPONENTS)(
    "integrates %s configuration",
    (componentName) => {
      expectComponentConfiguration(getTheme({ mode }), componentName);
    },
  );

  it("provides button focus-visible styles", () => {
    const theme = getTheme({ mode });

    const root = theme.components.MuiButtonBase.styleOverrides.root;

    const styles = getStyleConfiguration(root, theme);

    const outlines = collectStyleProperty(styles, "outline");

    expect(outlines.length).toBeGreaterThan(0);

    expect(
      outlines.some(
        (outline) => typeof outline === "string" && outline.includes("solid"),
      ),
    ).toBe(true);
  });

  it("provides accessible icon button sizing", () => {
    const theme = getTheme({ mode });

    const root = theme.components.MuiIconButton.styleOverrides.root;

    const styles = getStyleConfiguration(root, theme);

    const heights = collectStyleProperty(styles, "minHeight");

    expect(heights.some((height) => Number.parseFloat(height) >= 44)).toBe(
      true,
    );
  });

  it("provides accessible button sizing", () => {
    const theme = getTheme({ mode });

    const root = theme.components.MuiButton.styleOverrides.root;

    const styles = getStyleConfiguration(root, theme);

    const heights = collectStyleProperty(styles, "minHeight");

    expect(heights.some((height) => Number.parseFloat(height) >= 44)).toBe(
      true,
    );
  });

  it("preserves tooltip interaction configuration", () => {
    const components = getThemeComponents({
      mode,
    });

    expect(components.MuiTooltip.defaultProps).toMatchObject({
      enterDelay: 400,
      enterNextDelay: 100,
    });
  });

  it("provides global baseline styles", () => {
    const theme = getTheme({ mode });

    const styles = theme.components.MuiCssBaseline.styleOverrides;

    expect(styles).toBeDefined();

    expect(typeof styles === "function" || typeof styles === "object").toBe(
      true,
    );
  });

  it("preserves global focus indicators", () => {
    const theme = getTheme({ mode });

    const styles = getStyleConfiguration(
      theme.components.MuiCssBaseline.styleOverrides,
      theme,
    );

    const outlines = collectStyleProperty(styles, "outline");

    expect(
      outlines.some(
        (outline) => typeof outline === "string" && outline.includes("solid"),
      ),
    ).toBe(true);
  });

  it("includes global box-sizing configuration", () => {
    const theme = getTheme({ mode });

    const styles = getStyleConfiguration(
      theme.components.MuiCssBaseline.styleOverrides,
      theme,
    );

    expect(collectStyleProperty(styles, "boxSizing")).toContain("border-box");
  });
});

/* =========================================================
 * 11. Icon registry integration
 * ======================================================= */

describe("Icon registry integration", () => {
  it("defines centralized icon sizes", () => {
    expectNonEmptyObject(iconRegistryModule.ICON_SIZES);
  });

  it("defines contextual icon sizes", () => {
    expectNonEmptyObject(iconRegistryModule.ICON_CONTEXT_SIZES);
  });

  it("defines icon button sizes", () => {
    expectNonEmptyObject(iconRegistryModule.ICON_BUTTON_SIZES);
  });

  it("defines CAD tool icon mappings", () => {
    expectNonEmptyObject(iconRegistryModule.CAD_TOOL_ICON_MAP);
  });

  it("defines camera view icon mappings", () => {
    expectNonEmptyObject(iconRegistryModule.CAMERA_VIEW_ICON_MAP);
  });

  it("preserves icon registry mappings in the theme", () => {
    const icons = createThemeIconConfiguration();

    expect(icons.sizes).toEqual(iconRegistryModule.ICON_SIZES);

    expect(icons.tools).toEqual(iconRegistryModule.CAD_TOOL_ICON_MAP);

    expect(icons.cameraViews).toEqual(iconRegistryModule.CAMERA_VIEW_ICON_MAP);
  });

  it("provides accessible icon usage policies", () => {
    expect(getThemeIcons().accessibility).toMatchObject({
      decorativeIconsHidden: true,
      interactiveIconsRequireLabels: true,
      tooltipDoesNotReplaceAccessibleName: true,
    });
  });

  it("uses consistent icon mappings in both modes", () => {
    expect(getThemeIcons({ mode: "light" }).tools).toEqual(
      getThemeIcons({ mode: "dark" }).tools,
    );
  });

  it("keeps icon configuration immutable", () => {
    expectDeepFrozen(getThemeIcons());
  });
});

/* =========================================================
 * 12. CAD workspace integration
 * ======================================================= */

describe.each(TEST_MODES)("%s CAD workspace integration", (mode) => {
  it("integrates workspace tokens", () => {
    const theme = getTheme({ mode });

    expectNonEmptyObject(theme.jewelcad.workspace);

    expect(theme.jewelcad.workspace.metadata.mode).toBe(mode);
  });

  it("matches the centralized workspace factory", () => {
    const options = normalizeThemeOptions({
      mode,
    });

    const expected = getWorkspaceTokens(options);

    const actual = getThemeWorkspace(options);

    expect(actual).toEqual(expected);
  });

  it("provides workspace color tokens", () => {
    const workspace = getThemeWorkspace({
      mode,
    });

    expectNonEmptyObject(workspace.colors);

    expectNonEmptyObject(workspace.colors.interaction);

    expectValidCssColor(workspace.colors.interaction.focus);
  });

  it("provides workspace typography", () => {
    expectNonEmptyObject(getThemeWorkspace({ mode }).typography);
  });

  it("provides workspace shadows", () => {
    expectNonEmptyObject(getThemeWorkspace({ mode }).shadows);
  });

  it("provides workspace viewport styles", () => {
    const styles = getWorkspaceStyles({
      mode,
    });

    expectNonEmptyObject(styles);

    expectNonEmptyObject(styles.viewport);
  });

  it("preserves the Z-up coordinate system", () => {
    const workspace = getThemeWorkspace({
      mode,
    });

    expect(workspace.coordinateSystem.upAxis).toBe("Z");
  });

  it("preserves the XY ground plane", () => {
    const workspace = getThemeWorkspace({
      mode,
    });

    expect(workspace.coordinateSystem.groundPlane).toBe("XY");
  });

  it("provides renderer configuration", () => {
    const renderer = getThemeRendererTokens({
      mode,
    });

    expectNonEmptyObject(renderer);

    expectValidCssColor(renderer.background);

    expect(renderer.coordinateSystem.upAxis).toBe("Z");

    expect(renderer.coordinateSystem.groundPlane).toBe("XY");
  });

  it("matches centralized renderer tokens", () => {
    const options = normalizeThemeOptions({
      mode,
    });

    expect(getThemeRendererTokens(options)).toEqual(
      getWorkspaceRendererTokens(options),
    );
  });

  it("supports compact workspace density", () => {
    const theme = getCompactTheme({
      mode,
    });

    expect(theme.jewelcad.metadata.density).toBe("compact");

    expect(theme.jewelcad.workspace.options.density).toBe("compact");
  });

  it("preserves workspace styles through public accessors", () => {
    const theme = getTheme({ mode });

    expect(getWorkspaceStyles(theme)).toBe(theme.jewelcad.styles.workspace);
  });

  it("validates workspace configuration", () => {
    const result = validateWorkspaceTokens({
      mode,
    });

    expect(result.valid, JSON.stringify(result.errors)).toBe(true);
  });

  it("keeps workspace configuration immutable", () => {
    expectDeepFrozen(getThemeWorkspace({ mode }));

    expectDeepFrozen(getThemeRendererTokens({ mode }));
  });
});

/* =========================================================
 * 13. Responsive breakpoints and layout
 * ======================================================= */

describe("Responsive breakpoints and layout", () => {
  it("defines standard Material UI breakpoints", () => {
    expect(THEME_BREAKPOINTS).toEqual({
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    });
  });

  it("provides strictly increasing breakpoints", () => {
    const values = createThemeBreakpoints().values;

    const ordered = [values.xs, values.sm, values.md, values.lg, values.xl];

    expect(ordered[0]).toBe(0);

    for (let index = 1; index < ordered.length; index += 1) {
      expect(ordered[index]).toBeGreaterThan(ordered[index - 1]);
    }
  });

  it("integrates configured breakpoints", () => {
    const theme = getTheme();

    expect(theme.breakpoints.values).toEqual(createThemeBreakpoints().values);
  });

  it("defines positive application dimensions", () => {
    const layout = getThemeLayout();

    const dimensions = [
      "sidebarWidth",
      "sidebarCollapsedWidth",
      "headerHeight",
      "mobileHeaderHeight",
      "footerHeight",
      "workspaceToolbarHeight",
      "workspaceLeftToolbarWidth",
      "workspaceRightPanelWidth",
      "workspaceBottomPanelHeight",
      "minimumViewportWidth",
    ];

    for (const dimension of dimensions) {
      expect(Number.isFinite(layout[dimension])).toBe(true);

      expect(layout[dimension]).toBeGreaterThan(0);
    }
  });

  it("uses a smaller collapsed sidebar", () => {
    const layout = getThemeLayout();

    expect(layout.sidebarCollapsedWidth).toBeLessThan(layout.sidebarWidth);
  });

  it("supports a 320px minimum viewport", () => {
    expect(getThemeLayout().minimumViewportWidth).toBeLessThanOrEqual(320);
  });

  it("defines responsive content padding", () => {
    const padding = getThemeLayout().contentPadding;

    expect(padding.mobile).toBeGreaterThanOrEqual(0);

    expect(padding.tablet).toBeGreaterThanOrEqual(padding.mobile);

    expect(padding.desktop).toBeGreaterThanOrEqual(padding.tablet);
  });

  it("preserves custom layout overrides", () => {
    const layout = createThemeLayout({
      layout: {
        sidebarWidth: 280,
      },
    });

    expect(layout.sidebarWidth).toBe(280);
  });

  it("keeps layout configuration immutable", () => {
    expectDeepFrozen(getThemeLayout());
  });
});

/* =========================================================
 * 14. Spacing and border radius
 * ======================================================= */

describe("Spacing and border radius", () => {
  it("provides an 8px default spacing unit", () => {
    expect(createThemeSpacing()).toBe(8);
  });

  it("accepts valid spacing tokens", () => {
    expect(
      createThemeSpacing({
        spacing: {
          base: 10,
        },
      }),
    ).toBe(10);
  });

  it("clamps spacing to its minimum", () => {
    expect(
      createThemeSpacing({
        spacing: {
          base: -1,
        },
      }),
    ).toBe(2);
  });

  it("clamps spacing to its maximum", () => {
    expect(
      createThemeSpacing({
        spacing: {
          base: 100,
        },
      }),
    ).toBe(16);
  });

  it("rejects invalid spacing values", () => {
    expect(
      createThemeSpacing({
        spacing: {
          base: NaN,
        },
      }),
    ).toBe(8);
  });

  it("provides a default border radius", () => {
    expect(createThemeShape()).toEqual({
      borderRadius: 8,
    });
  });

  it("accepts valid border radius tokens", () => {
    expect(
      createThemeShape({
        shape: {
          borderRadius: 12,
        },
      }),
    ).toEqual({
      borderRadius: 12,
    });
  });

  it("prevents negative border radius", () => {
    expect(
      createThemeShape({
        shape: {
          borderRadius: -10,
        },
      }).borderRadius,
    ).toBe(0);
  });

  it("limits excessive border radius", () => {
    expect(
      createThemeShape({
        shape: {
          borderRadius: 100,
        },
      }).borderRadius,
    ).toBe(24);
  });
});

/* =========================================================
 * 15. Application shell styles
 * ======================================================= */

describe.each(TEST_MODES)("%s application shell styles", (mode) => {
  it("provides application root styles", () => {
    const styles = getApplicationStyles({
      mode,
    });

    expect(styles.root).toMatchObject({
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
    });
  });

  it("provides header styles", () => {
    expectNonEmptyObject(getApplicationStyles({ mode }).header);
  });

  it("provides sidebar styles", () => {
    const styles = getApplicationStyles({
      mode,
    });

    expectNonEmptyObject(styles.sidebar);

    expectNonEmptyObject(styles.sidebarCollapsed);

    expect(styles.sidebarCollapsed.width).toBeLessThan(styles.sidebar.width);
  });

  it("provides responsive content styles", () => {
    const styles = getApplicationStyles({
      mode,
    });

    expect(styles.content.width).toBe("100%");

    expectNonEmptyObject(styles.content.padding);
  });

  it("provides footer styles", () => {
    expectNonEmptyObject(getApplicationStyles({ mode }).footer);
  });

  it("provides navigation interaction states", () => {
    const styles = getApplicationStyles({
      mode,
    });

    expect(styles.navigationItem["&:hover"]).toBeDefined();

    expect(
      styles.navigationItem['&.Mui-selected, &[aria-current="page"]'],
    ).toBeDefined();

    expect(
      styles.navigationItem["&:focus-visible, &.Mui-focusVisible"],
    ).toBeDefined();
  });

  it("provides scrollbar styles", () => {
    const styles = getScrollbarStyles({
      mode,
    });

    expect(styles.scrollbarWidth).toBe("thin");

    expect(styles["&::-webkit-scrollbar-thumb"]).toBeDefined();
  });

  it("keeps application styles immutable", () => {
    expectDeepFrozen(getApplicationStyles({ mode }));
  });
});

/* =========================================================
 * 16. Dashboard styles
 * ======================================================= */

describe.each(TEST_MODES)("%s dashboard styles", (mode) => {
  it("provides responsive dashboard layout", () => {
    const styles = getDashboardStyles({
      mode,
    });

    expect(styles.root.display).toBe("flex");

    expect(styles.root.flexDirection).toBe("column");
  });

  it("provides responsive statistics grid", () => {
    const grid = getDashboardStyles({
      mode,
    }).statisticsGrid;

    expect(grid.display).toBe("grid");

    expect(grid.gridTemplateColumns.xs).toBe("minmax(0, 1fr)");

    expect(grid.gridTemplateColumns.sm).toContain("repeat(2");

    expect(grid.gridTemplateColumns.lg).toContain("repeat(4");
  });

  it("provides dashboard card styles", () => {
    const styles = getDashboardStyles({
      mode,
    });

    expectNonEmptyObject(styles.card);

    expectNonEmptyObject(styles.cardTitle);

    expectNonEmptyObject(styles.cardValue);
  });

  it("provides empty-state presentation", () => {
    const styles = getDashboardStyles({
      mode,
    });

    expect(styles.emptyState).toMatchObject({
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
    });
  });

  it("keeps dashboard styles immutable", () => {
    expectDeepFrozen(getDashboardStyles({ mode }));
  });
});

/* =========================================================
 * 17. Accessibility configuration
 * ======================================================= */

describe.each(TEST_MODES)("%s accessibility configuration", (mode) => {
  it("defines minimum touch target dimensions", () => {
    const accessibility = getThemeAccessibility({ mode });

    expect(accessibility.minimumTouchTarget).toBeGreaterThanOrEqual(44);

    expect(accessibility.preferredTouchTarget).toBeGreaterThanOrEqual(
      accessibility.minimumTouchTarget,
    );
  });

  it("defines visible focus indicators", () => {
    const accessibility = getThemeAccessibility({ mode });

    expect(accessibility.focus.width).toBeGreaterThanOrEqual(2);

    expect(accessibility.focus.offset).toBeGreaterThanOrEqual(0);

    expect(accessibility.focus.style).toBe("solid");

    expectValidCssColor(accessibility.focus.color);
  });

  it("defines WCAG contrast targets", () => {
    const accessibility = getThemeAccessibility({ mode });

    expect(accessibility.contrastTargets).toEqual({
      normalText: 4.5,
      largeText: 3,
      nonText: 3,
    });
  });

  it("requires keyboard accessibility", () => {
    const accessibility = getThemeAccessibility({ mode });

    expect(accessibility.keyboard).toMatchObject({
      visibleFocusRequired: true,
      skipNavigationRequired: true,
      modalFocusManagementRequired: true,
    });
  });

  it("preserves accessibility font scaling", () => {
    const accessibility = getThemeAccessibility({
      mode,
      fontScale: 2,
    });

    expect(accessibility.fontScale).toBe(2);
  });

  it("does not claim accessibility certification", () => {
    expect(
      getThemeAccessibility({
        mode,
      }).accessibilityCertified,
    ).toBe(false);
  });

  it("keeps accessibility configuration immutable", () => {
    expectDeepFrozen(getThemeAccessibility({ mode }));
  });
});

/* =========================================================
 * 18. Color contrast regression tests
 *
 * These tests evaluate configured color pairs.
 * They do not certify rendered WCAG compliance.
 * ======================================================= */

describe.each(TEST_MODES)("%s configured color contrast", (mode) => {
  it("provides readable primary text on the application background", () => {
    const palette = getTheme({
      mode,
    }).palette;

    expectMinimumContrast(
      palette.text.primary,
      palette.background.default,
      4.5,
    );
  });

  it("provides readable primary text on paper surfaces", () => {
    const palette = getTheme({
      mode,
    }).palette;

    expectMinimumContrast(palette.text.primary, palette.background.paper, 4.5);
  });

  it("provides readable secondary text on paper surfaces", () => {
    const palette = getTheme({
      mode,
    }).palette;

    expectMinimumContrast(
      palette.text.secondary,
      palette.background.paper,
      4.5,
    );
  });

  it("provides readable primary button text", () => {
    const palette = getTheme({
      mode,
    }).palette;

    expectMinimumContrast(
      palette.primary.contrastText,
      palette.primary.main,
      4.5,
    );
  });

  it("provides readable secondary button text", () => {
    const palette = getTheme({
      mode,
    }).palette;

    expectMinimumContrast(
      palette.secondary.contrastText,
      palette.secondary.main,
      4.5,
    );
  });

  it("provides readable high contrast text", () => {
    const palette = getHighContrastTheme({
      mode,
    }).palette;

    expectMinimumContrast(palette.text.primary, palette.background.default, 7);
  });

  it("provides visible workspace focus colors", () => {
    const theme = getTheme({ mode });

    expectMinimumContrast(
      theme.jewelcad.accessibility.focus.color,
      theme.jewelcad.renderer.background,
      3,
    );
  });
});

/* =========================================================
 * 19. High contrast and forced colors
 * ======================================================= */

describe.each(TEST_MODES)("%s high contrast and forced colors", (mode) => {
  it("enables high contrast metadata", () => {
    const theme = getHighContrastTheme({
      mode,
    });

    expect(theme.jewelcad.metadata.highContrast).toBe(true);

    expect(theme.jewelcad.accessibility.highContrast).toBe(true);
  });

  it("increases focus indicator width", () => {
    const normal = getThemeAccessibility({
      mode,
    });

    const highContrast = getThemeAccessibility({
      mode,
      highContrast: true,
    });

    expect(highContrast.focus.width).toBeGreaterThan(normal.focus.width);
  });

  it("removes decorative Material UI shadows", () => {
    const theme = getHighContrastTheme({
      mode,
    });

    expect(theme.shadows).toEqual(Array(25).fill("none"));
  });

  it("automatically enables high contrast for forced colors", () => {
    const theme = getTheme({
      mode,
      forcedColors: true,
    });

    expect(theme.jewelcad.metadata).toMatchObject({
      forcedColors: true,
      highContrast: true,
    });
  });

  it("exposes high contrast CSS focus width", () => {
    const variables = getThemeCssVariables({
      mode,
      highContrast: true,
    });

    expect(variables["--jc-focus-width"]).toBe("3px");
  });
});

/* =========================================================
 * 20. Reduced motion
 * ======================================================= */

describe.each(TEST_MODES)("%s reduced motion integration", (mode) => {
  it("enables reduced motion metadata", () => {
    const theme = getReducedMotionTheme({
      mode,
    });

    expect(theme.jewelcad.metadata.reducedMotion).toBe(true);
  });

  it("disables decorative animations", () => {
    const accessibility = getThemeAccessibility({
      mode,
      reducedMotion: true,
    });

    expect(accessibility.motion.decorativeAnimationsEnabled).toBe(false);
  });

  it("sets all transition durations to zero", () => {
    const theme = getReducedMotionTheme({
      mode,
    });

    for (const duration of Object.values(theme.transitions.duration)) {
      expect(duration).toBe(0);
    }
  });

  it("preserves standard transitions in normal mode", () => {
    const theme = getTheme({
      mode,
      reducedMotion: false,
    });

    expect(theme.transitions.duration.standard).toBeGreaterThan(0);
  });

  it("disables skeleton animations", () => {
    const theme = getReducedMotionTheme({
      mode,
    });

    expect(theme.components.MuiSkeleton.defaultProps.animation).toBe(false);
  });

  it.each(["MuiDialog", "MuiDrawer", "MuiSnackbar"])(
    "disables %s transition duration",
    (component) => {
      const theme = getReducedMotionTheme({
        mode,
      });

      expect(theme.components[component].defaultProps.transitionDuration).toBe(
        0,
      );
    },
  );

  it("disables collapse animation", () => {
    const theme = getReducedMotionTheme({
      mode,
    });

    expect(theme.components.MuiCollapse.defaultProps.timeout).toBe(0);
  });

  it("respects disabled animation preferences", () => {
    const theme = getTheme({
      mode,
      animationsEnabled: false,
    });

    expect(theme.jewelcad.metadata.reducedMotion).toBe(true);
  });

  it("provides immutable accessibility metadata", () => {
    expectDeepFrozen(
      getReducedMotionTheme({
        mode,
      }).jewelcad.accessibility,
    );
  });
});

describe("Transition configuration factory", () => {
  it("provides standard transition configuration", () => {
    const transitions = createThemeTransitions();

    expectNonEmptyObject(transitions.easing);

    expectNonEmptyObject(transitions.duration);

    expect(transitions.duration.standard).toBeGreaterThan(0);
  });

  it("provides zero-duration reduced motion transitions", () => {
    const transitions = createThemeTransitions({
      reducedMotion: true,
    });

    expect(
      Object.values(transitions.duration).every((duration) => duration === 0),
    ).toBe(true);
  });
});

/* =========================================================
 * 21. CSS variable integration
 * ======================================================= */

describe.each(TEST_MODES)("%s CSS variable integration", (mode) => {
  it("generates valid CSS variables", () => {
    expectValidCssVariables(getThemeCssVariables({ mode }));
  });

  it("defines the resolved color scheme", () => {
    expect(
      getThemeCssVariables({
        mode,
      })["--jc-color-scheme"],
    ).toBe(mode);
  });

  it("defines the font scale variable", () => {
    const variables = getThemeCssVariables({
      mode,
      fontScale: 1.5,
    });

    expect(variables["--jc-font-scale"]).toBe("1.5");
  });

  it("defines primary application colors", () => {
    const theme = getTheme({ mode });

    const variables = theme.jewelcad.cssVariables;

    expect(variables["--jc-color-primary-main"]).toBe(
      theme.palette.primary.main,
    );

    expect(variables["--jc-color-background-default"]).toBe(
      theme.palette.background.default,
    );
  });

  it("defines application layout variables", () => {
    const theme = getTheme({ mode });

    const variables = theme.jewelcad.cssVariables;

    const layout = theme.jewelcad.layout;

    expect(variables["--jc-sidebar-width"]).toBe(`${layout.sidebarWidth}px`);

    expect(variables["--jc-header-height"]).toBe(`${layout.headerHeight}px`);

    expect(variables["--jc-footer-height"]).toBe(`${layout.footerHeight}px`);
  });

  it("defines accessible focus variables", () => {
    const theme = getTheme({ mode });

    expect(theme.jewelcad.cssVariables["--jc-focus-color"]).toBe(
      theme.jewelcad.accessibility.focus.color,
    );
  });

  it("integrates all workspace CSS variables", () => {
    const options = normalizeThemeOptions({
      mode,
    });

    const expected = createWorkspaceCssVariables(options);

    const actual = getThemeCssVariables(options);

    for (const [name, value] of Object.entries(expected)) {
      expect(actual[name]).toBe(value);
    }
  });

  it("matches viewport CSS and renderer colors", () => {
    const theme = getTheme({ mode });

    expect(
      theme.jewelcad.cssVariables["--jc-workspace-viewport-background"],
    ).toBe(theme.jewelcad.renderer.background);
  });

  it("preserves CSS variable compatibility aliases", () => {
    expect(createThemeCssVariables({ mode })).toEqual(
      getThemeCssVariables({ mode }),
    );
  });

  it("keeps CSS variables immutable", () => {
    expectDeepFrozen(getThemeCssVariables({ mode }));
  });
});

/* =========================================================
 * 22. Application stacking order
 * ======================================================= */

describe("Application stacking order", () => {
  it("defines consistent Material UI z-index values", () => {
    const theme = getTheme();

    expect(theme.zIndex).toMatchObject(THEME_Z_INDEX);
  });

  it("places drawers above application headers", () => {
    expect(THEME_Z_INDEX.drawer).toBeGreaterThan(THEME_Z_INDEX.appBar);
  });

  it("places modal dialogs above drawers", () => {
    expect(THEME_Z_INDEX.modal).toBeGreaterThan(THEME_Z_INDEX.drawer);
  });

  it("places notifications above modal dialogs", () => {
    expect(THEME_Z_INDEX.snackbar).toBeGreaterThan(THEME_Z_INDEX.modal);
  });

  it("places tooltips above notifications", () => {
    expect(THEME_Z_INDEX.tooltip).toBeGreaterThan(THEME_Z_INDEX.snackbar);
  });

  it("keeps stacking configuration immutable", () => {
    expectDeepFrozen(THEME_Z_INDEX);
  });
});

/* =========================================================
 * 23. Theme cache behavior
 * ======================================================= */

describe("Theme cache behavior", () => {
  it("starts with an empty cache after reset", () => {
    expect(getThemeCacheDiagnostics().size).toBe(0);
  });

  it("returns stable references for identical options", () => {
    const first = getTheme({
      mode: "dark",
      fontScale: 1,
    });

    const second = getTheme({
      mode: "dark",
      fontScale: 1,
    });

    expect(first).toBe(second);
  });

  it("normalizes equivalent options to one cache entry", () => {
    const first = getTheme("light");

    const second = getTheme({
      mode: "light",
    });

    expect(first).toBe(second);

    expect(getThemeCacheDiagnostics().size).toBe(1);
  });

  it("creates independent light and dark cache entries", () => {
    const light = getLightTheme();

    const dark = getDarkTheme();

    expect(light).not.toBe(dark);

    expect(getThemeCacheDiagnostics().size).toBe(2);
  });

  it("separates different font scale configurations", () => {
    const normal = getTheme({
      mode: "dark",
      fontScale: 1,
    });

    const enlarged = getTheme({
      mode: "dark",
      fontScale: 1.5,
    });

    expect(normal).not.toBe(enlarged);
  });

  it("separates high contrast configurations", () => {
    expect(
      getTheme({
        highContrast: false,
      }),
    ).not.toBe(
      getTheme({
        highContrast: true,
      }),
    );
  });

  it("separates reduced motion configurations", () => {
    expect(
      getTheme({
        reducedMotion: false,
      }),
    ).not.toBe(
      getTheme({
        reducedMotion: true,
      }),
    );
  });

  it("separates compact and comfortable configurations", () => {
    expect(
      getTheme({
        density: "compact",
      }),
    ).not.toBe(
      getTheme({
        density: "comfortable",
      }),
    );
  });

  it("separates LTR and RTL configurations", () => {
    expect(
      getTheme({
        direction: "ltr",
      }),
    ).not.toBe(
      getTheme({
        direction: "rtl",
      }),
    );
  });

  it("separates responsive typography preferences", () => {
    expect(
      getTheme({
        responsiveTypography: true,
      }),
    ).not.toBe(
      getTheme({
        responsiveTypography: false,
      }),
    );
  });

  it("separates explicit and system-requested modes", () => {
    const explicit = getTheme({
      mode: "light",
      systemMode: "light",
    });

    const system = getSystemTheme({
      systemMode: "light",
    });

    expect(explicit).not.toBe(system);

    expect(explicit.palette.mode).toBe("light");

    expect(system.palette.mode).toBe("light");
  });

  it("creates fresh instances through the uncached factory", () => {
    const first = createJewelCadTheme({
      mode: "dark",
    });

    const second = createJewelCadTheme({
      mode: "dark",
    });

    expect(first).not.toBe(second);

    expect(getThemeCacheDiagnostics().size).toBe(0);
  });

  it("clears cached theme references", () => {
    const first = getDarkTheme();

    clearThemeCache();

    expect(getThemeCacheDiagnostics().size).toBe(0);

    expect(getDarkTheme()).not.toBe(first);
  });

  it("enforces the maximum cache size", () => {
    for (let index = 0; index < MAXIMUM_THEME_CACHE_ENTRIES + 5; index += 1) {
      getTheme({
        mode: "dark",
        fontScale: 0.85 + index / 100,
        responsiveTypography: false,
      });
    }

    expect(getThemeCacheDiagnostics().size).toBeLessThanOrEqual(
      MAXIMUM_THEME_CACHE_ENTRIES,
    );
  });

  it("evicts the least recently used cache entry", () => {
    const firstOptions = {
      mode: "dark",
      fontScale: 0.85,
      responsiveTypography: false,
    };

    const first = getTheme(firstOptions);

    for (let index = 1; index <= MAXIMUM_THEME_CACHE_ENTRIES; index += 1) {
      getTheme({
        mode: "dark",
        fontScale: 0.85 + index / 100,
        responsiveTypography: false,
      });
    }

    expect(getTheme(firstOptions)).not.toBe(first);
  });

  it("retains recently accessed cache entries", () => {
    const options = {
      mode: "dark",
      fontScale: 0.85,
      responsiveTypography: false,
    };

    const retained = getTheme(options);

    for (let index = 1; index < MAXIMUM_THEME_CACHE_ENTRIES; index += 1) {
      getTheme({
        mode: "dark",
        fontScale: 0.85 + index / 100,
        responsiveTypography: false,
      });
    }

    expect(getTheme(options)).toBe(retained);

    getTheme({
      mode: "light",
      fontScale: 1.99,
      responsiveTypography: false,
    });

    expect(getTheme(options)).toBe(retained);
  });

  it("exposes immutable cache diagnostics", () => {
    const diagnostics = getThemeCacheDiagnostics();

    expect(diagnostics.maximumEntries).toBe(MAXIMUM_THEME_CACHE_ENTRIES);

    expectDeepFrozen(diagnostics);
  });
});

/* =========================================================
 * 24. Immutable configuration
 * ======================================================= */

describe.each(TEST_MODES)("%s immutable configuration", (mode) => {
  it("freezes the complete custom theme extension", () => {
    const theme = getTheme({ mode });

    expectDeepFrozen(theme.jewelcad);
  });

  it("prevents metadata modification", () => {
    const metadata = getThemeMetadata({
      mode,
    });

    expect(() => {
      metadata.mode = "invalid";
    }).toThrow(TypeError);
  });

  it("prevents layout modification", () => {
    const layout = getThemeLayout({
      mode,
    });

    expect(() => {
      layout.sidebarWidth = 999;
    }).toThrow(TypeError);
  });

  it("prevents nested accessibility modification", () => {
    const accessibility = getThemeAccessibility({ mode });

    expect(() => {
      accessibility.focus.width = 0;
    }).toThrow(TypeError);
  });

  it("prevents workspace coordinate modification", () => {
    const workspace = getThemeWorkspace({
      mode,
    });

    expect(() => {
      workspace.coordinateSystem.upAxis = "Y";
    }).toThrow(TypeError);
  });

  it("prevents CSS variable modification", () => {
    const variables = getThemeCssVariables({
      mode,
    });

    expect(() => {
      variables["--jc-font-scale"] = "100";
    }).toThrow(TypeError);
  });

  it("prevents custom elevation modification", () => {
    const elevation = getThemeElevation({
      mode,
    });

    expect(() => {
      elevation.levels.push("none");
    }).toThrow(TypeError);
  });

  it("does not freeze the entire generated MUI theme", () => {
    const theme = getTheme({ mode });

    expect(Object.isFrozen(theme)).toBe(false);
  });
});

/* =========================================================
 * 25. Phase 1 public export compatibility
 * ======================================================= */

describe("Phase 1 public export compatibility", () => {
  it.each(PHASE_ONE_EXPORTS)("preserves the %s public export", async (name) => {
    const module = await import("./index.js");

    expect(name in module, `Missing Phase 1 export: ${name}`).toBe(true);

    expect(module[name]).toBeDefined();
  });

  it("preserves the default Material UI theme export", () => {
    expect(defaultTheme).toBeDefined();

    expect(defaultTheme.palette.mode).toBe(DEFAULT_THEME_MODE);

    expectNonEmptyObject(defaultTheme.jewelcad);
  });

  it("preserves the light theme export", () => {
    expect(lightTheme.palette.mode).toBe("light");
  });

  it("preserves the dark theme export", () => {
    expect(darkTheme.palette.mode).toBe("dark");
  });

  it("preserves theme creation aliases", () => {
    expect(createAppTheme).toBe(createJewelCadTheme);

    expect(createApplicationTheme).toBe(createJewelCadTheme);
  });

  it("preserves cached theme aliases", () => {
    expect(getAppTheme).toBe(getTheme);

    expect(getApplicationTheme).toBe(getTheme);
  });

  it("preserves Phase 1 theme extension fields", () => {
    const extension = getTheme().jewelcad;

    const requiredFields = [
      "metadata",
      "tokens",
      "colors",
      "layout",
      "accessibility",
      "styles",
      "cssVariables",
    ];

    for (const field of requiredFields) {
      expect(
        extension[field],
        `Missing Phase 1 theme field: ${field}`,
      ).toBeDefined();
    }
  });

  it("preserves Phase 1 style categories", () => {
    const styles = getTheme().jewelcad.styles;

    const requiredStyles = [
      "application",
      "dashboard",
      "workspace",
      "scrollbar",
      "keyboardShortcut",
    ];

    for (const name of requiredStyles) {
      expectNonEmptyObject(styles[name]);
    }
  });

  it("preserves the ThemeContext module exports", async () => {
    const context = await import("../contexts/ThemeContext.jsx");

    expect(typeof context.JewelCadThemeProvider).toBe("function");

    expect(typeof context.useThemeContext).toBe("function");

    expect(typeof context.useJewelCadTheme).toBe("function");

    expect(typeof context.useThemeMode).toBe("function");
  });

  it("supports existing theme metadata accessors", () => {
    const theme = getDarkTheme();

    expect(getThemeMetadata(theme)).toBe(theme.jewelcad.metadata);

    expect(getThemeCssVariables(theme)).toBe(theme.jewelcad.cssVariables);
  });

  it("supports existing application style accessors", () => {
    const theme = getLightTheme();

    expect(getApplicationStyles(theme)).toBe(theme.jewelcad.styles.application);

    expect(getDashboardStyles(theme)).toBe(theme.jewelcad.styles.dashboard);

    expect(getWorkspaceStyles(theme)).toBe(theme.jewelcad.styles.workspace);
  });
});

/* =========================================================
 * 26. Public theme service
 * ======================================================= */

describe("Public theme service", () => {
  it("provides theme service metadata", () => {
    expect(themeService.name).toBe(THEME_NAME);

    expect(themeService.version).toBe(THEME_VERSION);
  });

  it("provides theme creation methods", () => {
    expect(themeService.create).toBe(createJewelCadTheme);

    expect(themeService.get).toBe(getTheme);
  });

  it("provides mode-specific methods", () => {
    expect(themeService.getLight).toBe(getLightTheme);

    expect(themeService.getDark).toBe(getDarkTheme);

    expect(themeService.getSystem).toBe(getSystemTheme);
  });

  it("provides accessibility methods", () => {
    expect(themeService.getHighContrast).toBe(getHighContrastTheme);

    expect(themeService.getReducedMotion).toBe(getReducedMotionTheme);

    expect(themeService.getAccessibility).toBe(getThemeAccessibility);
  });

  it("provides workspace methods", () => {
    expect(themeService.getWorkspace).toBe(getThemeWorkspace);

    expect(themeService.getRendererTokens).toBe(getThemeRendererTokens);
  });

  it("provides diagnostic methods", () => {
    expect(themeService.validate).toBe(validateTheme);

    expect(themeService.diagnostics).toBe(getThemeDiagnostics);

    expect(themeService.runSelfChecks).toBe(runThemeSelfChecks);
  });

  it("provides cache management methods", () => {
    expect(themeService.clearCache).toBe(clearThemeCache);

    expect(themeService.getCacheDiagnostics).toBe(getThemeCacheDiagnostics);
  });

  it("keeps the service immutable", () => {
    expect(Object.isFrozen(themeService)).toBe(true);
  });
});

/* =========================================================
 * 27. Theme validation
 * ======================================================= */

const VALIDATION_CONFIGURATIONS = [
  {
    name: "Light mode",
    options: {
      mode: "light",
    },
  },

  {
    name: "Dark mode",
    options: {
      mode: "dark",
    },
  },

  {
    name: "Light high contrast",
    options: {
      mode: "light",
      highContrast: true,
    },
  },

  {
    name: "Dark high contrast",
    options: {
      mode: "dark",
      highContrast: true,
    },
  },

  {
    name: "Reduced motion",
    options: {
      mode: "dark",
      reducedMotion: true,
    },
  },

  {
    name: "Maximum font scale",
    options: {
      mode: "light",
      fontScale: 2,
    },
  },

  {
    name: "Minimum font scale",
    options: {
      mode: "dark",
      fontScale: 0.85,
    },
  },

  {
    name: "Compact density",
    options: {
      mode: "dark",
      density: "compact",
    },
  },

  {
    name: "Forced colors",
    options: {
      mode: "light",
      forcedColors: true,
    },
  },

  {
    name: "System light mode",
    options: {
      mode: "system",
      systemMode: "light",
    },
  },

  {
    name: "System dark mode",
    options: {
      mode: "system",
      systemMode: "dark",
    },
  },

  {
    name: "RTL direction",
    options: {
      mode: "dark",
      direction: "rtl",
    },
  },

  {
    name: "Disabled responsive typography",
    options: {
      mode: "light",
      responsiveTypography: false,
    },
  },

  {
    name: "Combined accessibility configuration",
    options: {
      mode: "dark",
      highContrast: true,
      reducedMotion: true,
      fontScale: 2,
      density: "compact",
    },
  },
];

describe("Theme validation", () => {
  it.each(VALIDATION_CONFIGURATIONS)("validates $name", ({ options }) => {
    const result = validateTheme(options);

    expect(result.valid, JSON.stringify(result.errors)).toBe(true);

    expect(result.errors).toEqual([]);

    expect(result.warnings).toBeInstanceOf(Array);

    expect(result.integration).toBeDefined();
  });

  it("detects invalid shadow configuration", () => {
    const theme = createJewelCadTheme({
      mode: "dark",
    });

    theme.shadows = ["none"];

    const result = validateTheme(theme);

    expect(result.valid).toBe(false);

    expect(result.errors).toContain("Invalid MUI shadow configuration.");
  });

  it("detects missing component overrides", () => {
    const theme = createJewelCadTheme({
      mode: "dark",
    });

    const { MuiButton: _removed, ...components } = theme.components;

    theme.components = components;

    const result = validateTheme(theme);

    expect(result.valid).toBe(false);

    expect(result.errors.some((error) => error.includes("MuiButton"))).toBe(
      true,
    );
  });

  it("detects mismatched workspace and application modes", () => {
    const theme = createJewelCadTheme({
      mode: "dark",
    });

    theme.palette.mode = "light";

    const result = validateTheme(theme);

    expect(result.valid).toBe(false);

    expect(result.errors).toContain(
      "Application and workspace theme modes differ.",
    );
  });

  it("detects nonzero reduced motion transitions", () => {
    const theme = createJewelCadTheme({
      mode: "dark",
      reducedMotion: true,
    });

    theme.transitions.duration.standard = 250;

    const result = validateTheme(theme);

    expect(result.valid).toBe(false);

    expect(result.errors).toContain(
      "Reduced motion transition durations must be zero.",
    );
  });

  it("detects decorative shadows in high contrast mode", () => {
    const theme = createJewelCadTheme({
      mode: "dark",
      highContrast: true,
    });

    theme.shadows = [...theme.shadows];

    theme.shadows[1] = "0 1px 3px rgba(0, 0, 0, 0.25)";

    const result = validateTheme(theme);

    expect(result.valid).toBe(false);

    expect(result.errors).toContain(
      "Decorative elevation must be disabled in high contrast mode.",
    );
  });

  it("returns immutable validation results", () => {
    expectDeepFrozen(
      validateTheme({
        mode: "dark",
      }),
    );
  });

  it("does not claim browser rendering verification", () => {
    expect(validateTheme().browserRenderingVerified).toBe(false);
  });

  it("does not claim native CAD verification", () => {
    expect(validateTheme().nativeCadVerified).toBe(false);
  });

  it("does not claim accessibility certification", () => {
    expect(validateTheme().accessibilityCertified).toBe(false);
  });
});

/* =========================================================
 * 28. Theme diagnostics
 * ======================================================= */

describe.each(TEST_MODES)("%s theme diagnostics", (mode) => {
  it("provides complete diagnostic information", () => {
    const diagnostics = getThemeDiagnostics({
      mode,
    });

    expect(diagnostics.paletteMode).toBe(mode);

    expect(diagnostics.shadowCount).toBe(25);

    expect(diagnostics.componentCount).toBeGreaterThanOrEqual(
      REQUIRED_COMPONENTS.length,
    );

    expect(diagnostics.workspaceStyleCount).toBeGreaterThan(0);

    expect(diagnostics.cssVariableCount).toBeGreaterThan(0);
  });

  it("includes breakpoint diagnostics", () => {
    const diagnostics = getThemeDiagnostics({
      mode,
    });

    expect(diagnostics.breakpointValues).toEqual(
      createThemeBreakpoints().values,
    );
  });

  it("includes integration diagnostics", () => {
    const diagnostics = getThemeDiagnostics({
      mode,
    });

    expect(diagnostics.integration).toEqual(getThemeIntegrationStatus());
  });

  it("includes validation diagnostics", () => {
    const diagnostics = getThemeDiagnostics({
      mode,
    });

    expect(
      diagnostics.validation.valid,
      JSON.stringify(diagnostics.validation.errors),
    ).toBe(true);
  });

  it("does not fabricate verification results", () => {
    const diagnostics = getThemeDiagnostics({
      mode,
    });

    expect(diagnostics).toMatchObject({
      browserRenderingVerified: false,
      nativeCadVerified: false,
      accessibilityCertified: false,
      manufacturingCertified: false,
    });
  });

  it("keeps diagnostic results immutable", () => {
    expectDeepFrozen(getThemeDiagnostics({ mode }));
  });
});

/* =========================================================
 * 29. Centralized theme self-checks
 * ======================================================= */

describe("Centralized theme self-checks", () => {
  it("executes all registered theme self-checks", () => {
    const result = runThemeSelfChecks();

    expect(result.total).toBeGreaterThan(0);

    expect(result.checks).toHaveLength(result.total);

    expect(result.passedCount + result.failedCount).toBe(result.total);
  });

  it("requires all theme self-checks to pass", () => {
    const result = runThemeSelfChecks();

    const failures = result.checks.filter((check) => !check.passed);

    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);

    expect(result.passed).toBe(true);

    expect(result.failedCount).toBe(0);

    expect(result.passedCount).toBe(result.total);
  });

  it("provides descriptive self-check names", () => {
    const result = runThemeSelfChecks();

    for (const check of result.checks) {
      expect(typeof check.name).toBe("string");

      expect(check.name.length).toBeGreaterThan(0);

      expect(typeof check.passed).toBe("boolean");
    }
  });

  it("provides unique self-check names", () => {
    const result = runThemeSelfChecks();

    const names = result.checks.map((check) => check.name);

    expect(new Set(names).size).toBe(names.length);
  });

  it("keeps self-check results immutable", () => {
    expectDeepFrozen(runThemeSelfChecks());
  });
});

/* =========================================================
 * 30. Final theme regression checks
 * ======================================================= */

describe("Centralized theme regression checks", () => {
  it("preserves independent theme configurations", () => {
    const light = getTheme({
      mode: "light",
      fontScale: 1,
    });

    const dark = getTheme({
      mode: "dark",
      fontScale: 1.5,
      reducedMotion: true,
      highContrast: true,
    });

    expect(light.palette.mode).toBe("light");

    expect(dark.palette.mode).toBe("dark");

    expect(light.jewelcad.metadata.fontScale).toBe(1);

    expect(dark.jewelcad.metadata.fontScale).toBe(1.5);

    expect(light.jewelcad.metadata.highContrast).toBe(false);

    expect(dark.jewelcad.metadata.highContrast).toBe(true);
  });

  it("does not modify existing themes when creating new configurations", () => {
    const original = getDarkTheme();

    const originalBackground = original.palette.background.default;

    const originalMetadata = original.jewelcad.metadata;

    getHighContrastTheme({
      mode: "light",
    });

    getReducedMotionTheme({
      mode: "dark",
    });

    getCompactTheme({
      mode: "light",
    });

    expect(original.palette.background.default).toBe(originalBackground);

    expect(original.jewelcad.metadata).toBe(originalMetadata);

    expect(original.jewelcad.metadata.highContrast).toBe(false);
  });

  it("preserves CAD coordinate conventions across all configurations", () => {
    for (const configuration of VALIDATION_CONFIGURATIONS) {
      const renderer = getThemeRendererTokens(configuration.options);

      expect(renderer.coordinateSystem.upAxis).toBe("Z");

      expect(renderer.coordinateSystem.groundPlane).toBe("XY");
    }
  });

  it("preserves workspace and application mode synchronization", () => {
    for (const configuration of VALIDATION_CONFIGURATIONS) {
      const theme = getTheme(configuration.options);

      expect(theme.jewelcad.workspace.metadata.mode).toBe(theme.palette.mode);
    }
  });

  it("preserves required Phase 1 theme accessors", () => {
    const theme = getDarkTheme();

    const accessors = [
      getThemeMetadata,
      getThemeTokens,
      getThemeColors,
      getThemeLayout,
      getThemeAccessibility,
      getThemeCssVariables,
      getThemeTypography,
      getThemeComponents,
      getThemeElevation,
      getThemeIcons,
      getThemeWorkspace,
      getThemeRendererTokens,
      getApplicationStyles,
      getDashboardStyles,
      getWorkspaceStyles,
      getScrollbarStyles,
      getKeyboardShortcutStyles,
    ];

    for (const accessor of accessors) {
      expectNonEmptyObject(accessor(theme));
    }
  });

  it("preserves unverified native CAD and manufacturing status", () => {
    const theme = getTheme({
      mode: "dark",
    });

    expect(theme.jewelcad.metadata).toMatchObject({
      nativeCadVerified: false,
      manufacturingCertified: false,
      accessibilityCertified: false,
    });
  });

  it("validates the complete centralized design system", () => {
    const results = VALIDATION_CONFIGURATIONS.map(({ name, options }) => ({
      name,
      ...validateTheme(options),
    }));

    const failures = results
      .filter((result) => !result.valid)
      .map((result) => ({
        name: result.name,
        errors: result.errors,
      }));

    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  });
});

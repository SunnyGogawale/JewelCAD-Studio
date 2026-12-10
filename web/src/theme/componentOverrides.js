// web/src/theme/componentOverrides.js

import { alpha } from "@mui/material/styles";

import {
  getDesignTokens,
  deepFreeze,
  DEFAULT_THEME_MODE,
} from "./designTokens.js";

import {
  createTypographyComponentOptions,
  getTypographyConfiguration,
  normalizeTypographyDensity,
} from "./typography.js";

/**
 * JewelCAD Studio
 * Phase 2 — Step 2.1.3
 *
 * Centralized Material UI component overrides.
 *
 * Integration boundaries:
 * - Existing Phase 1 theme and business logic remain unchanged.
 * - Component overrides are activated when integrated into
 *   the centralized theme factory.
 * - Semantic colors use existing design tokens with MUI
 *   palette fallbacks.
 * - Compact workspace controls retain accessible focus states.
 * - Existing designTokens.js exports must be verified locally.
 * - Source code, browser rendering and accessibility checks
 *   have not been executed against the local application.
 */

/* =========================================================
 * Component override metadata
 * ======================================================= */

export const COMPONENT_OVERRIDES_VERSION = "2.0.0";

export const COMPONENT_OVERRIDES_NAME =
  "JewelCAD Studio Component Design System";

export const COMPONENT_DENSITIES = deepFreeze({
  COMPACT: "compact",
  STANDARD: "standard",
  COMFORTABLE: "comfortable",
});

export const DEFAULT_COMPONENT_DENSITY = COMPONENT_DENSITIES.STANDARD;

/* =========================================================
 * Component density tokens
 * ======================================================= */

export const COMPONENT_DENSITY_TOKENS = deepFreeze({
  compact: {
    buttonHeight: 32,
    iconButtonSize: 32,
    inputHeight: 36,
    menuItemHeight: 36,
    tabHeight: 36,
    tableCellPaddingY: 6,
    tableCellPaddingX: 10,
    cardPadding: 12,
    dialogPadding: 16,
    chipHeight: 24,
    controlPadding: 6,
  },

  standard: {
    buttonHeight: 40,
    iconButtonSize: 40,
    inputHeight: 44,
    menuItemHeight: 44,
    tabHeight: 44,
    tableCellPaddingY: 10,
    tableCellPaddingX: 16,
    cardPadding: 20,
    dialogPadding: 24,
    chipHeight: 28,
    controlPadding: 9,
  },

  comfortable: {
    buttonHeight: 48,
    iconButtonSize: 48,
    inputHeight: 52,
    menuItemHeight: 48,
    tabHeight: 48,
    tableCellPaddingY: 14,
    tableCellPaddingX: 20,
    cardPadding: 24,
    dialogPadding: 28,
    chipHeight: 32,
    controlPadding: 12,
  },
});

/* =========================================================
 * Component shape tokens
 * ======================================================= */

export const COMPONENT_SHAPE_TOKENS = deepFreeze({
  button: 8,
  iconButton: 8,
  input: 8,
  card: 12,
  paper: 10,
  dialog: 16,
  drawer: 0,
  menu: 10,
  tooltip: 6,
  chip: 6,
  alert: 8,
  snackbar: 10,
  accordion: 10,
  skeleton: 6,
  progress: 4,
  workspaceControl: 6,
});

/* =========================================================
 * Component motion tokens
 * ======================================================= */

export const COMPONENT_MOTION_TOKENS = deepFreeze({
  fastest: 100,
  fast: 150,
  standard: 200,
  slow: 300,

  easing: {
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    enter: "cubic-bezier(0, 0, 0.2, 1)",
    exit: "cubic-bezier(0.4, 0, 1, 1)",
  },
});

/* =========================================================
 * Accessibility tokens
 * ======================================================= */

export const COMPONENT_ACCESSIBILITY_TOKENS = deepFreeze({
  minimumTargetSize: 24,
  preferredTargetSize: 44,
  touchTargetSize: 44,
  focusRingWidth: 2,
  highContrastFocusRingWidth: 3,
  focusRingOffset: 2,
  minimumInputFontSize: 16,
  preserveKeyboardFocus: true,
  respectReducedMotion: true,
  respectForcedColors: true,
  accessibilityCertified: false,
});

/* =========================================================
 * Supported components
 * ======================================================= */

export const SUPPORTED_COMPONENTS = deepFreeze([
  "MuiCssBaseline",
  "MuiTypography",
  "MuiButtonBase",
  "MuiButton",
  "MuiIconButton",
  "MuiToggleButton",
  "MuiToggleButtonGroup",
  "MuiPaper",
  "MuiCard",
  "MuiCardHeader",
  "MuiCardContent",
  "MuiCardActions",
  "MuiDivider",
  "MuiTextField",
  "MuiInputBase",
  "MuiInput",
  "MuiOutlinedInput",
  "MuiFilledInput",
  "MuiInputLabel",
  "MuiFormLabel",
  "MuiFormHelperText",
  "MuiSelect",
  "MuiAutocomplete",
  "MuiCheckbox",
  "MuiRadio",
  "MuiSwitch",
  "MuiFormControlLabel",
  "MuiSlider",
  "MuiTabs",
  "MuiTab",
  "MuiTableContainer",
  "MuiTable",
  "MuiTableHead",
  "MuiTableRow",
  "MuiTableCell",
  "MuiTablePagination",
  "MuiTableSortLabel",
  "MuiDialog",
  "MuiDialogTitle",
  "MuiDialogContent",
  "MuiDialogContentText",
  "MuiDialogActions",
  "MuiDrawer",
  "MuiBackdrop",
  "MuiMenu",
  "MuiMenuItem",
  "MuiList",
  "MuiListItemButton",
  "MuiListItemIcon",
  "MuiListItemText",
  "MuiPopover",
  "MuiTooltip",
  "MuiChip",
  "MuiBadge",
  "MuiAlert",
  "MuiAlertTitle",
  "MuiSnackbar",
  "MuiSnackbarContent",
  "MuiAccordion",
  "MuiAccordionSummary",
  "MuiAccordionDetails",
  "MuiSkeleton",
  "MuiCircularProgress",
  "MuiLinearProgress",
  "MuiAppBar",
  "MuiToolbar",
  "MuiBreadcrumbs",
  "MuiLink",
  "MuiAvatar",
]);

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

function normalizeBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

function normalizePositiveNumber(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}

function mergeObjects(base = {}, overrides = {}) {
  const result = { ...base };

  for (const [key, value] of Object.entries(overrides)) {
    if (key === "__proto__" || key === "prototype" || key === "constructor") {
      continue;
    }

    if (isPlainObject(result[key]) && isPlainObject(value)) {
      result[key] = mergeObjects(result[key], value);
    } else {
      result[key] = value;
    }
  }

  return result;
}

function resolveColor(value, fallback) {
  return typeof value === "string" && value.trim().length > 0
    ? value
    : fallback;
}

function transparentColor(color, opacity, fallback) {
  try {
    return alpha(color, opacity);
  } catch {
    return alpha(fallback, opacity);
  }
}

/* =========================================================
 * Configuration normalization
 * ======================================================= */

export function normalizeComponentOverrideOptions(options = {}) {
  if (!isPlainObject(options)) {
    throw new TypeError("Component override options must be an object.");
  }

  const typography = getTypographyConfiguration({
    mode: options.mode ?? DEFAULT_THEME_MODE,

    systemMode: options.systemMode,

    fontScale: options.fontScale,

    density: options.density,

    highContrast: options.highContrast,

    reducedMotion: options.reducedMotion,

    direction: options.direction,

    responsive: options.responsive,
  });

  const metadata = typography.metadata;

  const density = normalizeTypographyDensity(options.density);

  const designTokens = getDesignTokens({
    mode: metadata.mode,

    systemMode: metadata.resolvedMode,

    fontScale: metadata.fontScale,

    highContrast: metadata.highContrast,

    reducedMotion: metadata.reducedMotion,

    direction: metadata.direction,
  });

  return deepFreeze({
    mode: metadata.mode,

    resolvedMode: metadata.resolvedMode,

    fontScale: metadata.fontScale,

    highContrast: metadata.highContrast,

    reducedMotion: metadata.reducedMotion,

    direction: metadata.direction,

    responsive: metadata.responsive,

    density,

    densityTokens: COMPONENT_DENSITY_TOKENS[density],

    enableRipple: normalizeBoolean(options.enableRipple, true),

    enableElevation: normalizeBoolean(options.enableElevation, true),

    enableWorkspaceOverrides: normalizeBoolean(
      options.enableWorkspaceOverrides,
      true,
    ),

    enableTouchTargets: normalizeBoolean(options.enableTouchTargets, true),

    designTokens,

    typography,
  });
}

/* =========================================================
 * Semantic component colors
 * ======================================================= */

export function resolveComponentColors(theme, designTokens) {
  const palette = theme.palette;

  const colors = designTokens?.colors ?? {};

  const dark = palette.mode === "dark";

  const fallbackPrimary = dark ? "#2DD4BF" : "#0F766E";

  const primary = resolveColor(palette.primary.main, fallbackPrimary);

  return {
    dark,

    primary,

    primaryContrast: palette.primary.contrastText,

    secondary: palette.secondary.main,

    background: palette.background.default,

    surface: palette.background.paper,

    elevatedSurface: resolveColor(
      colors.surface?.elevated,
      palette.background.paper,
    ),

    textPrimary: palette.text.primary,

    textSecondary: palette.text.secondary,

    textDisabled: palette.text.disabled,

    border: resolveColor(colors.border?.default, palette.divider),

    strongBorder: resolveColor(colors.border?.strong, palette.text.secondary),

    divider: palette.divider,

    hover: palette.action.hover,

    selected: palette.action.selected,

    disabled: palette.action.disabled,

    disabledBackground: palette.action.disabledBackground,

    focus: resolveColor(colors.interaction?.focusRing, primary),

    primaryHover: transparentColor(
      primary,
      dark ? 0.12 : 0.08,
      fallbackPrimary,
    ),

    primarySelected: transparentColor(
      primary,
      dark ? 0.2 : 0.12,
      fallbackPrimary,
    ),

    error: palette.error.main,

    warning: palette.warning.main,

    success: palette.success.main,

    info: palette.info.main,

    workspace: {
      surface: resolveColor(
        colors.workspace?.panel?.background,
        palette.background.paper,
      ),

      border: resolveColor(colors.workspace?.panel?.border, palette.divider),

      toolbar: resolveColor(
        colors.workspace?.toolbar?.background,
        palette.background.paper,
      ),
    },
  };
}

/* =========================================================
 * Shared style utilities
 * ======================================================= */

export function createFocusRingStyles(theme, options) {
  const colors = resolveComponentColors(theme, options.designTokens);

  const width = options.highContrast
    ? COMPONENT_ACCESSIBILITY_TOKENS.highContrastFocusRingWidth
    : COMPONENT_ACCESSIBILITY_TOKENS.focusRingWidth;

  return {
    outline: `${width}px solid ${colors.focus}`,

    outlineOffset: COMPONENT_ACCESSIBILITY_TOKENS.focusRingOffset,

    "@media (forced-colors: active)": {
      outline: `${width}px solid Highlight`,
    },
  };
}

export function createFocusVisibleStyles(theme, options) {
  const ring = createFocusRingStyles(theme, options);

  return {
    "&:focus-visible, &.Mui-focusVisible": ring,
  };
}

export function createTransitionStyles(
  options,
  properties = ["background-color", "border-color", "color", "box-shadow"],
) {
  const duration = options.reducedMotion ? 0 : COMPONENT_MOTION_TOKENS.fast;

  return {
    transition: properties
      .map(
        (property) =>
          `${property} ${duration}ms ${COMPONENT_MOTION_TOKENS.easing.standard}`,
      )
      .join(", "),

    "@media (prefers-reduced-motion: reduce)": {
      transition: "none",
      animationDuration: "0.01ms",
      animationIterationCount: 1,
    },
  };
}

export function createTouchTargetStyles(
  options,
  size = COMPONENT_ACCESSIBILITY_TOKENS.touchTargetSize,
) {
  if (!options.enableTouchTargets) {
    return {};
  }

  return {
    "@media (pointer: coarse)": {
      minHeight: size,
      minWidth: size,
    },
  };
}

function getShadow(theme, options, elevation = 1) {
  if (!options.enableElevation) {
    return "none";
  }

  return theme.shadows?.[elevation] ?? "none";
}

/* =========================================================
 * Global baseline overrides
 * ======================================================= */

function createBaselineOverrides(options) {
  return {
    MuiCssBaseline: {
      styleOverrides: (parameters) => {
        const theme = parameters?.theme ?? parameters;

        const colors = resolveComponentColors(theme, options.designTokens);

        return {
          "*, *::before, *::after": {
            boxSizing: "border-box",
          },

          body: {
            margin: 0,

            backgroundColor: colors.background,

            color: colors.textPrimary,
          },

          "::selection": {
            backgroundColor: colors.primarySelected,

            color: colors.textPrimary,
          },

          "a:focus-visible, button:focus-visible": {
            ...createFocusRingStyles(theme, options),
          },

          "input, textarea, select, button": {
            fontFamily: "inherit",
          },

          "[data-cad-workspace]": {
            minWidth: 0,
            minHeight: 0,
          },

          "@media (forced-colors: active)": {
            ":focus-visible": {
              outline: "2px solid Highlight",
              outlineOffset: 2,
            },
          },

          "@media (prefers-reduced-motion: reduce)": {
            html: {
              scrollBehavior: "auto",
            },
          },
        };
      },
    },
  };
}

/* =========================================================
 * Buttons and interactive controls
 * ======================================================= */

function createButtonOverrides(options) {
  const density = options.densityTokens;

  return {
    MuiButtonBase: {
      defaultProps: {
        disableRipple: !options.enableRipple || options.reducedMotion,
      },

      styleOverrides: {
        root: ({ theme }) => ({
          ...createFocusVisibleStyles(theme, options),

          ...createTransitionStyles(options),

          "&.Mui-disabled": {
            cursor: "default",
          },
        }),
      },
    },

    MuiButton: {
      defaultProps: {
        disableElevation: true,
        size: "medium",
      },

      styleOverrides: {
        root: ({ theme }) => {
          const colors = resolveComponentColors(theme, options.designTokens);

          return {
            borderRadius: COMPONENT_SHAPE_TOKENS.button,

            minHeight: density.buttonHeight,

            minWidth: 64,

            paddingInline: 16,

            fontWeight: 600,

            textTransform: "none",

            whiteSpace: "normal",

            overflowWrap: "anywhere",

            ...createFocusVisibleStyles(theme, options),

            ...createTransitionStyles(options),

            ...createTouchTargetStyles(options),

            "&.Mui-disabled": {
              color: colors.textDisabled,
            },

            "&.MuiButton-contained.Mui-disabled": {
              backgroundColor: colors.disabledBackground,
            },
          };
        },

        contained: ({ theme }) => ({
          boxShadow: "none",

          "&:hover": {
            boxShadow: getShadow(theme, options, 2),
          },

          "&:active": {
            boxShadow: "none",
          },
        }),

        outlined: {
          borderWidth: 1,

          "&:hover": {
            borderWidth: 1,
          },
        },

        text: {
          paddingInline: 12,
        },

        sizeSmall: {
          minHeight: 32,

          paddingInline: 10,

          ...createTouchTargetStyles(options),
        },

        sizeLarge: {
          minHeight: 48,

          paddingInline: 22,
        },

        startIcon: {
          marginInlineStart: -2,

          marginInlineEnd: 8,
        },

        endIcon: {
          marginInlineStart: 8,

          marginInlineEnd: -2,
        },
      },
    },

    MuiIconButton: {
      defaultProps: {
        size: "medium",
      },

      styleOverrides: {
        root: ({ theme }) => {
          const colors = resolveComponentColors(theme, options.designTokens);

          return {
            minWidth: density.iconButtonSize,

            minHeight: density.iconButtonSize,

            borderRadius: COMPONENT_SHAPE_TOKENS.iconButton,

            ...createFocusVisibleStyles(theme, options),

            ...createTransitionStyles(options),

            ...createTouchTargetStyles(options),

            "&:hover": {
              backgroundColor: colors.hover,
            },

            '&[aria-pressed="true"]': {
              color: colors.primary,

              backgroundColor: colors.primarySelected,
            },
          };
        },

        sizeSmall: {
          minWidth: 28,

          minHeight: 28,

          padding: 4,

          ...createTouchTargetStyles(options),
        },

        sizeLarge: {
          minWidth: 48,

          minHeight: 48,
        },
      },
    },

    MuiToggleButton: {
      styleOverrides: {
        root: ({ theme }) => {
          const colors = resolveComponentColors(theme, options.designTokens);

          return {
            minHeight: density.buttonHeight,

            minWidth: 32,

            padding: "6px 12px",

            borderColor: colors.border,

            borderRadius: COMPONENT_SHAPE_TOKENS.button,

            textTransform: "none",

            ...createFocusVisibleStyles(theme, options),

            ...createTouchTargetStyles(options),

            ...createTransitionStyles(options),

            "&.Mui-selected": {
              color: colors.primary,

              backgroundColor: colors.primarySelected,

              "&:hover": {
                backgroundColor: colors.primarySelected,
              },
            },
          };
        },
      },
    },

    MuiToggleButtonGroup: {
      styleOverrides: {
        root: {
          flexWrap: "wrap",
        },

        grouped: {
          "&.Mui-focusVisible": {
            position: "relative",
            zIndex: 1,
          },
        },
      },
    },
  };
}

/* =========================================================
 * Paper, cards and surfaces
 * ======================================================= */

function createSurfaceOverrides(options) {
  const density = options.densityTokens;

  return {
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },

      styleOverrides: {
        root: {
          backgroundImage: "none",

          borderRadius: COMPONENT_SHAPE_TOKENS.paper,
        },

        outlined: ({ theme }) => ({
          borderColor: resolveComponentColors(theme, options.designTokens)
            .border,
        }),
      },
    },

    MuiCard: {
      defaultProps: {
        variant: "outlined",
      },

      styleOverrides: {
        root: ({ theme }) => ({
          minWidth: 0,

          borderRadius: COMPONENT_SHAPE_TOKENS.card,

          borderColor: resolveComponentColors(theme, options.designTokens)
            .border,

          backgroundImage: "none",

          boxShadow: "none",

          ...createTransitionStyles(options),
        }),
      },
    },

    MuiCardHeader: {
      styleOverrides: {
        root: {
          padding: density.cardPadding,

          alignItems: "flex-start",
        },

        content: {
          minWidth: 0,
        },

        action: {
          alignSelf: "center",

          margin: 0,
        },
      },
    },

    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: density.cardPadding,

          minWidth: 0,

          "&:last-child": {
            paddingBottom: density.cardPadding,
          },
        },
      },
    },

    MuiCardActions: {
      styleOverrides: {
        root: {
          padding: density.cardPadding,

          paddingTop: 0,

          flexWrap: "wrap",

          gap: 8,
        },
      },
    },

    MuiDivider: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.palette.divider,
        }),
      },
    },
  };
}

/* =========================================================
 * Input and form controls
 * ======================================================= */

function createInputOverrides(options) {
  const density = options.densityTokens;

  return {
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        size: "medium",
      },
    },

    MuiInputBase: {
      styleOverrides: {
        root: {
          minWidth: 0,
        },

        input: {
          fontVariantNumeric: "tabular-nums",

          "&::placeholder": {
            opacity: 0.75,
          },
        },
      },
    },

    MuiInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          "&:focus-within": {
            ...createFocusRingStyles(theme, options),
          },
        }),
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => {
          const colors = resolveComponentColors(theme, options.designTokens);

          return {
            minHeight: density.inputHeight,

            borderRadius: COMPONENT_SHAPE_TOKENS.input,

            backgroundColor: colors.surface,

            ...createTransitionStyles(options),

            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: colors.border,
            },

            "&:hover:not(.Mui-disabled):not(.Mui-error) .MuiOutlinedInput-notchedOutline":
              {
                borderColor: colors.strongBorder,
              },

            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: colors.primary,

              borderWidth: 2,
            },

            "&.Mui-error .MuiOutlinedInput-notchedOutline": {
              borderColor: colors.error,
            },

            "&.Mui-disabled": {
              backgroundColor: colors.disabledBackground,
            },

            "&.Mui-disabled .MuiOutlinedInput-notchedOutline": {
              borderColor: colors.border,
            },

            "&:has(input:focus-visible), &:has(textarea:focus-visible)": {
              ...createFocusRingStyles(theme, options),
            },
          };
        },

        input: {
          padding: "10px 12px",

          minWidth: 0,

          "&.MuiInputBase-inputSizeSmall": {
            padding: "8px 10px",
          },
        },

        multiline: {
          padding: "10px 12px",

          alignItems: "flex-start",

          "& textarea": {
            padding: 0,

            lineHeight: 1.5,
          },
        },

        notchedOutline: {
          borderWidth: 1,
        },
      },
    },

    MuiFilledInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          minHeight: density.inputHeight,

          borderTopLeftRadius: COMPONENT_SHAPE_TOKENS.input,

          borderTopRightRadius: COMPONENT_SHAPE_TOKENS.input,

          backgroundColor: theme.palette.action.hover,

          "&:focus-within": {
            ...createFocusRingStyles(theme, options),
          },
        }),
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontWeight: 500,

          "&.Mui-required .MuiInputLabel-asterisk": {
            color: "inherit",
          },
        },
      },
    },

    MuiFormLabel: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
      },
    },

    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginInline: 0,

          marginTop: 6,

          lineHeight: 1.5,

          overflowWrap: "anywhere",
        },
      },
    },
  };
}

/* =========================================================
 * Select and autocomplete
 * ======================================================= */

function createSelectionOverrides(options) {
  const density = options.densityTokens;

  return {
    MuiSelect: {
      styleOverrides: {
        select: ({ theme }) => ({
          display: "flex",

          alignItems: "center",

          minHeight: "1.5em",

          paddingBlock: 10,

          "&:focus-visible": {
            ...createFocusRingStyles(theme, options),
          },
        }),

        icon: ({ theme }) => ({
          color: theme.palette.text.secondary,
        }),
      },
    },

    MuiAutocomplete: {
      defaultProps: {
        size: "medium",
      },

      styleOverrides: {
        root: {
          minWidth: 0,
        },

        inputRoot: {
          minHeight: density.inputHeight,

          flexWrap: "wrap",
        },

        paper: ({ theme }) => ({
          marginBlock: 6,

          border: `1px solid ${theme.palette.divider}`,

          borderRadius: COMPONENT_SHAPE_TOKENS.menu,

          boxShadow: getShadow(theme, options, 6),
        }),

        listbox: {
          padding: 6,

          maxHeight: "min(320px, 45vh)",

          overscrollBehavior: "contain",
        },

        option: ({ theme }) => {
          const colors = resolveComponentColors(theme, options.designTokens);

          return {
            minHeight: density.menuItemHeight,

            borderRadius: 6,

            padding: "8px 10px",

            overflowWrap: "anywhere",

            ...createTouchTargetStyles(options),

            "&.Mui-focused": {
              backgroundColor: colors.hover,
            },

            "&.Mui-focusVisible": {
              ...createFocusRingStyles(theme, options),

              outlineOffset: -2,
            },

            '&[aria-selected="true"]': {
              backgroundColor: colors.primarySelected,
            },
          };
        },

        noOptions: {
          padding: 16,
        },

        loading: {
          padding: 16,
        },
      },
    },
  };
}

/* =========================================================
 * Checkbox, radio, switch and slider
 * ======================================================= */

function createControlOverrides(options) {
  const density = options.densityTokens;

  const controlRoot = ({ theme }) => ({
    padding: density.controlPadding,

    borderRadius: 8,

    ...createFocusVisibleStyles(theme, options),

    ...createTouchTargetStyles(options),

    ...createTransitionStyles(options),
  });

  return {
    MuiCheckbox: {
      defaultProps: {
        color: "primary",
      },

      styleOverrides: {
        root: controlRoot,
      },
    },

    MuiRadio: {
      defaultProps: {
        color: "primary",
      },

      styleOverrides: {
        root: controlRoot,
      },
    },

    MuiSwitch: {
      defaultProps: {
        color: "primary",
      },

      styleOverrides: {
        root: {
          flexShrink: 0,

          "@media (pointer: coarse)": {
            minHeight: 44,
          },
        },

        switchBase: ({ theme }) => ({
          ...createFocusVisibleStyles(theme, options),

          "&.Mui-checked + .MuiSwitch-track": {
            opacity: 1,
          },
        }),

        thumb: {
          boxShadow: "none",
        },

        track: {
          borderRadius: 12,

          opacity: 0.55,
        },
      },
    },

    MuiFormControlLabel: {
      styleOverrides: {
        root: {
          minWidth: 0,

          marginInlineStart: -8,

          marginInlineEnd: 12,
        },

        label: {
          overflowWrap: "anywhere",
        },
      },
    },

    MuiSlider: {
      styleOverrides: {
        root: {
          ...createTouchTargetStyles(options),

          ...createTransitionStyles(options),
        },

        thumb: ({ theme }) => ({
          "&.Mui-focusVisible": {
            ...createFocusRingStyles(theme, options),
          },
        }),

        valueLabel: {
          borderRadius: 6,

          fontVariantNumeric: "tabular-nums",
        },

        rail: {
          opacity: 0.25,
        },
      },
    },
  };
}

/* =========================================================
 * Tabs
 * ======================================================= */

function createTabOverrides(options) {
  const density = options.densityTokens;

  return {
    MuiTabs: {
      defaultProps: {
        variant: "scrollable",

        scrollButtons: "auto",

        allowScrollButtonsMobile: true,
      },

      styleOverrides: {
        root: {
          minHeight: density.tabHeight,

          minWidth: 0,
        },

        indicator: {
          height: 3,

          borderRadius: "3px 3px 0 0",

          ...createTransitionStyles(options, [
            "left",
            "width",
            "background-color",
          ]),
        },

        scrollButtons: {
          width: 36,

          ...createTouchTargetStyles(options),
        },
      },
    },

    MuiTab: {
      styleOverrides: {
        root: ({ theme }) => {
          const colors = resolveComponentColors(theme, options.designTokens);

          return {
            minHeight: density.tabHeight,

            minWidth: 64,

            padding: "10px 16px",

            fontWeight: 500,

            textTransform: "none",

            ...createFocusVisibleStyles(theme, options),

            ...createTouchTargetStyles(options),

            "&.Mui-selected": {
              color: colors.primary,

              fontWeight: 600,
            },

            "&:hover": {
              backgroundColor: colors.hover,
            },
          };
        },
      },
    },
  };
}

/* =========================================================
 * Tables and data presentation
 * ======================================================= */

function createTableOverrides(options) {
  const density = options.densityTokens;

  return {
    MuiTableContainer: {
      styleOverrides: {
        root: {
          width: "100%",

          maxWidth: "100%",

          overflowX: "auto",

          overscrollBehaviorX: "contain",
        },
      },
    },

    MuiTable: {
      styleOverrides: {
        root: {
          borderCollapse: "separate",

          borderSpacing: 0,
        },
      },
    },

    MuiTableHead: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.action.hover,
        }),
      },
    },

    MuiTableRow: {
      styleOverrides: {
        root: ({ theme }) => {
          const colors = resolveComponentColors(theme, options.designTokens);

          return {
            ...createTransitionStyles(options, ["background-color"]),

            "&.MuiTableRow-hover:hover": {
              backgroundColor: colors.hover,
            },

            "&.Mui-selected": {
              backgroundColor: colors.primarySelected,
            },

            "&.Mui-selected:hover": {
              backgroundColor: colors.primarySelected,
            },
          };
        },
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: ({ theme }) => ({
          paddingBlock: density.tableCellPaddingY,

          paddingInline: density.tableCellPaddingX,

          borderBottom: `1px solid ${theme.palette.divider}`,

          verticalAlign: "middle",

          overflowWrap: "anywhere",
        }),

        head: ({ theme }) => ({
          color: theme.palette.text.primary,

          fontWeight: 600,

          backgroundColor: theme.palette.background.paper,
        }),

        body: {
          fontVariantNumeric: "tabular-nums",
        },

        stickyHeader: ({ theme }) => ({
          backgroundColor: theme.palette.background.paper,

          backgroundImage: "none",

          zIndex: 2,
        }),

        sizeSmall: {
          paddingBlock: 6,

          paddingInline: 10,
        },
      },
    },

    MuiTablePagination: {
      defaultProps: {
        rowsPerPageOptions: [10, 25, 50, 100],
      },

      styleOverrides: {
        root: {
          border: 0,

          overflow: "visible",
        },

        toolbar: {
          minHeight: 56,

          flexWrap: "wrap",

          gap: 8,

          paddingInline: 12,
        },

        displayedRows: {
          fontVariantNumeric: "tabular-nums",
        },

        actions: {
          marginInlineStart: 8,
        },
      },
    },

    MuiTableSortLabel: {
      styleOverrides: {
        root: ({ theme }) => ({
          ...createFocusVisibleStyles(theme, options),

          "&.Mui-active": {
            color: theme.palette.primary.main,
          },
        }),
      },
    },
  };
}

/* =========================================================
 * Dialogs and overlays
 * ======================================================= */

function createDialogOverrides(options) {
  const density = options.densityTokens;

  return {
    MuiDialog: {
      defaultProps: {
        fullWidth: true,

        maxWidth: "sm",

        scroll: "paper",
      },

      styleOverrides: {
        paper: ({ theme }) => ({
          borderRadius: COMPONENT_SHAPE_TOKENS.dialog,

          backgroundImage: "none",

          border: `1px solid ${theme.palette.divider}`,

          boxShadow: getShadow(theme, options, 12),

          margin: 24,

          maxHeight: "calc(100% - 48px)",

          "&.MuiDialog-paperFullScreen": {
            margin: 0,

            maxHeight: "100%",

            borderRadius: 0,

            border: 0,
          },

          ...(options.responsive
            ? {
                [theme.breakpoints.down("sm")]: {
                  margin: 12,

                  maxHeight: "calc(100% - 24px)",

                  "&.MuiDialog-paperFullWidth": {
                    width: "calc(100% - 24px)",
                  },

                  "&.MuiDialog-paperFullScreen": {
                    width: "100%",

                    margin: 0,

                    maxHeight: "100%",
                  },
                },
              }
            : {}),
        }),
      },
    },

    MuiDialogTitle: {
      styleOverrides: {
        root: {
          padding: density.dialogPadding,

          overflowWrap: "anywhere",
        },
      },
    },

    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: density.dialogPadding,

          overscrollBehavior: "contain",
        },

        dividers: ({ theme }) => ({
          borderColor: theme.palette.divider,
        }),
      },
    },

    MuiDialogContentText: {
      styleOverrides: {
        root: {
          lineHeight: 1.65,

          overflowWrap: "anywhere",
        },
      },
    },

    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: density.dialogPadding,

          flexWrap: "wrap",

          gap: 8,
        },

        spacing: {
          "& > :not(style) ~ :not(style)": {
            marginInlineStart: 0,
          },
        },
      },
    },

    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: "rgba(2, 6, 23, 0.58)",

          ...createTransitionStyles(options, ["opacity"]),
        },

        invisible: {
          backgroundColor: "transparent",
        },
      },
    },
  };
}

/* =========================================================
 * Drawers and navigation menus
 * ======================================================= */

function createNavigationOverrides(options) {
  const density = options.densityTokens;

  return {
    MuiDrawer: {
      styleOverrides: {
        paper: ({ theme }) => ({
          borderRadius: COMPONENT_SHAPE_TOKENS.drawer,

          backgroundImage: "none",

          backgroundColor: theme.palette.background.paper,

          maxWidth: "100vw",

          overscrollBehavior: "contain",
        }),

        paperAnchorDockedLeft: ({ theme }) => ({
          borderRight: `1px solid ${theme.palette.divider}`,
        }),

        paperAnchorDockedRight: ({ theme }) => ({
          borderLeft: `1px solid ${theme.palette.divider}`,
        }),
      },
    },

    MuiMenu: {
      styleOverrides: {
        paper: ({ theme }) => ({
          marginBlock: 4,

          minWidth: 160,

          maxWidth: "calc(100vw - 24px)",

          borderRadius: COMPONENT_SHAPE_TOKENS.menu,

          border: `1px solid ${theme.palette.divider}`,

          boxShadow: getShadow(theme, options, 8),

          backgroundImage: "none",
        }),

        list: {
          padding: 6,
        },
      },
    },

    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }) => {
          const colors = resolveComponentColors(theme, options.designTokens);

          return {
            minHeight: density.menuItemHeight,

            padding: "8px 12px",

            borderRadius: 6,

            whiteSpace: "normal",

            overflowWrap: "anywhere",

            ...createTouchTargetStyles(options),

            ...createFocusVisibleStyles(theme, options),

            "&.Mui-focusVisible": {
              outlineOffset: -2,
            },

            "&.Mui-selected": {
              backgroundColor: colors.primarySelected,

              color: colors.primary,
            },

            "&.Mui-selected:hover": {
              backgroundColor: colors.primarySelected,
            },
          };
        },
      },
    },

    MuiList: {
      styleOverrides: {
        root: {
          minWidth: 0,
        },
      },
    },

    MuiListItemButton: {
      styleOverrides: {
        root: ({ theme }) => {
          const colors = resolveComponentColors(theme, options.designTokens);

          return {
            minHeight: density.menuItemHeight,

            borderRadius: 8,

            paddingBlock: 8,

            paddingInline: 12,

            ...createFocusVisibleStyles(theme, options),

            ...createTouchTargetStyles(options),

            ...createTransitionStyles(options),

            "&.Mui-selected": {
              color: colors.primary,

              backgroundColor: colors.primarySelected,

              "& .MuiListItemIcon-root": {
                color: colors.primary,
              },

              "&:hover": {
                backgroundColor: colors.primarySelected,
              },
            },
          };
        },
      },
    },

    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minWidth: 36,

          flexShrink: 0,
        },
      },
    },

    MuiListItemText: {
      styleOverrides: {
        root: {
          minWidth: 0,
        },

        primary: {
          overflowWrap: "anywhere",
        },

        secondary: {
          overflowWrap: "anywhere",
        },
      },
    },

    MuiPopover: {
      styleOverrides: {
        paper: ({ theme }) => ({
          borderRadius: COMPONENT_SHAPE_TOKENS.menu,

          border: `1px solid ${theme.palette.divider}`,

          backgroundImage: "none",

          boxShadow: getShadow(theme, options, 8),
        }),
      },
    },
  };
}

/* =========================================================
 * Tooltips, chips and badges
 * ======================================================= */

function createMetadataOverrides(options) {
  const density = options.densityTokens;

  return {
    MuiTooltip: {
      defaultProps: {
        arrow: true,

        enterDelay: 350,

        enterNextDelay: 100,

        leaveDelay: 100,
      },

      styleOverrides: {
        tooltip: ({ theme }) => ({
          backgroundColor:
            theme.palette.mode === "dark" ? "#E2E8F0" : "#1E293B",

          color: theme.palette.mode === "dark" ? "#0F172A" : "#F8FAFC",

          borderRadius: COMPONENT_SHAPE_TOKENS.tooltip,

          padding: "8px 12px",

          maxWidth: 320,

          lineHeight: 1.5,

          overflowWrap: "anywhere",

          boxShadow: getShadow(theme, options, 3),
        }),

        arrow: ({ theme }) => ({
          color: theme.palette.mode === "dark" ? "#E2E8F0" : "#1E293B",
        }),
      },
    },

    MuiChip: {
      defaultProps: {
        size: "medium",
      },

      styleOverrides: {
        root: ({ theme }) => ({
          minHeight: density.chipHeight,

          height: "auto",

          borderRadius: COMPONENT_SHAPE_TOKENS.chip,

          fontWeight: 500,

          maxWidth: "100%",

          ...createTransitionStyles(options),

          ...createFocusVisibleStyles(theme, options),

          "&.MuiChip-clickable, &.MuiChip-deletable": {
            ...createTouchTargetStyles(options),
          },
        }),

        label: {
          paddingBlock: 3,

          paddingInline: 10,

          whiteSpace: "normal",

          overflowWrap: "anywhere",
        },

        outlined: ({ theme }) => ({
          borderColor: theme.palette.divider,
        }),

        deleteIcon: {
          fontSize: 18,
        },
      },
    },

    MuiBadge: {
      styleOverrides: {
        badge: {
          fontWeight: 600,

          fontVariantNumeric: "tabular-nums",

          minWidth: 18,

          height: 18,

          paddingInline: 4,
        },

        dot: {
          minWidth: 8,

          height: 8,

          padding: 0,
        },
      },
    },
  };
}

/* =========================================================
 * Alerts and notifications
 * ======================================================= */

function createFeedbackOverrides(options) {
  return {
    MuiAlert: {
      defaultProps: {
        variant: "outlined",
      },

      styleOverrides: {
        root: {
          borderRadius: COMPONENT_SHAPE_TOKENS.alert,

          alignItems: "flex-start",

          padding: "10px 14px",

          gap: 4,
        },

        message: {
          minWidth: 0,

          lineHeight: 1.6,

          overflowWrap: "anywhere",
        },

        icon: {
          alignSelf: "flex-start",

          paddingTop: 7,
        },

        action: {
          alignItems: "flex-start",

          marginInlineStart: "auto",
        },
      },
    },

    MuiAlertTitle: {
      styleOverrides: {
        root: {
          fontWeight: 600,

          marginBottom: 4,
        },
      },
    },

    MuiSnackbar: {
      defaultProps: {
        anchorOrigin: {
          vertical: "bottom",

          horizontal: "right",
        },

        /*
         * Do not automatically dismiss important
         * messages through the global theme.
         */
        autoHideDuration: null,
      },

      styleOverrides: {
        root: ({ theme }) => ({
          maxWidth: "calc(100vw - 24px)",

          ...(options.responsive
            ? {
                [theme.breakpoints.down("sm")]: {
                  left: 12,

                  right: 12,

                  bottom: "max(12px, env(safe-area-inset-bottom))",
                },
              }
            : {}),
        }),
      },
    },

    MuiSnackbarContent: {
      styleOverrides: {
        root: ({ theme }) => ({
          minWidth: 0,

          borderRadius: COMPONENT_SHAPE_TOKENS.snackbar,

          boxShadow: getShadow(theme, options, 8),
        }),

        message: {
          minWidth: 0,

          overflowWrap: "anywhere",
        },

        action: {
          flexShrink: 0,
        },
      },
    },
  };
}

/* =========================================================
 * Accordion and collapsible panels
 * ======================================================= */

function createAccordionOverrides(options) {
  return {
    MuiAccordion: {
      defaultProps: {
        disableGutters: true,

        elevation: 0,
      },

      styleOverrides: {
        root: ({ theme }) => ({
          border: `1px solid ${theme.palette.divider}`,

          borderRadius: COMPONENT_SHAPE_TOKENS.accordion,

          backgroundImage: "none",

          overflow: "visible",

          "&::before": {
            display: "none",
          },

          "&.Mui-expanded": {
            margin: 0,
          },

          "&:first-of-type, &:last-of-type": {
            borderRadius: COMPONENT_SHAPE_TOKENS.accordion,
          },
        }),
      },
    },

    MuiAccordionSummary: {
      styleOverrides: {
        root: ({ theme }) => ({
          minHeight: 44,

          paddingInline: 16,

          borderRadius: COMPONENT_SHAPE_TOKENS.accordion,

          ...createFocusVisibleStyles(theme, options),

          "&.Mui-expanded": {
            minHeight: 44,
          },

          "&:hover": {
            backgroundColor: theme.palette.action.hover,
          },
        }),

        content: {
          minWidth: 0,

          marginBlock: 10,

          "&.Mui-expanded": {
            marginBlock: 10,
          },
        },

        expandIconWrapper: {
          ...createTransitionStyles(options, ["transform"]),
        },
      },
    },

    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          padding: 16,

          minWidth: 0,
        },
      },
    },
  };
}

/* =========================================================
 * Skeletons and progress indicators
 * ======================================================= */

function createLoadingOverrides(options) {
  return {
    MuiSkeleton: {
      defaultProps: {
        animation: options.reducedMotion ? false : "wave",
      },

      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: transparentColor(
            theme.palette.text.primary,
            theme.palette.mode === "dark" ? 0.1 : 0.07,
            "#64748B",
          ),

          "@media (prefers-reduced-motion: reduce)": {
            animation: "none",

            "&::after": {
              animation: "none",
            },
          },
        }),

        rounded: {
          borderRadius: COMPONENT_SHAPE_TOKENS.skeleton,
        },

        rectangular: {
          borderRadius: COMPONENT_SHAPE_TOKENS.skeleton,
        },
      },
    },

    MuiCircularProgress: {
      defaultProps: {
        thickness: 4,
      },

      styleOverrides: {
        root: {
          flexShrink: 0,

          "@media (prefers-reduced-motion: reduce)": {
            animationDuration: "4s",
          },
        },

        circle: {
          strokeLinecap: "round",
        },

        circleIndeterminate: {
          ...(options.reducedMotion
            ? {
                animation: "none",

                strokeDasharray: "80px, 200px",
              }
            : {}),

          "@media (prefers-reduced-motion: reduce)": {
            animation: "none",

            strokeDasharray: "80px, 200px",
          },
        },
      },
    },

    MuiLinearProgress: {
      styleOverrides: {
        root: {
          height: 6,

          borderRadius: COMPONENT_SHAPE_TOKENS.progress,
        },

        bar: {
          borderRadius: COMPONENT_SHAPE_TOKENS.progress,

          ...createTransitionStyles(options, ["transform"]),
        },

        bar1Indeterminate: {
          ...(options.reducedMotion
            ? {
                animation: "none",

                left: "25%",

                right: "25%",
              }
            : {}),

          "@media (prefers-reduced-motion: reduce)": {
            animation: "none",

            left: "25%",

            right: "25%",
          },
        },

        bar2Indeterminate: {
          ...(options.reducedMotion ? { display: "none" } : {}),

          "@media (prefers-reduced-motion: reduce)": {
            display: "none",
          },
        },
      },
    },
  };
}

/* =========================================================
 * Application shell components
 * ======================================================= */

function createApplicationShellOverrides(options) {
  return {
    MuiAppBar: {
      defaultProps: {
        elevation: 0,

        color: "default",
      },

      styleOverrides: {
        root: ({ theme }) => ({
          backgroundImage: "none",

          backgroundColor: theme.palette.background.paper,

          color: theme.palette.text.primary,

          borderBottom: `1px solid ${theme.palette.divider}`,
        }),
      },
    },

    MuiToolbar: {
      styleOverrides: {
        root: ({ theme }) => ({
          minHeight: 64,

          gap: 12,

          ...(options.responsive
            ? {
                [theme.breakpoints.down("sm")]: {
                  minHeight: 56,

                  gap: 8,
                },
              }
            : {}),
        }),

        dense: {
          minHeight: 48,
        },
      },
    },

    MuiBreadcrumbs: {
      styleOverrides: {
        root: {
          minWidth: 0,
        },

        ol: {
          flexWrap: "wrap",
        },

        li: {
          minWidth: 0,

          overflowWrap: "anywhere",
        },

        separator: ({ theme }) => ({
          marginInline: 6,

          color: theme.palette.text.secondary,
        }),
      },
    },

    MuiLink: {
      defaultProps: {
        underline: "hover",
      },

      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 2,

          textUnderlineOffset: 3,

          ...createFocusVisibleStyles(theme, options),
        }),
      },
    },

    MuiAvatar: {
      styleOverrides: {
        root: {
          width: 36,

          height: 36,

          fontWeight: 600,

          flexShrink: 0,
        },

        rounded: {
          borderRadius: 8,
        },
      },
    },
  };
}

/* =========================================================
 * CAD workspace-specific styles
 *
 * Scoped to data-cad-workspace.
 * Does not alter CAD commands or modelling functionality.
 * ======================================================= */

export function createWorkspaceComponentStyles(theme, rawOptions = {}) {
  const options = normalizeComponentOverrideOptions(rawOptions);

  const colors = resolveComponentColors(theme, options.designTokens);

  const typography = options.typography.typography;

  const touchStyles = createTouchTargetStyles(options);

  const focusStyles = createFocusVisibleStyles(theme, options);

  return deepFreeze({
    root: {
      minWidth: 0,

      minHeight: 0,

      color: colors.textPrimary,

      "& .MuiButton-root": {
        minHeight: 28,

        minWidth: 28,

        padding: "4px 8px",

        borderRadius: COMPONENT_SHAPE_TOKENS.workspaceControl,

        ...typography.workspaceToolbar,

        ...touchStyles,
      },

      "& .MuiIconButton-root": {
        minHeight: 28,

        minWidth: 28,

        padding: 4,

        borderRadius: COMPONENT_SHAPE_TOKENS.workspaceControl,

        ...touchStyles,
      },

      "& .MuiOutlinedInput-root": {
        minHeight: 32,

        borderRadius: COMPONENT_SHAPE_TOKENS.workspaceControl,
      },

      "& .MuiOutlinedInput-input": {
        padding: "6px 8px",

        ...typography.workspacePropertyValue,

        "@media (pointer: coarse)": {
          fontSize: "1rem",

          minHeight: 32,
        },
      },

      "& .MuiOutlinedInput-root.MuiInputBase-multiline": {
        padding: "6px 8px",

        "& textarea": {
          padding: 0,
        },
      },

      "& .MuiMenuItem-root": {
        ...typography.workspaceMenu,

        minHeight: 28,

        ...touchStyles,
      },

      "& .MuiTab-root": {
        ...typography.workspaceToolbar,

        minHeight: 32,

        minWidth: 40,

        padding: "6px 10px",

        ...touchStyles,
      },

      "& .MuiTabs-root": {
        minHeight: 32,
      },

      "& .MuiChip-root": {
        minHeight: 22,

        ...typography.workspaceStatus,
      },
    },

    toolbar: {
      display: "flex",

      alignItems: "center",

      flexWrap: "wrap",

      gap: 4,

      padding: 6,

      minHeight: 40,

      backgroundColor: colors.workspace.toolbar,

      borderBottom: `1px solid ${colors.workspace.border}`,
    },

    panel: {
      minWidth: 0,

      minHeight: 0,

      backgroundColor: colors.workspace.surface,

      borderColor: colors.workspace.border,
    },

    panelHeader: {
      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      gap: 8,

      padding: "8px 12px",

      minHeight: 36,

      borderBottom: `1px solid ${colors.workspace.border}`,

      ...typography.workspacePanelTitle,
    },

    panelContent: {
      minWidth: 0,

      minHeight: 0,

      overflow: "auto",

      overscrollBehavior: "contain",

      padding: 8,
    },

    sectionHeader: {
      padding: "8px 10px",

      ...typography.workspaceSectionTitle,
    },

    toolButton: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      minHeight: 28,

      minWidth: 28,

      borderRadius: COMPONENT_SHAPE_TOKENS.workspaceControl,

      color: colors.textSecondary,

      ...focusStyles,

      ...touchStyles,

      ...createTransitionStyles(options),

      "&:hover": {
        backgroundColor: colors.hover,

        color: colors.textPrimary,
      },

      '&[aria-pressed="true"]': {
        color: colors.primary,

        backgroundColor: colors.primarySelected,

        boxShadow: `inset 0 0 0 1px ${colors.primary}`,
      },

      '&:disabled, &[aria-disabled="true"]': {
        color: colors.textDisabled,
      },
    },

    propertyRow: {
      display: "grid",

      gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.2fr)",

      alignItems: "center",

      gap: 8,

      minHeight: 36,

      paddingBlock: 3,
    },

    propertyLabel: {
      minWidth: 0,

      overflowWrap: "anywhere",

      ...typography.workspacePropertyLabel,
    },

    propertyValue: {
      minWidth: 0,

      ...typography.workspacePropertyValue,
    },

    treeItem: {
      display: "flex",

      alignItems: "center",

      minHeight: 28,

      gap: 6,

      padding: "4px 8px",

      borderRadius: 4,

      ...typography.workspaceTreeItem,

      ...focusStyles,

      ...touchStyles,

      "&:hover": {
        backgroundColor: colors.hover,
      },

      '&[aria-selected="true"]': {
        backgroundColor: colors.primarySelected,

        color: colors.primary,

        boxShadow: `inset 2px 0 0 ${colors.primary}`,
      },
    },

    statusBar: {
      display: "flex",

      alignItems: "center",

      flexWrap: "wrap",

      minHeight: 28,

      gap: 12,

      padding: "4px 10px",

      borderTop: `1px solid ${colors.workspace.border}`,

      backgroundColor: colors.workspace.toolbar,

      ...typography.workspaceStatus,
    },

    commandConsole: {
      minWidth: 0,

      minHeight: 0,

      padding: 10,

      backgroundColor: colors.background,

      overflow: "auto",

      overscrollBehavior: "contain",

      ...typography.command,
    },

    commandInput: {
      width: "100%",

      minHeight: 32,

      padding: "6px 8px",

      border: `1px solid ${colors.border}`,

      borderRadius: 6,

      backgroundColor: colors.surface,

      color: colors.textPrimary,

      ...typography.commandInput,

      ...focusStyles,
    },

    measurementBadge: {
      display: "inline-flex",

      alignItems: "center",

      gap: 4,

      padding: "4px 8px",

      border: `1px solid ${colors.border}`,

      borderRadius: 6,

      backgroundColor: colors.surface,

      color: colors.textPrimary,

      ...typography.measurementValue,
    },

    viewportOverlay: {
      position: "absolute",

      pointerEvents: "none",

      inset: 0,

      "& [data-viewport-interactive]": {
        pointerEvents: "auto",
      },
    },

    resizeHandle: {
      flexShrink: 0,

      backgroundColor: colors.border,

      ...focusStyles,

      '&:hover, &[data-resizing="true"]': {
        backgroundColor: colors.primary,
      },
    },
  });
}

/* =========================================================
 * Workspace baseline integration
 * ======================================================= */

function createWorkspaceBaselineOverrides(options) {
  if (!options.enableWorkspaceOverrides) {
    return {};
  }

  return {
    MuiCssBaseline: {
      styleOverrides: (parameters) => {
        const theme = parameters?.theme ?? parameters;

        return {
          "[data-cad-workspace]": createWorkspaceComponentStyles(theme, {
            ...options,

            systemMode: options.resolvedMode,
          }).root,
        };
      },
    },
  };
}

/* =========================================================
 * Material UI override merging
 *
 * Supports object-based and callback-based style overrides.
 * Preserves previously defined typography styles.
 * ======================================================= */

function mergeStyleDefinitions(base, override) {
  if (typeof base === "function" || typeof override === "function") {
    return (parameters) => {
      const baseStyle = typeof base === "function" ? base(parameters) : base;

      const overrideStyle =
        typeof override === "function" ? override(parameters) : override;

      if (Array.isArray(baseStyle) || Array.isArray(overrideStyle)) {
        return [
          ...(Array.isArray(baseStyle) ? baseStyle : [baseStyle]),

          ...(Array.isArray(overrideStyle) ? overrideStyle : [overrideStyle]),
        ].filter(Boolean);
      }

      return mergeObjects(baseStyle ?? {}, overrideStyle ?? {});
    };
  }

  if (isPlainObject(base) && isPlainObject(override)) {
    return mergeObjects(base, override);
  }

  return override ?? base;
}

function mergeStyleOverrides(base = {}, override = {}) {
  if (typeof base === "function" || typeof override === "function") {
    return mergeStyleDefinitions(base, override);
  }

  const result = { ...base };

  for (const [slot, definition] of Object.entries(override)) {
    result[slot] = mergeStyleDefinitions(result[slot], definition);
  }

  return result;
}

export function mergeComponentOverrides(...collections) {
  const result = {};

  for (const collection of collections) {
    if (!isPlainObject(collection)) {
      continue;
    }

    for (const [component, configuration] of Object.entries(collection)) {
      if (
        !/^Mui[A-Z][A-Za-z0-9]*$/.test(component) ||
        !isPlainObject(configuration)
      ) {
        continue;
      }

      const previous = result[component] ?? {};

      result[component] = {
        ...previous,

        ...configuration,

        defaultProps: mergeObjects(
          previous.defaultProps ?? {},
          configuration.defaultProps ?? {},
        ),

        styleOverrides: mergeStyleOverrides(
          previous.styleOverrides ?? {},
          configuration.styleOverrides ?? {},
        ),
      };

      if (previous.variants || configuration.variants) {
        result[component].variants = [
          ...(previous.variants ?? []),

          ...(configuration.variants ?? []),
        ];
      }
    }
  }

  return deepFreeze(result);
}

/* =========================================================
 * Complete Material UI component overrides
 * ======================================================= */

export function createComponentOverrides(rawOptions = {}) {
  const options = normalizeComponentOverrideOptions(rawOptions);

  const typographyOverrides = createTypographyComponentOptions({
    mode: options.mode,

    systemMode: options.resolvedMode,

    fontScale: options.fontScale,

    density: options.density,

    highContrast: options.highContrast,

    reducedMotion: options.reducedMotion,

    direction: options.direction,

    responsive: options.responsive,
  });

  return mergeComponentOverrides(
    typographyOverrides,

    createBaselineOverrides(options),

    createButtonOverrides(options),

    createSurfaceOverrides(options),

    createInputOverrides(options),

    createSelectionOverrides(options),

    createControlOverrides(options),

    createTabOverrides(options),

    createTableOverrides(options),

    createDialogOverrides(options),

    createNavigationOverrides(options),

    createMetadataOverrides(options),

    createFeedbackOverrides(options),

    createAccordionOverrides(options),

    createLoadingOverrides(options),

    createApplicationShellOverrides(options),

    createWorkspaceBaselineOverrides(options),
  );
}

/* =========================================================
 * Component configuration factory
 * ======================================================= */

export function createComponentConfiguration(rawOptions = {}) {
  const options = normalizeComponentOverrideOptions(rawOptions);

  const components = createComponentOverrides({
    ...options,

    systemMode: options.resolvedMode,
  });

  return deepFreeze({
    metadata: {
      name: COMPONENT_OVERRIDES_NAME,

      version: COMPONENT_OVERRIDES_VERSION,

      mode: options.mode,

      resolvedMode: options.resolvedMode,

      density: options.density,

      fontScale: options.fontScale,

      direction: options.direction,

      highContrast: options.highContrast,

      reducedMotion: options.reducedMotion,

      responsive: options.responsive,

      rippleEnabled: options.enableRipple,

      elevationEnabled: options.enableElevation,

      workspaceOverridesEnabled: options.enableWorkspaceOverrides,

      touchTargetsEnabled: options.enableTouchTargets,
    },

    components,

    componentNames: Object.keys(components).sort(),

    tokens: {
      density: options.densityTokens,

      shape: COMPONENT_SHAPE_TOKENS,

      motion: COMPONENT_MOTION_TOKENS,

      accessibility: COMPONENT_ACCESSIBILITY_TOKENS,
    },
  });
}

/* =========================================================
 * Configuration cache
 * ======================================================= */

const MAXIMUM_CACHE_ENTRIES = 32;

const componentConfigurationCache = new Map();

function createCacheKey(options) {
  return JSON.stringify([
    options.mode,

    options.resolvedMode,

    options.fontScale,

    options.density,

    options.highContrast,

    options.reducedMotion,

    options.direction,

    options.responsive,

    options.enableRipple,

    options.enableElevation,

    options.enableWorkspaceOverrides,

    options.enableTouchTargets,
  ]);
}

export function getComponentConfiguration(rawOptions = {}) {
  const options = normalizeComponentOverrideOptions(rawOptions);

  const key = createCacheKey(options);

  if (componentConfigurationCache.has(key)) {
    const cached = componentConfigurationCache.get(key);

    componentConfigurationCache.delete(key);

    componentConfigurationCache.set(key, cached);

    return cached;
  }

  const configuration = createComponentConfiguration({
    ...options,

    systemMode: options.resolvedMode,
  });

  componentConfigurationCache.set(key, configuration);

  if (componentConfigurationCache.size > MAXIMUM_CACHE_ENTRIES) {
    const oldestKey = componentConfigurationCache.keys().next().value;

    componentConfigurationCache.delete(oldestKey);
  }

  return configuration;
}

export function clearComponentOverridesCache() {
  componentConfigurationCache.clear();
}

export function getComponentCacheDiagnostics() {
  return deepFreeze({
    entries: componentConfigurationCache.size,

    maximumEntries: MAXIMUM_CACHE_ENTRIES,

    evictionPolicy: "LRU",
  });
}

/* =========================================================
 * Public accessors
 * ======================================================= */

export function getComponentOverrides(options = {}) {
  return getComponentConfiguration(options).components;
}

export function isSupportedComponent(name) {
  return typeof name === "string" && SUPPORTED_COMPONENTS.includes(name);
}

export function getComponentOverride(name, options = {}) {
  if (!isSupportedComponent(name)) {
    return null;
  }

  return getComponentOverrides(options)[name] ?? null;
}

export function getComponentDensityTokens(density = DEFAULT_COMPONENT_DENSITY) {
  return COMPONENT_DENSITY_TOKENS[normalizeTypographyDensity(density)];
}

/* =========================================================
 * Theme integration adapter
 *
 * Does not create another ThemeProvider.
 * ======================================================= */

export function createComponentThemeOptions(options = {}) {
  return deepFreeze({
    components: getComponentOverrides(options),
  });
}

/* =========================================================
 * Workspace control size helpers
 * ======================================================= */

export function createWorkspaceControlSize({
  width = 28,
  height = 28,
  touchTargetSize = 44,
  enableTouchTargets = true,
} = {}) {
  const minimumSize = COMPONENT_ACCESSIBILITY_TOKENS.minimumTargetSize;

  const normalizedWidth = Math.max(
    minimumSize,
    normalizePositiveNumber(width, 28),
  );

  const normalizedHeight = Math.max(
    minimumSize,
    normalizePositiveNumber(height, 28),
  );

  const normalizedTouchSize = Math.max(
    COMPONENT_ACCESSIBILITY_TOKENS.touchTargetSize,

    normalizePositiveNumber(touchTargetSize, 44),
  );

  return deepFreeze({
    minWidth: normalizedWidth,

    minHeight: normalizedHeight,

    ...(enableTouchTargets
      ? {
          "@media (pointer: coarse)": {
            minWidth: Math.max(normalizedWidth, normalizedTouchSize),

            minHeight: Math.max(normalizedHeight, normalizedTouchSize),
          },
        }
      : {}),
  });
}

/* =========================================================
 * Configuration validation
 * ======================================================= */

export function validateComponentConfiguration(
  configuration = getComponentConfiguration(),
) {
  const errors = [];

  const warnings = [];

  if (
    !isPlainObject(configuration) ||
    !isPlainObject(configuration.metadata) ||
    !isPlainObject(configuration.components)
  ) {
    return deepFreeze({
      valid: false,

      errors: ["Invalid component configuration."],

      warnings: [],

      componentCount: 0,

      accessibilityCertified: false,
    });
  }

  const { metadata, components } = configuration;

  for (const name of SUPPORTED_COMPONENTS) {
    if (!Object.hasOwn(components, name)) {
      errors.push(`Missing component override: ${name}`);

      continue;
    }

    if (!isPlainObject(components[name])) {
      errors.push(`Invalid component override: ${name}`);
    }

    if (!Object.isFrozen(components[name])) {
      errors.push(`Component override is mutable: ${name}`);
    }
  }

  if (!Object.values(COMPONENT_DENSITIES).includes(metadata.density)) {
    errors.push("Unsupported component density.");
  }

  if (!["light", "dark"].includes(metadata.resolvedMode)) {
    errors.push("Invalid resolved theme mode.");
  }

  if (!Object.isFrozen(configuration) || !Object.isFrozen(components)) {
    errors.push("Component configuration must be immutable.");
  }

  if (
    metadata.reducedMotion &&
    components.MuiSkeleton?.defaultProps?.animation !== false
  ) {
    errors.push("Skeleton animation must respect reduced motion.");
  }

  if (
    metadata.reducedMotion &&
    components.MuiButtonBase?.defaultProps?.disableRipple !== true
  ) {
    errors.push("Ripple must be disabled in reduced motion mode.");
  }

  if (!metadata.touchTargetsEnabled) {
    warnings.push("Touch target enhancement is disabled.");
  }

  if (metadata.density === COMPONENT_DENSITIES.COMPACT) {
    warnings.push("Compact controls require keyboard and touch testing.");
  }

  return deepFreeze({
    valid: errors.length === 0,

    errors,

    warnings,

    componentCount: Object.keys(components).length,

    accessibilityCertified: false,
  });
}

/* =========================================================
 * Preconfigured component systems
 * ======================================================= */

export const LIGHT_COMPONENT_CONFIGURATION = getComponentConfiguration({
  mode: "light",
});

export const DARK_COMPONENT_CONFIGURATION = getComponentConfiguration({
  mode: "dark",
});

export const COMPACT_COMPONENT_CONFIGURATION = getComponentConfiguration({
  mode: DEFAULT_THEME_MODE,

  density: COMPONENT_DENSITIES.COMPACT,
});

export const COMFORTABLE_COMPONENT_CONFIGURATION = getComponentConfiguration({
  mode: DEFAULT_THEME_MODE,

  density: COMPONENT_DENSITIES.COMFORTABLE,
});

export const REDUCED_MOTION_COMPONENT_CONFIGURATION = getComponentConfiguration(
  {
    mode: DEFAULT_THEME_MODE,

    reducedMotion: true,
  },
);

export const HIGH_CONTRAST_COMPONENT_CONFIGURATION = getComponentConfiguration({
  mode: DEFAULT_THEME_MODE,

  highContrast: true,
});

export const DEFAULT_COMPONENT_CONFIGURATION = getComponentConfiguration({
  mode: DEFAULT_THEME_MODE,

  density: DEFAULT_COMPONENT_DENSITY,
});

export const LIGHT_COMPONENT_OVERRIDES =
  LIGHT_COMPONENT_CONFIGURATION.components;

export const DARK_COMPONENT_OVERRIDES = DARK_COMPONENT_CONFIGURATION.components;

export const COMPACT_COMPONENT_OVERRIDES =
  COMPACT_COMPONENT_CONFIGURATION.components;

export const COMFORTABLE_COMPONENT_OVERRIDES =
  COMFORTABLE_COMPONENT_CONFIGURATION.components;

export const DEFAULT_COMPONENT_OVERRIDES =
  DEFAULT_COMPONENT_CONFIGURATION.components;

export const COMPONENT_OVERRIDES = DEFAULT_COMPONENT_OVERRIDES;

/* =========================================================
 * Component diagnostics
 * ======================================================= */

export function getComponentOverridesDiagnostics(options = {}) {
  const configuration = getComponentConfiguration(options);

  return deepFreeze({
    ...configuration.metadata,

    componentCount: configuration.componentNames.length,

    supportedComponents: SUPPORTED_COMPONENTS.length,

    componentNames: configuration.componentNames,

    immutable: Object.isFrozen(configuration),

    cache: getComponentCacheDiagnostics(),

    validation: validateComponentConfiguration(configuration),

    browserRenderingVerified: false,

    visualRegressionVerified: false,

    accessibilityCertified: false,

    nativeCadVerified: false,
  });
}

/* =========================================================
 * Development self-checks
 *
 * Configuration checks only.
 * Browser tests remain mandatory.
 * ======================================================= */

export function runComponentOverridesSelfChecks() {
  const light = getComponentConfiguration({
    mode: "light",
  });

  const dark = getComponentConfiguration({
    mode: "dark",
  });

  const compact = getComponentConfiguration({
    mode: "dark",

    density: "compact",
  });

  const comfortable = getComponentConfiguration({
    mode: "dark",

    density: "comfortable",
  });

  const reducedMotion = getComponentConfiguration({
    mode: "dark",

    reducedMotion: true,
  });

  const noRipple = getComponentConfiguration({
    mode: "dark",

    enableRipple: false,
  });

  const checks = [
    {
      name: "Light configuration validation",

      passed: validateComponentConfiguration(light).valid,
    },

    {
      name: "Dark configuration validation",

      passed: validateComponentConfiguration(dark).valid,
    },

    {
      name: "All supported components exist",

      passed: SUPPORTED_COMPONENTS.every((name) =>
        Object.hasOwn(dark.components, name),
      ),
    },

    {
      name: "Light and dark component parity",

      passed:
        JSON.stringify(light.componentNames) ===
        JSON.stringify(dark.componentNames),
    },

    {
      name: "Typography variant mapping preserved",

      passed:
        dark.components.MuiTypography.defaultProps.variantMapping
          .workspacePanelTitle === "h2",
    },

    {
      name: "Compact controls use smaller density",

      passed:
        compact.tokens.density.buttonHeight < dark.tokens.density.buttonHeight,
    },

    {
      name: "Comfortable controls use larger density",

      passed:
        comfortable.tokens.density.buttonHeight >
        dark.tokens.density.buttonHeight,
    },

    {
      name: "Reduced motion disables ripple",

      passed:
        reducedMotion.components.MuiButtonBase.defaultProps.disableRipple ===
        true,
    },

    {
      name: "Reduced motion disables skeleton animation",

      passed:
        reducedMotion.components.MuiSkeleton.defaultProps.animation === false,
    },

    {
      name: "Ripple can be disabled explicitly",

      passed:
        noRipple.components.MuiButtonBase.defaultProps.disableRipple === true,
    },

    {
      name: "Dialog keyboard dismissal is not disabled",

      passed:
        dark.components.MuiDialog.defaultProps.disableEscapeKeyDown !== true,
    },

    {
      name: "Dialog focus enforcement is preserved",

      passed:
        dark.components.MuiDialog.defaultProps.disableEnforceFocus !== true,
    },

    {
      name: "Notifications do not automatically disappear",

      passed:
        dark.components.MuiSnackbar.defaultProps.autoHideDuration === null,
    },

    {
      name: "Component configuration is immutable",

      passed:
        Object.isFrozen(dark) &&
        Object.isFrozen(dark.components) &&
        Object.isFrozen(dark.components.MuiButton),
    },

    {
      name: "Configuration cache reuses references",

      passed:
        getComponentConfiguration({
          mode: "dark",
        }) ===
        getComponentConfiguration({
          mode: "dark",
        }),
    },

    {
      name: "Unknown component is rejected",

      passed: getComponentOverride("UnknownComponent") === null,
    },

    {
      name: "Unsafe component names are rejected",

      passed:
        !isSupportedComponent("__proto__") &&
        !isSupportedComponent("constructor"),
    },

    {
      name: "Workspace target size minimum enforced",

      passed:
        createWorkspaceControlSize({
          width: 1,

          height: 1,
        }).minWidth === 24,
    },

    {
      name: "Touch targets support 44px minimum",

      passed:
        createWorkspaceControlSize()["@media (pointer: coarse)"].minHeight >=
        44,
    },

    {
      name: "Accessibility certification is not fabricated",

      passed: dark.tokens.accessibility.accessibilityCertified === false,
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
 * Public component override service
 * ======================================================= */

export const componentOverridesService = deepFreeze({
  name: COMPONENT_OVERRIDES_NAME,

  version: COMPONENT_OVERRIDES_VERSION,

  defaults: DEFAULT_COMPONENT_CONFIGURATION,

  light: LIGHT_COMPONENT_CONFIGURATION,

  dark: DARK_COMPONENT_CONFIGURATION,

  compact: COMPACT_COMPONENT_CONFIGURATION,

  comfortable: COMFORTABLE_COMPONENT_CONFIGURATION,

  reducedMotion: REDUCED_MOTION_COMPONENT_CONFIGURATION,

  highContrast: HIGH_CONTRAST_COMPONENT_CONFIGURATION,

  supportedComponents: SUPPORTED_COMPONENTS,

  densityTokens: COMPONENT_DENSITY_TOKENS,

  shapeTokens: COMPONENT_SHAPE_TOKENS,

  motionTokens: COMPONENT_MOTION_TOKENS,

  accessibilityTokens: COMPONENT_ACCESSIBILITY_TOKENS,

  create: createComponentConfiguration,

  get: getComponentConfiguration,

  createOverrides: createComponentOverrides,

  getOverrides: getComponentOverrides,

  getComponent: getComponentOverride,

  isSupportedComponent,

  getDensity: getComponentDensityTokens,

  createThemeOptions: createComponentThemeOptions,

  createWorkspaceStyles: createWorkspaceComponentStyles,

  createWorkspaceControlSize,

  createFocusRingStyles,

  createFocusVisibleStyles,

  createTransitionStyles,

  createTouchTargetStyles,

  resolveColors: resolveComponentColors,

  normalizeOptions: normalizeComponentOverrideOptions,

  merge: mergeComponentOverrides,

  validate: validateComponentConfiguration,

  diagnostics: getComponentOverridesDiagnostics,

  clearCache: clearComponentOverridesCache,

  cacheDiagnostics: getComponentCacheDiagnostics,

  runSelfChecks: runComponentOverridesSelfChecks,
});

export default DEFAULT_COMPONENT_OVERRIDES;

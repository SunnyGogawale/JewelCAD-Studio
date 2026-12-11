/**
 * JewelCAD Studio
 * Phase 2 — Reusable UI Components
 *
 * File: web/src/components/common/ConfirmDialog.jsx
 *
 * Dependencies:
 * - React
 * - Material UI
 * - Material UI Icons
 * - Centralized JewelCAD theme
 *
 * No additional npm dependencies required.
 */

import {
  Fragment,
  forwardRef,
  isValidElement,
  memo,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  ArchiveOutlined,
  CheckCircleOutlineRounded,
  CloseRounded,
  DeleteOutlineRounded,
  ExitToAppRounded,
  HelpOutlineRounded,
  LayersOutlined,
  RestartAltRounded,
  RestoreFromTrashOutlined,
  SaveOutlined,
  UndoRounded,
  ViewInArOutlined,
  WarningAmberRounded,
} from "@mui/icons-material";

import { alpha } from "@mui/material/styles";

/* =========================================================
 * 1. Component constants
 * ======================================================= */

export const CONFIRM_DIALOG_VERSION = "1.0.0";

export const CONFIRM_DIALOG_TYPES = Object.freeze({
  CONFIRM: "confirm",

  DELETE: "delete",

  ARCHIVE: "archive",

  RESTORE: "restore",

  DISCARD: "discard",

  SAVE: "save",

  UNSAVED_CHANGES: "unsaved-changes",

  CAD_OBJECT_DELETE: "cad-object-delete",

  GEOMETRY_RESET: "geometry-reset",

  WORKSPACE_EXIT: "workspace-exit",

  PROJECT_DELETE: "project-delete",

  LAYER_DELETE: "layer-delete",

  MATERIAL_DELETE: "material-delete",

  GEMSTONE_DELETE: "gemstone-delete",

  OVERWRITE: "overwrite",

  RESET: "reset",

  CUSTOM: "custom",
});

export const CONFIRM_DIALOG_VARIANTS = Object.freeze({
  STANDARD: "standard",

  COMPACT: "compact",

  OUTLINED: "outlined",

  ELEVATED: "elevated",

  WORKSPACE: "workspace",
});

export const CONFIRM_DIALOG_SEVERITIES = Object.freeze({
  PRIMARY: "primary",

  SUCCESS: "success",

  WARNING: "warning",

  ERROR: "error",

  INFO: "info",
});

export const CONFIRM_DIALOG_CLOSE_REASONS = Object.freeze({
  CONFIRM: "confirm",

  CANCEL: "cancel",

  DISCARD: "discard",

  CLOSE_BUTTON: "closeButton",

  ESCAPE: "escapeKeyDown",

  BACKDROP: "backdropClick",

  PROGRAMMATIC: "programmatic",
});

export const CONFIRM_DIALOG_DEFAULTS = Object.freeze({
  type: CONFIRM_DIALOG_TYPES.CONFIRM,

  variant: CONFIRM_DIALOG_VARIANTS.STANDARD,

  defaultOpen: false,

  disabled: false,

  loading: false,

  fullWidth: true,

  maxWidth: "xs",

  fullScreenOnMobile: true,

  mobileBreakpoint: "sm",

  closeOnConfirm: true,

  closeOnCancel: true,

  closeOnEscape: true,

  closeOnBackdrop: false,

  closeOnDiscard: true,

  showCloseButton: true,

  showIcon: true,

  showDivider: false,

  showCancelButton: true,

  showConfirmButton: true,

  requireTypedConfirmation: false,

  confirmationText: "DELETE",

  confirmationCaseSensitive: true,

  trimConfirmation: false,

  resetConfirmationOnClose: true,

  minimumTouchTarget: 44,

  maximumConfirmationLength: 128,

  transitionDuration: 180,

  autoFocus: "cancel",

  confirmLabel: "Confirm",

  cancelLabel: "Cancel",

  discardLabel: "Discard",

  loadingLabel: "Processing...",

  errorMessage: "The operation could not be completed. Please try again.",

  cancelErrorMessage: "The dialog could not be closed. Please try again.",
});

export const CONFIRM_DIALOG_TEST_IDS = Object.freeze({
  root: "confirm-dialog",

  paper: "confirm-dialog-paper",

  title: "confirm-dialog-title",

  description: "confirm-dialog-description",

  icon: "confirm-dialog-icon",

  content: "confirm-dialog-content",

  warning: "confirm-dialog-warning",

  input: "confirm-dialog-input",

  actions: "confirm-dialog-actions",

  confirm: "confirm-dialog-confirm",

  cancel: "confirm-dialog-cancel",

  discard: "confirm-dialog-discard",

  close: "confirm-dialog-close",

  loading: "confirm-dialog-loading",

  error: "confirm-dialog-error",

  trigger: "confirm-dialog-trigger",
});

/* =========================================================
 * 2. Confirmation presets
 * ======================================================= */

function createConfirmDialogPreset({
  title,

  description,

  confirmLabel = "Confirm",

  cancelLabel = "Cancel",

  severity = "primary",

  icon = HelpOutlineRounded,

  destructive = false,

  warning = "",

  confirmationText = "DELETE",
}) {
  return Object.freeze({
    title,

    description,

    confirmLabel,

    cancelLabel,

    severity,

    icon,

    destructive,

    warning,

    confirmationText,
  });
}

export const CONFIRM_DIALOG_PRESETS = Object.freeze({
  [CONFIRM_DIALOG_TYPES.CONFIRM]: createConfirmDialogPreset({
    title: "Confirm action",

    description: "Are you sure you want to continue with this operation?",
  }),

  [CONFIRM_DIALOG_TYPES.DELETE]: createConfirmDialogPreset({
    title: "Delete item?",

    description: "Are you sure you want to delete this item?",

    confirmLabel: "Delete",

    severity: "error",

    icon: DeleteOutlineRounded,

    destructive: true,
  }),

  [CONFIRM_DIALOG_TYPES.ARCHIVE]: createConfirmDialogPreset({
    title: "Archive item?",

    description: "The selected item will be moved to the archive.",

    confirmLabel: "Archive",

    severity: "warning",

    icon: ArchiveOutlined,
  }),

  [CONFIRM_DIALOG_TYPES.RESTORE]: createConfirmDialogPreset({
    title: "Restore item?",

    description: "The selected item will be restored from the archive.",

    confirmLabel: "Restore",

    severity: "success",

    icon: RestoreFromTrashOutlined,
  }),

  [CONFIRM_DIALOG_TYPES.DISCARD]: createConfirmDialogPreset({
    title: "Discard changes?",

    description: "Changes that have not been saved may be lost.",

    confirmLabel: "Discard changes",

    severity: "warning",

    icon: UndoRounded,

    destructive: true,

    confirmationText: "DISCARD",
  }),

  [CONFIRM_DIALOG_TYPES.SAVE]: createConfirmDialogPreset({
    title: "Save changes?",

    description: "Confirm that you want to save the current changes.",

    confirmLabel: "Save changes",

    severity: "primary",

    icon: SaveOutlined,
  }),

  [CONFIRM_DIALOG_TYPES.UNSAVED_CHANGES]: createConfirmDialogPreset({
    title: "Unsaved changes",

    description:
      "You have unsaved changes. Save them before continuing or discard them to proceed without saving.",

    confirmLabel: "Save changes",

    cancelLabel: "Keep editing",

    severity: "warning",

    icon: WarningAmberRounded,
  }),

  [CONFIRM_DIALOG_TYPES.CAD_OBJECT_DELETE]: createConfirmDialogPreset({
    title: "Delete CAD object?",

    description:
      "The selected geometry object will be removed from the design.",

    confirmLabel: "Delete object",

    severity: "error",

    icon: ViewInArOutlined,

    destructive: true,

    warning:
      "Review dependent features, constraints and stone settings before deleting this object.",
  }),

  [CONFIRM_DIALOG_TYPES.GEOMETRY_RESET]: createConfirmDialogPreset({
    title: "Reset geometry?",

    description:
      "This operation may remove geometry changes from the current design.",

    confirmLabel: "Reset geometry",

    severity: "error",

    icon: RestartAltRounded,

    destructive: true,

    confirmationText: "RESET",

    warning: "Save a recoverable project revision before resetting geometry.",
  }),

  [CONFIRM_DIALOG_TYPES.WORKSPACE_EXIT]: createConfirmDialogPreset({
    title: "Exit CAD workspace?",

    description: "Are you sure you want to leave the current design workspace?",

    confirmLabel: "Exit workspace",

    cancelLabel: "Stay in workspace",

    severity: "warning",

    icon: ExitToAppRounded,

    warning: "Make sure all required design changes have been saved.",
  }),

  [CONFIRM_DIALOG_TYPES.PROJECT_DELETE]: createConfirmDialogPreset({
    title: "Delete project?",

    description:
      "Confirm that you want to delete the selected jewellery design project.",

    confirmLabel: "Delete project",

    severity: "error",

    icon: DeleteOutlineRounded,

    destructive: true,

    warning:
      "Project geometry, associated files and revisions may be affected according to the project deletion policy.",
  }),

  [CONFIRM_DIALOG_TYPES.LAYER_DELETE]: createConfirmDialogPreset({
    title: "Delete layer?",

    description: "The selected layer will be removed from the design.",

    confirmLabel: "Delete layer",

    severity: "error",

    icon: LayersOutlined,

    destructive: true,

    warning:
      "Check whether this layer contains geometry objects or dependent features.",
  }),

  [CONFIRM_DIALOG_TYPES.MATERIAL_DELETE]: createConfirmDialogPreset({
    title: "Delete material?",

    description:
      "Confirm that you want to remove the selected material from the library.",

    confirmLabel: "Delete material",

    severity: "error",

    icon: DeleteOutlineRounded,

    destructive: true,

    warning:
      "Materials referenced by existing designs may require additional validation.",
  }),

  [CONFIRM_DIALOG_TYPES.GEMSTONE_DELETE]: createConfirmDialogPreset({
    title: "Delete gemstone?",

    description:
      "Confirm that you want to remove the selected gemstone from the library.",

    confirmLabel: "Delete gemstone",

    severity: "error",

    icon: DeleteOutlineRounded,

    destructive: true,

    warning:
      "Check whether this gemstone is used by existing jewellery designs.",
  }),

  [CONFIRM_DIALOG_TYPES.OVERWRITE]: createConfirmDialogPreset({
    title: "Overwrite existing data?",

    description:
      "The existing information may be replaced by the new information.",

    confirmLabel: "Overwrite",

    severity: "warning",

    icon: WarningAmberRounded,

    destructive: true,

    confirmationText: "OVERWRITE",
  }),

  [CONFIRM_DIALOG_TYPES.RESET]: createConfirmDialogPreset({
    title: "Reset settings?",

    description:
      "The current settings will be replaced with their default values.",

    confirmLabel: "Reset settings",

    severity: "warning",

    icon: RestartAltRounded,

    destructive: true,

    confirmationText: "RESET",
  }),

  [CONFIRM_DIALOG_TYPES.CUSTOM]: createConfirmDialogPreset({
    title: "Confirm operation",

    description: "",
  }),
});

/* =========================================================
 * 3. General utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasContent(value) {
  return (
    value !== undefined && value !== null && value !== false && value !== ""
  );
}

function normalizeText(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function normalizeNumber(value, fallback, minimum, maximum) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

function renderIcon(icon, props = {}) {
  if (isValidElement(icon)) {
    return icon;
  }

  if (typeof icon === "function" || (isRecord(icon) && icon.$$typeof)) {
    const IconComponent = icon;

    return <IconComponent aria-hidden="true" {...props} />;
  }

  return null;
}

export function mergeConfirmDialogSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

/* =========================================================
 * 4. Configuration normalization
 * ======================================================= */

export function normalizeConfirmDialogType(type) {
  return Object.values(CONFIRM_DIALOG_TYPES).includes(type)
    ? type
    : CONFIRM_DIALOG_TYPES.CONFIRM;
}

export function normalizeConfirmDialogVariant(variant) {
  return Object.values(CONFIRM_DIALOG_VARIANTS).includes(variant)
    ? variant
    : CONFIRM_DIALOG_VARIANTS.STANDARD;
}

export function normalizeConfirmDialogSeverity(severity) {
  return Object.values(CONFIRM_DIALOG_SEVERITIES).includes(severity)
    ? severity
    : CONFIRM_DIALOG_SEVERITIES.PRIMARY;
}

export function normalizeConfirmDialogMaxWidth(maxWidth) {
  return maxWidth === false || ["xs", "sm", "md", "lg", "xl"].includes(maxWidth)
    ? maxWidth
    : CONFIRM_DIALOG_DEFAULTS.maxWidth;
}

export function normalizeConfirmDialogAutoFocus(value) {
  return ["cancel", "confirm", "input", "close", "none"].includes(value)
    ? value
    : CONFIRM_DIALOG_DEFAULTS.autoFocus;
}

export function getConfirmDialogPreset(type) {
  return CONFIRM_DIALOG_PRESETS[normalizeConfirmDialogType(type)];
}

/* =========================================================
 * 5. Typed confirmation validation
 *
 * Exact matching is enabled by default.
 *
 * Typed confirmation is a UI safeguard, not an
 * authentication or authorization mechanism.
 * ======================================================= */

export function normalizeConfirmationText(
  value,
  {
    caseSensitive = true,

    trim = false,
  } = {},
) {
  let normalized = normalizeText(value);

  if (trim) {
    normalized = normalized.trim();
  }

  if (!caseSensitive) {
    normalized = normalized.toLowerCase();
  }

  return normalized;
}

export function validateTypedConfirmation(
  input,
  expected,
  {
    required = true,

    caseSensitive = true,

    trim = false,
  } = {},
) {
  if (!required) {
    return {
      valid: true,

      empty: false,

      reason: null,
    };
  }

  const normalizedInput = normalizeConfirmationText(input, {
    caseSensitive,
    trim,
  });

  const normalizedExpected = normalizeConfirmationText(expected, {
    caseSensitive,
    trim,
  });

  if (!normalizedExpected.trim()) {
    return {
      valid: false,

      empty: true,

      reason: "invalid-configuration",
    };
  }

  if (!normalizedInput.length) {
    return {
      valid: false,

      empty: true,

      reason: "required",
    };
  }

  const valid = normalizedInput === normalizedExpected;

  return {
    valid,

    empty: false,

    reason: valid ? null : "mismatch",
  };
}

/* =========================================================
 * 6. Resolve confirmation configuration
 * ======================================================= */

export function resolveConfirmDialogConfiguration(options = {}) {
  const type = normalizeConfirmDialogType(options.type);

  const variant = normalizeConfirmDialogVariant(options.variant);

  const preset = getConfirmDialogPreset(type);

  const destructive =
    typeof options.destructive === "boolean"
      ? options.destructive
      : preset.destructive;

  const requireTypedConfirmation =
    typeof options.requireTypedConfirmation === "boolean"
      ? options.requireTypedConfirmation
      : options.autoRequireTypedConfirmation === true && destructive;

  const confirmationText = normalizeText(
    options.confirmationText,
    preset.confirmationText,
  );

  const maximumConfirmationLength = Math.floor(
    normalizeNumber(
      options.maximumConfirmationLength,
      CONFIRM_DIALOG_DEFAULTS.maximumConfirmationLength,
      1,
      512,
    ),
  );

  const validConfirmationConfiguration =
    !requireTypedConfirmation ||
    (confirmationText.trim().length > 0 &&
      confirmationText.length <= maximumConfirmationLength);

  const autoFocus = normalizeConfirmDialogAutoFocus(options.autoFocus);

  return {
    type,

    variant,

    destructive,

    severity: normalizeConfirmDialogSeverity(
      options.severity ?? preset.severity,
    ),

    title: options.title ?? preset.title,

    description: options.description ?? preset.description,

    warning:
      options.warning === false ? null : (options.warning ?? preset.warning),

    icon: options.icon === false ? null : (options.icon ?? preset.icon),

    confirmLabel: options.confirmLabel ?? preset.confirmLabel,

    cancelLabel: options.cancelLabel ?? preset.cancelLabel,

    discardLabel: options.discardLabel ?? CONFIRM_DIALOG_DEFAULTS.discardLabel,

    requireTypedConfirmation,

    confirmationText,

    maximumConfirmationLength,

    validConfirmationConfiguration,

    confirmationCaseSensitive: options.confirmationCaseSensitive !== false,

    trimConfirmation: options.trimConfirmation === true,

    autoFocus:
      requireTypedConfirmation && autoFocus === "confirm"
        ? "input"
        : destructive && autoFocus === "confirm"
          ? "cancel"
          : autoFocus,
  };
}

/* =========================================================
 * 7. Centralized Material UI theme integration
 * ======================================================= */

export function resolveConfirmDialogThemeTokens(theme, options = {}) {
  const jewelcad = theme.jewelcad ?? {};

  const metadata = jewelcad.metadata ?? {};

  const accessibility = jewelcad.accessibility ?? {};

  const layout = jewelcad.layout ?? {};

  const severity = normalizeConfirmDialogSeverity(options.severity);

  const accent = theme.palette[severity]?.main ?? theme.palette.primary.main;

  return {
    mode: theme.palette.mode,

    direction: theme.direction ?? "ltr",

    severity,

    reducedMotion:
      options.reducedMotion === true ||
      jewelcad.reducedMotion === true ||
      metadata.reducedMotion === true ||
      accessibility.reducedMotion === true,

    highContrast:
      jewelcad.highContrast === true || metadata.highContrast === true,

    forcedColors:
      jewelcad.forcedColors === true || metadata.forcedColors === true,

    radius: normalizeNumber(layout.panelRadius, 8, 0, 32),

    minimumTouchTarget: normalizeNumber(
      accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
      44,
      44,
      64,
    ),

    focusRingWidth: normalizeNumber(accessibility.focusRingWidth, 2, 2, 4),

    focusRingOffset: normalizeNumber(accessibility.focusRingOffset, 2, 1, 6),

    colors: {
      accent,

      primary: theme.palette.primary.main,

      background: theme.palette.background.default,

      surface: theme.palette.background.paper,

      text: theme.palette.text.primary,

      secondaryText: theme.palette.text.secondary,

      divider: theme.palette.divider,

      error: theme.palette.error.main,

      warning: theme.palette.warning.main,

      success: theme.palette.success.main,
    },
  };
}

/* =========================================================
 * 8. Responsive dimensions
 * ======================================================= */

export function resolveConfirmDialogDimensions(variant, options = {}) {
  const normalizedVariant = normalizeConfirmDialogVariant(variant);

  const compact = normalizedVariant === CONFIRM_DIALOG_VARIANTS.COMPACT;

  const workspace = normalizedVariant === CONFIRM_DIALOG_VARIANTS.WORKSPACE;

  return {
    iconSize: normalizeNumber(
      options.iconSize,
      compact ? 24 : workspace ? 32 : 28,
      16,
      64,
    ),

    iconContainerSize: compact ? 44 : 56,

    minimumTouchTarget: normalizeNumber(options.minimumTouchTarget, 44, 44, 64),

    transitionDuration: normalizeNumber(
      options.transitionDuration,
      CONFIRM_DIALOG_DEFAULTS.transitionDuration,
      0,
      1000,
    ),

    padding: compact
      ? {
          xs: 2,
          sm: 2.5,
        }
      : {
          xs: 2.5,
          sm: 3,
        },

    titleVariant: compact ? "subtitle1" : "h6",

    gap: compact ? 1 : 1.5,
  };
}

/* =========================================================
 * 9. Component styles
 * ======================================================= */

export function createConfirmDialogStyles(theme, options = {}) {
  const variant = normalizeConfirmDialogVariant(options.variant);

  const tokens = resolveConfirmDialogThemeTokens(theme, options);

  const dimensions = resolveConfirmDialogDimensions(variant, {
    minimumTouchTarget: tokens.minimumTouchTarget,

    ...options.dimensions,
  });

  const compact = variant === CONFIRM_DIALOG_VARIANTS.COMPACT;

  const outlined = variant === CONFIRM_DIALOG_VARIANTS.OUTLINED;

  const elevated = variant === CONFIRM_DIALOG_VARIANTS.ELEVATED;

  const workspace = variant === CONFIRM_DIALOG_VARIANTS.WORKSPACE;

  const darkMode = tokens.mode === "dark";

  const focusStyles = {
    "&:focus-visible, &.Mui-focusVisible": {
      outline: `${tokens.focusRingWidth}px solid ` + tokens.colors.primary,

      outlineOffset: `${tokens.focusRingOffset}px`,
    },
  };

  return {
    paper: {
      position: "relative",

      backgroundColor: tokens.colors.surface,

      backgroundImage: "none",

      color: tokens.colors.text,

      borderRadius: `${tokens.radius * 1.5}px`,

      border:
        outlined || workspace
          ? `1px solid ${alpha(tokens.colors.accent, 0.3)}`
          : `1px solid ${tokens.colors.divider}`,

      boxShadow: outlined
        ? "none"
        : elevated
          ? theme.shadows[12]
          : theme.shadows[8],

      overflow: "hidden",

      "&.MuiDialog-paperFullScreen": {
        borderRadius: 0,

        border: 0,

        maxWidth: "100%",

        margin: 0,
      },

      "@media (forced-colors: active)": {
        border: "1px solid CanvasText",

        boxShadow: "none",
      },

      "@media (prefers-reduced-motion: reduce)": {
        "& *": {
          animation: "none !important",

          transition: "none !important",
        },
      },
    },

    titleContainer: {
      display: "flex",

      alignItems: "flex-start",

      justifyContent: "space-between",

      gap: 1.5,

      p: dimensions.padding,

      pb: 1.5,

      flexShrink: 0,
    },

    titleGroup: {
      display: "flex",

      alignItems: "center",

      gap: dimensions.gap,

      flex: 1,

      minWidth: 0,
    },

    title: {
      fontWeight: 700,

      lineHeight: 1.4,

      color: tokens.colors.text,

      overflowWrap: "anywhere",

      minWidth: 0,
    },

    subtitle: {
      color: tokens.colors.secondaryText,

      overflowWrap: "anywhere",

      mt: 0.5,
    },

    icon: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      width: dimensions.iconContainerSize,

      height: dimensions.iconContainerSize,

      flexShrink: 0,

      borderRadius: `${tokens.radius * 1.5}px`,

      color: tokens.colors.accent,

      backgroundColor: alpha(tokens.colors.accent, darkMode ? 0.14 : 0.08),

      border: `1px solid ${alpha(tokens.colors.accent, 0.16)}`,

      "& .MuiSvgIcon-root": {
        fontSize: dimensions.iconSize,
      },

      "@media (forced-colors: active)": {
        borderColor: "CanvasText",
      },
    },

    closeButton: {
      width: dimensions.minimumTouchTarget,

      height: dimensions.minimumTouchTarget,

      flexShrink: 0,

      color: tokens.colors.secondaryText,

      ...focusStyles,
    },

    content: {
      display: "flex",

      flexDirection: "column",

      gap: dimensions.gap,

      px: dimensions.padding,

      pt: 1,

      pb: dimensions.padding,

      minWidth: 0,

      overflowY: "auto",
    },

    description: {
      color: tokens.colors.secondaryText,

      lineHeight: 1.7,

      whiteSpace: "pre-line",

      overflowWrap: "anywhere",
    },

    item: {
      display: "flex",

      flexDirection: "column",

      gap: 0.5,

      minWidth: 0,

      p: 1.5,

      border: `1px solid ${tokens.colors.divider}`,

      borderRadius: `${tokens.radius}px`,

      backgroundColor: alpha(tokens.colors.primary, darkMode ? 0.05 : 0.025),
    },

    itemLabel: {
      color: tokens.colors.secondaryText,

      fontWeight: 500,
    },

    itemName: {
      color: tokens.colors.text,

      fontWeight: 600,

      overflowWrap: "anywhere",
    },

    warning: {
      alignItems: "flex-start",

      borderRadius: `${tokens.radius}px`,

      overflowWrap: "anywhere",

      "& .MuiAlert-message": {
        minWidth: 0,
      },
    },

    confirmation: {
      display: "flex",

      flexDirection: "column",

      gap: 1,

      minWidth: 0,
    },

    confirmationInstruction: {
      color: tokens.colors.secondaryText,

      lineHeight: 1.6,

      overflowWrap: "anywhere",
    },

    confirmationPhrase: {
      display: "inline",

      fontFamily: "monospace",

      fontWeight: 700,

      color: tokens.colors.text,

      userSelect: "text",

      overflowWrap: "anywhere",
    },

    confirmationInput: {
      "& .MuiInputBase-root": {
        minHeight: dimensions.minimumTouchTarget,
      },

      "& .MuiInputBase-input": {
        fontFamily: "monospace",
      },

      "& .MuiFormHelperText-root": {
        overflowWrap: "anywhere",
      },
    },

    actions: {
      display: "flex",

      flexDirection: {
        xs: "column",
        sm: "row",
      },

      alignItems: {
        xs: "stretch",
        sm: "center",
      },

      justifyContent: "flex-end",

      flexWrap: "wrap",

      gap: 1,

      p: dimensions.padding,

      pt: 1.5,

      flexShrink: 0,

      "& > :not(style) ~ :not(style)": {
        margin: 0,
      },
    },

    button: {
      minHeight: dimensions.minimumTouchTarget,

      minWidth: {
        xs: 0,
        sm: compact ? 88 : 104,
      },

      px: 2,

      fontWeight: 600,

      textTransform: "none",

      borderRadius: `${tokens.radius}px`,

      overflowWrap: "anywhere",

      ...focusStyles,
    },

    error: {
      overflowWrap: "anywhere",

      borderRadius: `${tokens.radius}px`,
    },

    loading: {
      display: "flex",

      alignItems: "center",

      gap: 1,

      color: tokens.colors.secondaryText,
    },

    customContent: {
      minWidth: 0,

      maxWidth: "100%",

      overflowWrap: "anywhere",
    },

    visuallyHidden: {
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
  };
}

/* =========================================================
 * 10. Controlled and uncontrolled dialog state
 *
 * Controlled consumers own the open prop.
 *
 * onOpenChange is synchronous and may return false
 * to reject an open-state change.
 * ======================================================= */

export function useConfirmDialogOpenState({
  open,

  defaultOpen = false,

  onOpenChange,
} = {}) {
  const controlled = typeof open === "boolean";

  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));

  const resolvedOpen = controlled ? open : internalOpen;

  const requestOpenChange = useCallback(
    (nextOpen, context = {}) => {
      const normalized = Boolean(nextOpen);

      if (normalized === resolvedOpen) {
        return true;
      }

      const accepted = onOpenChange?.(normalized, context);

      if (accepted === false) {
        return false;
      }

      if (!controlled) {
        setInternalOpen(normalized);
      }

      return true;
    },
    [controlled, resolvedOpen, onOpenChange],
  );

  return {
    open: resolvedOpen,

    controlled,

    requestOpenChange,
  };
}

/* =========================================================
 * 11. Main confirmation controller
 *
 * Shared execution lock prevents duplicate confirm,
 * cancel and discard operations.
 *
 * All asynchronous callbacks receive an AbortSignal.
 *
 * Returning false from an operation callback keeps
 * the dialog open.
 *
 * No automatic retry or business operation is performed.
 * ======================================================= */

export function useConfirmDialogController(options = {}) {
  const configuration = resolveConfirmDialogConfiguration(options);

  const openState = useConfirmDialogOpenState({
    open: options.open,

    defaultOpen: options.defaultOpen,

    onOpenChange: options.onOpenChange,
  });

  const mountedRef = useRef(false);

  const executionRef = useRef(null);

  const openRef = useRef(openState.open);

  const [pendingAction, setPendingAction] = useState(null);

  const [confirmationValue, setConfirmationValue] = useState("");

  const [confirmationTouched, setConfirmationTouched] = useState(false);

  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      executionRef.current?.controller.abort();

      executionRef.current = null;
    };
  }, []);

  useEffect(() => {
    openRef.current = openState.open;

    if (!openState.open) {
      executionRef.current?.controller.abort();

      executionRef.current = null;

      setPendingAction(null);

      setActionError(null);

      setConfirmationTouched(false);

      if (options.resetConfirmationOnClose !== false) {
        setConfirmationValue("");
      }
    }
  }, [openState.open, options.resetConfirmationOnClose]);

  const confirmationValidation = validateTypedConfirmation(
    confirmationValue,
    configuration.confirmationText,
    {
      required: configuration.requireTypedConfirmation,

      caseSensitive: configuration.confirmationCaseSensitive,

      trim: configuration.trimConfirmation,
    },
  );

  const externallyLoading = options.loading === true;

  const busy = externallyLoading || pendingAction !== null;

  const disabled = options.disabled === true;

  const confirmDisabled =
    disabled ||
    busy ||
    options.confirmDisabled === true ||
    !configuration.validConfirmationConfiguration ||
    !confirmationValidation.valid ||
    typeof options.onConfirm !== "function";

  const discardDisabled =
    disabled ||
    busy ||
    options.discardDisabled === true ||
    typeof options.onDiscard !== "function";

  const cancelDisabled = busy || options.cancelDisabled === true;

  const changeConfirmation = useCallback(
    (value) => {
      if (disabled || busy || executionRef.current) {
        return;
      }

      setConfirmationValue(
        normalizeText(value).slice(0, configuration.maximumConfirmationLength),
      );

      setActionError(null);
    },
    [disabled, busy, configuration.maximumConfirmationLength],
  );

  const touchConfirmation = useCallback(() => {
    setConfirmationTouched(true);
  }, []);

  const clearError = useCallback(() => {
    setActionError(null);
  }, []);

  const executeAction = async (
    action,
    {
      event,

      reason = action,
    } = {},
  ) => {
    if (
      !mountedRef.current ||
      !openRef.current ||
      executionRef.current ||
      externallyLoading
    ) {
      return false;
    }

    if (action === "confirm" && confirmDisabled) {
      if (configuration.requireTypedConfirmation) {
        setConfirmationTouched(true);
      }

      return false;
    }

    if (action === "discard" && discardDisabled) {
      return false;
    }

    if (action === "cancel" && cancelDisabled) {
      return false;
    }

    const abortController = new AbortController();

    const execution = {
      action,

      controller: abortController,
    };

    executionRef.current = execution;

    setPendingAction(action);

    setActionError(null);

    const context = {
      action,

      reason,

      type: configuration.type,

      destructive: configuration.destructive,

      item: options.item,

      itemName: options.itemName,

      itemCount: options.itemCount,

      confirmationValue,

      signal: abortController.signal,

      event,
    };

    const isActive = () =>
      mountedRef.current &&
      openRef.current &&
      !abortController.signal.aborted &&
      executionRef.current === execution;

    let operationCompleted = false;

    try {
      const startAllowed = await options.onActionStart?.(context);

      if (startAllowed === false || !isActive()) {
        return false;
      }

      let result;

      if (action === "confirm") {
        result = await options.onConfirm(context);
      } else if (action === "discard") {
        result = await options.onDiscard(context);
      } else {
        result = await options.onCancel?.(context);
      }

      if (result === false || !isActive()) {
        return false;
      }

      operationCompleted = true;

      try {
        await options.onActionComplete?.(result, context);
      } catch {
        // Observer failures must not cause a
        // successful operation to be repeated.
      }

      if (!isActive()) {
        return true;
      }

      const shouldClose =
        action === "confirm"
          ? options.closeOnConfirm !== false
          : action === "discard"
            ? options.closeOnDiscard !== false
            : options.closeOnCancel !== false;

      if (shouldClose) {
        const closeContext = {
          ...context,

          result,
        };

        let closeAllowed = true;

        try {
          closeAllowed =
            (await options.onBeforeClose?.(closeContext)) !== false;
        } catch {
          closeAllowed = false;
        }

        if (!isActive()) {
          return true;
        }

        if (closeAllowed) {
          try {
            const accepted = openState.requestOpenChange(false, closeContext);

            if (accepted) {
              try {
                options.onClose?.(event, reason, closeContext);
              } catch {
                // Close observers do not change
                // the completed operation result.
              }
            }
          } catch {
            setActionError(
              options.cancelErrorMessage ??
                CONFIRM_DIALOG_DEFAULTS.cancelErrorMessage,
            );
          }
        }
      }

      return true;
    } catch (error) {
      if (!isActive() || error?.name === "AbortError") {
        return false;
      }

      if (operationCompleted) {
        return true;
      }

      setActionError(
        action === "cancel"
          ? (options.cancelErrorMessage ??
              CONFIRM_DIALOG_DEFAULTS.cancelErrorMessage)
          : (options.errorMessage ?? CONFIRM_DIALOG_DEFAULTS.errorMessage),
      );

      try {
        await options.onActionError?.(error, context);
      } catch {
        // Prevent unhandled error-reporting failures.
      }

      return false;
    } finally {
      if (executionRef.current === execution) {
        executionRef.current = null;

        if (mountedRef.current) {
          setPendingAction(null);
        }
      }
    }
  };

  const confirm = (event) =>
    executeAction("confirm", {
      event,

      reason: CONFIRM_DIALOG_CLOSE_REASONS.CONFIRM,
    });

  const discard = (event) =>
    executeAction("discard", {
      event,

      reason: CONFIRM_DIALOG_CLOSE_REASONS.DISCARD,
    });

  const cancel = (
    event,

    reason = CONFIRM_DIALOG_CLOSE_REASONS.CANCEL,
  ) => {
    if (
      reason === CONFIRM_DIALOG_CLOSE_REASONS.ESCAPE &&
      options.closeOnEscape === false
    ) {
      return Promise.resolve(false);
    }

    if (
      reason === CONFIRM_DIALOG_CLOSE_REASONS.BACKDROP &&
      options.closeOnBackdrop !== true
    ) {
      return Promise.resolve(false);
    }

    return executeAction("cancel", {
      event,
      reason,
    });
  };

  const show = (event) => {
    if (disabled || busy || executionRef.current) {
      return false;
    }

    return openState.requestOpenChange(true, {
      reason: CONFIRM_DIALOG_CLOSE_REASONS.PROGRAMMATIC,

      event,
    });
  };

  return {
    configuration,

    open: openState.open,

    controlled: openState.controlled,

    disabled,

    busy,

    pendingAction,

    externallyLoading,

    confirmationValue,

    confirmationTouched,

    confirmationValidation,

    confirmDisabled,

    discardDisabled,

    cancelDisabled,

    actionError,

    changeConfirmation,

    touchConfirmation,

    clearError,

    confirm,

    discard,

    cancel,

    show,
  };
}

/* =========================================================
 * 12. Dialog icon
 * ======================================================= */

export const ConfirmDialogIcon = memo(function ConfirmDialogIcon({
  icon,

  styles,

  sx,
}) {
  const content = renderIcon(icon);

  if (!content) {
    return null;
  }

  return (
    <Box
      aria-hidden="true"
      data-testid={CONFIRM_DIALOG_TEST_IDS.icon}
      sx={mergeConfirmDialogSx(styles.icon, sx)}
    >
      {content}
    </Box>
  );
});

/* =========================================================
 * 13. Dialog heading
 * ======================================================= */

export const ConfirmDialogHeading = memo(function ConfirmDialogHeading({
  titleId,

  title,

  subtitle,

  icon,

  showIcon = true,

  showCloseButton = true,

  closeLabel = "Close confirmation dialog",

  busy = false,

  cancelDisabled = false,

  reducedMotion = false,

  autoFocusClose = false,

  onClose,

  iconSlot,

  titleSlot,

  subtitleSlot,

  styles,

  dimensions,

  sx,

  titleSx,

  iconSx,
}) {
  return (
    <DialogTitle
      component="div"
      sx={mergeConfirmDialogSx(styles.titleContainer, sx)}
    >
      <Box sx={styles.titleGroup}>
        {showIcon &&
          (iconSlot ?? (
            <ConfirmDialogIcon icon={icon} styles={styles} sx={iconSx} />
          ))}

        <Box
          sx={{
            flex: 1,
            minWidth: 0,
          }}
        >
          <Typography
            id={titleId}
            component="h2"
            variant={dimensions.titleVariant}
            data-testid={CONFIRM_DIALOG_TEST_IDS.title}
            sx={mergeConfirmDialogSx(styles.title, titleSx)}
          >
            {titleSlot ?? title}
          </Typography>

          {hasContent(subtitleSlot ?? subtitle) && (
            <Typography component="div" variant="caption" sx={styles.subtitle}>
              {subtitleSlot ?? subtitle}
            </Typography>
          )}
        </Box>
      </Box>

      {showCloseButton && (
        <Tooltip title={closeLabel} disableInteractive>
          <span>
            <IconButton
              type="button"
              autoFocus={autoFocusClose && !busy && !cancelDisabled}
              disabled={busy || cancelDisabled}
              disableRipple={reducedMotion}
              aria-label={closeLabel}
              onClick={onClose}
              data-testid={CONFIRM_DIALOG_TEST_IDS.close}
              sx={styles.closeButton}
            >
              <CloseRounded />
            </IconButton>
          </span>
        </Tooltip>
      )}
    </DialogTitle>
  );
});

/* =========================================================
 * 14. Selected item information
 * ======================================================= */

export const ConfirmDialogItem = memo(function ConfirmDialogItem({
  itemName,

  itemCount,

  itemLabel = "Selected item",

  itemsLabel = "Selected items",

  itemSlot,

  styles,

  sx,
}) {
  const validCount = Number.isSafeInteger(itemCount) && itemCount > 0;

  if (hasContent(itemSlot)) {
    return itemSlot;
  }

  if (!hasContent(itemName) && !validCount) {
    return null;
  }

  return (
    <Box sx={mergeConfirmDialogSx(styles.item, sx)}>
      <Typography variant="caption" sx={styles.itemLabel}>
        {validCount && itemCount > 1 ? itemsLabel : itemLabel}
      </Typography>

      {hasContent(itemName) && (
        <Typography variant="body2" sx={styles.itemName}>
          {itemName}
        </Typography>
      )}

      {validCount && (
        <Typography variant="caption" color="text.secondary">
          {itemCount} {itemCount === 1 ? "item selected" : "items selected"}
        </Typography>
      )}
    </Box>
  );
});

/* =========================================================
 * 15. Warning message
 * ======================================================= */

export const ConfirmDialogWarning = memo(function ConfirmDialogWarning({
  warning,

  severity = "warning",

  styles,

  sx,
}) {
  if (!hasContent(warning)) {
    return null;
  }

  const resolvedSeverity = ["error", "warning", "success", "info"].includes(
    severity,
  )
    ? severity
    : "warning";

  return (
    <Alert
      severity={resolvedSeverity}
      variant="outlined"
      role="note"
      data-testid={CONFIRM_DIALOG_TEST_IDS.warning}
      sx={mergeConfirmDialogSx(styles.warning, sx)}
    >
      {warning}
    </Alert>
  );
});

/* =========================================================
 * 16. Typed confirmation input
 *
 * Paste is intentionally supported.
 *
 * Enter does not submit the confirmation dialog.
 * Destructive actions require explicit activation
 * of the confirmation button.
 * ======================================================= */

export const ConfirmDialogTypedInput = memo(function ConfirmDialogTypedInput({
  id,

  controller,

  label = "Confirmation text",

  placeholder = "Enter confirmation text",

  instruction,

  helperText,

  mismatchMessage = "The confirmation text does not match.",

  requiredMessage = "Enter the required confirmation text.",

  autoFocus = false,

  styles,

  sx,
}) {
  const configuration = controller.configuration;

  if (!configuration.requireTypedConfirmation) {
    return null;
  }

  if (!configuration.validConfirmationConfiguration) {
    return (
      <Alert severity="error" variant="outlined" sx={styles.error}>
        Confirmation is unavailable because the required confirmation text is
        not configured correctly.
      </Alert>
    );
  }

  const instructionId = `${id}-instruction`;

  const helperId = `${id}-helper-text`;

  const validation = controller.confirmationValidation;

  const invalid = controller.confirmationTouched && !validation.valid;

  const resolvedHelperText = invalid
    ? validation.empty
      ? requiredMessage
      : mismatchMessage
    : (helperText ??
      (configuration.confirmationCaseSensitive
        ? "Confirmation text is case-sensitive."
        : "Confirmation text is not case-sensitive."));

  return (
    <Box sx={styles.confirmation}>
      <Typography
        id={instructionId}
        component="div"
        variant="body2"
        sx={styles.confirmationInstruction}
      >
        {instruction ?? (
          <>
            To continue, enter{" "}
            <Box component="code" sx={styles.confirmationPhrase}>
              {configuration.confirmationText}
            </Box>{" "}
            in the field below.
          </>
        )}
      </Typography>

      <TextField
        id={id}
        name="confirmation"
        label={label}
        placeholder={placeholder}
        value={controller.confirmationValue}
        onChange={(event) => {
          controller.changeConfirmation(event.target.value);
        }}
        onBlur={controller.touchConfirmation}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();

            event.stopPropagation();

            controller.touchConfirmation();
          }
        }}
        autoFocus={autoFocus && !controller.disabled && !controller.busy}
        disabled={controller.disabled || controller.busy}
        error={invalid}
        helperText={resolvedHelperText}
        autoComplete="off"
        fullWidth
        required
        size="small"
        slotProps={{
          htmlInput: {
            maxLength: configuration.maximumConfirmationLength,

            spellCheck: false,

            autoCapitalize: "none",

            "aria-describedby": `${instructionId} ${helperId}`,

            "data-testid": CONFIRM_DIALOG_TEST_IDS.input,
          },

          formHelperText: {
            id: helperId,
          },
        }}
        sx={mergeConfirmDialogSx(styles.confirmationInput, sx)}
      />
    </Box>
  );
});

/* =========================================================
 * 17. Loading indicator
 * ======================================================= */

export const ConfirmDialogLoadingIndicator = memo(
  function ConfirmDialogLoadingIndicator({
    label = "Processing...",

    reducedMotion = false,

    styles,
  }) {
    return (
      <Box
        role="status"
        data-testid={CONFIRM_DIALOG_TEST_IDS.loading}
        sx={styles.loading}
      >
        {reducedMotion ? (
          <Box component="span" aria-hidden="true">
            …
          </Box>
        ) : (
          <CircularProgress size={18} thickness={4} aria-hidden="true" />
        )}

        <Typography component="span" variant="caption">
          {label}
        </Typography>
      </Box>
    );
  },
);

/* =========================================================
 * 18. Action button loading icon
 * ======================================================= */

function ConfirmDialogButtonIcon({
  loading,

  reducedMotion,

  icon,
}) {
  if (!loading) {
    return renderIcon(icon);
  }

  if (reducedMotion) {
    return (
      <Box component="span" aria-hidden="true">
        …
      </Box>
    );
  }

  return <CircularProgress size={16} color="inherit" aria-hidden="true" />;
}

/* =========================================================
 * 19. Confirmation action buttons
 *
 * Custom button props are restricted to presentation.
 *
 * Consumers cannot accidentally override internal
 * disabled, loading or confirmation handlers through
 * arbitrary button props.
 * ======================================================= */

const BUTTON_VARIANTS = Object.freeze(["contained", "outlined", "text"]);

const BUTTON_COLORS = Object.freeze([
  "inherit",
  "primary",
  "secondary",
  "success",
  "warning",
  "error",
  "info",
]);

function resolveButtonVariant(value, fallback) {
  return BUTTON_VARIANTS.includes(value) ? value : fallback;
}

function resolveButtonColor(value, fallback) {
  return BUTTON_COLORS.includes(value) ? value : fallback;
}

export const ConfirmDialogActionButtons = memo(
  function ConfirmDialogActionButtons({
    controller,

    showCancelButton = true,

    showConfirmButton = true,

    showDiscardButton = false,

    confirmIcon,

    cancelIcon,

    discardIcon = UndoRounded,

    confirmButtonProps = {},

    cancelButtonProps = {},

    discardButtonProps = {},

    loadingLabel = "Processing...",

    cancelLoadingLabel = "Closing...",

    discardLoadingLabel = "Discarding...",

    reducedMotion = false,

    styles,
  }) {
    const configuration = controller.configuration;

    const confirming =
      controller.pendingAction === "confirm" ||
      (controller.externallyLoading && controller.pendingAction === null);

    const cancelling = controller.pendingAction === "cancel";

    const discarding = controller.pendingAction === "discard";

    return (
      <>
        {showCancelButton && (
          <Button
            type="button"
            variant={resolveButtonVariant(
              cancelButtonProps.variant,
              "outlined",
            )}
            color={resolveButtonColor(cancelButtonProps.color, "inherit")}
            autoFocus={
              configuration.autoFocus === "cancel" && !controller.cancelDisabled
            }
            disabled={controller.cancelDisabled}
            disableElevation
            disableRipple={reducedMotion}
            aria-busy={cancelling || undefined}
            startIcon={
              <ConfirmDialogButtonIcon
                loading={cancelling}
                reducedMotion={reducedMotion}
                icon={cancelIcon}
              />
            }
            onClick={(event) => {
              void controller.cancel(event);
            }}
            data-testid={CONFIRM_DIALOG_TEST_IDS.cancel}
            sx={mergeConfirmDialogSx(styles.button, cancelButtonProps.sx)}
          >
            {cancelling ? cancelLoadingLabel : configuration.cancelLabel}
          </Button>
        )}

        {showDiscardButton && (
          <Button
            type="button"
            variant={resolveButtonVariant(
              discardButtonProps.variant,
              "outlined",
            )}
            color={resolveButtonColor(discardButtonProps.color, "error")}
            disabled={controller.discardDisabled}
            disableElevation
            disableRipple={reducedMotion}
            aria-busy={discarding || undefined}
            startIcon={
              <ConfirmDialogButtonIcon
                loading={discarding}
                reducedMotion={reducedMotion}
                icon={discardIcon}
              />
            }
            onClick={(event) => {
              void controller.discard(event);
            }}
            data-testid={CONFIRM_DIALOG_TEST_IDS.discard}
            sx={mergeConfirmDialogSx(styles.button, discardButtonProps.sx)}
          >
            {discarding ? discardLoadingLabel : configuration.discardLabel}
          </Button>
        )}

        {showConfirmButton && (
          <Button
            type="button"
            variant={resolveButtonVariant(
              confirmButtonProps.variant,
              "contained",
            )}
            color={resolveButtonColor(
              confirmButtonProps.color,
              configuration.severity,
            )}
            autoFocus={
              configuration.autoFocus === "confirm" &&
              !controller.confirmDisabled
            }
            disabled={controller.confirmDisabled}
            disableElevation
            disableRipple={reducedMotion}
            aria-busy={confirming || undefined}
            startIcon={
              <ConfirmDialogButtonIcon
                loading={confirming}
                reducedMotion={reducedMotion}
                icon={
                  confirmIcon === false
                    ? null
                    : (confirmIcon ?? configuration.icon)
                }
              />
            }
            onClick={(event) => {
              void controller.confirm(event);
            }}
            data-testid={CONFIRM_DIALOG_TEST_IDS.confirm}
            sx={mergeConfirmDialogSx(styles.button, confirmButtonProps.sx)}
          >
            {confirming ? loadingLabel : configuration.confirmLabel}
          </Button>
        )}
      </>
    );
  },
);

/* =========================================================
 * 20. Main ConfirmDialog component
 *
 * Material UI Dialog provides:
 * - Modal focus containment
 * - Focus restoration
 * - Escape event handling
 * - Scroll locking
 * - Accessible dialog semantics
 *
 * These protections are not disabled by default.
 * ======================================================= */

const ConfirmDialog = memo(
  forwardRef(function ConfirmDialog(
    {
      id,

      open,

      defaultOpen = CONFIRM_DIALOG_DEFAULTS.defaultOpen,

      onOpenChange,

      onClose,

      onBeforeClose,

      type = CONFIRM_DIALOG_DEFAULTS.type,

      variant = CONFIRM_DIALOG_DEFAULTS.variant,

      severity,

      destructive,

      title,

      subtitle,

      description,

      warning,

      warningSeverity = "warning",

      icon,

      item,

      itemName,

      itemCount,

      itemLabel,

      itemsLabel,

      onConfirm,

      onCancel,

      onDiscard,

      onActionStart,

      onActionComplete,

      onActionError,

      confirmLabel,

      cancelLabel,

      discardLabel,

      confirmIcon,

      cancelIcon,

      discardIcon,

      loadingLabel = CONFIRM_DIALOG_DEFAULTS.loadingLabel,

      cancelLoadingLabel = "Closing...",

      discardLoadingLabel = "Discarding...",

      errorMessage = CONFIRM_DIALOG_DEFAULTS.errorMessage,

      cancelErrorMessage = CONFIRM_DIALOG_DEFAULTS.cancelErrorMessage,

      error,

      disabled = CONFIRM_DIALOG_DEFAULTS.disabled,

      loading = CONFIRM_DIALOG_DEFAULTS.loading,

      confirmDisabled = false,

      cancelDisabled = false,

      discardDisabled = false,

      closeOnConfirm = CONFIRM_DIALOG_DEFAULTS.closeOnConfirm,

      closeOnCancel = CONFIRM_DIALOG_DEFAULTS.closeOnCancel,

      closeOnDiscard = CONFIRM_DIALOG_DEFAULTS.closeOnDiscard,

      closeOnEscape = CONFIRM_DIALOG_DEFAULTS.closeOnEscape,

      closeOnBackdrop = CONFIRM_DIALOG_DEFAULTS.closeOnBackdrop,

      showCloseButton = CONFIRM_DIALOG_DEFAULTS.showCloseButton,

      showIcon = CONFIRM_DIALOG_DEFAULTS.showIcon,

      showDivider = CONFIRM_DIALOG_DEFAULTS.showDivider,

      showCancelButton = CONFIRM_DIALOG_DEFAULTS.showCancelButton,

      showConfirmButton = CONFIRM_DIALOG_DEFAULTS.showConfirmButton,

      showDiscardButton,

      requireTypedConfirmation,

      autoRequireTypedConfirmation = false,

      confirmationText,

      confirmationCaseSensitive = CONFIRM_DIALOG_DEFAULTS.confirmationCaseSensitive,

      trimConfirmation = CONFIRM_DIALOG_DEFAULTS.trimConfirmation,

      maximumConfirmationLength = CONFIRM_DIALOG_DEFAULTS.maximumConfirmationLength,

      resetConfirmationOnClose = CONFIRM_DIALOG_DEFAULTS.resetConfirmationOnClose,

      confirmationLabel,

      confirmationPlaceholder,

      confirmationInstruction,

      confirmationHelperText,

      confirmationMismatchMessage,

      confirmationRequiredMessage,

      fullWidth = CONFIRM_DIALOG_DEFAULTS.fullWidth,

      maxWidth = CONFIRM_DIALOG_DEFAULTS.maxWidth,

      fullScreen,

      fullScreenOnMobile = CONFIRM_DIALOG_DEFAULTS.fullScreenOnMobile,

      mobileBreakpoint = CONFIRM_DIALOG_DEFAULTS.mobileBreakpoint,

      autoFocus = CONFIRM_DIALOG_DEFAULTS.autoFocus,

      reducedMotion = false,

      transitionDuration = CONFIRM_DIALOG_DEFAULTS.transitionDuration,

      keepMounted = false,

      closeLabel = "Close confirmation dialog",

      ariaLabel,

      dimensions,

      confirmButtonProps,

      cancelButtonProps,

      discardButtonProps,

      trigger,

      triggerLabel,

      triggerIcon,

      triggerDisabled = false,

      triggerSx,

      titleSlot,

      subtitleSlot,

      descriptionSlot,

      iconSlot,

      warningSlot,

      itemSlot,

      contentSlot,

      actionSlot,

      beforeActions,

      afterActions,

      loadingSlot,

      footerSlot,

      children,

      titleSx,

      headingSx,

      iconSx,

      descriptionSx,

      warningSx,

      itemSx,

      confirmationSx,

      contentSx,

      actionsSx,

      paperSx,

      sx,
    },
    ref,
  ) {
    const theme = useTheme();

    const generatedId = useId();

    const dialogId = id ?? `jewelcad-confirm-dialog-${generatedId}`;

    const titleId = `${dialogId}-title`;

    const descriptionId = `${dialogId}-description`;

    const confirmationId = `${dialogId}-confirmation`;

    const resolvedBreakpoint = theme.breakpoints.keys.includes(mobileBreakpoint)
      ? mobileBreakpoint
      : "sm";

    const mobile = useMediaQuery(theme.breakpoints.down(resolvedBreakpoint), {
      noSsr: true,
    });

    const systemReducedMotion = useMediaQuery(
      "(prefers-reduced-motion: reduce)",
      {
        noSsr: true,
      },
    );

    const controller = useConfirmDialogController({
      open,

      defaultOpen,

      onOpenChange,

      onClose,

      onBeforeClose,

      type,

      variant,

      severity,

      destructive,

      title,

      description,

      warning,

      icon,

      item,

      itemName,

      itemCount,

      onConfirm,

      onCancel,

      onDiscard,

      onActionStart,

      onActionComplete,

      onActionError,

      confirmLabel,

      cancelLabel,

      discardLabel,

      errorMessage,

      cancelErrorMessage,

      disabled,

      loading,

      confirmDisabled,

      cancelDisabled,

      discardDisabled,

      closeOnConfirm,

      closeOnCancel,

      closeOnDiscard,

      closeOnEscape,

      closeOnBackdrop,

      requireTypedConfirmation,

      autoRequireTypedConfirmation,

      confirmationText,

      confirmationCaseSensitive,

      trimConfirmation,

      maximumConfirmationLength,

      resetConfirmationOnClose,

      autoFocus,
    });

    const configuration = controller.configuration;

    const tokens = resolveConfirmDialogThemeTokens(theme, {
      severity: configuration.severity,

      reducedMotion: reducedMotion || systemReducedMotion,
    });

    const resolvedDimensions = {
      minimumTouchTarget: tokens.minimumTouchTarget,

      ...dimensions,

      transitionDuration,
    };

    const componentDimensions = resolveConfirmDialogDimensions(
      configuration.variant,
      resolvedDimensions,
    );

    const styles = createConfirmDialogStyles(theme, {
      variant: configuration.variant,

      severity: configuration.severity,

      reducedMotion: tokens.reducedMotion,

      dimensions: resolvedDimensions,
    });

    const resolvedFullScreen =
      typeof fullScreen === "boolean"
        ? fullScreen
        : fullScreenOnMobile && mobile;

    const resolvedDescription = descriptionSlot ?? configuration.description;

    const resolvedTitle = titleSlot ?? configuration.title;

    const hasTitle = hasContent(resolvedTitle);

    const hasDescription = hasContent(resolvedDescription);

    const resolvedShowDiscardButton =
      typeof showDiscardButton === "boolean"
        ? showDiscardButton
        : configuration.type === CONFIRM_DIALOG_TYPES.UNSAVED_CHANGES &&
          typeof onDiscard === "function";

    const resolvedError =
      controller.actionError ??
      (typeof error === "string" ? error : error ? errorMessage : null);

    const handleDialogClose = (event, reason) => {
      void controller.cancel(event, reason);
    };

    const handleCloseButton = (event) => {
      void controller.cancel(event, CONFIRM_DIALOG_CLOSE_REASONS.CLOSE_BUTTON);
    };

    const actionContext = {
      open: controller.open,

      busy: controller.busy,

      disabled: controller.disabled,

      pendingAction: controller.pendingAction,

      confirmationValue: controller.confirmationValue,

      confirmationValid: controller.confirmationValidation.valid,

      confirmDisabled: controller.confirmDisabled,

      cancelDisabled: controller.cancelDisabled,

      discardDisabled: controller.discardDisabled,

      confirm: controller.confirm,

      cancel: controller.cancel,

      discard: controller.discard,
    };

    const resolvedTrigger =
      typeof trigger === "function"
        ? trigger({
            open: controller.open,

            disabled: disabled || triggerDisabled || controller.busy,

            show: controller.show,
          })
        : trigger;

    return (
      <Fragment>
        {resolvedTrigger ??
          (hasContent(triggerLabel) ? (
            <Button
              type="button"
              variant="outlined"
              color={configuration.severity}
              disabled={disabled || triggerDisabled || controller.busy}
              startIcon={renderIcon(triggerIcon)}
              onClick={(event) => {
                controller.show(event);
              }}
              aria-haspopup="dialog"
              aria-expanded={controller.open}
              data-testid={CONFIRM_DIALOG_TEST_IDS.trigger}
              sx={mergeConfirmDialogSx(styles.button, triggerSx)}
            >
              {triggerLabel}
            </Button>
          ) : null)}

        <Dialog
          ref={ref}
          id={dialogId}
          open={controller.open}
          onClose={handleDialogClose}
          fullWidth={fullWidth}
          maxWidth={normalizeConfirmDialogMaxWidth(maxWidth)}
          fullScreen={resolvedFullScreen}
          keepMounted={keepMounted}
          disableEscapeKeyDown={
            !closeOnEscape || controller.busy || controller.cancelDisabled
          }
          disableAutoFocus={false}
          disableEnforceFocus={false}
          disableRestoreFocus={false}
          disableScrollLock={false}
          scroll="paper"
          transitionDuration={
            tokens.reducedMotion ? 0 : componentDimensions.transitionDuration
          }
          aria-labelledby={!ariaLabel && hasTitle ? titleId : undefined}
          aria-describedby={hasDescription ? descriptionId : undefined}
          data-testid={CONFIRM_DIALOG_TEST_IDS.root}
          data-dialog-type={configuration.type}
          data-variant={configuration.variant}
          data-theme={tokens.mode}
          data-destructive={String(configuration.destructive)}
          data-busy={String(controller.busy)}
          slotProps={{
            paper: {
              role: configuration.destructive ? "alertdialog" : "dialog",

              "aria-modal": true,

              "aria-label":
                ariaLabel ?? (hasTitle ? undefined : "Confirmation dialog"),

              "aria-busy": controller.busy || undefined,

              "data-testid": CONFIRM_DIALOG_TEST_IDS.paper,

              sx: mergeConfirmDialogSx(styles.paper, paperSx),
            },

            backdrop: {
              transitionDuration: tokens.reducedMotion
                ? 0
                : componentDimensions.transitionDuration,

              sx: {
                backgroundColor: alpha(
                  theme.palette.common.black,
                  tokens.mode === "dark" ? 0.72 : 0.48,
                ),
              },
            },
          }}
          sx={sx}
        >
          <ConfirmDialogHeading
            titleId={titleId}
            title={configuration.title}
            subtitle={subtitle}
            icon={configuration.icon}
            showIcon={showIcon}
            showCloseButton={showCloseButton}
            closeLabel={closeLabel}
            busy={controller.busy}
            cancelDisabled={controller.cancelDisabled}
            reducedMotion={tokens.reducedMotion}
            autoFocusClose={configuration.autoFocus === "close"}
            onClose={handleCloseButton}
            iconSlot={iconSlot}
            titleSlot={titleSlot}
            subtitleSlot={subtitleSlot}
            styles={styles}
            dimensions={componentDimensions}
            sx={headingSx}
            titleSx={titleSx}
            iconSx={iconSx}
          />

          {showDivider && <Divider />}

          <DialogContent
            data-testid={CONFIRM_DIALOG_TEST_IDS.content}
            sx={mergeConfirmDialogSx(styles.content, contentSx)}
          >
            {hasDescription && (
              <Typography
                id={descriptionId}
                component="div"
                variant="body2"
                data-testid={CONFIRM_DIALOG_TEST_IDS.description}
                sx={mergeConfirmDialogSx(styles.description, descriptionSx)}
              >
                {resolvedDescription}
              </Typography>
            )}

            <ConfirmDialogItem
              itemName={itemName}
              itemCount={itemCount}
              itemLabel={itemLabel}
              itemsLabel={itemsLabel}
              itemSlot={itemSlot}
              styles={styles}
              sx={itemSx}
            />

            {warningSlot ?? (
              <ConfirmDialogWarning
                warning={configuration.warning}
                severity={warningSeverity}
                styles={styles}
                sx={warningSx}
              />
            )}

            {(hasContent(contentSlot) || hasContent(children)) && (
              <Box sx={styles.customContent}>
                {typeof contentSlot === "function"
                  ? contentSlot(actionContext)
                  : contentSlot}

                {children}
              </Box>
            )}

            <ConfirmDialogTypedInput
              id={confirmationId}
              controller={controller}
              label={confirmationLabel}
              placeholder={confirmationPlaceholder}
              instruction={confirmationInstruction}
              helperText={confirmationHelperText}
              mismatchMessage={confirmationMismatchMessage}
              requiredMessage={confirmationRequiredMessage}
              autoFocus={configuration.autoFocus === "input"}
              styles={styles}
              sx={confirmationSx}
            />

            {resolvedError && (
              <Alert
                severity="error"
                variant="outlined"
                role="alert"
                data-testid={CONFIRM_DIALOG_TEST_IDS.error}
                sx={styles.error}
              >
                {resolvedError}
              </Alert>
            )}

            {controller.busy &&
              (loadingSlot ?? (
                <ConfirmDialogLoadingIndicator
                  label={
                    controller.pendingAction === "cancel"
                      ? cancelLoadingLabel
                      : controller.pendingAction === "discard"
                        ? discardLoadingLabel
                        : loadingLabel
                  }
                  reducedMotion={tokens.reducedMotion}
                  styles={styles}
                />
              ))}

            {hasContent(footerSlot) && (
              <Box sx={styles.customContent}>{footerSlot}</Box>
            )}
          </DialogContent>

          {showDivider && <Divider />}

          <DialogActions
            disableSpacing
            data-testid={CONFIRM_DIALOG_TEST_IDS.actions}
            sx={mergeConfirmDialogSx(styles.actions, actionsSx)}
          >
            {beforeActions}

            {hasContent(actionSlot) ? (
              typeof actionSlot === "function" ? (
                actionSlot(actionContext)
              ) : (
                actionSlot
              )
            ) : (
              <ConfirmDialogActionButtons
                controller={controller}
                showCancelButton={showCancelButton}
                showConfirmButton={showConfirmButton}
                showDiscardButton={resolvedShowDiscardButton}
                confirmIcon={confirmIcon}
                cancelIcon={cancelIcon}
                discardIcon={discardIcon}
                confirmButtonProps={confirmButtonProps}
                cancelButtonProps={cancelButtonProps}
                discardButtonProps={discardButtonProps}
                loadingLabel={loadingLabel}
                cancelLoadingLabel={cancelLoadingLabel}
                discardLoadingLabel={discardLoadingLabel}
                reducedMotion={tokens.reducedMotion}
                styles={styles}
              />
            )}

            {afterActions}
          </DialogActions>
        </Dialog>
      </Fragment>
    );
  }),
);

ConfirmDialog.displayName = "ConfirmDialog";

/* =========================================================
 * 21. Visual variant factory
 * ======================================================= */

function createConfirmDialogVariant(displayName, variant, defaults = {}) {
  const Component = memo(
    forwardRef(function ConfirmDialogVariant(props, ref) {
      return (
        <ConfirmDialog {...defaults} {...props} ref={ref} variant={variant} />
      );
    }),
  );

  Component.displayName = displayName;

  return Component;
}

/* =========================================================
 * 22. Visual variants
 * ======================================================= */

export const StandardConfirmDialog = createConfirmDialogVariant(
  "StandardConfirmDialog",
  CONFIRM_DIALOG_VARIANTS.STANDARD,
);

export const CompactConfirmDialog = createConfirmDialogVariant(
  "CompactConfirmDialog",
  CONFIRM_DIALOG_VARIANTS.COMPACT,
  {
    fullScreenOnMobile: false,
  },
);

export const OutlinedConfirmDialog = createConfirmDialogVariant(
  "OutlinedConfirmDialog",
  CONFIRM_DIALOG_VARIANTS.OUTLINED,
);

export const ElevatedConfirmDialog = createConfirmDialogVariant(
  "ElevatedConfirmDialog",
  CONFIRM_DIALOG_VARIANTS.ELEVATED,
);

export const WorkspaceConfirmDialog = createConfirmDialogVariant(
  "WorkspaceConfirmDialog",
  CONFIRM_DIALOG_VARIANTS.WORKSPACE,
  {
    closeOnBackdrop: false,
  },
);

/* =========================================================
 * 23. Contextual confirmation factory
 * ======================================================= */

function createTypedConfirmDialog(displayName, type, defaults = {}) {
  const Component = memo(
    forwardRef(function TypedConfirmDialog(props, ref) {
      return <ConfirmDialog {...defaults} {...props} ref={ref} type={type} />;
    }),
  );

  Component.displayName = displayName;

  return Component;
}

/* =========================================================
 * 24. Standard business confirmation dialogs
 * ======================================================= */

export const DeleteConfirmDialog = createTypedConfirmDialog(
  "DeleteConfirmDialog",
  CONFIRM_DIALOG_TYPES.DELETE,
);

export const ArchiveConfirmDialog = createTypedConfirmDialog(
  "ArchiveConfirmDialog",
  CONFIRM_DIALOG_TYPES.ARCHIVE,
);

export const RestoreConfirmDialog = createTypedConfirmDialog(
  "RestoreConfirmDialog",
  CONFIRM_DIALOG_TYPES.RESTORE,
);

export const DiscardConfirmDialog = createTypedConfirmDialog(
  "DiscardConfirmDialog",
  CONFIRM_DIALOG_TYPES.DISCARD,
);

export const SaveConfirmDialog = createTypedConfirmDialog(
  "SaveConfirmDialog",
  CONFIRM_DIALOG_TYPES.SAVE,
  {
    confirmIcon: SaveOutlined,
  },
);

export const OverwriteConfirmDialog = createTypedConfirmDialog(
  "OverwriteConfirmDialog",
  CONFIRM_DIALOG_TYPES.OVERWRITE,
  {
    requireTypedConfirmation: true,
  },
);

export const ResetConfirmDialog = createTypedConfirmDialog(
  "ResetConfirmDialog",
  CONFIRM_DIALOG_TYPES.RESET,
);

/* =========================================================
 * 25. Unsaved changes confirmation
 *
 * onConfirm / onSave:
 * Save changes and optionally continue navigation.
 *
 * onDiscard:
 * Discard changes and optionally continue navigation.
 *
 * onCancel:
 * Keep editing.
 *
 * Navigation and persistence remain the responsibility
 * of the consuming module.
 * ======================================================= */

export const UnsavedChangesDialog = memo(
  forwardRef(function UnsavedChangesDialog(
    {
      onSave,

      onConfirm,

      onDiscard,

      ...props
    },
    ref,
  ) {
    return (
      <ConfirmDialog
        closeOnBackdrop={false}
        autoFocus="cancel"
        confirmIcon={SaveOutlined}
        {...props}
        ref={ref}
        type={CONFIRM_DIALOG_TYPES.UNSAVED_CHANGES}
        onConfirm={onConfirm ?? onSave}
        onDiscard={onDiscard}
        showDiscardButton={
          props.showDiscardButton ?? typeof onDiscard === "function"
        }
      />
    );
  }),
);

/* =========================================================
 * 26. CAD object deletion confirmation
 * ======================================================= */

export const CadObjectDeleteDialog = createTypedConfirmDialog(
  "CadObjectDeleteDialog",
  CONFIRM_DIALOG_TYPES.CAD_OBJECT_DELETE,
  {
    variant: CONFIRM_DIALOG_VARIANTS.WORKSPACE,

    closeOnBackdrop: false,
  },
);

/* =========================================================
 * 27. Geometry reset confirmation
 * ======================================================= */

export const GeometryResetDialog = createTypedConfirmDialog(
  "GeometryResetDialog",
  CONFIRM_DIALOG_TYPES.GEOMETRY_RESET,
  {
    variant: CONFIRM_DIALOG_VARIANTS.WORKSPACE,

    requireTypedConfirmation: true,

    confirmationText: "RESET",

    closeOnBackdrop: false,

    autoFocus: "cancel",
  },
);

/* =========================================================
 * 28. Workspace exit confirmation
 * ======================================================= */

export const WorkspaceExitDialog = createTypedConfirmDialog(
  "WorkspaceExitDialog",
  CONFIRM_DIALOG_TYPES.WORKSPACE_EXIT,
  {
    variant: CONFIRM_DIALOG_VARIANTS.WORKSPACE,

    closeOnBackdrop: false,

    autoFocus: "cancel",
  },
);

/* =========================================================
 * 29. Project deletion confirmation
 * ======================================================= */

export const ProjectDeleteDialog = createTypedConfirmDialog(
  "ProjectDeleteDialog",
  CONFIRM_DIALOG_TYPES.PROJECT_DELETE,
  {
    requireTypedConfirmation: true,

    confirmationText: "DELETE",

    closeOnBackdrop: false,

    autoFocus: "cancel",
  },
);

/* =========================================================
 * 30. Layer deletion confirmation
 * ======================================================= */

export const LayerDeleteDialog = createTypedConfirmDialog(
  "LayerDeleteDialog",
  CONFIRM_DIALOG_TYPES.LAYER_DELETE,
  {
    variant: CONFIRM_DIALOG_VARIANTS.WORKSPACE,
  },
);

/* =========================================================
 * 31. Material deletion confirmation
 * ======================================================= */

export const MaterialDeleteDialog = createTypedConfirmDialog(
  "MaterialDeleteDialog",
  CONFIRM_DIALOG_TYPES.MATERIAL_DELETE,
);

/* =========================================================
 * 32. Gemstone deletion confirmation
 * ======================================================= */

export const GemstoneDeleteDialog = createTypedConfirmDialog(
  "GemstoneDeleteDialog",
  CONFIRM_DIALOG_TYPES.GEMSTONE_DELETE,
);

/* =========================================================
 * 33. Permanent deletion confirmation
 * ======================================================= */

export const PermanentDeleteDialog = memo(
  forwardRef(function PermanentDeleteDialog(props, ref) {
    return (
      <DeleteConfirmDialog
        title="Permanently delete item?"
        description="This action permanently removes the selected item."
        warning="This action cannot be undone."
        confirmLabel="Delete permanently"
        {...props}
        ref={ref}
        destructive
        severity="error"
        requireTypedConfirmation
        closeOnBackdrop={false}
        autoFocus="cancel"
      />
    );
  }),
);

/* =========================================================
 * 34. Success confirmation
 * ======================================================= */

export const SuccessConfirmDialog = memo(
  forwardRef(function SuccessConfirmDialog(props, ref) {
    return (
      <ConfirmDialog
        title="Confirm operation"
        severity="success"
        icon={CheckCircleOutlineRounded}
        {...props}
        ref={ref}
      />
    );
  }),
);

/* =========================================================
 * 35. Reusable dialog state hook
 *
 * Suitable for Dashboard, PageHeader, SectionHeader,
 * StatCard, SearchField, EmptyState, ErrorState,
 * Project Management and CAD Workspace.
 *
 * The consuming component passes dialogProps to
 * ConfirmDialog.
 * ======================================================= */

export function useConfirmDialog(initialOptions = {}) {
  const [state, setState] = useState(() => ({
    open: initialOptions.defaultOpen === true,

    options: {
      ...initialOptions,
    },
  }));

  const show = useCallback((nextOptions = {}) => {
    setState((previous) => ({
      open: true,

      options: {
        ...previous.options,

        ...nextOptions,
      },
    }));
  }, []);

  const hide = useCallback(() => {
    setState((previous) => ({
      ...previous,

      open: false,
    }));
  }, []);

  const update = useCallback((nextOptions = {}) => {
    setState((previous) => ({
      ...previous,

      options: {
        ...previous.options,

        ...nextOptions,
      },
    }));
  }, []);

  const handleOpenChange = useCallback(
    (nextOpen, context) => {
      const accepted = state.options.onOpenChange?.(nextOpen, context);

      if (accepted === false) {
        return false;
      }

      setState((previous) => ({
        ...previous,

        open: Boolean(nextOpen),
      }));

      return true;
    },
    [state.options.onOpenChange],
  );

  return {
    open: state.open,

    options: state.options,

    show,

    hide,

    update,

    dialogProps: {
      ...state.options,

      open: state.open,

      onOpenChange: handleOpenChange,
    },
  };
}

/* =========================================================
 * 36. Promise-based confirmation hook
 *
 * Resolves:
 * true  — confirmation accepted
 * false — cancelled, dismissed or unmounted
 *
 * Only one confirmation request is supported at a time.
 *
 * This hook is intended for confirmation decisions.
 * Execute the business operation after awaiting the
 * result in the consuming module.
 * ======================================================= */

export function useConfirmation() {
  const resolverRef = useRef(null);

  const mountedRef = useRef(false);

  const [request, setRequest] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      resolverRef.current?.(false);

      resolverRef.current = null;
    };
  }, []);

  const settle = useCallback((result) => {
    const resolver = resolverRef.current;

    if (!resolver) {
      return false;
    }

    resolverRef.current = null;

    if (mountedRef.current) {
      setRequest(null);
    }

    resolver(Boolean(result));

    return true;
  }, []);

  const confirm = useCallback((options = {}) => {
    if (!mountedRef.current || resolverRef.current) {
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      resolverRef.current = resolve;

      setRequest({
        ...options,
      });
    });
  }, []);

  const cancel = useCallback(() => {
    settle(false);
  }, [settle]);

  return {
    confirm,

    cancel,

    pending: request !== null,

    dialogProps: {
      ...request,

      open: request !== null,

      defaultOpen: false,

      loading: false,

      disabled: false,

      showCancelButton: true,

      showConfirmButton: true,

      showDiscardButton: false,

      closeOnConfirm: true,

      closeOnCancel: true,

      onBeforeClose: undefined,

      onActionStart: undefined,

      onActionComplete: undefined,

      onDiscard: undefined,

      onConfirm: () => {
        settle(true);
      },

      onCancel: () => {
        settle(false);
      },

      onOpenChange: (nextOpen) => {
        if (!nextOpen) {
          settle(false);
        }
      },
    },
  };
}

/* =========================================================
 * 37. Confirmation configuration validation
 * ======================================================= */

export function validateConfirmDialogConfiguration(configuration = {}) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,

      errors: ["ConfirmDialog configuration must be an object."],

      warnings: [],
    };
  }

  const enumRules = [
    {
      key: "type",

      values: Object.values(CONFIRM_DIALOG_TYPES),
    },

    {
      key: "variant",

      values: Object.values(CONFIRM_DIALOG_VARIANTS),
    },

    {
      key: "severity",

      values: Object.values(CONFIRM_DIALOG_SEVERITIES),
    },

    {
      key: "autoFocus",

      values: ["cancel", "confirm", "input", "close", "none"],
    },

    {
      key: "maxWidth",

      values: [false, "xs", "sm", "md", "lg", "xl"],
    },
  ];

  for (const rule of enumRules) {
    if (
      configuration[rule.key] !== undefined &&
      !rule.values.includes(configuration[rule.key])
    ) {
      errors.push(`Invalid ${rule.key}.`);
    }
  }

  const booleanProperties = [
    "open",
    "defaultOpen",
    "disabled",
    "loading",
    "destructive",
    "confirmDisabled",
    "cancelDisabled",
    "discardDisabled",
    "closeOnConfirm",
    "closeOnCancel",
    "closeOnDiscard",
    "closeOnEscape",
    "closeOnBackdrop",
    "showCloseButton",
    "showIcon",
    "showDivider",
    "showCancelButton",
    "showConfirmButton",
    "showDiscardButton",
    "requireTypedConfirmation",
    "autoRequireTypedConfirmation",
    "confirmationCaseSensitive",
    "trimConfirmation",
    "resetConfirmationOnClose",
    "fullWidth",
    "fullScreen",
    "fullScreenOnMobile",
    "reducedMotion",
    "keepMounted",
    "triggerDisabled",
  ];

  for (const key of booleanProperties) {
    if (
      configuration[key] !== undefined &&
      typeof configuration[key] !== "boolean"
    ) {
      errors.push(`${key} must be a boolean.`);
    }
  }

  const callbackProperties = [
    "onOpenChange",
    "onClose",
    "onBeforeClose",
    "onConfirm",
    "onCancel",
    "onDiscard",
    "onActionStart",
    "onActionComplete",
    "onActionError",
  ];

  for (const key of callbackProperties) {
    if (
      configuration[key] !== undefined &&
      configuration[key] !== null &&
      typeof configuration[key] !== "function"
    ) {
      errors.push(`${key} must be a function.`);
    }
  }

  if (
    configuration.confirmationText !== undefined &&
    typeof configuration.confirmationText !== "string"
  ) {
    errors.push("confirmationText must be a string.");
  }

  if (
    configuration.maximumConfirmationLength !== undefined &&
    (!Number.isInteger(configuration.maximumConfirmationLength) ||
      configuration.maximumConfirmationLength < 1 ||
      configuration.maximumConfirmationLength > 512)
  ) {
    errors.push(
      "maximumConfirmationLength must be an integer between 1 and 512.",
    );
  }

  if (
    configuration.itemCount !== undefined &&
    (!Number.isSafeInteger(configuration.itemCount) ||
      configuration.itemCount < 0)
  ) {
    errors.push("itemCount must be a non-negative safe integer.");
  }

  const resolved = resolveConfirmDialogConfiguration(configuration);

  if (!resolved.validConfirmationConfiguration) {
    errors.push(
      "Typed confirmation requires a non-empty confirmation phrase within the configured maximum length.",
    );
  }

  if (
    configuration.showConfirmButton !== false &&
    typeof configuration.onConfirm !== "function" &&
    !configuration.actionSlot
  ) {
    warnings.push(
      "The confirm button is disabled because onConfirm is not configured.",
    );
  }

  if (
    configuration.showDiscardButton === true &&
    typeof configuration.onDiscard !== "function"
  ) {
    warnings.push(
      "The discard button is disabled because onDiscard is not configured.",
    );
  }

  if (
    typeof configuration.open === "boolean" &&
    typeof configuration.onOpenChange !== "function" &&
    typeof configuration.onClose !== "function"
  ) {
    warnings.push(
      "Controlled dialogs require the consuming component to update the open prop.",
    );
  }

  if (resolved.destructive && configuration.autoFocus === "confirm") {
    warnings.push(
      "Destructive dialogs redirect automatic focus away from the confirmation button.",
    );
  }

  if (resolved.destructive && !resolved.requireTypedConfirmation) {
    warnings.push(
      "Consider typed confirmation for permanent or high-impact destructive operations.",
    );
  }

  if (
    configuration.showCancelButton === false &&
    configuration.showCloseButton === false &&
    configuration.closeOnEscape === false &&
    configuration.closeOnBackdrop !== true &&
    !configuration.actionSlot
  ) {
    warnings.push("The dialog has no standard cancellation mechanism.");
  }

  if (configuration.actionSlot && resolved.requireTypedConfirmation) {
    warnings.push(
      "Custom actions must use the supplied guarded confirmation callback and disabled state.",
    );
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 38. Component diagnostics
 * ======================================================= */

export function getConfirmDialogDiagnostics() {
  return Object.freeze({
    component: "ConfirmDialog",

    version: CONFIRM_DIALOG_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    variants: Object.freeze(Object.values(CONFIRM_DIALOG_VARIANTS)),

    types: Object.freeze(Object.values(CONFIRM_DIALOG_TYPES)),

    capabilities: Object.freeze({
      controlledState: true,

      uncontrolledState: true,

      contextualPresets: true,

      customizableTitle: true,

      customizableDescription: true,

      customIcons: true,

      customWarnings: true,

      selectedItemInformation: true,

      asynchronousConfirmation: true,

      asynchronousCancellation: true,

      asynchronousDiscard: true,

      duplicateExecutionProtection: true,

      abortSignalSupport: true,

      typedConfirmation: true,

      caseSensitiveConfirmation: true,

      optionalConfirmationTrimming: true,

      invalidConfigurationProtection: true,

      destructiveFocusProtection: true,

      saveDiscardCancelWorkflow: true,

      genericErrorHandling: true,

      customContentSlots: true,

      customActionSlots: true,

      responsiveFullscreen: true,

      materialUiFocusTrap: true,

      materialUiFocusRestoration: true,

      escapeHandling: true,

      backdropHandling: true,

      scrollLock: true,

      centralizedTheme: true,

      lightTheme: true,

      darkTheme: true,

      systemTheme: true,

      rtlSupport: true,

      reducedMotion: true,

      forcedColorsStyles: true,

      promiseBasedConfirmation: true,

      additionalDependencies: false,

      automaticBusinessOperations: false,

      automaticCadGeometryChanges: false,

      automaticNavigation: false,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,

      localImplementationVerified: false,

      runtimeVerified: false,

      integrationVerified: false,

      accessibilityCertified: false,

      browserCompatibilityVerified: false,

      automatedTestingDeferred: true,

      nativeCadOperationsVerified: false,
    }),
  });
}

/* =========================================================
 * 39. Compatibility aliases
 * ======================================================= */

export const ConfirmationDialog = ConfirmDialog;

export const ConfirmationModal = ConfirmDialog;

export const DeleteDialog = DeleteConfirmDialog;

export const ArchiveDialog = ArchiveConfirmDialog;

export const RestoreDialog = RestoreConfirmDialog;

export const SaveChangesDialog = SaveConfirmDialog;

export const DiscardChangesDialog = DiscardConfirmDialog;

export const UnsavedChangesConfirmDialog = UnsavedChangesDialog;

export const CadDeleteConfirmDialog = CadObjectDeleteDialog;

export const CadGeometryResetDialog = GeometryResetDialog;

export const CadWorkspaceExitDialog = WorkspaceExitDialog;

export const DeleteProjectDialog = ProjectDeleteDialog;

export const DeleteLayerDialog = LayerDeleteDialog;

export const DeleteMaterialDialog = MaterialDeleteDialog;

export const DeleteGemstoneDialog = GemstoneDeleteDialog;

export const DestructiveConfirmDialog = PermanentDeleteDialog;

export const useConfirmationDialog = useConfirmDialog;

export const validateConfirmDialog = validateConfirmDialogConfiguration;

/* =========================================================
 * 40. Centralized ConfirmDialog service
 * ======================================================= */

export const confirmDialogService = Object.freeze({
  version: CONFIRM_DIALOG_VERSION,

  types: CONFIRM_DIALOG_TYPES,

  variants: CONFIRM_DIALOG_VARIANTS,

  severities: CONFIRM_DIALOG_SEVERITIES,

  closeReasons: CONFIRM_DIALOG_CLOSE_REASONS,

  defaults: CONFIRM_DIALOG_DEFAULTS,

  presets: CONFIRM_DIALOG_PRESETS,

  normalizeType: normalizeConfirmDialogType,

  normalizeVariant: normalizeConfirmDialogVariant,

  normalizeSeverity: normalizeConfirmDialogSeverity,

  normalizeMaxWidth: normalizeConfirmDialogMaxWidth,

  normalizeAutoFocus: normalizeConfirmDialogAutoFocus,

  normalizeConfirmationText,

  validateTypedConfirmation,

  getPreset: getConfirmDialogPreset,

  resolveConfiguration: resolveConfirmDialogConfiguration,

  resolveThemeTokens: resolveConfirmDialogThemeTokens,

  resolveDimensions: resolveConfirmDialogDimensions,

  createStyles: createConfirmDialogStyles,

  validateConfiguration: validateConfirmDialogConfiguration,

  getDiagnostics: getConfirmDialogDiagnostics,
});

/* =========================================================
 * 41. Default export
 * ======================================================= */

export default ConfirmDialog;

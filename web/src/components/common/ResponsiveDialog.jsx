/**
 * JewelCAD Studio
 * Phase 2 — Responsive Dialog System
 *
 * File: web/src/components/common/ResponsiveDialog.jsx
 *
 * React JSX + Material UI
 * No additional npm dependencies.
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
  LinearProgress,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  AddRounded,
  CheckRounded,
  CloseRounded,
  DiamondOutlined,
  EditOutlined,
  ErrorOutlineRounded,
  FileDownloadOutlined,
  FileUploadOutlined,
  FolderOutlined,
  HelpOutlineRounded,
  InfoOutlined,
  LayersOutlined,
  SaveOutlined,
  SettingsOutlined,
  ViewInArOutlined,
  WarningAmberRounded,
} from "@mui/icons-material";

import { alpha } from "@mui/material/styles";

import ConfirmDialog from "./ConfirmDialog.jsx";

import { useOptionalNotification } from "./NotificationProvider.jsx";

/* =========================================================
 * 1. Constants
 * ======================================================= */

export const RESPONSIVE_DIALOG_VERSION = "1.0.0";

export const RESPONSIVE_DIALOG_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  OUTLINED: "outlined",
  ELEVATED: "elevated",
  WORKSPACE: "workspace",
});

export const RESPONSIVE_DIALOG_TYPES = Object.freeze({
  DEFAULT: "default",
  CREATE: "create",
  EDIT: "edit",
  VIEW: "view",
  FORM: "form",
  PROJECT: "project",
  GEMSTONE: "gemstone",
  MATERIAL: "material",
  SETTINGS: "settings",
  CAD_OBJECT: "cad-object",
  GEOMETRY: "geometry",
  IMPORT: "import",
  EXPORT: "export",
  MANUFACTURING: "manufacturing",
  INFORMATION: "information",
  WARNING: "warning",
  ERROR: "error",
  HELP: "help",
  CUSTOM: "custom",
});

export const RESPONSIVE_DIALOG_SIZES = Object.freeze({
  EXTRA_SMALL: "xs",
  SMALL: "sm",
  MEDIUM: "md",
  LARGE: "lg",
  EXTRA_LARGE: "xl",
  UNLIMITED: false,
});

export const RESPONSIVE_DIALOG_CLOSE_REASONS = Object.freeze({
  SUBMIT: "submit",
  CANCEL: "cancel",
  CLOSE_BUTTON: "closeButton",
  ESCAPE: "escapeKeyDown",
  BACKDROP: "backdropClick",
  PROGRAMMATIC: "programmatic",
  DISCARD: "discard",
});

export const RESPONSIVE_DIALOG_ACTIONS = Object.freeze({
  SUBMIT: "submit",
  CANCEL: "cancel",
  VALIDATE: "validate",
  DISCARD: "discard",
});

export const RESPONSIVE_DIALOG_SEVERITIES = Object.freeze([
  "primary",
  "secondary",
  "success",
  "warning",
  "error",
  "info",
]);

export const RESPONSIVE_DIALOG_DEFAULTS = Object.freeze({
  type: "default",
  variant: "standard",

  maxWidth: "sm",
  fullWidth: true,
  fullScreen: false,
  fullScreenOnMobile: true,
  mobileBreakpoint: "sm",

  defaultOpen: false,

  showHeader: true,
  showFooter: true,
  showIcon: true,
  showCloseButton: true,
  showSubmitButton: true,
  showCancelButton: true,
  showDivider: true,

  stickyHeader: true,
  stickyFooter: true,

  closeOnSubmit: true,
  closeOnCancel: true,
  closeOnEscape: true,
  closeOnBackdrop: false,

  protectUnsavedChanges: true,
  preventCloseWhileSubmitting: true,

  validateOnSubmit: true,
  nativeValidation: true,
  submitOnEnter: true,

  autoFocus: "cancel",
  restoreFocus: true,

  keepMounted: false,

  minimumTouchTarget: 44,
  transitionDuration: 180,

  submitLabel: "Save",
  cancelLabel: "Cancel",

  submittingLabel: "Saving...",
  cancellingLabel: "Closing...",
  validatingLabel: "Validating...",
  loadingLabel: "Loading...",

  validationMessage: "Please review the highlighted fields.",

  submitErrorMessage: "Unable to complete the operation. Please try again.",

  cancelErrorMessage: "Unable to close the dialog. Please try again.",

  unsavedChangesTitle: "Discard unsaved changes?",

  unsavedChangesMessage:
    "Your unsaved changes will be lost if you close this dialog.",

  discardLabel: "Discard changes",
  continueEditingLabel: "Continue editing",

  notifyOnSuccess: false,
  notifyOnError: false,

  resetErrorsOnOpen: true,
});

export const RESPONSIVE_DIALOG_TEST_IDS = Object.freeze({
  root: "responsive-dialog",
  header: "responsive-dialog-header",
  title: "responsive-dialog-title",
  subtitle: "responsive-dialog-subtitle",
  content: "responsive-dialog-content",
  footer: "responsive-dialog-footer",
  form: "responsive-dialog-form",
  submit: "responsive-dialog-submit",
  cancel: "responsive-dialog-cancel",
  close: "responsive-dialog-close",
  loading: "responsive-dialog-loading",
  error: "responsive-dialog-error",
  validation: "responsive-dialog-validation",
  unsavedChanges: "responsive-dialog-unsaved-changes",
});

const EMPTY_OBJECT = Object.freeze({});

const EMPTY_ARRAY = Object.freeze([]);

const VISUALLY_HIDDEN = Object.freeze({
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
});

/* =========================================================
 * 2. Dialog presets
 * ======================================================= */

export const RESPONSIVE_DIALOG_PRESETS = Object.freeze({
  default: {
    title: "Dialog",
    icon: InfoOutlined,
    severity: "primary",
    submitLabel: "Save",
  },

  create: {
    title: "Create record",
    icon: AddRounded,
    severity: "primary",
    submitLabel: "Create",
  },

  edit: {
    title: "Edit record",
    icon: EditOutlined,
    severity: "primary",
    submitLabel: "Save changes",
  },

  view: {
    title: "Record details",
    icon: InfoOutlined,
    severity: "info",
    showSubmitButton: false,
    cancelLabel: "Close",
  },

  form: {
    title: "Form",
    icon: EditOutlined,
    severity: "primary",
    submitLabel: "Submit",
  },

  project: {
    title: "Project details",
    icon: FolderOutlined,
    severity: "primary",
    submitLabel: "Save project",
  },

  gemstone: {
    title: "Gemstone details",
    icon: DiamondOutlined,
    severity: "primary",
    submitLabel: "Save gemstone",
  },

  material: {
    title: "Material details",
    icon: LayersOutlined,
    severity: "primary",
    submitLabel: "Save material",
  },

  settings: {
    title: "Settings",
    icon: SettingsOutlined,
    severity: "primary",
    submitLabel: "Save settings",
  },

  "cad-object": {
    title: "CAD object properties",
    icon: ViewInArOutlined,
    severity: "primary",
    submitLabel: "Apply changes",
  },

  geometry: {
    title: "Geometry properties",
    icon: ViewInArOutlined,
    severity: "primary",
    submitLabel: "Apply",
  },

  import: {
    title: "Import file",
    icon: FileUploadOutlined,
    severity: "primary",
    submitLabel: "Import",
  },

  export: {
    title: "Export file",
    icon: FileDownloadOutlined,
    severity: "primary",
    submitLabel: "Export",
  },

  manufacturing: {
    title: "Manufacturing details",
    icon: CheckRounded,
    severity: "primary",
    submitLabel: "Continue",
  },

  information: {
    title: "Information",
    icon: InfoOutlined,
    severity: "info",
    showSubmitButton: false,
    cancelLabel: "Close",
  },

  warning: {
    title: "Warning",
    icon: WarningAmberRounded,
    severity: "warning",
    submitLabel: "Continue",
  },

  error: {
    title: "Error",
    icon: ErrorOutlineRounded,
    severity: "error",
    showSubmitButton: false,
    cancelLabel: "Close",
  },

  help: {
    title: "Help",
    icon: HelpOutlineRounded,
    severity: "info",
    showSubmitButton: false,
    cancelLabel: "Close",
  },

  custom: {
    title: "Dialog",
    icon: null,
    severity: "primary",
    submitLabel: "Continue",
  },
});

/* =========================================================
 * 3. General utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeText(value, fallback = "", maximumLength = 1000) {
  if (typeof value !== "string") {
    return fallback;
  }

  return value.replaceAll("\u0000", "").slice(0, maximumLength);
}

function normalizeNumber(value, fallback, minimum, maximum) {
  const number = Number.isFinite(value) ? value : fallback;

  return Math.min(maximum, Math.max(minimum, number));
}

function normalizeBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

function isAbortError(error) {
  return error?.name === "AbortError" || error?.code === "ERR_CANCELED";
}

function resolveSlot(slot, context) {
  return typeof slot === "function" ? slot(context) : slot;
}

function callObserver(callback, ...args) {
  if (typeof callback !== "function") {
    return;
  }

  try {
    Promise.resolve(callback(...args)).catch(() => {});
  } catch {
    // Observers must not interrupt dialog cleanup.
  }
}

export function mergeResponsiveDialogSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

/* =========================================================
 * 4. Configuration normalization
 * ======================================================= */

export function normalizeResponsiveDialogType(type) {
  return Object.values(RESPONSIVE_DIALOG_TYPES).includes(type)
    ? type
    : RESPONSIVE_DIALOG_DEFAULTS.type;
}

export function normalizeResponsiveDialogVariant(variant) {
  return Object.values(RESPONSIVE_DIALOG_VARIANTS).includes(variant)
    ? variant
    : RESPONSIVE_DIALOG_DEFAULTS.variant;
}

export function normalizeResponsiveDialogSize(size) {
  return Object.values(RESPONSIVE_DIALOG_SIZES).includes(size)
    ? size
    : RESPONSIVE_DIALOG_DEFAULTS.maxWidth;
}

export function normalizeResponsiveDialogSeverity(severity) {
  return RESPONSIVE_DIALOG_SEVERITIES.includes(severity) ? severity : "primary";
}

export function normalizeResponsiveDialogAutoFocus(value) {
  return ["submit", "cancel", "content", "first-field", "none"].includes(value)
    ? value
    : RESPONSIVE_DIALOG_DEFAULTS.autoFocus;
}

export function getResponsiveDialogPreset(type) {
  return RESPONSIVE_DIALOG_PRESETS[normalizeResponsiveDialogType(type)];
}

export function resolveResponsiveDialogConfiguration(
  configuration = EMPTY_OBJECT,
) {
  const type = normalizeResponsiveDialogType(configuration.type);

  const preset = getResponsiveDialogPreset(type);

  const resolved = {
    ...RESPONSIVE_DIALOG_DEFAULTS,
    ...preset,
    ...configuration,
  };

  return {
    ...resolved,

    type,

    variant: normalizeResponsiveDialogVariant(resolved.variant),

    maxWidth: normalizeResponsiveDialogSize(resolved.maxWidth),

    severity: normalizeResponsiveDialogSeverity(resolved.severity),

    autoFocus: normalizeResponsiveDialogAutoFocus(resolved.autoFocus),

    title: resolved.title ?? preset.title,

    icon: configuration.icon === undefined ? preset.icon : configuration.icon,

    submitLabel: normalizeText(resolved.submitLabel, "Save", 100),

    cancelLabel: normalizeText(resolved.cancelLabel, "Cancel", 100),

    transitionDuration: normalizeNumber(
      resolved.transitionDuration,
      RESPONSIVE_DIALOG_DEFAULTS.transitionDuration,
      0,
      1000,
    ),

    showSubmitButton: normalizeBoolean(resolved.showSubmitButton, true),

    showCancelButton: normalizeBoolean(resolved.showCancelButton, true),
  };
}

/* =========================================================
 * 5. Validation utilities
 * ======================================================= */

export function normalizeDialogValidationErrors(errors) {
  if (!isRecord(errors)) {
    return {};
  }

  const result = {};

  Object.entries(errors)
    .slice(0, 100)
    .forEach(([field, message]) => {
      if (!field || ["__proto__", "constructor", "prototype"].includes(field)) {
        return;
      }

      if (typeof message === "string" && message.trim()) {
        result[field] = normalizeText(message, "", 500);
      } else if (Array.isArray(message)) {
        const text = message
          .filter((item) => typeof item === "string" && item.trim())
          .join(" ");

        if (text) {
          result[field] = normalizeText(text, "", 500);
        }
      }
    });

  return result;
}

export function normalizeDialogValidationResult(result) {
  if (result === undefined || result === null || result === true) {
    return {
      valid: true,
      errors: {},
      message: "",
    };
  }

  if (result === false) {
    return {
      valid: false,
      errors: {},
      message: RESPONSIVE_DIALOG_DEFAULTS.validationMessage,
    };
  }

  if (typeof result === "string") {
    return {
      valid: false,
      errors: {},
      message: normalizeText(
        result,
        RESPONSIVE_DIALOG_DEFAULTS.validationMessage,
        500,
      ),
    };
  }

  if (isRecord(result)) {
    const errors = normalizeDialogValidationErrors(
      result.errors ?? ("valid" in result ? EMPTY_OBJECT : result),
    );

    const valid = result.valid !== false && Object.keys(errors).length === 0;

    return {
      valid,
      errors,

      message: valid
        ? ""
        : normalizeText(
            result.message,
            RESPONSIVE_DIALOG_DEFAULTS.validationMessage,
            500,
          ),
    };
  }

  return {
    valid: false,
    errors: {},
    message: RESPONSIVE_DIALOG_DEFAULTS.validationMessage,
  };
}

export function getDialogFormValues(form, submitter) {
  if (!form) {
    return {};
  }

  const data = submitter ? new FormData(form, submitter) : new FormData(form);

  const values = Object.create(null);

  for (const [name, value] of data.entries()) {
    if (["__proto__", "constructor", "prototype"].includes(name)) {
      continue;
    }

    if (Object.prototype.hasOwnProperty.call(values, name)) {
      values[name] = Array.isArray(values[name])
        ? [...values[name], value]
        : [values[name], value];
    } else {
      values[name] = value;
    }
  }

  return values;
}

export function focusDialogInvalidField(form, errors = EMPTY_OBJECT) {
  if (!form) {
    return false;
  }

  const names = Object.keys(errors);

  const fields = Array.from(form.elements ?? EMPTY_ARRAY);

  const invalidField = fields.find(
    (field) =>
      !field.disabled &&
      typeof field.focus === "function" &&
      (names.includes(field.name) ||
        field.getAttribute?.("aria-invalid") === "true" ||
        field.validity?.valid === false),
  );

  if (!invalidField) {
    return false;
  }

  invalidField.focus();

  return true;
}

/* =========================================================
 * 6. Centralized theme integration
 * ======================================================= */

export function resolveResponsiveDialogThemeTokens(
  theme,
  reducedMotion = false,
) {
  const jewelcad = theme.jewelcad ?? {};

  const layout = jewelcad.layout ?? jewelcad.tokens?.layout ?? EMPTY_OBJECT;

  const accessibility =
    jewelcad.accessibility ?? jewelcad.tokens?.accessibility ?? EMPTY_OBJECT;

  return {
    mode: theme.palette.mode,

    direction: theme.direction ?? "ltr",

    surface: theme.palette.background.paper,

    background: theme.palette.background.default,

    text: theme.palette.text.primary,

    secondaryText: theme.palette.text.secondary,

    divider: theme.palette.divider,

    primary: theme.palette.primary.main,

    radius: normalizeNumber(
      layout.dialogRadius ?? layout.panelRadius,
      12,
      0,
      32,
    ),

    minimumTouchTarget: normalizeNumber(
      accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
      44,
      44,
      80,
    ),

    focusRingWidth: normalizeNumber(accessibility.focusRingWidth, 2, 1, 6),

    reducedMotion:
      reducedMotion ||
      jewelcad.reducedMotion === true ||
      jewelcad.metadata?.reducedMotion === true,

    highContrast:
      jewelcad.highContrast === true ||
      jewelcad.metadata?.highContrast === true,
  };
}

export function resolveResponsiveDialogDimensions(
  theme,
  dimensions = EMPTY_OBJECT,
) {
  const tokens = resolveResponsiveDialogThemeTokens(theme);

  const source = dimensions ?? EMPTY_OBJECT;

  return {
    radius: normalizeNumber(source.radius, tokens.radius, 0, 40),

    iconSize: normalizeNumber(source.iconSize, 24, 16, 48),

    iconContainerSize: normalizeNumber(source.iconContainerSize, 44, 32, 80),

    minimumTouchTarget: normalizeNumber(
      source.minimumTouchTarget,
      tokens.minimumTouchTarget,
      44,
      80,
    ),

    minimumContentHeight: normalizeNumber(
      source.minimumContentHeight,
      80,
      0,
      600,
    ),

    desktopMargin: normalizeNumber(source.desktopMargin, 24, 8, 64),

    headerPadding: normalizeNumber(source.headerPadding, 24, 12, 48),

    contentPadding: normalizeNumber(source.contentPadding, 24, 12, 48),

    footerPadding: normalizeNumber(source.footerPadding, 20, 12, 48),
  };
}

export function createResponsiveDialogStyles(
  theme,
  {
    variant = "standard",
    severity = "primary",
    fullScreen = false,
    reducedMotion = false,
    stickyHeader = true,
    stickyFooter = true,
    showDivider = true,
    dimensions,
  } = {},
) {
  const tokens = resolveResponsiveDialogThemeTokens(theme, reducedMotion);

  const sizes = resolveResponsiveDialogDimensions(theme, dimensions);

  const color = theme.palette[severity]?.main ?? theme.palette.primary.main;

  const compact = variant === "compact";

  const outlined = variant === "outlined" || variant === "workspace";

  return {
    paper: {
      position: "relative",

      display: "flex",

      flexDirection: "column",

      minWidth: 0,

      overflow: "hidden",

      color: "text.primary",

      backgroundColor: "background.paper",

      backgroundImage: "none",

      borderRadius: fullScreen ? 0 : `${sizes.radius}px`,

      margin: fullScreen ? 0 : `${sizes.desktopMargin}px`,

      maxHeight: fullScreen
        ? "100%"
        : `calc(100% - ${sizes.desktopMargin * 2}px)`,

      border: outlined && !fullScreen ? "1px solid" : "none",

      borderColor: "divider",

      boxShadow: variant === "elevated" ? theme.shadows[16] : theme.shadows[8],

      ...(tokens.reducedMotion
        ? {
            "& *": {
              animationDuration: "0ms !important",
              transitionDuration: "0ms !important",
            },
          }
        : {}),

      "& .MuiButtonBase-root.Mui-focusVisible": {
        outline: `${tokens.focusRingWidth}px solid ${tokens.primary}`,

        outlineOffset: "2px",
      },

      "@media (forced-colors: active)": {
        border: "1px solid CanvasText",
        boxShadow: "none",
      },
    },

    form: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      minHeight: 0,

      minWidth: 0,

      overflow: "hidden",
    },

    header: {
      flexShrink: 0,

      position: stickyHeader ? "sticky" : "relative",

      top: stickyHeader ? 0 : undefined,

      zIndex: 2,

      backgroundColor: "background.paper",

      px: {
        xs: 2,
        sm: `${compact ? 16 : sizes.headerPadding}px`,
      },

      py: compact ? 1.5 : 2,

      paddingTop: fullScreen
        ? "calc(16px + env(safe-area-inset-top, 0px))"
        : undefined,

      borderBottom: showDivider ? "1px solid" : "none",

      borderColor: "divider",
    },

    headerRow: {
      display: "flex",

      alignItems: "flex-start",

      gap: 1.5,

      minWidth: 0,
    },

    heading: {
      flex: 1,

      minWidth: 0,
    },

    title: {
      fontWeight: 700,

      lineHeight: 1.35,

      overflowWrap: "anywhere",

      fontSize: {
        xs: "1.125rem",
        sm: compact ? "1.125rem" : "1.25rem",
      },
    },

    subtitle: {
      mt: 0.5,

      color: "text.secondary",

      overflowWrap: "anywhere",

      lineHeight: 1.6,
    },

    icon: {
      width: `${sizes.iconContainerSize}px`,

      height: `${sizes.iconContainerSize}px`,

      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      flexShrink: 0,

      borderRadius: `${sizes.radius}px`,

      color,

      backgroundColor: alpha(color, tokens.mode === "dark" ? 0.18 : 0.09),

      "& .MuiSvgIcon-root": {
        fontSize: `${sizes.iconSize}px`,
      },

      "@media (forced-colors: active)": {
        color: "CanvasText",
        border: "1px solid CanvasText",
      },
    },

    closeButton: {
      flexShrink: 0,

      minWidth: `${sizes.minimumTouchTarget}px`,

      minHeight: `${sizes.minimumTouchTarget}px`,

      color: "text.secondary",
    },

    content: {
      flex: "1 1 auto",

      minHeight: 0,

      minWidth: 0,

      overflowY: "auto",

      overflowX: "hidden",

      overscrollBehavior: "contain",

      px: {
        xs: 2,
        sm: `${compact ? 16 : sizes.contentPadding}px`,
      },

      py: compact ? 1.5 : 2.5,

      "&:focus": {
        outline: "none",
      },

      "&:focus-visible": {
        outline: `${tokens.focusRingWidth}px solid ${tokens.primary}`,

        outlineOffset: "-3px",
      },
    },

    contentInner: {
      minHeight: `${sizes.minimumContentHeight}px`,

      minWidth: 0,
    },

    footer: {
      flexShrink: 0,

      position: stickyFooter ? "sticky" : "relative",

      bottom: stickyFooter ? 0 : undefined,

      zIndex: 2,

      display: "flex",

      flexWrap: "wrap",

      alignItems: "center",

      justifyContent: "space-between",

      gap: 1.5,

      backgroundColor: "background.paper",

      px: {
        xs: 2,
        sm: `${sizes.footerPadding}px`,
      },

      py: 1.5,

      paddingBottom: fullScreen
        ? "calc(12px + env(safe-area-inset-bottom, 0px))"
        : undefined,

      borderTop: showDivider ? "1px solid" : "none",

      borderColor: "divider",

      "& > :not(style) ~ :not(style)": {
        margin: 0,
      },
    },

    actions: {
      display: "flex",

      flexWrap: "wrap",

      justifyContent: "flex-end",

      alignItems: "center",

      gap: 1,

      marginInlineStart: "auto",

      width: {
        xs: "100%",
        sm: "auto",
      },
    },

    actionButton: {
      minHeight: `${sizes.minimumTouchTarget}px`,

      minWidth: 100,

      textTransform: "none",

      fontWeight: 600,

      flex: {
        xs: "1 1 120px",
        sm: "0 0 auto",
      },
    },

    loading: {
      position: "relative",

      minHeight: 160,

      display: "flex",

      alignItems: "center",

      justifyContent: "center",

      flexDirection: "column",

      gap: 2,

      py: 4,
    },

    progress: {
      position: "absolute",

      top: 0,

      insetInlineStart: 0,

      insetInlineEnd: 0,

      zIndex: 4,

      height: 3,
    },

    validation: {
      mb: 2,

      overflowWrap: "anywhere",
    },

    error: {
      mb: 2,

      overflowWrap: "anywhere",
    },

    dirtyIndicator: {
      display: "inline-flex",

      alignItems: "center",

      gap: 0.75,

      color: "warning.main",

      fontSize: "0.75rem",

      fontWeight: 500,
    },

    dirtyDot: {
      width: 8,

      height: 8,

      borderRadius: "50%",

      backgroundColor: "warning.main",

      flexShrink: 0,
    },
  };
}

/* =========================================================
 * 7. Controlled and uncontrolled open state
 * ======================================================= */

export function useResponsiveDialogOpenState({
  open,
  defaultOpen = false,
  onOpenChange,
}) {
  const controlled = typeof open === "boolean";

  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));

  const resolvedOpen = controlled ? open : internalOpen;

  const requestOpenChange = useCallback(
    (next, context = EMPTY_OBJECT) => {
      const value = Boolean(next);

      const result = onOpenChange?.(value, context);

      if (result === false) {
        return false;
      }

      if (!controlled) {
        setInternalOpen(value);
      }

      return true;
    },
    [controlled, onOpenChange],
  );

  return {
    open: resolvedOpen,

    controlled,

    requestOpenChange,
  };
}

/* =========================================================
 * 8. Form dirty-state controller
 * ======================================================= */

export function useResponsiveDialogDirtyState({
  dirty,
  defaultDirty = false,
  onDirtyChange,
}) {
  const controlled = typeof dirty === "boolean";

  const [internalDirty, setInternalDirty] = useState(Boolean(defaultDirty));

  const resolvedDirty = controlled ? dirty : internalDirty;

  const setDirty = useCallback(
    (next, context = EMPTY_OBJECT) => {
      const value = Boolean(next);

      if (!controlled) {
        setInternalDirty(value);
      }

      callObserver(onDirtyChange, value, context);
    },
    [controlled, onDirtyChange],
  );

  const markDirty = useCallback(
    (context) => {
      setDirty(true, context);
    },
    [setDirty],
  );

  const markClean = useCallback(
    (context) => {
      setDirty(false, context);
    },
    [setDirty],
  );

  return {
    dirty: resolvedDirty,

    controlledDirty: controlled,

    setDirty,

    markDirty,

    markClean,
  };
}

/* =========================================================
 * 9. Asynchronous operation controller
 * ======================================================= */

export function useResponsiveDialogController({
  configuration,

  open,

  defaultOpen,

  onOpenChange,

  dirty,

  defaultDirty,

  onDirtyChange,

  formRef,

  values,

  data,

  loading = false,

  submitting = false,

  disabled = false,

  submitDisabled = false,

  cancelDisabled = false,

  onSubmit,

  onCancel,

  onDiscard,

  onValidate,

  onBeforeClose,

  onClose,

  onActionStart,

  onActionComplete,

  onActionError,

  onValidationError,

  onSubmitSuccess,

  successMessage,

  notifyOnSuccess,

  notifyOnError,
}) {
  const notification = useOptionalNotification();

  const openState = useResponsiveDialogOpenState({
    open,
    defaultOpen,
    onOpenChange,
  });

  const dirtyState = useResponsiveDialogDirtyState({
    dirty,
    defaultDirty,
    onDirtyChange,
  });

  const { open: resolvedOpen, requestOpenChange } = openState;

  const { dirty: resolvedDirty, markClean } = dirtyState;

  const mountedRef = useRef(false);

  const openRef = useRef(resolvedOpen);

  const executionRef = useRef(null);

  const sequenceRef = useRef(0);

  const completedSubmitRef = useRef(false);

  const completedCancelRef = useRef(false);

  const pendingCloseRef = useRef(null);

  const discardLockRef = useRef(false);

  const [pendingAction, setPendingAction] = useState(null);

  const [actionError, setActionError] = useState("");

  const [validationErrors, setValidationErrors] = useState(EMPTY_OBJECT);

  const [validationMessage, setValidationMessage] = useState("");

  const [discardConfirmation, setDiscardConfirmation] = useState(false);

  const [submitCompleted, setSubmitCompleted] = useState(false);

  const [cancelCompleted, setCancelCompleted] = useState(false);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      executionRef.current?.controller.abort();

      executionRef.current = null;

      pendingCloseRef.current = null;

      discardLockRef.current = false;
    };
  }, []);

  useEffect(() => {
    openRef.current = resolvedOpen;

    if (resolvedOpen) {
      completedSubmitRef.current = false;

      completedCancelRef.current = false;

      setSubmitCompleted(false);

      setCancelCompleted(false);

      if (configuration.resetErrorsOnOpen) {
        setActionError("");

        setValidationErrors(EMPTY_OBJECT);

        setValidationMessage("");
      }

      return;
    }

    executionRef.current?.controller.abort();

    executionRef.current = null;

    pendingCloseRef.current = null;

    discardLockRef.current = false;

    setPendingAction(null);

    setDiscardConfirmation(false);
  }, [resolvedOpen, configuration.resetErrorsOnOpen]);

  const clearErrors = useCallback(() => {
    setActionError("");

    setValidationErrors(EMPTY_OBJECT);

    setValidationMessage("");
  }, []);

  const clearFieldError = useCallback((field) => {
    setValidationErrors((previous) => {
      if (!Object.prototype.hasOwnProperty.call(previous, field)) {
        return previous;
      }

      const next = {
        ...previous,
      };

      delete next[field];

      return next;
    });
  }, []);

  const beginAction = useCallback((action) => {
    if (!mountedRef.current || !openRef.current || executionRef.current) {
      return null;
    }

    const execution = {
      id: ++sequenceRef.current,

      action,

      controller: new AbortController(),
    };

    executionRef.current = execution;

    setPendingAction(action);

    setActionError("");

    return execution;
  }, []);

  const isCurrent = useCallback(
    (execution) =>
      mountedRef.current &&
      openRef.current &&
      executionRef.current === execution &&
      !execution.controller.signal.aborted,
    [],
  );

  const finishAction = useCallback((execution) => {
    if (executionRef.current !== execution) {
      return;
    }

    executionRef.current = null;

    if (mountedRef.current) {
      setPendingAction(null);
    }
  }, []);

  const commitClose = useCallback(
    async (context, execution) => {
      if (execution && !isCurrent(execution)) {
        return false;
      }

      const allowed = await onBeforeClose?.(context);

      if (
        allowed === false ||
        !mountedRef.current ||
        !openRef.current ||
        (execution && !isCurrent(execution))
      ) {
        return false;
      }

      const accepted = requestOpenChange(false, context);

      if (!accepted) {
        return false;
      }

      callObserver(onClose, context.event, context.reason, context);

      return true;
    },
    [isCurrent, onBeforeClose, requestOpenChange, onClose],
  );

  const createContext = useCallback(
    (execution, action, reason, event, extra = EMPTY_OBJECT) => ({
      action,

      reason,

      event,

      type: configuration.type,

      dirty: resolvedDirty,

      values,

      data,

      form: formRef.current,

      requestId: execution?.id,

      signal: execution?.controller.signal,

      ...extra,
    }),
    [configuration.type, resolvedDirty, values, data, formRef],
  );

  const reportError = useCallback(
    (error, context, fallbackMessage) => {
      if (!mountedRef.current || isAbortError(error)) {
        return;
      }

      const message = normalizeText(
        fallbackMessage,
        RESPONSIVE_DIALOG_DEFAULTS.submitErrorMessage,
        500,
      );

      setActionError(message);

      if (notifyOnError) {
        callObserver(notification?.error, message);
      }

      callObserver(onActionError, error, context);
    },
    [notification, notifyOnError, onActionError],
  );

  const reportValidation = useCallback(
    (validation, context) => {
      setValidationErrors(validation.errors);

      setValidationMessage(
        validation.message || configuration.validationMessage,
      );

      callObserver(onValidationError, validation, context);

      focusDialogInvalidField(formRef.current, validation.errors);
    },
    [configuration.validationMessage, onValidationError, formRef],
  );

  const submit = useCallback(
    async (event) => {
      event?.preventDefault?.();

      if (
        disabled ||
        submitDisabled ||
        loading ||
        submitting ||
        discardConfirmation ||
        completedSubmitRef.current ||
        completedCancelRef.current ||
        typeof onSubmit !== "function"
      ) {
        return false;
      }

      const execution = beginAction(RESPONSIVE_DIALOG_ACTIONS.SUBMIT);

      if (!execution) {
        return false;
      }

      const form = formRef.current;

      let context = createContext(execution, "submit", "submit", event);

      try {
        clearErrors();

        if (configuration.nativeValidation && form && !form.reportValidity()) {
          reportValidation(
            {
              valid: false,
              errors: {},
              message: configuration.validationMessage,
            },
            context,
          );

          return false;
        }

        const submitter = event?.nativeEvent?.submitter;

        const formValues = getDialogFormValues(form, submitter);

        context = {
          ...context,

          values: values === undefined ? formValues : values,

          formValues,
        };

        if (
          configuration.validateOnSubmit &&
          typeof onValidate === "function"
        ) {
          setPendingAction("validate");

          const validationResult = await onValidate(context);

          if (!isCurrent(execution)) {
            return false;
          }

          const validation = normalizeDialogValidationResult(validationResult);

          if (!validation.valid) {
            reportValidation(validation, context);

            return false;
          }
        }

        setPendingAction("submit");

        if (typeof onActionStart === "function") {
          const allowed = await onActionStart(context);

          if (allowed === false || !isCurrent(execution)) {
            return false;
          }
        }

        const result = await onSubmit(context);

        if (!isCurrent(execution) || result === false) {
          return false;
        }

        if (isRecord(result) && result.valid === false) {
          reportValidation(normalizeDialogValidationResult(result), context);

          return false;
        }

        /*
         * A successful close-on-submit operation is
         * latched before closing. If the parent vetoes
         * closure, the mutation cannot run twice.
         */

        if (configuration.closeOnSubmit) {
          // eslint-disable-next-line require-atomic-updates
          completedSubmitRef.current = true;

          setSubmitCompleted(true);
        }

        markClean({
          reason: "submit",
        });

        callObserver(onSubmitSuccess, result, context);

        callObserver(onActionComplete, result, context);

        if (notifyOnSuccess && successMessage) {
          callObserver(
            notification?.success,
            normalizeText(successMessage, "Saved successfully.", 500),
          );
        }

        if (configuration.closeOnSubmit && isCurrent(execution)) {
          try {
            await commitClose(
              {
                ...context,
                dirty: false,
                result,
              },
              execution,
            );
          } catch {
            if (isCurrent(execution)) {
              setActionError(
                "The operation completed, but the dialog could not close.",
              );
            }
          }
        }

        return true;
      } catch (error) {
        if (isCurrent(execution)) {
          reportError(error, context, configuration.submitErrorMessage);
        }

        return false;
      } finally {
        finishAction(execution);
      }
    },
    [
      disabled,
      submitDisabled,
      loading,
      submitting,
      discardConfirmation,
      onSubmit,
      beginAction,
      formRef,
      createContext,
      clearErrors,
      configuration,
      reportValidation,
      values,
      onValidate,
      isCurrent,
      onActionStart,
      markClean,
      onSubmitSuccess,
      onActionComplete,
      notifyOnSuccess,
      successMessage,
      notification,
      commitClose,
      reportError,
      finishAction,
    ],
  );

  const executeClose = useCallback(
    async (reason, event, { discard = false } = EMPTY_OBJECT) => {
      const execution = beginAction(discard ? "discard" : "cancel");

      if (!execution) {
        return false;
      }

      const context = createContext(
        execution,
        discard ? "discard" : "cancel",
        reason,
        event,
        {
          discard,
        },
      );

      try {
        /*
         * Once a cancellation callback succeeds,
         * a vetoed close must not repeat its effects.
         */

        if (!completedSubmitRef.current && !completedCancelRef.current) {
          if (typeof onActionStart === "function") {
            const allowed = await onActionStart(context);

            if (allowed === false || !isCurrent(execution)) {
              return false;
            }
          }

          if (discard && typeof onDiscard === "function") {
            const result = await onDiscard(context);

            if (result === false || !isCurrent(execution)) {
              return false;
            }
          } else if (typeof onCancel === "function") {
            const result = await onCancel(context);

            if (result === false || !isCurrent(execution)) {
              return false;
            }
          }

          if (configuration.closeOnCancel) {
            // eslint-disable-next-line require-atomic-updates
            completedCancelRef.current = true;

            setCancelCompleted(true);
          }

          if (discard) {
            markClean({
              reason: "discard",
            });
          }

          callObserver(onActionComplete, true, context);
        }

        if (!isCurrent(execution)) {
          return false;
        }

        if (!configuration.closeOnCancel) {
          return true;
        }

        return await commitClose(
          {
            ...context,

            dirty:
              discard || completedSubmitRef.current ? false : resolvedDirty,
          },
          execution,
        );
      } catch (error) {
        if (isCurrent(execution)) {
          reportError(error, context, configuration.cancelErrorMessage);
        }

        return false;
      } finally {
        finishAction(execution);
      }
    },
    [
      beginAction,
      createContext,
      onActionStart,
      isCurrent,
      onDiscard,
      onCancel,
      configuration.closeOnCancel,
      configuration.cancelErrorMessage,
      markClean,
      onActionComplete,
      commitClose,
      resolvedDirty,
      reportError,
      finishAction,
    ],
  );

  const requestClose = useCallback(
    (reason = "programmatic", event) => {
      if (
        !openRef.current ||
        cancelDisabled ||
        executionRef.current ||
        pendingCloseRef.current
      ) {
        return Promise.resolve(false);
      }

      if (submitting && configuration.preventCloseWhileSubmitting) {
        return Promise.resolve(false);
      }

      if (reason === "escapeKeyDown" && !configuration.closeOnEscape) {
        return Promise.resolve(false);
      }

      if (reason === "backdropClick" && !configuration.closeOnBackdrop) {
        return Promise.resolve(false);
      }

      if (
        configuration.protectUnsavedChanges &&
        resolvedDirty &&
        !completedSubmitRef.current &&
        !completedCancelRef.current
      ) {
        pendingCloseRef.current = {
          reason,
          event,
        };

        setDiscardConfirmation(true);

        return Promise.resolve(false);
      }

      return executeClose(reason, event);
    },
    [cancelDisabled, submitting, configuration, resolvedDirty, executeClose],
  );

  const confirmDiscard = useCallback(async () => {
    const pending = pendingCloseRef.current;

    if (!pending || discardLockRef.current) {
      return false;
    }

    discardLockRef.current = true;

    try {
      const result = await executeClose(pending.reason, pending.event, {
        discard: true,
      });

      if (result || completedCancelRef.current) {
        // eslint-disable-next-line require-atomic-updates
        pendingCloseRef.current = null;

        if (mountedRef.current) {
          setDiscardConfirmation(false);
        }
      }

      return result;
    } finally {
      // eslint-disable-next-line require-atomic-updates
      discardLockRef.current = false;
    }
  }, [executeClose]);

  const cancelDiscard = useCallback(() => {
    if (discardLockRef.current || executionRef.current) {
      return false;
    }

    pendingCloseRef.current = null;

    setDiscardConfirmation(false);

    return true;
  }, []);

  const show = useCallback(
    (context = EMPTY_OBJECT) =>
      requestOpenChange(true, {
        reason: "programmatic",
        ...context,
      }),
    [requestOpenChange],
  );

  const busy = Boolean(pendingAction) || submitting;

  return {
    ...openState,

    ...dirtyState,

    busy,

    pendingAction,

    loading,

    validating: pendingAction === "validate",

    submitting: pendingAction === "submit" || submitting,

    cancelling: pendingAction === "cancel" || pendingAction === "discard",

    actionError,

    validationErrors,

    validationMessage,

    discardConfirmation,

    submitCompleted,

    cancelCompleted,

    submit,

    requestClose,

    confirmDiscard,

    cancelDiscard,

    clearErrors,

    clearFieldError,

    show,
  };
}

/* =========================================================
 * 10. Responsive layout controller
 * ======================================================= */

export function useResponsiveDialogLayout({
  fullScreen = false,

  fullScreenOnMobile = true,

  mobileBreakpoint = "sm",

  reducedMotion = false,
} = EMPTY_OBJECT) {
  const theme = useTheme();

  const breakpoint = theme.breakpoints.keys.includes(mobileBreakpoint)
    ? mobileBreakpoint
    : "sm";

  const mobile = useMediaQuery(theme.breakpoints.down(breakpoint), {
    noSsr: true,
  });

  const systemReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    {
      noSsr: true,
    },
  );

  const tokens = resolveResponsiveDialogThemeTokens(
    theme,
    reducedMotion || systemReducedMotion,
  );

  return {
    theme,

    mobile,

    fullScreen: fullScreen || (fullScreenOnMobile && mobile),

    reducedMotion: tokens.reducedMotion,

    direction: tokens.direction,

    tokens,
  };
}

/* =========================================================
 * 11. Focus management
 * ======================================================= */

export function useResponsiveDialogFocus({
  open,

  autoFocus,

  formRef,

  contentRef,

  submitRef,

  cancelRef,

  initialFocusRef,
}) {
  const focusAppliedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      focusAppliedRef.current = false;
    }
  }, [open]);

  const focusInitialElement = useCallback(() => {
    if (focusAppliedRef.current) {
      return;
    }

    let target = initialFocusRef?.current;

    if (!target) {
      switch (autoFocus) {
        case "submit":
          target = submitRef.current;
          break;

        case "cancel":
          target = cancelRef.current;
          break;

        case "content":
          target = contentRef.current;
          break;

        case "first-field":
          target = formRef.current?.querySelector(
            [
              'input:not([type="hidden"]):not([disabled]):not([readonly])',
              "textarea:not([disabled]):not([readonly])",
              "select:not([disabled])",
              '[contenteditable="true"]',
              '[role="combobox"]:not([aria-disabled="true"])',
            ].join(","),
          );
          break;

        default:
          return;
      }
    }

    if (
      !target ||
      target.disabled ||
      target.getAttribute?.("aria-disabled") === "true" ||
      target.getClientRects?.().length === 0
    ) {
      target = contentRef.current;
    }

    if (target && typeof target.focus === "function") {
      target.focus({
        preventScroll: true,
      });

      focusAppliedRef.current = true;
    }
  }, [autoFocus, formRef, contentRef, submitRef, cancelRef, initialFocusRef]);

  return {
    focusInitialElement,
  };
}

/* =========================================================
 * 12. Dialog icon
 * ======================================================= */

export const ResponsiveDialogIcon = memo(function ResponsiveDialogIcon({
  icon,

  styles,

  sx,
}) {
  if (!icon) {
    return null;
  }

  const Icon = icon;

  return (
    <Box aria-hidden="true" sx={mergeResponsiveDialogSx(styles.icon, sx)}>
      {isValidElement(icon) ? icon : <Icon />}
    </Box>
  );
});

/* =========================================================
 * 13. Dialog header
 * ======================================================= */

export const ResponsiveDialogHeader = memo(function ResponsiveDialogHeader({
  title,

  subtitle,

  titleId,

  subtitleId,

  icon,

  showIcon,

  showCloseButton,

  closeDisabled,

  closeLabel = "Close dialog",

  onClose,

  context,

  titleSlot,

  subtitleSlot,

  iconSlot,

  headerActionsSlot,

  beforeHeader,

  afterHeader,

  styles,

  sx,

  titleSx,

  subtitleSx,

  iconSx,
}) {
  return (
    <DialogTitle
      component="div"
      data-testid={RESPONSIVE_DIALOG_TEST_IDS.header}
      sx={mergeResponsiveDialogSx(styles.header, sx)}
    >
      {resolveSlot(beforeHeader, context)}

      <Box sx={styles.headerRow}>
        {showIcon &&
          (iconSlot !== undefined ? (
            resolveSlot(iconSlot, context)
          ) : (
            <ResponsiveDialogIcon icon={icon} styles={styles} sx={iconSx} />
          ))}

        <Box sx={styles.heading}>
          <Typography
            id={titleId}
            component="h2"
            data-testid={RESPONSIVE_DIALOG_TEST_IDS.title}
            sx={mergeResponsiveDialogSx(styles.title, titleSx)}
          >
            {titleSlot !== undefined ? resolveSlot(titleSlot, context) : title}
          </Typography>

          {(subtitle || subtitleSlot !== undefined) && (
            <Typography
              id={subtitleId}
              component="div"
              variant="body2"
              data-testid={RESPONSIVE_DIALOG_TEST_IDS.subtitle}
              sx={mergeResponsiveDialogSx(styles.subtitle, subtitleSx)}
            >
              {subtitleSlot !== undefined
                ? resolveSlot(subtitleSlot, context)
                : subtitle}
            </Typography>
          )}
        </Box>

        {resolveSlot(headerActionsSlot, context)}

        {showCloseButton && (
          <IconButton
            type="button"
            aria-label={closeLabel}
            disabled={closeDisabled}
            onClick={onClose}
            data-testid={RESPONSIVE_DIALOG_TEST_IDS.close}
            sx={styles.closeButton}
          >
            <CloseRounded />
          </IconButton>
        )}
      </Box>

      {resolveSlot(afterHeader, context)}
    </DialogTitle>
  );
});

/* =========================================================
 * 14. Loading states
 * ======================================================= */

export const ResponsiveDialogLoading = memo(function ResponsiveDialogLoading({
  label = "Loading...",

  variant = "spinner",

  reducedMotion = false,

  skeletonRows = 4,

  styles,

  sx,
}) {
  const count = normalizeNumber(Math.floor(skeletonRows), 4, 1, 12);

  if (variant === "skeleton") {
    return (
      <Stack
        spacing={2}
        role="status"
        aria-label={label}
        data-testid={RESPONSIVE_DIALOG_TEST_IDS.loading}
        sx={sx}
      >
        <Box sx={VISUALLY_HIDDEN}>{label}</Box>

        {Array.from({ length: count }, (_, index) => (
          <Skeleton
            key={index}
            variant="rounded"
            height={48}
            width="100%"
            animation={reducedMotion ? false : "wave"}
            aria-hidden="true"
          />
        ))}
      </Stack>
    );
  }

  return (
    <Box
      role="status"
      data-testid={RESPONSIVE_DIALOG_TEST_IDS.loading}
      sx={mergeResponsiveDialogSx(styles.loading, sx)}
    >
      {!reducedMotion && <CircularProgress size={32} aria-hidden="true" />}

      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Box>
  );
});

export const ResponsiveDialogProgress = memo(function ResponsiveDialogProgress({
  visible,

  reducedMotion,

  styles,
}) {
  if (!visible) {
    return null;
  }

  return (
    <LinearProgress
      aria-label="Operation in progress"
      variant={reducedMotion ? "determinate" : "indeterminate"}
      value={reducedMotion ? 100 : undefined}
      sx={styles.progress}
    />
  );
});

/* =========================================================
 * 15. Validation and error states
 * ======================================================= */

export const ResponsiveDialogValidation = memo(
  function ResponsiveDialogValidation({
    errors = EMPTY_OBJECT,

    message,

    showFieldErrors = false,

    onClear,

    styles,

    sx,
  }) {
    const entries = Object.entries(errors);

    if (!message && entries.length === 0) {
      return null;
    }

    return (
      <Alert
        severity="warning"
        role="alert"
        onClose={onClear}
        data-testid={RESPONSIVE_DIALOG_TEST_IDS.validation}
        sx={mergeResponsiveDialogSx(styles.validation, sx)}
      >
        <Typography variant="body2">
          {message || RESPONSIVE_DIALOG_DEFAULTS.validationMessage}
        </Typography>

        {showFieldErrors && entries.length > 0 && (
          <Box
            component="ul"
            sx={{
              mt: 1,
              mb: 0,
              paddingInlineStart: 2.5,
            }}
          >
            {entries.map(([field, error]) => (
              <Typography key={field} component="li" variant="body2">
                {error}
              </Typography>
            ))}
          </Box>
        )}
      </Alert>
    );
  },
);

export const ResponsiveDialogError = memo(function ResponsiveDialogError({
  message,

  onClear,

  styles,

  sx,
}) {
  if (!message) {
    return null;
  }

  return (
    <Alert
      severity="error"
      role="alert"
      onClose={onClear}
      data-testid={RESPONSIVE_DIALOG_TEST_IDS.error}
      sx={mergeResponsiveDialogSx(styles.error, sx)}
    >
      {message}
    </Alert>
  );
});

/* =========================================================
 * 16. Unsaved changes indicator
 * ======================================================= */

export const ResponsiveDialogDirtyIndicator = memo(
  function ResponsiveDialogDirtyIndicator({
    dirty,

    label = "Unsaved changes",

    styles,

    sx,
  }) {
    if (!dirty) {
      return null;
    }

    return (
      <Box
        role="status"
        sx={mergeResponsiveDialogSx(styles.dirtyIndicator, sx)}
      >
        <Box aria-hidden="true" sx={styles.dirtyDot} />

        {label}
      </Box>
    );
  },
);

/* =========================================================
 * 17. Dialog content
 * ======================================================= */

export const ResponsiveDialogContent = memo(
  forwardRef(function ResponsiveDialogContent(
    {
      children,

      context,

      loading,

      loadingLabel,

      loadingVariant,

      skeletonRows,

      reducedMotion,

      showValidationSummary,

      showFieldErrors,

      error,

      beforeContent,

      afterContent,

      contentSlot,

      loadingSlot,

      validationSlot,

      errorSlot,

      styles,

      sx,

      contentInnerSx,

      loadingSx,

      validationSx,

      errorSx,
    },
    ref,
  ) {
    return (
      <DialogContent
        ref={ref}
        tabIndex={-1}
        data-testid={RESPONSIVE_DIALOG_TEST_IDS.content}
        sx={mergeResponsiveDialogSx(styles.content, sx)}
      >
        {resolveSlot(beforeContent, context)}

        {showValidationSummary &&
          (validationSlot !== undefined ? (
            resolveSlot(validationSlot, context)
          ) : (
            <ResponsiveDialogValidation
              errors={context.validationErrors}
              message={context.validationMessage}
              showFieldErrors={showFieldErrors}
              onClear={context.clearErrors}
              styles={styles}
              sx={validationSx}
            />
          ))}

        {errorSlot !== undefined ? (
          resolveSlot(errorSlot, context)
        ) : (
          <ResponsiveDialogError
            message={error || context.actionError}
            onClear={error ? undefined : context.clearErrors}
            styles={styles}
            sx={errorSx}
          />
        )}

        <Box sx={mergeResponsiveDialogSx(styles.contentInner, contentInnerSx)}>
          {loading ? (
            loadingSlot !== undefined ? (
              resolveSlot(loadingSlot, context)
            ) : (
              <ResponsiveDialogLoading
                label={loadingLabel}
                variant={loadingVariant}
                skeletonRows={skeletonRows}
                reducedMotion={reducedMotion}
                styles={styles}
                sx={loadingSx}
              />
            )
          ) : contentSlot !== undefined ? (
            resolveSlot(contentSlot, context)
          ) : (
            resolveSlot(children, context)
          )}
        </Box>

        {resolveSlot(afterContent, context)}
      </DialogContent>
    );
  }),
);

/* =========================================================
 * 18. Dialog action buttons
 * ======================================================= */

export const ResponsiveDialogActionButtons = memo(
  function ResponsiveDialogActionButtons({
    context,

    configuration,

    submitRef,

    cancelRef,

    disabled,

    submitDisabled,

    cancelDisabled,

    loading,

    hasSubmitHandler,

    reducedMotion,

    submitIcon,

    cancelIcon,

    submitButtonProps = EMPTY_OBJECT,

    cancelButtonProps = EMPTY_OBJECT,

    beforeActions,

    afterActions,

    styles,

    sx,
  }) {
    const submitBlocked =
      disabled ||
      submitDisabled ||
      loading ||
      context.busy ||
      context.submitCompleted ||
      context.cancelCompleted ||
      context.discardConfirmation ||
      !hasSubmitHandler ||
      submitButtonProps.disabled === true;

    const cancelBlocked =
      cancelDisabled ||
      context.pendingAction !== null ||
      (context.submitting && configuration.preventCloseWhileSubmitting) ||
      context.discardConfirmation ||
      cancelButtonProps.disabled === true;

    const pendingSubmit = context.submitting || context.validating;

    const resolvedSubmitIcon =
      submitIcon === undefined ? <SaveOutlined /> : submitIcon;

    return (
      <Box sx={mergeResponsiveDialogSx(styles.actions, sx)}>
        {resolveSlot(beforeActions, context)}

        {configuration.showCancelButton && (
          <Button
            {...cancelButtonProps}
            ref={cancelRef}
            type="button"
            variant={cancelButtonProps.variant ?? "outlined"}
            color={cancelButtonProps.color ?? "inherit"}
            disabled={cancelBlocked}
            onClick={(event) => {
              void context.requestClose("cancel", event);
            }}
            startIcon={
              context.cancelling && !reducedMotion ? (
                <CircularProgress
                  size={16}
                  color="inherit"
                  aria-hidden="true"
                />
              ) : (
                cancelIcon
              )
            }
            data-testid={RESPONSIVE_DIALOG_TEST_IDS.cancel}
            sx={mergeResponsiveDialogSx(
              styles.actionButton,
              cancelButtonProps.sx,
            )}
          >
            {context.cancelling
              ? configuration.cancellingLabel
              : configuration.cancelLabel}
          </Button>
        )}

        {configuration.showSubmitButton && (
          <Button
            {...submitButtonProps}
            ref={submitRef}
            type="submit"
            variant={submitButtonProps.variant ?? "contained"}
            color={submitButtonProps.color ?? configuration.severity}
            disabled={submitBlocked}
            aria-busy={pendingSubmit}
            startIcon={
              pendingSubmit && !reducedMotion ? (
                <CircularProgress
                  size={17}
                  color="inherit"
                  aria-hidden="true"
                />
              ) : (
                resolvedSubmitIcon
              )
            }
            data-testid={RESPONSIVE_DIALOG_TEST_IDS.submit}
            sx={mergeResponsiveDialogSx(
              styles.actionButton,
              submitButtonProps.sx,
            )}
          >
            {context.validating
              ? configuration.validatingLabel
              : context.submitting
                ? configuration.submittingLabel
                : context.submitCompleted
                  ? "Completed"
                  : configuration.submitLabel}
          </Button>
        )}

        {resolveSlot(afterActions, context)}
      </Box>
    );
  },
);

/* =========================================================
 * 19. Dialog footer
 * ======================================================= */

export const ResponsiveDialogFooter = memo(function ResponsiveDialogFooter({
  context,

  configuration,

  showDirtyIndicator,

  dirtyLabel,

  footerSlot,

  actionSlot,

  footerStartSlot,

  beforeFooter,

  afterFooter,

  styles,

  sx,

  dirtyIndicatorSx,

  ...actionProps
}) {
  return (
    <DialogActions
      disableSpacing
      data-testid={RESPONSIVE_DIALOG_TEST_IDS.footer}
      sx={mergeResponsiveDialogSx(styles.footer, sx)}
    >
      {resolveSlot(beforeFooter, context)}

      {footerSlot !== undefined ? (
        resolveSlot(footerSlot, context)
      ) : (
        <>
          <Stack spacing={0.5} sx={{ minWidth: 0 }}>
            {showDirtyIndicator && (
              <ResponsiveDialogDirtyIndicator
                dirty={
                  context.dirty &&
                  !context.submitCompleted &&
                  !context.cancelCompleted
                }
                label={dirtyLabel}
                styles={styles}
                sx={dirtyIndicatorSx}
              />
            )}

            {resolveSlot(footerStartSlot, context)}
          </Stack>

          {actionSlot !== undefined ? (
            resolveSlot(actionSlot, context)
          ) : (
            <ResponsiveDialogActionButtons
              {...actionProps}
              context={context}
              configuration={configuration}
              styles={styles}
            />
          )}
        </>
      )}

      {resolveSlot(afterFooter, context)}
    </DialogActions>
  );
});

/* =========================================================
 * 20. ConfirmDialog integration
 * ======================================================= */

export const ResponsiveDialogUnsavedChanges = memo(
  function ResponsiveDialogUnsavedChanges({
    context,

    configuration,

    confirmationProps = EMPTY_OBJECT,
  }) {
    return (
      <ConfirmDialog
        {...confirmationProps}
        open={context.open && context.discardConfirmation}
        type="discard"
        severity="warning"
        destructive
        title={configuration.unsavedChangesTitle}
        description={configuration.unsavedChangesMessage}
        confirmLabel={configuration.discardLabel}
        cancelLabel={configuration.continueEditingLabel}
        requireTypedConfirmation={false}
        autoRequireTypedConfirmation={false}
        closeOnBackdrop={false}
        closeOnEscape
        closeOnConfirm
        closeOnCancel
        autoFocus="cancel"
        onConfirm={context.confirmDiscard}
        onCancel={context.cancelDiscard}
        onOpenChange={(next) => {
          if (!next) {
            return context.cancelDiscard();
          }

          return true;
        }}
        data-testid={RESPONSIVE_DIALOG_TEST_IDS.unsavedChanges}
      />
    );
  },
);

/* =========================================================
 * 21. Main ResponsiveDialog component
 * ======================================================= */

export const ResponsiveDialog = memo(
  forwardRef(function ResponsiveDialog(
    {
      id,

      open,

      defaultOpen = false,

      onOpenChange,

      type = "default",

      variant = "standard",

      title,

      subtitle,

      description,

      icon,

      severity,

      maxWidth = "sm",

      fullWidth = true,

      fullScreen = false,

      fullScreenOnMobile = true,

      mobileBreakpoint = "sm",

      scroll = "paper",

      showHeader = true,

      showFooter = true,

      showIcon = true,

      showCloseButton = true,

      showSubmitButton,

      showCancelButton = true,

      showDivider = true,

      showContentDivider = false,

      stickyHeader = true,

      stickyFooter = true,

      closeOnSubmit = true,

      closeOnCancel = true,

      closeOnEscape = true,

      closeOnBackdrop = false,

      protectUnsavedChanges = true,

      preventCloseWhileSubmitting = true,

      validateOnSubmit = true,

      nativeValidation = true,

      submitOnEnter = true,

      autoFocus = "cancel",

      initialFocusRef,

      restoreFocus = true,

      keepMounted = false,

      reducedMotion = false,

      transitionDuration = 180,

      resetErrorsOnOpen = true,

      dirty,

      defaultDirty = false,

      trackFormChanges = false,

      onDirtyChange,

      showDirtyIndicator = true,

      dirtyLabel = "Unsaved changes",

      values,

      data,

      disabled = false,

      loading = false,

      refreshing = false,

      submitting = false,

      submitDisabled = false,

      cancelDisabled = false,

      loadingVariant = "spinner",

      skeletonRows = 4,

      loadingLabel = "Loading...",

      submittingLabel = "Saving...",

      cancellingLabel = "Closing...",

      validatingLabel = "Validating...",

      submitLabel,

      cancelLabel,

      closeLabel = "Close dialog",

      submitIcon,

      cancelIcon,

      error,

      validationMessage = RESPONSIVE_DIALOG_DEFAULTS.validationMessage,

      submitErrorMessage = RESPONSIVE_DIALOG_DEFAULTS.submitErrorMessage,

      cancelErrorMessage = RESPONSIVE_DIALOG_DEFAULTS.cancelErrorMessage,

      showValidationSummary = true,

      showFieldErrors = false,

      unsavedChangesTitle = RESPONSIVE_DIALOG_DEFAULTS.unsavedChangesTitle,

      unsavedChangesMessage = RESPONSIVE_DIALOG_DEFAULTS.unsavedChangesMessage,

      discardLabel = RESPONSIVE_DIALOG_DEFAULTS.discardLabel,

      continueEditingLabel = RESPONSIVE_DIALOG_DEFAULTS.continueEditingLabel,

      notifyOnSuccess = false,

      notifyOnError = false,

      successMessage,

      onSubmit,

      onCancel,

      onDiscard,

      onValidate,

      onBeforeClose,

      onClose,

      onActionStart,

      onActionComplete,

      onActionError,

      onValidationError,

      onSubmitSuccess,

      onFormChange,

      onEntered,

      onExited,

      trigger,

      triggerLabel,

      triggerIcon,

      triggerDisabled = false,

      triggerButtonProps = EMPTY_OBJECT,

      dimensions,

      formProps = EMPTY_OBJECT,

      submitButtonProps = EMPTY_OBJECT,

      cancelButtonProps = EMPTY_OBJECT,

      confirmationProps = EMPTY_OBJECT,

      ariaLabel,

      headerSlot,

      titleSlot,

      subtitleSlot,

      iconSlot,

      headerActionsSlot,

      beforeHeader,

      afterHeader,

      beforeContent,

      afterContent,

      contentSlot,

      loadingSlot,

      validationSlot,

      errorSlot,

      footerSlot,

      footerStartSlot,

      actionSlot,

      beforeActions,

      afterActions,

      beforeFooter,

      afterFooter,

      children,

      sx,

      paperSx,

      formSx,

      headerSx,

      titleSx,

      subtitleSx,

      iconSx,

      contentSx,

      contentInnerSx,

      footerSx,

      actionsSx,

      loadingSx,

      validationSx,

      errorSx,

      dirtyIndicatorSx,

      triggerSx,

      slotProps = EMPTY_OBJECT,

      ...rest
    },

    ref,
  ) {
    const generatedId = useId();

    const dialogId = id ?? `jewelcad-dialog-${generatedId}`;

    const titleId = `${dialogId}-title`;

    const subtitleId = `${dialogId}-subtitle`;

    const formId = `${dialogId}-form`;

    const formRef = useRef(null);

    const contentRef = useRef(null);

    const submitRef = useRef(null);

    const cancelRef = useRef(null);

    const configuration = useMemo(() => {
      const optional = {
        ...(title !== undefined ? { title } : {}),

        ...(icon !== undefined ? { icon } : {}),

        ...(severity !== undefined ? { severity } : {}),

        ...(submitLabel !== undefined ? { submitLabel } : {}),

        ...(cancelLabel !== undefined ? { cancelLabel } : {}),

        ...(showSubmitButton !== undefined ? { showSubmitButton } : {}),
      };

      return resolveResponsiveDialogConfiguration({
        type,
        variant,
        maxWidth,
        fullWidth,
        fullScreen,
        fullScreenOnMobile,
        mobileBreakpoint,

        showHeader,
        showFooter,
        showIcon,
        showCloseButton,
        showCancelButton,
        showDivider,

        stickyHeader,
        stickyFooter,

        closeOnSubmit,
        closeOnCancel,
        closeOnEscape,
        closeOnBackdrop,

        protectUnsavedChanges,
        preventCloseWhileSubmitting,

        validateOnSubmit,
        nativeValidation,
        submitOnEnter,

        autoFocus,
        restoreFocus,
        keepMounted,
        transitionDuration,
        resetErrorsOnOpen,

        loadingLabel,
        submittingLabel,
        cancellingLabel,
        validatingLabel,

        validationMessage,
        submitErrorMessage,
        cancelErrorMessage,

        unsavedChangesTitle,
        unsavedChangesMessage,
        discardLabel,
        continueEditingLabel,

        ...optional,
      });
    }, [
      type,
      variant,
      title,
      icon,
      severity,
      maxWidth,
      fullWidth,
      fullScreen,
      fullScreenOnMobile,
      mobileBreakpoint,
      showHeader,
      showFooter,
      showIcon,
      showCloseButton,
      showSubmitButton,
      showCancelButton,
      showDivider,
      stickyHeader,
      stickyFooter,
      closeOnSubmit,
      closeOnCancel,
      closeOnEscape,
      closeOnBackdrop,
      protectUnsavedChanges,
      preventCloseWhileSubmitting,
      validateOnSubmit,
      nativeValidation,
      submitOnEnter,
      autoFocus,
      restoreFocus,
      keepMounted,
      transitionDuration,
      resetErrorsOnOpen,
      loadingLabel,
      submittingLabel,
      cancellingLabel,
      validatingLabel,
      submitLabel,
      cancelLabel,
      validationMessage,
      submitErrorMessage,
      cancelErrorMessage,
      unsavedChangesTitle,
      unsavedChangesMessage,
      discardLabel,
      continueEditingLabel,
    ]);

    const layout = useResponsiveDialogLayout({
      fullScreen,
      fullScreenOnMobile,
      mobileBreakpoint,
      reducedMotion,
    });

    const styles = useMemo(
      () =>
        createResponsiveDialogStyles(layout.theme, {
          variant: configuration.variant,

          severity: configuration.severity,

          fullScreen: layout.fullScreen,

          reducedMotion: layout.reducedMotion,

          stickyHeader,

          stickyFooter,

          showDivider,

          dimensions,
        }),
      [
        layout.theme,
        layout.fullScreen,
        layout.reducedMotion,
        configuration.variant,
        configuration.severity,
        stickyHeader,
        stickyFooter,
        showDivider,
        dimensions,
      ],
    );

    const controller = useResponsiveDialogController({
      configuration,

      open,
      defaultOpen,
      onOpenChange,

      dirty,
      defaultDirty,
      onDirtyChange,

      formRef,
      values,
      data,

      loading,
      submitting,
      disabled,
      submitDisabled,
      cancelDisabled,

      onSubmit,
      onCancel,
      onDiscard,
      onValidate,
      onBeforeClose,
      onClose,
      onActionStart,
      onActionComplete,
      onActionError,
      onValidationError,
      onSubmitSuccess,

      successMessage,
      notifyOnSuccess,
      notifyOnError,
    });

    const { focusInitialElement } = useResponsiveDialogFocus({
      open: controller.open,

      autoFocus: configuration.autoFocus,

      formRef,
      contentRef,
      submitRef,
      cancelRef,
      initialFocusRef,
    });

    const context = {
      ...controller,

      id: dialogId,

      formId,

      titleId,

      subtitleId,

      type: configuration.type,

      variant: configuration.variant,

      configuration,

      values,

      data,

      formRef,

      mobile: layout.mobile,

      fullScreen: layout.fullScreen,

      reducedMotion: layout.reducedMotion,

      disabled,

      refreshing,

      requestSubmit: () => {
        formRef.current?.requestSubmit();
      },
    };

    const closeBlocked =
      cancelDisabled ||
      controller.pendingAction !== null ||
      (submitting && preventCloseWhileSubmitting) ||
      controller.discardConfirmation;

    const resolvedSubtitle = subtitle ?? description;

    const handleDialogClose = (event, reason) => {
      if (closeBlocked) {
        return;
      }

      void controller.requestClose(reason, event);
    };

    const handleFormSubmit = (event) => {
      event.preventDefault();

      void controller.submit(event);
    };

    const handleFormChange = (event) => {
      if (trackFormChanges) {
        controller.markDirty({
          reason: "form-change",

          field: event.target?.name,
        });
      }

      if (event.target?.name) {
        controller.clearFieldError(event.target.name);
      }

      callObserver(formProps.onChange, event);

      callObserver(onFormChange, event, context);
    };

    const handleFormKeyDown = (event) => {
      formProps.onKeyDown?.(event);

      if (
        event.defaultPrevented ||
        event.nativeEvent?.isComposing ||
        event.key !== "Enter" ||
        submitOnEnter
      ) {
        return;
      }

      const target = event.target;

      const tag = target?.tagName?.toLowerCase();

      const inputType = target?.getAttribute?.("type");

      if (
        tag === "input" &&
        !["button", "submit", "reset", "checkbox", "radio", "file"].includes(
          inputType,
        ) &&
        target.getAttribute?.("role") !== "combobox"
      ) {
        event.preventDefault();
      }
    };

    const resolvedPaperSlotProps =
      typeof slotProps.paper === "function" ? undefined : slotProps.paper;

    const resolvedTransitionSlotProps =
      typeof slotProps.transition === "function"
        ? undefined
        : slotProps.transition;

    return (
      <>
        {trigger !== undefined
          ? resolveSlot(trigger, context)
          : triggerLabel && (
              <Button
                {...triggerButtonProps}
                type="button"
                variant={triggerButtonProps.variant ?? "contained"}
                disabled={
                  triggerDisabled || disabled || triggerButtonProps.disabled
                }
                startIcon={triggerIcon}
                aria-haspopup="dialog"
                aria-expanded={controller.open}
                onClick={(event) => {
                  triggerButtonProps.onClick?.(event);

                  if (!event.defaultPrevented) {
                    controller.show({
                      event,
                      reason: "trigger",
                    });
                  }
                }}
                sx={mergeResponsiveDialogSx(
                  styles.actionButton,
                  triggerButtonProps.sx,
                  triggerSx,
                )}
              >
                {triggerLabel}
              </Button>
            )}

        <Dialog
          {...rest}
          ref={ref}
          id={dialogId}
          open={controller.open}
          onClose={handleDialogClose}
          maxWidth={configuration.maxWidth}
          fullWidth={fullWidth}
          fullScreen={layout.fullScreen}
          scroll={scroll === "body" ? "body" : "paper"}
          keepMounted={keepMounted}
          disableEscapeKeyDown={!closeOnEscape || closeBlocked}
          disableRestoreFocus={!restoreFocus}
          disableAutoFocus={false}
          disableEnforceFocus={false}
          disableScrollLock={false}
          transitionDuration={
            layout.reducedMotion ? 0 : configuration.transitionDuration
          }
          aria-label={
            !showHeader || headerSlot !== undefined
              ? (ariaLabel ??
                (typeof configuration.title === "string"
                  ? configuration.title
                  : "Dialog"))
              : ariaLabel
          }
          aria-labelledby={
            showHeader && headerSlot === undefined && !ariaLabel
              ? titleId
              : undefined
          }
          aria-describedby={
            showHeader &&
            headerSlot === undefined &&
            (resolvedSubtitle || subtitleSlot !== undefined)
              ? subtitleId
              : undefined
          }
          data-testid={RESPONSIVE_DIALOG_TEST_IDS.root}
          data-type={configuration.type}
          data-variant={configuration.variant}
          data-theme={layout.tokens.mode}
          data-fullscreen={layout.fullScreen}
          sx={sx}
          slotProps={{
            ...slotProps,

            paper: {
              ...resolvedPaperSlotProps,

              dir: layout.direction,

              sx: mergeResponsiveDialogSx(
                styles.paper,
                resolvedPaperSlotProps?.sx,
                paperSx,
              ),
            },

            transition: {
              ...resolvedTransitionSlotProps,

              onEntered: (...args) => {
                focusInitialElement();

                callObserver(resolvedTransitionSlotProps?.onEntered, ...args);

                callObserver(onEntered, ...args);
              },

              onExited: (...args) => {
                callObserver(resolvedTransitionSlotProps?.onExited, ...args);

                callObserver(onExited, ...args);
              },
            },
          }}
        >
          <ResponsiveDialogProgress
            visible={refreshing || controller.busy}
            reducedMotion={layout.reducedMotion}
            styles={styles}
          />

          <Box
            {...formProps}
            component="form"
            ref={formRef}
            id={formId}
            noValidate={!nativeValidation}
            onSubmit={handleFormSubmit}
            onChange={handleFormChange}
            onKeyDown={handleFormKeyDown}
            data-testid={RESPONSIVE_DIALOG_TEST_IDS.form}
            sx={mergeResponsiveDialogSx(styles.form, formProps.sx, formSx)}
          >
            {showHeader &&
              (headerSlot !== undefined ? (
                resolveSlot(headerSlot, context)
              ) : (
                <ResponsiveDialogHeader
                  title={configuration.title}
                  subtitle={resolvedSubtitle}
                  titleId={titleId}
                  subtitleId={subtitleId}
                  icon={configuration.icon}
                  showIcon={showIcon}
                  showCloseButton={showCloseButton}
                  closeDisabled={closeBlocked}
                  closeLabel={closeLabel}
                  onClose={(event) => {
                    void controller.requestClose("closeButton", event);
                  }}
                  context={context}
                  titleSlot={titleSlot}
                  subtitleSlot={subtitleSlot}
                  iconSlot={iconSlot}
                  headerActionsSlot={headerActionsSlot}
                  beforeHeader={beforeHeader}
                  afterHeader={afterHeader}
                  styles={styles}
                  sx={headerSx}
                  titleSx={titleSx}
                  subtitleSx={subtitleSx}
                  iconSx={iconSx}
                />
              ))}

            <ResponsiveDialogContent
              ref={contentRef}
              context={context}
              loading={loading}
              loadingLabel={loadingLabel}
              loadingVariant={loadingVariant}
              skeletonRows={skeletonRows}
              reducedMotion={layout.reducedMotion}
              showValidationSummary={showValidationSummary}
              showFieldErrors={showFieldErrors}
              error={error}
              beforeContent={beforeContent}
              afterContent={afterContent}
              contentSlot={contentSlot}
              loadingSlot={loadingSlot}
              validationSlot={validationSlot}
              errorSlot={errorSlot}
              styles={styles}
              sx={contentSx}
              contentInnerSx={contentInnerSx}
              loadingSx={loadingSx}
              validationSx={validationSx}
              errorSx={errorSx}
            >
              {children}
            </ResponsiveDialogContent>

            {showContentDivider && !showDivider && <Divider />}

            {showFooter && (
              <ResponsiveDialogFooter
                context={context}
                configuration={configuration}
                showDirtyIndicator={showDirtyIndicator}
                dirtyLabel={dirtyLabel}
                footerSlot={footerSlot}
                footerStartSlot={footerStartSlot}
                actionSlot={actionSlot}
                beforeFooter={beforeFooter}
                afterFooter={afterFooter}
                beforeActions={beforeActions}
                afterActions={afterActions}
                submitRef={submitRef}
                cancelRef={cancelRef}
                disabled={disabled}
                submitDisabled={submitDisabled}
                cancelDisabled={cancelDisabled}
                loading={loading}
                hasSubmitHandler={typeof onSubmit === "function"}
                reducedMotion={layout.reducedMotion}
                submitIcon={submitIcon}
                cancelIcon={cancelIcon}
                submitButtonProps={submitButtonProps}
                cancelButtonProps={cancelButtonProps}
                styles={styles}
                sx={footerSx}
                dirtyIndicatorSx={dirtyIndicatorSx}
                actionsSx={actionsSx}
              />
            )}
          </Box>

          <Box
            role="status"
            aria-live="polite"
            aria-atomic="true"
            sx={VISUALLY_HIDDEN}
          >
            {controller.validating
              ? validatingLabel
              : controller.submitting
                ? submittingLabel
                : controller.cancelling
                  ? cancellingLabel
                  : loading
                    ? loadingLabel
                    : controller.submitCompleted
                      ? "Operation completed."
                      : ""}
          </Box>
        </Dialog>

        <ResponsiveDialogUnsavedChanges
          context={context}
          configuration={configuration}
          confirmationProps={confirmationProps}
        />
      </>
    );
  }),
);

ResponsiveDialog.displayName = "ResponsiveDialog";

/* =========================================================
 * 22. Variant wrappers
 * ======================================================= */

export const StandardResponsiveDialog = forwardRef(
  function StandardResponsiveDialog(props, ref) {
    return <ResponsiveDialog {...props} ref={ref} variant="standard" />;
  },
);

export const CompactResponsiveDialog = forwardRef(
  function CompactResponsiveDialog(props, ref) {
    return (
      <ResponsiveDialog maxWidth="xs" {...props} ref={ref} variant="compact" />
    );
  },
);

export const OutlinedResponsiveDialog = forwardRef(
  function OutlinedResponsiveDialog(props, ref) {
    return <ResponsiveDialog {...props} ref={ref} variant="outlined" />;
  },
);

export const ElevatedResponsiveDialog = forwardRef(
  function ElevatedResponsiveDialog(props, ref) {
    return <ResponsiveDialog {...props} ref={ref} variant="elevated" />;
  },
);

export const WorkspaceResponsiveDialog = forwardRef(
  function WorkspaceResponsiveDialog(props, ref) {
    return (
      <ResponsiveDialog
        maxWidth="md"
        {...props}
        ref={ref}
        variant="workspace"
      />
    );
  },
);

export const FullScreenResponsiveDialog = forwardRef(
  function FullScreenResponsiveDialog(props, ref) {
    return <ResponsiveDialog {...props} ref={ref} fullScreen fullWidth />;
  },
);

/* =========================================================
 * 23. Form and record dialog wrappers
 * ======================================================= */

export const FormDialog = forwardRef(function FormDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="sm"
      trackFormChanges
      protectUnsavedChanges
      validateOnSubmit
      {...props}
      ref={ref}
      type="form"
    />
  );
});

export const CreateDialog = forwardRef(function CreateDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="sm"
      trackFormChanges
      submitIcon={<AddRounded />}
      {...props}
      ref={ref}
      type="create"
    />
  );
});

export const EditDialog = forwardRef(function EditDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="sm"
      trackFormChanges
      protectUnsavedChanges
      {...props}
      ref={ref}
      type="edit"
    />
  );
});

export const ViewDialog = forwardRef(function ViewDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="md"
      closeOnBackdrop
      protectUnsavedChanges={false}
      showDirtyIndicator={false}
      {...props}
      ref={ref}
      type="view"
      showSubmitButton={false}
    />
  );
});

export const InformationDialog = forwardRef(
  function InformationDialog(props, ref) {
    return (
      <ResponsiveDialog
        maxWidth="sm"
        closeOnBackdrop
        protectUnsavedChanges={false}
        showDirtyIndicator={false}
        {...props}
        ref={ref}
        type="information"
        showSubmitButton={false}
      />
    );
  },
);

export const WarningDialog = forwardRef(function WarningDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="xs"
      closeOnBackdrop={false}
      autoFocus="cancel"
      {...props}
      ref={ref}
      type="warning"
    />
  );
});

export const ErrorDialog = forwardRef(function ErrorDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="sm"
      protectUnsavedChanges={false}
      showDirtyIndicator={false}
      {...props}
      ref={ref}
      type="error"
      showSubmitButton={false}
    />
  );
});

export const HelpDialog = forwardRef(function HelpDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="md"
      closeOnBackdrop
      protectUnsavedChanges={false}
      showDirtyIndicator={false}
      {...props}
      ref={ref}
      type="help"
      showSubmitButton={false}
    />
  );
});

/* =========================================================
 * 24. JewelCAD module wrappers
 * ======================================================= */

export const ProjectDialog = forwardRef(function ProjectDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="md"
      trackFormChanges
      protectUnsavedChanges
      {...props}
      ref={ref}
      type="project"
    />
  );
});

export const GemstoneDialog = forwardRef(function GemstoneDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="md"
      trackFormChanges
      protectUnsavedChanges
      {...props}
      ref={ref}
      type="gemstone"
    />
  );
});

export const MaterialDialog = forwardRef(function MaterialDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="sm"
      trackFormChanges
      protectUnsavedChanges
      {...props}
      ref={ref}
      type="material"
    />
  );
});

export const SettingsDialog = forwardRef(function SettingsDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="md"
      trackFormChanges
      protectUnsavedChanges
      {...props}
      ref={ref}
      type="settings"
    />
  );
});

export const CadObjectDialog = forwardRef(function CadObjectDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="md"
      variant="workspace"
      trackFormChanges
      protectUnsavedChanges
      submitIcon={<CheckRounded />}
      {...props}
      ref={ref}
      type="cad-object"
    />
  );
});

export const GeometryDialog = forwardRef(function GeometryDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="md"
      variant="workspace"
      trackFormChanges
      protectUnsavedChanges
      submitIcon={<CheckRounded />}
      {...props}
      ref={ref}
      type="geometry"
    />
  );
});

export const ImportDialog = forwardRef(function ImportDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="md"
      closeOnBackdrop={false}
      trackFormChanges
      submitIcon={<FileUploadOutlined />}
      {...props}
      ref={ref}
      type="import"
    />
  );
});

export const ExportDialog = forwardRef(function ExportDialog(props, ref) {
  return (
    <ResponsiveDialog
      maxWidth="md"
      closeOnBackdrop={false}
      trackFormChanges
      submitIcon={<FileDownloadOutlined />}
      {...props}
      ref={ref}
      type="export"
    />
  );
});

export const ManufacturingDialog = forwardRef(
  function ManufacturingDialog(props, ref) {
    return (
      <ResponsiveDialog
        maxWidth="lg"
        variant="workspace"
        closeOnBackdrop={false}
        submitIcon={<CheckRounded />}
        {...props}
        ref={ref}
        type="manufacturing"
      />
    );
  },
);

/* =========================================================
 * 25. Reusable dialog state hook
 * ======================================================= */

export function useResponsiveDialog(initialOptions = EMPTY_OBJECT) {
  const initialOptionsRef = useRef(initialOptions);

  const [state, setState] = useState(() => ({
    open: Boolean(initialOptions.defaultOpen),

    options: {
      ...initialOptions,
    },

    sessionId: 0,
  }));

  const [dirty, setDirty] = useState(Boolean(initialOptions.defaultDirty));

  const show = useCallback((options = EMPTY_OBJECT) => {
    setDirty(
      Boolean(options.defaultDirty ?? initialOptionsRef.current.defaultDirty),
    );

    setState((previous) => ({
      open: true,

      /*
       * Start each session from initial options.
       * Do not retain callbacks or record data from
       * a previous dialog session.
       */

      options: {
        ...initialOptionsRef.current,
        ...options,
      },

      sessionId: previous.sessionId + 1,
    }));
  }, []);

  const hide = useCallback(() => {
    /*
     * Administrative forced close.
     * Bypasses the component's dirty-state guard.
     */

    setState((previous) => ({
      ...previous,
      open: false,
    }));
  }, []);

  const update = useCallback((options) => {
    setState((previous) => ({
      ...previous,

      options: {
        ...previous.options,

        ...(typeof options === "function"
          ? options(previous.options)
          : options),
      },
    }));
  }, []);

  const reset = useCallback(() => {
    setDirty(Boolean(initialOptionsRef.current.defaultDirty));

    setState((previous) => ({
      open: false,

      options: {
        ...initialOptionsRef.current,
      },

      sessionId: previous.sessionId + 1,
    }));
  }, []);

  const handleOpenChange = useCallback(
    (next, context) => {
      const allowed = state.options.onOpenChange?.(next, context);

      if (allowed === false) {
        return false;
      }

      setState((previous) => ({
        ...previous,
        open: Boolean(next),
      }));

      return true;
    },
    [state.options.onOpenChange],
  );

  const handleDirtyChange = useCallback(
    (next, context) => {
      setDirty(Boolean(next));

      callObserver(state.options.onDirtyChange, next, context);
    },
    [state.options.onDirtyChange],
  );

  const dialogProps = useMemo(
    () => ({
      ...state.options,

      open: state.open,

      dirty,

      onOpenChange: handleOpenChange,

      onDirtyChange: handleDirtyChange,
    }),
    [state.options, state.open, dirty, handleOpenChange, handleDirtyChange],
  );

  return {
    open: state.open,

    dirty,

    options: state.options,

    sessionId: state.sessionId,

    dialogKey: state.sessionId,

    dialogProps,

    show,

    hide,

    update,

    reset,

    setDirty,

    markDirty: () => setDirty(true),

    markClean: () => setDirty(false),
  };
}

/* =========================================================
 * 26. Dialog form state hook
 * ======================================================= */

function cloneFormValue(value) {
  if (Array.isArray(value)) {
    return value.map(cloneFormValue);
  }

  if (value instanceof Date) {
    return new Date(value.getTime());
  }

  if (
    isRecord(value) &&
    (Object.getPrototypeOf(value) === Object.prototype ||
      Object.getPrototypeOf(value) === null)
  ) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, cloneFormValue(item)]),
    );
  }

  return value;
}

export function areDialogFormValuesEqual(first, second) {
  if (Object.is(first, second)) {
    return true;
  }

  if (first instanceof Date && second instanceof Date) {
    return Object.is(first.getTime(), second.getTime());
  }

  if (Array.isArray(first) && Array.isArray(second)) {
    return (
      first.length === second.length &&
      first.every((item, index) =>
        areDialogFormValuesEqual(item, second[index]),
      )
    );
  }

  if (isRecord(first) && isRecord(second)) {
    const firstPrototype = Object.getPrototypeOf(first);

    const secondPrototype = Object.getPrototypeOf(second);

    if (
      ![Object.prototype, null].includes(firstPrototype) ||
      ![Object.prototype, null].includes(secondPrototype)
    ) {
      return false;
    }

    const keys = Object.keys(first);

    return (
      keys.length === Object.keys(second).length &&
      keys.every(
        (key) =>
          Object.prototype.hasOwnProperty.call(second, key) &&
          areDialogFormValuesEqual(first[key], second[key]),
      )
    );
  }

  return false;
}

export function useDialogForm({
  initialValues = EMPTY_OBJECT,

  validate,

  onChange,

  onReset,
} = EMPTY_OBJECT) {
  const [baseline, setBaseline] = useState(() => cloneFormValue(initialValues));

  const [values, setValues] = useState(() => cloneFormValue(initialValues));

  const [errors, setErrors] = useState(EMPTY_OBJECT);

  const [touched, setTouched] = useState(EMPTY_OBJECT);

  const valuesRef = useRef(values);

  const dirty = useMemo(
    () => !areDialogFormValuesEqual(baseline, values),
    [baseline, values],
  );

  const replaceValues = useCallback(
    (nextValues) => {
      const next = cloneFormValue(
        typeof nextValues === "function"
          ? nextValues(valuesRef.current)
          : nextValues,
      );

      valuesRef.current = next;

      setValues(next);

      callObserver(onChange, cloneFormValue(next));
    },
    [onChange],
  );

  const setFieldValue = useCallback(
    (field, value) => {
      if (
        typeof field !== "string" ||
        !field ||
        ["__proto__", "constructor", "prototype"].includes(field)
      ) {
        return;
      }

      replaceValues({
        ...valuesRef.current,
        [field]: value,
      });

      setErrors((previous) => {
        const next = {
          ...previous,
        };

        delete next[field];

        return next;
      });
    },
    [replaceValues],
  );

  const setFieldTouched = useCallback((field, value = true) => {
    if (
      typeof field !== "string" ||
      ["__proto__", "constructor", "prototype"].includes(field)
    ) {
      return;
    }

    setTouched((previous) => ({
      ...previous,
      [field]: Boolean(value),
    }));
  }, []);

  const setFieldError = useCallback((field, message) => {
    if (
      typeof field !== "string" ||
      ["__proto__", "constructor", "prototype"].includes(field)
    ) {
      return;
    }

    setErrors((previous) => {
      const next = {
        ...previous,
      };

      if (message) {
        next[field] = normalizeText(message, "Invalid value.", 500);
      } else {
        delete next[field];
      }

      return next;
    });
  }, []);

  const reset = useCallback(
    (nextValues = baseline) => {
      const next = cloneFormValue(nextValues);

      valuesRef.current = next;

      setValues(next);

      setBaseline(cloneFormValue(next));

      setErrors(EMPTY_OBJECT);

      setTouched(EMPTY_OBJECT);

      callObserver(onReset, cloneFormValue(next));
    },
    [baseline, onReset],
  );

  const markClean = useCallback(() => {
    setBaseline(cloneFormValue(valuesRef.current));
  }, []);

  const validateForm = useCallback(
    async (context = EMPTY_OBJECT) => {
      if (typeof validate !== "function") {
        return {
          valid: true,
          errors: {},
          message: "",
        };
      }

      const snapshot = valuesRef.current;

      const result = await validate(cloneFormValue(snapshot), context);

      const normalized = normalizeDialogValidationResult(result);

      if (context.signal?.aborted || valuesRef.current !== snapshot) {
        return {
          valid: false,

          errors: {},

          message: "Form values changed. Please submit again.",
        };
      }

      setErrors(normalized.errors);

      return normalized;
    },
    [validate],
  );

  const getFieldProps = useCallback(
    (field, options = EMPTY_OBJECT) => {
      const checkbox = options.type === "checkbox";

      return {
        name: field,

        ...(checkbox
          ? {
              checked: values[field] === true,
            }
          : {
              value: values[field] ?? "",
            }),

        error: Boolean(errors[field]),

        helperText: errors[field] ?? options.helperText,

        onChange: (event) => {
          setFieldValue(
            field,
            checkbox ? event.target.checked : event.target.value,
          );

          callObserver(options.onChange, event);
        },

        onBlur: (event) => {
          setFieldTouched(field);

          callObserver(options.onBlur, event);
        },
      };
    },
    [values, errors, setFieldValue, setFieldTouched],
  );

  return {
    values,

    baseline,

    errors,

    touched,

    dirty,

    setValues: replaceValues,

    setErrors,

    setFieldValue,

    setFieldTouched,

    setFieldError,

    getFieldProps,

    validateForm,

    markClean,

    reset,

    clearErrors: () => setErrors(EMPTY_OBJECT),

    dialogProps: {
      values,

      dirty,

      onValidate: validateForm,

      onDirtyChange: (next) => {
        if (!next) {
          markClean();
        }
      },
    },
  };
}

/* =========================================================
 * 27. Configuration validation
 * ======================================================= */

export function validateResponsiveDialogConfiguration(
  configuration = EMPTY_OBJECT,
) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,

      errors: ["Dialog configuration must be an object."],

      warnings,
    };
  }

  if (
    configuration.type !== undefined &&
    !Object.values(RESPONSIVE_DIALOG_TYPES).includes(configuration.type)
  ) {
    errors.push("Unsupported dialog type.");
  }

  if (
    configuration.variant !== undefined &&
    !Object.values(RESPONSIVE_DIALOG_VARIANTS).includes(configuration.variant)
  ) {
    errors.push("Unsupported dialog variant.");
  }

  if (
    configuration.maxWidth !== undefined &&
    !Object.values(RESPONSIVE_DIALOG_SIZES).includes(configuration.maxWidth)
  ) {
    errors.push("Unsupported dialog size.");
  }

  if (
    configuration.severity !== undefined &&
    !RESPONSIVE_DIALOG_SEVERITIES.includes(configuration.severity)
  ) {
    errors.push("Unsupported dialog severity.");
  }

  if (
    configuration.open !== undefined &&
    typeof configuration.open !== "boolean"
  ) {
    errors.push("Controlled open must be a boolean.");
  }

  if (
    configuration.dirty !== undefined &&
    typeof configuration.dirty !== "boolean"
  ) {
    errors.push("Controlled dirty must be a boolean.");
  }

  if (
    configuration.transitionDuration !== undefined &&
    (!Number.isFinite(configuration.transitionDuration) ||
      configuration.transitionDuration < 0 ||
      configuration.transitionDuration > 1000)
  ) {
    errors.push("Transition duration must be between 0 and 1000 milliseconds.");
  }

  [
    "onSubmit",
    "onCancel",
    "onDiscard",
    "onValidate",
    "onBeforeClose",
    "onOpenChange",
    "onClose",
    "onActionStart",
    "onActionComplete",
    "onActionError",
  ].forEach((name) => {
    if (
      configuration[name] !== undefined &&
      typeof configuration[name] !== "function"
    ) {
      errors.push(`${name} must be a function.`);
    }
  });

  const resolved = resolveResponsiveDialogConfiguration(configuration);

  if (
    resolved.showSubmitButton &&
    typeof configuration.onSubmit !== "function"
  ) {
    warnings.push("Submit is disabled until an onSubmit handler is provided.");
  }

  if (
    typeof configuration.open === "boolean" &&
    typeof configuration.onOpenChange !== "function"
  ) {
    warnings.push(
      "Controlled dialogs require the parent to manage open state.",
    );
  }

  if (
    !resolved.showCloseButton &&
    !resolved.showCancelButton &&
    !resolved.closeOnEscape &&
    !resolved.closeOnBackdrop &&
    !configuration.actionSlot &&
    !configuration.footerSlot
  ) {
    warnings.push("The dialog may have no accessible dismissal action.");
  }

  if (resolved.showHeader === false && !configuration.ariaLabel) {
    warnings.push("Provide an accessible dialog label when hiding the header.");
  }

  if (configuration.headerSlot && !configuration.ariaLabel) {
    warnings.push(
      "Custom headers should provide an explicit accessible label.",
    );
  }

  if (
    configuration.protectUnsavedChanges &&
    configuration.dirty === undefined &&
    !configuration.trackFormChanges
  ) {
    warnings.push(
      "Unsaved changes protection requires dirty state or form change tracking.",
    );
  }

  if (
    configuration.scroll === "body" &&
    (resolved.stickyHeader || resolved.stickyFooter)
  ) {
    warnings.push(
      "Paper scrolling is recommended for sticky dialog headers and footers.",
    );
  }

  if (configuration.notifyOnSuccess && !configuration.successMessage) {
    warnings.push("Success notifications require an explicit success message.");
  }

  return {
    valid: errors.length === 0,

    errors: [...new Set(errors)],

    warnings: [...new Set(warnings)],
  };
}

/* =========================================================
 * 28. Diagnostics
 * ======================================================= */

export function getResponsiveDialogDiagnostics() {
  return Object.freeze({
    component: "ResponsiveDialog",

    version: RESPONSIVE_DIALOG_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    types: Object.values(RESPONSIVE_DIALOG_TYPES),

    variants: Object.values(RESPONSIVE_DIALOG_VARIANTS),

    sizes: Object.values(RESPONSIVE_DIALOG_SIZES),

    closeReasons: Object.values(RESPONSIVE_DIALOG_CLOSE_REASONS),

    capabilities: Object.freeze({
      desktopModal: true,

      mobileFullscreen: true,

      configurableSizes: true,

      controlledOpenState: true,

      uncontrolledOpenState: true,

      controlledDirtyState: true,

      uncontrolledDirtyState: true,

      nativeFormSubmission: true,

      asynchronousValidation: true,

      asynchronousSubmission: true,

      asynchronousCancellation: true,

      duplicateExecutionPrevention: true,

      completedSubmissionProtection: true,

      abortSignalSupport: true,

      staleCompletionProtection: true,

      loadingSkeletons: true,

      loadingIndicators: true,

      independentRefreshingState: true,

      validationSummary: true,

      fieldValidationErrors: true,

      unsavedChangesProtection: true,

      confirmDialogIntegration: true,

      notificationProviderCompatibility: true,

      configurableEscapeDismissal: true,

      configurableBackdropDismissal: true,

      customContentSlots: true,

      customHeaderSlots: true,

      customFooterSlots: true,

      stickyHeader: true,

      stickyFooter: true,

      scrollableContent: true,

      focusTrap: true,

      focusRestoration: true,

      initialFocusManagement: true,

      centralizedTheme: true,

      rtlAwareLayout: true,

      reducedMotion: true,

      keyboardAccessibleControls: true,

      reusableDialogHook: true,

      reusableFormHook: true,

      moduleSpecificWrappers: true,

      additionalDependencies: false,

      automaticBackendRequests: false,

      nativeCadOperations: false,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,

      localImplementationVerified: false,

      dependencyResolutionVerified: false,

      runtimeVerified: false,

      integrationVerified: false,

      accessibilityCertified: false,

      automatedTestingDeferred: true,
    }),
  });
}

/* =========================================================
 * 29. Compatibility aliases
 * ======================================================= */

export const AppDialog = ResponsiveDialog;

export const BaseDialog = ResponsiveDialog;

export const CommonDialog = ResponsiveDialog;

export const ModalDialog = ResponsiveDialog;

export const ResponsiveModal = ResponsiveDialog;

export const CreateRecordDialog = CreateDialog;

export const EditRecordDialog = EditDialog;

export const RecordDetailsDialog = ViewDialog;

export const CadPropertiesDialog = CadObjectDialog;

export const ProjectFormDialog = ProjectDialog;

export const GemstoneFormDialog = GemstoneDialog;

export const MaterialFormDialog = MaterialDialog;

export const ManufacturingValidationDialog = ManufacturingDialog;

export const useDialog = useResponsiveDialog;

export const useModal = useResponsiveDialog;

export const useResponsiveForm = useDialogForm;

/* =========================================================
 * 30. Centralized dialog service
 * ======================================================= */

export const responsiveDialogService = Object.freeze({
  version: RESPONSIVE_DIALOG_VERSION,

  defaults: RESPONSIVE_DIALOG_DEFAULTS,

  types: RESPONSIVE_DIALOG_TYPES,

  variants: RESPONSIVE_DIALOG_VARIANTS,

  sizes: RESPONSIVE_DIALOG_SIZES,

  severities: RESPONSIVE_DIALOG_SEVERITIES,

  closeReasons: RESPONSIVE_DIALOG_CLOSE_REASONS,

  actions: RESPONSIVE_DIALOG_ACTIONS,

  presets: RESPONSIVE_DIALOG_PRESETS,

  normalizeType: normalizeResponsiveDialogType,

  normalizeVariant: normalizeResponsiveDialogVariant,

  normalizeSize: normalizeResponsiveDialogSize,

  normalizeSeverity: normalizeResponsiveDialogSeverity,

  normalizeAutoFocus: normalizeResponsiveDialogAutoFocus,

  getPreset: getResponsiveDialogPreset,

  resolveConfiguration: resolveResponsiveDialogConfiguration,

  normalizeValidationErrors: normalizeDialogValidationErrors,

  normalizeValidationResult: normalizeDialogValidationResult,

  getFormValues: getDialogFormValues,

  focusInvalidField: focusDialogInvalidField,

  areFormValuesEqual: areDialogFormValuesEqual,

  resolveThemeTokens: resolveResponsiveDialogThemeTokens,

  resolveDimensions: resolveResponsiveDialogDimensions,

  createStyles: createResponsiveDialogStyles,

  mergeSx: mergeResponsiveDialogSx,

  validateConfiguration: validateResponsiveDialogConfiguration,

  getDiagnostics: getResponsiveDialogDiagnostics,
});

/* =========================================================
 * 31. Implementation decisions and verification status
 *
 * Source code delivered: Yes.
 * Existing source files modified: None.
 * Additional dependencies: None.
 * Local execution: Not verified.
 * Automated tests: Deferred.
 *
 * CALLBACK CONTRACTS
 *
 * onSubmit(context)
 * onValidate(context)
 * onCancel(context)
 * onDiscard(context)
 * onBeforeClose(context)
 * onActionStart(context)
 * onActionComplete(result, context)
 * onActionError(error, context)
 * onValidationError(validation, context)
 * onOpenChange(nextOpen, context)
 * onClose(event, reason, context)
 *
 * 1. Submit, cancel, discard and validation callbacks
 *    support asynchronous execution.
 *
 * 2. Returning false from an action callback prevents
 *    successful completion of that action.
 *
 * 3. Validation accepts true, false, a message string,
 *    a field-error object or { valid, errors, message }.
 *
 * 4. Submit handlers must explicitly return false,
 *    throw an error, or return { valid: false, errors }
 *    to indicate failure.
 *
 * 5. Successful close-on-submit operations are latched
 *    to prevent duplicate mutations when closure is vetoed.
 *
 * 6. closeOnSubmit=false intentionally permits subsequent
 *    submissions after the current operation completes.
 *
 * 7. onOpenChange is a synchronous state-change contract.
 *    Controlled parents must update their open prop.
 *
 * 8. External controlled closure and hook hide/reset
 *    operations bypass unsaved changes confirmation.
 *
 * 9. AbortController cancellation is cooperative.
 *    Consumers must honor the supplied AbortSignal.
 *    Aborting a request does not roll back server mutations.
 *
 * 10. Native form submission excludes disabled fields
 *     according to browser FormData behavior.
 *
 * 11. Caller-supplied values take precedence over FormData.
 *     The context exposes both values and formValues.
 *
 * 12. Consumers must not render nested HTML forms inside
 *     ResponsiveDialog because it already owns a form.
 *
 * 13. Automatic dirty tracking is opt-in. Programmatic
 *     CAD changes require explicit controlled dirty state.
 *
 * 14. trackFormChanges records change events; it does not
 *     compare values against an original snapshot.
 *     useDialogForm provides snapshot-based dirty checking.
 *
 * 15. useDialogForm supports acyclic form values.
 *     Cyclic object graphs are not supported.
 *
 * 16. useDialogForm initialValues are initialization-only.
 *     Call reset(newValues) when editing another record.
 *
 * 17. useResponsiveDialog exposes dialogKey for consumers
 *     to use as the React key when replacing sessions.
 *
 * 18. Form values and validation messages are trusted
 *     application data. Do not return sensitive server
 *     errors or stack traces as validation messages.
 *
 * 19. ConfirmDialog integration assumes the previously
 *     delivered controlled open/onOpenChange and
 *     asynchronous onConfirm/onCancel contracts.
 *
 * 20. NotificationProvider integration assumes its
 *     useOptionalNotification export and success/error
 *     notification methods. Verify these existing exports.
 *
 * 21. Custom content, header, footer and action slots
 *     must honor context.busy and disabled states.
 *     They are not automatically disabled.
 *
 * 22. Consumers must prevent editing during asynchronous
 *     submission where changes would invalidate a snapshot.
 *
 * 23. Function-valued paper and transition slotProps are
 *     not supported by this wrapper. Object props are used.
 *
 * 24. Sticky headers and footers are designed primarily
 *     for paper scrolling.
 *
 * 25. Reduced motion disables built-in loading animations
 *     where possible. Custom slot animations remain the
 *     responsibility of their owning components.
 *
 * 26. Full RTL rendering requires the existing application
 *     theme and Emotion RTL configuration.
 *
 * 27. Focus trapping and restoration use Material UI.
 *     Nested confirmation dialogs, focus transitions,
 *     mobile keyboards and screen readers require runtime
 *     accessibility verification.
 *
 * 28. The reduced-motion progress bar is a static busy
 *     indicator, not measured operation completion.
 *
 * 29. Domain-specific wrappers are presentation components.
 *     They do not establish CAD kernel capabilities,
 *     geometry validity or manufacturing certification.
 *
 * 30. No backend requests, CAD geometry mutations or
 *     existing business rules are implemented by this file.
 *
 * 31. Integration with existing module forms and providers
 *     must be verified before production deployment.
 * ======================================================= */

export default ResponsiveDialog;

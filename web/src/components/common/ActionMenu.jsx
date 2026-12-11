/**
 * JewelCAD Studio
 * Phase 2 — Centralized Reusable Action Menu
 *
 * File: web/src/components/common/ActionMenu.jsx
 *
 * React JSX + Material UI
 * No additional npm dependencies.
 */

import {
  cloneElement,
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
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { alpha } from "@mui/material/styles";

import {
  AddRounded,
  ArchiveOutlined,
  ArrowBackRounded,
  ArrowForwardRounded,
  CheckCircleOutlineRounded,
  CloseRounded,
  ContentCopyRounded,
  DeleteOutlineRounded,
  DownloadRounded,
  EditOutlined,
  FileCopyOutlined,
  FileUploadOutlined,
  FolderOpenOutlined,
  HistoryRounded,
  InfoOutlined,
  KeyboardArrowDownRounded,
  LockOpenOutlined,
  LockOutlined,
  MoreHorizRounded,
  MoreVertRounded,
  OpenInNewRounded,
  RefreshRounded,
  RestoreRounded,
  SaveOutlined,
  SettingsOutlined,
  ShareOutlined,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from "@mui/icons-material";

import ConfirmDialog from "./ConfirmDialog.jsx";

import { useOptionalNotification } from "./NotificationProvider.jsx";

/* =========================================================
 * 1. Component constants
 * ======================================================= */

export const ACTION_MENU_VERSION = "1.0.0";

export const ACTION_MENU_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  OUTLINED: "outlined",
  ELEVATED: "elevated",
  WORKSPACE: "workspace",
});

export const ACTION_MENU_TRIGGER_TYPES = Object.freeze({
  ICON: "icon",
  BUTTON: "button",
  CUSTOM: "custom",
  CONTEXT: "context",
});

export const ACTION_MENU_ITEM_TYPES = Object.freeze({
  ACTION: "action",
  GROUP: "group",
  SUBMENU: "submenu",
  DIVIDER: "divider",
  LABEL: "label",
});

export const ACTION_MENU_PRESENTATIONS = Object.freeze({
  AUTO: "auto",
  MENU: "menu",
  DRAWER: "drawer",
});

export const ACTION_MENU_CLOSE_REASONS = Object.freeze({
  ACTION: "action",
  ESCAPE: "escapeKeyDown",
  BACKDROP: "backdropClick",
  TAB: "tabKeyDown",
  CLOSE_BUTTON: "closeButton",
  TRIGGER: "trigger",
  PROGRAMMATIC: "programmatic",
  CONFIRMATION: "confirmation",
});

export const ACTION_MENU_COLORS = Object.freeze([
  "inherit",
  "default",
  "primary",
  "secondary",
  "success",
  "warning",
  "error",
  "info",
]);

export const ACTION_MENU_DEFAULTS = Object.freeze({
  variant: "standard",

  triggerType: "icon",

  presentation: "auto",

  triggerLabel: "Actions",

  menuLabel: "Available actions",

  mobileBreakpoint: "sm",

  defaultOpen: false,

  disabled: false,

  loading: false,

  closeOnAction: true,

  closeOnEscape: true,

  closeOnBackdrop: true,

  closeOnTab: true,

  showIcons: true,

  showShortcuts: true,

  showDisabledReasons: true,

  showEmptyState: true,

  showDrawerHeader: true,

  showDrawerCloseButton: true,

  enableNotifications: true,

  notifySuccess: true,

  notifyError: true,

  enableKeyboardShortcuts: false,

  enableContextMenu: false,

  autoConfirmDestructive: true,

  restoreFocus: true,

  minimumWidth: 220,

  maximumWidth: 360,

  maximumHeight: 480,

  minimumTouchTarget: 44,

  maximumDepth: 5,

  maximumActions: 200,

  transitionDuration: 160,

  tooltipEnterDelay: 400,

  emptyMessage: "No actions available.",

  errorMessage: "Unable to complete this action. Please try again.",

  anchorOrigin: Object.freeze({
    vertical: "bottom",
    horizontal: "right",
  }),

  transformOrigin: Object.freeze({
    vertical: "top",
    horizontal: "right",
  }),
});

export const ACTION_MENU_TEST_IDS = Object.freeze({
  root: "action-menu",

  trigger: "action-menu-trigger",

  menu: "action-menu-popup",

  drawer: "action-menu-drawer",

  item: "action-menu-item",

  group: "action-menu-group",

  submenu: "action-menu-submenu",

  confirmation: "action-menu-confirmation",

  loading: "action-menu-loading",

  empty: "action-menu-empty",

  error: "action-menu-error",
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
 * 2. Standard action registry
 * ======================================================= */

export const ACTION_MENU_PRESETS = Object.freeze({
  create: Object.freeze({
    label: "Create",
    icon: AddRounded,
    color: "primary",
  }),

  view: Object.freeze({
    label: "View details",
    icon: VisibilityOutlined,
  }),

  open: Object.freeze({
    label: "Open",
    icon: FolderOpenOutlined,
  }),

  edit: Object.freeze({
    label: "Edit",
    icon: EditOutlined,
  }),

  duplicate: Object.freeze({
    label: "Duplicate",
    icon: FileCopyOutlined,
    successMessage: "Item duplicated successfully.",
  }),

  copy: Object.freeze({
    label: "Copy",
    icon: ContentCopyRounded,
    successMessage: "Copied successfully.",
  }),

  delete: Object.freeze({
    label: "Delete",
    icon: DeleteOutlineRounded,
    color: "error",
    destructive: true,
    requiresConfirmation: true,
    confirmation: Object.freeze({
      type: "delete",
      title: "Delete item?",
      description:
        "Are you sure you want to delete this item? This action may not be reversible.",
      confirmLabel: "Delete",
      severity: "error",
    }),
    successMessage: "Item deleted successfully.",
  }),

  archive: Object.freeze({
    label: "Archive",
    icon: ArchiveOutlined,
    color: "warning",
    requiresConfirmation: true,
    confirmation: Object.freeze({
      type: "archive",
      title: "Archive item?",
      description: "This item will be moved to the archive.",
      confirmLabel: "Archive",
      severity: "warning",
    }),
    successMessage: "Item archived successfully.",
  }),

  restore: Object.freeze({
    label: "Restore",
    icon: RestoreRounded,
    color: "success",
    requiresConfirmation: true,
    confirmation: Object.freeze({
      type: "restore",
      title: "Restore item?",
      description: "This item will be restored to its active state.",
      confirmLabel: "Restore",
      severity: "success",
    }),
    successMessage: "Item restored successfully.",
  }),

  export: Object.freeze({
    label: "Export",
    icon: DownloadRounded,
  }),

  download: Object.freeze({
    label: "Download",
    icon: DownloadRounded,
  }),

  import: Object.freeze({
    label: "Import",
    icon: FileUploadOutlined,
  }),

  save: Object.freeze({
    label: "Save",
    icon: SaveOutlined,
    color: "primary",
    successMessage: "Changes saved successfully.",
  }),

  refresh: Object.freeze({
    label: "Refresh",
    icon: RefreshRounded,
  }),

  share: Object.freeze({
    label: "Share",
    icon: ShareOutlined,
  }),

  history: Object.freeze({
    label: "View history",
    icon: HistoryRounded,
  }),

  settings: Object.freeze({
    label: "Settings",
    icon: SettingsOutlined,
  }),

  information: Object.freeze({
    label: "Information",
    icon: InfoOutlined,
  }),

  activate: Object.freeze({
    label: "Activate",
    icon: CheckCircleOutlineRounded,
    color: "success",
    successMessage: "Item activated successfully.",
  }),

  deactivate: Object.freeze({
    label: "Deactivate",
    icon: VisibilityOffOutlined,
    color: "warning",
    requiresConfirmation: true,
    confirmation: Object.freeze({
      type: "confirm",
      title: "Deactivate item?",
      description: "This item will no longer be active.",
      confirmLabel: "Deactivate",
      severity: "warning",
    }),
    successMessage: "Item deactivated successfully.",
  }),

  hide: Object.freeze({
    label: "Hide",
    icon: VisibilityOffOutlined,
  }),

  show: Object.freeze({
    label: "Show",
    icon: VisibilityOutlined,
  }),

  lock: Object.freeze({
    label: "Lock",
    icon: LockOutlined,
  }),

  unlock: Object.freeze({
    label: "Unlock",
    icon: LockOpenOutlined,
  }),

  "open-external": Object.freeze({
    label: "Open externally",
    icon: OpenInNewRounded,
  }),
});

/* =========================================================
 * 3. General utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function normalizeString(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function clampNumber(value, fallback, minimum, maximum) {
  const number = Number.isFinite(value) ? value : fallback;

  return Math.min(maximum, Math.max(minimum, number));
}

function normalizeId(value, fallback) {
  if (typeof value === "number" && Number.isSafeInteger(value)) {
    return String(value);
  }

  return normalizeString(value, fallback);
}

function normalizeStringArray(value) {
  const values =
    typeof value === "string" ? [value] : Array.isArray(value) ? value : [];

  return [
    ...new Set(
      values
        .filter((item) => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

function resolveSlot(slot, context) {
  return typeof slot === "function" ? slot(context) : slot;
}

function evaluateCondition(condition, context, fallback) {
  if (typeof condition !== "function") {
    return condition === undefined ? fallback : Boolean(condition);
  }

  try {
    const result = condition(context);

    return typeof result === "boolean" ? result : fallback;
  } catch {
    return fallback;
  }
}

function evaluateVisibility(action, context) {
  try {
    const hidden =
      typeof action.hidden === "function"
        ? action.hidden(context)
        : action.hidden;

    const visible =
      typeof action.visible === "function"
        ? action.visible(context)
        : action.visible;

    if (hidden !== undefined && typeof hidden !== "boolean") {
      return false;
    }

    if (visible !== undefined && typeof visible !== "boolean") {
      return false;
    }

    return hidden !== true && visible !== false;
  } catch {
    return false;
  }
}

function resolveText(value, context, fallback = "") {
  try {
    const result = typeof value === "function" ? value(context) : value;

    return normalizeString(result, fallback);
  } catch {
    return fallback;
  }
}

function createAbortController() {
  return new AbortController();
}

function isAbortError(error) {
  return error?.name === "AbortError";
}

function notifyObserver(callback, ...args) {
  if (typeof callback !== "function") {
    return;
  }

  try {
    Promise.resolve(callback(...args)).catch(() => {});
  } catch {
    // Observer failures must not change action results.
  }
}

export function mergeActionMenuSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

/* =========================================================
 * 4. Configuration normalization
 * ======================================================= */

export function normalizeActionMenuVariant(variant) {
  return Object.values(ACTION_MENU_VARIANTS).includes(variant)
    ? variant
    : ACTION_MENU_DEFAULTS.variant;
}

export function normalizeActionMenuTriggerType(triggerType) {
  return Object.values(ACTION_MENU_TRIGGER_TYPES).includes(triggerType)
    ? triggerType
    : ACTION_MENU_DEFAULTS.triggerType;
}

export function normalizeActionMenuPresentation(presentation) {
  return Object.values(ACTION_MENU_PRESENTATIONS).includes(presentation)
    ? presentation
    : ACTION_MENU_DEFAULTS.presentation;
}

export function normalizeActionMenuColor(color) {
  return ACTION_MENU_COLORS.includes(color) ? color : "default";
}

export function normalizeActionMenuItemType(type) {
  return Object.values(ACTION_MENU_ITEM_TYPES).includes(type) ? type : "action";
}

export function getActionMenuPreset(preset) {
  return hasOwn(ACTION_MENU_PRESETS, preset)
    ? ACTION_MENU_PRESETS[preset]
    : null;
}

export function createActionMenuAction(preset, overrides = EMPTY_OBJECT) {
  const definition = getActionMenuPreset(preset);

  return {
    ...(definition ?? EMPTY_OBJECT),

    id: preset,

    preset,

    ...overrides,

    confirmation: {
      ...definition?.confirmation,
      ...overrides.confirmation,
    },
  };
}

export function createActionMenuDivider(id) {
  return {
    id,
    type: "divider",
  };
}

export function createActionMenuGroup(
  id,
  label,
  actions,
  overrides = EMPTY_OBJECT,
) {
  return {
    ...overrides,
    id,
    type: "group",
    label,
    actions,
  };
}

export function createActionMenuSubmenu(
  id,
  label,
  actions,
  overrides = EMPTY_OBJECT,
) {
  return {
    ...overrides,
    id,
    type: "submenu",
    label,
    actions,
  };
}

/* =========================================================
 * 5. Role and permission evaluation
 *
 * UI permissions are presentation controls only.
 * Server-side authorization remains mandatory.
 * ======================================================= */

export function normalizeActionMenuAccess(access = EMPTY_OBJECT) {
  return {
    roles: normalizeStringArray(access.roles ?? access.role),

    permissions: normalizeStringArray(access.permissions),
  };
}

export function evaluateActionMenuAccess(action, access = EMPTY_OBJECT) {
  const normalizedAccess = normalizeActionMenuAccess(access);

  const roles = normalizeStringArray(action.roles ?? action.allowedRoles);

  const excludedRoles = normalizeStringArray(action.excludedRoles);

  const permissions = normalizeStringArray(
    action.permissions ?? action.requiredPermissions,
  );

  const permissionMode = action.permissionMode === "any" ? "any" : "all";

  const roleAllowed =
    roles.length === 0 ||
    roles.some((role) => normalizedAccess.roles.includes(role));

  const roleExcluded = excludedRoles.some((role) =>
    normalizedAccess.roles.includes(role),
  );

  const permissionAllowed =
    permissions.length === 0 ||
    (permissionMode === "any"
      ? permissions.some((permission) =>
          normalizedAccess.permissions.includes(permission),
        )
      : permissions.every((permission) =>
          normalizedAccess.permissions.includes(permission),
        ));

  const allowed = roleAllowed && !roleExcluded && permissionAllowed;

  return {
    allowed,

    roleAllowed,

    roleExcluded,

    permissionAllowed,

    reason: allowed ? "" : "You do not have permission to perform this action.",
  };
}

/* =========================================================
 * 6. Action normalization
 * ======================================================= */

export function normalizeActionMenuAction(
  action,
  {
    index = 0,
    path = "root",
    context = EMPTY_OBJECT,
    access = EMPTY_OBJECT,
    autoConfirmDestructive = true,
    inheritedDisabled = false,
  } = EMPTY_OBJECT,
) {
  const source =
    typeof action === "string" ? createActionMenuAction(action) : action;

  if (!isRecord(source)) {
    return null;
  }

  const preset =
    getActionMenuPreset(source.preset ?? source.id) ?? EMPTY_OBJECT;

  const merged = {
    ...preset,
    ...source,
  };

  const childActions = merged.actions ?? merged.children ?? merged.items;

  const inferredType = childActions !== undefined ? "submenu" : "action";

  const type = normalizeActionMenuItemType(merged.type ?? inferredType);

  const id = normalizeId(merged.id, `${path}-${index}`);

  const key = `${path}/${encodeURIComponent(id)}`;

  const itemContext = {
    ...context,
    actionId: id,
    action: merged,
  };

  if (!evaluateVisibility(merged, itemContext)) {
    return null;
  }

  const accessResult = evaluateActionMenuAccess(merged, access);

  const unauthorizedBehavior =
    merged.unauthorizedBehavior === "disable" ? "disable" : "hide";

  if (!accessResult.allowed && unauthorizedBehavior === "hide") {
    return null;
  }

  const handler = merged.onClick ?? merged.onAction ?? merged.handler;

  const destructive = merged.destructive === true;

  const requiresConfirmation =
    (destructive && autoConfirmDestructive) ||
    merged.requiresConfirmation === true ||
    merged.confirmation === true;

  const configuredDisabled = evaluateCondition(
    merged.disabled,
    itemContext,
    typeof merged.disabled === "function",
  );

  const missingHandler = type === "action" && typeof handler !== "function";

  const disabled =
    inheritedDisabled ||
    configuredDisabled ||
    !accessResult.allowed ||
    missingHandler;

  const disabledReason = !accessResult.allowed
    ? accessResult.reason
    : missingHandler
      ? "This action is not configured."
      : resolveText(
          merged.disabledReason,
          itemContext,
          inheritedDisabled
            ? "This action group is unavailable."
            : "This action is currently unavailable.",
        );

  const label = resolveText(
    merged.label,
    itemContext,
    type === "divider" ? "" : id,
  );

  return {
    ...merged,

    id,

    key,

    type,

    label,

    icon: merged.icon ?? null,

    endIcon: merged.endIcon ?? null,

    description: resolveText(merged.description, itemContext),

    tooltip: resolveText(merged.tooltip, itemContext),

    shortcut: normalizeString(merged.shortcut),

    color: normalizeActionMenuColor(
      merged.color ?? (destructive ? "error" : "default"),
    ),

    selected: evaluateCondition(merged.selected, itemContext, false),

    disabled,

    disabledReason,

    destructive,

    requiresConfirmation,

    confirmation: {
      ...preset.confirmation,
      ...(isRecord(source.confirmation) ? source.confirmation : EMPTY_OBJECT),
    },

    onClick: typeof handler === "function" ? handler : null,

    closeOnAction:
      typeof merged.closeOnAction === "boolean"
        ? merged.closeOnAction
        : undefined,

    access: accessResult,

    childActions,

    children: EMPTY_ARRAY,
  };
}

/* =========================================================
 * 7. Recursive action tree
 * ======================================================= */

function removeRedundantDividers(items) {
  const result = [];

  items.forEach((item) => {
    if (item.type === "divider") {
      if (result.length === 0 || result[result.length - 1].type === "divider") {
        return;
      }
    }

    result.push(item);
  });

  if (result[result.length - 1]?.type === "divider") {
    result.pop();
  }

  return result;
}

export function normalizeActionMenuActions(
  actions,
  {
    context = EMPTY_OBJECT,
    access = EMPTY_OBJECT,
    autoConfirmDestructive = true,
    maximumDepth = 5,
    maximumActions = 200,
  } = EMPTY_OBJECT,
) {
  const limit = Math.floor(clampNumber(maximumActions, 200, 1, 500));

  const depthLimit = Math.floor(clampNumber(maximumDepth, 5, 1, 10));

  let total = 0;

  const warnings = [];

  const activeArrays = new WeakSet();

  function visit(source, depth, path, inheritedDisabled = false) {
    if (depth > depthLimit || total >= limit) {
      return [];
    }

    let values;

    try {
      values = typeof source === "function" ? source(context) : source;
    } catch {
      warnings.push(`Unable to resolve actions at ${path}.`);

      return [];
    }

    if (!Array.isArray(values)) {
      return [];
    }

    if (activeArrays.has(values)) {
      warnings.push(`Circular action configuration at ${path}.`);

      return [];
    }

    activeArrays.add(values);

    const ids = new Set();

    const result = [];

    for (let index = 0; index < values.length && total < limit; index += 1) {
      total += 1;

      const item = normalizeActionMenuAction(values[index], {
        index,
        path,
        context,
        access,
        autoConfirmDestructive,
        inheritedDisabled,
      });

      if (!item) {
        continue;
      }

      if (ids.has(item.id)) {
        warnings.push(`Duplicate action ID "${item.id}" at ${path}.`);

        continue;
      }

      ids.add(item.id);

      if (item.type === "group" || item.type === "submenu") {
        item.children = visit(
          item.childActions,
          depth + 1,
          item.key,
          item.disabled,
        );

        if (item.children.length === 0) {
          continue;
        }
      }

      result.push(item);
    }

    activeArrays.delete(values);

    return removeRedundantDividers(result);
  }

  return {
    actions: visit(actions, 0, "root"),

    warnings,

    processedCount: total,
  };
}

export function flattenActionMenuActions(actions) {
  const result = [];

  function visit(items) {
    items.forEach((item) => {
      result.push(item);

      if (item.children?.length) {
        visit(item.children);
      }
    });
  }

  visit(Array.isArray(actions) ? actions : EMPTY_ARRAY);

  return result;
}

export function findActionMenuAction(actions, key) {
  return (
    flattenActionMenuActions(actions).find((action) => action.key === key) ??
    null
  );
}

export function getExecutableActionMenuActions(actions) {
  return flattenActionMenuActions(actions).filter(
    (action) =>
      action.type === "action" &&
      !action.disabled &&
      typeof action.onClick === "function",
  );
}

/* =========================================================
 * 8. Confirmation configuration
 * ======================================================= */

export function resolveActionMenuConfirmation(action, context = EMPTY_OBJECT) {
  const configuration = action.confirmation ?? EMPTY_OBJECT;

  const destructive = action.destructive === true;

  const itemName = resolveText(
    configuration.itemName ?? context.itemName,
    context,
  );

  const selectedCount = Array.isArray(context.selectedIds)
    ? context.selectedIds.length
    : undefined;

  return {
    type: configuration.type ?? (destructive ? "delete" : "confirm"),

    severity: configuration.severity ?? (destructive ? "error" : "warning"),

    title: resolveText(
      configuration.title,
      context,
      destructive ? `Confirm ${action.label.toLowerCase()}` : "Confirm action",
    ),

    description: resolveText(
      configuration.description,
      context,
      destructive
        ? "Are you sure you want to continue? This action may not be reversible."
        : "Are you sure you want to continue?",
    ),

    warning: resolveText(configuration.warning, context),

    confirmLabel: resolveText(
      configuration.confirmLabel,
      context,
      action.label,
    ),

    cancelLabel: resolveText(configuration.cancelLabel, context, "Cancel"),

    destructive,

    itemName,

    itemCount: configuration.itemCount ?? selectedCount,

    requireTypedConfirmation: configuration.requireTypedConfirmation === true,

    autoRequireTypedConfirmation:
      configuration.autoRequireTypedConfirmation === true,

    confirmationText: configuration.confirmationText,

    confirmationCaseSensitive: configuration.confirmationCaseSensitive,

    trimConfirmation: configuration.trimConfirmation,

    autoFocus: configuration.autoFocus ?? "cancel",

    maxWidth: configuration.maxWidth ?? "xs",
  };
}

/* =========================================================
 * 9. Safe action messages
 * ======================================================= */

export function resolveActionMenuSuccessMessage(action, context) {
  return resolveText(action.successMessage, context);
}

export function resolveActionMenuErrorMessage(
  action,
  context,
  fallback = ACTION_MENU_DEFAULTS.errorMessage,
) {
  return resolveText(action.errorMessage, context, fallback);
}

/* =========================================================
 * 10. Centralized theme tokens
 * ======================================================= */

export function resolveActionMenuThemeTokens(theme, reducedMotion = false) {
  const jewelcad = theme.jewelcad ?? EMPTY_OBJECT;

  const tokens = jewelcad.tokens ?? EMPTY_OBJECT;

  const layout = jewelcad.layout ?? tokens.layout ?? EMPTY_OBJECT;

  const accessibility =
    jewelcad.accessibility ?? tokens.accessibility ?? EMPTY_OBJECT;

  return {
    mode: theme.palette.mode,

    direction: theme.direction ?? "ltr",

    surface: theme.palette.background.paper,

    background: theme.palette.background.default,

    text: theme.palette.text.primary,

    secondaryText: theme.palette.text.secondary,

    divider: theme.palette.divider,

    primary: theme.palette.primary.main,

    error: theme.palette.error.main,

    warning: theme.palette.warning.main,

    success: theme.palette.success.main,

    radius: clampNumber(layout.panelRadius, 8, 0, 32),

    minimumTouchTarget: clampNumber(
      accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
      44,
      44,
      80,
    ),

    focusRingWidth: clampNumber(accessibility.focusRingWidth, 2, 1, 5),

    reducedMotion:
      reducedMotion ||
      jewelcad.reducedMotion === true ||
      jewelcad.metadata?.reducedMotion === true,

    highContrast:
      jewelcad.highContrast === true ||
      jewelcad.metadata?.highContrast === true,
  };
}

export function resolveActionMenuDimensions(theme, dimensions = EMPTY_OBJECT) {
  const tokens = resolveActionMenuThemeTokens(theme);

  const minimumWidth = clampNumber(dimensions.minimumWidth, 220, 160, 600);

  return {
    minimumWidth,

    maximumWidth: clampNumber(dimensions.maximumWidth, 360, minimumWidth, 800),

    maximumHeight: clampNumber(dimensions.maximumHeight, 480, 160, 1000),

    radius: clampNumber(dimensions.radius, tokens.radius, 0, 32),

    iconSize: clampNumber(dimensions.iconSize, 20, 16, 32),

    minimumTouchTarget: clampNumber(
      dimensions.minimumTouchTarget,
      tokens.minimumTouchTarget,
      44,
      80,
    ),

    transitionDuration: clampNumber(
      dimensions.transitionDuration,
      160,
      0,
      1000,
    ),
  };
}

export function resolveActionMenuItemColor(theme, color) {
  const normalized = normalizeActionMenuColor(color);

  if (normalized === "default" || normalized === "inherit") {
    return theme.palette.text.primary;
  }

  return theme.palette[normalized]?.main ?? theme.palette.text.primary;
}

/* =========================================================
 * 11. Centralized component styles
 * ======================================================= */

export function createActionMenuStyles(
  theme,
  { variant = "standard", reducedMotion = false, dimensions } = EMPTY_OBJECT,
) {
  const tokens = resolveActionMenuThemeTokens(theme, reducedMotion);

  const sizes = resolveActionMenuDimensions(theme, dimensions);

  const compact = variant === "compact";

  const outlined = variant === "outlined" || variant === "workspace";

  const focusStyle = {
    outline: `${tokens.focusRingWidth}px solid`,

    outlineColor: "primary.main",

    outlineOffset: "-2px",
  };

  return {
    root: {
      display: "inline-flex",

      alignItems: "center",

      minWidth: 0,

      direction: tokens.direction,
    },

    trigger: {
      minWidth: `${sizes.minimumTouchTarget}px`,

      minHeight: `${sizes.minimumTouchTarget}px`,

      borderRadius: `${sizes.radius}px`,

      color: "text.secondary",

      ...(outlined
        ? {
            border: "1px solid",

            borderColor: "divider",
          }
        : {}),

      "&:hover": {
        color: "text.primary",

        backgroundColor: alpha(tokens.primary, 0.08),
      },

      "&.Mui-focusVisible": focusStyle,

      ...(tokens.reducedMotion
        ? {
            transition: "none",
          }
        : {}),
    },

    paper: {
      minWidth: `min(${sizes.minimumWidth}px, calc(100vw - 32px))`,

      maxWidth: `min(${sizes.maximumWidth}px, calc(100vw - 32px))`,

      maxHeight: `min(${sizes.maximumHeight}px, calc(100dvh - 32px))`,

      borderRadius: `${sizes.radius}px`,

      border: "1px solid",

      borderColor: "divider",

      backgroundColor: "background.paper",

      backgroundImage: "none",

      boxShadow: theme.shadows[variant === "elevated" ? 12 : 6],

      overflowY: "auto",

      overscrollBehavior: "contain",

      direction: tokens.direction,
    },

    list: {
      py: 0.75,

      px: 0.75,

      outline: "none",
    },

    item: {
      minHeight: `${sizes.minimumTouchTarget}px`,

      borderRadius: `${Math.max(4, sizes.radius - 2)}px`,

      px: compact ? 1 : 1.5,

      py: compact ? 0.75 : 1,

      gap: 1,

      whiteSpace: "normal",

      alignItems: "center",

      "&.Mui-focusVisible": focusStyle,

      "&.Mui-selected": {
        backgroundColor: alpha(tokens.primary, 0.1),
      },

      "&.Mui-selected:hover": {
        backgroundColor: alpha(tokens.primary, 0.15),
      },

      '&[aria-disabled="true"]': {
        opacity: 0.65,

        cursor: "not-allowed",
      },

      ...(tokens.reducedMotion
        ? {
            transition: "none",
          }
        : {}),
    },

    itemIcon: {
      minWidth: "28px !important",

      color: "inherit",

      flexShrink: 0,

      "& .MuiSvgIcon-root": {
        fontSize: `${sizes.iconSize}px`,
      },
    },

    itemText: {
      minWidth: 0,

      my: 0,
    },

    primaryText: {
      fontSize: "0.875rem",

      fontWeight: 500,

      lineHeight: 1.5,

      overflowWrap: "anywhere",
    },

    secondaryText: {
      fontSize: "0.75rem",

      lineHeight: 1.5,

      color: "text.secondary",

      overflowWrap: "anywhere",
    },

    shortcut: {
      color: "text.secondary",

      fontSize: "0.6875rem",

      whiteSpace: "nowrap",

      fontFamily: "monospace",

      border: "1px solid",

      borderColor: "divider",

      borderRadius: "4px",

      px: 0.5,

      py: 0.125,

      flexShrink: 0,
    },

    group: {
      backgroundColor: "transparent",

      color: "text.secondary",

      fontSize: "0.6875rem",

      fontWeight: 700,

      letterSpacing: "0.06em",

      textTransform: "uppercase",

      lineHeight: 1.5,

      px: 1.5,

      py: 1,
    },

    divider: {
      my: 0.75,

      mx: 0.75,

      borderColor: "divider",
    },

    submenuHeader: {
      minHeight: 44,

      fontWeight: 600,

      color: "text.primary",
    },

    drawerPaper: {
      maxHeight: "min(85dvh, 720px)",

      borderStartStartRadius: "16px",

      borderStartEndRadius: "16px",

      backgroundColor: "background.paper",

      backgroundImage: "none",

      direction: tokens.direction,

      pb: "env(safe-area-inset-bottom, 0px)",

      overflow: "hidden",
    },

    drawerHeader: {
      position: "sticky",

      top: 0,

      zIndex: 1,

      backgroundColor: "background.paper",

      borderBottom: "1px solid",

      borderColor: "divider",

      px: 2,

      py: 1,

      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      gap: 1,
    },

    drawerHandle: {
      width: 36,

      height: 4,

      borderRadius: "999px",

      backgroundColor: "divider",

      mx: "auto",

      mt: 1,
    },

    drawerContent: {
      minHeight: 0,

      overflowY: "auto",

      overscrollBehavior: "contain",

      p: 1,
    },

    empty: {
      px: 2,

      py: 3,

      textAlign: "center",

      color: "text.secondary",
    },

    loading: {
      px: 2,

      py: 2,

      display: "flex",

      alignItems: "center",

      justifyContent: "center",

      gap: 1.5,
    },

    error: {
      color: "error.main",

      fontSize: "0.75rem",

      px: 1.5,

      py: 1,
    },
  };
}

/* =========================================================
 * 12. Theme hook
 * ======================================================= */

export function useActionMenuTheme({
  variant = "standard",
  reducedMotion = false,
  dimensions,
} = EMPTY_OBJECT) {
  const theme = useTheme();

  const systemReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    {
      noSsr: true,
    },
  );

  const tokens = useMemo(
    () =>
      resolveActionMenuThemeTokens(theme, reducedMotion || systemReducedMotion),
    [theme, reducedMotion, systemReducedMotion],
  );

  const sizes = useMemo(
    () => resolveActionMenuDimensions(theme, dimensions),
    [theme, dimensions],
  );

  const styles = useMemo(
    () =>
      createActionMenuStyles(theme, {
        variant: normalizeActionMenuVariant(variant),

        reducedMotion: tokens.reducedMotion,

        dimensions,
      }),
    [theme, variant, tokens.reducedMotion, dimensions],
  );

  return {
    theme,

    tokens,

    sizes,

    styles,

    reducedMotion: tokens.reducedMotion,

    transitionDuration: tokens.reducedMotion ? 0 : sizes.transitionDuration,
  };
}

/* =========================================================
 * 13. Controlled and uncontrolled open state
 * ======================================================= */

export function useActionMenuOpenState({
  open,

  defaultOpen = false,

  onOpenChange,
} = EMPTY_OBJECT) {
  const controlled = typeof open === "boolean";

  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));

  const resolvedOpen = controlled ? open : internalOpen;

  const requestOpenChange = useCallback(
    (nextOpen, details = EMPTY_OBJECT) => {
      const next = Boolean(nextOpen);

      if (next === resolvedOpen) {
        return true;
      }

      try {
        const result = onOpenChange?.(next, details);

        if (result === false || (result && typeof result.then === "function")) {
          if (result && typeof result.then === "function") {
            Promise.resolve(result).catch(() => {});
          }

          return false;
        }
      } catch {
        return false;
      }

      if (!controlled) {
        setInternalOpen(next);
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
 * 14. Asynchronous action executor
 * ======================================================= */

export function useActionMenuExecutor({
  onActionStart,

  onActionComplete,

  onActionError,

  notification,

  enableNotifications = true,

  notifySuccess = true,

  notifyError = true,

  errorMessage = ACTION_MENU_DEFAULTS.errorMessage,
} = EMPTY_OBJECT) {
  const mountedRef = useRef(true);

  const executionRef = useRef(null);

  const [pendingActionKey, setPendingActionKey] = useState(null);

  const [actionError, setActionError] = useState("");

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      executionRef.current?.controller.abort();

      executionRef.current = null;
    };
  }, []);

  const clearError = useCallback(() => {
    setActionError("");
  }, []);

  const cancelExecution = useCallback(() => {
    executionRef.current?.controller.abort();
  }, []);

  const execute = useCallback(
    async (action, context = EMPTY_OBJECT) => {
      if (
        executionRef.current ||
        !action ||
        action.disabled ||
        typeof action.onClick !== "function"
      ) {
        return {
          accepted: false,
          success: false,
        };
      }

      const controller = createAbortController();

      const execution = {
        key: action.key,
        controller,
      };

      executionRef.current = execution;

      setPendingActionKey(action.key);

      setActionError("");

      const actionContext = {
        ...context,

        action,

        actionId: action.id,

        actionKey: action.key,

        signal: controller.signal,
      };

      try {
        if (typeof onActionStart === "function") {
          const accepted = await onActionStart(actionContext);

          if (accepted === false) {
            return {
              accepted: false,
              success: false,
              cancelled: true,
            };
          }
        }

        if (controller.signal.aborted) {
          return {
            accepted: false,
            success: false,
            cancelled: true,
          };
        }

        const result = await action.onClick(actionContext);

        if (controller.signal.aborted) {
          return {
            accepted: true,
            success: false,
            cancelled: true,
          };
        }

        if (result === false) {
          return {
            accepted: true,
            success: false,
            cancelled: true,
          };
        }

        const resultContext = {
          ...actionContext,
          result,
        };

        const successMessage = resolveActionMenuSuccessMessage(
          action,
          resultContext,
        );

        if (
          enableNotifications &&
          notifySuccess &&
          action.notifySuccess !== false &&
          successMessage
        ) {
          notifyObserver(notification?.success, successMessage);
        }

        notifyObserver(onActionComplete, result, resultContext);

        return {
          accepted: true,

          success: true,

          result,
        };
      } catch (error) {
        if (controller.signal.aborted || isAbortError(error)) {
          return {
            accepted: true,
            success: false,
            cancelled: true,
          };
        }

        const safeMessage = resolveActionMenuErrorMessage(
          action,
          actionContext,
          errorMessage,
        );

        if (mountedRef.current) {
          setActionError(safeMessage);
        }

        if (
          enableNotifications &&
          notifyError &&
          action.notifyError !== false
        ) {
          notifyObserver(notification?.error, safeMessage);
        }

        notifyObserver(onActionError, error, {
          ...actionContext,
          safeMessage,
        });

        return {
          accepted: true,

          success: false,

          error,

          message: safeMessage,
        };
      } finally {
        if (executionRef.current === execution) {
          executionRef.current = null;

          if (mountedRef.current) {
            setPendingActionKey(null);
          }
        }
      }
    },
    [
      onActionStart,
      onActionComplete,
      onActionError,
      notification,
      enableNotifications,
      notifySuccess,
      notifyError,
      errorMessage,
    ],
  );

  return {
    execute,

    pendingActionKey,

    busy: pendingActionKey !== null,

    actionError,

    clearError,

    cancelExecution,

    isExecuting: () => executionRef.current !== null,
  };
}

/* =========================================================
 * 15. Keyboard shortcut utilities
 * ======================================================= */

const MODIFIER_ALIASES = Object.freeze({
  ctrl: "ctrl",
  control: "ctrl",
  cmd: "meta",
  command: "meta",
  meta: "meta",
  alt: "alt",
  option: "alt",
  shift: "shift",
  mod: "mod",
});

export function parseActionMenuShortcut(shortcut) {
  if (typeof shortcut !== "string" || !shortcut.trim()) {
    return null;
  }

  const parts = shortcut
    .toLowerCase()
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean);

  const modifiers = new Set();

  const keys = [];

  parts.forEach((part) => {
    if (hasOwn(MODIFIER_ALIASES, part)) {
      modifiers.add(MODIFIER_ALIASES[part]);
    } else {
      keys.push(part);
    }
  });

  if (keys.length !== 1 || modifiers.size === 0) {
    return null;
  }

  return {
    key: keys[0],

    ctrl: modifiers.has("ctrl"),

    meta: modifiers.has("meta"),

    alt: modifiers.has("alt"),

    shift: modifiers.has("shift"),

    mod: modifiers.has("mod"),
  };
}

export function matchesActionMenuShortcut(event, shortcut) {
  const parsed =
    typeof shortcut === "string" ? parseActionMenuShortcut(shortcut) : shortcut;

  if (!parsed) {
    return false;
  }

  const key = event.key?.toLowerCase();

  const platformModifier = event.ctrlKey || event.metaKey;

  const primaryMatches = parsed.mod
    ? platformModifier
    : event.ctrlKey === parsed.ctrl && event.metaKey === parsed.meta;

  return (
    key === parsed.key &&
    primaryMatches &&
    event.altKey === parsed.alt &&
    event.shiftKey === parsed.shift
  );
}

export function isActionMenuEditableTarget(target) {
  if (typeof Element === "undefined" || !(target instanceof Element)) {
    return false;
  }

  return Boolean(
    target.closest(
      [
        "input",
        "textarea",
        "select",
        '[contenteditable]:not([contenteditable="false"])',
        '[role="textbox"]',
        '[role="combobox"]',
      ].join(","),
    ),
  );
}

export function useActionMenuShortcuts({
  enabled = false,

  actions = EMPTY_ARRAY,

  onSelect,

  disabled = false,
} = EMPTY_OBJECT) {
  useEffect(() => {
    if (!enabled || disabled || typeof document === "undefined") {
      return undefined;
    }

    const available = getExecutableActionMenuActions(actions).filter(
      (action) => action.shortcut && parseActionMenuShortcut(action.shortcut),
    );

    function handleKeyDown(event) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        isActionMenuEditableTarget(event.target)
      ) {
        return;
      }

      const matches = available.filter((action) =>
        matchesActionMenuShortcut(event, action.shortcut),
      );

      // Ambiguous shortcuts are not executed.
      if (matches.length !== 1) {
        return;
      }

      event.preventDefault();

      onSelect?.(matches[0], event);
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled, actions, onSelect, disabled]);
}

/* =========================================================
 * 16. Icon rendering
 * ======================================================= */

export const ActionMenuIcon = memo(function ActionMenuIcon({
  icon,

  fontSize = "small",

  sx,
}) {
  if (!icon) {
    return null;
  }

  if (isValidElement(icon)) {
    return cloneElement(icon, {
      "aria-hidden": true,

      sx: mergeActionMenuSx(icon.props.sx, sx),
    });
  }

  if (
    typeof icon === "function" ||
    (typeof icon === "object" && icon.$$typeof)
  ) {
    const Icon = icon;

    return <Icon fontSize={fontSize} aria-hidden="true" sx={sx} />;
  }

  return null;
});

/* =========================================================
 * 17. Trigger component
 * ======================================================= */

export const ActionMenuTrigger = memo(
  forwardRef(function ActionMenuTrigger(
    {
      id,

      menuId,

      open,

      disabled,

      busy,

      triggerType = "icon",

      label = "Actions",

      icon,

      tooltip,

      showTooltip = true,

      horizontalIcon = false,

      presentation = "menu",

      onClick,

      onKeyDown,

      triggerSlot,

      context,

      buttonProps = EMPTY_OBJECT,

      sx,

      styles,
    },
    ref,
  ) {
    const TriggerIcon = horizontalIcon ? MoreHorizRounded : MoreVertRounded;

    const triggerIcon = icon ?? TriggerIcon;

    const triggerProps = {
      id,

      ref,

      disabled,

      onClick,

      onKeyDown,

      "aria-label": label,

      "aria-haspopup": presentation === "drawer" ? "dialog" : "menu",

      "aria-expanded": Boolean(open),

      "aria-controls": open ? menuId : undefined,

      "data-testid": ACTION_MENU_TEST_IDS.trigger,
    };

    if (triggerSlot !== undefined) {
      return resolveSlot(triggerSlot, {
        ...context,
        triggerProps,
        busy,
        open,
        disabled,
      });
    }

    if (triggerType === "context") {
      return null;
    }

    const content =
      triggerType === "button" ? (
        <Button
          {...buttonProps}
          {...triggerProps}
          type="button"
          variant={buttonProps.variant ?? "outlined"}
          endIcon={
            busy ? (
              <CircularProgress size={16} aria-hidden="true" />
            ) : (
              <KeyboardArrowDownRounded />
            )
          }
          startIcon={icon ? <ActionMenuIcon icon={icon} /> : undefined}
          sx={mergeActionMenuSx(styles.trigger, buttonProps.sx, sx)}
        >
          {label}
        </Button>
      ) : (
        <IconButton
          {...buttonProps}
          {...triggerProps}
          type="button"
          sx={mergeActionMenuSx(styles.trigger, buttonProps.sx, sx)}
        >
          {busy ? (
            <CircularProgress size={20} aria-hidden="true" />
          ) : (
            <ActionMenuIcon icon={triggerIcon} />
          )}
        </IconButton>
      );

    if (!showTooltip) {
      return content;
    }

    return (
      <Tooltip title={tooltip ?? label} enterDelay={400} describeChild>
        <Box
          component="span"
          sx={{
            display: "inline-flex",
          }}
        >
          {content}
        </Box>
      </Tooltip>
    );
  }),
);

/* =========================================================
 * 18. Individual menu item
 *
 * Disabled items remain focusable to expose their reason.
 * aria-disabled is enforced by the selection handler.
 * ======================================================= */

export const ActionMenuItem = memo(function ActionMenuItem({
  action,

  busy = false,

  pending = false,

  disabled = false,

  showIcons = true,

  showShortcuts = true,

  showDisabledReasons = true,

  onSelect,

  onOpenSubmenu,

  itemSlot,

  context,

  styles,

  sx,
}) {
  const theme = useTheme();

  const itemDisabled = disabled || busy || action.disabled;

  const submenu = action.type === "submenu";

  const color = resolveActionMenuItemColor(theme, action.color);

  const ForwardIcon =
    theme.direction === "rtl" ? ArrowBackRounded : ArrowForwardRounded;

  const description =
    itemDisabled && showDisabledReasons
      ? busy
        ? "Please wait for the current action."
        : action.disabledReason
      : action.description;

  const handleClick = (event) => {
    event.stopPropagation();

    if (itemDisabled) {
      event.preventDefault();

      return;
    }

    if (submenu) {
      onOpenSubmenu?.(action, event);

      return;
    }

    onSelect?.(action, event);
  };

  const handleKeyDown = (event) => {
    if (itemDisabled) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
      }

      return;
    }

    const forwardKey = theme.direction === "rtl" ? "ArrowLeft" : "ArrowRight";

    if (submenu && event.key === forwardKey) {
      event.preventDefault();

      event.stopPropagation();

      onOpenSubmenu?.(action, event);
    }
  };

  const itemContext = {
    ...context,

    action,

    disabled: itemDisabled,

    pending,

    submenu,

    select: handleClick,
  };

  const customContent = action.contentSlot ?? itemSlot;

  return (
    <MenuItem
      id={`${context.menuId}-${action.key}`}
      role="menuitem"
      aria-disabled={itemDisabled}
      aria-haspopup={submenu ? "menu" : undefined}
      aria-label={
        itemDisabled && description
          ? `${action.label}. ${description}`
          : action.label
      }
      selected={action.selected === true}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      data-action-id={action.id}
      data-action-key={action.key}
      data-testid={ACTION_MENU_TEST_IDS.item}
      sx={mergeActionMenuSx(
        styles.item,

        {
          color,

          ...(action.destructive
            ? {
                "&:hover": {
                  backgroundColor: alpha(theme.palette.error.main, 0.08),
                },
              }
            : {}),
        },

        action.sx,

        sx,
      )}
    >
      {customContent !== undefined ? (
        resolveSlot(customContent, itemContext)
      ) : (
        <>
          {showIcons && (
            <ListItemIcon sx={styles.itemIcon}>
              {pending ? (
                <CircularProgress
                  size={18}
                  color="inherit"
                  aria-hidden="true"
                />
              ) : (
                <ActionMenuIcon icon={action.icon} />
              )}
            </ListItemIcon>
          )}

          <ListItemText
            primary={action.label}
            secondary={description || undefined}
            sx={styles.itemText}
            slotProps={{
              primary: {
                sx: styles.primaryText,
              },

              secondary: {
                sx: styles.secondaryText,
              },
            }}
          />

          {showShortcuts && action.shortcut && !submenu && (
            <Box component="span" aria-hidden="true" sx={styles.shortcut}>
              {action.shortcut}
            </Box>
          )}

          {action.tooltip && !itemDisabled && (
            <Tooltip title={action.tooltip} placement="top">
              <Box
                component="span"
                sx={{
                  display: "inline-flex",
                }}
              >
                <InfoOutlined
                  fontSize="small"
                  aria-hidden="true"
                  sx={{
                    color: "text.secondary",
                  }}
                />
              </Box>
            </Tooltip>
          )}

          {submenu ? (
            <ForwardIcon fontSize="small" aria-hidden="true" />
          ) : (
            <ActionMenuIcon icon={action.endIcon} />
          )}
        </>
      )}
    </MenuItem>
  );
});

/* =========================================================
 * 19. Menu item collection
 *
 * Groups are flattened into direct MenuList children.
 * This preserves Material UI keyboard navigation.
 * ======================================================= */

export function createActionMenuElements(actions, props) {
  const elements = [];

  actions.forEach((action) => {
    if (action.type === "divider") {
      elements.push(
        <Divider
          key={action.key}
          component="li"
          role="separator"
          sx={props.styles.divider}
        />,
      );

      return;
    }

    if (action.type === "label" || action.type === "group") {
      if (action.label) {
        elements.push(
          <ListSubheader
            key={`${action.key}-label`}
            component="li"
            role="presentation"
            disableSticky
            sx={props.styles.group}
            data-testid={ACTION_MENU_TEST_IDS.group}
          >
            {action.label}
          </ListSubheader>,
        );
      }

      if (action.type === "group") {
        elements.push(...createActionMenuElements(action.children, props));
      }

      return;
    }

    elements.push(
      <ActionMenuItem
        {...props}
        key={action.key}
        action={action}
        pending={props.pendingActionKey === action.key}
      />,
    );
  });

  return elements;
}

/* =========================================================
 * 20. Empty and loading content
 * ======================================================= */

export const ActionMenuEmptyState = memo(function ActionMenuEmptyState({
  message = "No actions available.",

  styles,

  sx,
}) {
  return (
    <Box
      component="li"
      role="presentation"
      data-testid={ACTION_MENU_TEST_IDS.empty}
      sx={mergeActionMenuSx(styles.empty, sx)}
    >
      <Typography variant="body2">{message}</Typography>
    </Box>
  );
});

export const ActionMenuLoadingState = memo(function ActionMenuLoadingState({
  label = "Loading actions...",

  styles,

  sx,
}) {
  return (
    <Box
      component="li"
      role="presentation"
      data-testid={ACTION_MENU_TEST_IDS.loading}
      sx={mergeActionMenuSx(styles.loading, sx)}
    >
      <CircularProgress size={20} aria-hidden="true" />

      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Box>
  );
});

/* =========================================================
 * 21. Submenu navigation
 *
 * Nested actions use drill-down navigation inside one
 * popup rather than stacking multiple modal popovers.
 * ======================================================= */

export function useActionMenuNavigation(actions) {
  const [path, setPath] = useState([]);

  const activePath = useMemo(() => {
    const result = [];

    let items = actions;

    for (const key of path) {
      const item = flattenActionMenuActions(items).find(
        (candidate) =>
          candidate.key === key &&
          candidate.type === "submenu" &&
          !candidate.disabled,
      );

      if (!item) {
        break;
      }

      result.push(item);

      items = item.children;
    }

    return result;
  }, [actions, path]);

  const currentSubmenu = activePath[activePath.length - 1] ?? null;

  const currentActions = currentSubmenu?.children ?? actions;

  const openSubmenu = useCallback(
    (action) => {
      if (
        action.type !== "submenu" ||
        action.disabled ||
        !action.children.length
      ) {
        return false;
      }

      setPath([...activePath.map((item) => item.key), action.key]);

      return true;
    },
    [activePath],
  );

  const goBack = useCallback(() => {
    setPath(activePath.slice(0, -1).map((item) => item.key));
  }, [activePath]);

  const reset = useCallback(() => {
    setPath([]);
  }, []);

  return {
    path: activePath,

    depth: activePath.length,

    currentSubmenu,

    currentActions,

    openSubmenu,

    goBack,

    reset,
  };
}

/* =========================================================
 * 22. Menu positioning
 * ======================================================= */

export function resolveActionMenuOrigin(origin, fallback, direction = "ltr") {
  const vertical = origin?.vertical ?? fallback.vertical;

  let horizontal = origin?.horizontal ?? fallback.horizontal;

  if (horizontal === "start") {
    horizontal = direction === "rtl" ? "right" : "left";
  }

  if (horizontal === "end") {
    horizontal = direction === "rtl" ? "left" : "right";
  }

  return {
    vertical:
      Number.isFinite(vertical) ||
      ["top", "center", "bottom"].includes(vertical)
        ? vertical
        : fallback.vertical,

    horizontal:
      Number.isFinite(horizontal) ||
      ["left", "center", "right"].includes(horizontal)
        ? horizontal
        : fallback.horizontal,
  };
}

export function normalizeActionMenuPosition(position) {
  if (
    !position ||
    !Number.isFinite(position.top) ||
    !Number.isFinite(position.left)
  ) {
    return null;
  }

  return {
    top: Math.max(0, position.top),

    left: Math.max(0, position.left),
  };
}

/* =========================================================
 * 23. Shared keyboard navigation
 * ======================================================= */

function focusMenuItem(container, preferredKey) {
  if (!container) {
    return;
  }

  const items = [...container.querySelectorAll('[role="menuitem"]')];

  const preferred = preferredKey
    ? items.find((item) => item.dataset.actionKey === preferredKey)
    : null;

  const firstEnabled = items.find(
    (item) => item.getAttribute("aria-disabled") !== "true",
  );

  const target = preferred ?? firstEnabled ?? items[0];

  target?.focus();
}

export function useActionMenuFocus({
  open,

  navigationKey,

  containerRef,

  preferredFocusRef,
} = EMPTY_OBJECT) {
  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const frame = requestAnimationFrame(() => {
      focusMenuItem(containerRef.current, preferredFocusRef.current);

      preferredFocusRef.current = null;
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [open, navigationKey, containerRef, preferredFocusRef]);
}

/* =========================================================
 * 24. Desktop menu presentation
 * ======================================================= */

export const DesktopActionMenu = memo(function DesktopActionMenu({
  open,

  menuId,

  triggerId,

  menuLabel,

  anchorEl,

  anchorPosition,

  anchorOrigin,

  transformOrigin,

  onClose,

  onKeyDown,

  containerRef,

  transitionDuration,

  busy,

  restoreFocus = true,

  styles,

  menuProps = EMPTY_OBJECT,

  paperSx,

  listSx,

  children,
}) {
  return (
    <Menu
      {...menuProps}
      open={open}
      anchorEl={anchorEl}
      anchorReference={anchorPosition ? "anchorPosition" : "anchorEl"}
      anchorPosition={anchorPosition ?? undefined}
      anchorOrigin={anchorOrigin}
      transformOrigin={transformOrigin}
      onClose={onClose}
      transitionDuration={transitionDuration}
      disableRestoreFocus={!restoreFocus}
      slotProps={{
        ...menuProps.slotProps,

        paper: {
          ...menuProps.slotProps?.paper,

          sx: mergeActionMenuSx(
            styles.paper,

            menuProps.slotProps?.paper?.sx,

            paperSx,
          ),
        },

        list: {
          ...menuProps.slotProps?.list,

          id: menuId,

          ref: containerRef,

          role: "menu",

          "aria-label": menuLabel,

          "aria-labelledby": triggerId ?? undefined,

          "aria-busy": busy,

          onKeyDown,

          disabledItemsFocusable: true,

          "data-testid": ACTION_MENU_TEST_IDS.menu,

          sx: mergeActionMenuSx(
            styles.list,

            menuProps.slotProps?.list?.sx,

            listSx,
          ),
        },
      }}
    >
      {children}
    </Menu>
  );
});

/* =========================================================
 * 25. Mobile drawer presentation
 * ======================================================= */

export const MobileActionMenu = memo(function MobileActionMenu({
  open,

  menuId,

  title,

  menuLabel,

  onClose,

  onKeyDown,

  containerRef,

  transitionDuration,

  busy,

  showHeader = true,

  showCloseButton = true,

  restoreFocus = true,

  styles,

  drawerProps = EMPTY_OBJECT,

  paperSx,

  listSx,

  headerSlot,

  context,

  children,
}) {
  const titleId = `${menuId}-drawer-title`;

  return (
    <Drawer
      {...drawerProps}
      anchor="bottom"
      variant="temporary"
      open={open}
      onClose={onClose}
      transitionDuration={transitionDuration}
      ModalProps={{
        ...drawerProps.ModalProps,

        disableRestoreFocus: !restoreFocus,
      }}
      slotProps={{
        ...drawerProps.slotProps,

        paper: {
          ...drawerProps.slotProps?.paper,

          id: menuId,

          role: "dialog",

          "aria-modal": true,

          "aria-labelledby": showHeader ? titleId : undefined,

          "aria-label": showHeader ? undefined : menuLabel,

          "data-testid": ACTION_MENU_TEST_IDS.drawer,

          sx: mergeActionMenuSx(
            styles.drawerPaper,

            drawerProps.slotProps?.paper?.sx,

            paperSx,
          ),
        },
      }}
    >
      <Box aria-hidden="true" sx={styles.drawerHandle} />

      {showHeader && (
        <Box sx={styles.drawerHeader}>
          {headerSlot !== undefined ? (
            <>
              <Box id={titleId} sx={VISUALLY_HIDDEN}>
                {title}
              </Box>

              {resolveSlot(headerSlot, context)}
            </>
          ) : (
            <Typography id={titleId} variant="subtitle1" fontWeight={600}>
              {title}
            </Typography>
          )}

          {showCloseButton && (
            <IconButton
              aria-label="Close actions"
              disabled={busy}
              onClick={(event) => onClose(event, "closeButton")}
              sx={{
                minWidth: 44,
                minHeight: 44,
              }}
            >
              <CloseRounded />
            </IconButton>
          )}
        </Box>
      )}

      <Box sx={styles.drawerContent}>
        <Box
          component="ul"
          ref={containerRef}
          role="menu"
          aria-label={menuLabel}
          aria-busy={busy}
          onKeyDown={onKeyDown}
          sx={mergeActionMenuSx(
            {
              m: 0,
              p: 0,
              listStyle: "none",
            },

            listSx,
          )}
        >
          {children}
        </Box>
      </Box>
    </Drawer>
  );
});

/* =========================================================
 * 26. Main ActionMenu component
 * ======================================================= */

export const ActionMenu = memo(
  forwardRef(function ActionMenu(
    {
      id,

      actions = EMPTY_ARRAY,

      context = EMPTY_OBJECT,

      data,

      item,

      itemName,

      row,

      rowId,

      selectedIds = EMPTY_ARRAY,

      selectedRows = EMPTY_ARRAY,

      roles,

      role,

      permissions,

      access,

      variant = "standard",

      triggerType = "icon",

      presentation = "auto",

      triggerLabel = "Actions",

      menuLabel = "Available actions",

      drawerTitle = "Actions",

      triggerIcon,

      triggerTooltip,

      horizontalIcon = false,

      showTriggerTooltip = true,

      open,

      defaultOpen = false,

      onOpenChange,

      onOpen,

      onClose,

      anchorEl: controlledAnchorEl,

      anchorPosition: controlledAnchorPosition,

      anchorOrigin,

      transformOrigin,

      disabled = false,

      loading = false,

      loadingLabel = "Loading actions...",

      closeOnAction = true,

      closeOnEscape = true,

      closeOnBackdrop = true,

      closeOnTab = true,

      restoreFocus = true,

      showIcons = true,

      showShortcuts = true,

      showDisabledReasons = true,

      showEmptyState = true,

      emptyMessage = ACTION_MENU_DEFAULTS.emptyMessage,

      showDrawerHeader = true,

      showDrawerCloseButton = true,

      mobileBreakpoint = "sm",

      enableContextMenu = false,

      enableKeyboardShortcuts = false,

      autoConfirmDestructive = true,

      maximumDepth = 5,

      maximumActions = 200,

      enableNotifications = true,

      notifySuccess = true,

      notifyError = true,

      notification: notificationOverride,

      onActionStart,

      onActionComplete,

      onActionError,

      onActionSelect,

      errorMessage = ACTION_MENU_DEFAULTS.errorMessage,

      reducedMotion = false,

      dimensions,

      minimumWidth,

      maximumWidth,

      maximumHeight,

      triggerSlot,

      itemSlot,

      emptySlot,

      loadingSlot,

      errorSlot,

      beforeActions,

      afterActions,

      drawerHeaderSlot,

      contextTarget,

      children,

      buttonProps,

      menuProps,

      drawerProps,

      confirmDialogProps,

      sx,

      triggerSx,

      paperSx,

      listSx,

      itemSx,

      errorSx,

      className,
    },
    ref,
  ) {
    const generatedId = useId();

    const menuId = id ?? `jewelcad-action-menu-${generatedId}`;

    const triggerId = `${menuId}-trigger`;

    const theme = useTheme();

    const notificationContext = useOptionalNotification();

    const notification = notificationOverride ?? notificationContext;

    const triggerRef = useRef(null);

    const containerRef = useRef(null);

    const originFocusRef = useRef(null);

    const preferredFocusRef = useRef(null);

    const confirmationRef = useRef(null);

    const mountedRef = useRef(true);

    const [internalAnchorEl, setInternalAnchorEl] = useState(null);

    const [internalAnchorPosition, setInternalAnchorPosition] = useState(null);

    const [confirmation, setConfirmation] = useState(null);

    const [liveMessage, setLiveMessage] = useState("");

    const resolvedDimensions = useMemo(
      () => ({
        ...dimensions,

        ...(minimumWidth !== undefined ? { minimumWidth } : {}),

        ...(maximumWidth !== undefined ? { maximumWidth } : {}),

        ...(maximumHeight !== undefined ? { maximumHeight } : {}),
      }),
      [dimensions, minimumWidth, maximumWidth, maximumHeight],
    );

    const menuTheme = useActionMenuTheme({
      variant,
      reducedMotion,
      dimensions: resolvedDimensions,
    });

    const breakpoint = theme.breakpoints.keys.includes(mobileBreakpoint)
      ? mobileBreakpoint
      : "sm";

    const mobile = useMediaQuery(theme.breakpoints.down(breakpoint), {
      noSsr: true,
    });

    const normalizedPresentation =
      normalizeActionMenuPresentation(presentation);

    const resolvedPresentation =
      normalizedPresentation === "auto"
        ? mobile
          ? "drawer"
          : "menu"
        : normalizedPresentation;

    const normalizedTriggerType = normalizeActionMenuTriggerType(triggerType);

    const state = useActionMenuOpenState({
      open,
      defaultOpen,
      onOpenChange,
    });

    const baseContext = useMemo(
      () => ({
        ...context,

        data: data ?? context.data,

        item: item ?? context.item,

        itemName: itemName ?? context.itemName,

        row: row ?? context.row,

        rowId: rowId ?? context.rowId,

        selectedIds:
          selectedIds === EMPTY_ARRAY
            ? (context.selectedIds ?? EMPTY_ARRAY)
            : selectedIds,

        selectedRows:
          selectedRows === EMPTY_ARRAY
            ? (context.selectedRows ?? EMPTY_ARRAY)
            : selectedRows,

        menuId,
      }),
      [
        context,
        data,
        item,
        itemName,
        row,
        rowId,
        selectedIds,
        selectedRows,
        menuId,
      ],
    );

    const normalizedAccess = useMemo(
      () =>
        normalizeActionMenuAccess({
          ...access,

          roles: roles ?? role ?? access?.roles ?? access?.role,

          permissions: permissions ?? access?.permissions,
        }),
      [access, roles, role, permissions],
    );

    const normalized = useMemo(
      () =>
        normalizeActionMenuActions(actions, {
          context: baseContext,

          access: normalizedAccess,

          autoConfirmDestructive,

          maximumDepth,

          maximumActions,
        }),
      [
        actions,
        baseContext,
        normalizedAccess,
        autoConfirmDestructive,
        maximumDepth,
        maximumActions,
      ],
    );

    const navigation = useActionMenuNavigation(normalized.actions);

    const executor = useActionMenuExecutor({
      onActionStart,

      onActionComplete,

      onActionError,

      notification,

      enableNotifications,

      notifySuccess,

      notifyError,

      errorMessage,
    });

    const busy = executor.busy || loading;

    const popupOpen = state.open && confirmation === null;

    const anchorEl =
      controlledAnchorEl !== undefined
        ? controlledAnchorEl
        : (internalAnchorEl ?? triggerRef.current);

    const anchorPosition =
      controlledAnchorPosition !== undefined
        ? normalizeActionMenuPosition(controlledAnchorPosition)
        : internalAnchorPosition;

    const resolvedAnchorOrigin = resolveActionMenuOrigin(
      anchorOrigin,
      {
        vertical: "bottom",
        horizontal: "end",
      },
      menuTheme.tokens.direction,
    );

    const resolvedTransformOrigin = resolveActionMenuOrigin(
      transformOrigin,
      {
        vertical: "top",
        horizontal: "end",
      },
      menuTheme.tokens.direction,
    );

    useEffect(() => {
      mountedRef.current = true;

      return () => {
        mountedRef.current = false;
      };
    }, []);

    const restoreOriginFocus = useCallback(() => {
      if (!restoreFocus) {
        return;
      }

      requestAnimationFrame(() => {
        if (!mountedRef.current) {
          return;
        }

        const target = originFocusRef.current ?? triggerRef.current;

        if (target?.isConnected && typeof target.focus === "function") {
          target.focus();
        }
      });
    }, [restoreFocus]);

    const requestClose = useCallback(
      (
        event,
        reason = "programmatic",
        { force = false, restore = true } = EMPTY_OBJECT,
      ) => {
        if (!force && (busy || executor.isExecuting())) {
          return false;
        }

        if (reason === "escapeKeyDown" && !closeOnEscape) {
          return false;
        }

        if (reason === "backdropClick" && !closeOnBackdrop) {
          return false;
        }

        if (reason === "tabKeyDown" && !closeOnTab) {
          return false;
        }

        const details = {
          ...baseContext,

          event,

          reason,
        };

        const accepted = state.requestOpenChange(false, details);

        if (!accepted) {
          return false;
        }

        navigation.reset();

        executor.clearError();

        notifyObserver(onClose, event, reason, details);

        if (restore && reason !== "tabKeyDown") {
          restoreOriginFocus();
        }

        return true;
      },
      [
        busy,
        executor,
        closeOnEscape,
        closeOnBackdrop,
        closeOnTab,
        baseContext,
        state,
        navigation,
        onClose,
        restoreOriginFocus,
      ],
    );

    const requestOpen = useCallback(
      (event, { position, anchor, reason = "trigger" } = EMPTY_OBJECT) => {
        if (
          disabled ||
          busy ||
          confirmationRef.current ||
          executor.isExecuting()
        ) {
          return false;
        }

        const nextAnchor = anchor ?? event?.currentTarget ?? triggerRef.current;

        originFocusRef.current =
          typeof document !== "undefined" ? document.activeElement : nextAnchor;

        setInternalAnchorEl(nextAnchor);

        setInternalAnchorPosition(normalizeActionMenuPosition(position));

        navigation.reset();

        executor.clearError();

        const details = {
          ...baseContext,

          event,

          reason,
        };

        const accepted = state.requestOpenChange(true, details);

        if (!accepted) {
          return false;
        }

        notifyObserver(onOpen, event, details);

        return true;
      },
      [disabled, busy, executor, navigation, baseContext, state, onOpen],
    );

    const handleTriggerClick = useCallback(
      (event) => {
        event.stopPropagation();

        if (state.open) {
          requestClose(event, "trigger");

          return;
        }

        requestOpen(event);
      },
      [state.open, requestClose, requestOpen],
    );

    const handleTriggerKeyDown = useCallback(
      (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();

          requestOpen(event);
        }
      },
      [requestOpen],
    );

    const handleContextMenu = useCallback(
      (event) => {
        if (disabled || busy || confirmationRef.current) {
          return;
        }

        event.preventDefault();

        event.stopPropagation();

        requestOpen(event, {
          reason: "contextmenu",

          position: {
            top: event.clientY,
            left: event.clientX,
          },
        });
      },
      [disabled, busy, requestOpen],
    );

    const handleContextKeyDown = useCallback(
      (event) => {
        const contextShortcut =
          event.key === "ContextMenu" ||
          (event.shiftKey && event.key === "F10");

        if (!contextShortcut) {
          return;
        }

        event.preventDefault();

        const bounds = event.currentTarget.getBoundingClientRect();

        requestOpen(event, {
          reason: "keyboard-contextmenu",

          position: {
            top: bounds.bottom,

            left: theme.direction === "rtl" ? bounds.right : bounds.left,
          },
        });
      },
      [requestOpen, theme.direction],
    );

    const executeAction = useCallback(
      async (action, actionContext, { confirmed = false } = EMPTY_OBJECT) => {
        const result = await executor.execute(action, {
          ...actionContext,
          confirmed,
        });

        if (!mountedRef.current) {
          return result;
        }

        if (result.success) {
          setLiveMessage(`${action.label} completed.`);

          const shouldClose = action.closeOnAction ?? closeOnAction;

          if (shouldClose) {
            requestClose(null, "action", {
              force: true,

              restore: !confirmed,
            });
          }
        } else if (result.accepted && !result.cancelled) {
          setLiveMessage(result.message ?? errorMessage);
        }

        return result;
      },
      [executor, closeOnAction, requestClose, errorMessage],
    );

    const handleActionSelect = useCallback(
      async (action, event) => {
        if (
          disabled ||
          loading ||
          executor.isExecuting() ||
          confirmationRef.current
        ) {
          return;
        }

        const currentAction = findActionMenuAction(
          normalized.actions,
          action.key,
        );

        if (
          !currentAction ||
          currentAction.disabled ||
          currentAction.type !== "action"
        ) {
          return;
        }

        const actionContext = {
          ...baseContext,

          action: currentAction,

          actionId: currentAction.id,

          actionKey: currentAction.key,

          event,
        };

        try {
          const accepted = onActionSelect?.(currentAction, actionContext);

          // Selection observers are synchronous.
          if (accepted === false) {
            return;
          }

          if (accepted && typeof accepted.then === "function") {
            Promise.resolve(accepted).catch(() => {});

            return;
          }
        } catch {
          return;
        }

        executor.clearError();

        if (currentAction.requiresConfirmation) {
          const nextConfirmation = {
            actionKey: currentAction.key,

            action: currentAction,

            context: actionContext,

            configuration: resolveActionMenuConfirmation(
              currentAction,
              actionContext,
            ),
          };

          confirmationRef.current = nextConfirmation;

          setConfirmation(nextConfirmation);

          return;
        }

        await executeAction(currentAction, actionContext);
      },
      [
        disabled,
        loading,
        executor,
        normalized.actions,
        baseContext,
        onActionSelect,
        executeAction,
      ],
    );

    const handleConfirmAction = useCallback(async () => {
      const pending = confirmationRef.current;

      if (!pending || disabled || loading || executor.isExecuting()) {
        return false;
      }

      const currentAction = findActionMenuAction(
        normalized.actions,
        pending.actionKey,
      );

      if (!currentAction || currentAction.disabled) {
        setLiveMessage("This action is no longer available.");

        return false;
      }

      // Do not execute a confirmation against a
      // different row or item after a context change.
      if (
        !Object.is(pending.context.rowId, baseContext.rowId) ||
        !Object.is(pending.context.item, baseContext.item) ||
        !Object.is(pending.context.row, baseContext.row)
      ) {
        setLiveMessage(
          "The selected item has changed. Cancel and reopen the action.",
        );

        return false;
      }

      const previousIds = pending.context.selectedIds ?? EMPTY_ARRAY;

      const currentIds = baseContext.selectedIds ?? EMPTY_ARRAY;

      const sameSelection =
        previousIds.length === currentIds.length &&
        previousIds.every((value, index) =>
          Object.is(value, currentIds[index]),
        );

      if (!sameSelection) {
        setLiveMessage(
          "The selected items have changed. Cancel and reopen the action.",
        );

        return false;
      }

      const result = await executeAction(
        currentAction,
        {
          ...baseContext,

          event: null,
        },
        {
          confirmed: true,
        },
      );

      return result.success;
    }, [
      disabled,
      loading,
      executor,
      normalized.actions,
      baseContext,
      executeAction,
    ]);

    const handleConfirmationOpenChange = useCallback(
      (nextOpen) => {
        if (nextOpen) {
          return true;
        }

        if (executor.isExecuting()) {
          return false;
        }

        confirmationRef.current = null;

        setConfirmation(null);

        if (!state.open) {
          restoreOriginFocus();
        }

        return true;
      },
      [executor, state.open, restoreOriginFocus],
    );

    const handleOpenSubmenu = useCallback(
      (action) => {
        if (busy || executor.isExecuting()) {
          return;
        }

        preferredFocusRef.current = null;

        navigation.openSubmenu(action);
      },
      [busy, executor, navigation],
    );

    const handleBack = useCallback(() => {
      if (busy || executor.isExecuting()) {
        return;
      }

      preferredFocusRef.current = navigation.currentSubmenu?.key ?? null;

      navigation.goBack();
    }, [busy, executor, navigation]);

    const handleMenuClose = useCallback(
      (event, reason) => {
        if (
          reason === "escapeKeyDown" &&
          navigation.depth > 0 &&
          closeOnEscape
        ) {
          handleBack();

          return;
        }

        requestClose(event, reason);
      },
      [navigation.depth, closeOnEscape, handleBack, requestClose],
    );

    const handleMenuKeyDown = useCallback(
      (event) => {
        const backwardKey =
          theme.direction === "rtl" ? "ArrowRight" : "ArrowLeft";

        if (
          navigation.depth > 0 &&
          (event.key === backwardKey ||
            (event.key === "Escape" && closeOnEscape))
        ) {
          event.preventDefault();

          event.stopPropagation();

          handleBack();

          return;
        }

        if (resolvedPresentation !== "drawer") {
          return;
        }

        const items = [
          ...(containerRef.current?.querySelectorAll('[role="menuitem"]') ??
            []),
        ];

        if (items.length === 0) {
          return;
        }

        const currentIndex = items.indexOf(document.activeElement);

        let nextIndex = null;

        switch (event.key) {
          case "ArrowDown":
            nextIndex = (currentIndex + 1) % items.length;

            break;

          case "ArrowUp":
            nextIndex =
              currentIndex < 0
                ? items.length - 1
                : (currentIndex - 1 + items.length) % items.length;

            break;

          case "Home":
            nextIndex = 0;

            break;

          case "End":
            nextIndex = items.length - 1;

            break;

          default:
            break;
        }

        if (nextIndex !== null) {
          event.preventDefault();

          items[nextIndex]?.focus();
        }
      },
      [
        theme.direction,
        navigation.depth,
        closeOnEscape,
        handleBack,
        resolvedPresentation,
      ],
    );

    useActionMenuFocus({
      open: popupOpen,

      navigationKey: navigation.currentSubmenu?.key ?? "root",

      containerRef,

      preferredFocusRef,
    });

    useActionMenuShortcuts({
      enabled: enableKeyboardShortcuts && popupOpen,

      actions: navigation.currentActions,

      onSelect: handleActionSelect,

      disabled: disabled || busy || confirmation !== null,
    });

    const slotContext = {
      ...baseContext,

      open: popupOpen,

      busy,

      loading,

      disabled,

      actions: normalized.actions,

      currentActions: navigation.currentActions,

      submenu: navigation.currentSubmenu,

      depth: navigation.depth,

      pendingActionKey: executor.pendingActionKey,

      error: executor.actionError,

      theme: menuTheme.theme,

      tokens: menuTheme.tokens,

      close: requestClose,

      openMenu: requestOpen,

      goBack: handleBack,

      selectAction: handleActionSelect,
    };

    const itemProps = {
      busy,

      disabled,

      pendingActionKey: executor.pendingActionKey,

      showIcons,

      showShortcuts,

      showDisabledReasons,

      onSelect: handleActionSelect,

      onOpenSubmenu: handleOpenSubmenu,

      itemSlot,

      context: slotContext,

      styles: menuTheme.styles,

      sx: itemSx,
    };

    const BackIcon =
      theme.direction === "rtl" ? ArrowForwardRounded : ArrowBackRounded;

    const menuContent = [];

    if (navigation.depth > 0) {
      menuContent.push(
        <MenuItem
          key="submenu-back"
          role="menuitem"
          aria-label="Back to previous actions"
          aria-disabled={busy}
          onClick={handleBack}
          sx={mergeActionMenuSx(
            menuTheme.styles.item,
            menuTheme.styles.submenuHeader,
          )}
        >
          <ListItemIcon sx={menuTheme.styles.itemIcon}>
            <BackIcon fontSize="small" />
          </ListItemIcon>

          <ListItemText primary={navigation.currentSubmenu.label} />
        </MenuItem>,

        <Divider
          key="submenu-back-divider"
          component="li"
          role="separator"
          sx={menuTheme.styles.divider}
        />,
      );
    }

    if (beforeActions !== undefined) {
      menuContent.push(
        <Box key="before-actions" component="li" role="presentation">
          {resolveSlot(beforeActions, slotContext)}
        </Box>,
      );
    }

    if (loading) {
      menuContent.push(
        loadingSlot !== undefined ? (
          <Box key="custom-loading" component="li" role="presentation">
            {resolveSlot(loadingSlot, slotContext)}
          </Box>
        ) : (
          <ActionMenuLoadingState
            key="loading"
            label={loadingLabel}
            styles={menuTheme.styles}
          />
        ),
      );
    } else if (navigation.currentActions.length > 0) {
      menuContent.push(
        ...createActionMenuElements(navigation.currentActions, itemProps),
      );
    } else if (showEmptyState) {
      menuContent.push(
        emptySlot !== undefined ? (
          <Box key="custom-empty" component="li" role="presentation">
            {resolveSlot(emptySlot, slotContext)}
          </Box>
        ) : (
          <ActionMenuEmptyState
            key="empty"
            message={emptyMessage}
            styles={menuTheme.styles}
          />
        ),
      );
    }

    if (executor.actionError) {
      menuContent.push(
        <Box
          key="action-error"
          component="li"
          role="presentation"
          data-testid={ACTION_MENU_TEST_IDS.error}
          sx={mergeActionMenuSx(menuTheme.styles.error, errorSx)}
        >
          {errorSlot !== undefined
            ? resolveSlot(errorSlot, slotContext)
            : executor.actionError}
        </Box>,
      );
    }

    if (afterActions !== undefined) {
      menuContent.push(
        <Box key="after-actions" component="li" role="presentation">
          {resolveSlot(afterActions, slotContext)}
        </Box>,
      );
    }

    const contextEnabled =
      enableContextMenu || normalizedTriggerType === "context";

    const contextContent = contextTarget ?? children;

    return (
      <Box
        ref={ref}
        className={className}
        data-testid={ACTION_MENU_TEST_IDS.root}
        data-open={popupOpen}
        data-busy={busy}
        data-presentation={resolvedPresentation}
        sx={mergeActionMenuSx(menuTheme.styles.root, sx)}
      >
        <Box
          role="status"
          aria-live="polite"
          aria-atomic="true"
          sx={VISUALLY_HIDDEN}
        >
          {busy
            ? loading
              ? loadingLabel
              : "Executing action..."
            : liveMessage}
        </Box>

        {contextContent !== undefined && (
          <Box
            onContextMenu={contextEnabled ? handleContextMenu : undefined}
            onKeyDown={contextEnabled ? handleContextKeyDown : undefined}
            tabIndex={contextEnabled ? 0 : undefined}
            aria-haspopup={
              contextEnabled
                ? resolvedPresentation === "drawer"
                  ? "dialog"
                  : "menu"
                : undefined
            }
            aria-label={contextEnabled ? triggerLabel : undefined}
            sx={{
              minWidth: 0,
              width: "100%",
            }}
          >
            {contextContent}
          </Box>
        )}

        <ActionMenuTrigger
          ref={triggerRef}
          id={triggerId}
          menuId={menuId}
          open={popupOpen}
          busy={busy}
          disabled={disabled || busy || confirmation !== null}
          triggerType={normalizedTriggerType}
          label={triggerLabel}
          icon={triggerIcon}
          tooltip={triggerTooltip}
          showTooltip={showTriggerTooltip}
          horizontalIcon={horizontalIcon}
          presentation={resolvedPresentation}
          onClick={handleTriggerClick}
          onKeyDown={handleTriggerKeyDown}
          triggerSlot={triggerSlot}
          context={slotContext}
          buttonProps={buttonProps}
          styles={menuTheme.styles}
          sx={triggerSx}
        />

        {resolvedPresentation === "drawer" ? (
          <MobileActionMenu
            open={popupOpen}
            menuId={menuId}
            title={drawerTitle}
            menuLabel={menuLabel}
            onClose={handleMenuClose}
            onKeyDown={handleMenuKeyDown}
            containerRef={containerRef}
            transitionDuration={menuTheme.transitionDuration}
            busy={busy}
            showHeader={showDrawerHeader}
            showCloseButton={showDrawerCloseButton}
            restoreFocus={restoreFocus && confirmation === null}
            styles={menuTheme.styles}
            drawerProps={drawerProps}
            paperSx={paperSx}
            listSx={listSx}
            headerSlot={drawerHeaderSlot}
            context={slotContext}
          >
            {menuContent}
          </MobileActionMenu>
        ) : (
          <DesktopActionMenu
            open={popupOpen && Boolean(anchorEl || anchorPosition)}
            menuId={menuId}
            triggerId={
              normalizedTriggerType !== "context" ? triggerId : undefined
            }
            menuLabel={menuLabel}
            anchorEl={anchorEl}
            anchorPosition={anchorPosition}
            anchorOrigin={resolvedAnchorOrigin}
            transformOrigin={resolvedTransformOrigin}
            onClose={handleMenuClose}
            onKeyDown={handleMenuKeyDown}
            containerRef={containerRef}
            transitionDuration={menuTheme.transitionDuration}
            busy={busy}
            restoreFocus={restoreFocus && confirmation === null}
            styles={menuTheme.styles}
            menuProps={menuProps}
            paperSx={paperSx}
            listSx={listSx}
          >
            {menuContent}
          </DesktopActionMenu>
        )}

        {confirmation && (
          <ConfirmDialog
            {...confirmDialogProps}
            {...confirmation.configuration}
            open
            loading={executor.busy}
            closeOnBackdrop={false}
            closeOnEscape={!executor.busy}
            closeOnConfirm
            closeOnCancel
            onConfirm={handleConfirmAction}
            onCancel={() => true}
            onOpenChange={handleConfirmationOpenChange}
            error={executor.actionError || undefined}
            data-testid={ACTION_MENU_TEST_IDS.confirmation}
          />
        )}
      </Box>
    );
  }),
);

ActionMenu.displayName = "ActionMenu";

/* =========================================================
 * 27. Trigger-specific wrappers
 * ======================================================= */

export const IconActionMenu = memo(function IconActionMenu(props) {
  return <ActionMenu {...props} triggerType="icon" />;
});

export const DropdownActionMenu = memo(function DropdownActionMenu(props) {
  return <ActionMenu {...props} triggerType="button" />;
});

export const ContextActionMenu = memo(function ContextActionMenu(props) {
  return <ActionMenu {...props} triggerType="context" enableContextMenu />;
});

export const MobileDrawerActionMenu = memo(
  function MobileDrawerActionMenu(props) {
    return <ActionMenu {...props} presentation="drawer" />;
  },
);

export const WorkspaceActionMenu = memo(function WorkspaceActionMenu(props) {
  return <ActionMenu variant="workspace" presentation="menu" {...props} />;
});

export const CompactActionMenu = memo(function CompactActionMenu(props) {
  return <ActionMenu variant="compact" {...props} />;
});

/* =========================================================
 * 28. Standard CRUD action factory
 *
 * Actions without handlers are omitted.
 * No business operations are performed automatically.
 * ======================================================= */

export function createCrudActionMenuActions({
  onView,

  onCreate,

  onEdit,

  onDuplicate,

  onDelete,

  onArchive,

  onRestore,

  onExport,

  onRefresh,

  overrides = EMPTY_OBJECT,

  includeDividers = true,
} = EMPTY_OBJECT) {
  const primary = [];

  const secondary = [];

  const destructive = [];

  function append(collection, preset, handler) {
    if (typeof handler !== "function") {
      return;
    }

    collection.push(
      createActionMenuAction(preset, {
        onClick: handler,

        ...overrides[preset],
      }),
    );
  }

  append(primary, "view", onView);

  append(primary, "create", onCreate);

  append(primary, "edit", onEdit);

  append(primary, "duplicate", onDuplicate);

  append(secondary, "export", onExport);

  append(secondary, "refresh", onRefresh);

  append(destructive, "archive", onArchive);

  append(destructive, "restore", onRestore);

  append(destructive, "delete", onDelete);

  const groups = [primary, secondary, destructive].filter(
    (group) => group.length > 0,
  );

  return groups.flatMap((group, index) => [
    ...(includeDividers && index > 0
      ? [createActionMenuDivider(`crud-divider-${index}`)]
      : []),

    ...group,
  ]);
}

/* =========================================================
 * 29. DataTable row action adapter
 *
 * Preserves DataTable callback context and action IDs.
 * ======================================================= */

export function createDataTableRowActionMenuActions(
  actions,
  rowContext = EMPTY_OBJECT,
) {
  const source = typeof actions === "function" ? actions(rowContext) : actions;

  if (!Array.isArray(source)) {
    return [];
  }

  return source.map((action) => {
    if (!isRecord(action)) {
      return action;
    }

    const handler = action.onClick ?? action.onAction;

    return {
      ...action,

      onClick:
        typeof handler === "function"
          ? (menuContext) =>
              handler({
                ...rowContext,

                ...menuContext,

                row: rowContext.row ?? menuContext.row,

                rowId: rowContext.rowId ?? menuContext.rowId,
              })
          : undefined,
    };
  });
}

export const DataTableRowActionMenu = memo(function DataTableRowActionMenu({
  row,

  rowId,

  actions,

  context = EMPTY_OBJECT,

  ...props
}) {
  const rowContext = useMemo(
    () => ({
      ...context,
      row,
      rowId,
    }),
    [context, row, rowId],
  );

  const adaptedActions = useMemo(
    () => createDataTableRowActionMenuActions(actions, rowContext),
    [actions, rowContext],
  );

  return (
    <ActionMenu
      variant="compact"
      triggerLabel="Row actions"
      menuLabel="Row actions"
      {...props}
      row={row}
      rowId={rowId}
      context={rowContext}
      actions={adaptedActions}
    />
  );
});

/* =========================================================
 * 30. DataTable bulk action adapter
 * ======================================================= */

export function createDataTableBulkActionMenuActions(
  actions,
  selectionContext = EMPTY_OBJECT,
) {
  const selectedIds = selectionContext.selectedIds ?? EMPTY_ARRAY;

  const source =
    typeof actions === "function" ? actions(selectionContext) : actions;

  if (!Array.isArray(source)) {
    return [];
  }

  return source.map((action) => {
    if (!isRecord(action)) {
      return action;
    }

    const handler = action.onClick ?? action.onAction;

    return {
      ...action,

      disabled: selectedIds.length === 0 ? true : action.disabled,

      disabledReason:
        selectedIds.length === 0
          ? "Select at least one item."
          : action.disabledReason,

      onClick:
        typeof handler === "function"
          ? (menuContext) =>
              handler({
                ...selectionContext,
                ...menuContext,
              })
          : undefined,
    };
  });
}

export const DataTableBulkActionMenu = memo(function DataTableBulkActionMenu({
  selectedIds = EMPTY_ARRAY,

  selectedRows = EMPTY_ARRAY,

  actions,

  context = EMPTY_OBJECT,

  disabled = false,

  ...props
}) {
  const selectionContext = useMemo(
    () => ({
      ...context,

      selectedIds,

      selectedRows,

      selectedCount: selectedIds.length,
    }),
    [context, selectedIds, selectedRows],
  );

  const adaptedActions = useMemo(
    () => createDataTableBulkActionMenuActions(actions, selectionContext),
    [actions, selectionContext],
  );

  return (
    <ActionMenu
      triggerType="button"
      triggerLabel={`Actions (${selectedIds.length})`}
      menuLabel="Bulk actions"
      {...props}
      disabled={disabled || selectedIds.length === 0}
      context={selectionContext}
      selectedIds={selectedIds}
      selectedRows={selectedRows}
      actions={adaptedActions}
    />
  );
});

/* =========================================================
 * 31. Project Management action factory
 * ======================================================= */

export function createProjectActionMenuActions({
  onOpen,

  onEdit,

  onDuplicate,

  onHistory,

  onShare,

  onExport,

  onArchive,

  onRestore,

  onDelete,

  overrides = EMPTY_OBJECT,
} = EMPTY_OBJECT) {
  const actions = [];

  function add(preset, handler, configuration = EMPTY_OBJECT) {
    if (typeof handler !== "function") {
      return;
    }

    actions.push(
      createActionMenuAction(preset, {
        ...configuration,

        onClick: handler,

        ...overrides[preset],
      }),
    );
  }

  add("open", onOpen, {
    label: "Open project",
  });

  add("edit", onEdit, {
    label: "Edit project",
  });

  add("duplicate", onDuplicate, {
    label: "Duplicate project",

    successMessage: "Project duplicated successfully.",
  });

  add("history", onHistory, {
    label: "Version history",
  });

  add("share", onShare);

  add("export", onExport, {
    label: "Export project",
  });

  if (onArchive || onRestore || onDelete) {
    actions.push(createActionMenuDivider("project-management-divider"));
  }

  add("archive", onArchive, {
    label: "Archive project",

    successMessage: "Project archived successfully.",

    confirmation: {
      type: "archive",

      title: "Archive project?",

      description: "The project will be moved to the archive.",

      confirmLabel: "Archive",
    },
  });

  add("restore", onRestore, {
    label: "Restore project",

    successMessage: "Project restored successfully.",
  });

  add("delete", onDelete, {
    label: "Delete project",

    successMessage: "Project deleted successfully.",

    confirmation: {
      type: "project-delete",

      title: "Delete project?",

      description:
        "Deleting this project may remove its associated design data. Confirm only after reviewing its dependencies and retention requirements.",

      confirmLabel: "Delete project",

      severity: "error",

      requireTypedConfirmation: true,

      confirmationText: "DELETE",
    },
  });

  return actions;
}

/* =========================================================
 * 32. CAD workspace action factory
 * ======================================================= */

export function createCadObjectActionMenuActions({
  onEdit,

  onDuplicate,

  onHide,

  onShow,

  onLock,

  onUnlock,

  onDelete,

  onExport,

  overrides = EMPTY_OBJECT,
} = EMPTY_OBJECT) {
  const actions = [];

  function add(preset, handler, configuration = EMPTY_OBJECT) {
    if (typeof handler !== "function") {
      return;
    }

    actions.push(
      createActionMenuAction(preset, {
        ...configuration,

        onClick: handler,

        ...overrides[preset],
      }),
    );
  }

  add("edit", onEdit, {
    label: "Edit properties",
  });

  add("duplicate", onDuplicate, {
    label: "Duplicate object",

    successMessage: "Object duplicated successfully.",
  });

  add("hide", onHide, {
    label: "Hide object",
  });

  add("show", onShow, {
    label: "Show object",
  });

  add("lock", onLock, {
    label: "Lock object",
  });

  add("unlock", onUnlock, {
    label: "Unlock object",
  });

  add("export", onExport, {
    label: "Export geometry",
  });

  if (onDelete) {
    actions.push(createActionMenuDivider("cad-object-delete-divider"));
  }

  add("delete", onDelete, {
    label: "Delete object",

    successMessage: "Object deleted successfully.",

    confirmation: {
      type: "cad-object-delete",

      title: "Delete CAD object?",

      description:
        "Removing this object may affect dependent features, constraints and geometry. The owning CAD operation must validate these dependencies before deletion.",

      confirmLabel: "Delete object",

      severity: "error",
    },
  });

  return actions;
}

/* =========================================================
 * 33. Module-specific action menus
 * ======================================================= */

export const ProjectActionMenu = memo(function ProjectActionMenu(props) {
  return (
    <ActionMenu
      triggerLabel="Project actions"
      menuLabel="Project actions"
      {...props}
    />
  );
});

export const GemstoneActionMenu = memo(function GemstoneActionMenu(props) {
  return (
    <ActionMenu
      triggerLabel="Gemstone actions"
      menuLabel="Gemstone actions"
      {...props}
    />
  );
});

export const MaterialActionMenu = memo(function MaterialActionMenu(props) {
  return (
    <ActionMenu
      triggerLabel="Material actions"
      menuLabel="Material actions"
      {...props}
    />
  );
});

export const CadObjectActionMenu = memo(function CadObjectActionMenu(props) {
  return (
    <ActionMenu
      variant="workspace"
      triggerLabel="Object actions"
      menuLabel="CAD object actions"
      {...props}
    />
  );
});

export const LayerActionMenu = memo(function LayerActionMenu(props) {
  return (
    <ActionMenu
      variant="workspace"
      triggerLabel="Layer actions"
      menuLabel="Layer actions"
      {...props}
    />
  );
});

export const ManufacturingActionMenu = memo(
  function ManufacturingActionMenu(props) {
    return (
      <ActionMenu
        triggerLabel="Validation actions"
        menuLabel="Manufacturing validation actions"
        {...props}
      />
    );
  },
);

export const ExportHistoryActionMenu = memo(
  function ExportHistoryActionMenu(props) {
    return (
      <ActionMenu
        triggerLabel="Export actions"
        menuLabel="Export history actions"
        {...props}
      />
    );
  },
);

/* =========================================================
 * 34. Export format action factory
 *
 * Only formats explicitly enabled by the owning module
 * are exposed. No format support is assumed.
 * ======================================================= */

export function createExportFormatActionMenuActions({
  formats = EMPTY_ARRAY,

  onExport,
} = EMPTY_OBJECT) {
  if (!Array.isArray(formats) || typeof onExport !== "function") {
    return [];
  }

  const ids = new Set();

  return formats
    .filter((format) => isRecord(format) && format.enabled === true)
    .flatMap((format) => {
      const id = normalizeString(format.id ?? format.format);

      if (!id || ids.has(id)) {
        return [];
      }

      ids.add(id);

      return [
        {
          id: `export-${id}`,

          label: normalizeString(format.label, `Export ${id.toUpperCase()}`),

          icon: DownloadRounded,

          description: format.description,

          disabled: format.disabled,

          disabledReason: format.disabledReason,

          permissions: format.permissions,

          requiresConfirmation: format.requiresConfirmation,

          confirmation: format.confirmation,

          onClick: (context) =>
            onExport({
              ...context,

              format: id,
            }),
        },
      ];
    });
}

/* =========================================================
 * 35. Configuration validation
 * ======================================================= */

export function validateActionMenuConfiguration(configuration = EMPTY_OBJECT) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,

      errors: ["Action menu configuration must be an object."],

      warnings,
    };
  }

  if (
    configuration.actions !== undefined &&
    !Array.isArray(configuration.actions) &&
    typeof configuration.actions !== "function"
  ) {
    errors.push("Actions must be an array or synchronous factory function.");
  }

  if (
    configuration.variant !== undefined &&
    !Object.values(ACTION_MENU_VARIANTS).includes(configuration.variant)
  ) {
    errors.push("Unsupported action menu variant.");
  }

  if (
    configuration.triggerType !== undefined &&
    !Object.values(ACTION_MENU_TRIGGER_TYPES).includes(
      configuration.triggerType,
    )
  ) {
    errors.push("Unsupported trigger type.");
  }

  if (
    configuration.presentation !== undefined &&
    !Object.values(ACTION_MENU_PRESENTATIONS).includes(
      configuration.presentation,
    )
  ) {
    errors.push("Unsupported menu presentation.");
  }

  if (
    configuration.open !== undefined &&
    typeof configuration.open !== "boolean"
  ) {
    errors.push("Controlled open state must be boolean.");
  }

  if (
    typeof configuration.open === "boolean" &&
    typeof configuration.onOpenChange !== "function"
  ) {
    warnings.push(
      "Controlled menus require onOpenChange to update their open state.",
    );
  }

  if (
    configuration.triggerType === "custom" &&
    configuration.triggerSlot === undefined
  ) {
    warnings.push(
      "Custom trigger mode requires triggerSlot. Otherwise the standard icon trigger is used.",
    );
  }

  if (
    configuration.triggerType === "context" &&
    configuration.contextTarget === undefined &&
    configuration.children === undefined &&
    configuration.anchorEl === undefined &&
    configuration.anchorPosition === undefined
  ) {
    warnings.push("Context menus require a context target or external anchor.");
  }

  if (configuration.autoConfirmDestructive === false) {
    warnings.push(
      "Automatic destructive action confirmation has been disabled.",
    );
  }

  if (configuration.enableKeyboardShortcuts) {
    warnings.push(
      "Keyboard shortcuts are scoped to the open menu and require modifier keys.",
    );
  }

  if (Array.isArray(configuration.actions)) {
    const normalized = normalizeActionMenuActions(configuration.actions, {
      context: configuration.context,

      access: configuration.access,

      maximumDepth: configuration.maximumDepth,

      maximumActions: configuration.maximumActions,

      autoConfirmDestructive: configuration.autoConfirmDestructive,
    });

    warnings.push(...normalized.warnings);

    const flattened = flattenActionMenuActions(normalized.actions);

    flattened.forEach((action) => {
      if (action.type === "action" && typeof action.onClick !== "function") {
        warnings.push(`Action "${action.id}" has no executable handler.`);
      }

      if (action.shortcut && !parseActionMenuShortcut(action.shortcut)) {
        warnings.push(`Action "${action.id}" has an unsupported shortcut.`);
      }
    });
  }

  return {
    valid: errors.length === 0,

    errors,

    warnings,
  };
}

/* =========================================================
 * 36. Action tree summary
 * ======================================================= */

export function summarizeActionMenuActions(actions, options = EMPTY_OBJECT) {
  const normalized = normalizeActionMenuActions(actions, options);

  const flattened = flattenActionMenuActions(normalized.actions);

  const executable = flattened.filter((action) => action.type === "action");

  return {
    total: executable.length,

    enabled: executable.filter((action) => !action.disabled).length,

    disabled: executable.filter((action) => action.disabled).length,

    destructive: executable.filter((action) => action.destructive).length,

    confirmationRequired: executable.filter(
      (action) => action.requiresConfirmation,
    ).length,

    groups: flattened.filter((action) => action.type === "group").length,

    submenus: flattened.filter((action) => action.type === "submenu").length,

    warnings: normalized.warnings,
  };
}

/* =========================================================
 * 37. Diagnostics
 * ======================================================= */

export function getActionMenuDiagnostics() {
  return Object.freeze({
    component: "ActionMenu",

    version: ACTION_MENU_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    variants: Object.values(ACTION_MENU_VARIANTS),

    triggerTypes: Object.values(ACTION_MENU_TRIGGER_TYPES),

    presentations: Object.values(ACTION_MENU_PRESENTATIONS),

    capabilities: Object.freeze({
      iconTrigger: true,

      dropdownTrigger: true,

      customTrigger: true,

      contextMenu: true,

      mobileDrawer: true,

      groupedActions: true,

      nestedActions: true,

      drillDownSubmenus: true,

      actionPresets: true,

      dynamicActionConfiguration: true,

      roleVisibility: true,

      permissionVisibility: true,

      disabledReasons: true,

      asynchronousExecution: true,

      duplicateExecutionPrevention: true,

      abortSignalSupport: true,

      destructiveConfirmation: true,

      typedConfirmation: true,

      notificationCompatibility: true,

      safeErrorMessages: true,

      dataTableRowActions: true,

      dataTableBulkActions: true,

      configurablePositioning: true,

      controlledOpenState: true,

      uncontrolledOpenState: true,

      configurableContentSlots: true,

      keyboardNavigation: true,

      scopedKeyboardShortcuts: true,

      focusRestoration: true,

      centralizedTheme: true,

      lightDarkSystemTheme: true,

      rtlAwareLayout: true,

      reducedMotion: true,

      additionalDependencies: false,

      automaticBackendRequests: false,

      nativeCadOperations: false,

      serverAuthorization: false,

      transactionRollback: false,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,

      localImplementationVerified: false,

      runtimeVerified: false,

      integrationVerified: false,

      accessibilityCertified: false,

      automatedTestingDeferred: true,
    }),
  });
}

/* =========================================================
 * 38. Compatibility aliases
 * ======================================================= */

export const AppActionMenu = ActionMenu;

export const CommonActionMenu = ActionMenu;

export const BaseActionMenu = ActionMenu;

export const MoreActionMenu = IconActionMenu;

export const RowActionMenu = DataTableRowActionMenu;

export const BulkActionMenu = DataTableBulkActionMenu;

export const ResponsiveActionMenu = ActionMenu;

export const TableActionMenu = DataTableRowActionMenu;

export const CADActionMenu = CadObjectActionMenu;

export const CADContextMenu = ContextActionMenu;

export const MaterialMasterActionMenu = MaterialActionMenu;

export const GemstoneLibraryActionMenu = GemstoneActionMenu;

export const ManufacturingValidationActionMenu = ManufacturingActionMenu;

/* =========================================================
 * 39. Centralized action menu service
 * ======================================================= */

export const actionMenuService = Object.freeze({
  version: ACTION_MENU_VERSION,

  defaults: ACTION_MENU_DEFAULTS,

  variants: ACTION_MENU_VARIANTS,

  triggerTypes: ACTION_MENU_TRIGGER_TYPES,

  presentations: ACTION_MENU_PRESENTATIONS,

  itemTypes: ACTION_MENU_ITEM_TYPES,

  presets: ACTION_MENU_PRESETS,

  normalizeVariant: normalizeActionMenuVariant,

  normalizeTriggerType: normalizeActionMenuTriggerType,

  normalizePresentation: normalizeActionMenuPresentation,

  normalizeColor: normalizeActionMenuColor,

  normalizeItemType: normalizeActionMenuItemType,

  normalizeAccess: normalizeActionMenuAccess,

  evaluateAccess: evaluateActionMenuAccess,

  normalizeAction: normalizeActionMenuAction,

  normalizeActions: normalizeActionMenuActions,

  flattenActions: flattenActionMenuActions,

  findAction: findActionMenuAction,

  getExecutableActions: getExecutableActionMenuActions,

  getPreset: getActionMenuPreset,

  createAction: createActionMenuAction,

  createDivider: createActionMenuDivider,

  createGroup: createActionMenuGroup,

  createSubmenu: createActionMenuSubmenu,

  createCrudActions: createCrudActionMenuActions,

  createProjectActions: createProjectActionMenuActions,

  createCadObjectActions: createCadObjectActionMenuActions,

  createRowActions: createDataTableRowActionMenuActions,

  createBulkActions: createDataTableBulkActionMenuActions,

  createExportFormatActions: createExportFormatActionMenuActions,

  resolveConfirmation: resolveActionMenuConfirmation,

  resolveSuccessMessage: resolveActionMenuSuccessMessage,

  resolveErrorMessage: resolveActionMenuErrorMessage,

  parseShortcut: parseActionMenuShortcut,

  matchesShortcut: matchesActionMenuShortcut,

  resolveThemeTokens: resolveActionMenuThemeTokens,

  resolveDimensions: resolveActionMenuDimensions,

  createStyles: createActionMenuStyles,

  resolveOrigin: resolveActionMenuOrigin,

  normalizePosition: normalizeActionMenuPosition,

  mergeSx: mergeActionMenuSx,

  summarizeActions: summarizeActionMenuActions,

  validateConfiguration: validateActionMenuConfiguration,

  getDiagnostics: getActionMenuDiagnostics,
});

/* =========================================================
 * 40. Implementation decisions and verification status
 *
 * Source code delivered: Yes.
 * Existing source files modified: None.
 * Additional dependencies: None.
 * Automated testing: Deferred.
 * Runtime verification: Pending.
 *
 * 1. Nested submenus use drill-down navigation within
 *    a single popup rather than cascading modal menus.
 *
 * 2. Action handlers receive a context object containing
 *    actionId, actionKey, row, rowId, selectedIds,
 *    selectedRows, data and AbortSignal.
 *
 * 3. Action handlers may return false to cancel execution.
 *    Other resolved values are considered successful.
 *    Failed business operations must reject or throw.
 *
 * 4. A synchronous execution lock prevents duplicate
 *    submissions within the same ActionMenu instance.
 *    Cross-component and server-side duplicate prevention
 *    remain the responsibility of the owning module.
 *
 * 5. AbortSignal cancellation is cooperative and does
 *    not roll back completed server or CAD mutations.
 *
 * 6. Role and permission checks control UI visibility
 *    only. They do not replace backend authorization.
 *
 * 7. Unauthorized actions are hidden by default.
 *    unauthorizedBehavior="disable" exposes them with
 *    an explanatory disabled reason.
 *
 * 8. Destructive actions require confirmation by default.
 *    Project deletion additionally requires typed
 *    confirmation in the supplied project action factory.
 *
 * 9. Confirmation configuration uses the previously
 *    delivered ConfirmDialog.jsx interface.
 *    Exact runtime compatibility remains unverified.
 *
 * 10. Notification integration assumes the existing
 *     useOptionalNotification hook and success/error
 *     notification methods.
 *     The actual provider exports must be verified locally.
 *
 * 11. Success notifications require an explicitly
 *     configured successMessage or a preset message.
 *     Raw exception messages are not displayed.
 *
 * 12. Custom errorMessage values must be safe,
 *     user-facing strings supplied by the owning module.
 *
 * 13. Controlled open-state and action-selection
 *     callbacks are synchronous. Asynchronous vetoes
 *     belong in onActionStart.
 *
 * 14. Controlled menu consumers must update the open
 *     prop when onOpenChange accepts a state transition.
 *
 * 15. Keyboard shortcuts are opt-in and active only
 *     while the menu is open. They do not register
 *     application-wide CAD keyboard shortcuts.
 *
 * 16. Mobile presentation defaults to a bottom drawer.
 *     Desktop presentation defaults to a Material UI Menu.
 *
 * 17. Disabled actions remain focusable so keyboard
 *     and screen-reader users can discover their reasons.
 *     All selection paths enforce the disabled state.
 *
 * 18. Custom content slots must not introduce nested
 *     interactive controls into menu items.
 *
 * 19. DataTable adapters preserve existing callback
 *     contexts without modifying DataTable.jsx.
 *     Consumers must choose either DataTable's existing
 *     action executor or this ActionMenu executor to
 *     avoid duplicate confirmations and notifications.
 *
 * 20. ActionMenu does not automatically replace existing
 *     menus in DataTable, Header, Sidebar or other files.
 *
 * 21. CAD action factories do not implement geometry
 *     mutation, dependency resolution, feature graph
 *     rebuilding, undo/redo or manufacturing validation.
 *
 * 22. Export actions are exposed only for formats
 *     explicitly enabled by the owning module.
 *
 * 23. Light/dark/system mode is inherited from the
 *     existing centralized Material UI theme.
 *
 * 24. Full RTL rendering depends on the application's
 *     existing RTL styling configuration.
 *
 * 25. Reduced motion disables menu transition durations.
 *     Loading indicators remain visible during execution.
 *
 * 26. Confirmation uses a conservative context comparison.
 *     Replacing row/item object references while the
 *     confirmation is open may require reopening it.
 *
 * 27. Controlled anchors must reference mounted elements
 *     or valid viewport coordinates.
 *
 * 28. Responsive focus transitions, keyboard navigation,
 *     notification integration and confirmation behavior
 *     require local browser verification.
 *
 * 29. No existing business logic, routes, backend APIs,
 *     database schemas or CAD kernel files are modified.
 * ======================================================= */

export default ActionMenu;

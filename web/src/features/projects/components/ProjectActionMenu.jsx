/**
 * JewelCAD Studio
 * Phase 3 — Step 3.3.6
 * ProjectActionMenu.jsx
 *
 * Presentation-only project action menu.
 *
 * Integration limitations:
 * - Existing local source contracts could not be retrieved.
 * - Centralized action definitions must be supplied by the parent.
 * - Permission and lifecycle decisions must originate from
 *   existing project configuration and permission utilities.
 * - Shared ActionMenu and ConfirmDialog contracts remain unverified.
 * - Native Material UI components provide the default presentation.
 * - Existing repository remains read-only.
 * - Mutation and export operations remain disabled.
 * - Step 3.1.3 remains deferred.
 * - Local lint, build and runtime verification remain pending.
 */

import { memo, useEffect, useId, useRef, useState } from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DriveFileRenameOutlineOutlinedIcon from "@mui/icons-material/DriveFileRenameOutlineOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import UnarchiveOutlinedIcon from "@mui/icons-material/UnarchiveOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";

import * as SharedActionMenu from "../../../components/common/ActionMenu.jsx";
import * as SharedConfirmDialog from "../../../components/common/ConfirmDialog.jsx";

import * as ProjectConstants from "../constants/projectConstants.js";
import * as ProjectConfig from "../config/projectConfig.js";
import * as ProjectUtils from "../utils/projectUtils.js";
import * as ProjectPermissions from "../utils/projectPermissions.js";
import * as ProjectService from "../services/projectService.js";
import * as ProjectHooks from "../hooks/useProjects.js";

/* =========================================================
 * 1. Component metadata
 * ======================================================= */

export const PROJECT_ACTION_MENU_VERSION = "1.0.0";

export const PROJECT_ACTION_MENU_ID = "jewelcad-project-action-menu";

export const PROJECT_ACTION_MENU_DEFAULTS = Object.freeze({
  size: "small",

  variant: "icon",

  label: "Project actions",

  showUnavailableActions: true,

  showContextIndicators: true,

  showActionDescriptions: true,

  showUnavailableReasons: true,

  menuMinWidth: 260,

  menuMaxWidth: 360,

  confirmLabel: "Confirm",

  cancelLabel: "Cancel",
});

const DEFAULTS = PROJECT_ACTION_MENU_DEFAULTS;

/* =========================================================
 * 2. Presentation policy
 *
 * Phase 3 currently supports read-only repository access.
 *
 * This component does not authorize operations.
 * ======================================================= */

export const PROJECT_ACTION_MENU_POLICY = Object.freeze({
  presentationOnly: true,

  repositoryMode: "read-only",

  mutationExecutionEnabled: false,

  exportExecutionEnabled: false,

  productionExportEnabled: false,

  independentRepositoryCalls: false,

  independentPermissionEvaluation: false,

  independentLifecycleValidation: false,

  independentNavigation: false,

  duplicateActionRegistry: false,

  unsupportedActionsDisabled: true,

  unknownPermissionsDenied: true,

  simulatedMutationSuccess: false,

  centralizedTheme: true,
});

/* =========================================================
 * 3. Source modules
 *
 * Namespace imports avoid assuming named exports.
 *
 * Export presence does not establish compatibility.
 * ======================================================= */

const SOURCE_MODULES = Object.freeze({
  constants: ProjectConstants,

  config: ProjectConfig,

  utils: ProjectUtils,

  permissions: ProjectPermissions,

  service: ProjectService,

  hooks: ProjectHooks,

  actionMenu: SharedActionMenu,

  confirmDialog: SharedConfirmDialog,
});

export function getProjectActionMenuSourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 4. Presentation icon registry
 *
 * Icon identifiers are visual presentation keys.
 *
 * They are not action IDs, permissions, lifecycle rules
 * or repository operation definitions.
 * ======================================================= */

const PRESENTATION_ICONS = Object.freeze({
  view: VisibilityOutlinedIcon,

  workspace: ViewInArOutlinedIcon,

  edit: EditOutlinedIcon,

  rename: DriveFileRenameOutlineOutlinedIcon,

  duplicate: ContentCopyOutlinedIcon,

  history: HistoryOutlinedIcon,

  review: RateReviewOutlinedIcon,

  approve: CheckCircleOutlineRoundedIcon,

  reject: CancelOutlinedIcon,

  archive: ArchiveOutlinedIcon,

  restore: UnarchiveOutlinedIcon,

  delete: DeleteOutlineRoundedIcon,

  export: FileDownloadOutlinedIcon,

  locked: LockOutlinedIcon,

  warning: WarningAmberRoundedIcon,

  information: InfoOutlinedIcon,

  unknown: HelpOutlineRoundedIcon,
});

const PRESENTATION_TONES = Object.freeze([
  "default",

  "primary",

  "secondary",

  "info",

  "success",

  "warning",

  "error",
]);

/* =========================================================
 * 5. Presentation helpers
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeText(value, fallback = "") {
  return isNonEmptyString(value) ? value.trim() : fallback;
}

function hasCallback(value) {
  return typeof value === "function";
}

function normalizeSx(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function normalizeTone(value) {
  return PRESENTATION_TONES.includes(value) ? value : "default";
}

function resolveIcon(iconKey) {
  return Object.hasOwn(PRESENTATION_ICONS, iconKey)
    ? PRESENTATION_ICONS[iconKey]
    : PRESENTATION_ICONS.unknown;
}

function resolveToneColor(theme, tone) {
  if (tone === "default") {
    return theme.palette.text.secondary;
  }

  return theme.palette[tone]?.main ?? theme.palette.text.secondary;
}

/* =========================================================
 * 6. Action presentation contract
 *
 * Expected upstream action:
 *
 * {
 *   id: string,
 *   label: string,
 *   description?: string,
 *   iconKey?: string,
 *   tone?: string,
 *
 *   visible: boolean,
 *   enabled: boolean,
 *
 *   decisionVerified: boolean,
 *   permissionGranted: boolean,
 *   lifecycleAllowed: boolean,
 *   capabilityAvailable: boolean,
 *   sourceAllowed: boolean,
 *
 *   effect:
 *     'read' |
 *     'navigation' |
 *     'mutation' |
 *     'export',
 *
 *   readOnlySafe: boolean,
 *   immutableSafe: boolean,
 *   mockSafe: boolean,
 *
 *   destructive?: boolean,
 *   disabledReason?: string,
 *   dividerBefore?: boolean,
 *
 *   confirmation?: {
 *     required: boolean,
 *     title: string,
 *     message: string,
 *     confirmLabel?: string,
 *     cancelLabel?: string
 *   }
 * }
 *
 * All decisions must be resolved upstream using
 * centralized action definitions and permission utilities.
 *
 * This component never derives permissions from roles,
 * project status, action names or ownership.
 * ======================================================= */

function normalizeConfirmation(confirmation) {
  if (!isRecord(confirmation)) {
    return null;
  }

  if (
    confirmation.required !== true ||
    !isNonEmptyString(confirmation.title) ||
    !isNonEmptyString(confirmation.message)
  ) {
    return null;
  }

  return Object.freeze({
    required: true,

    title: confirmation.title.trim(),

    message: confirmation.message.trim(),

    confirmLabel: normalizeText(
      confirmation.confirmLabel,
      DEFAULTS.confirmLabel,
    ),

    cancelLabel: normalizeText(confirmation.cancelLabel, DEFAULTS.cancelLabel),
  });
}

function normalizeAction(action) {
  if (
    !isRecord(action) ||
    !isNonEmptyString(action.id) ||
    !isNonEmptyString(action.label)
  ) {
    return null;
  }

  return Object.freeze({
    id: action.id.trim(),

    label: action.label.trim(),

    description: normalizeText(action.description),

    iconKey: normalizeText(action.iconKey, "unknown"),

    tone: normalizeTone(action.tone),

    visible: action.visible === true,

    enabled: action.enabled === true,

    decisionVerified: action.decisionVerified === true,

    permissionGranted: action.permissionGranted === true,

    lifecycleAllowed: action.lifecycleAllowed === true,

    capabilityAvailable: action.capabilityAvailable === true,

    sourceAllowed: action.sourceAllowed === true,

    effect: normalizeText(action.effect),

    readOnlySafe: action.readOnlySafe === true,

    immutableSafe: action.immutableSafe === true,

    mockSafe: action.mockSafe === true,

    destructive: action.destructive === true,

    dividerBefore: action.dividerBefore === true,

    disabledReason: normalizeText(action.disabledReason),

    confirmationRequired:
      action.confirmation?.required === true || action.destructive === true,

    confirmation: normalizeConfirmation(action.confirmation),
  });
}

export function normalizeProjectMenuActions(actions) {
  if (!Array.isArray(actions)) {
    return null;
  }

  const ids = new Set();

  const normalized = [];

  for (const action of actions) {
    const item = normalizeAction(action);

    if (!item || ids.has(item.id)) {
      return null;
    }

    ids.add(item.id);

    normalized.push(item);
  }

  return Object.freeze(normalized);
}

/* =========================================================
 * 7. Project presentation context
 *
 * Unknown context is restrictive by default.
 *
 * The parent must supply verified project identity,
 * revision identity and access information.
 * ======================================================= */

export function normalizeProjectActionContext(context) {
  if (
    !isRecord(context) ||
    !isNonEmptyString(context.projectId) ||
    !isNonEmptyString(context.revisionId) ||
    !isNonEmptyString(context.authorizationRevision) ||
    context.contextVerified !== true
  ) {
    return null;
  }

  return Object.freeze({
    projectId: context.projectId.trim(),

    revisionId: context.revisionId.trim(),

    authorizationRevision: context.authorizationRevision.trim(),

    projectName: normalizeText(context.projectName, "Project"),

    source: normalizeText(context.source, "unavailable"),

    contextVerified: true,

    readOnly: context.readOnly !== false,

    immutableRevision: context.immutableRevision !== false,

    isMock: context.isMock === true || context.source === "mock",

    sourceVerified: context.sourceVerified === true,
  });
}

function createContextKey(context) {
  if (!context) {
    return null;
  }

  return JSON.stringify([
    context.projectId,

    context.revisionId,

    context.authorizationRevision,

    context.source,

    context.readOnly,

    context.immutableRevision,

    context.isMock,

    context.sourceVerified,
  ]);
}

/* =========================================================
 * 8. Fail-closed presentation availability
 *
 * This is a UI execution boundary, not a replacement
 * for centralized authorization.
 *
 * No business permission is granted here.
 *
 * Mutation and export effects remain blocked during
 * the current read-only implementation phase.
 * ======================================================= */

export function resolveProjectMenuActionAvailability(
  action,
  context,
  { executionAvailable = false, busy = false, disabled = false } = {},
) {
  function unavailable(reason, visible = true) {
    return Object.freeze({
      visible,

      enabled: false,

      reason,
    });
  }

  if (!action || action.visible !== true) {
    return unavailable("Action unavailable.", false);
  }

  if (action.decisionVerified !== true || action.permissionGranted !== true) {
    return unavailable("Permission is unavailable.", false);
  }

  if (
    !context ||
    context.contextVerified !== true ||
    context.sourceVerified !== true ||
    context.source === "unavailable"
  ) {
    return unavailable("Project context is unavailable.");
  }

  if (action.sourceAllowed !== true) {
    return unavailable("Action is unavailable for this data source.");
  }

  if (action.effect === "mutation") {
    return unavailable(
      "Project mutations are disabled in the current read-only implementation.",
    );
  }

  if (action.effect === "export") {
    return unavailable("Project export is not implemented.");
  }

  if (action.effect !== "read" && action.effect !== "navigation") {
    return unavailable("Action execution contract is unavailable.");
  }

  if (action.destructive) {
    return unavailable("Destructive operations are disabled.");
  }

  if (action.lifecycleAllowed !== true) {
    return unavailable(
      action.disabledReason ||
        "Action is unavailable for the current lifecycle state.",
    );
  }

  if (action.capabilityAvailable !== true) {
    return unavailable(
      action.disabledReason || "Required project capability is unavailable.",
    );
  }

  if (context.readOnly && action.readOnlySafe !== true) {
    return unavailable("Action is not available in read-only mode.");
  }

  if (context.immutableRevision && action.immutableSafe !== true) {
    return unavailable("The current revision is immutable.");
  }

  if (context.isMock && action.mockSafe !== true) {
    return unavailable("Action is unavailable for mock project data.");
  }

  if (action.enabled !== true) {
    return unavailable(
      action.disabledReason || "Action is currently disabled.",
    );
  }

  if (action.confirmationRequired && !action.confirmation) {
    return unavailable("Confirmation contract is unavailable.");
  }

  if (!executionAvailable) {
    return unavailable("Action callback is not configured.");
  }

  if (disabled || busy) {
    return unavailable(
      busy
        ? "Another project action is in progress."
        : "Project actions are disabled.",
    );
  }

  return Object.freeze({
    visible: true,

    enabled: true,

    reason: "",
  });
}

/* =========================================================
 * 9. Resolve centralized action presentation
 *
 * Integration modes:
 *
 * A. Parent supplies actions and project context.
 *
 * B. Parent supplies a synchronous resolveActions
 *    callback using existing centralized utilities.
 *
 * No action definitions are fabricated.
 * ======================================================= */

export function resolveProjectActionMenuModel({
  project = null,

  context = null,

  actions = null,

  resolveActions = null,

  executionAvailable = false,

  disabled = false,

  busy = false,

  showUnavailableActions = true,
} = {}) {
  try {
    const normalizedContext = normalizeProjectActionContext(context);

    if (!normalizedContext) {
      return null;
    }

    const sourceActions = hasCallback(resolveActions)
      ? resolveActions({
          project,

          context: normalizedContext,

          sourceModules: SOURCE_MODULES,
        })
      : actions;

    const normalizedActions = normalizeProjectMenuActions(sourceActions);

    if (normalizedActions === null) {
      return null;
    }

    const items = normalizedActions
      .map((action) => {
        const availability = resolveProjectMenuActionAvailability(
          action,
          normalizedContext,
          {
            executionAvailable,

            disabled,

            busy,
          },
        );

        return Object.freeze({
          ...action,

          availability,
        });
      })
      .filter(
        (action) =>
          action.availability.visible &&
          (showUnavailableActions || action.availability.enabled),
      );

    return Object.freeze({
      context: normalizedContext,

      contextKey: createContextKey(normalizedContext),

      actions: Object.freeze(items),
    });
  } catch {
    return null;
  }
}

/* =========================================================
 * 10. Centralized Material UI styling
 * ======================================================= */

const MENU_PAPER_SX = (theme) => ({
  minWidth: {
    xs: 0,

    sm: DEFAULTS.menuMinWidth,
  },

  width: {
    xs: "calc(100vw - 32px)",

    sm: "auto",
  },

  maxWidth: DEFAULTS.menuMaxWidth,

  border: "1px solid",

  borderColor: theme.palette.divider,

  borderRadius: theme.shape.borderRadius * 1.5,

  backgroundColor: theme.palette.background.paper,

  boxShadow: theme.shadows[8],

  overflowX: "hidden",

  "& .MuiMenu-list": {
    padding: theme.spacing(0.75),
  },

  "@media (prefers-reduced-motion: reduce)": {
    "& *, & *::before, & *::after": {
      animationDuration: "0.01ms !important",

      transitionDuration: "0.01ms !important",
    },
  },
});

function createActionItemSx(action) {
  return (theme) => {
    const toneColor = resolveToneColor(theme, action.tone);

    return {
      minHeight: 44,

      borderRadius: theme.shape.borderRadius,

      alignItems: "center",

      gap: 0.5,

      py: 1,

      px: 1.25,

      whiteSpace: "normal",

      transition: theme.transitions.create(["background-color", "color"]),

      "& .MuiListItemIcon-root": {
        minWidth: 34,

        color: toneColor,
      },

      "&:hover": {
        backgroundColor: alpha(
          toneColor,
          theme.palette.mode === "dark" ? 0.12 : 0.06,
        ),
      },

      "&.Mui-focusVisible": {
        backgroundColor: theme.palette.action.focus,
      },

      "&.Mui-disabled": {
        opacity: 1,

        color: theme.palette.text.disabled,

        "& .MuiListItemIcon-root": {
          color: theme.palette.text.disabled,
        },
      },

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },
    };
  };
}

/* =========================================================
 * 11. Project context indicators
 * ======================================================= */

export const ProjectActionContextIndicators = memo(
  function ProjectActionContextIndicators({ context }) {
    if (!context) {
      return null;
    }

    return (
      <Stack
        spacing={0.75}
        sx={{
          px: 1.25,

          py: 1,
        }}
      >
        <Typography
          variant="subtitle2"
          fontWeight={600}
          noWrap
          title={context.projectName}
        >
          {context.projectName}
        </Typography>

        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
          {context.readOnly && (
            <Stack direction="row" spacing={0.5} alignItems="center">
              <LockOutlinedIcon
                color="action"
                sx={{ fontSize: 14 }}
                aria-hidden="true"
              />

              <Typography variant="caption" color="text.secondary">
                Read-only
              </Typography>
            </Stack>
          )}

          {context.immutableRevision && (
            <Stack direction="row" spacing={0.5} alignItems="center">
              <LockOutlinedIcon
                color="action"
                sx={{ fontSize: 14 }}
                aria-hidden="true"
              />

              <Typography variant="caption" color="text.secondary">
                Immutable revision
              </Typography>
            </Stack>
          )}

          {context.isMock && (
            <Stack direction="row" spacing={0.5} alignItems="center">
              <ScienceOutlinedIcon
                color="info"
                sx={{ fontSize: 14 }}
                aria-hidden="true"
              />

              <Typography variant="caption" color="info.main">
                Mock data
              </Typography>
            </Stack>
          )}
        </Stack>
      </Stack>
    );
  },
);

/* =========================================================
 * 12. Project action menu item
 * ======================================================= */

export const ProjectActionMenuItem = memo(function ProjectActionMenuItem({
  action,

  onSelect,

  pending = false,

  showDescription = true,

  showUnavailableReason = true,
}) {
  const Icon = resolveIcon(action.iconKey);

  const enabled =
    action.availability.enabled && hasCallback(onSelect) && !pending;

  const description =
    !enabled && showUnavailableReason
      ? action.availability.reason
      : showDescription
        ? action.description
        : "";

  function handleClick(event) {
    event.stopPropagation();

    if (enabled) {
      onSelect(action.id);
    }
  }

  return (
    <MenuItem
      disabled={!enabled}
      onClick={handleClick}
      data-project-action={action.id}
      aria-label={
        description ? `${action.label}. ${description}` : action.label
      }
      sx={createActionItemSx(action)}
    >
      <ListItemIcon>
        {pending ? (
          <CircularProgress
            size={18}
            color="inherit"
            aria-label="Action in progress"
          />
        ) : (
          <Icon fontSize="small" aria-hidden="true" />
        )}
      </ListItemIcon>

      <ListItemText
        primary={
          <Typography
            variant="body2"
            fontWeight={500}
            color={
              enabled && action.tone === "error" ? "error.main" : "inherit"
            }
          >
            {action.label}
          </Typography>
        }
        secondary={
          description ? (
            <Typography
              component="span"
              variant="caption"
              color={enabled ? "text.secondary" : "text.disabled"}
              sx={{
                display: "block",

                mt: 0.25,

                lineHeight: 1.4,

                overflowWrap: "anywhere",
              }}
            >
              {description}
            </Typography>
          ) : null
        }
      />

      {!enabled && !pending && (
        <LockOutlinedIcon
          aria-hidden="true"
          sx={{
            fontSize: 15,

            flexShrink: 0,

            color: "text.disabled",
          }}
        />
      )}

      {enabled && action.effect === "navigation" && (
        <ChevronRightRoundedIcon
          fontSize="small"
          color="action"
          aria-hidden="true"
        />
      )}
    </MenuItem>
  );
});

/* =========================================================
 * 13. Confirmation dialog
 *
 * Confirmation is presentation-only.
 *
 * It never grants permissions or bypasses availability.
 *
 * Destructive operations remain blocked during Phase 3.
 * ======================================================= */

export const ProjectActionConfirmationDialog = memo(
  function ProjectActionConfirmationDialog({
    open = false,

    action = null,

    pending = false,

    onConfirm,

    onCancel,

    renderConfirmDialog = null,
  }) {
    const theme = useTheme();

    const titleId = useId();

    const descriptionId = useId();

    const mobile = useMediaQuery(theme.breakpoints.down("sm"));

    const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

    const confirmation = action?.confirmation ?? null;

    const available =
      action?.availability?.enabled === true &&
      confirmation !== null &&
      hasCallback(onConfirm);

    if (!confirmation) {
      return null;
    }

    function handleClose() {
      if (!pending && hasCallback(onCancel)) {
        onCancel();
      }
    }

    function handleConfirm() {
      if (available && !pending) {
        onConfirm();
      }
    }

    if (hasCallback(renderConfirmDialog)) {
      return renderConfirmDialog({
        component: SharedConfirmDialog.default,

        open,

        title: confirmation.title,

        message: confirmation.message,

        confirmLabel: confirmation.confirmLabel,

        cancelLabel: confirmation.cancelLabel,

        destructive: action.destructive,

        pending,

        confirmDisabled: !available || pending,

        onConfirm: handleConfirm,

        onCancel: handleClose,
      });
    }

    return (
      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="xs"
        fullScreen={mobile}
        disableEscapeKeyDown={pending}
        transitionDuration={reducedMotion ? 0 : undefined}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClick={(event) => {
          event.stopPropagation();
        }}
        slotProps={{
          paper: {
            sx: {
              backgroundColor: "background.paper",

              borderRadius: mobile ? 0 : 3,
            },
          },
        }}
      >
        <DialogTitle id={titleId} sx={{ pb: 1 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={(currentTheme) => {
                const tone = action.destructive ? "error" : "primary";

                const color = currentTheme.palette[tone].main;

                return {
                  width: 44,

                  height: 44,

                  flexShrink: 0,

                  borderRadius: 2,

                  display: "grid",

                  placeItems: "center",

                  color,

                  backgroundColor: alpha(color, 0.1),
                };
              }}
            >
              {action.destructive ? (
                <WarningAmberRoundedIcon />
              ) : (
                <InfoOutlinedIcon />
              )}
            </Box>

            <Typography component="span" variant="h6" fontWeight={600}>
              {confirmation.title}
            </Typography>
          </Stack>
        </DialogTitle>

        <DialogContent>
          <DialogContentText
            id={descriptionId}
            sx={{
              overflowWrap: "anywhere",

              whiteSpace: "pre-line",
            }}
          >
            {confirmation.message}
          </DialogContentText>

          {!available && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              This action is no longer available.
            </Alert>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            p: 2,

            gap: 1,

            flexDirection: {
              xs: "column",

              sm: "row",
            },

            "& > :not(style) ~ :not(style)": {
              ml: 0,
            },
          }}
        >
          <Button
            autoFocus
            variant="outlined"
            color="inherit"
            disabled={pending}
            onClick={handleClose}
            sx={{
              minHeight: 44,

              width: {
                xs: "100%",

                sm: "auto",
              },
            }}
          >
            {confirmation.cancelLabel}
          </Button>

          <Button
            variant="contained"
            color={action.destructive ? "error" : "primary"}
            disabled={pending || !available}
            onClick={handleConfirm}
            startIcon={
              pending ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
            sx={{
              minHeight: 44,

              width: {
                xs: "100%",

                sm: "auto",
              },
            }}
          >
            {pending ? "Processing…" : confirmation.confirmLabel}
          </Button>
        </DialogActions>
      </Dialog>
    );
  },
);

/* =========================================================
 * 14. Main ProjectActionMenu component
 *
 * Expected execution callback:
 *
 * onExecute({
 *   actionId,
 *   projectId,
 *   revisionId,
 *   authorizationRevision,
 *   source,
 *   signal
 * })
 *
 * Parent must:
 *
 * - Revalidate current permissions.
 * - Revalidate lifecycle and revision identity.
 * - Verify the operation is read-only.
 * - Resolve navigation through existing route utilities.
 * - Honor AbortSignal where supported.
 * - Execute only an authorized action.
 *
 * Expected result:
 *
 * { success: true }
 *
 * or:
 *
 * { success: false }
 *
 * A successful result is not generated by this component.
 * ======================================================= */

const ProjectActionMenu = memo(function ProjectActionMenu({
  project = null,

  context = null,

  actions = null,

  resolveActions = null,

  onExecute = null,

  onActionError = null,

  onMenuOpen = null,

  onMenuClose = null,

  renderActionMenu = null,

  renderConfirmDialog = null,

  label = DEFAULTS.label,

  size = DEFAULTS.size,

  variant = DEFAULTS.variant,

  disabled = false,

  loading = false,

  showUnavailableActions = DEFAULTS.showUnavailableActions,

  showContextIndicators = DEFAULTS.showContextIndicators,

  showActionDescriptions = DEFAULTS.showActionDescriptions,

  showUnavailableReasons = DEFAULTS.showUnavailableReasons,

  sx,
}) {
  const menuId = useId();

  const triggerId = useId();

  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const [anchorEl, setAnchorEl] = useState(null);

  const [confirmationRequest, setConfirmationRequest] = useState(null);

  const [pendingActionId, setPendingActionId] = useState(null);

  const [actionError, setActionError] = useState(null);

  const executionRef = useRef(null);

  const mountedRef = useRef(false);

  const busy = loading || pendingActionId !== null;

  const model = resolveProjectActionMenuModel({
    project,

    context,

    actions,

    resolveActions,

    executionAvailable: hasCallback(onExecute),

    disabled,

    busy,

    showUnavailableActions,
  });

  const contextKey = model?.contextKey ?? null;

  const currentModelRef = useRef(null);

  useEffect(() => {
    currentModelRef.current = model;
  }, [model]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      executionRef.current?.controller.abort();

      executionRef.current = null;
    };
  }, []);

  /*
   * Close stale menus and confirmation dialogs when
   * project, revision or authorization context changes.
   */

  useEffect(() => {
    setAnchorEl(null);

    setConfirmationRequest(null);

    setActionError(null);

    const execution = executionRef.current;

    if (execution && execution.contextKey !== contextKey) {
      execution.controller.abort();

      executionRef.current = null;

      setPendingActionId(null);
    }
  }, [contextKey]);

  const menuOpen = Boolean(anchorEl) && model !== null;

  const visibleActions = model?.actions ?? [];

  const triggerDisabled =
    disabled || busy || model === null || visibleActions.length === 0;

  const triggerTooltip =
    model === null
      ? "Project action contracts are unavailable."
      : busy
        ? "Project action in progress."
        : visibleActions.length === 0
          ? "No project actions available."
          : label;

  /*
   * Optional observer callbacks must not interrupt
   * menu behavior if they fail.
   */

  function notifyObserver(callback, payload) {
    if (!hasCallback(callback)) {
      return;
    }

    try {
      const result = callback(payload);

      if (result && typeof result.then === "function") {
        Promise.resolve(result).catch(() => {});
      }
    } catch {
      // Observer failures do not execute actions.
    }
  }

  function handleOpen(event) {
    event.stopPropagation();

    if (triggerDisabled) {
      return;
    }

    setActionError(null);

    setAnchorEl(event.currentTarget);

    notifyObserver(onMenuOpen, {
      projectId: model.context.projectId,
    });
  }

  function handleClose(event) {
    event?.stopPropagation?.();

    setAnchorEl(null);

    notifyObserver(onMenuClose, {
      projectId: model?.context.projectId ?? null,
    });
  }

  /*
   * Resolve the latest presentation decision before
   * execution. This does not replace the parent's
   * mandatory authorization check.
   */

  function getCurrentAction(actionId, expectedContextKey) {
    const latestModel = currentModelRef.current;

    if (!latestModel || latestModel.contextKey !== expectedContextKey) {
      return null;
    }

    const action = latestModel.actions.find((item) => item.id === actionId);

    if (!action || action.availability.enabled !== true) {
      return null;
    }

    return {
      action,

      context: latestModel.context,
    };
  }

  async function executeAction(
    actionId,
    expectedContextKey,
    confirmed = false,
  ) {
    if (
      executionRef.current ||
      disabled ||
      loading ||
      !hasCallback(onExecute)
    ) {
      return;
    }

    const current = getCurrentAction(actionId, expectedContextKey);

    if (!current) {
      setConfirmationRequest(null);

      setActionError("The selected project action is no longer available.");

      return;
    }

    if (current.action.confirmationRequired && !confirmed) {
      return;
    }

    const abortController = new AbortController();

    const execution = {
      actionId,

      contextKey: expectedContextKey,

      controller: abortController,
    };

    executionRef.current = execution;

    setPendingActionId(actionId);

    setActionError(null);

    setAnchorEl(null);

    setConfirmationRequest(null);

    try {
      const result = await onExecute({
        actionId,

        projectId: current.context.projectId,

        revisionId: current.context.revisionId,

        authorizationRevision: current.context.authorizationRevision,

        source: current.context.source,

        signal: abortController.signal,
      });

      if (
        abortController.signal.aborted ||
        executionRef.current !== execution ||
        !mountedRef.current
      ) {
        return;
      }

      /*
       * Do not interpret undefined, arbitrary values
       * or a resolved Promise as successful execution.
       */

      if (!isRecord(result) || result.success !== true) {
        throw new Error("PROJECT_ACTION_NOT_CONFIRMED");
      }
    } catch {
      if (
        abortController.signal.aborted ||
        executionRef.current !== execution ||
        !mountedRef.current
      ) {
        return;
      }

      const message =
        "The project action could not be completed or its result could not be confirmed.";

      setActionError(message);

      notifyObserver(onActionError, {
        actionId,

        projectId: current.context.projectId,

        message,
      });
    } finally {
      if (executionRef.current === execution) {
        executionRef.current = null;

        if (mountedRef.current) {
          setPendingActionId(null);
        }
      }
    }
  }

  function handleSelect(actionId) {
    if (!model || disabled || busy || executionRef.current) {
      return;
    }

    const current = getCurrentAction(actionId, model.contextKey);

    if (!current) {
      return;
    }

    setAnchorEl(null);

    if (current.action.confirmationRequired) {
      setConfirmationRequest({
        actionId,

        contextKey: model.contextKey,
      });

      return;
    }

    void executeAction(actionId, model.contextKey);
  }

  function handleCancelConfirmation() {
    if (!executionRef.current) {
      setConfirmationRequest(null);
    }
  }

  function handleConfirm() {
    if (!confirmationRequest || executionRef.current) {
      return;
    }

    void executeAction(
      confirmationRequest.actionId,
      confirmationRequest.contextKey,
      true,
    );
  }

  const confirmationAction =
    confirmationRequest && confirmationRequest.contextKey === contextKey
      ? (visibleActions.find(
          (action) => action.id === confirmationRequest.actionId,
        ) ?? null)
      : null;

  const triggerContent = busy ? (
    <CircularProgress
      size={18}
      color="inherit"
      aria-label="Project action in progress"
    />
  ) : (
    <MoreVertRoundedIcon fontSize="small" />
  );

  const triggerProps = {
    id: triggerId,

    size,

    disabled: triggerDisabled,

    onClick: handleOpen,

    "aria-label": label,

    "aria-haspopup": "menu",

    "aria-controls": menuOpen ? menuId : undefined,

    "aria-expanded": menuOpen ? true : undefined,
  };

  const trigger = (
    <Tooltip title={triggerTooltip} placement="top">
      <Box
        component="span"
        sx={{
          display: "inline-flex",

          flexShrink: 0,
        }}
      >
        {variant === "button" ? (
          <Button
            {...triggerProps}
            variant="outlined"
            color="inherit"
            endIcon={triggerContent}
            sx={{
              minHeight: 40,

              whiteSpace: "nowrap",
            }}
          >
            {label}
          </Button>
        ) : (
          <IconButton
            {...triggerProps}
            sx={(theme) => ({
              width: 40,

              height: 40,

              border: "1px solid",

              borderColor: theme.palette.divider,

              borderRadius: 2,

              transition: theme.transitions.create([
                "background-color",

                "border-color",
              ]),

              "&:hover": {
                borderColor: theme.palette.primary.main,

                backgroundColor: alpha(theme.palette.primary.main, 0.08),
              },

              "@media (prefers-reduced-motion: reduce)": {
                transition: "none",
              },
            })}
          >
            {triggerContent}
          </IconButton>
        )}
      </Box>
    </Tooltip>
  );

  const menuContent = [];

  if (showContextIndicators && model?.context) {
    menuContent.push(
      <Box key="project-context" role="presentation">
        <ProjectActionContextIndicators context={model.context} />
      </Box>,

      <Divider key="project-context-divider" sx={{ my: 0.5 }} />,
    );
  }

  if (visibleActions.length === 0) {
    menuContent.push(
      <MenuItem key="no-actions" disabled>
        No available actions
      </MenuItem>,
    );
  }

  visibleActions.forEach((action, index) => {
    if (action.dividerBefore && index > 0) {
      menuContent.push(
        <Divider key={`${action.id}-divider`} sx={{ my: 0.5 }} />,
      );
    }

    menuContent.push(
      <ProjectActionMenuItem
        key={action.id}
        action={action}
        onSelect={handleSelect}
        pending={pendingActionId === action.id}
        showDescription={showActionDescriptions}
        showUnavailableReason={showUnavailableReasons}
      />,
    );
  });

  /*
   * Verified shared ActionMenu integration can be
   * supplied through renderActionMenu.
   *
   * The renderer must use onSelect for execution and
   * respect the resolved action availability.
   */

  const menu = hasCallback(renderActionMenu) ? (
    renderActionMenu({
      component: SharedActionMenu.default,

      id: menuId,

      triggerId,

      anchorEl,

      open: menuOpen,

      actions: visibleActions,

      context: model?.context ?? null,

      busy,

      onSelect: handleSelect,

      onClose: handleClose,
    })
  ) : (
    <Menu
      id={menuId}
      anchorEl={anchorEl}
      open={menuOpen}
      onClose={handleClose}
      onClick={(event) => {
        event.stopPropagation();
      }}
      transitionDuration={reducedMotion ? 0 : undefined}
      anchorOrigin={{
        vertical: "bottom",

        horizontal: "right",
      }}
      transformOrigin={{
        vertical: "top",

        horizontal: "right",
      }}
      slotProps={{
        paper: {
          sx: MENU_PAPER_SX,
        },

        list: {
          "aria-labelledby": triggerId,

          disabledItemsFocusable: true,
        },
      }}
    >
      {menuContent}
    </Menu>
  );

  return (
    <Box
      component="div"
      data-project-action-menu={PROJECT_ACTION_MENU_ID}
      data-project-action-state={
        busy ? "busy" : model === null ? "unavailable" : "ready"
      }
      aria-busy={busy}
      onClick={(event) => {
        event.stopPropagation();
      }}
      sx={[
        {
          display: "inline-flex",

          alignItems: "center",

          position: "relative",

          flexShrink: 0,
        },

        ...normalizeSx(sx),
      ]}
    >
      {trigger}

      {menu}

      <ProjectActionConfirmationDialog
        open={confirmationAction !== null}
        action={confirmationAction}
        pending={busy}
        onConfirm={handleConfirm}
        onCancel={handleCancelConfirmation}
        renderConfirmDialog={renderConfirmDialog}
      />

      {actionError && (
        <Dialog
          open
          fullWidth
          maxWidth="xs"
          onClose={() => {
            setActionError(null);
          }}
          transitionDuration={reducedMotion ? 0 : undefined}
          aria-label="Project action error"
        >
          <DialogTitle>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              spacing={1}
            >
              <Typography component="span" variant="h6">
                Action unavailable
              </Typography>

              <IconButton
                aria-label="Close action error"
                onClick={() => {
                  setActionError(null);
                }}
              >
                <CloseRoundedIcon />
              </IconButton>
            </Stack>
          </DialogTitle>

          <DialogContent>
            <Alert severity="error">{actionError}</Alert>
          </DialogContent>

          <DialogActions>
            <Button
              autoFocus
              onClick={() => {
                setActionError(null);
              }}
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
});

ProjectActionMenu.displayName = "ProjectActionMenu";

/* =========================================================
 * 15. Compact and button presentations
 * ======================================================= */

export const CompactProjectActionMenu = memo(
  function CompactProjectActionMenu(props) {
    return (
      <ProjectActionMenu
        {...props}
        variant="icon"
        size="small"
        showActionDescriptions={false}
      />
    );
  },
);

export const ProjectActionMenuButton = memo(
  function ProjectActionMenuButton(props) {
    return <ProjectActionMenu {...props} variant="button" />;
  },
);

/* =========================================================
 * 16. Source contract diagnostics
 *
 * These checks report export presence only.
 * They do not establish source compatibility.
 * ======================================================= */

export function inspectProjectActionMenuSourceContracts() {
  return Object.freeze({
    sharedActionMenuAvailable: Boolean(SharedActionMenu.default),

    sharedConfirmDialogAvailable: Boolean(SharedConfirmDialog.default),

    centralizedConstantsAvailable: Object.keys(ProjectConstants).length > 0,

    centralizedConfigurationAvailable: Object.keys(ProjectConfig).length > 0,

    centralizedUtilitiesAvailable: Object.keys(ProjectUtils).length > 0,

    permissionModuleAvailable: Object.keys(ProjectPermissions).length > 0,

    actionMetadataUtilityAvailable:
      typeof ProjectConstants.getProjectActionMetadata === "function",

    configuredActionsUtilityAvailable:
      typeof ProjectConfig.getConfiguredProjectActions === "function",

    actionAvailabilityUtilityAvailable:
      typeof ProjectConfig.evaluateProjectActionAvailability === "function",

    transitionAvailabilityUtilityAvailable:
      typeof ProjectConfig.evaluateProjectTransitionAvailability === "function",

    projectRouteUtilityAvailable:
      typeof ProjectConfig.resolveProjectRoute === "function",

    serviceAvailabilityUtilityAvailable:
      typeof ProjectService.getProjectServiceAvailability === "function",

    mutationAvailabilityHookAvailable:
      typeof ProjectHooks.useProjectMutationAvailability === "function",

    projectListControllerAvailable:
      typeof ProjectHooks.useProjectListController === "function",

    localSourceContractsVerified: false,
  });
}

/* =========================================================
 * 17. Integration blockers
 * ======================================================= */

export const PROJECT_ACTION_MENU_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "centralized-action-mapping",

    path: "web/src/features/projects/constants/projectConstants.js",

    severity: "blocking",

    message:
      "Map centralized action definitions to the presentation contract without creating duplicate action IDs.",
  }),

  Object.freeze({
    id: "permission-mapping",

    path: "web/src/features/projects/utils/projectPermissions.js",

    severity: "blocking",

    message:
      "Supply verified permission decisions and hide unauthorized actions.",
  }),

  Object.freeze({
    id: "lifecycle-availability",

    path: "web/src/features/projects/config/projectConfig.js",

    severity: "blocking",

    message: "Supply centralized lifecycle and capability decisions.",
  }),

  Object.freeze({
    id: "project-context",

    path: "web/src/features/projects/hooks/useProjects.js",

    severity: "blocking",

    message: "Supply verified project, revision and authorization context.",
  }),

  Object.freeze({
    id: "navigation-contract",

    path: "web/src/routes/AppRoutes.jsx",

    severity: "blocking",

    message:
      "Verify project details, revision history and CAD workspace routes before enabling navigation.",
  }),

  Object.freeze({
    id: "read-only-repository",

    path: "web/src/features/projects/services/projectService.js",

    severity: "blocking",

    message:
      "Mutation, review, approval, deletion and export operations remain disabled.",
  }),

  Object.freeze({
    id: "shared-action-menu",

    path: "web/src/components/common/ActionMenu.jsx",

    severity: "verification",

    message:
      "Verify the shared ActionMenu presentation contract before supplying its renderer.",
  }),

  Object.freeze({
    id: "shared-confirm-dialog",

    path: "web/src/components/common/ConfirmDialog.jsx",

    severity: "verification",

    message:
      "Verify the shared ConfirmDialog contract before supplying its renderer.",
  }),

  Object.freeze({
    id: "project-schema",

    path: "web/src/schemas/project.schema.js",

    severity: "pending",

    message: "Step 3.1.3 remains deferred.",
  }),

  Object.freeze({
    id: "runtime-verification",

    path: null,

    severity: "verification",

    message:
      "Lint, mounted menu behavior, keyboard navigation and production build remain unverified.",
  }),
]);

/* =========================================================
 * 18. Integration diagnostics
 * ======================================================= */

export function getProjectActionMenuDiagnostics({
  project = null,

  context = null,

  actions = null,

  resolveActions = null,

  onExecute = null,

  renderActionMenu = null,

  renderConfirmDialog = null,
} = {}) {
  const model = resolveProjectActionMenuModel({
    project,

    context,

    actions,

    resolveActions,

    executionAvailable: hasCallback(onExecute),
  });

  const visibleActions = model?.actions ?? [];

  const enabledActions = visibleActions.filter(
    (action) => action.availability.enabled,
  );

  return Object.freeze({
    id: PROJECT_ACTION_MENU_ID,

    version: PROJECT_ACTION_MENU_VERSION,

    policy: PROJECT_ACTION_MENU_POLICY,

    contracts: inspectProjectActionMenuSourceContracts(),

    integration: Object.freeze({
      projectContextAvailable:
        model?.context !== undefined && model?.context !== null,

      centralizedActionResolverConfigured: hasCallback(resolveActions),

      actionPresentationAvailable: model !== null,

      executionCallbackConfigured: hasCallback(onExecute),

      sharedActionMenuRendererConfigured: hasCallback(renderActionMenu),

      sharedConfirmDialogRendererConfigured: hasCallback(renderConfirmDialog),

      visibleActionCount: model === null ? null : visibleActions.length,

      enabledActionCount: model === null ? null : enabledActions.length,

      repositoryCalls: false,

      localPermissionRegistry: false,

      localLifecycleRegistry: false,

      mutationExecutionEnabled: false,

      exportExecutionEnabled: false,

      simulatedMutationSuccess: false,

      centralizedTheme: true,
    }),

    verification: Object.freeze({
      localSourceInspected: false,

      actionDefinitionsVerified: false,

      permissionMappingVerified: false,

      lifecycleMappingVerified: false,

      navigationRoutesVerified: false,

      sharedComponentPropsVerified: false,

      trustedSessionVerified: false,

      keyboardNavigationVerified: false,

      confirmationBehaviorVerified: false,

      responsiveMenuVerified: false,

      lightModeVerified: false,

      darkModeVerified: false,

      productionBuildVerified: false,
    }),

    blockers: PROJECT_ACTION_MENU_INTEGRATION_BLOCKERS,
  });
}

/* =========================================================
 * 19. Exports
 * ======================================================= */

export { ProjectActionMenu };

export default ProjectActionMenu;

/* =========================================================
 * 20. Implementation decisions and limitations
 *
 * 01. No project action IDs are hardcoded.
 *
 * 02. The icon registry contains presentation keys only.
 *
 * 03. All action definitions must originate from
 *     centralized project constants and configuration.
 *
 * 04. Missing permission decisions hide actions.
 *
 * 05. Missing lifecycle or capability decisions disable
 *     otherwise visible actions.
 *
 * 06. Project context requires explicit project identity,
 *     revision identity and authorization revision.
 *
 * 07. Unknown read-only and immutable states are treated
 *     restrictively.
 *
 * 08. All mutation and export effects remain blocked.
 *
 * 09. Destructive actions cannot execute in Phase 3.
 *
 * 10. Confirmation dialogs are reusable presentation
 *     infrastructure, not mutation authorization.
 *
 * 11. Navigation actions require verified availability
 *     and a parent execution callback.
 *
 * 12. No repository, service or navigation calls are
 *     executed directly by this component.
 *
 * 13. Parent callbacks must revalidate permissions and
 *     operation semantics before executing.
 *
 * 14. A synchronous execution lock prevents duplicate
 *     action invocation while a callback is pending.
 *
 * 15. AbortController signals cancellation when project
 *     or authorization context changes.
 *
 * 16. Cancellation cannot undo an action already executed
 *     by a parent callback.
 *
 * 17. Shared component contracts remain unavailable.
 *     Native Material UI controls are the default.
 *
 * 18. Custom renderers must respect action availability
 *     and use the supplied guarded callbacks.
 *
 * 19. Callback-provided verification flags are not proof
 *     of authentication or backend authorization.
 *
 * 20. Parent action effect classification must be verified.
 *     This component cannot independently determine what
 *     an arbitrary callback actually executes.
 *
 * 21. Focus restoration and menu keyboard behavior require
 *     mounted UI verification.
 *
 * 22. No additional dependencies.
 *
 * 23. No backend implementation.
 *
 * 24. No test or spec files.
 *
 * 25. Step 3.1.3 remains deferred.
 *
 * 26. Previous source files remain unchanged.
 *
 * 27. Actual action mapping, shared component wiring,
 *     navigation integration and runtime verification
 *     remain pending.
 *
 * ======================================================= */

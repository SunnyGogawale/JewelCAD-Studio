/**
 * JewelCAD Studio
 * Phase 3 — Step 3.3.10
 * ProjectEmptyState.jsx
 *
 * Presentation-only project state component.
 *
 * Integration limitations:
 * - Actual local source files could not be retrieved.
 * - Previously delivered ProjectList state definitions are reused.
 * - Shared component props require local verification.
 * - Optional renderers allow verified shared component integration.
 * - Native Material UI components provide safe fallbacks.
 * - Project creation remains disabled in read-only mode.
 * - Step 3.1.3 remains deferred.
 * - Runtime verification has not been executed.
 */

import { memo, useId, useRef, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { alpha } from "@mui/material/styles";

import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import SearchOffRoundedIcon from "@mui/icons-material/SearchOffRounded";
import FilterAltOffOutlinedIcon from "@mui/icons-material/FilterAltOffOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import CloudOffOutlinedIcon from "@mui/icons-material/CloudOffOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";

import * as SharedEmptyState from "../../../components/common/EmptyState.jsx";
import * as SharedErrorState from "../../../components/common/ErrorState.jsx";
import * as SharedLoadingSkeleton from "../../../components/common/LoadingSkeleton.jsx";

import * as ProjectConstants from "../constants/projectConstants.js";
import * as ProjectConfig from "../config/projectConfig.js";
import * as ProjectUtils from "../utils/projectUtils.js";
import * as ProjectPermissions from "../utils/projectPermissions.js";
import * as ProjectHooks from "../hooks/useProjects.js";

/* =========================================================
 * 1. Component metadata
 * ======================================================= */

export const PROJECT_EMPTY_STATE_VERSION = "1.0.0";

export const PROJECT_EMPTY_STATE_ID = "jewelcad-project-empty-state";

export const PROJECT_EMPTY_STATE_TYPES = Object.freeze({
  NO_PROJECTS: "no-projects",

  NO_SEARCH_RESULTS: "no-search-results",

  NO_FILTERED_RESULTS: "no-filtered-results",

  LOADING: "loading",

  REFRESHING: "refreshing",

  ERROR: "error",

  CANCELLED: "cancelled",

  DISABLED: "disabled",

  ACCESS_REQUIRED: "access-required",

  UNAVAILABLE: "unavailable",

  READY: "ready",
});

const TYPES = PROJECT_EMPTY_STATE_TYPES;

export const PROJECT_EMPTY_STATE_DEFAULTS = Object.freeze({
  state: TYPES.UNAVAILABLE,

  variant: "standard",

  minimumHeight: 320,

  compactMinimumHeight: 220,

  showIllustration: true,

  showActions: true,

  showContextIndicators: true,

  showCreateAction: true,

  showRefreshAction: true,

  skeletonCount: 3,
});

const DEFAULTS = PROJECT_EMPTY_STATE_DEFAULTS;

export const PROJECT_EMPTY_STATE_POLICY = Object.freeze({
  presentationOnly: true,

  controlledState: true,

  confirmedEmptyResultRequired: true,

  independentRepositoryCalls: false,

  independentQueryState: false,

  independentFiltering: false,

  independentPermissionEvaluation: false,

  exposeRawErrors: false,

  exposeRestrictedProjectInformation: false,

  repositoryMode: "read-only",

  createProjectSupported: false,

  mutationExecutionEnabled: false,

  automaticSourceFallback: false,

  centralizedTheme: true,

  missingContractsFailClosed: true,
});

/* =========================================================
 * 2. Existing source modules
 *
 * ProjectList, ProjectGrid and ProjectTable are not
 * imported here to avoid circular dependencies when
 * they subsequently consume ProjectEmptyState.
 *
 * State strings match the previously delivered
 * ProjectList.jsx presentation contract.
 * ======================================================= */

const SOURCE_MODULES = Object.freeze({
  emptyState: SharedEmptyState,

  errorState: SharedErrorState,

  loadingSkeleton: SharedLoadingSkeleton,

  constants: ProjectConstants,

  config: ProjectConfig,

  utils: ProjectUtils,

  permissions: ProjectPermissions,

  hooks: ProjectHooks,
});

export function getProjectEmptyStateSourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 3. Contextual presentation definitions
 *
 * These definitions contain presentation copy only.
 * They do not define project lifecycle business rules.
 * ======================================================= */

export const PROJECT_EMPTY_STATE_PRESENTATIONS = Object.freeze({
  [TYPES.NO_PROJECTS]: Object.freeze({
    title: "No jewellery projects yet",

    description:
      "There are no projects available in your current project collection.",

    icon: FolderOutlinedIcon,

    tone: "primary",

    illustration: "jewellery",

    role: "status",
  }),

  [TYPES.NO_SEARCH_RESULTS]: Object.freeze({
    title: "No matching projects",

    description:
      "No projects match your current search. Try a different keyword or reset your search.",

    icon: SearchOffRoundedIcon,

    tone: "primary",

    illustration: "search",

    role: "status",
  }),

  [TYPES.NO_FILTERED_RESULTS]: Object.freeze({
    title: "No projects match your filters",

    description:
      "Try adjusting or clearing your filters to discover more jewellery projects.",

    icon: FilterAltOffOutlinedIcon,

    tone: "primary",

    illustration: "filter",

    role: "status",
  }),

  [TYPES.LOADING]: Object.freeze({
    title: "Loading jewellery projects",

    description: "Please wait while your project information is being loaded.",

    icon: DiamondOutlinedIcon,

    tone: "primary",

    illustration: "jewellery",

    role: "status",
  }),

  [TYPES.REFRESHING]: Object.freeze({
    title: "Refreshing projects",

    description: "Checking for the latest available project information.",

    icon: RefreshRoundedIcon,

    tone: "primary",

    illustration: "jewellery",

    role: "status",
  }),

  [TYPES.ERROR]: Object.freeze({
    title: "Unable to load projects",

    description:
      "Something went wrong while loading projects. Please try again.",

    icon: ErrorOutlineRoundedIcon,

    tone: "error",

    illustration: "error",

    role: "alert",
  }),

  [TYPES.CANCELLED]: Object.freeze({
    title: "Project request cancelled",

    description:
      "The previous request was cancelled. Refresh to request the available projects again.",

    icon: CancelOutlinedIcon,

    tone: "warning",

    illustration: "status",

    role: "status",
  }),

  [TYPES.DISABLED]: Object.freeze({
    title: "Project management disabled",

    description:
      "Project management is not currently enabled in this application configuration.",

    icon: BlockOutlinedIcon,

    tone: "default",

    illustration: "status",

    role: "status",
  }),

  [TYPES.ACCESS_REQUIRED]: Object.freeze({
    title: "Project access required",

    description:
      "A valid authorized project session is required before project information can be displayed.",

    icon: LockOutlinedIcon,

    tone: "warning",

    illustration: "locked",

    role: "status",
  }),

  [TYPES.UNAVAILABLE]: Object.freeze({
    title: "Projects currently unavailable",

    description:
      "The required project data source or integration is not available. Please try again when the connection is restored.",

    icon: CloudOffOutlinedIcon,

    tone: "default",

    illustration: "status",

    role: "status",
  }),
});

/* =========================================================
 * 4. Presentation helpers
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isCallback(value) {
  return typeof value === "function";
}

function normalizeSx(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function normalizePositiveInteger(value, fallback, maximum) {
  if (!Number.isSafeInteger(value) || value <= 0) {
    return fallback;
  }

  return Math.min(value, maximum);
}

export function normalizeProjectEmptyStateVariant(variant) {
  return variant === "compact" ? "compact" : "standard";
}

function isEmptyPresentation(type) {
  return [
    TYPES.NO_PROJECTS,

    TYPES.NO_SEARCH_RESULTS,

    TYPES.NO_FILTERED_RESULTS,
  ].includes(type);
}

function isRestrictedPresentation(type) {
  return [
    TYPES.ACCESS_REQUIRED,

    TYPES.DISABLED,

    TYPES.UNAVAILABLE,

    TYPES.ERROR,

    TYPES.CANCELLED,
  ].includes(type);
}

/* =========================================================
 * 5. Confirmed empty result
 *
 * An empty records array alone is insufficient.
 *
 * The parent must supply a confirmed successful query
 * result and its existing repository pagination metadata.
 *
 * No repository data is fetched or inspected here.
 *
 * Current implementation accepts only read-only mock
 * query results, matching the existing repository policy.
 * ======================================================= */

export function isConfirmedProjectEmptyResult({
  queryResult = null,

  total = null,

  resultConfirmed = false,
} = {}) {
  if (resultConfirmed !== true || !isRecord(queryResult)) {
    return false;
  }

  if (
    queryResult.isAccessRequired === true ||
    queryResult.isUnavailable === true ||
    queryResult.isError === true ||
    queryResult.isCancelled === true ||
    queryResult.isLoading === true ||
    queryResult.isFetching === true ||
    queryResult.isRefreshing === true ||
    queryResult.enabled === false
  ) {
    return false;
  }

  if (!["ready", "empty"].includes(queryResult.state)) {
    return false;
  }

  return (
    queryResult.isSuccess === true &&
    queryResult.hasData === true &&
    queryResult.source === "mock" &&
    queryResult.isMock === true &&
    queryResult.isReadOnly === true &&
    Number.isSafeInteger(total) &&
    total === 0
  );
}

/* =========================================================
 * 6. Controlled presentation state resolution
 *
 * Expected parent state values:
 *
 * disabled
 * access-required
 * unavailable
 * loading
 * refreshing
 * ready
 * empty
 * error
 * cancelled
 *
 * Search and filter activity are supplied by the parent.
 * This component does not inspect or modify query values.
 * ======================================================= */

export function resolveProjectEmptyState({
  state = TYPES.UNAVAILABLE,

  queryResult = null,

  total = null,

  resultConfirmed = false,

  hasActiveSearch = false,

  hasActiveFilters = false,

  queryContextConfirmed = false,

  enabled = true,
} = {}) {
  /*
   * Restricted states always take precedence over
   * empty-result presentation.
   */

  if (!enabled) {
    return TYPES.DISABLED;
  }

  if (
    state === TYPES.ACCESS_REQUIRED ||
    queryResult?.isAccessRequired === true ||
    queryResult?.state === TYPES.ACCESS_REQUIRED
  ) {
    return TYPES.ACCESS_REQUIRED;
  }

  if (
    state === TYPES.DISABLED ||
    queryResult?.enabled === false ||
    queryResult?.state === TYPES.DISABLED
  ) {
    return TYPES.DISABLED;
  }

  if (
    state === TYPES.UNAVAILABLE ||
    queryResult?.isUnavailable === true ||
    queryResult?.state === TYPES.UNAVAILABLE
  ) {
    return TYPES.UNAVAILABLE;
  }

  if (
    state === TYPES.ERROR ||
    queryResult?.isError === true ||
    queryResult?.state === TYPES.ERROR
  ) {
    return TYPES.ERROR;
  }

  if (
    state === TYPES.CANCELLED ||
    queryResult?.isCancelled === true ||
    queryResult?.state === TYPES.CANCELLED
  ) {
    return TYPES.CANCELLED;
  }

  if (
    state === TYPES.LOADING ||
    queryResult?.isLoading === true ||
    queryResult?.state === TYPES.LOADING
  ) {
    return TYPES.LOADING;
  }

  if (
    state === TYPES.REFRESHING ||
    queryResult?.isRefreshing === true ||
    queryResult?.state === TYPES.REFRESHING
  ) {
    return TYPES.REFRESHING;
  }

  if (queryResult?.isFetching === true) {
    return queryResult.hasData === true ? TYPES.REFRESHING : TYPES.LOADING;
  }

  if (
    state === TYPES.READY &&
    Number.isSafeInteger(total) &&
    total > 0 &&
    queryResult?.isSuccess === true &&
    queryResult?.hasData === true &&
    queryResult?.source === "mock" &&
    queryResult?.isMock === true &&
    queryResult?.isReadOnly === true
  ) {
    return TYPES.READY;
  }

  const emptyStateRequested =
    state === "empty" || state === TYPES.READY || isEmptyPresentation(state);

  if (!emptyStateRequested) {
    return TYPES.UNAVAILABLE;
  }

  const confirmed = isConfirmedProjectEmptyResult({
    queryResult,

    total,

    resultConfirmed,
  });

  if (
    !confirmed ||
    queryContextConfirmed !== true ||
    typeof hasActiveSearch !== "boolean" ||
    typeof hasActiveFilters !== "boolean"
  ) {
    return TYPES.UNAVAILABLE;
  }

  /*
   * When search and filters are both active, show the
   * filtered-result state and offer both reset actions.
   */

  if (hasActiveFilters) {
    return TYPES.NO_FILTERED_RESULTS;
  }

  if (hasActiveSearch) {
    return TYPES.NO_SEARCH_RESULTS;
  }

  return TYPES.NO_PROJECTS;
}

/* =========================================================
 * 7. Presentation model
 *
 * Raw backend errors, project names, identifiers and
 * search keywords are deliberately excluded.
 * ======================================================= */

export function resolveProjectEmptyStatePresentation(type) {
  if (type === TYPES.READY) {
    return null;
  }

  const presentation =
    PROJECT_EMPTY_STATE_PRESENTATIONS[type] ??
    PROJECT_EMPTY_STATE_PRESENTATIONS[TYPES.UNAVAILABLE];

  return Object.freeze({
    ...presentation,

    type: PROJECT_EMPTY_STATE_PRESENTATIONS[type] ? type : TYPES.UNAVAILABLE,

    isEmpty: isEmptyPresentation(type),

    isRestricted: isRestrictedPresentation(type),

    isBusy: type === TYPES.LOADING || type === TYPES.REFRESHING,
  });
}

/* =========================================================
 * 8. Controlled action definitions
 *
 * No permissions are evaluated locally.
 *
 * Project creation is explicitly unsupported by the
 * existing read-only repository.
 *
 * A parent permission decision cannot override this
 * implementation restriction.
 * ======================================================= */

export const PROJECT_EMPTY_STATE_ACTIONS = Object.freeze({
  CREATE: "create-project",

  RESET_SEARCH: "reset-search",

  CLEAR_FILTERS: "clear-filters",

  REFRESH: "refresh",

  RETRY: "retry",
});

const ACTIONS = PROJECT_EMPTY_STATE_ACTIONS;

export function resolveProjectEmptyStateActions({
  type,

  hasActiveSearch = false,

  hasActiveFilters = false,

  onResetSearch = null,

  onClearFilters = null,

  onRefresh = null,

  onRetry = null,

  createDecision = null,

  disabled = false,

  busy = false,

  showCreateAction = true,

  showRefreshAction = true,
} = {}) {
  const actions = [];

  const controlsDisabled =
    disabled || busy || type === TYPES.LOADING || type === TYPES.REFRESHING;

  if (
    type === TYPES.ACCESS_REQUIRED ||
    type === TYPES.DISABLED ||
    type === TYPES.READY ||
    type === TYPES.LOADING ||
    type === TYPES.REFRESHING
  ) {
    return Object.freeze([]);
  }

  if (
    type === TYPES.NO_PROJECTS &&
    showCreateAction &&
    createDecision?.visible === true &&
    createDecision?.decisionVerified === true &&
    createDecision?.permissionGranted === true
  ) {
    actions.push({
      id: ACTIONS.CREATE,

      label: "Create project",

      icon: AddRoundedIcon,

      variant: "contained",

      enabled: false,

      callback: null,

      disabledReason:
        "Project creation is unavailable in the current read-only repository.",
    });
  }

  if (
    isEmptyPresentation(type) &&
    hasActiveSearch === true &&
    isCallback(onResetSearch)
  ) {
    actions.push({
      id: ACTIONS.RESET_SEARCH,

      label: "Reset search",

      icon: SearchOffRoundedIcon,

      variant: "outlined",

      enabled: !controlsDisabled,

      callback: onResetSearch,

      disabledReason: null,
    });
  }

  if (
    isEmptyPresentation(type) &&
    hasActiveFilters === true &&
    isCallback(onClearFilters)
  ) {
    actions.push({
      id: ACTIONS.CLEAR_FILTERS,

      label: "Clear filters",

      icon: FilterAltOffOutlinedIcon,

      variant: "contained",

      enabled: !controlsDisabled,

      callback: onClearFilters,

      disabledReason: null,
    });
  }

  if (
    type === TYPES.ERROR ||
    type === TYPES.CANCELLED ||
    type === TYPES.UNAVAILABLE
  ) {
    const retryCallback = isCallback(onRetry) ? onRetry : onRefresh;

    if (showRefreshAction && isCallback(retryCallback)) {
      actions.push({
        id: ACTIONS.RETRY,

        label: "Try again",

        icon: RefreshRoundedIcon,

        variant: "contained",

        enabled: !controlsDisabled,

        callback: retryCallback,

        disabledReason: null,
      });
    }
  } else if (
    isEmptyPresentation(type) &&
    showRefreshAction &&
    isCallback(onRefresh)
  ) {
    actions.push({
      id: ACTIONS.REFRESH,

      label: "Refresh projects",

      icon: RefreshRoundedIcon,

      variant: "outlined",

      enabled: !controlsDisabled,

      callback: onRefresh,

      disabledReason: null,
    });
  }

  return Object.freeze(actions.map((action) => Object.freeze(action)));
}

/* =========================================================
 * 9. Theme-aware presentation styles
 * ======================================================= */

export function resolveProjectEmptyStateTone(theme, tone) {
  const palette = theme.palette;

  const color =
    tone === "default"
      ? palette.text.secondary
      : (palette[tone]?.main ?? palette.primary.main);

  return {
    foreground: color,

    background: alpha(
      color,

      palette.mode === "dark" ? 0.12 : 0.07,
    ),

    border: alpha(
      color,

      palette.mode === "dark" ? 0.24 : 0.15,
    ),
  };
}

export function createProjectEmptyStateStyles({
  variant = DEFAULTS.variant,

  minimumHeight = null,

  tone = "primary",
} = {}) {
  const compact = normalizeProjectEmptyStateVariant(variant) === "compact";

  const height = normalizePositiveInteger(
    minimumHeight,

    compact ? DEFAULTS.compactMinimumHeight : DEFAULTS.minimumHeight,

    1200,
  );

  return (theme) => {
    const colors = resolveProjectEmptyStateTone(theme, tone);

    return {
      width: "100%",

      minWidth: 0,

      minHeight: height,

      p: {
        xs: compact ? 2 : 3,

        sm: compact ? 3 : 5,
      },

      display: "flex",

      alignItems: "center",

      justifyContent: "center",

      textAlign: "center",

      borderRadius: 3,

      backgroundColor: theme.palette.background.paper,

      borderColor: theme.palette.divider,

      "& .JewelCAD-empty-state-illustration": {
        color: colors.foreground,

        backgroundColor: colors.background,

        borderColor: colors.border,
      },

      "& :focus-visible": {
        outline: `2px solid ${theme.palette.primary.main}`,

        outlineOffset: 3,
      },

      "@media (prefers-reduced-motion: reduce)": {
        scrollBehavior: "auto",

        "& *, & *::before, & *::after": {
          animationDuration: "0.01ms",

          animationIterationCount: 1,

          transitionDuration: "0.01ms",
        },
      },
    };
  };
}

/* =========================================================
 * 10. Decorative jewellery presentation
 *
 * Existing Material UI jewellery and state icons are
 * reused instead of recreating project preview artwork.
 *
 * An optional verified illustration renderer may reuse
 * the application's existing decorative illustrations.
 *
 * No project geometry is generated.
 * ======================================================= */

export const ProjectEmptyStateIllustration = memo(
  function ProjectEmptyStateIllustration({
    presentation,

    variant = DEFAULTS.variant,

    renderIllustration = null,
  }) {
    const compact = variant === "compact";

    const Icon = presentation?.icon ?? DiamondOutlinedIcon;

    if (isCallback(renderIllustration)) {
      return (
        <Box aria-hidden="true">
          {renderIllustration({
            illustration: presentation?.illustration,

            type: presentation?.type,

            compact,

            decorative: true,

            sourceModules: SOURCE_MODULES,
          })}
        </Box>
      );
    }

    return (
      <Box
        aria-hidden="true"
        sx={{
          position: "relative",

          display: "grid",

          placeItems: "center",

          width: compact ? 88 : 136,

          height: compact ? 88 : 136,

          flexShrink: 0,
        }}
      >
        <Box
          className="JewelCAD-empty-state-illustration"
          sx={{
            position: "absolute",

            inset: 0,

            borderRadius: "50%",

            border: "1px dashed",

            opacity: 0.65,
          }}
        />

        <Box
          className="JewelCAD-empty-state-illustration"
          sx={{
            width: compact ? 64 : 100,

            height: compact ? 64 : 100,

            display: "grid",

            placeItems: "center",

            borderRadius: 4,

            border: "1px solid",
          }}
        >
          <Icon
            sx={{
              fontSize: compact ? 34 : 48,
            }}
          />
        </Box>

        {presentation?.isEmpty && (
          <Box
            sx={{
              position: "absolute",

              right: 0,

              bottom: 2,

              width: compact ? 30 : 40,

              height: compact ? 30 : 40,

              display: "grid",

              placeItems: "center",

              borderRadius: 2,

              backgroundColor: "background.paper",

              border: "1px solid",

              borderColor: "divider",

              color: "primary.main",

              boxShadow: 1,
            }}
          >
            <DiamondOutlinedIcon fontSize={compact ? "small" : "medium"} />
          </Box>
        )}
      </Box>
    );
  },
);

/* =========================================================
 * 11. Read-only and mock indicators
 *
 * Indicators are shown only for confirmed empty results.
 *
 * Restricted states never expose data-source details.
 * ======================================================= */

export const ProjectEmptyStateIndicators = memo(
  function ProjectEmptyStateIndicators({
    type,

    queryResult,
  }) {
    if (!isEmptyPresentation(type)) {
      return null;
    }

    const isMock =
      queryResult?.source === "mock" && queryResult?.isMock === true;

    const readOnly = queryResult?.isReadOnly === true;

    if (!isMock && !readOnly) {
      return null;
    }

    return (
      <Stack
        direction="row"
        justifyContent="center"
        alignItems="center"
        flexWrap="wrap"
        useFlexGap
        gap={1}
      >
        {readOnly && (
          <Chip
            size="small"
            variant="outlined"
            icon={<LockOutlinedIcon />}
            label="Read-only"
          />
        )}

        {isMock && (
          <Chip
            size="small"
            variant="outlined"
            color="info"
            icon={<ScienceOutlinedIcon />}
            label="Mock data"
          />
        )}
      </Stack>
    );
  },
);

/* =========================================================
 * 12. Loading skeleton
 *
 * Shared LoadingSkeleton is reused through a verified
 * renderer when supplied.
 *
 * Native Material UI Skeleton is the fallback.
 * ======================================================= */

export const ProjectEmptyStateSkeleton = memo(
  function ProjectEmptyStateSkeleton({
    variant = DEFAULTS.variant,

    count = DEFAULTS.skeletonCount,

    renderLoadingSkeleton = null,
  }) {
    const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

    const compact = variant === "compact";

    const skeletonCount = normalizePositiveInteger(
      count,

      DEFAULTS.skeletonCount,

      8,
    );

    const animation = reducedMotion ? false : "wave";

    if (isCallback(renderLoadingSkeleton)) {
      return renderLoadingSkeleton({
        component: SharedLoadingSkeleton.default ?? null,

        count: skeletonCount,

        compact,

        reducedMotion,

        sourceModules: SOURCE_MODULES,
      });
    }

    return (
      <Stack
        spacing={2}
        alignItems="center"
        aria-hidden="true"
        sx={{
          width: "100%",

          maxWidth: 480,
        }}
      >
        <Skeleton
          variant="circular"
          width={compact ? 56 : 88}
          height={compact ? 56 : 88}
          animation={animation}
        />

        <Skeleton
          variant="text"
          width="64%"
          height={32}
          animation={animation}
        />

        {Array.from(
          { length: skeletonCount },

          (_, index) => (
            <Skeleton
              key={`project-empty-skeleton-${index}`}
              variant="text"
              width={index % 2 === 0 ? "90%" : "72%"}
              height={22}
              animation={animation}
            />
          ),
        )}

        <Skeleton
          variant="rounded"
          width={136}
          height={40}
          animation={animation}
        />
      </Stack>
    );
  },
);

/* =========================================================
 * 13. Controlled action buttons
 * ======================================================= */

export const ProjectEmptyStateActionButtons = memo(
  function ProjectEmptyStateActionButtons({
    actions = [],

    pendingAction = null,

    disabled = false,

    onAction = null,
  }) {
    const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

    if (!Array.isArray(actions) || actions.length === 0) {
      return null;
    }

    const disabledReasons = actions
      .filter((action) => action.enabled !== true && action.disabledReason)
      .map((action) => action.disabledReason);

    return (
      <Stack spacing={1.25} alignItems="center" sx={{ width: "100%" }}>
        <Stack
          direction={{
            xs: "column",

            sm: "row",
          }}
          justifyContent="center"
          alignItems={{
            xs: "stretch",

            sm: "center",
          }}
          flexWrap="wrap"
          useFlexGap
          gap={1.25}
          sx={{
            width: {
              xs: "100%",

              sm: "auto",
            },
          }}
        >
          {actions.map((action) => {
            const Icon = action.icon;

            const pending = pendingAction === action.id;

            return (
              <Button
                key={action.id}
                variant={action.variant}
                disabled={
                  disabled ||
                  pendingAction !== null ||
                  action.enabled !== true ||
                  !isCallback(onAction)
                }
                onClick={() => onAction?.(action.id)}
                startIcon={
                  pending && !reducedMotion ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <Icon fontSize="small" />
                  )
                }
                sx={{
                  minHeight: 44,

                  px: 2.5,

                  whiteSpace: "normal",
                }}
              >
                {pending ? "Please wait..." : action.label}
              </Button>
            );
          })}
        </Stack>

        {disabledReasons.map((reason, index) => (
          <Typography
            key={`disabled-reason-${index}`}
            variant="caption"
            color="text.secondary"
            sx={{
              maxWidth: 420,
            }}
          >
            {reason}
          </Typography>
        ))}
      </Stack>
    );
  },
);

/* =========================================================
 * 14. Shared component renderer selection
 *
 * Shared components have not been locally inspected.
 *
 * Do not guess their props. The parent must supply
 * verified renderers using the provided context.
 * ======================================================= */

function resolveSharedRenderer({
  type,

  renderEmptyState,

  renderErrorState,
}) {
  if (type === TYPES.ERROR && isCallback(renderErrorState)) {
    return {
      component: SharedErrorState.default ?? null,

      renderer: renderErrorState,
    };
  }

  if (isEmptyPresentation(type) && isCallback(renderEmptyState)) {
    return {
      component: SharedEmptyState.default ?? null,

      renderer: renderEmptyState,
    };
  }

  return null;
}

/* =========================================================
 * 15. Main ProjectEmptyState component
 *
 * Controlled props:
 *
 * state:
 *   Existing ProjectList presentation state.
 *
 * queryResult:
 *   Existing authorized project query result.
 *
 * total:
 *   Existing repository pagination total.
 *
 * resultConfirmed:
 *   Parent confirmation that the result belongs to
 *   the current completed query.
 *
 * queryContextConfirmed:
 *   Parent confirmation that search/filter activity
 *   reflects the current query.
 *
 * hasActiveSearch / hasActiveFilters:
 *   Existing controller-derived presentation flags.
 *
 * createDecision:
 *   Existing centralized permission decision.
 *   Creation remains disabled regardless of permission.
 *
 * onResetSearch / onClearFilters:
 *   Existing centralized controller callbacks.
 *
 * onRefresh / onRetry:
 *   Existing query lifecycle callbacks.
 *
 * No query hook or repository call is initiated.
 * ======================================================= */

const ProjectEmptyState = memo(function ProjectEmptyState({
  state = DEFAULTS.state,

  queryResult = null,

  total = null,

  resultConfirmed = false,

  queryContextConfirmed = false,

  hasActiveSearch = false,

  hasActiveFilters = false,

  createDecision = null,

  enabled = true,

  disabled = false,

  variant = DEFAULTS.variant,

  minimumHeight = null,

  skeletonCount = DEFAULTS.skeletonCount,

  showIllustration = DEFAULTS.showIllustration,

  showActions = DEFAULTS.showActions,

  showContextIndicators = DEFAULTS.showContextIndicators,

  showCreateAction = DEFAULTS.showCreateAction,

  showRefreshAction = DEFAULTS.showRefreshAction,

  onResetSearch = null,

  onClearFilters = null,

  onRefresh = null,

  onRetry = null,

  onActionError = null,

  renderEmptyState = null,

  renderErrorState = null,

  renderLoadingSkeleton = null,

  renderIllustration = null,

  sx,
}) {
  const titleId = useId();

  const descriptionId = useId();

  const actionLock = useRef(false);

  const [pendingAction, setPendingAction] = useState(null);

  const [actionFailed, setActionFailed] = useState(false);

  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const resolvedVariant = normalizeProjectEmptyStateVariant(variant);

  const compact = resolvedVariant === "compact";

  const type = resolveProjectEmptyState({
    state,

    queryResult,

    total,

    resultConfirmed,

    queryContextConfirmed,

    hasActiveSearch,

    hasActiveFilters,

    enabled,
  });

  const presentation = resolveProjectEmptyStatePresentation(type);

  const actions = resolveProjectEmptyStateActions({
    type,

    hasActiveSearch,

    hasActiveFilters,

    createDecision,

    onResetSearch,

    onClearFilters,

    onRefresh,

    onRetry,

    disabled,

    busy: pendingAction !== null,

    showCreateAction,

    showRefreshAction,
  });

  const styles = createProjectEmptyStateStyles({
    variant: resolvedVariant,

    minimumHeight,

    tone: presentation?.tone ?? "default",
  });

  /*
   * A populated ready state requires no empty-state UI.
   */

  if (type === TYPES.READY || !presentation) {
    return null;
  }

  async function handleAction(actionId) {
    if (
      disabled ||
      actionLock.current ||
      presentation.isBusy ||
      type === TYPES.ACCESS_REQUIRED ||
      type === TYPES.DISABLED ||
      actionId === ACTIONS.CREATE
    ) {
      return false;
    }

    const action = actions.find((item) => item.id === actionId);

    if (!action || action.enabled !== true || !isCallback(action.callback)) {
      return false;
    }

    actionLock.current = true;

    setPendingAction(actionId);

    setActionFailed(false);

    try {
      const result = await action.callback();

      /*
       * Refresh and retry use the existing explicit
       * success-result convention.
       *
       * Search/filter callbacks may return void
       * because they update controlled UI state.
       */

      const requiresSuccessResult =
        actionId === ACTIONS.REFRESH || actionId === ACTIONS.RETRY;

      const failed = requiresSuccessResult
        ? result !== true && result?.success !== true
        : result === false || result?.success === false;

      if (failed) {
        throw new Error("Project action failed.");
      }

      return true;
    } catch {
      setActionFailed(true);

      if (isCallback(onActionError)) {
        try {
          await onActionError({
            actionId,

            message: "Unable to complete the requested project action.",
          });
        } catch {
          // Error observers must not interrupt the UI.
        }
      }

      return false;
    } finally {
      // eslint-disable-next-line require-atomic-updates
      actionLock.current = false;

      setPendingAction(null);
    }
  }

  const actionButtons = showActions ? (
    <ProjectEmptyStateActionButtons
      actions={actions}
      pendingAction={pendingAction}
      disabled={disabled}
      onAction={handleAction}
    />
  ) : null;

  const illustration = showIllustration ? (
    <ProjectEmptyStateIllustration
      presentation={presentation}
      variant={resolvedVariant}
      renderIllustration={renderIllustration}
    />
  ) : null;

  const indicators =
    showContextIndicators && presentation.isEmpty ? (
      <ProjectEmptyStateIndicators type={type} queryResult={queryResult} />
    ) : null;

  const actionFeedback =
    actionFailed &&
    type !== TYPES.ACCESS_REQUIRED &&
    type !== TYPES.DISABLED ? (
      <Alert
        severity="error"
        variant="outlined"
        onClose={() => setActionFailed(false)}
        sx={{
          width: "100%",

          maxWidth: 460,

          textAlign: "left",
        }}
      >
        Unable to complete the requested action. Please try again.
      </Alert>
    ) : null;

  const sharedRenderer = resolveSharedRenderer({
    type,

    renderEmptyState,

    renderErrorState,
  });

  const busy = presentation.isBusy || pendingAction !== null;

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-busy={busy}
      data-project-empty-state={PROJECT_EMPTY_STATE_ID}
      data-project-empty-state-type={type}
      sx={[styles, ...normalizeSx(sx)]}
    >
      <Stack
        spacing={compact ? 1.75 : 2.5}
        alignItems="center"
        sx={{
          width: "100%",

          maxWidth: 560,

          minWidth: 0,
        }}
      >
        {type === TYPES.LOADING ? (
          <>
            <ProjectEmptyStateSkeleton
              variant={resolvedVariant}
              count={skeletonCount}
              renderLoadingSkeleton={renderLoadingSkeleton}
            />

            <Box role="status">
              <Typography
                id={titleId}
                component="h2"
                variant="subtitle1"
                fontWeight={600}
              >
                {presentation.title}
              </Typography>

              <Typography
                id={descriptionId}
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                {presentation.description}
              </Typography>
            </Box>
          </>
        ) : type === TYPES.REFRESHING ? (
          <>
            {illustration}

            <Box role="status">
              <Typography
                id={titleId}
                component="h2"
                variant="h6"
                fontWeight={600}
              >
                {presentation.title}
              </Typography>

              <Typography
                id={descriptionId}
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                {presentation.description}
              </Typography>
            </Box>

            <LinearProgress
              aria-label="Refreshing projects"
              variant="indeterminate"
              sx={{
                width: "100%",

                maxWidth: 260,

                borderRadius: 2,

                ...(reducedMotion
                  ? {
                      "& .MuiLinearProgress-bar": {
                        animation: "none",
                      },
                    }
                  : {}),
              }}
            />
          </>
        ) : sharedRenderer ? (
          <>
            {/*
                Verified shared renderer receives only
                sanitized presentation information.

                Raw records, errors, permissions and
                repository responses are not forwarded.
              */}

            {sharedRenderer.renderer({
              component: sharedRenderer.component,

              type,

              title: presentation.title,

              description: presentation.description,

              titleId,

              descriptionId,

              role: presentation.role,

              compact,

              illustration,

              actions: actionButtons,

              indicators,

              disabled,

              busy,

              reducedMotion,
            })}

            {actionFeedback}
          </>
        ) : (
          <>
            {illustration}

            <Box
              role={presentation.role}
              sx={{
                width: "100%",

                minWidth: 0,
              }}
            >
              <Typography
                id={titleId}
                component="h2"
                variant={compact ? "h6" : "h5"}
                fontWeight={700}
                sx={{
                  overflowWrap: "anywhere",
                }}
              >
                {presentation.title}
              </Typography>

              <Typography
                id={descriptionId}
                variant="body2"
                color="text.secondary"
                sx={{
                  mt: 1,

                  lineHeight: 1.7,

                  maxWidth: 460,

                  mx: "auto",
                }}
              >
                {presentation.description}
              </Typography>
            </Box>

            {indicators}

            {actionFeedback}

            {actionButtons}
          </>
        )}
      </Stack>
    </Paper>
  );
});

ProjectEmptyState.displayName = "ProjectEmptyState";

/* =========================================================
 * 16. Compact presentation
 *
 * Reuses the same component and state resolution.
 * ======================================================= */

export const CompactProjectEmptyState = memo(
  function CompactProjectEmptyState(props) {
    return <ProjectEmptyState {...props} variant="compact" />;
  },
);

/* =========================================================
 * 17. Source contract diagnostics
 *
 * Export availability does not prove compatibility.
 * ======================================================= */

export function inspectProjectEmptyStateSourceContracts() {
  return Object.freeze({
    sharedEmptyStateAvailable: Boolean(SharedEmptyState.default),

    sharedErrorStateAvailable: Boolean(SharedErrorState.default),

    sharedLoadingSkeletonAvailable: Boolean(SharedLoadingSkeleton.default),

    projectConstantsAvailable: Object.keys(ProjectConstants).length > 0,

    projectConfigurationAvailable: Object.keys(ProjectConfig).length > 0,

    projectUtilitiesAvailable: Object.keys(ProjectUtils).length > 0,

    projectPermissionsAvailable: Object.keys(ProjectPermissions).length > 0,

    projectListControllerAvailable: isCallback(
      ProjectHooks.useProjectListController,
    ),

    projectQueryControllerAvailable: isCallback(
      ProjectHooks.useProjectQueryController,
    ),

    localSourceContractsVerified: false,

    projectListIntegrationVerified: false,

    projectGridIntegrationVerified: false,

    projectTableIntegrationVerified: false,
  });
}

/* =========================================================
 * 18. Integration blockers
 * ======================================================= */

export const PROJECT_EMPTY_STATE_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "shared-empty-state-contract",

    path: "web/src/components/common/EmptyState.jsx",

    severity: "verification",

    message:
      "Verify the actual shared EmptyState props before configuring its renderer.",
  }),

  Object.freeze({
    id: "shared-error-state-contract",

    path: "web/src/components/common/ErrorState.jsx",

    severity: "verification",

    message:
      "Verify the actual shared ErrorState props and accessibility contract.",
  }),

  Object.freeze({
    id: "shared-loading-contract",

    path: "web/src/components/common/LoadingSkeleton.jsx",

    severity: "verification",

    message:
      "Verify the actual LoadingSkeleton props before enabling shared skeleton rendering.",
  }),

  Object.freeze({
    id: "project-list-state-integration",

    path: "web/src/features/projects/components/ProjectList.jsx",

    severity: "blocking",

    message:
      "Connect the existing authorized query result, confirmed total and query-context flags.",
  }),

  Object.freeze({
    id: "project-grid-state-integration",

    path: "web/src/features/projects/components/ProjectGrid.jsx",

    severity: "blocking",

    message:
      "Connect the project empty-state presentation through the existing grid state renderer.",
  }),

  Object.freeze({
    id: "project-table-state-integration",

    path: "web/src/features/projects/components/ProjectTable.jsx",

    severity: "blocking",

    message:
      "Verify the existing ProjectTableState renderer contract and supply the required controlled context.",
  }),

  Object.freeze({
    id: "query-context-mapping",

    path: "web/src/features/projects/hooks/useProjects.js",

    severity: "blocking",

    message:
      "Verify that search and filter activity belongs to the current completed query.",
  }),

  Object.freeze({
    id: "project-creation-unavailable",

    path: "web/src/features/projects/services/projectService.js",

    severity: "blocking",

    message:
      "Project creation remains unsupported by the read-only repository.",
  }),

  Object.freeze({
    id: "trusted-session",

    path: "web/src/features/projects/hooks/useProjects.js",

    severity: "blocking",

    message:
      "Trusted session and repository authorization integration remain unverified.",
  }),

  Object.freeze({
    id: "project-schema",

    path: "web/src/schemas/project.schema.js",

    severity: "deferred",

    message: "Step 3.1.3 remains deferred.",
  }),

  Object.freeze({
    id: "runtime-verification",

    path: null,

    severity: "verification",

    message:
      "Local source inspection, lint, production build and mounted accessibility verification remain pending.",
  }),
]);

/* =========================================================
 * 19. Integration diagnostics
 * ======================================================= */

export function getProjectEmptyStateDiagnostics({
  state = DEFAULTS.state,

  queryResult = null,

  total = null,

  resultConfirmed = false,

  queryContextConfirmed = false,

  hasActiveSearch = false,

  hasActiveFilters = false,

  enabled = true,

  createDecision = null,

  onResetSearch = null,

  onClearFilters = null,

  onRefresh = null,

  onRetry = null,

  renderEmptyState = null,

  renderErrorState = null,

  renderLoadingSkeleton = null,

  renderIllustration = null,
} = {}) {
  const type = resolveProjectEmptyState({
    state,

    queryResult,

    total,

    resultConfirmed,

    queryContextConfirmed,

    hasActiveSearch,

    hasActiveFilters,

    enabled,
  });

  const actions = resolveProjectEmptyStateActions({
    type,

    createDecision,

    hasActiveSearch,

    hasActiveFilters,

    onResetSearch,

    onClearFilters,

    onRefresh,

    onRetry,
  });

  return Object.freeze({
    id: PROJECT_EMPTY_STATE_ID,

    version: PROJECT_EMPTY_STATE_VERSION,

    policy: PROJECT_EMPTY_STATE_POLICY,

    contracts: inspectProjectEmptyStateSourceContracts(),

    presentation: Object.freeze({
      type,

      confirmedEmptyResult: isEmptyPresentation(type),

      restrictedPresentation: isRestrictedPresentation(type),

      searchContextConfirmed: queryContextConfirmed === true,

      createProjectSupported: false,

      createProjectEnabled: false,

      availableActions: Object.freeze(
        actions.map((action) =>
          Object.freeze({
            id: action.id,

            enabled: action.enabled,
          }),
        ),
      ),

      sharedEmptyRendererConfigured: isCallback(renderEmptyState),

      sharedErrorRendererConfigured: isCallback(renderErrorState),

      sharedLoadingRendererConfigured: isCallback(renderLoadingSkeleton),

      illustrationRendererConfigured: isCallback(renderIllustration),

      independentRepositoryCalls: false,

      independentQueryState: false,

      independentFiltering: false,

      independentPermissionEvaluation: false,

      rawErrorsForwarded: false,

      mutationExecutionEnabled: false,
    }),

    verification: Object.freeze({
      localSourceInspected: false,

      sharedEmptyStateVerified: false,

      sharedErrorStateVerified: false,

      sharedLoadingSkeletonVerified: false,

      projectListIntegrationVerified: false,

      projectGridIntegrationVerified: false,

      projectTableIntegrationVerified: false,

      emptyResultMappingVerified: false,

      queryContextMappingVerified: false,

      trustedSessionVerified: false,

      permissionMappingVerified: false,

      keyboardNavigationVerified: false,

      screenReaderBehaviorVerified: false,

      responsiveLayoutVerified: false,

      reducedMotionVerified: false,

      lightModeVerified: false,

      darkModeVerified: false,

      productionBuildVerified: false,
    }),

    blockers: PROJECT_EMPTY_STATE_INTEGRATION_BLOCKERS,
  });
}

/* =========================================================
 * 20. Exports
 * ======================================================= */

export { ProjectEmptyState };

export default ProjectEmptyState;

/* =========================================================
 * 21. Implementation decisions and limitations
 *
 * - Actual local source contracts were unavailable.
 *
 * - Previously delivered project state strings are
 *   reused without importing ProjectList, ProjectGrid
 *   or ProjectTable to avoid circular dependencies.
 *
 * - Existing shared components require verified
 *   renderer mappings. Native MUI fallbacks are provided.
 *
 * - Confirmed empty results require a successful
 *   read-only mock query, zero repository total and
 *   explicit parent confirmation of the query context.
 *
 * - Parent confirmation flags do not establish
 *   authentication or backend authorization.
 *
 * - Unknown or incomplete query context produces
 *   an unavailable state rather than a false empty state.
 *
 * - Search and filter activity is supplied by the parent.
 *
 * - No filtering, repository access or query-state
 *   management is implemented.
 *
 * - Create Project remains disabled, even when the
 *   parent supplies an allowed permission decision.
 *
 * - Decorative illustrations reuse existing MUI icons.
 *   No project preview geometry is recreated.
 *
 * - Custom renderers must preserve accessibility,
 *   sanitized content and read-only restrictions.
 *
 * - Shared renderer exceptions require the existing
 *   application error boundary.
 *
 * - Parent components must connect this component
 *   through their existing state renderer contracts.
 *
 * - Existing ProjectList, ProjectGrid and ProjectTable
 *   files are not modified in this step.
 *
 * - Action feedback and invocation locks are scoped
 *   to the mounted component. Session-specific reset
 *   and cancellation remain the parent's responsibility.
 *
 * - No additional dependencies.
 *
 * - No backend implementation.
 *
 * - No test or spec files.
 *
 * - Step 3.1.3 remains deferred.
 *
 * - Local runtime verification remains pending.
 * ======================================================= */

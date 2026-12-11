/**
 * JewelCAD Studio
 * Phase 3 — Step 3.3.8
 * ProjectGrid.jsx
 *
 * Presentation-only responsive project grid.
 *
 * Integration limitations:
 * - Exact ProjectCard.jsx props could not be retrieved.
 * - ProjectCard integration requires a verified parent renderer.
 * - Existing ProjectTable presentation helpers are reused.
 * - Shared component runtime compatibility remains unverified.
 * - Missing integration contracts disable project rendering.
 * - No independent repository calls or query state.
 * - Existing repository remains read-only.
 * - Step 3.1.3 remains deferred.
 */

import { memo, useId, useRef, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";

import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import * as ProjectCardModule from "./ProjectCard.jsx";
import * as ProjectStatusChipModule from "./ProjectStatusChip.jsx";
import * as ProjectCategoryChipModule from "./ProjectCategoryChip.jsx";
import * as ProjectActionMenuModule from "./ProjectActionMenu.jsx";

import * as SharedLoadingSkeleton from "../../../components/common/LoadingSkeleton.jsx";
import * as SharedEmptyState from "../../../components/common/EmptyState.jsx";
import * as SharedErrorState from "../../../components/common/ErrorState.jsx";

import * as ProjectConstants from "../constants/projectConstants.js";
import * as ProjectConfig from "../config/projectConfig.js";
import * as ProjectUtils from "../utils/projectUtils.js";
import * as ProjectPermissions from "../utils/projectPermissions.js";
import * as ProjectHooks from "../hooks/useProjects.js";

import {
  PROJECT_TABLE_STATES,
  PROJECT_TABLE_DEFAULT_VISIBLE_COLUMNS,
  normalizeProjectTableRecords,
  normalizeProjectTablePagination,
  resolveProjectTableColumns,
  resolveProjectTableState,
  resolveProjectTableNavigation,
  ProjectTablePagination,
  ProjectTableState,
} from "./ProjectTable.jsx";

/* =========================================================
 * 1. Component metadata
 * ======================================================= */

export const PROJECT_GRID_VERSION = "1.0.0";

export const PROJECT_GRID_ID = "jewelcad-project-grid";

export const PROJECT_GRID_STATES = PROJECT_TABLE_STATES;

export const PROJECT_GRID_DEFAULTS = Object.freeze({
  title: "Projects",

  description: "Browse and manage your jewellery design projects.",

  skeletonCount: 6,

  showToolbar: true,

  showPagination: true,

  showRefresh: true,

  showMockIndicator: true,

  showDescription: true,

  showContextIndicators: true,

  minimumCardHeight: 340,

  spacing: 2.5,

  columns: Object.freeze({
    xs: 1,

    sm: 2,

    md: 2,

    lg: 3,

    xl: 4,
  }),
});

const DEFAULTS = PROJECT_GRID_DEFAULTS;

export const PROJECT_GRID_POLICY = Object.freeze({
  presentationOnly: true,

  controlledRecords: true,

  controlledPagination: true,

  independentRepositoryCalls: false,

  independentQueryState: false,

  independentFiltering: false,

  independentSorting: false,

  independentPagination: false,

  independentPermissionEvaluation: false,

  duplicateCardMarkup: false,

  duplicateProjectIllustrations: false,

  mutationExecutionEnabled: false,

  repositoryMode: "read-only",

  centralizedTheme: true,

  missingContractsFailClosed: true,
});

/* =========================================================
 * 2. Existing source modules
 *
 * Namespace imports do not assume unavailable named
 * exports. Export presence is not contract verification.
 * ======================================================= */

const SOURCE_MODULES = Object.freeze({
  projectCard: ProjectCardModule,

  projectStatusChip: ProjectStatusChipModule,

  projectCategoryChip: ProjectCategoryChipModule,

  projectActionMenu: ProjectActionMenuModule,

  loadingSkeleton: SharedLoadingSkeleton,

  emptyState: SharedEmptyState,

  errorState: SharedErrorState,

  constants: ProjectConstants,

  config: ProjectConfig,

  utils: ProjectUtils,

  permissions: ProjectPermissions,

  hooks: ProjectHooks,
});

export function getProjectGridSourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 3. Presentation helpers
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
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

function normalizePositiveInteger(value, fallback, maximum) {
  if (!Number.isSafeInteger(value) || value <= 0) {
    return fallback;
  }

  return Math.min(value, maximum);
}

/* =========================================================
 * 4. Responsive grid configuration
 *
 * These are layout preferences only.
 *
 * No project category, query or business configuration
 * is defined here.
 * ======================================================= */

export function normalizeProjectGridColumns(columns = DEFAULTS.columns) {
  const source = isRecord(columns) ? columns : DEFAULTS.columns;

  return Object.freeze(
    Object.fromEntries(
      Object.entries(DEFAULTS.columns).map(([breakpoint, fallback]) => [
        breakpoint,

        normalizePositiveInteger(source[breakpoint], fallback, 8),
      ]),
    ),
  );
}

export function createProjectGridStyles({
  columns = DEFAULTS.columns,

  spacing = DEFAULTS.spacing,

  minimumCardHeight = DEFAULTS.minimumCardHeight,
} = {}) {
  const resolvedColumns = normalizeProjectGridColumns(columns);

  const resolvedSpacing =
    typeof spacing === "number" && Number.isFinite(spacing) && spacing >= 0
      ? spacing
      : DEFAULTS.spacing;

  const resolvedHeight = normalizePositiveInteger(
    minimumCardHeight,
    DEFAULTS.minimumCardHeight,
    1000,
  );

  return {
    display: "grid",

    gridTemplateColumns: Object.fromEntries(
      Object.entries(resolvedColumns).map(([breakpoint, count]) => [
        breakpoint,

        `repeat(${count}, minmax(0, 1fr))`,
      ]),
    ),

    gap: resolvedSpacing,

    alignItems: "stretch",

    gridAutoRows: "1fr",

    width: "100%",

    minWidth: 0,

    "& > .JewelCAD-project-grid-item": {
      display: "flex",

      flexDirection: "column",

      minWidth: 0,

      minHeight: resolvedHeight,

      "& > *": {
        flex: 1,

        minWidth: 0,

        width: "100%",
      },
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
}

/* =========================================================
 * 5. Safe presentation callback handling
 *
 * No successful operation is simulated.
 *
 * Parent callbacks remain responsible for authorization
 * and execution semantics.
 * ======================================================= */

async function notifyProjectGridError(onActionError, message) {
  if (!hasCallback(onActionError)) {
    return;
  }

  try {
    await onActionError({
      message,
    });
  } catch {
    // Error observers must not interrupt the grid.
  }
}

async function invokeProjectGridCallback(callback, payload, onActionError) {
  if (!hasCallback(callback)) {
    return false;
  }

  try {
    const result = await callback(payload);

    if (result === false || result?.success === false) {
      await notifyProjectGridError(
        onActionError,

        "The requested project action could not be completed.",
      );

      return false;
    }

    return true;
  } catch {
    await notifyProjectGridError(
      onActionError,

      "The requested project action could not be completed.",
    );

    return false;
  }
}

/* =========================================================
 * 6. Existing ProjectTable record normalization
 *
 * The current repository page is normalized through
 * the previously delivered ProjectTable helpers.
 *
 * No records are fabricated, filtered, sorted or sliced.
 *
 * mapRecord receives the existing ProjectTable mapping
 * context and must return its normalized display model.
 * ======================================================= */

export function normalizeProjectGridRecords(records, mapRecord = null) {
  return normalizeProjectTableRecords(records, mapRecord);
}

/* =========================================================
 * 7. Controlled pagination
 *
 * Reuse the existing ProjectTable page contract.
 *
 * Pagination calculations and page correction remain
 * the responsibility of the parent list controller.
 * ======================================================= */

export function normalizeProjectGridPagination(pagination) {
  return normalizeProjectTablePagination(pagination);
}

/* =========================================================
 * 8. Card integration contract
 *
 * The exact ProjectCard.jsx props remain unavailable.
 *
 * renderProjectCard is therefore required for rendering.
 *
 * The parent must inspect ProjectCard.jsx and map the
 * supplied presentation context to its actual props.
 *
 * Expected renderer:
 *
 * renderProjectCard({
 *   component,
 *   record,
 *   bindings,
 *   navigation,
 *   callbacks,
 *   presentation,
 *   sourceModules
 * })
 *
 * No default ProjectCard props are guessed.
 * ======================================================= */

export function resolveProjectGridCardComponent() {
  return ProjectCardModule.default ?? ProjectCardModule.ProjectCard ?? null;
}

export function isProjectGridCardRendererAvailable(renderProjectCard) {
  return (
    Boolean(resolveProjectGridCardComponent()) && hasCallback(renderProjectCard)
  );
}

/* =========================================================
 * 9. Parent-owned row bindings
 *
 * Reuse the ProjectTable parent binding convention.
 *
 * Expected bindings:
 *
 * {
 *   statusAdapter,
 *   categoryAdapter,
 *   detailsDecision,
 *   workspaceDecision,
 *   actionMenu
 * }
 *
 * Mutation callbacks are intentionally not forwarded
 * through the grid.
 *
 * Actual permissions must be resolved upstream.
 * ======================================================= */

function resolveProjectGridBindings(record, getRowBindings) {
  if (!hasCallback(getRowBindings)) {
    return {};
  }

  try {
    const result = getRowBindings({
      record,

      sourceModules: SOURCE_MODULES,
    });

    return isRecord(result) ? result : {};
  } catch {
    return {};
  }
}

/* =========================================================
 * 10. Controlled grid state
 *
 * Reuse existing ProjectTable state resolution.
 *
 * Missing card renderer contracts do not produce
 * a false empty-project state.
 *
 * Access-required, unavailable, error and cancelled
 * states never expose project rows.
 * ======================================================= */

export function resolveProjectGridState({
  state = PROJECT_GRID_STATES.UNAVAILABLE,

  records = null,

  pagination = null,

  renderProjectCard = null,
} = {}) {
  const columns = resolveProjectTableColumns(
    PROJECT_TABLE_DEFAULT_VISIBLE_COLUMNS,
  );

  const resolvedState = resolveProjectTableState({
    state,

    records,

    pagination,

    columns,
  });

  const requiresCardRenderer =
    (resolvedState === PROJECT_GRID_STATES.READY ||
      resolvedState === PROJECT_GRID_STATES.REFRESHING) &&
    Array.isArray(records) &&
    records.length > 0;

  if (
    requiresCardRenderer &&
    !isProjectGridCardRendererAvailable(renderProjectCard)
  ) {
    return PROJECT_GRID_STATES.UNAVAILABLE;
  }

  return resolvedState;
}

/* =========================================================
 * 11. Grid toolbar
 * ======================================================= */

export const ProjectGridToolbar = memo(function ProjectGridToolbar({
  title = DEFAULTS.title,

  description = DEFAULTS.description,

  titleId,

  total = null,

  refreshing = false,

  disabled = false,

  showRefresh = true,

  onRefresh = null,
}) {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  return (
    <Stack
      direction={{
        xs: "column",

        sm: "row",
      }}
      spacing={2}
      alignItems={{
        xs: "stretch",

        sm: "center",
      }}
      justifyContent="space-between"
      sx={{
        px: {
          xs: 2,

          sm: 2.5,
        },

        py: 2,
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        sx={{
          flex: 1,

          minWidth: 0,
        }}
      >
        <Box
          sx={{
            width: 44,

            height: 44,

            flexShrink: 0,

            display: "grid",

            placeItems: "center",

            borderRadius: 2,

            color: "primary.main",

            backgroundColor: "action.selected",
          }}
        >
          <GridViewRoundedIcon aria-hidden="true" />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography id={titleId} component="h2" variant="h6" fontWeight={600}>
            {title}

            {Number.isSafeInteger(total) && total >= 0 && (
              <Typography
                component="span"
                variant="body2"
                color="text.secondary"
                sx={{ ml: 1 }}
              >
                ({total})
              </Typography>
            )}
          </Typography>

          {description && (
            <Typography variant="body2" color="text.secondary">
              {description}
            </Typography>
          )}
        </Box>
      </Stack>

      {showRefresh && (
        <Button
          variant="outlined"
          size="medium"
          disabled={disabled || refreshing || !hasCallback(onRefresh)}
          onClick={onRefresh}
          startIcon={
            refreshing ? (
              reducedMotion ? (
                <RefreshRoundedIcon />
              ) : (
                <CircularProgress size={16} color="inherit" />
              )
            ) : (
              <RefreshRoundedIcon />
            )
          }
          sx={{
            minHeight: 44,

            flexShrink: 0,
          }}
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      )}
    </Stack>
  );
});

/* =========================================================
 * 12. Responsive grid loading skeleton
 *
 * The optional renderer must use the verified existing
 * LoadingSkeleton.jsx contract.
 *
 * Native Material UI Skeleton is the safe fallback.
 * ======================================================= */

export const ProjectGridSkeleton = memo(function ProjectGridSkeleton({
  count = DEFAULTS.skeletonCount,

  columns = DEFAULTS.columns,

  spacing = DEFAULTS.spacing,

  minimumCardHeight = DEFAULTS.minimumCardHeight,

  renderLoadingSkeleton = null,

  sx,
}) {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const skeletonCount = normalizePositiveInteger(
    count,
    DEFAULTS.skeletonCount,
    24,
  );

  const animation = reducedMotion ? false : "wave";

  const gridStyles = createProjectGridStyles({
    columns,

    spacing,

    minimumCardHeight,
  });

  if (hasCallback(renderLoadingSkeleton)) {
    return renderLoadingSkeleton({
      component: SharedLoadingSkeleton.default ?? null,

      count: skeletonCount,

      columns: normalizeProjectGridColumns(columns),

      minimumCardHeight,

      reducedMotion,

      gridStyles,
    });
  }

  return (
    <Box
      role="status"
      aria-label="Loading jewellery projects"
      aria-busy="true"
      sx={[gridStyles, ...normalizeSx(sx)]}
    >
      {Array.from(
        { length: skeletonCount },

        (_, index) => (
          <Box
            key={`project-skeleton-${index}`}
            className="JewelCAD-project-grid-item"
            aria-hidden="true"
          >
            <Card
              variant="outlined"
              sx={{
                display: "flex",

                flexDirection: "column",

                borderRadius: 3,

                overflow: "hidden",
              }}
            >
              <Skeleton
                variant="rectangular"
                animation={animation}
                sx={{
                  width: "100%",

                  aspectRatio: "16 / 10",
                }}
              />

              <CardContent
                sx={{
                  flex: 1,

                  p: 2,
                }}
              >
                <Stack spacing={1.25}>
                  <Skeleton
                    variant="text"
                    width="76%"
                    height={30}
                    animation={animation}
                  />

                  <Skeleton variant="text" width="96%" animation={animation} />

                  <Skeleton variant="text" width="62%" animation={animation} />

                  <Stack direction="row" spacing={1}>
                    <Skeleton
                      variant="rounded"
                      width={82}
                      height={24}
                      animation={animation}
                    />

                    <Skeleton
                      variant="rounded"
                      width={68}
                      height={24}
                      animation={animation}
                    />
                  </Stack>

                  <Divider />

                  <Skeleton variant="text" width="80%" animation={animation} />

                  <Skeleton variant="text" width="58%" animation={animation} />
                </Stack>
              </CardContent>

              <Divider />

              <Stack direction="row" spacing={1} sx={{ p: 2 }}>
                <Skeleton
                  variant="rounded"
                  height={36}
                  animation={animation}
                  sx={{ flex: 1 }}
                />

                <Skeleton
                  variant="rounded"
                  width={36}
                  height={36}
                  animation={animation}
                />
              </Stack>
            </Card>
          </Box>
        ),
      )}
    </Box>
  );
});

/* =========================================================
 * 13. Project card grid item
 *
 * Existing ProjectCard owns:
 *
 * - Preview thumbnail.
 * - Decorative jewellery illustration.
 * - Project name and description.
 * - Category and project type.
 * - Material and gemstone presentation.
 * - Lifecycle status.
 * - Revision and version.
 * - Created and modified dates.
 * - Read-only, mock and immutable indicators.
 *
 * The grid does not recreate this markup.
 * ======================================================= */

export const ProjectGridItem = memo(function ProjectGridItem({
  record,

  renderProjectCard,

  getRowBindings = null,

  onViewProject = null,

  onOpenWorkspace = null,

  onActionError = null,

  disabled = false,

  showDescription = true,

  showContextIndicators = true,
}) {
  const navigationLock = useRef(false);

  const [navigationPending, setNavigationPending] = useState(false);

  const bindings = resolveProjectGridBindings(record, getRowBindings);

  const controlsDisabled = disabled || navigationPending;

  const detailsAvailability = resolveProjectTableNavigation(
    record,

    bindings.detailsDecision,

    onViewProject,

    controlsDisabled,
  );

  const workspaceAvailability = resolveProjectTableNavigation(
    record,

    bindings.workspaceDecision,

    onOpenWorkspace,

    controlsDisabled,
  );

  async function navigate(callback, availability) {
    if (
      navigationLock.current ||
      disabled ||
      availability.enabled !== true ||
      !hasCallback(callback)
    ) {
      return false;
    }

    navigationLock.current = true;

    setNavigationPending(true);

    try {
      return await invokeProjectGridCallback(
        callback,

        {
          projectId: record.id,

          source: record.source,
        },

        onActionError,
      );
    } finally {
      // eslint-disable-next-line require-atomic-updates
      navigationLock.current = false;

      setNavigationPending(false);
    }
  }

  const component = resolveProjectGridCardComponent();

  if (!component || !hasCallback(renderProjectCard)) {
    return null;
  }

  /*
   * Existing repository remains read-only.
   *
   * Only navigation callbacks are supplied.
   *
   * Raw mutation handlers and unverified action
   * execution callbacks are deliberately omitted.
   *
   * The verified ProjectCard renderer must not
   * introduce independent mutation behavior.
   */

  const cardContext = {
    component,

    record,

    bindings: {
      statusAdapter: bindings.statusAdapter ?? null,

      categoryAdapter: bindings.categoryAdapter ?? null,
    },

    navigation: {
      details: detailsAvailability,

      workspace: workspaceAvailability,
    },

    callbacks: {
      onViewProject: detailsAvailability.enabled
        ? () =>
            navigate(
              onViewProject,

              detailsAvailability,
            )
        : null,

      onOpenWorkspace: workspaceAvailability.enabled
        ? () =>
            navigate(
              onOpenWorkspace,

              workspaceAvailability,
            )
        : null,
    },

    presentation: {
      disabled: controlsDisabled,

      navigationPending,

      showDescription,

      showContextIndicators,

      readOnly: true,

      isMock: record.isMock,

      immutableRevision: record.immutableRevision,

      allowMutations: false,

      allowExports: false,
    },

    sourceModules: SOURCE_MODULES,
  };

  return (
    <Box
      component="li"
      className="JewelCAD-project-grid-item"
      data-project-id={record.id}
      aria-busy={navigationPending}
      sx={{
        listStyle: "none",

        minWidth: 0,

        "& :focus-visible": {
          outline: "2px solid",

          outlineColor: "primary.main",

          outlineOffset: 2,
        },
      }}
    >
      {renderProjectCard(cardContext)}
    </Box>
  );
});

/* =========================================================
 * 14. Missing card integration state
 *
 * This is an integration state, not the upcoming
 * ProjectEmptyState.jsx component.
 * ======================================================= */

function ProjectGridIntegrationUnavailable({
  onRefresh,

  refreshing,

  disabled,
}) {
  return (
    <Stack
      spacing={2}
      alignItems="center"
      justifyContent="center"
      role="status"
      sx={{
        minHeight: 280,

        p: {
          xs: 3,

          sm: 5,
        },

        textAlign: "center",
      }}
    >
      <Box
        sx={{
          width: 64,

          height: 64,

          display: "grid",

          placeItems: "center",

          borderRadius: 3,

          backgroundColor: "action.selected",

          color: "text.secondary",
        }}
      >
        <InfoOutlinedIcon sx={{ fontSize: 32 }} aria-hidden="true" />
      </Box>

      <Typography variant="h6" fontWeight={600}>
        Project grid unavailable
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 440 }}>
        The project card integration is not configured. Project records cannot
        be displayed until the required presentation contract is available.
      </Typography>

      {hasCallback(onRefresh) && (
        <Button
          variant="outlined"
          startIcon={<RefreshRoundedIcon />}
          disabled={disabled || refreshing}
          onClick={onRefresh}
        >
          Refresh projects
        </Button>
      )}
    </Stack>
  );
}

/* =========================================================
 * 15. Main ProjectGrid component
 *
 * Controlled props:
 *
 * records:
 *   Current repository page records.
 *
 * mapRecord:
 *   Parent-owned centralized presentation mapper.
 *
 * pagination:
 *   Existing repository page metadata.
 *
 * state:
 *   Current normalized project query state.
 *
 * getRowBindings:
 *   Parent-owned navigation and presentation bindings.
 *
 * renderProjectCard:
 *   Verified renderer for the existing ProjectCard.
 *
 * onPageChange:
 *   Parent-controlled page callback.
 *
 * onPageSizeChange:
 *   Parent-controlled page size callback.
 *
 * onRefresh:
 *   Existing project list refresh callback.
 *
 * No project query hook is instantiated here.
 * ======================================================= */

const ProjectGrid = memo(function ProjectGrid({
  records = null,

  mapRecord = null,

  pagination = null,

  state = PROJECT_GRID_STATES.UNAVAILABLE,

  title = DEFAULTS.title,

  description = DEFAULTS.description,

  columns = DEFAULTS.columns,

  spacing = DEFAULTS.spacing,

  minimumCardHeight = DEFAULTS.minimumCardHeight,

  skeletonCount = DEFAULTS.skeletonCount,

  getRowBindings = null,

  renderProjectCard = null,

  renderLoadingSkeleton = null,

  renderEmptyState = null,

  renderErrorState = null,

  onViewProject = null,

  onOpenWorkspace = null,

  onPageChange = null,

  onPageSizeChange = null,

  onRefresh = null,

  onActionError = null,

  disabled = false,

  showToolbar = DEFAULTS.showToolbar,

  showPagination = DEFAULTS.showPagination,

  showRefresh = DEFAULTS.showRefresh,

  showMockIndicator = DEFAULTS.showMockIndicator,

  showDescription = DEFAULTS.showDescription,

  showContextIndicators = DEFAULTS.showContextIndicators,

  sx,

  gridSx,
}) {
  const theme = useTheme();

  const titleId = useId();

  const refreshLock = useRef(false);

  const [refreshPending, setRefreshPending] = useState(false);

  const [refreshFailed, setRefreshFailed] = useState(false);

  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const normalizedPagination = normalizeProjectGridPagination(pagination);

  /*
   * Do not invoke record mappers while access,
   * error or unavailable states block presentation.
   */

  const canInspectRecords = [
    PROJECT_GRID_STATES.READY,

    PROJECT_GRID_STATES.REFRESHING,

    PROJECT_GRID_STATES.EMPTY,
  ].includes(state);

  const normalizedRecords = canInspectRecords
    ? normalizeProjectGridRecords(records, mapRecord)
    : null;

  const gridState = resolveProjectGridState({
    state,

    records: normalizedRecords,

    pagination: normalizedPagination,

    renderProjectCard,
  });

  const loading = gridState === PROJECT_GRID_STATES.LOADING;

  const refreshing =
    gridState === PROJECT_GRID_STATES.REFRESHING || refreshPending;

  const showRows =
    gridState === PROJECT_GRID_STATES.READY ||
    gridState === PROJECT_GRID_STATES.REFRESHING;

  const safeRecords =
    showRows && Array.isArray(normalizedRecords) ? normalizedRecords : [];

  const rendererUnavailable =
    canInspectRecords &&
    Array.isArray(normalizedRecords) &&
    normalizedRecords.length > 0 &&
    !isProjectGridCardRendererAvailable(renderProjectCard);

  const controlsDisabled = disabled || loading || refreshing;

  const isMock =
    safeRecords.length > 0 &&
    safeRecords.every((record) => record.isMock === true);

  const displayPagination =
    showPagination &&
    normalizedPagination !== null &&
    (showRows || gridState === PROJECT_GRID_STATES.EMPTY);

  const gridStyles = createProjectGridStyles({
    columns,

    spacing,

    minimumCardHeight,
  });

  const refreshAvailable =
    hasCallback(onRefresh) &&
    !disabled &&
    gridState !== PROJECT_GRID_STATES.ACCESS_REQUIRED &&
    gridState !== PROJECT_GRID_STATES.DISABLED;

  async function handleRefresh() {
    if (refreshLock.current || !refreshAvailable || loading || refreshing) {
      return;
    }

    refreshLock.current = true;

    setRefreshPending(true);

    setRefreshFailed(false);

    try {
      const success = await invokeProjectGridCallback(
        onRefresh,

        undefined,

        onActionError,
      );

      setRefreshFailed(!success);
    } finally {
      // eslint-disable-next-line require-atomic-updates
      refreshLock.current = false;

      setRefreshPending(false);
    }
  }

  const refreshCallback = refreshAvailable ? handleRefresh : null;

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-labelledby={showToolbar ? titleId : undefined}
      aria-label={showToolbar ? undefined : title}
      aria-busy={loading || refreshing}
      data-project-grid={PROJECT_GRID_ID}
      data-project-grid-state={gridState}
      sx={[
        {
          width: "100%",

          minWidth: 0,

          borderRadius: 3,

          overflow: "hidden",

          backgroundColor: "background.paper",

          transition: reducedMotion
            ? "none"
            : theme.transitions.create(["background-color", "border-color"]),
        },

        ...normalizeSx(sx),
      ]}
    >
      {showToolbar && (
        <>
          <ProjectGridToolbar
            title={title}
            titleId={titleId}
            description={description}
            total={
              showRows || gridState === PROJECT_GRID_STATES.EMPTY
                ? (normalizedPagination?.total ?? null)
                : null
            }
            refreshing={refreshing}
            disabled={disabled || loading}
            showRefresh={showRefresh}
            onRefresh={refreshCallback}
          />

          <Divider />
        </>
      )}

      {refreshing && (
        <LinearProgress
          aria-label="Refreshing project grid"
          sx={{
            height: 2,

            "@media (prefers-reduced-motion: reduce)": {
              "& .MuiLinearProgress-bar": {
                animation: "none",
              },
            },
          }}
        />
      )}

      {refreshFailed && refreshAvailable && !loading && (
        <Alert
          severity="error"
          onClose={() => {
            setRefreshFailed(false);
          }}
          sx={{
            mx: 2,

            mt: 2,
          }}
        >
          Unable to refresh projects. Please try again.
        </Alert>
      )}

      {showMockIndicator && isMock && (
        <Alert
          severity="info"
          variant="outlined"
          icon={<ScienceOutlinedIcon />}
          sx={{
            mx: {
              xs: 1.5,

              sm: 2.5,
            },

            mt: 2,
          }}
        >
          Mock project data is displayed. Manufacturing geometry and production
          readiness are not verified.
        </Alert>
      )}

      {loading ? (
        <Box
          sx={{
            p: {
              xs: 1.5,

              sm: 2.5,
            },
          }}
        >
          <ProjectGridSkeleton
            count={skeletonCount}
            columns={columns}
            spacing={spacing}
            minimumCardHeight={minimumCardHeight}
            renderLoadingSkeleton={renderLoadingSkeleton}
            sx={gridSx}
          />
        </Box>
      ) : rendererUnavailable ? (
        <ProjectGridIntegrationUnavailable
          onRefresh={refreshCallback}
          refreshing={refreshing}
          disabled={disabled}
        />
      ) : showRows && safeRecords.length > 0 ? (
        <Box
          sx={{
            p: {
              xs: 1.5,

              sm: 2.5,
            },
          }}
        >
          <Box
            component="ul"
            aria-label="Jewellery project cards"
            sx={[
              gridStyles,

              {
                listStyle: "none",

                p: 0,

                m: 0,
              },

              ...normalizeSx(gridSx),
            ]}
          >
            {safeRecords.map((record) => (
              <ProjectGridItem
                key={`${record.source}:${record.id}`}
                record={record}
                renderProjectCard={renderProjectCard}
                getRowBindings={getRowBindings}
                onViewProject={onViewProject}
                onOpenWorkspace={onOpenWorkspace}
                onActionError={onActionError}
                disabled={controlsDisabled}
                showDescription={showDescription}
                showContextIndicators={showContextIndicators}
              />
            ))}
          </Box>
        </Box>
      ) : showRows && refreshing ? (
        <Box
          sx={{
            p: {
              xs: 1.5,

              sm: 2.5,
            },
          }}
        >
          <ProjectGridSkeleton
            count={skeletonCount}
            columns={columns}
            spacing={spacing}
            minimumCardHeight={minimumCardHeight}
            renderLoadingSkeleton={renderLoadingSkeleton}
            sx={gridSx}
          />
        </Box>
      ) : (
        <ProjectTableState
          state={gridState}
          onRefresh={controlsDisabled ? null : refreshCallback}
          onActionError={onActionError}
          renderEmptyState={renderEmptyState}
          renderErrorState={renderErrorState}
        />
      )}

      {displayPagination && (
        <ProjectTablePagination
          pagination={normalizedPagination}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          onActionError={onActionError}
          disabled={controlsDisabled}
        />
      )}
    </Paper>
  );
});

ProjectGrid.displayName = "ProjectGrid";

/* =========================================================
 * 16. Source contract diagnostics
 *
 * Export availability is checked independently from
 * actual source compatibility.
 * ======================================================= */

export function inspectProjectGridSourceContracts() {
  return Object.freeze({
    projectCardAvailable: Boolean(resolveProjectGridCardComponent()),

    projectStatusChipAvailable: Boolean(ProjectStatusChipModule.default),

    projectCategoryChipAvailable: Boolean(ProjectCategoryChipModule.default),

    projectActionMenuAvailable: Boolean(ProjectActionMenuModule.default),

    sharedLoadingSkeletonAvailable: Boolean(SharedLoadingSkeleton.default),

    sharedEmptyStateAvailable: Boolean(SharedEmptyState.default),

    sharedErrorStateAvailable: Boolean(SharedErrorState.default),

    sharedRecordNormalizerAvailable:
      typeof normalizeProjectTableRecords === "function",

    sharedPaginationNormalizerAvailable:
      typeof normalizeProjectTablePagination === "function",

    sharedStateResolverAvailable:
      typeof resolveProjectTableState === "function",

    sharedNavigationResolverAvailable:
      typeof resolveProjectTableNavigation === "function",

    sharedPaginationAvailable: Boolean(ProjectTablePagination),

    sharedStateComponentAvailable: Boolean(ProjectTableState),

    projectConstantsAvailable: Object.keys(ProjectConstants).length > 0,

    projectConfigurationAvailable: Object.keys(ProjectConfig).length > 0,

    projectUtilitiesAvailable: Object.keys(ProjectUtils).length > 0,

    projectPermissionsAvailable: Object.keys(ProjectPermissions).length > 0,

    projectDisplayModelAvailable:
      typeof ProjectUtils.createProjectDisplayModel === "function",

    projectListControllerAvailable:
      typeof ProjectHooks.useProjectListController === "function",

    projectQueryControllerAvailable:
      typeof ProjectHooks.useProjectQueryController === "function",

    localSourceContractsVerified: false,
  });
}

/* =========================================================
 * 17. Integration blockers
 * ======================================================= */

export const PROJECT_GRID_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "project-card-contract",

    path: "web/src/features/projects/components/ProjectCard.jsx",

    severity: "blocking",

    message:
      "Inspect the actual ProjectCard props and provide a compatible renderProjectCard callback.",
  }),

  Object.freeze({
    id: "project-card-actions",

    path: "web/src/features/projects/components/ProjectActionMenu.jsx",

    severity: "blocking",

    message:
      "Verify the existing read-only action presentation contract before exposing card action menus.",
  }),

  Object.freeze({
    id: "project-record-mapping",

    path: "web/src/features/projects/utils/projectUtils.js",

    severity: "blocking",

    message:
      "Map authorized records through the centralized project display model.",
  }),

  Object.freeze({
    id: "project-list-controller",

    path: "web/src/features/projects/hooks/useProjects.js",

    severity: "blocking",

    message:
      "Connect controlled records, query states, pagination and refresh callbacks.",
  }),

  Object.freeze({
    id: "project-permissions",

    path: "web/src/features/projects/utils/projectPermissions.js",

    severity: "blocking",

    message:
      "Resolve current navigation permissions through centralized utilities.",
  }),

  Object.freeze({
    id: "project-navigation",

    path: "web/src/routes/AppRoutes.jsx",

    severity: "blocking",

    message:
      "Verify project details and CAD workspace routes before enabling navigation.",
  }),

  Object.freeze({
    id: "project-presentation-adapters",

    path: "web/src/features/projects/components/",

    severity: "verification",

    message: "Verify existing status and category presentation adapters.",
  }),

  Object.freeze({
    id: "shared-state-components",

    path: "web/src/components/common/",

    severity: "verification",

    message:
      "Verify LoadingSkeleton, EmptyState and ErrorState renderer contracts.",
  }),

  Object.freeze({
    id: "shared-table-helpers",

    path: "web/src/features/projects/components/ProjectTable.jsx",

    severity: "verification",

    message:
      "Verify the previously delivered presentation helper exports in the local application.",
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
      "Local lint, production build, keyboard navigation and responsive card rendering remain unverified.",
  }),
]);

/* =========================================================
 * 18. Integration diagnostics
 * ======================================================= */

export function getProjectGridDiagnostics({
  records = null,

  mapRecord = null,

  pagination = null,

  state = PROJECT_GRID_STATES.UNAVAILABLE,

  columns = DEFAULTS.columns,

  renderProjectCard = null,

  getRowBindings = null,

  onViewProject = null,

  onOpenWorkspace = null,

  onPageChange = null,

  onPageSizeChange = null,

  onRefresh = null,

  renderLoadingSkeleton = null,

  renderEmptyState = null,

  renderErrorState = null,
} = {}) {
  const canInspectRecords = [
    PROJECT_GRID_STATES.READY,

    PROJECT_GRID_STATES.REFRESHING,

    PROJECT_GRID_STATES.EMPTY,
  ].includes(state);

  const normalizedRecords = canInspectRecords
    ? normalizeProjectGridRecords(records, mapRecord)
    : null;

  const normalizedPagination = normalizeProjectGridPagination(pagination);

  const resolvedState = resolveProjectGridState({
    state,

    records: normalizedRecords,

    pagination: normalizedPagination,

    renderProjectCard,
  });

  return Object.freeze({
    id: PROJECT_GRID_ID,

    version: PROJECT_GRID_VERSION,

    policy: PROJECT_GRID_POLICY,

    contracts: inspectProjectGridSourceContracts(),

    presentation: Object.freeze({
      state: resolvedState,

      recordsAvailable: normalizedRecords !== null,

      recordCount: normalizedRecords?.length ?? null,

      paginationAvailable: normalizedPagination !== null,

      responsiveColumns: normalizeProjectGridColumns(columns),

      cardRendererConfigured: hasCallback(renderProjectCard),

      cardRendererAvailable:
        isProjectGridCardRendererAvailable(renderProjectCard),

      recordMapperConfigured: hasCallback(mapRecord),

      rowBindingsConfigured: hasCallback(getRowBindings),

      detailsCallbackConfigured: hasCallback(onViewProject),

      workspaceCallbackConfigured: hasCallback(onOpenWorkspace),

      pageChangeCallbackConfigured: hasCallback(onPageChange),

      pageSizeCallbackConfigured: hasCallback(onPageSizeChange),

      refreshCallbackConfigured: hasCallback(onRefresh),

      sharedSkeletonRendererConfigured: hasCallback(renderLoadingSkeleton),

      sharedEmptyRendererConfigured: hasCallback(renderEmptyState),

      sharedErrorRendererConfigured: hasCallback(renderErrorState),

      repositoryCalls: false,

      independentFiltering: false,

      independentSorting: false,

      independentPagination: false,

      independentPermissionEvaluation: false,

      mutationCallbacksForwarded: false,

      exportCallbacksForwarded: false,

      duplicateCardMarkup: false,

      duplicateProjectIllustrations: false,
    }),

    verification: Object.freeze({
      localSourceInspected: false,

      projectCardContractVerified: false,

      projectCardRendererVerified: false,

      projectActionMenuContractVerified: false,

      projectRecordMappingVerified: false,

      projectStatusAdapterVerified: false,

      projectCategoryAdapterVerified: false,

      permissionMappingVerified: false,

      navigationRoutesVerified: false,

      trustedSessionVerified: false,

      controlledPaginationVerified: false,

      keyboardNavigationVerified: false,

      responsiveGridVerified: false,

      reducedMotionVerified: false,

      lightModeVerified: false,

      darkModeVerified: false,

      productionBuildVerified: false,
    }),

    blockers: PROJECT_GRID_INTEGRATION_BLOCKERS,
  });
}

/* =========================================================
 * 19. Exports
 * ======================================================= */

export { ProjectGrid };

export default ProjectGrid;

/* =========================================================
 * 20. Implementation decisions and limitations
 *
 * 01. ProjectGrid reuses ProjectCard through a required
 *     parent-provided renderer.
 *
 * 02. Exact ProjectCard props were not retrieved.
 *     No unsupported default prop mapping is guessed.
 *
 * 03. Project cards remain unavailable until the
 *     renderer contract is configured.
 *
 * 04. ProjectTable normalization, navigation, pagination
 *     and state helpers are reused.
 *
 * 05. Responsive layout uses CSS Grid and the existing
 *     centralized Material UI breakpoints.
 *
 * 06. Card metadata and jewellery illustrations are
 *     delegated to the existing ProjectCard.
 *
 * 07. The parent owns records, query state, pagination,
 *     record mapping and navigation permissions.
 *
 * 08. Only permitted navigation callbacks are forwarded.
 *
 * 09. Action-menu mutation and export integration remains
 *     disabled pending actual contract verification.
 *
 * 10. Parent renderers and callbacks must independently
 *     preserve read-only and authorization restrictions.
 *
 * 11. The grid cannot guarantee that arbitrary custom
 *     renderers do not perform their own mutations.
 *
 * 12. Parent-supplied verification flags are not proof
 *     of authentication or backend authorization.
 *
 * 13. Navigation and refresh callbacks are protected
 *     against overlapping invocation within their
 *     respective mounted components.
 *
 * 14. Request cancellation and session changes remain
 *     the responsibility of the existing controller.
 *
 * 15. Shared component renderers require compatibility
 *     and accessibility verification.
 *
 * 16. No backend implementation.
 *
 * 17. No additional dependencies.
 *
 * 18. No test or spec files.
 *
 * 19. Step 3.1.3 remains deferred.
 *
 * 20. Previous source files remain unchanged.
 *
 * 21. ProjectList.jsx and ProjectEmptyState.jsx are not
 *     implemented in this step.
 *
 * 22. Local runtime verification remains pending.
 *
 * ======================================================= */

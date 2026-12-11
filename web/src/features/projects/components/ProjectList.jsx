/**
 * JewelCAD Studio
 * Phase 3 — Step 3.3.9
 * ProjectList.jsx
 *
 * Integration limitations:
 * Actual local source files could not be retrieved.
 * Previously delivered component contracts are used
 * where available. Unverified mappings must be supplied
 * by the parent through explicit integration callbacks.
 *
 * Repository remains read-only.
 * Step 3.1.3 remains deferred.
 */

import { memo, useCallback, useId, useMemo, useRef, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";

import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import TableRowsRoundedIcon from "@mui/icons-material/TableRowsRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import * as ProjectGridModule from "./ProjectGrid.jsx";
import * as ProjectTableModule from "./ProjectTable.jsx";
import * as ProjectFiltersModule from "./ProjectFilters.jsx";
import * as ProjectStatisticsModule from "./ProjectStatistics.jsx";

import * as ProjectCardModule from "./ProjectCard.jsx";
import * as ProjectActionMenuModule from "./ProjectActionMenu.jsx";
import * as ProjectStatusChipModule from "./ProjectStatusChip.jsx";
import * as ProjectCategoryChipModule from "./ProjectCategoryChip.jsx";

import * as LoadingSkeletonModule from "../../../components/common/LoadingSkeleton.jsx";
import * as EmptyStateModule from "../../../components/common/EmptyState.jsx";
import * as ErrorStateModule from "../../../components/common/ErrorState.jsx";

import * as ProjectConstants from "../constants/projectConstants.js";
import * as ProjectConfig from "../config/projectConfig.js";
import * as ProjectUtils from "../utils/projectUtils.js";
import * as ProjectPermissions from "../utils/projectPermissions.js";
import * as ProjectService from "../services/projectService.js";
import * as ProjectHooks from "../hooks/useProjects.js";

/* =========================================================
 * 1. Component metadata
 * ======================================================= */

export const PROJECT_LIST_VERSION = "1.0.0";

export const PROJECT_LIST_ID = "jewelcad-project-list";

export const PROJECT_LIST_VIEW_MODES = Object.freeze({
  GRID: "grid",
  TABLE: "table",
});

export const PROJECT_LIST_STATES = Object.freeze({
  DISABLED: "disabled",
  ACCESS_REQUIRED: "access-required",
  UNAVAILABLE: "unavailable",
  LOADING: "loading",
  REFRESHING: "refreshing",
  READY: "ready",
  EMPTY: "empty",
  ERROR: "error",
  CANCELLED: "cancelled",
});

export const PROJECT_LIST_DEFAULTS = Object.freeze({
  title: "Jewellery Projects",

  description:
    "Browse your jewellery designs, project revisions and design information.",

  view: PROJECT_LIST_VIEW_MODES.GRID,

  debounceMs: 350,

  showHeader: true,

  showStatistics: true,

  showFilters: true,

  showViewSwitcher: true,

  showRefresh: true,

  showReadOnlyIndicator: true,

  showMockIndicator: true,
});

export const PROJECT_LIST_POLICY = Object.freeze({
  presentationOnly: true,

  singleListController: true,

  independentRepositoryCalls: false,

  duplicateQueryState: false,

  independentFiltering: false,

  independentSorting: false,

  independentPagination: false,

  independentPermissionEvaluation: false,

  preserveQueryOnViewChange: true,

  repositoryMode: "read-only",

  mutationsEnabled: false,

  exportsEnabled: false,

  automaticSourceFallback: false,

  centralizedTheme: true,

  missingContractsFailClosed: true,
});

const DEFAULTS = PROJECT_LIST_DEFAULTS;

const STATES = PROJECT_LIST_STATES;

const VIEWS = PROJECT_LIST_VIEW_MODES;

/* =========================================================
 * 2. Existing source modules
 * ======================================================= */

const SOURCE_MODULES = Object.freeze({
  grid: ProjectGridModule,

  table: ProjectTableModule,

  filters: ProjectFiltersModule,

  statistics: ProjectStatisticsModule,

  card: ProjectCardModule,

  actionMenu: ProjectActionMenuModule,

  statusChip: ProjectStatusChipModule,

  categoryChip: ProjectCategoryChipModule,

  loadingSkeleton: LoadingSkeletonModule,

  emptyState: EmptyStateModule,

  errorState: ErrorStateModule,

  constants: ProjectConstants,

  config: ProjectConfig,

  utils: ProjectUtils,

  permissions: ProjectPermissions,

  service: ProjectService,

  hooks: ProjectHooks,
});

export function getProjectListSourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 3. Component resolution
 *
 * Export availability does not prove prop compatibility.
 * ======================================================= */

const ProjectGrid =
  ProjectGridModule.default ?? ProjectGridModule.ProjectGrid ?? null;

const ProjectTable =
  ProjectTableModule.default ?? ProjectTableModule.ProjectTable ?? null;

const ProjectFilters =
  ProjectFiltersModule.default ?? ProjectFiltersModule.ProjectFilters ?? null;

const ProjectStatistics =
  ProjectStatisticsModule.default ??
  ProjectStatisticsModule.ProjectStatistics ??
  null;

const useProjectListController = ProjectHooks.useProjectListController;

const ProjectTableState = ProjectTableModule.ProjectTableState ?? null;

/* =========================================================
 * 4. Presentation utilities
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

export function normalizeProjectListView(value) {
  return value === VIEWS.TABLE ? VIEWS.TABLE : VIEWS.GRID;
}

function isValidView(value) {
  return value === VIEWS.GRID || value === VIEWS.TABLE;
}

function resolveErrorMessage() {
  return "The requested operation could not be completed.";
}

/* =========================================================
 * 5. Integration contract
 *
 * The following callbacks must use existing verified
 * utilities and controller contracts:
 *
 * resolveListResult:
 *   Extracts the actual query result from the controller.
 *
 * resolveListPage:
 *   Extracts the current records and pagination.
 *
 * resolveFiltersModel:
 *   Maps the controller query to ProjectFilters model.
 *
 * resolveStatisticsModel:
 *   Maps an authorized statistics query result.
 *
 * mapRecord:
 *   Uses the existing centralized project display model.
 *
 * getRowBindings:
 *   Supplies centralized navigation decisions and
 *   status/category presentation adapters.
 *
 * renderProjectCard:
 *   Maps the existing ProjectGrid card context to
 *   the actual ProjectCard props.
 *
 * No adapter grants permissions or performs mutations.
 * ======================================================= */

export const PROJECT_LIST_INTEGRATION_KEYS = Object.freeze([
  "resolveListResult",

  "resolveListPage",

  "resolveFiltersModel",

  "resolveStatisticsModel",

  "mapRecord",

  "getRowBindings",

  "renderProjectCard",

  "renderLoadingSkeleton",

  "renderEmptyState",

  "renderErrorState",

  "renderSearchField",

  "renderFilterBar",

  "resolveTableProps",
]);

export function inspectProjectListIntegration(integration = {}) {
  const source = isRecord(integration) ? integration : {};

  const configured = [];

  const missing = [];

  PROJECT_LIST_INTEGRATION_KEYS.forEach((key) => {
    if (isCallback(source[key])) {
      configured.push(key);
    } else {
      missing.push(key);
    }
  });

  return Object.freeze({
    configured: Object.freeze(configured),

    missing: Object.freeze(missing),

    listResultConfigured: isCallback(source.resolveListResult),

    listPageConfigured: isCallback(source.resolveListPage),

    recordMappingConfigured: isCallback(source.mapRecord),

    gridConfigured: isCallback(source.renderProjectCard),

    tableConfigured: isCallback(source.resolveTableProps),

    filtersConfigured: isCallback(source.resolveFiltersModel),

    statisticsConfigured: isCallback(source.resolveStatisticsModel),

    navigationBindingsConfigured: isCallback(source.getRowBindings),
  });
}

/* =========================================================
 * 6. Safe integration callback resolution
 * ======================================================= */

function resolveIntegrationValue(callback, context) {
  if (!isCallback(callback)) {
    return null;
  }

  try {
    return callback(context) ?? null;
  } catch {
    return null;
  }
}

async function notifyActionError(callback, message) {
  if (!isCallback(callback)) {
    return;
  }

  try {
    await callback({ message });
  } catch {
    // Error observers must not interrupt presentation.
  }
}

/* =========================================================
 * 7. Query result resolution
 *
 * No guessed controller data paths.
 *
 * resolveListResult must return the existing useProjects
 * query result, not a fabricated result object.
 * ======================================================= */

export function resolveProjectListResult({
  controller,

  resolveListResult,
} = {}) {
  const result = resolveIntegrationValue(
    resolveListResult,

    {
      controller,

      sourceModules: SOURCE_MODULES,
    },
  );

  return isRecord(result) ? result : null;
}

/* =========================================================
 * 8. Controlled state resolution
 *
 * Uses the existing query-result state flags.
 *
 * Access-required, unavailable and error states
 * take precedence over data presentation.
 * ======================================================= */

export function resolveProjectListState({
  queryResult = null,

  enabled = true,
} = {}) {
  if (!enabled) {
    return STATES.DISABLED;
  }

  if (!isRecord(queryResult)) {
    return STATES.UNAVAILABLE;
  }

  if (
    queryResult.isAccessRequired === true ||
    queryResult.state === STATES.ACCESS_REQUIRED
  ) {
    return STATES.ACCESS_REQUIRED;
  }

  if (
    queryResult.isUnavailable === true ||
    queryResult.state === STATES.UNAVAILABLE
  ) {
    return STATES.UNAVAILABLE;
  }

  if (
    queryResult.isCancelled === true ||
    queryResult.state === STATES.CANCELLED
  ) {
    return STATES.CANCELLED;
  }

  if (queryResult.isError === true || queryResult.state === STATES.ERROR) {
    return STATES.ERROR;
  }

  if (queryResult.enabled === false || queryResult.state === STATES.DISABLED) {
    return STATES.DISABLED;
  }

  if (queryResult.isLoading === true || queryResult.state === STATES.LOADING) {
    return STATES.LOADING;
  }

  if (queryResult.hasData === true && queryResult.isSuccess === true) {
    if (queryResult.isRefreshing === true || queryResult.isFetching === true) {
      return STATES.REFRESHING;
    }

    if (queryResult.isEmpty === true) {
      return STATES.EMPTY;
    }

    return STATES.READY;
  }

  if (queryResult.isFetching === true || queryResult.isPending === true) {
    return STATES.LOADING;
  }

  return STATES.UNAVAILABLE;
}

/* =========================================================
 * 9. Existing repository page presentation
 *
 * No record slicing, sorting or filtering.
 *
 * The mapper must return:
 *
 * {
 *   records: existingPageRecords,
 *   pagination: existingPageMetadata
 * }
 *
 * Existing ProjectTable/ProjectGrid normalizers remain
 * responsible for their own presentation validation.
 * ======================================================= */

export function resolveProjectListPage({
  queryResult,

  state,

  resolveListPage,
} = {}) {
  const canDisplay = [STATES.READY, STATES.REFRESHING, STATES.EMPTY].includes(
    state,
  );

  if (
    !canDisplay ||
    queryResult?.hasData !== true ||
    queryResult?.isSuccess !== true
  ) {
    return null;
  }

  /*
   * Current repository supports read-only mock data.
   * Do not automatically accept another data source.
   */

  if (
    queryResult.source !== "mock" ||
    queryResult.isMock !== true ||
    queryResult.isReadOnly !== true
  ) {
    return null;
  }

  const page = resolveIntegrationValue(
    resolveListPage,

    {
      data: queryResult.data,

      queryResult,

      sourceModules: SOURCE_MODULES,
    },
  );

  if (
    !isRecord(page) ||
    !Array.isArray(page.records) ||
    !isRecord(page.pagination)
  ) {
    return null;
  }

  return {
    records: page.records,

    pagination: page.pagination,
  };
}

/* =========================================================
 * 10. View availability
 * ======================================================= */

export function resolveProjectListViewAvailability(integration = {}) {
  return Object.freeze({
    grid:
      Boolean(ProjectGrid) &&
      isCallback(integration.mapRecord) &&
      isCallback(integration.renderProjectCard),

    table:
      Boolean(ProjectTable) &&
      isCallback(integration.mapRecord) &&
      isCallback(integration.resolveTableProps),
  });
}

/* =========================================================
 * 11. Controlled view switcher
 *
 * View changes never reset or modify the list query.
 * ======================================================= */

export const ProjectListViewSwitcher = memo(function ProjectListViewSwitcher({
  view = VIEWS.GRID,

  availability = {},

  disabled = false,

  onChange = null,
}) {
  function handleChange(_event, nextView) {
    if (
      disabled ||
      !isValidView(nextView) ||
      availability[nextView] !== true ||
      !isCallback(onChange)
    ) {
      return;
    }

    onChange(nextView);
  }

  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={view}
      onChange={handleChange}
      aria-label="Project display view"
      disabled={disabled}
      sx={{
        width: {
          xs: "100%",

          sm: "auto",
        },

        "& .MuiToggleButton-root": {
          minHeight: 44,

          px: 2,

          gap: 0.75,

          flex: {
            xs: 1,

            sm: "initial",
          },

          textTransform: "none",
        },
      }}
    >
      <ToggleButton
        value={VIEWS.GRID}
        aria-label="Grid view"
        disabled={disabled || availability.grid !== true}
      >
        <GridViewRoundedIcon fontSize="small" />
        Grid
      </ToggleButton>

      <ToggleButton
        value={VIEWS.TABLE}
        aria-label="Table view"
        disabled={disabled || availability.table !== true}
      >
        <TableRowsRoundedIcon fontSize="small" />
        Table
      </ToggleButton>
    </ToggleButtonGroup>
  );
});

/* =========================================================
 * 12. Project list header
 * ======================================================= */

export const ProjectListHeader = memo(function ProjectListHeader({
  title = DEFAULTS.title,

  description = DEFAULTS.description,

  titleId,

  view = VIEWS.GRID,

  availability = {},

  total = null,

  isMock = false,

  refreshing = false,

  disabled = false,

  showViewSwitcher = true,

  showRefresh = true,

  showReadOnlyIndicator = true,

  showMockIndicator = true,

  onViewChange = null,

  onRefresh = null,
}) {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  return (
    <Paper
      variant="outlined"
      sx={{
        p: {
          xs: 2,

          sm: 3,
        },

        borderRadius: 3,

        minWidth: 0,

        backgroundColor: "background.paper",
      }}
    >
      <Stack spacing={2.5}>
        <Stack
          direction={{
            xs: "column",

            md: "row",
          }}
          alignItems={{
            xs: "stretch",

            md: "center",
          }}
          justifyContent="space-between"
          spacing={2}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{
              flex: 1,

              minWidth: 0,
            }}
          >
            <Box
              sx={{
                width: {
                  xs: 48,

                  sm: 56,
                },

                height: {
                  xs: 48,

                  sm: 56,
                },

                flexShrink: 0,

                display: "grid",

                placeItems: "center",

                borderRadius: 3,

                color: "primary.main",

                backgroundColor: "action.selected",
              }}
            >
              <FolderOutlinedIcon sx={{ fontSize: 30 }} aria-hidden="true" />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                id={titleId}
                component="h1"
                variant="h5"
                fontWeight={700}
                sx={{
                  overflowWrap: "anywhere",
                }}
              >
                {title}
              </Typography>

              {description && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  {description}
                </Typography>
              )}
            </Box>
          </Stack>

          <Stack
            direction={{
              xs: "column",

              sm: "row",
            }}
            spacing={1}
            alignItems={{
              xs: "stretch",

              sm: "center",
            }}
          >
            {showViewSwitcher && (
              <ProjectListViewSwitcher
                view={view}
                availability={availability}
                disabled={disabled}
                onChange={onViewChange}
              />
            )}

            {showRefresh && (
              <Button
                variant="outlined"
                disabled={disabled || refreshing || !isCallback(onRefresh)}
                onClick={onRefresh}
                startIcon={
                  refreshing && !reducedMotion ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <RefreshRoundedIcon />
                  )
                }
                sx={{
                  minHeight: 44,

                  whiteSpace: "nowrap",
                }}
              >
                {refreshing ? "Refreshing..." : "Refresh"}
              </Button>
            )}
          </Stack>
        </Stack>

        <Divider />

        <Stack
          direction="row"
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
          gap={1}
        >
          {Number.isSafeInteger(total) && total >= 0 && (
            <Chip
              label={`${total} ${total === 1 ? "project" : "projects"}`}
              size="small"
              variant="outlined"
            />
          )}

          {showReadOnlyIndicator && (
            <Chip
              icon={<LockOutlinedIcon />}
              label="Read-only"
              size="small"
              variant="outlined"
            />
          )}

          {showMockIndicator && isMock && (
            <Chip
              icon={<ScienceOutlinedIcon />}
              label="Mock data"
              size="small"
              color="info"
              variant="outlined"
            />
          )}
        </Stack>
      </Stack>
    </Paper>
  );
});

/* =========================================================
 * 13. Integration unavailable panel
 *
 * ProjectEmptyState.jsx is intentionally not implemented.
 * ======================================================= */

function ProjectListUnavailable({
  message = "The required project integration is not configured.",
}) {
  return (
    <Paper
      variant="outlined"
      role="status"
      sx={{
        p: {
          xs: 3,

          sm: 5,
        },

        borderRadius: 3,

        minHeight: 260,

        display: "flex",

        alignItems: "center",

        justifyContent: "center",
      }}
    >
      <Stack
        spacing={1.5}
        alignItems="center"
        textAlign="center"
        sx={{ maxWidth: 460 }}
      >
        <InfoOutlinedIcon
          color="disabled"
          sx={{ fontSize: 44 }}
          aria-hidden="true"
        />

        <Typography variant="h6" fontWeight={600}>
          Projects unavailable
        </Typography>

        <Typography variant="body2" color="text.secondary">
          {message}
        </Typography>
      </Stack>
    </Paper>
  );
}

/* =========================================================
 * 14. Centralized controller action handling
 *
 * No query values are constructed in this component.
 *
 * Existing controller adapters own search, filters,
 * sorting, pagination and page-reset behavior.
 * ======================================================= */

function hasControllerAdapter(controller, name) {
  return (
    Array.isArray(controller?.configuredAdapters) &&
    controller.configuredAdapters.includes(name) &&
    isCallback(controller[name])
  );
}

function createControllerCallback(controller, method, disabled) {
  if (disabled || !hasControllerAdapter(controller, method)) {
    return null;
  }

  return (value) => controller[method](value);
}

/* =========================================================
 * 15. Project filter integration
 *
 * ProjectFilters owns the filter UI.
 *
 * The parent supplies the existing filter mapping
 * callbacks. No filter object shape is guessed.
 * ======================================================= */

const ProjectListFilters = memo(function ProjectListFilters({
  controller,

  integration,

  disabled,

  loading,

  isDebouncing,

  onFilterChange,

  onRemoveFilter,

  onClearFilters,

  onActionError,
}) {
  if (!ProjectFilters || !isCallback(integration.resolveFiltersModel)) {
    return null;
  }

  const resolveModel = (context) =>
    resolveIntegrationValue(
      integration.resolveFiltersModel,

      {
        ...context,

        controller,

        sourceModules: SOURCE_MODULES,
      },
    );

  const canChangeFilters =
    !disabled && hasControllerAdapter(controller, "setFilters");

  const handleFilterChange =
    canChangeFilters && isCallback(onFilterChange)
      ? (field, value) =>
          onFilterChange({
            field,

            value,

            controller,
          })
      : null;

  const handleRemoveFilter =
    canChangeFilters && isCallback(onRemoveFilter)
      ? (filterId) =>
          onRemoveFilter({
            filterId,

            controller,
          })
      : null;

  const handleClearFilters =
    canChangeFilters && isCallback(onClearFilters)
      ? () =>
          onClearFilters({
            controller,
          })
      : null;

  async function handleReset() {
    if (disabled || !isCallback(controller.reset)) {
      return false;
    }

    try {
      return await controller.reset();
    } catch {
      await notifyActionError(onActionError, resolveErrorMessage());

      return false;
    }
  }

  return (
    <ProjectFilters
      controller={controller}
      resolveModel={resolveModel}
      onSearchChange={createControllerCallback(
        controller,

        "setSearch",

        disabled,
      )}
      onFilterChange={handleFilterChange}
      onSortChange={createControllerCallback(
        controller,

        "setSort",

        disabled,
      )}
      onRemoveFilter={handleRemoveFilter}
      onClearFilters={handleClearFilters}
      onReset={!disabled && isCallback(controller.reset) ? handleReset : null}
      renderSearchField={integration.renderSearchField ?? null}
      renderFilterBar={integration.renderFilterBar ?? null}
      showViewToggle={false}
      disabled={disabled}
      loading={loading}
      isDebouncing={isDebouncing}
    />
  );
});

/* =========================================================
 * 16. Statistics integration
 *
 * Statistics query ownership remains with the parent.
 *
 * Do not derive global statistics from the current
 * paginated list or initiate duplicate queries.
 * ======================================================= */

const ProjectListStatistics = memo(function ProjectListStatistics({
  queryResult,

  integration,

  statusAdapter,

  categoryAdapter,
}) {
  if (
    !ProjectStatistics ||
    !isRecord(queryResult) ||
    !isCallback(integration.resolveStatisticsModel)
  ) {
    return null;
  }

  return (
    <ProjectStatistics
      queryResult={queryResult}
      resolveStatistics={integration.resolveStatisticsModel}
      statusAdapter={statusAdapter}
      categoryAdapter={categoryAdapter}
      showMockIndicator
      showRefresh
    />
  );
});

/* =========================================================
 * 17. Shared project list state
 *
 * Reuse ProjectTableState when its export is available.
 * ======================================================= */

function ProjectListStatePanel({
  state,

  integration,

  onRefresh,

  onActionError,
}) {
  if (!ProjectTableState) {
    return (
      <ProjectListUnavailable
        message={"The shared project state component is unavailable."}
      />
    );
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 3,

        overflow: "hidden",
      }}
    >
      <ProjectTableState
        state={state}
        onRefresh={onRefresh}
        onActionError={onActionError}
        renderEmptyState={integration.renderEmptyState ?? null}
        renderErrorState={integration.renderErrorState ?? null}
      />
    </Paper>
  );
}

/* =========================================================
 * 18. Grid and table composition
 *
 * ProjectGrid and ProjectTable own their markup,
 * record normalization, loading skeletons,
 * navigation presentation and pagination.
 * ======================================================= */

const ProjectListContent = memo(function ProjectListContent({
  view,

  state,

  page,

  controller,

  integration,

  disabled,

  onViewProject,

  onOpenWorkspace,

  onRefresh,

  onActionError,
}) {
  const availability = resolveProjectListViewAvailability(integration);

  if (
    !availability[view] &&
    [STATES.READY, STATES.REFRESHING, STATES.LOADING, STATES.EMPTY].includes(
      state,
    )
  ) {
    return (
      <ProjectListUnavailable
        message={
          "The selected project view requires verified component and record mapping contracts."
        }
      />
    );
  }

  const commonProps = {
    records: page?.records ?? null,

    pagination: page?.pagination ?? null,

    mapRecord: integration.mapRecord ?? null,

    state,

    disabled,

    getRowBindings: integration.getRowBindings ?? null,

    onViewProject,

    onOpenWorkspace,

    onPageChange: createControllerCallback(
      controller,

      "setPage",

      disabled,
    ),

    onPageSizeChange: createControllerCallback(
      controller,

      "setPageSize",

      disabled,
    ),

    onRefresh,

    onActionError,

    renderLoadingSkeleton: integration.renderLoadingSkeleton ?? null,

    renderEmptyState: integration.renderEmptyState ?? null,

    renderErrorState: integration.renderErrorState ?? null,

    showToolbar: false,

    showPagination: true,

    showRefresh: false,

    showMockIndicator: false,
  };

  if (view === VIEWS.GRID && ProjectGrid) {
    return (
      <ProjectGrid
        {...commonProps}
        renderProjectCard={integration.renderProjectCard}
        showDescription
        showContextIndicators
      />
    );
  }

  if (view === VIEWS.TABLE && ProjectTable) {
    /*
     * Exact ProjectTable sorting and column visibility
     * props require inspection of the actual source.
     *
     * Only explicitly allowed presentation fields
     * are accepted from the table mapping.
     */

    const tableProps = resolveIntegrationValue(
      integration.resolveTableProps,

      {
        controller,

        state,

        sourceModules: SOURCE_MODULES,
      },
    );

    if (!isRecord(tableProps)) {
      return (
        <ProjectListUnavailable
          message={"The project table presentation mapping is unavailable."}
        />
      );
    }

    const presentationProps = {};

    [
      "sort",

      "visibleColumns",

      "columns",

      "showColumnVisibility",

      "stickyHeader",

      "mobileCardLayout",

      "renderDataTable",
    ].forEach((key) => {
      if (Object.prototype.hasOwnProperty.call(tableProps, key)) {
        presentationProps[key] = tableProps[key];
      }
    });

    return (
      <ProjectTable
        {...presentationProps}
        {...commonProps}
        onSortChange={createControllerCallback(
          controller,

          "setSort",

          disabled,
        )}
        onVisibleColumnsChange={
          !disabled && isCallback(tableProps.onVisibleColumnsChange)
            ? tableProps.onVisibleColumnsChange
            : null
        }
      />
    );
  }

  return (
    <ProjectListStatePanel
      state={state}
      integration={integration}
      onRefresh={onRefresh}
      onActionError={onActionError}
    />
  );
});

/* =========================================================
 * 19. Connected ProjectList
 *
 * Exactly one useProjectListController instance.
 *
 * Local state contains presentation preferences and
 * refresh feedback only, never list query state.
 * ======================================================= */

function ConnectedProjectList({
  initialQuery,

  queryAdapters,

  integration,

  enabled,

  debounceMs,

  isEmptyData,

  view: controlledView,

  defaultView,

  onViewChange,

  statisticsQueryResult,

  statusAdapter,

  categoryAdapter,

  title,

  description,

  showHeader,

  showStatistics,

  showFilters,

  showViewSwitcher,

  showRefresh,

  showReadOnlyIndicator,

  showMockIndicator,

  onFilterChange,

  onRemoveFilter,

  onClearFilters,

  onViewProject,

  onOpenWorkspace,

  onActionError,

  disabled,

  sx,
}) {
  const theme = useTheme();

  const titleId = useId();

  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const [internalView, setInternalView] = useState(() =>
    normalizeProjectListView(defaultView),
  );

  const [refreshPending, setRefreshPending] = useState(false);

  const [refreshFailed, setRefreshFailed] = useState(false);

  const refreshLock = useRef(false);

  const controller = useProjectListController({
    initialQuery,

    adapters: queryAdapters,

    enabled,

    debounceMs,

    isEmptyData,
  });

  const queryResult = resolveProjectListResult({
    controller,

    resolveListResult: integration.resolveListResult,
  });

  const queryState = resolveProjectListState({
    queryResult,

    enabled,
  });

  const page = resolveProjectListPage({
    queryResult,

    state: queryState,

    resolveListPage: integration.resolveListPage,
  });

  const expectsPage = [STATES.READY, STATES.REFRESHING, STATES.EMPTY].includes(
    queryState,
  );

  const state = expectsPage && !page ? STATES.UNAVAILABLE : queryState;

  const availability = useMemo(
    () => resolveProjectListViewAvailability(integration),

    [integration],
  );

  const isControlled = controlledView !== undefined;

  const view = normalizeProjectListView(
    isControlled ? controlledView : internalView,
  );

  const loading = state === STATES.LOADING;

  const refreshing = state === STATES.REFRESHING || refreshPending;

  const accessBlocked = [
    STATES.ACCESS_REQUIRED,

    STATES.UNAVAILABLE,

    STATES.DISABLED,

    STATES.CANCELLED,
  ].includes(state);

  const canDisplayData = [
    STATES.READY,

    STATES.REFRESHING,

    STATES.EMPTY,
  ].includes(state);

  const controlsDisabled = disabled || accessBlocked || refreshing;

  const canRefresh =
    enabled &&
    !disabled &&
    !loading &&
    !refreshing &&
    state !== STATES.ACCESS_REQUIRED &&
    state !== STATES.DISABLED &&
    isCallback(queryResult?.refresh);

  /*
   * Changing the view never calls setQuery,
   * reset, setPage or any repository operation.
   */

  const handleViewChange = useCallback(
    (nextView) => {
      if (
        disabled ||
        !isValidView(nextView) ||
        availability[nextView] !== true
      ) {
        return;
      }

      if (isControlled && !isCallback(onViewChange)) {
        return;
      }

      try {
        if (isCallback(onViewChange)) {
          const result = onViewChange(nextView);

          if (result === false || result?.success === false) {
            return;
          }

          /*
           * View change is a synchronous UI preference.
           * Async persistence belongs to the parent.
           */

          if (result && typeof result.then === "function") {
            Promise.resolve(result).catch(() =>
              notifyActionError(
                onActionError,

                "Unable to save the selected project view.",
              ),
            );

            return;
          }
        }

        if (!isControlled) {
          setInternalView(nextView);
        }
      } catch {
        void notifyActionError(
          onActionError,

          "Unable to change the project view.",
        );
      }
    },

    [availability, disabled, isControlled, onViewChange, onActionError],
  );

  const handleRefresh = useCallback(async () => {
    if (refreshLock.current || !canRefresh) {
      return false;
    }

    refreshLock.current = true;

    setRefreshPending(true);

    setRefreshFailed(false);

    try {
      const result = await queryResult.refresh();

      const success = result === true || result?.success === true;

      setRefreshFailed(!success);

      if (!success) {
        await notifyActionError(
          onActionError,

          "Unable to refresh projects.",
        );
      }

      return success;
    } catch {
      setRefreshFailed(true);

      await notifyActionError(
        onActionError,

        "Unable to refresh projects.",
      );

      return false;
    } finally {
      // eslint-disable-next-line require-atomic-updates
      refreshLock.current = false;

      setRefreshPending(false);
    }
  }, [canRefresh, queryResult, onActionError]);

  /*
   * Navigation is forwarded only to the existing
   * grid/table presentation components.
   *
   * Those components must evaluate the supplied
   * centralized navigation decisions before invoking
   * these callbacks.
   *
   * Parent callbacks must revalidate current access.
   */

  const safeViewProject =
    canDisplayData &&
    !controlsDisabled &&
    isCallback(integration.getRowBindings) &&
    isCallback(onViewProject)
      ? onViewProject
      : null;

  const safeOpenWorkspace =
    canDisplayData &&
    !controlsDisabled &&
    isCallback(integration.getRowBindings) &&
    isCallback(onOpenWorkspace)
      ? onOpenWorkspace
      : null;

  const refreshCallback = canRefresh ? handleRefresh : null;

  const isMock = canDisplayData && queryResult?.isMock === true;

  const total =
    canDisplayData &&
    Number.isSafeInteger(page?.pagination?.total) &&
    page.pagination.total >= 0
      ? page.pagination.total
      : null;

  /*
   * Statistics are independently authorized by their
   * existing query hook. Do not display them while
   * the list access state is blocked.
   */

  const canShowStatistics =
    showStatistics &&
    !accessBlocked &&
    isRecord(statisticsQueryResult) &&
    statisticsQueryResult.source === "mock" &&
    statisticsQueryResult.isMock === true &&
    statisticsQueryResult.isReadOnly === true &&
    statisticsQueryResult.isAccessRequired !== true &&
    statisticsQueryResult.isUnavailable !== true;

  const canShowFilters =
    showFilters &&
    !accessBlocked &&
    isCallback(integration.resolveFiltersModel);

  return (
    <Box
      component="section"
      aria-labelledby={showHeader ? titleId : undefined}
      aria-label={showHeader ? undefined : title}
      aria-busy={loading || refreshing}
      data-project-list={PROJECT_LIST_ID}
      data-project-list-state={state}
      data-project-list-view={view}
      sx={[
        {
          width: "100%",

          minWidth: 0,

          color: "text.primary",

          transition: reducedMotion
            ? "none"
            : theme.transitions.create("background-color"),

          "@media (prefers-reduced-motion: reduce)": {
            scrollBehavior: "auto",

            "& *, & *::before, & *::after": {
              animationDuration: "0.01ms",

              animationIterationCount: 1,

              transitionDuration: "0.01ms",
            },
          },
        },

        ...normalizeSx(sx),
      ]}
    >
      <Stack
        spacing={{
          xs: 2,

          sm: 2.5,

          lg: 3,
        }}
        sx={{ minWidth: 0 }}
      >
        {showHeader && (
          <ProjectListHeader
            title={title}
            description={description}
            titleId={titleId}
            view={view}
            availability={availability}
            total={total}
            isMock={isMock}
            refreshing={refreshing}
            disabled={disabled || accessBlocked}
            showViewSwitcher={showViewSwitcher}
            showRefresh={showRefresh}
            showReadOnlyIndicator={showReadOnlyIndicator}
            showMockIndicator={showMockIndicator}
            onViewChange={
              isControlled && !isCallback(onViewChange)
                ? null
                : handleViewChange
            }
            onRefresh={refreshCallback}
          />
        )}

        {refreshFailed && !accessBlocked && (
          <Alert severity="error" onClose={() => setRefreshFailed(false)}>
            Unable to refresh projects. Please try again.
          </Alert>
        )}

        {showMockIndicator && isMock && (
          <Alert
            severity="info"
            variant="outlined"
            icon={<ScienceOutlinedIcon />}
          >
            Mock projects are read-only. CAD geometry, manufacturing validation
            and production readiness are not verified.
          </Alert>
        )}

        {canShowStatistics && (
          <ProjectListStatistics
            queryResult={statisticsQueryResult}
            integration={integration}
            statusAdapter={statusAdapter}
            categoryAdapter={categoryAdapter}
          />
        )}

        {canShowFilters && (
          <ProjectListFilters
            controller={controller}
            integration={integration}
            disabled={controlsDisabled}
            loading={loading || refreshing}
            isDebouncing={queryResult?.isDebouncing === true}
            onFilterChange={onFilterChange}
            onRemoveFilter={onRemoveFilter}
            onClearFilters={onClearFilters}
            onActionError={onActionError}
          />
        )}

        {showFilters && !accessBlocked && !canShowFilters && (
          <Alert severity="info" variant="outlined">
            Project filters require the existing centralized query mapping.
          </Alert>
        )}

        {accessBlocked || state === STATES.ERROR ? (
          <ProjectListStatePanel
            state={state}
            integration={integration}
            onRefresh={refreshCallback}
            onActionError={onActionError}
          />
        ) : (
          <ProjectListContent
            view={view}
            state={state}
            page={page}
            controller={controller}
            integration={integration}
            disabled={controlsDisabled || loading}
            onViewProject={safeViewProject}
            onOpenWorkspace={safeOpenWorkspace}
            onRefresh={refreshCallback}
            onActionError={onActionError}
          />
        )}
      </Stack>
    </Box>
  );
}

/* =========================================================
 * 20. Main ProjectList component
 *
 * This wrapper prevents mounting the query controller
 * when its required integration contract is missing.
 *
 * No conditional hook invocation.
 * ======================================================= */

const EMPTY_OBJECT = Object.freeze({});

const ProjectList = memo(function ProjectList({
  initialQuery = EMPTY_OBJECT,

  queryAdapters = EMPTY_OBJECT,

  integration = EMPTY_OBJECT,

  enabled = true,

  debounceMs = DEFAULTS.debounceMs,

  isEmptyData = null,

  view,

  defaultView = DEFAULTS.view,

  onViewChange = null,

  statisticsQueryResult = null,

  statusAdapter = null,

  categoryAdapter = null,

  title = DEFAULTS.title,

  description = DEFAULTS.description,

  showHeader = DEFAULTS.showHeader,

  showStatistics = DEFAULTS.showStatistics,

  showFilters = DEFAULTS.showFilters,

  showViewSwitcher = DEFAULTS.showViewSwitcher,

  showRefresh = DEFAULTS.showRefresh,

  showReadOnlyIndicator = DEFAULTS.showReadOnlyIndicator,

  showMockIndicator = DEFAULTS.showMockIndicator,

  onFilterChange = null,

  onRemoveFilter = null,

  onClearFilters = null,

  onViewProject = null,

  onOpenWorkspace = null,

  onActionError = null,

  disabled = false,

  sx,
}) {
  const integrationStatus = inspectProjectListIntegration(integration);

  if (!isCallback(useProjectListController)) {
    return (
      <ProjectListUnavailable
        message={"The existing project list controller is unavailable."}
      />
    );
  }

  if (
    !integrationStatus.listResultConfigured ||
    !integrationStatus.listPageConfigured ||
    !integrationStatus.recordMappingConfigured
  ) {
    return (
      <ProjectListUnavailable
        message={
          "Project list result, page and record mapping contracts must be configured before loading projects."
        }
      />
    );
  }

  if (!isRecord(initialQuery) || !isRecord(queryAdapters)) {
    return (
      <ProjectListUnavailable
        message={"The centralized project query configuration is invalid."}
      />
    );
  }

  return (
    <ConnectedProjectList
      initialQuery={initialQuery}
      queryAdapters={queryAdapters}
      integration={integration}
      enabled={enabled}
      debounceMs={debounceMs}
      isEmptyData={isEmptyData}
      view={view}
      defaultView={defaultView}
      onViewChange={onViewChange}
      statisticsQueryResult={statisticsQueryResult}
      statusAdapter={statusAdapter}
      categoryAdapter={categoryAdapter}
      title={title}
      description={description}
      showHeader={showHeader}
      showStatistics={showStatistics}
      showFilters={showFilters}
      showViewSwitcher={showViewSwitcher}
      showRefresh={showRefresh}
      showReadOnlyIndicator={showReadOnlyIndicator}
      showMockIndicator={showMockIndicator}
      onFilterChange={onFilterChange}
      onRemoveFilter={onRemoveFilter}
      onClearFilters={onClearFilters}
      onViewProject={onViewProject}
      onOpenWorkspace={onOpenWorkspace}
      onActionError={onActionError}
      disabled={disabled}
      sx={sx}
    />
  );
});

ProjectList.displayName = "ProjectList";

/* =========================================================
 * 21. Existing source contract diagnostics
 * ======================================================= */

export function inspectProjectListSourceContracts() {
  return Object.freeze({
    projectListControllerAvailable: isCallback(useProjectListController),

    projectQueryControllerAvailable: isCallback(
      ProjectHooks.useProjectQueryController,
    ),

    projectStatisticsHookAvailable: isCallback(
      ProjectHooks.useProjectStatistics,
    ),

    projectGridAvailable: Boolean(ProjectGrid),

    projectTableAvailable: Boolean(ProjectTable),

    projectFiltersAvailable: Boolean(ProjectFilters),

    projectStatisticsAvailable: Boolean(ProjectStatistics),

    projectCardAvailable: Boolean(
      ProjectCardModule.default ?? ProjectCardModule.ProjectCard,
    ),

    projectActionMenuAvailable: Boolean(
      ProjectActionMenuModule.default ??
      ProjectActionMenuModule.ProjectActionMenu,
    ),

    projectStatusChipAvailable: Boolean(
      ProjectStatusChipModule.default ??
      ProjectStatusChipModule.ProjectStatusChip,
    ),

    projectCategoryChipAvailable: Boolean(
      ProjectCategoryChipModule.default ??
      ProjectCategoryChipModule.ProjectCategoryChip,
    ),

    sharedStateComponentAvailable: Boolean(ProjectTableState),

    sharedLoadingSkeletonAvailable: Boolean(LoadingSkeletonModule.default),

    sharedEmptyStateAvailable: Boolean(EmptyStateModule.default),

    sharedErrorStateAvailable: Boolean(ErrorStateModule.default),

    projectDisplayModelAvailable: isCallback(
      ProjectUtils.createProjectDisplayModel,
    ),

    projectRecordAdapterAvailable: isCallback(
      ProjectUtils.createProjectRecordAdapter,
    ),

    projectConfigurationAvailable: Object.keys(ProjectConfig).length > 0,

    projectConstantsAvailable: Object.keys(ProjectConstants).length > 0,

    projectPermissionsAvailable: Object.keys(ProjectPermissions).length > 0,

    projectServiceAvailable: Boolean(
      ProjectService.default ?? ProjectService.projectService,
    ),

    localSourceContractsVerified: false,
  });
}

/* =========================================================
 * 22. Integration blockers
 * ======================================================= */

export const PROJECT_LIST_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "list-controller-contract",

    path: "web/src/features/projects/hooks/useProjects.js",

    severity: "blocking",

    message:
      "Verify the exact useProjectListController return shape and configuredAdapters contract.",
  }),

  Object.freeze({
    id: "query-result-mapping",

    path: "web/src/features/projects/hooks/useProjects.js",

    severity: "blocking",

    message:
      "Provide resolveListResult using the existing controller query result.",
  }),

  Object.freeze({
    id: "repository-page-mapping",

    path: "web/src/features/projects/repositories/projectRepository.js",

    severity: "blocking",

    message:
      "Provide resolveListPage using the existing repository page contract.",
  }),

  Object.freeze({
    id: "project-record-mapping",

    path: "web/src/features/projects/utils/projectUtils.js",

    severity: "blocking",

    message:
      "Connect the centralized project display model and record adapter.",
  }),

  Object.freeze({
    id: "project-card-renderer",

    path: "web/src/features/projects/components/ProjectCard.jsx",

    severity: "blocking",

    message:
      "Verify actual ProjectCard props before configuring renderProjectCard.",
  }),

  Object.freeze({
    id: "project-table-presentation",

    path: "web/src/features/projects/components/ProjectTable.jsx",

    severity: "blocking",

    message:
      "Verify table sorting, column visibility, shared state and pagination contracts.",
  }),

  Object.freeze({
    id: "project-filter-mapping",

    path: "web/src/features/projects/components/ProjectFilters.jsx",

    severity: "blocking",

    message: "Connect existing filter, search, sorting and reset mappings.",
  }),

  Object.freeze({
    id: "project-statistics-mapping",

    path: "web/src/features/projects/components/ProjectStatistics.jsx",

    severity: "blocking",

    message:
      "Provide the authorized statistics query result and centralized statistics presentation mapper.",
  }),

  Object.freeze({
    id: "repository-availability",

    path: "web/src/features/projects/services/projectService.js",

    severity: "blocking",

    message:
      "The default project service remains unavailable until repository adapters are configured.",
  }),

  Object.freeze({
    id: "trusted-session",

    path: "web/src/features/projects/hooks/useProjects.js",

    severity: "blocking",

    message:
      "Verify trusted session lifecycle and query cache isolation before displaying records.",
  }),

  Object.freeze({
    id: "permission-mapping",

    path: "web/src/features/projects/utils/projectPermissions.js",

    severity: "blocking",

    message:
      "Connect verified centralized permission decisions to grid and table navigation.",
  }),

  Object.freeze({
    id: "action-menu-integration",

    path: "web/src/features/projects/components/ProjectActionMenu.jsx",

    severity: "blocking",

    message:
      "Verify read-only action-menu presentation and approved revision restrictions.",
  }),

  Object.freeze({
    id: "navigation-routes",

    path: "web/src/routes/AppRoutes.jsx",

    severity: "blocking",

    message: "Verify registered project details and CAD workspace routes.",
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
      "Local source inspection, lint, build and mounted UI verification remain pending.",
  }),
]);

/* =========================================================
 * 23. Integration diagnostics
 *
 * Diagnostics report configuration availability.
 * They do not certify authorization or runtime behavior.
 * ======================================================= */

export function getProjectListDiagnostics({
  integration = EMPTY_OBJECT,

  queryAdapters = EMPTY_OBJECT,

  queryResult = null,

  view = DEFAULTS.view,

  enabled = true,

  statisticsQueryResult = null,
} = {}) {
  const integrationStatus = inspectProjectListIntegration(integration);

  const availability = resolveProjectListViewAvailability(integration);

  return Object.freeze({
    id: PROJECT_LIST_ID,

    version: PROJECT_LIST_VERSION,

    policy: PROJECT_LIST_POLICY,

    contracts: inspectProjectListSourceContracts(),

    integration: integrationStatus,

    presentation: Object.freeze({
      view: normalizeProjectListView(view),

      state: resolveProjectListState({
        queryResult,

        enabled,
      }),

      gridAvailable: availability.grid,

      tableAvailable: availability.table,

      configuredQueryAdapters: Object.freeze(
        Object.keys(isRecord(queryAdapters) ? queryAdapters : {}).filter(
          (key) => isCallback(queryAdapters[key]),
        ),
      ),

      statisticsQueryProvided: isRecord(statisticsQueryResult),

      listControllerInstances: 1,

      independentRepositoryCalls: false,

      duplicateQueryState: false,

      independentFiltering: false,

      independentSorting: false,

      independentPagination: false,

      independentPermissionEvaluation: false,

      mutationsEnabled: false,

      exportsEnabled: false,

      repositoryMode: "read-only",
    }),

    verification: Object.freeze({
      localSourceInspected: false,

      controllerContractVerified: false,

      queryAdapterMappingVerified: false,

      recordMappingVerified: false,

      gridIntegrationVerified: false,

      tableIntegrationVerified: false,

      filterIntegrationVerified: false,

      statisticsIntegrationVerified: false,

      permissionIntegrationVerified: false,

      actionMenuIntegrationVerified: false,

      navigationRoutesVerified: false,

      trustedSessionVerified: false,

      repositoryAvailabilityVerified: false,

      viewSwitchingVerified: false,

      queryPreservationVerified: false,

      debouncedSearchVerified: false,

      controlledPaginationVerified: false,

      responsiveLayoutVerified: false,

      keyboardNavigationVerified: false,

      reducedMotionVerified: false,

      lightModeVerified: false,

      darkModeVerified: false,

      productionBuildVerified: false,
    }),

    blockers: PROJECT_LIST_INTEGRATION_BLOCKERS,
  });
}

/* =========================================================
 * 24. Exports
 * ======================================================= */

export { ProjectList };

export default ProjectList;

/* =========================================================
 * 25. Implementation decisions and limitations
 *
 * - Actual local source contracts were unavailable.
 *
 * - ProjectList uses the previously delivered
 *   useProjectListController hook signature.
 *
 * - Controller result extraction requires an explicit
 *   resolveListResult mapping.
 *
 * - Repository page extraction requires resolveListPage.
 *
 * - Grid and table views reuse existing components.
 *
 * - View preference is local UI state or parent-controlled.
 *   No independent list query state is introduced.
 *
 * - Multi-keyword search and debounce behavior are
 *   delegated to the existing controller and repository.
 *
 * - Filtering, sorting and pagination are not reimplemented.
 *
 * - Table presentation prop names remain unverified.
 *   The allowlist must be checked against ProjectTable.jsx.
 *
 * - Statistics are supplied by the parent to avoid
 *   duplicate statistics queries.
 *
 * - No actual permission grants are introduced.
 *
 * - Navigation decisions remain with existing utilities
 *   and must be revalidated by parent callbacks.
 *
 * - Arbitrary parent renderers and callbacks cannot be
 *   guaranteed read-only by this presentation component.
 *
 * - Approved revision immutability is delegated to
 *   existing centralized rules and child components.
 *
 * - Mutation and export execution are not implemented.
 *
 * - Session-specific refresh feedback reset and request
 *   cancellation remain the parent's responsibility.
 *
 * - Shared component export presence does not establish
 *   prop compatibility or successful integration.
 *
 * - Missing adapters intentionally prevent data rendering.
 *
 * - No additional dependencies.
 *
 * - No backend implementation.
 *
 * - No test or spec files.
 *
 * - Step 3.1.3 remains deferred.
 *
 * - ProjectEmptyState.jsx is reserved for Step 3.3.10.
 *
 * - Previous source files require no changes in this step.
 *
 * - Local runtime verification has not been executed.
 * ======================================================= */

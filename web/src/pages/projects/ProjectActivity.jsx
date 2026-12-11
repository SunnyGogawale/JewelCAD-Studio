/**
 * JewelCAD Studio
 * Phase 3 — Step 3.4.4
 * ProjectActivity.jsx
 *
 * Read-only project activity presentation.
 *
 * Local React source files are unavailable for inspection.
 * Previously delivered hook contracts are reused.
 * Actual activity schema, mappings and permissions remain
 * unverified. No repository fields are assumed.
 *
 * Shared component integration requires verified mappings.
 * Native Material UI components provide the UI fallback.
 *
 * Step 3.1.3 remains deferred.
 * Step 3.4.1 remains blocked.
 * Runtime verification remains pending.
 */

import { memo, useEffect, useId, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import TimelineRoundedIcon from "@mui/icons-material/TimelineRounded";
import TableRowsOutlinedIcon from "@mui/icons-material/TableRowsOutlined";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import FilterAltOffOutlinedIcon from "@mui/icons-material/FilterAltOffOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";

import * as PageHeaderModule from "../../components/common/PageHeader.jsx";
import * as DataTableModule from "../../components/common/DataTable.jsx";
import * as SearchFieldModule from "../../components/common/SearchField.jsx";
import * as FilterBarModule from "../../components/common/FilterBar.jsx";
import * as StatusChipModule from "../../components/common/StatusChip.jsx";
import * as LoadingSkeletonModule from "../../components/common/LoadingSkeleton.jsx";
import * as ErrorStateModule from "../../components/common/ErrorState.jsx";

import ProjectEmptyState from "../../features/projects/components/ProjectEmptyState.jsx";

import * as ProjectActivityData from "../../features/projects/data/projectActivityMockData.js";
import * as ProjectConstants from "../../features/projects/constants/projectConstants.js";
import * as ProjectConfig from "../../features/projects/config/projectConfig.js";
import * as ProjectUtils from "../../features/projects/utils/projectUtils.js";
import * as ProjectPermissions from "../../features/projects/utils/projectPermissions.js";
import * as ProjectService from "../../features/projects/services/projectService.js";
import * as ProjectHooks from "../../features/projects/hooks/useProjects.js";

/* =========================================================
 * 1. Page metadata
 * ======================================================= */

export const PROJECT_ACTIVITY_VERSION = "1.0.0";

export const PROJECT_ACTIVITY_ID = "jewelcad-project-activity";

export const PROJECT_ACTIVITY_VIEWS = Object.freeze({
  TIMELINE: "timeline",
  TABLE: "table",
});

export const PROJECT_ACTIVITY_STATES = Object.freeze({
  READY: "ready",
  EMPTY: "empty",
  LOADING: "loading",
  REFRESHING: "refreshing",
  ERROR: "error",
  CANCELLED: "cancelled",
  DISABLED: "disabled",
  UNAVAILABLE: "unavailable",
  ACCESS_REQUIRED: "access-required",
});

export const PROJECT_ACTIVITY_POLICY = Object.freeze({
  repositoryMode: "read-only",
  supportedSource: "mock",
  automaticSourceFallback: false,
  editingEnabled: false,
  deletionEnabled: false,
  exportEnabled: false,
  unsupportedNavigationEnabled: false,
  fabricateActivityRecords: false,
  clientSideSorting: false,
  clientSidePagination: false,
  clientSideFiltering: false,
  exposeRawErrors: false,
  centralizedTheme: true,
});

const STATES = PROJECT_ACTIVITY_STATES;

const VIEWS = PROJECT_ACTIVITY_VIEWS;

const EMPTY_QUERY = Object.freeze({});

const EMPTY_VALUE = "Not available";

const SOURCE_MODULES = Object.freeze({
  pageHeader: PageHeaderModule,
  dataTable: DataTableModule,
  searchField: SearchFieldModule,
  filterBar: FilterBarModule,
  statusChip: StatusChipModule,
  loadingSkeleton: LoadingSkeletonModule,
  errorState: ErrorStateModule,
  activityData: ProjectActivityData,
  constants: ProjectConstants,
  config: ProjectConfig,
  utils: ProjectUtils,
  permissions: ProjectPermissions,
  service: ProjectService,
  hooks: ProjectHooks,
});

export function getProjectActivitySourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 2. Presentation columns
 *
 * These identifiers are UI fields, not database fields.
 * Repository sort fields must be supplied by the parent.
 * ======================================================= */

export const PROJECT_ACTIVITY_COLUMNS = Object.freeze(
  [
    { id: "activity", label: "Activity" },
    { id: "type", label: "Type" },
    { id: "actor", label: "Performed by" },
    { id: "timestamp", label: "Date and time" },
    { id: "project", label: "Project" },
    { id: "revision", label: "Revision" },
    { id: "actions", label: "Actions" },
  ].map(Object.freeze),
);

/* =========================================================
 * 3. Presentation utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isCallback(value) {
  return typeof value === "function";
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 256 &&
    value.trim() === value
  );
}

function optionalText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function displayValue(value) {
  return optionalText(value) || EMPTY_VALUE;
}

function normalizeSx(value) {
  return !value ? [] : Array.isArray(value) ? value : [value];
}

function resolveSafely(callback, context) {
  if (!isCallback(callback)) {
    return null;
  }

  try {
    return callback(context) ?? null;
  } catch {
    return null;
  }
}

function isDateValue(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

/* =========================================================
 * 4. Existing query state
 *
 * Reuses previously delivered hook result flags.
 * Restricted or uncertain results never display records.
 * ======================================================= */

export function resolveProjectActivityState({
  queryResult,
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

  if (queryResult.enabled === false || queryResult.state === STATES.DISABLED) {
    return STATES.DISABLED;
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

  if (queryResult.isLoading === true || queryResult.state === STATES.LOADING) {
    return STATES.LOADING;
  }

  if (queryResult.isSuccess === true && queryResult.hasData === true) {
    if (
      queryResult.source !== "mock" ||
      queryResult.isMock !== true ||
      queryResult.isReadOnly !== true
    ) {
      return STATES.UNAVAILABLE;
    }

    if (queryResult.isRefreshing === true || queryResult.isFetching === true) {
      return STATES.REFRESHING;
    }

    return [STATES.READY, STATES.EMPTY].includes(queryResult.state)
      ? STATES.READY
      : STATES.UNAVAILABLE;
  }

  if (queryResult.isPending === true || queryResult.isFetching === true) {
    return STATES.LOADING;
  }

  return STATES.UNAVAILABLE;
}

/* =========================================================
 * 5. Activity presentation record
 *
 * Explicit UI model only.
 *
 * Required mapped fields:
 * - projectId
 * - activityId
 * - source
 * - sourceVerified
 * - readOnly
 * - isMock
 *
 * Optional presentation fields:
 * - title
 * - description
 * - type
 * - typeLabel
 * - actorLabel
 * - timestampLabel
 * - projectLabel
 * - revisionId
 * - revisionLabel
 *
 * Actual repository mappings remain parent-owned.
 * ======================================================= */

export function normalizeProjectActivityPresentation(record, projectId) {
  if (
    !isRecord(record) ||
    !isIdentifier(projectId) ||
    record.projectId !== projectId ||
    !isIdentifier(record.activityId) ||
    record.source !== "mock" ||
    record.sourceVerified !== true ||
    record.readOnly !== true ||
    record.isMock !== true
  ) {
    return null;
  }

  return Object.freeze({
    projectId,

    activityId: record.activityId,

    title: displayValue(record.title),

    description: optionalText(record.description),

    type: optionalText(record.type),

    typeLabel: displayValue(record.typeLabel),

    actorLabel: displayValue(record.actorLabel),

    timestampLabel: displayValue(record.timestampLabel),

    projectLabel: displayValue(record.projectLabel),

    revisionId: isIdentifier(record.revisionId) ? record.revisionId : null,

    revisionLabel: displayValue(record.revisionLabel),

    source: "mock",

    sourceVerified: true,

    readOnly: true,

    isMock: true,
  });
}

/* =========================================================
 * 6. Repository page mapping
 *
 * Uses the previously delivered repository page shape:
 * { records, total, page, pageSize }
 *
 * No local filtering, sorting or pagination.
 * ======================================================= */

export function resolveProjectActivityPage({
  projectId,
  queryResult,
  mapPage,
  mapRecord,
} = {}) {
  if (
    resolveProjectActivityState({
      queryResult,
    }) !== STATES.READY ||
    !isIdentifier(projectId) ||
    !isCallback(mapPage) ||
    !isCallback(mapRecord)
  ) {
    return null;
  }

  const page = resolveSafely(mapPage, {
    data: queryResult.data,
    projectId,
    sourceModules: SOURCE_MODULES,
  });

  if (
    !isRecord(page) ||
    !Array.isArray(page.records) ||
    !Number.isSafeInteger(page.total) ||
    page.total < 0 ||
    !Number.isSafeInteger(page.page) ||
    page.page < 0 ||
    !Number.isSafeInteger(page.pageSize) ||
    page.pageSize <= 0 ||
    page.records.length > page.pageSize ||
    page.records.length > page.total
  ) {
    return null;
  }

  const maximumPage = Math.max(0, Math.ceil(page.total / page.pageSize) - 1);

  if (
    page.page > maximumPage ||
    page.records.length > Math.max(0, page.total - page.page * page.pageSize)
  ) {
    return null;
  }

  const records = [];

  const identifiers = new Set();

  for (const rawRecord of page.records) {
    const mapped = resolveSafely(mapRecord, {
      record: rawRecord,
      projectId,
      sourceModules: SOURCE_MODULES,
    });

    const record = normalizeProjectActivityPresentation(mapped, projectId);

    if (!record || identifiers.has(record.activityId)) {
      return null;
    }

    identifiers.add(record.activityId);

    records.push(record);
  }

  return Object.freeze({
    records: Object.freeze(records),
    total: page.total,
    page: page.page,
    pageSize: page.pageSize,
  });
}

/* =========================================================
 * 7. Controlled filter presentation
 *
 * All actual activity types and query mappings must
 * originate from verified centralized configuration.
 *
 * Expected UI model:
 * {
 *   search: '',
 *   type: '',
 *   dateFrom: '',
 *   dateTo: '',
 *   typeOptions: [{ value, label }],
 *   searchEnabled: true,
 *   typeEnabled: true,
 *   dateEnabled: true,
 *   canClear: true
 * }
 * ======================================================= */

export function normalizeProjectActivityFilters(model) {
  if (!isRecord(model)) {
    return null;
  }

  const options = [];

  const identifiers = new Set();

  if (Array.isArray(model.typeOptions)) {
    for (const option of model.typeOptions) {
      if (
        !isRecord(option) ||
        !isIdentifier(option.value) ||
        !optionalText(option.label) ||
        identifiers.has(option.value)
      ) {
        return null;
      }

      identifiers.add(option.value);

      options.push({
        value: option.value,
        label: option.label,
      });
    }
  }

  const type = typeof model.type === "string" ? model.type : "";

  const typeRecognized = type === "" || identifiers.has(type);

  const dateFrom = optionalText(model.dateFrom);

  const dateTo = optionalText(model.dateTo);

  const datesValid =
    (!dateFrom || isDateValue(dateFrom)) &&
    (!dateTo || isDateValue(dateTo)) &&
    (!dateFrom || !dateTo || dateFrom <= dateTo);

  return {
    search: optionalText(model.search),

    type: typeRecognized ? type : "",

    dateFrom,

    dateTo,

    typeOptions: options,

    searchEnabled: model.searchEnabled === true,

    typeEnabled: model.typeEnabled === true && typeRecognized,

    dateEnabled: model.dateEnabled === true,

    datesValid,

    canClear: model.canClear === true,
  };
}

/* =========================================================
 * 8. Permission-based activity details
 *
 * The decision must match the current project,
 * activity identifier and authorization scope.
 *
 * These checks do not establish authentication.
 * ======================================================= */

export function resolveActivityDetailsAvailability({
  record,
  decision,
  authorizationScope,
  disabled = false,
} = {}) {
  const visible = Boolean(
    record &&
    isIdentifier(authorizationScope) &&
    decision?.visible === true &&
    decision?.decisionVerified === true &&
    decision?.permissionGranted === true &&
    decision?.projectId === record.projectId &&
    decision?.activityId === record.activityId &&
    decision?.authorizationScope === authorizationScope,
  );

  return {
    visible,

    enabled: Boolean(
      visible &&
      !disabled &&
      decision.enabled === true &&
      decision.capabilityAvailable === true &&
      decision.sourceAllowed === true &&
      decision.readOnlySafe === true &&
      decision.mockSafe === true,
    ),
  };
}

/* =========================================================
 * 9. Centralized theme styles
 * ======================================================= */

const PAGE_STYLES = {
  width: "100%",
  minWidth: 0,
  color: "text.primary",

  "@media (prefers-reduced-motion: reduce)": {
    scrollBehavior: "auto",

    "& *, & *::before, & *::after": {
      animationDuration: "0.01ms",
      animationIterationCount: 1,
      transitionDuration: "0.01ms",
    },
  },
};

const PANEL_STYLES = {
  minWidth: 0,
  borderRadius: 3,
  borderColor: "divider",
  backgroundColor: "background.paper",
};

const BUTTON_STYLES = {
  minHeight: 44,
  textTransform: "none",
};

/* =========================================================
 * 10. Activity type presentation
 *
 * No activity-specific semantic color or lifecycle
 * mapping is invented.
 * ======================================================= */

function ActivityTypeChip({ record, renderStatusChip }) {
  if (StatusChipModule.default && isCallback(renderStatusChip)) {
    return renderStatusChip({
      component: StatusChipModule.default,
      record,
      sourceModules: SOURCE_MODULES,
    });
  }

  return <Chip size="small" variant="outlined" label={record.typeLabel} />;
}

/* =========================================================
 * 11. Activity metadata
 * ======================================================= */

function ActivityField({ icon: Icon, label, value }) {
  return (
    <Stack
      direction="row"
      spacing={1.25}
      alignItems="flex-start"
      sx={{ minWidth: 0 }}
    >
      {Icon && (
        <Icon
          aria-hidden="true"
          fontSize="small"
          sx={{
            color: "text.secondary",
            flexShrink: 0,
            mt: 0.25,
          }}
        />
      )}

      <Box sx={{ minWidth: 0 }}>
        <Typography component="dt" variant="caption" color="text.secondary">
          {label}
        </Typography>

        <Typography
          component="dd"
          variant="body2"
          fontWeight={600}
          sx={{
            m: 0,
            mt: 0.25,
            overflowWrap: "anywhere",
          }}
        >
          {displayValue(value)}
        </Typography>
      </Box>
    </Stack>
  );
}

/* =========================================================
 * 12. Page header
 * ======================================================= */

function ActivityHeader({
  titleId,
  onRefresh,
  refreshing,
  disabled,
  renderPageHeader,
}) {
  const refreshAction = (
    <Button
      variant="outlined"
      startIcon={<RefreshRoundedIcon />}
      disabled={disabled || refreshing || !isCallback(onRefresh)}
      onClick={onRefresh}
      sx={BUTTON_STYLES}
    >
      {refreshing ? "Refreshing..." : "Refresh"}
    </Button>
  );

  if (PageHeaderModule.default && isCallback(renderPageHeader)) {
    return renderPageHeader({
      component: PageHeaderModule.default,
      title: "Project activity",
      titleId,
      description: "Review recorded jewellery project activity.",
      actions: refreshAction,
    });
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        ...PANEL_STYLES,
        p: { xs: 2, sm: 3 },
      }}
    >
      <Stack
        direction={{
          xs: "column",
          sm: "row",
        }}
        alignItems={{
          xs: "stretch",
          sm: "center",
        }}
        justifyContent="space-between"
        spacing={2}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 52,
              height: 52,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: 3,
              color: "primary.main",
              bgcolor: "action.selected",
            }}
          >
            <TimelineRoundedIcon aria-hidden="true" />
          </Box>

          <Box>
            <Typography
              id={titleId}
              component="h1"
              variant="h5"
              fontWeight={700}
            >
              Project activity
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Review recorded jewellery project activity.
            </Typography>
          </Box>
        </Stack>

        {refreshAction}
      </Stack>
    </Paper>
  );
}

/* =========================================================
 * 13. Controlled activity filters
 *
 * Search input is immediate.
 * Debouncing is delegated to useProjectActivities.
 *
 * Date values are submitted atomically.
 * Invalid ranges are never submitted.
 * ======================================================= */

export const ProjectActivityFilters = memo(function ProjectActivityFilters({
  model,
  onSearchChange,
  onTypeChange,
  onDateRangeChange,
  onClearFilters,
  renderSearchField,
  renderFilterBar,
  disabled = false,
  isDebouncing = false,
}) {
  const [dateFrom, setDateFrom] = useState(model?.dateFrom ?? "");

  const [dateTo, setDateTo] = useState(model?.dateTo ?? "");

  useEffect(() => {
    setDateFrom(model?.dateFrom ?? "");
    setDateTo(model?.dateTo ?? "");
  }, [model?.dateFrom, model?.dateTo]);

  if (!model) {
    return null;
  }

  const invalidRange =
    Boolean(dateFrom) && Boolean(dateTo) && dateFrom > dateTo;

  const invalidDates =
    (dateFrom && !isDateValue(dateFrom)) || (dateTo && !isDateValue(dateTo));

  const canApplyDates =
    !disabled &&
    model.dateEnabled &&
    !invalidRange &&
    !invalidDates &&
    isCallback(onDateRangeChange);

  const searchDisabled =
    disabled || !model.searchEnabled || !isCallback(onSearchChange);

  const searchProps = {
    value: model.search,

    onChange: onSearchChange,

    disabled: searchDisabled,

    placeholder: "Search activity...",

    loading: isDebouncing,
  };

  const searchField =
    SearchFieldModule.default && isCallback(renderSearchField) ? (
      renderSearchField({
        component: SearchFieldModule.default,
        ...searchProps,
      })
    ) : (
      <TextField
        fullWidth
        size="small"
        label="Search activity"
        value={model.search}
        disabled={searchDisabled}
        onChange={(event) => onSearchChange(event.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
    );

  const filters = (
    <Stack spacing={2}>
      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "2fr 1fr 1fr 1fr",
          },

          gap: 2,
        }}
      >
        {searchField}

        <TextField
          select
          fullWidth
          size="small"
          label="Activity type"
          value={model.type}
          disabled={disabled || !model.typeEnabled || !isCallback(onTypeChange)}
          onChange={(event) => onTypeChange(event.target.value)}
        >
          <MenuItem value="">All activity types</MenuItem>

          {model.typeOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          fullWidth
          size="small"
          type="date"
          label="From date"
          value={dateFrom}
          error={Boolean(invalidRange)}
          disabled={
            disabled || !model.dateEnabled || !isCallback(onDateRangeChange)
          }
          onChange={(event) => setDateFrom(event.target.value)}
          slotProps={{
            inputLabel: {
              shrink: true,
            },
          }}
        />

        <TextField
          fullWidth
          size="small"
          type="date"
          label="To date"
          value={dateTo}
          error={Boolean(invalidRange)}
          disabled={
            disabled || !model.dateEnabled || !isCallback(onDateRangeChange)
          }
          onChange={(event) => setDateTo(event.target.value)}
          slotProps={{
            inputLabel: {
              shrink: true,
            },
          }}
        />
      </Box>

      {invalidRange && (
        <Alert severity="warning">
          From date must not be later than To date.
        </Alert>
      )}

      {invalidDates && (
        <Alert severity="warning">Enter valid calendar dates.</Alert>
      )}

      <Stack
        direction="row"
        flexWrap="wrap"
        useFlexGap
        gap={1}
        justifyContent="flex-end"
      >
        <Button
          variant="outlined"
          disabled={!canApplyDates}
          onClick={() =>
            onDateRangeChange({
              dateFrom,
              dateTo,
            })
          }
          sx={BUTTON_STYLES}
        >
          Apply date range
        </Button>

        <Button
          color="inherit"
          startIcon={<FilterAltOffOutlinedIcon />}
          disabled={disabled || !model.canClear || !isCallback(onClearFilters)}
          onClick={() => {
            setDateFrom("");
            setDateTo("");
            onClearFilters();
          }}
          sx={BUTTON_STYLES}
        >
          Clear filters
        </Button>
      </Stack>

      {isDebouncing && (
        <Typography role="status" variant="caption" color="text.secondary">
          Updating search results...
        </Typography>
      )}
    </Stack>
  );

  if (FilterBarModule.default && isCallback(renderFilterBar)) {
    return renderFilterBar({
      component: FilterBarModule.default,
      model,
      children: filters,
      disabled,
    });
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        ...PANEL_STYLES,
        p: { xs: 2, sm: 2.5 },
      }}
    >
      {filters}
    </Paper>
  );
});

/* =========================================================
 * 14. Activity view toolbar
 * ======================================================= */

function ActivityToolbar({ view, onViewChange, total, disabled }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        ...PANEL_STYLES,
        p: 2,
      }}
    >
      <Stack
        direction={{
          xs: "column",
          sm: "row",
        }}
        justifyContent="space-between"
        alignItems={{
          xs: "stretch",
          sm: "center",
        }}
        spacing={2}
      >
        <Typography variant="body2" color="text.secondary">
          {total} activity {total === 1 ? "record" : "records"}
        </Typography>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={view}
          disabled={disabled}
          aria-label="Activity presentation"
          onChange={(_event, nextView) => {
            if (Object.values(VIEWS).includes(nextView)) {
              onViewChange(nextView);
            }
          }}
          sx={{
            "& .MuiToggleButton-root": {
              minHeight: 44,
              gap: 1,
              textTransform: "none",
            },
          }}
        >
          <ToggleButton value={VIEWS.TIMELINE} aria-label="Timeline view">
            <TimelineRoundedIcon fontSize="small" />
            Timeline
          </ToggleButton>

          <ToggleButton value={VIEWS.TABLE} aria-label="Table view">
            <TableRowsOutlinedIcon fontSize="small" />
            Table
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>
    </Paper>
  );
}

/* =========================================================
 * 15. Permission-controlled details button
 * ======================================================= */

function ActivityDetailsButton({
  record,
  getActivityDecision,
  authorizationScope,
  onViewActivity,
  disabled,
}) {
  const decision = resolveSafely(getActivityDecision, {
    record,
    authorizationScope,
    sourceModules: SOURCE_MODULES,
  });

  const availability = resolveActivityDetailsAvailability({
    record,
    decision,
    authorizationScope,
    disabled: disabled || !isCallback(onViewActivity),
  });

  if (!availability.visible) {
    return null;
  }

  return (
    <Button
      variant="outlined"
      size="small"
      startIcon={<VisibilityOutlinedIcon />}
      disabled={!availability.enabled}
      onClick={() => onViewActivity(record.activityId)}
      aria-label={`View ${record.title}`}
      sx={BUTTON_STYLES}
    >
      View details
    </Button>
  );
}

/* =========================================================
 * 16. Responsive activity timeline
 *
 * Repository order is preserved.
 * Chronological ordering must be configured upstream.
 * ======================================================= */

export const ProjectActivityTimeline = memo(function ProjectActivityTimeline({
  records,
  getActivityDecision,
  authorizationScope,
  onViewActivity,
  renderStatusChip,
  disabled = false,
}) {
  return (
    <Box
      component="ol"
      aria-label="Project activity timeline"
      sx={{
        listStyle: "none",
        m: 0,
        p: 0,
      }}
    >
      {records.map((record, index) => (
        <Box
          component="li"
          key={record.activityId}
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "24px minmax(0, 1fr)",
              sm: "40px minmax(0, 1fr)",
            },

            columnGap: { xs: 1, sm: 2 },
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              position: "relative",
              display: "flex",
              justifyContent: "center",
              pt: 3,
            }}
          >
            {index < records.length - 1 && (
              <Box
                sx={{
                  position: "absolute",
                  top: 40,
                  bottom: 0,
                  width: 2,
                  bgcolor: "divider",
                }}
              />
            )}

            <Box
              sx={{
                width: 16,
                height: 16,
                zIndex: 1,
                borderRadius: "50%",
                bgcolor: "primary.main",
                border: "3px solid",
                borderColor: "background.paper",
                boxShadow: 1,
              }}
            />
          </Box>

          <Paper
            variant="outlined"
            sx={{
              ...PANEL_STYLES,
              p: { xs: 2, sm: 3 },
              mb: 2,
            }}
          >
            <Stack spacing={2}>
              <Stack
                direction={{
                  xs: "column",
                  sm: "row",
                }}
                alignItems={{
                  xs: "flex-start",
                  sm: "center",
                }}
                justifyContent="space-between"
                spacing={1.5}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  sx={{ minWidth: 0 }}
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
                      bgcolor: "action.selected",
                    }}
                  >
                    <HistoryRoundedIcon />
                  </Box>

                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      component="h3"
                      variant="subtitle1"
                      fontWeight={700}
                      sx={{
                        overflowWrap: "anywhere",
                      }}
                    >
                      {record.title}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      {record.timestampLabel}
                    </Typography>
                  </Box>
                </Stack>

                <ActivityTypeChip
                  record={record}
                  renderStatusChip={renderStatusChip}
                />
              </Stack>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {record.description || "Activity description unavailable."}
              </Typography>

              <Divider />

              <Box
                component="dl"
                sx={{
                  m: 0,
                  display: "grid",

                  gridTemplateColumns: {
                    xs: "minmax(0, 1fr)",
                    sm: "repeat(2, minmax(0, 1fr))",
                    lg: "repeat(3, minmax(0, 1fr))",
                  },

                  gap: 2,
                }}
              >
                <ActivityField
                  icon={PersonOutlineRoundedIcon}
                  label="Performed by"
                  value={record.actorLabel}
                />

                <ActivityField
                  icon={FolderOutlinedIcon}
                  label="Project"
                  value={record.projectLabel}
                />

                <ActivityField
                  icon={LayersOutlinedIcon}
                  label="Revision"
                  value={record.revisionLabel}
                />
              </Box>

              <Box>
                <ActivityDetailsButton
                  record={record}
                  getActivityDecision={getActivityDecision}
                  authorizationScope={authorizationScope}
                  onViewActivity={onViewActivity}
                  disabled={disabled}
                />
              </Box>
            </Stack>
          </Paper>
        </Box>
      ))}
    </Box>
  );
});

/* =========================================================
 * 17. Controlled activity table
 * ======================================================= */

export const ProjectActivityTable = memo(function ProjectActivityTable({
  records,
  sort,
  sortFields,
  onSortChange,
  getActivityDecision,
  authorizationScope,
  onViewActivity,
  renderDataTable,
  renderStatusChip,
  disabled = false,
}) {
  function renderCell(record, columnId) {
    switch (columnId) {
      case "activity":
        return (
          <Stack spacing={0.5}>
            <Typography variant="body2" fontWeight={700}>
              {record.title}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                minWidth: 180,
                maxWidth: 320,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
              }}
            >
              {record.description || EMPTY_VALUE}
            </Typography>
          </Stack>
        );

      case "type":
        return (
          <ActivityTypeChip
            record={record}
            renderStatusChip={renderStatusChip}
          />
        );

      case "actor":
        return record.actorLabel;

      case "timestamp":
        return record.timestampLabel;

      case "project":
        return record.projectLabel;

      case "revision":
        return record.revisionLabel;

      case "actions":
        return (
          <ActivityDetailsButton
            record={record}
            getActivityDecision={getActivityDecision}
            authorizationScope={authorizationScope}
            onViewActivity={onViewActivity}
            disabled={disabled}
          />
        );

      default:
        return EMPTY_VALUE;
    }
  }

  if (DataTableModule.default && isCallback(renderDataTable)) {
    return renderDataTable({
      component: DataTableModule.default,
      records,
      columns: PROJECT_ACTIVITY_COLUMNS,
      renderCell,
      sort,
      sortFields,
      onSortChange,
      disabled,
      externalPagination: true,
      externalToolbar: true,
      clientSideProcessing: false,
    });
  }

  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      tabIndex={0}
      aria-label="Scrollable project activity table"
      sx={{
        ...PANEL_STYLES,
        maxHeight: 640,
        overflow: "auto",

        "&:focus-visible": {
          outline: "2px solid",
          outlineColor: "primary.main",
        },
      }}
    >
      <Table
        stickyHeader
        aria-label="Project activity records"
        sx={{ minWidth: 960 }}
      >
        <TableHead>
          <TableRow>
            {PROJECT_ACTIVITY_COLUMNS.map((column) => {
              const field = sortFields?.[column.id];

              const sortable =
                column.id !== "actions" &&
                isIdentifier(field) &&
                isCallback(onSortChange) &&
                !disabled;

              const active =
                sortable &&
                sort?.field === field &&
                ["asc", "desc"].includes(sort?.direction);

              return (
                <TableCell
                  key={column.id}
                  sortDirection={active ? sort.direction : false}
                  sx={{
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  {sortable ? (
                    <TableSortLabel
                      active={active}
                      direction={active ? sort.direction : "asc"}
                      onClick={() =>
                        onSortChange({
                          field,

                          direction:
                            active && sort.direction === "asc" ? "desc" : "asc",
                        })
                      }
                    >
                      {column.label}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                </TableCell>
              );
            })}
          </TableRow>
        </TableHead>

        <TableBody>
          {records.map((record) => (
            <TableRow hover key={record.activityId}>
              {PROJECT_ACTIVITY_COLUMNS.map((column) => (
                <TableCell
                  key={column.id}
                  sx={{
                    py: 2,
                    verticalAlign: "top",
                  }}
                >
                  {renderCell(record, column.id)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
});

/* =========================================================
 * 18. Controlled pagination
 * ======================================================= */

function ActivityPagination({
  page,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
  disabled,
}) {
  const options = Array.isArray(pageSizeOptions)
    ? pageSizeOptions.filter(
        (value) => Number.isSafeInteger(value) && value > 0,
      )
    : [];

  const rowsPerPageOptions = [...new Set([...options, page.pageSize])].sort(
    (first, second) => first - second,
  );

  return (
    <Paper
      variant="outlined"
      sx={{
        ...PANEL_STYLES,
        overflow: "hidden",
      }}
    >
      <TablePagination
        component="div"
        count={page.total}
        page={page.page}
        rowsPerPage={page.pageSize}
        rowsPerPageOptions={
          !disabled && isCallback(onPageSizeChange)
            ? rowsPerPageOptions
            : [page.pageSize]
        }
        disabled={disabled || !isCallback(onPageChange)}
        onPageChange={(_event, nextPage) => {
          if (!disabled && isCallback(onPageChange)) {
            onPageChange(nextPage);
          }
        }}
        onRowsPerPageChange={(event) => {
          const nextSize = Number(event.target.value);

          if (
            !disabled &&
            isCallback(onPageSizeChange) &&
            rowsPerPageOptions.includes(nextSize)
          ) {
            onPageSizeChange(nextSize);
          }
        }}
        sx={{
          "& .MuiTablePagination-toolbar": {
            flexWrap: "wrap",
            justifyContent: "flex-end",
            rowGap: 1,
            py: 1,
          },
        }}
      />
    </Paper>
  );
}

/* =========================================================
 * 19. Unsupported actions
 *
 * No execution handlers are attached.
 * ======================================================= */

function UnsupportedActivityActions() {
  return (
    <Stack spacing={1}>
      <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
        <Button
          disabled
          variant="outlined"
          startIcon={<EditOutlinedIcon />}
          sx={BUTTON_STYLES}
        >
          Edit activity
        </Button>

        <Button
          disabled
          variant="outlined"
          startIcon={<DeleteOutlineRoundedIcon />}
          sx={BUTTON_STYLES}
        >
          Delete activity
        </Button>

        <Button
          disabled
          variant="outlined"
          startIcon={<FileDownloadOutlinedIcon />}
          sx={BUTTON_STYLES}
        >
          Export activity
        </Button>
      </Stack>

      <Typography variant="caption" color="text.secondary">
        Activity records cannot be modified through this read-only interface.
      </Typography>
    </Stack>
  );
}

/* =========================================================
 * 20. Activity detail presentation
 *
 * Detail records must independently match the
 * selected project and activity.
 * ======================================================= */

function ActivityDetailContent({
  projectId,
  activityId,
  queryResult,
  mapDetailRecord,
  renderStatusChip,
}) {
  const state = resolveProjectActivityState({
    queryResult,
  });

  if (state !== STATES.READY) {
    return (
      <ProjectEmptyState
        state={state}
        showCreateAction={false}
        showContextIndicators={false}
        variant="compact"
        onRetry={
          [STATES.ERROR, STATES.CANCELLED].includes(state)
            ? queryResult?.refresh
            : null
        }
      />
    );
  }

  const mapped = resolveSafely(mapDetailRecord, {
    record: queryResult.data,
    projectId,
    activityId,
    sourceModules: SOURCE_MODULES,
  });

  const record = normalizeProjectActivityPresentation(mapped, projectId);

  if (!record || record.activityId !== activityId) {
    return (
      <ProjectEmptyState
        state="unavailable"
        showCreateAction={false}
        variant="compact"
      />
    );
  }

  return (
    <Stack spacing={2.5}>
      <Typography component="h2" variant="h6" fontWeight={700}>
        {record.title}
      </Typography>

      <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
        <ActivityTypeChip record={record} renderStatusChip={renderStatusChip} />

        <Chip
          size="small"
          variant="outlined"
          icon={<LockOutlinedIcon />}
          label="Read-only"
        />

        <Chip
          size="small"
          color="info"
          variant="outlined"
          icon={<ScienceOutlinedIcon />}
          label="Mock data"
        />
      </Stack>

      <Divider />

      <Box
        component="dl"
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            sm: "repeat(2, minmax(0, 1fr))",
          },

          gap: 3,
          m: 0,
        }}
      >
        <ActivityField
          icon={PersonOutlineRoundedIcon}
          label="Performed by"
          value={record.actorLabel}
        />

        <ActivityField
          icon={CalendarTodayOutlinedIcon}
          label="Date and time"
          value={record.timestampLabel}
        />

        <ActivityField
          icon={FolderOutlinedIcon}
          label="Project"
          value={record.projectLabel}
        />

        <ActivityField
          icon={LayersOutlinedIcon}
          label="Revision"
          value={record.revisionLabel}
        />
      </Box>

      <Divider />

      <Typography variant="subtitle2" fontWeight={700}>
        Activity description
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
          lineHeight: 1.8,
        }}
      >
        {record.description || "Activity description unavailable."}
      </Typography>

      <Alert severity="info" variant="outlined">
        This is a read-only mock activity record, not a verified production
        audit entry.
      </Alert>
    </Stack>
  );
}

/* =========================================================
 * 21. Lazy activity detail query
 *
 * Mounted only while the selected activity is permitted.
 * No per-row queries are introduced.
 * ======================================================= */

function ConnectedActivityDetail({ projectId, activityId, ...props }) {
  const queryResult = ProjectHooks.useProjectActivity(projectId, activityId, {
    enabled: true,
  });

  return (
    <ActivityDetailContent
      {...props}
      projectId={projectId}
      activityId={activityId}
      queryResult={queryResult}
    />
  );
}

/* =========================================================
 * 22. Activity detail dialog
 *
 * Parent-owned detail results are supported to avoid
 * duplicate detail queries.
 * ======================================================= */

function ActivityDetailDialog({
  projectId,
  activityId,
  detailQueryResult,
  mapDetailRecord,
  renderStatusChip,
  onClose,
}) {
  const titleId = useId();

  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      onClose={onClose}
      aria-labelledby={titleId}
    >
      <DialogTitle id={titleId}>Activity details</DialogTitle>

      <DialogContent dividers>
        {detailQueryResult !== undefined ? (
          <ActivityDetailContent
            projectId={projectId}
            activityId={activityId}
            queryResult={detailQueryResult}
            mapDetailRecord={mapDetailRecord}
            renderStatusChip={renderStatusChip}
          />
        ) : isCallback(ProjectHooks.useProjectActivity) &&
          isCallback(mapDetailRecord) ? (
          <ConnectedActivityDetail
            projectId={projectId}
            activityId={activityId}
            mapDetailRecord={mapDetailRecord}
            renderStatusChip={renderStatusChip}
          />
        ) : (
          <ProjectEmptyState
            state="unavailable"
            showCreateAction={false}
            variant="compact"
          />
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} sx={BUTTON_STYLES}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* =========================================================
 * 23. Loading, empty and restricted states
 * ======================================================= */

function ActivityState({
  state,
  confirmedEmpty = false,
  onRefresh,
  renderLoadingSkeleton,
  renderErrorState,
  disabled = false,
}) {
  if (state === STATES.EMPTY && confirmedEmpty) {
    return (
      <Paper
        variant="outlined"
        role="status"
        sx={{
          ...PANEL_STYLES,
          minHeight: 280,
          p: 3,
          display: "grid",
          placeItems: "center",
        }}
      >
        <Stack
          spacing={2}
          alignItems="center"
          textAlign="center"
          sx={{ maxWidth: 420 }}
        >
          <TimelineRoundedIcon
            aria-hidden="true"
            sx={{
              fontSize: 64,
              color: "primary.main",
            }}
          />

          <Typography component="h2" variant="h6" fontWeight={700}>
            No matching activity records
          </Typography>

          <Typography variant="body2" color="text.secondary">
            No activity records were returned for the current confirmed query.
          </Typography>

          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            disabled={disabled || !isCallback(onRefresh)}
            onClick={onRefresh}
            sx={BUTTON_STYLES}
          >
            Refresh activity
          </Button>
        </Stack>
      </Paper>
    );
  }

  return (
    <ProjectEmptyState
      state={state === STATES.EMPTY ? STATES.UNAVAILABLE : state}
      disabled={disabled}
      showCreateAction={false}
      showContextIndicators={false}
      minimumHeight={320}
      onRefresh={onRefresh}
      onRetry={onRefresh}
      renderLoadingSkeleton={renderLoadingSkeleton}
      renderErrorState={renderErrorState}
    />
  );
}

/* =========================================================
 * 24. Main presentation component
 *
 * This component does not own repository list queries.
 *
 * Query, filters, sorting and pagination remain
 * controlled by the parent.
 * ======================================================= */

export const ProjectActivityContent = memo(function ProjectActivityContent({
  projectId,

  authorizationScope,

  queryResult = null,

  detailQueryResult,

  mapPage = null,

  mapRecord = null,

  mapDetailRecord = null,

  getActivityDecision = null,

  filterModel = null,

  onSearchChange = null,

  onTypeChange = null,

  onDateRangeChange = null,

  onClearFilters = null,

  sort = null,

  sortFields = null,

  onSortChange = null,

  pageSizeOptions = [],

  onPageChange = null,

  onPageSizeChange = null,

  renderPageHeader = null,

  renderDataTable = null,

  renderSearchField = null,

  renderFilterBar = null,

  renderStatusChip = null,

  renderLoadingSkeleton = null,

  renderErrorState = null,

  showUnsupportedActions = false,

  defaultView = VIEWS.TIMELINE,

  enabled = true,

  disabled = false,

  sx,
}) {
  const titleId = useId();

  const [view, setView] = useState(() =>
    Object.values(VIEWS).includes(defaultView) ? defaultView : VIEWS.TIMELINE,
  );

  const [selectedActivityId, setSelectedActivityId] = useState(null);

  const state = resolveProjectActivityState({
    queryResult,
    enabled,
  });

  const page =
    state === STATES.READY
      ? resolveProjectActivityPage({
          projectId,
          queryResult,
          mapPage,
          mapRecord,
        })
      : null;

  const resolvedState =
    state !== STATES.READY
      ? state
      : !page
        ? STATES.UNAVAILABLE
        : page.total === 0
          ? STATES.EMPTY
          : STATES.READY;

  const canShowRecords = resolvedState === STATES.READY;

  const confirmedEmpty =
    resolvedState === STATES.EMPTY &&
    page?.total === 0 &&
    page.records.length === 0;

  const filtersAvailable =
    canShowRecords ||
    confirmedEmpty ||
    resolvedState === STATES.LOADING ||
    resolvedState === STATES.REFRESHING;

  const filters = filtersAvailable
    ? normalizeProjectActivityFilters(filterModel)
    : null;

  const selectedRecord = canShowRecords
    ? page.records.find((record) => record.activityId === selectedActivityId)
    : null;

  const selectedDecision = selectedRecord
    ? resolveSafely(getActivityDecision, {
        record: selectedRecord,
        authorizationScope,
        sourceModules: SOURCE_MODULES,
      })
    : null;

  const selectedAvailability = resolveActivityDetailsAvailability({
    record: selectedRecord,
    decision: selectedDecision,
    authorizationScope,
    disabled,
  });

  const detailAllowed = Boolean(selectedRecord) && selectedAvailability.enabled;

  useEffect(() => {
    if (selectedActivityId && !detailAllowed) {
      setSelectedActivityId(null);
    }
  }, [selectedActivityId, detailAllowed]);

  const canRefresh =
    enabled &&
    !disabled &&
    [STATES.READY, STATES.EMPTY, STATES.ERROR, STATES.CANCELLED].includes(
      resolvedState,
    ) &&
    isCallback(queryResult?.refresh);

  const refreshCallback = canRefresh ? queryResult.refresh : null;

  function closeActivityDetails() {
    setSelectedActivityId(null);
  }

  function handleViewActivity(activityId) {
    if (disabled || !canShowRecords) {
      return;
    }

    const record = page.records.find((item) => item.activityId === activityId);

    if (!record) {
      return;
    }

    const decision = resolveSafely(getActivityDecision, {
      record,
      authorizationScope,
      sourceModules: SOURCE_MODULES,
    });

    const availability = resolveActivityDetailsAvailability({
      record,
      decision,
      authorizationScope,
      disabled,
    });

    if (availability.enabled) {
      setSelectedActivityId(activityId);
    }
  }

  const presentationProps = {
    records: page?.records ?? [],

    getActivityDecision,

    authorizationScope,

    onViewActivity: handleViewActivity,

    renderStatusChip,

    disabled,
  };

  return (
    <Box
      component="section"
      aria-labelledby={titleId}
      aria-busy={[STATES.LOADING, STATES.REFRESHING].includes(resolvedState)}
      data-project-activity={PROJECT_ACTIVITY_ID}
      data-project-activity-state={resolvedState}
      sx={[PAGE_STYLES, ...normalizeSx(sx)]}
    >
      <Stack spacing={{ xs: 2, md: 3 }}>
        <ActivityHeader
          titleId={titleId}
          onRefresh={refreshCallback}
          refreshing={resolvedState === STATES.REFRESHING}
          disabled={disabled}
          renderPageHeader={renderPageHeader}
        />

        {(canShowRecords || confirmedEmpty) && (
          <Alert severity="info" variant="outlined" icon={<LockOutlinedIcon />}>
            Activity history uses read-only mock data. Editing, deletion, export
            and unsupported navigation are unavailable.
          </Alert>
        )}

        {filters && (
          <ProjectActivityFilters
            model={filters}
            onSearchChange={onSearchChange}
            onTypeChange={onTypeChange}
            onDateRangeChange={onDateRangeChange}
            onClearFilters={onClearFilters}
            renderSearchField={renderSearchField}
            renderFilterBar={renderFilterBar}
            isDebouncing={queryResult?.isDebouncing === true}
            disabled={disabled}
          />
        )}

        {canShowRecords ? (
          <>
            <ActivityToolbar
              view={view}
              onViewChange={setView}
              total={page.total}
              disabled={disabled}
            />

            {page.records.length === 0 ? (
              <Alert severity="info">
                No activity records are available on the current page.
              </Alert>
            ) : view === VIEWS.TIMELINE ? (
              <ProjectActivityTimeline {...presentationProps} />
            ) : (
              <ProjectActivityTable
                {...presentationProps}
                sort={sort}
                sortFields={sortFields}
                onSortChange={
                  isCallback(onSortChange)
                    ? (nextSort) => {
                        closeActivityDetails();
                        onSortChange(nextSort);
                      }
                    : null
                }
                renderDataTable={renderDataTable}
              />
            )}

            <ActivityPagination
              page={page}
              pageSizeOptions={pageSizeOptions}
              onPageChange={
                isCallback(onPageChange)
                  ? (nextPage) => {
                      closeActivityDetails();
                      onPageChange(nextPage);
                    }
                  : null
              }
              onPageSizeChange={
                isCallback(onPageSizeChange)
                  ? (nextSize) => {
                      closeActivityDetails();
                      onPageSizeChange(nextSize);
                    }
                  : null
              }
              disabled={disabled}
            />

            {showUnsupportedActions && <UnsupportedActivityActions />}
          </>
        ) : (
          <ActivityState
            state={resolvedState}
            confirmedEmpty={confirmedEmpty}
            onRefresh={refreshCallback}
            disabled={disabled}
            renderLoadingSkeleton={renderLoadingSkeleton}
            renderErrorState={renderErrorState}
          />
        )}
      </Stack>

      {detailAllowed && (
        <ActivityDetailDialog
          key={`${authorizationScope}:${selectedRecord.activityId}`}
          projectId={projectId}
          activityId={selectedRecord.activityId}
          detailQueryResult={detailQueryResult}
          mapDetailRecord={mapDetailRecord}
          renderStatusChip={renderStatusChip}
          onClose={closeActivityDetails}
        />
      )}
    </Box>
  );
});

/* =========================================================
 * 25. Connected activity page
 *
 * Exactly one existing useProjectActivities hook.
 *
 * Debouncing is delegated to the existing hook.
 * No duplicate repository query or local timer is created.
 * ======================================================= */

function ConnectedProjectActivity({
  projectId,
  query,
  enabled,
  debounceMs,
  ...props
}) {
  const queryResult = ProjectHooks.useProjectActivities(projectId, query, {
    enabled,
    debounceMs,
  });

  return (
    <ProjectActivityContent
      {...props}
      projectId={projectId}
      queryResult={queryResult}
      enabled={enabled}
    />
  );
}

/* =========================================================
 * 26. Main ProjectActivity page
 *
 * Supports parent-owned and connected query modes.
 *
 * authorizationScope is an opaque parent-provided
 * identifier that must change whenever the trusted
 * principal or authorization scope changes.
 *
 * It is used for UI state isolation, not authentication.
 *
 * No route parameters or direct repository fields
 * are assumed.
 * ======================================================= */

const ProjectActivity = memo(function ProjectActivity({
  projectId = null,

  authorizationScope = null,

  query = EMPTY_QUERY,

  queryResult,

  mapPage = null,

  mapRecord = null,

  debounceMs = 350,

  enabled = true,

  disabled = false,

  sx,

  ...props
}) {
  const mappingsAvailable =
    isIdentifier(projectId) && isCallback(mapPage) && isCallback(mapRecord);

  if (!enabled || !mappingsAvailable || !isIdentifier(authorizationScope)) {
    const state = !enabled
      ? STATES.DISABLED
      : !isIdentifier(authorizationScope)
        ? STATES.ACCESS_REQUIRED
        : STATES.UNAVAILABLE;

    return (
      <Box sx={[PAGE_STYLES, ...normalizeSx(sx)]}>
        <ActivityState state={state} disabled={disabled} />
      </Box>
    );
  }

  const scopeKey = JSON.stringify([authorizationScope, projectId]);

  const sharedProps = {
    ...props,
    projectId,
    authorizationScope,
    mapPage,
    mapRecord,
    enabled,
    disabled,
    sx,
  };

  if (queryResult !== undefined) {
    return (
      <ProjectActivityContent
        key={scopeKey}
        {...sharedProps}
        queryResult={queryResult}
      />
    );
  }

  if (!isCallback(ProjectHooks.useProjectActivities)) {
    return <ProjectEmptyState state="unavailable" showCreateAction={false} />;
  }

  const safeDebounceMs = Number.isFinite(debounceMs)
    ? Math.max(0, Math.min(2000, debounceMs))
    : 350;

  return (
    <ConnectedProjectActivity
      key={scopeKey}
      {...sharedProps}
      query={query}
      debounceMs={safeDebounceMs}
    />
  );
});

ProjectActivity.displayName = "ProjectActivity";

/* =========================================================
 * 27. Integration diagnostics
 *
 * Export availability does not establish verified
 * compatibility, authorization or runtime completion.
 * ======================================================= */

export function getProjectActivityDiagnostics({
  projectId = null,
  authorizationScope = null,
  mapPage = null,
  mapRecord = null,
  mapDetailRecord = null,
  getActivityDecision = null,
} = {}) {
  return Object.freeze({
    id: PROJECT_ACTIVITY_ID,

    version: PROJECT_ACTIVITY_VERSION,

    policy: PROJECT_ACTIVITY_POLICY,

    contracts: Object.freeze({
      useProjectActivitiesAvailable: isCallback(
        ProjectHooks.useProjectActivities,
      ),

      useProjectActivityAvailable: isCallback(ProjectHooks.useProjectActivity),

      pageHeaderAvailable: Boolean(PageHeaderModule.default),

      dataTableAvailable: Boolean(DataTableModule.default),

      searchFieldAvailable: Boolean(SearchFieldModule.default),

      filterBarAvailable: Boolean(FilterBarModule.default),

      statusChipAvailable: Boolean(StatusChipModule.default),

      loadingSkeletonAvailable: Boolean(LoadingSkeletonModule.default),

      errorStateAvailable: Boolean(ErrorStateModule.default),

      activityDataModuleAvailable: Object.keys(ProjectActivityData).length > 0,

      permissionModuleAvailable: Object.keys(ProjectPermissions).length > 0,

      projectServiceAvailable: Boolean(ProjectService.default),
    }),

    configuration: Object.freeze({
      projectIdConfigured: isIdentifier(projectId),

      authorizationScopeConfigured: isIdentifier(authorizationScope),

      pageMapperConfigured: isCallback(mapPage),

      activityMapperConfigured: isCallback(mapRecord),

      detailMapperConfigured: isCallback(mapDetailRecord),

      permissionDecisionConfigured: isCallback(getActivityDecision),
    }),

    verification: Object.freeze({
      localSourceInspected: false,
      activitySchemaVerified: false,
      activityRecordMappingVerified: false,
      repositoryPageMappingVerified: false,
      activityDetailMappingVerified: false,
      trustedSessionVerified: false,
      permissionMappingVerified: false,
      repositoryAvailable: false,
      chronologicalSortVerified: false,
      searchMappingVerified: false,
      activityTypeMappingVerified: false,
      dateRangeMappingVerified: false,
      paginationIntegrationVerified: false,
      sharedComponentIntegrationVerified: false,
      projectDetailsIntegrationVerified: false,
      revisionHistoryIntegrationVerified: false,
      keyboardNavigationVerified: false,
      responsiveLayoutVerified: false,
      reducedMotionVerified: false,
      lightModeVerified: false,
      darkModeVerified: false,
      productionBuildVerified: false,
    }),

    blockers: Object.freeze([
      "Step 3.1.3 remains deferred.",

      "Step 3.4.1 remains blocked.",

      "Actual local activity schema and source contracts remain unavailable.",

      "Centralized activity record and detail mappings require configuration.",

      "Repository adapters and trusted session remain unverified.",

      "Permission decisions require verified centralized mapping.",

      "Shared component renderer contracts require verification.",

      "Chronological ordering and date range semantics must be configured upstream.",

      "ProjectDetails activity tab integration remains pending.",

      "Runtime verification remains pending.",
    ]),
  });
}

/* =========================================================
 * 28. Exports
 * ======================================================= */

export { ProjectActivity };

export default ProjectActivity;

/* =========================================================
 * IMPLEMENTATION LIMITATIONS
 * =========================================================
 *
 * - Actual React source files were unavailable.
 *
 * - Previously delivered hook signatures are reused,
 *   but have not been locally verified.
 *
 * - The page defines presentation fields only.
 *   No repository schema fields are guessed.
 *
 * - Native Material UI components are the fallback
 *   until shared component contracts are verified.
 *
 * - No direct mock repository access is introduced.
 *
 * - Search debouncing is delegated to the existing hook.
 *   Parent-owned query mode must handle its own debounce.
 *
 * - Search, filters, sorting and pagination require
 *   verified parent query callbacks.
 *
 * - Chronological ordering is inherited from the
 *   repository. Timeline records are not sorted locally.
 *
 * - Date range timezone and inclusive/exclusive boundary
 *   semantics remain the responsibility of the existing
 *   centralized query adapter.
 *
 * - Parent-provided authorizationScope is used only
 *   for presentation state isolation.
 *
 * - Parent-owned query results and permission decisions
 *   must be validated against the current trusted session.
 *
 * - This page cannot independently authenticate users
 *   or guarantee the safety of custom renderers.
 *
 * - Editing, deletion and export remain disabled.
 *
 * - Project and revision references are display-only.
 *
 * - ProjectDetails.jsx remains unchanged.
 *   Its activity tab remains a placeholder.
 *
 * - ProjectRevisionHistory.jsx remains unchanged.
 *
 * - No routing or navigation configuration is modified.
 *
 * - No additional npm dependencies.
 *
 * - No backend implementation.
 *
 * - No test or spec files.
 *
 * - Runtime verification has not been executed.
 * ======================================================= */

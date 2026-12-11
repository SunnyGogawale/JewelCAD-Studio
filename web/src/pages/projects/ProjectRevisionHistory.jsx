/**
 * JewelCAD Studio
 * Phase 3 — Step 3.4.3
 * ProjectRevisionHistory.jsx
 *
 * Read-only revision history presentation.
 *
 * Integration limitations:
 * - Actual local source contracts could not be retrieved.
 * - Previously delivered query hook contracts are reused.
 * - Revision record mappings must be supplied by the parent.
 * - Shared component renderers require local verification.
 * - No revision schema fields are assumed.
 * - All revision mutations and exports remain disabled.
 * - Step 3.1.3 remains deferred.
 * - Step 3.4.1 remains blocked.
 * - Runtime verification remains pending.
 */

import { memo, useId, useState } from "react";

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
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import TimelineRoundedIcon from "@mui/icons-material/TimelineRounded";
import TableRowsOutlinedIcon from "@mui/icons-material/TableRowsOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RestoreRoundedIcon from "@mui/icons-material/RestoreRounded";
import CompareArrowsRoundedIcon from "@mui/icons-material/CompareArrowsRounded";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";

import * as PageHeaderModule from "../../components/common/PageHeader.jsx";
import * as DataTableModule from "../../components/common/DataTable.jsx";
import * as LoadingSkeletonModule from "../../components/common/LoadingSkeleton.jsx";
import * as ErrorStateModule from "../../components/common/ErrorState.jsx";

import ProjectStatusChip from "../../features/projects/components/ProjectStatusChip.jsx";
import ProjectEmptyState from "../../features/projects/components/ProjectEmptyState.jsx";

import * as ProjectActionMenuModule from "../../features/projects/components/ProjectActionMenu.jsx";
import * as ProjectConstants from "../../features/projects/constants/projectConstants.js";
import * as ProjectConfig from "../../features/projects/config/projectConfig.js";
import * as ProjectUtils from "../../features/projects/utils/projectUtils.js";
import * as ProjectPermissions from "../../features/projects/utils/projectPermissions.js";
import * as ProjectService from "../../features/projects/services/projectService.js";
import * as ProjectHooks from "../../features/projects/hooks/useProjects.js";

/* =========================================================
 * 1. Metadata and configuration
 * ======================================================= */

export const PROJECT_REVISION_HISTORY_VERSION = "1.0.0";

export const PROJECT_REVISION_HISTORY_ID = "jewelcad-project-revision-history";

export const PROJECT_REVISION_HISTORY_VIEWS = Object.freeze({
  TIMELINE: "timeline",
  TABLE: "table",
});

export const PROJECT_REVISION_HISTORY_STATES = Object.freeze({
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

export const PROJECT_REVISION_HISTORY_POLICY = Object.freeze({
  repositoryMode: "read-only",
  supportedSource: "mock",
  automaticSourceFallback: false,
  createRevisionEnabled: false,
  restoreRevisionEnabled: false,
  compareRevisionEnabled: false,
  editRevisionEnabled: false,
  approveRevisionEnabled: false,
  exportRevisionEnabled: false,
  independentPermissionEvaluation: false,
  independentSorting: false,
  independentPagination: false,
  fabricateRevisionRecords: false,
  exposeRawErrors: false,
  centralizedTheme: true,
});

const STATES = PROJECT_REVISION_HISTORY_STATES;

const VIEWS = PROJECT_REVISION_HISTORY_VIEWS;

const EMPTY_QUERY = Object.freeze({});

const EMPTY_VALUE = "Not available";

const SOURCE_MODULES = Object.freeze({
  pageHeader: PageHeaderModule,
  dataTable: DataTableModule,
  loadingSkeleton: LoadingSkeletonModule,
  errorState: ErrorStateModule,
  actionMenu: ProjectActionMenuModule,
  constants: ProjectConstants,
  config: ProjectConfig,
  utils: ProjectUtils,
  permissions: ProjectPermissions,
  service: ProjectService,
  hooks: ProjectHooks,
});

export function getProjectRevisionHistorySourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 2. Presentation columns
 *
 * These are display identifiers, not repository fields.
 * Actual sorting fields must come from the parent.
 * ======================================================= */

export const PROJECT_REVISION_HISTORY_COLUMNS = Object.freeze([
  Object.freeze({
    id: "revision",
    label: "Revision",
  }),
  Object.freeze({
    id: "version",
    label: "Version",
  }),
  Object.freeze({
    id: "status",
    label: "Status",
  }),
  Object.freeze({
    id: "author",
    label: "Author",
  }),
  Object.freeze({
    id: "createdAt",
    label: "Created",
  }),
  Object.freeze({
    id: "description",
    label: "Change description",
  }),
  Object.freeze({
    id: "actions",
    label: "Actions",
  }),
]);

/* =========================================================
 * 3. Presentation helpers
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
    value.trim() === value &&
    value.length > 0 &&
    value.length <= 256
  );
}

function displayValue(value) {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : EMPTY_VALUE;
}

function optionalText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeSx(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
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

/* =========================================================
 * 4. Existing query state resolution
 *
 * No repository response is displayed until the
 * existing hook reports an available read-only result.
 * ======================================================= */

export function resolveProjectRevisionHistoryState({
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

  if (queryResult.isFetching === true || queryResult.isPending === true) {
    return STATES.LOADING;
  }

  return STATES.UNAVAILABLE;
}

/* =========================================================
 * 5. Revision presentation record
 *
 * This is a UI contract, not a database schema.
 *
 * The parent must map actual repository records using
 * verified centralized utilities.
 *
 * Required mapped fields:
 *
 * projectId
 * revisionId
 * source
 * sourceVerified
 * readOnly
 * isMock
 *
 * Optional display fields:
 *
 * revisionLabel
 * versionLabel
 * status
 * authorLabel
 * createdAtLabel
 * updatedAtLabel
 * description
 * isCurrent
 * isApproved
 * immutableRevision
 *
 * Missing optional information remains unavailable.
 * ======================================================= */

export function normalizeProjectRevisionPresentation(record, projectId) {
  if (
    !isRecord(record) ||
    !isIdentifier(projectId) ||
    record.projectId !== projectId ||
    !isIdentifier(record.revisionId) ||
    record.source !== "mock" ||
    record.sourceVerified !== true ||
    record.readOnly !== true ||
    record.isMock !== true
  ) {
    return null;
  }

  return Object.freeze({
    projectId,

    revisionId: record.revisionId,

    revisionLabel: displayValue(record.revisionLabel),

    versionLabel: displayValue(record.versionLabel),

    status: optionalText(record.status),

    authorLabel: displayValue(record.authorLabel),

    createdAtLabel: displayValue(record.createdAtLabel),

    updatedAtLabel: displayValue(record.updatedAtLabel),

    description: optionalText(record.description),

    isCurrent: record.isCurrent === true,

    isApproved: record.isApproved === true,

    immutableRevision: record.immutableRevision === true,

    source: "mock",

    sourceVerified: true,

    readOnly: true,

    isMock: true,
  });
}

/* =========================================================
 * 6. Repository page presentation mapping
 *
 * Existing repository pagination contract:
 *
 * { records, total, page, pageSize }
 *
 * mapPage must return the verified repository page.
 * mapRecord must map each revision into its display model.
 *
 * No sorting, filtering or pagination is performed here.
 * ======================================================= */

export function resolveProjectRevisionHistoryPage({
  projectId,
  queryResult,
  mapPage,
  mapRecord,
  state,
} = {}) {
  if (
    state !== STATES.READY ||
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

  const records = [];

  const identifiers = new Set();

  let currentRevisionCount = 0;

  for (const rawRecord of page.records) {
    const mapped = resolveSafely(mapRecord, {
      record: rawRecord,
      projectId,
      sourceModules: SOURCE_MODULES,
    });

    const record = normalizeProjectRevisionPresentation(mapped, projectId);

    if (!record || identifiers.has(record.revisionId)) {
      return null;
    }

    identifiers.add(record.revisionId);

    if (record.isCurrent) {
      currentRevisionCount += 1;
    }

    if (currentRevisionCount > 1) {
      return null;
    }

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
 * 7. Permission-based revision details
 *
 * The decision must come from the existing centralized
 * permission layer and match the requested revision.
 *
 * These checks are presentation safeguards only.
 * They do not establish backend authorization.
 * ======================================================= */

export function resolveRevisionDetailsAvailability({
  record,
  decision,
  disabled = false,
} = {}) {
  const visible = Boolean(
    record &&
    decision?.visible === true &&
    decision?.decisionVerified === true &&
    decision?.permissionGranted === true &&
    decision?.projectId === record.projectId &&
    decision?.revisionId === record.revisionId,
  );

  const enabled = Boolean(
    visible &&
    !disabled &&
    decision.enabled === true &&
    decision.lifecycleAllowed === true &&
    decision.sourceAllowed === true &&
    decision.capabilityAvailable === true &&
    decision.readOnlySafe === true &&
    decision.mockSafe === true &&
    decision.immutableSafe === true,
  );

  return Object.freeze({
    visible,
    enabled,
  });
}

/* =========================================================
 * 8. Centralized theme styles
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
 * 9. Revision indicators
 * ======================================================= */

export const ProjectRevisionIndicators = memo(
  function ProjectRevisionIndicators({ record, showContext = false }) {
    if (!record) {
      return null;
    }

    return (
      <Stack
        direction="row"
        alignItems="center"
        flexWrap="wrap"
        useFlexGap
        gap={0.75}
      >
        {record.isCurrent && (
          <Chip size="small" color="primary" label="Current revision" />
        )}

        {record.isApproved && (
          <Chip
            size="small"
            color="success"
            variant="outlined"
            icon={<CheckCircleOutlineRoundedIcon />}
            label="Approved"
          />
        )}

        {record.immutableRevision && (
          <Chip
            size="small"
            variant="outlined"
            icon={<LockOutlinedIcon />}
            label="Immutable"
          />
        )}

        {showContext && record.readOnly && (
          <Chip
            size="small"
            variant="outlined"
            icon={<LockOutlinedIcon />}
            label="Read-only"
          />
        )}

        {showContext && record.isMock && (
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
 * 10. Revision status
 *
 * Existing ProjectStatusChip adapter is reused.
 * No lifecycle status mapping is recreated.
 * ======================================================= */

function RevisionStatus({ record, statusAdapter }) {
  return (
    <ProjectStatusChip
      status={record.status}
      adapter={statusAdapter}
      size="small"
      showReadOnlyIndicator={false}
      showImmutableIndicator={false}
    />
  );
}

/* =========================================================
 * 11. Read-only revision actions
 *
 * Unsupported mutation, comparison and export actions
 * have no execution handlers.
 * ======================================================= */

const UNSUPPORTED_ACTIONS = Object.freeze([
  Object.freeze({
    id: "create",
    label: "Create revision",
    icon: AddRoundedIcon,
  }),
  Object.freeze({
    id: "restore",
    label: "Restore",
    icon: RestoreRoundedIcon,
  }),
  Object.freeze({
    id: "compare",
    label: "Compare",
    icon: CompareArrowsRoundedIcon,
  }),
  Object.freeze({
    id: "edit",
    label: "Edit",
    icon: EditOutlinedIcon,
  }),
  Object.freeze({
    id: "approve",
    label: "Approve",
    icon: CheckCircleOutlineRoundedIcon,
  }),
  Object.freeze({
    id: "export",
    label: "Export",
    icon: FileDownloadOutlinedIcon,
  }),
]);

function UnsupportedRevisionActions({ visibleActionIds = [] }) {
  const actions = UNSUPPORTED_ACTIONS.filter((action) =>
    visibleActionIds.includes(action.id),
  );

  if (actions.length === 0) {
    return null;
  }

  return (
    <Stack spacing={1}>
      <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Button
              key={action.id}
              variant="outlined"
              size="small"
              disabled
              startIcon={<Icon />}
              sx={BUTTON_STYLES}
            >
              {action.label}
            </Button>
          );
        })}
      </Stack>

      <Typography variant="caption" color="text.secondary">
        These actions are unavailable in the current read-only repository.
      </Typography>
    </Stack>
  );
}

function RevisionDetailsButton({ record, decision, onViewRevision, disabled }) {
  const availability = resolveRevisionDetailsAvailability({
    record,
    decision,
    disabled: disabled || !isCallback(onViewRevision),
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
      onClick={() => onViewRevision(record.revisionId)}
      aria-label={`View revision ${record.revisionLabel}`}
      sx={BUTTON_STYLES}
    >
      View details
    </Button>
  );
}

/* =========================================================
 * 12. Revision timeline
 *
 * Uses repository order without client-side sorting.
 * ======================================================= */

export const ProjectRevisionTimeline = memo(function ProjectRevisionTimeline({
  records,
  statusAdapter,
  getRevisionDecision,
  onViewRevision,
  disabled = false,
}) {
  return (
    <Box
      component="ol"
      aria-label="Project revision timeline"
      sx={{
        listStyle: "none",
        m: 0,
        p: 0,
      }}
    >
      {records.map((record, index) => {
        const decision = resolveSafely(getRevisionDecision, {
          record,
          sourceModules: SOURCE_MODULES,
        });

        return (
          <Box
            component="li"
            key={record.revisionId}
            sx={{
              display: "grid",

              gridTemplateColumns: {
                xs: "24px minmax(0, 1fr)",
                sm: "40px minmax(0, 1fr)",
              },

              columnGap: {
                xs: 1,
                sm: 2,
              },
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
                  zIndex: 1,
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  border: "3px solid",
                  borderColor: record.isCurrent ? "primary.main" : "divider",
                  bgcolor: record.isCurrent
                    ? "primary.main"
                    : "background.paper",
                }}
              />
            </Box>

            <Paper
              variant="outlined"
              sx={{
                ...PANEL_STYLES,

                p: {
                  xs: 2,
                  sm: 3,
                },

                mb: 2,

                borderColor: record.isCurrent ? "primary.main" : "divider",
              }}
            >
              <Stack spacing={2}>
                <Stack
                  direction={{
                    xs: "column",
                    md: "row",
                  }}
                  justifyContent="space-between"
                  alignItems={{
                    xs: "stretch",
                    md: "flex-start",
                  }}
                  spacing={2}
                >
                  <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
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
                        {record.revisionLabel}
                      </Typography>

                      <Typography variant="caption" color="text.secondary">
                        Version: {record.versionLabel}
                      </Typography>
                    </Box>
                  </Stack>

                  <RevisionStatus
                    record={record}
                    statusAdapter={statusAdapter}
                  />
                </Stack>

                <ProjectRevisionIndicators record={record} />

                <Divider />

                <Box
                  sx={{
                    display: "grid",

                    gridTemplateColumns: {
                      xs: "minmax(0, 1fr)",
                      sm: "repeat(2, minmax(0, 1fr))",
                    },

                    gap: 2,
                  }}
                >
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Revision author
                    </Typography>

                    <Typography variant="body2" fontWeight={600}>
                      {record.authorLabel}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Created
                    </Typography>

                    <Typography variant="body2" fontWeight={600}>
                      {record.createdAtLabel}
                    </Typography>
                  </Box>
                </Box>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                  }}
                >
                  {record.description || "Change description unavailable."}
                </Typography>

                <Box>
                  <RevisionDetailsButton
                    record={record}
                    decision={decision}
                    onViewRevision={onViewRevision}
                    disabled={disabled}
                  />
                </Box>
              </Stack>
            </Paper>
          </Box>
        );
      })}
    </Box>
  );
});

/* =========================================================
 * 13. Controlled table sorting
 *
 * sortFields maps presentation column identifiers
 * to verified centralized repository sort fields.
 * ======================================================= */

function RevisionTableHeader({ sort, sortFields, onSortChange, disabled }) {
  return (
    <TableHead>
      <TableRow>
        {PROJECT_REVISION_HISTORY_COLUMNS.map((column) => {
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
  );
}

/* =========================================================
 * 14. Revision table
 *
 * Shared DataTable may be reused through a verified
 * renderer. Native MUI Table is the fallback.
 *
 * Pagination and sorting remain parent-controlled.
 * ======================================================= */

export const ProjectRevisionTable = memo(function ProjectRevisionTable({
  records,
  statusAdapter,
  getRevisionDecision,
  onViewRevision,
  sort,
  sortFields,
  onSortChange,
  renderDataTable,
  disabled = false,
}) {
  function renderCell(record, columnId) {
    switch (columnId) {
      case "revision":
        return (
          <Stack spacing={0.75}>
            <Typography variant="body2" fontWeight={700}>
              {record.revisionLabel}
            </Typography>

            <ProjectRevisionIndicators record={record} />
          </Stack>
        );

      case "version":
        return record.versionLabel;

      case "status":
        return <RevisionStatus record={record} statusAdapter={statusAdapter} />;

      case "author":
        return record.authorLabel;

      case "createdAt":
        return record.createdAtLabel;

      case "description":
        return (
          <Typography
            variant="body2"
            sx={{
              minWidth: 160,
              maxWidth: 300,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            {record.description || EMPTY_VALUE}
          </Typography>
        );

      case "actions":
        return (
          <RevisionDetailsButton
            record={record}
            decision={resolveSafely(getRevisionDecision, {
              record,
              sourceModules: SOURCE_MODULES,
            })}
            onViewRevision={onViewRevision}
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

      columns: PROJECT_REVISION_HISTORY_COLUMNS,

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
      aria-label="Scrollable revision history table"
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
        aria-label="Project revision history"
        sx={{ minWidth: 940 }}
      >
        <RevisionTableHeader
          sort={sort}
          sortFields={sortFields}
          onSortChange={onSortChange}
          disabled={disabled}
        />

        <TableBody>
          {records.map((record) => (
            <TableRow hover key={record.revisionId}>
              {PROJECT_REVISION_HISTORY_COLUMNS.map((column) => (
                <TableCell
                  key={column.id}
                  sx={{
                    verticalAlign: "top",
                    py: 2,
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
 * 15. Controlled pagination
 *
 * No array slicing or local page calculation.
 * ======================================================= */

function RevisionPagination({
  page,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
  disabled,
}) {
  if (!page) {
    return null;
  }

  const options = Array.isArray(pageSizeOptions)
    ? pageSizeOptions.filter(
        (value) => Number.isSafeInteger(value) && value > 0,
      )
    : [];

  const rowsPerPageOptions = [...new Set([...options, page.pageSize])].sort(
    (first, second) => first - second,
  );

  const paginationDisabled = disabled || !isCallback(onPageChange);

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
          isCallback(onPageSizeChange) && !disabled
            ? rowsPerPageOptions
            : [page.pageSize]
        }
        onPageChange={(_event, nextPage) => {
          if (!paginationDisabled) {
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
        disabled={paginationDisabled}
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
 * 16. Revision preview
 *
 * No preview URL is inferred from repository fields.
 * A verified existing renderer must provide the preview.
 *
 * Native fallback is decorative only.
 * ======================================================= */

function RevisionPreview({ record, renderVerifiedPreview }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        ...PANEL_STYLES,
        p: 2,
      }}
    >
      <Stack spacing={2}>
        <Typography variant="subtitle2" fontWeight={700}>
          Revision preview
        </Typography>

        <Box
          sx={{
            minHeight: 220,
            display: "grid",
            placeItems: "center",
            bgcolor: "action.hover",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          {isCallback(renderVerifiedPreview) ? (
            renderVerifiedPreview({
              record,
              sourceModules: SOURCE_MODULES,
            })
          ) : (
            <Stack alignItems="center" spacing={1} sx={{ p: 3 }}>
              <DiamondOutlinedIcon
                aria-hidden="true"
                sx={{
                  fontSize: 72,
                  color: "primary.main",
                  opacity: 0.65,
                }}
              />

              <Typography variant="body2" color="text.secondary">
                Verified preview unavailable
              </Typography>
            </Stack>
          )}
        </Box>

        <Typography variant="caption" color="text.secondary">
          Preview representations do not establish manufacturing readiness.
        </Typography>
      </Stack>
    </Paper>
  );
}

/* =========================================================
 * 17. Revision detail presentation
 *
 * Detail data is independently mapped and checked
 * against the selected project and revision.
 * ======================================================= */

function RevisionDetailContent({
  projectId,
  revisionId,
  queryResult,
  mapDetailRecord,
  statusAdapter,
  renderVerifiedPreview,
}) {
  const state = resolveProjectRevisionHistoryState({
    queryResult,
  });

  if (state !== STATES.READY) {
    return (
      <ProjectEmptyState
        state={state}
        showCreateAction={false}
        showContextIndicators={false}
        onRetry={
          [STATES.ERROR, STATES.CANCELLED, STATES.UNAVAILABLE].includes(state)
            ? queryResult?.refresh
            : null
        }
        variant="compact"
      />
    );
  }

  const mapped = resolveSafely(mapDetailRecord, {
    record: queryResult.data,
    projectId,
    revisionId,
    sourceModules: SOURCE_MODULES,
  });

  const record = normalizeProjectRevisionPresentation(mapped, projectId);

  if (!record || record.revisionId !== revisionId) {
    return (
      <ProjectEmptyState
        state="unavailable"
        showCreateAction={false}
        showContextIndicators={false}
        variant="compact"
      />
    );
  }

  const fields = [
    ["Revision", record.revisionLabel],
    ["Version", record.versionLabel],
    ["Author", record.authorLabel],
    ["Created", record.createdAtLabel],
    ["Last modified", record.updatedAtLabel],
  ];

  return (
    <Stack spacing={2.5}>
      <ProjectRevisionIndicators record={record} showContext />

      <RevisionStatus record={record} statusAdapter={statusAdapter} />

      <RevisionPreview
        record={record}
        renderVerifiedPreview={renderVerifiedPreview}
      />

      <Box
        component="dl"
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            sm: "repeat(2, minmax(0, 1fr))",
          },

          gap: 2,

          m: 0,
        }}
      >
        {fields.map(([label, value]) => (
          <Box key={label}>
            <Typography component="dt" variant="caption" color="text.secondary">
              {label}
            </Typography>

            <Typography
              component="dd"
              variant="body2"
              fontWeight={600}
              sx={{
                m: 0,
                mt: 0.5,
                overflowWrap: "anywhere",
              }}
            >
              {value}
            </Typography>
          </Box>
        ))}
      </Box>

      <Divider />

      <Typography variant="subtitle2" fontWeight={700}>
        Change description
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
        }}
      >
        {record.description || EMPTY_VALUE}
      </Typography>
    </Stack>
  );
}

/* =========================================================
 * 18. Lazy revision detail query
 *
 * This component is mounted only while an authorized
 * revision detail dialog is open.
 *
 * No detail query is executed for each table row.
 * ======================================================= */

function ConnectedRevisionDetail({ projectId, revisionId, ...props }) {
  const queryResult = ProjectHooks.useProjectRevision(projectId, revisionId, {
    enabled: true,
  });

  return (
    <RevisionDetailContent
      {...props}
      projectId={projectId}
      revisionId={revisionId}
      queryResult={queryResult}
    />
  );
}

/* =========================================================
 * 19. Revision detail dialog
 *
 * Parent-owned detail queries are supported through
 * detailQueryResult to avoid duplicate query ownership.
 * ======================================================= */

function RevisionDetailDialog({
  projectId,
  revisionId,
  detailQueryResult,
  mapDetailRecord,
  statusAdapter,
  renderVerifiedPreview,
  onClose,
}) {
  const titleId = useId();

  const open = isIdentifier(projectId) && isIdentifier(revisionId);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      aria-labelledby={titleId}
    >
      <DialogTitle id={titleId}>Revision details</DialogTitle>

      <DialogContent dividers>
        {open &&
          (detailQueryResult !== undefined ? (
            <RevisionDetailContent
              key={`${projectId}:${revisionId}`}
              projectId={projectId}
              revisionId={revisionId}
              queryResult={detailQueryResult}
              mapDetailRecord={mapDetailRecord}
              statusAdapter={statusAdapter}
              renderVerifiedPreview={renderVerifiedPreview}
            />
          ) : isCallback(ProjectHooks.useProjectRevision) &&
            isCallback(mapDetailRecord) ? (
            <ConnectedRevisionDetail
              key={`${projectId}:${revisionId}`}
              projectId={projectId}
              revisionId={revisionId}
              mapDetailRecord={mapDetailRecord}
              statusAdapter={statusAdapter}
              renderVerifiedPreview={renderVerifiedPreview}
            />
          ) : (
            <ProjectEmptyState
              state="unavailable"
              showCreateAction={false}
              variant="compact"
            />
          ))}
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
 * 20. Page header
 * ======================================================= */

function RevisionHistoryHeader({
  titleId,
  renderPageHeader,
  onRefresh,
  refreshing,
  disabled,
  visibleUnsupportedActions,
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

  return (
    <Stack spacing={2}>
      {PageHeaderModule.default && isCallback(renderPageHeader) ? (
        renderPageHeader({
          component: PageHeaderModule.default,

          title: "Revision history",

          titleId,

          description: "Review available jewellery design revisions.",

          actions: refreshAction,
        })
      ) : (
        <Paper
          variant="outlined"
          sx={{
            ...PANEL_STYLES,

            p: {
              xs: 2,
              sm: 3,
            },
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
                <HistoryRoundedIcon aria-hidden="true" />
              </Box>

              <Box>
                <Typography
                  id={titleId}
                  component="h1"
                  variant="h5"
                  fontWeight={700}
                >
                  Revision history
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Review available jewellery design revisions.
                </Typography>
              </Box>
            </Stack>

            {refreshAction}
          </Stack>
        </Paper>
      )}

      <UnsupportedRevisionActions
        visibleActionIds={visibleUnsupportedActions}
      />
    </Stack>
  );
}

/* =========================================================
 * 21. View toolbar
 *
 * View state affects presentation only.
 * Query state remains owned by the parent.
 * ======================================================= */

function RevisionHistoryToolbar({ view, onViewChange, total, disabled }) {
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
        alignItems={{
          xs: "stretch",
          sm: "center",
        }}
        justifyContent="space-between"
        spacing={2}
      >
        <Typography variant="body2" color="text.secondary">
          {total} {total === 1 ? "revision" : "revisions"}
        </Typography>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={view}
          disabled={disabled}
          onChange={(_event, nextView) => {
            if (Object.values(VIEWS).includes(nextView)) {
              onViewChange(nextView);
            }
          }}
          aria-label="Revision history view"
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
 * 22. Revision history states
 *
 * A confirmed empty revision history must not be
 * described as an empty project repository.
 * ======================================================= */

function RevisionHistoryState({
  state,
  confirmedEmpty,
  onRefresh,
  disabled,
  renderLoadingSkeleton,
  renderErrorState,
}) {
  if (state === STATES.EMPTY && confirmedEmpty === true) {
    return (
      <Paper
        variant="outlined"
        role="status"
        sx={{
          ...PANEL_STYLES,
          minHeight: 280,
          display: "grid",
          placeItems: "center",
          p: 3,
        }}
      >
        <Stack
          spacing={2}
          alignItems="center"
          textAlign="center"
          sx={{ maxWidth: 420 }}
        >
          <HistoryRoundedIcon
            aria-hidden="true"
            sx={{
              fontSize: 64,
              color: "primary.main",
            }}
          />

          <Typography component="h2" variant="h6" fontWeight={700}>
            No revisions available
          </Typography>

          <Typography variant="body2" color="text.secondary">
            No revision records were returned for the current confirmed query.
          </Typography>

          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            disabled={disabled || !isCallback(onRefresh)}
            onClick={onRefresh}
            sx={BUTTON_STYLES}
          >
            Refresh revisions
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
      renderLoadingSkeleton={renderLoadingSkeleton}
      renderErrorState={renderErrorState}
      onRefresh={onRefresh}
      onRetry={onRefresh}
      minimumHeight={320}
    />
  );
}

/* =========================================================
 * 23. Main presentation component
 *
 * No repository hooks are invoked here.
 *
 * Parent-owned responsibilities:
 *
 * - Current project identifier
 * - Authorized query result
 * - Repository page mapping
 * - Revision record mapping
 * - Detail record mapping
 * - Permission decisions
 * - Pagination and sorting callbacks
 * - Verified shared component renderers
 * ======================================================= */

export const ProjectRevisionHistoryContent = memo(
  function ProjectRevisionHistoryContent({
    projectId,

    queryResult = null,

    detailQueryResult,

    mapPage = null,

    mapRecord = null,

    mapDetailRecord = null,

    getRevisionDecision = null,

    statusAdapter = null,

    sort = null,

    sortFields = null,

    pageSizeOptions = [],

    onPageChange = null,

    onPageSizeChange = null,

    onSortChange = null,

    renderPageHeader = null,

    renderDataTable = null,

    renderLoadingSkeleton = null,

    renderErrorState = null,

    renderVerifiedPreview = null,

    visibleUnsupportedActions = [],

    enabled = true,

    disabled = false,

    defaultView = VIEWS.TIMELINE,

    sx,
  }) {
    const titleId = useId();

    const [view, setView] = useState(() =>
      Object.values(VIEWS).includes(defaultView) ? defaultView : VIEWS.TIMELINE,
    );

    const [selectedRevisionId, setSelectedRevisionId] = useState(null);

    const state = resolveProjectRevisionHistoryState({
      queryResult,
      enabled,
    });

    const page = resolveProjectRevisionHistoryPage({
      projectId,
      queryResult,
      mapPage,
      mapRecord,
      state,
    });

    let resolvedState = state;

    if (state === STATES.READY) {
      if (!page) {
        resolvedState = STATES.UNAVAILABLE;
      } else if (page.total === 0) {
        resolvedState = STATES.EMPTY;
      }
    }

    const selectedRecord =
      resolvedState === STATES.READY
        ? page?.records.find(
            (record) => record.revisionId === selectedRevisionId,
          )
        : null;

    const selectedDecision = selectedRecord
      ? resolveSafely(getRevisionDecision, {
          record: selectedRecord,
          sourceModules: SOURCE_MODULES,
        })
      : null;

    const selectedAvailability = resolveRevisionDetailsAvailability({
      record: selectedRecord,
      decision: selectedDecision,
      disabled,
    });

    const canRefresh =
      !disabled &&
      enabled &&
      ![
        STATES.ACCESS_REQUIRED,
        STATES.DISABLED,
        STATES.LOADING,
        STATES.REFRESHING,
      ].includes(resolvedState) &&
      isCallback(queryResult?.refresh);

    const refreshCallback = canRefresh ? queryResult.refresh : null;

    function handleViewRevision(revisionId) {
      if (disabled || resolvedState !== STATES.READY) {
        return;
      }

      const record = page.records.find(
        (item) => item.revisionId === revisionId,
      );

      if (!record) {
        return;
      }

      const decision = resolveSafely(getRevisionDecision, {
        record,
        sourceModules: SOURCE_MODULES,
      });

      const availability = resolveRevisionDetailsAvailability({
        record,
        decision,
        disabled,
      });

      if (availability.enabled) {
        setSelectedRevisionId(revisionId);
      }
    }

    function closeRevisionDetails() {
      setSelectedRevisionId(null);
    }

    const canShowRecords = resolvedState === STATES.READY && Boolean(page);

    const confirmedEmpty =
      resolvedState === STATES.EMPTY &&
      page?.total === 0 &&
      page.records.length === 0;

    return (
      <Box
        component="section"
        aria-labelledby={titleId}
        aria-busy={[STATES.LOADING, STATES.REFRESHING].includes(resolvedState)}
        data-project-revision-history={PROJECT_REVISION_HISTORY_ID}
        data-revision-history-state={resolvedState}
        sx={[PAGE_STYLES, ...normalizeSx(sx)]}
      >
        <Stack
          spacing={{
            xs: 2,
            md: 3,
          }}
        >
          <RevisionHistoryHeader
            titleId={titleId}
            renderPageHeader={renderPageHeader}
            onRefresh={refreshCallback}
            refreshing={resolvedState === STATES.REFRESHING}
            disabled={disabled}
            visibleUnsupportedActions={
              canShowRecords ? visibleUnsupportedActions : []
            }
          />

          {(canShowRecords || confirmedEmpty) && (
            <Alert
              severity="info"
              variant="outlined"
              icon={<LockOutlinedIcon />}
            >
              Revision history uses read-only mock data. Revision creation,
              restoration, editing, approval, comparison and export are
              currently unavailable.
            </Alert>
          )}

          {canShowRecords ? (
            <>
              <RevisionHistoryToolbar
                view={view}
                onViewChange={setView}
                total={page.total}
                disabled={disabled}
              />

              {page.records.length === 0 ? (
                <Alert severity="info" variant="outlined">
                  No revisions are available on the current page. Select another
                  page or refresh the revision history.
                </Alert>
              ) : view === VIEWS.TIMELINE ? (
                <ProjectRevisionTimeline
                  records={page.records}
                  statusAdapter={statusAdapter}
                  getRevisionDecision={getRevisionDecision}
                  onViewRevision={handleViewRevision}
                  disabled={disabled}
                />
              ) : (
                <ProjectRevisionTable
                  records={page.records}
                  statusAdapter={statusAdapter}
                  getRevisionDecision={getRevisionDecision}
                  onViewRevision={handleViewRevision}
                  sort={sort}
                  sortFields={sortFields}
                  onSortChange={onSortChange}
                  renderDataTable={renderDataTable}
                  disabled={disabled}
                />
              )}

              <RevisionPagination
                page={page}
                pageSizeOptions={pageSizeOptions}
                onPageChange={(nextPage) => {
                  closeRevisionDetails();

                  onPageChange?.(nextPage);
                }}
                onPageSizeChange={
                  isCallback(onPageSizeChange)
                    ? (nextSize) => {
                        closeRevisionDetails();

                        onPageSizeChange(nextSize);
                      }
                    : null
                }
                disabled={disabled || !isCallback(onPageChange)}
              />
            </>
          ) : (
            <RevisionHistoryState
              state={resolvedState}
              confirmedEmpty={confirmedEmpty}
              onRefresh={refreshCallback}
              disabled={disabled}
              renderLoadingSkeleton={renderLoadingSkeleton}
              renderErrorState={renderErrorState}
            />
          )}
        </Stack>

        {selectedRecord && selectedAvailability.enabled && (
          <RevisionDetailDialog
            key={`${projectId}:${selectedRecord.revisionId}`}
            projectId={projectId}
            revisionId={selectedRecord.revisionId}
            detailQueryResult={detailQueryResult}
            mapDetailRecord={mapDetailRecord}
            statusAdapter={statusAdapter}
            renderVerifiedPreview={renderVerifiedPreview}
            onClose={closeRevisionDetails}
          />
        )}
      </Box>
    );
  },
);

/* =========================================================
 * 24. Connected revision history
 *
 * Uses exactly one existing useProjectRevisions hook.
 *
 * The parent supplies the centralized query object.
 * No independent pagination or sorting state is created.
 * ======================================================= */

function ConnectedProjectRevisionHistory({
  projectId,
  query,
  enabled,
  ...props
}) {
  const queryResult = ProjectHooks.useProjectRevisions(projectId, query, {
    enabled,
  });

  return (
    <ProjectRevisionHistoryContent
      {...props}
      projectId={projectId}
      queryResult={queryResult}
      enabled={enabled}
    />
  );
}

/* =========================================================
 * 25. Main page
 *
 * Supports:
 *
 * 1. Parent-owned existing query result.
 * 2. Connected useProjectRevisions query.
 *
 * No route parameters are assumed.
 *
 * Future ProjectDetails integration may mount this page
 * within the existing revision history tab.
 * ======================================================= */

const ProjectRevisionHistory = memo(function ProjectRevisionHistory({
  projectId = null,

  query = EMPTY_QUERY,

  queryResult,

  mapPage = null,

  mapRecord = null,

  enabled = true,

  disabled = false,

  sx,

  ...props
}) {
  const mappingsAvailable =
    isIdentifier(projectId) && isCallback(mapPage) && isCallback(mapRecord);

  if (!enabled || !mappingsAvailable) {
    return (
      <Box sx={[PAGE_STYLES, ...normalizeSx(sx)]}>
        <RevisionHistoryState
          state={!enabled ? STATES.DISABLED : STATES.UNAVAILABLE}
          disabled={disabled}
        />
      </Box>
    );
  }

  if (queryResult !== undefined) {
    return (
      <ProjectRevisionHistoryContent
        key={projectId}
        {...props}
        projectId={projectId}
        queryResult={queryResult}
        mapPage={mapPage}
        mapRecord={mapRecord}
        enabled={enabled}
        disabled={disabled}
        sx={sx}
      />
    );
  }

  if (!isCallback(ProjectHooks.useProjectRevisions)) {
    return (
      <ProjectEmptyState
        state="unavailable"
        showCreateAction={false}
        showContextIndicators={false}
      />
    );
  }

  return (
    <ConnectedProjectRevisionHistory
      key={projectId}
      {...props}
      projectId={projectId}
      query={query}
      mapPage={mapPage}
      mapRecord={mapRecord}
      enabled={enabled}
      disabled={disabled}
      sx={sx}
    />
  );
});

ProjectRevisionHistory.displayName = "ProjectRevisionHistory";

/* =========================================================
 * 26. Integration diagnostics
 *
 * Availability of an export does not establish
 * verified compatibility or functional integration.
 * ======================================================= */

export function getProjectRevisionHistoryDiagnostics({
  projectId = null,

  mapPage = null,

  mapRecord = null,

  mapDetailRecord = null,

  getRevisionDecision = null,

  renderPageHeader = null,

  renderDataTable = null,

  renderVerifiedPreview = null,
} = {}) {
  return Object.freeze({
    id: PROJECT_REVISION_HISTORY_ID,

    version: PROJECT_REVISION_HISTORY_VERSION,

    policy: PROJECT_REVISION_HISTORY_POLICY,

    contracts: Object.freeze({
      useProjectRevisionsAvailable: isCallback(
        ProjectHooks.useProjectRevisions,
      ),

      useProjectRevisionAvailable: isCallback(ProjectHooks.useProjectRevision),

      pageHeaderAvailable: Boolean(PageHeaderModule.default),

      dataTableAvailable: Boolean(DataTableModule.default),

      loadingSkeletonAvailable: Boolean(LoadingSkeletonModule.default),

      errorStateAvailable: Boolean(ErrorStateModule.default),

      actionMenuAvailable: Boolean(ProjectActionMenuModule.default),

      statusChipAvailable: Boolean(ProjectStatusChip),

      projectEmptyStateAvailable: Boolean(ProjectEmptyState),

      centralizedPermissionsAvailable:
        Object.keys(ProjectPermissions).length > 0,

      projectServiceAvailable: Boolean(ProjectService.default),
    }),

    configuration: Object.freeze({
      projectIdConfigured: isIdentifier(projectId),

      pageMapperConfigured: isCallback(mapPage),

      revisionMapperConfigured: isCallback(mapRecord),

      detailMapperConfigured: isCallback(mapDetailRecord),

      permissionDecisionConfigured: isCallback(getRevisionDecision),

      pageHeaderRendererConfigured: isCallback(renderPageHeader),

      dataTableRendererConfigured: isCallback(renderDataTable),

      verifiedPreviewRendererConfigured: isCallback(renderVerifiedPreview),
    }),

    verification: Object.freeze({
      localSourceInspected: false,

      revisionSchemaVerified: false,

      revisionRecordMappingVerified: false,

      repositoryPageMappingVerified: false,

      revisionDetailMappingVerified: false,

      trustedSessionVerified: false,

      permissionMappingVerified: false,

      approvedRevisionMappingVerified: false,

      immutableRevisionMappingVerified: false,

      repositoryAvailable: false,

      projectDetailsIntegrationVerified: false,

      sharedComponentIntegrationVerified: false,

      previewAuthorizationVerified: false,

      paginationIntegrationVerified: false,

      sortingIntegrationVerified: false,

      keyboardNavigationVerified: false,

      responsiveLayoutVerified: false,

      reducedMotionVerified: false,

      lightModeVerified: false,

      darkModeVerified: false,

      productionBuildVerified: false,
    }),

    blockers: Object.freeze([
      "Step 3.1.3 project schema remains deferred.",

      "Step 3.4.1 Projects.jsx remains blocked.",

      "Actual revision schema and local source contracts remain unavailable.",

      "Centralized revision record and detail mappings must be configured.",

      "Repository adapters and trusted session integration remain unverified.",

      "Revision detail permission decisions require verified centralized mapping.",

      "Shared PageHeader and DataTable renderers require verification.",

      "ProjectDetails revision tab integration remains pending.",

      "Verified preview rendering remains unavailable by default.",

      "All revision mutations, comparisons and exports remain disabled.",

      "Local lint, build and mounted UI verification remain pending.",
    ]),
  });
}

/* =========================================================
 * 27. Exports
 * ======================================================= */

export { ProjectRevisionHistory };

export default ProjectRevisionHistory;

/* =========================================================
 * 28. Implementation decisions and limitations
 *
 * - Actual local source contracts were not available.
 *
 * - Revision presentation fields are explicit UI fields,
 *   not assumed repository or database schema fields.
 *
 * - Existing query hook signatures are reused from
 *   previously delivered source.
 *
 * - No independent repository calls are introduced.
 *
 * - Parent-owned query results avoid duplicate queries.
 *
 * - Detail queries mount only when the selected revision
 *   has an allowed presentation permission decision.
 *
 * - Parent callbacks and mapping functions must enforce
 *   actual session and revision authorization.
 *
 * - The page cannot independently authenticate a user
 *   or guarantee the safety of custom renderers.
 *
 * - Approved and immutable indicators require explicit
 *   centralized mapping. No lifecycle inference is made.
 *
 * - Native Material UI fallbacks are used until shared
 *   PageHeader and DataTable contracts are verified.
 *
 * - ProjectActionMenu is available for diagnostics but
 *   is not mounted with unverified revision actions.
 *
 * - Unsupported action identifiers are presentation
 *   identifiers only and have no execution handlers.
 *
 * - Timeline order is inherited from the repository.
 *
 * - Sorting controls are available in table view.
 *   Timeline view preserves the existing query order.
 *
 * - Pagination and sorting require parent callbacks.
 *
 * - Refresh callbacks delegate result handling to the
 *   existing query controller.
 *
 * - Selected revision details are hidden whenever the
 *   current query or permission decision becomes invalid.
 *   The selected identifier may remain in local state
 *   until closed or the component is remounted.
 *
 * - The parent should remount this page when the trusted
 *   session or authorization scope changes.
 *
 * - No verified preview URL or geometry is fabricated.
 *
 * - ProjectDetails.jsx is not modified in this step.
 *   Its revision history tab remains a placeholder.
 *
 * - Step 3.1.3 remains deferred.
 *
 * - Step 3.4.1 remains blocked.
 *
 * - No additional dependencies.
 *
 * - No backend implementation.
 *
 * - No test or spec files.
 *
 * - Runtime verification has not been executed.
 * ======================================================= */

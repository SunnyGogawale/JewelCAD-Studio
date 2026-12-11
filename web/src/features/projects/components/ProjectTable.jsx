/**
 * JewelCAD Studio
 * Phase 3 — Step 3.3.7
 * ProjectTable.jsx
 *
 * Presentation-only project data table.
 *
 * Integration limitations:
 * - Existing local source files could not be retrieved.
 * - Shared DataTable, LoadingSkeleton, EmptyState and
 *   ErrorState prop contracts remain unverified.
 * - Native Material UI provides the default presentation.
 * - Project records must be normalized by the parent
 *   using centralized project utilities.
 * - Pagination and sorting are controlled by the parent.
 * - No repository calls or local permission evaluation.
 * - Existing repository remains read-only.
 * - Step 3.1.3 remains deferred.
 * - Local lint, build and runtime verification are pending.
 */

import { memo, useId, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  IconButton,
  LinearProgress,
  Menu,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import ViewColumnOutlinedIcon from "@mui/icons-material/ViewColumnOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";

import * as SharedDataTable from "../../../components/common/DataTable.jsx";
import * as SharedLoadingSkeleton from "../../../components/common/LoadingSkeleton.jsx";
import * as SharedEmptyState from "../../../components/common/EmptyState.jsx";
import * as SharedErrorState from "../../../components/common/ErrorState.jsx";

import ProjectStatusChip from "./ProjectStatusChip.jsx";
import ProjectActionMenu from "./ProjectActionMenu.jsx";

import * as ProjectCategoryChipModule from "./ProjectCategoryChip.jsx";

import * as ProjectConstants from "../constants/projectConstants.js";
import * as ProjectConfig from "../config/projectConfig.js";
import * as ProjectUtils from "../utils/projectUtils.js";
import * as ProjectPermissions from "../utils/projectPermissions.js";
import * as ProjectHooks from "../hooks/useProjects.js";

/* =========================================================
 * 1. Component metadata
 * ======================================================= */

export const PROJECT_TABLE_VERSION = "1.0.0";

export const PROJECT_TABLE_ID = "jewelcad-project-table";

export const PROJECT_TABLE_DEFAULTS = Object.freeze({
  title: "Projects",

  emptyValue: "—",

  skeletonRows: 5,

  maxHeight: 680,

  stickyHeader: true,

  showToolbar: true,

  showPagination: true,

  showColumnVisibility: true,

  showRefresh: true,

  mobileCardLayout: true,

  mobileBreakpoint: "md",

  previewSize: 52,

  showDescription: true,

  showContextIndicators: true,
});

const DEFAULTS = PROJECT_TABLE_DEFAULTS;

export const PROJECT_TABLE_STATES = Object.freeze({
  UNAVAILABLE: "unavailable",

  LOADING: "loading",

  REFRESHING: "refreshing",

  READY: "ready",

  EMPTY: "empty",

  ERROR: "error",

  ACCESS_REQUIRED: "access-required",

  DISABLED: "disabled",

  CANCELLED: "cancelled",
});

export const PROJECT_TABLE_POLICY = Object.freeze({
  presentationOnly: true,

  controlledPagination: true,

  controlledSorting: true,

  controlledColumnVisibility: true,

  independentRepositoryCalls: false,

  independentFiltering: false,

  independentSorting: false,

  independentPagination: false,

  independentPermissionEvaluation: false,

  mutationExecutionEnabled: false,

  exportExecutionEnabled: false,

  repositoryMode: "read-only",

  centralizedTheme: true,

  unknownDataFailsClosed: true,
});

/* =========================================================
 * 2. Existing source modules
 *
 * Namespace imports avoid assuming unverified named
 * exports. Export presence alone does not establish
 * source contract compatibility.
 * ======================================================= */

const SOURCE_MODULES = Object.freeze({
  dataTable: SharedDataTable,

  loadingSkeleton: SharedLoadingSkeleton,

  emptyState: SharedEmptyState,

  errorState: SharedErrorState,

  categoryChip: ProjectCategoryChipModule,

  constants: ProjectConstants,

  config: ProjectConfig,

  utils: ProjectUtils,

  permissions: ProjectPermissions,

  hooks: ProjectHooks,
});

export function getProjectTableSourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 3. Table presentation columns
 *
 * These are presentation identifiers, not repository
 * field names or centralized sorting identifiers.
 *
 * Sort mappings must be supplied by the parent.
 * ======================================================= */

export const PROJECT_TABLE_COLUMNS = Object.freeze([
  Object.freeze({
    id: "project",

    label: "Project",

    minWidth: 260,

    required: true,

    align: "left",
  }),

  Object.freeze({
    id: "category",

    label: "Category / Type",

    minWidth: 160,

    required: false,

    align: "left",
  }),

  Object.freeze({
    id: "material",

    label: "Material",

    minWidth: 140,

    required: false,

    align: "left",
  }),

  Object.freeze({
    id: "gemstones",

    label: "Gemstones",

    minWidth: 160,

    required: false,

    align: "left",
  }),

  Object.freeze({
    id: "status",

    label: "Status",

    minWidth: 150,

    required: false,

    align: "left",
  }),

  Object.freeze({
    id: "revision",

    label: "Revision / Version",

    minWidth: 140,

    required: false,

    align: "left",
  }),

  Object.freeze({
    id: "createdAt",

    label: "Created",

    minWidth: 140,

    required: false,

    align: "left",
  }),

  Object.freeze({
    id: "updatedAt",

    label: "Last modified",

    minWidth: 150,

    required: false,

    align: "left",
  }),

  Object.freeze({
    id: "actions",

    label: "Actions",

    minWidth: 144,

    required: true,

    align: "right",
  }),
]);

export const PROJECT_TABLE_DEFAULT_VISIBLE_COLUMNS = Object.freeze(
  PROJECT_TABLE_COLUMNS.map((column) => column.id),
);

/* =========================================================
 * 4. Presentation helpers
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasCallback(value) {
  return typeof value === "function";
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeText(value, fallback = "") {
  return isNonEmptyString(value) ? value.trim() : fallback;
}

function displayText(value) {
  return normalizeText(value, DEFAULTS.emptyValue);
}

function normalizeSx(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function normalizeLabels(values) {
  if (!Array.isArray(values)) {
    return [];
  }

  return values.filter(isNonEmptyString).map((value) => value.trim());
}

/* =========================================================
 * 5. Project row presentation contract
 *
 * The parent supplies normalized display records.
 *
 * {
 *   id: string,
 *   name: string,
 *   description?: string,
 *
 *   category?: string,
 *   categoryLabel?: string,
 *   type?: string,
 *   typeLabel?: string,
 *
 *   materialLabel?: string,
 *   gemstoneLabels?: string[],
 *
 *   status?: string,
 *   statusLabel?: string,
 *
 *   revisionLabel?: string,
 *   versionLabel?: string,
 *
 *   createdAtLabel?: string,
 *   updatedAtLabel?: string,
 *
 *   previewUrl?: string,
 *   previewVerified?: boolean,
 *
 *   illustrationKey?: string,
 *
 *   source: string,
 *   sourceVerified: boolean,
 *   isMock?: boolean,
 *   readOnly?: boolean,
 *   immutableRevision?: boolean
 * }
 *
 * Labels must be resolved upstream using existing
 * centralized utilities.
 *
 * No raw repository field names are inferred here.
 * ======================================================= */

export function normalizeProjectTableRecord(record) {
  if (
    !isRecord(record) ||
    !isNonEmptyString(record.id) ||
    !isNonEmptyString(record.name) ||
    record.sourceVerified !== true ||
    !isNonEmptyString(record.source) ||
    record.source === "unavailable"
  ) {
    return null;
  }

  return Object.freeze({
    id: record.id.trim(),

    name: record.name.trim(),

    description: normalizeText(record.description),

    category: normalizeText(record.category),

    categoryLabel: normalizeText(record.categoryLabel),

    type: normalizeText(record.type),

    typeLabel: normalizeText(record.typeLabel),

    materialLabel: normalizeText(record.materialLabel),

    gemstoneLabels: Object.freeze(normalizeLabels(record.gemstoneLabels)),

    status: normalizeText(record.status),

    statusLabel: normalizeText(record.statusLabel),

    revisionLabel: normalizeText(record.revisionLabel),

    versionLabel: normalizeText(record.versionLabel),

    createdAtLabel: normalizeText(record.createdAtLabel),

    updatedAtLabel: normalizeText(record.updatedAtLabel),

    previewUrl:
      record.previewVerified === true ? normalizeText(record.previewUrl) : "",

    previewVerified: record.previewVerified === true,

    illustrationKey: normalizeText(record.illustrationKey),

    source: record.source.trim(),

    sourceVerified: true,

    isMock: record.isMock === true || record.source === "mock",

    readOnly: record.readOnly !== false,

    immutableRevision: record.immutableRevision !== false,
  });
}

export function normalizeProjectTableRecords(records, mapRecord = null) {
  if (!Array.isArray(records)) {
    return null;
  }

  const ids = new Set();

  const normalized = [];

  let source = null;

  try {
    for (const record of records) {
      const mapped = hasCallback(mapRecord)
        ? mapRecord({
            record,

            sourceModules: SOURCE_MODULES,
          })
        : record;

      const row = normalizeProjectTableRecord(mapped);

      if (!row || ids.has(row.id)) {
        return null;
      }

      if (source !== null && source !== row.source) {
        return null;
      }

      source = row.source;

      ids.add(row.id);

      normalized.push(row);
    }

    return Object.freeze(normalized);
  } catch {
    return null;
  }
}

/* =========================================================
 * 6. Controlled column visibility
 *
 * Required presentation columns cannot be hidden.
 *
 * No local visibility state is maintained.
 * ======================================================= */

export function resolveProjectTableColumns(
  visibleColumnIds = PROJECT_TABLE_DEFAULT_VISIBLE_COLUMNS,
) {
  if (!Array.isArray(visibleColumnIds)) {
    return null;
  }

  const selected = new Set(visibleColumnIds);

  return Object.freeze(
    PROJECT_TABLE_COLUMNS.filter(
      (column) => column.required || selected.has(column.id),
    ),
  );
}

/* =========================================================
 * 7. Controlled pagination
 *
 * Existing repository page contract:
 *
 * {
 *   records,
 *   total,
 *   page,
 *   pageSize,
 *   totalPages,
 *   hasPreviousPage,
 *   hasNextPage
 * }
 *
 * This component consumes only the supplied page.
 *
 * It does not slice, filter or paginate records.
 * ======================================================= */

export function normalizeProjectTablePagination(pagination) {
  if (!isRecord(pagination)) {
    return null;
  }

  const { page, pageSize, total, pageSizeOptions } = pagination;

  if (
    !Number.isSafeInteger(page) ||
    page < 0 ||
    !Number.isSafeInteger(pageSize) ||
    pageSize <= 0 ||
    !Number.isSafeInteger(total) ||
    total < 0
  ) {
    return null;
  }

  const options = Array.isArray(pageSizeOptions)
    ? pageSizeOptions.filter(
        (value) => Number.isSafeInteger(value) && value > 0,
      )
    : [];

  return Object.freeze({
    page,

    pageSize,

    total,

    pageSizeOptions: Object.freeze(Array.from(new Set([...options, pageSize]))),
  });
}

/* =========================================================
 * 8. Controlled sorting
 *
 * Sort field identifiers are supplied by the parent.
 *
 * {
 *   field: string,
 *   direction: 'asc' | 'desc'
 * }
 *
 * sortFields:
 *
 * {
 *   [presentationColumnId]: centralizedSortField
 * }
 *
 * No local sorting is performed.
 * ======================================================= */

export function normalizeProjectTableSort(sort) {
  if (
    !isRecord(sort) ||
    !isNonEmptyString(sort.field) ||
    (sort.direction !== "asc" && sort.direction !== "desc")
  ) {
    return null;
  }

  return Object.freeze({
    field: sort.field.trim(),

    direction: sort.direction,
  });
}

function resolveColumnSortField(columnId, sortFields) {
  if (!isRecord(sortFields) || !Object.hasOwn(sortFields, columnId)) {
    return null;
  }

  return normalizeText(sortFields[columnId]) || null;
}

/* =========================================================
 * 9. Preview URL presentation safety
 *
 * Preview URLs must already be authorized by the parent.
 *
 * This check does not establish asset ownership or
 * backend authorization.
 *
 * Data URLs, JavaScript URLs, protocol-relative URLs
 * and unverified preview URLs are not accepted.
 * ======================================================= */

export function resolveProjectTablePreviewUrl(record) {
  if (
    record?.previewVerified !== true ||
    !isNonEmptyString(record.previewUrl)
  ) {
    return null;
  }

  const value = record.previewUrl.trim();

  const hasUnsafeCharacter = Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return code <= 32 || character === "\\";
  });

  if (hasUnsafeCharacter) {
    return null;
  }

  if (value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }

  try {
    const url = new URL(value);

    if (url.protocol !== "https:" || url.username || url.password) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

/* =========================================================
 * 10. Decorative jewellery illustrations
 *
 * These are presentation-only SVG illustrations.
 *
 * They do not represent CAD geometry, dimensions,
 * manufacturing models or actual project previews.
 *
 * Illustration keys are visual identifiers only.
 * ======================================================= */

export const ProjectTableIllustration = memo(function ProjectTableIllustration({
  illustrationKey,
}) {
  let illustration;

  switch (illustrationKey) {
    case "ring":
      illustration = (
        <>
          <ellipse cx="32" cy="39" rx="18" ry="15" />

          <path d="M22 22 27 13 37 13 42 22 32 32Z" />

          <path d="M22 22H42M27 13 32 32 37 13" />
        </>
      );

      break;

    case "earring":
      illustration = (
        <>
          <path d="M20 11C10 11 10 24 20 24" />

          <path d="M44 11C34 11 34 24 44 24" />

          <path d="M20 24V31M44 24V31" />

          <path d="M20 31 10 44 20 55 30 44Z" />

          <path d="M44 31 34 44 44 55 54 44Z" />
        </>
      );

      break;

    case "pendant":
      illustration = (
        <>
          <path d="M10 7 32 26 54 7" />

          <circle cx="32" cy="28" r="4" />

          <path d="M32 32 17 44 32 58 47 44Z" />

          <path d="M17 44H47M32 32V58" />
        </>
      );

      break;

    case "necklace":
      illustration = (
        <>
          <path d="M8 9C8 43 19 54 32 54S56 43 56 9" />

          <path d="M14 12C14 37 22 45 32 45S50 37 50 12" />

          <circle cx="32" cy="54" r="5" />

          <circle cx="17" cy="42" r="3" />

          <circle cx="47" cy="42" r="3" />
        </>
      );

      break;

    case "bracelet":
      illustration = (
        <>
          <ellipse cx="32" cy="32" rx="24" ry="17" />

          {[
            [8, 32],
            [15, 20],
            [32, 15],
            [49, 20],
            [56, 32],
            [49, 44],
            [32, 49],
            [15, 44],
          ].map(([cx, cy]) => (
            <circle
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r="4"
              fill="currentColor"
              fillOpacity="0.15"
            />
          ))}
        </>
      );

      break;

    case "bangle":
      illustration = (
        <>
          <ellipse cx="32" cy="32" rx="25" ry="18" />

          <ellipse cx="32" cy="32" rx="18" ry="12" />

          <path d="M9 25 15 29M19 17 23 22M32 14V20M45 17 41 22M55 25 49 29" />
        </>
      );

      break;

    default:
      illustration = (
        <>
          <path d="M13 22 22 11H42L51 22 32 53Z" />

          <path d="M13 22H51M22 11 32 53 42 11" />
        </>
      );
  }

  return (
    <Box
      component="svg"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      sx={{
        width: "74%",

        height: "74%",
      }}
    >
      {illustration}
    </Box>
  );
});

/* =========================================================
 * 11. Project preview thumbnail
 * ======================================================= */

export const ProjectTablePreview = memo(function ProjectTablePreview({
  record,

  size = DEFAULTS.previewSize,
}) {
  const [failedUrl, setFailedUrl] = useState(null);

  const previewUrl = resolveProjectTablePreviewUrl(record);

  const showImage = previewUrl !== null && previewUrl !== failedUrl;

  return (
    <Box
      role="img"
      aria-label={
        showImage
          ? `${record.name} preview`
          : "Decorative jewellery illustration"
      }
      sx={(theme) => ({
        width: size,

        height: size,

        flexShrink: 0,

        borderRadius: 2,

        border: "1px solid",

        borderColor: theme.palette.divider,

        backgroundColor: alpha(
          theme.palette.primary.main,
          theme.palette.mode === "dark" ? 0.12 : 0.06,
        ),

        color: theme.palette.primary.main,

        display: "grid",

        placeItems: "center",

        overflow: "hidden",
      })}
    >
      {showImage ? (
        <Box
          component="img"
          src={previewUrl}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => {
            setFailedUrl(previewUrl);
          }}
          sx={{
            display: "block",

            width: "100%",

            height: "100%",

            objectFit: "cover",
          }}
        />
      ) : (
        <ProjectTableIllustration illustrationKey={record.illustrationKey} />
      )}
    </Box>
  );
});

/* =========================================================
 * 12. Read-only, mock and immutable indicators
 * ======================================================= */

export const ProjectTableContextIndicators = memo(
  function ProjectTableContextIndicators({ record }) {
    return (
      <Stack
        direction="row"
        spacing={0.75}
        useFlexGap
        flexWrap="wrap"
        sx={{ mt: 0.75 }}
      >
        {record.readOnly && (
          <Tooltip title="Read-only project">
            <Chip
              size="small"
              variant="outlined"
              icon={<LockOutlinedIcon />}
              label="Read-only"
              sx={{
                height: 22,

                fontSize: "0.68rem",
              }}
            />
          </Tooltip>
        )}

        {record.immutableRevision && (
          <Tooltip title="Current revision is immutable">
            <Chip
              size="small"
              variant="outlined"
              icon={<LockOutlinedIcon />}
              label="Immutable"
              sx={{
                height: 22,

                fontSize: "0.68rem",
              }}
            />
          </Tooltip>
        )}

        {record.isMock && (
          <Tooltip title="Synthetic mock project data">
            <Chip
              size="small"
              variant="outlined"
              color="info"
              icon={<ScienceOutlinedIcon />}
              label="Mock"
              sx={{
                height: 22,

                fontSize: "0.68rem",
              }}
            />
          </Tooltip>
        )}
      </Stack>
    );
  },
);

/* =========================================================
 * 13. Navigation presentation contract
 *
 * Navigation decisions must originate from existing
 * centralized permission and route utilities.
 *
 * Expected decision:
 *
 * {
 *   visible: boolean,
 *   enabled: boolean,
 *   decisionVerified: boolean,
 *   permissionGranted: boolean,
 *   routeAvailable: boolean,
 *   lifecycleAllowed: boolean,
 *   sourceAllowed: boolean,
 *   readOnlySafe: boolean,
 *   immutableSafe: boolean,
 *   mockSafe: boolean,
 *   reason?: string
 * }
 *
 * This component does not grant permissions.
 * ======================================================= */

export function resolveProjectTableNavigation(
  record,
  decision,
  callback,
  disabled = false,
) {
  if (
    !record ||
    record.sourceVerified !== true ||
    !isRecord(decision) ||
    decision.visible !== true ||
    decision.decisionVerified !== true ||
    decision.permissionGranted !== true
  ) {
    return Object.freeze({
      visible: false,

      enabled: false,

      reason: "Navigation permission is unavailable.",
    });
  }

  const enabled =
    decision.enabled === true &&
    decision.routeAvailable === true &&
    decision.lifecycleAllowed === true &&
    decision.sourceAllowed === true &&
    (!record.readOnly || decision.readOnlySafe === true) &&
    (!record.immutableRevision || decision.immutableSafe === true) &&
    (!record.isMock || decision.mockSafe === true) &&
    hasCallback(callback) &&
    !disabled;

  return Object.freeze({
    visible: true,

    enabled,

    reason: enabled
      ? ""
      : normalizeText(decision.reason, "Navigation is currently unavailable."),
  });
}

/* =========================================================
 * 14. Resolve row presentation bindings
 *
 * Parent callback:
 *
 * getRowBindings({
 *   record,
 *   sourceModules
 * })
 *
 * Expected result:
 *
 * {
 *   statusAdapter,
 *
 *   detailsDecision,
 *
 *   workspaceDecision,
 *
 *   actionMenu: {
 *     context,
 *     actions,
 *     resolveActions,
 *     onExecute
 *   }
 * }
 *
 * Unknown bindings remain unavailable.
 * ======================================================= */

function resolveRowBindings(record, getRowBindings) {
  if (!hasCallback(getRowBindings)) {
    return {};
  }

  try {
    const bindings = getRowBindings({
      record,

      sourceModules: SOURCE_MODULES,
    });

    return isRecord(bindings) ? bindings : {};
  } catch {
    return {};
  }
}

/* =========================================================
 * 15. Safe callback handling
 *
 * Parent callbacks must revalidate current permissions
 * and route availability before navigation.
 *
 * The table does not simulate successful operations.
 * ======================================================= */

function invokePresentationCallback(callback, payload, onError) {
  if (!hasCallback(callback)) {
    return;
  }

  function notifyError() {
    if (!hasCallback(onError)) {
      return;
    }

    try {
      Promise.resolve(
        onError({
          message: "The requested project table action could not be completed.",
        }),
      ).catch(() => {});
    } catch {
      // Error observers cannot interrupt the table.
    }
  }

  try {
    Promise.resolve(callback(payload)).catch(notifyError);
  } catch {
    notifyError();
  }
}

/* =========================================================
 * 16. Project identity cell
 * ======================================================= */

export const ProjectTableIdentityCell = memo(function ProjectTableIdentityCell({
  record,

  detailsAvailability,

  onViewProject,

  onActionError,

  showDescription = true,

  showContextIndicators = true,
}) {
  const canNavigate =
    detailsAvailability?.enabled === true && hasCallback(onViewProject);

  function handleView() {
    if (!canNavigate) {
      return;
    }

    invokePresentationCallback(
      onViewProject,
      {
        projectId: record.id,

        source: record.source,
      },
      onActionError,
    );
  }

  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="center"
      sx={{ minWidth: 0 }}
    >
      <ProjectTablePreview record={record} />

      <Box
        sx={{
          flex: 1,

          minWidth: 0,
        }}
      >
        {canNavigate ? (
          <Button
            variant="text"
            color="inherit"
            onClick={handleView}
            aria-label={`View ${record.name}`}
            sx={{
              display: "block",

              textAlign: "left",

              textTransform: "none",

              minWidth: 0,

              maxWidth: "100%",

              p: 0,

              fontWeight: 600,

              fontSize: "0.875rem",

              lineHeight: 1.5,

              overflow: "hidden",

              textOverflow: "ellipsis",

              whiteSpace: "nowrap",

              "&:hover": {
                color: "primary.main",

                backgroundColor: "transparent",
              },
            }}
          >
            {record.name}
          </Button>
        ) : (
          <Typography
            variant="body2"
            fontWeight={600}
            noWrap
            title={record.name}
          >
            {record.name}
          </Typography>
        )}

        {showDescription && record.description && (
          <Typography
            variant="caption"
            color="text.secondary"
            title={record.description}
            sx={{
              display: "-webkit-box",

              WebkitLineClamp: 2,

              WebkitBoxOrient: "vertical",

              overflow: "hidden",

              mt: 0.25,

              overflowWrap: "anywhere",
            }}
          >
            {record.description}
          </Typography>
        )}

        {showContextIndicators && (
          <ProjectTableContextIndicators record={record} />
        )}
      </Box>
    </Stack>
  );
});

/* =========================================================
 * 17. Category and type cell
 *
 * Shared ProjectCategoryChip integration requires
 * verified props from the parent renderer.
 *
 * No category or type compatibility rules are duplicated.
 * ======================================================= */

export const ProjectTableCategoryCell = memo(function ProjectTableCategoryCell({
  record,

  renderCategoryChip = null,
}) {
  if (hasCallback(renderCategoryChip)) {
    return renderCategoryChip({
      component: ProjectCategoryChipModule.default,

      record,

      sourceModules: SOURCE_MODULES,
    });
  }

  return (
    <Stack spacing={0.5}>
      <Typography
        variant="body2"
        fontWeight={500}
        sx={{
          overflowWrap: "anywhere",
        }}
      >
        {displayText(record.categoryLabel)}
      </Typography>

      {record.typeLabel && (
        <Typography variant="caption" color="text.secondary">
          {record.typeLabel}
        </Typography>
      )}
    </Stack>
  );
});

/* =========================================================
 * 18. Gemstone information cell
 * ======================================================= */

export const ProjectTableGemstoneCell = memo(function ProjectTableGemstoneCell({
  record,
}) {
  const gemstones = record.gemstoneLabels;

  if (gemstones.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {DEFAULTS.emptyValue}
      </Typography>
    );
  }

  const remaining = gemstones.length - 1;

  return (
    <Stack spacing={0.5}>
      <Stack direction="row" spacing={0.75} alignItems="center">
        <DiamondOutlinedIcon
          color="action"
          sx={{
            fontSize: 16,

            flexShrink: 0,
          }}
          aria-hidden="true"
        />

        <Typography
          variant="body2"
          sx={{
            overflowWrap: "anywhere",
          }}
        >
          {gemstones[0]}
        </Typography>
      </Stack>

      {remaining > 0 && (
        <Tooltip title={gemstones.join(", ")} placement="top">
          <Chip
            size="small"
            variant="outlined"
            label={`+${remaining} more`}
            tabIndex={0}
            sx={{
              alignSelf: "flex-start",

              height: 22,
            }}
          />
        </Tooltip>
      )}
    </Stack>
  );
});

/* =========================================================
 * 19. Project status cell
 *
 * Existing ProjectStatusChip receives its centralized
 * presentation adapter from the parent.
 *
 * No status registry is duplicated.
 * ======================================================= */

export const ProjectTableStatusCell = memo(function ProjectTableStatusCell({
  record,

  statusAdapter = null,
}) {
  if (record.status && statusAdapter) {
    return (
      <ProjectStatusChip
        status={record.status}
        adapter={statusAdapter}
        variant="compact"
        size="small"
        readOnly={record.readOnly}
        immutableRevision={record.immutableRevision}
        showReadOnlyIndicator={false}
        showImmutableIndicator={false}
      />
    );
  }

  return (
    <Chip
      size="small"
      variant="outlined"
      label={record.statusLabel || "Status unavailable"}
    />
  );
});

/* =========================================================
 * 20. Revision and version cell
 * ======================================================= */

export const ProjectTableRevisionCell = memo(function ProjectTableRevisionCell({
  record,
}) {
  return (
    <Stack spacing={0.5}>
      <Stack direction="row" spacing={0.5} alignItems="center">
        <Typography variant="body2" fontWeight={600}>
          {displayText(record.revisionLabel)}
        </Typography>

        {record.immutableRevision && (
          <Tooltip title="Immutable revision">
            <LockOutlinedIcon
              color="action"
              sx={{ fontSize: 14 }}
              aria-label="Immutable revision"
            />
          </Tooltip>
        )}
      </Stack>

      {record.versionLabel && (
        <Typography variant="caption" color="text.secondary">
          {record.versionLabel}
        </Typography>
      )}
    </Stack>
  );
});

/* =========================================================
 * 21. Permission-aware navigation button
 * ======================================================= */

function ProjectTableNavigationButton({
  label,

  icon,

  availability,

  callback,

  record,

  onActionError,
}) {
  if (!availability?.visible) {
    return null;
  }

  function handleClick() {
    if (!availability.enabled) {
      return;
    }

    invokePresentationCallback(
      callback,
      {
        projectId: record.id,

        source: record.source,
      },
      onActionError,
    );
  }

  return (
    <Tooltip title={availability.enabled ? label : availability.reason}>
      <Box
        component="span"
        sx={{
          display: "inline-flex",
        }}
      >
        <IconButton
          size="small"
          aria-label={`${label}: ${record.name}`}
          disabled={!availability.enabled}
          onClick={handleClick}
          sx={{
            width: 40,

            height: 40,

            border: "1px solid",

            borderColor: "divider",

            borderRadius: 2,
          }}
        >
          {icon}
        </IconButton>
      </Box>
    </Tooltip>
  );
}

/* =========================================================
 * 22. Project row actions
 *
 * Existing ProjectActionMenu remains responsible for
 * action presentation and execution guards.
 *
 * No direct mutation callbacks are introduced.
 * ======================================================= */

export const ProjectTableRowActions = memo(function ProjectTableRowActions({
  record,

  bindings,

  detailsAvailability,

  workspaceAvailability,

  onViewProject,

  onOpenWorkspace,

  onActionError,

  disabled = false,
}) {
  const actionMenu = isRecord(bindings?.actionMenu)
    ? bindings.actionMenu
    : null;

  const menuContext = actionMenu?.context;

  const matchingContext =
    menuContext?.projectId === record.id &&
    menuContext?.source === record.source;

  return (
    <Stack
      direction="row"
      spacing={0.75}
      alignItems="center"
      justifyContent="flex-end"
    >
      <ProjectTableNavigationButton
        label="View project"
        icon={<VisibilityOutlinedIcon fontSize="small" />}
        availability={detailsAvailability}
        callback={onViewProject}
        record={record}
        onActionError={onActionError}
      />

      <ProjectTableNavigationButton
        label="Open CAD workspace"
        icon={<ViewInArOutlinedIcon fontSize="small" />}
        availability={workspaceAvailability}
        callback={onOpenWorkspace}
        record={record}
        onActionError={onActionError}
      />

      {actionMenu && matchingContext && (
        <ProjectActionMenu
          context={menuContext}
          actions={actionMenu.actions ?? null}
          resolveActions={actionMenu.resolveActions ?? null}
          onExecute={actionMenu.onExecute ?? null}
          onActionError={onActionError}
          disabled={disabled}
          variant="icon"
          size="small"
        />
      )}
    </Stack>
  );
});

/* =========================================================
 * 23. Table cell presentation
 * ======================================================= */

function ProjectTableCellContent({
  columnId,

  record,

  bindings,

  detailsAvailability,

  workspaceAvailability,

  onViewProject,

  onOpenWorkspace,

  onActionError,

  renderCategoryChip,

  showDescription,

  showContextIndicators,

  disabled,
}) {
  switch (columnId) {
    case "project":
      return (
        <ProjectTableIdentityCell
          record={record}
          detailsAvailability={detailsAvailability}
          onViewProject={onViewProject}
          onActionError={onActionError}
          showDescription={showDescription}
          showContextIndicators={showContextIndicators}
        />
      );

    case "category":
      return (
        <ProjectTableCategoryCell
          record={record}
          renderCategoryChip={renderCategoryChip}
        />
      );

    case "material":
      return (
        <Typography
          variant="body2"
          sx={{
            overflowWrap: "anywhere",
          }}
        >
          {displayText(record.materialLabel)}
        </Typography>
      );

    case "gemstones":
      return <ProjectTableGemstoneCell record={record} />;

    case "status":
      return (
        <ProjectTableStatusCell
          record={record}
          statusAdapter={bindings.statusAdapter}
        />
      );

    case "revision":
      return <ProjectTableRevisionCell record={record} />;

    case "createdAt":
      return (
        <Typography variant="body2" color="text.secondary">
          {displayText(record.createdAtLabel)}
        </Typography>
      );

    case "updatedAt":
      return (
        <Typography variant="body2" color="text.secondary">
          {displayText(record.updatedAtLabel)}
        </Typography>
      );

    case "actions":
      return (
        <ProjectTableRowActions
          record={record}
          bindings={bindings}
          detailsAvailability={detailsAvailability}
          workspaceAvailability={workspaceAvailability}
          onViewProject={onViewProject}
          onOpenWorkspace={onOpenWorkspace}
          onActionError={onActionError}
          disabled={disabled}
        />
      );

    default:
      return (
        <Typography variant="body2" color="text.secondary">
          {DEFAULTS.emptyValue}
        </Typography>
      );
  }
}

/* =========================================================
 * 24. Desktop project table row
 * ======================================================= */

export const ProjectTableDesktopRow = memo(function ProjectTableDesktopRow({
  record,

  columns,

  getRowBindings,

  onViewProject,

  onOpenWorkspace,

  onActionError,

  renderCategoryChip,

  showDescription,

  showContextIndicators,

  disabled = false,
}) {
  const bindings = resolveRowBindings(record, getRowBindings);

  const detailsAvailability = resolveProjectTableNavigation(
    record,
    bindings.detailsDecision,
    onViewProject,
    disabled,
  );

  const workspaceAvailability = resolveProjectTableNavigation(
    record,
    bindings.workspaceDecision,
    onOpenWorkspace,
    disabled,
  );

  return (
    <TableRow
      hover
      data-project-id={record.id}
      sx={(theme) => ({
        transition: theme.transitions.create("background-color"),

        "&:last-child td, &:last-child th": {
          borderBottom: 0,
        },

        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
        },
      })}
    >
      {columns.map((column) => (
        <TableCell
          key={column.id}
          component={column.id === "project" ? "th" : "td"}
          scope={column.id === "project" ? "row" : undefined}
          align={column.align}
          sx={{
            minWidth: column.minWidth,

            verticalAlign: "middle",

            py: 1.75,
          }}
        >
          <ProjectTableCellContent
            columnId={column.id}
            record={record}
            bindings={bindings}
            detailsAvailability={detailsAvailability}
            workspaceAvailability={workspaceAvailability}
            onViewProject={onViewProject}
            onOpenWorkspace={onOpenWorkspace}
            onActionError={onActionError}
            renderCategoryChip={renderCategoryChip}
            showDescription={showDescription}
            showContextIndicators={showContextIndicators}
            disabled={disabled}
          />
        </TableCell>
      ))}
    </TableRow>
  );
});

/* =========================================================
 * 25. Responsive mobile table row
 *
 * Mobile presentation of the current table page.
 *
 * This is not the separate ProjectCard, ProjectGrid
 * or ProjectList implementation.
 * ======================================================= */

export const ProjectTableMobileRow = memo(function ProjectTableMobileRow({
  record,

  columns,

  getRowBindings,

  onViewProject,

  onOpenWorkspace,

  onActionError,

  renderCategoryChip,

  showDescription,

  showContextIndicators,

  disabled = false,
}) {
  const bindings = resolveRowBindings(record, getRowBindings);

  const detailsAvailability = resolveProjectTableNavigation(
    record,
    bindings.detailsDecision,
    onViewProject,
    disabled,
  );

  const workspaceAvailability = resolveProjectTableNavigation(
    record,
    bindings.workspaceDecision,
    onOpenWorkspace,
    disabled,
  );

  const detailColumns = columns.filter(
    (column) => column.id !== "project" && column.id !== "actions",
  );

  return (
    <Card
      variant="outlined"
      component="article"
      aria-label={record.name}
      data-project-id={record.id}
      sx={(theme) => ({
        borderRadius: 2.5,

        backgroundColor: theme.palette.background.paper,

        transition: theme.transitions.create(["border-color", "box-shadow"]),

        "&:hover": {
          borderColor: theme.palette.primary.main,

          boxShadow: theme.shadows[2],
        },

        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
        },
      })}
    >
      <CardContent
        sx={{
          p: 2,

          "&:last-child": {
            pb: 2,
          },
        }}
      >
        <ProjectTableIdentityCell
          record={record}
          detailsAvailability={detailsAvailability}
          onViewProject={onViewProject}
          onActionError={onActionError}
          showDescription={showDescription}
          showContextIndicators={showContextIndicators}
        />

        {detailColumns.length > 0 && (
          <>
            <Divider sx={{ my: 1.75 }} />

            <Box
              component="dl"
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "repeat(2, minmax(0, 1fr))",

                  sm: "repeat(3, minmax(0, 1fr))",
                },

                gap: 2,

                m: 0,
              }}
            >
              {detailColumns.map((column) => (
                <Box key={column.id} sx={{ minWidth: 0 }}>
                  <Typography
                    component="dt"
                    variant="caption"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    {column.label}
                  </Typography>

                  <Box component="dd" sx={{ m: 0 }}>
                    <ProjectTableCellContent
                      columnId={column.id}
                      record={record}
                      bindings={bindings}
                      detailsAvailability={detailsAvailability}
                      workspaceAvailability={workspaceAvailability}
                      onViewProject={onViewProject}
                      onOpenWorkspace={onOpenWorkspace}
                      onActionError={onActionError}
                      renderCategoryChip={renderCategoryChip}
                      showDescription={showDescription}
                      showContextIndicators={showContextIndicators}
                      disabled={disabled}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          </>
        )}

        <Divider sx={{ my: 1.75 }} />

        <ProjectTableRowActions
          record={record}
          bindings={bindings}
          detailsAvailability={detailsAvailability}
          workspaceAvailability={workspaceAvailability}
          onViewProject={onViewProject}
          onOpenWorkspace={onOpenWorkspace}
          onActionError={onActionError}
          disabled={disabled}
        />
      </CardContent>
    </Card>
  );
});

/* =========================================================
 * 26. Controlled column visibility menu
 * ======================================================= */

export const ProjectTableColumnVisibility = memo(
  function ProjectTableColumnVisibility({
    visibleColumns,

    onChange,

    disabled = false,

    onActionError,
  }) {
    const menuId = useId();

    const [anchorEl, setAnchorEl] = useState(null);

    const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

    const open = Boolean(anchorEl) && !disabled;

    const selected = new Set(visibleColumns.map((column) => column.id));

    function handleChange(columnId, checked) {
      if (disabled || !hasCallback(onChange)) {
        return;
      }

      const column = PROJECT_TABLE_COLUMNS.find((item) => item.id === columnId);

      if (!column || column.required) {
        return;
      }

      const next = new Set(selected);

      if (checked) {
        next.add(columnId);
      } else {
        next.delete(columnId);
      }

      const orderedIds = PROJECT_TABLE_COLUMNS.filter(
        (item) => item.required || next.has(item.id),
      ).map((item) => item.id);

      invokePresentationCallback(onChange, orderedIds, onActionError);
    }

    function handleReset() {
      invokePresentationCallback(
        onChange,
        [...PROJECT_TABLE_DEFAULT_VISIBLE_COLUMNS],
        onActionError,
      );
    }

    return (
      <>
        <Tooltip title="Manage visible columns">
          <Box
            component="span"
            sx={{
              display: "inline-flex",
            }}
          >
            <IconButton
              aria-label="Manage visible columns"
              aria-haspopup="menu"
              aria-expanded={open}
              aria-controls={open ? menuId : undefined}
              disabled={disabled || !hasCallback(onChange)}
              onClick={(event) => {
                setAnchorEl(event.currentTarget);
              }}
              sx={{
                width: 40,

                height: 40,

                border: "1px solid",

                borderColor: "divider",

                borderRadius: 2,
              }}
            >
              <ViewColumnOutlinedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Tooltip>

        <Menu
          id={menuId}
          anchorEl={anchorEl}
          open={open}
          onClose={() => {
            setAnchorEl(null);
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
              sx: {
                minWidth: 240,

                maxWidth: "calc(100vw - 32px)",

                borderRadius: 2,
              },
            },

            list: {
              "aria-label": "Visible project columns",
            },
          }}
        >
          <Box
            sx={{
              px: 2,

              py: 1,
            }}
          >
            <Typography variant="subtitle2" fontWeight={600}>
              Visible columns
            </Typography>
          </Box>

          <Divider />

          {PROJECT_TABLE_COLUMNS.map((column) => (
            <Box key={column.id} sx={{ px: 2 }}>
              <FormControlLabel
                sx={{
                  width: "100%",

                  m: 0,
                }}
                control={
                  <Checkbox
                    size="small"
                    checked={selected.has(column.id)}
                    disabled={disabled || column.required}
                    onChange={(event) => {
                      handleChange(column.id, event.target.checked);
                    }}
                  />
                }
                label={<Typography variant="body2">{column.label}</Typography>}
              />
            </Box>
          ))}

          <Divider />

          <Box sx={{ p: 1.5 }}>
            <Button
              fullWidth
              size="small"
              onClick={handleReset}
              disabled={disabled}
            >
              Reset columns
            </Button>
          </Box>
        </Menu>
      </>
    );
  },
);

/* =========================================================
 * 27. Table toolbar
 * ======================================================= */

export const ProjectTableToolbar = memo(function ProjectTableToolbar({
  title = DEFAULTS.title,

  total = null,

  refreshing = false,

  disabled = false,

  isMock = false,

  visibleColumns,

  onRefresh,

  onColumnVisibilityChange,

  onActionError,

  showRefresh = true,

  showColumnVisibility = true,
}) {
  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="center"
      justifyContent="space-between"
      sx={{
        p: {
          xs: 1.5,

          sm: 2,
        },

        flexWrap: "wrap",
      }}
    >
      <Stack
        spacing={0.5}
        sx={{
          flex: 1,

          minWidth: 120,
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          useFlexGap
          flexWrap="wrap"
        >
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>

          {Number.isSafeInteger(total) && (
            <Chip size="small" variant="outlined" label={total} />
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

        <Typography variant="caption" color="text.secondary">
          Browse project information and available actions.
        </Typography>
      </Stack>

      <Stack direction="row" spacing={1} alignItems="center">
        {showColumnVisibility && (
          <ProjectTableColumnVisibility
            visibleColumns={visibleColumns}
            onChange={onColumnVisibilityChange}
            disabled={disabled}
            onActionError={onActionError}
          />
        )}

        {showRefresh && (
          <Tooltip title="Refresh projects">
            <Box
              component="span"
              sx={{
                display: "inline-flex",
              }}
            >
              <IconButton
                aria-label="Refresh projects"
                disabled={disabled || refreshing || !hasCallback(onRefresh)}
                onClick={() => {
                  invokePresentationCallback(
                    onRefresh,
                    undefined,
                    onActionError,
                  );
                }}
                sx={{
                  width: 40,

                  height: 40,

                  border: "1px solid",

                  borderColor: "divider",

                  borderRadius: 2,
                }}
              >
                {refreshing ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                    aria-label="Refreshing projects"
                  />
                ) : (
                  <RefreshRoundedIcon fontSize="small" />
                )}
              </IconButton>
            </Box>
          </Tooltip>
        )}
      </Stack>
    </Stack>
  );
});

/* =========================================================
 * 28. Loading skeleton
 * ======================================================= */

export const ProjectTableSkeleton = memo(function ProjectTableSkeleton({
  columns = PROJECT_TABLE_COLUMNS,

  rows = DEFAULTS.skeletonRows,

  mobile = false,

  renderLoadingSkeleton = null,
}) {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const animation = reducedMotion ? false : "wave";

  const rowCount =
    Number.isSafeInteger(rows) && rows > 0
      ? Math.min(rows, 20)
      : DEFAULTS.skeletonRows;

  if (hasCallback(renderLoadingSkeleton)) {
    return renderLoadingSkeleton({
      component: SharedLoadingSkeleton.default,

      columns,

      rows: rowCount,

      mobile,
    });
  }

  if (mobile) {
    return (
      <Stack
        spacing={1.5}
        sx={{ p: 1.5 }}
        role="status"
        aria-label="Loading projects"
      >
        {Array.from({ length: rowCount }, (_rowValue, index) => (
          <Card key={index} variant="outlined">
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Skeleton
                  variant="rounded"
                  width={56}
                  height={56}
                  animation={animation}
                />

                <Box sx={{ flex: 1 }}>
                  <Skeleton width="75%" animation={animation} />

                  <Skeleton width="90%" animation={animation} />
                </Box>
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Box
                sx={{
                  display: "grid",

                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",

                  gap: 2,
                }}
              >
                {Array.from({ length: 6 }, (_, fieldIndex) => (
                  <Box key={fieldIndex}>
                    <Skeleton width="45%" animation={animation} />

                    <Skeleton width="85%" animation={animation} />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>
    );
  }

  return (
    <TableBody aria-busy="true" aria-label="Loading projects">
      {Array.from({ length: rowCount }, (_, rowIndex) => (
        <TableRow key={rowIndex}>
          {columns.map((column) => (
            <TableCell
              key={column.id}
              sx={{
                minWidth: column.minWidth,

                py: 2,
              }}
            >
              {column.id === "project" ? (
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Skeleton
                    variant="rounded"
                    width={52}
                    height={52}
                    animation={animation}
                  />

                  <Box sx={{ flex: 1 }}>
                    <Skeleton width="80%" animation={animation} />

                    <Skeleton width="95%" animation={animation} />
                  </Box>
                </Stack>
              ) : (
                <Skeleton
                  variant={column.id === "status" ? "rounded" : "text"}
                  width="75%"
                  height={column.id === "status" ? 24 : undefined}
                  animation={animation}
                />
              )}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  );
});

/* =========================================================
 * 29. Empty, unavailable and error states
 * ======================================================= */

export const ProjectTableState = memo(function ProjectTableState({
  state,

  onRefresh,

  onActionError,

  renderEmptyState = null,

  renderErrorState = null,
}) {
  let Icon = InfoOutlinedIcon;

  let title = "Projects unavailable";

  let description = "The required project data contract is unavailable.";

  let severity = "info";

  if (state === PROJECT_TABLE_STATES.EMPTY) {
    Icon = FolderOpenOutlinedIcon;

    title = "No projects found";

    description = "No projects are available for the current selection.";

    if (hasCallback(renderEmptyState)) {
      return renderEmptyState({
        component: SharedEmptyState.default,

        title,

        description,

        onRefresh,
      });
    }
  }

  if (state === PROJECT_TABLE_STATES.ERROR) {
    Icon = ErrorOutlineRoundedIcon;

    title = "Unable to load projects";

    description = "The project data could not be loaded. Please try again.";

    severity = "error";

    if (hasCallback(renderErrorState)) {
      return renderErrorState({
        component: SharedErrorState.default,

        title,

        description,

        onRefresh,
      });
    }
  }

  if (state === PROJECT_TABLE_STATES.ACCESS_REQUIRED) {
    Icon = LockOutlinedIcon;

    title = "Project access required";

    description =
      "A valid project access context is required before records can be displayed.";

    severity = "warning";
  }

  if (state === PROJECT_TABLE_STATES.DISABLED) {
    title = "Project listing disabled";

    description = "The project listing capability is currently disabled.";
  }

  if (state === PROJECT_TABLE_STATES.CANCELLED) {
    title = "Project request cancelled";

    description = "Refresh the project listing to request the data again.";
  }

  return (
    <Stack
      spacing={1.5}
      alignItems="center"
      justifyContent="center"
      role="status"
      sx={{
        minHeight: 300,

        p: {
          xs: 3,

          sm: 5,
        },

        textAlign: "center",
      }}
    >
      <Box
        sx={(theme) => ({
          width: 72,

          height: 72,

          borderRadius: 3,

          display: "grid",

          placeItems: "center",

          color: theme.palette[severity].main,

          backgroundColor: alpha(theme.palette[severity].main, 0.1),
        })}
      >
        <Icon sx={{ fontSize: 36 }} aria-hidden="true" />
      </Box>

      <Typography variant="h6" fontWeight={600}>
        {title}
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
        {description}
      </Typography>

      {hasCallback(onRefresh) &&
        state !== PROJECT_TABLE_STATES.ACCESS_REQUIRED &&
        state !== PROJECT_TABLE_STATES.DISABLED && (
          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={() => {
              invokePresentationCallback(onRefresh, undefined, onActionError);
            }}
            sx={{ mt: 1 }}
          >
            Refresh projects
          </Button>
        )}
    </Stack>
  );
});

/* =========================================================
 * 30. Controlled table header
 * ======================================================= */

export const ProjectTableHeader = memo(function ProjectTableHeader({
  columns,

  sort,

  sortFields,

  onSortChange,

  onActionError,

  disabled = false,
}) {
  return (
    <TableHead>
      <TableRow>
        {columns.map((column) => {
          const field = resolveColumnSortField(column.id, sortFields);

          const sortable =
            field !== null && hasCallback(onSortChange) && !disabled;

          const active = field !== null && sort?.field === field;

          const direction = active ? sort.direction : "asc";

          return (
            <TableCell
              key={column.id}
              scope="col"
              align={column.align}
              sortDirection={active ? direction : false}
              sx={(theme) => ({
                minWidth: column.minWidth,

                fontWeight: 600,

                fontSize: "0.75rem",

                whiteSpace: "nowrap",

                backgroundColor: theme.palette.background.paper,

                borderBottom: "1px solid",

                borderColor: theme.palette.divider,

                py: 1.75,
              })}
            >
              {sortable ? (
                <TableSortLabel
                  active={active}
                  direction={direction}
                  onClick={() => {
                    const nextDirection =
                      active && direction === "asc" ? "desc" : "asc";

                    invokePresentationCallback(
                      onSortChange,
                      {
                        field,

                        direction: nextDirection,
                      },
                      onActionError,
                    );
                  }}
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
});

/* =========================================================
 * 31. Mobile sorting controls
 *
 * Sorting remains controlled by the parent.
 *
 * Only explicitly mapped sort fields are displayed.
 * ======================================================= */

export const ProjectTableMobileSort = memo(function ProjectTableMobileSort({
  columns,

  sort,

  sortFields,

  onSortChange,

  onActionError,

  disabled = false,
}) {
  if (!hasCallback(onSortChange)) {
    return null;
  }

  const sortableColumns = columns
    .map((column) => ({
      ...column,

      field: resolveColumnSortField(column.id, sortFields),
    }))
    .filter((column) => column.field !== null);

  if (sortableColumns.length === 0) {
    return null;
  }

  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="center"
      sx={{
        px: 1.5,

        py: 1,

        overflowX: "auto",
      }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ flexShrink: 0 }}
      >
        Sort by
      </Typography>

      {sortableColumns.map((column) => {
        const active = sort?.field === column.field;

        return (
          <Chip
            key={column.id}
            size="small"
            disabled={disabled}
            color={active ? "primary" : "default"}
            variant={active ? "filled" : "outlined"}
            label={
              active
                ? `${column.label} ${sort.direction === "asc" ? "↑" : "↓"}`
                : column.label
            }
            aria-label={
              active
                ? `${column.label}, ${sort.direction === "asc" ? "ascending" : "descending"}`
                : `Sort by ${column.label}`
            }
            onClick={() => {
              invokePresentationCallback(
                onSortChange,
                {
                  field: column.field,

                  direction:
                    active && sort.direction === "asc" ? "desc" : "asc",
                },
                onActionError,
              );
            }}
          />
        );
      })}
    </Stack>
  );
});

/* =========================================================
 * 32. Controlled pagination footer
 *
 * Page correction belongs to the parent controller.
 *
 * No automatic query changes are executed here.
 * ======================================================= */

export const ProjectTablePagination = memo(function ProjectTablePagination({
  pagination,

  onPageChange,

  onPageSizeChange,

  onActionError,

  disabled = false,
}) {
  if (!pagination) {
    return null;
  }

  const { page, pageSize, total, pageSizeOptions } = pagination;

  const maximumPage = Math.max(0, Math.ceil(total / pageSize) - 1);

  if (page > maximumPage) {
    return (
      <Alert severity="warning" sx={{ m: 1.5 }}>
        The current page is unavailable. The project list controller must
        correct the page.
      </Alert>
    );
  }

  return (
    <TablePagination
      component="div"
      count={total}
      page={page}
      rowsPerPage={pageSize}
      rowsPerPageOptions={pageSizeOptions}
      disabled={disabled}
      onPageChange={(_, nextPage) => {
        if (disabled || !hasCallback(onPageChange)) {
          return;
        }

        invokePresentationCallback(onPageChange, nextPage, onActionError);
      }}
      onRowsPerPageChange={(event) => {
        if (disabled || !hasCallback(onPageSizeChange)) {
          return;
        }

        const nextPageSize = Number(event.target.value);

        if (!pageSizeOptions.includes(nextPageSize)) {
          return;
        }

        invokePresentationCallback(
          onPageSizeChange,
          nextPageSize,
          onActionError,
        );
      }}
      labelRowsPerPage="Rows per page:"
      slotProps={{
        select: {
          disabled: disabled || !hasCallback(onPageSizeChange),
        },

        actions: {
          previousButton: {
            disabled: disabled || !hasCallback(onPageChange) || page === 0,
          },

          nextButton: {
            disabled:
              disabled || !hasCallback(onPageChange) || page >= maximumPage,
          },
        },
      }}
      sx={{
        borderTop: "1px solid",

        borderColor: "divider",

        "& .MuiTablePagination-toolbar": {
          minHeight: 64,

          px: {
            xs: 1,

            sm: 2,
          },

          flexWrap: "wrap",

          justifyContent: "flex-end",
        },

        "& .MuiTablePagination-spacer": {
          display: {
            xs: "none",

            sm: "block",
          },
        },

        "& .MuiTablePagination-selectLabel": {
          fontSize: "0.75rem",
        },

        "& .MuiTablePagination-displayedRows": {
          fontSize: "0.75rem",
        },
      }}
    />
  );
});

/* =========================================================
 * 33. Table presentation state resolution
 *
 * Missing records are not interpreted as an empty page.
 *
 * Error and access-required states never expose stale
 * project rows through the default table renderer.
 * ======================================================= */

export function resolveProjectTableState({
  state = PROJECT_TABLE_STATES.UNAVAILABLE,

  records = null,

  pagination = null,

  columns = null,
} = {}) {
  const recognizedStates = Object.values(PROJECT_TABLE_STATES);

  if (!recognizedStates.includes(state)) {
    return PROJECT_TABLE_STATES.UNAVAILABLE;
  }

  const blockingStates = [
    PROJECT_TABLE_STATES.UNAVAILABLE,

    PROJECT_TABLE_STATES.ERROR,

    PROJECT_TABLE_STATES.ACCESS_REQUIRED,

    PROJECT_TABLE_STATES.DISABLED,

    PROJECT_TABLE_STATES.CANCELLED,

    PROJECT_TABLE_STATES.LOADING,
  ];

  if (blockingStates.includes(state)) {
    return state;
  }

  if (!Array.isArray(records) || !Array.isArray(columns)) {
    return PROJECT_TABLE_STATES.UNAVAILABLE;
  }

  if (
    pagination &&
    (records.length > pagination.pageSize || records.length > pagination.total)
  ) {
    return PROJECT_TABLE_STATES.UNAVAILABLE;
  }

  if (state === PROJECT_TABLE_STATES.EMPTY && records.length !== 0) {
    return PROJECT_TABLE_STATES.UNAVAILABLE;
  }

  if (state === PROJECT_TABLE_STATES.REFRESHING) {
    return state;
  }

  return records.length === 0
    ? PROJECT_TABLE_STATES.EMPTY
    : PROJECT_TABLE_STATES.READY;
}

/* =========================================================
 * 34. Main ProjectTable component
 *
 * Controlled integration:
 *
 * records:
 *   Current authorized repository page records.
 *
 * mapRecord:
 *   Parent-owned centralized presentation mapper.
 *
 * pagination:
 *   Current page metadata from useProjectListController.
 *
 * sort:
 *   Current centralized sort descriptor.
 *
 * sortFields:
 *   Verified presentation-column-to-sort-field mapping.
 *
 * visibleColumnIds:
 *   Parent-controlled presentation preferences.
 *
 * state:
 *   Current normalized hook presentation state.
 *
 * getRowBindings:
 *   Parent-owned permission and action presentation
 *   mapping.
 *
 * renderDataTable:
 *   Optional verified shared DataTable renderer.
 *
 * No useProjects or useProjectListController hook is
 * instantiated inside this presentation component.
 * ======================================================= */

const ProjectTable = memo(function ProjectTable({
  records = null,

  mapRecord = null,

  pagination = null,

  sort = null,

  sortFields = null,

  visibleColumnIds = PROJECT_TABLE_DEFAULT_VISIBLE_COLUMNS,

  state = PROJECT_TABLE_STATES.UNAVAILABLE,

  title = DEFAULTS.title,

  getRowBindings = null,

  onViewProject = null,

  onOpenWorkspace = null,

  onPageChange = null,

  onPageSizeChange = null,

  onSortChange = null,

  onColumnVisibilityChange = null,

  onRefresh = null,

  onActionError = null,

  renderDataTable = null,

  renderCategoryChip = null,

  renderLoadingSkeleton = null,

  renderEmptyState = null,

  renderErrorState = null,

  disabled = false,

  showToolbar = DEFAULTS.showToolbar,

  showPagination = DEFAULTS.showPagination,

  showColumnVisibility = DEFAULTS.showColumnVisibility,

  showRefresh = DEFAULTS.showRefresh,

  stickyHeader = DEFAULTS.stickyHeader,

  mobileCardLayout = DEFAULTS.mobileCardLayout,

  showDescription = DEFAULTS.showDescription,

  showContextIndicators = DEFAULTS.showContextIndicators,

  skeletonRows = DEFAULTS.skeletonRows,

  maxHeight = DEFAULTS.maxHeight,

  sx,
}) {
  const theme = useTheme();

  const mobile = useMediaQuery(
    theme.breakpoints.down(DEFAULTS.mobileBreakpoint),
  );

  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const useMobileCards = mobile && mobileCardLayout;

  const normalizedRecords = normalizeProjectTableRecords(records, mapRecord);

  const normalizedPagination = normalizeProjectTablePagination(pagination);

  const normalizedSort = normalizeProjectTableSort(sort);

  const resolvedColumns = resolveProjectTableColumns(visibleColumnIds);

  const columns = resolvedColumns ?? PROJECT_TABLE_COLUMNS;

  const tableState = resolveProjectTableState({
    state,

    records: normalizedRecords,

    pagination: normalizedPagination,

    columns: resolvedColumns,
  });

  const loading = tableState === PROJECT_TABLE_STATES.LOADING;

  const refreshing = tableState === PROJECT_TABLE_STATES.REFRESHING;

  const showRows = tableState === PROJECT_TABLE_STATES.READY || refreshing;

  const safeRecords = showRows ? (normalizedRecords ?? []) : [];

  const controlsDisabled = disabled || loading || refreshing;

  const isMock =
    safeRecords.length > 0 &&
    safeRecords.every((record) => record.isMock === true);

  const displayPagination =
    showPagination &&
    normalizedPagination !== null &&
    (showRows || tableState === PROJECT_TABLE_STATES.EMPTY);

  const rowProps = {
    columns,

    getRowBindings,

    onViewProject,

    onOpenWorkspace,

    onActionError,

    renderCategoryChip,

    showDescription,

    showContextIndicators,

    disabled: controlsDisabled,
  };

  const header = (
    <ProjectTableHeader
      columns={columns}
      sort={normalizedSort}
      sortFields={sortFields}
      onSortChange={onSortChange}
      onActionError={onActionError}
      disabled={controlsDisabled}
    />
  );

  function renderDesktopRows() {
    return (
      <TableContainer
        sx={{
          maxHeight,

          overflowX: "auto",
        }}
      >
        <Table
          stickyHeader={stickyHeader}
          size="medium"
          aria-label="Jewellery projects"
          sx={{
            minWidth: 760,
          }}
        >
          {header}

          {loading ? (
            <ProjectTableSkeleton
              columns={columns}
              rows={skeletonRows}
              renderLoadingSkeleton={renderLoadingSkeleton}
            />
          ) : (
            <TableBody>
              {safeRecords.map((record) => (
                <ProjectTableDesktopRow
                  key={record.id}
                  record={record}
                  {...rowProps}
                />
              ))}
            </TableBody>
          )}
        </Table>
      </TableContainer>
    );
  }

  function renderMobileRows() {
    return (
      <>
        <ProjectTableMobileSort
          columns={columns}
          sort={normalizedSort}
          sortFields={sortFields}
          onSortChange={onSortChange}
          onActionError={onActionError}
          disabled={controlsDisabled}
        />

        {loading ? (
          <ProjectTableSkeleton
            columns={columns}
            rows={skeletonRows}
            mobile
            renderLoadingSkeleton={renderLoadingSkeleton}
          />
        ) : (
          <Stack
            spacing={1.5}
            sx={{
              p: 1.5,
            }}
          >
            {safeRecords.map((record) => (
              <ProjectTableMobileRow
                key={record.id}
                record={record}
                {...rowProps}
              />
            ))}
          </Stack>
        )}
      </>
    );
  }

  /*
   * Optional shared DataTable renderer.
   *
   * The parent must verify its actual prop contract.
   *
   * It must use controlled/server presentation mode
   * and must not filter, sort or paginate records again.
   */

  function renderRows() {
    if (showRows && hasCallback(renderDataTable)) {
      return renderDataTable({
        component: SharedDataTable.default,

        records: safeRecords,

        columns,

        pagination: normalizedPagination,

        sort: normalizedSort,

        sortFields,

        disabled: controlsDisabled,

        refreshing,

        mobile: useMobileCards,

        stickyHeader,

        maxHeight,

        renderCell: ({ record, columnId }) => {
          const safeRecord = safeRecords.find((item) => item.id === record?.id);

          if (!safeRecord) {
            return null;
          }

          const bindings = resolveRowBindings(safeRecord, getRowBindings);

          return (
            <ProjectTableCellContent
              columnId={columnId}
              record={safeRecord}
              bindings={bindings}
              detailsAvailability={resolveProjectTableNavigation(
                safeRecord,
                bindings.detailsDecision,
                onViewProject,
                controlsDisabled,
              )}
              workspaceAvailability={resolveProjectTableNavigation(
                safeRecord,
                bindings.workspaceDecision,
                onOpenWorkspace,
                controlsDisabled,
              )}
              onViewProject={onViewProject}
              onOpenWorkspace={onOpenWorkspace}
              onActionError={onActionError}
              renderCategoryChip={renderCategoryChip}
              showDescription={showDescription}
              showContextIndicators={showContextIndicators}
              disabled={controlsDisabled}
            />
          );
        },

        onSortChange,

        /*
         * Pagination and toolbar are rendered
         * externally by ProjectTable.
         */
        externalPagination: true,

        externalToolbar: true,

        clientSideProcessing: false,
      });
    }

    return useMobileCards ? renderMobileRows() : renderDesktopRows();
  }

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-label={title}
      aria-busy={loading || refreshing}
      data-project-table={PROJECT_TABLE_ID}
      data-project-table-state={tableState}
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
          <ProjectTableToolbar
            title={title}
            total={
              showRows || tableState === PROJECT_TABLE_STATES.EMPTY
                ? (normalizedPagination?.total ?? null)
                : null
            }
            refreshing={refreshing}
            disabled={disabled || loading}
            isMock={isMock}
            visibleColumns={columns}
            onRefresh={onRefresh}
            onColumnVisibilityChange={onColumnVisibilityChange}
            onActionError={onActionError}
            showRefresh={showRefresh}
            showColumnVisibility={showColumnVisibility}
          />

          <Divider />
        </>
      )}

      {refreshing && (
        <LinearProgress
          aria-label="Refreshing project records"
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

      {isMock && (
        <Alert
          severity="info"
          variant="outlined"
          icon={<ScienceOutlinedIcon />}
          sx={{
            mx: 1.5,

            mt: 1.5,

            mb: 0.5,
          }}
        >
          Mock project records are displayed. Manufacturing geometry and
          production readiness are not verified.
        </Alert>
      )}

      {loading || showRows ? (
        renderRows()
      ) : (
        <ProjectTableState
          state={tableState}
          onRefresh={disabled ? null : onRefresh}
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

ProjectTable.displayName = "ProjectTable";

/* =========================================================
 * 35. Source contract diagnostics
 *
 * Export presence checks only.
 *
 * No source compatibility is inferred from these checks.
 * ======================================================= */

export function inspectProjectTableSourceContracts() {
  return Object.freeze({
    sharedDataTableAvailable: Boolean(SharedDataTable.default),

    sharedLoadingSkeletonAvailable: Boolean(SharedLoadingSkeleton.default),

    sharedEmptyStateAvailable: Boolean(SharedEmptyState.default),

    sharedErrorStateAvailable: Boolean(SharedErrorState.default),

    projectStatusChipAvailable: Boolean(ProjectStatusChip),

    projectCategoryChipAvailable: Boolean(ProjectCategoryChipModule.default),

    projectActionMenuAvailable: Boolean(ProjectActionMenu),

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

    projectRouteResolverAvailable:
      typeof ProjectConfig.resolveProjectRoute === "function",

    localSourceContractsVerified: false,
  });
}

/* =========================================================
 * 36. Integration blockers
 * ======================================================= */

export const PROJECT_TABLE_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "project-record-mapping",

    path: "web/src/features/projects/utils/projectUtils.js",

    severity: "blocking",

    message:
      "Map authorized project records to the normalized table presentation contract.",
  }),

  Object.freeze({
    id: "project-list-controller",

    path: "web/src/features/projects/hooks/useProjects.js",

    severity: "blocking",

    message:
      "Connect records, page metadata, query state and controlled callbacks through the existing project list controller.",
  }),

  Object.freeze({
    id: "centralized-sort-fields",

    path: "web/src/features/projects/constants/projectConstants.js",

    severity: "blocking",

    message:
      "Supply verified sortable field mappings without introducing duplicate sorting definitions.",
  }),

  Object.freeze({
    id: "project-permissions",

    path: "web/src/features/projects/utils/projectPermissions.js",

    severity: "blocking",

    message:
      "Supply verified navigation and row action presentation decisions.",
  }),

  Object.freeze({
    id: "project-navigation",

    path: "web/src/routes/AppRoutes.jsx",

    severity: "blocking",

    message:
      "Verify project details and CAD workspace routes before enabling navigation.",
  }),

  Object.freeze({
    id: "status-presentation",

    path: "web/src/features/projects/components/ProjectStatusChip.jsx",

    severity: "verification",

    message: "Supply the existing centralized status presentation adapter.",
  }),

  Object.freeze({
    id: "category-presentation",

    path: "web/src/features/projects/components/ProjectCategoryChip.jsx",

    severity: "verification",

    message:
      "Verify the category chip props before supplying its shared renderer.",
  }),

  Object.freeze({
    id: "action-menu-presentation",

    path: "web/src/features/projects/components/ProjectActionMenu.jsx",

    severity: "blocking",

    message:
      "Supply centralized action definitions and matching project authorization context.",
  }),

  Object.freeze({
    id: "shared-data-table",

    path: "web/src/components/common/DataTable.jsx",

    severity: "verification",

    message:
      "Verify shared DataTable props and controlled/server presentation behavior.",
  }),

  Object.freeze({
    id: "shared-state-components",

    path: "web/src/components/common/",

    severity: "verification",

    message:
      "Verify LoadingSkeleton, EmptyState and ErrorState presentation contracts.",
  }),

  Object.freeze({
    id: "preview-authorization",

    path: null,

    severity: "blocking",

    message:
      "Preview URLs must be authorized and validated by the parent before display.",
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
      "Local lint, responsive layout, keyboard behavior and production build remain unverified.",
  }),
]);

/* =========================================================
 * 37. Integration diagnostics
 * ======================================================= */

export function getProjectTableDiagnostics({
  records = null,

  mapRecord = null,

  pagination = null,

  sort = null,

  sortFields = null,

  visibleColumnIds = PROJECT_TABLE_DEFAULT_VISIBLE_COLUMNS,

  state = PROJECT_TABLE_STATES.UNAVAILABLE,

  getRowBindings = null,

  onViewProject = null,

  onOpenWorkspace = null,

  onPageChange = null,

  onPageSizeChange = null,

  onSortChange = null,

  onColumnVisibilityChange = null,

  renderDataTable = null,

  renderCategoryChip = null,
} = {}) {
  const normalizedRecords = normalizeProjectTableRecords(records, mapRecord);

  const normalizedPagination = normalizeProjectTablePagination(pagination);

  const normalizedSort = normalizeProjectTableSort(sort);

  const columns = resolveProjectTableColumns(visibleColumnIds);

  const resolvedState = resolveProjectTableState({
    state,

    records: normalizedRecords,

    pagination: normalizedPagination,

    columns,
  });

  return Object.freeze({
    id: PROJECT_TABLE_ID,

    version: PROJECT_TABLE_VERSION,

    policy: PROJECT_TABLE_POLICY,

    contracts: inspectProjectTableSourceContracts(),

    presentation: Object.freeze({
      state: resolvedState,

      recordsAvailable: normalizedRecords !== null,

      recordCount: normalizedRecords === null ? null : normalizedRecords.length,

      paginationAvailable: normalizedPagination !== null,

      sortingAvailable: normalizedSort !== null,

      visibleColumnCount: columns === null ? null : columns.length,

      recordMapperConfigured: hasCallback(mapRecord),

      sortMappingsConfigured: isRecord(sortFields),

      rowBindingsConfigured: hasCallback(getRowBindings),

      projectDetailsCallbackConfigured: hasCallback(onViewProject),

      workspaceCallbackConfigured: hasCallback(onOpenWorkspace),

      pageChangeCallbackConfigured: hasCallback(onPageChange),

      pageSizeCallbackConfigured: hasCallback(onPageSizeChange),

      sortCallbackConfigured: hasCallback(onSortChange),

      columnVisibilityCallbackConfigured: hasCallback(onColumnVisibilityChange),

      sharedDataTableRendererConfigured: hasCallback(renderDataTable),

      sharedCategoryChipRendererConfigured: hasCallback(renderCategoryChip),

      repositoryCalls: false,

      localFiltering: false,

      localSorting: false,

      localPagination: false,

      localPermissionEvaluation: false,

      mutationExecutionEnabled: false,

      exportExecutionEnabled: false,

      centralizedTheme: true,
    }),

    verification: Object.freeze({
      localSourceInspected: false,

      sharedDataTableContractVerified: false,

      projectRecordMappingVerified: false,

      projectCategoryChipContractVerified: false,

      projectStatusAdapterVerified: false,

      permissionMappingVerified: false,

      navigationRoutesVerified: false,

      trustedSessionVerified: false,

      controlledPaginationVerified: false,

      controlledSortingVerified: false,

      keyboardNavigationVerified: false,

      mobileLayoutVerified: false,

      lightModeVerified: false,

      darkModeVerified: false,

      productionBuildVerified: false,
    }),

    blockers: PROJECT_TABLE_INTEGRATION_BLOCKERS,
  });
}

/* =========================================================
 * 38. Exports
 * ======================================================= */

export { ProjectTable };

export default ProjectTable;

/* =========================================================
 * 39. Implementation decisions and limitations
 *
 * 01. Native Material UI Table is the default renderer.
 *
 * 02. Shared DataTable integration requires verified
 *     props through the parent renderDataTable callback.
 *
 * 03. ProjectCategoryChip integration requires its
 *     verified parent renderer.
 *
 * 04. ProjectStatusChip uses the existing adapter
 *     presentation contract.
 *
 * 05. ProjectActionMenu uses its existing controlled
 *     context, actions and execution callback contract.
 *
 * 06. The parent owns records, pagination, sorting,
 *     column visibility and project access context.
 *
 * 07. No repository calls or project hooks are
 *     instantiated by this component.
 *
 * 08. The current page is never locally sliced,
 *     filtered or sorted.
 *
 * 09. Table column identifiers are presentation keys,
 *     not repository field names.
 *
 * 10. All date, material, gemstone, revision and
 *     version labels must be resolved upstream.
 *
 * 11. Missing records are unavailable, not empty.
 *
 * 12. Unknown read-only and immutable flags are
 *     treated restrictively.
 *
 * 13. Unknown permissions hide navigation actions.
 *
 * 14. Navigation callbacks must revalidate access
 *     before executing.
 *
 * 15. Parent-supplied verification flags are not proof
 *     of authentication or backend authorization.
 *
 * 16. The component cannot independently guarantee
 *     that arbitrary parent callbacks are read-only.
 *
 * 17. Preview URL validation is not asset authorization.
 *
 * 18. Decorative SVG illustrations are not CAD models.
 *
 * 19. Pagination page correction remains the
 *     responsibility of the parent controller.
 *
 * 20. The parent must provide controlled loading and
 *     refreshing states to prevent repeated requests.
 *
 * 21. Shared custom renderers must preserve controlled
 *     state, accessibility and permission restrictions.
 *
 * 22. Actual shared component wiring and centralized
 *     record mapping remain pending.
 *
 * 23. No backend implementation.
 *
 * 24. No additional dependencies.
 *
 * 25. No test or spec files.
 *
 * 26. Step 3.1.3 remains deferred.
 *
 * 27. Previous source files remain unchanged.
 *
 * 28. ProjectGrid.jsx and ProjectList.jsx are not
 *     implemented in this step.
 *
 * 29. Runtime verification remains pending.
 *
 * ======================================================= */

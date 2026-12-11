/**
 * JewelCAD Studio
 * Phase 3 — Step 3.4.2
 * ProjectDetails.jsx
 *
 * Project details presentation page.
 *
 * Integration limitations:
 * - Actual local source files remain unavailable.
 * - Previously delivered hook and presentation contracts
 *   are reused where known.
 * - Unverified component mappings require parent adapters.
 * - Repository remains read-only.
 * - Project mutation and production export are disabled.
 * - Step 3.1.3 remains deferred.
 * - Step 3.4.1 remains blocked.
 * - Runtime verification remains pending.
 */

import { memo, useId, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import { alpha } from "@mui/material/styles";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import UpdateRoundedIcon from "@mui/icons-material/UpdateRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import TimelineRoundedIcon from "@mui/icons-material/TimelineRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";

import * as PageHeaderModule from "../../components/common/PageHeader.jsx";

import ProjectStatusChip from "../../features/projects/components/ProjectStatusChip.jsx";

import * as ProjectCategoryChipModule from "../../features/projects/components/ProjectCategoryChip.jsx";

import ProjectActionMenu from "../../features/projects/components/ProjectActionMenu.jsx";

import ProjectEmptyState from "../../features/projects/components/ProjectEmptyState.jsx";

import * as ProjectTableModule from "../../features/projects/components/ProjectTable.jsx";

import * as ProjectConstants from "../../features/projects/constants/projectConstants.js";

import * as ProjectConfig from "../../features/projects/config/projectConfig.js";

import * as ProjectUtils from "../../features/projects/utils/projectUtils.js";

import * as ProjectPermissions from "../../features/projects/utils/projectPermissions.js";

import * as ProjectHooks from "../../features/projects/hooks/useProjects.js";

/* =========================================================
 * 1. Page metadata
 * ======================================================= */

export const PROJECT_DETAILS_VERSION = "1.0.0";

export const PROJECT_DETAILS_ID = "jewelcad-project-details";

export const PROJECT_DETAILS_TABS = Object.freeze({
  OVERVIEW: "overview",

  REVISIONS: "revisions",

  ACTIVITY: "activity",
});

export const PROJECT_DETAILS_STATES = Object.freeze({
  READY: "ready",

  LOADING: "loading",

  REFRESHING: "refreshing",

  ERROR: "error",

  UNAVAILABLE: "unavailable",

  ACCESS_REQUIRED: "access-required",

  DISABLED: "disabled",

  CANCELLED: "cancelled",
});

export const PROJECT_DETAILS_DEFAULTS = Object.freeze({
  title: "Project Details",

  defaultTab: PROJECT_DETAILS_TABS.OVERVIEW,

  emptyValue: "Not available",

  showPreview: true,

  showActions: true,

  showRefresh: true,

  showBackButton: true,

  showWorkspaceButton: true,

  showContextIndicators: true,
});

export const PROJECT_DETAILS_POLICY = Object.freeze({
  repositoryMode: "read-only",

  supportedSource: "mock",

  mutationExecutionEnabled: false,

  productionExportEnabled: false,

  automaticSourceFallback: false,

  independentPermissionEvaluation: false,

  fabricateProjectRecords: false,

  exposeRawErrors: false,

  centralizedTheme: true,

  revisionHistoryImplemented: false,

  activityHistoryImplemented: false,
});

const TABS = PROJECT_DETAILS_TABS;

const STATES = PROJECT_DETAILS_STATES;

const DEFAULTS = PROJECT_DETAILS_DEFAULTS;

const EMPTY_OBJECT = Object.freeze({});

/* =========================================================
 * 2. Existing source contracts
 * ======================================================= */

const SOURCE_MODULES = Object.freeze({
  pageHeader: PageHeaderModule,

  categoryChip: ProjectCategoryChipModule,

  table: ProjectTableModule,

  constants: ProjectConstants,

  config: ProjectConfig,

  utils: ProjectUtils,

  permissions: ProjectPermissions,

  hooks: ProjectHooks,
});

const PageHeader = PageHeaderModule.default ?? null;

const ProjectCategoryChip = ProjectCategoryChipModule.default ?? null;

const useProject = ProjectHooks.useProject;

const normalizeProjectRecord = ProjectTableModule.normalizeProjectTableRecord;

const resolvePreviewUrl = ProjectTableModule.resolveProjectTablePreviewUrl;

const resolveNavigation = ProjectTableModule.resolveProjectTableNavigation;

const ProjectPreview = ProjectTableModule.ProjectTablePreview ?? null;

export function getProjectDetailsSourceModules() {
  return SOURCE_MODULES;
}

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
    typeof value === "string" && value.trim().length > 0 && value.length <= 256
  );
}

function normalizeSx(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function displayValue(value) {
  return typeof value === "string" && value.trim()
    ? value
    : DEFAULTS.emptyValue;
}

function resolveValue(callback, context) {
  if (!isCallback(callback)) {
    return null;
  }

  try {
    return callback(context) ?? null;
  } catch {
    return null;
  }
}

function normalizeTab(value) {
  return Object.values(TABS).includes(value) ? value : TABS.OVERVIEW;
}

/* =========================================================
 * 4. Controlled query state
 *
 * No project information is displayed while access,
 * repository availability or query validity is unknown.
 * ======================================================= */

export function resolveProjectDetailsState({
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

    return STATES.READY;
  }

  if (queryResult.isFetching === true || queryResult.isPending === true) {
    return STATES.LOADING;
  }

  return STATES.UNAVAILABLE;
}

/* =========================================================
 * 5. Centralized project record mapping
 *
 * Reuses the previously delivered ProjectTable
 * presentation record normalizer.
 *
 * mapRecord must delegate to the existing centralized
 * project display model and record adapter.
 *
 * No repository fields are guessed here.
 * ======================================================= */

export function resolveProjectDetailsRecord({
  projectId,

  queryResult,

  state,

  mapRecord,
} = {}) {
  if (
    state !== STATES.READY ||
    !isIdentifier(projectId) ||
    !isCallback(mapRecord) ||
    !isCallback(normalizeProjectRecord)
  ) {
    return null;
  }

  if (
    queryResult?.isSuccess !== true ||
    queryResult?.hasData !== true ||
    queryResult?.source !== "mock" ||
    queryResult?.isMock !== true ||
    queryResult?.isReadOnly !== true
  ) {
    return null;
  }

  const mappedRecord = resolveValue(
    mapRecord,

    {
      record: queryResult.data,

      sourceModules: SOURCE_MODULES,
    },
  );

  if (!isRecord(mappedRecord)) {
    return null;
  }

  try {
    const record = normalizeProjectRecord(mappedRecord);

    if (
      !record ||
      record.id !== projectId ||
      record.source !== "mock" ||
      record.sourceVerified !== true ||
      record.isMock !== true ||
      record.readOnly !== true
    ) {
      return null;
    }

    return record;
  } catch {
    return null;
  }
}

/* =========================================================
 * 6. Centralized presentation bindings
 *
 * Existing permission and configuration utilities must
 * produce these bindings.
 *
 * This component does not grant permissions.
 * ======================================================= */

export function resolveProjectDetailsBindings({
  record,

  getRowBindings,
} = {}) {
  if (!record || !isCallback(getRowBindings)) {
    return EMPTY_OBJECT;
  }

  const bindings = resolveValue(
    getRowBindings,

    {
      record,

      sourceModules: SOURCE_MODULES,
    },
  );

  return isRecord(bindings) ? bindings : EMPTY_OBJECT;
}

/* =========================================================
 * 7. Workspace navigation
 *
 * Delegates presentation availability to the existing
 * ProjectTable navigation helper.
 *
 * The parent navigation callback must independently
 * revalidate the current session and revision access.
 * ======================================================= */

export function resolveProjectDetailsWorkspace({
  record,

  decision,

  onOpenWorkspace,

  disabled = false,
} = {}) {
  const unavailable = {
    visible: false,

    enabled: false,

    reason: "CAD workspace unavailable.",
  };

  if (!record || !isCallback(resolveNavigation)) {
    return unavailable;
  }

  try {
    return (
      resolveNavigation(
        record,

        decision,

        onOpenWorkspace,

        disabled,
      ) ?? unavailable
    );
  } catch {
    return unavailable;
  }
}

/* =========================================================
 * 8. Read-only project action menu
 *
 * Only explicitly verified read and navigation actions
 * are forwarded to the existing ProjectActionMenu.
 *
 * Mutation and export actions are never forwarded.
 * ======================================================= */

export function resolveProjectDetailsActionMenu({
  record,

  bindings,

  disabled = false,
} = {}) {
  const menu = bindings?.actionMenu;

  if (
    disabled ||
    !record ||
    !isRecord(menu) ||
    !isRecord(menu.context) ||
    !Array.isArray(menu.actions) ||
    !isCallback(menu.onExecute)
  ) {
    return null;
  }

  const context = menu.context;

  if (
    context.projectId !== record.id ||
    context.source !== record.source ||
    context.contextVerified !== true ||
    context.sourceVerified !== true ||
    context.readOnly !== true ||
    context.isMock !== true
  ) {
    return null;
  }

  if (record.immutableRevision === true && context.immutableRevision !== true) {
    return null;
  }

  const actions = menu.actions.filter(
    (action) =>
      isRecord(action) &&
      ["read", "navigation"].includes(action.effect) &&
      action.destructive !== true,
  );

  if (actions.length === 0) {
    return null;
  }

  return {
    context,

    actions,

    onExecute: menu.onExecute,
  };
}

/* =========================================================
 * 9. Page layout styles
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

  backgroundColor: "background.paper",

  borderColor: "divider",

  p: {
    xs: 2,

    sm: 3,
  },
};

/* =========================================================
 * 10. Section heading
 * ======================================================= */

const DetailsSectionHeading = memo(function DetailsSectionHeading({
  icon: Icon,

  title,

  description,
}) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="flex-start">
      {Icon && (
        <Box
          sx={{
            width: 40,

            height: 40,

            display: "grid",

            placeItems: "center",

            flexShrink: 0,

            borderRadius: 2,

            color: "primary.main",

            backgroundColor: "action.selected",
          }}
        >
          <Icon aria-hidden="true" />
        </Box>
      )}

      <Box sx={{ minWidth: 0 }}>
        <Typography component="h2" variant="h6" fontWeight={700}>
          {title}
        </Typography>

        {description && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {description}
          </Typography>
        )}
      </Box>
    </Stack>
  );
});

/* =========================================================
 * 11. Project metadata field
 * ======================================================= */

export const ProjectDetailsField = memo(function ProjectDetailsField({
  icon: Icon,

  label,

  value,

  children,
}) {
  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="flex-start"
      sx={{
        minWidth: 0,

        py: 1.5,
      }}
    >
      {Icon && (
        <Icon
          fontSize="small"
          aria-hidden="true"
          sx={{
            mt: 0.25,

            color: "text.secondary",

            flexShrink: 0,
          }}
        />
      )}

      <Box sx={{ minWidth: 0 }}>
        <Typography component="dt" variant="caption" color="text.secondary">
          {label}
        </Typography>

        <Box
          component="dd"
          sx={{
            m: 0,

            mt: 0.5,

            minWidth: 0,
          }}
        >
          {children ?? (
            <Typography
              variant="body2"
              fontWeight={600}
              sx={{
                overflowWrap: "anywhere",
              }}
            >
              {displayValue(value)}
            </Typography>
          )}
        </Box>
      </Box>
    </Stack>
  );
});

/* =========================================================
 * 12. Project context indicators
 * ======================================================= */

export const ProjectDetailsIndicators = memo(function ProjectDetailsIndicators({
  record,

  immutableRevisionConfirmed = false,
}) {
  if (!record) {
    return null;
  }

  return (
    <Stack
      direction="row"
      alignItems="center"
      flexWrap="wrap"
      useFlexGap
      gap={1}
    >
      {record.readOnly === true && (
        <Chip
          size="small"
          variant="outlined"
          icon={<LockOutlinedIcon />}
          label="Read-only"
        />
      )}

      {record.isMock === true && (
        <Chip
          size="small"
          color="info"
          variant="outlined"
          icon={<ScienceOutlinedIcon />}
          label="Mock data"
        />
      )}

      {record.immutableRevision === true &&
        immutableRevisionConfirmed === true && (
          <Chip
            size="small"
            variant="outlined"
            icon={<LockOutlinedIcon />}
            label="Immutable revision"
          />
        )}
    </Stack>
  );
});

/* =========================================================
 * 13. Project preview
 *
 * Reuses the existing ProjectTable preview component
 * through a verified renderer when configured.
 *
 * Native fallback uses the existing verified URL helper.
 * No new CAD geometry or preview artwork is generated.
 * ======================================================= */

const ProjectPreviewImage = memo(function ProjectPreviewImage({ record }) {
  const [failed, setFailed] = useState(false);

  const previewUrl = useMemo(() => {
    if (!isCallback(resolvePreviewUrl)) {
      return null;
    }

    try {
      return resolvePreviewUrl(record);
    } catch {
      return null;
    }
  }, [record]);

  if (!previewUrl || failed) {
    return (
      <Stack
        spacing={1.5}
        alignItems="center"
        justifyContent="center"
        sx={{
          width: "100%",

          minHeight: 260,

          color: "text.secondary",
        }}
      >
        <DiamondOutlinedIcon
          aria-hidden="true"
          sx={{
            fontSize: 88,

            color: "primary.main",

            opacity: 0.65,
          }}
        />

        <Typography variant="subtitle2" fontWeight={600}>
          Project preview unavailable
        </Typography>

        <Typography variant="caption" textAlign="center">
          Decorative jewellery icon only
        </Typography>
      </Stack>
    );
  }

  return (
    <Box
      component="img"
      src={previewUrl}
      alt={`Preview of ${record.name}`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      sx={{
        display: "block",

        width: "100%",

        height: "100%",

        maxHeight: 420,

        minHeight: 260,

        objectFit: "contain",
      }}
    />
  );
});

export const ProjectDetailsPreview = memo(function ProjectDetailsPreview({
  record,

  renderPreview = null,
}) {
  return (
    <Paper variant="outlined" sx={PANEL_STYLES}>
      <Stack spacing={2}>
        <DetailsSectionHeading
          icon={ViewInArOutlinedIcon}
          title="Project preview"
          description="Available design representation"
        />

        <Box
          sx={(theme) => ({
            minHeight: 280,

            overflow: "hidden",

            display: "grid",

            placeItems: "center",

            borderRadius: 3,

            border: "1px solid",

            borderColor: "divider",

            backgroundColor: alpha(
              theme.palette.primary.main,

              theme.palette.mode === "dark" ? 0.08 : 0.035,
            ),
          })}
        >
          {ProjectPreview && isCallback(renderPreview) ? (
            renderPreview({
              component: ProjectPreview,

              record,

              sourceModules: SOURCE_MODULES,
            })
          ) : (
            <ProjectPreviewImage
              key={`${record.id}:${record.previewUrl ?? ""}`}
              record={record}
            />
          )}
        </Box>

        <Alert severity="info" variant="outlined">
          Preview images are not verified CAD geometry or manufacturing-ready
          models.
        </Alert>
      </Stack>
    </Paper>
  );
});

/* =========================================================
 * 14. Category presentation
 * ======================================================= */

function ProjectDetailsCategory({
  record,

  renderCategoryChip,
}) {
  if (ProjectCategoryChip && isCallback(renderCategoryChip)) {
    return renderCategoryChip({
      component: ProjectCategoryChip,

      record,

      sourceModules: SOURCE_MODULES,
    });
  }

  return (
    <Typography variant="body2" fontWeight={600}>
      {displayValue(record.categoryLabel)}
    </Typography>
  );
}

/* =========================================================
 * 15. Project overview
 * ======================================================= */

export const ProjectDetailsOverview = memo(function ProjectDetailsOverview({
  record,

  statusAdapter = null,

  renderCategoryChip = null,

  renderPreview = null,

  showPreview = true,
}) {
  return (
    <Stack spacing={3}>
      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",

            lg: showPreview
              ? "minmax(0, 1.15fr) minmax(0, 1fr)"
              : "minmax(0, 1fr)",
          },

          gap: 3,

          alignItems: "start",
        }}
      >
        {showPreview && (
          <ProjectDetailsPreview
            record={record}
            renderPreview={renderPreview}
          />
        )}

        <Paper variant="outlined" sx={PANEL_STYLES}>
          <Stack spacing={2}>
            <DetailsSectionHeading
              icon={FolderOutlinedIcon}
              title="Project information"
              description="Design metadata and lifecycle details"
            />

            <Divider />

            <Box
              component="dl"
              sx={{
                m: 0,

                display: "grid",

                gridTemplateColumns: {
                  xs: "minmax(0, 1fr)",

                  sm: "repeat(2, minmax(0, 1fr))",
                },

                columnGap: 2,
              }}
            >
              <ProjectDetailsField icon={CategoryOutlinedIcon} label="Category">
                <ProjectDetailsCategory
                  record={record}
                  renderCategoryChip={renderCategoryChip}
                />
              </ProjectDetailsField>

              <ProjectDetailsField
                icon={LayersOutlinedIcon}
                label="Jewellery type"
                value={record.typeLabel}
              />

              <ProjectDetailsField
                icon={DiamondOutlinedIcon}
                label="Material"
                value={record.materialLabel}
              />

              <ProjectDetailsField
                icon={VerifiedOutlinedIcon}
                label="Lifecycle status"
              >
                <ProjectStatusChip
                  status={record.status}
                  adapter={statusAdapter}
                  size="small"
                  showReadOnlyIndicator={false}
                  showImmutableIndicator={false}
                />
              </ProjectDetailsField>

              <ProjectDetailsField
                icon={HistoryRoundedIcon}
                label="Current revision"
                value={record.revisionLabel}
              />

              <ProjectDetailsField
                icon={LayersOutlinedIcon}
                label="Version"
                value={record.versionLabel}
              />

              <ProjectDetailsField
                icon={CalendarTodayOutlinedIcon}
                label="Created"
                value={record.createdAtLabel}
              />

              <ProjectDetailsField
                icon={UpdateRoundedIcon}
                label="Last modified"
                value={record.updatedAtLabel}
              />
            </Box>

            <Divider />

            <Typography variant="subtitle2" fontWeight={700}>
              Gemstones
            </Typography>

            {Array.isArray(record.gemstoneLabels) &&
            record.gemstoneLabels.length > 0 ? (
              <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
                {record.gemstoneLabels.map((label, index) => (
                  <Chip
                    key={`${label}:${index}`}
                    size="small"
                    variant="outlined"
                    icon={<DiamondOutlinedIcon />}
                    label={label}
                  />
                ))}
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Gemstone information unavailable.
              </Typography>
            )}
          </Stack>
        </Paper>
      </Box>

      <Paper variant="outlined" sx={PANEL_STYLES}>
        <Stack spacing={2}>
          <DetailsSectionHeading
            icon={DescriptionOutlinedIcon}
            title="Project description"
          />

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              lineHeight: 1.8,

              whiteSpace: "pre-wrap",

              overflowWrap: "anywhere",
            }}
          >
            {displayValue(record.description)}
          </Typography>
        </Stack>
      </Paper>
    </Stack>
  );
});

/* =========================================================
 * 16. Revision and activity placeholders
 *
 * No additional query hooks are mounted.
 * No fabricated revision or activity records.
 *
 * Reserved for Steps 3.4.3 and 3.4.4.
 * ======================================================= */

export const ProjectDetailsPlaceholder = memo(
  function ProjectDetailsPlaceholder({ type }) {
    const revisions = type === TABS.REVISIONS;

    const Icon = revisions ? HistoryRoundedIcon : TimelineRoundedIcon;

    return (
      <Paper
        variant="outlined"
        sx={{
          ...PANEL_STYLES,

          minHeight: 280,

          display: "grid",

          placeItems: "center",
        }}
      >
        <Stack
          spacing={2}
          alignItems="center"
          textAlign="center"
          sx={{ maxWidth: 440 }}
        >
          <Box
            sx={{
              width: 76,

              height: 76,

              display: "grid",

              placeItems: "center",

              borderRadius: 3,

              backgroundColor: "action.selected",

              color: "primary.main",
            }}
          >
            <Icon aria-hidden="true" sx={{ fontSize: 38 }} />
          </Box>

          <Typography component="h2" variant="h6" fontWeight={700}>
            {revisions ? "Revision history" : "Project activity"}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {revisions
              ? "Revision history will be connected in Step 3.4.3."
              : "Project activity will be connected in Step 3.4.4."}
          </Typography>

          <Chip label="Integration pending" size="small" variant="outlined" />
        </Stack>
      </Paper>
    );
  },
);

/* =========================================================
 * 17. Project details header
 *
 * Existing PageHeader requires verified prop mapping.
 * Native Material UI fallback remains available.
 * ======================================================= */

const ProjectDetailsHeader = memo(function ProjectDetailsHeader({
  record,

  bindings,

  titleId,

  onBack,

  onRefresh,

  onOpenWorkspace,

  onActionError,

  renderPageHeader,

  showBackButton,

  showRefresh,

  showActions,

  showWorkspaceButton,

  showContextIndicators,

  disabled,
}) {
  const [navigationPending, setNavigationPending] = useState(false);

  const [navigationFailed, setNavigationFailed] = useState(false);

  const workspace = resolveProjectDetailsWorkspace({
    record,

    decision: bindings.workspaceDecision,

    onOpenWorkspace,

    disabled: disabled || navigationPending,
  });

  const menu = resolveProjectDetailsActionMenu({
    record,

    bindings,

    disabled,
  });

  async function handleWorkspace() {
    if (
      workspace.enabled !== true ||
      navigationPending ||
      !isCallback(onOpenWorkspace)
    ) {
      return;
    }

    setNavigationPending(true);

    setNavigationFailed(false);

    try {
      const result = await onOpenWorkspace({
        projectId: record.id,

        source: record.source,
      });

      if (result === false || result?.success === false) {
        throw new Error("Workspace navigation failed.");
      }
    } catch {
      setNavigationFailed(true);

      if (isCallback(onActionError)) {
        try {
          await onActionError({
            message: "Unable to open the CAD workspace.",
          });
        } catch {
          // Error observers must not interrupt UI.
        }
      }
    } finally {
      setNavigationPending(false);
    }
  }

  const actions = (
    <Stack
      direction={{
        xs: "column",

        sm: "row",
      }}
      flexWrap="wrap"
      useFlexGap
      gap={1}
      alignItems={{
        xs: "stretch",

        sm: "center",
      }}
    >
      {showBackButton && (
        <Button
          variant="outlined"
          startIcon={<ArrowBackRoundedIcon />}
          disabled={disabled || !isCallback(onBack)}
          onClick={onBack}
          sx={{ minHeight: 44 }}
        >
          Back to projects
        </Button>
      )}

      {showRefresh && (
        <Button
          variant="outlined"
          startIcon={<RefreshRoundedIcon />}
          disabled={disabled || !isCallback(onRefresh)}
          onClick={onRefresh}
          sx={{ minHeight: 44 }}
        >
          Refresh
        </Button>
      )}

      {showWorkspaceButton && workspace.visible === true && (
        <Button
          variant="contained"
          startIcon={<ViewInArOutlinedIcon />}
          disabled={workspace.enabled !== true || navigationPending}
          onClick={handleWorkspace}
          sx={{ minHeight: 44 }}
        >
          {navigationPending ? "Opening..." : "Open CAD workspace"}
        </Button>
      )}

      {showActions && menu && (
        <ProjectActionMenu
          context={menu.context}
          actions={menu.actions}
          onExecute={menu.onExecute}
          onActionError={onActionError}
          variant="button"
          label="Project actions"
          disabled={disabled}
        />
      )}
    </Stack>
  );

  const indicators = showContextIndicators ? (
    <ProjectDetailsIndicators
      record={record}
      immutableRevisionConfirmed={bindings.immutableRevisionConfirmed === true}
    />
  ) : null;

  return (
    <Stack spacing={2}>
      {PageHeader && isCallback(renderPageHeader) ? (
        renderPageHeader({
          component: PageHeader,

          title: record.name,

          titleId,

          description: "Jewellery project details",

          actions,

          indicators,
        })
      ) : (
        <Paper variant="outlined" sx={PANEL_STYLES}>
          <Stack spacing={2.5}>
            <Stack
              direction={{
                xs: "column",

                lg: "row",
              }}
              justifyContent="space-between"
              alignItems={{
                xs: "stretch",

                lg: "center",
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
                    width: 56,

                    height: 56,

                    flexShrink: 0,

                    display: "grid",

                    placeItems: "center",

                    borderRadius: 3,

                    color: "primary.main",

                    backgroundColor: "action.selected",
                  }}
                >
                  <DiamondOutlinedIcon
                    aria-hidden="true"
                    sx={{ fontSize: 30 }}
                  />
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
                    {record.name}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    Jewellery project details
                  </Typography>
                </Box>
              </Stack>

              {actions}
            </Stack>

            {indicators && (
              <>
                <Divider />

                {indicators}
              </>
            )}
          </Stack>
        </Paper>
      )}

      {navigationFailed && (
        <Alert severity="error" onClose={() => setNavigationFailed(false)}>
          Unable to open the CAD workspace.
        </Alert>
      )}
    </Stack>
  );
});

/* =========================================================
 * 18. Accessible project details tabs
 * ======================================================= */

const ProjectDetailsNavigation = memo(function ProjectDetailsNavigation({
  tab,

  tabId,

  onChange,
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 3,

        overflow: "hidden",
      }}
    >
      <Tabs
        value={tab}
        onChange={(_event, nextTab) => onChange(normalizeTab(nextTab))}
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        aria-label="Project details sections"
        sx={{
          px: {
            xs: 1,

            sm: 2,
          },

          "& .MuiTab-root": {
            minHeight: 56,

            textTransform: "none",

            fontWeight: 600,
          },
        }}
      >
        <Tab
          id={`${tabId}-${TABS.OVERVIEW}`}
          aria-controls={`${tabId}-${TABS.OVERVIEW}-panel`}
          value={TABS.OVERVIEW}
          label="Overview"
          icon={<InfoOutlinedIcon />}
          iconPosition="start"
        />

        <Tab
          id={`${tabId}-${TABS.REVISIONS}`}
          aria-controls={`${tabId}-${TABS.REVISIONS}-panel`}
          value={TABS.REVISIONS}
          label="Revision history"
          icon={<HistoryRoundedIcon />}
          iconPosition="start"
        />

        <Tab
          id={`${tabId}-${TABS.ACTIVITY}`}
          aria-controls={`${tabId}-${TABS.ACTIVITY}-panel`}
          value={TABS.ACTIVITY}
          label="Activity"
          icon={<TimelineRoundedIcon />}
          iconPosition="start"
        />
      </Tabs>
    </Paper>
  );
});

/* =========================================================
 * 19. Tab panel
 * ======================================================= */

function ProjectDetailsTabPanel({
  tabId,

  value,

  activeTab,

  children,
}) {
  const active = value === activeTab;

  return (
    <Box
      role="tabpanel"
      id={`${tabId}-${value}-panel`}
      aria-labelledby={`${tabId}-${value}`}
      hidden={!active}
      tabIndex={active ? 0 : -1}
      sx={{
        minWidth: 0,

        "&:focus-visible": {
          outline: "2px solid",

          outlineColor: "primary.main",

          outlineOffset: 4,

          borderRadius: 2,
        },
      }}
    >
      {active ? children : null}
    </Box>
  );
}

/* =========================================================
 * 20. Restricted and loading states
 *
 * Reuses ProjectEmptyState from Step 3.3.10.
 *
 * No project names, records or raw errors are passed
 * to restricted-state presentation.
 * ======================================================= */

function ProjectDetailsState({
  state,

  onRefresh,

  onBack,

  disabled,

  sx,
}) {
  const canRetry =
    !disabled &&
    [STATES.ERROR, STATES.CANCELLED, STATES.UNAVAILABLE].includes(state) &&
    isCallback(onRefresh);

  return (
    <Box
      component="section"
      aria-label="Project details"
      sx={[PAGE_STYLES, ...normalizeSx(sx)]}
    >
      <Stack spacing={2}>
        {isCallback(onBack) && (
          <Box>
            <Button
              variant="outlined"
              startIcon={<ArrowBackRoundedIcon />}
              onClick={onBack}
              disabled={disabled}
              sx={{ minHeight: 44 }}
            >
              Back to projects
            </Button>
          </Box>
        )}

        <ProjectEmptyState
          state={state}
          onRefresh={canRetry ? onRefresh : null}
          onRetry={canRetry ? onRefresh : null}
          showCreateAction={false}
          showContextIndicators={false}
          disabled={disabled}
          minimumHeight={360}
        />
      </Stack>
    </Box>
  );
}

/* =========================================================
 * 21. Project details presentation
 *
 * No repository hooks are invoked by this component.
 *
 * May receive an existing query result from the parent.
 * ======================================================= */

export const ProjectDetailsContent = memo(function ProjectDetailsContent({
  projectId,

  queryResult = null,

  mapRecord = null,

  getRowBindings = null,

  renderPageHeader = null,

  renderCategoryChip = null,

  renderPreview = null,

  onBack = null,

  onOpenWorkspace = null,

  onActionError = null,

  enabled = true,

  disabled = false,

  defaultTab = DEFAULTS.defaultTab,

  showPreview = DEFAULTS.showPreview,

  showActions = DEFAULTS.showActions,

  showRefresh = DEFAULTS.showRefresh,

  showBackButton = DEFAULTS.showBackButton,

  showWorkspaceButton = DEFAULTS.showWorkspaceButton,

  showContextIndicators = DEFAULTS.showContextIndicators,

  sx,
}) {
  const titleId = useId();

  const tabId = useId();

  const [tab, setTab] = useState(() => normalizeTab(defaultTab));

  const state = resolveProjectDetailsState({
    queryResult,

    enabled,
  });

  const record = useMemo(
    () =>
      resolveProjectDetailsRecord({
        projectId,

        queryResult,

        state,

        mapRecord,
      }),

    [projectId, queryResult, state, mapRecord],
  );

  const bindings = useMemo(
    () =>
      resolveProjectDetailsBindings({
        record,

        getRowBindings,
      }),

    [record, getRowBindings],
  );

  const resolvedState =
    state === STATES.READY && !record ? STATES.UNAVAILABLE : state;

  const canRefresh =
    enabled &&
    !disabled &&
    ![
      STATES.ACCESS_REQUIRED,

      STATES.DISABLED,

      STATES.LOADING,

      STATES.REFRESHING,
    ].includes(resolvedState) &&
    isCallback(queryResult?.refresh);

  const refreshCallback = canRefresh ? queryResult.refresh : null;

  if (resolvedState !== STATES.READY || !record) {
    return (
      <ProjectDetailsState
        state={resolvedState}
        onRefresh={refreshCallback}
        onBack={showBackButton ? onBack : null}
        disabled={disabled}
        sx={sx}
      />
    );
  }

  return (
    <Box
      component="section"
      aria-labelledby={titleId}
      data-project-details={PROJECT_DETAILS_ID}
      data-project-details-state={resolvedState}
      sx={[PAGE_STYLES, ...normalizeSx(sx)]}
    >
      <Stack
        spacing={{
          xs: 2,

          md: 3,
        }}
      >
        <ProjectDetailsHeader
          record={record}
          bindings={bindings}
          titleId={titleId}
          onBack={onBack}
          onRefresh={refreshCallback}
          onOpenWorkspace={onOpenWorkspace}
          onActionError={onActionError}
          renderPageHeader={renderPageHeader}
          showBackButton={showBackButton}
          showRefresh={showRefresh}
          showActions={showActions}
          showWorkspaceButton={showWorkspaceButton}
          showContextIndicators={showContextIndicators}
          disabled={disabled}
        />

        <Alert severity="info" variant="outlined" icon={<LockOutlinedIcon />}>
          This project uses read-only mock data. Editing, manufacturing
          validation and production export are not available.
        </Alert>

        <ProjectDetailsNavigation tab={tab} tabId={tabId} onChange={setTab} />

        <ProjectDetailsTabPanel
          tabId={tabId}
          value={TABS.OVERVIEW}
          activeTab={tab}
        >
          <ProjectDetailsOverview
            record={record}
            statusAdapter={bindings.statusAdapter ?? null}
            renderCategoryChip={renderCategoryChip}
            renderPreview={renderPreview}
            showPreview={showPreview}
          />
        </ProjectDetailsTabPanel>

        <ProjectDetailsTabPanel
          tabId={tabId}
          value={TABS.REVISIONS}
          activeTab={tab}
        >
          <ProjectDetailsPlaceholder type={TABS.REVISIONS} />
        </ProjectDetailsTabPanel>

        <ProjectDetailsTabPanel
          tabId={tabId}
          value={TABS.ACTIVITY}
          activeTab={tab}
        >
          <ProjectDetailsPlaceholder type={TABS.ACTIVITY} />
        </ProjectDetailsTabPanel>
      </Stack>
    </Box>
  );
});

/* =========================================================
 * 22. Connected project details page
 *
 * Exactly one existing useProject hook.
 *
 * No duplicate list, revision, activity or statistics
 * queries are introduced.
 * ======================================================= */

function ConnectedProjectDetails({
  projectId,

  enabled = true,

  ...props
}) {
  const queryResult = useProject(
    projectId,

    {
      enabled,
    },
  );

  return (
    <ProjectDetailsContent
      {...props}
      projectId={projectId}
      queryResult={queryResult}
      enabled={enabled}
    />
  );
}

/* =========================================================
 * 23. Main ProjectDetails page
 *
 * Supports:
 *
 * 1. Parent-owned existing query result.
 * 2. Existing useProject hook ownership.
 *
 * Routing integration is intentionally deferred.
 * projectId must be supplied by the future route wrapper.
 * ======================================================= */

const ProjectDetails = memo(function ProjectDetails({
  projectId = null,

  queryResult,

  mapRecord = null,

  enabled = true,

  disabled = false,

  onBack = null,

  sx,

  ...props
}) {
  if (!enabled) {
    return (
      <ProjectDetailsState
        state={STATES.DISABLED}
        onBack={onBack}
        disabled={disabled}
        sx={sx}
      />
    );
  }

  if (
    !isIdentifier(projectId) ||
    !isCallback(mapRecord) ||
    !isCallback(normalizeProjectRecord)
  ) {
    return (
      <ProjectDetailsState
        state={STATES.UNAVAILABLE}
        onBack={onBack}
        disabled={disabled}
        sx={sx}
      />
    );
  }

  /*
   * Parent-owned query results do not mount another
   * useProject hook.
   */

  if (queryResult !== undefined) {
    return (
      <ProjectDetailsContent
        key={projectId}
        {...props}
        projectId={projectId}
        queryResult={queryResult}
        mapRecord={mapRecord}
        enabled={enabled}
        disabled={disabled}
        onBack={onBack}
        sx={sx}
      />
    );
  }

  if (!isCallback(useProject)) {
    return (
      <ProjectDetailsState
        state={STATES.UNAVAILABLE}
        onBack={onBack}
        disabled={disabled}
        sx={sx}
      />
    );
  }

  return (
    <ConnectedProjectDetails
      key={projectId}
      {...props}
      projectId={projectId}
      mapRecord={mapRecord}
      enabled={enabled}
      disabled={disabled}
      onBack={onBack}
      sx={sx}
    />
  );
});

ProjectDetails.displayName = "ProjectDetails";

/* =========================================================
 * 24. Integration diagnostics
 * ======================================================= */

export function getProjectDetailsDiagnostics({
  projectId = null,

  mapRecord = null,

  getRowBindings = null,

  renderPageHeader = null,

  renderCategoryChip = null,

  renderPreview = null,
} = {}) {
  return Object.freeze({
    id: PROJECT_DETAILS_ID,

    version: PROJECT_DETAILS_VERSION,

    policy: PROJECT_DETAILS_POLICY,

    contracts: Object.freeze({
      projectHookAvailable: isCallback(useProject),

      pageHeaderAvailable: Boolean(PageHeader),

      categoryChipAvailable: Boolean(ProjectCategoryChip),

      statusChipAvailable: Boolean(ProjectStatusChip),

      actionMenuAvailable: Boolean(ProjectActionMenu),

      projectEmptyStateAvailable: Boolean(ProjectEmptyState),

      tableRecordNormalizerAvailable: isCallback(normalizeProjectRecord),

      tablePreviewHelperAvailable: isCallback(resolvePreviewUrl),

      tableNavigationHelperAvailable: isCallback(resolveNavigation),

      tablePreviewComponentAvailable: Boolean(ProjectPreview),

      centralizedDisplayModelAvailable: isCallback(
        ProjectUtils.createProjectDisplayModel,
      ),

      centralizedPermissionModuleAvailable:
        Object.keys(ProjectPermissions).length > 0,
    }),

    integration: Object.freeze({
      projectIdConfigured: isIdentifier(projectId),

      recordMapperConfigured: isCallback(mapRecord),

      permissionBindingsConfigured: isCallback(getRowBindings),

      pageHeaderRendererConfigured: isCallback(renderPageHeader),

      categoryRendererConfigured: isCallback(renderCategoryChip),

      previewRendererConfigured: isCallback(renderPreview),
    }),

    verification: Object.freeze({
      localSourceInspected: false,

      recordMappingVerified: false,

      repositoryAvailable: false,

      trustedSessionVerified: false,

      permissionMappingVerified: false,

      workspaceNavigationVerified: false,

      routeIntegrationVerified: false,

      sharedComponentContractsVerified: false,

      revisionHistoryImplemented: false,

      activityHistoryImplemented: false,

      responsiveLayoutVerified: false,

      keyboardNavigationVerified: false,

      reducedMotionVerified: false,

      lightModeVerified: false,

      darkModeVerified: false,

      productionBuildVerified: false,
    }),

    blockers: Object.freeze([
      "Step 3.1.3 project schema remains deferred.",

      "Step 3.4.1 Projects.jsx remains blocked.",

      "Actual local source contracts remain unavailable.",

      "Centralized record mapping must be configured.",

      "Repository adapters and trusted session remain unverified.",

      "Permission decisions and navigation routes require verification.",

      "Shared component renderer mappings require verification.",

      "Revision history is reserved for Step 3.4.3.",

      "Project activity is reserved for Step 3.4.4.",

      "Runtime and production build verification remain pending.",
    ]),
  });
}

/* =========================================================
 * 25. Exports
 * ======================================================= */

export { ProjectDetails };

export default ProjectDetails;

/* =========================================================
 * Implementation limitations
 *
 * - This is a standalone page source, not a verified
 *   working route.
 *
 * - Existing source contracts were not locally inspected.
 *
 * - Previously delivered ProjectTable normalization,
 *   preview and navigation helpers are reused.
 *
 * - PageHeader and ProjectCategoryChip require verified
 *   renderer mappings. Native MUI fallbacks are supplied.
 *
 * - No project data is displayed without a successful
 *   read-only mock query and valid record mapping.
 *
 * - Parent-supplied records, permission decisions and
 *   callbacks are not proof of backend authorization.
 *
 * - Parent callbacks must enforce current session,
 *   revision access and read-only restrictions.
 *
 * - Arbitrary custom renderers and callbacks cannot
 *   be independently guaranteed safe by this page.
 *
 * - Refresh temporarily replaces the details content
 *   with the existing refreshing-state presentation.
 *
 * - Revision history and activity are placeholders.
 *
 * - No project creation, editing, deletion, approval,
 *   geometry processing or production export.
 *
 * - AppRoutes.jsx and navigationConfig.js are unchanged.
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

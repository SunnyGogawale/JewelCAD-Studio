/**
 * JewelCAD Studio
 * Phase 3 — Step 3.3.4
 *
 * Project statistics presentation component.
 *
 * Integration notes:
 *
 * - Reuses the existing StatCard title/value contract.
 * - Accepts the result of the existing useProjectStatistics
 *   hook from the parent component.
 * - Does not execute repository queries independently.
 * - Exact statistics response fields could not be recovered.
 * - Statistics must be mapped through a normalized
 *   presentation model or the resolveStatistics callback.
 * - Counts and percentages are never fabricated.
 * - Missing counts are displayed as unavailable, not zero.
 * - Step 3.1.3 remains deferred.
 * - Local source and runtime verification remain pending.
 */

import { memo, useId, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";

import { alpha } from "@mui/material/styles";

import FolderCopyOutlinedIcon from "@mui/icons-material/FolderCopyOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import PendingOutlinedIcon from "@mui/icons-material/PendingOutlined";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import StatCard from "../../../components/common/StatCard.jsx";

import ProjectStatusChip from "./ProjectStatusChip.jsx";
import ProjectCategoryChip from "./ProjectCategoryChip.jsx";

import * as ProjectConstants from "../constants/projectConstants.js";
import * as ProjectConfig from "../config/projectConfig.js";
import * as ProjectUtils from "../utils/projectUtils.js";
import * as ProjectHooks from "../hooks/useProjects.js";

/* =========================================================
 * 1. Component metadata
 * ======================================================= */

export const PROJECT_STATISTICS_VERSION = "1.0.0";

export const PROJECT_STATISTICS_ID = "jewelcad-project-statistics";

/* =========================================================
 * 2. Presentation defaults
 * ======================================================= */

export const PROJECT_STATISTICS_DEFAULTS = Object.freeze({
  title: "Project overview",

  description:
    "Monitor project activity, lifecycle status and jewellery categories.",

  categoryTitle: "Projects by category",

  showCategories: true,

  showPercentages: true,

  showStatusLegend: true,

  showRefresh: true,

  showMockIndicator: true,

  showDescription: true,

  unavailableValue: "—",
});

/* =========================================================
 * 3. Presentation states
 * ======================================================= */

export const PROJECT_STATISTICS_STATES = Object.freeze({
  READY: "ready",

  LOADING: "loading",

  REFRESHING: "refreshing",

  ERROR: "error",

  EMPTY: "empty",

  UNAVAILABLE: "unavailable",

  ACCESS_REQUIRED: "access-required",

  CANCELLED: "cancelled",
});

const STATES = PROJECT_STATISTICS_STATES;

const DEFAULTS = PROJECT_STATISTICS_DEFAULTS;

/* =========================================================
 * 4. Presentation policy
 * ======================================================= */

export const PROJECT_STATISTICS_POLICY = Object.freeze({
  presentationOnly: true,

  repositoryCalls: false,

  independentQueries: false,

  frontendOnly: true,

  backendAuthorized: false,

  calculateStatisticsLocally: false,

  calculatePercentagesLocally: false,

  missingCountDefaultsToZero: false,

  fabricateStatistics: false,

  mixStatisticsSources: false,

  useCentralizedTheme: true,

  automatedTestsDeferred: true,
});

/* =========================================================
 * 5. Existing source modules
 *
 * The parent can use these modules when mapping the
 * existing statistics response to the presentation model.
 *
 * No unavailable named utility exports are assumed.
 * ======================================================= */

const SOURCE_MODULES = Object.freeze({
  constants: ProjectConstants,

  config: ProjectConfig,

  utils: ProjectUtils,

  hooks: ProjectHooks,
});

export function getProjectStatisticsSourceModules() {
  return SOURCE_MODULES;
}

/* =========================================================
 * 6. Metric presentation definitions
 *
 * These definitions describe visual presentation only.
 *
 * They do not define lifecycle rules, status transitions,
 * category membership or statistics calculations.
 * ======================================================= */

export const PROJECT_STATISTICS_METRICS = Object.freeze([
  Object.freeze({
    key: "total",

    title: "Total Projects",

    Icon: FolderCopyOutlinedIcon,

    tone: "primary",

    status: null,
  }),

  Object.freeze({
    key: "active",

    title: "Active Projects",

    Icon: FolderOpenOutlinedIcon,

    tone: "success",

    status: null,
  }),

  Object.freeze({
    key: "draft",

    title: "Draft Projects",

    Icon: EditNoteOutlinedIcon,

    tone: "default",

    status: "draft",
  }),

  Object.freeze({
    key: "inProgress",

    title: "In Progress",

    Icon: PendingOutlinedIcon,

    tone: "info",

    status: "in-progress",
  }),

  Object.freeze({
    key: "inReview",

    title: "In Review",

    Icon: RateReviewOutlinedIcon,

    tone: "warning",

    status: "in-review",
  }),

  Object.freeze({
    key: "approved",

    title: "Approved Projects",

    Icon: VerifiedOutlinedIcon,

    tone: "success",

    status: "approved",
  }),

  Object.freeze({
    key: "archived",

    title: "Archived Projects",

    Icon: ArchiveOutlinedIcon,

    tone: "default",

    status: "archived",
  }),
]);

/* =========================================================
 * 7. Internal presentation utilities
 * ======================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function normalizeText(value, maximumLength = 160) {
  return typeof value === "string" ? value.trim().slice(0, maximumLength) : "";
}

function normalizeIdentifier(value) {
  if (
    typeof value !== "string" ||
    !value ||
    value.length > 100 ||
    value.trim() !== value
  ) {
    return null;
  }

  return value;
}

function normalizeSx(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

/* =========================================================
 * 8. Count normalization
 *
 * Counts must be non-negative safe integers.
 *
 * Missing, invalid and negative values remain null.
 * Numeric strings are not silently converted.
 * ======================================================= */

export function normalizeProjectStatisticsCount(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

/* =========================================================
 * 9. Percentage normalization
 *
 * Percentages must already be calculated by the
 * existing centralized statistics utilities.
 *
 * No count/total division is performed here.
 * ======================================================= */

export function normalizeProjectStatisticsPercentage(value) {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100
    ? value
    : null;
}

/* =========================================================
 * 10. Metric normalization
 *
 * Expected presentation entry:
 *
 * {
 *   count: number | null,
 *   percentage: number | null
 * }
 *
 * This is a UI presentation contract, not a new
 * repository statistics response schema.
 * ======================================================= */

function normalizeMetric(value) {
  if (!isPlainObject(value)) {
    return Object.freeze({
      count: null,

      percentage: null,
    });
  }

  const count = normalizeProjectStatisticsCount(value.count);

  return Object.freeze({
    count,

    percentage:
      count === null
        ? null
        : normalizeProjectStatisticsPercentage(value.percentage),
  });
}

/* =========================================================
 * 11. Category statistics normalization
 *
 * Categories must originate from the existing
 * centralized category registry and statistics service.
 *
 * Duplicate category entries are rejected rather than
 * summed or silently merged.
 *
 * Missing categories are not inserted with zero counts.
 * ======================================================= */

function normalizeCategoryStatistics(categories) {
  if (!Array.isArray(categories)) {
    return null;
  }

  const normalizedCategories = [];

  const seenCategories = new Set();

  for (const entry of categories) {
    if (!isPlainObject(entry)) {
      return null;
    }

    const category = normalizeIdentifier(entry.category);

    if (!category || seenCategories.has(category)) {
      return null;
    }

    seenCategories.add(category);

    const metric = normalizeMetric(entry);

    normalizedCategories.push(
      Object.freeze({
        category,

        count: metric.count,

        percentage: metric.percentage,
      }),
    );
  }

  return Object.freeze(normalizedCategories);
}

/* =========================================================
 * 12. Normalized statistics presentation model
 *
 * Expected model:
 *
 * {
 *   dataSource: 'mock' | 'local' | 'api',
 *
 *   isMock: boolean,
 *
 *   metrics: {
 *     total: {
 *       count: number,
 *       percentage: number | null
 *     },
 *
 *     active: { count, percentage },
 *     draft: { count, percentage },
 *     inProgress: { count, percentage },
 *     inReview: { count, percentage },
 *     approved: { count, percentage },
 *     archived: { count, percentage }
 *   },
 *
 *   categories: [
 *     {
 *       category: string,
 *       count: number,
 *       percentage: number | null
 *     }
 *   ],
 *
 *   updatedAtLabel: string,
 *
 *   scopeLabel: string
 * }
 *
 * Active project rules, lifecycle aggregation,
 * percentages and category totals remain upstream.
 * ======================================================= */

export function normalizeProjectStatisticsModel(model) {
  if (!isPlainObject(model)) {
    return null;
  }

  const dataSource = model.dataSource;

  if (!["mock", "local", "api"].includes(dataSource)) {
    return null;
  }

  if (dataSource === "mock" && model.isMock !== true) {
    return null;
  }

  if (dataSource !== "mock" && model.isMock !== false) {
    return null;
  }

  if (!isPlainObject(model.metrics)) {
    return null;
  }

  const metrics = {};

  for (const definition of PROJECT_STATISTICS_METRICS) {
    metrics[definition.key] = normalizeMetric(model.metrics[definition.key]);
  }

  const categories = normalizeCategoryStatistics(model.categories);

  const hasAvailableMetrics = Object.values(metrics).some(
    (metric) => metric.count !== null,
  );

  const hasAvailableCategories =
    categories?.some((category) => category.count !== null) === true;

  return Object.freeze({
    dataSource,

    isMock: dataSource === "mock",

    metrics: Object.freeze(metrics),

    categories,

    hasAvailableMetrics,

    hasAvailableCategories,

    updatedAtLabel: normalizeText(model.updatedAtLabel),

    scopeLabel: normalizeText(model.scopeLabel),
  });
}

/* =========================================================
 * 13. Existing statistics utility integration
 *
 * The resolver must map the authorized statistics
 * response using the existing centralized utilities.
 *
 * No repository field names are assumed.
 *
 * The resolver must be synchronous and side-effect-free.
 * ======================================================= */

export function resolveProjectStatisticsModel({
  statistics = null,

  model = null,

  resolveStatistics = null,
} = {}) {
  try {
    if (model !== null) {
      return normalizeProjectStatisticsModel(model);
    }

    if (
      statistics === null ||
      statistics === undefined ||
      typeof resolveStatistics !== "function"
    ) {
      return null;
    }

    const resolvedModel = resolveStatistics({
      statistics,

      sourceModules: SOURCE_MODULES,
    });

    return normalizeProjectStatisticsModel(resolvedModel);
  } catch {
    return null;
  }
}

/* =========================================================
 * 14. Existing useProjectStatistics result integration
 *
 * Reuses the previously delivered hook result fields:
 *
 * data
 * error
 * state
 * isLoading
 * isRefreshing
 * isError
 * isSuccess
 * isEmpty
 * hasData
 * isUnavailable
 * isAccessRequired
 * isCancelled
 * source
 * refresh
 *
 * The hook itself is not called here.
 *
 * Statistics must not remain visible after the
 * upstream hook reports access loss or an error.
 * ======================================================= */

export function resolveProjectStatisticsState({
  queryResult = null,

  model = null,

  loading = false,

  refreshing = false,

  error = null,

  unavailable = false,
} = {}) {
  if (queryResult) {
    if (
      queryResult.isAccessRequired === true ||
      queryResult.state === "access-required"
    ) {
      return STATES.ACCESS_REQUIRED;
    }

    if (
      queryResult.isUnavailable === true ||
      queryResult.state === "unavailable" ||
      queryResult.state === "disabled"
    ) {
      return STATES.UNAVAILABLE;
    }

    if (queryResult.isError === true || queryResult.state === "error") {
      return STATES.ERROR;
    }

    if (queryResult.isCancelled === true || queryResult.state === "cancelled") {
      return STATES.CANCELLED;
    }

    if (queryResult.isLoading === true || queryResult.state === "loading") {
      return STATES.LOADING;
    }

    if (queryResult.hasData !== true || queryResult.isSuccess !== true) {
      if (
        queryResult.isFetching === true ||
        queryResult.isRefreshing === true
      ) {
        return STATES.LOADING;
      }

      return STATES.UNAVAILABLE;
    }
  }

  if (unavailable === true) {
    return STATES.UNAVAILABLE;
  }

  if (error) {
    return STATES.ERROR;
  }

  if (loading === true) {
    return STATES.LOADING;
  }

  if (!model) {
    return STATES.UNAVAILABLE;
  }

  if (!model.hasAvailableMetrics && !model.hasAvailableCategories) {
    return STATES.UNAVAILABLE;
  }

  if (
    refreshing === true ||
    queryResult?.isRefreshing === true ||
    queryResult?.isFetching === true
  ) {
    return STATES.REFRESHING;
  }

  if (model.metrics.total.count === 0) {
    return STATES.EMPTY;
  }

  return STATES.READY;
}

/* =========================================================
 * 15. Semantic theme tone resolution
 *
 * Uses the existing Material UI palette.
 * No custom hexadecimal color values.
 * ======================================================= */

function resolveMetricThemeTone(theme, tone) {
  const palette = theme.palette[tone];

  if (tone === "default" || !palette?.main) {
    return theme.palette.text.secondary;
  }

  return palette.main;
}

/* =========================================================
 * 16. Shared surface styles
 * ======================================================= */

function createStatisticsSurfaceStyles(theme) {
  return {
    minWidth: 0,

    border: "1px solid",

    borderColor: theme.palette.divider,

    borderRadius: theme.shape.borderRadius * 1.5,

    backgroundColor: theme.palette.background.paper,

    boxShadow: theme.shadows[0],
  };
}

function createMetricSurfaceStyles(tone) {
  return (theme) => {
    const color = resolveMetricThemeTone(theme, tone);

    return {
      ...createStatisticsSurfaceStyles(theme),

      position: "relative",

      display: "flex",

      flexDirection: "column",

      height: "100%",

      overflow: "hidden",

      transition: theme.transitions.create(
        ["transform", "box-shadow", "border-color"],

        {
          duration: theme.transitions.duration.short,
        },
      ),

      "&::before": {
        content: '""',

        position: "absolute",

        top: 0,

        left: 0,

        right: 0,

        height: 3,

        backgroundColor: color,
      },

      "@media (hover: hover) and (pointer: fine)": {
        "&:hover": {
          transform: "translateY(-2px)",

          boxShadow: theme.shadows[3],

          borderColor: alpha(color, 0.4),
        },
      },

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",

        "&:hover": {
          transform: "none",
        },
      },
    };
  };
}

/* =========================================================
 * 17. Responsive metric grid
 * ======================================================= */

const METRIC_GRID_SX = Object.freeze({
  display: "grid",

  gridTemplateColumns: {
    xs: "minmax(0, 1fr)",

    sm: "repeat(2, minmax(0, 1fr))",

    lg: "repeat(4, minmax(0, 1fr))",
  },

  gap: {
    xs: 1.5,

    sm: 2,
  },

  alignItems: "stretch",
});

/* =========================================================
 * 18. Percentage presentation
 *
 * Displays only a supplied, validated percentage.
 *
 * The progress bar represents the supplied statistic,
 * not project completion or manufacturing readiness.
 * ======================================================= */

const StatisticsPercentage = memo(function StatisticsPercentage({
  percentage,

  tone = "primary",

  label = "Share of projects",
}) {
  if (percentage === null) {
    return null;
  }

  return (
    <Stack spacing={0.75}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
      >
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>

        <Typography
          variant="caption"
          fontWeight={600}
          sx={{
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {percentage}%
        </Typography>
      </Stack>

      <LinearProgress
        variant="determinate"
        value={percentage}
        aria-label={label}
        sx={(theme) => {
          const color = resolveMetricThemeTone(theme, tone);

          return {
            height: 5,

            borderRadius: 999,

            backgroundColor: alpha(color, 0.12),

            "& .MuiLinearProgress-bar": {
              backgroundColor: color,

              borderRadius: 999,
            },

            "@media (prefers-reduced-motion: reduce)": {
              "& .MuiLinearProgress-bar": {
                transition: "none",
              },
            },
          };
        }}
      />
    </Stack>
  );
});

/* =========================================================
 * 19. Metric icon
 * ======================================================= */

function StatisticsMetricIcon({
  Icon,

  tone,
}) {
  return (
    <Box
      sx={(theme) => {
        const color = resolveMetricThemeTone(theme, tone);

        return {
          display: "grid",

          placeItems: "center",

          flexShrink: 0,

          width: 40,

          height: 40,

          borderRadius: theme.shape.borderRadius,

          color,

          backgroundColor: alpha(
            color,

            theme.palette.mode === "dark" ? 0.16 : 0.08,
          ),
        };
      }}
    >
      <Icon aria-hidden="true" fontSize="small" />
    </Box>
  );
}

/* =========================================================
 * 20. Individual project statistic
 *
 * Reuses the recovered StatCard title/value contract.
 *
 * Additional StatCard props are not assumed.
 *
 * Missing values bypass StatCard so its internal
 * defaults cannot convert unavailable data to zero.
 * ======================================================= */

export const ProjectStatisticsMetric = memo(function ProjectStatisticsMetric({
  definition,

  metric,

  showPercentages = true,

  showStatusLegend = true,

  statusAdapter = null,
}) {
  const {
    title,

    Icon,

    tone,

    status,
  } = definition;

  const available = metric.count !== null;

  return (
    <Paper
      component="article"
      elevation={0}
      aria-label={
        available ? `${title}: ${metric.count}` : `${title}: unavailable`
      }
      sx={createMetricSurfaceStyles(tone)}
    >
      <Stack
        spacing={1.5}
        sx={{
          p: 2,

          flex: 1,

          minWidth: 0,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1}
        >
          <StatisticsMetricIcon Icon={Icon} tone={tone} />

          {showStatusLegend && status && (
            <ProjectStatusChip
              status={status}
              adapter={statusAdapter}
              variant="compact"
              showReadOnlyIndicator={false}
              showImmutableIndicator={false}
            />
          )}
        </Stack>

        {available ? (
          <Box
            sx={{
              flex: 1,

              minWidth: 0,
            }}
          >
            <StatCard title={title} value={metric.count} />
          </Box>
        ) : (
          <Stack
            spacing={0.5}
            sx={{
              flex: 1,

              py: 1,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>

            <Typography
              variant="h4"
              fontWeight={600}
              color="text.disabled"
              aria-label="Unavailable"
            >
              {DEFAULTS.unavailableValue}
            </Typography>

            <Typography variant="caption" color="text.secondary">
              Statistic unavailable
            </Typography>
          </Stack>
        )}

        {available && showPercentages && metric.percentage !== null && (
          <StatisticsPercentage percentage={metric.percentage} tone={tone} />
        )}
      </Stack>
    </Paper>
  );
});

/* =========================================================
 * 21. Category statistic row
 *
 * Category names and icons are delegated to the
 * existing ProjectCategoryChip component.
 * ======================================================= */

const ProjectCategoryStatisticsRow = memo(
  function ProjectCategoryStatisticsRow({
    entry,

    categoryAdapter,

    showPercentages,
  }) {
    const available = entry.count !== null;

    return (
      <Stack
        spacing={1}
        sx={{
          minWidth: 0,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1.5}
        >
          <Box
            sx={{
              flex: 1,

              minWidth: 0,
            }}
          >
            <ProjectCategoryChip
              category={entry.category}
              adapter={categoryAdapter}
              variant="compact"
              showType={false}
            />
          </Box>

          <Stack direction="row" alignItems="baseline" spacing={0.5}>
            <Typography
              variant="subtitle1"
              fontWeight={600}
              color={available ? "text.primary" : "text.disabled"}
              aria-label={
                available
                  ? `${entry.count} projects`
                  : "Project count unavailable"
              }
              sx={{
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {available ? entry.count : DEFAULTS.unavailableValue}
            </Typography>

            <Typography variant="caption" color="text.secondary">
              Projects
            </Typography>
          </Stack>
        </Stack>

        {available && showPercentages && entry.percentage !== null && (
          <StatisticsPercentage
            percentage={entry.percentage}
            tone="primary"
            label="Category share"
          />
        )}
      </Stack>
    );
  },
);

/* =========================================================
 * 22. Category statistics section
 *
 * No missing categories are synthesized.
 * No category totals are recalculated.
 * ======================================================= */

export const ProjectCategoryStatistics = memo(
  function ProjectCategoryStatistics({
    categories = null,

    categoryAdapter = null,

    showPercentages = true,

    title = DEFAULTS.categoryTitle,

    sx,
  }) {
    const headingId = useId();

    return (
      <Paper
        component="section"
        elevation={0}
        aria-labelledby={headingId}
        sx={[
          createStatisticsSurfaceStyles,

          {
            p: {
              xs: 2,

              sm: 2.5,
            },
          },

          ...normalizeSx(sx),
        ]}
      >
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" spacing={1.25}>
            <StatisticsMetricIcon Icon={CategoryOutlinedIcon} tone="primary" />

            <Box
              sx={{
                minWidth: 0,
              }}
            >
              <Typography
                id={headingId}
                component="h3"
                variant="subtitle1"
                fontWeight={600}
              >
                {title}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Jewellery category distribution
              </Typography>
            </Box>
          </Stack>

          <Divider />

          {categories === null ? (
            <Alert severity="info" variant="outlined">
              Category statistics are unavailable.
            </Alert>
          ) : categories.length === 0 ? (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                py: 2,

                textAlign: "center",
              }}
            >
              No category statistics were returned.
            </Typography>
          ) : (
            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "minmax(0, 1fr)",

                  md: "repeat(2, minmax(0, 1fr))",

                  xl: "repeat(3, minmax(0, 1fr))",
                },

                gap: {
                  xs: 1.5,

                  sm: 2,
                },
              }}
            >
              {categories.map((entry) => (
                <Box
                  key={entry.category}
                  sx={{
                    minWidth: 0,

                    p: 1.5,

                    border: "1px solid",

                    borderColor: "divider",

                    borderRadius: 2,
                  }}
                >
                  <ProjectCategoryStatisticsRow
                    entry={entry}
                    categoryAdapter={categoryAdapter}
                    showPercentages={showPercentages}
                  />
                </Box>
              ))}
            </Box>
          )}
        </Stack>
      </Paper>
    );
  },
);

/* =========================================================
 * 23. Statistics loading skeleton
 *
 * Does not expose previous counts while loading.
 * ======================================================= */

export const ProjectStatisticsSkeleton = memo(
  function ProjectStatisticsSkeleton({
    showCategories = true,

    sx,
  }) {
    const skeletonSx = {
      "@media (prefers-reduced-motion: reduce)": {
        "&::after": {
          animation: "none",
        },
      },
    };

    return (
      <Stack
        spacing={2}
        aria-busy="true"
        aria-label="Loading project statistics"
        sx={sx}
      >
        <Box sx={METRIC_GRID_SX}>
          {PROJECT_STATISTICS_METRICS.map((definition) => (
            <Paper
              key={definition.key}
              elevation={0}
              sx={[
                createStatisticsSurfaceStyles,

                {
                  p: 2,
                },
              ]}
            >
              <Stack spacing={1.5}>
                <Skeleton
                  variant="rounded"
                  width={40}
                  height={40}
                  animation="wave"
                  sx={skeletonSx}
                />

                <Skeleton
                  variant="text"
                  width="65%"
                  height={24}
                  animation="wave"
                  sx={skeletonSx}
                />

                <Skeleton
                  variant="text"
                  width="40%"
                  height={48}
                  animation="wave"
                  sx={skeletonSx}
                />

                <Skeleton
                  variant="rounded"
                  height={5}
                  animation="wave"
                  sx={skeletonSx}
                />
              </Stack>
            </Paper>
          ))}
        </Box>

        {showCategories && (
          <Paper
            elevation={0}
            sx={[
              createStatisticsSurfaceStyles,

              {
                p: 2.5,
              },
            ]}
          >
            <Stack spacing={2}>
              <Skeleton
                variant="text"
                width={180}
                height={30}
                animation="wave"
                sx={skeletonSx}
              />

              <Divider />

              <Box
                sx={{
                  display: "grid",

                  gridTemplateColumns: {
                    xs: "minmax(0, 1fr)",

                    md: "repeat(2, minmax(0, 1fr))",
                  },

                  gap: 2,
                }}
              >
                {Array.from(
                  { length: 6 },

                  (_, index) => (
                    <Stack
                      key={index}
                      spacing={1}
                      sx={{
                        p: 1.5,

                        border: "1px solid",

                        borderColor: "divider",

                        borderRadius: 2,
                      }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Skeleton
                          variant="rounded"
                          width={100}
                          height={24}
                          animation="wave"
                          sx={skeletonSx}
                        />

                        <Skeleton
                          variant="text"
                          width={50}
                          animation="wave"
                          sx={skeletonSx}
                        />
                      </Stack>

                      <Skeleton
                        variant="rounded"
                        height={5}
                        animation="wave"
                        sx={skeletonSx}
                      />
                    </Stack>
                  ),
                )}
              </Box>
            </Stack>
          </Paper>
        )}
      </Stack>
    );
  },
);

/* =========================================================
 * 24. Safe state messages
 *
 * Raw repository errors, stack traces and internal
 * connection details are not rendered.
 * ======================================================= */

const STATE_MESSAGES = Object.freeze({
  [STATES.ERROR]: Object.freeze({
    severity: "error",

    title: "Unable to load statistics",

    description: "Project statistics could not be loaded. Please try again.",
  }),

  [STATES.UNAVAILABLE]: Object.freeze({
    severity: "info",

    title: "Statistics unavailable",

    description:
      "The project statistics source or presentation mapping is not available.",
  }),

  [STATES.ACCESS_REQUIRED]: Object.freeze({
    severity: "warning",

    title: "Project access required",

    description:
      "Statistics are unavailable until the required project access is established.",
  }),

  [STATES.CANCELLED]: Object.freeze({
    severity: "info",

    title: "Statistics request cancelled",

    description:
      "The statistics request was cancelled. Refresh to request the data again.",
  }),
});

/* =========================================================
 * 25. Statistics state panel
 * ======================================================= */

export const ProjectStatisticsStatePanel = memo(
  function ProjectStatisticsStatePanel({
    state,

    onRetry,

    refreshing = false,

    sx,
  }) {
    const message = STATE_MESSAGES[state] ?? STATE_MESSAGES[STATES.UNAVAILABLE];

    const canRetry =
      typeof onRetry === "function" && state !== STATES.ACCESS_REQUIRED;

    return (
      <Paper
        elevation={0}
        sx={[
          createStatisticsSurfaceStyles,

          {
            p: {
              xs: 2,

              sm: 3,
            },
          },

          ...normalizeSx(sx),
        ]}
      >
        <Stack spacing={2} alignItems="center" textAlign="center">
          <Box
            sx={{
              display: "grid",

              placeItems: "center",

              width: 64,

              height: 64,

              borderRadius: "50%",

              backgroundColor: "action.hover",

              color: "text.secondary",
            }}
          >
            <BarChartOutlinedIcon aria-hidden="true" fontSize="large" />
          </Box>

          <Alert
            severity={message.severity}
            variant="outlined"
            sx={{
              width: "100%",

              textAlign: "left",
            }}
          >
            <Typography variant="subtitle2" fontWeight={600}>
              {message.title}
            </Typography>

            <Typography variant="body2">{message.description}</Typography>
          </Alert>

          {canRetry && (
            <Button
              type="button"
              variant="outlined"
              disabled={refreshing}
              startIcon={<RefreshRoundedIcon aria-hidden="true" />}
              onClick={onRetry}
              sx={{
                minHeight: 40,
              }}
            >
              {refreshing ? "Refreshing…" : "Retry"}
            </Button>
          )}
        </Stack>
      </Paper>
    );
  },
);

/* =========================================================
 * 26. Statistics header
 * ======================================================= */

function ProjectStatisticsHeader({
  headingId,

  title,

  description,

  showDescription,

  model,

  showMockIndicator,

  showRefresh,

  refreshing,

  onRefresh,
}) {
  return (
    <Stack
      direction={{
        xs: "column",

        sm: "row",
      }}
      alignItems={{
        xs: "stretch",

        sm: "flex-start",
      }}
      justifyContent="space-between"
      spacing={2}
    >
      <Stack
        spacing={0.75}
        sx={{
          flex: 1,

          minWidth: 0,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
          spacing={1}
        >
          <Typography
            id={headingId}
            component="h2"
            variant="h6"
            fontWeight={600}
          >
            {title}
          </Typography>

          {showMockIndicator && model?.isMock === true && (
            <Chip
              icon={<ScienceOutlinedIcon aria-hidden="true" />}
              label="Demo statistics"
              size="small"
              variant="outlined"
            />
          )}
        </Stack>

        {showDescription && (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        )}

        {model?.scopeLabel && (
          <Typography variant="caption" color="text.secondary">
            Scope: {model.scopeLabel}
          </Typography>
        )}

        {model?.updatedAtLabel && (
          <Typography variant="caption" color="text.secondary">
            Last updated: {model.updatedAtLabel}
          </Typography>
        )}
      </Stack>

      {showRefresh && typeof onRefresh === "function" && (
        <Button
          type="button"
          variant="outlined"
          disabled={refreshing}
          aria-label="Refresh project statistics"
          startIcon={
            refreshing ? (
              <CircularProgress
                size={16}
                color="inherit"
                aria-hidden="true"
                sx={{
                  "@media (prefers-reduced-motion: reduce)": {
                    animation: "none",

                    "& .MuiCircularProgress-circle": {
                      animation: "none",
                    },
                  },
                }}
              />
            ) : (
              <RefreshRoundedIcon aria-hidden="true" />
            )
          }
          onClick={onRefresh}
          sx={{
            flexShrink: 0,

            minHeight: 40,

            alignSelf: {
              xs: "stretch",

              sm: "flex-start",
            },
          }}
        >
          {refreshing ? "Refreshing…" : "Refresh"}
        </Button>
      )}
    </Stack>
  );
}

/* =========================================================
 * 27. Main ProjectStatistics component
 *
 * Supported integration modes:
 *
 * A. Parent supplies queryResult from useProjectStatistics
 *    and a verified resolveStatistics mapping callback.
 *
 * B. Parent supplies an authorized normalized model
 *    directly, together with explicit presentation states.
 *
 * When queryResult is supplied, its availability and
 * access state takes precedence over other data props.
 *
 * No hook or repository query is executed internally.
 * ======================================================= */

const ProjectStatistics = memo(function ProjectStatistics({
  queryResult = null,

  statistics = null,

  model = null,

  resolveStatistics = null,

  statusAdapter = null,

  categoryAdapter = null,

  loading = false,

  refreshing = false,

  error = null,

  unavailable = false,

  onRefresh = null,

  title = DEFAULTS.title,

  description = DEFAULTS.description,

  showDescription = DEFAULTS.showDescription,

  showCategories = DEFAULTS.showCategories,

  showPercentages = DEFAULTS.showPercentages,

  showStatusLegend = DEFAULTS.showStatusLegend,

  showRefresh = DEFAULTS.showRefresh,

  showMockIndicator = DEFAULTS.showMockIndicator,

  sx,

  gridSx,

  categorySx,
}) {
  const headingId = useId();

  const [refreshPending, setRefreshPending] = useState(false);

  const [refreshFailed, setRefreshFailed] = useState(false);

  /*
   * Query-backed mode must not fall back to a separate
   * model or statistics object when query data is absent.
   */

  const queryDataAvailable =
    queryResult?.hasData === true &&
    queryResult?.isSuccess === true &&
    queryResult?.isError !== true &&
    queryResult?.isAccessRequired !== true &&
    queryResult?.isUnavailable !== true &&
    queryResult?.isCancelled !== true;

  let presentation = queryResult
    ? queryDataAvailable
      ? resolveProjectStatisticsModel({
          statistics: queryResult.data,

          resolveStatistics,
        })
      : null
    : resolveProjectStatisticsModel({
        statistics,

        model,

        resolveStatistics,
      });

  /*
   * Do not mix a mock statistics response with an API
   * or local presentation model.
   */

  if (
    queryResult &&
    presentation &&
    queryResult.source !== presentation.dataSource
  ) {
    presentation = null;
  }

  const state = resolveProjectStatisticsState({
    queryResult,

    model: presentation,

    loading,

    refreshing: refreshing || refreshPending,

    error,

    unavailable,
  });

  const showData =
    state === STATES.READY ||
    state === STATES.REFRESHING ||
    state === STATES.EMPTY;

  const isRefreshing =
    refreshPending ||
    refreshing ||
    queryResult?.isRefreshing === true ||
    queryResult?.isFetching === true;

  const isLoading = state === STATES.LOADING;

  const refreshCallback =
    typeof onRefresh === "function"
      ? onRefresh
      : typeof queryResult?.refresh === "function"
        ? queryResult.refresh
        : null;

  const canRefresh =
    refreshCallback !== null &&
    state !== STATES.ACCESS_REQUIRED &&
    queryResult?.state !== "disabled";

  async function handleRefresh() {
    if (!canRefresh || isRefreshing || isLoading) {
      return;
    }

    setRefreshPending(true);

    setRefreshFailed(false);

    try {
      const result = await refreshCallback();

      if (result === false || result?.success === false) {
        setRefreshFailed(true);
      }
    } catch {
      setRefreshFailed(true);
    } finally {
      setRefreshPending(false);
    }
  }

  const hasUnavailableMetrics =
    showData &&
    PROJECT_STATISTICS_METRICS.some(
      (definition) => presentation.metrics[definition.key].count === null,
    );

  return (
    <Box
      component="section"
      aria-labelledby={headingId}
      aria-busy={isLoading || isRefreshing}
      data-project-statistics-state={state}
      data-statistics-source={showData ? presentation.dataSource : undefined}
      sx={[
        {
          width: "100%",

          minWidth: 0,
        },

        ...normalizeSx(sx),
      ]}
    >
      <Stack
        spacing={{
          xs: 2,

          sm: 2.5,
        }}
      >
        {/* Header */}

        <ProjectStatisticsHeader
          headingId={headingId}
          title={title}
          description={description}
          showDescription={showDescription}
          model={showData ? presentation : null}
          showMockIndicator={showMockIndicator}
          showRefresh={showRefresh}
          refreshing={isRefreshing || isLoading}
          onRefresh={canRefresh ? handleRefresh : null}
        />

        {/* Refresh feedback */}

        {refreshFailed && state !== STATES.ACCESS_REQUIRED && (
          <Alert
            severity="warning"
            variant="outlined"
            onClose={() => {
              setRefreshFailed(false);
            }}
          >
            Statistics could not be refreshed. Please try again.
          </Alert>
        )}

        {/* Loading state */}

        {isLoading && (
          <ProjectStatisticsSkeleton showCategories={showCategories} />
        )}

        {/* Error and unavailable states */}

        {!isLoading && !showData && (
          <ProjectStatisticsStatePanel
            state={state}
            refreshing={isRefreshing}
            onRetry={canRefresh ? handleRefresh : null}
          />
        )}

        {/* Authorized statistics presentation */}

        {showData && (
          <>
            {state === STATES.REFRESHING && (
              <Stack spacing={0.75}>
                <Typography
                  role="status"
                  variant="caption"
                  color="text.secondary"
                >
                  Refreshing project statistics…
                </Typography>

                <LinearProgress
                  aria-label="Refreshing project statistics"
                  sx={{
                    height: 3,

                    borderRadius: 999,

                    "@media (prefers-reduced-motion: reduce)": {
                      "& .MuiLinearProgress-bar": {
                        animation: "none",
                      },
                    },
                  }}
                />
              </Stack>
            )}

            {state === STATES.EMPTY && (
              <Alert severity="info" variant="outlined">
                The reported project total is zero for the current statistics
                scope.
              </Alert>
            )}

            {hasUnavailableMetrics && (
              <Alert
                icon={<InfoOutlinedIcon aria-hidden="true" />}
                severity="info"
                variant="outlined"
              >
                Some statistics are unavailable. Missing values are displayed as
                dashes rather than zero.
              </Alert>
            )}

            {/* Statistics cards */}

            <Box sx={[METRIC_GRID_SX, ...normalizeSx(gridSx)]}>
              {PROJECT_STATISTICS_METRICS.map((definition) => (
                <ProjectStatisticsMetric
                  key={definition.key}
                  definition={definition}
                  metric={presentation.metrics[definition.key]}
                  showPercentages={showPercentages}
                  showStatusLegend={showStatusLegend}
                  statusAdapter={statusAdapter}
                />
              ))}
            </Box>

            {/* Category distribution */}

            {showCategories && (
              <ProjectCategoryStatistics
                categories={presentation.categories}
                categoryAdapter={categoryAdapter}
                showPercentages={showPercentages}
                sx={categorySx}
              />
            )}
          </>
        )}
      </Stack>
    </Box>
  );
});

ProjectStatistics.displayName = "ProjectStatistics";

/* =========================================================
 * 28. Compact statistics presentation
 *
 * Reuses the same data and state contracts.
 * No independent statistics calculation.
 * ======================================================= */

export const CompactProjectStatistics = memo(
  function CompactProjectStatistics(props) {
    return (
      <ProjectStatistics
        {...props}
        showDescription={false}
        showCategories={false}
        showPercentages={false}
        showStatusLegend={false}
      />
    );
  },
);

/* =========================================================
 * 29. Source contract diagnostics
 *
 * Export presence is not proof of runtime compatibility.
 * ======================================================= */

export function inspectProjectStatisticsSourceContracts() {
  return Object.freeze({
    statCardAvailable: Boolean(StatCard),

    projectStatusChipAvailable: Boolean(ProjectStatusChip),

    projectCategoryChipAvailable: Boolean(ProjectCategoryChip),

    useProjectStatisticsAvailable:
      typeof ProjectHooks.useProjectStatistics === "function",

    centralizedStatisticsUtilityAvailable:
      typeof ProjectUtils.calculateProjectStatistics === "function",

    centralizedPercentageUtilityAvailable:
      typeof ProjectUtils.calculateProjectPercentage === "function",

    constantsAvailable: Object.keys(ProjectConstants).length > 0,

    configurationAvailable: Object.keys(ProjectConfig).length > 0,

    recoveredStatCardProps: Object.freeze(["title", "value"]),

    localStatCardContractVerified: false,

    localStatisticsResponseVerified: false,

    localStatisticsUtilitySignatureVerified: false,
  });
}

/* =========================================================
 * 30. Integration blockers
 * ======================================================= */

export const PROJECT_STATISTICS_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "statistics-response-mapping",

    path: "web/src/features/projects/utils/projectUtils.js",

    severity: "blocking",

    message:
      "The exact centralized statistics response must be mapped into the presentation model.",
  }),

  Object.freeze({
    id: "stat-card-contract",

    path: "web/src/components/common/StatCard.jsx",

    severity: "verification",

    message:
      "The recovered StatCard title/value contract requires local rendering verification.",
  }),

  Object.freeze({
    id: "statistics-hook-integration",

    path: "web/src/features/projects/hooks/useProjects.js",

    severity: "integration",

    message:
      "The parent must supply the existing useProjectStatistics result and verified response mapping.",
  }),

  Object.freeze({
    id: "trusted-session",

    path: "web/src/features/projects/hooks/useProjects.js",

    severity: "blocking",

    message: "Trusted session lifecycle integration remains pending.",
  }),

  Object.freeze({
    id: "repository-availability",

    path: "web/src/features/projects/services/projectService.js",

    severity: "blocking",

    message:
      "The default project service remains unavailable until its repository adapters are configured.",
  }),

  Object.freeze({
    id: "status-presentation",

    path: "web/src/features/projects/components/ProjectStatusChip.jsx",

    severity: "integration",

    message:
      "Centralized status presentation requires the existing status adapter.",
  }),

  Object.freeze({
    id: "category-presentation",

    path: "web/src/features/projects/components/ProjectCategoryChip.jsx",

    severity: "integration",

    message:
      "Centralized category label resolution requires local contract verification.",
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
      "Rendering, responsive layout, refresh behavior and production build remain unverified.",
  }),
]);

/* =========================================================
 * 31. Integration diagnostics
 * ======================================================= */

export function getProjectStatisticsDiagnostics({
  resolveStatistics = null,

  statusAdapter = null,

  categoryAdapter = null,
} = {}) {
  return Object.freeze({
    id: PROJECT_STATISTICS_ID,

    version: PROJECT_STATISTICS_VERSION,

    defaults: PROJECT_STATISTICS_DEFAULTS,

    policy: PROJECT_STATISTICS_POLICY,

    contracts: inspectProjectStatisticsSourceContracts(),

    integration: Object.freeze({
      metricCount: PROJECT_STATISTICS_METRICS.length,

      statisticsResolverConfigured: typeof resolveStatistics === "function",

      statusAdapterProvided: statusAdapter !== null,

      categoryAdapterProvided: categoryAdapter !== null,

      sharedStatCardReused: true,

      sharedStatusChipReused: true,

      sharedCategoryChipReused: true,

      centralizedThemeReused: true,

      statisticsHookCalledInternally: false,

      independentRepositoryCalls: false,

      localStatisticsAggregation: false,

      localPercentageCalculation: false,

      fabricatedStatistics: false,

      unavailableCountsConvertedToZero: false,
    }),

    verification: Object.freeze({
      localSourceFilesInspected: false,

      statisticsResponseMappingVerified: false,

      repositoryAvailabilityVerified: false,

      trustedSessionVerified: false,

      sharedStatCardRenderingVerified: false,

      lightModeRuntimeVerified: false,

      darkModeRuntimeVerified: false,

      responsiveLayoutRuntimeVerified: false,

      refreshBehaviorRuntimeVerified: false,

      productionBuildVerified: false,
    }),

    blockers: PROJECT_STATISTICS_INTEGRATION_BLOCKERS,
  });
}

/* =========================================================
 * 32. Named and default exports
 * ======================================================= */

export { ProjectStatistics };

export default ProjectStatistics;

/* =========================================================
 * 33. Implementation decisions and limitations
 *
 * 01. Seven metric cards are presentation definitions.
 *     They do not establish lifecycle aggregation rules.
 *
 * 02. The active project count is supplied upstream.
 *
 * 03. All counts and percentages originate upstream.
 *
 * 04. Missing or invalid counts remain unavailable.
 *
 * 05. Zero is displayed only when explicitly supplied.
 *
 * 06. Category entries are not automatically generated
 *     or assigned zero values.
 *
 * 07. Duplicate category entries are rejected.
 *
 * 08. StatCard is reused through its recovered title
 *     and value props. Its complete local contract
 *     has not been verified.
 *
 * 09. The surrounding metric surface provides icons,
 *     semantic colors and percentage presentation.
 *     Existing StatCard styling may require visual
 *     alignment after mounted verification.
 *
 * 10. Status and category chips reuse previous steps.
 *     Their unresolved adapters may still display
 *     unavailable labels.
 *
 * 11. The component does not call useProjectStatistics.
 *     The parent owns the query and refresh lifecycle.
 *
 * 12. Query-backed mode does not fall back to separately
 *     supplied statistics when access or data is lost.
 *
 * 13. A direct model is a presentation input, not proof
 *     of authorization. The parent must enforce access.
 *
 * 14. Refresh invokes only the supplied callback or
 *     the existing hook refresh function.
 *
 * 15. No automatic refresh interval is introduced.
 *
 * 16. No statistics are derived from a paginated list.
 *
 * 17. No independent category or lifecycle registry.
 *
 * 18. No duplicate statistics calculation.
 *
 * 19. No hardcoded theme colors.
 *
 * 20. No additional dependencies.
 *
 * 21. No backend implementation.
 *
 * 22. No test or spec files.
 *
 * 23. Step 3.1.3 remains deferred.
 *
 * 24. Previous source files remain unchanged.
 *
 * 25. Exact statistics response mapping, actual local
 *     source compatibility and runtime verification
 *     remain pending.
 *
 * ======================================================= */

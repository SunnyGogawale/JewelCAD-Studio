/**
 * JewelCAD Studio
 * Phase 2 — Step 49
 *
 * File: web/src/pages/dashboard/Dashboard.jsx
 *
 * Centralized Dashboard UI
 *
 * IMPORTANT:
 * The original Dashboard.jsx and complete ActionMenu,
 * FilterBar and NotificationProvider contracts were not
 * available for independent inspection.
 *
 * This is a proposed replacement UI, not a verified
 * preservation of the original dashboard implementation.
 *
 * Compare with the original local file before replacement.
 *
 * Mock projects are explicitly identified as demonstration
 * data. No backend requests, CAD operations, manufacturing
 * operations or persistent project mutations are performed.
 *
 * Unregistered routes and unavailable features are disabled.
 *
 * Direct component imports avoid dependency on unverified
 * named exports in common/index.js.
 *
 * No additional dependencies.
 * No test or spec files.
 */

import { memo, useCallback, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  Menu,
  MenuItem,
  Paper,
  Select,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import { useNavigate } from "react-router-dom";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import RestoreRoundedIcon from "@mui/icons-material/RestoreRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import StraightenRoundedIcon from "@mui/icons-material/StraightenRounded";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";
import ViewListRoundedIcon from "@mui/icons-material/ViewListRounded";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

import appConfig from "../../config/appConfig.js";

import PageHeader from "../../components/common/PageHeader.jsx";
import SectionHeader from "../../components/common/SectionHeader.jsx";
import StatCard from "../../components/common/StatCard.jsx";
import SearchField from "../../components/common/SearchField.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import StatusChip from "../../components/common/StatusChip.jsx";
import DataTable from "../../components/common/DataTable.jsx";
import ResponsiveDialog from "../../components/common/ResponsiveDialog.jsx";
import LoadingSkeleton from "../../components/common/LoadingSkeleton.jsx";

/* =========================================================
 * 1. Dashboard constants
 * ======================================================= */

export const DASHBOARD_VERSION = "2.0.0";

export const DASHBOARD_VIEW_MODES = Object.freeze({
  GRID: "grid",

  LIST: "list",
});

export const DASHBOARD_DATA_MODES = Object.freeze({
  MOCK: "mock",

  UNAVAILABLE: "unavailable",
});

export const DASHBOARD_SORT_OPTIONS = Object.freeze([
  {
    value: "updated-desc",
    label: "Recently updated",
  },
  {
    value: "updated-asc",
    label: "Oldest updated",
  },
  {
    value: "name-asc",
    label: "Name: A–Z",
  },
  {
    value: "name-desc",
    label: "Name: Z–A",
  },
  {
    value: "created-desc",
    label: "Recently created",
  },
]);

export const DASHBOARD_STATUS_OPTIONS = Object.freeze([
  {
    value: "all",
    label: "All statuses",
  },
  {
    value: "draft",
    label: "Draft",
  },
  {
    value: "in-progress",
    label: "In progress",
  },
  {
    value: "in-review",
    label: "In review",
  },
  {
    value: "approved",
    label: "Approved",
  },
  {
    value: "archived",
    label: "Archived",
  },
]);

export const DASHBOARD_DEFAULTS = Object.freeze({
  viewMode: DASHBOARD_VIEW_MODES.GRID,

  search: "",

  category: "all",

  status: "all",

  sort: "updated-desc",

  pageSize: 6,

  activityLimit: 5,

  locale: "en-IN",

  minimumTouchTarget: 44,
});

/* =========================================================
 * 2. Jewellery categories
 * ======================================================= */

export const DASHBOARD_CATEGORIES = Object.freeze([
  {
    id: "ring",

    label: "Rings",

    description: "Solitaire, engagement and wedding ring designs.",

    feature: "ringDesigner",

    path: "/workspace",

    shape: "ring",
  },
  {
    id: "earring",

    label: "Earrings",

    description: "Studs, hoops and decorative earring designs.",

    feature: "cadWorkspace",

    path: "/workspace",

    shape: "earring",
  },
  {
    id: "pendant",

    label: "Pendants",

    description: "Gemstone pendants and ornamental designs.",

    feature: "cadWorkspace",

    path: "/workspace",

    shape: "pendant",
  },
  {
    id: "necklace",

    label: "Necklaces",

    description: "Chains, gemstone necklaces and statement pieces.",

    feature: "cadWorkspace",

    path: "/workspace",

    shape: "necklace",
  },
  {
    id: "bracelet",

    label: "Bracelets",

    description: "Link bracelets and gemstone arrangements.",

    feature: "cadWorkspace",

    path: "/workspace",

    shape: "bracelet",
  },
  {
    id: "bangle",

    label: "Bangles",

    description: "Traditional and contemporary bangle designs.",

    feature: "cadWorkspace",

    path: "/workspace",

    shape: "bangle",
  },
]);

/* =========================================================
 * 3. Dashboard quick actions
 * ======================================================= */

export const DASHBOARD_QUICK_ACTIONS = Object.freeze([
  {
    id: "create-project",

    label: "New project",

    description: "Start a new jewellery design project.",

    icon: AddRoundedIcon,

    path: "/projects/new",
  },
  {
    id: "open-workspace",

    label: "CAD Workspace",

    description: "Open the 3D jewellery modelling workspace.",

    icon: ViewInArOutlinedIcon,

    feature: "cadWorkspace",

    path: "/workspace",
  },
  {
    id: "import-design",

    label: "Import design",

    description: "Import supported CAD design files.",

    icon: FileUploadOutlinedIcon,

    path: "/exchange",
  },
  {
    id: "gemstone-library",

    label: "Gemstone library",

    description: "Explore gemstone shapes and specifications.",

    icon: DiamondOutlinedIcon,

    path: "/gemstones",
  },
  {
    id: "material-library",

    label: "Material library",

    description: "Manage jewellery metals and materials.",

    icon: LayersOutlinedIcon,

    path: "/materials",
  },
  {
    id: "measurement-tools",

    label: "Measurement tools",

    description: "Inspect dimensions and geometry measurements.",

    icon: StraightenRoundedIcon,

    path: "/measurement",
  },
]);

/* =========================================================
 * 4. Demonstration project data
 *
 * These records are not persisted projects.
 * Dates and metadata are fixed demonstration fixtures.
 * No real CAD geometry is associated with these records.
 * ======================================================= */

export const DASHBOARD_MOCK_PROJECTS = Object.freeze(
  [
    {
      id: "demo-project-001",

      name: "Classic Solitaire Ring",

      category: "ring",

      material: "18K Yellow Gold",

      gemstone: "Round Brilliant",

      status: "draft",

      revision: 1,

      createdAt: "2026-12-01T09:00:00Z",

      updatedAt: "2026-12-10T10:30:00Z",

      description:
        "Demonstration solitaire ring project with a round centre stone.",

      isMock: true,
    },
    {
      id: "demo-project-002",

      name: "Diamond Halo Ring",

      category: "ring",

      material: "18K White Gold",

      gemstone: "Round Brilliant",

      status: "in-progress",

      revision: 2,

      createdAt: "2026-12-02T09:00:00Z",

      updatedAt: "2026-12-09T12:15:00Z",

      description:
        "Demonstration halo ring concept with decorative accent stones.",

      isMock: true,
    },
    {
      id: "demo-project-003",

      name: "Emerald Drop Earrings",

      category: "earring",

      material: "18K Yellow Gold",

      gemstone: "Emerald Cut",

      status: "in-review",

      revision: 3,

      createdAt: "2026-12-03T09:00:00Z",

      updatedAt: "2026-12-08T14:00:00Z",

      description: "Demonstration gemstone drop earring concept.",

      isMock: true,
    },
    {
      id: "demo-project-004",

      name: "Pear Diamond Pendant",

      category: "pendant",

      material: "Platinum",

      gemstone: "Pear Cut",

      status: "approved",

      revision: 2,

      createdAt: "2026-12-04T09:00:00Z",

      updatedAt: "2026-12-07T11:30:00Z",

      description: "Demonstration pear-shaped gemstone pendant.",

      isMock: true,
    },
    {
      id: "demo-project-005",

      name: "Royal Gemstone Necklace",

      category: "necklace",

      material: "22K Yellow Gold",

      gemstone: "Mixed Shapes",

      status: "draft",

      revision: 1,

      createdAt: "2026-12-05T09:00:00Z",

      updatedAt: "2026-12-06T16:20:00Z",

      description: "Demonstration decorative gemstone necklace concept.",

      isMock: true,
    },
    {
      id: "demo-project-006",

      name: "Diamond Tennis Bracelet",

      category: "bracelet",

      material: "18K White Gold",

      gemstone: "Round Brilliant",

      status: "in-progress",

      revision: 2,

      createdAt: "2026-12-05T11:00:00Z",

      updatedAt: "2026-12-06T10:15:00Z",

      description: "Demonstration repeating gemstone bracelet arrangement.",

      isMock: true,
    },
    {
      id: "demo-project-007",

      name: "Traditional Gold Bangle",

      category: "bangle",

      material: "22K Yellow Gold",

      gemstone: "None",

      status: "archived",

      revision: 1,

      createdAt: "2026-12-01T08:00:00Z",

      updatedAt: "2026-12-05T10:00:00Z",

      description: "Demonstration traditional gold bangle concept.",

      isMock: true,
    },
  ].map(Object.freeze),
);

/* =========================================================
 * 5. Demonstration activity
 * ======================================================= */

export const DASHBOARD_MOCK_ACTIVITY = Object.freeze(
  [
    {
      id: "demo-activity-001",

      projectId: "demo-project-001",

      title: "Project updated",

      description: "Classic Solitaire Ring",

      type: "update",

      timestamp: "2026-12-10T10:30:00Z",
    },
    {
      id: "demo-activity-002",

      projectId: "demo-project-002",

      title: "Revision created",

      description: "Diamond Halo Ring",

      type: "revision",

      timestamp: "2026-12-09T12:15:00Z",
    },
    {
      id: "demo-activity-003",

      projectId: "demo-project-003",

      title: "Submitted for review",

      description: "Emerald Drop Earrings",

      type: "review",

      timestamp: "2026-12-08T14:00:00Z",
    },
    {
      id: "demo-activity-004",

      projectId: "demo-project-004",

      title: "Project approved",

      description: "Pear Diamond Pendant",

      type: "approved",

      timestamp: "2026-12-07T11:30:00Z",
    },
    {
      id: "demo-activity-005",

      projectId: "demo-project-005",

      title: "Project created",

      description: "Royal Gemstone Necklace",

      type: "create",

      timestamp: "2026-12-05T09:00:00Z",
    },
  ].map(Object.freeze),
);

/* =========================================================
 * 6. Registered navigation
 *
 * Phase 2 currently exposes the dashboard route.
 *
 * Do not import AppRoutes.jsx here because AppRoutes
 * lazy-loads Dashboard.jsx.
 *
 * Future route integration must explicitly provide
 * registered route paths to this dashboard.
 * ======================================================= */

export const DASHBOARD_REGISTERED_PATHS = Object.freeze([
  "/dashboard",
  "/projects",
  "/projects/new",
  "/workspace",
  "/templates",
  "/gemstones",
  "/settings-builder",
  "/materials",
  "/measurement",
  "/calculators",
  "/manufacturing",
  "/exchange",
  "/settings",
  "/help",
]);

export function isDashboardFeatureEnabled(feature) {
  if (typeof feature !== "string" || !feature) {
    return true;
  }

  return appConfig.features?.[feature] === true;
}

export function isDashboardRouteRegistered(
  path,
  registeredPaths = DASHBOARD_REGISTERED_PATHS,
) {
  if (
    typeof path !== "string" ||
    !path.startsWith("/") ||
    path.startsWith("//")
  ) {
    return false;
  }

  return Array.isArray(registeredPaths) && registeredPaths.includes(path);
}

export function resolveDashboardActionAvailability(
  action,
  registeredPaths = DASHBOARD_REGISTERED_PATHS,
) {
  if (!action) {
    return {
      enabled: false,

      reason: "Action unavailable.",
    };
  }

  if (!isDashboardFeatureEnabled(action.feature)) {
    return {
      enabled: false,

      reason: "This feature is not enabled in the current development phase.",
    };
  }

  if (!isDashboardRouteRegistered(action.path, registeredPaths)) {
    return {
      enabled: false,

      reason: "This module is not registered in the application router.",
    };
  }

  return {
    enabled: true,

    reason: "",
  };
}

/* =========================================================
 * 7. Dashboard data utilities
 * ======================================================= */

export function getDashboardDataMode() {
  return isDashboardFeatureEnabled("mockData")
    ? DASHBOARD_DATA_MODES.MOCK
    : DASHBOARD_DATA_MODES.UNAVAILABLE;
}

export function getDashboardProjects(mode = getDashboardDataMode()) {
  if (mode !== DASHBOARD_DATA_MODES.MOCK) {
    return [];
  }

  return [...DASHBOARD_MOCK_PROJECTS];
}

export function getDashboardActivity(mode = getDashboardDataMode()) {
  if (mode !== DASHBOARD_DATA_MODES.MOCK) {
    return [];
  }

  return [...DASHBOARD_MOCK_ACTIVITY];
}

export function getDashboardCategory(categoryId) {
  return (
    DASHBOARD_CATEGORIES.find((category) => category.id === categoryId) ?? null
  );
}

export function getDashboardCategoryLabel(categoryId) {
  return getDashboardCategory(categoryId)?.label ?? "Uncategorized";
}

export function getDashboardStatusLabel(status) {
  return (
    DASHBOARD_STATUS_OPTIONS.find((option) => option.value === status)?.label ??
    "Unknown"
  );
}

export function normalizeDashboardSearch(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function tokenizeDashboardSearch(value) {
  return normalizeDashboardSearch(value).split(/\s+/).filter(Boolean);
}

export function getDashboardProjectSearchText(project) {
  return normalizeDashboardSearch(
    [
      project.name,

      project.category,

      getDashboardCategoryLabel(project.category),

      project.material,

      project.gemstone,

      project.status,

      getDashboardStatusLabel(project.status),

      project.description,
    ]
      .filter(Boolean)
      .join(" "),
  );
}

export function filterDashboardProjects(
  projects,
  {
    search = "",

    category = "all",

    status = "all",
  } = {},
) {
  const keywords = tokenizeDashboardSearch(search);

  return projects.filter((project) => {
    const categoryMatches = category === "all" || project.category === category;

    const statusMatches = status === "all" || project.status === status;

    const searchText = getDashboardProjectSearchText(project);

    const searchMatches = keywords.every((keyword) =>
      searchText.includes(keyword),
    );

    return categoryMatches && statusMatches && searchMatches;
  });
}

export function getDashboardTimestamp(value) {
  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
}

export function sortDashboardProjects(
  projects,
  sort = DASHBOARD_DEFAULTS.sort,
) {
  const result = [...projects];

  const collator = new Intl.Collator(DASHBOARD_DEFAULTS.locale, {
    sensitivity: "base",

    numeric: true,
  });

  return result.sort((first, second) => {
    switch (sort) {
      case "name-asc":
        return collator.compare(first.name, second.name);

      case "name-desc":
        return collator.compare(second.name, first.name);

      case "updated-asc":
        return (
          getDashboardTimestamp(first.updatedAt) -
          getDashboardTimestamp(second.updatedAt)
        );

      case "created-desc":
        return (
          getDashboardTimestamp(second.createdAt) -
          getDashboardTimestamp(first.createdAt)
        );

      case "updated-desc":
      default:
        return (
          getDashboardTimestamp(second.updatedAt) -
          getDashboardTimestamp(first.updatedAt)
        );
    }
  });
}

export function formatDashboardDate(
  value,
  {
    includeTime = false,

    locale = appConfig.locale ?? DASHBOARD_DEFAULTS.locale,
  } = {},
) {
  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "—";
  }

  const options = {
    day: "2-digit",

    month: "short",

    year: "numeric",

    timeZone: appConfig.timezone ?? "Asia/Kolkata",
  };

  if (includeTime) {
    options.hour = "2-digit";

    options.minute = "2-digit";
  }

  return new Intl.DateTimeFormat(locale, options).format(date);
}

/* =========================================================
 * 8. Dashboard statistics
 *
 * All statistics are derived from the currently loaded
 * demonstration records.
 *
 * No fabricated growth percentages, manufacturing
 * measurements or financial metrics are displayed.
 * ======================================================= */

export function calculateDashboardStatistics(projects) {
  const statistics = {
    total: projects.length,

    draft: 0,

    inProgress: 0,

    inReview: 0,

    approved: 0,

    archived: 0,

    active: 0,
  };

  projects.forEach((project) => {
    switch (project.status) {
      case "draft":
        statistics.draft += 1;
        break;

      case "in-progress":
        statistics.inProgress += 1;
        break;

      case "in-review":
        statistics.inReview += 1;
        break;

      case "approved":
        statistics.approved += 1;
        break;

      case "archived":
        statistics.archived += 1;
        break;

      default:
        break;
    }

    if (["draft", "in-progress", "in-review"].includes(project.status)) {
      statistics.active += 1;
    }
  });

  return statistics;
}

export function calculateDashboardCategoryCounts(projects) {
  return Object.fromEntries(
    DASHBOARD_CATEGORIES.map((category) => [
      category.id,

      projects.filter((project) => project.category === category.id).length,
    ]),
  );
}

/* =========================================================
 * 9. Centralized theme integration
 *
 * Workspace tokens are consumed through the centralized
 * theme metadata rather than importing a second theme.
 *
 * Exact workspace token property names remain subject
 * to local verification.
 * ======================================================= */

export function resolveDashboardThemeTokens(theme) {
  const metadata = theme.jewelcad ?? {};

  const accessibility = metadata.accessibility ?? {};

  const minimumTouchTarget = Number(
    accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
  );

  return {
    mode: theme.palette.mode,

    direction: theme.direction,

    primary: theme.palette.primary.main,

    secondary: theme.palette.secondary.main,

    success: theme.palette.success.main,

    warning: theme.palette.warning.main,

    error: theme.palette.error.main,

    info: theme.palette.info.main,

    background: theme.palette.background.default,

    surface: theme.palette.background.paper,

    textPrimary: theme.palette.text.primary,

    textSecondary: theme.palette.text.secondary,

    divider: theme.palette.divider,

    radius: theme.shape.borderRadius,

    minimumTouchTarget: Number.isFinite(minimumTouchTarget)
      ? Math.max(44, minimumTouchTarget)
      : DASHBOARD_DEFAULTS.minimumTouchTarget,

    workspace: metadata.workspace ?? {},

    reducedMotion: Boolean(metadata.reducedMotion),

    highContrast: Boolean(metadata.highContrast),
  };
}

export function useDashboardTheme() {
  const theme = useTheme();

  const systemReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    {
      noSsr: true,
    },
  );

  const tokens = useMemo(
    () => resolveDashboardThemeTokens(theme),

    [theme],
  );

  return {
    theme,

    tokens,

    reducedMotion: tokens.reducedMotion || systemReducedMotion,
  };
}

export function createDashboardStyles(theme, tokens, reducedMotion) {
  const transition = reducedMotion
    ? "none"
    : theme.transitions.create(
        ["background-color", "border-color", "box-shadow", "transform"],
        {
          duration: theme.transitions.duration.short,
        },
      );

  return {
    root: {
      width: "100%",

      minWidth: 0,

      color: "text.primary",

      display: "flex",

      flexDirection: "column",

      gap: {
        xs: 2.5,
        md: 3.5,
      },
    },

    welcome: {
      position: "relative",

      overflow: "hidden",

      p: {
        xs: 2.5,
        sm: 3.5,
        lg: 4,
      },

      border: "1px solid",

      borderColor: "divider",

      borderRadius: 3,

      backgroundColor: "background.paper",

      backgroundImage: `linear-gradient(
        125deg,
        ${alpha(tokens.primary, 0.12)},
        ${alpha(tokens.primary, 0.025)} 65%,
        ${alpha(tokens.secondary, 0.06)}
      )`,
    },

    statisticsGrid: {
      display: "grid",

      gridTemplateColumns: {
        xs: "minmax(0, 1fr)",
        sm: "repeat(2, minmax(0, 1fr))",
        lg: "repeat(4, minmax(0, 1fr))",
      },

      gap: 2,
    },

    quickActionsGrid: {
      display: "grid",

      gridTemplateColumns: {
        xs: "minmax(0, 1fr)",
        sm: "repeat(2, minmax(0, 1fr))",
        lg: "repeat(3, minmax(0, 1fr))",
      },

      gap: 2,
    },

    projectGrid: {
      display: "grid",

      gridTemplateColumns: {
        xs: "minmax(0, 1fr)",
        sm: "repeat(2, minmax(0, 1fr))",
        xl: "repeat(3, minmax(0, 1fr))",
      },

      gap: 2,
    },

    categoryGrid: {
      display: "grid",

      gridTemplateColumns: {
        xs: "repeat(2, minmax(0, 1fr))",
        md: "repeat(3, minmax(0, 1fr))",
        xl: "repeat(6, minmax(0, 1fr))",
      },

      gap: 1.5,
    },

    card: {
      minWidth: 0,

      height: "100%",

      borderRadius: 2.5,

      border: "1px solid",

      borderColor: "divider",

      backgroundColor: "background.paper",

      transition,

      "&:hover": {
        borderColor: alpha(tokens.primary, 0.55),
      },
    },

    iconSurface: {
      width: 46,

      height: 46,

      flexShrink: 0,

      borderRadius: 2,

      display: "grid",

      placeItems: "center",

      color: "primary.main",

      backgroundColor: alpha(tokens.primary, 0.12),
    },

    preview: {
      position: "relative",

      height: {
        xs: 150,
        sm: 170,
      },

      overflow: "hidden",

      display: "grid",

      placeItems: "center",

      borderBottom: "1px solid",

      borderColor: "divider",

      backgroundColor: alpha(tokens.primary, 0.035),

      backgroundImage: `
        linear-gradient(
          ${alpha(tokens.textSecondary, 0.06)} 1px,
          transparent 1px
        ),
        linear-gradient(
          90deg,
          ${alpha(tokens.textSecondary, 0.06)} 1px,
          transparent 1px
        )
      `,

      backgroundSize: "20px 20px",
    },

    toolbar: {
      display: "flex",

      flexDirection: {
        xs: "column",
        lg: "row",
      },

      alignItems: {
        xs: "stretch",
        lg: "center",
      },

      gap: 1.5,

      p: 2,

      borderRadius: 2,

      border: "1px solid",

      borderColor: "divider",

      backgroundColor: "background.paper",
    },

    touchTarget: {
      minHeight: tokens.minimumTouchTarget,

      minWidth: tokens.minimumTouchTarget,
    },

    section: {
      minWidth: 0,

      display: "flex",

      flexDirection: "column",

      gap: 2,
    },

    focusVisible: {
      "&:focus-visible": {
        outline: `2px solid ${tokens.primary}`,

        outlineOffset: 3,
      },
    },
  };
}

/* =========================================================
 * 10. Decorative jewellery illustrations
 *
 * These are original SVG schematic illustrations.
 * They are not CAD renders or manufacturing geometry.
 * ======================================================= */

export const JewelleryIllustration = memo(function JewelleryIllustration({
  category = "ring",

  size = 112,
}) {
  const theme = useTheme();

  const metal = theme.palette.text.secondary;

  const accent = theme.palette.primary.main;

  const stone = alpha(accent, 0.18);

  let illustration;

  switch (category) {
    case "earring":
      illustration = (
        <>
          <path
            d="M30 12 C14 12 14 35 30 35"
            fill="none"
            stroke={metal}
            strokeWidth="3"
          />

          <path
            d="M70 12 C86 12 86 35 70 35"
            fill="none"
            stroke={metal}
            strokeWidth="3"
          />

          <path
            d="M30 35 L16 62 L30 84 L44 62 Z"
            fill={stone}
            stroke={accent}
            strokeWidth="2"
          />

          <path
            d="M70 35 L56 62 L70 84 L84 62 Z"
            fill={stone}
            stroke={accent}
            strokeWidth="2"
          />

          <path d="M16 62 H44 M56 62 H84" stroke={accent} strokeWidth="1.5" />
        </>
      );

      break;

    case "pendant":
      illustration = (
        <>
          <path
            d="M18 5 Q50 42 82 5"
            fill="none"
            stroke={metal}
            strokeWidth="2.5"
          />

          <ellipse
            cx="50"
            cy="32"
            rx="6"
            ry="10"
            fill="none"
            stroke={metal}
            strokeWidth="2.5"
          />

          <path
            d="M50 42 C38 56 29 66 34 78 C40 94 60 94 66 78 C71 66 62 56 50 42 Z"
            fill={stone}
            stroke={accent}
            strokeWidth="2.5"
          />

          <path
            d="M50 43 L43 70 L50 89 L57 70 Z M34 78 L43 70 H57 L66 78"
            fill="none"
            stroke={accent}
            strokeWidth="1.2"
          />
        </>
      );

      break;

    case "necklace":
      illustration = (
        <>
          <path
            d="M14 12 Q12 80 50 85 Q88 80 86 12"
            fill="none"
            stroke={metal}
            strokeWidth="3"
          />

          <path
            d="M23 12 Q20 68 50 74 Q80 68 77 12"
            fill="none"
            stroke={metal}
            strokeWidth="2"
          />

          {[
            [20, 40],
            [25, 57],
            [35, 70],
            [50, 77],
            [65, 70],
            [75, 57],
            [80, 40],
          ].map(([x, y]) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r="4.5"
              fill={stone}
              stroke={accent}
              strokeWidth="1.5"
            />
          ))}

          <path
            d="M50 82 L43 91 L50 98 L57 91 Z"
            fill={stone}
            stroke={accent}
            strokeWidth="1.5"
          />
        </>
      );

      break;

    case "bracelet":
      illustration = (
        <>
          <ellipse
            cx="50"
            cy="50"
            rx="40"
            ry="28"
            fill="none"
            stroke={metal}
            strokeWidth="2"
          />

          {Array.from(
            {
              length: 12,
            },
            (_, index) => {
              const angle = (index * Math.PI * 2) / 12;

              return (
                <circle
                  key={index}
                  cx={50 + Math.cos(angle) * 40}
                  cy={50 + Math.sin(angle) * 28}
                  r="5"
                  fill={stone}
                  stroke={accent}
                  strokeWidth="1.5"
                />
              );
            },
          )}
        </>
      );

      break;

    case "bangle":
      illustration = (
        <>
          <ellipse
            cx="50"
            cy="45"
            rx="41"
            ry="26"
            fill="none"
            stroke={metal}
            strokeWidth="3"
          />

          <ellipse
            cx="50"
            cy="45"
            rx="33"
            ry="18"
            fill="none"
            stroke={metal}
            strokeWidth="2"
          />

          <path
            d="M9 45 V58 C9 93 91 93 91 58 V45"
            fill="none"
            stroke={metal}
            strokeWidth="2.5"
          />

          <path
            d="M17 62 Q50 87 83 62"
            fill="none"
            stroke={accent}
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        </>
      );

      break;

    case "ring":
    default:
      illustration = (
        <>
          <ellipse
            cx="50"
            cy="63"
            rx="31"
            ry="30"
            fill="none"
            stroke={metal}
            strokeWidth="5"
          />

          <ellipse
            cx="50"
            cy="63"
            rx="24"
            ry="23"
            fill="none"
            stroke={metal}
            strokeWidth="1.5"
          />

          <path
            d="M32 21 L40 9 H60 L68 21 L50 42 Z"
            fill={stone}
            stroke={accent}
            strokeWidth="2"
          />

          <path
            d="M32 21 H68 M40 9 L43 21 L50 42 L57 21 L60 9"
            fill="none"
            stroke={accent}
            strokeWidth="1.5"
          />

          <path
            d="M35 30 L31 41 M65 30 L69 41"
            stroke={metal}
            strokeWidth="3"
          />
        </>
      );
  }

  return (
    <Box
      component="svg"
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      sx={{
        display: "block",

        width: size,

        height: size,

        maxWidth: "100%",
      }}
    >
      {illustration}
    </Box>
  );
});

/* =========================================================
 * 11. Dashboard controller
 *
 * UI state is intentionally local.
 *
 * No new Redux slices, API requests, localStorage keys
 * or database operations are introduced.
 * ======================================================= */

export function useDashboardController({
  registeredPaths = DASHBOARD_REGISTERED_PATHS,
} = {}) {
  const navigate = useNavigate();

  const dataMode = getDashboardDataMode();

  const [search, setSearch] = useState(DASHBOARD_DEFAULTS.search);

  const [category, setCategory] = useState(DASHBOARD_DEFAULTS.category);

  const [status, setStatus] = useState(DASHBOARD_DEFAULTS.status);

  const [sort, setSort] = useState(DASHBOARD_DEFAULTS.sort);

  const [viewMode, setViewMode] = useState(DASHBOARD_DEFAULTS.viewMode);

  const [visibleCount, setVisibleCount] = useState(DASHBOARD_DEFAULTS.pageSize);

  const [selectedProject, setSelectedProject] = useState(null);

  const [dataRevision, setDataRevision] = useState(0);

  const projects = useMemo(() => {
    // Revision refreshes only the local demo fixture.
    void dataRevision;

    return getDashboardProjects(dataMode);
  }, [dataMode, dataRevision]);

  const activities = useMemo(
    () => getDashboardActivity(dataMode),

    [dataMode],
  );

  const statistics = useMemo(
    () => calculateDashboardStatistics(projects),

    [projects],
  );

  const categoryCounts = useMemo(
    () => calculateDashboardCategoryCounts(projects),

    [projects],
  );

  const filteredProjects = useMemo(
    () =>
      sortDashboardProjects(
        filterDashboardProjects(projects, {
          search,
          category,
          status,
        }),

        sort,
      ),

    [projects, search, category, status, sort],
  );

  const visibleProjects = useMemo(
    () => filteredProjects.slice(0, visibleCount),

    [filteredProjects, visibleCount],
  );

  const hasFilters =
    Boolean(search.trim()) || category !== "all" || status !== "all";

  const resetVisibleCount = useCallback(() => {
    setVisibleCount(DASHBOARD_DEFAULTS.pageSize);
  }, []);

  const handleSearchChange = useCallback(
    (value) => {
      setSearch(typeof value === "string" ? value : "");

      resetVisibleCount();
    },

    [resetVisibleCount],
  );

  const handleCategoryChange = useCallback(
    (value) => {
      setCategory(value);

      resetVisibleCount();
    },

    [resetVisibleCount],
  );

  const handleStatusChange = useCallback(
    (value) => {
      setStatus(value);

      resetVisibleCount();
    },

    [resetVisibleCount],
  );

  const handleSortChange = useCallback(
    (value) => {
      setSort(value);

      resetVisibleCount();
    },

    [resetVisibleCount],
  );

  const handleViewChange = useCallback(
    (_event, value) => {
      if (Object.values(DASHBOARD_VIEW_MODES).includes(value)) {
        setViewMode(value);
      }
    },

    [],
  );

  const clearFilters = useCallback(() => {
    setSearch("");

    setCategory("all");

    setStatus("all");

    resetVisibleCount();
  }, [resetVisibleCount]);

  const refresh = useCallback(() => {
    setDataRevision((revision) => revision + 1);
  }, []);

  const showMore = useCallback(() => {
    setVisibleCount((count) => count + DASHBOARD_DEFAULTS.pageSize);
  }, []);

  const openProject = useCallback((project) => {
    setSelectedProject(project ?? null);
  }, []);

  const closeProject = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const getActionAvailability = useCallback(
    (action) => resolveDashboardActionAvailability(action, registeredPaths),

    [registeredPaths],
  );

  const executeNavigation = useCallback(
    (action) => {
      const availability = getActionAvailability(action);

      if (!availability.enabled) {
        return false;
      }

      navigate(action.path);

      return true;
    },

    [getActionAvailability, navigate],
  );

  return {
    dataMode,

    projects,

    activities,

    statistics,

    categoryCounts,

    filteredProjects,

    visibleProjects,

    search,

    category,

    status,

    sort,

    viewMode,

    visibleCount,

    selectedProject,

    hasFilters,

    loading: false,

    error: null,

    handleSearchChange,

    handleCategoryChange,

    handleStatusChange,

    handleSortChange,

    handleViewChange,

    clearFilters,

    refresh,

    showMore,

    openProject,

    closeProject,

    getActionAvailability,

    executeNavigation,
  };
}

/* =========================================================
 * 12. Accessible feature availability button
 * ======================================================= */

export const DashboardFeatureButton = memo(function DashboardFeatureButton({
  action,

  availability,

  onExecute,

  variant = "contained",

  fullWidth = false,

  sx,
}) {
  const Icon = action.icon ?? ArrowForwardRoundedIcon;

  return (
    <Tooltip
      title={
        availability.enabled ? (action.description ?? "") : availability.reason
      }
    >
      <Button
        variant={variant}
        fullWidth={fullWidth}
        aria-disabled={!availability.enabled}
        startIcon={<Icon />}
        endIcon={availability.enabled ? undefined : <LockOutlinedIcon />}
        onClick={() => {
          if (availability.enabled) {
            onExecute(action);
          }
        }}
        sx={[
          {
            minHeight: 44,

            ...(!availability.enabled && {
              color: "text.secondary",

              borderColor: "divider",

              backgroundColor: "action.disabledBackground",

              cursor: "not-allowed",

              boxShadow: "none",

              "&:hover": {
                backgroundColor: "action.disabledBackground",

                boxShadow: "none",
              },
            }),
          },

          ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        ]}
      >
        {action.label}
      </Button>
    </Tooltip>
  );
});

/* =========================================================
 * 13. Welcome section
 * ======================================================= */

export const DashboardWelcome = memo(function DashboardWelcome({
  controller,

  styles,
}) {
  const createAction = DASHBOARD_QUICK_ACTIONS[0];

  const workspaceAction = DASHBOARD_QUICK_ACTIONS[1];

  return (
    <Paper
      elevation={0}
      component="section"
      aria-labelledby="dashboard-welcome-title"
      sx={styles.welcome}
    >
      <Stack
        direction={{
          xs: "column",
          md: "row",
        }}
        alignItems={{
          xs: "flex-start",
          md: "center",
        }}
        justifyContent="space-between"
        spacing={3}
      >
        <Stack
          spacing={1.5}
          sx={{
            minWidth: 0,

            maxWidth: 680,
          }}
        >
          <Chip
            icon={<DiamondOutlinedIcon />}
            label="Jewellery CAD Studio"
            color="primary"
            variant="outlined"
            size="small"
            sx={{
              alignSelf: "flex-start",
            }}
          />

          <Typography
            id="dashboard-welcome-title"
            component="h2"
            variant="h4"
            fontWeight={700}
          >
            Bring your jewellery ideas to life.
          </Typography>

          <Typography variant="body1" color="text.secondary">
            Explore jewellery design concepts, organize projects and prepare
            your workspace for precision CAD modelling.
          </Typography>

          <Stack
            direction={{
              xs: "column",
              sm: "row",
            }}
            spacing={1.5}
            sx={{
              pt: 1,
            }}
          >
            <DashboardFeatureButton
              action={createAction}
              availability={controller.getActionAvailability(createAction)}
              onExecute={controller.executeNavigation}
            />

            <DashboardFeatureButton
              action={workspaceAction}
              availability={controller.getActionAvailability(workspaceAction)}
              onExecute={controller.executeNavigation}
              variant="outlined"
            />
          </Stack>
        </Stack>

        <Box
          aria-hidden="true"
          sx={{
            display: {
              xs: "none",
              md: "grid",
            },

            placeItems: "center",

            flexShrink: 0,

            width: 220,

            height: 200,
          }}
        >
          <JewelleryIllustration category="ring" size={180} />
        </Box>
      </Stack>
    </Paper>
  );
});

/* =========================================================
 * 14. Data source information
 * ======================================================= */

export const DashboardDataNotice = memo(function DashboardDataNotice({
  dataMode,
}) {
  if (dataMode === DASHBOARD_DATA_MODES.MOCK) {
    return (
      <Alert severity="info" variant="outlined" icon={<InfoOutlinedIcon />}>
        <Typography variant="subtitle2" fontWeight={600}>
          Demonstration mode
        </Typography>

        <Typography variant="body2">
          Project records, statistics, statuses and activity are sample data.
          Jewellery illustrations are schematic previews, not actual CAD models.
          No project data is saved.
        </Typography>
      </Alert>
    );
  }

  return (
    <Alert severity="warning" variant="outlined">
      Live project data is not connected. Demonstration data is disabled.
    </Alert>
  );
});

/* =========================================================
 * 15. Statistics section
 * ======================================================= */

export const DashboardStatistics = memo(function DashboardStatistics({
  statistics,

  dataMode,

  styles,
}) {
  const hasData = dataMode === DASHBOARD_DATA_MODES.MOCK;

  const items = [
    {
      id: "total",

      title: "Total projects",

      value: statistics.total,

      icon: <FolderOutlinedIcon />,

      description: "All demonstration projects",
    },
    {
      id: "active",

      title: "Active designs",

      value: statistics.active,

      icon: <ViewInArOutlinedIcon />,

      description: "Draft, in progress and review",
    },
    {
      id: "review",

      title: "Awaiting review",

      value: statistics.inReview,

      icon: <ScheduleRoundedIcon />,

      description: "Sample review status",
    },
    {
      id: "approved",

      title: "Approved designs",

      value: statistics.approved,

      icon: <CheckCircleOutlineRoundedIcon />,

      description: "Sample approval status",
    },
  ];

  return (
    <Box component="section" aria-label="Project overview" sx={styles.section}>
      <SectionHeader
        title="Project overview"
        subtitle="Project statistics and design status"
      />

      <Box sx={styles.statisticsGrid}>
        {items.map((item) => (
          <StatCard
            key={item.id}
            title={item.title}
            value={hasData ? item.value : "—"}
            format={hasData ? "integer" : "text"}
            icon={item.icon}
            description={hasData ? item.description : "Data unavailable"}
            variant="outlined"
            animate={false}
          />
        ))}
      </Box>
    </Box>
  );
});

/* =========================================================
 * 16. Quick action card
 * ======================================================= */

export const DashboardQuickActionCard = memo(function DashboardQuickActionCard({
  action,

  availability,

  onExecute,

  styles,
}) {
  const Icon = action.icon;

  return (
    <Card elevation={0} sx={styles.card}>
      <Tooltip
        title={availability.enabled ? action.description : availability.reason}
      >
        <CardActionArea
          aria-disabled={!availability.enabled}
          onClick={() => {
            if (availability.enabled) {
              onExecute(action);
            }
          }}
          sx={{
            height: "100%",

            p: 2,

            cursor: availability.enabled ? "pointer" : "not-allowed",

            ...styles.focusVisible,
          }}
        >
          <Stack direction="row" alignItems="flex-start" spacing={1.5}>
            <Box sx={styles.iconSurface}>
              <Icon />
            </Box>

            <Box
              sx={{
                flex: 1,

                minWidth: 0,
              }}
            >
              <Typography variant="subtitle2" fontWeight={700}>
                {action.label}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  mt: 0.5,
                }}
              >
                {action.description}
              </Typography>

              {!availability.enabled && (
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={0.5}
                  sx={{
                    mt: 1.25,

                    color: "text.secondary",
                  }}
                >
                  <LockOutlinedIcon
                    sx={{
                      fontSize: 14,
                    }}
                  />

                  <Typography variant="caption">
                    Coming in a later phase
                  </Typography>
                </Stack>
              )}
            </Box>

            {availability.enabled && (
              <ArrowForwardRoundedIcon fontSize="small" color="action" />
            )}
          </Stack>
        </CardActionArea>
      </Tooltip>
    </Card>
  );
});

/* =========================================================
 * 17. Quick actions section
 * ======================================================= */

export const DashboardQuickActions = memo(function DashboardQuickActions({
  controller,

  styles,
}) {
  return (
    <Box component="section" aria-label="Quick actions" sx={styles.section}>
      <SectionHeader
        title="Quick actions"
        subtitle="Access jewellery design tools"
      />

      <Box sx={styles.quickActionsGrid}>
        {DASHBOARD_QUICK_ACTIONS.map((action) => (
          <DashboardQuickActionCard
            key={action.id}
            action={action}
            availability={controller.getActionAvailability(action)}
            onExecute={controller.executeNavigation}
            styles={styles}
          />
        ))}
      </Box>
    </Box>
  );
});

/* =========================================================
 * 18. Dashboard filter controls
 *
 * FilterBar's exact local contract is unavailable.
 * Use stable Material UI controls with the previously
 * delivered SearchField public interface.
 *
 * Replace this adapter with FilterBar after verifying
 * its actual configuration and callback contracts.
 * ======================================================= */

export const DashboardProjectFilters = memo(function DashboardProjectFilters({
  controller,

  styles,
}) {
  return (
    <Stack spacing={1.5}>
      <Box sx={styles.toolbar}>
        <Box
          sx={{
            flex: 1,

            minWidth: {
              xs: 0,
              lg: 220,
            },
          }}
        >
          <SearchField
            value={controller.search}
            onChange={controller.handleSearchChange}
            placeholder="Search jewellery projects..."
            ariaLabel="Search jewellery projects"
            debounceMs={300}
          />
        </Box>

        <FormControl
          size="small"
          sx={{
            minWidth: 145,
          }}
        >
          <InputLabel id="dashboard-category-label">Category</InputLabel>

          <Select
            labelId="dashboard-category-label"
            label="Category"
            value={controller.category}
            onChange={(event) =>
              controller.handleCategoryChange(event.target.value)
            }
            sx={{
              minHeight: 44,
            }}
          >
            <MenuItem value="all">All categories</MenuItem>

            {DASHBOARD_CATEGORIES.map((category) => (
              <MenuItem key={category.id} value={category.id}>
                {category.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl
          size="small"
          sx={{
            minWidth: 145,
          }}
        >
          <InputLabel id="dashboard-status-label">Status</InputLabel>

          <Select
            labelId="dashboard-status-label"
            label="Status"
            value={controller.status}
            onChange={(event) =>
              controller.handleStatusChange(event.target.value)
            }
            sx={{
              minHeight: 44,
            }}
          >
            {DASHBOARD_STATUS_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl
          size="small"
          sx={{
            minWidth: 165,
          }}
        >
          <InputLabel id="dashboard-sort-label">Sort by</InputLabel>

          <Select
            labelId="dashboard-sort-label"
            label="Sort by"
            value={controller.sort}
            onChange={(event) =>
              controller.handleSortChange(event.target.value)
            }
            sx={{
              minHeight: 44,
            }}
          >
            {DASHBOARD_SORT_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={controller.viewMode}
          onChange={controller.handleViewChange}
          aria-label="Project display mode"
        >
          <ToggleButton
            value="grid"
            aria-label="Grid view"
            sx={styles.touchTarget}
          >
            <GridViewRoundedIcon fontSize="small" />
          </ToggleButton>

          <ToggleButton
            value="list"
            aria-label="List view"
            sx={styles.touchTarget}
          >
            <ViewListRoundedIcon fontSize="small" />
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
      >
        <Typography variant="body2" color="text.secondary" role="status">
          {controller.filteredProjects.length}
          {" of "}
          {controller.projects.length}
          {" projects"}
        </Typography>

        {controller.hasFilters && (
          <Button
            size="small"
            onClick={controller.clearFilters}
            sx={{
              minHeight: 44,
            }}
          >
            Clear filters
          </Button>
        )}
      </Stack>

      {controller.hasFilters && (
        <Stack direction="row" flexWrap="wrap" gap={1}>
          {controller.search && (
            <Chip
              label={`Search: ${controller.search}`}
              onDelete={() => controller.handleSearchChange("")}
              size="small"
              sx={{
                maxWidth: "100%",
              }}
            />
          )}

          {controller.category !== "all" && (
            <Chip
              label={getDashboardCategoryLabel(controller.category)}
              onDelete={() => controller.handleCategoryChange("all")}
              size="small"
            />
          )}

          {controller.status !== "all" && (
            <Chip
              label={getDashboardStatusLabel(controller.status)}
              onDelete={() => controller.handleStatusChange("all")}
              size="small"
            />
          )}
        </Stack>
      )}
    </Stack>
  );
});

/* =========================================================
 * 19. Project action configuration
 *
 * Only the read-only demonstration details action is
 * enabled.
 *
 * Edit, duplicate, archive, restore, delete and export
 * require the future project management implementation.
 *
 * No destructive action is executed in Phase 2.
 * ConfirmDialog is therefore not mounted unnecessarily.
 * ======================================================= */

export function createDashboardProjectActions(project) {
  const archived = project.status === "archived";

  return [
    {
      id: "view",

      label: "View details",

      icon: VisibilityOutlinedIcon,

      disabled: false,
    },
    {
      id: "edit",

      label: "Edit project",

      icon: EditOutlinedIcon,

      disabled: true,
    },
    {
      id: "duplicate",

      label: "Duplicate project",

      icon: ContentCopyRoundedIcon,

      disabled: true,
    },
    {
      id: archived ? "restore" : "archive",

      label: archived ? "Restore project" : "Archive project",

      icon: archived ? RestoreRoundedIcon : ArchiveOutlinedIcon,

      disabled: true,
    },
    {
      id: "export",

      label: "Export design",

      icon: FileDownloadOutlinedIcon,

      disabled: true,
    },
    {
      id: "delete",

      label: "Delete project",

      icon: DeleteOutlineRoundedIcon,

      disabled: true,

      destructive: true,
    },
  ];
}

/* =========================================================
 * 20. Project action menu adapter
 *
 * ActionMenu's exact local props and named exports could
 * not be retrieved.
 *
 * This temporary Material UI adapter avoids inventing
 * an incompatible ActionMenu integration.
 *
 * Replace with the centralized ActionMenu component
 * after verifying its actual public interface.
 * ======================================================= */

export const DashboardProjectActionMenu = memo(
  function DashboardProjectActionMenu({
    project,

    onView,
  }) {
    const theme = useTheme();

    const [anchorEl, setAnchorEl] = useState(null);

    const open = Boolean(anchorEl);

    const menuId = `dashboard-project-menu-${project.id}`;

    const actions = useMemo(
      () => createDashboardProjectActions(project),

      [project],
    );

    const handleClose = useCallback(() => {
      setAnchorEl(null);
    }, []);

    const handleAction = useCallback(
      (action) => {
        if (action.disabled) {
          return;
        }

        handleClose();

        if (action.id === "view") {
          onView(project);
        }
      },

      [handleClose, onView, project],
    );

    const alignment = theme.direction === "rtl" ? "left" : "right";

    return (
      <>
        <Tooltip title="Project actions">
          <IconButton
            aria-label={`Actions for ${project.name}`}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            onClick={(event) => {
              setAnchorEl(event.currentTarget);
            }}
            sx={{
              minWidth: 44,

              minHeight: 44,
            }}
          >
            <MoreVertRoundedIcon />
          </IconButton>
        </Tooltip>

        <Menu
          id={menuId}
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          anchorOrigin={{
            vertical: "bottom",

            horizontal: alignment,
          }}
          transformOrigin={{
            vertical: "top",

            horizontal: alignment,
          }}
          slotProps={{
            paper: {
              sx: {
                minWidth: 220,
              },
            },

            list: {
              "aria-label": `Actions for ${project.name}`,
            },
          }}
        >
          {actions.map((action) => {
            const Icon = action.icon;

            return (
              <MenuItem
                key={action.id}
                aria-disabled={action.disabled}
                onClick={() => handleAction(action)}
                sx={{
                  minHeight: 44,

                  gap: 1.5,

                  color: action.disabled
                    ? "text.secondary"
                    : action.destructive
                      ? "error.main"
                      : "text.primary",

                  cursor: action.disabled ? "not-allowed" : "pointer",
                }}
              >
                <Icon fontSize="small" />

                <Box
                  sx={{
                    flex: 1,
                  }}
                >
                  <Typography variant="body2">{action.label}</Typography>

                  {action.disabled && (
                    <Typography variant="caption" color="text.secondary">
                      Available in a later phase
                    </Typography>
                  )}
                </Box>

                {action.disabled && <LockOutlinedIcon fontSize="small" />}
              </MenuItem>
            );
          })}
        </Menu>
      </>
    );
  },
);

/* =========================================================
 * 21. Project card
 * ======================================================= */

export const DashboardProjectCard = memo(function DashboardProjectCard({
  project,

  onView,

  styles,
}) {
  return (
    <Card component="article" elevation={0} sx={styles.card}>
      <Box sx={styles.preview}>
        <JewelleryIllustration category={project.category} size={112} />

        <Chip
          label="Sample"
          size="small"
          variant="outlined"
          sx={{
            position: "absolute",

            insetBlockStart: 10,

            insetInlineStart: 10,

            backgroundColor: "background.paper",
          }}
        />
      </Box>

      <CardContent
        sx={{
          p: 2,

          "&:last-child": {
            pb: 2,
          },
        }}
      >
        <Stack spacing={1.5}>
          <Stack
            direction="row"
            alignItems="flex-start"
            justifyContent="space-between"
            spacing={1}
          >
            <Box
              sx={{
                minWidth: 0,

                flex: 1,
              }}
            >
              <Typography
                component="h3"
                variant="subtitle1"
                fontWeight={700}
                sx={{
                  overflowWrap: "anywhere",
                }}
              >
                {project.name}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                {getDashboardCategoryLabel(project.category)}
              </Typography>
            </Box>

            <DashboardProjectActionMenu project={project} onView={onView} />
          </Stack>

          <StatusChip
            status={project.status}
            domain="project"
            label={getDashboardStatusLabel(project.status)}
            variant="soft"
            animate={false}
          />

          <Divider />

          <Stack spacing={0.75}>
            <Stack direction="row" justifyContent="space-between" gap={1}>
              <Typography variant="caption" color="text.secondary">
                Material
              </Typography>

              <Typography variant="caption" fontWeight={600} textAlign="end">
                {project.material}
              </Typography>
            </Stack>

            <Stack direction="row" justifyContent="space-between" gap={1}>
              <Typography variant="caption" color="text.secondary">
                Gemstone
              </Typography>

              <Typography variant="caption" fontWeight={600} textAlign="end">
                {project.gemstone}
              </Typography>
            </Stack>

            <Stack direction="row" justifyContent="space-between" gap={1}>
              <Typography variant="caption" color="text.secondary">
                Revision
              </Typography>

              <Typography variant="caption" fontWeight={600}>
                R{project.revision}
              </Typography>
            </Stack>
          </Stack>

          <Divider />

          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={1}
          >
            <Typography variant="caption" color="text.secondary">
              {formatDashboardDate(project.updatedAt)}
            </Typography>

            <Button
              size="small"
              onClick={() => onView(project)}
              endIcon={<ArrowForwardRoundedIcon />}
              sx={{
                minHeight: 44,
              }}
            >
              View details
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
});

/* =========================================================
 * 22. Project table configuration
 * ======================================================= */

export function createDashboardProjectColumns(onView) {
  return [
    {
      id: "name",

      field: "name",

      headerName: "Project name",

      minWidth: 220,

      sortable: false,

      renderCell: ({ row }) => (
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <JewelleryIllustration category={row.category} size={40} />

          <Box
            sx={{
              minWidth: 0,
            }}
          >
            <Typography variant="body2" fontWeight={600}>
              {row.name}
            </Typography>

            <Typography variant="caption" color="text.secondary">
              Sample project
            </Typography>
          </Box>
        </Stack>
      ),
    },
    {
      id: "category",

      field: "category",

      headerName: "Category",

      minWidth: 120,

      sortable: false,

      valueFormatter: getDashboardCategoryLabel,
    },
    {
      id: "material",

      field: "material",

      headerName: "Material",

      minWidth: 150,

      sortable: false,
    },
    {
      id: "status",

      field: "status",

      headerName: "Status",

      minWidth: 140,

      sortable: false,

      renderCell: ({ value }) => (
        <StatusChip
          status={value}
          domain="project"
          label={getDashboardStatusLabel(value)}
          animate={false}
        />
      ),
    },
    {
      id: "revision",

      field: "revision",

      headerName: "Revision",

      minWidth: 90,

      sortable: false,

      valueFormatter: (value) => `R${value}`,
    },
    {
      id: "updatedAt",

      field: "updatedAt",

      headerName: "Last updated",

      minWidth: 140,

      sortable: false,

      valueFormatter: (value) => formatDashboardDate(value),
    },
    {
      id: "actions",

      field: "actions",

      headerName: "Actions",

      minWidth: 80,

      sortable: false,

      searchable: false,

      exportable: false,

      renderCell: ({ row }) => (
        <DashboardProjectActionMenu project={row} onView={onView} />
      ),
    },
  ];
}

/* =========================================================
 * 23. Project list view
 * ======================================================= */

export const DashboardProjectList = memo(function DashboardProjectList({
  projects,

  onView,
}) {
  const columns = useMemo(
    () => createDashboardProjectColumns(onView),

    [onView],
  );

  return (
    <DataTable
      rows={projects}
      columns={columns}
      getRowId={(row) => row.id}
      mode="client"
      variant="outlined"
      selectionMode="none"
      defaultPageSize={10}
      pageSizeOptions={[5, 10, 25]}
      showToolbar={false}
      showSearch={false}
      showFilters={false}
      showRefresh={false}
      showExport={false}
      showColumnVisibility={false}
      showPagination
      mobileCardLayout
      ariaLabel="Recent jewellery projects"
    />
  );
});

/* =========================================================
 * 24. Recent projects section
 * ======================================================= */

export const DashboardRecentProjects = memo(function DashboardRecentProjects({
  controller,

  styles,
}) {
  const noResults = controller.filteredProjects.length === 0;

  return (
    <Box component="section" aria-label="Recent projects" sx={styles.section}>
      <SectionHeader
        title="Recent projects"
        subtitle="Explore and organize jewellery design concepts"
        count={controller.projects.length}
      />

      <DashboardProjectFilters controller={controller} styles={styles} />

      {controller.error ? (
        <ErrorState
          error={controller.error}
          type="application"
          title="Unable to display projects"
          onRetry={controller.refresh}
        />
      ) : controller.loading ? (
        <LoadingSkeleton
          type="project-grid"
          loading
          delay={0}
          minimumDuration={0}
          skeletonProps={{
            count: 6,
          }}
        />
      ) : noResults ? (
        <EmptyState
          type={controller.hasFilters ? "no-results" : "no-projects"}
          title={
            controller.hasFilters
              ? "No matching projects"
              : "No projects available"
          }
          description={
            controller.hasFilters
              ? "Try changing your search or filters."
              : "Live project management will be available in a later development phase."
          }
          onClearFilters={
            controller.hasFilters ? controller.clearFilters : undefined
          }
        />
      ) : controller.viewMode === DASHBOARD_VIEW_MODES.LIST ? (
        <DashboardProjectList
          projects={controller.filteredProjects}
          onView={controller.openProject}
        />
      ) : (
        <>
          <Box sx={styles.projectGrid}>
            {controller.visibleProjects.map((project) => (
              <DashboardProjectCard
                key={project.id}
                project={project}
                onView={controller.openProject}
                styles={styles}
              />
            ))}
          </Box>

          {controller.visibleCount < controller.filteredProjects.length && (
            <Box
              sx={{
                display: "flex",

                justifyContent: "center",
              }}
            >
              <Button
                variant="outlined"
                onClick={controller.showMore}
                sx={{
                  minHeight: 44,
                }}
              >
                Show more projects
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
});

/* =========================================================
 * 25. Jewellery category card
 *
 * Selecting a category filters demonstration projects.
 * It does not create CAD geometry or navigate to an
 * unavailable module.
 * ======================================================= */

export const DashboardCategoryCard = memo(function DashboardCategoryCard({
  category,

  count,

  selected,

  onSelect,

  styles,
}) {
  return (
    <Card
      elevation={0}
      sx={[
        styles.card,

        selected && {
          borderColor: "primary.main",
        },
      ]}
    >
      <CardActionArea
        aria-pressed={selected}
        aria-label={`Filter projects by ${category.label}`}
        onClick={() => onSelect(selected ? "all" : category.id)}
        sx={{
          p: 2,

          height: "100%",

          ...styles.focusVisible,
        }}
      >
        <Stack alignItems="center" spacing={1}>
          <JewelleryIllustration category={category.shape} size={64} />

          <Typography variant="subtitle2" fontWeight={700} textAlign="center">
            {category.label}
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
            textAlign="center"
          >
            {count} {count === 1 ? "sample project" : "sample projects"}
          </Typography>
        </Stack>
      </CardActionArea>
    </Card>
  );
});

/* =========================================================
 * 26. Jewellery categories section
 * ======================================================= */

export const DashboardCategories = memo(function DashboardCategories({
  controller,

  styles,
}) {
  return (
    <Box
      component="section"
      aria-label="Jewellery categories"
      sx={styles.section}
    >
      <SectionHeader
        title="Jewellery categories"
        subtitle="Filter projects by jewellery type"
      />

      <Box sx={styles.categoryGrid}>
        {DASHBOARD_CATEGORIES.map((category) => (
          <DashboardCategoryCard
            key={category.id}
            category={category}
            count={controller.categoryCounts[category.id] ?? 0}
            selected={controller.category === category.id}
            onSelect={controller.handleCategoryChange}
            styles={styles}
          />
        ))}
      </Box>
    </Box>
  );
});

/* =========================================================
 * 27. Activity configuration
 * ======================================================= */

export function getDashboardActivityPresentation(type) {
  switch (type) {
    case "create":
      return {
        icon: AddRoundedIcon,

        color: "primary",
      };

    case "update":
      return {
        icon: EditOutlinedIcon,

        color: "info",
      };

    case "revision":
      return {
        icon: LayersOutlinedIcon,

        color: "secondary",
      };

    case "review":
      return {
        icon: ScheduleRoundedIcon,

        color: "warning",
      };

    case "approved":
      return {
        icon: CheckCircleOutlineRoundedIcon,

        color: "success",
      };

    default:
      return {
        icon: HistoryRoundedIcon,

        color: "primary",
      };
  }
}

/* =========================================================
 * 28. Activity item
 * ======================================================= */

export const DashboardActivityItem = memo(function DashboardActivityItem({
  activity,

  project,

  onView,
}) {
  const theme = useTheme();

  const presentation = getDashboardActivityPresentation(activity.type);

  const Icon = presentation.icon;

  const color = theme.palette[presentation.color].main;

  return (
    <Stack
      component="li"
      direction="row"
      alignItems="center"
      spacing={1.5}
      sx={{
        py: 1.5,

        minWidth: 0,
      }}
    >
      <Box
        sx={{
          width: 42,

          height: 42,

          borderRadius: 2,

          display: "grid",

          placeItems: "center",

          flexShrink: 0,

          color,

          backgroundColor: alpha(color, 0.12),
        }}
      >
        <Icon fontSize="small" />
      </Box>

      <Box
        sx={{
          flex: 1,

          minWidth: 0,
        }}
      >
        <Typography variant="body2" fontWeight={600}>
          {activity.title}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            overflowWrap: "anywhere",
          }}
        >
          {activity.description}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          {formatDashboardDate(activity.timestamp, {
            includeTime: true,
          })}
        </Typography>
      </Box>

      {project && (
        <Tooltip title="View project details">
          <IconButton
            aria-label={`View ${project.name}`}
            onClick={() => onView(project)}
            sx={{
              minWidth: 44,

              minHeight: 44,
            }}
          >
            <VisibilityOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
});

/* =========================================================
 * 29. Recent activity section
 * ======================================================= */

export const DashboardRecentActivity = memo(function DashboardRecentActivity({
  controller,

  styles,
}) {
  const activities = useMemo(
    () =>
      [...controller.activities]
        .sort(
          (first, second) =>
            getDashboardTimestamp(second.timestamp) -
            getDashboardTimestamp(first.timestamp),
        )
        .slice(0, DASHBOARD_DEFAULTS.activityLimit),

    [controller.activities],
  );

  return (
    <Box component="section" aria-label="Recent activity" sx={styles.section}>
      <SectionHeader
        title="Recent activity"
        subtitle="Demonstration project activity"
      />

      <Paper
        elevation={0}
        sx={{
          ...styles.card,

          p: 2,
        }}
      >
        {activities.length === 0 ? (
          <EmptyState
            type="no-data"
            variant="compact"
            title="No activity available"
            description="Project activity will appear here when available."
          />
        ) : (
          <Box
            component="ul"
            sx={{
              listStyle: "none",

              p: 0,

              m: 0,
            }}
          >
            {activities.map((activity, index) => (
              <Box
                key={activity.id}
                component="li"
                sx={{
                  listStyle: "none",
                }}
              >
                <Box
                  component="ul"
                  sx={{
                    p: 0,

                    m: 0,

                    listStyle: "none",
                  }}
                >
                  <DashboardActivityItem
                    activity={activity}
                    project={controller.projects.find(
                      (project) => project.id === activity.projectId,
                    )}
                    onView={controller.openProject}
                  />
                </Box>

                {index < activities.length - 1 && <Divider />}
              </Box>
            ))}
          </Box>
        )}
      </Paper>
    </Box>
  );
});

/* =========================================================
 * 30. Development capability information
 *
 * These values represent feature configuration only.
 * They are not live service health or kernel diagnostics.
 * ======================================================= */

export const DashboardCapabilities = memo(function DashboardCapabilities({
  styles,
}) {
  const capabilities = [
    {
      id: "workspace",

      label: "CAD Workspace",

      enabled: isDashboardFeatureEnabled("cadWorkspace"),
    },
    {
      id: "kernel",

      label: "Exact geometry kernel",

      enabled: isDashboardFeatureEnabled("cadKernel"),
    },
    {
      id: "backend",

      label: "Backend API",

      enabled: isDashboardFeatureEnabled("backendApi"),
    },
    {
      id: "projects",

      label: "Project management",

      enabled: isDashboardFeatureEnabled("projectManagement"),
    },
    {
      id: "manufacturing",

      label: "Manufacturing validation",

      enabled: isDashboardFeatureEnabled("manufacturingValidation"),
    },
    {
      id: "export",

      label: "CAD export",

      enabled: isDashboardFeatureEnabled("cadExport"),
    },
  ];

  return (
    <Box
      component="section"
      aria-label="Feature availability"
      sx={styles.section}
    >
      <SectionHeader
        title="Feature availability"
        subtitle="Current development configuration"
      />

      <Paper
        elevation={0}
        sx={{
          ...styles.card,

          p: 2,
        }}
      >
        <Stack spacing={1.5} divider={<Divider />}>
          {capabilities.map((capability) => (
            <Stack
              key={capability.id}
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              gap={1}
            >
              <Typography variant="body2">{capability.label}</Typography>

              <Chip
                size="small"
                variant="outlined"
                color={capability.enabled ? "success" : "default"}
                label={capability.enabled ? "Enabled" : "Pending"}
              />
            </Stack>
          ))}

          <Alert severity="info" variant="outlined" icon={<InfoOutlinedIcon />}>
            Enabled features are configuration flags, not verified runtime
            capabilities.
          </Alert>
        </Stack>
      </Paper>
    </Box>
  );
});

/* =========================================================
 * 31. Project details field
 * ======================================================= */

export const DashboardProjectDetailsField = memo(
  function DashboardProjectDetailsField({
    label,

    value,
  }) {
    return (
      <Box
        sx={{
          minWidth: 0,

          p: 1.5,

          border: "1px solid",

          borderColor: "divider",

          borderRadius: 2,
        }}
      >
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
          {value ?? "—"}
        </Typography>
      </Box>
    );
  },
);

/* =========================================================
 * 32. Read-only project details dialog
 *
 * Uses the previously delivered ResponsiveDialog.
 *
 * No edit form, mutation or unsaved-change confirmation
 * is necessary for a read-only sample project.
 * ======================================================= */

export const DashboardProjectDetailsDialog = memo(
  function DashboardProjectDetailsDialog({
    project,

    onClose,
  }) {
    return (
      <ResponsiveDialog
        open={Boolean(project)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            onClose();
          }
        }}
        type="view"
        title={project?.name ?? "Project details"}
        subtitle="Read-only demonstration project"
        maxWidth="sm"
        fullWidth
        fullScreenOnMobile
        showSubmitButton={false}
        showCancelButton
        cancelLabel="Close"
        protectUnsavedChanges={false}
        trackFormChanges={false}
        submitOnEnter={false}
      >
        {project && (
          <Stack spacing={2.5}>
            <Alert severity="info" variant="outlined">
              This project is a demonstration record. No CAD geometry or saved
              project file is available.
            </Alert>

            <Paper
              elevation={0}
              variant="outlined"
              sx={{
                display: "grid",

                placeItems: "center",

                minHeight: 180,

                borderRadius: 2,

                backgroundColor: "action.hover",
              }}
            >
              <JewelleryIllustration category={project.category} size={140} />
            </Paper>

            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              gap={1}
            >
              <StatusChip
                status={project.status}
                domain="project"
                label={getDashboardStatusLabel(project.status)}
                animate={false}
              />

              <Chip size="small" label="Sample project" variant="outlined" />
            </Stack>

            <Typography variant="body2" color="text.secondary">
              {project.description}
            </Typography>

            <Box
              component="dl"
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "minmax(0, 1fr)",

                  sm: "repeat(2, minmax(0, 1fr))",
                },

                gap: 1.5,

                m: 0,
              }}
            >
              <DashboardProjectDetailsField
                label="Project ID"
                value={project.id}
              />

              <DashboardProjectDetailsField
                label="Category"
                value={getDashboardCategoryLabel(project.category)}
              />

              <DashboardProjectDetailsField
                label="Material"
                value={project.material}
              />

              <DashboardProjectDetailsField
                label="Gemstone"
                value={project.gemstone}
              />

              <DashboardProjectDetailsField
                label="Revision"
                value={`R${project.revision}`}
              />

              <DashboardProjectDetailsField
                label="Data source"
                value="Demonstration fixture"
              />

              <DashboardProjectDetailsField
                label="Created"
                value={formatDashboardDate(project.createdAt)}
              />

              <DashboardProjectDetailsField
                label="Last updated"
                value={formatDashboardDate(project.updatedAt)}
              />
            </Box>
          </Stack>
        )}
      </ResponsiveDialog>
    );
  },
);

/* =========================================================
 * 33. Main Dashboard component
 * ======================================================= */

export const Dashboard = memo(function Dashboard() {
  const {
    theme,

    tokens,

    reducedMotion,
  } = useDashboardTheme();

  const controller = useDashboardController();

  const styles = useMemo(
    () => createDashboardStyles(theme, tokens, reducedMotion),

    [theme, tokens, reducedMotion],
  );

  const headerActions = useMemo(
    () => [
      {
        id: "refresh-dashboard",

        label: "Refresh",

        variant: "outlined",

        color: "primary",

        startIcon: <RefreshRoundedIcon />,

        onClick: controller.refresh,
      },
    ],

    [controller.refresh],
  );

  return (
    <Box
      id="jewelcad-dashboard"
      data-testid="jewelcad-dashboard"
      data-dashboard-version={DASHBOARD_VERSION}
      data-dashboard-mode={controller.dataMode}
      sx={styles.root}
    >
      <PageHeader
        title="Dashboard"
        subtitle="Jewellery design and project workspace"
        secondaryActions={headerActions}
        showBreadcrumbs={false}
      />

      <DashboardDataNotice dataMode={controller.dataMode} />

      <DashboardWelcome controller={controller} styles={styles} />

      <DashboardStatistics
        statistics={controller.statistics}
        dataMode={controller.dataMode}
        styles={styles}
      />

      <DashboardQuickActions controller={controller} styles={styles} />

      <DashboardCategories controller={controller} styles={styles} />

      <DashboardRecentProjects controller={controller} styles={styles} />

      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",

            lg: "minmax(0, 1.3fr) minmax(0, 1fr)",
          },

          alignItems: "start",

          gap: 2.5,
        }}
      >
        <DashboardRecentActivity controller={controller} styles={styles} />

        <DashboardCapabilities styles={styles} />
      </Box>

      <DashboardProjectDetailsDialog
        project={controller.selectedProject}
        onClose={controller.closeProject}
      />

      <Typography
        variant="caption"
        color="text.secondary"
        textAlign="center"
        sx={{
          py: 1,
        }}
      >
        {appConfig.name ?? "JewelCAD Studio"}
        {" · "}
        Dashboard UI v{DASHBOARD_VERSION}
      </Typography>
    </Box>
  );
});

Dashboard.displayName = "JewelCADDashboard";

/* =========================================================
 * 34. Dashboard configuration validation
 * ======================================================= */

export function validateDashboardConfiguration() {
  const errors = [];

  const projectIds = new Set();

  const validCategories = new Set(
    DASHBOARD_CATEGORIES.map((category) => category.id),
  );

  const validStatuses = new Set(
    DASHBOARD_STATUS_OPTIONS.filter((option) => option.value !== "all").map(
      (option) => option.value,
    ),
  );

  DASHBOARD_MOCK_PROJECTS.forEach((project) => {
    if (!project.id || projectIds.has(project.id)) {
      errors.push({
        code: "INVALID_PROJECT_ID",

        projectId: project.id,
      });
    }

    projectIds.add(project.id);

    if (!validCategories.has(project.category)) {
      errors.push({
        code: "INVALID_PROJECT_CATEGORY",

        projectId: project.id,
      });
    }

    if (!validStatuses.has(project.status)) {
      errors.push({
        code: "INVALID_PROJECT_STATUS",

        projectId: project.id,
      });
    }

    if (project.isMock !== true) {
      errors.push({
        code: "MISSING_MOCK_INDICATOR",

        projectId: project.id,
      });
    }

    if (!Number.isFinite(new Date(project.updatedAt).getTime())) {
      errors.push({
        code: "INVALID_PROJECT_DATE",

        projectId: project.id,
      });
    }
  });

  DASHBOARD_MOCK_ACTIVITY.forEach((activity) => {
    if (!projectIds.has(activity.projectId)) {
      errors.push({
        code: "UNKNOWN_ACTIVITY_PROJECT",

        activityId: activity.id,
      });
    }
  });

  return {
    valid: errors.length === 0,

    errors,
  };
}

/* =========================================================
 * 35. Dashboard diagnostics
 * ======================================================= */

export function getDashboardDiagnostics() {
  const dataMode = getDashboardDataMode();

  const projects = getDashboardProjects(dataMode);

  return {
    version: DASHBOARD_VERSION,

    dataMode,

    configuration: validateDashboardConfiguration(),

    statistics: calculateDashboardStatistics(projects),

    registeredPaths: [...DASHBOARD_REGISTERED_PATHS],

    quickActions: DASHBOARD_QUICK_ACTIONS.map((action) => ({
      id: action.id,

      ...resolveDashboardActionAvailability(action),
    })),

    capabilities: {
      responsiveDashboard: true,

      projectGridView: true,

      projectListView: true,

      projectSearch: true,

      categoryFiltering: true,

      statusFiltering: true,

      projectSorting: true,

      readOnlyProjectDetails: true,

      demonstrationActivity: true,

      centralizedThemeConsumption: true,

      workspaceThemeMetadata: true,

      schematicIllustrations: true,

      realCadRendering: false,

      liveBackendIntegration: false,

      persistentProjectMutations: false,

      manufacturingCertification: false,

      centralizedActionMenuIntegration: false,

      centralizedFilterBarIntegration: false,

      notificationHookIntegration: false,

      destructiveConfirmationIntegration: false,

      additionalDependencies: false,
    },

    verification: {
      originalDashboardPreservationVerified: false,

      componentContractsVerifiedLocally: false,

      workspaceTokenContractVerified: false,

      productionBuildVerified: false,

      runtimeVerified: false,

      accessibilityVerified: false,

      rtlVerified: false,

      automatedTestingDeferred: true,
    },
  };
}

/* =========================================================
 * 36. Dashboard service
 * ======================================================= */

export const dashboardService = Object.freeze({
  version: DASHBOARD_VERSION,

  defaults: DASHBOARD_DEFAULTS,

  categories: DASHBOARD_CATEGORIES,

  quickActions: DASHBOARD_QUICK_ACTIONS,

  viewModes: DASHBOARD_VIEW_MODES,

  dataModes: DASHBOARD_DATA_MODES,

  getDataMode: getDashboardDataMode,

  getProjects: getDashboardProjects,

  getActivity: getDashboardActivity,

  getCategory: getDashboardCategory,

  getCategoryLabel: getDashboardCategoryLabel,

  getStatusLabel: getDashboardStatusLabel,

  filterProjects: filterDashboardProjects,

  sortProjects: sortDashboardProjects,

  calculateStatistics: calculateDashboardStatistics,

  calculateCategoryCounts: calculateDashboardCategoryCounts,

  resolveActionAvailability: resolveDashboardActionAvailability,

  validateConfiguration: validateDashboardConfiguration,

  getDiagnostics: getDashboardDiagnostics,
});

/* =========================================================
 * 37. Default export
 * ======================================================= */

export default Dashboard;

/* =========================================================
 * 38. Implementation decisions and blockers
 *
 * 1. Original Dashboard.jsx source was unavailable.
 *    Exact preservation of existing business logic and
 *    named exports cannot be guaranteed.
 *
 * 2. This dashboard uses fixed, read-only mock records
 *    when appConfig.features.mockData is enabled.
 *
 * 3. No mock records are displayed when mockData is false.
 *
 * 4. Live backend data integration belongs to later phases.
 *
 * 5. Only the currently known dashboard route is allowed.
 *    Other routes remain unavailable even if their feature
 *    flags are enabled.
 *
 * 6. Dashboard route definitions are not imported from
 *    AppRoutes.jsx to avoid a potential dependency cycle.
 *
 * 7. ActionMenu and FilterBar public contracts were not
 *    available. Local Material UI adapters are used
 *    temporarily instead of guessed component props.
 *
 * 8. NotificationProvider is inherited from AppProviders
 *    if Step 48 is correctly installed.
 *
 * 9. Notification hooks are not invoked because their
 *    exact contracts remain unverified. No duplicate
 *    notification provider or queue is created.
 *
 * 10. ConfirmDialog is not mounted because all destructive
 *     project actions are unavailable in this phase.
 *
 * 11. LoadingSkeleton and ErrorState branches are provided
 *     for future data integration. The synchronous demo
 *     controller does not simulate network loading/errors.
 *
 * 12. Workspace tokens are consumed through theme metadata.
 *     Actual local theme metadata requires verification.
 *
 * 13. SVG jewellery previews are decorative illustrations,
 *     not exact CAD models, meshes or manufacturing files.
 *
 * 14. Approved mock statuses do not represent actual
 *     manufacturing approval.
 *
 * 15. No backend, database, Redux slice, localStorage,
 *     routing or existing component files are modified.
 *
 * 16. Full RTL rendering depends on the existing
 *     centralized Material UI RTL configuration.
 *
 * 17. Reduced motion is respected for dashboard styling.
 *     Reusable component animation behavior depends on
 *     their actual local implementations.
 *
 * 18. All local import, export, build, runtime and
 *     accessibility verification remains pending.
 *
 * 19. No additional dependencies.
 *
 * 20. All test and spec files remain deferred.
 * ======================================================= */

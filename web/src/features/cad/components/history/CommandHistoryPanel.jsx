/**
 * JewelCAD Studio
 *
 * Phase 5 — Basic CAD Tools
 * Step 5.6.6 — Command History Panel
 *
 * Read-only, preview-only Material UI presentation.
 *
 * No command execution, history recording, undo, redo,
 * transaction execution, workspace mutation, geometry
 * generation, worker execution or project persistence.
 */

import {
  memo,
  useState,
  useMemo,
  useEffect,
  useCallback,
  useId,
} from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  SvgIcon,
  useTheme,
} from "@mui/material";

import { alpha } from "@mui/material/styles";

import {
  BASIC_TOOLS_HISTORY_CONFIG,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import {
  useCommandHistory,
  COMMAND_HISTORY_HOOK_VERSION,
  COMMAND_HISTORY_HOOK_MODE,
  COMMAND_HISTORY_HOOK_STATUS,
  COMMAND_HISTORY_HOOK_FILTER,
  COMMAND_HISTORY_HOOK_LIMITS,
  isCommandHistoryHookExecutionEnabled,
  isCommandHistoryHookMutationEnabled,
} from "../../hooks/useCommandHistory.js";

/* =========================================================
 * 01. MODULE METADATA
 * ======================================================= */

export const COMMAND_HISTORY_PANEL_VERSION = "1.0.0";

export const COMMAND_HISTORY_PANEL_PHASE = "5.6.6";

export const COMMAND_HISTORY_PANEL_MODE = "read-only-preview";

export const COMMAND_HISTORY_PANEL_EXECUTION_ENABLED = false;

export const COMMAND_HISTORY_PANEL_MUTATION_ENABLED = false;

export const COMMAND_HISTORY_PANEL_PERSISTENCE_ENABLED = false;

/* =========================================================
 * 02. CONSTANTS
 * ======================================================= */

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_OBJECT = Object.freeze({});

export const COMMAND_HISTORY_PANEL_LIMITS = Object.freeze({
  maximumEntries: COMMAND_HISTORY_HOOK_LIMITS.maximumEntries,

  maximumVisibleEntries: COMMAND_HISTORY_HOOK_LIMITS.maximumVisibleEntries,

  maximumSearchLength: COMMAND_HISTORY_HOOK_LIMITS.maximumSearchLength,

  maximumExpandedTransactions: 1,

  maximumTransactionCommands:
    BASIC_TOOLS_HISTORY_CONFIG.maximumTransactionEntries,

  defaultPageSize: 5,

  minimumPageSize: 1,

  maximumPageSize: 20,

  defaultDebounceMs: 250,

  maximumDebounceMs: 1000,

  maximumLabelLength: 128,

  maximumDescriptionLength: 512,
});

export const COMMAND_HISTORY_PANEL_DEFAULTS = Object.freeze({
  enabled: true,

  busy: false,

  compact: false,

  showStatistics: true,

  showCapacity: true,

  showRevisions: true,

  showTimestamps: true,

  showDiagnostics: true,

  pageSize: COMMAND_HISTORY_PANEL_LIMITS.defaultPageSize,

  debounceMs: COMMAND_HISTORY_PANEL_LIMITS.defaultDebounceMs,

  title: "Command History",
});

export const COMMAND_HISTORY_PANEL_RESTRICTIONS = Object.freeze({
  historyRecording: false,
  historyMutation: false,
  cursorMutation: false,
  undoExecution: false,
  redoExecution: false,
  commandExecution: false,
  commandRegistration: false,
  transactionExecution: false,
  transactionCommit: false,
  transactionRollback: false,
  proposalApplication: false,
  workspaceMutation: false,
  zustandMutation: false,
  geometryGeneration: false,
  exactCadModeling: false,
  geometryWorkerExecution: false,
  openCascadeExecution: false,
  geometryExport: false,
  manufacturingValidation: false,
  constraintSolving: false,
  snappingExecution: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
});

export const COMMAND_HISTORY_PANEL_DIRECTION = Object.freeze({
  ALL: "all",
  PAST: "past",
  FUTURE: "future",
});

/* =========================================================
 * 03. PURE PRESENTATION UTILITIES
 * ======================================================= */

function isBoundedInteger(value, minimum, maximum) {
  return Number.isSafeInteger(value) && value >= minimum && value <= maximum;
}

function safeBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

function safeText(value, fallback = "", maximumLength = 128) {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalized = Array.from(value, (character) => {
    const codePoint = character.codePointAt(0);

    return codePoint <= 0x1f || codePoint === 0x7f
      ? " "
      : character;
  }).join("").trim();

  return normalized.length > 0 ? normalized.slice(0, maximumLength) : fallback;
}

function safeCount(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

function safeRevision(value) {
  return Number.isSafeInteger(value) && value >= 0 ? String(value) : "—";
}

export function normalizeCommandHistoryPanelSearch(value) {
  return typeof value === "string"
    ? value.slice(0, COMMAND_HISTORY_PANEL_LIMITS.maximumSearchLength)
    : "";
}

export function normalizeCommandHistoryPanelOptions(options = EMPTY_OBJECT) {
  const source =
    options && typeof options === "object" && !Array.isArray(options)
      ? options
      : EMPTY_OBJECT;

  const defaults = COMMAND_HISTORY_PANEL_DEFAULTS;

  return Object.freeze({
    enabled: safeBoolean(source.enabled, defaults.enabled),

    busy: safeBoolean(source.busy, defaults.busy),

    compact: safeBoolean(source.compact, defaults.compact),

    showStatistics: safeBoolean(source.showStatistics, defaults.showStatistics),

    showCapacity: safeBoolean(source.showCapacity, defaults.showCapacity),

    showRevisions: safeBoolean(source.showRevisions, defaults.showRevisions),

    showTimestamps: safeBoolean(source.showTimestamps, defaults.showTimestamps),

    showDiagnostics: safeBoolean(
      source.showDiagnostics,
      defaults.showDiagnostics,
    ),

    pageSize: isBoundedInteger(
      source.pageSize,
      COMMAND_HISTORY_PANEL_LIMITS.minimumPageSize,
      COMMAND_HISTORY_PANEL_LIMITS.maximumPageSize,
    )
      ? source.pageSize
      : defaults.pageSize,

    debounceMs: isBoundedInteger(
      source.debounceMs,
      0,
      COMMAND_HISTORY_PANEL_LIMITS.maximumDebounceMs,
    )
      ? source.debounceMs
      : defaults.debounceMs,

    title: safeText(source.title, defaults.title, 80),
  });
}

/* =========================================================
 * 04. COMMAND LABELS AND ICON CONTRACTS
 * ======================================================= */

export const COMMAND_HISTORY_PANEL_COMMANDS = Object.freeze({
  "sketch.line": ["Line", "line"],
  "sketch.polyline": ["Polyline", "polyline"],
  "sketch.circle": ["Circle", "circle"],
  "sketch.arc": ["Arc", "arc"],
  "sketch.ellipse": ["Ellipse", "ellipse"],
  "sketch.spline": ["Spline", "spline"],
  "sketch.construction": ["Construction", "line"],
  "sketch.trim": ["Trim", "delete"],
  "sketch.offset": ["Offset", "copy"],

  "transform.move": ["Move", "move"],
  "transform.rotate": ["Rotate", "rotate"],
  "transform.scale": ["Scale", "scale"],
  "transform.mirror": ["Mirror", "mirror"],

  "object.create": ["Create Object", "add"],
  "object.duplicate": ["Duplicate", "copy"],
  "object.delete": ["Delete", "delete"],
  "object.rename": ["Rename", "edit"],
  "object.visibility": ["Visibility", "visibility"],
  "object.lock": ["Lock / Unlock", "lock"],
  "object.locking": ["Lock / Unlock", "lock"],

  "array.rectangular": ["Rectangular Array", "grid"],
  "array.polar": ["Polar Array", "rotate"],

  "constraint.add": ["Add Constraint", "lock"],
  "constraint.remove": ["Remove Constraint", "delete"],

  "workspace.reset": ["Workspace Reset", "rotate"],

  "history.undo": ["Undo", "undo"],
  "history.redo": ["Redo", "redo"],

  "transaction.batch": ["Transaction", "layers"],
});

export function getCommandHistoryPanelCommandInfo(commandType) {
  const supported =
    typeof commandType === "string" &&
    Object.prototype.hasOwnProperty.call(
      COMMAND_HISTORY_PANEL_COMMANDS,
      commandType,
    );

  if (!supported) {
    return Object.freeze({
      label: "Unknown Command",
      icon: "unknown",
      recognized: false,
      executionEnabled: false,
    });
  }

  const [label, icon] = COMMAND_HISTORY_PANEL_COMMANDS[commandType];

  return Object.freeze({
    label,
    icon,
    recognized: true,
    executionEnabled: false,
  });
}

/* =========================================================
 * 05. TIMESTAMP AND CAPACITY FORMATTING
 * ======================================================= */

export function formatCommandHistoryPanelTimestamp(timestampMs) {
  if (
    !Number.isSafeInteger(timestampMs) ||
    timestampMs < 0 ||
    timestampMs > 8640000000000000
  ) {
    return "Timestamp unavailable";
  }

  try {
    return new Date(timestampMs)
      .toISOString()
      .replace("T", " ")
      .replace(/\.\d{3}Z$/, " UTC");
  } catch {
    return "Timestamp unavailable";
  }
}

export function formatCommandHistoryPanelBytes(value) {
  if (!Number.isSafeInteger(value) || value < 0) {
    return "—";
  }

  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(2)} KB`;
  }

  return `${(value / (1024 * 1024)).toFixed(2)} MB`;
}

export function calculateCommandHistoryPanelPercentage(value, maximum) {
  if (
    !Number.isFinite(value) ||
    !Number.isFinite(maximum) ||
    value < 0 ||
    maximum <= 0
  ) {
    return 0;
  }

  return Math.min(100, Math.max(0, (value / maximum) * 100));
}

/* =========================================================
 * 06. BOUNDED PAGINATION
 * ======================================================= */

export function createCommandHistoryPanelPage(
  entries,
  requestedPage = 0,
  requestedPageSize = COMMAND_HISTORY_PANEL_LIMITS.defaultPageSize,
) {
  const safeEntries = Array.isArray(entries)
    ? entries.slice(0, COMMAND_HISTORY_PANEL_LIMITS.maximumEntries)
    : EMPTY_ARRAY;

  const pageSize = isBoundedInteger(
    requestedPageSize,
    COMMAND_HISTORY_PANEL_LIMITS.minimumPageSize,
    COMMAND_HISTORY_PANEL_LIMITS.maximumPageSize,
  )
    ? requestedPageSize
    : COMMAND_HISTORY_PANEL_LIMITS.defaultPageSize;

  const totalEntries = safeEntries.length;

  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));

  const page = Number.isSafeInteger(requestedPage)
    ? Math.min(totalPages - 1, Math.max(0, requestedPage))
    : 0;

  const startIndex = page * pageSize;

  return Object.freeze({
    page,

    pageSize,

    totalPages,

    totalEntries,

    startIndex,

    endIndex: Math.min(totalEntries, startIndex + pageSize),

    entries: Object.freeze(
      safeEntries.slice(startIndex, startIndex + pageSize),
    ),

    hasPrevious: page > 0,

    hasNext: page + 1 < totalPages,

    truncated: Array.isArray(entries) && entries.length > safeEntries.length,
  });
}

/* =========================================================
 * 07. HISTORY STATUS PRESENTATION
 * ======================================================= */

export function getCommandHistoryPanelStatus(model) {
  switch (model?.status) {
    case COMMAND_HISTORY_HOOK_STATUS.READY:
      return Object.freeze({
        label: "Preview ready",
        severity: "info",
        message: "Validated read-only history is available.",
      });

    case COMMAND_HISTORY_HOOK_STATUS.BUSY:
      return Object.freeze({
        label: "Busy",
        severity: "info",
        message:
          "An external operation is in progress. History execution remains disabled.",
      });

    case COMMAND_HISTORY_HOOK_STATUS.STALE:
      return Object.freeze({
        label: "Stale snapshot",
        severity: "warning",
        message:
          "History and workspace revisions do not match. Supply refreshed snapshots.",
      });

    case COMMAND_HISTORY_HOOK_STATUS.INVALID:
      return Object.freeze({
        label: "Invalid history",
        severity: "error",
        message:
          "The supplied history or workspace snapshot failed validation.",
      });

    case COMMAND_HISTORY_HOOK_STATUS.DISABLED:
      return Object.freeze({
        label: "Disabled",
        severity: "info",
        message: "Command history presentation is disabled.",
      });

    case COMMAND_HISTORY_HOOK_STATUS.EMPTY:
      return Object.freeze({
        label: "Empty",
        severity: "info",
        message: "No command history entries are available.",
      });

    default:
      return Object.freeze({
        label: "Unavailable",
        severity: "warning",
        message: "A supported history presentation state is unavailable.",
      });
  }
}

export function createCommandHistoryPanelAnnouncement(model, visibleCount = 0) {
  const status = getCommandHistoryPanelStatus(model);

  if (!model?.valid) {
    return `${status.label}. ${status.message}`;
  }

  return [
    status.label,

    `${safeCount(visibleCount)} visible entries`,

    `${safeCount(model.statistics?.pastCount)} past entries`,

    `${safeCount(model.statistics?.futureCount)} future entries`,

    "Undo and redo execution disabled",
  ].join(". ");
}

/* =========================================================
 * 08. CENTRALIZED THEME STYLES
 * ======================================================= */

export function createCommandHistoryPanelStyles(theme, compact = false) {
  const dark = theme.palette.mode === "dark";

  return {
    root: {
      width: "100%",
      minWidth: 0,
      maxWidth: "100%",
      boxSizing: "border-box",

      display: "flex",
      flexDirection: "column",

      gap: theme.spacing(compact ? 1 : 1.5),

      p: {
        xs: 1,
        sm: compact ? 1 : 1.5,
      },

      bgcolor: theme.palette.background.paper,

      color: theme.palette.text.primary,

      border: "1px solid",
      borderColor: theme.palette.divider,

      borderRadius: 2,

      overflow: "visible",
    },

    statisticGrid: {
      display: "grid",

      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",

      gap: 1,

      minWidth: 0,
    },

    statisticCard: {
      minWidth: 0,

      p: compact ? 0.75 : 1,

      border: "1px solid",
      borderColor: theme.palette.divider,

      borderRadius: 1.5,

      bgcolor: alpha(theme.palette.primary.main, dark ? 0.06 : 0.025),
    },

    entry: {
      minWidth: 0,

      p: compact ? 0.75 : 1.25,

      border: "1px solid",
      borderColor: theme.palette.divider,

      borderRadius: 1.5,

      bgcolor: theme.palette.background.paper,
    },

    candidateEntry: {
      borderColor: theme.palette.primary.main,

      bgcolor: alpha(theme.palette.primary.main, dark ? 0.09 : 0.045),
    },

    futureEntry: {
      borderStyle: "dashed",
    },

    iconContainer: {
      width: compact ? 30 : 36,
      height: compact ? 30 : 36,

      flexShrink: 0,

      display: "grid",
      placeItems: "center",

      borderRadius: 1.5,

      color: theme.palette.primary.main,

      bgcolor: alpha(theme.palette.primary.main, dark ? 0.15 : 0.08),
    },

    wrappingText: {
      minWidth: 0,
      overflowWrap: "anywhere",
      wordBreak: "break-word",
    },

    transactionGroup: {
      mt: 1,
      p: 1,

      borderRadius: 1,

      bgcolor: theme.palette.action.hover,
    },

    cursor: {
      display: "flex",
      alignItems: "center",

      gap: 1,

      py: 0.5,

      color: theme.palette.primary.main,
    },

    visuallyHidden: {
      position: "absolute",

      width: 1,
      height: 1,

      p: 0,
      m: "-1px",

      overflow: "hidden",

      clip: "rect(0, 0, 0, 0)",

      whiteSpace: "nowrap",

      border: 0,
    },
  };
}

/* =========================================================
 * 09. LOCAL SVG ICONS
 *
 * Avoids requiring @mui/icons-material.
 * ======================================================= */

const ICON_PATHS = Object.freeze({
  history: "M3 12a9 9 0 1 1 2.6 6.4M3 4v8h8M12 7v5l3 2",

  move: "M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3",

  rotate: "M20 7v5h-5M20 12a8 8 0 1 0-2 5.3",

  scale: "M4 20V4h16v16H4M9 15l7-7M11 8h5v5",

  mirror: "M12 3v18M9 5 3 12l6 7V5M15 5l6 7-6 7V5",

  copy: "M8 8h12v12H8zM16 8V4H4v12h4",

  delete: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7",

  edit: "M4 20h4L20 8l-4-4L4 16v4M13 7l4 4",

  visibility:
    "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",

  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",

  grid: "M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18",

  layers: "m12 3 9 5-9 5-9-5 9-5M3 12l9 5 9-5M3 16l9 5 9-5",

  undo: "M9 4 3 10l6 6M3 10h11a6 6 0 0 1 6 6v3",

  redo: "m15 4 6 6-6 6M21 10H10a6 6 0 0 0-6 6v3",

  line: "M4 20 20 4M3 20h2M19 4h2",

  polyline: "M3 19 8 5l7 11 6-11",

  circle: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",

  arc: "M3 18a9 9 0 0 1 18 0",

  ellipse: "M22 12a10 6 0 1 1-20 0 10 6 0 0 1 20 0",

  spline: "M3 18C8 18 5 4 12 6s4 12 9 9",

  add: "M12 4v16M4 12h16",

  down: "m6 9 6 6 6-6",

  up: "m6 15 6-6 6 6",

  previous: "m15 6-6 6 6 6",

  next: "m9 6 6 6-6 6",

  search: "M15 10a5 5 0 1 1-10 0 5 5 0 0 1 10 0m-1 4 6 6",

  clear: "m6 6 12 12M18 6 6 18",

  unknown: "M9 8a3 3 0 1 1 4 3c-1 1-1 2-1 3M12 18h.01",
});

const HistoryIcon = memo(function HistoryIcon({
  name = "unknown",
  fontSize = "small",
  sx,
}) {
  const path = Object.prototype.hasOwnProperty.call(ICON_PATHS, name)
    ? ICON_PATHS[name]
    : ICON_PATHS.unknown;

  return (
    <SvgIcon fontSize={fontSize} sx={sx} aria-hidden="true" viewBox="0 0 24 24">
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
});

/* =========================================================
 * 10. DEBOUNCED PRESENTATION SEARCH
 * ======================================================= */

function useDebouncedHistorySearch(value, delay) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debounced;
}

/* =========================================================
 * 11. STATISTICS COMPONENT
 * ======================================================= */

const HistoryStatisticCard = memo(function HistoryStatisticCard({
  label,
  value,
  styles,
}) {
  return (
    <Box sx={styles.statisticCard}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={styles.wrappingText}
      >
        {label}
      </Typography>

      <Typography
        variant="h6"
        fontWeight={700}
        sx={{
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {safeCount(value)}
      </Typography>
    </Box>
  );
});

const HistoryStatistics = memo(function HistoryStatistics({
  statistics,
  styles,
}) {
  return (
    <Box sx={styles.statisticGrid}>
      <HistoryStatisticCard
        label="Total entries"
        value={statistics?.totalEntries}
        styles={styles}
      />

      <HistoryStatisticCard
        label="Past"
        value={statistics?.pastCount}
        styles={styles}
      />

      <HistoryStatisticCard
        label="Future"
        value={statistics?.futureCount}
        styles={styles}
      />
    </Box>
  );
});

/* =========================================================
 * 12. DISABLED UNDO AND REDO CONTROLS
 * ======================================================= */

const DisabledHistoryControls = memo(function DisabledHistoryControls({
  undoCandidate,
  redoCandidate,
}) {
  const undoDescription = undoCandidate
    ? `Preview candidate: ${safeText(
        undoCandidate.label,
        "Previous command",
      )}. Execution disabled.`
    : "No undo candidate available.";

  const redoDescription = redoCandidate
    ? `Preview candidate: ${safeText(
        redoCandidate.label,
        "Next command",
      )}. Execution disabled.`
    : "No redo candidate available.";

  return (
    <Stack direction="row" spacing={1}>
      <Tooltip title={undoDescription}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Button
            fullWidth
            disabled
            size="small"
            variant="outlined"
            startIcon={<HistoryIcon name="undo" />}
            aria-label="Undo disabled"
          >
            Undo
          </Button>
        </Box>
      </Tooltip>

      <Tooltip title={redoDescription}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Button
            fullWidth
            disabled
            size="small"
            variant="outlined"
            startIcon={<HistoryIcon name="redo" />}
            aria-label="Redo disabled"
          >
            Redo
          </Button>
        </Box>
      </Tooltip>
    </Stack>
  );
});

/* =========================================================
 * 13. SEARCH AND FILTER COMPONENT
 * ======================================================= */

const HistoryFilters = memo(function HistoryFilters({
  search,
  filter,
  direction,
  disabled,
  onSearchChange,
  onClearSearch,
  onFilterChange,
  onDirectionChange,
}) {
  return (
    <Stack spacing={1}>
      <Stack direction="row" spacing={0.5} alignItems="center">
        <HistoryIcon name="search" />

        <TextField
          fullWidth
          size="small"
          value={search}
          disabled={disabled}
          onChange={onSearchChange}
          placeholder="Search history..."
          inputProps={{
            maxLength: COMMAND_HISTORY_PANEL_LIMITS.maximumSearchLength,

            "aria-label": "Search command history",
          }}
        />

        {search.length > 0 && (
          <IconButton
            size="small"
            disabled={disabled}
            onClick={onClearSearch}
            aria-label="Clear history search"
          >
            <HistoryIcon name="clear" />
          </IconButton>
        )}
      </Stack>

      <ToggleButtonGroup
        fullWidth
        exclusive
        size="small"
        value={filter}
        disabled={disabled}
        onChange={onFilterChange}
        aria-label="History entry type"
        sx={{
          "& .MuiToggleButton-root": {
            minWidth: 0,
            textTransform: "none",
            fontSize: "0.75rem",
            overflowWrap: "anywhere",
          },
        }}
      >
        <ToggleButton value="all">All</ToggleButton>

        <ToggleButton value="command">Commands</ToggleButton>

        <ToggleButton value="transaction">Transactions</ToggleButton>
      </ToggleButtonGroup>

      <ToggleButtonGroup
        fullWidth
        exclusive
        size="small"
        value={direction}
        disabled={disabled}
        onChange={onDirectionChange}
        aria-label="History direction"
        sx={{
          "& .MuiToggleButton-root": {
            minWidth: 0,
            textTransform: "none",
            fontSize: "0.75rem",
          },
        }}
      >
        <ToggleButton value="all">All history</ToggleButton>

        <ToggleButton value="past">Past</ToggleButton>

        <ToggleButton value="future">Future</ToggleButton>
      </ToggleButtonGroup>
    </Stack>
  );
});

/* =========================================================
 * 14. ATOMIC TRANSACTION PRESENTATION
 * ======================================================= */

const TransactionCommandRow = memo(function TransactionCommandRow({
  command,
  styles,
  showRevisions,
}) {
  const info = getCommandHistoryPanelCommandInfo(command.commandType);

  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="flex-start"
      sx={{ minWidth: 0 }}
    >
      <HistoryIcon name={info.icon} />

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
        }}
      >
        <Typography variant="body2" fontWeight={500} sx={styles.wrappingText}>
          {info.label}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={styles.wrappingText}
        >
          {safeCount(command.affectedObjectCount)} affected objects
        </Typography>

        {showRevisions && (
          <Typography display="block" variant="caption" color="text.secondary">
            Revision {safeRevision(command.beforeRevision)}
            {" → "}
            {safeRevision(command.afterRevision)}
          </Typography>
        )}
      </Box>
    </Stack>
  );
});

const HistoryTransactionGroup = memo(function HistoryTransactionGroup({
  group,
  styles,
  showRevisions,
}) {
  const [requestedPage, setRequestedPage] = useState(0);

  const commands = Array.isArray(group?.commands)
    ? group.commands
    : EMPTY_ARRAY;

  const page = useMemo(
    () => createCommandHistoryPanelPage(commands, requestedPage, 5),
    [commands, requestedPage],
  );

  if (
    !group ||
    group.atomic !== true ||
    commands.length > COMMAND_HISTORY_PANEL_LIMITS.maximumTransactionCommands
  ) {
    return (
      <Alert severity="warning">Transaction details are unavailable.</Alert>
    );
  }

  return (
    <Box sx={styles.transactionGroup}>
      <Stack spacing={1}>
        <Typography variant="caption" fontWeight={700}>
          Atomic transaction · {commands.length} commands
        </Typography>

        {page.entries.map((command) => (
          <TransactionCommandRow
            key={command.commandId}
            command={command}
            styles={styles}
            showRevisions={showRevisions}
          />
        ))}

        {page.totalPages > 1 && (
          <HistoryPagination
            page={page}
            onPrevious={() => setRequestedPage(page.page - 1)}
            onNext={() => setRequestedPage(page.page + 1)}
            label="Transaction commands"
          />
        )}

        <Divider />

        <Typography variant="caption" color="text.secondary">
          Individual command execution and partial undo or redo are disabled.
        </Typography>
      </Stack>
    </Box>
  );
});

/* =========================================================
 * 15. HISTORY ENTRY CARD
 * ======================================================= */

const CommandHistoryEntryCard = memo(function CommandHistoryEntryCard({
  entry,
  styles,
  candidateType,
  expanded,
  expansionDisabled,
  onToggle,
  getTransactionGroup,
  showRevisions,
  showTimestamps,
}) {
  const detailsId = useId();

  const isTransaction = entry.type === "transaction";

  const commandType = entry.commandTypes?.[0];

  const info = isTransaction
    ? {
        label: "Atomic Transaction",
        icon: "layers",
      }
    : getCommandHistoryPanelCommandInfo(commandType);

  const group = useMemo(
    () => (expanded && isTransaction ? getTransactionGroup(entry.id) : null),
    [expanded, isTransaction, entry.id, getTransactionGroup],
  );

  const handleToggle = useCallback(
    () => onToggle(entry.id),
    [entry.id, onToggle],
  );

  const label = safeText(
    entry.label,
    info.label,
    COMMAND_HISTORY_PANEL_LIMITS.maximumLabelLength,
  );

  const description = safeText(
    entry.description,
    "",
    COMMAND_HISTORY_PANEL_LIMITS.maximumDescriptionLength,
  );

  return (
    <Box
      component="article"
      aria-label={label}
      sx={[
        styles.entry,

        entry.direction === "future" && styles.futureEntry,

        Boolean(candidateType) && styles.candidateEntry,
      ]}
    >
      <Stack direction="row" spacing={1} alignItems="flex-start">
        <Box sx={styles.iconContainer}>
          <HistoryIcon name={info.icon} />
        </Box>

        <Box
          sx={{
            flex: 1,
            minWidth: 0,
          }}
        >
          <Typography variant="body2" fontWeight={600} sx={styles.wrappingText}>
            {label}
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={styles.wrappingText}
          >
            {info.label}
            {" · "}
            {safeCount(entry.affectedObjectCount)} objects
          </Typography>

          {showRevisions && (
            <Typography
              display="block"
              variant="caption"
              color="text.secondary"
            >
              Revision {safeRevision(entry.beforeRevision)}
              {" → "}
              {safeRevision(entry.afterRevision)}
            </Typography>
          )}

          {showTimestamps && (
            <Typography
              display="block"
              variant="caption"
              color="text.secondary"
              sx={styles.wrappingText}
            >
              {formatCommandHistoryPanelTimestamp(entry.timestampMs)}
            </Typography>
          )}
        </Box>

        {isTransaction && (
          <IconButton
            size="small"
            onClick={handleToggle}
            disabled={expansionDisabled}
            aria-expanded={expanded}
            aria-controls={detailsId}
            aria-label={
              expanded
                ? "Collapse transaction details"
                : "Expand transaction details"
            }
          >
            <HistoryIcon name={expanded ? "up" : "down"} />
          </IconButton>
        )}
      </Stack>

      {description && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            ...styles.wrappingText,
            display: "block",
            mt: 1,
          }}
        >
          {description}
        </Typography>
      )}

      {(candidateType || isTransaction) && (
        <Stack
          direction="row"
          useFlexGap
          flexWrap="wrap"
          spacing={0.5}
          sx={{ mt: 1 }}
        >
          {candidateType && (
            <Chip
              size="small"
              variant="outlined"
              color="primary"
              label={
                candidateType === "undo" ? "Undo candidate" : "Redo candidate"
              }
            />
          )}

          {isTransaction && (
            <Chip
              size="small"
              variant="outlined"
              label={`Atomic · ${safeCount(entry.commandCount)} commands`}
            />
          )}
        </Stack>
      )}

      {isTransaction && (
        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <Box id={detailsId}>
            <HistoryTransactionGroup
              group={group}
              styles={styles}
              showRevisions={showRevisions}
            />
          </Box>
        </Collapse>
      )}
    </Box>
  );
});

/* =========================================================
 * 16. HISTORY CURSOR
 * ======================================================= */

const HistoryCursor = memo(function HistoryCursor({
  cursor,
  workspaceRevision,
  styles,
}) {
  return (
    <Box sx={styles.cursor}>
      <Divider sx={{ flex: 1 }} />

      <Stack spacing={0} alignItems="center">
        <Typography variant="caption" fontWeight={700}>
          History cursor
        </Typography>

        <Typography variant="caption" color="text.secondary">
          Position {safeRevision(cursor?.index)}
          {" · Revision "}
          {safeRevision(workspaceRevision)}
        </Typography>
      </Stack>

      <Divider sx={{ flex: 1 }} />
    </Box>
  );
});

/* =========================================================
 * 17. PAGINATION COMPONENT
 * ======================================================= */

const HistoryPagination = memo(function HistoryPagination({
  page,
  onPrevious,
  onNext,
  label = "History entries",
}) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      spacing={0.5}
    >
      <IconButton
        size="small"
        disabled={!page.hasPrevious}
        onClick={onPrevious}
        aria-label={`Previous ${label} page`}
      >
        <HistoryIcon name="previous" />
      </IconButton>

      <Typography variant="caption" color="text.secondary" textAlign="center">
        {page.totalEntries === 0
          ? "0 entries"
          : `${page.startIndex + 1}–${page.endIndex} of ${page.totalEntries}`}
      </Typography>

      <IconButton
        size="small"
        disabled={!page.hasNext}
        onClick={onNext}
        aria-label={`Next ${label} page`}
      >
        <HistoryIcon name="next" />
      </IconButton>
    </Stack>
  );
});

/* =========================================================
 * 18. HISTORY COLLECTION
 * ======================================================= */

const HistoryCollection = memo(function HistoryCollection({
  direction,
  entries,
  styles,
  options,
  expandedEntryId,
  onToggleEntry,
  undoCandidateId,
  redoCandidateId,
  getTransactionGroup,
  busy,
}) {
  const [requestedPage, setRequestedPage] = useState(0);

  const page = useMemo(
    () =>
      createCommandHistoryPanelPage(entries, requestedPage, options.pageSize),
    [entries, requestedPage, options.pageSize],
  );

  const handlePrevious = useCallback(
    () => setRequestedPage(Math.max(0, page.page - 1)),
    [page.page],
  );

  const handleNext = useCallback(
    () => setRequestedPage(Math.min(page.totalPages - 1, page.page + 1)),
    [page.page, page.totalPages],
  );

  const title = direction === "past" ? "Past commands" : "Future commands";

  return (
    <Stack
      component="section"
      aria-label={title}
      spacing={1}
      sx={{ minWidth: 0 }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle2" fontWeight={700}>
          {title}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          {entries.length} entries
        </Typography>
      </Stack>

      {page.entries.length === 0 ? (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            py: 1,
            textAlign: "center",
          }}
        >
          No matching entries.
        </Typography>
      ) : (
        page.entries.map((entry) => (
          <CommandHistoryEntryCard
            key={entry.id}
            entry={entry}
            styles={styles}
            candidateType={
              entry.id === undoCandidateId
                ? "undo"
                : entry.id === redoCandidateId
                  ? "redo"
                  : null
            }
            expanded={expandedEntryId === entry.id}
            expansionDisabled={busy}
            onToggle={onToggleEntry}
            getTransactionGroup={getTransactionGroup}
            showRevisions={options.showRevisions}
            showTimestamps={options.showTimestamps}
          />
        ))
      )}

      {page.totalPages > 1 && (
        <HistoryPagination
          page={page}
          onPrevious={handlePrevious}
          onNext={handleNext}
          label={title}
        />
      )}
    </Stack>
  );
});

/* =========================================================
 * 19. CAPACITY PRESENTATION
 * ======================================================= */

const HistoryCapacity = memo(function HistoryCapacity({ capacity }) {
  if (!capacity?.valid) {
    return null;
  }

  const entryPercentage = calculateCommandHistoryPanelPercentage(
    capacity.totalEntries,
    capacity.maximumEntries,
  );

  const bytePercentage = calculateCommandHistoryPanelPercentage(
    capacity.byteLength,
    capacity.maximumHistoryBytes,
  );

  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2" fontWeight={600}>
        History capacity
      </Typography>

      <Stack direction="row" justifyContent="space-between" spacing={1}>
        <Typography variant="caption" color="text.secondary">
          Entries
        </Typography>

        <Typography variant="caption">
          {safeCount(capacity.totalEntries)}
          {" / "}
          {safeCount(capacity.maximumEntries)}
        </Typography>
      </Stack>

      <LinearProgress
        variant="determinate"
        value={entryPercentage}
        color={entryPercentage >= 90 ? "warning" : "primary"}
        aria-label="History entry capacity"
        sx={{
          height: 5,
          borderRadius: 2,
        }}
      />

      <Stack direction="row" justifyContent="space-between" spacing={1}>
        <Typography variant="caption" color="text.secondary">
          Data budget
        </Typography>

        <Typography variant="caption">
          {formatCommandHistoryPanelBytes(capacity.byteLength)}
          {" / "}
          {formatCommandHistoryPanelBytes(capacity.maximumHistoryBytes)}
        </Typography>
      </Stack>

      <LinearProgress
        variant="determinate"
        value={bytePercentage}
        color={bytePercentage >= 90 ? "warning" : "primary"}
        aria-label="History byte capacity"
        sx={{
          height: 5,
          borderRadius: 2,
        }}
      />

      {(entryPercentage >= 90 || bytePercentage >= 90) && (
        <Typography variant="caption" color="warning.main">
          History is approaching its configured capacity.
        </Typography>
      )}
    </Stack>
  );
});

/* =========================================================
 * 20. STATUS AND VALIDATION DIAGNOSTICS
 * ======================================================= */

const HistoryStatusMessage = memo(function HistoryStatusMessage({
  model,
  styles,
  showDiagnostics,
}) {
  const status = getCommandHistoryPanelStatus(model);

  const issues = Array.isArray(model?.issues)
    ? model.issues.slice(0, 5)
    : EMPTY_ARRAY;

  if (model.valid && !model.busy && !model.empty) {
    return null;
  }

  return (
    <Alert
      severity={status.severity}
      sx={{
        minWidth: 0,

        "& .MuiAlert-message": {
          minWidth: 0,
          overflowWrap: "anywhere",
        },
      }}
    >
      <Typography variant="body2" fontWeight={600}>
        {status.label}
      </Typography>

      <Typography variant="caption">{status.message}</Typography>

      {showDiagnostics &&
        issues.map((issue, index) => (
          <Typography
            key={`${index}-${issue.code}`}
            display="block"
            variant="caption"
            sx={{
              ...styles.wrappingText,
              mt: 0.5,
            }}
          >
            {safeText(issue.message, "Validation issue", 256)}
          </Typography>
        ))}

      {showDiagnostics && safeCount(model.issueCount) > issues.length && (
        <Typography display="block" variant="caption">
          Additional validation issues are available in the history diagnostics
          report.
        </Typography>
      )}
    </Alert>
  );
});

/* =========================================================
 * 21. REVISION INFORMATION
 * ======================================================= */

const HistoryRevisionInformation = memo(function HistoryRevisionInformation({
  model,
  styles,
}) {
  if (!model.valid) {
    return null;
  }

  return (
    <Stack spacing={0.25}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={styles.wrappingText}
      >
        Workspace: {safeText(model.workspaceId, "Unavailable")}
      </Typography>

      <Typography variant="caption" color="text.secondary">
        Workspace revision: {safeRevision(model.workspaceRevision)}
      </Typography>

      <Typography variant="caption" color="text.secondary">
        History revision: {safeRevision(model.historyRevision)}
      </Typography>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={styles.wrappingText}
      >
        Branch: {safeText(model.branchId, "Unavailable")}
      </Typography>

      <Typography
        variant="caption"
        color={model.revisionTokenVerified ? "text.secondary" : "warning.main"}
      >
        {model.revisionTokenVerified
          ? "Supplied revision token verified"
          : "External revision token not verified"}
      </Typography>
    </Stack>
  );
});

/* =========================================================
 * 22. MAIN COMMAND HISTORY PANEL
 * ======================================================= */

/**
 * Public props:
 *
 * history:
 *   Immutable command history snapshot.
 *
 * workspace:
 *   Immutable workspace revision snapshot.
 *
 * expectedToken:
 *   Optional externally supplied revision token.
 *
 * enabled:
 *   Presentation enabled state.
 *
 * busy:
 *   Externally supplied busy state.
 *
 * compact:
 *   Compact Material UI layout.
 *
 * pageSize:
 *   Number of entries displayed per collection.
 *
 * debounceMs:
 *   Search debounce duration.
 *
 * showStatistics, showCapacity, showRevisions,
 * showTimestamps, showDiagnostics:
 *   Presentation-only options.
 *
 * No execution callbacks are accepted.
 */

export const CommandHistoryPanel = memo(function CommandHistoryPanel({
  history = null,

  workspace = null,

  expectedToken = null,

  enabled = true,

  busy = false,

  compact = false,

  showStatistics = true,

  showCapacity = true,

  showRevisions = true,

  showTimestamps = true,

  showDiagnostics = true,

  pageSize = COMMAND_HISTORY_PANEL_DEFAULTS.pageSize,

  debounceMs = COMMAND_HISTORY_PANEL_DEFAULTS.debounceMs,

  title = COMMAND_HISTORY_PANEL_DEFAULTS.title,
}) {
  const theme = useTheme();

  const headingId = useId();

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState(COMMAND_HISTORY_HOOK_FILTER.ALL);

  const [direction, setDirection] = useState(
    COMMAND_HISTORY_PANEL_DIRECTION.ALL,
  );

  const [expansion, setExpansion] = useState(null);

  const options = useMemo(
    () =>
      normalizeCommandHistoryPanelOptions({
        enabled,
        busy,
        compact,
        showStatistics,
        showCapacity,
        showRevisions,
        showTimestamps,
        showDiagnostics,
        pageSize,
        debounceMs,
        title,
      }),
    [
      enabled,
      busy,
      compact,
      showStatistics,
      showCapacity,
      showRevisions,
      showTimestamps,
      showDiagnostics,
      pageSize,
      debounceMs,
      title,
    ],
  );

  const styles = useMemo(
    () => createCommandHistoryPanelStyles(theme, options.compact),
    [theme, options.compact],
  );

  const debouncedSearch = useDebouncedHistorySearch(search, options.debounceMs);

  const hookOptions = useMemo(
    () => ({
      enabled: options.enabled,

      busy: options.busy,

      filter,

      search: debouncedSearch,

      includePast: direction !== "future",

      includeFuture: direction !== "past",

      maximumVisibleEntries: COMMAND_HISTORY_PANEL_LIMITS.maximumVisibleEntries,
    }),
    [options.enabled, options.busy, filter, debouncedSearch, direction],
  );

  const model = useCommandHistory({
    history,
    workspace,
    expectedToken,
    options: hookOptions,
  });

  /*
   * Revision-scoped expansion state.
   *
   * An expansion from a previous history snapshot
   * is never reused automatically in a new revision.
   */
  const snapshotScope = useMemo(
    () =>
      JSON.stringify([
        model.workspaceId,
        model.historyId,
        model.branchId,
        model.historyRevision,
        model.workspaceRevision,
      ]),
    [
      model.workspaceId,
      model.historyId,
      model.branchId,
      model.historyRevision,
      model.workspaceRevision,
    ],
  );

  const expandedEntryId =
    model.valid &&
    !model.busy &&
    expansion?.scope === snapshotScope &&
    model.getEntryById(expansion.entryId)?.type === "transaction"
      ? expansion.entryId
      : null;

  const handleSearchChange = useCallback((event) => {
    setSearch(normalizeCommandHistoryPanelSearch(event.target.value));

    setExpansion(null);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearch("");
    setExpansion(null);
  }, []);

  const handleFilterChange = useCallback((event, nextFilter) => {
    if (Object.values(COMMAND_HISTORY_HOOK_FILTER).includes(nextFilter)) {
      setFilter(nextFilter);
      setExpansion(null);
    }
  }, []);

  const handleDirectionChange = useCallback((event, nextDirection) => {
    if (
      Object.values(COMMAND_HISTORY_PANEL_DIRECTION).includes(nextDirection)
    ) {
      setDirection(nextDirection);
      setExpansion(null);
    }
  }, []);

  const handleToggleEntry = useCallback(
    (entryId) => {
      if (
        !model.valid ||
        model.busy ||
        model.getEntryById(entryId)?.type !== "transaction"
      ) {
        return;
      }

      setExpansion((previous) =>
        previous?.scope === snapshotScope && previous?.entryId === entryId
          ? null
          : {
              scope: snapshotScope,
              entryId,
            },
      );
    },
    [model.valid, model.busy, model.getEntryById, snapshotScope],
  );

  /*
   * Reset pagination when snapshot identity,
   * filtering or page-size configuration changes.
   */
  const collectionScope = JSON.stringify([
    snapshotScope,
    filter,
    direction,
    debouncedSearch,
    options.pageSize,
  ]);

  const status = getCommandHistoryPanelStatus(model);

  const announcement = createCommandHistoryPanelAnnouncement(
    model,
    model.visibleCount,
  );

  const filtersDisabled = !options.enabled || !model.valid || model.busy;

  const showPast = direction !== "future";

  const showFuture = direction !== "past";

  return (
    <Paper
      component="section"
      elevation={0}
      aria-labelledby={headingId}
      aria-busy={model.busy}
      sx={styles.root}
    >
      {/* Accessible live status */}

      <Box
        role="status"
        aria-live="polite"
        aria-atomic="true"
        sx={styles.visuallyHidden}
      >
        {announcement}
      </Box>

      {/* Header */}

      <Stack direction="row" alignItems="center" spacing={1}>
        <HistoryIcon name="history" fontSize="medium" />

        <Typography
          id={headingId}
          variant="subtitle1"
          fontWeight={700}
          sx={{
            ...styles.wrappingText,
            flex: 1,
          }}
        >
          {options.title}
        </Typography>

        <Chip size="small" variant="outlined" label="Preview" />
      </Stack>

      <Typography variant="caption" color="text.secondary">
        {status.label}
        {" · Read-only history"}
      </Typography>

      {/* Statistics */}

      {options.showStatistics && model.valid && (
        <HistoryStatistics statistics={model.statistics} styles={styles} />
      )}

      {/* Permanently disabled controls */}

      <DisabledHistoryControls
        undoCandidate={model.undoCandidate}
        redoCandidate={model.redoCandidate}
      />

      {/* Search and filters */}

      <HistoryFilters
        search={search}
        filter={filter}
        direction={direction}
        disabled={filtersDisabled}
        onSearchChange={handleSearchChange}
        onClearSearch={handleClearSearch}
        onFilterChange={handleFilterChange}
        onDirectionChange={handleDirectionChange}
      />

      {search !== debouncedSearch && !filtersDisabled && (
        <Typography variant="caption" color="text.secondary">
          Updating search results…
        </Typography>
      )}

      {/* Empty, invalid, stale and busy states */}

      <HistoryStatusMessage
        model={model}
        styles={styles}
        showDiagnostics={options.showDiagnostics}
      />

      {/* Validated history collections */}

      {model.valid && !model.empty && (
        <>
          <Divider />

          {showPast && (
            <HistoryCollection
              key={`${collectionScope}:past`}
              direction="past"
              entries={model.visiblePast ?? EMPTY_ARRAY}
              styles={styles}
              options={options}
              expandedEntryId={expandedEntryId}
              onToggleEntry={handleToggleEntry}
              undoCandidateId={model.undoCandidate?.id}
              redoCandidateId={model.redoCandidate?.id}
              getTransactionGroup={model.getTransactionGroup}
              busy={model.busy}
            />
          )}

          <HistoryCursor
            cursor={model.cursor}
            workspaceRevision={model.workspaceRevision}
            styles={styles}
          />

          {showFuture && (
            <HistoryCollection
              key={`${collectionScope}:future`}
              direction="future"
              entries={model.visibleFuture ?? EMPTY_ARRAY}
              styles={styles}
              options={options}
              expandedEntryId={expandedEntryId}
              onToggleEntry={handleToggleEntry}
              undoCandidateId={model.undoCandidate?.id}
              redoCandidateId={model.redoCandidate?.id}
              getTransactionGroup={model.getTransactionGroup}
              busy={model.busy}
            />
          )}

          {model.truncated && (
            <Alert severity="info">
              History presentation is limited to the configured entry budget.
            </Alert>
          )}
        </>
      )}

      {/* Capacity */}

      {options.showCapacity && model.valid && (
        <>
          <Divider />

          <HistoryCapacity capacity={model.capacity} />
        </>
      )}

      {/* Revision diagnostics */}

      {options.showRevisions && model.valid && (
        <>
          <Divider />

          <HistoryRevisionInformation model={model} styles={styles} />
        </>
      )}

      {/* Execution boundary */}

      <Divider />

      <Stack direction="row" spacing={0.75} alignItems="flex-start">
        <HistoryIcon name="lock" />

        <Typography
          variant="caption"
          color="text.secondary"
          sx={styles.wrappingText}
        >
          Command execution, history recording, undo, redo and workspace
          mutation are disabled.
        </Typography>
      </Stack>
    </Paper>
  );
});

CommandHistoryPanel.displayName = "CommandHistoryPanel";

/* =========================================================
 * 23. EXECUTION BOUNDARY
 * ======================================================= */

export function isCommandHistoryPanelExecutionEnabled() {
  return false;
}

export function isCommandHistoryPanelMutationEnabled() {
  return false;
}

export function getCommandHistoryPanelExecutionStatus() {
  return Object.freeze({
    version: COMMAND_HISTORY_PANEL_VERSION,

    mode: COMMAND_HISTORY_PANEL_MODE,

    executionEnabled: false,

    mutationEnabled: false,

    recordingEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    persistenceEnabled: false,

    restrictions: COMMAND_HISTORY_PANEL_RESTRICTIONS,
  });
}

/* =========================================================
 * 24. INTEGRATION DIAGNOSTICS
 * ======================================================= */

function createDiagnosticCheck(id, label, status, details = null) {
  return Object.freeze({
    id,
    label,
    status,
    details,
  });
}

export function inspectCommandHistoryPanelDependencies() {
  return Object.freeze([
    createDiagnosticCheck(
      "history-hook",
      "Command history hook available",
      typeof useCommandHistory === "function" ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "history-hook-version",
      "History hook contract version",
      COMMAND_HISTORY_HOOK_VERSION === "1.0.0" ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "history-hook-mode",
      "Read-only history hook mode",
      COMMAND_HISTORY_HOOK_MODE === "read-only-preview" ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "material-ui",
      "Material UI components available",
      Paper && Stack && Typography ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "workspace-tokens",
      "Workspace token compatibility",
      "unverified",
      "No unconfirmed workspaceTokens.js exports are imported.",
    ),

    createDiagnosticCheck(
      "centralized-theme",
      "Centralized application theme integration",
      "unverified",
      "Uses Material UI useTheme; actual ThemeProvider requires runtime verification.",
    ),

    createDiagnosticCheck(
      "workspace-page",
      "WorkspacePage integration",
      "unverified",
      "Deferred to Step 5.7.4.",
    ),

    createDiagnosticCheck(
      "responsive-rendering",
      "Responsive layout and overflow behavior",
      "unverified",
      "Requires browser verification at supported viewport sizes.",
    ),

    createDiagnosticCheck(
      "accessibility",
      "Keyboard and screen-reader behavior",
      "unverified",
      "Requires actual browser and assistive-technology verification.",
    ),
  ]);
}

export function inspectCommandHistoryPanelConfiguration() {
  return Object.freeze([
    createDiagnosticCheck(
      "coordinates",
      "Right-handed Y-up coordinate system",
      BASIC_TOOLS_COORDINATES.handedness === "right" &&
        BASIC_TOOLS_COORDINATES.upAxis === "Y" &&
        BASIC_TOOLS_COORDINATES.lengthUnit === "mm" &&
        BASIC_TOOLS_COORDINATES.angleUnit === "rad"
        ? "passed"
        : "failed",
    ),

    createDiagnosticCheck(
      "history-capacity",
      "Centralized history entry limit",
      COMMAND_HISTORY_PANEL_LIMITS.maximumEntries ===
        BASIC_TOOLS_HISTORY_CONFIG.maximumEntries
        ? "passed"
        : "failed",
    ),

    createDiagnosticCheck(
      "history-execution",
      "History execution disabled",
      BASIC_TOOLS_HISTORY_CONFIG.enabled === false ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "history-persistence",
      "History persistence disabled",
      BASIC_TOOLS_HISTORY_CONFIG.persistHistory === false ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "atomic-transactions",
      "Atomic transaction grouping preserved",
      BASIC_TOOLS_HISTORY_CONFIG.preserveAtomicTransactions === true
        ? "passed"
        : "failed",
    ),
  ]);
}

export function inspectCommandHistoryPanelRestrictions() {
  const checks = Object.entries(COMMAND_HISTORY_PANEL_RESTRICTIONS).map(
    ([capability, enabled]) =>
      createDiagnosticCheck(
        `panel-${capability}`,
        `${capability} remains disabled`,
        enabled === false ? "passed" : "failed",
      ),
  );

  for (const capability of BASIC_TOOLS_RESTRICTED_CAPABILITIES) {
    checks.push(
      createDiagnosticCheck(
        `upstream-${capability}`,
        `Upstream ${capability} disabled`,
        BASIC_TOOLS_FEATURES[capability] === false ? "passed" : "failed",
      ),
    );
  }

  checks.push(
    createDiagnosticCheck(
      "hook-execution-boundary",
      "History hook execution boundary",
      !isCommandHistoryHookExecutionEnabled() &&
        !isCommandHistoryHookMutationEnabled()
        ? "passed"
        : "failed",
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 25. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runCommandHistoryPanelSelfChecks() {
  const checks = [];

  function check(id, label, callback) {
    try {
      checks.push(
        createDiagnosticCheck(
          id,
          label,
          callback() === true ? "passed" : "failed",
        ),
      );
    } catch (error) {
      checks.push(
        createDiagnosticCheck(
          id,
          label,
          "failed",
          error instanceof Error
            ? error.message
            : "Unexpected diagnostic failure",
        ),
      );
    }
  }

  const entries = Array.from({ length: 12 }, (_, index) => ({
    id: `entry-${index}`,
  }));

  check(
    "default-options",
    "Default presentation options",
    () => normalizeCommandHistoryPanelOptions().pageSize === 5,
  );

  check("immutable-options", "Normalized options are immutable", () =>
    Object.isFrozen(normalizeCommandHistoryPanelOptions()),
  );

  check(
    "invalid-page-size",
    "Invalid page size safely normalized",
    () =>
      normalizeCommandHistoryPanelOptions({
        pageSize: 1000,
      }).pageSize === 5,
  );

  check(
    "invalid-debounce",
    "Invalid debounce safely normalized",
    () =>
      normalizeCommandHistoryPanelOptions({
        debounceMs: -1,
      }).debounceMs === 250,
  );

  check(
    "invalid-boolean",
    "Invalid boolean safely normalized",
    () =>
      normalizeCommandHistoryPanelOptions({
        enabled: "false",
      }).enabled === true,
  );

  check(
    "search-budget",
    "Search length bounded",
    () =>
      normalizeCommandHistoryPanelSearch("a".repeat(1000)).length ===
      COMMAND_HISTORY_PANEL_LIMITS.maximumSearchLength,
  );

  check(
    "invalid-search",
    "Invalid search input rejected",
    () => normalizeCommandHistoryPanelSearch(null) === "",
  );

  check(
    "known-command",
    "Known command presentation",
    () => getCommandHistoryPanelCommandInfo("transform.move").icon === "move",
  );

  check(
    "unknown-command",
    "Unknown command safely presented",
    () => !getCommandHistoryPanelCommandInfo("unsupported.command").recognized,
  );

  check(
    "reserved-command",
    "Prototype property lookup rejected",
    () => !getCommandHistoryPanelCommandInfo("__proto__").recognized,
  );

  check(
    "command-execution",
    "Recognized commands remain disabled",
    () =>
      !getCommandHistoryPanelCommandInfo("transform.rotate").executionEnabled,
  );

  check(
    "timestamp",
    "Deterministic UTC timestamp formatting",
    () => formatCommandHistoryPanelTimestamp(0) === "1970-01-01 00:00:00 UTC",
  );

  check(
    "invalid-timestamp",
    "Invalid timestamp safely handled",
    () =>
      formatCommandHistoryPanelTimestamp(Infinity) === "Timestamp unavailable",
  );

  check(
    "bytes",
    "Byte formatting",
    () => formatCommandHistoryPanelBytes(1024) === "1.00 KB",
  );

  check(
    "invalid-bytes",
    "Invalid byte count safely handled",
    () => formatCommandHistoryPanelBytes(-1) === "—",
  );

  check(
    "capacity-percentage",
    "Capacity percentage calculation",
    () => calculateCommandHistoryPanelPercentage(25, 100) === 25,
  );

  check(
    "capacity-clamp",
    "Capacity percentage clamped",
    () => calculateCommandHistoryPanelPercentage(150, 100) === 100,
  );

  check(
    "invalid-capacity",
    "Invalid capacity denominator rejected",
    () => calculateCommandHistoryPanelPercentage(10, 0) === 0,
  );

  check("first-page", "First page is bounded", () => {
    const page = createCommandHistoryPanelPage(entries, 0, 5);

    return page.entries.length === 5 && !page.hasPrevious && page.hasNext;
  });

  check("last-page", "Last page is correctly bounded", () => {
    const page = createCommandHistoryPanelPage(entries, 2, 5);

    return page.entries.length === 2 && page.hasPrevious && !page.hasNext;
  });

  check(
    "page-clamp",
    "Out-of-range page corrected",
    () => createCommandHistoryPanelPage(entries, 99, 5).page === 2,
  );

  check(
    "negative-page",
    "Negative page corrected",
    () => createCommandHistoryPanelPage(entries, -5, 5).page === 0,
  );

  check(
    "empty-page",
    "Empty collection safely handled",
    () => createCommandHistoryPanelPage([]).entries.length === 0,
  );

  check("immutable-page", "Page collection is immutable", () =>
    Object.isFrozen(createCommandHistoryPanelPage(entries).entries),
  );

  check("input-preservation", "Pagination does not mutate caller data", () => {
    const original = JSON.stringify(entries);

    createCommandHistoryPanelPage(entries, 1, 5);

    return JSON.stringify(entries) === original && !Object.isFrozen(entries);
  });

  check(
    "stale-status",
    "Stale snapshot warning presentation",
    () =>
      getCommandHistoryPanelStatus({
        status: "stale",
      }).severity === "warning",
  );

  check(
    "invalid-status",
    "Invalid snapshot error presentation",
    () =>
      getCommandHistoryPanelStatus({
        status: "invalid",
      }).severity === "error",
  );

  check(
    "disabled-status",
    "Disabled history presentation",
    () =>
      getCommandHistoryPanelStatus({
        status: "disabled",
      }).label === "Disabled",
  );

  check(
    "unknown-status",
    "Unsupported status safely handled",
    () =>
      getCommandHistoryPanelStatus({
        status: "unsupported",
      }).label === "Unavailable",
  );

  check(
    "accessible-announcement",
    "Status announcement includes execution boundary",
    () =>
      createCommandHistoryPanelAnnouncement(
        {
          valid: true,

          status: "ready",

          statistics: {
            pastCount: 2,
            futureCount: 1,
          },
        },
        3,
      ).includes("Undo and redo execution disabled"),
  );

  check(
    "restricted-capabilities",
    "All panel capabilities remain restricted",
    () =>
      Object.values(COMMAND_HISTORY_PANEL_RESTRICTIONS).every(
        (value) => value === false,
      ),
  );

  check(
    "execution-disabled",
    "Panel execution permanently disabled",
    () =>
      !isCommandHistoryPanelExecutionEnabled() &&
      !isCommandHistoryPanelMutationEnabled(),
  );

  const passed = checks.filter((item) => item.status === "passed").length;

  const failed = checks.length - passed;

  return Object.freeze({
    version: COMMAND_HISTORY_PANEL_VERSION,

    phase: COMMAND_HISTORY_PANEL_PHASE,

    passed: failed === 0,

    checks: Object.freeze(checks),

    summary: Object.freeze({
      total: checks.length,
      passed,
      failed,

      percentage: Number(((passed / checks.length) * 100).toFixed(2)),
    }),

    executionEnabled: false,

    reactRuntimeVerified: false,

    browserRenderingVerified: false,

    accessibilityVerified: false,

    technicallyAccepted: false,
  });
}

/* =========================================================
 * 26. COMBINED DIAGNOSTICS
 * ======================================================= */

export function createCommandHistoryPanelDiagnostics() {
  const selfChecks = runCommandHistoryPanelSelfChecks();

  const checks = [
    ...inspectCommandHistoryPanelDependencies(),

    ...inspectCommandHistoryPanelConfiguration(),

    ...inspectCommandHistoryPanelRestrictions(),

    ...selfChecks.checks,
  ];

  const summary = {
    total: checks.length,

    passed: 0,

    failed: 0,

    unverified: 0,

    warning: 0,

    skipped: 0,
  };

  for (const check of checks) {
    if (Object.prototype.hasOwnProperty.call(summary, check.status)) {
      summary[check.status] += 1;
    }
  }

  return Object.freeze({
    module: "CommandHistoryPanel",

    version: COMMAND_HISTORY_PANEL_VERSION,

    phase: COMMAND_HISTORY_PANEL_PHASE,

    mode: COMMAND_HISTORY_PANEL_MODE,

    passed: summary.failed === 0,

    technicallyAccepted: false,

    checks: Object.freeze(checks),

    summary: Object.freeze(summary),

    selfChecks: selfChecks.summary,

    limits: COMMAND_HISTORY_PANEL_LIMITS,

    restrictions: COMMAND_HISTORY_PANEL_RESTRICTIONS,

    executionEnabled: false,

    workspaceMutationEnabled: false,

    historyMutationEnabled: false,

    reactRuntimeVerified: false,

    browserRenderingVerified: false,

    accessibilityVerified: false,

    workspaceIntegrationVerified: false,
  });
}

export function getCommandHistoryPanelFailedChecks(report) {
  return Object.freeze(
    Array.isArray(report?.checks)
      ? report.checks.filter((check) => check.status === "failed")
      : [],
  );
}

export function getCommandHistoryPanelUnverifiedChecks(report) {
  return Object.freeze(
    Array.isArray(report?.checks)
      ? report.checks.filter((check) => check.status === "unverified")
      : [],
  );
}

export function serializeCommandHistoryPanelReport(report) {
  return JSON.stringify(report, null, 2);
}

export function printCommandHistoryPanelReport(
  report = createCommandHistoryPanelDiagnostics(),
) {
  return serializeCommandHistoryPanelReport(report);
}

/* =========================================================
 * 27. PUBLIC SERVICE
 * ======================================================= */

export const commandHistoryPanelService = Object.freeze({
  version: COMMAND_HISTORY_PANEL_VERSION,

  phase: COMMAND_HISTORY_PANEL_PHASE,

  mode: COMMAND_HISTORY_PANEL_MODE,

  limits: COMMAND_HISTORY_PANEL_LIMITS,

  defaults: COMMAND_HISTORY_PANEL_DEFAULTS,

  restrictions: COMMAND_HISTORY_PANEL_RESTRICTIONS,

  normalizeOptions: normalizeCommandHistoryPanelOptions,

  normalizeSearch: normalizeCommandHistoryPanelSearch,

  getCommandInfo: getCommandHistoryPanelCommandInfo,

  formatTimestamp: formatCommandHistoryPanelTimestamp,

  formatBytes: formatCommandHistoryPanelBytes,

  calculatePercentage: calculateCommandHistoryPanelPercentage,

  createPage: createCommandHistoryPanelPage,

  getStatus: getCommandHistoryPanelStatus,

  createAnnouncement: createCommandHistoryPanelAnnouncement,

  createStyles: createCommandHistoryPanelStyles,

  isExecutionEnabled: isCommandHistoryPanelExecutionEnabled,

  isMutationEnabled: isCommandHistoryPanelMutationEnabled,

  getExecutionStatus: getCommandHistoryPanelExecutionStatus,

  inspectDependencies: inspectCommandHistoryPanelDependencies,

  inspectConfiguration: inspectCommandHistoryPanelConfiguration,

  inspectRestrictions: inspectCommandHistoryPanelRestrictions,

  runSelfChecks: runCommandHistoryPanelSelfChecks,

  createDiagnostics: createCommandHistoryPanelDiagnostics,

  getFailedChecks: getCommandHistoryPanelFailedChecks,

  getUnverifiedChecks: getCommandHistoryPanelUnverifiedChecks,

  serializeReport: serializeCommandHistoryPanelReport,

  printReport: printCommandHistoryPanelReport,
});

/* =========================================================
 * 28. DEFAULT EXPORT
 * ======================================================= */

export default CommandHistoryPanel;

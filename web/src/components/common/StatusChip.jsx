/**
 * JewelCAD Studio
 * Phase 2 — Reusable UI Components
 *
 * File: web/src/components/common/StatusChip.jsx
 *
 * Dependencies:
 * - React
 * - Material UI
 * - Material UI Icons
 * - Centralized JewelCAD theme
 *
 * No additional npm dependencies required.
 */

import { forwardRef, isValidElement, memo, useId } from "react";

import {
  Box,
  Chip,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  AccessTimeRounded,
  ArchiveOutlined,
  AutorenewRounded,
  BlockRounded,
  CheckCircleOutlineRounded,
  CircleOutlined,
  CloudDoneOutlined,
  CloudOffOutlined,
  ConstructionRounded,
  DiamondOutlined,
  DownloadDoneRounded,
  EditOutlined,
  ErrorOutlineRounded,
  FactCheckOutlined,
  HelpOutlineRounded,
  HourglassEmptyRounded,
  Inventory2Outlined,
  LayersOutlined,
  LockOutlined,
  MemoryRounded,
  PauseCircleOutlineRounded,
  PendingOutlined,
  PlayCircleOutlineRounded,
  RemoveCircleOutlineRounded,
  RestoreRounded,
  ScheduleRounded,
  SyncRounded,
  VerifiedOutlined,
  ViewInArOutlined,
  WarningAmberRounded,
  WifiOffRounded,
} from "@mui/icons-material";

import { alpha, getContrastRatio, keyframes } from "@mui/material/styles";

/* =========================================================
 * 1. Component constants
 * ======================================================= */

export const STATUS_CHIP_VERSION = "1.0.0";

export const STATUS_CHIP_VARIANTS = Object.freeze({
  FILLED: "filled",
  OUTLINED: "outlined",
  SOFT: "soft",
  MINIMAL: "minimal",
});

export const STATUS_CHIP_SIZES = Object.freeze({
  SMALL: "small",
  MEDIUM: "medium",
  LARGE: "large",
});

export const STATUS_CHIP_DOMAINS = Object.freeze({
  GENERAL: "general",
  PROJECT: "project",
  GEOMETRY: "geometry",
  KERNEL: "kernel",
  WORKER: "worker",
  GEMSTONE: "gemstone",
  MATERIAL: "material",
  RENDERING: "rendering",
  MANUFACTURING: "manufacturing",
  EXPORT: "export",
});

export const STATUS_CHIP_COLORS = Object.freeze({
  DEFAULT: "default",
  PRIMARY: "primary",
  SECONDARY: "secondary",
  SUCCESS: "success",
  WARNING: "warning",
  ERROR: "error",
  INFO: "info",
});

export const STATUS_CHIP_DEFAULTS = Object.freeze({
  status: "unknown",
  domain: "general",
  variant: "soft",
  size: "small",
  showIcon: true,
  showDot: false,
  showLabel: true,
  showTooltip: true,
  animate: true,
  clickable: false,
  removable: false,
  disabled: false,
  announce: false,
  maximumLabelWidth: 220,
  minimumTouchTarget: 44,
  tooltipEnterDelay: 350,
  tooltipLeaveDelay: 100,
});

export const STATUS_CHIP_TEST_IDS = Object.freeze({
  root: "status-chip",
  label: "status-chip-label",
  icon: "status-chip-icon",
  dot: "status-chip-dot",
  group: "status-chip-group",
  overflow: "status-chip-overflow",
  announcement: "status-chip-announcement",
});

/* =========================================================
 * 2. General status identifiers
 * ======================================================= */

export const STATUS_CHIP_STATUSES = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
  ENABLED: "enabled",
  DISABLED: "disabled",
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  DRAFT: "draft",
  ARCHIVED: "archived",
  COMPLETED: "completed",
  PROCESSING: "processing",
  SUCCESS: "success",
  WARNING: "warning",
  ERROR: "error",
  FAILED: "failed",
  ONLINE: "online",
  OFFLINE: "offline",
  UNKNOWN: "unknown",
  READY: "ready",
  LOADING: "loading",
  QUEUED: "queued",
  RUNNING: "running",
  STOPPED: "stopped",
  PAUSED: "paused",
  CANCELLED: "cancelled",
  LOCKED: "locked",
  UNAVAILABLE: "unavailable",
  AVAILABLE: "available",
  VALID: "valid",
  INVALID: "invalid",
  EXPIRED: "expired",
  SYNCING: "syncing",
  SAVED: "saved",
  UNSAVED: "unsaved",
  RESTORED: "restored",
  DELETED: "deleted",
});

/* =========================================================
 * 3. Domain-specific status identifiers
 * ======================================================= */

export const PROJECT_STATUSES = Object.freeze({
  DRAFT: "draft",
  IN_PROGRESS: "in-progress",
  REVIEW: "review",
  CHANGES_REQUESTED: "changes-requested",
  APPROVED: "approved",
  REJECTED: "rejected",
  PRODUCTION_READY: "production-ready",
  COMPLETED: "completed",
  ARCHIVED: "archived",
  LOCKED: "locked",
  SAVED: "saved",
  UNSAVED: "unsaved",
  AUTOSAVING: "autosaving",
  RECOVERY_AVAILABLE: "recovery-available",
});

export const GEOMETRY_STATUSES = Object.freeze({
  EMPTY: "empty",
  PREVIEW: "preview",
  VALID: "valid",
  INVALID: "invalid",
  DIRTY: "dirty",
  COMPUTING: "computing",
  REBUILDING: "rebuilding",
  REBUILD_REQUIRED: "rebuild-required",
  TESSELLATING: "tessellating",
  TESSELLATED: "tessellated",
  NON_MANIFOLD: "non-manifold",
  SELF_INTERSECTION: "self-intersection",
  OPEN_SHELL: "open-shell",
  CLOSED_SOLID: "closed-solid",
  BOOLEAN_FAILED: "boolean-failed",
  DEGENERATE: "degenerate",
  UNSUPPORTED: "unsupported",
  UNKNOWN: "unknown",
});

export const KERNEL_STATUSES = Object.freeze({
  NOT_INITIALIZED: "not-initialized",
  INITIALIZING: "initializing",
  READY: "ready",
  BUSY: "busy",
  DEGRADED: "degraded",
  UNAVAILABLE: "unavailable",
  UNSUPPORTED: "unsupported",
  FAILED: "failed",
  DISPOSED: "disposed",
  UNVERIFIED: "unverified",
});

export const WORKER_STATUSES = Object.freeze({
  IDLE: "idle",
  STARTING: "starting",
  READY: "ready",
  QUEUED: "queued",
  RUNNING: "running",
  BUSY: "busy",
  CANCELLING: "cancelling",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
  TERMINATED: "terminated",
  TIMEOUT: "timeout",
  FAILED: "failed",
  UNAVAILABLE: "unavailable",
});

export const GEMSTONE_STATUSES = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
  AVAILABLE: "available",
  UNAVAILABLE: "unavailable",
  RESERVED: "reserved",
  SELECTED: "selected",
  PLACED: "placed",
  UNPLACED: "unplaced",
  OUT_OF_STOCK: "out-of-stock",
  INVALID_DIMENSIONS: "invalid-dimensions",
  ARCHIVED: "archived",
});

export const MATERIAL_STATUSES = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
  AVAILABLE: "available",
  UNAVAILABLE: "unavailable",
  ASSIGNED: "assigned",
  UNASSIGNED: "unassigned",
  MISSING_DENSITY: "missing-density",
  INVALID_DENSITY: "invalid-density",
  PRICE_UNAVAILABLE: "price-unavailable",
  ARCHIVED: "archived",
});

export const RENDERING_STATUSES = Object.freeze({
  IDLE: "idle",
  QUEUED: "queued",
  PREPARING: "preparing",
  RENDERING: "rendering",
  PAUSED: "paused",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  FAILED: "failed",
  PREVIEW: "preview",
  UNAVAILABLE: "unavailable",
});

export const MANUFACTURING_STATUSES = Object.freeze({
  NOT_CHECKED: "not-checked",
  VALIDATING: "validating",
  PASSED: "passed",
  FAILED: "failed",
  WARNING: "warning",
  REVIEW_REQUIRED: "review-required",
  THICKNESS_WARNING: "thickness-warning",
  CLEARANCE_WARNING: "clearance-warning",
  STONE_COLLISION: "stone-collision",
  OPEN_GEOMETRY: "open-geometry",
  NON_MANIFOLD: "non-manifold",
  UNSUPPORTED: "unsupported",
  UNVERIFIED: "unverified",
});

export const EXPORT_STATUSES = Object.freeze({
  NOT_STARTED: "not-started",
  QUEUED: "queued",
  PREPARING: "preparing",
  VALIDATING: "validating",
  EXPORTING: "exporting",
  COMPLETED: "completed",
  FAILED: "failed",
  CANCELLED: "cancelled",
  DOWNLOAD_READY: "download-ready",
  EXPIRED: "expired",
  UNSUPPORTED_FORMAT: "unsupported-format",
  VALIDATION_REQUIRED: "validation-required",
});

/* =========================================================
 * 4. Status registry factory
 * ======================================================= */

function createStatusDefinition({
  label,
  color = "default",
  icon = CircleOutlined,
  description = "",
  animated = false,
  terminal = false,
  priority = 0,
}) {
  return Object.freeze({
    label,
    color,
    icon,
    description,
    animated,
    terminal,
    priority,
  });
}

function status(label, color, icon, description, options = {}) {
  return createStatusDefinition({
    label,
    color,
    icon,
    description,
    ...options,
  });
}

/* =========================================================
 * 5. General status registry
 * ======================================================= */

export const GENERAL_STATUS_REGISTRY = Object.freeze({
  active: status(
    "Active",
    "success",
    CheckCircleOutlineRounded,
    "Currently active.",
  ),

  inactive: status(
    "Inactive",
    "default",
    RemoveCircleOutlineRounded,
    "Currently inactive.",
  ),

  enabled: status(
    "Enabled",
    "success",
    CheckCircleOutlineRounded,
    "This feature is enabled.",
  ),

  disabled: status(
    "Disabled",
    "default",
    BlockRounded,
    "This feature is disabled.",
  ),

  pending: status(
    "Pending",
    "warning",
    PendingOutlined,
    "Waiting for further action.",
    { priority: 30 },
  ),

  approved: status(
    "Approved",
    "success",
    VerifiedOutlined,
    "Approval has been recorded.",
    { terminal: true },
  ),

  rejected: status(
    "Rejected",
    "error",
    BlockRounded,
    "The item has been rejected.",
    { terminal: true, priority: 70 },
  ),

  draft: status(
    "Draft",
    "default",
    EditOutlined,
    "The item is still being prepared.",
  ),

  archived: status(
    "Archived",
    "default",
    ArchiveOutlined,
    "The item has been archived.",
    { terminal: true },
  ),

  completed: status(
    "Completed",
    "success",
    CheckCircleOutlineRounded,
    "The operation has completed.",
    { terminal: true },
  ),

  processing: status(
    "Processing",
    "info",
    AutorenewRounded,
    "The operation is in progress.",
    { animated: true, priority: 20 },
  ),

  success: status(
    "Success",
    "success",
    CheckCircleOutlineRounded,
    "The operation reported success.",
    { terminal: true },
  ),

  warning: status(
    "Warning",
    "warning",
    WarningAmberRounded,
    "Attention may be required.",
    { priority: 60 },
  ),

  error: status(
    "Error",
    "error",
    ErrorOutlineRounded,
    "An error has occurred.",
    { priority: 100 },
  ),

  failed: status(
    "Failed",
    "error",
    ErrorOutlineRounded,
    "The operation failed.",
    { terminal: true, priority: 100 },
  ),

  online: status(
    "Online",
    "success",
    CloudDoneOutlined,
    "The reported connection is available.",
  ),

  offline: status(
    "Offline",
    "error",
    CloudOffOutlined,
    "The reported connection is unavailable.",
    { priority: 80 },
  ),

  unknown: status(
    "Unknown",
    "default",
    HelpOutlineRounded,
    "The current status has not been established.",
    { priority: 10 },
  ),

  ready: status(
    "Ready",
    "success",
    CheckCircleOutlineRounded,
    "Ready for the supported operation.",
  ),

  loading: status(
    "Loading",
    "info",
    AutorenewRounded,
    "Information is being loaded.",
    { animated: true },
  ),

  queued: status(
    "Queued",
    "info",
    ScheduleRounded,
    "Waiting in the execution queue.",
  ),

  running: status(
    "Running",
    "info",
    PlayCircleOutlineRounded,
    "The operation is running.",
    { animated: true },
  ),

  stopped: status(
    "Stopped",
    "default",
    RemoveCircleOutlineRounded,
    "The operation has stopped.",
  ),

  paused: status(
    "Paused",
    "warning",
    PauseCircleOutlineRounded,
    "The operation is temporarily paused.",
  ),

  cancelled: status(
    "Cancelled",
    "default",
    BlockRounded,
    "The operation was cancelled.",
    { terminal: true },
  ),

  locked: status(
    "Locked",
    "warning",
    LockOutlined,
    "Modification is currently restricted.",
  ),

  unavailable: status(
    "Unavailable",
    "warning",
    BlockRounded,
    "The requested resource is unavailable.",
    { priority: 50 },
  ),

  available: status(
    "Available",
    "success",
    CheckCircleOutlineRounded,
    "The resource is available.",
  ),

  valid: status(
    "Valid",
    "success",
    FactCheckOutlined,
    "The applicable validation checks passed.",
  ),

  invalid: status(
    "Invalid",
    "error",
    ErrorOutlineRounded,
    "The applicable validation checks failed.",
    { priority: 90 },
  ),

  expired: status(
    "Expired",
    "warning",
    AccessTimeRounded,
    "The validity period has ended.",
    { terminal: true },
  ),

  syncing: status(
    "Syncing",
    "info",
    SyncRounded,
    "Synchronization is in progress.",
    { animated: true },
  ),

  saved: status(
    "Saved",
    "success",
    CloudDoneOutlined,
    "The consuming module reports that changes are saved.",
  ),

  unsaved: status(
    "Unsaved",
    "warning",
    EditOutlined,
    "Changes have not yet been saved.",
    { priority: 50 },
  ),

  restored: status(
    "Restored",
    "success",
    RestoreRounded,
    "The item has been restored.",
  ),

  deleted: status(
    "Deleted",
    "default",
    RemoveCircleOutlineRounded,
    "The item has been deleted.",
    { terminal: true },
  ),
});

/* =========================================================
 * 6. Project status registry
 * ======================================================= */

export const PROJECT_STATUS_REGISTRY = Object.freeze({
  "in-progress": status(
    "In progress",
    "info",
    EditOutlined,
    "The jewellery design is being developed.",
  ),

  review: status(
    "Under review",
    "warning",
    FactCheckOutlined,
    "The project is awaiting review.",
    { priority: 30 },
  ),

  "changes-requested": status(
    "Changes requested",
    "warning",
    EditOutlined,
    "The reviewer has requested modifications.",
    { priority: 60 },
  ),

  approved: status(
    "Approved",
    "success",
    VerifiedOutlined,
    "Project approval has been recorded.",
  ),

  "production-ready": status(
    "Production ready",
    "success",
    FactCheckOutlined,
    "The consuming workflow reports production readiness.",
  ),

  autosaving: status(
    "Autosaving",
    "info",
    SyncRounded,
    "Automatic saving is in progress.",
    { animated: true },
  ),

  "recovery-available": status(
    "Recovery available",
    "warning",
    RestoreRounded,
    "A recoverable project state is available.",
    { priority: 50 },
  ),
});

/* =========================================================
 * 7. CAD geometry status registry
 * ======================================================= */

export const GEOMETRY_STATUS_REGISTRY = Object.freeze({
  empty: status(
    "Empty geometry",
    "default",
    ViewInArOutlined,
    "No geometry is currently available.",
  ),

  preview: status(
    "Preview",
    "info",
    ViewInArOutlined,
    "Preview geometry is not an authoritative CAD result.",
  ),

  valid: status(
    "Geometry valid",
    "success",
    FactCheckOutlined,
    "The reported geometry validation checks passed.",
  ),

  invalid: status(
    "Invalid geometry",
    "error",
    ErrorOutlineRounded,
    "The reported geometry validation checks failed.",
    { priority: 100 },
  ),

  dirty: status(
    "Modified",
    "warning",
    EditOutlined,
    "Geometry inputs have changed.",
  ),

  computing: status(
    "Computing",
    "info",
    AutorenewRounded,
    "Geometry computation is in progress.",
    { animated: true },
  ),

  rebuilding: status(
    "Rebuilding",
    "info",
    SyncRounded,
    "The feature graph is being evaluated.",
    { animated: true },
  ),

  "rebuild-required": status(
    "Rebuild required",
    "warning",
    ConstructionRounded,
    "The current geometry requires regeneration.",
    { priority: 60 },
  ),

  tessellating: status(
    "Tessellating",
    "info",
    AutorenewRounded,
    "A display mesh is being generated.",
    { animated: true },
  ),

  tessellated: status(
    "Mesh ready",
    "info",
    ViewInArOutlined,
    "A display mesh is available.",
  ),

  "non-manifold": status(
    "Non-manifold",
    "error",
    WarningAmberRounded,
    "Non-manifold topology has been reported.",
    { priority: 100 },
  ),

  "self-intersection": status(
    "Self-intersection",
    "error",
    WarningAmberRounded,
    "Intersecting geometry has been reported.",
    { priority: 100 },
  ),

  "open-shell": status(
    "Open shell",
    "warning",
    LayersOutlined,
    "The reported geometry is not a closed shell.",
    { priority: 70 },
  ),

  "closed-solid": status(
    "Closed solid",
    "success",
    ViewInArOutlined,
    "A closed solid has been reported.",
  ),

  "boolean-failed": status(
    "Boolean failed",
    "error",
    ErrorOutlineRounded,
    "The Boolean operation failed.",
    { priority: 100 },
  ),

  degenerate: status(
    "Degenerate geometry",
    "error",
    ErrorOutlineRounded,
    "Degenerate geometry has been reported.",
    { priority: 100 },
  ),

  unsupported: status(
    "Unsupported geometry",
    "warning",
    BlockRounded,
    "This geometry is unsupported by the current operation.",
  ),
});

/* =========================================================
 * 8. CAD kernel status registry
 * ======================================================= */

export const KERNEL_STATUS_REGISTRY = Object.freeze({
  "not-initialized": status(
    "Not initialized",
    "default",
    MemoryRounded,
    "The CAD kernel has not been initialized.",
  ),

  initializing: status(
    "Initializing kernel",
    "info",
    AutorenewRounded,
    "CAD kernel initialization is in progress.",
    { animated: true },
  ),

  ready: status(
    "Kernel ready",
    "success",
    MemoryRounded,
    "The consuming kernel adapter reports readiness.",
  ),

  busy: status(
    "Kernel busy",
    "info",
    AutorenewRounded,
    "The CAD kernel is processing an operation.",
    { animated: true },
  ),

  degraded: status(
    "Kernel degraded",
    "warning",
    WarningAmberRounded,
    "Some CAD kernel capabilities may be unavailable.",
    { priority: 70 },
  ),

  unavailable: status(
    "Kernel unavailable",
    "error",
    BlockRounded,
    "The CAD kernel is unavailable.",
    { priority: 90 },
  ),

  unsupported: status(
    "Kernel unsupported",
    "warning",
    BlockRounded,
    "The current environment or operation is unsupported.",
  ),

  failed: status(
    "Kernel failed",
    "error",
    ErrorOutlineRounded,
    "The CAD kernel reported a failure.",
    { priority: 100 },
  ),

  disposed: status(
    "Kernel disposed",
    "default",
    RemoveCircleOutlineRounded,
    "The kernel instance has been disposed.",
  ),

  unverified: status(
    "Kernel unverified",
    "warning",
    HelpOutlineRounded,
    "Native CAD kernel capabilities have not been verified.",
    { priority: 50 },
  ),
});

/* =========================================================
 * 9. Geometry worker status registry
 * ======================================================= */

export const WORKER_STATUS_REGISTRY = Object.freeze({
  idle: status(
    "Worker idle",
    "default",
    MemoryRounded,
    "The worker is not executing an operation.",
  ),

  starting: status(
    "Starting worker",
    "info",
    AutorenewRounded,
    "The geometry worker is starting.",
    { animated: true },
  ),

  ready: status(
    "Worker ready",
    "success",
    MemoryRounded,
    "The geometry worker reports readiness.",
  ),

  busy: status(
    "Worker busy",
    "info",
    AutorenewRounded,
    "The worker is executing an operation.",
    { animated: true },
  ),

  cancelling: status(
    "Cancelling",
    "warning",
    AutorenewRounded,
    "Cancellation has been requested.",
    { animated: true },
  ),

  terminated: status(
    "Worker terminated",
    "default",
    RemoveCircleOutlineRounded,
    "The worker has been terminated.",
    { terminal: true },
  ),

  timeout: status(
    "Worker timeout",
    "error",
    AccessTimeRounded,
    "The worker operation exceeded its allowed duration.",
    { priority: 100 },
  ),

  failed: status(
    "Worker failed",
    "error",
    ErrorOutlineRounded,
    "The geometry worker reported a failure.",
    { priority: 100 },
  ),
});

/* =========================================================
 * 10. Gemstone status registry
 * ======================================================= */

export const GEMSTONE_STATUS_REGISTRY = Object.freeze({
  reserved: status(
    "Reserved",
    "warning",
    LockOutlined,
    "The gemstone is reserved.",
  ),

  selected: status(
    "Selected",
    "primary",
    DiamondOutlined,
    "The gemstone is currently selected.",
  ),

  placed: status(
    "Placed",
    "success",
    DiamondOutlined,
    "The gemstone has been placed in the design.",
  ),

  unplaced: status(
    "Not placed",
    "default",
    DiamondOutlined,
    "The gemstone has not been placed in the design.",
  ),

  "out-of-stock": status(
    "Out of stock",
    "error",
    Inventory2Outlined,
    "The gemstone is reported as out of stock.",
  ),

  "invalid-dimensions": status(
    "Invalid dimensions",
    "error",
    ErrorOutlineRounded,
    "The gemstone dimensions failed validation.",
    { priority: 100 },
  ),
});

/* =========================================================
 * 11. Material status registry
 * ======================================================= */

export const MATERIAL_STATUS_REGISTRY = Object.freeze({
  assigned: status(
    "Material assigned",
    "success",
    LayersOutlined,
    "A material has been assigned.",
  ),

  unassigned: status(
    "No material",
    "default",
    LayersOutlined,
    "No material has been assigned.",
  ),

  "missing-density": status(
    "Density missing",
    "warning",
    WarningAmberRounded,
    "Material density is required for weight estimation.",
    { priority: 60 },
  ),

  "invalid-density": status(
    "Invalid density",
    "error",
    ErrorOutlineRounded,
    "The material density failed validation.",
    { priority: 90 },
  ),

  "price-unavailable": status(
    "Price unavailable",
    "warning",
    WarningAmberRounded,
    "A material price is not currently available.",
  ),
});

/* =========================================================
 * 12. Rendering status registry
 * ======================================================= */

export const RENDERING_STATUS_REGISTRY = Object.freeze({
  idle: status(
    "Renderer idle",
    "default",
    CircleOutlined,
    "No rendering operation is running.",
  ),

  preparing: status(
    "Preparing render",
    "info",
    AutorenewRounded,
    "The scene is being prepared for rendering.",
    { animated: true },
  ),

  rendering: status(
    "Rendering",
    "info",
    AutorenewRounded,
    "The rendering operation is in progress.",
    { animated: true },
  ),

  completed: status(
    "Render completed",
    "success",
    CheckCircleOutlineRounded,
    "The rendering operation has completed.",
    { terminal: true },
  ),

  preview: status(
    "Render preview",
    "info",
    ViewInArOutlined,
    "A preview render is available.",
  ),

  failed: status(
    "Render failed",
    "error",
    ErrorOutlineRounded,
    "The rendering operation failed.",
    { priority: 100 },
  ),
});

/* =========================================================
 * 13. Manufacturing validation status registry
 *
 * These statuses describe reported validation results.
 * They do not establish manufacturing certification.
 * ======================================================= */

export const MANUFACTURING_STATUS_REGISTRY = Object.freeze({
  "not-checked": status(
    "Not validated",
    "default",
    HelpOutlineRounded,
    "Manufacturing validation has not been performed.",
  ),

  validating: status(
    "Validating",
    "info",
    AutorenewRounded,
    "Manufacturing validation is in progress.",
    { animated: true },
  ),

  passed: status(
    "Checks passed",
    "success",
    FactCheckOutlined,
    "The configured manufacturing checks passed. This is not manufacturing certification.",
  ),

  failed: status(
    "Validation failed",
    "error",
    ErrorOutlineRounded,
    "One or more manufacturing checks failed.",
    { priority: 100 },
  ),

  "review-required": status(
    "Review required",
    "warning",
    FactCheckOutlined,
    "Additional manufacturing review is required.",
    { priority: 70 },
  ),

  "thickness-warning": status(
    "Thickness warning",
    "warning",
    WarningAmberRounded,
    "A configured wall-thickness check reported a warning.",
    { priority: 80 },
  ),

  "clearance-warning": status(
    "Clearance warning",
    "warning",
    WarningAmberRounded,
    "A configured clearance check reported a warning.",
    { priority: 80 },
  ),

  "stone-collision": status(
    "Stone collision",
    "error",
    DiamondOutlined,
    "A gemstone collision has been reported.",
    { priority: 100 },
  ),

  "open-geometry": status(
    "Open geometry",
    "error",
    ViewInArOutlined,
    "The validation process reported open geometry.",
    { priority: 100 },
  ),

  "non-manifold": status(
    "Non-manifold",
    "error",
    WarningAmberRounded,
    "The validation process reported non-manifold geometry.",
    { priority: 100 },
  ),

  unsupported: status(
    "Check unsupported",
    "warning",
    BlockRounded,
    "The requested validation check is unsupported.",
  ),

  unverified: status(
    "Unverified",
    "warning",
    HelpOutlineRounded,
    "Manufacturing suitability has not been verified.",
    { priority: 70 },
  ),
});

/* =========================================================
 * 14. Export status registry
 * ======================================================= */

export const EXPORT_STATUS_REGISTRY = Object.freeze({
  "not-started": status(
    "Not started",
    "default",
    HourglassEmptyRounded,
    "The export operation has not started.",
  ),

  preparing: status(
    "Preparing export",
    "info",
    AutorenewRounded,
    "Export inputs are being prepared.",
    { animated: true },
  ),

  validating: status(
    "Validating export",
    "info",
    FactCheckOutlined,
    "Export validation is in progress.",
    { animated: true },
  ),

  exporting: status(
    "Exporting",
    "info",
    AutorenewRounded,
    "The export operation is in progress.",
    { animated: true },
  ),

  completed: status(
    "Export completed",
    "success",
    DownloadDoneRounded,
    "The consuming export service reports completion.",
    { terminal: true },
  ),

  "download-ready": status(
    "Download ready",
    "success",
    DownloadDoneRounded,
    "An export artifact is reported as available.",
  ),

  failed: status(
    "Export failed",
    "error",
    ErrorOutlineRounded,
    "The export operation failed.",
    { priority: 100 },
  ),

  "unsupported-format": status(
    "Unsupported format",
    "warning",
    BlockRounded,
    "The requested export format is unsupported.",
  ),

  "validation-required": status(
    "Validation required",
    "warning",
    FactCheckOutlined,
    "Additional validation is required before export.",
    { priority: 70 },
  ),
});

/* =========================================================
 * 15. Centralized status registry
 * ======================================================= */

export const STATUS_REGISTRY = Object.freeze({
  general: GENERAL_STATUS_REGISTRY,

  project: Object.freeze({
    ...GENERAL_STATUS_REGISTRY,
    ...PROJECT_STATUS_REGISTRY,
  }),

  geometry: Object.freeze({
    ...GENERAL_STATUS_REGISTRY,
    ...GEOMETRY_STATUS_REGISTRY,
  }),

  kernel: Object.freeze({
    ...GENERAL_STATUS_REGISTRY,
    ...KERNEL_STATUS_REGISTRY,
  }),

  worker: Object.freeze({
    ...GENERAL_STATUS_REGISTRY,
    ...WORKER_STATUS_REGISTRY,
  }),

  gemstone: Object.freeze({
    ...GENERAL_STATUS_REGISTRY,
    ...GEMSTONE_STATUS_REGISTRY,
  }),

  material: Object.freeze({
    ...GENERAL_STATUS_REGISTRY,
    ...MATERIAL_STATUS_REGISTRY,
  }),

  rendering: Object.freeze({
    ...GENERAL_STATUS_REGISTRY,
    ...RENDERING_STATUS_REGISTRY,
  }),

  manufacturing: Object.freeze({
    ...GENERAL_STATUS_REGISTRY,
    ...MANUFACTURING_STATUS_REGISTRY,
  }),

  export: Object.freeze({
    ...GENERAL_STATUS_REGISTRY,
    ...EXPORT_STATUS_REGISTRY,
  }),
});

/* =========================================================
 * 16. Status aliases
 * ======================================================= */

export const STATUS_ALIASES = Object.freeze({
  complete: "completed",
  cancelled: "cancelled",
  canceled: "cancelled",
  inprogress: "in-progress",
  "in-review": "review",
  "under-review": "review",
  "awaiting-review": "review",
  "not-available": "unavailable",
  "not-initialised": "not-initialized",
  initialising: "initializing",
  "not-validated": "not-checked",
  outofstock: "out-of-stock",
  nonmanifold: "non-manifold",
  selfintersection: "self-intersection",
  downloadready: "download-ready",
});

export const STATUS_DOMAIN_ALIASES = Object.freeze({
  default: "general",
  cad: "geometry",
  "cad-geometry": "geometry",
  "cad-kernel": "kernel",
  "geometry-worker": "worker",
  "gemstone-library": "gemstone",
  "material-library": "material",
  render: "rendering",
  validation: "manufacturing",
  "manufacturing-validation": "manufacturing",
  "cad-export": "export",
});

/* =========================================================
 * 17. General utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasContent(value) {
  return (
    value !== undefined && value !== null && value !== false && value !== ""
  );
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function normalizeIdentifier(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
}

function clampNumber(value, fallback, minimum, maximum) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

function renderStatusIcon(icon, props = {}) {
  if (isValidElement(icon)) {
    return icon;
  }

  if (typeof icon === "function" || (isRecord(icon) && icon.$$typeof)) {
    const IconComponent = icon;

    return <IconComponent aria-hidden="true" {...props} />;
  }

  return null;
}

export function mergeStatusChipSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

/* =========================================================
 * 18. Status normalization
 * ======================================================= */

export function normalizeStatusDomain(domain) {
  const normalized = normalizeIdentifier(domain);

  const resolved = hasOwn(STATUS_DOMAIN_ALIASES, normalized)
    ? STATUS_DOMAIN_ALIASES[normalized]
    : normalized;

  return hasOwn(STATUS_REGISTRY, resolved)
    ? resolved
    : STATUS_CHIP_DOMAINS.GENERAL;
}

export function normalizeStatusValue(value) {
  const normalized = normalizeIdentifier(value);

  if (!normalized) {
    return STATUS_CHIP_STATUSES.UNKNOWN;
  }

  return hasOwn(STATUS_ALIASES, normalized)
    ? STATUS_ALIASES[normalized]
    : normalized;
}

export function normalizeStatusChipVariant(variant) {
  return Object.values(STATUS_CHIP_VARIANTS).includes(variant)
    ? variant
    : STATUS_CHIP_DEFAULTS.variant;
}

export function normalizeStatusChipSize(size) {
  return Object.values(STATUS_CHIP_SIZES).includes(size)
    ? size
    : STATUS_CHIP_DEFAULTS.size;
}

export function normalizeStatusChipColor(color) {
  return Object.values(STATUS_CHIP_COLORS).includes(color)
    ? color
    : STATUS_CHIP_COLORS.DEFAULT;
}

/* =========================================================
 * 19. Custom status registry normalization
 * ======================================================= */

export function normalizeCustomStatusRegistry(registry) {
  if (!isRecord(registry)) {
    return Object.freeze({});
  }

  const entries = [];

  for (const [key, value] of Object.entries(registry)) {
    const normalizedKey = normalizeStatusValue(key);

    if (
      !normalizedKey ||
      !isRecord(value) ||
      typeof value.label !== "string" ||
      !value.label.trim()
    ) {
      continue;
    }

    entries.push([
      normalizedKey,

      createStatusDefinition({
        label: value.label.trim(),

        color: normalizeStatusChipColor(value.color),

        icon: value.icon ?? CircleOutlined,

        description:
          typeof value.description === "string" ? value.description : "",

        animated: value.animated === true,

        terminal: value.terminal === true,

        priority: clampNumber(value.priority, 0, 0, 100),
      }),
    ]);
  }

  return Object.freeze(Object.fromEntries(entries));
}

/* =========================================================
 * 20. Status definition resolver
 * ======================================================= */

export function resolveStatusDefinition(
  value,
  {
    domain = "general",
    customRegistry,
    label,
    description,
    color,
    icon,
    animated,
  } = {},
) {
  const resolvedDomain = normalizeStatusDomain(domain);

  const normalizedStatus = normalizeStatusValue(value);

  const registry = STATUS_REGISTRY[resolvedDomain];

  const custom = normalizeCustomStatusRegistry(customRegistry);

  const customDefinition = hasOwn(custom, normalizedStatus)
    ? custom[normalizedStatus]
    : null;

  const registeredDefinition = hasOwn(registry, normalizedStatus)
    ? registry[normalizedStatus]
    : null;

  const definition =
    customDefinition ?? registeredDefinition ?? GENERAL_STATUS_REGISTRY.unknown;

  const recognized = Boolean(customDefinition || registeredDefinition);

  return {
    status: recognized ? normalizedStatus : STATUS_CHIP_STATUSES.UNKNOWN,

    originalStatus: normalizedStatus,

    domain: resolvedDomain,

    recognized,

    custom: Boolean(customDefinition),

    label: label ?? definition.label,

    description: description ?? definition.description,

    color:
      color === undefined ? definition.color : normalizeStatusChipColor(color),

    icon: icon === false ? null : (icon ?? definition.icon),

    animated: typeof animated === "boolean" ? animated : definition.animated,

    terminal: definition.terminal,

    priority: definition.priority,
  };
}

/* =========================================================
 * 21. Status registry query helpers
 * ======================================================= */

export function getStatusRegistry(domain = "general") {
  return STATUS_REGISTRY[normalizeStatusDomain(domain)];
}

export function getAvailableStatuses(domain = "general") {
  return Object.freeze(Object.keys(getStatusRegistry(domain)));
}

export function getStatusLabel(value, options = {}) {
  return resolveStatusDefinition(value, options).label;
}

export function getStatusColor(value, options = {}) {
  return resolveStatusDefinition(value, options).color;
}

export function getStatusDescription(value, options = {}) {
  return resolveStatusDefinition(value, options).description;
}

export function isKnownStatus(value, options = {}) {
  return resolveStatusDefinition(value, options).recognized;
}

export function isTerminalStatus(value, options = {}) {
  return resolveStatusDefinition(value, options).terminal;
}

export function isAnimatedStatus(value, options = {}) {
  return resolveStatusDefinition(value, options).animated;
}

export function getStatusOptions(
  domain = "general",
  { includeUnknown = true, allowedStatuses, customRegistry } = {},
) {
  const registry = {
    ...getStatusRegistry(domain),
    ...normalizeCustomStatusRegistry(customRegistry),
  };

  const allowed = Array.isArray(allowedStatuses)
    ? new Set(allowedStatuses.map(normalizeStatusValue))
    : null;

  return Object.entries(registry)
    .filter(([value]) => {
      if (!includeUnknown && value === "unknown") {
        return false;
      }

      return !allowed || allowed.has(value);
    })
    .map(([value, definition]) => ({
      value,
      label: definition.label,
      color: definition.color,
      description: definition.description,
    }));
}

/* =========================================================
 * 22. Animation definitions
 * ======================================================= */

const statusPulse = keyframes`
  0%, 100% {
    opacity: 1;
  }

  50% {
    opacity: 0.45;
  }
`;

const statusRotate = keyframes`
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
`;

/* =========================================================
 * 23. Centralized Material UI theme integration
 * ======================================================= */

export function resolveStatusChipThemeTokens(
  theme,
  { color = "default", reducedMotion = false } = {},
) {
  const jewelcad = theme.jewelcad ?? {};

  const metadata = jewelcad.metadata ?? {};

  const accessibility = jewelcad.accessibility ?? {};

  const layout = jewelcad.layout ?? {};

  const resolvedColor = normalizeStatusChipColor(color);

  const paletteColor =
    resolvedColor === "default" ? null : theme.palette[resolvedColor];

  const accent = paletteColor?.main ?? theme.palette.text.secondary;

  return {
    mode: theme.palette.mode,

    direction: theme.direction ?? "ltr",

    color: resolvedColor,

    accent,

    light: paletteColor?.light ?? accent,

    dark: paletteColor?.dark ?? accent,

    contrastText: paletteColor?.contrastText ?? theme.palette.background.paper,

    surface: theme.palette.background.paper,

    background: theme.palette.background.default,

    text: theme.palette.text.primary,

    secondaryText: theme.palette.text.secondary,

    disabledText: theme.palette.text.disabled,

    disabledBackground: theme.palette.action.disabledBackground,

    divider: theme.palette.divider,

    focusColor: theme.palette.primary.main,

    radius: clampNumber(layout.panelRadius, 8, 0, 32),

    minimumTouchTarget: clampNumber(
      accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
      44,
      44,
      64,
    ),

    focusRingWidth: clampNumber(accessibility.focusRingWidth, 2, 2, 4),

    focusRingOffset: clampNumber(accessibility.focusRingOffset, 2, 1, 6),

    highContrast:
      jewelcad.highContrast === true || metadata.highContrast === true,

    reducedMotion:
      reducedMotion === true ||
      jewelcad.reducedMotion === true ||
      metadata.reducedMotion === true ||
      accessibility.reducedMotion === true,

    forcedColors:
      jewelcad.forcedColors === true || metadata.forcedColors === true,
  };
}

/* =========================================================
 * 24. Contrast utilities
 *
 * Contrast calculations use the configured palette
 * surface. Custom backgrounds and external sx overrides
 * require separate accessibility verification.
 * ======================================================= */

function safeContrastRatio(foreground, background) {
  try {
    return getContrastRatio(foreground, background);
  } catch {
    return 0;
  }
}

function resolveReadableColor(candidates, background, minimumRatio = 4.5) {
  const colors = candidates.filter(
    (candidate) => typeof candidate === "string" && candidate.length > 0,
  );

  const readable = colors.find(
    (candidate) => safeContrastRatio(candidate, background) >= minimumRatio,
  );

  if (readable) {
    return readable;
  }

  return (
    [...colors].sort(
      (first, second) =>
        safeContrastRatio(second, background) -
        safeContrastRatio(first, background),
    )[0] ?? "#000000"
  );
}

/* =========================================================
 * 25. Variant color resolver
 * ======================================================= */

export function resolveStatusChipColors(
  theme,
  { color = "default", variant = "soft", reducedMotion = false } = {},
) {
  const tokens = resolveStatusChipThemeTokens(theme, {
    color,
    reducedMotion,
  });

  const resolvedVariant = normalizeStatusChipVariant(variant);

  const darkMode = tokens.mode === "dark";

  const semanticText = resolveReadableColor(
    [
      darkMode ? tokens.light : tokens.dark,

      tokens.accent,
      tokens.text,
      "#000000",
      "#FFFFFF",
    ],
    tokens.surface,
    tokens.highContrast ? 7 : 4.5,
  );

  const common = {
    accent: tokens.accent,

    dot: semanticText,

    icon: semanticText,

    focus: tokens.focusColor,
  };

  if (resolvedVariant === STATUS_CHIP_VARIANTS.FILLED) {
    const foreground = resolveReadableColor(
      [tokens.contrastText, "#FFFFFF", "#000000"],
      tokens.accent,
      tokens.highContrast ? 7 : 4.5,
    );

    return {
      ...common,

      foreground,

      background: tokens.accent,

      border: tokens.accent,

      dot: foreground,

      icon: foreground,

      hoverBackground: tokens.accent,
    };
  }

  if (resolvedVariant === STATUS_CHIP_VARIANTS.OUTLINED) {
    return {
      ...common,

      foreground: semanticText,

      background: "transparent",

      border: tokens.highContrast ? semanticText : alpha(tokens.accent, 0.65),

      hoverBackground: alpha(tokens.accent, darkMode ? 0.12 : 0.06),
    };
  }

  if (resolvedVariant === STATUS_CHIP_VARIANTS.MINIMAL) {
    return {
      ...common,

      foreground: semanticText,

      background: "transparent",

      border: "transparent",

      hoverBackground: alpha(tokens.accent, darkMode ? 0.12 : 0.06),
    };
  }

  return {
    ...common,

    foreground: semanticText,

    background: alpha(tokens.accent, darkMode ? 0.14 : 0.08),

    border: tokens.highContrast ? semanticText : alpha(tokens.accent, 0.18),

    hoverBackground: alpha(tokens.accent, darkMode ? 0.2 : 0.14),
  };
}

/* =========================================================
 * 26. Responsive dimensions
 * ======================================================= */

export function resolveStatusChipDimensions(size = "small", options = {}) {
  const normalizedSize = normalizeStatusChipSize(size);

  const sizes = {
    small: {
      height: 24,
      iconSize: 15,
      dotSize: 7,
      fontSize: "0.6875rem",
      paddingInline: 8,
      gap: 4,
    },

    medium: {
      height: 30,
      iconSize: 17,
      dotSize: 8,
      fontSize: "0.75rem",
      paddingInline: 10,
      gap: 5,
    },

    large: {
      height: 36,
      iconSize: 19,
      dotSize: 9,
      fontSize: "0.8125rem",
      paddingInline: 12,
      gap: 6,
    },
  };

  const base = sizes[normalizedSize];

  return {
    height: clampNumber(options.height, base.height, 20, 64),

    iconSize: clampNumber(options.iconSize, base.iconSize, 12, 32),

    dotSize: clampNumber(options.dotSize, base.dotSize, 4, 16),

    fontSize: options.fontSize ?? base.fontSize,

    paddingInline: clampNumber(
      options.paddingInline,
      base.paddingInline,
      4,
      24,
    ),

    gap: clampNumber(options.gap, base.gap, 2, 16),

    minimumTouchTarget: clampNumber(options.minimumTouchTarget, 44, 44, 64),

    maximumLabelWidth: clampNumber(
      options.maximumLabelWidth,
      STATUS_CHIP_DEFAULTS.maximumLabelWidth,
      40,
      1000,
    ),
  };
}

/* =========================================================
 * 27. Component styles
 * ======================================================= */

export function createStatusChipStyles(theme, options = {}) {
  const variant = normalizeStatusChipVariant(options.variant);

  const tokens = resolveStatusChipThemeTokens(theme, options);

  const colors = resolveStatusChipColors(theme, options);

  const dimensions = resolveStatusChipDimensions(options.size, {
    minimumTouchTarget: tokens.minimumTouchTarget,

    ...options.dimensions,
  });

  const interactive = options.interactive === true;

  const animated = options.animated === true && !tokens.reducedMotion;

  const wrapLabel = options.wrapLabel === true;

  const minimal = variant === STATUS_CHIP_VARIANTS.MINIMAL;

  return {
    root: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      verticalAlign: "middle",

      boxSizing: "border-box",

      minWidth: 0,

      maxWidth: "100%",

      height: wrapLabel
        ? "auto"
        : interactive
          ? Math.max(dimensions.height, dimensions.minimumTouchTarget)
          : dimensions.height,

      minHeight: interactive
        ? dimensions.minimumTouchTarget
        : dimensions.height,

      borderRadius: `${Math.max(tokens.radius, dimensions.height / 2)}px`,

      backgroundColor: colors.background,

      color: colors.foreground,

      border: `1px solid ${colors.border}`,

      fontSize: dimensions.fontSize,

      fontWeight: 600,

      lineHeight: 1.4,

      letterSpacing: "0.01em",

      paddingInline: `${
        minimal
          ? Math.max(4, dimensions.paddingInline - 4)
          : dimensions.paddingInline
      }px`,

      paddingBlock: wrapLabel ? "4px" : 0,

      transition: tokens.reducedMotion
        ? "none"
        : theme.transitions.create(
            ["background-color", "border-color", "box-shadow"],
            {
              duration: theme.transitions.duration.shortest,
            },
          ),

      "& .MuiChip-label": {
        display: "flex",

        alignItems: "center",

        minWidth: 0,

        maxWidth: "100%",

        padding: 0,

        overflow: "hidden",

        whiteSpace: wrapLabel ? "normal" : "nowrap",
      },

      "& .MuiChip-deleteIcon": {
        flexShrink: 0,

        color: colors.foreground,

        fontSize: dimensions.iconSize + 3,

        marginInlineStart: "6px",

        marginInlineEnd: 0,

        "&:hover": {
          color: colors.foreground,

          opacity: 0.75,
        },
      },

      "&.MuiChip-clickable:hover": {
        backgroundColor: colors.hoverBackground,
      },

      "&.MuiChip-clickable:active": {
        boxShadow: "none",
      },

      "&.Mui-focusVisible, &:focus-visible": {
        outline: `${tokens.focusRingWidth}px solid ${tokens.focusColor}`,

        outlineOffset: `${tokens.focusRingOffset}px`,
      },

      "&.Mui-disabled": {
        opacity: 1,

        color: tokens.disabledText,

        backgroundColor: tokens.disabledBackground,

        borderColor: tokens.divider,

        "& .MuiChip-deleteIcon": {
          color: tokens.disabledText,
        },
      },

      "@media (forced-colors: active)": {
        color: "CanvasText",

        backgroundColor: "Canvas",

        borderColor: "CanvasText",

        "&.Mui-focusVisible, &:focus-visible": {
          outlineColor: "Highlight",
        },
      },

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",

        "& *": {
          animation: "none !important",
        },
      },
    },

    labelContainer: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      gap: `${dimensions.gap}px`,

      minWidth: 0,

      maxWidth: "100%",
    },

    label: {
      display: "block",

      minWidth: 0,

      maxWidth: `min(100%, ${dimensions.maximumLabelWidth}px)`,

      overflow: wrapLabel ? "visible" : "hidden",

      textOverflow: wrapLabel ? "clip" : "ellipsis",

      whiteSpace: wrapLabel ? "normal" : "nowrap",

      overflowWrap: wrapLabel ? "anywhere" : "normal",

      fontSize: "inherit",

      fontWeight: "inherit",

      lineHeight: "inherit",

      color: "inherit",
    },

    icon: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      width: `${dimensions.iconSize}px`,

      height: `${dimensions.iconSize}px`,

      flexShrink: 0,

      color: "inherit",

      animation: animated ? `${statusRotate} 1.4s linear infinite` : "none",

      "& .MuiSvgIcon-root": {
        fontSize: dimensions.iconSize,
      },
    },

    dot: {
      display: "inline-block",

      width: `${dimensions.dotSize}px`,

      height: `${dimensions.dotSize}px`,

      borderRadius: "50%",

      flexShrink: 0,

      backgroundColor: "currentColor",

      animation: animated ? `${statusPulse} 1.8s ease-in-out infinite` : "none",

      "@media (forced-colors: active)": {
        backgroundColor: "CanvasText",
      },
    },

    tooltipWrapper: {
      display: "inline-flex",

      alignItems: "center",

      verticalAlign: "middle",

      maxWidth: "100%",

      minWidth: 0,
    },

    visuallyHidden: {
      position: "absolute",

      width: "1px",

      height: "1px",

      padding: 0,

      margin: "-1px",

      overflow: "hidden",

      clip: "rect(0, 0, 0, 0)",

      clipPath: "inset(50%)",

      whiteSpace: "nowrap",

      border: 0,
    },
  };
}

/* =========================================================
 * 28. Status dot component
 * ======================================================= */

export const StatusDot = memo(function StatusDot({ styles, sx }) {
  return (
    <Box
      component="span"
      aria-hidden="true"
      data-testid={STATUS_CHIP_TEST_IDS.dot}
      sx={mergeStatusChipSx(styles.dot, sx)}
    />
  );
});

/* =========================================================
 * 29. Status icon component
 * ======================================================= */

export const StatusIcon = memo(function StatusIcon({ icon, styles, sx }) {
  const content = renderStatusIcon(icon);

  if (!content) {
    return null;
  }

  return (
    <Box
      component="span"
      aria-hidden="true"
      data-testid={STATUS_CHIP_TEST_IDS.icon}
      sx={mergeStatusChipSx(styles.icon, sx)}
    >
      {content}
    </Box>
  );
});

/* =========================================================
 * 30. Status label component
 * ======================================================= */

export const StatusChipLabel = memo(function StatusChipLabel({
  label,
  icon,
  showIcon = true,
  showDot = false,
  showLabel = true,
  iconSlot,
  dotSlot,
  labelSlot,
  beforeLabel,
  afterLabel,
  styles,
  labelSx,
  iconSx,
  dotSx,
}) {
  return (
    <Box component="span" sx={styles.labelContainer}>
      {beforeLabel}

      {showDot && (dotSlot ?? <StatusDot styles={styles} sx={dotSx} />)}

      {showIcon &&
        (iconSlot ?? <StatusIcon icon={icon} styles={styles} sx={iconSx} />)}

      {showLabel && (
        <Typography
          component="span"
          data-testid={STATUS_CHIP_TEST_IDS.label}
          sx={mergeStatusChipSx(styles.label, labelSx)}
        >
          {labelSlot ?? label}
        </Typography>
      )}

      {afterLabel}
    </Box>
  );
});

/* =========================================================
 * 31. Status tooltip resolver
 * ======================================================= */

export function resolveStatusChipTooltip(
  definition,
  { tooltip, showTooltip = true, showLabel = true } = {},
) {
  if (!showTooltip || tooltip === false) {
    return null;
  }

  if (hasContent(tooltip)) {
    return tooltip;
  }

  const label =
    typeof definition.label === "string" ? definition.label : "Status";

  const description =
    typeof definition.description === "string" ? definition.description : "";

  if (!showLabel) {
    return description ? `${label} — ${description}` : label;
  }

  return description || label;
}

/* =========================================================
 * 32. StatusChip controller
 * ======================================================= */

export function useStatusChipController(options = {}) {
  const theme = useTheme();

  const systemReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    {
      noSsr: true,
    },
  );

  const definition = resolveStatusDefinition(
    options.status ?? options.value ?? STATUS_CHIP_DEFAULTS.status,
    {
      domain: options.domain,

      customRegistry: options.customRegistry,

      label: options.label,

      description: options.description,

      color: options.color,

      icon: options.icon,

      animated: options.animated,
    },
  );

  const variant = normalizeStatusChipVariant(options.variant);

  const size = normalizeStatusChipSize(options.size);

  const disabled = options.disabled === true;

  const clickable =
    options.clickable !== false && typeof options.onClick === "function";

  const removable =
    options.removable !== false && typeof options.onDelete === "function";

  const interactive = clickable || removable;

  const tokens = resolveStatusChipThemeTokens(theme, {
    color: definition.color,

    reducedMotion: options.reducedMotion === true || systemReducedMotion,
  });

  const animated =
    definition.animated &&
    options.animate !== false &&
    !disabled &&
    !tokens.reducedMotion;

  const styles = createStatusChipStyles(theme, {
    color: definition.color,

    variant,

    size,

    interactive,

    animated,

    reducedMotion: tokens.reducedMotion,

    wrapLabel: options.wrapLabel,

    dimensions: {
      ...options.dimensions,

      maximumLabelWidth:
        options.maximumLabelWidth ?? options.dimensions?.maximumLabelWidth,
    },
  });

  const context = {
    id: options.id,

    status: definition.status,

    originalStatus: definition.originalStatus,

    domain: definition.domain,

    label: definition.label,

    color: definition.color,

    recognized: definition.recognized,

    data: options.data,
  };

  const handleClick = (event) => {
    if (disabled || !clickable) {
      return;
    }

    options.onClick?.(event, context);
  };

  const handleDelete = (event) => {
    event.stopPropagation();

    if (disabled || !removable) {
      return;
    }

    options.onDelete?.(event, context);
  };

  return {
    definition,
    variant,
    size,
    disabled,
    clickable,
    removable,
    interactive,
    animated,
    tokens,
    styles,
    context,
    handleClick,
    handleDelete,
  };
}

/* =========================================================
 * 33. Main StatusChip component
 *
 * StatusChip is presentation-only.
 *
 * It does not:
 * - Change project lifecycle states
 * - Validate CAD geometry
 * - Start or stop CAD workers
 * - Certify manufacturing suitability
 * - Perform API or database mutations
 *
 * Status values must be supplied by consuming modules.
 * ======================================================= */

const StatusChip = memo(
  forwardRef(function StatusChip(
    {
      id,

      status: statusValue,

      value,

      domain = STATUS_CHIP_DEFAULTS.domain,

      label,

      description,

      color,

      icon,

      customRegistry,

      variant = STATUS_CHIP_DEFAULTS.variant,

      size = STATUS_CHIP_DEFAULTS.size,

      showIcon = STATUS_CHIP_DEFAULTS.showIcon,

      showDot = STATUS_CHIP_DEFAULTS.showDot,

      showLabel = STATUS_CHIP_DEFAULTS.showLabel,

      showTooltip = STATUS_CHIP_DEFAULTS.showTooltip,

      tooltip,

      tooltipPlacement = "top",

      tooltipEnterDelay = STATUS_CHIP_DEFAULTS.tooltipEnterDelay,

      tooltipLeaveDelay = STATUS_CHIP_DEFAULTS.tooltipLeaveDelay,

      animate = STATUS_CHIP_DEFAULTS.animate,

      animated,

      reducedMotion = false,

      clickable,

      removable,

      disabled = STATUS_CHIP_DEFAULTS.disabled,

      onClick,

      onDelete,

      deleteIcon,

      deleteLabel,

      data,

      announce = STATUS_CHIP_DEFAULTS.announce,

      announcement,

      ariaLabel,

      wrapLabel = false,

      maximumLabelWidth,

      dimensions,

      iconSlot,

      dotSlot,

      labelSlot,

      beforeLabel,

      afterLabel,

      labelSx,

      iconSx,

      dotSx,

      tooltipSx,

      sx,

      className,

      "data-testid": testId = STATUS_CHIP_TEST_IDS.root,
    },
    ref,
  ) {
    const generatedId = useId();

    const chipId = id ?? `jewelcad-status-chip-${generatedId}`;

    const controller = useStatusChipController({
      id: chipId,

      status: statusValue,

      value,
      domain,
      label,
      description,
      color,
      icon,
      customRegistry,
      variant,
      size,
      animate,
      animated,
      reducedMotion,
      clickable,
      removable,
      disabled,
      onClick,
      onDelete,
      data,
      wrapLabel,
      maximumLabelWidth,
      dimensions,
    });

    const { definition, styles, tokens } = controller;

    const plainLabel =
      typeof definition.label === "string"
        ? definition.label
        : getStatusLabel(definition.status, {
            domain: definition.domain,

            customRegistry,
          });

    const accessibleLabel =
      ariaLabel ??
      (controller.removable
        ? `${plainLabel}. ${
            deleteLabel ?? "Press Delete or Backspace to remove."
          }`
        : plainLabel);

    const resolvedTooltip = resolveStatusChipTooltip(definition, {
      tooltip,
      showTooltip,
      showLabel,
    });

    const resolvedDeleteIcon = renderStatusIcon(deleteIcon);

    const chip = (
      <Chip
        ref={ref}
        id={chipId}
        className={className}
        component={controller.interactive ? "div" : "span"}
        variant={
          controller.variant === STATUS_CHIP_VARIANTS.OUTLINED
            ? "outlined"
            : "filled"
        }
        size={controller.size === STATUS_CHIP_SIZES.SMALL ? "small" : "medium"}
        clickable={controller.clickable}
        disabled={controller.disabled}
        onClick={controller.clickable ? controller.handleClick : undefined}
        onDelete={controller.removable ? controller.handleDelete : undefined}
        deleteIcon={resolvedDeleteIcon ?? undefined}
        label={
          <StatusChipLabel
            label={definition.label}
            icon={definition.icon}
            showIcon={showIcon}
            showDot={showDot}
            showLabel={showLabel}
            iconSlot={iconSlot}
            dotSlot={dotSlot}
            labelSlot={labelSlot}
            beforeLabel={beforeLabel}
            afterLabel={afterLabel}
            styles={styles}
            labelSx={labelSx}
            iconSx={iconSx}
            dotSx={dotSx}
          />
        }
        aria-label={accessibleLabel}
        data-testid={testId}
        data-status={definition.status}
        data-domain={definition.domain}
        data-variant={controller.variant}
        data-size={controller.size}
        data-theme={tokens.mode}
        data-recognized={String(definition.recognized)}
        data-animated={String(controller.animated)}
        sx={mergeStatusChipSx(styles.root, sx)}
      />
    );

    return (
      <>
        {hasContent(resolvedTooltip) ? (
          <Tooltip
            title={resolvedTooltip}
            placement={tooltipPlacement}
            enterDelay={tooltipEnterDelay}
            leaveDelay={tooltipLeaveDelay}
            describeChild
            disableInteractive
            arrow
            slotProps={{
              tooltip: {
                sx: tooltipSx,
              },

              transition: {
                timeout: tokens.reducedMotion ? 0 : undefined,
              },
            }}
          >
            {controller.disabled ? (
              <Box component="span" sx={styles.tooltipWrapper}>
                {chip}
              </Box>
            ) : (
              chip
            )}
          </Tooltip>
        ) : (
          chip
        )}

        {announce && (
          <Box
            component="span"
            role="status"
            aria-live="polite"
            aria-atomic="true"
            data-testid={STATUS_CHIP_TEST_IDS.announcement}
            sx={styles.visuallyHidden}
          >
            {announcement ?? `Status: ${plainLabel}`}
          </Box>
        )}
      </>
    );
  }),
);

StatusChip.displayName = "StatusChip";

/* =========================================================
 * 34. Status group normalization
 * ======================================================= */

export function normalizeStatusGroupItems(
  items,
  {
    domain = "general",
    customRegistry,
    deduplicate = false,
    sortByPriority = false,
  } = {},
) {
  if (!Array.isArray(items)) {
    return [];
  }

  const normalized = [];

  const usedIds = new Set();

  const usedStatuses = new Set();

  items.forEach((item, index) => {
    const source =
      typeof item === "string"
        ? { status: item }
        : isRecord(item)
          ? item
          : null;

    if (!source) {
      return;
    }

    const definition = resolveStatusDefinition(source.status ?? source.value, {
      domain: source.domain ?? domain,

      customRegistry: source.customRegistry ?? customRegistry,

      label: source.label,

      color: source.color,
    });

    const statusKey = `${definition.domain}:${definition.originalStatus}`;

    if (deduplicate && usedStatuses.has(statusKey)) {
      return;
    }

    const baseId =
      typeof source.id === "string" || typeof source.id === "number"
        ? String(source.id)
        : `${statusKey}-${index}`;

    let id = baseId;

    let suffix = 1;

    while (usedIds.has(id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }

    usedIds.add(id);

    usedStatuses.add(statusKey);

    normalized.push({
      ...source,

      id,

      status: definition.originalStatus,

      domain: definition.domain,

      priority: definition.priority,

      originalIndex: index,
    });
  });

  if (sortByPriority) {
    normalized.sort(
      (first, second) =>
        second.priority - first.priority ||
        first.originalIndex - second.originalIndex,
    );
  }

  return normalized;
}

/* =========================================================
 * 35. Status group summary
 * ======================================================= */

export function summarizeStatusGroup(items, options = {}) {
  const normalized = normalizeStatusGroupItems(items, options);

  const counts = {
    default: 0,
    primary: 0,
    secondary: 0,
    success: 0,
    warning: 0,
    error: 0,
    info: 0,
  };

  let animatedCount = 0;

  let unknownCount = 0;

  let terminalCount = 0;

  normalized.forEach((item) => {
    const definition = resolveStatusDefinition(item.status, {
      domain: item.domain,

      customRegistry: item.customRegistry ?? options.customRegistry,

      color: item.color,

      animated: item.animated,
    });

    counts[definition.color] += 1;

    if (definition.animated) {
      animatedCount += 1;
    }

    if (definition.terminal) {
      terminalCount += 1;
    }

    if (!definition.recognized || definition.status === "unknown") {
      unknownCount += 1;
    }
  });

  return Object.freeze({
    total: normalized.length,

    counts: Object.freeze(counts),

    animatedCount,

    terminalCount,

    unknownCount,

    hasErrors: counts.error > 0,

    hasWarnings: counts.warning > 0,
  });
}

/* =========================================================
 * 36. Status group component
 * ======================================================= */

export const StatusChipGroup = memo(
  forwardRef(function StatusChipGroup(
    {
      id,

      items,

      statuses,

      domain = "general",

      customRegistry,

      variant = "soft",

      size = "small",

      direction = "row",

      spacing = 0.75,

      wrap = true,

      maximumVisible,

      deduplicate = false,

      sortByPriority = false,

      showIcon = true,

      showDot = false,

      showTooltip = true,

      animate = true,

      disabled = false,

      ariaLabel = "Statuses",

      overflowLabel,

      onItemClick,

      onItemDelete,

      onOverflowClick,

      renderItem,

      emptySlot = null,

      overflowSlot,

      chipProps = {},

      chipSx,

      overflowSx,

      sx,
    },
    ref,
  ) {
    const generatedId = useId();

    const groupId = id ?? `jewelcad-status-group-${generatedId}`;

    const normalized = normalizeStatusGroupItems(items ?? statuses, {
      domain,
      customRegistry,
      deduplicate,
      sortByPriority,
    });

    const limit = Number.isSafeInteger(maximumVisible)
      ? Math.max(0, maximumVisible)
      : normalized.length;

    const visibleItems = normalized.slice(0, limit);

    const hiddenItems = normalized.slice(limit);

    if (!normalized.length) {
      return emptySlot;
    }

    const hiddenLabels = hiddenItems.map((item) => {
      const label =
        item.label ??
        getStatusLabel(item.status, {
          domain: item.domain,

          customRegistry: item.customRegistry ?? customRegistry,
        });

      return typeof label === "string" ? label : item.status;
    });

    const overflowContext = {
      count: hiddenItems.length,

      items: hiddenItems,

      labels: hiddenLabels,
    };

    const resolvedOverflowLabel =
      typeof overflowLabel === "function"
        ? overflowLabel(overflowContext)
        : (overflowLabel ?? `+${hiddenItems.length}`);

    return (
      <Stack
        ref={ref}
        id={groupId}
        role="group"
        aria-label={ariaLabel}
        direction={direction}
        spacing={spacing}
        useFlexGap
        data-testid={STATUS_CHIP_TEST_IDS.group}
        sx={mergeStatusChipSx(
          {
            alignItems: direction === "column" ? "flex-start" : "center",

            flexWrap: wrap ? "wrap" : "nowrap",

            minWidth: 0,

            maxWidth: "100%",
          },
          sx,
        )}
      >
        {visibleItems.map((item, index) => {
          const resolvedProps = {
            domain: item.domain,

            customRegistry: item.customRegistry ?? customRegistry,

            variant,

            size,

            showIcon,

            showDot,

            showTooltip,

            animate,

            ...chipProps,

            ...item,

            id: `${groupId}-${item.id}`,

            disabled:
              disabled || chipProps.disabled === true || item.disabled === true,

            onClick:
              item.onClick ??
              (typeof onItemClick === "function"
                ? (event, context) => {
                    onItemClick(item, event, context);
                  }
                : chipProps.onClick),

            onDelete:
              item.onDelete ??
              (typeof onItemDelete === "function"
                ? (event, context) => {
                    onItemDelete(item, event, context);
                  }
                : chipProps.onDelete),

            sx: mergeStatusChipSx(chipSx, chipProps.sx, item.sx),
          };

          return (
            <Box
              key={item.id}
              component="span"
              sx={{
                display: "inline-flex",
                minWidth: 0,
                maxWidth: "100%",
              }}
            >
              {typeof renderItem === "function" ? (
                renderItem(item, index, resolvedProps)
              ) : (
                <StatusChip {...resolvedProps} />
              )}
            </Box>
          );
        })}

        {hiddenItems.length > 0 &&
          (typeof overflowSlot === "function"
            ? overflowSlot(overflowContext)
            : (overflowSlot ?? (
                <StatusChip
                  status="unknown"
                  label={resolvedOverflowLabel}
                  ariaLabel={`${hiddenItems.length} additional statuses`}
                  description={hiddenLabels.join(", ")}
                  tooltip={hiddenLabels.join(", ")}
                  showTooltip={showTooltip}
                  showIcon={false}
                  showDot={false}
                  variant="outlined"
                  size={size}
                  disabled={disabled}
                  clickable={typeof onOverflowClick === "function"}
                  onClick={
                    typeof onOverflowClick === "function"
                      ? (event) => {
                          onOverflowClick(overflowContext, event);
                        }
                      : undefined
                  }
                  data-testid={STATUS_CHIP_TEST_IDS.overflow}
                  sx={overflowSx}
                />
              )))}
      </Stack>
    );
  }),
);

StatusChipGroup.displayName = "StatusChipGroup";

/* =========================================================
 * 37. Visual variant factory
 * ======================================================= */

function createStatusChipVariant(displayName, variant, defaults = {}) {
  const Component = memo(
    forwardRef(function StatusChipVariant(props, ref) {
      return (
        <StatusChip {...defaults} {...props} ref={ref} variant={variant} />
      );
    }),
  );

  Component.displayName = displayName;

  return Component;
}

/* =========================================================
 * 38. Visual variants
 * ======================================================= */

export const FilledStatusChip = createStatusChipVariant(
  "FilledStatusChip",
  STATUS_CHIP_VARIANTS.FILLED,
);

export const OutlinedStatusChip = createStatusChipVariant(
  "OutlinedStatusChip",
  STATUS_CHIP_VARIANTS.OUTLINED,
);

export const SoftStatusChip = createStatusChipVariant(
  "SoftStatusChip",
  STATUS_CHIP_VARIANTS.SOFT,
);

export const MinimalStatusChip = createStatusChipVariant(
  "MinimalStatusChip",
  STATUS_CHIP_VARIANTS.MINIMAL,
  {
    showIcon: false,
    showDot: true,
  },
);

/* =========================================================
 * 39. Domain-specific component factory
 * ======================================================= */

function createDomainStatusChip(displayName, domain, defaults = {}) {
  const Component = memo(
    forwardRef(function DomainStatusChip(props, ref) {
      return <StatusChip {...defaults} {...props} ref={ref} domain={domain} />;
    }),
  );

  Component.displayName = displayName;

  return Component;
}

/* =========================================================
 * 40. Domain-specific status chips
 * ======================================================= */

export const ProjectStatusChip = createDomainStatusChip(
  "ProjectStatusChip",
  STATUS_CHIP_DOMAINS.PROJECT,
);

export const GeometryStatusChip = createDomainStatusChip(
  "GeometryStatusChip",
  STATUS_CHIP_DOMAINS.GEOMETRY,
  {
    variant: "soft",
  },
);

export const CadKernelStatusChip = createDomainStatusChip(
  "CadKernelStatusChip",
  STATUS_CHIP_DOMAINS.KERNEL,
  {
    variant: "soft",
    showDot: true,
  },
);

export const GeometryWorkerStatusChip = createDomainStatusChip(
  "GeometryWorkerStatusChip",
  STATUS_CHIP_DOMAINS.WORKER,
  {
    variant: "soft",
    showDot: true,
  },
);

export const GemstoneStatusChip = createDomainStatusChip(
  "GemstoneStatusChip",
  STATUS_CHIP_DOMAINS.GEMSTONE,
);

export const MaterialStatusChip = createDomainStatusChip(
  "MaterialStatusChip",
  STATUS_CHIP_DOMAINS.MATERIAL,
);

export const RenderingStatusChip = createDomainStatusChip(
  "RenderingStatusChip",
  STATUS_CHIP_DOMAINS.RENDERING,
);

export const ManufacturingStatusChip = createDomainStatusChip(
  "ManufacturingStatusChip",
  STATUS_CHIP_DOMAINS.MANUFACTURING,
);

export const ExportStatusChip = createDomainStatusChip(
  "ExportStatusChip",
  STATUS_CHIP_DOMAINS.EXPORT,
);

/* =========================================================
 * 41. Fixed status component factory
 * ======================================================= */

function createFixedStatusChip(displayName, fixedStatus, defaults = {}) {
  const Component = memo(
    forwardRef(function FixedStatusChip(props, ref) {
      return (
        <StatusChip {...defaults} {...props} ref={ref} status={fixedStatus} />
      );
    }),
  );

  Component.displayName = displayName;

  return Component;
}

/* =========================================================
 * 42. General fixed status components
 * ======================================================= */

export const ActiveStatusChip = createFixedStatusChip(
  "ActiveStatusChip",
  "active",
);

export const InactiveStatusChip = createFixedStatusChip(
  "InactiveStatusChip",
  "inactive",
);

export const PendingStatusChip = createFixedStatusChip(
  "PendingStatusChip",
  "pending",
);

export const ApprovedStatusChip = createFixedStatusChip(
  "ApprovedStatusChip",
  "approved",
);

export const RejectedStatusChip = createFixedStatusChip(
  "RejectedStatusChip",
  "rejected",
);

export const DraftStatusChip = createFixedStatusChip(
  "DraftStatusChip",
  "draft",
);

export const ArchivedStatusChip = createFixedStatusChip(
  "ArchivedStatusChip",
  "archived",
);

export const CompletedStatusChip = createFixedStatusChip(
  "CompletedStatusChip",
  "completed",
);

export const ProcessingStatusChip = createFixedStatusChip(
  "ProcessingStatusChip",
  "processing",
  {
    animate: true,
  },
);

export const SuccessStatusChip = createFixedStatusChip(
  "SuccessStatusChip",
  "success",
);

export const WarningStatusChip = createFixedStatusChip(
  "WarningStatusChip",
  "warning",
);

export const ErrorStatusChip = createFixedStatusChip(
  "ErrorStatusChip",
  "error",
);

export const OnlineStatusChip = createFixedStatusChip(
  "OnlineStatusChip",
  "online",
  {
    showDot: true,
    showIcon: false,
  },
);

export const OfflineStatusChip = createFixedStatusChip(
  "OfflineStatusChip",
  "offline",
  {
    showDot: true,
    showIcon: false,
  },
);

export const UnknownStatusChip = createFixedStatusChip(
  "UnknownStatusChip",
  "unknown",
);

/* =========================================================
 * 43. Connectivity status chip
 *
 * Connectivity is supplied by the consuming module.
 * Browser network availability does not establish
 * backend or database availability.
 * ======================================================= */

export const ConnectivityStatusChip = memo(
  forwardRef(function ConnectivityStatusChip(
    {
      online,

      verified = false,

      status: explicitStatus,

      ...props
    },
    ref,
  ) {
    const resolvedStatus =
      explicitStatus ??
      (verified && typeof online === "boolean"
        ? online
          ? "online"
          : "offline"
        : "unknown");

    return (
      <StatusChip
        showDot
        showIcon={false}
        {...props}
        ref={ref}
        domain="general"
        status={resolvedStatus}
        icon={
          props.icon ??
          (resolvedStatus === "offline" ? WifiOffRounded : undefined)
        }
      />
    );
  }),
);

/* =========================================================
 * 44. CAD workspace status chip
 * ======================================================= */

export const WorkspaceStatusChip = memo(
  forwardRef(function WorkspaceStatusChip(props, ref) {
    return (
      <StatusChip
        domain="geometry"
        variant="minimal"
        size="small"
        showDot
        showIcon={false}
        {...props}
        ref={ref}
      />
    );
  }),
);

/* =========================================================
 * 45. Configuration validation
 * ======================================================= */

export function validateStatusChipConfiguration(configuration = {}) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,

      errors: ["StatusChip configuration must be an object."],

      warnings: [],
    };
  }

  const enumRules = [
    {
      key: "variant",

      values: Object.values(STATUS_CHIP_VARIANTS),
    },

    {
      key: "size",

      values: Object.values(STATUS_CHIP_SIZES),
    },

    {
      key: "color",

      values: Object.values(STATUS_CHIP_COLORS),
    },
  ];

  enumRules.forEach((rule) => {
    if (
      configuration[rule.key] !== undefined &&
      !rule.values.includes(configuration[rule.key])
    ) {
      errors.push(`Invalid ${rule.key}.`);
    }
  });

  const booleanProperties = [
    "showIcon",
    "showDot",
    "showLabel",
    "showTooltip",
    "animate",
    "animated",
    "clickable",
    "removable",
    "disabled",
    "reducedMotion",
    "announce",
    "wrapLabel",
  ];

  booleanProperties.forEach((key) => {
    if (
      configuration[key] !== undefined &&
      typeof configuration[key] !== "boolean"
    ) {
      errors.push(`${key} must be a boolean.`);
    }
  });

  const callbacks = ["onClick", "onDelete"];

  callbacks.forEach((key) => {
    if (
      configuration[key] !== undefined &&
      configuration[key] !== null &&
      typeof configuration[key] !== "function"
    ) {
      errors.push(`${key} must be a function.`);
    }
  });

  const definition = resolveStatusDefinition(
    configuration.status ?? configuration.value ?? "unknown",
    configuration,
  );

  if (!definition.recognized) {
    warnings.push(
      "Unrecognized status. The unknown status fallback will be used.",
    );
  }

  if (
    configuration.clickable === true &&
    typeof configuration.onClick !== "function"
  ) {
    warnings.push("Clickable behavior requires an onClick callback.");
  }

  if (
    configuration.removable === true &&
    typeof configuration.onDelete !== "function"
  ) {
    warnings.push("Removable behavior requires an onDelete callback.");
  }

  if (configuration.showLabel === false && !configuration.ariaLabel) {
    warnings.push(
      "Provide an explicit accessible label for icon-only status chips.",
    );
  }

  if (
    configuration.showLabel === false &&
    configuration.showIcon === false &&
    configuration.showDot !== true &&
    !configuration.beforeLabel &&
    !configuration.afterLabel
  ) {
    warnings.push("The chip has no standard visible status indicator.");
  }

  if (
    configuration.showLabel === false &&
    configuration.showTooltip === false
  ) {
    warnings.push(
      "An icon-only status without a tooltip may be difficult to interpret.",
    );
  }

  if (
    configuration.customRegistry !== undefined &&
    !isRecord(configuration.customRegistry)
  ) {
    errors.push("customRegistry must be an object.");
  }

  if (
    configuration.maximumLabelWidth !== undefined &&
    (typeof configuration.maximumLabelWidth !== "number" ||
      !Number.isFinite(configuration.maximumLabelWidth) ||
      configuration.maximumLabelWidth < 40)
  ) {
    errors.push("maximumLabelWidth must be a finite number of at least 40.");
  }

  if (
    configuration.domain !== undefined &&
    normalizeStatusDomain(configuration.domain) === "general" &&
    !["general", "default"].includes(normalizeIdentifier(configuration.domain))
  ) {
    warnings.push(
      "Unrecognized status domain. The general registry will be used.",
    );
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 46. Status registry diagnostics
 * ======================================================= */

export function getStatusRegistryDiagnostics() {
  const domains = Object.entries(STATUS_REGISTRY).map(([domain, registry]) => ({
    domain,

    registeredStatuses: Object.keys(registry).length,

    animatedStatuses: Object.values(registry).filter(
      (definition) => definition.animated,
    ).length,
  }));

  return Object.freeze({
    totalDomains: domains.length,

    totalRegistryEntries: domains.reduce(
      (total, domain) => total + domain.registeredStatuses,
      0,
    ),

    domains: Object.freeze(domains.map((domain) => Object.freeze(domain))),
  });
}

/* =========================================================
 * 47. Component diagnostics
 * ======================================================= */

export function getStatusChipDiagnostics() {
  return Object.freeze({
    component: "StatusChip",

    version: STATUS_CHIP_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    variants: Object.freeze(Object.values(STATUS_CHIP_VARIANTS)),

    sizes: Object.freeze(Object.values(STATUS_CHIP_SIZES)),

    domains: Object.freeze(Object.values(STATUS_CHIP_DOMAINS)),

    registry: getStatusRegistryDiagnostics(),

    capabilities: Object.freeze({
      centralizedStatusRegistry: true,

      generalStatuses: true,

      projectLifecycleStatuses: true,

      cadGeometryStatuses: true,

      cadKernelStatuses: true,

      geometryWorkerStatuses: true,

      gemstoneStatuses: true,

      materialStatuses: true,

      renderingStatuses: true,

      manufacturingStatuses: true,

      exportStatuses: true,

      customStatusRegistry: true,

      statusAliases: true,

      unknownStatusFallback: true,

      customLabels: true,

      customIcons: true,

      semanticColors: true,

      customTooltips: true,

      statusDots: true,

      animatedIndicators: true,

      clickableChips: true,

      removableChips: true,

      statusGroups: true,

      groupOverflow: true,

      groupDeduplication: true,

      groupPrioritySorting: true,

      statusSummaries: true,

      customSlots: true,

      centralizedTheme: true,

      lightTheme: true,

      darkTheme: true,

      systemTheme: true,

      rtlSupport: true,

      reducedMotion: true,

      forcedColorsStyles: true,

      accessibleLabels: true,

      optionalLiveAnnouncements: true,

      paletteContrastSelection: true,

      additionalDependencies: false,

      automaticStatusTransitions: false,

      automaticBackendMutations: false,

      automaticGeometryValidation: false,

      manufacturingCertification: false,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,

      localImplementationVerified: false,

      runtimeVerified: false,

      integrationVerified: false,

      accessibilityCertified: false,

      browserCompatibilityVerified: false,

      automatedTestingDeferred: true,

      nativeCadOperationsVerified: false,
    }),
  });
}

/* =========================================================
 * 48. Compatibility aliases
 * ======================================================= */

export const StatusBadge = StatusChip;

export const StateChip = StatusChip;

export const StateBadge = StatusChip;

export const StatusIndicator = StatusChip;

export const ProjectStatusBadge = ProjectStatusChip;

export const CadStatusChip = GeometryStatusChip;

export const CadGeometryStatusChip = GeometryStatusChip;

export const KernelStatusChip = CadKernelStatusChip;

export const WorkerStatusChip = GeometryWorkerStatusChip;

export const RenderStatusChip = RenderingStatusChip;

export const ValidationStatusChip = ManufacturingStatusChip;

export const ManufacturingValidationStatusChip = ManufacturingStatusChip;

export const CadExportStatusChip = ExportStatusChip;

export const StatusGroup = StatusChipGroup;

export const StatusBadgeGroup = StatusChipGroup;

export const validateStatusChip = validateStatusChipConfiguration;

/* =========================================================
 * 49. Centralized StatusChip service
 * ======================================================= */

export const statusChipService = Object.freeze({
  version: STATUS_CHIP_VERSION,

  defaults: STATUS_CHIP_DEFAULTS,

  variants: STATUS_CHIP_VARIANTS,

  sizes: STATUS_CHIP_SIZES,

  domains: STATUS_CHIP_DOMAINS,

  colors: STATUS_CHIP_COLORS,

  statuses: STATUS_CHIP_STATUSES,

  registry: STATUS_REGISTRY,

  aliases: STATUS_ALIASES,

  domainAliases: STATUS_DOMAIN_ALIASES,

  projectStatuses: PROJECT_STATUSES,

  geometryStatuses: GEOMETRY_STATUSES,

  kernelStatuses: KERNEL_STATUSES,

  workerStatuses: WORKER_STATUSES,

  gemstoneStatuses: GEMSTONE_STATUSES,

  materialStatuses: MATERIAL_STATUSES,

  renderingStatuses: RENDERING_STATUSES,

  manufacturingStatuses: MANUFACTURING_STATUSES,

  exportStatuses: EXPORT_STATUSES,

  normalizeDomain: normalizeStatusDomain,

  normalizeStatus: normalizeStatusValue,

  normalizeVariant: normalizeStatusChipVariant,

  normalizeSize: normalizeStatusChipSize,

  normalizeColor: normalizeStatusChipColor,

  normalizeCustomRegistry: normalizeCustomStatusRegistry,

  resolveDefinition: resolveStatusDefinition,

  getRegistry: getStatusRegistry,

  getAvailableStatuses,

  getStatusOptions,

  getLabel: getStatusLabel,

  getColor: getStatusColor,

  getDescription: getStatusDescription,

  isKnownStatus,

  isTerminalStatus,

  isAnimatedStatus,

  resolveThemeTokens: resolveStatusChipThemeTokens,

  resolveColors: resolveStatusChipColors,

  resolveDimensions: resolveStatusChipDimensions,

  createStyles: createStatusChipStyles,

  resolveTooltip: resolveStatusChipTooltip,

  normalizeGroupItems: normalizeStatusGroupItems,

  summarizeGroup: summarizeStatusGroup,

  validateConfiguration: validateStatusChipConfiguration,

  getRegistryDiagnostics: getStatusRegistryDiagnostics,

  getDiagnostics: getStatusChipDiagnostics,
});

/* =========================================================
 * 50. Default export
 * ======================================================= */

export default StatusChip;

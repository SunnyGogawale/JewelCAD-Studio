/**
 * JewelCAD Studio
 *
 * File:
 * web/src/features/cad/utils/workspaceAcceptance.js
 *
 * Phase 4 — CAD Workspace Foundation
 * Step 4.3.6 — Final Acceptance & Integration Verification
 *
 * Responsibilities:
 * - Centralized Phase 4 acceptance criteria.
 * - Phase 4.1 foundation verification.
 * - Phase 4.2 UI and viewport verification.
 * - Phase 4.3 integration verification.
 * - Existing diagnostic service integration.
 * - Explicit runtime evidence validation.
 * - Source-code delivery tracking.
 * - Acceptance progress calculation.
 * - Phase 5 readiness assessment.
 * - Deferred Phase 3 restriction verification.
 * - Serializable acceptance reports.
 * - Isolated development self-checks.
 *
 * Restrictions:
 * - No automatic Phase 4 approval.
 * - No workspace state mutation.
 * - No automatic runtime operations.
 * - No exact CAD modelling.
 * - No OpenCascade initialization.
 * - No geometry worker execution.
 * - No geometry import/export.
 * - No manufacturing validation.
 * - No project persistence or integration.
 * - No backend implementation.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

import * as workspaceDiagnostics from "./workspaceDiagnostics.js";

import * as workspacePreviewDiagnostics from "./workspacePreviewDiagnostics.js";

import * as workspacePerformance from "./workspacePerformance.js";

/* =========================================================
 * 1. Version
 * ======================================================= */

export const WORKSPACE_ACCEPTANCE_VERSION = "1.0.0";

/* =========================================================
 * 2. Acceptance constants
 * ======================================================= */

export const ACCEPTANCE_PHASE = Object.freeze({
  FOUNDATION: "4.1",
  WORKSPACE_UI: "4.2",
  INTEGRATION: "4.3",
});

export const ACCEPTANCE_STATUS = Object.freeze({
  PASSED: "passed",
  FAILED: "failed",
  WARNING: "warning",
  UNVERIFIED: "unverified",
});

export const ACCEPTANCE_SEVERITY = Object.freeze({
  CRITICAL: "critical",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
});

export const ACCEPTANCE_EVIDENCE_TYPE = Object.freeze({
  SOURCE: "source-inspection",
  ISOLATED: "isolated-check",
  RUNTIME: "runtime-observation",
  BUILD: "build-verification",
  MANUAL: "manual-verification",
});

export const ACCEPTANCE_READINESS = Object.freeze({
  BLOCKED: "blocked",
  UNVERIFIED: "unverified",
  REVIEW_REQUIRED: "review-required",
  READY_FOR_REVIEW: "ready-for-review",
});

export const ACCEPTANCE_CATEGORY = Object.freeze({
  CONFIGURATION: "configuration",
  STORE: "store",
  HOOKS: "hooks",
  THEME: "theme",
  PROVIDER: "provider",
  ERROR_BOUNDARY: "error-boundary",
  LAYOUT: "layout",
  VIEWPORT: "viewport",
  CAMERA: "camera",
  SCENE: "scene",
  SELECTION: "selection",
  TRANSFORM: "transform",
  HISTORY: "history",
  ROUTING: "routing",
  NAVIGATION: "navigation",
  PERFORMANCE: "performance",
  RESOURCE: "resource",
  RESTRICTIONS: "restrictions",
  BUILD: "build",
  DIAGNOSTICS: "diagnostics",
});

const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);

const VALID_STATUSES = new Set(Object.values(ACCEPTANCE_STATUS));

const VALID_EVIDENCE_TYPES = new Set(Object.values(ACCEPTANCE_EVIDENCE_TYPE));

/* =========================================================
 * 3. Centralized acceptance configuration
 * ======================================================= */

export const WORKSPACE_ACCEPTANCE_DEFAULTS = Object.freeze({
  phase: 4,

  workspaceRoute: "/workspace",

  coordinateSystem: "right-handed",

  upAxis: "Y",

  lengthUnit: "mm",

  angleUnit: "rad",

  deferredPhase3Steps: 5,

  requireBuildVerification: true,

  requireRuntimeVerification: true,

  requireManualReview: true,

  automaticallyApprovePhase4: false,

  automaticallyStartPhase5: false,

  maximumEvidenceEntries: 1000,

  maximumMessageLength: 2000,
});

/* =========================================================
 * 4. Development roadmap
 *
 * Delivery tracking is separate from verification.
 * ======================================================= */

function createStep(id, name) {
  return Object.freeze({
    id,
    name,
  });
}

export const PHASE4_DEVELOPMENT_STEPS = Object.freeze([
  createStep("4.1.1", "Workspace configuration"),
  createStep("4.1.2", "Workspace constants"),
  createStep("4.1.3", "Workspace utilities"),
  createStep("4.1.4", "Zustand workspace store"),
  createStep("4.1.5", "Workspace hook"),
  createStep("4.1.6", "Workspace keyboard shortcuts"),
  createStep("4.1.7", "Workspace theme tokens"),
  createStep("4.1.8", "Workspace provider"),
  createStep("4.1.9", "Workspace error boundary"),

  createStep("4.2.1", "Workspace layout"),
  createStep("4.2.2", "Workspace header"),
  createStep("4.2.3", "Workspace toolbar"),
  createStep("4.2.4", "Workspace viewport"),
  createStep("4.2.5", "Workspace scene"),
  createStep("4.2.6", "Workspace camera"),
  createStep("4.2.7", "Workspace grid"),
  createStep("4.2.8", "Workspace axes"),
  createStep("4.2.9", "Workspace object explorer"),
  createStep("4.2.10", "Workspace properties"),
  createStep("4.2.11", "Workspace layers"),
  createStep("4.2.12", "Workspace status bar"),
  createStep("4.2.13", "Workspace page"),

  createStep("4.3.1", "Application routing integration"),
  createStep("4.3.2", "Workspace navigation integration"),
  createStep("4.3.3", "Workspace integration diagnostics"),
  createStep("4.3.4", "Preview object integration verification"),
  createStep("4.3.5", "Performance and resource optimization"),
  createStep("4.3.6", "Final acceptance verification"),
]);

/* =========================================================
 * 5. General utilities
 * ======================================================= */

function isObject(value) {
  return value !== null && typeof value === "object";
}

function isPlainObject(value) {
  if (!isObject(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeText(value, fallback = "") {
  return isNonEmptyString(value)
    ? value.trim().slice(0, WORKSPACE_ACCEPTANCE_DEFAULTS.maximumMessageLength)
    : fallback;
}

function normalizeError(error) {
  return normalizeText(
    error instanceof Error ? error.message : String(error),
    "Unknown acceptance verification error.",
  );
}

function calculatePercentage(completed, total) {
  if (!Number.isSafeInteger(total) || total <= 0) {
    return 0;
  }

  return Math.round((completed / total) * 10000) / 100;
}

function normalizeTimestamp(value) {
  if (!isNonEmptyString(value)) {
    return null;
  }

  const timestamp = Date.parse(value);

  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
}

function resolveGeneratedAt(value) {
  return normalizeTimestamp(value) ?? new Date().toISOString();
}

function normalizeStatus(status) {
  return VALID_STATUSES.has(status) ? status : ACCEPTANCE_STATUS.UNVERIFIED;
}

function hasOwn(source, key) {
  return Object.prototype.hasOwnProperty.call(source, key);
}

/* =========================================================
 * 6. Acceptance criterion factory
 * ======================================================= */

function createCriterion({
  id,
  phase,
  category,
  name,
  description,
  evidenceTypes,
  severity = ACCEPTANCE_SEVERITY.HIGH,
  required = true,
}) {
  return Object.freeze({
    id,
    phase,
    category,
    name,
    description,
    severity,
    required,
    evidenceTypes: Object.freeze([...evidenceTypes]),
  });
}

const SOURCE = ACCEPTANCE_EVIDENCE_TYPE.SOURCE;
const ISOLATED = ACCEPTANCE_EVIDENCE_TYPE.ISOLATED;
const RUNTIME = ACCEPTANCE_EVIDENCE_TYPE.RUNTIME;
const BUILD = ACCEPTANCE_EVIDENCE_TYPE.BUILD;
const MANUAL = ACCEPTANCE_EVIDENCE_TYPE.MANUAL;

const CRITICAL = ACCEPTANCE_SEVERITY.CRITICAL;
const HIGH = ACCEPTANCE_SEVERITY.HIGH;
const MEDIUM = ACCEPTANCE_SEVERITY.MEDIUM;

/* =========================================================
 * 7. Phase 4.1 acceptance criteria
 * ======================================================= */

export const PHASE41_ACCEPTANCE_CRITERIA = Object.freeze([
  createCriterion({
    id: "foundation.configuration",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.CONFIGURATION,
    name: "Workspace configuration",
    description:
      "Centralized configuration is valid and reused by workspace modules.",
    evidenceTypes: [SOURCE, ISOLATED],
  }),

  createCriterion({
    id: "foundation.coordinates",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.CONFIGURATION,
    name: "Coordinate system and measurement units",
    description:
      "Right-handed Y-up coordinates, millimeters and radians are preserved.",
    evidenceTypes: [SOURCE, ISOLATED, RUNTIME],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "foundation.constants",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.CONFIGURATION,
    name: "Workspace constants",
    description:
      "Tools, viewport modes and supported operations use centralized constants.",
    evidenceTypes: [SOURCE, ISOLATED],
  }),

  createCriterion({
    id: "foundation.utilities",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.CONFIGURATION,
    name: "Workspace utilities",
    description:
      "Validation and normalization utilities reject unsupported inputs.",
    evidenceTypes: [SOURCE, ISOLATED],
  }),

  createCriterion({
    id: "foundation.store",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.STORE,
    name: "Zustand store contract",
    description:
      "Workspace state and actions follow the established store contract.",
    evidenceTypes: [SOURCE, ISOLATED, RUNTIME],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "foundation.serializable-state",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.STORE,
    name: "Serializable workspace state",
    description:
      "Three.js instances, geometry, materials, textures and cameras are not stored in serializable state.",
    evidenceTypes: [SOURCE, RUNTIME],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "foundation.selectors",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.STORE,
    name: "Workspace selectors",
    description:
      "Selectors return correct values and avoid unnecessary reference changes.",
    evidenceTypes: [ISOLATED, RUNTIME],
  }),

  createCriterion({
    id: "foundation.hooks",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.HOOKS,
    name: "Workspace hook integration",
    description:
      "Workspace hooks expose supported state and actions correctly.",
    evidenceTypes: [SOURCE, RUNTIME],
  }),

  createCriterion({
    id: "foundation.shortcuts",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.HOOKS,
    name: "Keyboard shortcut lifecycle",
    description:
      "Supported shortcuts work without interfering with editable fields or leaving stale listeners.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "foundation.theme",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.THEME,
    name: "Centralized Material UI theme",
    description:
      "Workspace tokens integrate with the existing light and dark Material UI themes.",
    evidenceTypes: [SOURCE, RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "foundation.provider",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.PROVIDER,
    name: "Workspace provider",
    description:
      "Provider initialization and cleanup follow the workspace lifecycle.",
    evidenceTypes: [SOURCE, RUNTIME],
  }),

  createCriterion({
    id: "foundation.error-boundary",
    phase: ACCEPTANCE_PHASE.FOUNDATION,
    category: ACCEPTANCE_CATEGORY.ERROR_BOUNDARY,
    name: "Workspace error boundary",
    description:
      "Workspace rendering failures are handled without crashing the application shell.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),
]);

/* =========================================================
 * 8. Phase 4.2 acceptance criteria
 * ======================================================= */

export const PHASE42_ACCEPTANCE_CRITERIA = Object.freeze([
  createCriterion({
    id: "ui.layout",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.LAYOUT,
    name: "Workspace layout",
    description:
      "Header, toolbar, viewport, panels and status bar render correctly.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.responsive",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.LAYOUT,
    name: "Responsive workspace layout",
    description:
      "Desktop, tablet and mobile layouts remain usable without unintended overflow.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.header",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.LAYOUT,
    name: "Workspace header",
    description: "Workspace header actions reflect supported capabilities.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.toolbar",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.LAYOUT,
    name: "Workspace toolbar",
    description:
      "Supported tools activate correctly and unsupported tools remain disabled.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.viewport",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.VIEWPORT,
    name: "React Three Fiber viewport",
    description:
      "Canvas initializes, resizes and renders without unexpected runtime errors.",
    evidenceTypes: [RUNTIME, MANUAL],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "ui.scene",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.SCENE,
    name: "Preview scene rendering",
    description:
      "Preview objects render from the supported serializable registry.",
    evidenceTypes: [RUNTIME],
  }),

  createCriterion({
    id: "ui.perspective-camera",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.CAMERA,
    name: "Perspective camera",
    description:
      "Perspective camera positioning and supported controls work correctly.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.orthographic-camera",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.CAMERA,
    name: "Orthographic camera",
    description:
      "Orthographic views preserve orientation and expected framing.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.camera-switching",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.CAMERA,
    name: "Camera mode switching",
    description:
      "Switching supported camera modes does not corrupt workspace state.",
    evidenceTypes: [RUNTIME],
  }),

  createCriterion({
    id: "ui.grid",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.VIEWPORT,
    name: "Workspace grid",
    description:
      "Grid visibility, orientation and supported spacing remain consistent.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.axes",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.VIEWPORT,
    name: "Workspace axes",
    description:
      "Axes represent the established right-handed Y-up coordinate system.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.construction-plane",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.VIEWPORT,
    name: "Construction planes",
    description:
      "Supported construction plane changes preserve workspace orientation.",
    evidenceTypes: [RUNTIME],
  }),

  createCriterion({
    id: "ui.object-explorer",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.SELECTION,
    name: "Object Explorer",
    description:
      "Object registry entries and selection state remain synchronized.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.properties",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.TRANSFORM,
    name: "Properties panel",
    description:
      "Supported property changes validate and update the correct preview objects.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.layers",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.SCENE,
    name: "Layers panel",
    description:
      "Visibility and locking controls synchronize with workspace state.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.status-bar",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.LAYOUT,
    name: "Workspace status bar",
    description:
      "Status information reflects the current supported workspace state.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "ui.workspace-page",
    phase: ACCEPTANCE_PHASE.WORKSPACE_UI,
    category: ACCEPTANCE_CATEGORY.LAYOUT,
    name: "Workspace page composition",
    description:
      "Workspace page correctly composes its provider, error boundary and UI components.",
    evidenceTypes: [SOURCE, RUNTIME],
  }),
]);

/* =========================================================
 * 9. Phase 4.3 acceptance criteria
 * ======================================================= */

export const PHASE43_ACCEPTANCE_CRITERIA = Object.freeze([
  createCriterion({
    id: "integration.route",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.ROUTING,
    name: "Workspace route registration",
    description:
      "The /workspace route loads the Phase 4 WorkspacePage component.",
    evidenceTypes: [SOURCE, RUNTIME],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "integration.route-access",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.ROUTING,
    name: "Route access and feature flags",
    description:
      "Existing route guards and CAD workspace feature flags remain effective.",
    evidenceTypes: [SOURCE, RUNTIME],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "integration.navigation",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.NAVIGATION,
    name: "Centralized workspace navigation",
    description:
      "Workspace navigation is registered once and uses the existing navigation configuration.",
    evidenceTypes: [SOURCE, RUNTIME],
  }),

  createCriterion({
    id: "integration.active-navigation",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.NAVIGATION,
    name: "Active navigation highlighting",
    description: "Workspace navigation reflects the current route correctly.",
    evidenceTypes: [RUNTIME, MANUAL],
  }),

  createCriterion({
    id: "integration.preloading",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.ROUTING,
    name: "Workspace route preloading",
    description:
      "Preloading respects route availability and access restrictions.",
    evidenceTypes: [SOURCE, RUNTIME],
  }),

  createCriterion({
    id: "integration.preview-create",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.SCENE,
    name: "Preview object creation",
    description:
      "Supported preview objects can be registered and rendered with unique identifiers.",
    evidenceTypes: [ISOLATED, RUNTIME],
  }),

  createCriterion({
    id: "integration.preview-remove",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.SCENE,
    name: "Preview object removal",
    description: "Removing preview objects clears associated stale selections.",
    evidenceTypes: [ISOLATED, RUNTIME],
  }),

  createCriterion({
    id: "integration.selection",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.SELECTION,
    name: "Single and multiple selection",
    description:
      "Supported selection operations synchronize across viewport and workspace panels.",
    evidenceTypes: [ISOLATED, RUNTIME],
  }),

  createCriterion({
    id: "integration.transforms",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.TRANSFORM,
    name: "Preview object transforms",
    description:
      "Position, rotation and scale changes validate and preserve measurement units.",
    evidenceTypes: [ISOLATED, RUNTIME],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "integration.invalid-transforms",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.TRANSFORM,
    name: "Invalid transform protection",
    description:
      "Invalid or unsupported transform values cannot corrupt workspace state.",
    evidenceTypes: [ISOLATED, RUNTIME],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "integration.visibility",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.SCENE,
    name: "Preview object visibility",
    description:
      "Visibility changes are reflected in the scene and associated panels.",
    evidenceTypes: [RUNTIME],
  }),

  createCriterion({
    id: "integration.locking",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.TRANSFORM,
    name: "Preview object locking",
    description: "Locked objects reject prohibited modifications.",
    evidenceTypes: [ISOLATED, RUNTIME],
  }),

  createCriterion({
    id: "integration.snapping",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.TRANSFORM,
    name: "Workspace snapping foundation",
    description:
      "Supported snapping settings and implemented snapping behavior remain consistent.",
    evidenceTypes: [ISOLATED, RUNTIME],
  }),

  createCriterion({
    id: "integration.undo-redo",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.HISTORY,
    name: "Bounded undo and redo",
    description:
      "Supported history operations restore valid workspace snapshots.",
    evidenceTypes: [ISOLATED, RUNTIME],
  }),

  createCriterion({
    id: "integration.reset",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.STORE,
    name: "Workspace reset",
    description: "Reset restores the established initial workspace state.",
    evidenceTypes: [ISOLATED, RUNTIME],
  }),

  createCriterion({
    id: "integration.performance",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.PERFORMANCE,
    name: "Actual viewport performance",
    description:
      "Representative viewport workloads are measured using the actual Canvas lifecycle.",
    evidenceTypes: [RUNTIME],
  }),

  createCriterion({
    id: "integration.resource-cleanup",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.RESOURCE,
    name: "Three.js resource cleanup",
    description:
      "Owned resources are released without disposing resources owned elsewhere.",
    evidenceTypes: [RUNTIME],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "integration.lifecycle-cleanup",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.RESOURCE,
    name: "Workspace lifecycle cleanup",
    description:
      "Listeners, subscriptions and owned animation frames are cleaned up.",
    evidenceTypes: [RUNTIME],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "integration.diagnostics",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.DIAGNOSTICS,
    name: "Existing diagnostic integration",
    description:
      "Workspace, preview and performance diagnostic modules expose compatible contracts.",
    evidenceTypes: [ISOLATED],
  }),

  createCriterion({
    id: "integration.build",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.BUILD,
    name: "Application production build",
    description:
      "The application completes its production build without errors.",
    evidenceTypes: [BUILD],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "integration.lint",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.BUILD,
    name: "Application lint verification",
    description:
      "The configured application lint command completes successfully.",
    evidenceTypes: [BUILD],
  }),

  createCriterion({
    id: "integration.restrictions",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.RESTRICTIONS,
    name: "Deferred CAD capability restrictions",
    description:
      "Unsupported CAD, manufacturing, persistence and backend capabilities remain disabled.",
    evidenceTypes: [SOURCE, RUNTIME],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "integration.phase3-deferred",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.RESTRICTIONS,
    name: "Five unresolved Phase 3 steps",
    description:
      "All five previously deferred Phase 3 steps remain unresolved and deferred.",
    evidenceTypes: [SOURCE, MANUAL],
    severity: CRITICAL,
  }),

  createCriterion({
    id: "integration.accessibility",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.LAYOUT,
    name: "Workspace accessibility review",
    description:
      "Keyboard navigation, focus visibility and control labels are reviewed.",
    evidenceTypes: [MANUAL],
    severity: MEDIUM,
  }),

  createCriterion({
    id: "integration.final-review",
    phase: ACCEPTANCE_PHASE.INTEGRATION,
    category: ACCEPTANCE_CATEGORY.DIAGNOSTICS,
    name: "Final workspace review",
    description:
      "A reviewer inspects the current build and records the final review outcome.",
    evidenceTypes: [MANUAL],
    severity: HIGH,
  }),
]);

/* =========================================================
 * 10. Consolidated acceptance registry
 * ======================================================= */

export const WORKSPACE_ACCEPTANCE_CRITERIA = Object.freeze([
  ...PHASE41_ACCEPTANCE_CRITERIA,
  ...PHASE42_ACCEPTANCE_CRITERIA,
  ...PHASE43_ACCEPTANCE_CRITERIA,
]);

const CRITERIA_BY_ID = new Map(
  WORKSPACE_ACCEPTANCE_CRITERIA.map((criterion) => [criterion.id, criterion]),
);

export function getWorkspaceAcceptanceCriterion(id) {
  return CRITERIA_BY_ID.get(id) ?? null;
}

export function getWorkspaceAcceptanceCriteria({
  phase,
  category,
  required,
} = EMPTY_OBJECT) {
  return Object.freeze(
    WORKSPACE_ACCEPTANCE_CRITERIA.filter((criterion) => {
      if (phase && criterion.phase !== phase) {
        return false;
      }

      if (category && criterion.category !== category) {
        return false;
      }

      if (typeof required === "boolean" && criterion.required !== required) {
        return false;
      }

      return true;
    }),
  );
}

/* =========================================================
 * 11. Registry validation
 * ======================================================= */

export function validateWorkspaceAcceptanceRegistry() {
  const errors = [];

  const identifiers = new Set();

  for (const criterion of WORKSPACE_ACCEPTANCE_CRITERIA) {
    if (!isNonEmptyString(criterion.id)) {
      errors.push("Acceptance criterion has an invalid ID.");
    }

    if (identifiers.has(criterion.id)) {
      errors.push(`Duplicate criterion: ${criterion.id}`);
    }

    identifiers.add(criterion.id);

    if (!Object.values(ACCEPTANCE_PHASE).includes(criterion.phase)) {
      errors.push(`Invalid phase: ${criterion.id}`);
    }

    if (!Object.values(ACCEPTANCE_CATEGORY).includes(criterion.category)) {
      errors.push(`Invalid category: ${criterion.id}`);
    }

    if (
      !Array.isArray(criterion.evidenceTypes) ||
      criterion.evidenceTypes.length === 0 ||
      !criterion.evidenceTypes.every((type) => VALID_EVIDENCE_TYPES.has(type))
    ) {
      errors.push(`Invalid evidence types: ${criterion.id}`);
    }
  }

  return Object.freeze({
    valid: errors.length === 0,
    total: WORKSPACE_ACCEPTANCE_CRITERIA.length,
    errors: Object.freeze(errors),
  });
}

/* =========================================================
 * 12. Source delivery progress
 *
 * Caller must supply the actual delivered step IDs.
 * No source delivery is inferred from module existence.
 * ======================================================= */

export function calculateWorkspaceDeliveryProgress(
  deliveredStepIds = EMPTY_ARRAY,
) {
  const validIds = new Set(PHASE4_DEVELOPMENT_STEPS.map((step) => step.id));

  const delivered = new Set();

  const unknownStepIds = [];

  if (Array.isArray(deliveredStepIds)) {
    for (const id of deliveredStepIds) {
      if (validIds.has(id)) {
        delivered.add(id);
      } else {
        unknownStepIds.push(normalizeText(id, "invalid-step"));
      }
    }
  }

  const phases = Object.values(ACCEPTANCE_PHASE).map((phase) => {
    const steps = PHASE4_DEVELOPMENT_STEPS.filter((step) =>
      step.id.startsWith(`${phase}.`),
    );

    const completed = steps.filter((step) => delivered.has(step.id)).length;

    return Object.freeze({
      phase,
      total: steps.length,
      delivered: completed,
      remaining: steps.length - completed,
      percentage: calculatePercentage(completed, steps.length),
    });
  });

  return Object.freeze({
    total: PHASE4_DEVELOPMENT_STEPS.length,

    delivered: delivered.size,

    remaining: PHASE4_DEVELOPMENT_STEPS.length - delivered.size,

    percentage: calculatePercentage(
      delivered.size,
      PHASE4_DEVELOPMENT_STEPS.length,
    ),

    phases: Object.freeze(phases),

    unknownStepIds: Object.freeze(unknownStepIds),

    steps: Object.freeze(
      PHASE4_DEVELOPMENT_STEPS.map((step) =>
        Object.freeze({
          ...step,
          delivered: delivered.has(step.id),
        }),
      ),
    ),

    runtimeVerificationImplied: false,
  });
}

/* =========================================================
 * 13. Evidence normalization
 *
 * Evidence must identify:
 * - Acceptance criterion.
 * - Evidence type.
 * - Observed outcome.
 * - Source of the observation.
 * - Observation timestamp.
 * - Build or revision identifier.
 *
 * Evidence is an assertion supplied by the caller.
 * It is not independently authenticated by this utility.
 * ======================================================= */

export function normalizeWorkspaceAcceptanceEvidence(
  input,
  { revision } = EMPTY_OBJECT,
) {
  if (!isPlainObject(input)) {
    return null;
  }

  const criterion = getWorkspaceAcceptanceCriterion(input.criterionId);

  if (!criterion) {
    return null;
  }

  if (
    !VALID_EVIDENCE_TYPES.has(input.type) ||
    !criterion.evidenceTypes.includes(input.type)
  ) {
    return null;
  }

  if (!VALID_STATUSES.has(input.status)) {
    return null;
  }

  const source = normalizeText(input.source);
  const message = normalizeText(input.message);
  const observedAt = normalizeTimestamp(input.observedAt);
  const evidenceRevision = normalizeText(input.revision);
  const expectedRevision = normalizeText(revision);

  if (
    !source ||
    !message ||
    !observedAt ||
    !evidenceRevision ||
    !expectedRevision ||
    evidenceRevision !== expectedRevision
  ) {
    return null;
  }

  return Object.freeze({
    criterionId: criterion.id,

    type: input.type,

    status: input.status,

    source,

    message,

    observedAt,

    revision: evidenceRevision,
  });
}

/* =========================================================
 * 14. Evidence registry
 *
 * Conflicting observations are retained.
 * Later passing evidence does not silently erase failures.
 * ======================================================= */

export function createWorkspaceAcceptanceEvidenceRegistry({
  revision,
} = EMPTY_OBJECT) {
  const normalizedRevision = normalizeText(revision);

  if (!normalizedRevision) {
    throw new TypeError("A build or revision identifier is required.");
  }

  const entries = [];

  let rejectedCount = 0;

  function add(input) {
    const evidence = normalizeWorkspaceAcceptanceEvidence(input, {
      revision: normalizedRevision,
    });

    if (
      !evidence ||
      entries.length >= WORKSPACE_ACCEPTANCE_DEFAULTS.maximumEvidenceEntries
    ) {
      rejectedCount += 1;

      return false;
    }

    const duplicate = entries.some(
      (entry) =>
        entry.criterionId === evidence.criterionId &&
        entry.type === evidence.type &&
        entry.status === evidence.status &&
        entry.source === evidence.source &&
        entry.message === evidence.message &&
        entry.observedAt === evidence.observedAt,
    );

    if (duplicate) {
      rejectedCount += 1;

      return false;
    }

    entries.push(evidence);

    return true;
  }

  function addMany(inputs) {
    if (!Array.isArray(inputs)) {
      return 0;
    }

    let accepted = 0;

    for (const input of inputs) {
      if (add(input)) {
        accepted += 1;
      }
    }

    return accepted;
  }

  function getEvidence(criterionId) {
    return Object.freeze(
      entries.filter((entry) => entry.criterionId === criterionId),
    );
  }

  function getSnapshot() {
    return Object.freeze({
      revision: normalizedRevision,

      total: entries.length,

      rejectedCount,

      entries: Object.freeze([...entries]),
    });
  }

  return Object.freeze({
    revision: normalizedRevision,
    add,
    addMany,
    getEvidence,
    getSnapshot,
  });
}

/* =========================================================
 * 15. Acceptance result factory
 * ======================================================= */

function createAcceptanceResult(
  criterion,
  {
    status = ACCEPTANCE_STATUS.UNVERIFIED,
    message = "Required evidence has not been supplied.",
    evidence = EMPTY_ARRAY,
    missingEvidenceTypes = criterion.evidenceTypes,
  } = EMPTY_OBJECT,
) {
  return Object.freeze({
    id: criterion.id,

    phase: criterion.phase,

    category: criterion.category,

    name: criterion.name,

    description: criterion.description,

    severity: criterion.severity,

    required: criterion.required,

    status: normalizeStatus(status),

    message: normalizeText(message),

    evidence: Object.freeze([...evidence]),

    missingEvidenceTypes: Object.freeze([...missingEvidenceTypes]),
  });
}

/* =========================================================
 * 16. Individual criterion evaluation
 *
 * Priority:
 * FAILED > WARNING > UNVERIFIED > PASSED
 *
 * Every required evidence type must pass.
 * ======================================================= */

export function evaluateWorkspaceAcceptanceCriterion(
  criterionId,
  evidenceEntries = EMPTY_ARRAY,
  { revision } = EMPTY_OBJECT,
) {
  const criterion = getWorkspaceAcceptanceCriterion(criterionId);

  if (!criterion) {
    throw new Error(`Unknown acceptance criterion: ${criterionId}`);
  }

  const evidence = Array.isArray(evidenceEntries)
    ? evidenceEntries
        .map((entry) =>
          normalizeWorkspaceAcceptanceEvidence(entry, { revision }),
        )
        .filter((entry) => entry !== null && entry.criterionId === criterion.id)
    : [];

  const missingEvidenceTypes = criterion.evidenceTypes.filter(
    (type) =>
      !evidence.some(
        (entry) =>
          entry.type === type && entry.status === ACCEPTANCE_STATUS.PASSED,
      ),
  );

  const failed = evidence.some(
    (entry) => entry.status === ACCEPTANCE_STATUS.FAILED,
  );

  const warning = evidence.some(
    (entry) => entry.status === ACCEPTANCE_STATUS.WARNING,
  );

  const unverified = evidence.some(
    (entry) => entry.status === ACCEPTANCE_STATUS.UNVERIFIED,
  );

  let status = ACCEPTANCE_STATUS.UNVERIFIED;

  let message = "Required evidence has not been supplied.";

  if (failed) {
    status = ACCEPTANCE_STATUS.FAILED;

    message = "One or more supplied observations indicate a failure.";
  } else if (warning) {
    status = ACCEPTANCE_STATUS.WARNING;

    message = "One or more supplied observations require review.";
  } else if (unverified || missingEvidenceTypes.length > 0) {
    status = ACCEPTANCE_STATUS.UNVERIFIED;

    message = "Required evidence is incomplete or remains unverified.";
  } else {
    status = ACCEPTANCE_STATUS.PASSED;

    message = "All required evidence types report a passing outcome.";
  }

  return createAcceptanceResult(criterion, {
    status,
    message,
    evidence,
    missingEvidenceTypes,
  });
}

/* =========================================================
 * 17. Evaluate complete acceptance registry
 * ======================================================= */

export function evaluateWorkspaceAcceptanceCriteria(
  evidenceEntries = EMPTY_ARRAY,
  { revision } = EMPTY_OBJECT,
) {
  return Object.freeze(
    WORKSPACE_ACCEPTANCE_CRITERIA.map((criterion) =>
      evaluateWorkspaceAcceptanceCriterion(criterion.id, evidenceEntries, {
        revision,
      }),
    ),
  );
}

/* =========================================================
 * 18. Acceptance summary
 * ======================================================= */

export function summarizeWorkspaceAcceptance(checks = EMPTY_ARRAY) {
  const results = Array.isArray(checks) ? checks : [];

  const summary = {
    total: results.length,
    passed: 0,
    failed: 0,
    warning: 0,
    unverified: 0,
    required: 0,
    requiredPassed: 0,
    criticalFailures: 0,
    criticalUnverified: 0,
  };

  for (const check of results) {
    const status = normalizeStatus(check?.status);

    summary[status] += 1;

    if (check?.required === true) {
      summary.required += 1;

      if (status === ACCEPTANCE_STATUS.PASSED) {
        summary.requiredPassed += 1;
      }
    }

    if (check?.severity === ACCEPTANCE_SEVERITY.CRITICAL) {
      if (status === ACCEPTANCE_STATUS.FAILED) {
        summary.criticalFailures += 1;
      }

      if (status === ACCEPTANCE_STATUS.UNVERIFIED) {
        summary.criticalUnverified += 1;
      }
    }
  }

  return Object.freeze({
    ...summary,

    verified: summary.passed + summary.failed + summary.warning,

    passPercentage: calculatePercentage(summary.passed, summary.total),

    requiredPassPercentage: calculatePercentage(
      summary.requiredPassed,
      summary.required,
    ),

    verificationCoverage: calculatePercentage(
      summary.passed + summary.failed + summary.warning,
      summary.total,
    ),
  });
}

/* =========================================================
 * 19. Phase-wise acceptance summaries
 * ======================================================= */

export function summarizeWorkspaceAcceptanceByPhase(checks = EMPTY_ARRAY) {
  const results = Array.isArray(checks) ? checks : [];

  return Object.freeze(
    Object.values(ACCEPTANCE_PHASE).map((phase) =>
      Object.freeze({
        phase,

        ...summarizeWorkspaceAcceptance(
          results.filter((check) => check.phase === phase),
        ),
      }),
    ),
  );
}

/* =========================================================
 * 20. Diagnostic contract inspection
 *
 * Namespace imports prevent assumptions about every
 * named export. Missing functions are reported explicitly.
 * ======================================================= */

const DIAGNOSTIC_CONTRACTS = Object.freeze([
  Object.freeze({
    id: "workspace-diagnostics",

    module: workspaceDiagnostics,

    requiredExports: Object.freeze([
      "createDiagnosticResult",
      "createWorkspaceDiagnosticReport",
      "executeWorkspaceDiagnostic",
      "filterWorkspaceDiagnostics",
      "groupWorkspaceDiagnostics",
      "printWorkspaceDiagnosticReport",
      "serializeWorkspaceDiagnosticReport",
    ]),
  }),

  Object.freeze({
    id: "workspace-preview-diagnostics",

    module: workspacePreviewDiagnostics,

    requiredExports: Object.freeze(["diagnosePreviewResourceCleanup"]),
  }),

  Object.freeze({
    id: "workspace-performance",

    module: workspacePerformance,

    requiredExports: Object.freeze([
      "runWorkspacePerformanceDiagnostics",
      "runWorkspacePerformanceSelfChecks",
      "createWorkspacePerformanceSession",
    ]),
  }),
]);

export function inspectWorkspaceDiagnosticContracts() {
  const contracts = DIAGNOSTIC_CONTRACTS.map((contract) => {
    const missingExports = contract.requiredExports.filter(
      (name) => typeof contract.module[name] !== "function",
    );

    return Object.freeze({
      id: contract.id,

      compatible: missingExports.length === 0,

      requiredExports: contract.requiredExports,

      missingExports: Object.freeze(missingExports),
    });
  });

  return Object.freeze({
    compatible: contracts.every((contract) => contract.compatible),

    contracts: Object.freeze(contracts),

    runtimeBehaviorVerified: false,
  });
}

/* =========================================================
 * 21. Existing diagnostic report normalization
 *
 * Only explicit check results are accepted.
 * Missing or malformed reports remain unverified.
 * ======================================================= */

export function normalizeExistingWorkspaceDiagnosticReport(
  report,
  source = "workspace-diagnostics",
) {
  if (
    !isObject(report) ||
    !Array.isArray(report.checks) ||
    report.checks.length === 0
  ) {
    return Object.freeze({
      source,
      available: false,
      compatible: false,
      status: ACCEPTANCE_STATUS.UNVERIFIED,
      checks: EMPTY_ARRAY,
    });
  }

  let compatible = true;

  const checks = report.checks.map((check, index) => {
    if (!isObject(check) || !VALID_STATUSES.has(check.status)) {
      compatible = false;
    }

    return Object.freeze({
      id: normalizeText(check?.id, `${source}.${index}`),

      name: normalizeText(check?.name, "Unnamed diagnostic"),

      status: normalizeStatus(check?.status),

      message: normalizeText(check?.message, "Diagnostic message unavailable."),
    });
  });

  const summary = summarizeWorkspaceAcceptance(checks);

  let status = ACCEPTANCE_STATUS.PASSED;

  if (summary.failed > 0) {
    status = ACCEPTANCE_STATUS.FAILED;
  } else if (summary.warning > 0) {
    status = ACCEPTANCE_STATUS.WARNING;
  } else if (!compatible || summary.unverified > 0) {
    status = ACCEPTANCE_STATUS.UNVERIFIED;
  }

  return Object.freeze({
    source,
    available: true,
    compatible,
    status,
    summary,
    checks: Object.freeze(checks),
  });
}

/* =========================================================
 * 22. Diagnostic execution adapter
 *
 * Executes only explicitly supplied synchronous runners.
 * No automatic workspace actions are invoked.
 * ======================================================= */

export function executeAcceptanceDiagnosticRunner({
  source,
  runner,
  args = EMPTY_ARRAY,
} = EMPTY_OBJECT) {
  const normalizedSource = normalizeText(source, "workspace-diagnostics");

  if (typeof runner !== "function") {
    return normalizeExistingWorkspaceDiagnosticReport(null, normalizedSource);
  }

  try {
    const report = runner(...(Array.isArray(args) ? args : []));

    if (typeof report?.then === "function") {
      Promise.resolve(report).catch(() => {});

      return Object.freeze({
        source: normalizedSource,
        available: false,
        compatible: false,
        status: ACCEPTANCE_STATUS.UNVERIFIED,
        checks: EMPTY_ARRAY,
        message: "Asynchronous diagnostic runners are unsupported.",
      });
    }

    return normalizeExistingWorkspaceDiagnosticReport(report, normalizedSource);
  } catch (error) {
    return Object.freeze({
      source: normalizedSource,
      available: false,
      compatible: false,
      status: ACCEPTANCE_STATUS.FAILED,
      checks: EMPTY_ARRAY,
      message: normalizeError(error),
    });
  }
}

/* =========================================================
 * 23. Preview resource cleanup adapter
 * ======================================================= */

export function evaluateWorkspacePreviewCleanup(cleanupEvidence) {
  const runner = workspacePreviewDiagnostics.diagnosePreviewResourceCleanup;

  if (!isPlainObject(cleanupEvidence) || typeof runner !== "function") {
    return normalizeExistingWorkspaceDiagnosticReport(
      null,
      "preview-resource-cleanup",
    );
  }

  return executeAcceptanceDiagnosticRunner({
    source: "preview-resource-cleanup",

    runner(evidence) {
      return {
        checks: runner(evidence),
      };
    },

    args: [cleanupEvidence],
  });
}

/* =========================================================
 * 24. Performance diagnostic adapter
 *
 * Caller supplies measured performance observations.
 * Missing measurements are never generated here.
 * ======================================================= */

export function evaluateWorkspacePerformanceAcceptance(
  performanceContext,
  performanceOptions = EMPTY_OBJECT,
) {
  if (!isPlainObject(performanceContext)) {
    return normalizeExistingWorkspaceDiagnosticReport(
      null,
      "workspace-performance",
    );
  }

  return executeAcceptanceDiagnosticRunner({
    source: "workspace-performance",

    runner: workspacePerformance.runWorkspacePerformanceDiagnostics,

    args: [performanceContext, performanceOptions],
  });
}

/* =========================================================
 * 25. Existing diagnostic consolidation
 *
 * Diagnostic reports remain separate from acceptance
 * evidence because isolated results cannot prove actual
 * runtime behavior.
 * ======================================================= */

export function collectWorkspaceAcceptanceDiagnostics({
  workspaceReport,
  previewReport,
  performanceReport,
  cleanupEvidence,
  performanceContext,
  performanceOptions,
} = EMPTY_OBJECT) {
  const reports = [
    normalizeExistingWorkspaceDiagnosticReport(
      workspaceReport,
      "workspace-diagnostics",
    ),

    normalizeExistingWorkspaceDiagnosticReport(
      previewReport,
      "workspace-preview-diagnostics",
    ),
  ];

  if (performanceReport !== undefined) {
    reports.push(
      normalizeExistingWorkspaceDiagnosticReport(
        performanceReport,
        "workspace-performance",
      ),
    );
  } else {
    reports.push(
      evaluateWorkspacePerformanceAcceptance(
        performanceContext,
        performanceOptions,
      ),
    );
  }

  if (cleanupEvidence !== undefined) {
    reports.push(evaluateWorkspacePreviewCleanup(cleanupEvidence));
  }

  return Object.freeze({
    contracts: inspectWorkspaceDiagnosticContracts(),

    reports: Object.freeze(reports),

    failed: reports.filter(
      (report) => report.status === ACCEPTANCE_STATUS.FAILED,
    ).length,

    warning: reports.filter(
      (report) => report.status === ACCEPTANCE_STATUS.WARNING,
    ).length,

    unverified: reports.filter(
      (report) => report.status === ACCEPTANCE_STATUS.UNVERIFIED,
    ).length,

    runtimeAcceptanceImplied: false,
  });
}

/* =========================================================
 * 26. Coordinate system verification
 *
 * Expected normalized evidence shape:
 * {
 *   handedness: "right-handed",
 *   upAxis: "Y",
 *   lengthUnit: "mm",
 *   angleUnit: "rad"
 * }
 *
 * This is an acceptance adapter contract, not an assumed
 * workspaceConfig.js export structure.
 * ======================================================= */

export function verifyWorkspaceCoordinateContract(observed) {
  const expected = Object.freeze({
    handedness: WORKSPACE_ACCEPTANCE_DEFAULTS.coordinateSystem,

    upAxis: WORKSPACE_ACCEPTANCE_DEFAULTS.upAxis,

    lengthUnit: WORKSPACE_ACCEPTANCE_DEFAULTS.lengthUnit,

    angleUnit: WORKSPACE_ACCEPTANCE_DEFAULTS.angleUnit,
  });

  if (!isPlainObject(observed)) {
    return Object.freeze({
      status: ACCEPTANCE_STATUS.UNVERIFIED,
      expected,
      mismatches: EMPTY_ARRAY,
      missing: Object.freeze(Object.keys(expected)),
    });
  }

  const missing = [];
  const mismatches = [];

  for (const [key, value] of Object.entries(expected)) {
    if (!hasOwn(observed, key)) {
      missing.push(key);

      continue;
    }

    if (observed[key] !== value) {
      mismatches.push(key);
    }
  }

  return Object.freeze({
    status:
      mismatches.length > 0
        ? ACCEPTANCE_STATUS.FAILED
        : missing.length > 0
          ? ACCEPTANCE_STATUS.UNVERIFIED
          : ACCEPTANCE_STATUS.PASSED,

    expected,

    missing: Object.freeze(missing),

    mismatches: Object.freeze(mismatches),
  });
}

/* =========================================================
 * 27. Unsupported capability restrictions
 *
 * Values must come from inspected configuration and
 * observed runtime behavior, not from default assumptions.
 * ======================================================= */

export const RESTRICTED_WORKSPACE_CAPABILITIES = Object.freeze([
  "exactCadModelling",
  "openCascadeExecution",
  "geometryWorkerExecution",
  "geometryImport",
  "geometryExport",
  "manufacturingValidation",
  "projectPersistence",
  "projectIntegration",
  "backendIntegration",
]);

export function verifyWorkspaceCapabilityRestrictions(observed) {
  const missing = [];
  const enabled = [];
  const invalid = [];

  for (const capability of RESTRICTED_WORKSPACE_CAPABILITIES) {
    if (!isPlainObject(observed) || !hasOwn(observed, capability)) {
      missing.push(capability);

      continue;
    }

    if (observed[capability] === true) {
      enabled.push(capability);
    } else if (observed[capability] !== false) {
      invalid.push(capability);
    }
  }

  return Object.freeze({
    status:
      enabled.length > 0
        ? ACCEPTANCE_STATUS.FAILED
        : missing.length > 0 || invalid.length > 0
          ? ACCEPTANCE_STATUS.UNVERIFIED
          : ACCEPTANCE_STATUS.PASSED,

    expectedDisabled: RESTRICTED_WORKSPACE_CAPABILITIES,

    enabled: Object.freeze(enabled),

    missing: Object.freeze(missing),

    invalid: Object.freeze(invalid),
  });
}

/* =========================================================
 * 28. Deferred Phase 3 verification
 *
 * Actual deferred step identifiers must be supplied.
 * This utility does not invent the missing identifiers.
 * ======================================================= */

export function verifyDeferredPhase3Steps(steps) {
  const expected = WORKSPACE_ACCEPTANCE_DEFAULTS.deferredPhase3Steps;

  if (!Array.isArray(steps)) {
    return Object.freeze({
      status: ACCEPTANCE_STATUS.UNVERIFIED,
      expected,
      observed: null,
      invalidCount: 0,
      duplicateCount: 0,
    });
  }

  const identifiers = new Set();

  let invalidCount = 0;
  let duplicateCount = 0;
  let nonDeferredCount = 0;

  for (const step of steps) {
    if (
      !isPlainObject(step) ||
      !isNonEmptyString(step.id) ||
      !/^3\.\d+(?:\.\d+)*$/u.test(step.id)
    ) {
      invalidCount += 1;

      continue;
    }

    if (identifiers.has(step.id)) {
      duplicateCount += 1;
    }

    identifiers.add(step.id);

    if (step.status !== "deferred") {
      nonDeferredCount += 1;
    }
  }

  const failed = nonDeferredCount > 0 || identifiers.size > expected;

  const incomplete =
    identifiers.size !== expected || invalidCount > 0 || duplicateCount > 0;

  return Object.freeze({
    status: failed
      ? ACCEPTANCE_STATUS.FAILED
      : incomplete
        ? ACCEPTANCE_STATUS.UNVERIFIED
        : ACCEPTANCE_STATUS.PASSED,

    expected,

    observed: identifiers.size,

    invalidCount,

    duplicateCount,

    nonDeferredCount,

    identifiers: Object.freeze([...identifiers]),
  });
}

/* =========================================================
 * 29. Route contract verification
 *
 * Expected normalized observation:
 * {
 *   path: "/workspace",
 *   registeredCount: 1,
 *   page: "WorkspacePage",
 *   feature: "cadWorkspace",
 *   accessVerified: true
 * }
 *
 * Does not import JSX or navigate the application.
 * ======================================================= */

export function verifyWorkspaceRouteContract(observed) {
  const expected = Object.freeze({
    path: "/workspace",
    registeredCount: 1,
    page: "WorkspacePage",
    feature: "cadWorkspace",
    accessVerified: true,
  });

  const missing = [];
  const mismatches = [];

  for (const [key, value] of Object.entries(expected)) {
    if (!isPlainObject(observed) || !hasOwn(observed, key)) {
      missing.push(key);

      continue;
    }

    if (observed[key] !== value) {
      mismatches.push(key);
    }
  }

  return Object.freeze({
    status:
      mismatches.length > 0
        ? ACCEPTANCE_STATUS.FAILED
        : missing.length > 0
          ? ACCEPTANCE_STATUS.UNVERIFIED
          : ACCEPTANCE_STATUS.PASSED,

    expected,

    missing: Object.freeze(missing),

    mismatches: Object.freeze(mismatches),
  });
}

/* =========================================================
 * 30. Serializable state inspection
 *
 * Inspects a caller-provided data snapshot, not the entire
 * Zustand store containing action functions.
 *
 * Rejects class instances, cycles, accessors, functions,
 * symbols, undefined values and non-finite numbers.
 * ======================================================= */

export function inspectWorkspaceSerializableState(
  snapshot,
  { maximumNodes = 100000, maximumDepth = 100 } = EMPTY_OBJECT,
) {
  if (!isPlainObject(snapshot)) {
    return Object.freeze({
      status: ACCEPTANCE_STATUS.UNVERIFIED,
      inspectedNodes: 0,
      issues: EMPTY_ARRAY,
    });
  }

  const nodeLimit =
    Number.isSafeInteger(maximumNodes) && maximumNodes > 0
      ? Math.min(maximumNodes, 1000000)
      : 100000;

  const depthLimit =
    Number.isSafeInteger(maximumDepth) && maximumDepth > 0
      ? Math.min(maximumDepth, 200)
      : 100;

  const active = new WeakSet();

  const issues = [];

  let inspectedNodes = 0;
  let limitExceeded = false;

  function addIssue(path, reason) {
    if (issues.length < 100) {
      issues.push(
        Object.freeze({
          path,
          reason,
        }),
      );
    }
  }

  function inspect(value, path, depth) {
    if (limitExceeded) {
      return;
    }

    inspectedNodes += 1;

    if (inspectedNodes > nodeLimit || depth > depthLimit) {
      limitExceeded = true;

      addIssue(path, "inspection-limit-exceeded");

      return;
    }

    if (
      value === null ||
      typeof value === "string" ||
      typeof value === "boolean"
    ) {
      return;
    }

    if (typeof value === "number") {
      if (!Number.isFinite(value)) {
        addIssue(path, "non-finite-number");
      }

      return;
    }

    if (!isObject(value)) {
      addIssue(path, `unsupported-type:${typeof value}`);

      return;
    }

    if (!Array.isArray(value) && !isPlainObject(value)) {
      addIssue(path, "non-plain-object");

      return;
    }

    if (active.has(value)) {
      addIssue(path, "circular-reference");

      return;
    }

    active.add(value);

    const descriptors = Object.getOwnPropertyDescriptors(value);

    if (
      Array.isArray(value) &&
      Object.keys(descriptors).filter((key) => /^(0|[1-9]\d*)$/u.test(key))
        .length !== value.length
    ) {
      addIssue(path, "sparse-array");
    }

    for (const key of Reflect.ownKeys(descriptors)) {
      if (limitExceeded) {
        break;
      }

      if (Array.isArray(value) && key === "length") {
        continue;
      }

      if (typeof key === "symbol") {
        addIssue(path, "symbol-property");

        continue;
      }

      const descriptor = descriptors[key];

      const childPath = `${path}.${key}`;

      if (!descriptor.enumerable || !hasOwn(descriptor, "value")) {
        addIssue(childPath, "unsupported-property-descriptor");

        continue;
      }

      if (
        Array.isArray(value) &&
        (!/^(0|[1-9]\d*)$/u.test(key) || Number(key) >= value.length)
      ) {
        addIssue(childPath, "extra-array-property");

        continue;
      }

      inspect(descriptor.value, childPath, depth + 1);
    }

    active.delete(value);
  }

  try {
    inspect(snapshot, "workspace", 0);
  } catch (error) {
    return Object.freeze({
      status: ACCEPTANCE_STATUS.UNVERIFIED,
      inspectedNodes,
      issues: Object.freeze([
        ...issues,
        Object.freeze({
          path: "workspace",
          reason: normalizeError(error),
        }),
      ]),
    });
  }

  const confirmedIssues = issues.some(
    (issue) => issue.reason !== "inspection-limit-exceeded",
  );

  return Object.freeze({
    status: confirmedIssues
      ? ACCEPTANCE_STATUS.FAILED
      : limitExceeded
        ? ACCEPTANCE_STATUS.UNVERIFIED
        : ACCEPTANCE_STATUS.PASSED,

    inspectedNodes,

    limitExceeded,

    issues: Object.freeze(issues),
  });
}

/* =========================================================
 * 31. Readiness calculation
 *
 * A ready-for-review result is not approval.
 * Phase 5 is never automatically started.
 * ======================================================= */

export function calculateWorkspaceAcceptanceReadiness({
  checks = EMPTY_ARRAY,
  diagnostics,
  delivery,
  registryValid = false,
  revision,
  rejectedEvidenceCount = 0,
} = EMPTY_OBJECT) {
  const summary = summarizeWorkspaceAcceptance(checks);

  const reasons = [];

  const registryCoverage =
    Array.isArray(checks) &&
    checks.length === WORKSPACE_ACCEPTANCE_CRITERIA.length &&
    WORKSPACE_ACCEPTANCE_CRITERIA.every(
      (criterion) =>
        checks.filter(
          (check) =>
            check.id === criterion.id &&
            check.required === criterion.required &&
            VALID_STATUSES.has(check.status),
        ).length === 1,
    );

  const blocked =
    registryValid !== true ||
    summary.failed > 0 ||
    diagnostics?.failed > 0 ||
    diagnostics?.contracts?.compatible === false;

  if (registryValid !== true) {
    reasons.push("Acceptance registry validation failed.");
  }

  if (summary.failed > 0) {
    reasons.push("One or more acceptance checks failed.");
  }

  if (diagnostics?.failed > 0) {
    reasons.push("Existing diagnostic reports contain failures.");
  }

  if (diagnostics?.contracts?.compatible === false) {
    reasons.push("Diagnostic module contracts are incompatible.");
  }

  const incomplete =
    !normalizeText(revision) ||
    !registryCoverage ||
    summary.unverified > 0 ||
    diagnostics?.unverified > 0 ||
    diagnostics?.contracts?.compatible !== true ||
    !Array.isArray(diagnostics?.reports) ||
    diagnostics.reports.length < 3 ||
    delivery?.delivered !== PHASE4_DEVELOPMENT_STEPS.length ||
    rejectedEvidenceCount > 0;

  if (!normalizeText(revision)) {
    reasons.push("A current build revision was not supplied.");
  }

  if (!registryCoverage) {
    reasons.push("Acceptance registry coverage is incomplete.");
  }

  if (summary.unverified > 0) {
    reasons.push("Required acceptance evidence is incomplete.");
  }

  if (
    diagnostics?.unverified > 0 ||
    !Array.isArray(diagnostics?.reports) ||
    diagnostics.reports.length < 3
  ) {
    reasons.push("Existing diagnostic evidence is incomplete.");
  }

  if (delivery?.delivered !== PHASE4_DEVELOPMENT_STEPS.length) {
    reasons.push("Source delivery tracking is incomplete.");
  }

  if (rejectedEvidenceCount > 0) {
    reasons.push("Rejected evidence entries require inspection.");
  }

  const warnings = summary.warning > 0 || diagnostics?.warning > 0;

  if (warnings) {
    reasons.push("Outstanding warnings require review.");
  }

  let status = ACCEPTANCE_READINESS.READY_FOR_REVIEW;

  if (blocked) {
    status = ACCEPTANCE_READINESS.BLOCKED;
  } else if (incomplete) {
    status = ACCEPTANCE_READINESS.UNVERIFIED;
  } else if (warnings) {
    status = ACCEPTANCE_READINESS.REVIEW_REQUIRED;
  }

  const readyForReview = status === ACCEPTANCE_READINESS.READY_FOR_REVIEW;

  return Object.freeze({
    status,

    readyForReview,

    acceptanceCriteriaSatisfied: readyForReview,

    phase4Approved: false,

    phase4VerifiedComplete: false,

    phase5AutomaticallyStarted: false,

    phase5Authorized: false,

    manualApprovalRequired: true,

    deferredPhase3Steps: WORKSPACE_ACCEPTANCE_DEFAULTS.deferredPhase3Steps,

    reasons: Object.freeze(reasons),

    recommendation: readyForReview
      ? "Submit the acceptance report for explicit approval."
      : "Resolve outstanding failures, warnings and missing evidence.",
  });
}

/* =========================================================
 * 32. Consolidated acceptance report
 * ======================================================= */

export function runWorkspaceAcceptance(context = EMPTY_OBJECT) {
  const source = isPlainObject(context) ? context : EMPTY_OBJECT;

  const revision = normalizeText(source.revision);

  const registry = validateWorkspaceAcceptanceRegistry();

  let evidenceSnapshot = Object.freeze({
    revision: revision || null,
    total: 0,
    rejectedCount: 0,
    entries: EMPTY_ARRAY,
  });

  if (revision) {
    const evidenceRegistry = createWorkspaceAcceptanceEvidenceRegistry({
      revision,
    });

    evidenceRegistry.addMany(source.evidence);

    evidenceSnapshot = evidenceRegistry.getSnapshot();
  }

  const checks = evaluateWorkspaceAcceptanceCriteria(evidenceSnapshot.entries, {
    revision,
  });

  const summary = summarizeWorkspaceAcceptance(checks);

  const phases = summarizeWorkspaceAcceptanceByPhase(checks);

  const delivery = calculateWorkspaceDeliveryProgress(source.deliveredStepIds);

  const diagnostics = collectWorkspaceAcceptanceDiagnostics(source.diagnostics);

  const readiness = calculateWorkspaceAcceptanceReadiness({
    checks,
    diagnostics,
    delivery,
    registryValid: registry.valid,
    revision,
    rejectedEvidenceCount: evidenceSnapshot.rejectedCount,
  });

  return Object.freeze({
    version: WORKSPACE_ACCEPTANCE_VERSION,

    phase: "4.3.6",

    diagnosticType: "workspace-final-acceptance",

    generatedAt: resolveGeneratedAt(source.generatedAt),

    revision: revision || null,

    passed: readiness.readyForReview,

    registry,

    summary,

    phases,

    delivery,

    evidence: evidenceSnapshot,

    diagnostics,

    checks,

    readiness,

    restrictions: Object.freeze({
      workspaceStateModified: false,
      geometryEngineInitialized: false,
      geometryWorkerExecuted: false,
      geometryImportExecuted: false,
      geometryExportExecuted: false,
      manufacturingValidationExecuted: false,
      projectPersistenceEnabled: false,
      projectIntegrationEnabled: false,
      backendIntegrationEnabled: false,
      phase3DeferredSteps: 5,
      phase4AutomaticallyApproved: false,
      phase5AutomaticallyStarted: false,
    }),
  });
}

/* =========================================================
 * 33. Acceptance report filtering
 * ======================================================= */

export function filterWorkspaceAcceptance(
  report,
  { phase, category, status, severity, required } = EMPTY_OBJECT,
) {
  const checks = Array.isArray(report?.checks) ? report.checks : EMPTY_ARRAY;

  return Object.freeze(
    checks.filter((check) => {
      if (phase && check.phase !== phase) {
        return false;
      }

      if (category && check.category !== category) {
        return false;
      }

      if (status && check.status !== status) {
        return false;
      }

      if (severity && check.severity !== severity) {
        return false;
      }

      if (typeof required === "boolean" && check.required !== required) {
        return false;
      }

      return true;
    }),
  );
}

/* =========================================================
 * 34. Group acceptance checks
 * ======================================================= */

export function groupWorkspaceAcceptance(report, groupBy = "phase") {
  const allowed = new Set(["phase", "category", "status", "severity"]);

  if (!allowed.has(groupBy)) {
    throw new TypeError(`Unsupported acceptance grouping: ${groupBy}`);
  }

  const checks = Array.isArray(report?.checks) ? report.checks : EMPTY_ARRAY;

  const groups = new Map();

  for (const check of checks) {
    const key = normalizeText(check[groupBy], "unknown");

    if (!groups.has(key)) {
      groups.set(key, []);
    }

    groups.get(key).push(check);
  }

  return Object.freeze(
    [...groups.entries()].map(([key, entries]) =>
      Object.freeze({
        key,

        summary: summarizeWorkspaceAcceptance(entries),

        checks: Object.freeze([...entries]),
      }),
    ),
  );
}

/* =========================================================
 * 35. Outstanding acceptance requirements
 * ======================================================= */

export function getOutstandingWorkspaceAcceptance(report) {
  const checks = Array.isArray(report?.checks) ? report.checks : EMPTY_ARRAY;

  const priority = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
  };

  const statusPriority = {
    failed: 0,
    warning: 1,
    unverified: 2,
  };

  return Object.freeze(
    checks
      .filter((check) => check.status !== ACCEPTANCE_STATUS.PASSED)
      .sort((first, second) => {
        const statusDifference =
          (statusPriority[first.status] ?? 3) -
          (statusPriority[second.status] ?? 3);

        if (statusDifference !== 0) {
          return statusDifference;
        }

        return (
          (priority[first.severity] ?? 4) - (priority[second.severity] ?? 4)
        );
      }),
  );
}

/* =========================================================
 * 36. Manual verification checklist
 * ======================================================= */

export function createWorkspaceManualChecklist(report) {
  const checks = Array.isArray(report?.checks) ? report.checks : EMPTY_ARRAY;

  const checksById = new Map(checks.map((check) => [check.id, check]));

  return Object.freeze(
    WORKSPACE_ACCEPTANCE_CRITERIA.filter((criterion) =>
      criterion.evidenceTypes.includes(MANUAL),
    ).map((criterion) => {
      const result = checksById.get(criterion.id);

      const manualEvidence =
        result?.evidence?.filter((entry) => entry.type === MANUAL) ?? [];

      const passed =
        manualEvidence.length > 0 &&
        manualEvidence.every(
          (entry) => entry.status === ACCEPTANCE_STATUS.PASSED,
        );

      return Object.freeze({
        id: criterion.id,

        phase: criterion.phase,

        name: criterion.name,

        instruction: criterion.description,

        completed: passed,

        status: result?.status ?? ACCEPTANCE_STATUS.UNVERIFIED,
      });
    }),
  );
}

/* =========================================================
 * 37. Shared diagnostic report bridge
 *
 * Reuses the existing diagnostic result/report factories
 * when their established contracts are available.
 *
 * The canonical acceptance report remains authoritative
 * if the compatibility bridge fails.
 * ======================================================= */

export function createSharedWorkspaceAcceptanceReport(report) {
  const createResult = workspaceDiagnostics.createDiagnosticResult;

  const createReport = workspaceDiagnostics.createWorkspaceDiagnosticReport;

  if (
    typeof createResult !== "function" ||
    typeof createReport !== "function" ||
    !Array.isArray(report?.checks)
  ) {
    return Object.freeze({
      available: false,
      report: null,
      reason: "Shared diagnostic contract unavailable.",
    });
  }

  try {
    const severity = workspaceDiagnostics.DIAGNOSTIC_SEVERITY ?? EMPTY_OBJECT;

    const results = report.checks.map((check) =>
      createResult({
        id: `acceptance.${check.id}`,

        category: `acceptance-${check.category}`,

        name: check.name,

        status: check.status,

        message: check.message,

        severity:
          check.status === ACCEPTANCE_STATUS.FAILED
            ? (severity.HIGH ?? "high")
            : check.status === ACCEPTANCE_STATUS.WARNING
              ? (severity.MEDIUM ?? "medium")
              : (severity.INFO ?? "info"),

        details: {
          phase: check.phase,

          required: check.required,

          missingEvidenceTypes: check.missingEvidenceTypes,
        },
      }),
    );

    const sharedReport = createReport(results);

    const normalized = normalizeExistingWorkspaceDiagnosticReport(
      sharedReport,
      "acceptance-compatibility",
    );

    const preserved =
      normalized.compatible &&
      normalized.checks.length === report.checks.length &&
      report.checks.every((check) =>
        normalized.checks.some(
          (entry) =>
            entry.id === `acceptance.${check.id}` &&
            entry.status === check.status,
        ),
      );

    if (!preserved) {
      return Object.freeze({
        available: false,
        report: null,
        reason:
          "Shared diagnostic report did not preserve acceptance statuses.",
      });
    }

    return Object.freeze({
      available: true,
      report: sharedReport,
      reason: null,
    });
  } catch (error) {
    return Object.freeze({
      available: false,
      report: null,
      reason: normalizeError(error),
    });
  }
}

/* =========================================================
 * 38. Acceptance report serialization
 * ======================================================= */

export function serializeWorkspaceAcceptance(
  report,
  { pretty = true } = EMPTY_OBJECT,
) {
  if (
    !isObject(report) ||
    report.diagnosticType !== "workspace-final-acceptance"
  ) {
    throw new TypeError("Invalid workspace acceptance report.");
  }

  return JSON.stringify(report, null, pretty ? 2 : 0);
}

/* =========================================================
 * 39. Acceptance report console output
 * ======================================================= */

export function printWorkspaceAcceptance(report, logger = globalThis.console) {
  if (
    !isObject(report) ||
    !Array.isArray(report.checks) ||
    typeof logger?.log !== "function"
  ) {
    return false;
  }

  logger.log("JewelCAD Studio — Phase 4 Final Acceptance");

  logger.log("Revision:", report.revision);
  logger.log("Generated:", report.generatedAt);
  logger.log("Summary:", report.summary);
  logger.log("Delivery:", report.delivery);
  logger.log("Readiness:", report.readiness);

  if (typeof logger.table === "function") {
    logger.table(
      report.checks.map((check) => ({
        phase: check.phase,

        id: check.id,

        name: check.name,

        status: check.status,

        severity: check.severity,

        missingEvidence: check.missingEvidenceTypes.join(", "),
      })),
    );
  }

  return true;
}

/* =========================================================
 * 40. Explicit isolated diagnostic execution
 *
 * No self-check runs automatically at module import.
 * ======================================================= */

export function runExistingWorkspaceAcceptanceSelfChecks({
  workspaceRunner,
  previewRunner,
} = EMPTY_OBJECT) {
  return Object.freeze({
    workspace: executeAcceptanceDiagnosticRunner({
      source: "workspace-isolated-self-checks",
      runner: workspaceRunner,
    }),

    preview: executeAcceptanceDiagnosticRunner({
      source: "preview-isolated-self-checks",
      runner: previewRunner,
    }),

    performance: executeAcceptanceDiagnosticRunner({
      source: "performance-isolated-self-checks",

      runner: workspacePerformance.runWorkspacePerformanceSelfChecks,
    }),

    runtimeVerificationImplied: false,
  });
}

/* =========================================================
 * 41. Isolated acceptance fixtures
 *
 * Fixtures are synthetic and must never be reused as
 * actual application acceptance evidence.
 * ======================================================= */

const FIXTURE_REVISION = "acceptance-fixture";

const FIXTURE_TIMESTAMP = "2026-01-01T00:00:00.000Z";

function createFixtureEvidence(
  criterionId,
  type,
  status = ACCEPTANCE_STATUS.PASSED,
) {
  return {
    criterionId,
    type,
    status,
    source: "synthetic-acceptance-fixture",
    message: "Synthetic acceptance observation.",
    observedAt: FIXTURE_TIMESTAMP,
    revision: FIXTURE_REVISION,
  };
}

function createPassingFixtureEvidence(criterionId) {
  const criterion = getWorkspaceAcceptanceCriterion(criterionId);

  return criterion.evidenceTypes.map((type) =>
    createFixtureEvidence(criterionId, type),
  );
}

function createFixtureDiagnosticReport(status = ACCEPTANCE_STATUS.PASSED) {
  return {
    checks: [
      {
        id: "fixture-check",
        name: "Synthetic diagnostic",
        status,
        message: "Synthetic diagnostic observation.",
      },
    ],
  };
}

/* =========================================================
 * 42. Isolated acceptance self-checks
 * ======================================================= */

export function runWorkspaceAcceptanceSelfChecks() {
  const checks = [];

  function check(id, name, callback) {
    let status = ACCEPTANCE_STATUS.FAILED;

    let message = "Self-check returned a failing outcome.";

    try {
      if (callback() === true) {
        status = ACCEPTANCE_STATUS.PASSED;

        message = "Isolated self-check passed.";
      }
    } catch (error) {
      message = normalizeError(error);
    }

    checks.push(
      Object.freeze({
        id: `acceptance.self-check.${id}`,
        name,
        status,
        message,
        required: true,
      }),
    );
  }

  check(
    "registry",
    "Acceptance registry is valid",
    () => validateWorkspaceAcceptanceRegistry().valid,
  );

  check(
    "criteria-count",
    "Acceptance registry contains 54 criteria",
    () => WORKSPACE_ACCEPTANCE_CRITERIA.length === 54,
  );

  check(
    "roadmap-count",
    "Development roadmap contains 28 steps",
    () => PHASE4_DEVELOPMENT_STEPS.length === 28,
  );

  check(
    "delivery-empty",
    "Missing delivery information remains incomplete",
    () => calculateWorkspaceDeliveryProgress().delivered === 0,
  );

  check(
    "delivery-complete",
    "All supplied delivery IDs produce 100 percent delivery",
    () =>
      calculateWorkspaceDeliveryProgress(
        PHASE4_DEVELOPMENT_STEPS.map((step) => step.id),
      ).percentage === 100,
  );

  check(
    "delivery-duplicates",
    "Duplicate delivery IDs do not inflate progress",
    () =>
      calculateWorkspaceDeliveryProgress(["4.1.1", "4.1.1"]).delivered === 1,
  );

  check(
    "delivery-invalid",
    "Unknown delivery IDs are rejected",
    () =>
      calculateWorkspaceDeliveryProgress(["invalid"]).unknownStepIds.length ===
      1,
  );

  check(
    "missing-evidence",
    "Missing evidence remains unverified",
    () =>
      evaluateWorkspaceAcceptanceCriterion("foundation.configuration")
        .status === ACCEPTANCE_STATUS.UNVERIFIED,
  );

  check(
    "complete-evidence",
    "Complete required evidence produces a passing result",
    () =>
      evaluateWorkspaceAcceptanceCriterion(
        "foundation.configuration",

        createPassingFixtureEvidence("foundation.configuration"),

        {
          revision: FIXTURE_REVISION,
        },
      ).status === ACCEPTANCE_STATUS.PASSED,
  );

  check(
    "partial-evidence",
    "Source evidence alone cannot prove isolated verification",
    () =>
      evaluateWorkspaceAcceptanceCriterion(
        "foundation.configuration",

        [createFixtureEvidence("foundation.configuration", SOURCE)],

        {
          revision: FIXTURE_REVISION,
        },
      ).status === ACCEPTANCE_STATUS.UNVERIFIED,
  );

  check(
    "runtime-required",
    "Source and isolated evidence cannot replace runtime evidence",
    () =>
      evaluateWorkspaceAcceptanceCriterion(
        "foundation.store",

        [
          createFixtureEvidence("foundation.store", SOURCE),

          createFixtureEvidence("foundation.store", ISOLATED),
        ],

        {
          revision: FIXTURE_REVISION,
        },
      ).status === ACCEPTANCE_STATUS.UNVERIFIED,
  );

  check(
    "failure-priority",
    "Passing evidence cannot erase a supplied failure",
    () =>
      evaluateWorkspaceAcceptanceCriterion(
        "foundation.configuration",

        [
          ...createPassingFixtureEvidence("foundation.configuration"),

          createFixtureEvidence(
            "foundation.configuration",
            SOURCE,
            ACCEPTANCE_STATUS.FAILED,
          ),
        ],

        {
          revision: FIXTURE_REVISION,
        },
      ).status === ACCEPTANCE_STATUS.FAILED,
  );

  check(
    "warning-priority",
    "Warnings prevent a passing acceptance result",
    () =>
      evaluateWorkspaceAcceptanceCriterion(
        "foundation.configuration",

        [
          ...createPassingFixtureEvidence("foundation.configuration"),

          createFixtureEvidence(
            "foundation.configuration",
            SOURCE,
            ACCEPTANCE_STATUS.WARNING,
          ),
        ],

        {
          revision: FIXTURE_REVISION,
        },
      ).status === ACCEPTANCE_STATUS.WARNING,
  );

  check(
    "revision-mismatch",
    "Evidence from another revision is rejected",
    () =>
      normalizeWorkspaceAcceptanceEvidence(
        createFixtureEvidence("foundation.configuration", SOURCE),

        {
          revision: "another-revision",
        },
      ) === null,
  );

  check(
    "invalid-evidence-type",
    "Unsupported evidence types are rejected",
    () =>
      normalizeWorkspaceAcceptanceEvidence(
        createFixtureEvidence("foundation.configuration", RUNTIME),

        {
          revision: FIXTURE_REVISION,
        },
      ) === null,
  );

  check(
    "invalid-timestamp",
    "Invalid observation timestamps are rejected",
    () =>
      normalizeWorkspaceAcceptanceEvidence(
        {
          ...createFixtureEvidence("foundation.configuration", SOURCE),

          observedAt: "invalid-date",
        },

        {
          revision: FIXTURE_REVISION,
        },
      ) === null,
  );

  check(
    "duplicate-evidence",
    "Duplicate evidence does not inflate observations",
    () => {
      const registry = createWorkspaceAcceptanceEvidenceRegistry({
        revision: FIXTURE_REVISION,
      });

      const evidence = createFixtureEvidence(
        "foundation.configuration",
        SOURCE,
      );

      return (
        registry.add(evidence) === true &&
        registry.add(evidence) === false &&
        registry.getSnapshot().total === 1
      );
    },
  );

  check(
    "coordinates-valid",
    "Expected coordinate system is accepted",
    () =>
      verifyWorkspaceCoordinateContract({
        handedness: "right-handed",
        upAxis: "Y",
        lengthUnit: "mm",
        angleUnit: "rad",
      }).status === ACCEPTANCE_STATUS.PASSED,
  );

  check(
    "coordinates-invalid",
    "Incorrect coordinate orientation is rejected",
    () =>
      verifyWorkspaceCoordinateContract({
        handedness: "right-handed",
        upAxis: "Z",
        lengthUnit: "mm",
        angleUnit: "rad",
      }).status === ACCEPTANCE_STATUS.FAILED,
  );

  check(
    "coordinates-missing",
    "Missing coordinate evidence remains unverified",
    () =>
      verifyWorkspaceCoordinateContract().status ===
      ACCEPTANCE_STATUS.UNVERIFIED,
  );

  check(
    "restrictions-missing",
    "Missing capability evidence remains unverified",
    () =>
      verifyWorkspaceCapabilityRestrictions().status ===
      ACCEPTANCE_STATUS.UNVERIFIED,
  );

  check(
    "restrictions-enabled",
    "Enabled unsupported capability produces a failure",
    () =>
      verifyWorkspaceCapabilityRestrictions({
        geometryWorkerExecution: true,
      }).status === ACCEPTANCE_STATUS.FAILED,
  );

  check(
    "restrictions-disabled",
    "Explicitly disabled capabilities pass restriction inspection",
    () =>
      verifyWorkspaceCapabilityRestrictions(
        Object.fromEntries(
          RESTRICTED_WORKSPACE_CAPABILITIES.map((capability) => [
            capability,
            false,
          ]),
        ),
      ).status === ACCEPTANCE_STATUS.PASSED,
  );

  check(
    "deferred-missing",
    "Missing deferred step identifiers remain unverified",
    () => verifyDeferredPhase3Steps().status === ACCEPTANCE_STATUS.UNVERIFIED,
  );

  check(
    "deferred-valid",
    "Five synthetic deferred step records are accepted",
    () =>
      verifyDeferredPhase3Steps(
        Array.from({ length: 5 }, (_, index) => ({
          id: `3.999.${index + 1}`,
          status: "deferred",
        })),
      ).status === ACCEPTANCE_STATUS.PASSED,
  );

  check(
    "deferred-resolved",
    "Unexpectedly resolved deferred steps are rejected",
    () =>
      verifyDeferredPhase3Steps([
        {
          id: "3.999.1",
          status: "completed",
        },
      ]).status === ACCEPTANCE_STATUS.FAILED,
  );

  check(
    "route-valid",
    "Expected normalized workspace route is accepted",
    () =>
      verifyWorkspaceRouteContract({
        path: "/workspace",
        registeredCount: 1,
        page: "WorkspacePage",
        feature: "cadWorkspace",
        accessVerified: true,
      }).status === ACCEPTANCE_STATUS.PASSED,
  );

  check(
    "route-duplicate",
    "Duplicate workspace registration is rejected",
    () =>
      verifyWorkspaceRouteContract({
        registeredCount: 2,
      }).status === ACCEPTANCE_STATUS.FAILED,
  );

  check(
    "serializable-state",
    "Plain serializable state is accepted",
    () =>
      inspectWorkspaceSerializableState({
        selectedIds: ["preview-1"],
        position: [0, 0, 0],
        visible: true,
      }).status === ACCEPTANCE_STATUS.PASSED,
  );

  check(
    "serializable-class",
    "Class instances are rejected from data snapshots",
    () =>
      inspectWorkspaceSerializableState({
        object: new Date(),
      }).status === ACCEPTANCE_STATUS.FAILED,
  );

  check("serializable-cycle", "Circular state references are rejected", () => {
    const snapshot = {};

    snapshot.self = snapshot;

    return (
      inspectWorkspaceSerializableState(snapshot).status ===
      ACCEPTANCE_STATUS.FAILED
    );
  });

  check(
    "serializable-number",
    "Non-finite numeric values are rejected",
    () =>
      inspectWorkspaceSerializableState({
        position: [NaN, 0, 0],
      }).status === ACCEPTANCE_STATUS.FAILED,
  );

  check(
    "serializable-function",
    "Functions are rejected from serializable data snapshots",
    () =>
      inspectWorkspaceSerializableState({
        action() {},
      }).status === ACCEPTANCE_STATUS.FAILED,
  );

  check(
    "diagnostic-missing",
    "Missing diagnostic reports remain unverified",
    () =>
      normalizeExistingWorkspaceDiagnosticReport(null).status ===
      ACCEPTANCE_STATUS.UNVERIFIED,
  );

  check(
    "diagnostic-failure",
    "Existing diagnostic failures are preserved",
    () =>
      normalizeExistingWorkspaceDiagnosticReport(
        createFixtureDiagnosticReport(ACCEPTANCE_STATUS.FAILED),
      ).status === ACCEPTANCE_STATUS.FAILED,
  );

  check(
    "diagnostic-malformed",
    "Unknown diagnostic statuses remain unverified",
    () =>
      normalizeExistingWorkspaceDiagnosticReport({
        checks: [
          {
            status: "unknown",
          },
        ],
      }).status === ACCEPTANCE_STATUS.UNVERIFIED,
  );

  check(
    "diagnostic-exception",
    "Diagnostic execution exceptions are reported",
    () =>
      executeAcceptanceDiagnosticRunner({
        runner() {
          throw new Error("Synthetic failure");
        },
      }).status === ACCEPTANCE_STATUS.FAILED,
  );

  check(
    "empty-acceptance",
    "Empty acceptance evidence cannot approve Phase 4",
    () => {
      const report = runWorkspaceAcceptance();

      return (
        report.passed === false &&
        report.summary.passed === 0 &&
        report.summary.unverified === WORKSPACE_ACCEPTANCE_CRITERIA.length
      );
    },
  );

  check(
    "delivery-not-acceptance",
    "Complete delivery cannot replace runtime acceptance",
    () => {
      const report = runWorkspaceAcceptance({
        deliveredStepIds: PHASE4_DEVELOPMENT_STEPS.map((step) => step.id),
      });

      return report.delivery.percentage === 100 && report.passed === false;
    },
  );

  check(
    "readiness-empty",
    "Empty checks cannot produce readiness",
    () =>
      calculateWorkspaceAcceptanceReadiness({
        registryValid: true,
      }).readyForReview === false,
  );

  check(
    "readiness-failed",
    "Failed acceptance evidence blocks readiness",
    () => {
      const report = runWorkspaceAcceptance({
        revision: FIXTURE_REVISION,

        evidence: [
          createFixtureEvidence(
            "foundation.configuration",
            SOURCE,
            ACCEPTANCE_STATUS.FAILED,
          ),
        ],
      });

      return report.readiness.status === ACCEPTANCE_READINESS.BLOCKED;
    },
  );

  check(
    "readiness-complete-fixture",
    "Complete synthetic observations permit review but not approval",
    () => {
      const criterionChecks = evaluateWorkspaceAcceptanceCriteria(
        WORKSPACE_ACCEPTANCE_CRITERIA.flatMap((criterion) =>
          createPassingFixtureEvidence(criterion.id),
        ),

        {
          revision: FIXTURE_REVISION,
        },
      );

      const readiness = calculateWorkspaceAcceptanceReadiness({
        checks: criterionChecks,

        registryValid: true,

        revision: FIXTURE_REVISION,

        delivery: calculateWorkspaceDeliveryProgress(
          PHASE4_DEVELOPMENT_STEPS.map((step) => step.id),
        ),

        diagnostics: {
          failed: 0,
          warning: 0,
          unverified: 0,

          contracts: {
            compatible: true,
          },

          reports: [
            createFixtureDiagnosticReport(),
            createFixtureDiagnosticReport(),
            createFixtureDiagnosticReport(),
          ],
        },
      });

      return (
        readiness.readyForReview === true &&
        readiness.phase4Approved === false &&
        readiness.phase5Authorized === false
      );
    },
  );

  check(
    "report-filter",
    "Acceptance report filtering preserves phase boundaries",
    () => {
      const report = runWorkspaceAcceptance();

      return (
        filterWorkspaceAcceptance(report, {
          phase: "4.1",
        }).length === PHASE41_ACCEPTANCE_CRITERIA.length
      );
    },
  );

  check(
    "report-group",
    "Acceptance checks can be grouped by phase",
    () => groupWorkspaceAcceptance(runWorkspaceAcceptance()).length === 3,
  );

  check(
    "report-outstanding",
    "Unverified checks remain in the outstanding checklist",
    () =>
      getOutstandingWorkspaceAcceptance(runWorkspaceAcceptance()).length ===
      WORKSPACE_ACCEPTANCE_CRITERIA.length,
  );

  check("report-serialization", "Acceptance report can be serialized", () => {
    const serialized = serializeWorkspaceAcceptance(runWorkspaceAcceptance());

    return JSON.parse(serialized).phase === "4.3.6";
  });

  check(
    "phase3-preserved",
    "Acceptance does not resolve deferred Phase 3 steps",
    () => runWorkspaceAcceptance().restrictions.phase3DeferredSteps === 5,
  );

  check(
    "no-auto-approval",
    "Phase 4 and Phase 5 are never automatically approved",
    () => {
      const report = runWorkspaceAcceptance();

      return (
        report.readiness.phase4Approved === false &&
        report.readiness.phase5Authorized === false &&
        report.readiness.phase5AutomaticallyStarted === false
      );
    },
  );

  const summary = summarizeWorkspaceAcceptance(checks);

  return Object.freeze({
    version: WORKSPACE_ACCEPTANCE_VERSION,

    phase: "4.3.6",

    diagnosticType: "isolated-acceptance-self-checks",

    passed: summary.total > 0 && summary.passed === summary.total,

    summary,

    checks: Object.freeze(checks),

    actualWorkspaceVerified: false,

    phase4Approved: false,
  });
}

/* =========================================================
 * 43. Centralized acceptance service
 * ======================================================= */

export const workspaceAcceptanceService = Object.freeze({
  version: WORKSPACE_ACCEPTANCE_VERSION,

  defaults: WORKSPACE_ACCEPTANCE_DEFAULTS,

  phases: ACCEPTANCE_PHASE,

  statuses: ACCEPTANCE_STATUS,

  severities: ACCEPTANCE_SEVERITY,

  evidenceTypes: ACCEPTANCE_EVIDENCE_TYPE,

  readinessStatuses: ACCEPTANCE_READINESS,

  categories: ACCEPTANCE_CATEGORY,

  criteria: WORKSPACE_ACCEPTANCE_CRITERIA,

  developmentSteps: PHASE4_DEVELOPMENT_STEPS,

  restrictedCapabilities: RESTRICTED_WORKSPACE_CAPABILITIES,

  getCriterion: getWorkspaceAcceptanceCriterion,

  getCriteria: getWorkspaceAcceptanceCriteria,

  validateRegistry: validateWorkspaceAcceptanceRegistry,

  calculateDeliveryProgress: calculateWorkspaceDeliveryProgress,

  normalizeEvidence: normalizeWorkspaceAcceptanceEvidence,

  createEvidenceRegistry: createWorkspaceAcceptanceEvidenceRegistry,

  evaluateCriterion: evaluateWorkspaceAcceptanceCriterion,

  evaluateCriteria: evaluateWorkspaceAcceptanceCriteria,

  summarize: summarizeWorkspaceAcceptance,

  summarizeByPhase: summarizeWorkspaceAcceptanceByPhase,

  inspectDiagnosticContracts: inspectWorkspaceDiagnosticContracts,

  normalizeDiagnosticReport: normalizeExistingWorkspaceDiagnosticReport,

  executeDiagnosticRunner: executeAcceptanceDiagnosticRunner,

  evaluatePreviewCleanup: evaluateWorkspacePreviewCleanup,

  evaluatePerformance: evaluateWorkspacePerformanceAcceptance,

  collectDiagnostics: collectWorkspaceAcceptanceDiagnostics,

  verifyCoordinates: verifyWorkspaceCoordinateContract,

  verifyRestrictions: verifyWorkspaceCapabilityRestrictions,

  verifyDeferredPhase3Steps,

  verifyRoute: verifyWorkspaceRouteContract,

  inspectSerializableState: inspectWorkspaceSerializableState,

  calculateReadiness: calculateWorkspaceAcceptanceReadiness,

  run: runWorkspaceAcceptance,

  filter: filterWorkspaceAcceptance,

  group: groupWorkspaceAcceptance,

  getOutstanding: getOutstandingWorkspaceAcceptance,

  createManualChecklist: createWorkspaceManualChecklist,

  createSharedDiagnosticReport: createSharedWorkspaceAcceptanceReport,

  serialize: serializeWorkspaceAcceptance,

  print: printWorkspaceAcceptance,

  runExistingSelfChecks: runExistingWorkspaceAcceptanceSelfChecks,

  runSelfChecks: runWorkspaceAcceptanceSelfChecks,
});

/* =========================================================
 * 44. Default export
 * ======================================================= */

export default workspaceAcceptanceService;

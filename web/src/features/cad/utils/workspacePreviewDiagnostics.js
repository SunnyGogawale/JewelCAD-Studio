/**
 * JewelCAD Studio
 *
 * File:
 * web/src/features/cad/utils/workspacePreviewDiagnostics.js
 *
 * Phase 4 — CAD Workspace Foundation
 * Step 4.3.4 — Preview Object Integration Verification
 *
 * Responsibilities:
 * - Preview object registry verification.
 * - Object creation and removal verification.
 * - Duplicate identifier prevention verification.
 * - Selection and active object synchronization.
 * - Transform validation.
 * - Visibility and locking verification.
 * - Object Explorer synchronization.
 * - Properties panel synchronization.
 * - Layers panel synchronization.
 * - Three.js scene synchronization.
 * - Grid snapping verification.
 * - Construction plane verification.
 * - Undo/redo verification.
 * - Workspace reset verification.
 * - Resource ownership and cleanup diagnostics.
 * - Consolidated diagnostic reporting.
 *
 * Restrictions:
 * - No automatic live workspace mutations.
 * - No geometry engine initialization.
 * - No geometry worker execution.
 * - No geometry import/export.
 * - No manufacturing validation.
 * - No project persistence.
 * - No backend integration.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

import {
  DIAGNOSTIC_STATUS,
  DIAGNOSTIC_SEVERITY,
  DIAGNOSTIC_CATEGORY,
  createDiagnosticResult,
  executeWorkspaceDiagnostic,
  createWorkspaceDiagnosticReport,
  createWorkspaceStateSnapshot,
  validateSerializableWorkspaceState,
  validateWorkspaceVector,
  validateWorkspaceTransform,
  normalizeWorkspaceObjectRegistry,
  diagnoseWorkspaceObjects,
  diagnoseWorkspaceSelection,
  diagnoseWorkspaceHistory,
  diagnoseWorkspaceResources,
  diagnoseRestrictedWorkspaceCapabilities,
  normalizeExternalDiagnosticReport,
  filterWorkspaceDiagnostics,
  groupWorkspaceDiagnostics,
  printWorkspaceDiagnosticReport,
  serializeWorkspaceDiagnosticReport,
} from "./workspaceDiagnostics.js";

/* =========================================================
 * 1. Version
 * ======================================================= */

export const WORKSPACE_PREVIEW_DIAGNOSTICS_VERSION = "1.0.0";

/* =========================================================
 * 2. Preview diagnostic constants
 * ======================================================= */

export const PREVIEW_DIAGNOSTIC_CATEGORY = Object.freeze({
  REGISTRY: "preview-registry",

  CREATION: "preview-creation",

  REMOVAL: "preview-removal",

  SELECTION: "preview-selection",

  TRANSFORM: "preview-transform",

  VISIBILITY: "preview-visibility",

  LOCKING: "preview-locking",

  EXPLORER: "preview-explorer",

  PROPERTIES: "preview-properties",

  LAYERS: "preview-layers",

  SCENE: "preview-scene",

  SNAPPING: "preview-snapping",

  CONSTRUCTION_PLANE: "preview-construction-plane",

  HISTORY: "preview-history",

  RESET: "preview-reset",

  RESOURCES: "preview-resources",

  INTEGRATION: "preview-integration",
});

export const PREVIEW_OPERATION = Object.freeze({
  CREATE: "create",

  DUPLICATE: "duplicate",

  REMOVE: "remove",

  SELECT: "select",

  MULTI_SELECT: "multi-select",

  CLEAR_SELECTION: "clear-selection",

  TRANSFORM: "transform",

  INVALID_TRANSFORM: "invalid-transform",

  VISIBILITY: "visibility",

  LOCK: "lock",

  UNLOCK: "unlock",

  LOCKED_TRANSFORM: "locked-transform",

  UNDO: "undo",

  REDO: "redo",

  RESET: "reset",
});

export const PREVIEW_DIAGNOSTIC_DEFAULTS = Object.freeze({
  tolerance: 0.000001,

  maximumObjects: 10000,

  maximumTransitions: 250,

  includeSuccessfulChecks: true,

  includeUnverifiedChecks: true,

  includeTimestamps: true,
});

const EMPTY_OBJECT = Object.freeze({});

const EMPTY_ARRAY = Object.freeze([]);

const SUPPORTED_OPERATIONS = new Set(Object.values(PREVIEW_OPERATION));

/* =========================================================
 * 3. General utilities
 * ======================================================= */

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isPlainObject(value) {
  if (!isObject(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function hasOwn(object, key) {
  return (
    object !== null &&
    object !== undefined &&
    Object.prototype.hasOwnProperty.call(object, key)
  );
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isValidId(value) {
  return (
    typeof value === "string" && value.length > 0 && value.trim() === value
  );
}

function toArray(value) {
  return Array.isArray(value) ? value : EMPTY_ARRAY;
}

function normalizeError(error) {
  return error instanceof Error ? error.message : String(error);
}

function normalizeInteger(value, fallback, minimum, maximum) {
  if (!Number.isSafeInteger(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

/* =========================================================
 * 4. Options normalization
 * ======================================================= */

export function normalizePreviewDiagnosticOptions(options = EMPTY_OBJECT) {
  const source = isObject(options) ? options : EMPTY_OBJECT;

  return Object.freeze({
    tolerance:
      isFiniteNumber(source.tolerance) && source.tolerance > 0
        ? Math.min(source.tolerance, 0.01)
        : PREVIEW_DIAGNOSTIC_DEFAULTS.tolerance,

    maximumObjects: normalizeInteger(
      source.maximumObjects,
      PREVIEW_DIAGNOSTIC_DEFAULTS.maximumObjects,
      1,
      100000,
    ),

    maximumTransitions: normalizeInteger(
      source.maximumTransitions,
      PREVIEW_DIAGNOSTIC_DEFAULTS.maximumTransitions,
      1,
      10000,
    ),

    includeSuccessfulChecks: source.includeSuccessfulChecks !== false,

    includeUnverifiedChecks: source.includeUnverifiedChecks !== false,

    includeTimestamps: source.includeTimestamps !== false,
  });
}

/* =========================================================
 * 5. Diagnostic result helpers
 * ======================================================= */

function result(id, category, name, status, message, details = null, severity) {
  return createDiagnosticResult({
    id: `preview.${id}`,

    category,

    name,

    status,

    message,

    details,

    severity:
      severity ??
      (status === DIAGNOSTIC_STATUS.FAILED
        ? DIAGNOSTIC_SEVERITY.HIGH
        : status === DIAGNOSTIC_STATUS.WARNING
          ? DIAGNOSTIC_SEVERITY.MEDIUM
          : DIAGNOSTIC_SEVERITY.INFO),
  });
}

function pass(id, category, name, message, details) {
  return result(id, category, name, DIAGNOSTIC_STATUS.PASSED, message, details);
}

function fail(id, category, name, message, details) {
  return result(id, category, name, DIAGNOSTIC_STATUS.FAILED, message, details);
}

function unverified(id, category, name, message, details) {
  return result(
    id,
    category,
    name,
    DIAGNOSTIC_STATUS.UNVERIFIED,
    message,
    details,
  );
}

function evaluate(id, category, name, condition, details = null) {
  if (condition === undefined) {
    return unverified(
      id,
      category,
      name,
      "Required verification evidence was not supplied.",
      details,
    );
  }

  return condition === true
    ? pass(id, category, name, "Inspected contract is valid.", details)
    : fail(id, category, name, "Inspected contract is invalid.", details);
}

/* =========================================================
 * 6. Serializable cloning
 *
 * Only validated plain data is cloned.
 * Three.js resources and functions are not retained.
 * ======================================================= */

export function clonePreviewDiagnosticData(value) {
  const validation = validateSerializableWorkspaceState(value);

  if (!validation.valid) {
    throw new Error("Preview diagnostic data is not serializable.");
  }

  return JSON.parse(JSON.stringify(value));
}

/* =========================================================
 * 7. Serializable equality
 *
 * Object property order is ignored.
 * Array order is preserved.
 * ======================================================= */

function equalData(first, second) {
  if (first === second) {
    return true;
  }

  if (first === null || second === null || typeof first !== typeof second) {
    return false;
  }

  if (Array.isArray(first) || Array.isArray(second)) {
    if (
      !Array.isArray(first) ||
      !Array.isArray(second) ||
      first.length !== second.length
    ) {
      return false;
    }

    return first.every((entry, index) => equalData(entry, second[index]));
  }

  if (!isPlainObject(first) || !isPlainObject(second)) {
    return false;
  }

  const firstKeys = Object.keys(first);

  const secondKeys = Object.keys(second);

  if (firstKeys.length !== secondKeys.length) {
    return false;
  }

  return firstKeys.every(
    (key) => hasOwn(second, key) && equalData(first[key], second[key]),
  );
}

/* =========================================================
 * 8. Identifier collection validation
 * ======================================================= */

export function validatePreviewIdentifierList(ids) {
  if (!Array.isArray(ids)) {
    return Object.freeze({
      valid: false,

      ids: EMPTY_ARRAY,

      duplicates: EMPTY_ARRAY,

      reason: "Expected an array of object identifiers.",
    });
  }

  const unique = new Set();

  const duplicates = new Set();

  let invalidCount = 0;

  for (const id of ids) {
    if (!isValidId(id)) {
      invalidCount += 1;

      continue;
    }

    if (unique.has(id)) {
      duplicates.add(id);
    }

    unique.add(id);
  }

  return Object.freeze({
    valid: invalidCount === 0 && duplicates.size === 0,

    ids: Object.freeze([...unique]),

    duplicates: Object.freeze([...duplicates]),

    invalidCount,

    reason:
      invalidCount > 0 || duplicates.size > 0
        ? "Invalid or duplicate identifiers detected."
        : "",
  });
}

/* =========================================================
 * 9. Identifier collection comparison
 * ======================================================= */

export function comparePreviewIdentifierLists(expected, actual) {
  const expectedResult = validatePreviewIdentifierList(expected);

  const actualResult = validatePreviewIdentifierList(actual);

  if (!expectedResult.valid || !actualResult.valid) {
    return Object.freeze({
      valid: false,

      matches: false,

      reason: "Identifier collection validation failed.",

      expected: expectedResult,

      actual: actualResult,
    });
  }

  const expectedSet = new Set(expectedResult.ids);

  const actualSet = new Set(actualResult.ids);

  const missing = expectedResult.ids.filter((id) => !actualSet.has(id));

  const unexpected = actualResult.ids.filter((id) => !expectedSet.has(id));

  return Object.freeze({
    valid: true,

    matches: missing.length === 0 && unexpected.length === 0,

    missing: Object.freeze(missing),

    unexpected: Object.freeze(unexpected),
  });
}

/* =========================================================
 * 10. Preview registry indexing
 * ======================================================= */

export function createPreviewObjectIndex(registry, options = EMPTY_OBJECT) {
  const settings = normalizePreviewDiagnosticOptions(options);

  const entries = normalizeWorkspaceObjectRegistry(registry);

  if (!entries) {
    return Object.freeze({
      valid: false,

      count: 0,

      ids: EMPTY_ARRAY,

      objects: EMPTY_ARRAY,

      issues: Object.freeze(["Invalid preview object registry."]),
    });
  }

  if (entries.length > settings.maximumObjects) {
    return Object.freeze({
      valid: false,

      count: entries.length,

      ids: EMPTY_ARRAY,

      objects: EMPTY_ARRAY,

      issues: Object.freeze(["Registry exceeds diagnostic inspection limit."]),
    });
  }

  const seen = new Set();

  const objects = [];

  const issues = [];

  for (const entry of entries) {
    const object = entry.object;

    if (!isPlainObject(object) || !isValidId(object.id)) {
      issues.push("Invalid preview object record.");

      continue;
    }

    if (seen.has(object.id)) {
      issues.push(`Duplicate object ID: ${object.id}`);

      continue;
    }

    if (entry.registryId !== null && entry.registryId !== object.id) {
      issues.push(`Registry key mismatch: ${object.id}`);
    }

    seen.add(object.id);

    objects.push(object);
  }

  return Object.freeze({
    valid: issues.length === 0,

    count: entries.length,

    ids: Object.freeze([...seen]),

    objects: Object.freeze(objects),

    issues: Object.freeze(issues),
  });
}

/* =========================================================
 * 11. Preview object lookup
 * ======================================================= */

export function findPreviewDiagnosticObject(registry, id) {
  if (!isValidId(id)) {
    return null;
  }

  const index = createPreviewObjectIndex(registry);

  if (!index.valid) {
    return null;
  }

  return index.objects.find((object) => object.id === id) ?? null;
}

/* =========================================================
 * 12. Transform extraction
 * ======================================================= */

export function resolvePreviewObjectTransform(object) {
  if (!isPlainObject(object)) {
    return null;
  }

  if (isPlainObject(object.transform)) {
    return object.transform;
  }

  if (
    hasOwn(object, "position") &&
    hasOwn(object, "rotation") &&
    hasOwn(object, "scale")
  ) {
    return {
      position: object.position,

      rotation: object.rotation,

      scale: object.scale,
    };
  }

  return null;
}

/* =========================================================
 * 13. Vector comparison
 * ======================================================= */

export function comparePreviewVectors(
  expected,
  actual,
  options = EMPTY_OBJECT,
) {
  const settings = normalizePreviewDiagnosticOptions(options);

  const first = validateWorkspaceVector(expected);

  const second = validateWorkspaceVector(actual);

  if (!first.valid || !second.valid) {
    return Object.freeze({
      valid: false,

      matches: false,

      reason: "Invalid vector.",
    });
  }

  const differences = first.values.map((value, index) =>
    Math.abs(value - second.values[index]),
  );

  return Object.freeze({
    valid: true,

    matches: differences.every(
      (difference) => difference <= settings.tolerance,
    ),

    differences: Object.freeze(differences),
  });
}

/* =========================================================
 * 14. Transform comparison
 * ======================================================= */

export function comparePreviewTransforms(
  expected,
  actual,
  options = EMPTY_OBJECT,
) {
  const expectedValidation = validateWorkspaceTransform(expected);

  const actualValidation = validateWorkspaceTransform(actual);

  if (!expectedValidation.valid || !actualValidation.valid) {
    return Object.freeze({
      valid: false,

      matches: false,

      expected: expectedValidation,

      actual: actualValidation,
    });
  }

  const position = comparePreviewVectors(
    expected.position,
    actual.position,
    options,
  );

  const rotation = comparePreviewVectors(
    expected.rotation,
    actual.rotation,
    options,
  );

  const scale = comparePreviewVectors(expected.scale, actual.scale, options);

  return Object.freeze({
    valid: true,

    matches: position.matches && rotation.matches && scale.matches,

    position,

    rotation,

    scale,
  });
}

/* =========================================================
 * 15. Explicit state adapter
 *
 * Supply adapters matching the actual Zustand store.
 * Default field names are provisional conventions.
 * ======================================================= */

export function createPreviewStateAdapter({
  getObjects = (state) =>
    state.objects ??
    state.previewObjects ??
    state.objectsById ??
    state.previewObjectsById,

  getSelectedIds = (state) =>
    state.selectedObjectIds ??
    state.selectedIds ??
    state.selection?.selectedIds ??
    state.selection?.selectedObjectIds,

  getActiveId = (state) =>
    hasOwn(state, "activeObjectId")
      ? state.activeObjectId
      : hasOwn(state, "activeId")
        ? state.activeId
        : state.selection?.activeObjectId,

  getHistory = (state) => state.history ?? state.undoRedo,

  getViewport = (state) => state.viewport ?? state.viewportState,
} = EMPTY_OBJECT) {
  const adapter = {
    getObjects,

    getSelectedIds,

    getActiveId,

    getHistory,

    getViewport,
  };

  for (const [name, callback] of Object.entries(adapter)) {
    if (typeof callback !== "function") {
      throw new TypeError(`Invalid preview adapter: ${name}`);
    }
  }

  return Object.freeze(adapter);
}

/* =========================================================
 * 16. Capture independent workspace snapshot
 *
 * This does not call Zustand actions.
 * The returned snapshot is detached from live state.
 * ======================================================= */

export function capturePreviewWorkspaceSnapshot(
  storeOrState,
  adapter = createPreviewStateAdapter(),
) {
  const state = createWorkspaceStateSnapshot(storeOrState);

  if (!state) {
    throw new Error("Workspace state could not be resolved.");
  }

  const validation = validateSerializableWorkspaceState(state);

  if (!validation.valid) {
    throw new Error("Workspace contains unsupported state data.");
  }

  const snapshot = {};

  const fields = {
    objects: adapter.getObjects(state),

    selectedIds: adapter.getSelectedIds(state),

    activeId: adapter.getActiveId(state),

    history: adapter.getHistory(state),

    viewport: adapter.getViewport(state),
  };

  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) {
      snapshot[key] = clonePreviewDiagnosticData(value);
    }
  }

  return Object.freeze(snapshot);
}

/* =========================================================
 * 17. Registry diagnostics
 * ======================================================= */

export function diagnosePreviewRegistry(registry, options = EMPTY_OBJECT) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.REGISTRY;

  if (registry === undefined) {
    return Object.freeze([
      unverified(
        "registry.available",
        category,
        "Preview registry availability",
        "Registry data was not supplied.",
      ),
    ]);
  }

  const index = createPreviewObjectIndex(registry, options);

  const checks = [
    evaluate(
      "registry.identifiers",
      category,
      "Preview registry identifiers",
      index.valid,
      {
        count: index.count,

        issues: index.issues,
      },
    ),
  ];

  if (!index.valid) {
    return Object.freeze(checks);
  }

  checks.push(...diagnoseWorkspaceObjects(registry));

  const serialization = validateSerializableWorkspaceState(registry);

  checks.push(
    evaluate(
      "registry.serializable",
      category,
      "Serializable preview registry",
      serialization.valid,
      serialization,
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 18. Selection diagnostics
 * ======================================================= */

export function diagnosePreviewSelection(snapshot = EMPTY_OBJECT) {
  const checks = [
    ...diagnoseWorkspaceSelection({
      registry: snapshot.objects,

      selectedIds: snapshot.selectedIds,

      activeId: snapshot.activeId,
    }),
  ];

  checks.push(
    evaluate(
      "selection.active-contract",
      PREVIEW_DIAGNOSTIC_CATEGORY.SELECTION,
      "Active selection contract",
      snapshot.activeId === undefined
        ? undefined
        : snapshot.activeId === null || isValidId(snapshot.activeId),
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 19. Object visibility diagnostics
 * ======================================================= */

export function diagnosePreviewVisibility(registry) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.VISIBILITY;

  if (registry === undefined) {
    return Object.freeze([
      unverified(
        "visibility.contract",
        category,
        "Preview visibility contract",
        "Preview registry was not supplied.",
      ),
    ]);
  }

  const index = createPreviewObjectIndex(registry);

  if (!index.valid) {
    return Object.freeze([
      fail(
        "visibility.contract",
        category,
        "Preview visibility contract",
        "Registry identifiers are invalid.",
      ),
    ]);
  }

  const invalid = [];

  const missing = [];

  let visibleCount = 0;

  let hiddenCount = 0;

  for (const object of index.objects) {
    if (!hasOwn(object, "visible")) {
      missing.push(object.id);

      continue;
    }

    if (typeof object.visible !== "boolean") {
      invalid.push(object.id);

      continue;
    }

    if (object.visible) {
      visibleCount += 1;
    } else {
      hiddenCount += 1;
    }
  }

  const details = {
    visibleCount,

    hiddenCount,

    invalid,

    missing,
  };

  if (invalid.length > 0) {
    return Object.freeze([
      fail(
        "visibility.contract",
        category,
        "Preview visibility contract",
        "Invalid object visibility values.",
        details,
      ),
    ]);
  }

  if (missing.length > 0 || index.count === 0) {
    return Object.freeze([
      unverified(
        "visibility.contract",
        category,
        "Preview visibility contract",
        "Visibility evidence is incomplete.",
        details,
      ),
    ]);
  }

  return Object.freeze([
    pass(
      "visibility.contract",
      category,
      "Preview visibility contract",
      "Object visibility values are valid.",
      details,
    ),
  ]);
}

/* =========================================================
 * 20. Object locking diagnostics
 * ======================================================= */

export function diagnosePreviewLocking(registry) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.LOCKING;

  if (registry === undefined) {
    return Object.freeze([
      unverified(
        "locking.contract",
        category,
        "Preview locking contract",
        "Preview registry was not supplied.",
      ),
    ]);
  }

  const index = createPreviewObjectIndex(registry);

  if (!index.valid) {
    return Object.freeze([
      fail(
        "locking.contract",
        category,
        "Preview locking contract",
        "Registry identifiers are invalid.",
      ),
    ]);
  }

  const invalid = [];

  const missing = [];

  let lockedCount = 0;

  for (const object of index.objects) {
    if (!hasOwn(object, "locked")) {
      missing.push(object.id);

      continue;
    }

    if (typeof object.locked !== "boolean") {
      invalid.push(object.id);

      continue;
    }

    if (object.locked) {
      lockedCount += 1;
    }
  }

  const details = {
    lockedCount,

    invalid,

    missing,
  };

  if (invalid.length > 0) {
    return Object.freeze([
      fail(
        "locking.contract",
        category,
        "Preview locking contract",
        "Invalid object locking values.",
        details,
      ),
    ]);
  }

  if (missing.length > 0 || index.count === 0) {
    return Object.freeze([
      unverified(
        "locking.contract",
        category,
        "Preview locking contract",
        "Locking evidence is incomplete.",
        details,
      ),
    ]);
  }

  return Object.freeze([
    pass(
      "locking.contract",
      category,
      "Preview locking contract",
      "Object locking values are valid.",
      details,
    ),
  ]);
}

/* =========================================================
 * 21. Object Explorer synchronization
 *
 * expectedIds may be supplied when the explorer
 * intentionally filters or groups objects.
 * ======================================================= */

export function diagnosePreviewObjectExplorer({
  registry,

  renderedIds,

  expectedIds,

  selectedIds,

  renderedSelectedIds,
} = EMPTY_OBJECT) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.EXPLORER;

  if (registry === undefined || renderedIds === undefined) {
    return Object.freeze([
      unverified(
        "explorer.objects",
        category,
        "Object Explorer synchronization",
        "Rendered explorer evidence was not supplied.",
      ),
    ]);
  }

  const index = createPreviewObjectIndex(registry);

  if (!index.valid) {
    return Object.freeze([
      fail(
        "explorer.objects",
        category,
        "Object Explorer synchronization",
        "Registry is invalid.",
      ),
    ]);
  }

  const comparison = comparePreviewIdentifierLists(
    expectedIds ?? index.ids,
    renderedIds,
  );

  const availableIds = new Set(index.ids);

  const containsUnknown = toArray(renderedIds).some(
    (id) => !availableIds.has(id),
  );

  const checks = [
    evaluate(
      "explorer.objects",
      category,
      "Object Explorer synchronization",
      comparison.valid && comparison.matches && !containsUnknown,
      comparison,
    ),
  ];

  if (selectedIds === undefined || renderedSelectedIds === undefined) {
    checks.push(
      unverified(
        "explorer.selection",
        category,
        "Explorer selection synchronization",
        "Rendered selection evidence was not supplied.",
      ),
    );
  } else {
    const selection = comparePreviewIdentifierLists(
      selectedIds,
      renderedSelectedIds,
    );

    checks.push(
      evaluate(
        "explorer.selection",
        category,
        "Explorer selection synchronization",
        selection.valid && selection.matches,
        selection,
      ),
    );
  }

  return Object.freeze(checks);
}

/* =========================================================
 * 22. Properties panel synchronization
 * ======================================================= */

export function diagnosePreviewProperties({
  registry,

  activeId,

  displayedObjectId,

  displayedTransform,
} = EMPTY_OBJECT) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.PROPERTIES;

  if (
    activeId === undefined ||
    displayedObjectId === undefined ||
    registry === undefined
  ) {
    return Object.freeze([
      unverified(
        "properties.active-object",
        category,
        "Properties active object",
        "Properties panel evidence was not supplied.",
      ),
    ]);
  }

  const index = createPreviewObjectIndex(registry);

  const validActive = activeId === null || index.ids.includes(activeId);

  const checks = [
    evaluate(
      "properties.active-object",
      category,
      "Properties active object",
      index.valid && validActive && activeId === displayedObjectId,
    ),
  ];

  if (activeId === null) {
    return Object.freeze(checks);
  }

  const object = findPreviewDiagnosticObject(registry, activeId);

  const transform = resolvePreviewObjectTransform(object);

  if (!transform || displayedTransform === undefined) {
    checks.push(
      unverified(
        "properties.transform",
        category,
        "Properties transform synchronization",
        "Displayed transform evidence was not supplied.",
      ),
    );

    return Object.freeze(checks);
  }

  const comparison = comparePreviewTransforms(transform, displayedTransform);

  checks.push(
    evaluate(
      "properties.transform",
      category,
      "Properties transform synchronization",
      comparison.valid && comparison.matches,
      comparison,
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 23. Layers panel synchronization
 * ======================================================= */

export function diagnosePreviewLayers({
  registry,

  rows,

  expectedIds,
} = EMPTY_OBJECT) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.LAYERS;

  if (registry === undefined || rows === undefined) {
    return Object.freeze([
      unverified(
        "layers.synchronization",
        category,
        "Layers synchronization",
        "Rendered layer evidence was not supplied.",
      ),
    ]);
  }

  const index = createPreviewObjectIndex(registry);

  if (!index.valid || !Array.isArray(rows)) {
    return Object.freeze([
      fail(
        "layers.synchronization",
        category,
        "Layers synchronization",
        "Invalid layer or registry data.",
      ),
    ]);
  }

  const comparison = comparePreviewIdentifierLists(
    expectedIds ?? index.ids,

    rows.map((row) => row?.id),
  );

  const objectMap = new Map(index.objects.map((object) => [object.id, object]));

  const issues = [];

  const missing = [];

  for (const row of rows) {
    const object = objectMap.get(row?.id);

    if (!object) {
      issues.push(`Unknown layer object: ${row?.id}`);

      continue;
    }

    for (const field of ["visible", "locked"]) {
      if (
        typeof row[field] !== "boolean" ||
        typeof object[field] !== "boolean"
      ) {
        missing.push(`${object.id}.${field}`);

        continue;
      }

      if (row[field] !== object[field]) {
        issues.push(`${object.id}.${field} mismatch.`);
      }
    }
  }

  const checks = [
    evaluate(
      "layers.identifiers",
      category,
      "Layer object identifiers",
      comparison.valid && comparison.matches,
      comparison,
    ),
  ];

  checks.push(
    issues.length > 0
      ? fail(
          "layers.synchronization",
          category,
          "Layers synchronization",
          "Layer state differs from workspace state.",
          { issues },
        )
      : missing.length > 0 || rows.length === 0
        ? unverified(
            "layers.synchronization",
            category,
            "Layers synchronization",
            "Layer visibility or locking evidence is incomplete.",
            { missing },
          )
        : pass(
            "layers.synchronization",
            category,
            "Layers synchronization",
            "Layer visibility and locking match the registry.",
          ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 24. Scene synchronization
 *
 * sceneObjects must contain plain observations,
 * not Three.js Mesh or Object3D instances.
 *
 * Hidden objects may be omitted or retained with
 * visible=false, depending on the renderer.
 * ======================================================= */

export function diagnosePreviewScene({
  registry,

  sceneObjects,

  hiddenObjectPolicy,
} = EMPTY_OBJECT) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.SCENE;

  if (registry === undefined || sceneObjects === undefined) {
    return Object.freeze([
      unverified(
        "scene.synchronization",
        category,
        "Preview scene synchronization",
        "Scene observations were not supplied.",
      ),
    ]);
  }

  if (!["omit", "retain"].includes(hiddenObjectPolicy)) {
    return Object.freeze([
      unverified(
        "scene.synchronization",
        category,
        "Preview scene synchronization",
        "Hidden object rendering policy was not supplied.",
      ),
    ]);
  }

  const registryIndex = createPreviewObjectIndex(registry);

  const sceneIndex = createPreviewObjectIndex(sceneObjects);

  if (!registryIndex.valid || !sceneIndex.valid) {
    return Object.freeze([
      fail(
        "scene.synchronization",
        category,
        "Preview scene synchronization",
        "Invalid registry or scene identifiers.",
      ),
    ]);
  }

  const serialization = validateSerializableWorkspaceState(sceneObjects);

  if (!serialization.valid) {
    return Object.freeze([
      fail(
        "scene.serializable",
        category,
        "Serializable scene observations",
        "Scene observations contain unsupported runtime resources.",
        serialization,
      ),
    ]);
  }

  if (
    registryIndex.objects.some((object) => typeof object.visible !== "boolean")
  ) {
    return Object.freeze([
      unverified(
        "scene.synchronization",
        category,
        "Preview scene synchronization",
        "Registry visibility evidence is incomplete.",
      ),
    ]);
  }

  const expectedIds = registryIndex.objects
    .filter(
      (object) => hiddenObjectPolicy === "retain" || object.visible === true,
    )
    .map((object) => object.id);

  const comparison = comparePreviewIdentifierLists(expectedIds, sceneIndex.ids);

  const checks = [
    evaluate(
      "scene.identifiers",
      category,
      "Scene object identifiers",
      comparison.valid && comparison.matches,
      comparison,
    ),
  ];

  const registryMap = new Map(
    registryIndex.objects.map((object) => [object.id, object]),
  );

  const issues = [];

  const missing = [];

  for (const sceneObject of sceneIndex.objects) {
    const object = registryMap.get(sceneObject.id);

    if (!object) {
      issues.push(`Unknown scene object: ${sceneObject.id}`);

      continue;
    }

    if (typeof sceneObject.visible !== "boolean") {
      missing.push(`${object.id}.visible`);
    } else if (sceneObject.visible !== object.visible) {
      issues.push(`${object.id}: visibility mismatch.`);
    }

    const expected = resolvePreviewObjectTransform(object);

    const actual = resolvePreviewObjectTransform(sceneObject);

    if (!expected || !actual) {
      missing.push(`${object.id}.transform`);

      continue;
    }

    const transform = comparePreviewTransforms(expected, actual);

    if (!transform.valid || !transform.matches) {
      issues.push(`${object.id}: transform mismatch.`);
    }
  }

  checks.push(
    issues.length > 0
      ? fail(
          "scene.transforms",
          category,
          "Scene state synchronization",
          "Scene state differs from registry state.",
          { issues },
        )
      : missing.length > 0 || sceneIndex.count === 0
        ? unverified(
            "scene.transforms",
            category,
            "Scene state synchronization",
            "Scene transform evidence is incomplete.",
            { missing },
          )
        : pass(
            "scene.transforms",
            category,
            "Scene state synchronization",
            "Scene visibility and transforms match the registry.",
          ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 25. Grid snapping diagnostics
 *
 * Checks observed coordinates against a supplied
 * snapping increment and origin.
 * Does not implement or apply snapping.
 * ======================================================= */

export function diagnosePreviewSnapping(
  {
    enabled,

    increment,

    origin,

    position,

    axes,
  } = EMPTY_OBJECT,
  options = EMPTY_OBJECT,
) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.SNAPPING;

  if (enabled === undefined) {
    return Object.freeze([
      unverified(
        "snapping.configuration",
        category,
        "Grid snapping configuration",
        "Snapping state was not supplied.",
      ),
    ]);
  }

  if (typeof enabled !== "boolean") {
    return Object.freeze([
      fail(
        "snapping.configuration",
        category,
        "Grid snapping configuration",
        "Snapping enabled state must be boolean.",
      ),
    ]);
  }

  if (!enabled) {
    return Object.freeze([
      pass(
        "snapping.configuration",
        category,
        "Grid snapping configuration",
        "Snapping is declared disabled.",
      ),

      unverified(
        "snapping.position",
        category,
        "Snapped position verification",
        "No enabled snapping operation was observed.",
      ),
    ]);
  }

  const validIncrement = isFiniteNumber(increment) && increment > 0;

  const checks = [
    evaluate(
      "snapping.configuration",
      category,
      "Grid snapping configuration",
      increment === undefined ? undefined : validIncrement,
    ),
  ];

  if (!validIncrement) {
    return Object.freeze(checks);
  }

  if (position === undefined || origin === undefined || axes === undefined) {
    checks.push(
      unverified(
        "snapping.position",
        category,
        "Snapped position verification",
        "Position, origin or snapping axes were not supplied.",
      ),
    );

    return Object.freeze(checks);
  }

  const actual = validateWorkspaceVector(position);

  const reference = validateWorkspaceVector(origin);

  const axisMap = {
    x: 0,
    y: 1,
    z: 2,
  };

  const validAxes =
    Array.isArray(axes) &&
    axes.length > 0 &&
    new Set(axes).size === axes.length &&
    axes.every((axis) => hasOwn(axisMap, axis));

  if (!actual.valid || !reference.valid || !validAxes) {
    checks.push(
      fail(
        "snapping.position",
        category,
        "Snapped position verification",
        "Invalid snapping observation.",
      ),
    );

    return Object.freeze(checks);
  }

  const settings = normalizePreviewDiagnosticOptions(options);

  const deviations = axes.map((axis) => {
    const index = axisMap[axis];

    const offset = actual.values[index] - reference.values[index];

    const nearest = Math.round(offset / increment) * increment;

    return {
      axis,

      deviation: Math.abs(offset - nearest),
    };
  });

  checks.push(
    evaluate(
      "snapping.position",
      category,
      "Snapped position verification",
      deviations.every(
        (entry) =>
          Number.isFinite(entry.deviation) &&
          entry.deviation <= settings.tolerance,
      ),
      { deviations },
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 26. Construction plane diagnostics
 *
 * Plane names and permitted values are supplied
 * from the existing workspace configuration.
 * ======================================================= */

export function diagnosePreviewConstructionPlane(
  {
    activePlane,

    allowedPlanes,

    origin,

    normal,

    observedPosition,

    verifyOnPlane = false,
  } = EMPTY_OBJECT,
  options = EMPTY_OBJECT,
) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.CONSTRUCTION_PLANE;

  const checks = [];

  if (activePlane === undefined || allowedPlanes === undefined) {
    checks.push(
      unverified(
        "plane.active",
        category,
        "Active construction plane",
        "Construction plane contract was not supplied.",
      ),
    );
  } else {
    checks.push(
      evaluate(
        "plane.active",
        category,
        "Active construction plane",
        Array.isArray(allowedPlanes) && allowedPlanes.includes(activePlane),
      ),
    );
  }

  if (!verifyOnPlane) {
    checks.push(
      unverified(
        "plane.position",
        category,
        "Construction plane position",
        "No plane-constrained operation was supplied.",
      ),
    );

    return Object.freeze(checks);
  }

  if (
    origin === undefined ||
    normal === undefined ||
    observedPosition === undefined
  ) {
    checks.push(
      unverified(
        "plane.position",
        category,
        "Construction plane position",
        "Plane geometry observation is incomplete.",
      ),
    );

    return Object.freeze(checks);
  }

  const point = validateWorkspaceVector(observedPosition);

  const planeOrigin = validateWorkspaceVector(origin);

  const planeNormal = validateWorkspaceVector(normal);

  if (!point.valid || !planeOrigin.valid || !planeNormal.valid) {
    checks.push(
      fail(
        "plane.position",
        category,
        "Construction plane position",
        "Invalid construction plane vectors.",
      ),
    );

    return Object.freeze(checks);
  }

  const normalLength = Math.hypot(...planeNormal.values);

  if (!Number.isFinite(normalLength) || normalLength === 0) {
    checks.push(
      fail(
        "plane.position",
        category,
        "Construction plane position",
        "Construction plane normal is invalid.",
      ),
    );

    return Object.freeze(checks);
  }

  const distance = Math.abs(
    point.values.reduce(
      (sum, value, index) =>
        sum +
        (value - planeOrigin.values[index]) *
          (planeNormal.values[index] / normalLength),
      0,
    ),
  );

  const settings = normalizePreviewDiagnosticOptions(options);

  checks.push(
    evaluate(
      "plane.position",
      category,
      "Construction plane position",
      Number.isFinite(distance) && distance <= settings.tolerance,
      { distance },
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 27. Snapshot comparison
 * ======================================================= */

export function comparePreviewSnapshots(expected, actual) {
  if (!isPlainObject(expected) || !isPlainObject(actual)) {
    return Object.freeze({
      valid: false,

      matches: false,
    });
  }

  const expectedValidation = validateSerializableWorkspaceState(expected);

  const actualValidation = validateSerializableWorkspaceState(actual);

  if (!expectedValidation.valid || !actualValidation.valid) {
    return Object.freeze({
      valid: false,

      matches: false,
    });
  }

  return Object.freeze({
    valid: true,

    matches: equalData(expected, actual),
  });
}

/* =========================================================
 * 28. Registry transition comparison
 * ======================================================= */

export function comparePreviewRegistries(before, after) {
  const previous = createPreviewObjectIndex(before);

  const current = createPreviewObjectIndex(after);

  if (!previous.valid || !current.valid) {
    return Object.freeze({
      valid: false,

      addedIds: EMPTY_ARRAY,

      removedIds: EMPTY_ARRAY,

      modifiedIds: EMPTY_ARRAY,
    });
  }

  const previousMap = new Map(
    previous.objects.map((object) => [object.id, object]),
  );

  const currentMap = new Map(
    current.objects.map((object) => [object.id, object]),
  );

  const addedIds = current.ids.filter((id) => !previousMap.has(id));

  const removedIds = previous.ids.filter((id) => !currentMap.has(id));

  const modifiedIds = current.ids.filter(
    (id) =>
      previousMap.has(id) &&
      !equalData(previousMap.get(id), currentMap.get(id)),
  );

  return Object.freeze({
    valid: true,

    addedIds: Object.freeze(addedIds),

    removedIds: Object.freeze(removedIds),

    modifiedIds: Object.freeze(modifiedIds),

    unchanged:
      addedIds.length === 0 &&
      removedIds.length === 0 &&
      modifiedIds.length === 0,
  });
}

/* =========================================================
 * 29. Transition evidence validation
 * ======================================================= */

function validateTransitionEvidence(transition) {
  if (!isPlainObject(transition)) {
    return {
      valid: false,

      reason: "Invalid transition evidence.",
    };
  }

  if (!SUPPORTED_OPERATIONS.has(transition.operation)) {
    return {
      valid: false,

      reason: "Unsupported preview operation.",
    };
  }

  if (!isPlainObject(transition.before) || !isPlainObject(transition.after)) {
    return {
      valid: false,

      reason: "Before and after snapshots are required.",
    };
  }

  const beforeValidation = validateSerializableWorkspaceState(
    transition.before,
  );

  const afterValidation = validateSerializableWorkspaceState(transition.after);

  if (!beforeValidation.valid || !afterValidation.valid) {
    return {
      valid: false,

      reason: "Transition snapshots must be serializable.",
    };
  }

  if (transition.before === transition.after) {
    return {
      valid: false,

      reason: "Independent before and after snapshots are required.",
    };
  }

  return {
    valid: true,

    reason: "",
  };
}

/* =========================================================
 * 30. Preview transition diagnostics
 *
 * This verifies recorded transitions.
 * It never invokes workspace actions.
 * ======================================================= */

export function diagnosePreviewTransition(transition, options = EMPTY_OBJECT) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.INTEGRATION;

  const evidence = validateTransitionEvidence(transition);

  const operation = transition?.operation ?? "unknown";

  const prefix = `transition.${operation}`;

  if (!evidence.valid) {
    return Object.freeze([
      fail(prefix, category, "Preview transition evidence", evidence.reason),
    ]);
  }

  const {
    before,

    after,

    objectId,

    expectedTransform,

    expectedSelectedIds,

    expectedActiveId,

    expectedVisible,

    expectedSnapshot,
  } = transition;

  const registryChange = comparePreviewRegistries(
    before.objects,
    after.objects,
  );

  if (!registryChange.valid) {
    return Object.freeze([
      fail(
        prefix,
        category,
        "Preview registry transition",
        "Transition contains an invalid registry.",
      ),
    ]);
  }

  const previousObject = findPreviewDiagnosticObject(before.objects, objectId);

  const currentObject = findPreviewDiagnosticObject(after.objects, objectId);

  const sameRegistryIds =
    registryChange.addedIds.length === 0 &&
    registryChange.removedIds.length === 0;

  const onlyTargetModified =
    sameRegistryIds &&
    registryChange.modifiedIds.every((id) => id === objectId);

  let condition;

  let details = registryChange;

  switch (operation) {
    case PREVIEW_OPERATION.CREATE:
      condition =
        isValidId(objectId) &&
        previousObject === null &&
        currentObject !== null &&
        registryChange.addedIds.length === 1 &&
        registryChange.addedIds[0] === objectId &&
        registryChange.removedIds.length === 0 &&
        registryChange.modifiedIds.length === 0;

      break;

    case PREVIEW_OPERATION.DUPLICATE:
      condition =
        previousObject !== null &&
        registryChange.unchanged &&
        comparePreviewSnapshots(before, after).matches;

      break;

    case PREVIEW_OPERATION.REMOVE:
      condition =
        previousObject !== null &&
        currentObject === null &&
        registryChange.removedIds.length === 1 &&
        registryChange.removedIds[0] === objectId &&
        registryChange.addedIds.length === 0 &&
        registryChange.modifiedIds.length === 0;

      break;

    case PREVIEW_OPERATION.SELECT:
    case PREVIEW_OPERATION.MULTI_SELECT:
    case PREVIEW_OPERATION.CLEAR_SELECTION: {
      if (after.selectedIds === undefined || after.activeId === undefined) {
        condition = undefined;

        break;
      }

      const expected =
        operation === PREVIEW_OPERATION.CLEAR_SELECTION
          ? []
          : (expectedSelectedIds ??
            (operation === PREVIEW_OPERATION.SELECT && isValidId(objectId)
              ? [objectId]
              : undefined));

      if (expected === undefined) {
        condition = undefined;

        break;
      }

      const comparison = comparePreviewIdentifierLists(
        expected,
        after.selectedIds,
      );

      const expectedActive =
        operation === PREVIEW_OPERATION.CLEAR_SELECTION
          ? null
          : expectedActiveId;

      if (expectedActive === undefined) {
        condition = undefined;

        break;
      }

      condition =
        registryChange.unchanged &&
        comparison.valid &&
        comparison.matches &&
        after.activeId === expectedActive;

      details = comparison;

      break;
    }

    case PREVIEW_OPERATION.TRANSFORM: {
      if (expectedTransform === undefined) {
        condition = undefined;

        break;
      }

      const actual = resolvePreviewObjectTransform(currentObject);

      const comparison = comparePreviewTransforms(
        expectedTransform,
        actual,
        options,
      );

      condition =
        previousObject !== null &&
        currentObject !== null &&
        previousObject.locked === false &&
        onlyTargetModified &&
        comparison.valid &&
        comparison.matches;

      details = comparison;

      break;
    }

    case PREVIEW_OPERATION.INVALID_TRANSFORM: {
      if (expectedTransform === undefined) {
        condition = undefined;

        break;
      }

      const invalid = !validateWorkspaceTransform(expectedTransform).valid;

      condition =
        previousObject !== null &&
        invalid &&
        registryChange.unchanged &&
        comparePreviewSnapshots(before, after).matches;

      break;
    }

    case PREVIEW_OPERATION.VISIBILITY:
      condition =
        typeof expectedVisible !== "boolean"
          ? undefined
          : previousObject !== null &&
            currentObject !== null &&
            onlyTargetModified &&
            currentObject.visible === expectedVisible;

      break;

    case PREVIEW_OPERATION.LOCK:
      condition =
        previousObject !== null &&
        currentObject !== null &&
        onlyTargetModified &&
        currentObject.locked === true;

      break;

    case PREVIEW_OPERATION.UNLOCK:
      condition =
        previousObject !== null &&
        currentObject !== null &&
        onlyTargetModified &&
        currentObject.locked === false;

      break;

    case PREVIEW_OPERATION.LOCKED_TRANSFORM:
      condition =
        previousObject?.locked === true &&
        currentObject?.locked === true &&
        registryChange.unchanged &&
        comparePreviewSnapshots(before, after).matches;

      break;

    case PREVIEW_OPERATION.UNDO:
    case PREVIEW_OPERATION.REDO:
    case PREVIEW_OPERATION.RESET: {
      if (expectedSnapshot === undefined) {
        condition = undefined;

        break;
      }

      const comparison = comparePreviewSnapshots(expectedSnapshot, after);

      condition = comparison.valid && comparison.matches;

      details = comparison;

      break;
    }

    default:
      condition = undefined;
  }

  const checks = [
    evaluate(
      prefix,
      category,
      `Preview operation: ${operation}`,
      condition,
      details,
    ),
  ];

  const selectionChecks = diagnoseWorkspaceSelection({
    registry: after.objects,

    selectedIds: after.selectedIds,

    activeId: after.activeId,
  });

  for (const [index, check] of selectionChecks.entries()) {
    checks.push(
      createDiagnosticResult({
        ...check,

        id: `preview.${prefix}.selection.${index}`,
      }),
    );
  }

  if (operation === PREVIEW_OPERATION.CREATE) {
    const transform = resolvePreviewObjectTransform(currentObject);

    checks.push(
      evaluate(
        `${prefix}.transform`,
        PREVIEW_DIAGNOSTIC_CATEGORY.TRANSFORM,
        "Created object transform",
        transform === null
          ? undefined
          : validateWorkspaceTransform(transform).valid,
      ),
    );
  }

  return Object.freeze(checks);
}

/* =========================================================
 * 31. Multiple transition diagnostics
 * ======================================================= */

export function diagnosePreviewTransitions(
  transitions,
  options = EMPTY_OBJECT,
) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.INTEGRATION;

  if (transitions === undefined) {
    return Object.freeze([
      unverified(
        "transitions.available",
        category,
        "Preview operation verification",
        "No recorded operations were supplied.",
      ),
    ]);
  }

  if (!Array.isArray(transitions)) {
    return Object.freeze([
      fail(
        "transitions.available",
        category,
        "Preview operation verification",
        "Transitions must be an array.",
      ),
    ]);
  }

  const settings = normalizePreviewDiagnosticOptions(options);

  if (transitions.length > settings.maximumTransitions) {
    return Object.freeze([
      fail(
        "transitions.limit",
        category,
        "Preview transition inspection limit",
        "Transition inspection limit exceeded.",
      ),
    ]);
  }

  const checks = [];

  const observedOperations = new Set();

  for (const [index, transition] of transitions.entries()) {
    try {
      const results = diagnosePreviewTransition(transition, settings);

      if (SUPPORTED_OPERATIONS.has(transition?.operation)) {
        observedOperations.add(transition.operation);
      }

      for (const check of results) {
        checks.push(
          createDiagnosticResult({
            ...check,

            id: `${check.id}.observation.${index}`,
          }),
        );
      }
    } catch (error) {
      checks.push(
        fail(
          `transitions.error.${index}`,
          category,
          "Preview transition execution",
          normalizeError(error),
        ),
      );
    }
  }

  for (const operation of SUPPORTED_OPERATIONS) {
    if (!observedOperations.has(operation)) {
      checks.push(
        unverified(
          `coverage.${operation}`,
          category,
          `Operation coverage: ${operation}`,
          "No observation was supplied for this operation.",
        ),
      );
    }
  }

  return Object.freeze(checks);
}

/* =========================================================
 * 32. Workspace reset diagnostics
 * ======================================================= */

export function diagnosePreviewReset({
  before,

  after,

  expectedSnapshot,
} = EMPTY_OBJECT) {
  const category = PREVIEW_DIAGNOSTIC_CATEGORY.RESET;

  if (
    before === undefined ||
    after === undefined ||
    expectedSnapshot === undefined
  ) {
    return Object.freeze([
      unverified(
        "reset.state",
        category,
        "Workspace reset verification",
        "Reset observations or initial-state contract were not supplied.",
      ),
    ]);
  }

  const comparison = comparePreviewSnapshots(expectedSnapshot, after);

  return Object.freeze([
    evaluate(
      "reset.state",
      category,
      "Workspace reset verification",
      before !== after && comparison.valid && comparison.matches,
      comparison,
    ),
  ]);
}

/* =========================================================
 * 33. Preview resource cleanup diagnostics
 * ======================================================= */

export function diagnosePreviewResourceCleanup(resources) {
  const checks = [...diagnoseWorkspaceResources(resources)];

  const category = PREVIEW_DIAGNOSTIC_CATEGORY.RESOURCES;

  if (resources?.unmounted !== true) {
    checks.push(
      unverified(
        "resources.unmount",
        category,
        "Preview resource cleanup",
        "Workspace unmount has not been observed.",
      ),
    );
  } else {
    const resourceNames = [
      "geometries",

      "materials",

      "textures",

      "listeners",

      "subscriptions",

      "animationFrames",
    ];

    const missing = resourceNames.filter(
      (name) => resources[name] === undefined,
    );

    const retained = resourceNames.filter(
      (name) =>
        resources[name]?.exclusiveOwnership === true &&
        resources[name]?.active > 0,
    );

    const uncertain = resourceNames.filter(
      (name) =>
        resources[name]?.active > 0 &&
        resources[name]?.exclusiveOwnership !== true,
    );

    checks.push(
      retained.length > 0
        ? fail(
            "resources.unmount",
            category,
            "Preview resource cleanup",
            "Exclusively owned resources remain active.",
            { retained },
          )
        : missing.length > 0 || uncertain.length > 0
          ? unverified(
              "resources.unmount",
              category,
              "Preview resource cleanup",
              "Cleanup evidence or ownership is incomplete.",
              {
                missing,

                uncertain,
              },
            )
          : pass(
              "resources.unmount",
              category,
              "Preview resource cleanup",
              "Supplied resource observations show no retained active resources.",
            ),
    );
  }

  return Object.freeze(checks);
}

/* =========================================================
 * 34. Main preview diagnostic runner
 * ======================================================= */

export function runWorkspacePreviewDiagnostics(
  context = EMPTY_OBJECT,
  options = EMPTY_OBJECT,
) {
  const source = isObject(context) ? context : EMPTY_OBJECT;

  const settings = normalizePreviewDiagnosticOptions(options);

  const checks = [];

  function append(callback) {
    try {
      checks.push(...toArray(callback()));
    } catch (error) {
      checks.push(
        fail(
          `execution.${checks.length}`,
          PREVIEW_DIAGNOSTIC_CATEGORY.INTEGRATION,
          "Preview diagnostic execution",
          normalizeError(error),
        ),
      );
    }
  }

  let snapshot = source.snapshot;

  if (snapshot === undefined && (source.store || source.state)) {
    try {
      snapshot = capturePreviewWorkspaceSnapshot(
        source.store ?? source.state,

        source.adapter ?? createPreviewStateAdapter(),
      );
    } catch (error) {
      checks.push(
        fail(
          "snapshot.capture",
          PREVIEW_DIAGNOSTIC_CATEGORY.INTEGRATION,
          "Preview workspace snapshot",
          normalizeError(error),
        ),
      );
    }
  }

  snapshot = snapshot ?? EMPTY_OBJECT;

  append(() => diagnosePreviewRegistry(snapshot.objects, settings));

  append(() => diagnosePreviewSelection(snapshot));

  append(() => diagnosePreviewVisibility(snapshot.objects));

  append(() => diagnosePreviewLocking(snapshot.objects));

  append(() => diagnoseWorkspaceHistory(snapshot.history, options));

  append(() =>
    diagnosePreviewObjectExplorer({
      ...source.explorer,

      registry: snapshot.objects,

      selectedIds: snapshot.selectedIds,
    }),
  );

  append(() =>
    diagnosePreviewProperties({
      ...source.properties,

      registry: snapshot.objects,

      activeId: snapshot.activeId,
    }),
  );

  append(() =>
    diagnosePreviewLayers({
      ...source.layers,

      registry: snapshot.objects,
    }),
  );

  append(() =>
    diagnosePreviewScene({
      ...source.scene,

      registry: snapshot.objects,
    }),
  );

  append(() => diagnosePreviewSnapping(source.snapping, settings));

  append(() =>
    diagnosePreviewConstructionPlane(source.constructionPlane, settings),
  );

  append(() => diagnosePreviewTransitions(source.transitions, settings));

  append(() => diagnosePreviewReset(source.reset));

  append(() => diagnosePreviewResourceCleanup(source.resources));

  append(() => diagnoseRestrictedWorkspaceCapabilities(source.capabilities));

  if (isObject(source.externalReports)) {
    for (const [name, report] of Object.entries(source.externalReports)) {
      append(() => normalizeExternalDiagnosticReport(name, report));
    }
  }

  const report = createWorkspaceDiagnosticReport(checks, settings);

  return Object.freeze({
    ...report,

    version: WORKSPACE_PREVIEW_DIAGNOSTICS_VERSION,

    phase: "4.3.4",

    diagnosticType: "preview-object-integration",

    restrictions: Object.freeze({
      ...report.restrictions,

      liveWorkspaceActionsExecuted: false,

      exactCadModelingEnabled: false,

      geometryResourcesCreated: false,

      projectPersistenceEnabled: false,

      phase3DeferredSteps: 5,
    }),
  });
}

/* =========================================================
 * 35. Isolated fixture creation
 *
 * Fixtures are not application runtime evidence.
 * ======================================================= */

function createFixtureObject(id = "preview-1") {
  return {
    id,

    visible: true,

    locked: false,

    transform: {
      position: [0, 0, 0],

      rotation: [0, 0, 0],

      scale: [1, 1, 1],
    },
  };
}

function createFixtureSnapshot(
  objects = [],
  selectedIds = [],
  activeId = null,
) {
  return clonePreviewDiagnosticData({
    objects,

    selectedIds,

    activeId,
  });
}

function allPassed(checks) {
  return (
    checks.length > 0 &&
    checks.every((check) => check.status === DIAGNOSTIC_STATUS.PASSED)
  );
}

function containsFailure(checks) {
  return checks.some((check) => check.status === DIAGNOSTIC_STATUS.FAILED);
}

/* =========================================================
 * 36. Isolated development self-checks
 * ======================================================= */

export function runWorkspacePreviewSelfChecks() {
  const checks = [];

  function check(id, name, callback) {
    checks.push(
      executeWorkspaceDiagnostic(
        {
          id: `preview.self-check.${id}`,

          category: DIAGNOSTIC_CATEGORY.INTEGRATION,

          name,
        },

        callback,
      ),
    );
  }

  check(
    "valid-identifiers",

    "Valid identifiers are accepted",

    () => validatePreviewIdentifierList(["a", "b"]).valid,
  );

  check(
    "duplicate-identifiers",

    "Duplicate identifiers are rejected",

    () => !validatePreviewIdentifierList(["a", "a"]).valid,
  );

  check(
    "invalid-identifiers",

    "Invalid identifiers are rejected",

    () => !validatePreviewIdentifierList(["", null]).valid,
  );

  check(
    "identifier-comparison",

    "Identifier comparison ignores order",

    () => comparePreviewIdentifierLists(["a", "b"], ["b", "a"]).matches,
  );

  check(
    "missing-identifiers",

    "Missing identifiers are detected",

    () => !comparePreviewIdentifierLists(["a", "b"], ["a"]).matches,
  );

  check(
    "valid-registry",

    "Valid preview registry is accepted",

    () => createPreviewObjectIndex([createFixtureObject()]).valid,
  );

  check(
    "duplicate-registry",

    "Duplicate registry records are rejected",

    () =>
      !createPreviewObjectIndex([createFixtureObject(), createFixtureObject()])
        .valid,
  );

  check(
    "registry-key",

    "Registry key mismatch is detected",

    () =>
      !createPreviewObjectIndex({
        incorrect: createFixtureObject(),
      }).valid,
  );

  check(
    "registry-limit",

    "Registry inspection limit is enforced",

    () =>
      !createPreviewObjectIndex(
        [createFixtureObject("a"), createFixtureObject("b")],

        {
          maximumObjects: 1,
        },
      ).valid,
  );

  check(
    "object-lookup",

    "Preview object lookup resolves an ID",

    () =>
      findPreviewDiagnosticObject([createFixtureObject()], "preview-1")?.id ===
      "preview-1",
  );

  check(
    "vector-tolerance",

    "Vector tolerance is respected",

    () =>
      comparePreviewVectors(
        [0, 0, 0],

        [0.0000001, 0, 0],
      ).matches,
  );

  check(
    "vector-mismatch",

    "Vector mismatch is detected",

    () =>
      !comparePreviewVectors(
        [0, 0, 0],

        [1, 0, 0],
      ).matches,
  );

  check(
    "transform-comparison",

    "Identical transforms match",

    () => {
      const object = createFixtureObject();

      return comparePreviewTransforms(
        object.transform,

        object.transform,
      ).matches;
    },
  );

  check(
    "snapshot-isolation",

    "Snapshot does not retain mutable object references",

    () => {
      const state = createFixtureSnapshot([createFixtureObject()]);

      const snapshot = capturePreviewWorkspaceSnapshot(state);

      state.objects[0].visible = false;

      return snapshot.objects[0].visible === true;
    },
  );

  check(
    "snapshot-actions",

    "Snapshot excludes Zustand actions",

    () => {
      const snapshot = capturePreviewWorkspaceSnapshot({
        objects: [],

        selectedIds: [],

        activeId: null,

        reset() {},
      });

      return !hasOwn(snapshot, "reset");
    },
  );

  check(
    "selection-valid",

    "Valid selection is accepted",

    () =>
      allPassed(
        diagnosePreviewSelection(
          createFixtureSnapshot(
            [createFixtureObject()],

            ["preview-1"],

            "preview-1",
          ),
        ),
      ),
  );

  check(
    "selection-stale",

    "Stale selection is detected",

    () =>
      containsFailure(
        diagnosePreviewSelection(
          createFixtureSnapshot(
            [createFixtureObject()],

            ["missing"],

            "missing",
          ),
        ),
      ),
  );

  check(
    "visibility",

    "Boolean visibility is accepted",

    () => allPassed(diagnosePreviewVisibility([createFixtureObject()])),
  );

  check(
    "invalid-visibility",

    "Invalid visibility is rejected",

    () =>
      containsFailure(
        diagnosePreviewVisibility([
          {
            ...createFixtureObject(),

            visible: "true",
          },
        ]),
      ),
  );

  check(
    "locking",

    "Boolean locking is accepted",

    () => allPassed(diagnosePreviewLocking([createFixtureObject()])),
  );

  check(
    "explorer",

    "Explorer synchronization is accepted",

    () =>
      allPassed(
        diagnosePreviewObjectExplorer({
          registry: [createFixtureObject()],

          renderedIds: ["preview-1"],

          selectedIds: [],

          renderedSelectedIds: [],
        }),
      ),
  );

  check(
    "explorer-stale",

    "Stale explorer object is detected",

    () =>
      containsFailure(
        diagnosePreviewObjectExplorer({
          registry: [createFixtureObject()],

          renderedIds: ["missing"],
        }),
      ),
  );

  check(
    "properties",

    "Properties transform matches registry",

    () => {
      const object = createFixtureObject();

      return allPassed(
        diagnosePreviewProperties({
          registry: [object],

          activeId: object.id,

          displayedObjectId: object.id,

          displayedTransform: object.transform,
        }),
      );
    },
  );

  check(
    "layers",

    "Layer visibility and locking match",

    () =>
      allPassed(
        diagnosePreviewLayers({
          registry: [createFixtureObject()],

          rows: [
            {
              id: "preview-1",

              visible: true,

              locked: false,
            },
          ],
        }),
      ),
  );

  check(
    "scene",

    "Scene matches preview registry",

    () =>
      allPassed(
        diagnosePreviewScene({
          registry: [createFixtureObject()],

          sceneObjects: [createFixtureObject()],

          hiddenObjectPolicy: "retain",
        }),
      ),
  );

  check(
    "scene-mismatch",

    "Scene transform mismatch is detected",

    () => {
      const object = createFixtureObject();

      const observed = createFixtureObject();

      observed.transform.position = [10, 0, 0];

      return containsFailure(
        diagnosePreviewScene({
          registry: [object],

          sceneObjects: [observed],

          hiddenObjectPolicy: "retain",
        }),
      );
    },
  );

  check(
    "snapping",

    "Valid snapped position is accepted",

    () =>
      allPassed(
        diagnosePreviewSnapping({
          enabled: true,

          increment: 0.5,

          origin: [0, 0, 0],

          position: [1.5, 0, 2],

          axes: ["x", "z"],
        }),
      ),
  );

  check(
    "snapping-invalid",

    "Unsnapped position is detected",

    () =>
      containsFailure(
        diagnosePreviewSnapping({
          enabled: true,

          increment: 0.5,

          origin: [0, 0, 0],

          position: [1.3, 0, 2],

          axes: ["x", "z"],
        }),
      ),
  );

  check(
    "construction-plane",

    "Position on construction plane is accepted",

    () =>
      allPassed(
        diagnosePreviewConstructionPlane({
          activePlane: "XZ",

          allowedPlanes: ["XY", "XZ", "YZ"],

          origin: [0, 0, 0],

          normal: [0, 1, 0],

          observedPosition: [2, 0, 3],

          verifyOnPlane: true,
        }),
      ),
  );

  check(
    "construction-plane-invalid",

    "Position outside construction plane is detected",

    () =>
      containsFailure(
        diagnosePreviewConstructionPlane({
          activePlane: "XZ",

          allowedPlanes: ["XZ"],

          origin: [0, 0, 0],

          normal: [0, 1, 0],

          observedPosition: [2, 5, 3],

          verifyOnPlane: true,
        }),
      ),
  );

  check(
    "create-transition",

    "Preview creation transition is accepted",

    () =>
      allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.CREATE,

          objectId: "preview-1",

          before: createFixtureSnapshot(),

          after: createFixtureSnapshot([createFixtureObject()]),
        }),
      ),
  );

  check(
    "duplicate-transition",

    "Rejected duplicate preserves workspace state",

    () => {
      const before = createFixtureSnapshot([createFixtureObject()]);

      return allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.DUPLICATE,

          objectId: "preview-1",

          before,

          after: clonePreviewDiagnosticData(before),
        }),
      );
    },
  );

  check(
    "remove-transition",

    "Object removal clears stale selection",

    () =>
      allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.REMOVE,

          objectId: "preview-1",

          before: createFixtureSnapshot(
            [createFixtureObject()],

            ["preview-1"],

            "preview-1",
          ),

          after: createFixtureSnapshot(),
        }),
      ),
  );

  check(
    "remove-stale-selection",

    "Removal with stale selection fails",

    () =>
      containsFailure(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.REMOVE,

          objectId: "preview-1",

          before: createFixtureSnapshot([createFixtureObject()]),

          after: createFixtureSnapshot(
            [],

            ["preview-1"],

            "preview-1",
          ),
        }),
      ),
  );

  check(
    "single-selection",

    "Single selection transition is accepted",

    () =>
      allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.SELECT,

          objectId: "preview-1",

          expectedActiveId: "preview-1",

          before: createFixtureSnapshot([createFixtureObject()]),

          after: createFixtureSnapshot(
            [createFixtureObject()],

            ["preview-1"],

            "preview-1",
          ),
        }),
      ),
  );

  check(
    "multiple-selection",

    "Multiple selection transition is accepted",

    () => {
      const objects = [createFixtureObject("a"), createFixtureObject("b")];

      return allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.MULTI_SELECT,

          expectedSelectedIds: ["a", "b"],

          expectedActiveId: "b",

          before: createFixtureSnapshot(objects),

          after: createFixtureSnapshot(
            objects,

            ["a", "b"],

            "b",
          ),
        }),
      );
    },
  );

  check(
    "clear-selection",

    "Clear selection transition is accepted",

    () => {
      const objects = [createFixtureObject()];

      return allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.CLEAR_SELECTION,

          before: createFixtureSnapshot(
            objects,

            ["preview-1"],

            "preview-1",
          ),

          after: createFixtureSnapshot(objects),
        }),
      );
    },
  );

  check(
    "transform-transition",

    "Valid transform transition is accepted",

    () => {
      const before = createFixtureSnapshot([createFixtureObject()]);

      const after = clonePreviewDiagnosticData(before);

      after.objects[0].transform.position = [5, 0, 0];

      return allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.TRANSFORM,

          objectId: "preview-1",

          expectedTransform: after.objects[0].transform,

          before,

          after,
        }),
      );
    },
  );

  check(
    "invalid-transform",

    "Invalid transform rejection preserves state",

    () => {
      const before = createFixtureSnapshot([createFixtureObject()]);

      return allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.INVALID_TRANSFORM,

          objectId: "preview-1",

          expectedTransform: {
            position: [0, 0, 0],

            rotation: [0, 0, 0],

            scale: [0, 1, 1],
          },

          before,

          after: clonePreviewDiagnosticData(before),
        }),
      );
    },
  );

  check(
    "locked-transform",

    "Locked object rejects transform changes",

    () => {
      const object = createFixtureObject();

      object.locked = true;

      const before = createFixtureSnapshot([object]);

      return allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.LOCKED_TRANSFORM,

          objectId: object.id,

          before,

          after: clonePreviewDiagnosticData(before),
        }),
      );
    },
  );

  check(
    "visibility-transition",

    "Visibility transition is accepted",

    () => {
      const before = createFixtureSnapshot([createFixtureObject()]);

      const after = clonePreviewDiagnosticData(before);

      after.objects[0].visible = false;

      return allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.VISIBILITY,

          objectId: "preview-1",

          expectedVisible: false,

          before,

          after,
        }),
      );
    },
  );

  check(
    "lock-transition",

    "Lock transition is accepted",

    () => {
      const before = createFixtureSnapshot([createFixtureObject()]);

      const after = clonePreviewDiagnosticData(before);

      after.objects[0].locked = true;

      return allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.LOCK,

          objectId: "preview-1",

          before,

          after,
        }),
      );
    },
  );

  check(
    "unlock-transition",

    "Unlock transition is accepted",

    () => {
      const object = createFixtureObject();

      object.locked = true;

      const before = createFixtureSnapshot([object]);

      const after = clonePreviewDiagnosticData(before);

      after.objects[0].locked = false;

      return allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.UNLOCK,

          objectId: "preview-1",

          before,

          after,
        }),
      );
    },
  );

  check(
    "undo-transition",

    "Undo matches expected snapshot",

    () => {
      const initial = createFixtureSnapshot();

      return allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.UNDO,

          before: createFixtureSnapshot([createFixtureObject()]),

          after: clonePreviewDiagnosticData(initial),

          expectedSnapshot: initial,
        }),
      );
    },
  );

  check(
    "redo-transition",

    "Redo matches expected snapshot",

    () => {
      const expected = createFixtureSnapshot([createFixtureObject()]);

      return allPassed(
        diagnosePreviewTransition({
          operation: PREVIEW_OPERATION.REDO,

          before: createFixtureSnapshot(),

          after: clonePreviewDiagnosticData(expected),

          expectedSnapshot: expected,
        }),
      );
    },
  );

  check(
    "reset",

    "Reset matches supplied initial state",

    () => {
      const initial = createFixtureSnapshot();

      return allPassed(
        diagnosePreviewReset({
          before: createFixtureSnapshot([createFixtureObject()]),

          after: clonePreviewDiagnosticData(initial),

          expectedSnapshot: initial,
        }),
      );
    },
  );

  check(
    "resource-leak",

    "Retained exclusive resources are detected",

    () =>
      containsFailure(
        diagnosePreviewResourceCleanup({
          unmounted: true,

          geometries: {
            created: 1,

            disposed: 0,

            active: 1,

            exclusiveOwnership: true,
          },
        }),
      ),
  );

  check(
    "missing-evidence",

    "Missing runtime evidence remains unverified",

    () => {
      const report = runWorkspacePreviewDiagnostics();

      return report.passed === false && report.summary.unverified > 0;
    },
  );

  check(
    "report-phase",

    "Preview report identifies Phase 4.3.4",

    () => runWorkspacePreviewDiagnostics().phase === "4.3.4",
  );

  check(
    "report-serialization",

    "Preview report is JSON serializable",

    () => {
      const report = runWorkspacePreviewDiagnostics();

      const serialized = serializeWorkspaceDiagnosticReport(report);

      return (
        typeof serialized === "string" &&
        JSON.parse(serialized).phase === "4.3.4"
      );
    },
  );

  const report = createWorkspaceDiagnosticReport(checks);

  return Object.freeze({
    ...report,

    version: WORKSPACE_PREVIEW_DIAGNOSTICS_VERSION,

    phase: "4.3.4",

    diagnosticType: "isolated-preview-self-checks",
  });
}

/* =========================================================
 * 37. Preview diagnostic service
 * ======================================================= */

export const workspacePreviewDiagnosticsService = Object.freeze({
  version: WORKSPACE_PREVIEW_DIAGNOSTICS_VERSION,

  defaults: PREVIEW_DIAGNOSTIC_DEFAULTS,

  categories: PREVIEW_DIAGNOSTIC_CATEGORY,

  operations: PREVIEW_OPERATION,

  normalizeOptions: normalizePreviewDiagnosticOptions,

  cloneData: clonePreviewDiagnosticData,

  validateIdentifiers: validatePreviewIdentifierList,

  compareIdentifiers: comparePreviewIdentifierLists,

  createObjectIndex: createPreviewObjectIndex,

  findObject: findPreviewDiagnosticObject,

  resolveTransform: resolvePreviewObjectTransform,

  compareVectors: comparePreviewVectors,

  compareTransforms: comparePreviewTransforms,

  createStateAdapter: createPreviewStateAdapter,

  captureSnapshot: capturePreviewWorkspaceSnapshot,

  diagnoseRegistry: diagnosePreviewRegistry,

  diagnoseSelection: diagnosePreviewSelection,

  diagnoseVisibility: diagnosePreviewVisibility,

  diagnoseLocking: diagnosePreviewLocking,

  diagnoseExplorer: diagnosePreviewObjectExplorer,

  diagnoseProperties: diagnosePreviewProperties,

  diagnoseLayers: diagnosePreviewLayers,

  diagnoseScene: diagnosePreviewScene,

  diagnoseSnapping: diagnosePreviewSnapping,

  diagnoseConstructionPlane: diagnosePreviewConstructionPlane,

  compareSnapshots: comparePreviewSnapshots,

  compareRegistries: comparePreviewRegistries,

  diagnoseTransition: diagnosePreviewTransition,

  diagnoseTransitions: diagnosePreviewTransitions,

  diagnoseReset: diagnosePreviewReset,

  diagnoseResourceCleanup: diagnosePreviewResourceCleanup,

  run: runWorkspacePreviewDiagnostics,

  filter: filterWorkspaceDiagnostics,

  group: groupWorkspaceDiagnostics,

  print: printWorkspaceDiagnosticReport,

  serialize: serializeWorkspaceDiagnosticReport,

  runSelfChecks: runWorkspacePreviewSelfChecks,
});

/* =========================================================
 * 38. Default export
 * ======================================================= */

export default workspacePreviewDiagnosticsService;

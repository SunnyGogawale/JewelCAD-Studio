import { useMemo } from "react";

import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_SKETCH_CONFIG,
} from "../config/basicToolsConfig.js";

import {
  BASIC_TOOL_ID as TOOL_ID,
  BASIC_SKETCH_PRIMITIVE as SKETCH_PRIMITIVE,
} from "../constants/basicToolsConstants.js";

import {
  validateBasicSerializablePayload as validateSerializablePayload,
  validateBasicResourceBudget,
} from "../utils/basicToolsUtils.js";

import {
  SKETCH_ENTITY_TYPES,
  SKETCH_ENTITY_STATUS,
  SKETCH_DOCUMENT_STATUS,
  isSketchIdentifier,
  validateSketchPoint,
  validateSketchEntity,
  validateSketchDocument,
  validateSketchConstructionPlane,
  validateSketchPrimitiveParameters,
  validateSketchPreviewDescriptor,
  createSketchConstructionPlane,
  getSketchPrimitiveDefaults,
} from "../sketch/sketchTypes.js";

import * as sketchUtils from "../sketch/sketchUtils.js";

import * as workspaceStoreModule from "../store/workspaceStore.js";

import useSketchStore, {
  SKETCH_STORE_VERSION,
  SKETCH_STORE_STATUS,
  SKETCH_STORE_ERROR,
  SKETCH_STORE_LIMITS,
  SKETCH_STORE_TOOLS,
  SKETCH_DRAFT_STATUS,
  SKETCH_SELECTION_MODE,
  SKETCH_SELECTION_OPERATION,
  SKETCH_STORE_RESTRICTED_CAPABILITIES,
  createSketchStore,
  inspectSketchStoreResources,
  inspectSketchStoreDependencies,
  inspectSketchStoreRestrictions,
  selectSketchActions,
  selectSketchRevision,
  selectSketchStoreStatus,
  selectSketchDocumentIds,
  selectSketchDocumentRegistry,
  selectSketchEntityRegistry,
  selectActiveSketchId,
  selectActiveSketch,
  selectConstructionPlane,
  selectActiveSketchTool,
  selectSketchDraft,
  selectDraftStatus,
  selectDraftPoints,
  selectDraftParameters,
  selectDraftValidation,
  selectHasActiveDraft,
  selectIsDraftValid,
  selectSketchSelection,
  selectSelectionMode,
  selectSelectedEntityIds,
  selectSelectedEntityCount,
  selectActiveEntityId,
  selectActiveEntity,
  selectPreviewRegistry,
  selectHasActiveSketch,
  selectSketchDocumentCount,
  selectActiveSketchEntityIds,
  createSelectSketchDocument,
  createSelectSketchEntity,
  createSelectSketchPreview,
  createSelectIsEntitySelected,
  createSelectActiveSketchEntities,
  createSelectSelectedEntities,
  createSelectVisibleSketchEntities,
  createSelectConstructionEntities,
  createSelectLockedEntities,
  createSelectEntitiesByType,
  createSelectActiveCanonicalDocument,
} from "../store/sketchStore.js";

function validateResourceBudget(usage) {
  return validateBasicResourceBudget(usage, {
    sketches: SKETCH_STORE_LIMITS.maximumDocuments,
    sketchEntities: SKETCH_STORE_LIMITS.maximumEntities,
    entitiesPerSketch: SKETCH_STORE_LIMITS.maximumEntitiesPerDocument,
    selectedObjects: SKETCH_STORE_LIMITS.maximumSelectedEntities,
    pointsPerEntity: SKETCH_STORE_LIMITS.maximumDraftPoints,
    previewObjects: SKETCH_STORE_LIMITS.maximumPreviewDescriptors,
    previewVertices: SKETCH_STORE_LIMITS.maximumPreviewVertices,
  });
}

/* =========================================================
 * VERSION AND EXECUTION POLICY
 * ======================================================= */

export const SKETCH_HOOKS_VERSION = "1.0.0";

export const SKETCH_HOOKS_PHASE = "5.3.2";

export const SKETCH_HOOKS_EXECUTION_ENABLED = false;

export const SKETCH_HOOKS_METADATA = Object.freeze({
  name: "JewelCAD Studio Sketch React Hooks",

  version: SKETCH_HOOKS_VERSION,

  phase: SKETCH_HOOKS_PHASE,

  stateManagement: "zustand",

  geometryMode: "preview",

  coordinateSystem: "right-handed",

  upAxis: "Y",

  lengthUnit: "mm",

  angleUnit: "rad",

  interactiveExecutionEnabled: false,

  commandExecutionEnabled: false,

  exactGeometrySupported: false,

  persistenceEnabled: false,

  workspaceIntegrationEnabled: false,

  runtimeVerified: false,

  phase4TechnicalAcceptance: "pending",

  phase51TechnicalAcceptance: "pending",

  phase52TechnicalAcceptance: "pending",

  deferredPhase3Steps: 5,
});

/* =========================================================
 * HOOK CONSTANTS
 * ======================================================= */

export const SKETCH_HOOK_ERROR = Object.freeze({
  INVALID_INPUT: "INVALID_INPUT",

  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",

  INVALID_REVISION: "INVALID_REVISION",

  INVALID_ACTION: "INVALID_ACTION",

  INVALID_OPTIONS: "INVALID_OPTIONS",

  INVALID_TOOL: "INVALID_TOOL",

  INVALID_PARAMETERS: "INVALID_PARAMETERS",

  INVALID_POINT: "INVALID_POINT",

  INVALID_PLANE: "INVALID_PLANE",

  INVALID_ENTITY: "INVALID_ENTITY",

  INVALID_DOCUMENT: "INVALID_DOCUMENT",

  INVALID_PREVIEW: "INVALID_PREVIEW",

  NO_ACTIVE_SKETCH: "NO_ACTIVE_SKETCH",

  NO_ACTIVE_DRAFT: "NO_ACTIVE_DRAFT",

  REVISION_CONFLICT: "REVISION_CONFLICT",

  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",

  EXECUTION_DISABLED: "EXECUTION_DISABLED",

  STORE_UNAVAILABLE: "STORE_UNAVAILABLE",

  CONTRACT_MISMATCH: "CONTRACT_MISMATCH",

  INTERNAL_ERROR: "INTERNAL_ERROR",
});

export const SKETCH_HOOK_VALIDATION_STATUS = Object.freeze({
  VALID: "valid",

  INVALID: "invalid",

  UNVERIFIED: "unverified",
});

export const SKETCH_HOOK_MUTATION_POLICY = Object.freeze({
  LATEST: "latest",

  EXPECTED_REVISION: "expected-revision",
});

export const SKETCH_HOOK_RESTRICTED_CAPABILITIES = Object.freeze([
  ...SKETCH_STORE_RESTRICTED_CAPABILITIES,
]);

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_STATISTICS = Object.freeze({
  total: 0,

  visible: 0,

  hidden: 0,

  locked: 0,

  unlocked: 0,

  construction: 0,

  standard: 0,

  archived: 0,

  selected: 0,

  byType: Object.freeze(
    Object.fromEntries(SKETCH_ENTITY_TYPES.map((type) => [type, 0])),
  ),
});

/* =========================================================
 * SUPPORTED MUTATION ACTIONS
 * ======================================================= */

/**
 * Values represent the number of arguments accepted
 * before the optional revision options object.
 *
 * Only explicitly registered state-management
 * actions can be invoked through the hook facade.
 */

export const SKETCH_HOOK_ACTION_SIGNATURES = Object.freeze({
  createDocument: 1,

  registerDocument: 1,

  activateDocument: 1,

  deactivateDocument: 0,

  setDocumentStatus: 2,

  removeDocument: 1,

  setConstructionPlane: 1,

  setActiveTool: 1,

  beginDraft: 1,

  addDraftPoint: 1,

  updateDraftPoint: 2,

  removeDraftPoint: 1,

  setDraftParameters: 1,

  setDraftConstruction: 1,

  cancelDraft: 0,

  registerEntity: 1,

  replaceEntity: 1,

  removeEntity: 1,

  setEntityVisibility: 2,

  setEntityLocked: 2,

  setEntityConstruction: 2,

  setSelectionMode: 1,

  selectEntity: 2,

  selectEntities: 2,

  clearSelection: 0,

  registerPreview: 1,

  removePreview: 1,

  clearPreviews: 0,

  reset: 0,

  cleanup: 0,
});

export const SKETCH_HOOK_BLOCKED_ACTIONS = Object.freeze([
  "commitDraft",

  "executePrimitive",

  "executeCommand",

  "solveConstraints",

  "persistProject",

  "integrateWorkspace",

  "executeGeometryWorker",

  "executeExactGeometry",

  "exportGeometry",

  "integrateBackend",
]);

/* =========================================================
 * GENERAL UTILITIES
 * ======================================================= */

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function freezeValue(value) {
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) {
      freezeValue(child);
    }

    if (!Object.isFrozen(value)) {
      Object.freeze(value);
    }
  }

  return value;
}

function arraysEqual(first, second) {
  return (
    first === second ||
    (first.length === second.length &&
      first.every((value, index) => value === second[index]))
  );
}

function isValidRevision(value) {
  return (
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= SKETCH_STORE_LIMITS.maximumRevision
  );
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Unknown sketch hook error.";
}

/* =========================================================
 * RESULT FACTORIES
 * ======================================================= */

export function createSketchHookFailure(
  code,
  message,
  revision = null,
  path = "useSketch",
) {
  return freezeValue({
    ok: false,

    value: null,

    revision,

    changed: false,

    error: {
      code,
      message,
      path,
    },

    executionEnabled: false,
  });
}

function createQuerySuccess(value) {
  return Object.freeze({
    ok: true,

    value,

    error: null,

    executionEnabled: false,
  });
}

function createQueryFailure(code, message, path) {
  return createSketchHookFailure(code, message, null, path);
}

function createValidationFailure(code, message, path) {
  return freezeValue({
    valid: false,

    status: SKETCH_HOOK_VALIDATION_STATUS.INVALID,

    issueCount: 1,

    issues: [
      {
        code,
        message,
        path,
        severity: "error",
      },
    ],

    executionEnabled: false,
  });
}

/* =========================================================
 * SAFE VALIDATION WRAPPER
 * ======================================================= */

function runSafeValidation(validator, args, fallbackCode, path) {
  try {
    const report = validator(...args);

    if (!report || typeof report.valid !== "boolean") {
      return createValidationFailure(
        SKETCH_HOOK_ERROR.CONTRACT_MISMATCH,

        "Validator returned an unsupported result.",

        path,
      );
    }

    return report;
  } catch (error) {
    return createValidationFailure(
      fallbackCode,

      getErrorMessage(error),

      path,
    );
  }
}

/* =========================================================
 * PURE SKETCH VALIDATION HELPERS
 * ======================================================= */

export function validateSketchHookPoint(point) {
  return runSafeValidation(
    validateSketchPoint,

    [point],

    SKETCH_HOOK_ERROR.INVALID_POINT,

    "point",
  );
}

export function validateSketchHookParameters(type, parameters) {
  if (!SKETCH_ENTITY_TYPES.includes(type)) {
    return createValidationFailure(
      SKETCH_HOOK_ERROR.INVALID_TOOL,

      "Unsupported sketch primitive.",

      "type",
    );
  }

  return runSafeValidation(
    validateSketchPrimitiveParameters,

    [type, parameters],

    SKETCH_HOOK_ERROR.INVALID_PARAMETERS,

    "parameters",
  );
}

export function validateSketchHookPlane(plane) {
  return runSafeValidation(
    validateSketchConstructionPlane,

    [plane],

    SKETCH_HOOK_ERROR.INVALID_PLANE,

    "plane",
  );
}

export function validateSketchHookEntity(entity) {
  return runSafeValidation(
    validateSketchEntity,

    [entity],

    SKETCH_HOOK_ERROR.INVALID_ENTITY,

    "entity",
  );
}

export function validateSketchHookDocument(document) {
  return runSafeValidation(
    validateSketchDocument,

    [document],

    SKETCH_HOOK_ERROR.INVALID_DOCUMENT,

    "document",
  );
}

export function validateSketchHookPreview(preview) {
  return runSafeValidation(
    validateSketchPreviewDescriptor,

    [preview],

    SKETCH_HOOK_ERROR.INVALID_PREVIEW,

    "preview",
  );
}

export function getSketchHookPrimitiveDefaults(type) {
  if (!SKETCH_ENTITY_TYPES.includes(type)) {
    return createQueryFailure(
      SKETCH_HOOK_ERROR.INVALID_TOOL,

      "Unsupported sketch primitive.",

      "type",
    );
  }

  try {
    const defaults = getSketchPrimitiveDefaults(type);

    if (!defaults || !validateSerializablePayload(defaults).valid) {
      return createQueryFailure(
        SKETCH_HOOK_ERROR.CONTRACT_MISMATCH,

        "Primitive defaults are unavailable or invalid.",

        "defaults",
      );
    }

    return createQuerySuccess(
      freezeValue(JSON.parse(JSON.stringify(defaults))),
    );
  } catch (error) {
    return createQueryFailure(
      SKETCH_HOOK_ERROR.INVALID_PARAMETERS,

      getErrorMessage(error),

      "defaults",
    );
  }
}

/* =========================================================
 * MUTATION OPTIONS VALIDATION
 * ======================================================= */

export function normalizeSketchMutationOptions(options = {}) {
  try {
    if (!isPlainObject(options)) {
      return createQueryFailure(
        SKETCH_HOOK_ERROR.INVALID_OPTIONS,

        "Mutation options must be a plain object.",

        "options",
      );
    }

    if (!validateSerializablePayload(options).valid) {
      return createQueryFailure(
        SKETCH_HOOK_ERROR.INVALID_OPTIONS,

        "Mutation options must be serializable.",

        "options",
      );
    }

    for (const key of Object.keys(options)) {
      if (key !== "expectedRevision") {
        return createQueryFailure(
          SKETCH_HOOK_ERROR.INVALID_OPTIONS,

          `Unsupported mutation option: ${key}.`,

          `options.${key}`,
        );
      }
    }

    if (
      hasOwn(options, "expectedRevision") &&
      !isValidRevision(options.expectedRevision)
    ) {
      return createQueryFailure(
        SKETCH_HOOK_ERROR.INVALID_REVISION,

        "Expected revision must be a non-negative safe integer.",

        "options.expectedRevision",
      );
    }

    return createQuerySuccess(
      Object.freeze({
        ...options,
      }),
    );
  } catch (error) {
    return createQueryFailure(
      SKETCH_HOOK_ERROR.INVALID_OPTIONS,

      getErrorMessage(error),

      "options",
    );
  }
}

/* =========================================================
 * REVISION GUARD
 * ======================================================= */

export function validateSketchRevisionGuard(currentRevision, expectedRevision) {
  if (!isValidRevision(currentRevision) || !isValidRevision(expectedRevision)) {
    return createSketchHookFailure(
      SKETCH_HOOK_ERROR.INVALID_REVISION,

      "Invalid sketch revision.",

      isValidRevision(currentRevision) ? currentRevision : null,

      "revision",
    );
  }

  if (currentRevision !== expectedRevision) {
    return createSketchHookFailure(
      SKETCH_HOOK_ERROR.REVISION_CONFLICT,

      `Expected revision ${expectedRevision}, received ${currentRevision}.`,

      currentRevision,

      "revision",
    );
  }

  return Object.freeze({
    ok: true,

    value: currentRevision,

    revision: currentRevision,

    changed: false,

    error: null,

    executionEnabled: false,
  });
}

/* =========================================================
 * STORE ACCESS
 * ======================================================= */

function readStoreState(storeApi) {
  if (!storeApi || typeof storeApi.getState !== "function") {
    throw new TypeError("A compatible sketch store API is required.");
  }

  const state = storeApi.getState();

  if (
    !state ||
    !state.data ||
    !state.actions ||
    !isValidRevision(state.data.revision)
  ) {
    throw new TypeError("Invalid sketch store state contract.");
  }

  return state;
}

function getCurrentRevision(storeApi) {
  try {
    return readStoreState(storeApi).data.revision;
  } catch {
    return null;
  }
}

/* =========================================================
 * SAFE MUTATION DISPATCHER
 * ======================================================= */

/**
 * This function invokes only approved Zustand
 * state-management actions.
 *
 * It never dispatches CAD commands.
 *
 * Current state is read when the action is called,
 * not when the React component renders.
 */

export function invokeSketchMutation(
  storeApi,
  actionName,
  args = [],
  options = {},
) {
  const revision = getCurrentRevision(storeApi);

  if (SKETCH_HOOK_BLOCKED_ACTIONS.includes(actionName)) {
    return createSketchHookFailure(
      SKETCH_HOOK_ERROR.EXECUTION_DISABLED,

      "CAD execution is disabled during the sketch UI foundation phase.",

      revision,

      actionName,
    );
  }

  if (
    typeof actionName !== "string" ||
    !hasOwn(SKETCH_HOOK_ACTION_SIGNATURES, actionName)
  ) {
    return createSketchHookFailure(
      SKETCH_HOOK_ERROR.INVALID_ACTION,

      "Unsupported sketch state action.",

      revision,

      "actionName",
    );
  }

  try {
    if (
      !Array.isArray(args) ||
      args.length !== SKETCH_HOOK_ACTION_SIGNATURES[actionName]
    ) {
      return createSketchHookFailure(
        SKETCH_HOOK_ERROR.INVALID_INPUT,

        "Invalid action argument count.",

        revision,

        actionName,
      );
    }

    if (!validateSerializablePayload(args).valid) {
      return createSketchHookFailure(
        SKETCH_HOOK_ERROR.INVALID_INPUT,

        "Action arguments must be serializable.",

        revision,

        actionName,
      );
    }

    const normalized = normalizeSketchMutationOptions(options);

    if (!normalized.ok) {
      return createSketchHookFailure(
        normalized.error.code,

        normalized.error.message,

        revision,

        normalized.error.path,
      );
    }

    const state = readStoreState(storeApi);

    if (hasOwn(normalized.value, "expectedRevision")) {
      const guard = validateSketchRevisionGuard(
        state.data.revision,

        normalized.value.expectedRevision,
      );

      if (!guard.ok) {
        return guard;
      }
    }

    const action = state.actions[actionName];

    if (typeof action !== "function") {
      return createSketchHookFailure(
        SKETCH_HOOK_ERROR.CONTRACT_MISMATCH,

        `Store action ${actionName} is unavailable.`,

        state.data.revision,

        actionName,
      );
    }

    return action(
      ...args,

      normalized.value,
    );
  } catch (error) {
    return createSketchHookFailure(
      SKETCH_HOOK_ERROR.INTERNAL_ERROR,

      getErrorMessage(error),

      getCurrentRevision(storeApi),

      actionName,
    );
  }
}

/* =========================================================
 * ACTIVE SKETCH CONTEXT
 * ======================================================= */

export function getActiveSketchContext(storeApi) {
  try {
    const { data } = readStoreState(storeApi);

    if (!data.activeSketchId) {
      return createQueryFailure(
        SKETCH_HOOK_ERROR.NO_ACTIVE_SKETCH,

        "No active sketch is available.",

        "activeSketchId",
      );
    }

    const document = data.documentsById[data.activeSketchId];

    if (!document || document.status === SKETCH_DOCUMENT_STATUS.ARCHIVED) {
      return createQueryFailure(
        SKETCH_HOOK_ERROR.NO_ACTIVE_SKETCH,

        "The active sketch is unavailable or archived.",

        "activeSketchId",
      );
    }

    return createQuerySuccess(
      Object.freeze({
        sketchId: document.id,

        planeId: document.plane.id,

        plane: document.plane,

        activeTool: data.activeTool,

        revision: data.revision,

        documentRevision: document.revision,

        executionEnabled: false,
      }),
    );
  } catch (error) {
    return createQueryFailure(
      SKETCH_HOOK_ERROR.STORE_UNAVAILABLE,

      getErrorMessage(error),

      "store",
    );
  }
}

/* =========================================================
 * MUTATION FACADE
 * ======================================================= */

/**
 * Creates stable callbacks bound to a store API.
 *
 * The callbacks do not capture render-time state.
 *
 * No React hooks are used in this factory.
 */

export function createSketchMutationFacade(storeApi) {
  function invoke(name, args = [], options = {}) {
    return invokeSketchMutation(
      storeApi,

      name,

      args,

      options,
    );
  }

  function getSnapshot() {
    return readStoreState(storeApi).data;
  }

  function getRevision() {
    return getSnapshot().revision;
  }

  function getRevisionGuard() {
    return Object.freeze({
      expectedRevision: getRevision(),
    });
  }

  /* -------------------------------------------------------
   * Document lifecycle
   * ----------------------------------------------------- */

  function createDocument(input, options = {}) {
    return invoke(
      "createDocument",

      [input],

      options,
    );
  }

  function registerDocument(document, options = {}) {
    return invoke(
      "registerDocument",

      [document],

      options,
    );
  }

  function activateDocument(sketchId, options = {}) {
    return invoke(
      "activateDocument",

      [sketchId],

      options,
    );
  }

  function deactivateDocument(options = {}) {
    return invoke(
      "deactivateDocument",

      [],

      options,
    );
  }

  function setDocumentStatus(sketchId, status, options = {}) {
    return invoke(
      "setDocumentStatus",

      [sketchId, status],

      options,
    );
  }

  function archiveDocument(sketchId, options = {}) {
    return setDocumentStatus(
      sketchId,

      SKETCH_DOCUMENT_STATUS.ARCHIVED,

      options,
    );
  }

  function restoreDocument(sketchId, options = {}) {
    return setDocumentStatus(
      sketchId,

      SKETCH_DOCUMENT_STATUS.DEFINED,

      options,
    );
  }

  function removeDocument(sketchId, options = {}) {
    return invoke(
      "removeDocument",

      [sketchId],

      options,
    );
  }

  /* -------------------------------------------------------
   * Construction planes
   * ----------------------------------------------------- */

  function setConstructionPlane(plane, options = {}) {
    return invoke(
      "setConstructionPlane",

      [plane],

      options,
    );
  }

  function setConstructionPlaneType(type, options = {}) {
    try {
      const plane = createSketchConstructionPlane({
        type,
      });

      return setConstructionPlane(
        plane,

        options,
      );
    } catch (error) {
      return createSketchHookFailure(
        SKETCH_HOOK_ERROR.INVALID_PLANE,

        getErrorMessage(error),

        getCurrentRevision(storeApi),

        "plane",
      );
    }
  }

  /* -------------------------------------------------------
   * Active primitive tools
   * ----------------------------------------------------- */

  function setActiveTool(tool, options = {}) {
    return invoke(
      "setActiveTool",

      [tool],

      options,
    );
  }

  function activateSelectionTool(options = {}) {
    return setActiveTool(
      TOOL_ID.SELECT,

      options,
    );
  }

  /* -------------------------------------------------------
   * Draft lifecycle
   * ----------------------------------------------------- */

  function beginDraft(input, options = {}) {
    return invoke(
      "beginDraft",

      [input],

      options,
    );
  }

  function beginActiveToolDraft(id, construction = false, options = {}) {
    const context = getActiveSketchContext(storeApi);

    if (!context.ok) {
      return createSketchHookFailure(
        context.error.code,

        context.error.message,

        getCurrentRevision(storeApi),

        context.error.path,
      );
    }

    const normalized = normalizeSketchMutationOptions(options);

    if (!normalized.ok) {
      return normalized;
    }

    const type = context.value.activeTool;

    if (!SKETCH_ENTITY_TYPES.includes(type)) {
      return createSketchHookFailure(
        SKETCH_HOOK_ERROR.INVALID_TOOL,

        "Select a sketch primitive before starting a draft.",

        context.value.revision,

        "activeTool",
      );
    }

    return beginDraft(
      {
        id,
        type,
        construction,
      },

      {
        expectedRevision: context.value.revision,

        ...normalized.value,
      },
    );
  }

  function addDraftPoint(point, options = {}) {
    return invoke(
      "addDraftPoint",

      [point],

      options,
    );
  }

  function updateDraftPoint(index, point, options = {}) {
    return invoke(
      "updateDraftPoint",

      [index, point],

      options,
    );
  }

  function removeDraftPoint(index, options = {}) {
    return invoke(
      "removeDraftPoint",

      [index],

      options,
    );
  }

  function removeLastDraftPoint(options = {}) {
    try {
      const data = getSnapshot();

      if (
        data.draft.status === SKETCH_DRAFT_STATUS.IDLE ||
        data.draft.points.length === 0
      ) {
        return createSketchHookFailure(
          SKETCH_HOOK_ERROR.NO_ACTIVE_DRAFT,

          "No draft point is available to remove.",

          data.revision,

          "draft.points",
        );
      }

      const normalized = normalizeSketchMutationOptions(options);

      if (!normalized.ok) {
        return normalized;
      }

      return removeDraftPoint(
        data.draft.points.length - 1,

        {
          expectedRevision: data.revision,

          ...normalized.value,
        },
      );
    } catch (error) {
      return createSketchHookFailure(
        SKETCH_HOOK_ERROR.INTERNAL_ERROR,

        getErrorMessage(error),

        getCurrentRevision(storeApi),
      );
    }
  }

  function setDraftParameters(parameters, options = {}) {
    return invoke(
      "setDraftParameters",

      [parameters],

      options,
    );
  }

  function clearDraftParameters(options = {}) {
    return setDraftParameters(
      null,

      options,
    );
  }

  function applyDraftDefaults(options = {}) {
    try {
      const data = getSnapshot();

      if (data.draft.status === SKETCH_DRAFT_STATUS.IDLE) {
        return createSketchHookFailure(
          SKETCH_HOOK_ERROR.NO_ACTIVE_DRAFT,

          "Start a draft before applying defaults.",

          data.revision,

          "draft",
        );
      }

      const defaults = getSketchHookPrimitiveDefaults(data.draft.type);

      if (!defaults.ok) {
        return defaults;
      }

      const normalized = normalizeSketchMutationOptions(options);

      if (!normalized.ok) {
        return normalized;
      }

      return setDraftParameters(
        defaults.value,

        {
          expectedRevision: data.revision,

          ...normalized.value,
        },
      );
    } catch (error) {
      return createSketchHookFailure(
        SKETCH_HOOK_ERROR.INTERNAL_ERROR,

        getErrorMessage(error),

        getCurrentRevision(storeApi),
      );
    }
  }

  function setDraftConstruction(construction, options = {}) {
    return invoke(
      "setDraftConstruction",

      [construction],

      options,
    );
  }

  function cancelDraft(options = {}) {
    return invoke(
      "cancelDraft",

      [],

      options,
    );
  }

  /**
   * Cancels only the expected draft.
   *
   * Suitable for explicit component-owned cleanup.
   * No automatic unmount mutation is performed.
   */

  function cancelDraftIfCurrent(draftId, expectedRevision) {
    try {
      const data = getSnapshot();

      const guard = validateSketchRevisionGuard(
        data.revision,

        expectedRevision,
      );

      if (!guard.ok) {
        return guard;
      }

      if (!isSketchIdentifier(draftId) || data.draft.id !== draftId) {
        return createSketchHookFailure(
          SKETCH_HOOK_ERROR.NO_ACTIVE_DRAFT,

          "The requested draft is no longer active.",

          data.revision,

          "draft.id",
        );
      }

      return cancelDraft({
        expectedRevision,
      });
    } catch (error) {
      return createSketchHookFailure(
        SKETCH_HOOK_ERROR.INTERNAL_ERROR,

        getErrorMessage(error),

        getCurrentRevision(storeApi),
      );
    }
  }

  /* -------------------------------------------------------
   * Canonical entity registry
   * ----------------------------------------------------- */

  function registerEntity(entity, options = {}) {
    return invoke(
      "registerEntity",

      [entity],

      options,
    );
  }

  function replaceEntity(entity, options = {}) {
    return invoke(
      "replaceEntity",

      [entity],

      options,
    );
  }

  function removeEntity(entityId, options = {}) {
    return invoke(
      "removeEntity",

      [entityId],

      options,
    );
  }

  function setEntityVisibility(entityId, visible, options = {}) {
    return invoke(
      "setEntityVisibility",

      [entityId, visible],

      options,
    );
  }

  function setEntityLocked(entityId, locked, options = {}) {
    return invoke(
      "setEntityLocked",

      [entityId, locked],

      options,
    );
  }

  function setEntityConstruction(entityId, construction, options = {}) {
    return invoke(
      "setEntityConstruction",

      [entityId, construction],

      options,
    );
  }

  /* -------------------------------------------------------
   * Revision-safe flag toggles
   * ----------------------------------------------------- */

  function toggleEntityFlag(entityId, flag, action, options = {}) {
    try {
      const data = getSnapshot();

      if (
        !isSketchIdentifier(entityId) ||
        !hasOwn(data.entitiesById, entityId)
      ) {
        return createSketchHookFailure(
          SKETCH_STORE_ERROR.ENTITY_NOT_FOUND,

          "Sketch entity does not exist.",

          data.revision,

          "entityId",
        );
      }

      const entity = data.entitiesById[entityId];

      const normalized = normalizeSketchMutationOptions(options);

      if (!normalized.ok) {
        return normalized;
      }

      return action(
        entityId,

        !entity[flag],

        {
          expectedRevision: data.revision,

          ...normalized.value,
        },
      );
    } catch (error) {
      return createSketchHookFailure(
        SKETCH_HOOK_ERROR.INTERNAL_ERROR,

        getErrorMessage(error),

        getCurrentRevision(storeApi),
      );
    }
  }

  function toggleEntityVisibility(entityId, options = {}) {
    return toggleEntityFlag(
      entityId,

      "visible",

      setEntityVisibility,

      options,
    );
  }

  function toggleEntityLocked(entityId, options = {}) {
    return toggleEntityFlag(
      entityId,

      "locked",

      setEntityLocked,

      options,
    );
  }

  function toggleEntityConstruction(entityId, options = {}) {
    return toggleEntityFlag(
      entityId,

      "construction",

      setEntityConstruction,

      options,
    );
  }

  /* -------------------------------------------------------
   * Selection management
   * ----------------------------------------------------- */

  function setSelectionMode(mode, options = {}) {
    return invoke(
      "setSelectionMode",

      [mode],

      options,
    );
  }

  function enableSingleSelection(options = {}) {
    return setSelectionMode(
      SKETCH_SELECTION_MODE.SINGLE,

      options,
    );
  }

  function enableMultipleSelection(options = {}) {
    return setSelectionMode(
      SKETCH_SELECTION_MODE.MULTIPLE,

      options,
    );
  }

  function selectEntity(
    entityId,
    operation = SKETCH_SELECTION_OPERATION.REPLACE,
    options = {},
  ) {
    return invoke(
      "selectEntity",

      [entityId, operation],

      options,
    );
  }

  function selectEntities(
    entityIds,
    operation = SKETCH_SELECTION_OPERATION.REPLACE,
    options = {},
  ) {
    return invoke(
      "selectEntities",

      [entityIds, operation],

      options,
    );
  }

  function toggleEntitySelection(entityId, options = {}) {
    return selectEntity(
      entityId,

      SKETCH_SELECTION_OPERATION.TOGGLE,

      options,
    );
  }

  function addEntityToSelection(entityId, options = {}) {
    return selectEntity(
      entityId,

      SKETCH_SELECTION_OPERATION.ADD,

      options,
    );
  }

  function removeEntityFromSelection(entityId, options = {}) {
    return selectEntity(
      entityId,

      SKETCH_SELECTION_OPERATION.REMOVE,

      options,
    );
  }

  function clearSelection(options = {}) {
    return invoke(
      "clearSelection",

      [],

      options,
    );
  }

  /* -------------------------------------------------------
   * Preview descriptor management
   * ----------------------------------------------------- */

  function registerPreview(preview, options = {}) {
    return invoke(
      "registerPreview",

      [preview],

      options,
    );
  }

  function removePreview(entityId, options = {}) {
    return invoke(
      "removePreview",

      [entityId],

      options,
    );
  }

  function clearPreviews(options = {}) {
    return invoke(
      "clearPreviews",

      [],

      options,
    );
  }

  /* -------------------------------------------------------
   * Read-only queries
   * ----------------------------------------------------- */

  function getDocument(sketchId) {
    return readStoreState(storeApi).actions.getDocument(sketchId);
  }

  function getActiveDocument() {
    return readStoreState(storeApi).actions.getActiveDocument();
  }

  function getEntity(entityId) {
    return readStoreState(storeApi).actions.getEntity(entityId);
  }

  function getPreview(entityId) {
    const registry = getSnapshot().previewsByEntityId;

    return hasOwn(registry, entityId) ? registry[entityId] : null;
  }

  function getResourceUsage() {
    return inspectSketchStoreResources(getSnapshot());
  }

  function validateState() {
    return readStoreState(storeApi).actions.validateState();
  }

  /* -------------------------------------------------------
   * Explicit administrative lifecycle
   * ----------------------------------------------------- */

  function reset(options = {}) {
    return invoke(
      "reset",

      [],

      options,
    );
  }

  function cleanup(options = {}) {
    return invoke(
      "cleanup",

      [],

      options,
    );
  }

  /* -------------------------------------------------------
   * Restricted execution
   * ----------------------------------------------------- */

  function rejectExecution() {
    return createSketchHookFailure(
      SKETCH_HOOK_ERROR.EXECUTION_DISABLED,

      "Interactive and exact CAD execution remain disabled.",

      getCurrentRevision(storeApi),
    );
  }

  return Object.freeze({
    createDocument,

    registerDocument,

    activateDocument,

    deactivateDocument,

    setDocumentStatus,

    archiveDocument,

    restoreDocument,

    removeDocument,

    setConstructionPlane,

    setConstructionPlaneType,

    setActiveTool,

    activateSelectionTool,

    beginDraft,

    beginActiveToolDraft,

    addDraftPoint,

    updateDraftPoint,

    removeDraftPoint,

    removeLastDraftPoint,

    setDraftParameters,

    clearDraftParameters,

    applyDraftDefaults,

    setDraftConstruction,

    cancelDraft,

    cancelDraftIfCurrent,

    registerEntity,

    replaceEntity,

    removeEntity,

    setEntityVisibility,

    setEntityLocked,

    setEntityConstruction,

    toggleEntityVisibility,

    toggleEntityLocked,

    toggleEntityConstruction,

    setSelectionMode,

    enableSingleSelection,

    enableMultipleSelection,

    selectEntity,

    selectEntities,

    toggleEntitySelection,

    addEntityToSelection,

    removeEntityFromSelection,

    clearSelection,

    registerPreview,

    removePreview,

    clearPreviews,

    getDocument,

    getActiveDocument,

    getEntity,

    getPreview,

    getSnapshot,

    getRevision,

    getRevisionGuard,

    getResourceUsage,

    validateState,

    reset,

    cleanup,

    commitDraft: rejectExecution,

    executePrimitive: rejectExecution,

    executeCommand: rejectExecution,

    solveConstraints: rejectExecution,

    persistProject: rejectExecution,

    integrateWorkspace: rejectExecution,

    executeGeometryWorker: rejectExecution,

    executeExactGeometry: rejectExecution,

    exportGeometry: rejectExecution,

    integrateBackend: rejectExecution,
  });
}

/* =========================================================
 * SHARED STABLE ACTION FACADE
 * ======================================================= */

/**
 * The global facade contains stable functions only.
 *
 * No state mutations occur during initialization.
 */

const sharedSketchActions = createSketchMutationFacade(useSketchStore);

/* =========================================================
 * PURE DERIVED SKETCH STATISTICS
 * ======================================================= */

export function deriveSketchStatistics(entities, selectedIds = EMPTY_ARRAY) {
  if (!Array.isArray(entities) || !Array.isArray(selectedIds)) {
    throw new TypeError("Entities and selected identifiers must be arrays.");
  }

  if (
    entities.length > SKETCH_STORE_LIMITS.maximumEntities ||
    selectedIds.length > SKETCH_STORE_LIMITS.maximumSelectedEntities
  ) {
    throw new RangeError("Sketch statistics resource limit exceeded.");
  }

  if (entities.length === 0) {
    return EMPTY_STATISTICS;
  }

  const selected = new Set(selectedIds);

  const seen = new Set();

  const byType = Object.fromEntries(
    SKETCH_ENTITY_TYPES.map((type) => [type, 0]),
  );

  const statistics = {
    total: 0,

    visible: 0,

    hidden: 0,

    locked: 0,

    unlocked: 0,

    construction: 0,

    standard: 0,

    archived: 0,

    selected: 0,

    byType,
  };

  for (const entity of entities) {
    if (
      !entity ||
      !isSketchIdentifier(entity.id) ||
      !SKETCH_ENTITY_TYPES.includes(entity.type) ||
      typeof entity.visible !== "boolean" ||
      typeof entity.locked !== "boolean" ||
      typeof entity.construction !== "boolean" ||
      !Object.values(SKETCH_ENTITY_STATUS).includes(entity.status)
    ) {
      throw new TypeError("Invalid entity supplied to statistics.");
    }

    if (seen.has(entity.id)) {
      throw new TypeError(`Duplicate entity: ${entity.id}.`);
    }

    seen.add(entity.id);

    statistics.total += 1;

    statistics.byType[entity.type] += 1;

    if (entity.visible) {
      statistics.visible += 1;
    } else {
      statistics.hidden += 1;
    }

    if (entity.locked) {
      statistics.locked += 1;
    } else {
      statistics.unlocked += 1;
    }

    if (entity.construction) {
      statistics.construction += 1;
    } else {
      statistics.standard += 1;
    }

    if (entity.status === SKETCH_ENTITY_STATUS.ARCHIVED) {
      statistics.archived += 1;
    }

    if (
      selected.has(entity.id) &&
      entity.visible &&
      entity.status !== SKETCH_ENTITY_STATUS.ARCHIVED
    ) {
      statistics.selected += 1;
    }
  }

  return freezeValue(statistics);
}

/* =========================================================
 * DOCUMENT STATISTICS
 * ======================================================= */

export function deriveSketchDocumentStatistics(
  documentIds,
  documentsById,
  activeSketchId = null,
) {
  if (!Array.isArray(documentIds) || !isPlainObject(documentsById)) {
    throw new TypeError("Invalid sketch document registry.");
  }

  if (documentIds.length > SKETCH_STORE_LIMITS.maximumDocuments) {
    throw new RangeError("Sketch document limit exceeded.");
  }

  const seen = new Set();

  const statistics = {
    total: documentIds.length,

    draft: 0,

    defined: 0,

    archived: 0,

    active: 0,

    inactive: 0,
  };

  for (const id of documentIds) {
    if (!isSketchIdentifier(id) || seen.has(id) || !hasOwn(documentsById, id)) {
      throw new TypeError("Invalid document registry identifier.");
    }

    seen.add(id);

    const document = documentsById[id];

    switch (document.status) {
      case SKETCH_DOCUMENT_STATUS.DRAFT:
        statistics.draft += 1;
        break;

      case SKETCH_DOCUMENT_STATUS.DEFINED:
        statistics.defined += 1;
        break;

      case SKETCH_DOCUMENT_STATUS.ARCHIVED:
        statistics.archived += 1;
        break;

      default:
        throw new TypeError("Invalid document status.");
    }

    if (id === activeSketchId) {
      statistics.active += 1;
    } else {
      statistics.inactive += 1;
    }
  }

  return freezeValue(statistics);
}

/* =========================================================
 * RESOURCE USAGE REPORT
 * ======================================================= */

function createResourceEntry(name, used, maximum) {
  if (
    !Number.isSafeInteger(used) ||
    used < 0 ||
    !Number.isSafeInteger(maximum) ||
    maximum <= 0
  ) {
    throw new TypeError(`Invalid resource count: ${name}.`);
  }

  const percentage = (used / maximum) * 100;

  return Object.freeze({
    name,

    used,

    maximum,

    remaining: Math.max(0, maximum - used),

    percentage: Number(percentage.toFixed(2)),

    status:
      used > maximum
        ? "exceeded"
        : used === maximum
          ? "full"
          : percentage >= 80
            ? "warning"
            : "normal",
  });
}

export function deriveSketchResourceReport(data) {
  const resources = inspectSketchStoreResources(data);

  const entries = [
    createResourceEntry(
      "documents",

      resources.documents,

      SKETCH_STORE_LIMITS.maximumDocuments,
    ),

    createResourceEntry(
      "entities",

      resources.entities,

      SKETCH_STORE_LIMITS.maximumEntities,
    ),

    createResourceEntry(
      "entitiesPerDocument",

      resources.maximumEntitiesPerDocument,

      SKETCH_STORE_LIMITS.maximumEntitiesPerDocument,
    ),

    createResourceEntry(
      "selectedEntities",

      resources.selectedEntities,

      SKETCH_STORE_LIMITS.maximumSelectedEntities,
    ),

    createResourceEntry(
      "draftPoints",

      resources.draftPoints,

      SKETCH_STORE_LIMITS.maximumDraftPoints,
    ),

    createResourceEntry(
      "previewDescriptors",

      resources.previewDescriptors,

      SKETCH_STORE_LIMITS.maximumPreviewDescriptors,
    ),

    createResourceEntry(
      "previewVertices",

      resources.previewVertices,

      SKETCH_STORE_LIMITS.maximumPreviewVertices,
    ),
  ];

  const sharedValidation = validateResourceBudget({
    sketches: resources.documents,

    sketchEntities: resources.entities,

    entitiesPerSketch: resources.maximumEntitiesPerDocument,

    selectedObjects: resources.selectedEntities,

    pointsPerEntity: resources.draftPoints,

    previewObjects: resources.previewDescriptors,

    previewVertices: resources.previewVertices,
  });

  const valid =
    sharedValidation.valid &&
    entries.every((entry) => entry.status !== "exceeded");

  return freezeValue({
    valid,

    resources,

    entries,

    warningCount: entries.filter(
      (entry) => entry.status === "warning" || entry.status === "full",
    ).length,

    exceededCount: entries.filter((entry) => entry.status === "exceeded")
      .length,

    sharedValidation,

    runtimePerformanceVerified: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * DERIVED DRAFT INFORMATION
 * ======================================================= */

export function deriveSketchDraftInformation(draft) {
  const hasDraft = draft.status !== SKETCH_DRAFT_STATUS.IDLE;

  const primitiveConfig = hasDraft
    ? (BASIC_TOOLS_SKETCH_CONFIG.primitives[draft.type] ?? null)
    : null;

  let maximumPoints = 0;

  if (hasDraft) {
    switch (draft.type) {
      case "line":
        maximumPoints = 2;
        break;

      case "circle":
      case "arc":
      case "ellipse":
        maximumPoints = 3;
        break;

      case "polyline":
        maximumPoints = Math.min(
          primitiveConfig?.maximumPoints ?? 0,

          SKETCH_STORE_LIMITS.maximumDraftPoints,
        );

        break;

      case "spline":
        maximumPoints = Math.min(
          primitiveConfig?.maximumControlPoints ?? 0,

          SKETCH_STORE_LIMITS.maximumDraftPoints,
        );

        break;

      default:
        maximumPoints = 0;
    }
  }

  return Object.freeze({
    hasDraft,

    id: draft.id,

    type: draft.type,

    status: draft.status,

    pointCount: draft.points.length,

    maximumPoints,

    remainingPoints: Math.max(
      0,

      maximumPoints - draft.points.length,
    ),

    hasParameters: draft.parameters !== null,

    parametersValid: draft.validation.valid === true,

    construction: draft.construction,

    canAcceptPoint: hasDraft && draft.points.length < maximumPoints,

    canCancel: hasDraft,

    canCommit: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * MEMOIZED DOCUMENT COLLECTION SELECTOR
 * ======================================================= */

export function createSelectSketchDocuments() {
  let previousIds = null;

  let previousRegistry = null;

  let previousResult = EMPTY_ARRAY;

  return (state) => {
    const ids = selectSketchDocumentIds(state);

    const registry = selectSketchDocumentRegistry(state);

    if (ids === previousIds && registry === previousRegistry) {
      return previousResult;
    }

    const next = ids.map((id) => registry[id]);

    previousIds = ids;

    previousRegistry = registry;

    if (!arraysEqual(next, previousResult)) {
      previousResult = Object.freeze(next);
    }

    return previousResult;
  };
}

/* =========================================================
 * MEMOIZED CANONICAL DOCUMENT SELECTOR
 * ======================================================= */

export function createSelectCanonicalSketchDocument(sketchId) {
  const selectDocument = createSelectSketchDocument(sketchId);

  let previousDocument = null;

  let previousEntities = EMPTY_ARRAY;

  let previousResult = null;

  return (state) => {
    const document = selectDocument(state);

    if (!document) {
      previousDocument = null;

      previousEntities = EMPTY_ARRAY;

      previousResult = null;

      return null;
    }

    const registry = selectSketchEntityRegistry(state);

    const entities = document.entityIds.map((id) => registry[id]);

    if (entities.some((entity) => !entity)) {
      return null;
    }

    if (
      document === previousDocument &&
      arraysEqual(entities, previousEntities)
    ) {
      return previousResult;
    }

    const fields = {
      ...document,
    };

    delete fields.entityIds;

    previousDocument = document;

    previousEntities = Object.freeze(entities);

    previousResult = Object.freeze({
      ...fields,

      entities: previousEntities,
    });

    return previousResult;
  };
}

/* =========================================================
 * MEMOIZED PREVIEW COLLECTION SELECTOR
 * ======================================================= */

export function createSelectSketchPreviews() {
  let previousRegistry = null;

  let previousResult = EMPTY_ARRAY;

  return (state) => {
    const registry = selectPreviewRegistry(state);

    if (registry === previousRegistry) {
      return previousResult;
    }

    previousRegistry = registry;

    const next = Object.values(registry);

    if (!arraysEqual(next, previousResult)) {
      previousResult = Object.freeze(next);
    }

    return previousResult;
  };
}

/* =========================================================
 * MEMOIZED RESOURCE SELECTOR
 * ======================================================= */

export function createSelectSketchResourceReport() {
  let previousDependencies = null;

  let previousResult = null;

  return (state) => {
    const data = state.data;

    const dependencies = [
      data.documentIds,

      data.documentsById,

      data.entitiesById,

      data.selection.ids,

      data.draft.points,

      data.previewsByEntityId,
    ];

    if (
      previousDependencies &&
      arraysEqual(
        dependencies,

        previousDependencies,
      )
    ) {
      return previousResult;
    }

    previousResult = deriveSketchResourceReport(data);

    previousDependencies = dependencies;

    return previousResult;
  };
}

/* =========================================================
 * MEMOIZED STATISTICS SELECTOR
 * ======================================================= */

export function createSelectSketchStatistics() {
  const selectEntities = createSelectActiveSketchEntities();

  let previousEntities = null;

  let previousSelection = null;

  let previousResult = EMPTY_STATISTICS;

  return (state) => {
    const entities = selectEntities(state);

    const selectedIds = selectSelectedEntityIds(state);

    if (entities === previousEntities && selectedIds === previousSelection) {
      return previousResult;
    }

    previousResult = deriveSketchStatistics(
      entities,

      selectedIds,
    );

    previousEntities = entities;

    previousSelection = selectedIds;

    return previousResult;
  };
}

/* =========================================================
 * BASE REACT HOOKS
 * ======================================================= */

/**
 * Narrow subscriptions are preferred over subscribing
 * to the complete sketch state.
 */

export function useSketchActions() {
  return sharedSketchActions;
}

export function useRawSketchActions() {
  return useSketchStore(selectSketchActions);
}

export function useSketchRevision() {
  return useSketchStore(selectSketchRevision);
}

export function useSketchStatus() {
  return useSketchStore(selectSketchStoreStatus);
}

export function useHasActiveSketch() {
  return useSketchStore(selectHasActiveSketch);
}

export function useSketchDocumentCount() {
  return useSketchStore(selectSketchDocumentCount);
}

/* =========================================================
 * DOCUMENT HOOKS
 * ======================================================= */

export function useSketchDocumentIds() {
  return useSketchStore(selectSketchDocumentIds);
}

export function useSketchDocumentRegistry() {
  return useSketchStore(selectSketchDocumentRegistry);
}

export function useSketchDocuments() {
  const selector = useMemo(
    createSelectSketchDocuments,

    [],
  );

  return useSketchStore(selector);
}

export function useSketchDocument(sketchId) {
  const selector = useMemo(
    () => createSelectSketchDocument(sketchId),

    [sketchId],
  );

  return useSketchStore(selector);
}

export function useCanonicalSketchDocument(sketchId) {
  const selector = useMemo(
    () => createSelectCanonicalSketchDocument(sketchId),

    [sketchId],
  );

  return useSketchStore(selector);
}

export function useActiveSketchId() {
  return useSketchStore(selectActiveSketchId);
}

export function useActiveSketch() {
  return useSketchStore(selectActiveSketch);
}

export function useActiveCanonicalSketch() {
  const selector = useMemo(
    createSelectActiveCanonicalDocument,

    [],
  );

  return useSketchStore(selector);
}

/* =========================================================
 * CONSTRUCTION PLANE HOOKS
 * ======================================================= */

export function useSketchConstructionPlane() {
  return useSketchStore(selectConstructionPlane);
}

export function useSketchPlaneController() {
  const plane = useSketchConstructionPlane();

  const actions = useSketchActions();

  return useMemo(
    () =>
      Object.freeze({
        plane,

        planeType: plane.type,

        planeId: plane.id,

        origin: plane.origin,

        u: plane.u,

        v: plane.v,

        normal: plane.normal,

        supportedPlanes: BASIC_TOOLS_COORDINATES.supportedPlanes,

        setConstructionPlane: actions.setConstructionPlane,

        setConstructionPlaneType: actions.setConstructionPlaneType,

        validatePlane: validateSketchHookPlane,

        executionEnabled: false,
      }),

    [plane, actions],
  );
}

/* =========================================================
 * ACTIVE TOOL HOOKS
 * ======================================================= */

export function useActiveSketchTool() {
  return useSketchStore(selectActiveSketchTool);
}

export function useSketchToolController() {
  const activeTool = useActiveSketchTool();

  const hasActiveSketch = useHasActiveSketch();

  const actions = useSketchActions();

  return useMemo(
    () =>
      Object.freeze({
        activeTool,

        supportedTools: SKETCH_STORE_TOOLS,

        primitiveTools: SKETCH_ENTITY_TYPES,

        hasActiveSketch,

        isSelectionTool: activeTool === TOOL_ID.SELECT,

        isPrimitiveTool: SKETCH_ENTITY_TYPES.includes(activeTool),

        canSelectPrimitiveTool: hasActiveSketch,

        setActiveTool: actions.setActiveTool,

        activateSelectionTool: actions.activateSelectionTool,

        getPrimitiveDefaults: getSketchHookPrimitiveDefaults,

        executionEnabled: false,
      }),

    [activeTool, hasActiveSketch, actions],
  );
}

/* =========================================================
 * DRAFT HOOKS
 * ======================================================= */

export function useSketchDraft() {
  return useSketchStore(selectSketchDraft);
}

export function useSketchDraftStatus() {
  return useSketchStore(selectDraftStatus);
}

export function useSketchDraftPoints() {
  return useSketchStore(selectDraftPoints);
}

export function useSketchDraftParameters() {
  return useSketchStore(selectDraftParameters);
}

export function useSketchDraftValidation() {
  return useSketchStore(selectDraftValidation);
}

export function useHasActiveSketchDraft() {
  return useSketchStore(selectHasActiveDraft);
}

export function useIsSketchDraftValid() {
  return useSketchStore(selectIsDraftValid);
}

export function useSketchDraftInformation() {
  const draft = useSketchDraft();

  return useMemo(
    () => deriveSketchDraftInformation(draft),

    [draft],
  );
}

export function useSketchDraftController() {
  const draft = useSketchDraft();

  const actions = useSketchActions();

  const information = useMemo(
    () => deriveSketchDraftInformation(draft),

    [draft],
  );

  return useMemo(
    () =>
      Object.freeze({
        draft,

        information,

        validation: draft.validation,

        beginDraft: actions.beginDraft,

        beginActiveToolDraft: actions.beginActiveToolDraft,

        addPoint: actions.addDraftPoint,

        updatePoint: actions.updateDraftPoint,

        removePoint: actions.removeDraftPoint,

        removeLastPoint: actions.removeLastDraftPoint,

        setParameters: actions.setDraftParameters,

        clearParameters: actions.clearDraftParameters,

        applyDefaults: actions.applyDraftDefaults,

        setConstruction: actions.setDraftConstruction,

        cancel: actions.cancelDraft,

        cancelIfCurrent: actions.cancelDraftIfCurrent,

        validatePoint: validateSketchHookPoint,

        validateParameters: validateSketchHookParameters,

        commit: actions.commitDraft,

        canCommit: false,

        executionEnabled: false,
      }),

    [draft, information, actions],
  );
}

/* =========================================================
 * ENTITY REGISTRY HOOKS
 * ======================================================= */

export function useSketchEntityRegistry() {
  return useSketchStore(selectSketchEntityRegistry);
}

export function useSketchEntity(entityId) {
  const selector = useMemo(
    () => createSelectSketchEntity(entityId),

    [entityId],
  );

  return useSketchStore(selector);
}

export function useActiveSketchEntityIds() {
  return useSketchStore(selectActiveSketchEntityIds);
}

export function useActiveSketchEntities() {
  const selector = useMemo(
    createSelectActiveSketchEntities,

    [],
  );

  return useSketchStore(selector);
}

export function useVisibleSketchEntities() {
  const selector = useMemo(
    createSelectVisibleSketchEntities,

    [],
  );

  return useSketchStore(selector);
}

export function useConstructionSketchEntities() {
  const selector = useMemo(
    createSelectConstructionEntities,

    [],
  );

  return useSketchStore(selector);
}

export function useLockedSketchEntities() {
  const selector = useMemo(
    createSelectLockedEntities,

    [],
  );

  return useSketchStore(selector);
}

const selectEmptyEntities = () => EMPTY_ARRAY;

export function useSketchEntitiesByType(type) {
  const selector = useMemo(
    () =>
      SKETCH_ENTITY_TYPES.includes(type)
        ? createSelectEntitiesByType(type)
        : selectEmptyEntities,

    [type],
  );

  return useSketchStore(selector);
}

/* =========================================================
 * ENTITY CONTROLLER
 * ======================================================= */

export function useSketchEntityController() {
  const actions = useSketchActions();

  return useMemo(
    () =>
      Object.freeze({
        registerEntity: actions.registerEntity,

        replaceEntity: actions.replaceEntity,

        removeEntity: actions.removeEntity,

        setVisibility: actions.setEntityVisibility,

        toggleVisibility: actions.toggleEntityVisibility,

        setLocked: actions.setEntityLocked,

        toggleLocked: actions.toggleEntityLocked,

        setConstruction: actions.setEntityConstruction,

        toggleConstruction: actions.toggleEntityConstruction,

        getEntity: actions.getEntity,

        validateEntity: validateSketchHookEntity,

        executionEnabled: false,
      }),

    [actions],
  );
}

/* =========================================================
 * SELECTION HOOKS
 * ======================================================= */

export function useSketchSelection() {
  return useSketchStore(selectSketchSelection);
}

export function useSketchSelectionMode() {
  return useSketchStore(selectSelectionMode);
}

export function useSelectedSketchEntityIds() {
  return useSketchStore(selectSelectedEntityIds);
}

export function useSelectedSketchEntityCount() {
  return useSketchStore(selectSelectedEntityCount);
}

export function useActiveSketchEntityId() {
  return useSketchStore(selectActiveEntityId);
}

export function useActiveSketchEntity() {
  return useSketchStore(selectActiveEntity);
}

export function useSelectedSketchEntities() {
  const selector = useMemo(
    createSelectSelectedEntities,

    [],
  );

  return useSketchStore(selector);
}

export function useIsSketchEntitySelected(entityId) {
  const selector = useMemo(
    () => createSelectIsEntitySelected(entityId),

    [entityId],
  );

  return useSketchStore(selector);
}

/* =========================================================
 * SELECTION CONTROLLER
 * ======================================================= */

export function useSketchSelectionController() {
  const selection = useSketchSelection();

  const actions = useSketchActions();

  return useMemo(
    () =>
      Object.freeze({
        selection,

        mode: selection.mode,

        selectedIds: selection.ids,

        selectedCount: selection.ids.length,

        activeEntityId: selection.activeEntityId,

        hasSelection: selection.ids.length > 0,

        isMultipleSelection: selection.mode === SKETCH_SELECTION_MODE.MULTIPLE,

        setSelectionMode: actions.setSelectionMode,

        enableSingleSelection: actions.enableSingleSelection,

        enableMultipleSelection: actions.enableMultipleSelection,

        selectEntity: actions.selectEntity,

        selectEntities: actions.selectEntities,

        toggleSelection: actions.toggleEntitySelection,

        addToSelection: actions.addEntityToSelection,

        removeFromSelection: actions.removeEntityFromSelection,

        clearSelection: actions.clearSelection,

        executionEnabled: false,
      }),

    [selection, actions],
  );
}

/* =========================================================
 * PREVIEW HOOKS
 * ======================================================= */

export function useSketchPreviewRegistry() {
  return useSketchStore(selectPreviewRegistry);
}

export function useSketchPreview(entityId) {
  const selector = useMemo(
    () => createSelectSketchPreview(entityId),

    [entityId],
  );

  return useSketchStore(selector);
}

export function useSketchPreviews() {
  const selector = useMemo(
    createSelectSketchPreviews,

    [],
  );

  return useSketchStore(selector);
}

export function useSketchPreviewController() {
  const previews = useSketchPreviews();

  const actions = useSketchActions();

  return useMemo(
    () =>
      Object.freeze({
        previews,

        previewCount: previews.length,

        hasPreviews: previews.length > 0,

        registerPreview: actions.registerPreview,

        removePreview: actions.removePreview,

        clearPreviews: actions.clearPreviews,

        validatePreview: validateSketchHookPreview,

        descriptorOnly: true,

        geometryExecutionEnabled: false,

        exactGeometrySupported: false,
      }),

    [previews, actions],
  );
}

/* =========================================================
 * STATISTICS HOOKS
 * ======================================================= */

export function useSketchStatistics() {
  const selector = useMemo(
    createSelectSketchStatistics,

    [],
  );

  return useSketchStore(selector);
}

export function useSketchDocumentStatistics() {
  const documentIds = useSketchDocumentIds();

  const documentsById = useSketchDocumentRegistry();

  const activeSketchId = useActiveSketchId();

  return useMemo(
    () =>
      deriveSketchDocumentStatistics(
        documentIds,

        documentsById,

        activeSketchId,
      ),

    [documentIds, documentsById, activeSketchId],
  );
}

export function useSketchResourceUsage() {
  const selector = useMemo(
    createSelectSketchResourceReport,

    [],
  );

  return useSketchStore(selector);
}

/* =========================================================
 * REVISION-PROTECTED ACTION HOOK
 * ======================================================= */

/**
 * Creates an action facade bound to an explicit
 * revision captured by the caller.
 *
 * The caller must obtain a new revision after a
 * successful state-changing mutation.
 */

export function createRevisionProtectedSketchActions(
  storeApi,
  expectedRevision,
) {
  function invoke(actionName, args = []) {
    return invokeSketchMutation(
      storeApi,

      actionName,

      args,

      { expectedRevision },
    );
  }

  return Object.freeze({
    expectedRevision,

    invoke,

    setActiveTool: (tool) =>
      invoke(
        "setActiveTool",

        [tool],
      ),

    setConstructionPlane: (plane) =>
      invoke(
        "setConstructionPlane",

        [plane],
      ),

    beginDraft: (input) =>
      invoke(
        "beginDraft",

        [input],
      ),

    addDraftPoint: (point) =>
      invoke(
        "addDraftPoint",

        [point],
      ),

    updateDraftPoint: (index, point) =>
      invoke(
        "updateDraftPoint",

        [index, point],
      ),

    setDraftParameters: (parameters) =>
      invoke(
        "setDraftParameters",

        [parameters],
      ),

    cancelDraft: () => invoke("cancelDraft"),

    registerEntity: (entity) =>
      invoke(
        "registerEntity",

        [entity],
      ),

    replaceEntity: (entity) =>
      invoke(
        "replaceEntity",

        [entity],
      ),

    selectEntity: (entityId, operation = SKETCH_SELECTION_OPERATION.REPLACE) =>
      invoke(
        "selectEntity",

        [entityId, operation],
      ),

    clearSelection: () => invoke("clearSelection"),

    registerPreview: (preview) =>
      invoke(
        "registerPreview",

        [preview],
      ),

    executionEnabled: false,
  });
}

export function useRevisionProtectedSketchActions(expectedRevision) {
  return useMemo(
    () =>
      createRevisionProtectedSketchActions(
        useSketchStore,

        expectedRevision,
      ),

    [expectedRevision],
  );
}

/* =========================================================
 * DOCUMENT CONTROLLER
 * ======================================================= */

export function useSketchDocumentController() {
  const documents = useSketchDocuments();

  const activeSketchId = useActiveSketchId();

  const activeDocument = useActiveCanonicalSketch();

  const actions = useSketchActions();

  return useMemo(
    () =>
      Object.freeze({
        documents,

        documentCount: documents.length,

        activeSketchId,

        activeDocument,

        hasActiveSketch: activeSketchId !== null,

        createDocument: actions.createDocument,

        registerDocument: actions.registerDocument,

        activateDocument: actions.activateDocument,

        deactivateDocument: actions.deactivateDocument,

        setDocumentStatus: actions.setDocumentStatus,

        archiveDocument: actions.archiveDocument,

        restoreDocument: actions.restoreDocument,

        removeDocument: actions.removeDocument,

        validateDocument: validateSketchHookDocument,

        persistenceEnabled: false,
      }),

    [documents, activeSketchId, activeDocument, actions],
  );
}

/* =========================================================
 * EXPLICIT LIFECYCLE CONTROLLER
 * ======================================================= */

/**
 * No useEffect is used.
 *
 * Mounting or unmounting a component never resets,
 * disposes or mutates the global sketch store.
 *
 * Reset and cleanup require explicit invocation.
 */

export function useSketchLifecycle() {
  const status = useSketchStatus();

  const actions = useSketchActions();

  return useMemo(
    () =>
      Object.freeze({
        status,

        isIdle: status === SKETCH_STORE_STATUS.IDLE,

        isActive: status === SKETCH_STORE_STATUS.ACTIVE,

        isDisposed: status === SKETCH_STORE_STATUS.DISPOSED,

        reset: actions.reset,

        cleanup: actions.cleanup,

        cancelDraftIfCurrent: actions.cancelDraftIfCurrent,

        automaticCleanupEnabled: false,

        automaticResetEnabled: false,

        persistenceEnabled: false,
      }),

    [status, actions],
  );
}

/* =========================================================
 * CENTRALIZED SKETCH HOOK
 * ======================================================= */

/**
 * Composite hook for sketch workspace containers.
 *
 * Individual components should prefer the narrower
 * hooks above when they need only one state slice.
 */

export function useSketch() {
  const document = useActiveCanonicalSketch();

  const activeSketchId = useActiveSketchId();

  const activeTool = useActiveSketchTool();

  const constructionPlane = useSketchConstructionPlane();

  const draft = useSketchDraft();

  const selection = useSketchSelection();

  const status = useSketchStatus();

  const actions = useSketchActions();

  return useMemo(
    () =>
      Object.freeze({
        status,

        activeSketchId,

        activeDocument: document,

        activeTool,

        constructionPlane,

        draft,

        selection,

        hasActiveSketch: activeSketchId !== null,

        hasActiveDraft: draft.status !== SKETCH_DRAFT_STATUS.IDLE,

        hasSelection: selection.ids.length > 0,

        actions,

        coordinateSystem: "right-handed",

        upAxis: "Y",

        lengthUnit: "mm",

        angleUnit: "rad",

        executionEnabled: false,

        persistenceEnabled: false,

        workspaceIntegrationEnabled: false,
      }),

    [
      status,

      activeSketchId,

      document,

      activeTool,

      constructionPlane,

      draft,

      selection,

      actions,
    ],
  );
}

/* =========================================================
 * RESTRICTION DIAGNOSTICS
 * ======================================================= */

export function inspectSketchHookRestrictions() {
  const checks = SKETCH_HOOK_RESTRICTED_CAPABILITIES.map((capability) => ({
    capability,

    configured: hasOwn(
      BASIC_TOOLS_FEATURES,

      capability,
    ),

    disabled: BASIC_TOOLS_FEATURES[capability] === false,
  }));

  const storeRestrictions = inspectSketchStoreRestrictions();

  return freezeValue({
    valid:
      SKETCH_HOOKS_EXECUTION_ENABLED === false &&
      storeRestrictions.valid &&
      checks.every((check) => check.configured && check.disabled),

    checks,

    storeRestrictions,

    interactiveExecutionEnabled: false,

    automaticEffectsEnabled: false,

    automaticStoreResetEnabled: false,

    workspaceIntegrationEnabled: false,

    persistenceEnabled: false,

    applicationWideRestrictionsVerified: false,
  });
}

/* =========================================================
 * DEPENDENCY COMPATIBILITY
 * ======================================================= */

export function inspectSketchHookDependencies() {
  const storeDependencies = inspectSketchStoreDependencies();

  const state = readStoreState(useSketchStore);

  const actionChecks = Object.keys(SKETCH_HOOK_ACTION_SIGNATURES).map(
    (name) => ({
      id: `store-action-${name}`,

      passed: typeof state.actions[name] === "function",
    }),
  );

  const checks = [
    {
      id: "store-version",

      passed: SKETCH_STORE_VERSION === "1.0.0",
    },

    {
      id: "react-use-memo",

      passed: typeof useMemo === "function",
    },

    {
      id: "store-read-only-api",

      passed:
        typeof useSketchStore.getState === "function" &&
        typeof useSketchStore.subscribe === "function" &&
        typeof useSketchStore.setState === "undefined",
    },

    {
      id: "right-handed-coordinate-system",

      passed: BASIC_TOOLS_COORDINATES.handedness === "right",
    },

    {
      id: "y-up-coordinate-system",

      passed: BASIC_TOOLS_COORDINATES.upAxis === "Y",
    },

    {
      id: "millimeter-length-unit",

      passed: BASIC_TOOLS_COORDINATES.lengthUnit === "mm",
    },

    {
      id: "radian-angle-unit",

      passed: BASIC_TOOLS_COORDINATES.angleUnit === "rad",
    },

    {
      id: "primitive-identifiers",

      passed: Object.values(SKETCH_PRIMITIVE).every((type) =>
        SKETCH_ENTITY_TYPES.includes(type),
      ),
    },

    {
      id: "selection-tool",

      passed: SKETCH_STORE_TOOLS.includes(TOOL_ID.SELECT),
    },

    {
      id: "canonical-document-selector",

      passed: typeof createSelectActiveCanonicalDocument === "function",
    },

    {
      id: "resource-inspection",

      passed: typeof inspectSketchStoreResources === "function",
    },

    {
      id: "upstream-store-contract",

      passed: storeDependencies.valid === true,
    },

    ...actionChecks,
  ].map((check) => ({
    ...check,

    status: check.passed ? "passed" : "failed",
  }));

  const modules = [
    {
      name: "sketchUtils",

      module: sketchUtils,
    },

    {
      name: "workspaceStore",

      module: workspaceStoreModule,
    },
  ].map(({ name, module }) => ({
    name,

    loaded: module !== null && typeof module === "object",

    exportCount: Object.keys(module).length,

    semanticCompatibilityVerified: false,

    status: "unverified",
  }));

  return freezeValue({
    valid: checks.every((check) => check.passed),

    checks,

    modules,

    storeDependencies,

    semanticIntegrationVerified: false,

    workspaceStateSynchronized: false,

    reactRenderingVerified: false,
  });
}

/* =========================================================
 * ISOLATED SELF-CHECK FIXTURE
 * ======================================================= */

function createSelfCheckFixture() {
  const store = createSketchStore();

  const actions = createSketchMutationFacade(store);

  const created = actions.createDocument({
    id: "hook-diagnostic-sketch",
  });

  if (!created.ok) {
    throw new Error(created.error.message);
  }

  const activated = actions.activateDocument("hook-diagnostic-sketch");

  if (!activated.ok) {
    throw new Error(activated.error.message);
  }

  return {
    store,

    actions,
  };
}

/* =========================================================
 * ISOLATED NON-REACT SELF-CHECKS
 * ======================================================= */

/**
 * No React hooks are invoked by these checks.
 *
 * All state-changing checks use independent
 * vanilla Zustand store instances.
 */

export function runSketchHookSelfChecks() {
  const checks = [];

  function check(id, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        id,

        passed,

        status: passed ? "passed" : "failed",

        message: passed ? "Check passed." : "Unexpected result.",
      });
    } catch (error) {
      checks.push({
        id,

        passed: false,

        status: "failed",

        message: getErrorMessage(error),
      });
    }
  }

  /* -------------------------------------------------------
   * Validation helpers
   * ----------------------------------------------------- */

  check("valid-sketch-point", () => {
    return validateSketchHookPoint([10, 20]).valid;
  });

  check("non-finite-point-rejected", () => {
    return !validateSketchHookPoint([Infinity, 0]).valid;
  });

  check("valid-line-parameters", () => {
    return validateSketchHookParameters(
      "line",

      {
        start: [0, 0],

        end: [10, 0],
      },
    ).valid;
  });

  check("degenerate-line-rejected", () => {
    return !validateSketchHookParameters(
      "line",

      {
        start: [0, 0],

        end: [0, 0],
      },
    ).valid;
  });

  check("unsupported-primitive-rejected", () => {
    return !validateSketchHookParameters(
      "extrude",

      {},
    ).valid;
  });

  check("primitive-defaults-immutable", () => {
    const result = getSketchHookPrimitiveDefaults("line");

    return (
      result.ok &&
      Object.isFrozen(result.value) &&
      Object.isFrozen(result.value.start)
    );
  });

  /* -------------------------------------------------------
   * Mutation option validation
   * ----------------------------------------------------- */

  check("empty-mutation-options", () => {
    return normalizeSketchMutationOptions({}).ok;
  });

  check("valid-expected-revision", () => {
    return normalizeSketchMutationOptions({
      expectedRevision: 5,
    }).ok;
  });

  check("negative-revision-rejected", () => {
    return !normalizeSketchMutationOptions({
      expectedRevision: -1,
    }).ok;
  });

  check("unknown-mutation-option-rejected", () => {
    return !normalizeSketchMutationOptions({
      execute: true,
    }).ok;
  });

  check("matching-revision", () => {
    return validateSketchRevisionGuard(
      5,

      5,
    ).ok;
  });

  check("stale-revision", () => {
    const result = validateSketchRevisionGuard(
      5,

      4,
    );

    return (
      !result.ok && result.error.code === SKETCH_HOOK_ERROR.REVISION_CONFLICT
    );
  });

  /* -------------------------------------------------------
   * Mutation facade
   * ----------------------------------------------------- */

  check("facade-creation", () => {
    const store = createSketchStore();

    const actions = createSketchMutationFacade(store);

    return (
      Object.isFrozen(actions) && typeof actions.createDocument === "function"
    );
  });

  check("facade-creation-no-mutation", () => {
    const store = createSketchStore();

    const before = store.getState().data;

    createSketchMutationFacade(store);

    return before === store.getState().data;
  });

  check("document-activation", () => {
    const fixture = createSelfCheckFixture();

    return fixture.actions.getActiveDocument().id === "hook-diagnostic-sketch";
  });

  check("active-context", () => {
    const fixture = createSelfCheckFixture();

    const context = getActiveSketchContext(fixture.store);

    return context.ok && context.value.sketchId === "hook-diagnostic-sketch";
  });

  check("missing-active-context", () => {
    return !getActiveSketchContext(createSketchStore()).ok;
  });

  check("unknown-action-rejected", () => {
    const store = createSketchStore();

    return !invokeSketchMutation(
      store,

      "unknownAction",
    ).ok;
  });

  check("wrong-argument-count-rejected", () => {
    const store = createSketchStore();

    return !invokeSketchMutation(
      store,

      "setActiveTool",

      [],
    ).ok;
  });

  check("non-serializable-argument-rejected", () => {
    const store = createSketchStore();

    return !invokeSketchMutation(
      store,

      "createDocument",

      [
        {
          callback: () => true,
        },
      ],
    ).ok;
  });

  check("blocked-command-execution", () => {
    const fixture = createSelfCheckFixture();

    const before = fixture.actions.getSnapshot();

    const result = fixture.actions.executeCommand();

    return (
      !result.ok &&
      result.error.code === SKETCH_HOOK_ERROR.EXECUTION_DISABLED &&
      before === fixture.actions.getSnapshot()
    );
  });

  /* -------------------------------------------------------
   * Draft lifecycle
   * ----------------------------------------------------- */

  check("active-tool-draft", () => {
    const fixture = createSelfCheckFixture();

    fixture.actions.setActiveTool("line");

    return fixture.actions.beginActiveToolDraft("hook-draft-001").ok;
  });

  check("draft-point-management", () => {
    const fixture = createSelfCheckFixture();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginActiveToolDraft("hook-draft-001");

    const first = fixture.actions.addDraftPoint([0, 0]);

    const second = fixture.actions.addDraftPoint([10, 0]);

    const removed = fixture.actions.removeLastDraftPoint();

    return (
      first.ok &&
      second.ok &&
      removed.ok &&
      fixture.actions.getSnapshot().draft.points.length === 1
    );
  });

  check("draft-default-parameters", () => {
    const fixture = createSelfCheckFixture();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginActiveToolDraft("hook-draft-001");

    const result = fixture.actions.applyDraftDefaults();

    return result.ok && fixture.actions.getSnapshot().draft.validation.valid;
  });

  check("draft-information", () => {
    const fixture = createSelfCheckFixture();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginActiveToolDraft("hook-draft-001");

    const information = deriveSketchDraftInformation(
      fixture.actions.getSnapshot().draft,
    );

    return (
      information.hasDraft &&
      information.maximumPoints === 2 &&
      information.canCommit === false
    );
  });

  check("owned-draft-cleanup", () => {
    const fixture = createSelfCheckFixture();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginActiveToolDraft("hook-draft-001");

    const revision = fixture.actions.getRevision();

    return (
      fixture.actions.cancelDraftIfCurrent(
        "hook-draft-001",

        revision,
      ).ok && fixture.actions.getSnapshot().draft.id === null
    );
  });

  check("stale-draft-cleanup-rejected", () => {
    const fixture = createSelfCheckFixture();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginActiveToolDraft("hook-draft-001");

    const revision = fixture.actions.getRevision();

    fixture.actions.addDraftPoint([0, 0]);

    return (
      !fixture.actions.cancelDraftIfCurrent(
        "hook-draft-001",

        revision,
      ).ok && fixture.actions.getSnapshot().draft.id === "hook-draft-001"
    );
  });

  /* -------------------------------------------------------
   * Revision-protected actions
   * ----------------------------------------------------- */

  check("revision-protected-mutation", () => {
    const fixture = createSelfCheckFixture();

    const protectedActions = createRevisionProtectedSketchActions(
      fixture.store,

      fixture.actions.getRevision(),
    );

    return protectedActions.setActiveTool("line").ok;
  });

  check("revision-protected-stale-mutation", () => {
    const fixture = createSelfCheckFixture();

    const protectedActions = createRevisionProtectedSketchActions(
      fixture.store,

      fixture.actions.getRevision(),
    );

    protectedActions.setActiveTool("line");

    return !protectedActions.setActiveTool("circle").ok;
  });

  /* -------------------------------------------------------
   * Derived statistics
   * ----------------------------------------------------- */

  check("empty-entity-statistics", () => {
    const statistics = deriveSketchStatistics([]);

    return statistics.total === 0 && statistics.selected === 0;
  });

  check("entity-statistics", () => {
    const statistics = deriveSketchStatistics(
      [
        {
          id: "line-001",

          type: "line",

          status: "defined",

          visible: true,

          locked: false,

          construction: false,
        },

        {
          id: "circle-001",

          type: "circle",

          status: "defined",

          visible: false,

          locked: true,

          construction: true,
        },
      ],

      ["line-001"],
    );

    return (
      statistics.total === 2 &&
      statistics.visible === 1 &&
      statistics.hidden === 1 &&
      statistics.locked === 1 &&
      statistics.construction === 1 &&
      statistics.selected === 1 &&
      statistics.byType.line === 1 &&
      statistics.byType.circle === 1
    );
  });

  check("document-statistics", () => {
    const fixture = createSelfCheckFixture();

    const data = fixture.actions.getSnapshot();

    const statistics = deriveSketchDocumentStatistics(
      data.documentIds,

      data.documentsById,

      data.activeSketchId,
    );

    return statistics.total === 1 && statistics.active === 1;
  });

  check("resource-report", () => {
    const fixture = createSelfCheckFixture();

    const report = deriveSketchResourceReport(fixture.actions.getSnapshot());

    return report.valid && report.resources.documents === 1;
  });

  /* -------------------------------------------------------
   * Selector reference stability
   * ----------------------------------------------------- */

  check("document-collection-selector-stability", () => {
    const fixture = createSelfCheckFixture();

    const selector = createSelectSketchDocuments();

    const first = selector(fixture.store.getState());

    fixture.actions.setActiveTool("line");

    const second = selector(fixture.store.getState());

    return first === second;
  });

  check("canonical-document-selector-stability", () => {
    const fixture = createSelfCheckFixture();

    const selector = createSelectCanonicalSketchDocument(
      "hook-diagnostic-sketch",
    );

    const first = selector(fixture.store.getState());

    fixture.actions.setActiveTool("line");

    const second = selector(fixture.store.getState());

    return (
      first !== null && first === second && validateSketchDocument(first).valid
    );
  });

  check("preview-selector-stability", () => {
    const fixture = createSelfCheckFixture();

    const selector = createSelectSketchPreviews();

    const first = selector(fixture.store.getState());

    fixture.actions.setActiveTool("line");

    const second = selector(fixture.store.getState());

    return first === second;
  });

  check("resource-selector-stability", () => {
    const fixture = createSelfCheckFixture();

    const selector = createSelectSketchResourceReport();

    const first = selector(fixture.store.getState());

    fixture.actions.setActiveTool("line");

    const second = selector(fixture.store.getState());

    /*
     * Tool changes may replace the empty draft
     * points array. Recalculation is allowed.
     */

    return (
      first.valid &&
      second.valid &&
      first.resources.documents === second.resources.documents
    );
  });

  check("resource-selector-same-state", () => {
    const fixture = createSelfCheckFixture();

    const selector = createSelectSketchResourceReport();

    const state = fixture.store.getState();

    return selector(state) === selector(state);
  });

  check("statistics-selector-stability", () => {
    const fixture = createSelfCheckFixture();

    const selector = createSelectSketchStatistics();

    const first = selector(fixture.store.getState());

    fixture.actions.setActiveTool("line");

    const second = selector(fixture.store.getState());

    return first === second;
  });

  /* -------------------------------------------------------
   * Isolation and lifecycle
   * ----------------------------------------------------- */

  check("isolated-store-mutations", () => {
    const first = createSelfCheckFixture();

    const second = createSketchStore();

    first.actions.setActiveTool("line");

    return (
      second.getState().data.activeTool === TOOL_ID.SELECT &&
      second.getState().data.documentIds.length === 0
    );
  });

  check("explicit-cleanup", () => {
    const fixture = createSelfCheckFixture();

    const result = fixture.actions.cleanup();

    return (
      result.ok &&
      fixture.actions.getSnapshot().status === SKETCH_STORE_STATUS.DISPOSED
    );
  });

  check("explicit-reset", () => {
    const fixture = createSelfCheckFixture();

    fixture.actions.cleanup();

    return (
      fixture.actions.reset().ok &&
      fixture.actions.getSnapshot().status === SKETCH_STORE_STATUS.IDLE
    );
  });

  check("restricted-capabilities", () => {
    return inspectSketchHookRestrictions().valid;
  });

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return freezeValue({
    version: SKETCH_HOOKS_VERSION,

    phase: SKETCH_HOOKS_PHASE,

    passed: failed === 0,

    summary: {
      total: checks.length,

      passed,

      failed,

      percentage:
        checks.length === 0
          ? 0
          : Number(((passed / checks.length) * 100).toFixed(2)),
    },

    checks,

    isolatedStoreOnly: true,

    reactHooksInvoked: false,

    reactRenderingVerified: false,

    applicationIntegrationVerified: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * COMPLETE HOOK DIAGNOSTICS
 * ======================================================= */

export function runSketchHookDiagnostics() {
  const dependencies = inspectSketchHookDependencies();

  const restrictions = inspectSketchHookRestrictions();

  const selfChecks = runSketchHookSelfChecks();

  const state = readStoreState(useSketchStore);

  const stateValidation = state.actions.validateState();

  const resourceReport = deriveSketchResourceReport(state.data);

  const passed =
    dependencies.valid &&
    restrictions.valid &&
    selfChecks.passed &&
    stateValidation.valid &&
    resourceReport.valid;

  return freezeValue({
    version: SKETCH_HOOKS_VERSION,

    phase: SKETCH_HOOKS_PHASE,

    status: passed ? "isolated-checks-passed" : "failed",

    metadata: SKETCH_HOOKS_METADATA,

    dependencies,

    restrictions,

    selfChecks,

    stateValidation,

    resourceReport,

    executionEnabled: false,

    workspaceIntegrationVerified: false,

    rendererIntegrationVerified: false,

    reactRenderingVerified: false,

    runtimeAcceptanceVerified: false,

    phase4TechnicalAcceptance: "pending",

    phase51TechnicalAcceptance: "pending",

    phase52TechnicalAcceptance: "pending",

    deferredPhase3Steps: 5,
  });
}

export function printSketchHookDiagnostics() {
  const report = runSketchHookDiagnostics();

  console.table(report.dependencies.checks);

  console.table(report.restrictions.checks);

  console.table(report.selfChecks.checks);

  console.table(report.resourceReport.entries);

  console.log(
    "Sketch hook diagnostics:",

    report.status,
  );

  console.log(
    "Self-check summary:",

    report.selfChecks.summary,
  );

  return report;
}

/* =========================================================
 * DEFAULT EXPORT
 * ======================================================= */

export default useSketch;

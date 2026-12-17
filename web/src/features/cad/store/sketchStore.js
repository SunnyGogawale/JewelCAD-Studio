import { create } from "zustand";
import { createStore } from "zustand/vanilla";

import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_SKETCH_CONFIG,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_PREVIEW_CONFIG,
  BASIC_TOOLS_TOLERANCES,
} from "../config/basicToolsConfig.js";

import {
  BASIC_SKETCH_PRIMITIVE as SKETCH_PRIMITIVE,
  BASIC_TOOL_ID as TOOL_ID,
} from "../constants/basicToolsConstants.js";

import {
  validateBasicSerializablePayload as validateSerializablePayload,
  validateBasicResourceBudget,
} from "../utils/basicToolsUtils.js";

import {
  SKETCH_ENTITY_TYPE,
  SKETCH_ENTITY_TYPES,
  SKETCH_DOCUMENT_STATUS,
  SKETCH_ENTITY_STATUS,
  SKETCH_TYPE_LIMITS,
  SKETCH_PREVIEW_STATUS,
  isSketchIdentifier,
  validateSketchPoint,
  validateSketchConstructionPlane,
  validateSketchPrimitiveParameters,
  validateSketchDocument,
  validateSketchEntity,
  validateSketchPreviewDescriptor,
  validateSketchPreviewCompatibility,
  createSketchDocument,
  createSketchConstructionPlane,
  createSketchEntity,
} from "../sketch/sketchTypes.js";

import * as sketchUtils from "../sketch/sketchUtils.js";

import * as linePrimitive from "../sketch/primitives/line.js";
import * as polylinePrimitive from "../sketch/primitives/polyline.js";
import * as circlePrimitive from "../sketch/primitives/circle.js";
import * as arcPrimitive from "../sketch/primitives/arc.js";
import * as ellipsePrimitive from "../sketch/primitives/ellipse.js";
import * as splinePrimitive from "../sketch/primitives/spline.js";

import * as workspaceStoreModule from "./workspaceStore.js";

function validatePreviewBudget({
  objects,
  vertices,
  verticesPerEntity,
  segments,
}) {
  return validateBasicResourceBudget(
    {
      previewObjects: objects,
      previewVertices: vertices,
      verticesPerEntity,
      previewSegments: segments,
    },
    {
      previewObjects: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects,
      previewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,
      verticesPerEntity:
        BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,
      previewSegments:
        BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,
    },
  );
}

/* =========================================================
 * VERSION AND EXECUTION POLICY
 * ======================================================= */

export const SKETCH_STORE_VERSION = "1.0.0";

export const SKETCH_STORE_PHASE = "5.3.1";

export const SKETCH_STORE_EXECUTION_ENABLED = false;

export const SKETCH_STORE_METADATA = Object.freeze({
  name: "JewelCAD Studio Sketch Store",
  version: SKETCH_STORE_VERSION,
  phase: SKETCH_STORE_PHASE,

  stateManagement: "zustand",
  geometryMode: "preview",

  coordinateSystem: "right-handed",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",

  persistenceEnabled: false,
  interactiveExecutionEnabled: false,
  commandExecutionEnabled: false,
  exactGeometrySupported: false,

  runtimeVerified: false,

  phase4TechnicalAcceptance: "pending",
  phase51TechnicalAcceptance: "pending",
  phase52TechnicalAcceptance: "pending",

  deferredPhase3Steps: 5,
});

/* =========================================================
 * STORE CONSTANTS
 * ======================================================= */

export const SKETCH_STORE_STATUS = Object.freeze({
  IDLE: "idle",
  ACTIVE: "active",
  DISPOSED: "disposed",
});

export const SKETCH_DRAFT_STATUS = Object.freeze({
  IDLE: "idle",
  DRAFT: "draft",
  INVALID: "invalid",
  VALID: "valid",
});

export const SKETCH_SELECTION_MODE = Object.freeze({
  SINGLE: "single",
  MULTIPLE: "multiple",
});

export const SKETCH_SELECTION_OPERATION = Object.freeze({
  REPLACE: "replace",
  ADD: "add",
  REMOVE: "remove",
  TOGGLE: "toggle",
});

export const SKETCH_STORE_ERROR = Object.freeze({
  INVALID_INPUT: "INVALID_INPUT",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_DOCUMENT: "INVALID_DOCUMENT",
  INVALID_ENTITY: "INVALID_ENTITY",
  INVALID_PLANE: "INVALID_PLANE",
  INVALID_TOOL: "INVALID_TOOL",
  INVALID_POINT: "INVALID_POINT",
  INVALID_PARAMETERS: "INVALID_PARAMETERS",
  INVALID_PREVIEW: "INVALID_PREVIEW",
  INVALID_SELECTION: "INVALID_SELECTION",
  INVALID_TRANSITION: "INVALID_TRANSITION",

  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",
  DUPLICATE_POINT: "DUPLICATE_POINT",

  DOCUMENT_NOT_FOUND: "DOCUMENT_NOT_FOUND",
  ENTITY_NOT_FOUND: "ENTITY_NOT_FOUND",

  NO_ACTIVE_SKETCH: "NO_ACTIVE_SKETCH",
  NO_ACTIVE_DRAFT: "NO_ACTIVE_DRAFT",

  LOCKED_ENTITY: "LOCKED_ENTITY",
  HIDDEN_ENTITY: "HIDDEN_ENTITY",
  ARCHIVED_DOCUMENT: "ARCHIVED_DOCUMENT",
  REFERENCED_ENTITY: "REFERENCED_ENTITY",

  REVISION_CONFLICT: "REVISION_CONFLICT",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  NON_SERIALIZABLE_DATA: "NON_SERIALIZABLE_DATA",

  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  STORE_DISPOSED: "STORE_DISPOSED",

  CONTRACT_MISMATCH: "CONTRACT_MISMATCH",
  INTERNAL_ERROR: "INTERNAL_ERROR",
});

export const SKETCH_STORE_ACTION = Object.freeze({
  CREATE_DOCUMENT: "create-document",
  REGISTER_DOCUMENT: "register-document",
  ACTIVATE_DOCUMENT: "activate-document",
  DEACTIVATE_DOCUMENT: "deactivate-document",
  UPDATE_DOCUMENT_STATUS: "update-document-status",
  REMOVE_DOCUMENT: "remove-document",

  SET_CONSTRUCTION_PLANE: "set-construction-plane",
  SET_ACTIVE_TOOL: "set-active-tool",

  BEGIN_DRAFT: "begin-draft",
  ADD_DRAFT_POINT: "add-draft-point",
  UPDATE_DRAFT_POINT: "update-draft-point",
  REMOVE_DRAFT_POINT: "remove-draft-point",
  SET_DRAFT_PARAMETERS: "set-draft-parameters",
  SET_DRAFT_CONSTRUCTION: "set-draft-construction",
  CANCEL_DRAFT: "cancel-draft",

  REGISTER_ENTITY: "register-entity",
  REPLACE_ENTITY: "replace-entity",
  REMOVE_ENTITY: "remove-entity",

  SET_ENTITY_VISIBILITY: "set-entity-visibility",
  SET_ENTITY_LOCKED: "set-entity-locked",
  SET_ENTITY_CONSTRUCTION: "set-entity-construction",

  SET_SELECTION_MODE: "set-selection-mode",
  SELECT_ENTITIES: "select-entities",
  CLEAR_SELECTION: "clear-selection",

  REGISTER_PREVIEW: "register-preview",
  REMOVE_PREVIEW: "remove-preview",
  CLEAR_PREVIEWS: "clear-previews",

  RESET: "reset",
  CLEANUP: "cleanup",
});

export const SKETCH_STORE_LIMITS = Object.freeze({
  maximumDocuments: BASIC_TOOLS_SKETCH_CONFIG.maximumSketches,

  maximumEntities: BASIC_TOOLS_SKETCH_CONFIG.maximumEntities,

  maximumEntitiesPerDocument:
    BASIC_TOOLS_SKETCH_CONFIG.maximumEntitiesPerSketch,

  maximumDraftPoints: BASIC_TOOLS_SKETCH_CONFIG.maximumPointsPerEntity,

  maximumSelectedEntities: 1000,

  maximumPreviewDescriptors: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects,

  maximumPreviewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,

  maximumVerticesPerPreview:
    BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,

  maximumSegmentsPerPreview: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,

  maximumSnapshotBytes: 16 * 1024 * 1024,
  maximumSnapshotNodes: 1000000,
  maximumSnapshotDepth: 32,

  maximumRevision: Number.MAX_SAFE_INTEGER,

  pointTolerance: BASIC_TOOLS_TOLERANCES.pointEquality,
});

function validateResourceBudget(usage) {
  const limits = {
    sketches: SKETCH_STORE_LIMITS.maximumDocuments,
    sketchEntities: SKETCH_STORE_LIMITS.maximumEntities,
    entitiesPerSketch: SKETCH_STORE_LIMITS.maximumEntitiesPerDocument,
    selectedObjects: SKETCH_STORE_LIMITS.maximumSelectedEntities,
    pointsPerEntity: SKETCH_STORE_LIMITS.maximumDraftPoints,
    previewObjects: SKETCH_STORE_LIMITS.maximumPreviewDescriptors,
    previewVertices: SKETCH_STORE_LIMITS.maximumPreviewVertices,
  };

  return validateBasicResourceBudget(usage, limits);
}

export const SKETCH_STORE_TOOLS = Object.freeze([
  TOOL_ID.SELECT,
  ...SKETCH_ENTITY_TYPES,
]);

export const SKETCH_STORE_RESTRICTED_CAPABILITIES = Object.freeze([
  "sketchPrimitiveExecution",
  "sketchInteraction",
  "transformCommandExecution",
  "objectCommandExecution",
  "arrayCommandExecution",
  "snappingExecution",
  "constraintSolving",
  "commandExecution",
  "commandHistoryExecution",
  "workspaceIntegration",
  "previewGeometryExecution",
  "exactCadModeling",
  "geometryWorkerExecution",
  "openCascadeExecution",
  "geometryExport",
  "manufacturingValidation",
  "projectPersistence",
  "projectIntegration",
  "backendIntegration",
]);

/* =========================================================
 * SHARED IMMUTABLE EMPTY VALUES
 * ======================================================= */

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_RECORD = Object.freeze({});

const EMPTY_DRAFT_VALIDATION = Object.freeze({
  valid: false,
  status: "unverified",
  issueCount: 0,
  issues: EMPTY_ARRAY,
});

const DOCUMENT_TRANSITIONS = Object.freeze({
  [SKETCH_DOCUMENT_STATUS.DRAFT]: Object.freeze([
    SKETCH_DOCUMENT_STATUS.DEFINED,
    SKETCH_DOCUMENT_STATUS.ARCHIVED,
  ]),

  [SKETCH_DOCUMENT_STATUS.DEFINED]: Object.freeze([
    SKETCH_DOCUMENT_STATUS.ARCHIVED,
  ]),

  [SKETCH_DOCUMENT_STATUS.ARCHIVED]: Object.freeze([
    SKETCH_DOCUMENT_STATUS.DEFINED,
  ]),
});

/* =========================================================
 * ERROR HANDLING
 * ======================================================= */

export class SketchStoreError extends Error {
  constructor(code, message, path = "sketchStore") {
    super(message);

    this.name = "SketchStoreError";
    this.code = code;
    this.path = path;
  }
}

function fail(code, message, path) {
  throw new SketchStoreError(code, message, path);
}

function deepFreeze(value) {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) {
      deepFreeze(child);
    }

    Object.freeze(value);
  }

  return value;
}

function createSuccess(value, revision, changed) {
  return deepFreeze({
    ok: true,
    value,
    revision,
    changed,
    error: null,
    executionEnabled: false,
  });
}

function createFailure(error, revision) {
  return deepFreeze({
    ok: false,
    value: null,
    revision,
    changed: false,

    error: {
      code:
        error instanceof SketchStoreError
          ? error.code
          : SKETCH_STORE_ERROR.INTERNAL_ERROR,

      message:
        error instanceof Error ? error.message : "Unknown sketch store error.",

      path: error instanceof SketchStoreError ? error.path : "sketchStore",
    },

    executionEnabled: false,
  });
}

/* =========================================================
 * BASIC VALIDATION HELPERS
 * ======================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function assertPlainObject(value, path) {
  if (!isPlainObject(value)) {
    fail(
      SKETCH_STORE_ERROR.INVALID_INPUT,
      `${path} must be a plain object.`,
      path,
    );
  }
}

function assertAllowedKeys(value, keys, path) {
  assertPlainObject(value, path);

  const allowed = new Set(keys);

  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) {
      fail(
        SKETCH_STORE_ERROR.INVALID_INPUT,
        `Unsupported property: ${key}.`,
        `${path}.${key}`,
      );
    }
  }
}

function assertIdentifier(value, path) {
  if (!isSketchIdentifier(value) || hasOwn(Object.prototype, value)) {
    fail(
      SKETCH_STORE_ERROR.INVALID_IDENTIFIER,
      `${path} is not a valid identifier.`,
      path,
    );
  }
}

function assertBoolean(value, path) {
  if (typeof value !== "boolean") {
    fail(SKETCH_STORE_ERROR.INVALID_INPUT, `${path} must be a boolean.`, path);
  }
}

function assertRevision(value, path) {
  if (
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > SKETCH_STORE_LIMITS.maximumRevision
  ) {
    fail(
      SKETCH_STORE_ERROR.INVALID_INPUT,
      `${path} must be a valid revision.`,
      path,
    );
  }
}

function incrementRevision(value) {
  assertRevision(value, "revision");

  if (value >= SKETCH_STORE_LIMITS.maximumRevision) {
    fail(
      SKETCH_STORE_ERROR.RESOURCE_LIMIT_EXCEEDED,
      "Revision limit reached.",
      "revision",
    );
  }

  return value + 1;
}

function assertSerializable(value, path = "data") {
  const report = validateSerializablePayload(value);

  if (!report.valid) {
    fail(
      SKETCH_STORE_ERROR.NON_SERIALIZABLE_DATA,
      `${path} is not supported serializable data.`,
      path,
    );
  }
}

function cloneSerializable(value, path = "data") {
  assertSerializable(value, path);

  return JSON.parse(JSON.stringify(value));
}

function assertValidationReport(report, code, message, path) {
  if (!report || report.valid !== true) {
    fail(code, message, path);
  }
}

function validateIdentifierArray(values, maximum, path) {
  if (!Array.isArray(values) || values.length > maximum) {
    fail(
      SKETCH_STORE_ERROR.INVALID_INPUT,
      `${path} exceeds its permitted size.`,
      path,
    );
  }

  assertSerializable(values, path);

  const identifiers = new Set();

  for (const value of values) {
    assertIdentifier(value, path);

    if (identifiers.has(value)) {
      fail(
        SKETCH_STORE_ERROR.DUPLICATE_IDENTIFIER,
        `Duplicate identifier: ${value}.`,
        path,
      );
    }

    identifiers.add(value);
  }

  return [...identifiers];
}

function arraysEqual(first, second) {
  return (
    first.length === second.length &&
    first.every((value, index) => value === second[index])
  );
}

function serializableEqual(first, second) {
  return first === second || JSON.stringify(first) === JSON.stringify(second);
}

/* =========================================================
 * REVISION GUARDS
 * ======================================================= */

function assertMutationOptions(options = {}) {
  assertSerializable(options, "options");

  assertAllowedKeys(options, ["expectedRevision"], "options");

  if (hasOwn(options, "expectedRevision")) {
    assertRevision(options.expectedRevision, "options.expectedRevision");
  }
}

function assertExpectedRevision(data, options) {
  assertMutationOptions(options);

  if (
    hasOwn(options, "expectedRevision") &&
    options.expectedRevision !== data.revision
  ) {
    fail(
      SKETCH_STORE_ERROR.REVISION_CONFLICT,
      `Expected revision ${options.expectedRevision}, received ${data.revision}.`,
      "revision",
    );
  }
}

/* =========================================================
 * DRAFT STATE FACTORY
 * ======================================================= */

export function createEmptySketchDraft() {
  return deepFreeze({
    status: SKETCH_DRAFT_STATUS.IDLE,

    id: null,
    sketchId: null,
    planeId: null,
    type: null,

    points: [],
    parameters: null,

    construction: false,

    validation: EMPTY_DRAFT_VALIDATION,

    revision: 0,
    executionEnabled: false,
  });
}

/* =========================================================
 * INITIAL SERIALIZABLE STATE
 * ======================================================= */

export function createInitialSketchState(revision = 0) {
  assertRevision(revision, "revision");

  return deepFreeze({
    version: SKETCH_STORE_VERSION,

    status: SKETCH_STORE_STATUS.IDLE,

    revision,

    documentsById: {},
    documentIds: [],

    entitiesById: {},

    activeSketchId: null,

    constructionPlane: createSketchConstructionPlane({
      type: BASIC_TOOLS_COORDINATES.defaultPlane,
    }),

    activeTool: TOOL_ID.SELECT,

    draft: createEmptySketchDraft(),

    selection: {
      mode: SKETCH_SELECTION_MODE.SINGLE,
      ids: [],
      activeEntityId: null,
    },

    previewsByEntityId: {},

    lastAction: null,

    coordinateSystem: "right-handed",
    upAxis: "Y",
    lengthUnit: "mm",
    angleUnit: "rad",

    executionEnabled: false,
    persistenceEnabled: false,
  });
}

/* =========================================================
 * NORMALIZED DOCUMENT REGISTRY
 * ======================================================= */

/**
 * Canonical document:
 *
 * {
 *   id,
 *   plane,
 *   entities: [...],
 *   constraints: [...],
 *   dimensions: [...]
 * }
 *
 * Internal normalized document:
 *
 * {
 *   ...documentFields,
 *   entityIds: [...]
 * }
 *
 * Entities are stored only once in entitiesById.
 */

function normalizeDocument(document) {
  assertValidationReport(
    validateSketchDocument(document),
    SKETCH_STORE_ERROR.INVALID_DOCUMENT,
    "Invalid canonical sketch document.",
    "document",
  );

  const cloned = JSON.parse(JSON.stringify(document));

  const { entities, ...documentFields } = cloned;

  assertIdentifier(documentFields.id, "document.id");

  const entitiesById = {};

  const entityIds = [];

  for (const entity of entities) {
    assertIdentifier(entity.id, "entity.id");

    if (hasOwn(entitiesById, entity.id)) {
      fail(
        SKETCH_STORE_ERROR.DUPLICATE_IDENTIFIER,
        `Duplicate entity: ${entity.id}.`,
        "document.entities",
      );
    }

    entityIds.push(entity.id);

    entitiesById[entity.id] = deepFreeze(entity);
  }

  return deepFreeze({
    document: {
      ...documentFields,
      entityIds,
    },

    entitiesById,
  });
}

export function materializeSketchDocument(data, sketchId) {
  if (!sketchId || !hasOwn(data.documentsById, sketchId)) {
    return null;
  }

  const document = data.documentsById[sketchId];

  const { entityIds, ...fields } = document;

  const entities = entityIds.map((id) => {
    if (!hasOwn(data.entitiesById, id)) {
      fail(
        SKETCH_STORE_ERROR.CONTRACT_MISMATCH,
        `Missing entity: ${id}.`,
        "entitiesById",
      );
    }

    return data.entitiesById[id];
  });

  return deepFreeze({
    ...fields,
    entities,
  });
}

function requireDocument(data, sketchId) {
  assertIdentifier(sketchId, "sketchId");

  if (!hasOwn(data.documentsById, sketchId)) {
    fail(
      SKETCH_STORE_ERROR.DOCUMENT_NOT_FOUND,
      `Sketch ${sketchId} does not exist.`,
      "sketchId",
    );
  }

  return data.documentsById[sketchId];
}

function requireEditableDocument(data, sketchId) {
  const document = requireDocument(data, sketchId);

  if (document.status === SKETCH_DOCUMENT_STATUS.ARCHIVED) {
    fail(
      SKETCH_STORE_ERROR.ARCHIVED_DOCUMENT,
      "Archived sketches cannot be modified.",
      "sketchId",
    );
  }

  return document;
}

function requireActiveDocument(data) {
  if (!data.activeSketchId) {
    fail(
      SKETCH_STORE_ERROR.NO_ACTIVE_SKETCH,
      "No active sketch is available.",
      "activeSketchId",
    );
  }

  return requireEditableDocument(data, data.activeSketchId);
}

function requireEntity(data, entityId) {
  assertIdentifier(entityId, "entityId");

  if (!hasOwn(data.entitiesById, entityId)) {
    fail(
      SKETCH_STORE_ERROR.ENTITY_NOT_FOUND,
      `Entity ${entityId} does not exist.`,
      "entityId",
    );
  }

  return data.entitiesById[entityId];
}

function requireEditableEntity(data, entityId) {
  const entity = requireEntity(data, entityId);

  requireEditableDocument(data, entity.sketchId);

  if (entity.locked) {
    fail(
      SKETCH_STORE_ERROR.LOCKED_ENTITY,
      "Locked entities cannot be modified.",
      "entityId",
    );
  }

  return entity;
}

/* =========================================================
 * DOCUMENT REVISION MANAGEMENT
 * ======================================================= */

function updateDocumentRecord(data, sketchId, patch) {
  const document = requireDocument(data, sketchId);

  return {
    ...data.documentsById,

    [sketchId]: deepFreeze({
      ...document,
      ...patch,

      revision: incrementRevision(document.revision),
    }),
  };
}

function validateMaterializedDocument(data, sketchId) {
  const document = materializeSketchDocument(data, sketchId);

  assertValidationReport(
    validateSketchDocument(document),
    SKETCH_STORE_ERROR.INVALID_DOCUMENT,
    "The updated sketch document is invalid.",
    "document",
  );
}

/* =========================================================
 * SELECTION MANAGEMENT
 * ======================================================= */

function isSelectableEntity(data, entityId) {
  if (!hasOwn(data.entitiesById, entityId)) {
    return false;
  }

  const entity = data.entitiesById[entityId];

  return (
    data.activeSketchId !== null &&
    entity.sketchId === data.activeSketchId &&
    entity.visible === true &&
    entity.status !== SKETCH_ENTITY_STATUS.ARCHIVED
  );
}

function normalizeSelection(data) {
  let ids = data.selection.ids.filter((id) => isSelectableEntity(data, id));

  ids = [...new Set(ids)];

  if (data.selection.mode === SKETCH_SELECTION_MODE.SINGLE) {
    const preferred = data.selection.activeEntityId;

    ids = ids.includes(preferred) ? [preferred] : ids.slice(-1);
  }

  const activeEntityId = ids.includes(data.selection.activeEntityId)
    ? data.selection.activeEntityId
    : (ids[ids.length - 1] ?? null);

  if (
    arraysEqual(ids, data.selection.ids) &&
    activeEntityId === data.selection.activeEntityId
  ) {
    return data.selection;
  }

  return deepFreeze({
    mode: data.selection.mode,
    ids,
    activeEntityId,
  });
}

function clearSelectionValue(data) {
  if (
    data.selection.ids.length === 0 &&
    data.selection.activeEntityId === null
  ) {
    return data.selection;
  }

  return deepFreeze({
    mode: data.selection.mode,
    ids: [],
    activeEntityId: null,
  });
}

/* =========================================================
 * PREVIEW CLEANUP
 * ======================================================= */

function removeRecordKey(record, key) {
  if (!hasOwn(record, key)) {
    return record;
  }

  const next = { ...record };

  delete next[key];

  return next;
}

function normalizePreviews(data) {
  let next = data.previewsByEntityId;

  for (const [entityId, preview] of Object.entries(data.previewsByEntityId)) {
    const entity = hasOwn(data.entitiesById, entityId)
      ? data.entitiesById[entityId]
      : null;

    const compatible =
      entity !== null &&
      entity.visible === true &&
      entity.sketchId === data.activeSketchId &&
      entity.status !== SKETCH_ENTITY_STATUS.ARCHIVED &&
      preview.entityRevision === entity.revision &&
      preview.planeId === entity.planeId;

    if (!compatible) {
      next = removeRecordKey(next, entityId);
    }
  }

  return next;
}

/* =========================================================
 * DRAFT VALIDATION
 * ======================================================= */

function requireDraft(data) {
  if (data.draft.status === SKETCH_DRAFT_STATUS.IDLE) {
    fail(SKETCH_STORE_ERROR.NO_ACTIVE_DRAFT, "No draft is available.", "draft");
  }

  const document = requireActiveDocument(data);

  if (
    data.draft.sketchId !== document.id ||
    data.draft.planeId !== document.plane.id ||
    data.draft.type !== data.activeTool
  ) {
    fail(
      SKETCH_STORE_ERROR.INVALID_TRANSITION,
      "Draft no longer matches the active sketch.",
      "draft",
    );
  }

  return data.draft;
}

function getDraftPointLimit(type) {
  const config = BASIC_TOOLS_SKETCH_CONFIG.primitives[type];

  switch (type) {
    case SKETCH_ENTITY_TYPE.LINE:
      return 2;

    case SKETCH_ENTITY_TYPE.CIRCLE:
    case SKETCH_ENTITY_TYPE.ARC:
    case SKETCH_ENTITY_TYPE.ELLIPSE:
      return 3;

    case SKETCH_ENTITY_TYPE.SPLINE:
      return Math.min(
        config.maximumControlPoints,
        SKETCH_STORE_LIMITS.maximumDraftPoints,
      );

    case SKETCH_ENTITY_TYPE.POLYLINE:
      return Math.min(
        config.maximumPoints,
        SKETCH_STORE_LIMITS.maximumDraftPoints,
      );

    default:
      return 0;
  }
}

function validateDraftPoints(points, type) {
  const maximum = getDraftPointLimit(type);

  if (!Array.isArray(points) || points.length > maximum) {
    fail(
      SKETCH_STORE_ERROR.RESOURCE_LIMIT_EXCEEDED,
      "Draft point limit exceeded.",
      "draft.points",
    );
  }

  assertSerializable(points, "draft.points");

  for (let i = 0; i < points.length; i += 1) {
    assertValidationReport(
      validateSketchPoint(points[i]),
      SKETCH_STORE_ERROR.INVALID_POINT,
      `Invalid draft point at index ${i}.`,
      `draft.points.${i}`,
    );

    for (let j = 0; j < i; j += 1) {
      const distance = Math.hypot(
        points[i][0] - points[j][0],
        points[i][1] - points[j][1],
      );

      if (distance <= SKETCH_STORE_LIMITS.pointTolerance) {
        fail(
          SKETCH_STORE_ERROR.DUPLICATE_POINT,
          "Duplicate draft points are not allowed.",
          `draft.points.${i}`,
        );
      }
    }
  }
}

function validateDraftParameters(type, parameters) {
  if (parameters === null) {
    return EMPTY_DRAFT_VALIDATION;
  }

  assertPlainObject(parameters, "draft.parameters");

  assertSerializable(parameters, "draft.parameters");

  const report = validateSketchPrimitiveParameters(type, parameters);

  return deepFreeze({
    valid: report.valid === true,

    status: report.valid === true ? "valid" : "invalid",

    issueCount: report.issueCount,

    issues: JSON.parse(JSON.stringify(report.issues)),
  });
}

function updateDraftValue(draft, patch) {
  const next = {
    ...draft,
    ...patch,

    revision: incrementRevision(draft.revision),
  };

  validateDraftPoints(next.points, next.type);

  const validation = validateDraftParameters(next.type, next.parameters);

  next.validation = validation;

  next.status =
    next.parameters === null
      ? SKETCH_DRAFT_STATUS.DRAFT
      : validation.valid
        ? SKETCH_DRAFT_STATUS.VALID
        : SKETCH_DRAFT_STATUS.INVALID;

  return deepFreeze(next);
}

/* =========================================================
 * RESOURCE BUDGET VALIDATION
 * ======================================================= */

function getPreviewSegmentCount(preview) {
  if (preview.status === SKETCH_PREVIEW_STATUS.EMPTY) {
    return 0;
  }

  switch (preview.type) {
    case "points":
      return 0;

    case "line-loop":
      return preview.points.length;

    case "line-strip":
      return Math.max(0, preview.points.length - 1);

    default:
      fail(
        SKETCH_STORE_ERROR.INVALID_PREVIEW,
        "Unsupported preview topology.",
        "preview.type",
      );
  }
}

export function inspectSketchStoreResources(data) {
  const documentCount = data.documentIds.length;

  const entityCount = Object.keys(data.entitiesById).length;

  const previewDescriptors = Object.values(data.previewsByEntityId);

  let previewVertices = 0;

  let previewSegments = 0;

  let maximumEntityCount = 0;

  for (const document of Object.values(data.documentsById)) {
    maximumEntityCount = Math.max(
      maximumEntityCount,
      document.entityIds.length,
    );
  }

  for (const preview of previewDescriptors) {
    previewVertices += preview.points.length;

    previewSegments += getPreviewSegmentCount(preview);
  }

  return deepFreeze({
    documents: documentCount,
    entities: entityCount,

    maximumEntitiesPerDocument: maximumEntityCount,

    selectedEntities: data.selection.ids.length,

    draftPoints: data.draft.points.length,

    previewDescriptors: previewDescriptors.length,

    previewVertices,
    previewSegments,
  });
}

function assertResourceBudget(data) {
  const resources = inspectSketchStoreResources(data);

  const limits = SKETCH_STORE_LIMITS;

  if (
    resources.documents > limits.maximumDocuments ||
    resources.entities > limits.maximumEntities ||
    resources.maximumEntitiesPerDocument > limits.maximumEntitiesPerDocument ||
    resources.selectedEntities > limits.maximumSelectedEntities ||
    resources.draftPoints > limits.maximumDraftPoints ||
    resources.previewDescriptors > limits.maximumPreviewDescriptors ||
    resources.previewVertices > limits.maximumPreviewVertices
  ) {
    fail(
      SKETCH_STORE_ERROR.RESOURCE_LIMIT_EXCEEDED,
      "Sketch store resource budget exceeded.",
      "resources",
    );
  }

  assertValidationReport(
    validateResourceBudget({
      sketches: resources.documents,
      sketchEntities: resources.entities,

      entitiesPerSketch: resources.maximumEntitiesPerDocument,

      selectedObjects: resources.selectedEntities,

      pointsPerEntity: resources.draftPoints,

      previewObjects: resources.previewDescriptors,

      previewVertices: resources.previewVertices,
    }),

    SKETCH_STORE_ERROR.RESOURCE_LIMIT_EXCEEDED,

    "Shared CAD resource budget exceeded.",

    "resources",
  );

  return resources;
}

/* =========================================================
 * SNAPSHOT SIZE VALIDATION
 * ======================================================= */

/**
 * State data is checked separately from Zustand actions.
 * The functions exposed by the store are never included
 * in a serializable snapshot.
 */

function assertSnapshotBudget(data) {
  const stack = [{ value: data, depth: 0 }];

  let nodes = 0;

  while (stack.length > 0) {
    const { value, depth } = stack.pop();

    nodes += 1;

    if (
      nodes > SKETCH_STORE_LIMITS.maximumSnapshotNodes ||
      depth > SKETCH_STORE_LIMITS.maximumSnapshotDepth
    ) {
      fail(
        SKETCH_STORE_ERROR.RESOURCE_LIMIT_EXCEEDED,
        "Sketch snapshot structure exceeds its budget.",
        "snapshot",
      );
    }

    if (value !== null && typeof value === "object") {
      for (const child of Object.values(value)) {
        stack.push({
          value: child,
          depth: depth + 1,
        });
      }
    }
  }

  const serialized = JSON.stringify(data);

  const byteLength = new TextEncoder().encode(serialized).length;

  if (byteLength > SKETCH_STORE_LIMITS.maximumSnapshotBytes) {
    fail(
      SKETCH_STORE_ERROR.RESOURCE_LIMIT_EXCEEDED,
      "Sketch snapshot exceeds its byte budget.",
      "snapshot",
    );
  }

  return byteLength;
}

/* =========================================================
 * STATE INTEGRITY VALIDATION
 * ======================================================= */

export function validateSketchStoreState(data) {
  const issues = [];

  function check(condition, message) {
    if (!condition) {
      issues.push(message);
    }
  }

  try {
    assertPlainObject(data, "state");

    check(
      data.executionEnabled === false,
      "Sketch execution must remain disabled.",
    );

    check(
      data.persistenceEnabled === false,
      "Sketch persistence must remain disabled.",
    );

    check(
      data.coordinateSystem === "right-handed" &&
        data.upAxis === "Y" &&
        data.lengthUnit === "mm" &&
        data.angleUnit === "rad",

      "Coordinate contract mismatch.",
    );

    assertRevision(data.revision, "revision");

    check(
      Object.values(SKETCH_STORE_STATUS).includes(data.status),

      "Invalid store lifecycle status.",
    );

    check(
      SKETCH_STORE_TOOLS.includes(data.activeTool),
      "Unsupported active tool.",
    );

    check(
      validateSketchConstructionPlane(data.constructionPlane).valid,

      "Invalid construction plane.",
    );

    check(
      new Set(data.documentIds).size === data.documentIds.length,

      "Duplicate sketch document identifiers.",
    );

    check(
      Object.keys(data.documentsById).length === data.documentIds.length,

      "Document registry count mismatch.",
    );

    const referencedEntities = new Set();

    for (const sketchId of data.documentIds) {
      const document = requireDocument(data, sketchId);

      check(
        document.id === sketchId,
        `Document registry key mismatch: ${sketchId}.`,
      );

      for (const entityId of document.entityIds) {
        const entity = requireEntity(data, entityId);

        check(
          !referencedEntities.has(entityId),
          `Duplicate entity ownership: ${entityId}.`,
        );

        referencedEntities.add(entityId);

        check(
          entity.id === entityId &&
            entity.sketchId === sketchId &&
            entity.planeId === document.plane.id,

          `Invalid entity ownership: ${entityId}.`,
        );
      }

      check(
        validateSketchDocument(materializeSketchDocument(data, sketchId)).valid,

        `Invalid canonical document: ${sketchId}.`,
      );
    }

    check(
      referencedEntities.size === Object.keys(data.entitiesById).length,

      "Orphaned entities detected.",
    );

    if (data.activeSketchId !== null) {
      const active = requireEditableDocument(data, data.activeSketchId);

      check(
        serializableEqual(active.plane, data.constructionPlane),

        "Active construction plane mismatch.",
      );

      check(
        data.status === SKETCH_STORE_STATUS.ACTIVE,
        "Active sketch requires active store status.",
      );
    } else {
      check(
        data.status !== SKETCH_STORE_STATUS.ACTIVE,
        "Active store has no active sketch.",
      );

      check(
        data.activeTool === TOOL_ID.SELECT,
        "Inactive workspace has a primitive tool.",
      );
    }

    check(
      Object.values(SKETCH_SELECTION_MODE).includes(data.selection.mode),

      "Invalid selection mode.",
    );

    check(
      normalizeSelection(data) === data.selection,
      "Stale or invalid selection detected.",
    );

    if (data.draft.status !== SKETCH_DRAFT_STATUS.IDLE) {
      requireDraft(data);

      validateDraftPoints(data.draft.points, data.draft.type);

      check(
        serializableEqual(
          validateDraftParameters(data.draft.type, data.draft.parameters),
          data.draft.validation,
        ),

        "Draft validation is stale.",
      );
    }

    for (const [entityId, preview] of Object.entries(data.previewsByEntityId)) {
      const entity = requireEntity(data, entityId);

      check(
        preview.entityId === entityId,

        `Preview registry mismatch: ${entityId}.`,
      );

      check(
        validateSketchPreviewDescriptor(preview).valid,

        `Invalid preview: ${entityId}.`,
      );

      check(
        validateSketchPreviewCompatibility(preview, entity).valid,

        `Stale preview: ${entityId}.`,
      );

      check(
        preview.points.length <=
          SKETCH_STORE_LIMITS.maximumVerticesPerPreview &&
          getPreviewSegmentCount(preview) <=
            SKETCH_STORE_LIMITS.maximumSegmentsPerPreview,

        `Preview budget exceeded: ${entityId}.`,
      );
    }

    check(
      normalizePreviews(data) === data.previewsByEntityId,

      "Inactive or stale previews detected.",
    );

    if (data.status === SKETCH_STORE_STATUS.DISPOSED) {
      check(
        data.documentIds.length === 0 &&
          Object.keys(data.entitiesById).length === 0 &&
          data.activeSketchId === null &&
          data.selection.ids.length === 0 &&
          Object.keys(data.previewsByEntityId).length === 0,

        "Disposed store retains active resources.",
      );
    }

    assertResourceBudget(data);
    assertSnapshotBudget(data);
  } catch (error) {
    issues.push(
      error instanceof Error
        ? error.message
        : "Unknown state validation error.",
    );
  }

  return deepFreeze({
    valid: issues.length === 0,

    issueCount: issues.length,

    issues,

    executionEnabled: false,
    integrationVerified: false,
  });
}

/* =========================================================
 * STATE TRANSITION HELPERS
 * ======================================================= */

function deactivateSketchData(data) {
  return {
    ...data,

    status: SKETCH_STORE_STATUS.IDLE,

    activeSketchId: null,

    activeTool: TOOL_ID.SELECT,

    draft: createEmptySketchDraft(),

    selection: clearSelectionValue(data),

    previewsByEntityId: EMPTY_RECORD,
  };
}

function activateSketchData(data, sketchId) {
  const document = requireEditableDocument(data, sketchId);

  if (
    data.activeSketchId === sketchId &&
    data.status === SKETCH_STORE_STATUS.ACTIVE
  ) {
    return data;
  }

  return {
    ...data,

    status: SKETCH_STORE_STATUS.ACTIVE,

    activeSketchId: sketchId,

    constructionPlane: document.plane,

    activeTool: TOOL_ID.SELECT,

    draft: createEmptySketchDraft(),

    selection: clearSelectionValue(data),

    previewsByEntityId: EMPTY_RECORD,
  };
}

function registerDocumentData(data, document) {
  const normalized = normalizeDocument(document);

  const sketchId = normalized.document.id;

  if (hasOwn(data.documentsById, sketchId)) {
    fail(
      SKETCH_STORE_ERROR.DUPLICATE_IDENTIFIER,
      `Sketch ${sketchId} already exists.`,
      "document.id",
    );
  }

  for (const entityId of Object.keys(normalized.entitiesById)) {
    if (hasOwn(data.entitiesById, entityId)) {
      fail(
        SKETCH_STORE_ERROR.DUPLICATE_IDENTIFIER,
        `Entity ${entityId} already exists.`,
        "document.entities",
      );
    }
  }

  return {
    ...data,

    documentsById: {
      ...data.documentsById,

      [sketchId]: normalized.document,
    },

    documentIds: [...data.documentIds, sketchId],

    entitiesById: {
      ...data.entitiesById,
      ...normalized.entitiesById,
    },
  };
}

/* =========================================================
 * ENTITY REFERENCE PROTECTION
 * ======================================================= */

function isEntityReferenced(document, entityId) {
  const constraintReference = document.constraints.some((constraint) =>
    constraint.references.some((reference) => reference.entityId === entityId),
  );

  const dimensionReference = document.dimensions.some(
    (dimension) => dimension.entityId === entityId,
  );

  return constraintReference || dimensionReference;
}

function replaceEntityData(data, entity, patch) {
  const nextEntity = {
    ...entity,
    ...patch,

    revision: incrementRevision(entity.revision),
  };

  assertValidationReport(
    validateSketchEntity(nextEntity),

    SKETCH_STORE_ERROR.INVALID_ENTITY,

    "Updated entity violates its canonical contract.",

    "entity",
  );

  const next = {
    ...data,

    entitiesById: {
      ...data.entitiesById,

      [entity.id]: deepFreeze(nextEntity),
    },

    documentsById: updateDocumentRecord(data, entity.sketchId, {}),

    previewsByEntityId: removeRecordKey(data.previewsByEntityId, entity.id),
  };

  validateMaterializedDocument(next, entity.sketchId);

  return next;
}

/* =========================================================
 * ZUSTAND STORE IMPLEMENTATION
 * ======================================================= */

/**
 * Public store data is nested under `data`.
 *
 * All supported mutations pass through transact().
 * No direct external setState API is exposed.
 *
 * Every successful mutation creates a new immutable
 * data snapshot and increments the global revision.
 */

function createSketchStateCreator() {
  return (set, get) => {
    let transactionInProgress = false;

    function transact(action, reducer, options = {}, policy = {}) {
      const current = get().data;

      if (transactionInProgress) {
        return createFailure(
          new SketchStoreError(
            SKETCH_STORE_ERROR.INVALID_TRANSITION,
            "Reentrant sketch mutation is not allowed.",
          ),
          current.revision,
        );
      }

      transactionInProgress = true;

      try {
        assertExpectedRevision(current, options);

        if (
          current.status === SKETCH_STORE_STATUS.DISPOSED &&
          policy.allowDisposed !== true
        ) {
          fail(
            SKETCH_STORE_ERROR.STORE_DISPOSED,
            "Sketch store has been disposed.",
          );
        }

        const result = reducer(current);

        if (result === current) {
          return createSuccess(null, current.revision, false);
        }

        const next = {
          ...result,

          revision: incrementRevision(current.revision),

          lastAction: action,

          executionEnabled: false,
          persistenceEnabled: false,
        };

        next.selection = normalizeSelection(next);

        next.previewsByEntityId = normalizePreviews(next);

        assertResourceBudget(next);
        assertSnapshotBudget(next);

        const frozen = deepFreeze(next);

        set({
          data: frozen,
        });

        return createSuccess(null, frozen.revision, true);
      } catch (error) {
        /*
         * Zustand subscriber exceptions can occur after
         * a state commit. Report the committed revision
         * rather than claiming a rollback occurred.
         */

        const latest = get().data;

        if (latest !== current) {
          return deepFreeze({
            ok: true,
            value: null,

            revision: latest.revision,

            changed: true,

            error: null,

            warning: {
              code: "POST_COMMIT_ERROR",

              message:
                error instanceof Error
                  ? error.message
                  : "Subscriber notification failed.",
            },

            executionEnabled: false,
          });
        }

        return createFailure(error, current.revision);
      } finally {
        transactionInProgress = false;
      }
    }

    /* =====================================================
     * SKETCH DOCUMENT ACTIONS
     * =================================================== */

    function registerDocument(document, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.REGISTER_DOCUMENT,

        (data) => registerDocumentData(data, document),

        options,
      );
    }

    function createDocument(input, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.CREATE_DOCUMENT,

        (data) => {
          assertPlainObject(input, "document");

          const document = createSketchDocument(input);

          return registerDocumentData(data, document);
        },

        options,
      );
    }

    function activateDocument(sketchId, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.ACTIVATE_DOCUMENT,

        (data) => activateSketchData(data, sketchId),

        options,
      );
    }

    function deactivateDocument(options = {}) {
      return transact(
        SKETCH_STORE_ACTION.DEACTIVATE_DOCUMENT,

        (data) =>
          data.activeSketchId === null ? data : deactivateSketchData(data),

        options,
      );
    }

    function setDocumentStatus(sketchId, status, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.UPDATE_DOCUMENT_STATUS,

        (data) => {
          const document = requireDocument(data, sketchId);

          if (!Object.values(SKETCH_DOCUMENT_STATUS).includes(status)) {
            fail(
              SKETCH_STORE_ERROR.INVALID_TRANSITION,
              "Unsupported document status.",
              "status",
            );
          }

          if (document.status === status) {
            return data;
          }

          const allowed = DOCUMENT_TRANSITIONS[document.status] ?? EMPTY_ARRAY;

          if (!allowed.includes(status)) {
            fail(
              SKETCH_STORE_ERROR.INVALID_TRANSITION,
              `Cannot transition from ${document.status} to ${status}.`,
              "status",
            );
          }

          let next = {
            ...data,

            documentsById: updateDocumentRecord(data, sketchId, { status }),
          };

          if (
            status === SKETCH_DOCUMENT_STATUS.ARCHIVED &&
            data.activeSketchId === sketchId
          ) {
            next = deactivateSketchData(next);
          }

          validateMaterializedDocument(next, sketchId);

          return next;
        },

        options,
      );
    }

    function removeDocument(sketchId, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.REMOVE_DOCUMENT,

        (data) => {
          const document = requireDocument(data, sketchId);

          if (document.status !== SKETCH_DOCUMENT_STATUS.ARCHIVED) {
            fail(
              SKETCH_STORE_ERROR.INVALID_TRANSITION,
              "Archive the sketch before removing it.",
              "sketchId",
            );
          }

          const entitiesById = {
            ...data.entitiesById,
          };

          for (const entityId of document.entityIds) {
            if (entitiesById[entityId].locked) {
              fail(
                SKETCH_STORE_ERROR.LOCKED_ENTITY,
                "A sketch containing locked entities cannot be removed.",
                "sketchId",
              );
            }

            delete entitiesById[entityId];
          }

          return {
            ...data,

            documentsById: removeRecordKey(data.documentsById, sketchId),

            documentIds: data.documentIds.filter((id) => id !== sketchId),

            entitiesById,
          };
        },

        options,
      );
    }

    /* =====================================================
     * CONSTRUCTION PLANE ACTIONS
     * =================================================== */

    function setConstructionPlane(plane, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.SET_CONSTRUCTION_PLANE,

        (data) => {
          assertValidationReport(
            validateSketchConstructionPlane(plane),

            SKETCH_STORE_ERROR.INVALID_PLANE,

            "Invalid construction plane.",

            "plane",
          );

          if (serializableEqual(data.constructionPlane, plane)) {
            return data;
          }

          const nextPlane = deepFreeze(cloneSerializable(plane, "plane"));

          if (!data.activeSketchId) {
            return {
              ...data,
              constructionPlane: nextPlane,
            };
          }

          const document = requireActiveDocument(data);

          if (
            document.entityIds.length > 0 ||
            document.constraints.length > 0 ||
            document.dimensions.length > 0
          ) {
            fail(
              SKETCH_STORE_ERROR.INVALID_TRANSITION,
              "Changing a populated sketch plane requires a geometry transformation.",
              "plane",
            );
          }

          if (data.draft.status !== SKETCH_DRAFT_STATUS.IDLE) {
            fail(
              SKETCH_STORE_ERROR.INVALID_TRANSITION,
              "Cancel the active draft before changing its plane.",
              "plane",
            );
          }

          const next = {
            ...data,

            constructionPlane: nextPlane,

            documentsById: updateDocumentRecord(
              data,
              document.id,

              { plane: nextPlane },
            ),
          };

          validateMaterializedDocument(next, document.id);

          return next;
        },

        options,
      );
    }

    /* =====================================================
     * ACTIVE TOOL ACTIONS
     * =================================================== */

    function setActiveTool(tool, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.SET_ACTIVE_TOOL,

        (data) => {
          if (!SKETCH_STORE_TOOLS.includes(tool)) {
            fail(
              SKETCH_STORE_ERROR.INVALID_TOOL,
              "Unsupported sketch tool.",
              "tool",
            );
          }

          if (tool !== TOOL_ID.SELECT) {
            requireActiveDocument(data);
          }

          if (data.activeTool === tool) {
            return data;
          }

          return {
            ...data,

            activeTool: tool,

            draft: createEmptySketchDraft(),
          };
        },

        options,
      );
    }

    /* =====================================================
     * DRAFT LIFECYCLE ACTIONS
     * =================================================== */

    function beginDraft(input, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.BEGIN_DRAFT,

        (data) => {
          assertSerializable(input, "draft");

          assertAllowedKeys(input, ["id", "type", "construction"], "draft");

          const document = requireActiveDocument(data);

          if (data.draft.status !== SKETCH_DRAFT_STATUS.IDLE) {
            fail(
              SKETCH_STORE_ERROR.INVALID_TRANSITION,
              "Cancel the current draft before starting another.",
              "draft",
            );
          }

          assertIdentifier(input.id, "draft.id");

          if (hasOwn(data.entitiesById, input.id)) {
            fail(
              SKETCH_STORE_ERROR.DUPLICATE_IDENTIFIER,
              "Draft identifier conflicts with an entity.",
              "draft.id",
            );
          }

          if (
            !SKETCH_ENTITY_TYPES.includes(input.type) ||
            input.type !== data.activeTool
          ) {
            fail(
              SKETCH_STORE_ERROR.INVALID_TOOL,
              "Draft type must match the active primitive tool.",
              "draft.type",
            );
          }

          const construction = input.construction ?? false;

          assertBoolean(construction, "draft.construction");

          return {
            ...data,

            draft: deepFreeze({
              status: SKETCH_DRAFT_STATUS.DRAFT,

              id: input.id,

              sketchId: document.id,
              planeId: document.plane.id,

              type: input.type,

              points: [],
              parameters: null,

              construction,

              validation: EMPTY_DRAFT_VALIDATION,

              revision: 0,

              executionEnabled: false,
            }),
          };
        },

        options,
      );
    }

    function addDraftPoint(point, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.ADD_DRAFT_POINT,

        (data) => {
          const draft = requireDraft(data);

          const clonedPoint = cloneSerializable(point, "point");

          return {
            ...data,

            draft: updateDraftValue(
              draft,

              {
                points: [...draft.points, clonedPoint],

                parameters: null,
              },
            ),
          };
        },

        options,
      );
    }

    function updateDraftPoint(index, point, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.UPDATE_DRAFT_POINT,

        (data) => {
          const draft = requireDraft(data);

          if (
            !Number.isSafeInteger(index) ||
            index < 0 ||
            index >= draft.points.length
          ) {
            fail(
              SKETCH_STORE_ERROR.INVALID_POINT,
              "Draft point index is invalid.",
              "index",
            );
          }

          const clonedPoint = cloneSerializable(point, "point");

          if (serializableEqual(draft.points[index], clonedPoint)) {
            return data;
          }

          const points = draft.points.map((existing, position) =>
            position === index ? clonedPoint : existing,
          );

          return {
            ...data,

            draft: updateDraftValue(draft, {
              points,
              parameters: null,
            }),
          };
        },

        options,
      );
    }

    function removeDraftPoint(index, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.REMOVE_DRAFT_POINT,

        (data) => {
          const draft = requireDraft(data);

          if (
            !Number.isSafeInteger(index) ||
            index < 0 ||
            index >= draft.points.length
          ) {
            fail(
              SKETCH_STORE_ERROR.INVALID_POINT,
              "Draft point index is invalid.",
              "index",
            );
          }

          return {
            ...data,

            draft: updateDraftValue(
              draft,

              {
                points: draft.points.filter(
                  (_, position) => position !== index,
                ),

                parameters: null,
              },
            ),
          };
        },

        options,
      );
    }

    function setDraftParameters(parameters, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.SET_DRAFT_PARAMETERS,

        (data) => {
          const draft = requireDraft(data);

          const cloned =
            parameters === null
              ? null
              : cloneSerializable(parameters, "parameters");

          if (serializableEqual(draft.parameters, cloned)) {
            return data;
          }

          /*
           * Structurally serializable but geometrically
           * invalid parameters may remain in draft state.
           *
           * They cannot become registered entities.
           */

          return {
            ...data,

            draft: updateDraftValue(
              draft,

              { parameters: cloned },
            ),
          };
        },

        options,
      );
    }

    function setDraftConstruction(construction, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.SET_DRAFT_CONSTRUCTION,

        (data) => {
          const draft = requireDraft(data);

          assertBoolean(construction, "construction");

          if (draft.construction === construction) {
            return data;
          }

          return {
            ...data,

            draft: updateDraftValue(draft, { construction }),
          };
        },

        options,
      );
    }

    function cancelDraft(options = {}) {
      return transact(
        SKETCH_STORE_ACTION.CANCEL_DRAFT,

        (data) =>
          data.draft.status === SKETCH_DRAFT_STATUS.IDLE
            ? data
            : {
                ...data,

                draft: createEmptySketchDraft(),
              },

        options,
      );
    }

    /* =====================================================
     * ENTITY REGISTRATION
     * =================================================== */

    /**
     * Registers an already-created canonical descriptor.
     *
     * This does not execute a CAD command, invoke a
     * primitive engine or convert an interactive draft.
     */

    function registerEntity(entity, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.REGISTER_ENTITY,

        (data) => {
          assertValidationReport(
            validateSketchEntity(entity),

            SKETCH_STORE_ERROR.INVALID_ENTITY,

            "Invalid canonical sketch entity.",

            "entity",
          );

          assertIdentifier(entity.id, "entity.id");

          const document = requireEditableDocument(data, entity.sketchId);

          if (entity.planeId !== document.plane.id) {
            fail(
              SKETCH_STORE_ERROR.INVALID_PLANE,
              "Entity plane does not match its sketch.",
              "entity.planeId",
            );
          }

          if (
            hasOwn(data.entitiesById, entity.id) ||
            data.draft.id === entity.id
          ) {
            fail(
              SKETCH_STORE_ERROR.DUPLICATE_IDENTIFIER,
              "Entity identifier already exists.",
              "entity.id",
            );
          }

          const next = {
            ...data,

            entitiesById: {
              ...data.entitiesById,

              [entity.id]: deepFreeze(cloneSerializable(entity, "entity")),
            },

            documentsById: updateDocumentRecord(
              data,
              document.id,

              {
                entityIds: [...document.entityIds, entity.id],
              },
            ),
          };

          validateMaterializedDocument(next, document.id);

          return next;
        },

        options,
      );
    }

    /* =====================================================
     * ENTITY DESCRIPTOR REPLACEMENT
     * =================================================== */

    function replaceEntity(entity, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.REPLACE_ENTITY,

        (data) => {
          assertValidationReport(
            validateSketchEntity(entity),

            SKETCH_STORE_ERROR.INVALID_ENTITY,

            "Invalid replacement descriptor.",

            "entity",
          );

          const existing = requireEditableEntity(data, entity.id);

          if (
            entity.sketchId !== existing.sketchId ||
            entity.planeId !== existing.planeId ||
            entity.type !== existing.type
          ) {
            fail(
              SKETCH_STORE_ERROR.CONTRACT_MISMATCH,
              "Entity ownership and type cannot be changed.",
              "entity",
            );
          }

          if (entity.revision !== existing.revision) {
            fail(
              SKETCH_STORE_ERROR.REVISION_CONFLICT,
              "Replacement descriptor is stale.",
              "entity.revision",
            );
          }

          if (!arraysEqual(entity.constraintIds, existing.constraintIds)) {
            fail(
              SKETCH_STORE_ERROR.INVALID_TRANSITION,
              "Constraint references cannot be changed by descriptor replacement.",
              "entity.constraintIds",
            );
          }

          const document = requireDocument(data, existing.sketchId);

          if (
            isEntityReferenced(document, existing.id) &&
            !serializableEqual(entity.parameters, existing.parameters)
          ) {
            fail(
              SKETCH_STORE_ERROR.REFERENCED_ENTITY,
              "Referenced geometry cannot be replaced while constraint solving is disabled.",
              "entity.parameters",
            );
          }

          if (
            entity.status !== existing.status ||
            entity.locked !== existing.locked ||
            entity.visible !== existing.visible ||
            entity.construction !== existing.construction
          ) {
            fail(
              SKETCH_STORE_ERROR.INVALID_TRANSITION,
              "Use dedicated entity flag actions.",
              "entity",
            );
          }

          if (serializableEqual(existing, entity)) {
            return data;
          }

          return replaceEntityData(
            data,
            existing,

            {
              parameters: cloneSerializable(
                entity.parameters,
                "entity.parameters",
              ),

              metadata: cloneSerializable(entity.metadata, "entity.metadata"),
            },
          );
        },

        options,
      );
    }

    /* =====================================================
     * ENTITY REMOVAL
     * =================================================== */

    function removeEntity(entityId, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.REMOVE_ENTITY,

        (data) => {
          const entity = requireEditableEntity(data, entityId);

          const document = requireDocument(data, entity.sketchId);

          if (
            entity.constraintIds.length > 0 ||
            isEntityReferenced(document, entityId)
          ) {
            fail(
              SKETCH_STORE_ERROR.REFERENCED_ENTITY,
              "Referenced entities cannot be removed.",
              "entityId",
            );
          }

          const next = {
            ...data,

            entitiesById: removeRecordKey(data.entitiesById, entityId),

            documentsById: updateDocumentRecord(
              data,
              entity.sketchId,

              {
                entityIds: document.entityIds.filter((id) => id !== entityId),
              },
            ),

            previewsByEntityId: removeRecordKey(
              data.previewsByEntityId,
              entityId,
            ),
          };

          validateMaterializedDocument(next, entity.sketchId);

          return next;
        },

        options,
      );
    }

    /* =====================================================
     * ENTITY VISIBILITY
     * =================================================== */

    function setEntityVisibility(entityId, visible, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.SET_ENTITY_VISIBILITY,

        (data) => {
          const entity = requireEditableEntity(data, entityId);

          assertBoolean(visible, "visible");

          if (entity.visible === visible) {
            return data;
          }

          return replaceEntityData(data, entity, { visible });
        },

        options,
      );
    }

    /* =====================================================
     * ENTITY LOCKING
     * =================================================== */

    function setEntityLocked(entityId, locked, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.SET_ENTITY_LOCKED,

        (data) => {
          const entity = requireEntity(data, entityId);

          requireEditableDocument(data, entity.sketchId);

          assertBoolean(locked, "locked");

          if (entity.locked === locked) {
            return data;
          }

          /*
           * Unlocking is intentionally permitted.
           * Otherwise locked entities could never
           * return to an editable state.
           */

          return replaceEntityData(data, entity, { locked });
        },

        options,
      );
    }

    /* =====================================================
     * CONSTRUCTION GEOMETRY FLAG
     * =================================================== */

    function setEntityConstruction(entityId, construction, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.SET_ENTITY_CONSTRUCTION,

        (data) => {
          const entity = requireEditableEntity(data, entityId);

          assertBoolean(construction, "construction");

          if (entity.construction === construction) {
            return data;
          }

          return replaceEntityData(data, entity, { construction });
        },

        options,
      );
    }

    /* =====================================================
     * SELECTION MODE ACTIONS
     * =================================================== */

    function setSelectionMode(mode, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.SET_SELECTION_MODE,

        (data) => {
          if (!Object.values(SKETCH_SELECTION_MODE).includes(mode)) {
            fail(
              SKETCH_STORE_ERROR.INVALID_SELECTION,
              "Unsupported selection mode.",
              "mode",
            );
          }

          if (data.selection.mode === mode) {
            return data;
          }

          return {
            ...data,

            selection: {
              ...data.selection,
              mode,
            },
          };
        },

        options,
      );
    }

    /* =====================================================
     * SINGLE AND MULTIPLE SELECTION
     * =================================================== */

    function selectEntities(
      entityIds,
      operation = SKETCH_SELECTION_OPERATION.REPLACE,
      options = {},
    ) {
      return transact(
        SKETCH_STORE_ACTION.SELECT_ENTITIES,

        (data) => {
          requireActiveDocument(data);

          const ids = validateIdentifierArray(
            entityIds,

            SKETCH_STORE_LIMITS.maximumSelectedEntities,

            "entityIds",
          );

          if (!Object.values(SKETCH_SELECTION_OPERATION).includes(operation)) {
            fail(
              SKETCH_STORE_ERROR.INVALID_SELECTION,
              "Unsupported selection operation.",
              "operation",
            );
          }

          for (const id of ids) {
            const entity = requireEntity(data, id);

            if (!isSelectableEntity(data, entity.id)) {
              fail(
                SKETCH_STORE_ERROR.INVALID_SELECTION,
                `Entity ${id} cannot be selected.`,
                "entityIds",
              );
            }
          }

          if (
            data.selection.mode === SKETCH_SELECTION_MODE.SINGLE &&
            ids.length > 1
          ) {
            fail(
              SKETCH_STORE_ERROR.INVALID_SELECTION,
              "Single selection accepts only one entity.",
              "entityIds",
            );
          }

          const selected = new Set(data.selection.ids);

          switch (operation) {
            case SKETCH_SELECTION_OPERATION.REPLACE:
              selected.clear();

              ids.forEach((id) => selected.add(id));

              break;

            case SKETCH_SELECTION_OPERATION.ADD:
              if (
                data.selection.mode === SKETCH_SELECTION_MODE.SINGLE &&
                ids.length > 0
              ) {
                selected.clear();
              }

              ids.forEach((id) => selected.add(id));

              break;

            case SKETCH_SELECTION_OPERATION.REMOVE:
              ids.forEach((id) => selected.delete(id));

              break;

            case SKETCH_SELECTION_OPERATION.TOGGLE:
              for (const id of ids) {
                if (selected.has(id)) {
                  selected.delete(id);
                } else {
                  if (data.selection.mode === SKETCH_SELECTION_MODE.SINGLE) {
                    selected.clear();
                  }

                  selected.add(id);
                }
              }

              break;

            default:
              break;
          }

          const nextIds = [...selected];

          const activeEntityId =
            [...ids].reverse().find((id) => selected.has(id)) ??
            (selected.has(data.selection.activeEntityId)
              ? data.selection.activeEntityId
              : (nextIds[nextIds.length - 1] ?? null));

          if (
            arraysEqual(nextIds, data.selection.ids) &&
            activeEntityId === data.selection.activeEntityId
          ) {
            return data;
          }

          return {
            ...data,

            selection: {
              mode: data.selection.mode,

              ids: nextIds,

              activeEntityId,
            },
          };
        },

        options,
      );
    }

    function selectEntity(
      entityId,
      operation = SKETCH_SELECTION_OPERATION.REPLACE,
      options = {},
    ) {
      return selectEntities([entityId], operation, options);
    }

    function clearSelection(options = {}) {
      return transact(
        SKETCH_STORE_ACTION.CLEAR_SELECTION,

        (data) => {
          const selection = clearSelectionValue(data);

          return selection === data.selection
            ? data
            : {
                ...data,
                selection,
              };
        },

        options,
      );
    }

    /* =====================================================
     * SERIALIZABLE PREVIEW REGISTRY
     * =================================================== */

    function registerPreview(preview, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.REGISTER_PREVIEW,

        (data) => {
          requireActiveDocument(data);

          assertValidationReport(
            validateSketchPreviewDescriptor(preview),

            SKETCH_STORE_ERROR.INVALID_PREVIEW,

            "Invalid canonical preview descriptor.",

            "preview",
          );

          const entity = requireEntity(data, preview.entityId);

          if (!isSelectableEntity(data, entity.id)) {
            fail(
              SKETCH_STORE_ERROR.INVALID_PREVIEW,
              "Preview entity is inactive or hidden.",
              "preview.entityId",
            );
          }

          if (preview.status === SKETCH_PREVIEW_STATUS.INVALID) {
            fail(
              SKETCH_STORE_ERROR.INVALID_PREVIEW,
              "Invalid previews cannot be registered.",
              "preview.status",
            );
          }

          assertValidationReport(
            validateSketchPreviewCompatibility(preview, entity),

            SKETCH_STORE_ERROR.INVALID_PREVIEW,

            "Preview does not match the current entity revision.",

            "preview",
          );

          for (const existing of Object.values(data.previewsByEntityId)) {
            if (
              existing.id === preview.id &&
              existing.entityId !== preview.entityId
            ) {
              fail(
                SKETCH_STORE_ERROR.DUPLICATE_IDENTIFIER,
                "Preview identifier already exists.",
                "preview.id",
              );
            }
          }

          assertValidationReport(
            validatePreviewBudget({
              objects: 1,

              vertices: preview.points.length,

              verticesPerEntity: preview.points.length,

              segments: getPreviewSegmentCount(preview),
            }),

            SKETCH_STORE_ERROR.RESOURCE_LIMIT_EXCEEDED,

            "Preview exceeds the shared resource budget.",

            "preview",
          );

          const existing = data.previewsByEntityId[preview.entityId];

          if (existing && serializableEqual(existing, preview)) {
            return data;
          }

          return {
            ...data,

            previewsByEntityId: {
              ...data.previewsByEntityId,

              [preview.entityId]: deepFreeze(
                cloneSerializable(preview, "preview"),
              ),
            },
          };
        },

        options,
      );
    }

    function removePreview(entityId, options = {}) {
      return transact(
        SKETCH_STORE_ACTION.REMOVE_PREVIEW,

        (data) => {
          assertIdentifier(entityId, "entityId");

          const previews = removeRecordKey(data.previewsByEntityId, entityId);

          return previews === data.previewsByEntityId
            ? data
            : {
                ...data,

                previewsByEntityId: previews,
              };
        },

        options,
      );
    }

    function clearPreviews(options = {}) {
      return transact(
        SKETCH_STORE_ACTION.CLEAR_PREVIEWS,

        (data) =>
          Object.keys(data.previewsByEntityId).length === 0
            ? data
            : {
                ...data,

                previewsByEntityId: EMPTY_RECORD,
              },

        options,
      );
    }

    /* =====================================================
     * DISABLED EXECUTION ENTRY POINTS
     * =================================================== */

    function rejectExecution() {
      return createFailure(
        new SketchStoreError(
          SKETCH_STORE_ERROR.EXECUTION_DISABLED,

          "Interactive CAD execution is disabled during the sketch state foundation phase.",
        ),

        get().data.revision,
      );
    }

    /* =====================================================
     * RESET AND CLEANUP
     * =================================================== */

    function reset(options = {}) {
      return transact(
        SKETCH_STORE_ACTION.RESET,

        (data) => createInitialSketchState(data.revision),

        options,

        { allowDisposed: true },
      );
    }

    function cleanup(options = {}) {
      return transact(
        SKETCH_STORE_ACTION.CLEANUP,

        (data) => {
          if (data.status === SKETCH_STORE_STATUS.DISPOSED) {
            return data;
          }

          return {
            ...createInitialSketchState(data.revision),

            status: SKETCH_STORE_STATUS.DISPOSED,
          };
        },

        options,

        { allowDisposed: true },
      );
    }

    /* =====================================================
     * READ-ONLY QUERY ACTIONS
     * =================================================== */

    function getDocument(sketchId) {
      return materializeSketchDocument(get().data, sketchId);
    }

    function getActiveDocument() {
      const data = get().data;

      return materializeSketchDocument(data, data.activeSketchId);
    }

    function getEntity(entityId) {
      const data = get().data;

      return hasOwn(data.entitiesById, entityId)
        ? data.entitiesById[entityId]
        : null;
    }

    function getSnapshot() {
      /*
       * Immutable snapshot only.
       * No Zustand functions are included.
       */

      return get().data;
    }

    function getResourceUsage() {
      return inspectSketchStoreResources(get().data);
    }

    function validateState() {
      return validateSketchStoreState(get().data);
    }

    /* =====================================================
     * STABLE ACTION REGISTRY
     * =================================================== */

    const actions = Object.freeze({
      createDocument,
      registerDocument,

      activateDocument,
      deactivateDocument,

      setDocumentStatus,
      removeDocument,

      setConstructionPlane,
      setActiveTool,

      beginDraft,
      addDraftPoint,
      updateDraftPoint,
      removeDraftPoint,

      setDraftParameters,
      setDraftConstruction,
      cancelDraft,

      registerEntity,
      replaceEntity,
      removeEntity,

      setEntityVisibility,
      setEntityLocked,
      setEntityConstruction,

      setSelectionMode,
      selectEntity,
      selectEntities,
      clearSelection,

      registerPreview,
      removePreview,
      clearPreviews,

      commitDraft: rejectExecution,
      executePrimitive: rejectExecution,
      executeCommand: rejectExecution,
      solveConstraints: rejectExecution,
      persistProject: rejectExecution,
      integrateWorkspace: rejectExecution,

      reset,
      cleanup,

      getDocument,
      getActiveDocument,
      getEntity,

      getSnapshot,
      getResourceUsage,
      validateState,
    });

    return {
      data: createInitialSketchState(),
      actions,
    };
  };
}

/* =========================================================
 * READ-ONLY STORE API
 * ======================================================= */

function createReadonlyStateReader(api) {
  let previousState = null;
  let previousView = null;

  return function readState() {
    const state = api.getState();

    if (state !== previousState) {
      previousState = state;

      previousView = Object.freeze({
        data: state.data,
        actions: state.actions,
      });
    }

    return previousView;
  };
}

function createReadonlySubscription(api) {
  return function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("Subscriber must be a function.");
    }

    return api.subscribe((state, previousState) => {
      listener(
        Object.freeze({
          data: state.data,
          actions: state.actions,
        }),

        Object.freeze({
          data: previousState.data,
          actions: previousState.actions,
        }),
      );
    });
  };
}

/* =========================================================
 * ISOLATED VANILLA STORE FACTORY
 * ======================================================= */

/**
 * Intended for isolated diagnostics and controlled
 * state-management consumers.
 *
 * No raw setState method is exposed.
 */

export function createSketchStore() {
  const api = createStore(createSketchStateCreator());

  return Object.freeze({
    getState: createReadonlyStateReader(api),

    subscribe: createReadonlySubscription(api),
  });
}

/* =========================================================
 * REACT ZUSTAND STORE
 * ======================================================= */

const internalSketchStore = create(createSketchStateCreator());

const readReactStore = createReadonlyStateReader(internalSketchStore);

const subscribeReactStore = createReadonlySubscription(internalSketchStore);

/**
 * A selector is mandatory to prevent accidental
 * subscription to the complete store.
 */

export function useSketchStore(selector) {
  if (typeof selector !== "function") {
    throw new TypeError("useSketchStore requires a selector function.");
  }

  return internalSketchStore((state) => {
    /*
     * Pass a frozen root view to selectors.
     * The internal Zustand root is not exposed.
     */

    return selector(
      Object.freeze({
        data: state.data,
        actions: state.actions,
      }),
    );
  });
}

Object.defineProperties(useSketchStore, {
  getState: {
    value: readReactStore,
    writable: false,
    configurable: false,
  },

  subscribe: {
    value: subscribeReactStore,
    writable: false,
    configurable: false,
  },
});

Object.freeze(useSketchStore);

/* =========================================================
 * BASIC OPTIMIZED SELECTORS
 * ======================================================= */

export const selectSketchData = (state) => state.data;

export const selectSketchActions = (state) => state.actions;

export const selectSketchRevision = (state) => state.data.revision;

export const selectSketchStoreStatus = (state) => state.data.status;

export const selectSketchDocumentIds = (state) => state.data.documentIds;

export const selectSketchDocumentRegistry = (state) => state.data.documentsById;

export const selectSketchEntityRegistry = (state) => state.data.entitiesById;

export const selectActiveSketchId = (state) => state.data.activeSketchId;

export const selectActiveSketch = (state) => {
  const { activeSketchId, documentsById } = state.data;

  return activeSketchId && hasOwn(documentsById, activeSketchId)
    ? documentsById[activeSketchId]
    : null;
};

export const selectConstructionPlane = (state) => state.data.constructionPlane;

export const selectActiveSketchTool = (state) => state.data.activeTool;

export const selectSketchDraft = (state) => state.data.draft;

export const selectDraftStatus = (state) => state.data.draft.status;

export const selectDraftPoints = (state) => state.data.draft.points;

export const selectDraftParameters = (state) => state.data.draft.parameters;

export const selectDraftValidation = (state) => state.data.draft.validation;

export const selectHasActiveDraft = (state) =>
  state.data.draft.status !== SKETCH_DRAFT_STATUS.IDLE;

export const selectIsDraftValid = (state) => state.data.draft.validation.valid;

export const selectSketchSelection = (state) => state.data.selection;

export const selectSelectionMode = (state) => state.data.selection.mode;

export const selectSelectedEntityIds = (state) => state.data.selection.ids;

export const selectSelectedEntityCount = (state) =>
  state.data.selection.ids.length;

export const selectActiveEntityId = (state) =>
  state.data.selection.activeEntityId;

export const selectActiveEntity = (state) => {
  const id = state.data.selection.activeEntityId;

  return id && hasOwn(state.data.entitiesById, id)
    ? state.data.entitiesById[id]
    : null;
};

export const selectPreviewRegistry = (state) => state.data.previewsByEntityId;

export const selectLastSketchAction = (state) => state.data.lastAction;

export const selectSketchExecutionEnabled = () => false;

export const selectSketchPersistenceEnabled = () => false;

export const selectHasActiveSketch = (state) =>
  state.data.activeSketchId !== null;

export const selectSketchDocumentCount = (state) =>
  state.data.documentIds.length;

export const selectActiveSketchEntityIds = (state) =>
  selectActiveSketch(state)?.entityIds ?? EMPTY_ARRAY;

/* =========================================================
 * PARAMETERIZED SELECTORS
 * ======================================================= */

export function createSelectSketchDocument(sketchId) {
  return (state) =>
    hasOwn(state.data.documentsById, sketchId)
      ? state.data.documentsById[sketchId]
      : null;
}

export function createSelectSketchEntity(entityId) {
  return (state) =>
    hasOwn(state.data.entitiesById, entityId)
      ? state.data.entitiesById[entityId]
      : null;
}

export function createSelectSketchPreview(entityId) {
  return (state) =>
    hasOwn(state.data.previewsByEntityId, entityId)
      ? state.data.previewsByEntityId[entityId]
      : null;
}

export function createSelectIsEntitySelected(entityId) {
  return (state) => state.data.selection.ids.includes(entityId);
}

/* =========================================================
 * MEMOIZED ENTITY COLLECTION SELECTORS
 * ======================================================= */

function createEntityCollectionSelector(selectIds, predicate = () => true) {
  let previousResult = EMPTY_ARRAY;

  let previousIds = null;

  let previousRegistry = null;

  return (state) => {
    const ids = selectIds(state);

    const registry = state.data.entitiesById;

    if (ids === previousIds && registry === previousRegistry) {
      return previousResult;
    }

    const next = [];

    for (const id of ids) {
      if (!hasOwn(registry, id)) {
        continue;
      }

      const entity = registry[id];

      if (predicate(entity)) {
        next.push(entity);
      }
    }

    previousIds = ids;
    previousRegistry = registry;

    if (!arraysEqual(next, previousResult)) {
      previousResult = Object.freeze(next);
    }

    return previousResult;
  };
}

export function createSelectActiveSketchEntities() {
  return createEntityCollectionSelector(selectActiveSketchEntityIds);
}

export function createSelectSelectedEntities() {
  return createEntityCollectionSelector(selectSelectedEntityIds);
}

export function createSelectVisibleSketchEntities() {
  return createEntityCollectionSelector(
    selectActiveSketchEntityIds,

    (entity) =>
      entity.visible === true &&
      entity.status !== SKETCH_ENTITY_STATUS.ARCHIVED,
  );
}

export function createSelectConstructionEntities() {
  return createEntityCollectionSelector(
    selectActiveSketchEntityIds,

    (entity) => entity.construction === true,
  );
}

export function createSelectLockedEntities() {
  return createEntityCollectionSelector(
    selectActiveSketchEntityIds,

    (entity) => entity.locked === true,
  );
}

export function createSelectEntitiesByType(type) {
  if (!SKETCH_ENTITY_TYPES.includes(type)) {
    throw new TypeError("Unsupported sketch entity type.");
  }

  return createEntityCollectionSelector(
    selectActiveSketchEntityIds,

    (entity) => entity.type === type,
  );
}

/* =========================================================
 * MEMOIZED DOCUMENT SELECTOR
 * ======================================================= */

export function createSelectActiveCanonicalDocument() {
  const selectEntities = createSelectActiveSketchEntities();

  let previousDocument = null;
  let previousEntities = EMPTY_ARRAY;
  let previousResult = null;

  return (state) => {
    const document = selectActiveSketch(state);

    if (!document) {
      previousDocument = null;
      previousEntities = EMPTY_ARRAY;
      previousResult = null;

      return null;
    }

    const entities = selectEntities(state);

    if (previousDocument === document && previousEntities === entities) {
      return previousResult;
    }

    const { entityIds, ...fields } = document;

    previousDocument = document;
    previousEntities = entities;

    previousResult = deepFreeze({
      ...fields,
      entities,
    });

    return previousResult;
  };
}

/* =========================================================
 * CONVENIENCE REACT HOOKS
 * ======================================================= */

export function useSketchActions() {
  return useSketchStore(selectSketchActions);
}

export function useActiveSketchId() {
  return useSketchStore(selectActiveSketchId);
}

export function useActiveSketchTool() {
  return useSketchStore(selectActiveSketchTool);
}

export function useSketchDraft() {
  return useSketchStore(selectSketchDraft);
}

export function useSketchSelection() {
  return useSketchStore(selectSketchSelection);
}

export function useSketchConstructionPlane() {
  return useSketchStore(selectConstructionPlane);
}

/* =========================================================
 * RESTRICTION DIAGNOSTICS
 * ======================================================= */

export function inspectSketchStoreRestrictions() {
  const checks = SKETCH_STORE_RESTRICTED_CAPABILITIES.map((capability) => ({
    capability,

    configured: hasOwn(BASIC_TOOLS_FEATURES, capability),

    disabled: BASIC_TOOLS_FEATURES[capability] === false,
  }));

  return deepFreeze({
    valid: checks.every((check) => check.configured && check.disabled),

    checks,

    localExecutionDisabled: SKETCH_STORE_EXECUTION_ENABLED === false,

    persistenceEnabled: false,
    workspaceIntegrationEnabled: false,

    applicationWideRestrictionsVerified: false,
  });
}

/* =========================================================
 * DEPENDENCY COMPATIBILITY DIAGNOSTICS
 * ======================================================= */

export function inspectSketchStoreDependencies() {
  const checks = [
    {
      id: "zustand-react",

      passed: typeof create === "function",
    },
    {
      id: "zustand-vanilla",

      passed: typeof createStore === "function",
    },
    {
      id: "right-handed-coordinates",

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

      passed: SKETCH_ENTITY_TYPES.every((type) =>
        Object.values(SKETCH_PRIMITIVE).includes(type),
      ),
    },
    {
      id: "canonical-document-validator",

      passed: typeof validateSketchDocument === "function",
    },
    {
      id: "canonical-entity-validator",

      passed: typeof validateSketchEntity === "function",
    },
    {
      id: "canonical-preview-validator",

      passed: typeof validateSketchPreviewDescriptor === "function",
    },
    {
      id: "serialization-validator",

      passed: typeof validateSerializablePayload === "function",
    },
    {
      id: "resource-budget-validator",

      passed: typeof validateResourceBudget === "function",
    },
    {
      id: "entity-resource-limits",

      passed:
        SKETCH_STORE_LIMITS.maximumEntitiesPerDocument <=
        SKETCH_TYPE_LIMITS.maximumEntities,
    },
    {
      id: "preview-resource-limits",

      passed:
        SKETCH_STORE_LIMITS.maximumVerticesPerPreview <=
        SKETCH_TYPE_LIMITS.maximumPreviewVertices,
    },
  ].map((check) => ({
    ...check,

    status: check.passed ? "passed" : "failed",
  }));

  const modules = [
    ["sketchUtils", sketchUtils],
    ["line", linePrimitive],
    ["polyline", polylinePrimitive],
    ["circle", circlePrimitive],
    ["arc", arcPrimitive],
    ["ellipse", ellipsePrimitive],
    ["spline", splinePrimitive],
    ["workspaceStore", workspaceStoreModule],
  ].map(([name, module]) => ({
    name,

    loaded: module !== null && typeof module === "object",

    exportCount: Object.keys(module).length,

    semanticCompatibilityVerified: false,

    status: "unverified",
  }));

  return deepFreeze({
    valid: checks.every((check) => check.passed),

    checks,
    modules,

    workspaceStateSynchronized: false,
    primitiveExecutionIntegrated: false,

    semanticIntegrationVerified: false,
  });
}

/* =========================================================
 * ISOLATED DIAGNOSTIC FIXTURES
 * ======================================================= */

function createDiagnosticStore() {
  const store = createSketchStore();

  const { actions } = store.getState();

  const plane = createSketchConstructionPlane({
    id: "diagnostic-plane-xz",
    type: "XZ",
  });

  const document = createSketchDocument({
    id: "diagnostic-sketch-001",
    plane,
  });

  const registered = actions.registerDocument(document);

  if (!registered.ok) {
    throw new Error(registered.error.message);
  }

  const activated = actions.activateDocument(document.id);

  if (!activated.ok) {
    throw new Error(activated.error.message);
  }

  return {
    store,
    actions,
    document,
    plane,
  };
}

function createDiagnosticEntity(fixture, overrides = {}) {
  return createSketchEntity({
    id: "diagnostic-entity-001",

    sketchId: fixture.document.id,

    planeId: fixture.plane.id,

    type: SKETCH_ENTITY_TYPE.LINE,

    parameters: {
      start: [0, 0],
      end: [10, 0],
    },

    ...overrides,
  });
}

function registerDiagnosticEntity(fixture, overrides = {}) {
  const entity = createDiagnosticEntity(fixture, overrides);

  const result = fixture.actions.registerEntity(entity);

  if (!result.ok) {
    throw new Error(result.error.message);
  }

  return entity;
}

function createDiagnosticPreview(entity) {
  return {
    id: `preview-${entity.id}`,

    entityId: entity.id,

    entityRevision: entity.revision,

    planeId: entity.planeId,

    type: "line-strip",

    status: "defined",

    mode: "descriptor-only",

    points: [
      [0, 0],
      [10, 0],
    ],

    closed: false,

    lengthUnit: "mm",

    executionEnabled: false,
    exactGeometry: false,
  };
}

/* =========================================================
 * ISOLATED SELF-CHECKS
 * ======================================================= */

export function runSketchStoreSelfChecks() {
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

        message:
          error instanceof Error ? error.message : "Unknown diagnostic error.",
      });
    }
  }

  /* -------------------------------------------------------
   * Initialization and isolation
   * ----------------------------------------------------- */

  check("initial-state", () => {
    const store = createSketchStore();

    const { data } = store.getState();

    return (
      data.revision === 0 &&
      data.activeSketchId === null &&
      data.documentIds.length === 0 &&
      data.executionEnabled === false
    );
  });

  check("initial-state-integrity", () => {
    const store = createSketchStore();

    return store.getState().actions.validateState().valid;
  });

  check("store-instance-isolation", () => {
    const first = createDiagnosticStore();

    const second = createSketchStore();

    return (
      first.store.getState().data.documentIds.length === 1 &&
      second.getState().data.documentIds.length === 0
    );
  });

  check("raw-set-state-not-exposed", () => {
    const store = createSketchStore();

    return (
      typeof store.setState === "undefined" &&
      typeof useSketchStore.setState === "undefined"
    );
  });

  check("immutable-root-view", () => {
    const store = createSketchStore();

    return Object.isFrozen(store.getState());
  });

  check("immutable-data-snapshot", () => {
    const fixture = createDiagnosticStore();

    const snapshot = fixture.actions.getSnapshot();

    return (
      Object.isFrozen(snapshot) &&
      Object.isFrozen(snapshot.documentsById) &&
      Object.isFrozen(snapshot.documentIds)
    );
  });

  /* -------------------------------------------------------
   * Document registry
   * ----------------------------------------------------- */

  check("document-registration", () => {
    const fixture = createDiagnosticStore();

    return (
      fixture.actions.getDocument(fixture.document.id).id ===
      fixture.document.id
    );
  });

  check("duplicate-document-rejected", () => {
    const fixture = createDiagnosticStore();

    const result = fixture.actions.registerDocument(fixture.document);

    return (
      !result.ok &&
      result.error.code === SKETCH_STORE_ERROR.DUPLICATE_IDENTIFIER
    );
  });

  check("active-document-management", () => {
    const fixture = createDiagnosticStore();

    return fixture.actions.getActiveDocument().id === fixture.document.id;
  });

  check("invalid-active-document-rejected", () => {
    const fixture = createDiagnosticStore();

    return !fixture.actions.activateDocument("missing-sketch").ok;
  });

  check("document-deactivation", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.deactivateDocument();

    return fixture.store.getState().data.activeSketchId === null;
  });

  check("document-archive", () => {
    const fixture = createDiagnosticStore();

    const result = fixture.actions.setDocumentStatus(
      fixture.document.id,

      SKETCH_DOCUMENT_STATUS.ARCHIVED,
    );

    return result.ok && fixture.store.getState().data.activeSketchId === null;
  });

  check("archived-document-activation-rejected", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setDocumentStatus(
      fixture.document.id,

      SKETCH_DOCUMENT_STATUS.ARCHIVED,
    );

    return !fixture.actions.activateDocument(fixture.document.id).ok;
  });

  check("document-restoration", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setDocumentStatus(
      fixture.document.id,

      SKETCH_DOCUMENT_STATUS.ARCHIVED,
    );

    const restored = fixture.actions.setDocumentStatus(
      fixture.document.id,

      SKETCH_DOCUMENT_STATUS.DEFINED,
    );

    return (
      restored.ok && fixture.actions.activateDocument(fixture.document.id).ok
    );
  });

  check("non-archived-removal-rejected", () => {
    const fixture = createDiagnosticStore();

    return !fixture.actions.removeDocument(fixture.document.id).ok;
  });

  check("archived-document-removal", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setDocumentStatus(
      fixture.document.id,

      SKETCH_DOCUMENT_STATUS.ARCHIVED,
    );

    return (
      fixture.actions.removeDocument(fixture.document.id).ok &&
      fixture.store.getState().data.documentIds.length === 0
    );
  });

  /* -------------------------------------------------------
   * Construction planes
   * ----------------------------------------------------- */

  check("construction-plane-update", () => {
    const fixture = createDiagnosticStore();

    const plane = createSketchConstructionPlane({
      id: "diagnostic-plane-xy",
      type: "XY",
    });

    const result = fixture.actions.setConstructionPlane(plane);

    return result.ok && fixture.actions.getActiveDocument().plane.type === "XY";
  });

  check("populated-plane-change-rejected", () => {
    const fixture = createDiagnosticStore();

    registerDiagnosticEntity(fixture);

    const plane = createSketchConstructionPlane({
      type: "YZ",
    });

    return !fixture.actions.setConstructionPlane(plane).ok;
  });

  /* -------------------------------------------------------
   * Active tool and draft management
   * ----------------------------------------------------- */

  check("active-tool-selection", () => {
    const fixture = createDiagnosticStore();

    return (
      fixture.actions.setActiveTool(SKETCH_ENTITY_TYPE.LINE).ok &&
      fixture.store.getState().data.activeTool === "line"
    );
  });

  check("unsupported-tool-rejected", () => {
    const fixture = createDiagnosticStore();

    return !fixture.actions.setActiveTool("extrude").ok;
  });

  check("draft-initialization", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setActiveTool("line");

    return fixture.actions.beginDraft({
      id: "draft-001",
      type: "line",
    }).ok;
  });

  check("draft-without-tool-rejected", () => {
    const fixture = createDiagnosticStore();

    return !fixture.actions.beginDraft({
      id: "draft-001",
      type: "line",
    }).ok;
  });

  check("draft-point-validation", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginDraft({
      id: "draft-001",
      type: "line",
    });

    return (
      fixture.actions.addDraftPoint([0, 0]).ok &&
      !fixture.actions.addDraftPoint([Infinity, 0]).ok
    );
  });

  check("duplicate-draft-point-rejected", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginDraft({
      id: "draft-001",
      type: "line",
    });

    fixture.actions.addDraftPoint([0, 0]);

    const result = fixture.actions.addDraftPoint([0, 0]);

    return (
      !result.ok && result.error.code === SKETCH_STORE_ERROR.DUPLICATE_POINT
    );
  });

  check("draft-point-budget", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginDraft({
      id: "draft-001",
      type: "line",
    });

    fixture.actions.addDraftPoint([0, 0]);
    fixture.actions.addDraftPoint([10, 0]);

    return !fixture.actions.addDraftPoint([20, 0]).ok;
  });

  check("valid-draft-parameters", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginDraft({
      id: "draft-001",
      type: "line",
    });

    const result = fixture.actions.setDraftParameters({
      start: [0, 0],
      end: [10, 0],
    });

    return result.ok && fixture.store.getState().data.draft.validation.valid;
  });

  check("invalid-draft-parameters-retained", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginDraft({
      id: "draft-001",
      type: "line",
    });

    const result = fixture.actions.setDraftParameters({
      start: [0, 0],
      end: [0, 0],
    });

    return (
      result.ok &&
      fixture.store.getState().data.draft.status === SKETCH_DRAFT_STATUS.INVALID
    );
  });

  check("point-update-invalidates-parameters", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginDraft({
      id: "draft-001",
      type: "line",
    });

    fixture.actions.addDraftPoint([0, 0]);
    fixture.actions.addDraftPoint([10, 0]);

    fixture.actions.setDraftParameters({
      start: [0, 0],
      end: [10, 0],
    });

    fixture.actions.updateDraftPoint(1, [20, 0]);

    return fixture.store.getState().data.draft.parameters === null;
  });

  check("tool-change-clears-draft", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginDraft({
      id: "draft-001",
      type: "line",
    });

    fixture.actions.setActiveTool("circle");

    return (
      fixture.store.getState().data.draft.status === SKETCH_DRAFT_STATUS.IDLE
    );
  });

  check("draft-cancellation", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.setActiveTool("line");

    fixture.actions.beginDraft({
      id: "draft-001",
      type: "line",
    });

    fixture.actions.cancelDraft();

    return fixture.store.getState().data.draft.id === null;
  });

  /* -------------------------------------------------------
   * Entity registry
   * ----------------------------------------------------- */

  check("entity-registration", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    return fixture.actions.getEntity(entity.id).id === entity.id;
  });

  check("duplicate-entity-rejected", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    return !fixture.actions.registerEntity(entity).ok;
  });

  check("entity-immutability", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    const stored = fixture.actions.getEntity(entity.id);

    return (
      Object.isFrozen(stored) &&
      Object.isFrozen(stored.parameters) &&
      Object.isFrozen(stored.parameters.start)
    );
  });

  check("entity-removal", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    return (
      fixture.actions.removeEntity(entity.id).ok &&
      fixture.actions.getEntity(entity.id) === null
    );
  });

  check("entity-locking", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    return (
      fixture.actions.setEntityLocked(entity.id, true).ok &&
      fixture.actions.getEntity(entity.id).locked
    );
  });

  check("locked-entity-removal-rejected", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    fixture.actions.setEntityLocked(entity.id, true);

    return !fixture.actions.removeEntity(entity.id).ok;
  });

  check("entity-unlocking", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    fixture.actions.setEntityLocked(entity.id, true);

    return (
      fixture.actions.setEntityLocked(entity.id, false).ok &&
      !fixture.actions.getEntity(entity.id).locked
    );
  });

  check("construction-geometry-flag", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    return (
      fixture.actions.setEntityConstruction(entity.id, true).ok &&
      fixture.actions.getEntity(entity.id).construction
    );
  });

  check("entity-replacement", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    const result = fixture.actions.replaceEntity({
      ...entity,

      parameters: {
        start: [0, 0],
        end: [20, 0],
      },
    });

    return (
      result.ok && fixture.actions.getEntity(entity.id).parameters.end[0] === 20
    );
  });

  /* -------------------------------------------------------
   * Selection management
   * ----------------------------------------------------- */

  check("single-selection", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    return (
      fixture.actions.selectEntity(entity.id).ok &&
      fixture.store.getState().data.selection.activeEntityId === entity.id
    );
  });

  check("multiple-selection", () => {
    const fixture = createDiagnosticStore();

    const first = registerDiagnosticEntity(fixture);

    const second = registerDiagnosticEntity(fixture, {
      id: "diagnostic-entity-002",
    });

    fixture.actions.setSelectionMode(SKETCH_SELECTION_MODE.MULTIPLE);

    return (
      fixture.actions.selectEntities([first.id, second.id]).ok &&
      fixture.store.getState().data.selection.ids.length === 2
    );
  });

  check("single-selection-limit", () => {
    const fixture = createDiagnosticStore();

    const first = registerDiagnosticEntity(fixture);

    const second = registerDiagnosticEntity(fixture, {
      id: "diagnostic-entity-002",
    });

    return !fixture.actions.selectEntities([first.id, second.id]).ok;
  });

  check("duplicate-selection-rejected", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    return !fixture.actions.selectEntities([entity.id, entity.id]).ok;
  });

  check("hidden-entity-selection-cleanup", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    fixture.actions.selectEntity(entity.id);

    fixture.actions.setEntityVisibility(entity.id, false);

    return fixture.store.getState().data.selection.ids.length === 0;
  });

  check("removed-entity-selection-cleanup", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    fixture.actions.selectEntity(entity.id);

    fixture.actions.removeEntity(entity.id);

    return fixture.store.getState().data.selection.activeEntityId === null;
  });

  /* -------------------------------------------------------
   * Preview management
   * ----------------------------------------------------- */

  check("preview-registration", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    const preview = createDiagnosticPreview(entity);

    return fixture.actions.registerPreview(preview).ok;
  });

  check("stale-preview-rejected", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    const preview = {
      ...createDiagnosticPreview(entity),

      entityRevision: entity.revision + 1,
    };

    return !fixture.actions.registerPreview(preview).ok;
  });

  check("entity-change-clears-preview", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    const registered = fixture.actions.registerPreview(
      createDiagnosticPreview(entity),
    );

    if (!registered.ok) {
      return false;
    }

    fixture.actions.setEntityConstruction(entity.id, true);

    return (
      Object.keys(fixture.store.getState().data.previewsByEntityId).length === 0
    );
  });

  check("preview-clear", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    const registered = fixture.actions.registerPreview(
      createDiagnosticPreview(entity),
    );

    if (!registered.ok) {
      return false;
    }

    fixture.actions.clearPreviews();

    return (
      Object.keys(fixture.store.getState().data.previewsByEntityId).length === 0
    );
  });

  /* -------------------------------------------------------
   * Revision and transaction safety
   * ----------------------------------------------------- */

  check("revision-increment", () => {
    const fixture = createDiagnosticStore();

    const before = fixture.actions.getSnapshot().revision;

    fixture.actions.setActiveTool("line");

    return fixture.actions.getSnapshot().revision === before + 1;
  });

  check("stale-revision-rejected", () => {
    const fixture = createDiagnosticStore();

    const result = fixture.actions.setActiveTool(
      "line",

      { expectedRevision: 0 },
    );

    return (
      !result.ok && result.error.code === SKETCH_STORE_ERROR.REVISION_CONFLICT
    );
  });

  check("failed-mutation-preserves-state", () => {
    const fixture = createDiagnosticStore();

    const before = fixture.actions.getSnapshot();

    fixture.actions.setActiveTool("unsupported-tool");

    return before === fixture.actions.getSnapshot();
  });

  check("no-op-preserves-revision", () => {
    const fixture = createDiagnosticStore();

    const before = fixture.actions.getSnapshot();

    const result = fixture.actions.setActiveTool(TOOL_ID.SELECT);

    return (
      result.ok && !result.changed && before === fixture.actions.getSnapshot()
    );
  });

  check("no-op-does-not-notify-subscriber", () => {
    const fixture = createDiagnosticStore();

    let notifications = 0;

    const unsubscribe = fixture.store.subscribe(() => {
      notifications += 1;
    });

    fixture.actions.setActiveTool(TOOL_ID.SELECT);

    unsubscribe();

    return notifications === 0;
  });

  check("reentrant-mutation-rejected", () => {
    const fixture = createDiagnosticStore();

    let nestedResult = null;

    const unsubscribe = fixture.store.subscribe(() => {
      nestedResult = fixture.actions.setActiveTool("circle");
    });

    fixture.actions.setActiveTool("line");

    unsubscribe();

    return nestedResult !== null && nestedResult.ok === false;
  });

  /* -------------------------------------------------------
   * Selector stability
   * ----------------------------------------------------- */

  check("stable-action-reference", () => {
    const fixture = createDiagnosticStore();

    const before = fixture.store.getState().actions;

    fixture.actions.setActiveTool("line");

    return before === fixture.store.getState().actions;
  });

  check("memoized-entity-selector", () => {
    const fixture = createDiagnosticStore();

    registerDiagnosticEntity(fixture);

    const selector = createSelectActiveSketchEntities();

    const before = selector(fixture.store.getState());

    fixture.actions.setActiveTool("line");

    const after = selector(fixture.store.getState());

    return before === after;
  });

  check("memoized-document-selector", () => {
    const fixture = createDiagnosticStore();

    const selector = createSelectActiveCanonicalDocument();

    const before = selector(fixture.store.getState());

    fixture.actions.setActiveTool("line");

    const after = selector(fixture.store.getState());

    return before === after;
  });

  /* -------------------------------------------------------
   * Serialization and restrictions
   * ----------------------------------------------------- */

  check("serializable-snapshot", () => {
    const fixture = createDiagnosticStore();

    registerDiagnosticEntity(fixture);

    return validateSerializablePayload(fixture.actions.getSnapshot()).valid;
  });

  check("draft-execution-blocked", () => {
    const fixture = createDiagnosticStore();

    const result = fixture.actions.commitDraft();

    return (
      !result.ok && result.error.code === SKETCH_STORE_ERROR.EXECUTION_DISABLED
    );
  });

  check("command-execution-blocked", () => {
    const fixture = createDiagnosticStore();

    return !fixture.actions.executeCommand().ok;
  });

  check("constraint-solving-blocked", () => {
    const fixture = createDiagnosticStore();

    return !fixture.actions.solveConstraints().ok;
  });

  check("project-persistence-blocked", () => {
    const fixture = createDiagnosticStore();

    return !fixture.actions.persistProject().ok;
  });

  /* -------------------------------------------------------
   * Reset and cleanup
   * ----------------------------------------------------- */

  check("store-reset", () => {
    const fixture = createDiagnosticStore();

    registerDiagnosticEntity(fixture);

    const revision = fixture.actions.getSnapshot().revision;

    const result = fixture.actions.reset();

    const snapshot = fixture.actions.getSnapshot();

    return (
      result.ok &&
      snapshot.documentIds.length === 0 &&
      snapshot.activeSketchId === null &&
      snapshot.revision === revision + 1
    );
  });

  check("store-cleanup", () => {
    const fixture = createDiagnosticStore();

    registerDiagnosticEntity(fixture);

    fixture.actions.cleanup();

    const snapshot = fixture.actions.getSnapshot();

    return (
      snapshot.status === SKETCH_STORE_STATUS.DISPOSED &&
      snapshot.documentIds.length === 0 &&
      Object.keys(snapshot.entitiesById).length === 0
    );
  });

  check("disposed-store-mutation-rejected", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.cleanup();

    const result = fixture.actions.setActiveTool("line");

    return (
      !result.ok && result.error.code === SKETCH_STORE_ERROR.STORE_DISPOSED
    );
  });

  check("disposed-store-reset", () => {
    const fixture = createDiagnosticStore();

    fixture.actions.cleanup();

    return (
      fixture.actions.reset().ok &&
      fixture.actions.getSnapshot().status === SKETCH_STORE_STATUS.IDLE
    );
  });

  check("final-state-integrity", () => {
    const fixture = createDiagnosticStore();

    const entity = registerDiagnosticEntity(fixture);

    fixture.actions.selectEntity(entity.id);

    return fixture.actions.validateState().valid;
  });

  check("dependency-contracts", () => {
    return inspectSketchStoreDependencies().valid;
  });

  check("restricted-capabilities", () => {
    return inspectSketchStoreRestrictions().valid;
  });

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: SKETCH_STORE_VERSION,
    phase: SKETCH_STORE_PHASE,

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

    applicationIntegrationVerified: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * STORE INTEGRATION DIAGNOSTICS
 * ======================================================= */

export function runSketchStoreDiagnostics() {
  const dependencies = inspectSketchStoreDependencies();

  const restrictions = inspectSketchStoreRestrictions();

  const selfChecks = runSketchStoreSelfChecks();

  const currentState = validateSketchStoreState(readReactStore().data);

  const passed =
    dependencies.valid &&
    restrictions.valid &&
    selfChecks.passed &&
    currentState.valid;

  return deepFreeze({
    version: SKETCH_STORE_VERSION,
    phase: SKETCH_STORE_PHASE,

    status: passed ? "isolated-checks-passed" : "failed",

    metadata: SKETCH_STORE_METADATA,

    dependencies,
    restrictions,
    selfChecks,
    currentState,

    resources: inspectSketchStoreResources(readReactStore().data),

    workspaceIntegrationVerified: false,
    primitiveExecutionIntegrated: false,
    commandIntegrationVerified: false,
    rendererIntegrationVerified: false,

    runtimeAcceptanceVerified: false,

    phase4TechnicalAcceptance: "pending",
    phase51TechnicalAcceptance: "pending",
    phase52TechnicalAcceptance: "pending",

    deferredPhase3Steps: 5,
  });
}

export function printSketchStoreDiagnostics() {
  const report = runSketchStoreDiagnostics();

  console.table(report.selfChecks.checks);

  console.table(report.dependencies.checks);

  console.table(report.restrictions.checks);

  console.log("Sketch store diagnostics:", report.status);

  console.log("Self-check summary:", report.selfChecks.summary);

  console.log("Resource usage:", report.resources);

  return report;
}

/* =========================================================
 * DEFAULT EXPORT
 * ======================================================= */

export default useSketchStore;

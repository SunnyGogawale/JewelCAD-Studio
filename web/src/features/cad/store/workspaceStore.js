/**
 * =========================================================
 * JewelCAD Studio
 * Phase 4 — CAD Workspace & Geometry Foundation
 * Step 4.1.4 — Centralized CAD Workspace Store
 * =========================================================
 *
 * State management: Zustand
 * Coordinate system: Right-handed, Y-up
 * Length unit: Millimeters
 * Angular unit: Radians
 *
 * Integration limitations:
 * - Existing configuration and constants files were not
 *   available in the accessible repository.
 * - Utility contracts follow Step 4.1.3.
 * - Unverified configuration defaults remain unavailable.
 * - History capacity is provisionally limited to 50 entries.
 * - Preview objects are temporary, serializable records.
 * - No Three.js resources are stored or disposed here.
 * - Runtime integration and production build are unverified.
 * - All five unresolved Phase 3 steps remain deferred.
 * =========================================================
 */

import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";

import * as configModule from "../config/workspaceConfig.js";

import * as constants from "../constants/workspaceConstants.js";

import {
  isFiniteNumber,
  isPositiveNumber,
  isPositiveInteger,
  isPlainObject,
  isValidIdentifier,
  isValidPosition,
  normalizePosition,
  normalizeVector3,
  toVector3Array,
  normalizeWorkspaceTransform,
  createIdentityTransform,
  transformsApproximatelyEqual,
  validatePreviewGeometryMetadata,
  isPreviewObjectSelectable,
  normalizeSelectionIds,
  sanitizePreviewSelection,
  resolvePreviewSelection,
  getWorkspaceOperationRestrictions,
  WORKSPACE_NUMERIC_LIMITS,
} from "../utils/workspaceUtils.js";

/* =========================================================
 * 1. Store configuration
 * ======================================================= */

export const WORKSPACE_STORE_VERSION = "1.0.0";

export const WORKSPACE_STORE_ID = "jewelcad-workspace-store";

const workspaceConfig =
  configModule.default ?? configModule.workspaceConfig ?? {};

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_OBJECT = Object.freeze({});

export const WORKSPACE_STORE_STATUS = Object.freeze({
  IDLE: "idle",

  READY: "ready",

  UNAVAILABLE: "unavailable",

  ERROR: "error",

  DISPOSED: "disposed",
});

export const WORKSPACE_STORE_LIMITS = Object.freeze({
  DEFAULT_HISTORY_LIMIT: 50,

  MAX_HISTORY_LIMIT: 100,

  MAX_OBJECTS: WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_OBJECTS,

  MAX_OBJECT_NAME_LENGTH: 120,

  MAX_ERROR_LENGTH: 500,

  MAX_METADATA_DEPTH: 12,

  MAX_METADATA_ENTRIES: 10000,
});

export const WORKSPACE_STORE_ACTIONS = Object.freeze({
  REGISTER_OBJECT: "register-preview-object",

  REMOVE_OBJECT: "remove-preview-object",

  TRANSFORM_OBJECT: "transform-preview-object",

  UPDATE_OBJECT_NAME: "update-preview-object-name",

  UPDATE_OBJECT_VISIBILITY: "update-preview-object-visibility",

  UPDATE_OBJECT_LOCK: "update-preview-object-lock",

  CLEAR_OBJECTS: "clear-preview-objects",
});

const WORKSPACE_POLICY = Object.freeze({
  previewOnly: true,

  exactGeometry: false,

  manufacturingValidated: false,

  projectIntegration: false,

  persistentStorage: false,

  backendIntegration: false,

  geometryWorkerExecution: false,

  geometryExport: false,

  templateApplication: false,
});

const WORKSPACE_PANEL_ALIASES = Object.freeze({
  objectExplorer: constants.WORKSPACE_PANELS?.OBJECT_TREE,
});

function resolveWorkspacePanelId(panel) {
  return WORKSPACE_PANEL_ALIASES[panel] ?? panel;
}

/* =========================================================
 * 2. Centralized identifier access
 * ======================================================= */

function getRegistry(name) {
  const registryName =
    name === "WORKSPACE_VIEWPORTS"
      ? "WORKSPACE_VIEWPORT_IDS"
      : name;
  const registry = constants[registryName];

  return isPlainObject(registry) ? registry : EMPTY_OBJECT;
}

function getRegistryValues(name) {
  return [
    ...new Set(Object.values(getRegistry(name)).filter(isValidIdentifier)),
  ];
}

function isRegisteredValue(name, value) {
  return isValidIdentifier(value) && getRegistryValues(name).includes(value);
}

function getRegisteredDefault(name, value) {
  return isRegisteredValue(name, value) ? value : null;
}

export function getWorkspaceStoreRegistries() {
  return Object.freeze({
    tools: Object.freeze(getRegistryValues("WORKSPACE_TOOLS")),

    viewports: Object.freeze(getRegistryValues("WORKSPACE_VIEWPORTS")),

    cameraViews: Object.freeze(getRegistryValues("WORKSPACE_CAMERA_VIEWS")),

    planes: Object.freeze(getRegistryValues("WORKSPACE_PLANES")),

    panels: Object.freeze(getRegistryValues("WORKSPACE_PANELS")),

    selectionModes: Object.freeze(
      getRegistryValues("WORKSPACE_SELECTION_MODES"),
    ),

    selectionActions: Object.freeze(
      getRegistryValues("WORKSPACE_SELECTION_ACTIONS"),
    ),

    geometryTypes: Object.freeze(getRegistryValues("WORKSPACE_GEOMETRY_TYPES")),
  });
}

/* =========================================================
 * 3. Serializable state utilities
 * ======================================================= */

function deepFreeze(value) {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
    return value;
  }

  for (const child of Object.values(value)) {
    deepFreeze(child);
  }

  return Object.freeze(value);
}

function cloneSerializable(value) {
  const visited = new WeakSet();

  let entryCount = 0;

  function visit(input, depth) {
    entryCount += 1;

    if (
      depth > WORKSPACE_STORE_LIMITS.MAX_METADATA_DEPTH ||
      entryCount > WORKSPACE_STORE_LIMITS.MAX_METADATA_ENTRIES
    ) {
      throw new Error("Serializable metadata limit exceeded.");
    }

    if (
      input === null ||
      typeof input === "boolean" ||
      typeof input === "string"
    ) {
      return input;
    }

    if (typeof input === "number") {
      if (!isFiniteNumber(input)) {
        throw new Error("Non-finite numbers are not supported.");
      }

      return input;
    }

    if (typeof input !== "object" || input === null) {
      throw new Error("Unsupported state value.");
    }

    if (visited.has(input)) {
      throw new Error("Circular metadata is not supported.");
    }

    visited.add(input);

    let result;

    if (Array.isArray(input)) {
      result = input.map((item) => visit(item, depth + 1));
    } else if (isPlainObject(input)) {
      result = Object.create(null);

      for (const [key, item] of Object.entries(input)) {
        if (
          key === "__proto__" ||
          key === "constructor" ||
          key === "prototype"
        ) {
          throw new Error("Unsafe metadata property.");
        }

        result[key] = visit(item, depth + 1);
      }
    } else {
      throw new Error("Class instances cannot be stored.");
    }

    visited.delete(input);

    return result;
  }

  try {
    return deepFreeze(visit(value, 0));
  } catch {
    return null;
  }
}

export function isWorkspaceStateSerializable(value) {
  return value === null || cloneSerializable(value) !== null;
}

function arraysEqual(first, second) {
  return (
    first === second ||
    (Array.isArray(first) &&
      Array.isArray(second) &&
      first.length === second.length &&
      first.every((value, index) => value === second[index]))
  );
}

function normalizeObjectName(value) {
  if (typeof value !== "string") {
    return null;
  }

  const name = value.trim();

  const hasControlCharacter = Array.from(name).some((character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127;
  });

  if (
    name.length === 0 ||
    name.length > WORKSPACE_STORE_LIMITS.MAX_OBJECT_NAME_LENGTH ||
    hasControlCharacter
  ) {
    return null;
  }

  return name;
}

function normalizeErrorMessage(value) {
  const message =
    typeof value === "string" ? value : "Workspace operation failed.";

  return message.trim().slice(0, WORKSPACE_STORE_LIMITS.MAX_ERROR_LENGTH);
}

function createResult(success, reason = null, details = EMPTY_OBJECT) {
  return Object.freeze({
    ...details,

    success: success === true,

    reason,
  });
}

/* =========================================================
 * 4. Workspace configuration defaults
 *
 * Expected configuration property names are provisional.
 * Missing values are not replaced with fabricated defaults.
 * ======================================================= */

function resolveHistoryLimit() {
  const configuredLimit = workspaceConfig.history?.maxEntries;

  if (!isPositiveInteger(configuredLimit)) {
    return WORKSPACE_STORE_LIMITS.DEFAULT_HISTORY_LIMIT;
  }

  return Math.min(configuredLimit, WORKSPACE_STORE_LIMITS.MAX_HISTORY_LIMIT);
}

function resolveCoordinateSystem() {
  const coordinateSystem = constants.WORKSPACE_COORDINATE_SYSTEM;

  if (
    !coordinateSystem ||
    coordinateSystem.HANDEDNESS !== "right-handed" ||
    coordinateSystem.UP_AXIS !== "Y" ||
    coordinateSystem.LENGTH_UNIT !== "mm" ||
    coordinateSystem.ANGLE_UNIT !== "rad"
  ) {
    return null;
  }

  return Object.freeze({
    handedness: coordinateSystem.HANDEDNESS,

    upAxis: coordinateSystem.UP_AXIS,

    lengthUnit: coordinateSystem.LENGTH_UNIT,

    angleUnit: coordinateSystem.ANGLE_UNIT,
  });
}

function resolveDefaultTool() {
  const configuredTool = workspaceConfig.tools?.defaultTool;

  const selectTool = getRegistry("WORKSPACE_TOOLS").SELECT;

  if (configuredTool === selectTool) {
    return getRegisteredDefault("WORKSPACE_TOOLS", configuredTool);
  }

  return null;
}

function resolveDefaultViewport() {
  const viewports = getRegistry("WORKSPACE_VIEWPORTS");

  return getRegisteredDefault(
    "WORKSPACE_VIEWPORTS",
    workspaceConfig.viewport?.defaultViewport ?? viewports.MAIN,
  );
}

function resolveDefaultPlane() {
  const grid = workspaceConfig.grid ?? {};

  return getRegisteredDefault(
    "WORKSPACE_PLANES",
    grid.constructionPlane ?? grid.plane,
  );
}

function resolveDefaultSelectionMode() {
  const mode = workspaceConfig.selection?.defaultMode;

  const modes = getRegistry("WORKSPACE_SELECTION_MODES");

  if (mode !== modes.SINGLE && mode !== modes.MULTIPLE) {
    return null;
  }

  return getRegisteredDefault("WORKSPACE_SELECTION_MODES", mode);
}

function resolveInitialPanels() {
  const configuredPanels = workspaceConfig.panels?.visibility;

  const panels = Object.create(null);

  for (const panel of getRegistryValues("WORKSPACE_PANELS")) {
    const alias = Object.keys(WORKSPACE_PANEL_ALIASES).find(
      (key) => WORKSPACE_PANEL_ALIASES[key] === panel,
    );
    const configuredValue =
      configuredPanels?.[panel] ??
      (alias ? configuredPanels?.[alias] : undefined);
    const defaultVisible =
      panel === constants.WORKSPACE_PANELS?.OBJECT_TREE ||
      panel === constants.WORKSPACE_PANELS?.PROPERTIES;

    panels[panel] =
      typeof configuredValue === "boolean"
        ? configuredValue
        : defaultVisible;
  }

  panels.toolbar = configuredPanels?.toolbar !== false;
  panels.statusBar = configuredPanels?.statusBar !== false;

  return Object.freeze(panels);
}

/* =========================================================
 * 5. Camera state validation
 * ======================================================= */

export const WORKSPACE_CAMERA_PROJECTIONS = Object.freeze({
  PERSPECTIVE: "perspective",

  ORTHOGRAPHIC: "orthographic",
});

export function normalizeWorkspaceCameraState(value) {
  if (!isPlainObject(value)) {
    return null;
  }

  if (!Object.values(WORKSPACE_CAMERA_PROJECTIONS).includes(value.projection)) {
    return null;
  }

  if (!isValidPosition(value.position) || !isValidPosition(value.target)) {
    return null;
  }

  const position = normalizePosition(value.position);

  const target = normalizePosition(value.target);

  const up = normalizeVector3(value.up);

  const direction = normalizeVector3(
    position.map((component, index) => component - target[index]),
  );

  if (!up || !direction || Math.abs(direction.dot(up)) > 0.999999) {
    return null;
  }

  if (
    !isPositiveNumber(value.near) ||
    !isPositiveNumber(value.far) ||
    value.near >= value.far ||
    !isPositiveNumber(value.zoom)
  ) {
    return null;
  }

  const view =
    value.view === null || value.view === undefined
      ? null
      : getRegisteredDefault("WORKSPACE_CAMERA_VIEWS", value.view);

  if (value.view !== undefined && value.view !== null && view === null) {
    return null;
  }

  const normalized = {
    projection: value.projection,

    position,

    target,

    up: toVector3Array(up),

    near: value.near,

    far: value.far,

    zoom: value.zoom,

    view,
  };

  if (value.projection === WORKSPACE_CAMERA_PROJECTIONS.PERSPECTIVE) {
    if (!isPositiveNumber(value.fov) || value.fov >= 180) {
      return null;
    }

    /*
     * Three.js perspective camera FOV uses degrees.
     * Object rotations and CAD angular values use radians.
     */

    normalized.fov = value.fov;
  } else {
    const frustum = [value.left, value.right, value.top, value.bottom];

    if (
      !frustum.every(isFiniteNumber) ||
      value.left >= value.right ||
      value.bottom >= value.top
    ) {
      return null;
    }

    normalized.left = value.left;
    normalized.right = value.right;
    normalized.top = value.top;
    normalized.bottom = value.bottom;
  }

  return deepFreeze(normalized);
}

function createInitialCameraStates() {
  const camera = workspaceConfig.camera ?? {};
  const sharedCameraState = {
    position: camera.position,
    target: camera.target,
    up: camera.up,
  };
  const perspective = camera.perspective;
  const orthographic = camera.orthographic;
  const viewHeight = orthographic?.viewHeight;

  return Object.freeze({
    perspective: perspective
      ? normalizeWorkspaceCameraState({
          ...sharedCameraState,
          ...perspective,

          projection: WORKSPACE_CAMERA_PROJECTIONS.PERSPECTIVE,
        })
      : null,

    orthographic: orthographic
      ? normalizeWorkspaceCameraState({
          ...sharedCameraState,
          ...orthographic,

          left: -viewHeight / 2,
          right: viewHeight / 2,
          top: viewHeight / 2,
          bottom: -viewHeight / 2,

          projection: WORKSPACE_CAMERA_PROJECTIONS.ORTHOGRAPHIC,
        })
      : null,
  });
}

function cameraStatesEqual(first, second) {
  if (first === second) {
    return true;
  }

  if (!first || !second) {
    return false;
  }

  const keys = Object.keys(first);

  return (
    keys.length === Object.keys(second).length &&
    keys.every((key) => {
      if (Array.isArray(first[key])) {
        return arraysEqual(first[key], second[key]);
      }

      return first[key] === second[key];
    })
  );
}

/* =========================================================
 * 6. Grid and snapping state
 * ======================================================= */

function createInitialGridState() {
  const grid = workspaceConfig.grid ?? {};

  return Object.freeze({
    visible: grid.visible === true,

    size: isPositiveNumber(grid.size) ? grid.size : 200,

    divisions: isPositiveInteger(grid.divisions) ? grid.divisions : 200,

    showAxes: grid.showAxes !== false,

    constructionPlane: resolveDefaultPlane(),

    constructionPlaneVisible: grid.showConstructionPlane !== false,

    constructionPlaneOffset: 0,

    origin: normalizePosition(grid.origin ?? grid.position),

    increment: isPositiveNumber(grid.increment)
      ? grid.increment
      : isPositiveNumber(grid.minorSpacing)
        ? grid.minorSpacing
        : null,

    adaptive: grid.adaptive === true,
  });
}

function createInitialSnappingState() {
  const snapping = workspaceConfig.snapping ?? {};

  const positionIncrement = isPositiveNumber(snapping.positionIncrement)
    ? snapping.positionIncrement
    : null;

  const rotationIncrement = isPositiveNumber(snapping.rotationIncrement)
    ? snapping.rotationIncrement
    : null;

  const scaleIncrement = isPositiveNumber(snapping.scaleIncrement)
    ? snapping.scaleIncrement
    : null;

  return Object.freeze({
    enabled: snapping.enabled === true,

    positionEnabled:
      snapping.positionEnabled === true && positionIncrement !== null,

    rotationEnabled:
      snapping.rotationEnabled === true && rotationIncrement !== null,

    scaleEnabled: snapping.scaleEnabled === true && scaleIncrement !== null,

    positionIncrement,

    rotationIncrement,

    scaleIncrement,
  });
}

export function normalizeWorkspaceGridState(value) {
  if (!isPlainObject(value)) {
    return null;
  }

  if (
    typeof value.visible !== "boolean" ||
    typeof value.adaptive !== "boolean"
  ) {
    return null;
  }

  if (
    !isRegisteredValue("WORKSPACE_PLANES", value.constructionPlane) ||
    !isValidPosition(value.origin) ||
    !isPositiveNumber(value.increment)
  ) {
    return null;
  }

  const size = isPositiveNumber(value.size)
    ? value.size
    : workspaceConfig.grid?.size;

  const divisions = isPositiveInteger(value.divisions)
    ? value.divisions
    : workspaceConfig.grid?.divisions;

  const constructionPlaneOffset =
    value.constructionPlaneOffset ?? 0;

  if (
    !isPositiveNumber(size) ||
    !isPositiveInteger(divisions) ||
    typeof (value.showAxes ?? true) !== "boolean" ||
    typeof (value.constructionPlaneVisible ?? true) !== "boolean" ||
    !isFiniteNumber(constructionPlaneOffset)
  ) {
    return null;
  }

  return Object.freeze({
    visible: value.visible,

    size,

    divisions,

    showAxes: value.showAxes ?? true,

    adaptive: value.adaptive,

    constructionPlane: value.constructionPlane,

    constructionPlaneVisible:
      value.constructionPlaneVisible ?? true,

    constructionPlaneOffset,

    origin: normalizePosition(value.origin),

    increment: value.increment,
  });
}

export function normalizeWorkspaceSnappingState(value) {
  if (!isPlainObject(value)) {
    return null;
  }

  const booleanFields = [
    "enabled",
    "positionEnabled",
    "rotationEnabled",
    "scaleEnabled",
  ];

  if (!booleanFields.every((key) => typeof value[key] === "boolean")) {
    return null;
  }

  const incrementFields = [
    ["positionEnabled", "positionIncrement"],
    ["rotationEnabled", "rotationIncrement"],
    ["scaleEnabled", "scaleIncrement"],
  ];

  for (const [enabledKey, incrementKey] of incrementFields) {
    const increment = value[incrementKey];

    if (increment !== null && !isPositiveNumber(increment)) {
      return null;
    }

    if (value[enabledKey] && !isPositiveNumber(increment)) {
      return null;
    }
  }

  return Object.freeze({
    enabled: value.enabled,

    positionEnabled: value.positionEnabled,

    rotationEnabled: value.rotationEnabled,

    scaleEnabled: value.scaleEnabled,

    positionIncrement: value.positionIncrement,

    rotationIncrement: value.rotationIncrement,

    scaleIncrement: value.scaleIncrement,
  });
}

/* =========================================================
 * 7. Preview object normalization
 * ======================================================= */

export function normalizeWorkspacePreviewObject(value) {
  if (!isPlainObject(value) || !isValidIdentifier(value.id)) {
    return null;
  }

  const name = normalizeObjectName(value.name);

  if (!name) {
    return null;
  }

  if (
    value.previewOnly !== true ||
    value.exactGeometry !== false ||
    value.manufacturingValidated !== false
  ) {
    return null;
  }

  if (value.helper === true || value.disposed === true) {
    return null;
  }

  const booleanFields = ["visible", "locked", "selectable"];

  if (!booleanFields.every((key) => typeof value[key] === "boolean")) {
    return null;
  }

  const transform = normalizeWorkspaceTransform(value.transform);

  if (!transform) {
    return null;
  }

  const metadata = cloneSerializable(value.geometryMetadata);

  if (!metadata) {
    return null;
  }

  let validation;

  try {
    validation = validatePreviewGeometryMetadata(metadata);
  } catch {
    return null;
  }

  if (validation.valid !== true || metadata.exportable === true) {
    return null;
  }

  return deepFreeze({
    id: value.id,

    name,

    transform,

    geometryMetadata: metadata,

    visible: value.visible,

    locked: value.locked,

    selectable: value.selectable,

    helper: false,

    disposed: false,

    previewOnly: true,

    exactGeometry: false,

    manufacturingValidated: false,

    exportable: false,

    projectId: null,

    revisionId: null,
  });
}

export function createWorkspacePreviewObject({
  id,

  name,

  geometryMetadata,

  transform = createIdentityTransform(),

  visible = true,

  locked = false,

  selectable = true,
} = {}) {
  return normalizeWorkspacePreviewObject({
    id,

    name,

    geometryMetadata,

    transform,

    visible,

    locked,

    selectable,

    previewOnly: true,

    exactGeometry: false,

    manufacturingValidated: false,
  });
}

/* =========================================================
 * 8. Preview scene registry
 * ======================================================= */

function createEmptyScene() {
  return Object.freeze({
    objectsById: EMPTY_OBJECT,

    objectIds: EMPTY_ARRAY,
  });
}

function getSceneRecords(scene) {
  return scene.objectIds.map((id) => scene.objectsById[id]);
}

function getSceneObject(scene, id) {
  if (
    !isValidIdentifier(id) ||
    !Object.prototype.hasOwnProperty.call(scene.objectsById, id)
  ) {
    return null;
  }

  return scene.objectsById[id];
}

function replaceSceneObject(scene, object) {
  const objectsById = Object.assign(Object.create(null), scene.objectsById);

  objectsById[object.id] = object;

  return Object.freeze({
    objectsById: Object.freeze(objectsById),

    objectIds: scene.objectIds,
  });
}

function appendSceneObject(scene, object) {
  if (
    getSceneObject(scene, object.id) ||
    scene.objectIds.length >= WORKSPACE_STORE_LIMITS.MAX_OBJECTS
  ) {
    return null;
  }

  const objectsById = Object.assign(Object.create(null), scene.objectsById);

  objectsById[object.id] = object;

  return Object.freeze({
    objectsById: Object.freeze(objectsById),

    objectIds: Object.freeze([...scene.objectIds, object.id]),
  });
}

function removeSceneObject(scene, id) {
  if (!getSceneObject(scene, id)) {
    return null;
  }

  const objectsById = Object.assign(Object.create(null), scene.objectsById);

  delete objectsById[id];

  return Object.freeze({
    objectsById: Object.freeze(objectsById),

    objectIds: Object.freeze(
      scene.objectIds.filter((objectId) => objectId !== id),
    ),
  });
}

/* =========================================================
 * 9. Selection state
 * ======================================================= */

function createInitialSelection() {
  return Object.freeze({
    mode: resolveDefaultSelectionMode(),

    selectedIds: EMPTY_ARRAY,

    primarySelectionId: null,
  });
}

function isMultipleSelectionMode(mode) {
  const multiple = getRegistry("WORKSPACE_SELECTION_MODES").MULTIPLE;

  return isValidIdentifier(multiple) && mode === multiple;
}

function normalizeSceneSelection(selection, scene) {
  const selectedIds = sanitizePreviewSelection(
    selection.selectedIds,
    getSceneRecords(scene),
  );

  const multiple = isMultipleSelectionMode(selection.mode);

  const normalizedIds =
    multiple || selectedIds.length <= 1
      ? selectedIds
      : Object.freeze(selectedIds.slice(-1));

  const primarySelectionId = normalizedIds.at(-1) ?? null;

  if (
    arraysEqual(normalizedIds, selection.selectedIds) &&
    primarySelectionId === selection.primarySelectionId
  ) {
    return selection;
  }

  return Object.freeze({
    mode: selection.mode,

    selectedIds: normalizedIds,

    primarySelectionId,
  });
}

/* =========================================================
 * 10. Bounded history foundation
 *
 * History stores immutable preview-scene snapshots.
 * Three.js objects and resources are never retained.
 *
 * Camera, panel and grid changes do not enter history.
 * ======================================================= */

function createEmptyHistory(limit) {
  return Object.freeze({
    past: EMPTY_ARRAY,

    future: EMPTY_ARRAY,

    limit,

    lastAction: null,
  });
}

function createHistoryEntry(state, action) {
  return Object.freeze({
    scene: state.scene,

    selection: state.selection,

    action,
  });
}

function createNextHistory(state, action) {
  const entry = createHistoryEntry(state, action);

  return Object.freeze({
    past: Object.freeze(
      [...state.history.past, entry].slice(-state.history.limit),
    ),

    future: EMPTY_ARRAY,

    limit: state.history.limit,

    lastAction: action,
  });
}

function createSceneStatePatch(state, scene, action) {
  return {
    scene,

    selection: normalizeSceneSelection(state.selection, scene),

    history: createNextHistory(state, action),

    sceneVersion: state.sceneVersion + 1,

    dirty: true,
  };
}

/* =========================================================
 * 11. Configuration diagnostics
 * ======================================================= */

export function validateWorkspaceStoreConfiguration() {
  const errors = [];

  const warnings = [];

  const coordinateSystem = resolveCoordinateSystem();

  const registries = getWorkspaceStoreRegistries();

  if (!coordinateSystem) {
    errors.push("Centralized coordinate system contract is unavailable.");
  }

  if (registries.tools.length === 0) {
    warnings.push("Workspace tool registry is unavailable.");
  }

  if (registries.viewports.length === 0) {
    warnings.push("Workspace viewport registry is unavailable.");
  }

  if (registries.cameraViews.length === 0) {
    warnings.push("Workspace camera view registry is unavailable.");
  }

  if (registries.planes.length === 0) {
    warnings.push("Construction plane registry is unavailable.");
  }

  if (registries.panels.length === 0) {
    warnings.push("Workspace panel registry is unavailable.");
  }

  if (registries.selectionModes.length === 0) {
    warnings.push("Workspace selection mode registry is unavailable.");
  }

  if (!resolveDefaultTool()) {
    warnings.push("Verified default workspace tool is unavailable.");
  }

  if (!resolveDefaultViewport()) {
    warnings.push("Verified default viewport is unavailable.");
  }

  if (!resolveDefaultSelectionMode()) {
    warnings.push("Verified default selection mode is unavailable.");
  }

  const cameras = createInitialCameraStates();

  if (!cameras.perspective) {
    warnings.push("Default perspective camera configuration is unavailable.");
  }

  if (!cameras.orthographic) {
    warnings.push("Default orthographic camera configuration is unavailable.");
  }

  if (!normalizeWorkspaceGridState(createInitialGridState())) {
    warnings.push("Complete centralized grid configuration is unavailable.");
  }

  if (!isPositiveInteger(workspaceConfig.history?.maxEntries)) {
    warnings.push("Using provisional 50-entry preview history limit.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    complete: errors.length === 0 && warnings.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 12. Initial workspace state
 * ======================================================= */

export function createInitialWorkspaceState({ generation = 0 } = {}) {
  const validation = validateWorkspaceStoreConfiguration();

  const cameras = createInitialCameraStates();

  const configuredProjection = workspaceConfig.camera?.defaultProjection;

  const activeProjection =
    Object.values(WORKSPACE_CAMERA_PROJECTIONS).includes(
      configuredProjection,
    ) && cameras[configuredProjection]
      ? configuredProjection
      : null;

  return {
    version: WORKSPACE_STORE_VERSION,

    status: validation.valid
      ? WORKSPACE_STORE_STATUS.IDLE
      : WORKSPACE_STORE_STATUS.UNAVAILABLE,

    generation:
      Number.isSafeInteger(generation) && generation >= 0 ? generation : 0,

    initialized: false,

    disposed: false,

    coordinateSystem: resolveCoordinateSystem(),

    policy: WORKSPACE_POLICY,

    activeTool: resolveDefaultTool(),

    activeViewport: resolveDefaultViewport(),

    viewportSize: Object.freeze({
      width: 0,

      height: 0,

      devicePixelRatio: 1,
    }),

    activeProjection,

    cameras,

    scene: createEmptyScene(),

    selection: createInitialSelection(),

    grid: createInitialGridState(),

    snapping: createInitialSnappingState(),

    panels: resolveInitialPanels(),

    history: createEmptyHistory(resolveHistoryLimit()),

    sceneVersion: 0,

    dirty: false,

    error: null,

    projectId: null,

    revisionId: null,

    projectIntegrationEnabled: false,

    exactCadEnabled: false,

    geometryWorkerEnabled: false,

    manufacturingValidationEnabled: false,

    geometryExportEnabled: false,

    configurationValidation: validation,
  };
}

/* =========================================================
 * 13. Store guards
 * ======================================================= */

function isWorkspaceReady(state) {
  return (
    state.initialized === true &&
    state.disposed === false &&
    state.status === WORKSPACE_STORE_STATUS.READY &&
    state.coordinateSystem !== null &&
    state.policy.previewOnly === true
  );
}

function isCurrentGeneration(state, generation) {
  return (
    generation === undefined ||
    (Number.isSafeInteger(generation) && generation === state.generation)
  );
}

function canUpdateWorkspace(state, generation) {
  return isWorkspaceReady(state) && isCurrentGeneration(state, generation);
}

function unavailableResult() {
  return createResult(
    false,
    "Workspace is unavailable or the generation is stale.",
  );
}

/*
 * Local UI tool activation is not CAD operation execution.
 *
 * Only recognized navigation and selection tools may
 * become active in this independent preview store.
 */

function getPreviewToolIds() {
  const tools = getRegistry("WORKSPACE_TOOLS");

  return [tools.SELECT, tools.ORBIT, tools.PAN, tools.ZOOM].filter(
    isValidIdentifier,
  );
}

export function canActivateWorkspacePreviewTool(tool) {
  return (
    isRegisteredValue("WORKSPACE_TOOLS", tool) &&
    getPreviewToolIds().includes(tool)
  );
}

/* =========================================================
 * 14. Zustand store
 * ======================================================= */

const internalWorkspaceStore = create(
  subscribeWithSelector((set, get) => ({
    ...createInitialWorkspaceState(),

    /* =====================================================
     * 14.1 Workspace lifecycle
     * =================================================== */

    initializeWorkspace() {
      const state = get();

      if (state.disposed) {
        return createResult(
          false,
          "Reset the disposed workspace before initialization.",
        );
      }

      if (isWorkspaceReady(state)) {
        return createResult(true, null, {
          generation: state.generation,

          alreadyInitialized: true,
        });
      }

      const validation = validateWorkspaceStoreConfiguration();

      if (!validation.valid) {
        set({
          status: WORKSPACE_STORE_STATUS.UNAVAILABLE,

          initialized: false,

          configurationValidation: validation,
        });

        return createResult(
          false,
          "Workspace configuration validation failed.",
        );
      }

      set({
        status: WORKSPACE_STORE_STATUS.READY,

        initialized: true,

        disposed: false,

        error: null,

        configurationValidation: validation,
      });

      return createResult(true, null, {
        generation: get().generation,
      });
    },

    resetWorkspace() {
      const generation = get().generation + 1;

      set(
        createInitialWorkspaceState({
          generation,
        }),
      );

      return createResult(true, null, {
        generation,
      });
    },

    disposeWorkspace() {
      const state = get();

      if (state.disposed) {
        return createResult(true, null, {
          alreadyDisposed: true,
        });
      }

      const generation = state.generation + 1;

      set({
        ...createInitialWorkspaceState({
          generation,
        }),

        status: WORKSPACE_STORE_STATUS.DISPOSED,

        initialized: false,

        disposed: true,
      });

      /*
       * The renderer owns geometry, materials and textures.
       * Clearing serializable records does not dispose them.
       */

      return createResult(true, null, {
        generation,

        rendererCleanupRequired: true,
      });
    },

    setWorkspaceError(message) {
      if (get().disposed) {
        return false;
      }

      const error = normalizeErrorMessage(message);

      if (get().error === error) {
        return true;
      }

      set({
        error,
      });

      return true;
    },

    clearWorkspaceError() {
      if (get().error === null) {
        return true;
      }

      set({
        error: null,
      });

      return true;
    },

    /* =====================================================
     * 14.2 Active tool
     * =================================================== */

    setActiveTool(tool, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (!canActivateWorkspacePreviewTool(tool)) {
        return createResult(
          false,
          "This tool is not available for independent preview use.",
        );
      }

      if (state.activeTool === tool) {
        return createResult(true);
      }

      set({
        activeTool: tool,
      });

      return createResult(true);
    },

    clearActiveTool(generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (state.activeTool !== null) {
        set({
          activeTool: null,
        });
      }

      return createResult(true);
    },

    /* =====================================================
     * 14.3 Viewport state
     * =================================================== */

    setActiveViewport(viewport, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (!isRegisteredValue("WORKSPACE_VIEWPORTS", viewport)) {
        return createResult(false, "Unknown viewport identifier.");
      }

      if (state.activeViewport !== viewport) {
        set({
          activeViewport: viewport,
        });
      }

      return createResult(true);
    },

    setViewportSize(width, height, devicePixelRatio = 1, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (
        !isFiniteNumber(width) ||
        width < 0 ||
        !isFiniteNumber(height) ||
        height < 0 ||
        !isPositiveNumber(devicePixelRatio)
      ) {
        return createResult(false, "Invalid workspace viewport dimensions.");
      }

      const current = state.viewportSize;

      if (
        current.width !== width ||
        current.height !== height ||
        current.devicePixelRatio !== devicePixelRatio
      ) {
        set({
          viewportSize: Object.freeze({
            width,

            height,

            devicePixelRatio,
          }),
        });
      }

      return createResult(true);
    },

    /* =====================================================
     * 14.4 Camera state
     * =================================================== */

    setActiveProjection(projection, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (
        !Object.values(WORKSPACE_CAMERA_PROJECTIONS).includes(projection) ||
        !state.cameras[projection]
      ) {
        return createResult(
          false,
          "Requested camera projection is unavailable.",
        );
      }

      if (state.activeProjection !== projection) {
        set({
          activeProjection: projection,
        });
      }

      return createResult(true);
    },

    setCameraState(projection, cameraState, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (
        !Object.values(WORKSPACE_CAMERA_PROJECTIONS).includes(projection) ||
        !isPlainObject(cameraState)
      ) {
        return createResult(false, "Invalid camera state.");
      }

      const normalized = normalizeWorkspaceCameraState({
        ...cameraState,

        projection,
      });

      if (!normalized) {
        return createResult(false, "Camera validation failed.");
      }

      if (cameraStatesEqual(state.cameras[projection], normalized)) {
        return createResult(true);
      }

      set({
        cameras: Object.freeze({
          ...state.cameras,

          [projection]: normalized,
        }),
      });

      return createResult(true);
    },

    updateCameraState(projection, patch, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (
        !Object.values(WORKSPACE_CAMERA_PROJECTIONS).includes(projection) ||
        !state.cameras[projection] ||
        !isPlainObject(patch)
      ) {
        return createResult(false, "Camera state is unavailable.");
      }

      return get().setCameraState(
        projection,
        {
          ...state.cameras[projection],
          ...patch,
        },
        generation,
      );
    },

    setCameraView(view, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (
        !isRegisteredValue("WORKSPACE_CAMERA_VIEWS", view) ||
        !state.activeProjection
      ) {
        return createResult(false, "Camera view is unavailable.");
      }

      /*
       * View is a requested camera orientation.
       * The viewport controller must calculate and apply
       * the actual camera position before rendering.
       */

      return get().updateCameraState(
        state.activeProjection,
        { view },
        generation,
      );
    },

    resetCameraStates(generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const cameras = createInitialCameraStates();

      const projection = workspaceConfig.camera?.defaultProjection;

      const activeProjection =
        Object.values(WORKSPACE_CAMERA_PROJECTIONS).includes(projection) &&
        cameras[projection]
          ? projection
          : null;

      set({
        cameras,

        activeProjection,
      });

      return createResult(true);
    },

    /* =====================================================
     * 14.5 Preview object registration
     * =================================================== */

    registerPreviewObject(value, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const object = normalizeWorkspacePreviewObject(value);

      if (!object) {
        return createResult(false, "Invalid preview object.");
      }

      if (getSceneObject(state.scene, object.id)) {
        return createResult(false, "Preview object identifier already exists.");
      }

      const scene = appendSceneObject(state.scene, object);

      if (!scene) {
        return createResult(false, "Preview object registry limit reached.");
      }

      set(
        createSceneStatePatch(
          state,
          scene,
          WORKSPACE_STORE_ACTIONS.REGISTER_OBJECT,
        ),
      );

      return createResult(true, null, {
        objectId: object.id,
      });
    },

    removePreviewObject(id, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const object = getSceneObject(state.scene, id);

      if (!object) {
        return createResult(false, "Preview object does not exist.");
      }

      if (object.locked) {
        return createResult(false, "Locked preview objects cannot be removed.");
      }

      const scene = removeSceneObject(state.scene, id);

      if (!scene) {
        return createResult(false, "Unable to remove preview object.");
      }

      set(
        createSceneStatePatch(
          state,
          scene,
          WORKSPACE_STORE_ACTIONS.REMOVE_OBJECT,
        ),
      );

      return createResult(true, null, {
        objectId: id,

        rendererCleanupRequired: true,
      });
    },

    clearPreviewObjects(generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (state.scene.objectIds.length === 0) {
        return createResult(true);
      }

      const containsLockedObjects = getSceneRecords(state.scene).some(
        (object) => object.locked,
      );

      if (containsLockedObjects) {
        return createResult(
          false,
          "Unlock preview objects before clearing the scene.",
        );
      }

      set(
        createSceneStatePatch(
          state,
          createEmptyScene(),
          WORKSPACE_STORE_ACTIONS.CLEAR_OBJECTS,
        ),
      );

      return createResult(true, null, {
        rendererCleanupRequired: true,
      });
    },

    /* =====================================================
     * 14.6 Preview object transformations
     * =================================================== */

    setPreviewObjectTransform(id, transform, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const object = getSceneObject(state.scene, id);

      if (!object || object.locked || object.previewOnly !== true) {
        return createResult(false, "Preview object cannot be transformed.");
      }

      const normalized = normalizeWorkspaceTransform(transform);

      if (!normalized) {
        return createResult(false, "Invalid position, rotation or scale.");
      }

      if (transformsApproximatelyEqual(object.transform, normalized)) {
        return createResult(true);
      }

      const updatedObject = Object.freeze({
        ...object,

        transform: normalized,
      });

      const scene = replaceSceneObject(state.scene, updatedObject);

      set(
        createSceneStatePatch(
          state,
          scene,
          WORKSPACE_STORE_ACTIONS.TRANSFORM_OBJECT,
        ),
      );

      return createResult(true, null, {
        objectId: id,
      });
    },

    updatePreviewObjectTransform(id, patch, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const object = getSceneObject(state.scene, id);

      if (!object || !isPlainObject(patch)) {
        return createResult(false, "Invalid preview transform update.");
      }

      return get().setPreviewObjectTransform(
        id,
        {
          ...object.transform,
          ...patch,
        },
        generation,
      );
    },

    setPreviewObjectPosition(id, position, generation) {
      return get().updatePreviewObjectTransform(id, { position }, generation);
    },

    setPreviewObjectRotation(id, rotation, generation) {
      return get().updatePreviewObjectTransform(id, { rotation }, generation);
    },

    setPreviewObjectScale(id, scale, generation) {
      return get().updatePreviewObjectTransform(id, { scale }, generation);
    },

    resetPreviewObjectTransform(id, generation) {
      return get().setPreviewObjectTransform(
        id,
        createIdentityTransform(),
        generation,
      );
    },

    /* =====================================================
     * 14.7 Object name, visibility and locking
     * =================================================== */

    renamePreviewObject(id, name, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const object = getSceneObject(state.scene, id);

      const normalizedName = normalizeObjectName(name);

      if (!object || object.locked || !normalizedName) {
        return createResult(false, "Preview object cannot be renamed.");
      }

      if (object.name === normalizedName) {
        return createResult(true);
      }

      const scene = replaceSceneObject(
        state.scene,
        Object.freeze({
          ...object,

          name: normalizedName,
        }),
      );

      set(
        createSceneStatePatch(
          state,
          scene,
          WORKSPACE_STORE_ACTIONS.UPDATE_OBJECT_NAME,
        ),
      );

      return createResult(true);
    },

    setPreviewObjectVisibility(id, visible, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const object = getSceneObject(state.scene, id);

      if (!object || typeof visible !== "boolean") {
        return createResult(false, "Invalid object visibility update.");
      }

      if (object.visible === visible) {
        return createResult(true);
      }

      const scene = replaceSceneObject(
        state.scene,
        Object.freeze({
          ...object,

          visible,
        }),
      );

      set(
        createSceneStatePatch(
          state,
          scene,
          WORKSPACE_STORE_ACTIONS.UPDATE_OBJECT_VISIBILITY,
        ),
      );

      return createResult(true);
    },

    togglePreviewObjectVisibility(id, generation) {
      const object = getSceneObject(get().scene, id);

      if (!object) {
        return createResult(false, "Preview object does not exist.");
      }

      return get().setPreviewObjectVisibility(id, !object.visible, generation);
    },

    setPreviewObjectLocked(id, locked, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const object = getSceneObject(state.scene, id);

      if (!object || typeof locked !== "boolean") {
        return createResult(false, "Invalid object lock update.");
      }

      if (object.locked === locked) {
        return createResult(true);
      }

      const scene = replaceSceneObject(
        state.scene,
        Object.freeze({
          ...object,

          locked,
        }),
      );

      set(
        createSceneStatePatch(
          state,
          scene,
          WORKSPACE_STORE_ACTIONS.UPDATE_OBJECT_LOCK,
        ),
      );

      return createResult(true);
    },

    togglePreviewObjectLocked(id, generation) {
      const object = getSceneObject(get().scene, id);

      if (!object) {
        return createResult(false, "Preview object does not exist.");
      }

      return get().setPreviewObjectLocked(id, !object.locked, generation);
    },

    /* =====================================================
     * 14.8 Selection mode
     * =================================================== */

    setSelectionMode(mode, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const modes = getRegistry("WORKSPACE_SELECTION_MODES");

      if (
        !isRegisteredValue("WORKSPACE_SELECTION_MODES", mode) ||
        (mode !== modes.SINGLE && mode !== modes.MULTIPLE)
      ) {
        return createResult(false, "Unsupported preview selection mode.");
      }

      if (state.selection.mode === mode) {
        return createResult(true);
      }

      const selection = normalizeSceneSelection(
        Object.freeze({
          ...state.selection,

          mode,
        }),
        state.scene,
      );

      set({
        selection,
      });

      return createResult(true);
    },

    /* =====================================================
     * 14.9 Object selection
     * =================================================== */

    updateSelection({
      targetIds = [],

      action,

      generation,
    } = {}) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (!state.selection.mode) {
        return createResult(false, "Selection mode is unavailable.");
      }

      if (!isRegisteredValue("WORKSPACE_SELECTION_ACTIONS", action)) {
        return createResult(false, "Unknown selection action.");
      }

      if (!Array.isArray(targetIds)) {
        return createResult(false, "Invalid selection identifiers.");
      }

      const normalizedIds = normalizeSelectionIds(targetIds);

      if (targetIds.length > 0 && normalizedIds.length === 0) {
        return createResult(false, "No valid selection identifiers.");
      }

      const result = resolvePreviewSelection({
        selectedIds: state.selection.selectedIds,

        targetIds: normalizedIds,

        records: getSceneRecords(state.scene),

        action,

        allowMultiple: isMultipleSelectionMode(state.selection.mode),
      });

      if (!result.success) {
        return createResult(false, result.reason);
      }

      if (
        arraysEqual(result.selectedIds, state.selection.selectedIds) &&
        result.primarySelectionId === state.selection.primarySelectionId
      ) {
        return createResult(true);
      }

      set({
        selection: Object.freeze({
          mode: state.selection.mode,

          selectedIds: result.selectedIds,

          primarySelectionId: result.primarySelectionId,
        }),
      });

      return createResult(true);
    },

    selectPreviewObject(id, generation) {
      const object = getSceneObject(get().scene, id);

      if (!isPreviewObjectSelectable(object)) {
        return createResult(false, "Preview object is not selectable.");
      }

      return get().updateSelection({
        targetIds: [id],

        action: getRegistry("WORKSPACE_SELECTION_ACTIONS").REPLACE,

        generation,
      });
    },

    addPreviewObjectToSelection(id, generation) {
      const object = getSceneObject(get().scene, id);

      if (!isPreviewObjectSelectable(object)) {
        return createResult(false, "Preview object is not selectable.");
      }

      return get().updateSelection({
        targetIds: [id],

        action: getRegistry("WORKSPACE_SELECTION_ACTIONS").ADD,

        generation,
      });
    },

    removePreviewObjectFromSelection(id, generation) {
      return get().updateSelection({
        targetIds: [id],

        action: getRegistry("WORKSPACE_SELECTION_ACTIONS").REMOVE,

        generation,
      });
    },

    togglePreviewObjectSelection(id, generation) {
      const object = getSceneObject(get().scene, id);

      if (!isPreviewObjectSelectable(object)) {
        return createResult(false, "Preview object is not selectable.");
      }

      return get().updateSelection({
        targetIds: [id],

        action: getRegistry("WORKSPACE_SELECTION_ACTIONS").TOGGLE,

        generation,
      });
    },

    selectAllPreviewObjects(generation) {
      return get().updateSelection({
        action: getRegistry("WORKSPACE_SELECTION_ACTIONS").SELECT_ALL,

        generation,
      });
    },

    clearSelection(generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (state.selection.selectedIds.length === 0) {
        return createResult(true);
      }

      set({
        selection: Object.freeze({
          ...state.selection,

          selectedIds: EMPTY_ARRAY,

          primarySelectionId: null,
        }),
      });

      return createResult(true);
    },

    /* =====================================================
     * 14.10 Grid management
     * =================================================== */

    setGridState(value, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const normalized = normalizeWorkspaceGridState(value);

      if (!normalized) {
        return createResult(false, "Invalid workspace grid configuration.");
      }

      if (
        state.grid.visible === normalized.visible &&
        state.grid.size === normalized.size &&
        state.grid.divisions === normalized.divisions &&
        state.grid.showAxes === normalized.showAxes &&
        state.grid.adaptive === normalized.adaptive &&
        state.grid.increment === normalized.increment &&
        state.grid.constructionPlane === normalized.constructionPlane &&
        state.grid.constructionPlaneVisible ===
          normalized.constructionPlaneVisible &&
        state.grid.constructionPlaneOffset ===
          normalized.constructionPlaneOffset &&
        arraysEqual(state.grid.origin, normalized.origin)
      ) {
        return createResult(true);
      }

      set({
        grid: normalized,
      });

      return createResult(true);
    },

    setGridVisibility(visible, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (typeof visible !== "boolean") {
        return createResult(false, "Grid visibility must be a boolean.");
      }

      if (
        visible &&
        !normalizeWorkspaceGridState({
          ...state.grid,
          visible,
        })
      ) {
        return createResult(false, "Grid configuration is incomplete.");
      }

      if (state.grid.visible !== visible) {
        set({
          grid: Object.freeze({
            ...state.grid,

            visible,
          }),
        });
      }

      return createResult(true);
    },

    toggleGridVisibility(generation) {
      return get().setGridVisibility(!get().grid.visible, generation);
    },

    setGridIncrement(increment, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (!isPositiveNumber(increment)) {
        return createResult(false, "Grid increment must be positive.");
      }

      if (state.grid.increment !== increment) {
        set({
          grid: Object.freeze({
            ...state.grid,

            increment,
          }),
        });
      }

      return createResult(true);
    },

    setGridSize(size, generation) {
      const state = get();

      return get().setGridState(
        {
          ...state.grid,
          size,
          increment:
            isPositiveInteger(state.grid.divisions) &&
            isPositiveNumber(size)
              ? size / state.grid.divisions
              : state.grid.increment,
        },
        generation,
      );
    },

    setGridDivisions(divisions, generation) {
      const state = get();

      return get().setGridState(
        {
          ...state.grid,
          divisions,
          increment:
            isPositiveInteger(divisions) &&
            isPositiveNumber(state.grid.size)
              ? state.grid.size / divisions
              : state.grid.increment,
        },
        generation,
      );
    },

    setAxesVisibility(visible, generation) {
      const state = get();

      return get().setGridState(
        {
          ...state.grid,
          showAxes: visible,
        },
        generation,
      );
    },

    setGridOrigin(origin, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const normalized = normalizePosition(origin);

      if (!normalized) {
        return createResult(false, "Invalid grid origin.");
      }

      if (!arraysEqual(state.grid.origin, normalized)) {
        set({
          grid: Object.freeze({
            ...state.grid,

            origin: normalized,
          }),
        });
      }

      return createResult(true);
    },

    setAdaptiveGrid(enabled, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (typeof enabled !== "boolean") {
        return createResult(false, "Invalid adaptive grid setting.");
      }

      if (state.grid.adaptive !== enabled) {
        set({
          grid: Object.freeze({
            ...state.grid,

            adaptive: enabled,
          }),
        });
      }

      return createResult(true);
    },

    /* =====================================================
     * 14.11 Construction plane
     * =================================================== */

    setConstructionPlane(plane, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (!isRegisteredValue("WORKSPACE_PLANES", plane)) {
        return createResult(false, "Unsupported construction plane.");
      }

      if (state.grid.constructionPlane !== plane) {
        set({
          grid: Object.freeze({
            ...state.grid,

            constructionPlane: plane,
          }),
        });
      }

      return createResult(true);
    },

    setConstructionPlaneVisibility(visible, generation) {
      const state = get();

      return get().setGridState(
        {
          ...state.grid,
          constructionPlaneVisible: visible,
        },
        generation,
      );
    },

    setConstructionPlaneOffset(offset, generation) {
      const state = get();

      return get().setGridState(
        {
          ...state.grid,
          constructionPlaneOffset: offset,
        },
        generation,
      );
    },

    resetGrid(generation) {
      return get().setGridState(createInitialGridState(), generation);
    },

    toggleConstructionPlane(generation) {
      const state = get();

      return get().setConstructionPlaneVisibility(
        !state.grid.constructionPlaneVisible,
        generation,
      );
    },

    /* =====================================================
     * 14.12 Snapping configuration
     * =================================================== */

    setSnappingState(value, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      const normalized = normalizeWorkspaceSnappingState(value);

      if (!normalized) {
        return createResult(false, "Invalid snapping configuration.");
      }

      const unchanged = Object.keys(normalized).every(
        (key) => state.snapping[key] === normalized[key],
      );

      if (!unchanged) {
        set({
          snapping: normalized,
        });
      }

      return createResult(true);
    },

    updateSnappingState(patch, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (!isPlainObject(patch)) {
        return createResult(false, "Invalid snapping settings.");
      }

      return get().setSnappingState(
        {
          ...state.snapping,
          ...patch,
        },
        generation,
      );
    },

    setSnappingEnabled(enabled, generation) {
      return get().updateSnappingState({ enabled }, generation);
    },

    toggleSnapping(generation) {
      return get().setSnappingEnabled(!get().snapping.enabled, generation);
    },

    setPositionSnapping(enabled, increment, generation) {
      return get().updateSnappingState(
        {
          positionEnabled: enabled,

          positionIncrement: increment,
        },
        generation,
      );
    },

    setRotationSnapping(enabled, increment, generation) {
      return get().updateSnappingState(
        {
          rotationEnabled: enabled,

          rotationIncrement: increment,
        },
        generation,
      );
    },

    setScaleSnapping(enabled, increment, generation) {
      return get().updateSnappingState(
        {
          scaleEnabled: enabled,

          scaleIncrement: increment,
        },
        generation,
      );
    },

    /* =====================================================
     * 14.13 Workspace panels
     * =================================================== */

    setPanelVisibility(panel, visible, generation) {
      const state = get();
      const panelId = resolveWorkspacePanelId(panel);
      const layoutPanel = panel === "toolbar" || panel === "statusBar";

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (
        (!isRegisteredValue("WORKSPACE_PANELS", panelId) &&
          !layoutPanel) ||
        typeof visible !== "boolean"
      ) {
        return createResult(false, "Invalid workspace panel.");
      }

      if (state.panels[panelId] === visible) {
        return createResult(true);
      }

      set({
        panels: Object.freeze({
          ...state.panels,

          [panelId]: visible,
        }),
      });

      return createResult(true);
    },

    togglePanelVisibility(panel, generation) {
      const panelId = resolveWorkspacePanelId(panel);

      return get().setPanelVisibility(
        panel,
        !get().panels[panelId],
        generation,
      );
    },

    resetPanels(generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      set({
        panels: resolveInitialPanels(),
      });

      return createResult(true);
    },

    /* =====================================================
     * 14.14 Undo and redo
     * =================================================== */

    undo(generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (state.history.past.length === 0) {
        return createResult(false, "No preview action to undo.");
      }

      const previous = state.history.past.at(-1);

      const current = createHistoryEntry(state, previous.action);

      set({
        scene: previous.scene,

        selection: normalizeSceneSelection(
          Object.freeze({
            ...previous.selection,

            mode: state.selection.mode,
          }),
          previous.scene,
        ),

        history: Object.freeze({
          past: Object.freeze(state.history.past.slice(0, -1)),

          future: Object.freeze(
            [current, ...state.history.future].slice(0, state.history.limit),
          ),

          limit: state.history.limit,

          lastAction: previous.action,
        }),

        sceneVersion: state.sceneVersion + 1,

        dirty: true,
      });

      return createResult(true, null, {
        action: previous.action,
      });
    },

    redo(generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (state.history.future.length === 0) {
        return createResult(false, "No preview action to redo.");
      }

      const next = state.history.future[0];

      const current = createHistoryEntry(state, next.action);

      set({
        scene: next.scene,

        selection: normalizeSceneSelection(
          Object.freeze({
            ...next.selection,

            mode: state.selection.mode,
          }),
          next.scene,
        ),

        history: Object.freeze({
          past: Object.freeze(
            [...state.history.past, current].slice(-state.history.limit),
          ),

          future: Object.freeze(state.history.future.slice(1)),

          limit: state.history.limit,

          lastAction: next.action,
        }),

        sceneVersion: state.sceneVersion + 1,

        dirty: true,
      });

      return createResult(true, null, {
        action: next.action,
      });
    },

    clearHistory(generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      set({
        history: createEmptyHistory(state.history.limit),
      });

      return createResult(true);
    },

    setHistoryLimit(limit, generation) {
      const state = get();

      if (!canUpdateWorkspace(state, generation)) {
        return unavailableResult();
      }

      if (
        !isPositiveInteger(limit) ||
        limit > WORKSPACE_STORE_LIMITS.MAX_HISTORY_LIMIT
      ) {
        return createResult(false, "Invalid preview history limit.");
      }

      if (state.history.limit === limit) {
        return createResult(true);
      }

      set({
        history: Object.freeze({
          ...state.history,

          limit,

          past: Object.freeze(state.history.past.slice(-limit)),

          future: Object.freeze(state.history.future.slice(0, limit)),
        }),
      });

      return createResult(true);
    },

    /* =====================================================
     * 14.15 Unsupported operation protection
     * =================================================== */

    executeCadOperation() {
      return createResult(false, "Exact CAD modelling is not available.");
    },

    executeGeometryWorkerOperation() {
      return createResult(false, "Geometry worker execution is not available.");
    },

    exportGeometry() {
      return createResult(false, "Geometry export is not available.");
    },

    validateManufacturing() {
      return createResult(false, "Manufacturing validation is not available.");
    },

    saveProject() {
      return createResult(false, "Project persistence is not available.");
    },

    attachProject() {
      return createResult(false, "Project integration remains deferred.");
    },

    applyTemplate() {
      return createResult(
        false,
        "Project template application is not available.",
      );
    },
  })),
);

/* =========================================================
 * 15. Optimized selectors
 *
 * Select primitive values or stable immutable references.
 * Avoid subscribing React components to the entire store.
 * ======================================================= */

export const workspaceSelectors = Object.freeze({
  version: (state) => state.version,

  status: (state) => state.status,

  initialized: (state) => state.initialized,

  disposed: (state) => state.disposed,

  generation: (state) => state.generation,

  ready: isWorkspaceReady,

  error: (state) => state.error,

  coordinateSystem: (state) => state.coordinateSystem,

  activeTool: (state) => state.activeTool,

  activeViewport: (state) => state.activeViewport,

  activeProjection: (state) => state.activeProjection,

  cameras: (state) => state.cameras,

  activeCamera: (state) =>
    state.activeProjection ? state.cameras[state.activeProjection] : null,

  perspectiveCamera: (state) => state.cameras.perspective,

  orthographicCamera: (state) => state.cameras.orthographic,

  scene: (state) => state.scene,

  sceneVersion: (state) => state.sceneVersion,

  objectsById: (state) => state.scene.objectsById,

  objectIds: (state) => state.scene.objectIds,

  objectCount: (state) => state.scene.objectIds.length,

  selection: (state) => state.selection,

  selectionMode: (state) => state.selection.mode,

  selectedIds: (state) => state.selection.selectedIds,

  selectedCount: (state) => state.selection.selectedIds.length,

  primarySelectionId: (state) => state.selection.primarySelectionId,

  primarySelectedObject: (state) =>
    getSceneObject(state.scene, state.selection.primarySelectionId),

  grid: (state) => state.grid,

  gridVisible: (state) => state.grid.visible,

  gridIncrement: (state) => state.grid.increment,

  constructionPlane: (state) => state.grid.constructionPlane,

  snapping: (state) => state.snapping,

  snappingEnabled: (state) => state.snapping.enabled,

  panels: (state) => state.panels,

  canUndo: (state) => isWorkspaceReady(state) && state.history.past.length > 0,

  canRedo: (state) =>
    isWorkspaceReady(state) && state.history.future.length > 0,

  undoCount: (state) => state.history.past.length,

  redoCount: (state) => state.history.future.length,

  historyLimit: (state) => state.history.limit,

  dirty: (state) => state.dirty,

  policy: (state) => state.policy,

  configurationValidation: (state) => state.configurationValidation,
});

/* =========================================================
 * 16. Parameterized selectors
 * ======================================================= */

export function selectWorkspaceObject(id) {
  return (state) => getSceneObject(state.scene, id);
}

export function selectWorkspaceObjectSelected(id) {
  return (state) => state.selection.selectedIds.includes(id);
}

export function selectWorkspaceObjectVisible(id) {
  return (state) => getSceneObject(state.scene, id)?.visible === true;
}

export function selectWorkspaceObjectLocked(id) {
  return (state) => getSceneObject(state.scene, id)?.locked === true;
}

export function selectWorkspacePanelVisible(panel) {
  const panelId = resolveWorkspacePanelId(panel);

  return (state) =>
    Object.prototype.hasOwnProperty.call(state.panels, panelId) &&
    state.panels[panelId] === true;
}

export function selectWorkspaceCamera(projection) {
  return (state) =>
    Object.values(WORKSPACE_CAMERA_PROJECTIONS).includes(projection)
      ? state.cameras[projection]
      : null;
}

export const selectWorkspaceInitialized = (state) => state.initialized === true;
export const selectWorkspaceRevision = (state) => state.revisionId;
export const selectCoordinateSystem = (state) => state.coordinateSystem;

let cachedWorkspaceCapabilitiesState = null;
let cachedWorkspaceCapabilities = EMPTY_OBJECT;

export const selectWorkspaceCapabilities = (state) => {
  if (cachedWorkspaceCapabilitiesState === state) {
    return cachedWorkspaceCapabilities;
  }

  cachedWorkspaceCapabilitiesState = state;
  cachedWorkspaceCapabilities = Object.freeze({
    projectIntegration: state.projectIntegrationEnabled === true,
    exactCad: state.exactCadEnabled === true,
    geometryWorker: state.geometryWorkerEnabled === true,
    manufacturingValidation:
      state.manufacturingValidationEnabled === true,
    geometryExport: state.geometryExportEnabled === true,
  });

  return cachedWorkspaceCapabilities;
};
export const selectActiveTool = (state) => state.activeTool;
export const selectActiveViewportId = (state) => state.activeViewport;
export const selectViewport = (state) => state.activeViewport;
export const selectViewportView = (state) => state.activeProjection;
export const selectCameraType = (state) => state.activeProjection;
export const selectActiveCamera = (state) =>
  state.activeProjection ? state.cameras[state.activeProjection] : null;
export const selectPerspectiveCamera = (state) => state.cameras.perspective;
export const selectOrthographicCamera = (state) => state.cameras.orthographic;
export const selectObjectsById = (state) => state.scene.objectsById;
export const selectObjectIds = (state) => state.scene.objectIds;
export const selectObjectCount = (state) => state.scene.objectIds.length;
export const selectPreviewObjects = (state) => selectWorkspaceObjects(state);
export const selectVisibleObjects = (state) => selectVisibleWorkspaceObjects(state);
export const selectHiddenObjects = (state) =>
  Object.freeze(selectWorkspaceObjects(state).filter((object) => !object.visible));
export const selectLockedObjects = (state) =>
  Object.freeze(selectWorkspaceObjects(state).filter((object) => object.locked));
export const selectTransformableObjects = (state) =>
  Object.freeze(selectWorkspaceObjects(state).filter((object) =>
    object.locked !== true && object.visible === true));
export const selectSelectedObjectIds = (state) => state.selection.selectedIds;
export const selectSelectedObjects = (state) =>
  selectSelectedWorkspaceObjects(state);
export const selectSelectionCount = (state) => state.selection.selectedIds.length;
export const selectHasSelection = (state) =>
  state.selection.selectedIds.length > 0;
export const selectPrimarySelectedObjectId = (state) =>
  state.selection.primarySelectionId;
export const selectPrimarySelectedObject = (state) =>
  getSceneObject(state.scene, state.selection.primarySelectionId);
export const selectPrimarySelectedTransform = (state) =>
  getSceneObject(state.scene, state.selection.primarySelectionId)?.transform ?? null;
export const selectCanTransformSelection = (state) =>
  state.selection.selectedIds.length > 0 &&
  state.selection.selectedIds.some((id) => {
    const object = getSceneObject(state.scene, id);
    return object?.visible === true && object?.locked !== true;
  });
export const selectCanDeleteSelection = (state) =>
  state.selection.selectedIds.length > 0;
export const selectGrid = (state) => state.grid;
export const selectGridVisible = (state) => state.grid.visible;
export const selectSnapping = (state) => state.snapping;
export const selectSnappingEnabled = (state) => state.snapping.enabled;
export const selectConstructionPlane = (state) => state.grid.constructionPlane;
export const selectActiveConstructionPlane = (state) =>
  state.grid.constructionPlane;
export const selectPanels = (state) => state.panels;
export const selectCanUndo = (state) =>
  isWorkspaceReady(state) && state.history.past.length > 0;
export const selectCanRedo = (state) =>
  isWorkspaceReady(state) && state.history.future.length > 0;
export const selectUndoLabel = (state) =>
  state.history.past.length > 0
    ? `Undo ${state.history.past[state.history.past.length - 1].label}`
    : "Undo";
export const selectRedoLabel = (state) =>
  state.history.future.length > 0
    ? `Redo ${state.history.future[state.history.future.length - 1].label}`
    : "Redo";
export const selectUndoCount = (state) => state.history.past.length;
export const selectRedoCount = (state) => state.history.future.length;
export const selectWorkspaceStatistics = (state) =>
  Object.freeze({
    objectCount: state.scene.objectIds.length,
    selectedCount: state.selection.selectedIds.length,
    visibleCount: selectWorkspaceObjects(state).filter((object) => object.visible).length,
    lockedCount: selectWorkspaceObjects(state).filter((object) => object.locked).length,
    undoCount: state.history.past.length,
    redoCount: state.history.future.length,
  });

export const createObjectSelector = selectWorkspaceObject;
export const createObjectTransformSelector = (id) => (state) =>
  getSceneObject(state.scene, id)?.transform ?? null;
export const createObjectVisibilitySelector = selectWorkspaceObjectVisible;
export const createObjectLockedSelector = selectWorkspaceObjectLocked;
export const createObjectSelectedSelector = selectWorkspaceObjectSelected;
export const createPanelVisibilitySelector = selectWorkspacePanelVisible;
export const createCapabilitySelector = (capability) => (state) =>
  selectWorkspaceCapabilities(state)[capability] === true;

export const getWorkspaceDiagnostics = getWorkspaceStoreDiagnostics;
export const getWorkspaceStateSnapshot = getWorkspaceSnapshot;
export const getSupportedWorkspaceTools = () =>
  Object.freeze(getRegistryValues("WORKSPACE_TOOLS"));
export const getWorkspaceLimits = () => WORKSPACE_STORE_LIMITS;

/* =========================================================
 * 17. Memoized scene selectors
 * ======================================================= */

let cachedScene = null;

let cachedSceneRecords = EMPTY_ARRAY;

export function selectWorkspaceObjects(state) {
  if (cachedScene === state.scene) {
    return cachedSceneRecords;
  }

  cachedScene = state.scene;

  cachedSceneRecords = Object.freeze(getSceneRecords(state.scene));

  return cachedSceneRecords;
}

let cachedVisibleScene = null;

let cachedVisibleObjects = EMPTY_ARRAY;

export function selectVisibleWorkspaceObjects(state) {
  if (cachedVisibleScene === state.scene) {
    return cachedVisibleObjects;
  }

  cachedVisibleScene = state.scene;

  cachedVisibleObjects = Object.freeze(
    selectWorkspaceObjects(state).filter((object) => object.visible),
  );

  return cachedVisibleObjects;
}

let cachedSelectionScene = null;

let cachedSelectedIds = null;

let cachedSelectedObjects = EMPTY_ARRAY;

export function selectSelectedWorkspaceObjects(state) {
  if (
    cachedSelectionScene === state.scene &&
    cachedSelectedIds === state.selection.selectedIds
  ) {
    return cachedSelectedObjects;
  }

  cachedSelectionScene = state.scene;

  cachedSelectedIds = state.selection.selectedIds;

  cachedSelectedObjects = Object.freeze(
    state.selection.selectedIds
      .map((id) => getSceneObject(state.scene, id))
      .filter(isPreviewObjectSelectable),
  );

  return cachedSelectedObjects;
}

/* =========================================================
 * 18. Stable action selector
 * ======================================================= */

const WORKSPACE_ACTION_NAMES = Object.freeze([
  "initializeWorkspace",
  "resetWorkspace",
  "disposeWorkspace",
  "setWorkspaceError",
  "clearWorkspaceError",

  "setActiveTool",
  "clearActiveTool",

  "setActiveViewport",
  "setViewportSize",
  "setActiveProjection",
  "setCameraState",
  "updateCameraState",
  "setCameraView",
  "resetCameraStates",

  "registerPreviewObject",
  "removePreviewObject",
  "clearPreviewObjects",

  "setPreviewObjectTransform",
  "updatePreviewObjectTransform",
  "setPreviewObjectPosition",
  "setPreviewObjectRotation",
  "setPreviewObjectScale",
  "resetPreviewObjectTransform",

  "renamePreviewObject",
  "setPreviewObjectVisibility",
  "togglePreviewObjectVisibility",
  "setPreviewObjectLocked",
  "togglePreviewObjectLocked",

  "setSelectionMode",
  "updateSelection",
  "selectPreviewObject",
  "addPreviewObjectToSelection",
  "removePreviewObjectFromSelection",
  "togglePreviewObjectSelection",
  "selectAllPreviewObjects",
  "clearSelection",

  "setGridState",
  "setGridVisibility",
  "toggleGridVisibility",
  "setGridSize",
  "setGridDivisions",
  "setGridIncrement",
  "setGridOrigin",
  "setAdaptiveGrid",
  "setAxesVisibility",
  "setConstructionPlane",
  "setConstructionPlaneVisibility",
  "setConstructionPlaneOffset",
  "toggleConstructionPlane",
  "resetGrid",

  "setSnappingState",
  "updateSnappingState",
  "setSnappingEnabled",
  "toggleSnapping",
  "setPositionSnapping",
  "setRotationSnapping",
  "setScaleSnapping",

  "setPanelVisibility",
  "togglePanelVisibility",
  "resetPanels",

  "undo",
  "redo",
  "clearHistory",
  "setHistoryLimit",

  "executeCadOperation",
  "executeGeometryWorkerOperation",
  "exportGeometry",
  "validateManufacturing",
  "saveProject",
  "attachProject",
  "applyTemplate",
]);

const workspaceActions = Object.freeze(
  Object.fromEntries(
    WORKSPACE_ACTION_NAMES.map((name) => [
      name,
      internalWorkspaceStore.getState()[name],
    ]),
  ),
);

const currentWorkspaceState = () =>
  internalWorkspaceStore.getState();

const invokeWorkspaceAction = (name, ...args) =>
  currentWorkspaceState()[name](...args);

const runWorkspaceBatch = (values, action, errorMessage) => {
  if (!Array.isArray(values)) {
    return createResult(false, errorMessage);
  }

  for (const value of values) {
    const result = action(value);

    if (result?.ok === false) {
      return result;
    }
  }

  return createResult(true);
};

const updateLegacyGrid = (patch) => {
  if (!isPlainObject(patch)) {
    return createResult(false, "Invalid workspace grid update.");
  }

  const state = currentWorkspaceState();
  const nextGrid = { ...state.grid, ...patch };

  if (patch.axesVisible !== undefined) {
    nextGrid.showAxes = patch.axesVisible;
  }

  if (patch.gridVisible !== undefined) {
    nextGrid.visible = patch.gridVisible;
  }

  if (patch.plane !== undefined) {
    nextGrid.constructionPlane = patch.plane;
  }

  return state.setGridState(nextGrid);
};

const legacyWorkspaceActions = Object.freeze({
  cleanupWorkspace: () => invokeWorkspaceAction("resetWorkspace"),
  resetActiveTool: () => invokeWorkspaceAction("clearActiveTool"),
  setViewportView: (view) => invokeWorkspaceAction("setCameraView", view),
  setCameraType: (type) => invokeWorkspaceAction("setActiveProjection", type),
  updateCamera: (type, patch) =>
    invokeWorkspaceAction("updateCameraState", type, patch),
  updateActiveCamera: (patch) => {
    const state = currentWorkspaceState();
    return state.activeProjection
      ? state.updateCameraState(state.activeProjection, patch)
      : createResult(false, "Active camera is unavailable.");
  },
  resetCamera: (type) => {
    const state = currentWorkspaceState();
    const projection = type ?? state.activeProjection;
    const camera = createInitialCameraStates()[projection];

    return camera
      ? state.setCameraState(projection, camera)
      : createResult(false, "Requested camera is unavailable.");
  },
  addPreviewObject: (object) =>
    invokeWorkspaceAction("registerPreviewObject", object),
  addPreviewObjects: (objects) =>
    runWorkspaceBatch(
      objects,
      (object) => invokeWorkspaceAction("registerPreviewObject", object),
      "Preview objects must be an array.",
    ),
  removePreviewObjects: (ids) =>
    runWorkspaceBatch(
      ids,
      (id) => invokeWorkspaceAction("removePreviewObject", id),
      "Preview object identifiers must be an array.",
    ),
  selectObject: (id, additive = false) =>
    invokeWorkspaceAction("updateSelection", {
      targetIds: [id],
      action: additive
        ? constants.WORKSPACE_SELECTION_ACTIONS.ADD
        : constants.WORKSPACE_SELECTION_ACTIONS.REPLACE,
    }),
  selectObjects: (ids, additive = false) =>
    invokeWorkspaceAction("updateSelection", {
      targetIds: ids,
      action: additive
        ? constants.WORKSPACE_SELECTION_ACTIONS.ADD
        : constants.WORKSPACE_SELECTION_ACTIONS.REPLACE,
    }),
  toggleObjectSelection: (id) =>
    invokeWorkspaceAction("updateSelection", {
      targetIds: [id],
      action: constants.WORKSPACE_SELECTION_ACTIONS.TOGGLE,
    }),
  deselectObject: (id) =>
    invokeWorkspaceAction("updateSelection", {
      targetIds: [id],
      action: constants.WORKSPACE_SELECTION_ACTIONS.REMOVE,
    }),
  selectAllObjects: () => {
    const state = currentWorkspaceState();
    return state.updateSelection({
      targetIds: state.scene.objectIds,
      action: constants.WORKSPACE_SELECTION_ACTIONS.SELECT_ALL,
    });
  },
  setPrimarySelectedObject: (id) =>
    invokeWorkspaceAction("updateSelection", {
      targetIds: [id],
      action: constants.WORKSPACE_SELECTION_ACTIONS.REPLACE,
    }),
  updateObjectTransform: (id, patch) =>
    invokeWorkspaceAction("updatePreviewObjectTransform", id, patch),
  updateObjectTransforms: (updates) =>
    runWorkspaceBatch(
      updates,
      (update) =>
        invokeWorkspaceAction(
          "updatePreviewObjectTransform",
          update?.id,
          update?.transform ?? update?.patch ?? update,
        ),
      "Object transforms must be an array.",
    ),
  updateSelectedObjectsTransform: (patch) => {
    const state = currentWorkspaceState();
    return runWorkspaceBatch(
      state.selection.selectedIds,
      (id) => state.updatePreviewObjectTransform(id, patch),
      "Selected objects are unavailable.",
    );
  },
  setObjectPosition: (id, position) =>
    invokeWorkspaceAction("setPreviewObjectPosition", id, position),
  setObjectRotation: (id, rotation) =>
    invokeWorkspaceAction("setPreviewObjectRotation", id, rotation),
  setObjectScale: (id, scale) =>
    invokeWorkspaceAction("setPreviewObjectScale", id, scale),
  resetObjectTransform: (id) =>
    invokeWorkspaceAction("resetPreviewObjectTransform", id),
  setObjectVisibility: (id, visible) =>
    invokeWorkspaceAction("setPreviewObjectVisibility", id, visible),
  toggleObjectVisibility: (id) =>
    invokeWorkspaceAction("togglePreviewObjectVisibility", id),
  setObjectLocked: (id, locked) =>
    invokeWorkspaceAction("setPreviewObjectLocked", id, locked),
  toggleObjectLocked: (id) =>
    invokeWorkspaceAction("togglePreviewObjectLocked", id),
  updateGrid: updateLegacyGrid,
  setGridVisibility: (visible) =>
    invokeWorkspaceAction("setGridVisibility", visible),
  toggleGrid: () => invokeWorkspaceAction("toggleGridVisibility"),
  setGridDivisions: (divisions) =>
    invokeWorkspaceAction("setGridDivisions", divisions),
  setAxesVisibility: (visible) =>
    invokeWorkspaceAction("setAxesVisibility", visible),
  resetGrid: () => invokeWorkspaceAction("resetGrid"),
  updateSnapping: (patch) =>
    invokeWorkspaceAction("updateSnappingState", patch),
  setTranslationSnap: (increment) => {
    const state = currentWorkspaceState();
    return state.setPositionSnapping(
      increment !== null,
      increment ?? state.snapping.positionIncrement,
    );
  },
  setRotationSnap: (increment) => {
    const state = currentWorkspaceState();
    return state.setRotationSnapping(
      increment !== null,
      increment ?? state.snapping.rotationIncrement,
    );
  },
  setScaleSnap: (increment) => {
    const state = currentWorkspaceState();
    return state.setScaleSnapping(
      increment !== null,
      increment ?? state.snapping.scaleIncrement,
    );
  },
  resetSnapping: () =>
    invokeWorkspaceAction(
      "setSnappingState",
      createInitialSnappingState(),
    ),
  updateConstructionPlane: (patch) => {
    if (!isPlainObject(patch)) {
      return createResult(false, "Invalid construction plane update.");
    }

    const state = currentWorkspaceState();
    const current = state.grid;

    return state.setGridState({
      ...current,
      constructionPlane: patch.plane ?? current.constructionPlane,
      constructionPlaneVisible:
        patch.visible ?? current.constructionPlaneVisible,
      constructionPlaneOffset:
        patch.offset ?? current.constructionPlaneOffset,
    });
  },
  setConstructionPlane: (plane) =>
    invokeWorkspaceAction(
      "setConstructionPlane",
      typeof plane === "object" ? plane?.plane : plane,
    ),
  setConstructionPlaneVisibility: (visible) =>
    invokeWorkspaceAction("setConstructionPlaneVisibility", visible),
  setConstructionPlaneOffset: (offset) =>
    invokeWorkspaceAction("setConstructionPlaneOffset", offset),
  toggleConstructionPlane: () =>
    invokeWorkspaceAction("toggleConstructionPlane"),
  resetConstructionPlane: () => {
    const state = currentWorkspaceState();
    return state.setGridState({
      ...state.grid,
      constructionPlane: resolveDefaultPlane(),
      constructionPlaneVisible: true,
      constructionPlaneOffset: 0,
    });
  },
  resetPanels: () => invokeWorkspaceAction("resetPanels"),
  clearHistory: () => invokeWorkspaceAction("clearHistory"),
});

const publicWorkspaceActions = Object.freeze({
  ...workspaceActions,
  ...legacyWorkspaceActions,
  setViewportSize: (...args) =>
    invokeWorkspaceAction("setViewportSize", ...args),
  setGridSize: (size) => invokeWorkspaceAction("setGridSize", size),
  setConstructionPlaneVisibility: (visible) =>
    invokeWorkspaceAction("setConstructionPlaneVisibility", visible),
  setConstructionPlaneOffset: (offset) =>
    invokeWorkspaceAction("setConstructionPlaneOffset", offset),
});

let cachedPublicStateSource = null;
let cachedPublicState = null;

function createPublicWorkspaceState(state) {
  if (state === cachedPublicStateSource) {
    return cachedPublicState;
  }

  const activeCamera = state.activeProjection
    ? state.cameras[state.activeProjection]
    : null;

  const grid = Object.freeze({
    ...state.grid,
    axesVisible: state.grid.showAxes,
  });

  const viewport = Object.freeze({
    id: state.activeViewport,
    view: activeCamera?.view ?? null,
    cameraType: state.activeProjection,
    width: state.viewportSize.width,
    height: state.viewportSize.height,
    devicePixelRatio: state.viewportSize.devicePixelRatio,
    cameras: state.cameras,
  });

  const constructionPlane = Object.freeze({
    plane: state.grid.constructionPlane,
    activePlane: state.grid.constructionPlane,
    visible: state.grid.constructionPlaneVisible,
    offset: state.grid.constructionPlaneOffset,
  });

  const capabilities = Object.freeze({
    exactCadModelling: state.exactCadEnabled,
    geometryWorkerExecution: state.geometryWorkerEnabled,
    geometryExport: state.geometryExportEnabled,
    manufacturingValidation: state.manufacturingValidationEnabled,
    projectPersistence: false,
    projectIntegration: state.projectIntegrationEnabled,
    backendIntegration: false,
    cameraControls: true,
    objectSelection: true,
    objectTransforms: true,
    objectVisibility: true,
    objectLocking: true,
    gridControls: true,
    snapping: true,
    constructionPlanes: true,
    undoRedo: true,
  });

  const coordinateSystem = Object.freeze({
    ...state.coordinateSystem,
    handedness:
      state.coordinateSystem?.handedness === "right-handed"
        ? "right"
        : state.coordinateSystem?.handedness,
  });

  const panels = Object.freeze({
    ...state.panels,
    objectExplorer:
      state.panels[constants.WORKSPACE_PANELS?.OBJECT_TREE] ?? true,
    toolbar: state.panels.toolbar ?? true,
    statusBar: state.panels.statusBar ?? true,
  });

  cachedPublicStateSource = state;
  cachedPublicState = Object.freeze({
    ...state,
    ...publicWorkspaceActions,
    scene: state.scene,
    objectsById: state.scene.objectsById,
    objectIds: state.scene.objectIds,
    selectedObjectIds: state.selection.selectedIds,
    panels,
    viewport,
    grid,
    constructionPlane,
    capabilities,
    coordinateSystem,
  });

  return cachedPublicState;
}

export function selectWorkspaceActions() {
  return publicWorkspaceActions;
}

/* =========================================================
 * 19. Public Zustand hook
 *
 * Raw setState is intentionally not exposed.
 * Consumers must use validated store actions.
 * ======================================================= */

export function useWorkspaceStore(selector = workspaceSelectors.status) {
  return internalWorkspaceStore((state) =>
    selector(createPublicWorkspaceState(state)),
  );
}

export function useWorkspaceActions() {
  return internalWorkspaceStore(selectWorkspaceActions);
}

export function useWorkspaceLifecycle() {
  return internalWorkspaceStore(
    useShallow((state) => ({
      status: state.status,

      initialized: state.initialized,

      disposed: state.disposed,

      generation: state.generation,

      ready: isWorkspaceReady(state),

      error: state.error,
    })),
  );
}

export function useWorkspaceToolState() {
  return internalWorkspaceStore(
    useShallow((state) => ({
      activeTool: state.activeTool,

      activeViewport: state.activeViewport,

      activeProjection: state.activeProjection,
    })),
  );
}

export function useWorkspaceCameraState() {
  return internalWorkspaceStore(
    useShallow((state) => ({
      activeProjection: state.activeProjection,

      camera: workspaceSelectors.activeCamera(state),

      perspective: state.cameras.perspective,

      orthographic: state.cameras.orthographic,
    })),
  );
}

export function useWorkspaceScene() {
  return internalWorkspaceStore(
    useShallow((state) => ({
      objectIds: state.scene.objectIds,

      objectsById: state.scene.objectsById,

      objectCount: state.scene.objectIds.length,

      sceneVersion: state.sceneVersion,
    })),
  );
}

export function useWorkspaceSelection() {
  return internalWorkspaceStore(workspaceSelectors.selection);
}

export function useWorkspaceGrid() {
  return internalWorkspaceStore(workspaceSelectors.grid);
}

export function useWorkspaceSnapping() {
  return internalWorkspaceStore(workspaceSelectors.snapping);
}

export function useWorkspacePanels() {
  return internalWorkspaceStore(workspaceSelectors.panels);
}

export function useWorkspaceHistory() {
  return internalWorkspaceStore(
    useShallow((state) => ({
      canUndo: workspaceSelectors.canUndo(state),

      canRedo: workspaceSelectors.canRedo(state),

      undoCount: state.history.past.length,

      redoCount: state.history.future.length,

      limit: state.history.limit,

      lastAction: state.history.lastAction,
    })),
  );
}

export function useWorkspaceObjects() {
  return internalWorkspaceStore(selectWorkspaceObjects);
}

export function useVisibleWorkspaceObjects() {
  return internalWorkspaceStore(selectVisibleWorkspaceObjects);
}

export function useSelectedWorkspaceObjects() {
  return internalWorkspaceStore(selectSelectedWorkspaceObjects);
}

export function useWorkspaceObject(id) {
  return internalWorkspaceStore(selectWorkspaceObject(id));
}

export function useWorkspaceObjectSelected(id) {
  return internalWorkspaceStore(selectWorkspaceObjectSelected(id));
}

export function useWorkspacePanelVisible(panel) {
  return internalWorkspaceStore(selectWorkspacePanelVisible(panel));
}

/* =========================================================
 * 20. Read-only imperative store access
 * ======================================================= */

export function getWorkspaceState() {
  return createPublicWorkspaceState(
    internalWorkspaceStore.getState(),
  );
}

export function getWorkspaceActions() {
  return publicWorkspaceActions;
}

export function subscribeToWorkspace(
  selectorOrListener,
  listenerOrOptions,
  options = {},
) {
  if (typeof selectorOrListener !== "function") {
    throw new TypeError(
      "Workspace subscription requires a listener.",
    );
  }

  if (typeof listenerOrOptions !== "function") {
    return internalWorkspaceStore.subscribe(
      (state, previousState) =>
        selectorOrListener(
          createPublicWorkspaceState(state),
          createPublicWorkspaceState(previousState),
        ),
    );
  }

  const selector = selectorOrListener;
  const listener = listenerOrOptions;

  return internalWorkspaceStore.subscribe(
    (state) => selector(createPublicWorkspaceState(state)),
    listener,
    {
      equalityFn:
        typeof options.equalityFn === "function"
          ? options.equalityFn
          : Object.is,

      fireImmediately: options.fireImmediately === true,
    },
  );
}

/* =========================================================
 * 21. Serializable workspace snapshot
 *
 * Snapshot is for local diagnostics and preview rendering.
 * It is not a project file, CAD export or persistence API.
 * ======================================================= */

export function getWorkspaceSnapshot() {
  const state = internalWorkspaceStore.getState();

  return Object.freeze({
    version: state.version,

    generation: state.generation,

    status: state.status,

    initialized: state.initialized,

    disposed: state.disposed,

    coordinateSystem: state.coordinateSystem,

    activeTool: state.activeTool,

    activeViewport: state.activeViewport,

    activeProjection: state.activeProjection,

    cameras: state.cameras,

    objects: selectWorkspaceObjects(state),

    selection: state.selection,

    grid: state.grid,

    snapping: state.snapping,

    panels: state.panels,

    sceneVersion: state.sceneVersion,

    dirty: state.dirty,

    history: Object.freeze({
      undoCount: state.history.past.length,

      redoCount: state.history.future.length,

      limit: state.history.limit,

      lastAction: state.history.lastAction,
    }),

    error: state.error,

    policy: WORKSPACE_POLICY,
  });
}

/* =========================================================
 * 22. Workspace state validation
 * ======================================================= */

export function validateWorkspaceStoreState(
  state = internalWorkspaceStore.getState(),
) {
  const errors = [];

  if (!state || !state.scene || !state.selection || !state.history) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Invalid workspace state structure."]),
    });
  }

  const { scene, selection, history } = state;

  if (!Array.isArray(scene.objectIds) || !isPlainObject(scene.objectsById)) {
    errors.push("Invalid preview scene registry.");
  } else {
    const uniqueIds = new Set(scene.objectIds);

    if (uniqueIds.size !== scene.objectIds.length) {
      errors.push("Duplicate preview object identifiers.");
    }

    if (Object.keys(scene.objectsById).length !== scene.objectIds.length) {
      errors.push("Preview object index is inconsistent.");
    }

    if (scene.objectIds.length > WORKSPACE_STORE_LIMITS.MAX_OBJECTS) {
      errors.push("Preview object limit exceeded.");
    }

    for (const id of scene.objectIds) {
      const object = getSceneObject(scene, id);

      if (
        !object ||
        object.id !== id ||
        !normalizeWorkspacePreviewObject(object)
      ) {
        errors.push(`Invalid preview object: ${id}`);
      }
    }

    if (!Array.isArray(selection.selectedIds)) {
      errors.push("Invalid selection identifiers.");
    } else {
      const selectedIds = sanitizePreviewSelection(
        selection.selectedIds,
        getSceneRecords(scene),
      );

      if (!arraysEqual(selectedIds, selection.selectedIds)) {
        errors.push("Selection contains stale or invalid objects.");
      }

      if (
        !isMultipleSelectionMode(selection.mode) &&
        selection.selectedIds.length > 1
      ) {
        errors.push("Multiple objects selected in single selection mode.");
      }

      if (
        selection.primarySelectionId !== (selection.selectedIds.at(-1) ?? null)
      ) {
        errors.push("Primary selection is inconsistent.");
      }
    }
  }

  if (
    !isPositiveInteger(history.limit) ||
    history.limit > WORKSPACE_STORE_LIMITS.MAX_HISTORY_LIMIT ||
    !Array.isArray(history.past) ||
    !Array.isArray(history.future) ||
    history.past.length > history.limit ||
    history.future.length > history.limit
  ) {
    errors.push("Invalid bounded preview history.");
  }

  for (const projection of Object.values(WORKSPACE_CAMERA_PROJECTIONS)) {
    const camera = state.cameras?.[projection];

    if (
      camera !== null &&
      camera !== undefined &&
      (camera.projection !== projection ||
        !normalizeWorkspaceCameraState(camera))
    ) {
      errors.push(`Invalid camera state: ${projection}`);
    }
  }

  if (
    state.activeProjection !== null &&
    !state.cameras?.[state.activeProjection]
  ) {
    errors.push("Active camera projection is unavailable.");
  }

  if (
    state.activeTool !== null &&
    !canActivateWorkspacePreviewTool(state.activeTool)
  ) {
    errors.push("Unsupported active workspace tool.");
  }

  if (
    state.projectId !== null ||
    state.revisionId !== null ||
    state.projectIntegrationEnabled !== false ||
    state.exactCadEnabled !== false ||
    state.geometryWorkerEnabled !== false ||
    state.manufacturingValidationEnabled !== false ||
    state.geometryExportEnabled !== false
  ) {
    errors.push("Unsupported CAD or project integration is enabled.");
  }

  if (
    state.disposed &&
    (state.initialized ||
      scene.objectIds.length > 0 ||
      selection.selectedIds.length > 0)
  ) {
    errors.push("Disposed workspace contains active state.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),
  });
}

/* =========================================================
 * 23. Integration diagnostics
 * ======================================================= */

export function getWorkspaceStoreDiagnostics() {
  const state = internalWorkspaceStore.getState();

  const configuration = validateWorkspaceStoreConfiguration();

  const validation = validateWorkspaceStoreState(state);

  return Object.freeze({
    id: WORKSPACE_STORE_ID,

    version: WORKSPACE_STORE_VERSION,

    configVersion: configModule.WORKSPACE_CONFIG_VERSION ?? null,

    constantsVersion: constants.WORKSPACE_CONSTANTS_VERSION ?? null,

    valid: configuration.valid && validation.valid,

    configuration,

    stateValidation: validation,

    lifecycle: Object.freeze({
      status: state.status,

      generation: state.generation,

      initialized: state.initialized,

      disposed: state.disposed,

      ready: isWorkspaceReady(state),
    }),

    scene: Object.freeze({
      objectCount: state.scene.objectIds.length,

      selectedCount: state.selection.selectedIds.length,

      sceneVersion: state.sceneVersion,

      previewOnly: true,

      exactGeometry: false,
    }),

    history: Object.freeze({
      limit: state.history.limit,

      undoCount: state.history.past.length,

      redoCount: state.history.future.length,

      memoryBudgetVerified: false,
    }),

    capabilities: Object.freeze({
      localPreviewState: true,

      cameraState: true,

      viewportState: true,

      previewObjectRegistry: true,

      previewObjectTransforms: true,

      previewObjectSelection: true,

      gridConfiguration: true,

      snappingConfiguration: true,

      panelVisibility: true,

      boundedUndoRedo: true,

      persistentStorage: false,

      actualGeometryCreation: false,

      threeResourceOwnership: false,
    }),

    restrictions: getWorkspaceOperationRestrictions(),

    verification: Object.freeze({
      existingRepositoryInspected: false,

      configurationContractVerified: false,

      constantsContractVerified: false,

      utilitiesRuntimeVerified: false,

      zustandRuntimeVerified: false,

      reactIntegrationVerified: false,

      reactThreeFiberIntegrationVerified: false,

      rendererLifecycleVerified: false,

      undoRedoRenderingVerified: false,

      productionBuildVerified: false,

      runtimeVerified: false,
    }),

    assumptions: Object.freeze([
      "Configuration property paths require local source verification.",

      "Registry export names must match workspaceConstants.js.",

      "Preview objects use the Step 4.1.3 metadata contract.",

      "Camera FOV is expressed in degrees for Three.js.",

      "Snapping increments are stored but not automatically applied.",

      "Camera view selection requires a viewport controller.",

      "Renderer resources must be managed outside Zustand.",

      "Undo and redo restore metadata, not disposed geometry resources.",

      "Continuous transform gestures must commit once at gesture completion.",

      "Generation tokens must be supplied by asynchronous consumers.",

      "History entry limits do not guarantee a fixed memory budget.",

      "All five unresolved Phase 3 integration steps remain deferred.",
    ]),
  });
}

/* =========================================================
 * 24. Public store API
 * ======================================================= */

Object.defineProperties(useWorkspaceStore, {
  getState: {
    value: getWorkspaceState,

    writable: false,

    configurable: false,
  },

  subscribe: {
    value: subscribeToWorkspace,

    writable: false,

    configurable: false,
  },
});

export const workspaceStore = Object.freeze({
  id: WORKSPACE_STORE_ID,

  version: WORKSPACE_STORE_VERSION,

  getState: getWorkspaceState,

  getActions: getWorkspaceActions,

  getSnapshot: getWorkspaceSnapshot,

  subscribe: subscribeToWorkspace,

  selectors: workspaceSelectors,

  validate: validateWorkspaceStoreState,

  diagnostics: getWorkspaceStoreDiagnostics,
});

/* =========================================================
 * 25. Default export
 * ======================================================= */

export default useWorkspaceStore;

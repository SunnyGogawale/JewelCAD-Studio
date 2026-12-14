
// web/src/features/cad/hooks/useWorkspace.js

import {
  useCallback,
  useEffect,
  useMemo,
} from 'react';

import {
  useWorkspaceStore,

  selectWorkspaceInitialized,
  selectWorkspaceRevision,
  selectCoordinateSystem,
  selectWorkspaceCapabilities,

  selectActiveTool,
  selectActiveViewportId,
  selectViewport,
  selectViewportView,

  selectCameraType,
  selectActiveCamera,
  selectPerspectiveCamera,
  selectOrthographicCamera,

  selectObjectsById,
  selectObjectIds,
  selectObjectCount,
  selectPreviewObjects,
  selectVisibleObjects,
  selectHiddenObjects,
  selectLockedObjects,
  selectTransformableObjects,

  selectSelectedObjectIds,
  selectSelectedObjects,
  selectSelectionCount,
  selectHasSelection,
  selectPrimarySelectedObjectId,
  selectPrimarySelectedObject,
  selectPrimarySelectedTransform,

  selectCanTransformSelection,
  selectCanDeleteSelection,

  selectGrid,
  selectGridVisible,
  selectSnapping,
  selectSnappingEnabled,

  selectConstructionPlane,
  selectActiveConstructionPlane,

  selectPanels,

  selectCanUndo,
  selectCanRedo,
  selectUndoLabel,
  selectRedoLabel,
  selectUndoCount,
  selectRedoCount,

  selectWorkspaceStatistics,

  createObjectSelector,
  createObjectTransformSelector,
  createObjectVisibilitySelector,
  createObjectLockedSelector,
  createObjectSelectedSelector,
  createPanelVisibilitySelector,
  createCapabilitySelector,

  getWorkspaceDiagnostics,
  getWorkspaceStateSnapshot,
  getSupportedWorkspaceTools,
  getWorkspaceLimits,
} from '../store/workspaceStore.js';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.1.5
 *
 * React hooks for the centralized CAD preview workspace.
 *
 * Architecture:
 * - React manages component subscriptions and lifecycle.
 * - Zustand remains the single source of truth.
 * - Validation and business logic remain in workspaceStore.js.
 * - Three.js instances remain outside Zustand.
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Length: millimeters
 * - Rotation: radians
 *
 * Restricted functionality:
 * - Exact CAD modelling
 * - Geometry worker execution
 * - Geometry export
 * - Manufacturing validation
 * - Project persistence
 * - Project integration
 * - Backend integration
 *
 * All five unresolved Phase 3 integration steps remain deferred.
 *
 * Integration assumptions:
 * - workspaceStore.js follows the Step 4.1.4 source contract.
 * - React and Zustand are already installed.
 * - The workspace is a single shared preview workspace.
 * - One workspace root owns the initialization lifecycle.
 *
 * Source contracts are based on the previously delivered code.
 * Local repository execution remains unverified.
 */

// ============================================================
// 1. MODULE-LEVEL CONSTANTS
// ============================================================

const SUPPORTED_TOOLS = Object.freeze(
  getSupportedWorkspaceTools()
);

const WORKSPACE_LIMITS = Object.freeze(
  getWorkspaceLimits()
);

const EMPTY_OPTIONS = Object.freeze({});

// ============================================================
// 2. STABLE ACTION ACCESS
// ============================================================

/**
 * Action wrappers access the latest Zustand state at call time.
 *
 * This avoids stale closures and prevents components from
 * subscribing to unrelated workspace state.
 */

const workspaceActions = Object.freeze({
  // Lifecycle

  initializeWorkspace: () =>
    useWorkspaceStore.getState().initializeWorkspace(),

  resetWorkspace: () =>
    useWorkspaceStore.getState().resetWorkspace(),

  cleanupWorkspace: () =>
    useWorkspaceStore.getState().cleanupWorkspace(),

  // Active tools

  setActiveTool: (tool) =>
    useWorkspaceStore.getState().setActiveTool(tool),

  resetActiveTool: () =>
    useWorkspaceStore.getState().resetActiveTool(),

  // Viewport

  setActiveViewport: (viewportId) =>
    useWorkspaceStore
      .getState()
      .setActiveViewport(viewportId),

  setViewportSize: (
    width,
    height,
    devicePixelRatio = 1
  ) =>
    useWorkspaceStore
      .getState()
      .setViewportSize(
        width,
        height,
        devicePixelRatio
      ),

  setViewportView: (view) =>
    useWorkspaceStore
      .getState()
      .setViewportView(view),

  resetViewport: () =>
    useWorkspaceStore.getState().resetViewport(),

  // Camera

  setCameraType: (cameraType) =>
    useWorkspaceStore
      .getState()
      .setCameraType(cameraType),

  updateCamera: (cameraType, patch) =>
    useWorkspaceStore
      .getState()
      .updateCamera(cameraType, patch),

  updateActiveCamera: (patch) =>
    useWorkspaceStore
      .getState()
      .updateActiveCamera(patch),

  resetCamera: (cameraType) =>
    useWorkspaceStore
      .getState()
      .resetCamera(cameraType),

  // Preview object registry

  addPreviewObject: (object) =>
    useWorkspaceStore
      .getState()
      .addPreviewObject(object),

  addPreviewObjects: (objects) =>
    useWorkspaceStore
      .getState()
      .addPreviewObjects(objects),

  renamePreviewObject: (id, name) =>
    useWorkspaceStore
      .getState()
      .renamePreviewObject(id, name),

  removePreviewObject: (id) =>
    useWorkspaceStore
      .getState()
      .removePreviewObject(id),

  removePreviewObjects: (ids) =>
    useWorkspaceStore
      .getState()
      .removePreviewObjects(ids),

  clearPreviewObjects: () =>
    useWorkspaceStore
      .getState()
      .clearPreviewObjects(),

  // Selection

  selectObject: (id, additive = false) =>
    useWorkspaceStore
      .getState()
      .selectObject(id, additive),

  selectObjects: (ids, additive = false) =>
    useWorkspaceStore
      .getState()
      .selectObjects(ids, additive),

  toggleObjectSelection: (id) =>
    useWorkspaceStore
      .getState()
      .toggleObjectSelection(id),

  deselectObject: (id) =>
    useWorkspaceStore
      .getState()
      .deselectObject(id),

  selectAllObjects: () =>
    useWorkspaceStore
      .getState()
      .selectAllObjects(),

  clearSelection: () =>
    useWorkspaceStore
      .getState()
      .clearSelection(),

  setPrimarySelectedObject: (id) =>
    useWorkspaceStore
      .getState()
      .setPrimarySelectedObject(id),

  // Transformation

  updateObjectTransform: (
    id,
    patch,
    options = EMPTY_OPTIONS
  ) =>
    useWorkspaceStore
      .getState()
      .updateObjectTransform(
        id,
        patch,
        options
      ),

  updateObjectTransforms: (
    updates,
    options = EMPTY_OPTIONS
  ) =>
    useWorkspaceStore
      .getState()
      .updateObjectTransforms(
        updates,
        options
      ),

  updateSelectedObjectsTransform: (
    patch,
    options = EMPTY_OPTIONS
  ) =>
    useWorkspaceStore
      .getState()
      .updateSelectedObjectsTransform(
        patch,
        options
      ),

  setObjectPosition: (id, position) =>
    useWorkspaceStore
      .getState()
      .setObjectPosition(id, position),

  setObjectRotation: (id, rotation) =>
    useWorkspaceStore
      .getState()
      .setObjectRotation(id, rotation),

  setObjectScale: (id, scale) =>
    useWorkspaceStore
      .getState()
      .setObjectScale(id, scale),

  resetObjectTransform: (id) =>
    useWorkspaceStore
      .getState()
      .resetObjectTransform(id),

  // Visibility and locking

  setObjectVisibility: (id, visible) =>
    useWorkspaceStore
      .getState()
      .setObjectVisibility(id, visible),

  toggleObjectVisibility: (id) =>
    useWorkspaceStore
      .getState()
      .toggleObjectVisibility(id),

  setObjectLocked: (id, locked) =>
    useWorkspaceStore
      .getState()
      .setObjectLocked(id, locked),

  toggleObjectLocked: (id) =>
    useWorkspaceStore
      .getState()
      .toggleObjectLocked(id),

  // Grid

  updateGrid: (patch) =>
    useWorkspaceStore.getState().updateGrid(patch),

  setGridVisibility: (visible) =>
    useWorkspaceStore
      .getState()
      .setGridVisibility(visible),

  toggleGrid: () =>
    useWorkspaceStore.getState().toggleGrid(),

  setGridSize: (size) =>
    useWorkspaceStore.getState().setGridSize(size),

  setGridDivisions: (divisions) =>
    useWorkspaceStore
      .getState()
      .setGridDivisions(divisions),

  setAxesVisibility: (visible) =>
    useWorkspaceStore
      .getState()
      .setAxesVisibility(visible),

  resetGrid: () =>
    useWorkspaceStore.getState().resetGrid(),

  // Snapping

  updateSnapping: (patch) =>
    useWorkspaceStore
      .getState()
      .updateSnapping(patch),

  setSnappingEnabled: (enabled) =>
    useWorkspaceStore
      .getState()
      .setSnappingEnabled(enabled),

  toggleSnapping: () =>
    useWorkspaceStore.getState().toggleSnapping(),

  setTranslationSnap: (increment) =>
    useWorkspaceStore
      .getState()
      .setTranslationSnap(increment),

  setRotationSnap: (increment) =>
    useWorkspaceStore
      .getState()
      .setRotationSnap(increment),

  setScaleSnap: (increment) =>
    useWorkspaceStore
      .getState()
      .setScaleSnap(increment),

  resetSnapping: () =>
    useWorkspaceStore.getState().resetSnapping(),

  // Construction planes

  updateConstructionPlane: (patch) =>
    useWorkspaceStore
      .getState()
      .updateConstructionPlane(patch),

  setConstructionPlane: (plane) =>
    useWorkspaceStore
      .getState()
      .setConstructionPlane(plane),

  setConstructionPlaneVisibility: (visible) =>
    useWorkspaceStore
      .getState()
      .setConstructionPlaneVisibility(visible),

  setConstructionPlaneOffset: (offset) =>
    useWorkspaceStore
      .getState()
      .setConstructionPlaneOffset(offset),

  toggleConstructionPlane: () =>
    useWorkspaceStore
      .getState()
      .toggleConstructionPlane(),

  resetConstructionPlane: () =>
    useWorkspaceStore
      .getState()
      .resetConstructionPlane(),

  // Panels

  setPanelVisibility: (panel, visible) =>
    useWorkspaceStore
      .getState()
      .setPanelVisibility(panel, visible),

  togglePanel: (panel) =>
    useWorkspaceStore
      .getState()
      .togglePanel(panel),

  resetPanels: () =>
    useWorkspaceStore.getState().resetPanels(),

  // History

  undo: () =>
    useWorkspaceStore.getState().undo(),

  redo: () =>
    useWorkspaceStore.getState().redo(),

  clearHistory: () =>
    useWorkspaceStore.getState().clearHistory(),

  // Capabilities

  isOperationSupported: (operation) =>
    useWorkspaceStore
      .getState()
      .isOperationSupported(operation),

  requestUnsupportedOperation: (operation) =>
    useWorkspaceStore
      .getState()
      .requestUnsupportedOperation(operation),
});

// ============================================================
// 3. ACTION GROUPS
// ============================================================

const createActionGroup = (names) =>
  Object.freeze(
    Object.fromEntries(
      names.map((name) => [
        name,
        workspaceActions[name],
      ])
    )
  );

const lifecycleActions = createActionGroup([
  'initializeWorkspace',
  'resetWorkspace',
  'cleanupWorkspace',
]);

const toolActions = createActionGroup([
  'setActiveTool',
  'resetActiveTool',
]);

const viewportActions = createActionGroup([
  'setActiveViewport',
  'setViewportSize',
  'setViewportView',
  'resetViewport',
]);

const cameraActions = createActionGroup([
  'setCameraType',
  'updateCamera',
  'updateActiveCamera',
  'resetCamera',
]);

const objectActions = createActionGroup([
  'addPreviewObject',
  'addPreviewObjects',
  'renamePreviewObject',
  'removePreviewObject',
  'removePreviewObjects',
  'clearPreviewObjects',
]);

const selectionActions = createActionGroup([
  'selectObject',
  'selectObjects',
  'toggleObjectSelection',
  'deselectObject',
  'selectAllObjects',
  'clearSelection',
  'setPrimarySelectedObject',
]);

const transformationActions = createActionGroup([
  'updateObjectTransform',
  'updateObjectTransforms',
  'updateSelectedObjectsTransform',
  'setObjectPosition',
  'setObjectRotation',
  'setObjectScale',
  'resetObjectTransform',
]);

const objectFlagActions = createActionGroup([
  'setObjectVisibility',
  'toggleObjectVisibility',
  'setObjectLocked',
  'toggleObjectLocked',
]);

const gridActions = createActionGroup([
  'updateGrid',
  'setGridVisibility',
  'toggleGrid',
  'setGridSize',
  'setGridDivisions',
  'setAxesVisibility',
  'resetGrid',
]);

const snappingActions = createActionGroup([
  'updateSnapping',
  'setSnappingEnabled',
  'toggleSnapping',
  'setTranslationSnap',
  'setRotationSnap',
  'setScaleSnap',
  'resetSnapping',
]);

const constructionPlaneActions = createActionGroup([
  'updateConstructionPlane',
  'setConstructionPlane',
  'setConstructionPlaneVisibility',
  'setConstructionPlaneOffset',
  'toggleConstructionPlane',
  'resetConstructionPlane',
]);

const panelActions = createActionGroup([
  'setPanelVisibility',
  'togglePanel',
  'resetPanels',
]);

const historyActions = createActionGroup([
  'undo',
  'redo',
  'clearHistory',
]);

const capabilityActions = createActionGroup([
  'isOperationSupported',
  'requestUnsupportedOperation',
]);

// ============================================================
// 4. STRICT MODE SAFE LIFECYCLE MANAGEMENT
// ============================================================

/**
 * Lifecycle ownership is maintained outside Zustand.
 *
 * A deferred cleanup prevents React Strict Mode's development
 * setup-cleanup-setup cycle from resetting the workspace.
 *
 * Cleanup occurs only when:
 * - No lifecycle owners remain.
 * - The final owner explicitly requests cleanup.
 * - No new owner mounts before the deferred cleanup runs.
 */

const lifecycleOwners = new Map();

let lifecycleGeneration = 0;
let lifecycleOwnerSequence = 0;

const scheduleMicrotask = (callback) => {
  if (typeof queueMicrotask === 'function') {
    queueMicrotask(callback);
    return;
  }

  Promise.resolve().then(callback);
};

const acquireWorkspaceLifecycle = ({
  initialize = true,
  cleanupOnUnmount = false,
} = EMPTY_OPTIONS) => {
  lifecycleOwnerSequence += 1;
  lifecycleGeneration += 1;

  const ownerId = lifecycleOwnerSequence;

  lifecycleOwners.set(ownerId, {
    cleanupOnUnmount,
  });

  if (initialize) {
    const result =
      workspaceActions.initializeWorkspace();

    if (result?.ok === false) {
      lifecycleOwners.delete(ownerId);

      throw new Error(
        result.message ??
          'Unable to initialize the CAD workspace.'
      );
    }
  }

  let released = false;

  return () => {
    if (released) return;

    released = true;

    const owner = lifecycleOwners.get(ownerId);

    lifecycleOwners.delete(ownerId);

    if (
      !owner?.cleanupOnUnmount ||
      lifecycleOwners.size > 0
    ) {
      return;
    }

    const cleanupGeneration =
      ++lifecycleGeneration;

    scheduleMicrotask(() => {
      if (
        lifecycleOwners.size === 0 &&
        lifecycleGeneration === cleanupGeneration
      ) {
        workspaceActions.cleanupWorkspace();
      }
    });
  };
};

// ============================================================
// 5. WORKSPACE LIFECYCLE HOOK
// ============================================================

export const useWorkspaceLifecycle = (
  options = EMPTY_OPTIONS
) => {
  const {
    enabled = true,
    initialize = true,
    cleanupOnUnmount = false,
  } = options;

  const initialized = useWorkspaceStore(
    selectWorkspaceInitialized
  );

  useEffect(() => {
    if (!enabled) return undefined;

    return acquireWorkspaceLifecycle({
      initialize,
      cleanupOnUnmount,
    });
  }, [
    enabled,
    initialize,
    cleanupOnUnmount,
  ]);

  return useMemo(
    () => ({
      initialized,
      ...lifecycleActions,
    }),
    [initialized]
  );
};

// ============================================================
// 6. BASE WORKSPACE HOOKS
// ============================================================

/**
 * This hook does not automatically initialize the workspace.
 *
 * Use useWorkspaceLifecycle() in the workspace root.
 */

export const useWorkspace = () => {
  const initialized = useWorkspaceStore(
    selectWorkspaceInitialized
  );

  const coordinateSystem = useWorkspaceStore(
    selectCoordinateSystem
  );

  const capabilities = useWorkspaceStore(
    selectWorkspaceCapabilities
  );

  return useMemo(
    () => ({
      initialized,
      coordinateSystem,
      capabilities,
      limits: WORKSPACE_LIMITS,
      supportedTools: SUPPORTED_TOOLS,
      ...lifecycleActions,
    }),
    [
      initialized,
      coordinateSystem,
      capabilities,
    ]
  );
};

export const useWorkspaceInitialized = () =>
  useWorkspaceStore(selectWorkspaceInitialized);

export const useWorkspaceRevision = () =>
  useWorkspaceStore(selectWorkspaceRevision);

export const useWorkspaceCoordinateSystem = () =>
  useWorkspaceStore(selectCoordinateSystem);

export const useWorkspaceActions = () =>
  workspaceActions;

export const useWorkspaceLimits = () =>
  WORKSPACE_LIMITS;

// ============================================================
// 7. ACTIVE TOOL HOOKS
// ============================================================

export const useWorkspaceActiveTool = () =>
  useWorkspaceStore(selectActiveTool);

export const useWorkspaceTools = () => {
  const activeTool = useWorkspaceStore(
    selectActiveTool
  );

  const isToolActive = useCallback(
    (tool) => activeTool === tool,
    [activeTool]
  );

  const isToolSupported = useCallback(
    (tool) => SUPPORTED_TOOLS.includes(tool),
    []
  );

  return useMemo(
    () => ({
      activeTool,
      supportedTools: SUPPORTED_TOOLS,
      isToolActive,
      isToolSupported,
      ...toolActions,
    }),
    [
      activeTool,
      isToolActive,
      isToolSupported,
    ]
  );
};

export const useWorkspaceToolActions = () =>
  toolActions;

// ============================================================
// 8. VIEWPORT HOOKS
// ============================================================

export const useWorkspaceViewport = () => {
  const viewport = useWorkspaceStore(
    selectViewport
  );

  const activeViewportId = useWorkspaceStore(
    selectActiveViewportId
  );

  return useMemo(
    () => ({
      viewport,
      activeViewportId,
      ...viewportActions,
    }),
    [
      viewport,
      activeViewportId,
    ]
  );
};

export const useWorkspaceViewportView = () =>
  useWorkspaceStore(selectViewportView);

export const useWorkspaceViewportId = () =>
  useWorkspaceStore(selectActiveViewportId);

export const useWorkspaceViewportActions = () =>
  viewportActions;

// ============================================================
// 9. CAMERA HOOKS
// ============================================================

export const useWorkspaceCamera = () => {
  const cameraType = useWorkspaceStore(
    selectCameraType
  );

  const camera = useWorkspaceStore(
    selectActiveCamera
  );

  return useMemo(
    () => ({
      cameraType,
      camera,

      isPerspective:
        cameraType === 'perspective',

      isOrthographic:
        cameraType === 'orthographic',

      ...cameraActions,
    }),
    [
      cameraType,
      camera,
    ]
  );
};

export const useWorkspaceCameraType = () =>
  useWorkspaceStore(selectCameraType);

export const useWorkspaceActiveCamera = () =>
  useWorkspaceStore(selectActiveCamera);

export const useWorkspacePerspectiveCamera = () =>
  useWorkspaceStore(selectPerspectiveCamera);

export const useWorkspaceOrthographicCamera = () =>
  useWorkspaceStore(selectOrthographicCamera);

export const useWorkspaceCameraActions = () =>
  cameraActions;

// ============================================================
// 10. PREVIEW OBJECT REGISTRY HOOKS
// ============================================================

export const useWorkspaceObjectRegistry = () => {
  const objectsById = useWorkspaceStore(
    selectObjectsById
  );

  const objectIds = useWorkspaceStore(
    selectObjectIds
  );

  const objectCount = useWorkspaceStore(
    selectObjectCount
  );

  return useMemo(
    () => ({
      objectsById,
      objectIds,
      objectCount,
      ...objectActions,
    }),
    [
      objectsById,
      objectIds,
      objectCount,
    ]
  );
};

export const useWorkspaceObjects = () =>
  useWorkspaceStore(selectPreviewObjects);

export const useWorkspaceObjectIds = () =>
  useWorkspaceStore(selectObjectIds);

export const useWorkspaceObjectCount = () =>
  useWorkspaceStore(selectObjectCount);

export const useWorkspaceVisibleObjects = () =>
  useWorkspaceStore(selectVisibleObjects);

export const useWorkspaceHiddenObjects = () =>
  useWorkspaceStore(selectHiddenObjects);

export const useWorkspaceLockedObjects = () =>
  useWorkspaceStore(selectLockedObjects);

export const useWorkspaceTransformableObjects = () =>
  useWorkspaceStore(selectTransformableObjects);

export const useWorkspaceObjectActions = () =>
  objectActions;

// ============================================================
// 11. INDIVIDUAL PREVIEW OBJECT HOOKS
// ============================================================

export const useWorkspaceObject = (objectId) => {
  const selector = useMemo(
    () => createObjectSelector(objectId),
    [objectId]
  );

  return useWorkspaceStore(selector);
};

export const useWorkspaceObjectTransform = (
  objectId
) => {
  const selector = useMemo(
    () =>
      createObjectTransformSelector(objectId),
    [objectId]
  );

  return useWorkspaceStore(selector);
};

export const useWorkspaceObjectVisibility = (
  objectId
) => {
  const selector = useMemo(
    () =>
      createObjectVisibilitySelector(objectId),
    [objectId]
  );

  return useWorkspaceStore(selector);
};

export const useWorkspaceObjectLocked = (
  objectId
) => {
  const selector = useMemo(
    () =>
      createObjectLockedSelector(objectId),
    [objectId]
  );

  return useWorkspaceStore(selector);
};

export const useWorkspaceObjectSelected = (
  objectId
) => {
  const selector = useMemo(
    () =>
      createObjectSelectedSelector(objectId),
    [objectId]
  );

  return useWorkspaceStore(selector);
};

// ============================================================
// 12. OBJECT-SPECIFIC ACTION HOOK
// ============================================================

/**
 * Bound actions are recreated only when objectId changes.
 *
 * Object existence, visibility, locking and transformation
 * validation remain the responsibility of workspaceStore.js.
 */

export const useWorkspaceObjectControls = (
  objectId
) =>
  useMemo(
    () => ({
      select: (additive = false) =>
        workspaceActions.selectObject(
          objectId,
          additive
        ),

      deselect: () =>
        workspaceActions.deselectObject(objectId),

      toggleSelection: () =>
        workspaceActions.toggleObjectSelection(
          objectId
        ),

      rename: (name) =>
        workspaceActions.renamePreviewObject(
          objectId,
          name
        ),

      remove: () =>
        workspaceActions.removePreviewObject(
          objectId
        ),

      updateTransform: (
        patch,
        options = EMPTY_OPTIONS
      ) =>
        workspaceActions.updateObjectTransform(
          objectId,
          patch,
          options
        ),

      setPosition: (position) =>
        workspaceActions.setObjectPosition(
          objectId,
          position
        ),

      setRotation: (rotation) =>
        workspaceActions.setObjectRotation(
          objectId,
          rotation
        ),

      setScale: (scale) =>
        workspaceActions.setObjectScale(
          objectId,
          scale
        ),

      resetTransform: () =>
        workspaceActions.resetObjectTransform(
          objectId
        ),

      setVisibility: (visible) =>
        workspaceActions.setObjectVisibility(
          objectId,
          visible
        ),

      toggleVisibility: () =>
        workspaceActions.toggleObjectVisibility(
          objectId
        ),

      setLocked: (locked) =>
        workspaceActions.setObjectLocked(
          objectId,
          locked
        ),

      toggleLocked: () =>
        workspaceActions.toggleObjectLocked(
          objectId
        ),
    }),
    [objectId]
  );

// ============================================================
// 13. SELECTION HOOKS
// ============================================================

export const useWorkspaceSelection = () => {
  const selectedObjectIds = useWorkspaceStore(
    selectSelectedObjectIds
  );

  const primarySelectedObjectId = useWorkspaceStore(
    selectPrimarySelectedObjectId
  );

  const selectionCount = useWorkspaceStore(
    selectSelectionCount
  );

  const hasSelection = useWorkspaceStore(
    selectHasSelection
  );

  const canTransformSelection = useWorkspaceStore(
    selectCanTransformSelection
  );

  const canDeleteSelection = useWorkspaceStore(
    selectCanDeleteSelection
  );

  return useMemo(
    () => ({
      selectedObjectIds,
      primarySelectedObjectId,
      selectionCount,
      hasSelection,

      isSingleSelection:
        selectionCount === 1,

      isMultipleSelection:
        selectionCount > 1,

      canTransformSelection,
      canDeleteSelection,

      ...selectionActions,
    }),
    [
      selectedObjectIds,
      primarySelectedObjectId,
      selectionCount,
      hasSelection,
      canTransformSelection,
      canDeleteSelection,
    ]
  );
};

export const useWorkspaceSelectedObjectIds = () =>
  useWorkspaceStore(selectSelectedObjectIds);

export const useWorkspaceSelectedObjects = () =>
  useWorkspaceStore(selectSelectedObjects);

export const useWorkspaceSelectionCount = () =>
  useWorkspaceStore(selectSelectionCount);

export const useWorkspaceHasSelection = () =>
  useWorkspaceStore(selectHasSelection);

export const useWorkspacePrimarySelectedObjectId =
  () =>
    useWorkspaceStore(
      selectPrimarySelectedObjectId
    );

export const useWorkspacePrimarySelectedObject =
  () =>
    useWorkspaceStore(
      selectPrimarySelectedObject
    );

export const useWorkspacePrimarySelectedTransform =
  () =>
    useWorkspaceStore(
      selectPrimarySelectedTransform
    );

export const useWorkspaceSelectionActions = () =>
  selectionActions;

// ============================================================
// 14. TRANSFORMATION HOOKS
// ============================================================

export const useWorkspaceTransform = () => {
  const primaryTransform = useWorkspaceStore(
    selectPrimarySelectedTransform
  );

  const canTransformSelection = useWorkspaceStore(
    selectCanTransformSelection
  );

  const selectionCount = useWorkspaceStore(
    selectSelectionCount
  );

  return useMemo(
    () => ({
      primaryTransform,
      canTransformSelection,
      selectionCount,
      ...transformationActions,
    }),
    [
      primaryTransform,
      canTransformSelection,
      selectionCount,
    ]
  );
};

export const useWorkspaceTransformActions = () =>
  transformationActions;

export const useWorkspaceCanTransformSelection =
  () =>
    useWorkspaceStore(
      selectCanTransformSelection
    );

export const useWorkspaceCanDeleteSelection =
  () =>
    useWorkspaceStore(
      selectCanDeleteSelection
    );

// ============================================================
// 15. VISIBILITY AND LOCKING HOOKS
// ============================================================

export const useWorkspaceObjectFlags = (
  objectId
) => {
  const visible =
    useWorkspaceObjectVisibility(objectId);

  const locked =
    useWorkspaceObjectLocked(objectId);

  const object =
    useWorkspaceObject(objectId);

  const controls =
    useWorkspaceObjectControls(objectId);

  const exists = object !== null;

  return useMemo(
    () => ({
      exists,
      visible,
      locked,

      setVisibility:
        controls.setVisibility,

      toggleVisibility:
        controls.toggleVisibility,

      setLocked:
        controls.setLocked,

      toggleLocked:
        controls.toggleLocked,
    }),
    [
      exists,
      visible,
      locked,
      controls,
    ]
  );
};

export const useWorkspaceObjectFlagActions = () =>
  objectFlagActions;

// ============================================================
// 16. GRID HOOKS
// ============================================================

export const useWorkspaceGrid = () => {
  const grid = useWorkspaceStore(
    selectGrid
  );

  return useMemo(
    () => ({
      grid,
      ...gridActions,
    }),
    [grid]
  );
};

export const useWorkspaceGridVisible = () =>
  useWorkspaceStore(selectGridVisible);

export const useWorkspaceGridActions = () =>
  gridActions;

// ============================================================
// 17. SNAPPING HOOKS
// ============================================================

export const useWorkspaceSnapping = () => {
  const snapping = useWorkspaceStore(
    selectSnapping
  );

  return useMemo(
    () => ({
      snapping,
      ...snappingActions,
    }),
    [snapping]
  );
};

export const useWorkspaceSnappingEnabled = () =>
  useWorkspaceStore(selectSnappingEnabled);

export const useWorkspaceSnappingActions = () =>
  snappingActions;

// ============================================================
// 18. CONSTRUCTION PLANE HOOKS
// ============================================================

export const useWorkspaceConstructionPlane =
  () => {
    const constructionPlane = useWorkspaceStore(
      selectConstructionPlane
    );

    return useMemo(
      () => ({
        constructionPlane,
        ...constructionPlaneActions,
      }),
      [constructionPlane]
    );
  };

export const useWorkspaceActiveConstructionPlane =
  () =>
    useWorkspaceStore(
      selectActiveConstructionPlane
    );

export const useWorkspaceConstructionPlaneActions =
  () =>
    constructionPlaneActions;

// ============================================================
// 19. PANEL MANAGEMENT HOOKS
// ============================================================

export const useWorkspacePanels = () => {
  const panels = useWorkspaceStore(
    selectPanels
  );

  return useMemo(
    () => ({
      panels,
      ...panelActions,
    }),
    [panels]
  );
};

export const useWorkspacePanelVisibility = (
  panel
) => {
  const selector = useMemo(
    () =>
      createPanelVisibilitySelector(panel),
    [panel]
  );

  return useWorkspaceStore(selector);
};

export const useWorkspacePanel = (panel) => {
  const visible =
    useWorkspacePanelVisibility(panel);

  const show = useCallback(
    () =>
      workspaceActions.setPanelVisibility(
        panel,
        true
      ),
    [panel]
  );

  const hide = useCallback(
    () =>
      workspaceActions.setPanelVisibility(
        panel,
        false
      ),
    [panel]
  );

  const toggle = useCallback(
    () =>
      workspaceActions.togglePanel(panel),
    [panel]
  );

  const setVisible = useCallback(
    (nextVisible) =>
      workspaceActions.setPanelVisibility(
        panel,
        nextVisible
      ),
    [panel]
  );

  return useMemo(
    () => ({
      panel,
      visible,
      show,
      hide,
      toggle,
      setVisible,
    }),
    [
      panel,
      visible,
      show,
      hide,
      toggle,
      setVisible,
    ]
  );
};

export const useWorkspacePanelActions = () =>
  panelActions;

// ============================================================
// 20. UNDO / REDO HOOKS
// ============================================================

export const useWorkspaceHistory = () => {
  const canUndo = useWorkspaceStore(
    selectCanUndo
  );

  const canRedo = useWorkspaceStore(
    selectCanRedo
  );

  const undoLabel = useWorkspaceStore(
    selectUndoLabel
  );

  const redoLabel = useWorkspaceStore(
    selectRedoLabel
  );

  const undoCount = useWorkspaceStore(
    selectUndoCount
  );

  const redoCount = useWorkspaceStore(
    selectRedoCount
  );

  return useMemo(
    () => ({
      canUndo,
      canRedo,
      undoLabel,
      redoLabel,
      undoCount,
      redoCount,

      historyLimit:
        WORKSPACE_LIMITS.history,

      ...historyActions,
    }),
    [
      canUndo,
      canRedo,
      undoLabel,
      redoLabel,
      undoCount,
      redoCount,
    ]
  );
};

export const useWorkspaceCanUndo = () =>
  useWorkspaceStore(selectCanUndo);

export const useWorkspaceCanRedo = () =>
  useWorkspaceStore(selectCanRedo);

export const useWorkspaceHistoryActions = () =>
  historyActions;

// ============================================================
// 21. WORKSPACE STATISTICS HOOK
// ============================================================

/**
 * The existing store selector returns a memoized result.
 *
 * Camera, viewport and tool changes do not trigger a
 * statistics re-render unless statistics actually change.
 */

export const useWorkspaceStatistics = () =>
  useWorkspaceStore(
    selectWorkspaceStatistics
  );

// ============================================================
// 22. WORKSPACE CAPABILITY HOOKS
// ============================================================

export const useWorkspaceCapabilities = () => {
  const capabilities = useWorkspaceStore(
    selectWorkspaceCapabilities
  );

  return useMemo(
    () => ({
      capabilities,
      ...capabilityActions,
    }),
    [capabilities]
  );
};

export const useWorkspaceCapability = (
  capability
) => {
  const selector = useMemo(
    () =>
      createCapabilitySelector(capability),
    [capability]
  );

  return useWorkspaceStore(selector);
};

export const useWorkspaceCapabilityActions = () =>
  capabilityActions;

// ============================================================
// 23. INTEGRATION DIAGNOSTICS
// ============================================================

/**
 * Diagnostics are intentionally executed on demand.
 *
 * Full registry and history validation may be expensive.
 * Avoid running diagnostics on every camera or object update.
 */

const diagnosticActions = Object.freeze({
  getDiagnostics: () =>
    getWorkspaceDiagnostics(),

  getStateSnapshot: (
    includeHistory = false
  ) =>
    getWorkspaceStateSnapshot(
      includeHistory
    ),

  getLifecycleDiagnostics: () => ({
    activeOwners:
      lifecycleOwners.size,

    generation:
      lifecycleGeneration,

    initialized:
      useWorkspaceStore.getState().initialized,
  }),
});

export const useWorkspaceDiagnostics = () =>
  diagnosticActions;

// ============================================================
// 24. WORKSPACE STATUS HOOK
// ============================================================

/**
 * Intended for workspace status bars.
 *
 * Subscribes only to the fields required by the status bar.
 */

export const useWorkspaceStatus = () => {
  const initialized = useWorkspaceStore(
    selectWorkspaceInitialized
  );

  const activeTool = useWorkspaceStore(
    selectActiveTool
  );

  const viewportView = useWorkspaceStore(
    selectViewportView
  );

  const cameraType = useWorkspaceStore(
    selectCameraType
  );

  const coordinateSystem = useWorkspaceStore(
    selectCoordinateSystem
  );

  const statistics = useWorkspaceStore(
    selectWorkspaceStatistics
  );

  const snappingEnabled = useWorkspaceStore(
    selectSnappingEnabled
  );

  const gridVisible = useWorkspaceStore(
    selectGridVisible
  );

  const constructionPlane = useWorkspaceStore(
    selectActiveConstructionPlane
  );

  return useMemo(
    () => ({
      initialized,
      activeTool,
      viewportView,
      cameraType,
      coordinateSystem,
      statistics,
      snappingEnabled,
      gridVisible,
      constructionPlane,
    }),
    [
      initialized,
      activeTool,
      viewportView,
      cameraType,
      coordinateSystem,
      statistics,
      snappingEnabled,
      gridVisible,
      constructionPlane,
    ]
  );
};

// ============================================================
// 25. WORKSPACE TOOLBAR HOOK
// ============================================================

export const useWorkspaceToolbar = () => {
  const initialized = useWorkspaceStore(
    selectWorkspaceInitialized
  );

  const activeTool = useWorkspaceStore(
    selectActiveTool
  );

  const canUndo = useWorkspaceStore(
    selectCanUndo
  );

  const canRedo = useWorkspaceStore(
    selectCanRedo
  );

  const gridVisible = useWorkspaceStore(
    selectGridVisible
  );

  const snappingEnabled = useWorkspaceStore(
    selectSnappingEnabled
  );

  const hasSelection = useWorkspaceStore(
    selectHasSelection
  );

  const canTransformSelection = useWorkspaceStore(
    selectCanTransformSelection
  );

  return useMemo(
    () => ({
      initialized,
      activeTool,
      canUndo,
      canRedo,
      gridVisible,
      snappingEnabled,
      hasSelection,
      canTransformSelection,

      supportedTools:
        SUPPORTED_TOOLS,

      setActiveTool:
        workspaceActions.setActiveTool,

      resetActiveTool:
        workspaceActions.resetActiveTool,

      undo:
        workspaceActions.undo,

      redo:
        workspaceActions.redo,

      toggleGrid:
        workspaceActions.toggleGrid,

      toggleSnapping:
        workspaceActions.toggleSnapping,

      clearSelection:
        workspaceActions.clearSelection,
    }),
    [
      initialized,
      activeTool,
      canUndo,
      canRedo,
      gridVisible,
      snappingEnabled,
      hasSelection,
      canTransformSelection,
    ]
  );
};

// ============================================================
// 26. WORKSPACE OBJECT EXPLORER HOOK
// ============================================================

export const useWorkspaceObjectExplorer = () => {
  const objects = useWorkspaceStore(
    selectPreviewObjects
  );

  const selectedObjectIds = useWorkspaceStore(
    selectSelectedObjectIds
  );

  const primarySelectedObjectId = useWorkspaceStore(
    selectPrimarySelectedObjectId
  );

  const statistics = useWorkspaceStore(
    selectWorkspaceStatistics
  );

  return useMemo(
    () => ({
      objects,
      selectedObjectIds,
      primarySelectedObjectId,
      statistics,

      ...objectActions,
      ...selectionActions,
      ...objectFlagActions,
    }),
    [
      objects,
      selectedObjectIds,
      primarySelectedObjectId,
      statistics,
    ]
  );
};

// ============================================================
// 27. WORKSPACE PROPERTIES PANEL HOOK
// ============================================================

export const useWorkspaceProperties = () => {
  const primaryObject = useWorkspaceStore(
    selectPrimarySelectedObject
  );

  const primaryTransform = useWorkspaceStore(
    selectPrimarySelectedTransform
  );

  const selectionCount = useWorkspaceStore(
    selectSelectionCount
  );

  const canTransformSelection = useWorkspaceStore(
    selectCanTransformSelection
  );

  return useMemo(
    () => ({
      primaryObject,
      primaryTransform,
      selectionCount,
      canTransformSelection,

      hasSelection:
        selectionCount > 0,

      isMultipleSelection:
        selectionCount > 1,

      ...transformationActions,
      ...objectFlagActions,

      renamePreviewObject:
        workspaceActions.renamePreviewObject,
    }),
    [
      primaryObject,
      primaryTransform,
      selectionCount,
      canTransformSelection,
    ]
  );
};

// ============================================================
// 28. DEFAULT EXPORT
// ============================================================

export default useWorkspace;

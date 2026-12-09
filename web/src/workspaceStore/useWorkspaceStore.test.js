// @vitest-environment node

// web/src/workspaceStore/useWorkspaceStore.test.js

import { describe, it, expect, beforeEach, vi } from 'vitest';

import * as workspaceModule from './useWorkspaceStore.js';

import * as cadConstants from '../constants/cadConstants.js';

import appConfig from '../config/appConfig.js';

import { registerTestZustandStore, cloneTestValue, enableTestFakeTimers } from '../test/setup.js';

/**
 * JewelCAD Studio
 * Phase 1 — Step 1.8.4
 *
 * Workspace state-management regression tests.
 *
 * Verification limitations:
 *
 * - The exact existing useWorkspaceStore.js implementation
 *   was unavailable for inspection.
 * - The contract adapter below contains assumed action names,
 *   state paths and payload signatures.
 * - Verify the adapter against the existing workspace store
 *   before executing this suite.
 * - Missing contracts fail explicitly; tests are not skipped.
 * - No replacement production store is created.
 * - No native CAD operations or geometry results are fabricated.
 * - Worker response fixtures test state-management behavior only.
 * - This test suite has not been executed against the project.
 */

/* =========================================================
 * Test configuration
 * ======================================================= */

const FIXED_TIMESTAMP = '2026-01-01T10:00:00.000Z';

const TEST_IDS = Object.freeze({
  project: 'project-test-001',
  secondProject: 'project-test-002',
  revision: 'revision-test-001',
  secondRevision: 'revision-test-002',
  workspace: 'workspace-test-001',
  secondWorkspace: 'workspace-test-002',
  firstObject: 'object-test-001',
  secondObject: 'object-test-002',
  thirdObject: 'object-test-003',
  missingObject: 'object-missing-001',
  request: 'request-test-001',
});

/* =========================================================
 * Workspace contract adapter
 *
 * Keep implementation-specific action names and state
 * selectors centralized in this section.
 *
 * Do not implement missing production behavior here.
 * ======================================================= */

const STORE_FACTORY_NAMES = [
  'createWorkspaceStore',
  'createTestWorkspaceStore',
  'createWorkspaceStoreInstance',
];

const ACTION_NAMES = Object.freeze({
  openWorkspace: ['openWorkspace', 'initializeWorkspace', 'setWorkspaceScope'],

  closeWorkspace: ['closeWorkspace', 'disposeWorkspace'],

  resetWorkspace: ['resetWorkspace', 'resetWorkspaceState', 'reset'],

  addObject: ['addObject', 'addWorkspaceObject', 'addSceneObject'],

  updateObject: ['updateObject', 'updateWorkspaceObject', 'updateSceneObject'],

  removeObject: ['removeObject', 'deleteObject', 'removeSceneObject'],

  selectObject: ['selectObject', 'selectWorkspaceObject'],

  setSelection: ['setSelection', 'setSelectedObjectIds', 'selectObjects'],

  clearSelection: ['clearSelection', 'deselectAll'],

  setActiveTool: ['setActiveTool', 'setTool'],

  setTransformMode: ['setTransformMode', 'setTransformationMode'],

  setTransformSpace: ['setTransformSpace', 'setCoordinateSystem', 'setTransformationSpace'],

  updateTransform: ['setObjectTransform', 'updateObjectTransform', 'updateTransform'],

  setCamera: ['setCameraPreferences', 'updateCameraPreferences', 'setCamera', 'updateCamera'],

  setGrid: ['setGridPreferences', 'updateGridPreferences', 'setGrid', 'updateGrid'],

  setSnapping: ['setSnappingPreferences', 'updateSnappingPreferences', 'setSnapping'],

  undo: ['undo', 'undoLastAction'],

  redo: ['redo', 'redoLastAction'],

  markDirty: ['markDirty', 'setDirty'],

  markSaved: ['markSaved', 'markClean', 'setSaved'],

  setWorkerGeneration: ['setWorkerGeneration', 'updateWorkerGeneration'],

  applyGeometryResult: ['applyGeometryResult', 'applyWorkerResult', 'acceptGeometryResult'],
});

const STATE_PATHS = Object.freeze({
  projectId: ['project.id', 'projectId', 'scope.projectId', 'workspace.projectId'],

  revisionId: ['revision.id', 'revisionId', 'scope.revisionId', 'workspace.revisionId'],

  workspaceId: ['workspaceId', 'scope.workspaceId', 'workspace.id'],

  workspaceGeneration: ['generation', 'workspaceGeneration', 'scope.workspaceGeneration'],

  modelVersion: ['documentVersion', 'modelVersion', 'scope.modelVersion', 'geometry.modelVersion'],

  workerGeneration: ['workerGeneration', 'geometryCacheVersion', 'worker.generation'],

  objects: ['document.objects.byId', 'document.objects.ids', 'objects', 'objectsById', 'model.objects'],

  selectedObjectIds: ['selection.ids', 'selectedObjectIds', 'selection.selectedObjectIds'],

  activeTool: ['preferences.activeTool', 'activeTool', 'tools.activeTool'],

  transformMode: ['preferences.transformMode'],

  transformSpace: ['preferences.coordinateSystem'],

  camera: ['camera', 'cameraPreferences', 'preferences.camera', 'viewport.camera'],

  grid: ['grid', 'gridPreferences', 'preferences.grid', 'viewport.grid'],

  snapping: ['snapping', 'snap', 'snappingPreferences', 'preferences.snapping', 'grid.snapping'],

  dirty: ['isDirty', 'dirty', 'workspace.isDirty', 'persistence.isDirty', 'document.isDirty'],

  past: ['history.past', 'history.undoStack', 'undoStack'],

  future: ['history.future', 'history.redoStack', 'redoStack'],

  geometry: ['geometry', 'geometryState', 'model.geometry'],
});

/* =========================================================
 * Contract resolution
 * ======================================================= */

function getPath(source, path) {
  return path.split('.').reduce((value, key) => value?.[key], source);
}

function requireStateValue(store, name) {
  const paths = STATE_PATHS[name];

  if (!paths) {
    throw new Error(`Unknown test state contract: ${name}`);
  }

  const state = store.getState();

  for (const path of paths) {
    const value = getPath(state, path);

    if (value !== undefined) {
      return value;
    }
  }

  throw new Error(
    [
      `Missing workspace state contract: ${name}.`,
      `Expected one of: ${paths.join(', ')}`,
      'Update STATE_PATHS to match useWorkspaceStore.js.',
    ].join(' '),
  );
}

function resolveAction(store, name) {
  const names = ACTION_NAMES[name];

  if (!names) {
    throw new Error(`Unknown test action contract: ${name}`);
  }

  const state = store.getState();

  for (const actionName of names) {
    if (typeof state[actionName] === 'function') {
      return state[actionName].bind(state);
    }

    if (typeof state.actions?.[actionName] === 'function') {
      return state.actions[actionName].bind(state.actions);
    }
  }

  throw new Error(
    [
      `Missing workspace action contract: ${name}.`,
      `Expected one of: ${names.join(', ')}`,
      'Update ACTION_NAMES to match useWorkspaceStore.js.',
    ].join(' '),
  );
}

function invokeAction(store, name, ...args) {
  return resolveAction(store, name)(...args);
}

function resolveWorkspaceFactory() {
  for (const name of STORE_FACTORY_NAMES) {
    if (typeof workspaceModule[name] === 'function') {
      return workspaceModule[name];
    }
  }

  throw new Error(
    [
      'An isolated workspace store factory is required.',
      `Expected one of: ${STORE_FACTORY_NAMES.join(', ')}`,
      'Verify the existing workspace store exports.',
      'Do not substitute a shared singleton for isolated tests.',
    ].join(' '),
  );
}

function createIsolatedWorkspace(options = {}) {
  const factory = resolveWorkspaceFactory();

  const result = factory({
    authorizeEdit: () => true,
    ...options,
  });

  const store = result?.store ?? result;

  expect(typeof store?.getState).toBe('function');

  expect(typeof store?.setState).toBe('function');

  expect(typeof store?.getInitialState).toBe('function');

  expect(typeof store?.subscribe).toBe('function');

  const dispose = typeof result?.dispose === 'function' ? () => result.dispose() : undefined;

  return registerTestZustandStore(store, {
    dispose,
  });
}

/* =========================================================
 * Workspace test fixtures
 * ======================================================= */

function createWorkspaceScope(overrides = {}) {
  return {
    projectId: TEST_IDS.project,

    revisionId: TEST_IDS.revision,

    workspaceId: TEST_IDS.workspace,

    workspaceGeneration: 1,

    modelVersion: 0,

    ...overrides,
  };
}

function createTransformFixture(overrides = {}) {
  return {
    position: [0, 0, 0],

    rotation: [0, 0, 0],

    scale: [1, 1, 1],

    ...overrides,
  };
}

function createObjectFixture(overrides = {}) {
  return {
    id: TEST_IDS.firstObject,

    name: 'Test Ring Band',

    type: 'cylinder',

    visible: true,

    locked: false,

    transform: createTransformFixture(),

    parameters: {
      radiusMm: 9,

      heightMm: 3,
    },

    ...overrides,
  };
}

function createSecondObjectFixture(overrides = {}) {
  return createObjectFixture({
    id: TEST_IDS.secondObject,

    name: 'Test Gemstone Placeholder',

    type: 'sphere',

    parameters: {
      radiusMm: 2.5,
    },

    ...overrides,
  });
}

function createThirdObjectFixture(overrides = {}) {
  return createObjectFixture({
    id: TEST_IDS.thirdObject,

    name: 'Test Setting Placeholder',

    type: 'box',

    parameters: {
      widthMm: 1,

      heightMm: 3,

      depthMm: 1,
    },

    ...overrides,
  });
}

/* =========================================================
 * State selectors
 * ======================================================= */

function getObjects(store) {
  const objects = requireStateValue(store, 'objects');

  if (Array.isArray(objects)) {
    return objects;
  }

  if (objects instanceof Map) {
    return [...objects.values()];
  }

  if (objects && typeof objects === 'object') {
    return Object.values(objects);
  }

  throw new Error('Unsupported workspace object collection.');
}

function getObject(store, objectId) {
  return getObjects(store).find((object) => object.id === objectId);
}

function getSelectedIds(store) {
  const selection = requireStateValue(store, 'selectedObjectIds');

  if (selection instanceof Set) {
    return [...selection];
  }

  expect(Array.isArray(selection)).toBe(true);

  return [...selection];
}

function getModelVersion(store) {
  const version = requireStateValue(store, 'modelVersion');

  expect(Number.isSafeInteger(version)).toBe(true);

  expect(version).toBeGreaterThanOrEqual(0);

  return version;
}

function getWorkerGeneration(store) {
  const generation = requireStateValue(store, 'workerGeneration');

  expect(Number.isSafeInteger(generation)).toBe(true);

  expect(generation).toBeGreaterThanOrEqual(0);

  return generation;
}

function getWorkspaceGeneration(store) {
  const generation = requireStateValue(store, 'workspaceGeneration');

  expect(Number.isSafeInteger(generation)).toBe(true);

  expect(generation).toBeGreaterThanOrEqual(0);

  return generation;
}

function getDirtyState(store) {
  const dirty = requireStateValue(store, 'dirty');

  expect(typeof dirty).toBe('boolean');

  return dirty;
}

function getHistory(store, direction) {
  const entries = requireStateValue(store, direction);

  expect(Array.isArray(entries)).toBe(true);

  return entries;
}

function getCurrentScope(store) {
  return {
    projectId: requireStateValue(store, 'projectId'),

    revisionId: requireStateValue(store, 'revisionId'),

    workspaceId: requireStateValue(store, 'workspaceId'),

    workspaceGeneration: getWorkspaceGeneration(store),

    modelVersion: getModelVersion(store),
  };
}

/* =========================================================
 * Action payload adapter
 *
 * Adjust these wrappers if the existing production store
 * uses object-based payloads instead of positional arguments.
 * ======================================================= */

function openWorkspace(store, overrides = {}) {
  const scope = createWorkspaceScope(overrides);

  return invokeAction(store, 'openWorkspace', {
    project: {
      id: scope.projectId,
      name: 'Workspace Store Test Project',
      ownerId: 'workspace-test-user',
      organizationId: null,
      status: 'draft',
    },
    revision: {
      id: scope.revisionId,
      number: 1,
      status: 'draft',
    },
    user: {
      id: 'workspace-test-user',
    },
    workspaceId: scope.workspaceId,
    force: overrides.force ?? true,
    validateProject: false,
  });
}

function addObject(store, object = createObjectFixture()) {
  return invokeAction(store, 'addObject', object);
}

function updateObject(store, objectId, changes) {
  return invokeAction(store, 'updateObject', objectId, changes);
}

function removeObject(store, objectId) {
  return invokeAction(store, 'removeObject', objectId);
}

function selectObject(store, objectId) {
  return invokeAction(store, 'selectObject', objectId);
}

function setSelection(store, objectIds) {
  return invokeAction(store, 'setSelection', objectIds);
}

function updateObjectTransform(store, objectId, transform) {
  return invokeAction(store, 'updateTransform', objectId, transform);
}

/* =========================================================
 * Immutable state snapshots
 *
 * Zustand action functions are excluded from data snapshots.
 * ======================================================= */

function snapshotWorkspaceData(store) {
  return cloneTestValue({
    scope: getCurrentScope(store),

    objects: getObjects(store),

    selection: getSelectedIds(store),

    activeTool: requireStateValue(store, 'activeTool'),

    transformMode: requireStateValue(store, 'transformMode'),

    transformSpace: requireStateValue(store, 'transformSpace'),

    camera: requireStateValue(store, 'camera'),

    grid: requireStateValue(store, 'grid'),

    snapping: requireStateValue(store, 'snapping'),

    dirty: getDirtyState(store),

    workerGeneration: getWorkerGeneration(store),

    history: {
      past: getHistory(store, 'past'),

      future: getHistory(store, 'future'),
    },
  });
}

function snapshotModel(store) {
  return cloneTestValue({
    objects: getObjects(store),

    selection: getSelectedIds(store),

    modelVersion: getModelVersion(store),

    dirty: getDirtyState(store),
  });
}

/* =========================================================
 * Validation assertion utilities
 *
 * Invalid actions may throw or return an explicit failure.
 * A silent no-op is accepted only when state remains intact.
 * ======================================================= */

function expectRejectedOrUnchanged(store, operation) {
  const before = snapshotWorkspaceData(store);

  let result;

  let thrownError;

  try {
    result = operation();
  } catch (error) {
    thrownError = error;
  }

  if (thrownError) {
    expect(thrownError).toBeInstanceOf(Error);
  }

  if (result && typeof result === 'object') {
    if ('success' in result) {
      expect(result.success).toBe(false);
    }

    if ('accepted' in result) {
      expect(result.accepted).toBe(false);
    }
  }

  expect(snapshotWorkspaceData(store)).toEqual(before);
}

function expectUniqueObjectIds(store) {
  const ids = getObjects(store).map((object) => object.id);

  expect(new Set(ids).size).toBe(ids.length);
}

function expectValidSelection(store) {
  const existingIds = new Set(getObjects(store).map((object) => object.id));

  const selectedIds = getSelectedIds(store);

  expect(new Set(selectedIds).size).toBe(selectedIds.length);

  for (const objectId of selectedIds) {
    expect(existingIds.has(objectId)).toBe(true);
  }
}

function expectFiniteVector(vector) {
  expect(Array.isArray(vector)).toBe(true);

  expect(vector).toHaveLength(3);

  for (const component of vector) {
    expect(typeof component).toBe('number');

    expect(Number.isFinite(component)).toBe(true);
  }
}

/* =========================================================
 * Worker response fixtures
 *
 * These are synthetic protocol fixtures.
 *
 * They contain no native geometry handles, B-rep solids,
 * manufacturing approvals or fabricated mesh buffers.
 *
 * The exact response envelope must match kernelProtocol.js
 * and the production workspace response action.
 * ======================================================= */

function createWorkerResponse(store, overrides = {}) {
  const scope = getCurrentScope(store);

  return {
    type: 'response',

    protocolVersion: appConfig.worker.protocolVersion,

    requestId: TEST_IDS.request,

    command: 'test-state-result',

    workerGeneration: getWorkerGeneration(store),

    scope,

    status: 'error',

    success: false,

    payload: null,

    error: {
      code: 'TEST_GEOMETRY_UNAVAILABLE',

      message: 'Synthetic state-management test fixture.',
    },

    modelStatePreserved: true,

    timestamp: FIXED_TIMESTAMP,

    ...overrides,
  };
}

/* =========================================================
 * Public store contract
 * ======================================================= */

describe('Workspace store public contract', () => {
  it('exports an isolated Zustand store factory', () => {
    expect(typeof resolveWorkspaceFactory()).toBe('function');
  });

  it('exports CAD constants', () => {
    expect(Object.keys(cadConstants).length).toBeGreaterThan(0);
  });

  it('creates a valid Zustand store', () => {
    const store = createIsolatedWorkspace();

    expect(typeof store.getState).toBe('function');

    expect(typeof store.setState).toBe('function');

    expect(typeof store.getInitialState).toBe('function');

    expect(typeof store.subscribe).toBe('function');
  });

  it('provides all required workspace actions', () => {
    const store = createIsolatedWorkspace();

    for (const name of Object.keys(ACTION_NAMES)) {
      expect(typeof resolveAction(store, name)).toBe('function');
    }
  });

  it('creates independent workspace store instances', () => {
    const first = createIsolatedWorkspace();

    const second = createIsolatedWorkspace();

    expect(first).not.toBe(second);

    expect(first.getState()).not.toBe(second.getState());
  });
});

/* =========================================================
 * Initial workspace state
 * ======================================================= */

describe('Initial workspace state', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();
  });

  it('starts without workspace objects', () => {
    expect(getObjects(store)).toEqual([]);
  });

  it('starts without selected objects', () => {
    expect(getSelectedIds(store)).toEqual([]);
  });

  it('starts with a clean document', () => {
    expect(getDirtyState(store)).toBe(false);
  });

  it('starts with an empty undo history', () => {
    expect(getHistory(store, 'past')).toEqual([]);
  });

  it('starts with an empty redo history', () => {
    expect(getHistory(store, 'future')).toEqual([]);
  });

  it('starts with model version zero', () => {
    expect(getModelVersion(store)).toBe(0);
  });

  it('starts with a valid workspace generation', () => {
    expect(getWorkspaceGeneration(store)).toBeGreaterThanOrEqual(0);
  });

  it('starts with a valid worker generation', () => {
    expect(getWorkerGeneration(store)).toBeGreaterThanOrEqual(0);
  });

  it('uses the configured default active tool', () => {
    expect(requireStateValue(store, 'activeTool')).toBe(appConfig.workspace.defaultTool);
  });

  it('uses the configured transform mode', () => {
    expect(requireStateValue(store, 'transformMode')).toBe(
      appConfig.workspace.transform.defaultMode,
    );
  });

  it('uses the configured transform space', () => {
    expect(requireStateValue(store, 'transformSpace')).toBe(
      appConfig.workspace.transform.defaultSpace,
    );
  });

  it('uses the configured initial camera position', () => {
    const camera = requireStateValue(store, 'camera');

    expect(camera.position).toEqual(appConfig.camera.position);

    expectFiniteVector(camera.position);
  });

  it('uses the configured initial camera target', () => {
    const camera = requireStateValue(store, 'camera');

    expect(camera.target).toEqual(appConfig.camera.target);
  });

  it('uses the configured default grid visibility', () => {
    const grid = requireStateValue(store, 'grid');

    expect(grid.visible).toBe(appConfig.grid.visible);
  });

  it('uses the configured default grid size', () => {
    const grid = requireStateValue(store, 'grid');

    expect(grid.sizeMm).toBe(appConfig.grid.sizeMm);
  });
});

/* =========================================================
 * Workspace lifecycle
 * ======================================================= */

describe('Workspace lifecycle', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();
  });

  it('opens a workspace with project and revision scope', () => {
    openWorkspace(store);

    const scope = getCurrentScope(store);

    expect(scope.projectId).toBe(TEST_IDS.project);

    expect(scope.revisionId).toBe(TEST_IDS.revision);

    expect(scope.workspaceId).toBe(TEST_IDS.workspace);
  });

  it('opens a new workspace without marking it dirty', () => {
    openWorkspace(store);

    expect(getDirtyState(store)).toBe(false);
  });

  it('opens a workspace with empty selection', () => {
    openWorkspace(store);

    expect(getSelectedIds(store)).toEqual([]);
  });

  it('does not leak objects into a different project', () => {
    openWorkspace(store);

    addObject(store);

    openWorkspace(store, {
      projectId: TEST_IDS.secondProject,

      revisionId: TEST_IDS.secondRevision,

      workspaceId: TEST_IDS.secondWorkspace,

      workspaceGeneration: 2,
    });

    expect(requireStateValue(store, 'projectId')).toBe(TEST_IDS.secondProject);

    expect(getObjects(store)).toEqual([]);

    expect(getSelectedIds(store)).toEqual([]);
  });

  it('clears previous revision history when changing revisions', () => {
    openWorkspace(store);

    addObject(store);

    openWorkspace(store, {
      revisionId: TEST_IDS.secondRevision,

      workspaceGeneration: 2,
    });

    expect(requireStateValue(store, 'revisionId')).toBe(TEST_IDS.secondRevision);

    expect(getHistory(store, 'past')).toEqual([]);

    expect(getHistory(store, 'future')).toEqual([]);
  });

  it('invalidates the previous workspace generation', () => {
    openWorkspace(store);

    const previousGeneration = getWorkspaceGeneration(store);

    openWorkspace(store, {
      projectId: TEST_IDS.secondProject,

      revisionId: TEST_IDS.secondRevision,

      workspaceId: TEST_IDS.secondWorkspace,

      workspaceGeneration: previousGeneration + 1,
    });

    expect(getWorkspaceGeneration(store)).toBeGreaterThan(previousGeneration);
  });

  it('closes a workspace and removes transient objects', () => {
    openWorkspace(store);

    addObject(store);

    selectObject(store, TEST_IDS.firstObject);

    invokeAction(store, 'closeWorkspace', {
      force: true,
    });

    expect(getObjects(store)).toEqual([]);

    expect(getSelectedIds(store)).toEqual([]);

    expect(getDirtyState(store)).toBe(false);
  });

  it('clears history when closing a workspace', () => {
    openWorkspace(store);

    addObject(store);

    invokeAction(store, 'closeWorkspace');

    expect(getHistory(store, 'past')).toEqual([]);

    expect(getHistory(store, 'future')).toEqual([]);
  });
});

/* =========================================================
 * Store instance isolation
 * ======================================================= */

describe('Workspace instance isolation', () => {
  it('does not share objects across stores', () => {
    const first = createIsolatedWorkspace();

    const second = createIsolatedWorkspace();

    openWorkspace(first);

    openWorkspace(second);

    addObject(first);

    expect(getObjects(first)).toHaveLength(1);

    expect(getObjects(second)).toHaveLength(0);
  });

  it('does not share selection across stores', () => {
    const first = createIsolatedWorkspace();

    const second = createIsolatedWorkspace();

    openWorkspace(first);

    openWorkspace(second);

    addObject(first);

    selectObject(first, TEST_IDS.firstObject);

    expect(getSelectedIds(first)).toContain(TEST_IDS.firstObject);

    expect(getSelectedIds(second)).toEqual([]);
  });

  it('does not share dirty state across stores', () => {
    const first = createIsolatedWorkspace();

    const second = createIsolatedWorkspace();

    openWorkspace(first);

    openWorkspace(second);

    addObject(first);

    expect(getDirtyState(first)).toBe(true);

    expect(getDirtyState(second)).toBe(false);
  });

  it('does not share history across stores', () => {
    const first = createIsolatedWorkspace();

    const second = createIsolatedWorkspace();

    openWorkspace(first);

    openWorkspace(second);

    addObject(first);

    expect(getHistory(first, 'past').length).toBeGreaterThan(0);

    expect(getHistory(second, 'past')).toEqual([]);
  });
});

/* =========================================================
 * Workspace object management
 * ======================================================= */

describe('Workspace object management', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it('adds a valid workspace object', () => {
    addObject(store);

    expect(getObjects(store)).toHaveLength(1);

    expect(getObject(store, TEST_IDS.firstObject)).toMatchObject({
      id: TEST_IDS.firstObject,

      name: 'Test Ring Band',

      type: 'cylinder',
    });
  });

  it('adds multiple independent objects', () => {
    addObject(store);

    addObject(store, createSecondObjectFixture());

    addObject(store, createThirdObjectFixture());

    expect(getObjects(store)).toHaveLength(3);

    expectUniqueObjectIds(store);
  });

  it('preserves the initial object transform', () => {
    addObject(store);

    const object = getObject(store, TEST_IDS.firstObject);

    expect(object.transform).toMatchObject({
      position: [0, 0, 0],

      rotation: [0, 0, 0],

      scale: [1, 1, 1],
    });
  });

  it('updates an existing object name', () => {
    addObject(store);

    updateObject(store, TEST_IDS.firstObject, {
      name: 'Updated Ring Band',
    });

    expect(getObject(store, TEST_IDS.firstObject).name).toBe('Updated Ring Band');
  });

  it('updates object visibility', () => {
    addObject(store);

    updateObject(store, TEST_IDS.firstObject, {
      visible: false,
    });

    expect(getObject(store, TEST_IDS.firstObject).visible).toBe(false);
  });

  it('updates object lock state', () => {
    addObject(store);

    updateObject(store, TEST_IDS.firstObject, {
      locked: true,
    });

    expect(getObject(store, TEST_IDS.firstObject).locked).toBe(true);
  });

  it('preserves unrelated objects during an update', () => {
    addObject(store);

    addObject(store, createSecondObjectFixture());

    const secondBefore = cloneTestValue(getObject(store, TEST_IDS.secondObject));

    updateObject(store, TEST_IDS.firstObject, {
      name: 'Updated First Object',
    });

    expect(getObject(store, TEST_IDS.secondObject)).toEqual(secondBefore);
  });

  it('removes an existing workspace object', () => {
    addObject(store);

    removeObject(store, TEST_IDS.firstObject);

    expect(getObjects(store)).toEqual([]);
  });

  it('removes only the requested object', () => {
    addObject(store);

    addObject(store, createSecondObjectFixture());

    removeObject(store, TEST_IDS.firstObject);

    expect(getObjects(store)).toHaveLength(1);

    expect(getObject(store, TEST_IDS.secondObject)).toBeDefined();
  });

  it('rejects duplicate object identifiers', () => {
    addObject(store);

    expectRejectedOrUnchanged(store, () => addObject(store));

    expectUniqueObjectIds(store);
  });

  it('does not create an object when updating an unknown identifier', () => {
    expectRejectedOrUnchanged(store, () =>
      updateObject(store, TEST_IDS.missingObject, {
        name: 'Unknown Object',
      }),
    );
  });

  it('does not change the model when deleting an unknown identifier', () => {
    addObject(store);

    expectRejectedOrUnchanged(store, () => removeObject(store, TEST_IDS.missingObject));
  });
});

/* =========================================================
 * Workspace selection
 * ======================================================= */

describe('Workspace selection management', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);

    addObject(store);

    addObject(store, createSecondObjectFixture());

    addObject(store, createThirdObjectFixture());
  });

  it('selects an existing object', () => {
    selectObject(store, TEST_IDS.firstObject);

    expect(getSelectedIds(store)).toContain(TEST_IDS.firstObject);
  });

  it('supports multiple selected objects', () => {
    setSelection(store, [TEST_IDS.firstObject, TEST_IDS.secondObject]);

    expect(getSelectedIds(store)).toHaveLength(2);

    expect(getSelectedIds(store)).toEqual(
      expect.arrayContaining([TEST_IDS.firstObject, TEST_IDS.secondObject]),
    );
  });

  it('replaces the current selection', () => {
    setSelection(store, [TEST_IDS.firstObject, TEST_IDS.secondObject]);

    setSelection(store, [TEST_IDS.thirdObject]);

    expect(getSelectedIds(store)).toEqual([TEST_IDS.thirdObject]);
  });

  it('clears all selected objects', () => {
    setSelection(store, [TEST_IDS.firstObject, TEST_IDS.secondObject]);

    invokeAction(store, 'clearSelection');

    expect(getSelectedIds(store)).toEqual([]);
  });

  it('does not retain duplicate selected identifiers', () => {
    setSelection(store, [TEST_IDS.firstObject, TEST_IDS.firstObject]);

    expect(getSelectedIds(store)).toEqual([TEST_IDS.firstObject]);
  });

  it('does not select a missing object', () => {
    try {
      selectObject(store, TEST_IDS.missingObject);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
    }

    expect(getSelectedIds(store)).not.toContain(TEST_IDS.missingObject);

    expectValidSelection(store);
  });

  it('removes deleted objects from selection', () => {
    setSelection(store, [TEST_IDS.firstObject, TEST_IDS.secondObject]);

    removeObject(store, TEST_IDS.firstObject);

    expect(getSelectedIds(store)).not.toContain(TEST_IDS.firstObject);

    expectValidSelection(store);
  });

  it('does not increment model version for selection changes', () => {
    const version = getModelVersion(store);

    selectObject(store, TEST_IDS.firstObject);

    invokeAction(store, 'clearSelection');

    expect(getModelVersion(store)).toBe(version);
  });
});

/* =========================================================
 * Active CAD tools
 * ======================================================= */

describe('Active CAD tool management', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it.each(['select', 'move', 'rotate', 'scale'])('activates the %s tool', (tool) => {
    invokeAction(store, 'setActiveTool', tool);

    expect(requireStateValue(store, 'activeTool')).toBe(tool);
  });

  it('returns to the selection tool', () => {
    invokeAction(store, 'setActiveTool', 'move');

    invokeAction(store, 'setActiveTool', 'select');

    expect(requireStateValue(store, 'activeTool')).toBe('select');
  });

  it('rejects unsupported CAD tools', () => {
    expectRejectedOrUnchanged(store, () =>
      invokeAction(store, 'setActiveTool', 'unsupported-cad-tool'),
    );
  });

  it('does not mutate geometry when changing tools', () => {
    const before = snapshotModel(store);

    invokeAction(store, 'setActiveTool', 'move');

    expect(snapshotModel(store)).toEqual(before);
  });
});

/* =========================================================
 * Transformation modes
 * ======================================================= */

describe('Transformation mode and coordinate space', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it.each(['translate', 'rotate', 'scale'])('sets transformation mode to %s', (mode) => {
    invokeAction(store, 'setTransformMode', mode);

    expect(requireStateValue(store, 'transformMode')).toBe(mode);
  });

  it.each(['world', 'local'])('sets transformation space to %s', (space) => {
    invokeAction(store, 'setTransformSpace', space);

    expect(requireStateValue(store, 'transformSpace')).toBe(space);
  });

  it('rejects an invalid transformation mode', () => {
    expectRejectedOrUnchanged(store, () => invokeAction(store, 'setTransformMode', 'invalid-mode'));
  });

  it('rejects an invalid transformation space', () => {
    expectRejectedOrUnchanged(store, () =>
      invokeAction(store, 'setTransformSpace', 'invalid-space'),
    );
  });
});

/* =========================================================
 * Object transformations
 *
 * These tests verify stored transformation parameters.
 * They do not verify transformed native CAD solids.
 * ======================================================= */

describe('Workspace object transformations', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);

    addObject(store);
  });

  it('stores translation in canonical millimeters', () => {
    updateObjectTransform(
      store,
      TEST_IDS.firstObject,
      createTransformFixture({
        position: [10, -5, 2.5],
      }),
    );

    expect(getObject(store, TEST_IDS.firstObject).transform.position).toEqual([10, -5, 2.5]);
  });

  it('stores rotation in canonical radians', () => {
    updateObjectTransform(
      store,
      TEST_IDS.firstObject,
      createTransformFixture({
        rotation: [0, 0, Math.PI / 2],
      }),
    );

    const rotation = getObject(store, TEST_IDS.firstObject).transform.rotation;

    expect(rotation[2]).toBeCloseTo(Math.PI / 2, 10);
  });

  it('stores uniform scale parameters', () => {
    updateObjectTransform(
      store,
      TEST_IDS.firstObject,
      createTransformFixture({
        scale: [2, 2, 2],
      }),
    );

    expect(getObject(store, TEST_IDS.firstObject).transform.scale).toEqual([2, 2, 2]);
  });

  it('stores non-uniform scale parameters', () => {
    updateObjectTransform(
      store,
      TEST_IDS.firstObject,
      createTransformFixture({
        scale: [1, 1.5, 2],
      }),
    );

    expect(getObject(store, TEST_IDS.firstObject).transform.scale).toEqual([1, 1.5, 2]);
  });

  it('preserves fractional coordinate precision', () => {
    const position = [0.123456789, -0.987654321, 1.23456789];

    updateObjectTransform(
      store,
      TEST_IDS.firstObject,
      createTransformFixture({
        position,
      }),
    );

    expect(getObject(store, TEST_IDS.firstObject).transform.position).toEqual(position);
  });

  it('preserves finite transformation vectors', () => {
    const transform = getObject(store, TEST_IDS.firstObject).transform;

    expectFiniteVector(transform.position);

    expectFiniteVector(transform.rotation);

    expectFiniteVector(transform.scale);
  });

  it('rejects zero scale', () => {
    expectRejectedOrUnchanged(store, () =>
      updateObjectTransform(
        store,
        TEST_IDS.firstObject,
        createTransformFixture({
          scale: [0, 1, 1],
        }),
      ),
    );
  });

  it('rejects scale below the configured minimum', () => {
    expectRejectedOrUnchanged(store, () =>
      updateObjectTransform(
        store,
        TEST_IDS.firstObject,
        createTransformFixture({
          scale: [appConfig.workspace.transform.minimumScale / 10, 1, 1],
        }),
      ),
    );
  });

  it.each([NaN, Infinity, -Infinity])('rejects invalid translation component %s', (value) => {
    expectRejectedOrUnchanged(store, () =>
      updateObjectTransform(
        store,
        TEST_IDS.firstObject,
        createTransformFixture({
          position: [value, 0, 0],
        }),
      ),
    );
  });

  it.each([NaN, Infinity, -Infinity])('rejects invalid rotation component %s', (value) => {
    expectRejectedOrUnchanged(store, () =>
      updateObjectTransform(
        store,
        TEST_IDS.firstObject,
        createTransformFixture({
          rotation: [0, value, 0],
        }),
      ),
    );
  });

  it('rejects malformed transformation vectors', () => {
    expectRejectedOrUnchanged(store, () =>
      updateObjectTransform(
        store,
        TEST_IDS.firstObject,
        createTransformFixture({
          position: [1, 2],
        }),
      ),
    );
  });

  it('rejects transformations of unknown objects', () => {
    expectRejectedOrUnchanged(store, () =>
      updateObjectTransform(
        store,
        TEST_IDS.missingObject,
        createTransformFixture({
          position: [1, 2, 3],
        }),
      ),
    );
  });
});

/* =========================================================
 * Camera preferences
 * ======================================================= */

describe('Workspace camera preferences', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it('updates camera position', () => {
    invokeAction(store, 'setCamera', {
      position: [40, 30, 20],
    });

    expect(requireStateValue(store, 'camera').position).toEqual([40, 30, 20]);
  });

  it('updates the camera target', () => {
    invokeAction(store, 'setCamera', {
      target: [5, 0, 2],
    });

    expect(requireStateValue(store, 'camera').target).toEqual([5, 0, 2]);
  });

  it.each(['perspective', 'orthographic'])('supports the %s camera type', (type) => {
    invokeAction(store, 'setCamera', {
      type,
    });

    expect(requireStateValue(store, 'camera').type).toBe(type);
  });

  it('preserves unrelated camera preferences', () => {
    const target = cloneTestValue(requireStateValue(store, 'camera').target);

    invokeAction(store, 'setCamera', {
      position: [50, 40, 30],
    });

    expect(requireStateValue(store, 'camera').target).toEqual(target);
  });

  it('does not change the model version when moving the camera', () => {
    const version = getModelVersion(store);

    invokeAction(store, 'setCamera', {
      position: [50, 50, 50],
    });

    expect(getModelVersion(store)).toBe(version);
  });

  it('does not mark the CAD model dirty for camera movement', () => {
    expect(getDirtyState(store)).toBe(false);

    invokeAction(store, 'setCamera', {
      position: [50, 50, 50],
    });

    expect(getDirtyState(store)).toBe(false);
  });

  it('rejects a non-finite camera position', () => {
    expectRejectedOrUnchanged(store, () =>
      invokeAction(store, 'setCamera', {
        position: [Infinity, 0, 0],
      }),
    );
  });

  it('rejects an invalid camera type', () => {
    expectRejectedOrUnchanged(store, () =>
      invokeAction(store, 'setCamera', {
        type: 'invalid-camera',
      }),
    );
  });
});

/* =========================================================
 * Grid preferences
 * ======================================================= */

describe('Workspace grid preferences', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it('hides the workspace grid', () => {
    invokeAction(store, 'setGrid', {
      visible: false,
    });

    expect(requireStateValue(store, 'grid').visible).toBe(false);
  });

  it('shows the workspace grid', () => {
    invokeAction(store, 'setGrid', {
      visible: false,
    });

    invokeAction(store, 'setGrid', {
      visible: true,
    });

    expect(requireStateValue(store, 'grid').visible).toBe(true);
  });

  it('updates the grid size in millimeters', () => {
    invokeAction(store, 'setGrid', {
      sizeMm: 200,
    });

    expect(requireStateValue(store, 'grid').sizeMm).toBe(200);
  });

  it('updates grid divisions', () => {
    invokeAction(store, 'setGrid', {
      divisions: 50,
    });

    expect(requireStateValue(store, 'grid').divisions).toBe(50);
  });

  it('preserves grid size when changing visibility', () => {
    const size = requireStateValue(store, 'grid').sizeMm;

    invokeAction(store, 'setGrid', {
      visible: false,
    });

    expect(requireStateValue(store, 'grid').sizeMm).toBe(size);
  });

  it.each([0, -1, NaN, Infinity])('rejects invalid grid size %s', (sizeMm) => {
    expectRejectedOrUnchanged(store, () =>
      invokeAction(store, 'setGrid', {
        sizeMm,
      }),
    );
  });

  it('does not mutate CAD objects when changing grid preferences', () => {
    const before = snapshotModel(store);

    invokeAction(store, 'setGrid', {
      visible: false,
    });

    expect(snapshotModel(store)).toEqual(before);
  });
});

/* =========================================================
 * Snapping preferences
 * ======================================================= */

describe('Workspace snapping preferences', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it('enables grid snapping', () => {
    invokeAction(store, 'setSnapping', {
      gridEnabled: true,
    });

    expect(requireStateValue(store, 'snapping').gridEnabled).toBe(true);
  });

  it('disables grid snapping', () => {
    invokeAction(store, 'setSnapping', {
      gridEnabled: false,
    });

    expect(requireStateValue(store, 'snapping').gridEnabled).toBe(false);
  });

  it('updates the position snap increment', () => {
    invokeAction(store, 'setSnapping', {
      positionMm: 0.25,
    });

    expect(requireStateValue(store, 'snapping').positionMm).toBe(0.25);
  });

  it('updates the angular snap increment', () => {
    invokeAction(store, 'setSnapping', {
      rotationDeg: 30,

      rotationRad: Math.PI / 6,
    });

    expect(requireStateValue(store, 'snapping').rotationRad).toBeCloseTo(Math.PI / 6, 10);
  });

  it('updates the scale snap increment', () => {
    invokeAction(store, 'setSnapping', {
      scale: 0.25,
    });

    expect(requireStateValue(store, 'snapping').scale).toBe(0.25);
  });

  it.each([0, -0.1, NaN, Infinity])('rejects invalid position snap increment %s', (positionMm) => {
    expectRejectedOrUnchanged(store, () =>
      invokeAction(store, 'setSnapping', {
        positionMm,
      }),
    );
  });

  it('does not modify geometry when changing snapping preferences', () => {
    const before = snapshotModel(store);

    invokeAction(store, 'setSnapping', {
      positionMm: 0.5,
    });

    expect(snapshotModel(store)).toEqual(before);
  });
});

/* =========================================================
 * Undo and redo
 * ======================================================= */

describe('Workspace undo and redo history', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it('records object creation in undo history', () => {
    addObject(store);

    expect(getHistory(store, 'past').length).toBeGreaterThan(0);
  });

  it('undoes object creation', () => {
    addObject(store);

    invokeAction(store, 'undo');

    expect(getObjects(store)).toEqual([]);
  });

  it('redoes object creation', () => {
    addObject(store);

    invokeAction(store, 'undo');

    invokeAction(store, 'redo');

    expect(getObject(store, TEST_IDS.firstObject)).toBeDefined();
  });

  it('undoes an object name update', () => {
    addObject(store);

    updateObject(store, TEST_IDS.firstObject, {
      name: 'Modified Ring',
    });

    invokeAction(store, 'undo');

    expect(getObject(store, TEST_IDS.firstObject).name).toBe('Test Ring Band');
  });

  it('redoes an object name update', () => {
    addObject(store);

    updateObject(store, TEST_IDS.firstObject, {
      name: 'Modified Ring',
    });

    invokeAction(store, 'undo');

    invokeAction(store, 'redo');

    expect(getObject(store, TEST_IDS.firstObject).name).toBe('Modified Ring');
  });

  it('undoes object deletion', () => {
    addObject(store);

    removeObject(store, TEST_IDS.firstObject);

    invokeAction(store, 'undo');

    expect(getObject(store, TEST_IDS.firstObject)).toBeDefined();
  });

  it('redoes object deletion', () => {
    addObject(store);

    removeObject(store, TEST_IDS.firstObject);

    invokeAction(store, 'undo');

    invokeAction(store, 'redo');

    expect(getObjects(store)).toEqual([]);
  });

  it('undoes transformation changes', () => {
    addObject(store);

    updateObjectTransform(
      store,
      TEST_IDS.firstObject,
      createTransformFixture({
        position: [10, 20, 30],
      }),
    );

    invokeAction(store, 'undo');

    expect(getObject(store, TEST_IDS.firstObject).transform.position).toEqual([0, 0, 0]);
  });

  it('redoes transformation changes', () => {
    addObject(store);

    updateObjectTransform(
      store,
      TEST_IDS.firstObject,
      createTransformFixture({
        position: [10, 20, 30],
      }),
    );

    invokeAction(store, 'undo');

    invokeAction(store, 'redo');

    expect(getObject(store, TEST_IDS.firstObject).transform.position).toEqual([10, 20, 30]);
  });

  it('clears redo history after a new model edit', () => {
    addObject(store);

    addObject(store, createSecondObjectFixture());

    invokeAction(store, 'undo');

    expect(getHistory(store, 'future').length).toBeGreaterThan(0);

    addObject(store, createThirdObjectFixture());

    expect(getHistory(store, 'future')).toEqual([]);
  });

  it('does not change state when undo history is empty', () => {
    expectRejectedOrUnchanged(store, () => invokeAction(store, 'undo'));
  });

  it('does not change state when redo history is empty', () => {
    expectRejectedOrUnchanged(store, () => invokeAction(store, 'redo'));
  });

  it('keeps history within the configured maximum', () => {
    addObject(store);

    const maximum = appConfig.workspace.history.maximumEntries;

    expect(Number.isSafeInteger(maximum)).toBe(true);

    expect(maximum).toBeGreaterThan(0);

    for (let index = 0; index < maximum + 10; index += 1) {
      updateObject(store, TEST_IDS.firstObject, {
        name: `Ring Revision ${index}`,
      });
    }

    expect(getHistory(store, 'past').length).toBeLessThanOrEqual(maximum);
  });

  it('preserves selection integrity during undo and redo', () => {
    addObject(store);

    selectObject(store, TEST_IDS.firstObject);

    removeObject(store, TEST_IDS.firstObject);

    invokeAction(store, 'undo');

    expectValidSelection(store);

    invokeAction(store, 'redo');

    expectValidSelection(store);
  });
});

/* =========================================================
 * Dirty state and save lifecycle
 * ======================================================= */

describe('Workspace dirty state', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it('starts clean', () => {
    expect(getDirtyState(store)).toBe(false);
  });

  it('marks the model dirty after object creation', () => {
    addObject(store);

    expect(getDirtyState(store)).toBe(true);
  });

  it('marks the model dirty after object updates', () => {
    addObject(store);

    invokeAction(store, 'markSaved', {
      modelVersion: getModelVersion(store),
    });

    updateObject(store, TEST_IDS.firstObject, {
      name: 'Unsaved Ring Update',
    });

    expect(getDirtyState(store)).toBe(true);
  });

  it('marks the model dirty after object deletion', () => {
    addObject(store);

    invokeAction(store, 'markSaved', {
      modelVersion: getModelVersion(store),
    });

    removeObject(store, TEST_IDS.firstObject);

    expect(getDirtyState(store)).toBe(true);
  });

  it('clears dirty state after the current version is saved', () => {
    addObject(store);

    invokeAction(store, 'markSaved', {
      modelVersion: getModelVersion(store),
    });

    expect(getDirtyState(store)).toBe(false);
  });

  it('does not mark a newer model clean after an older save completes', () => {
    addObject(store);

    const savedVersion = getModelVersion(store);

    updateObject(store, TEST_IDS.firstObject, {
      name: 'Newer Unsaved Model',
    });

    try {
      invokeAction(store, 'markSaved', {
        modelVersion: savedVersion,
      });
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
    }

    expect(getDirtyState(store)).toBe(true);
  });

  it('does not change dirty state for selection-only operations', () => {
    addObject(store);

    invokeAction(store, 'markSaved', {
      modelVersion: getModelVersion(store),
    });

    selectObject(store, TEST_IDS.firstObject);

    invokeAction(store, 'clearSelection');

    expect(getDirtyState(store)).toBe(false);
  });
});

/* =========================================================
 * Model version tracking
 * ======================================================= */

describe('Workspace model version tracking', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it('increments model version after object creation', () => {
    const before = getModelVersion(store);

    addObject(store);

    expect(getModelVersion(store)).toBeGreaterThan(before);
  });

  it('increments model version after object updates', () => {
    addObject(store);

    const before = getModelVersion(store);

    updateObject(store, TEST_IDS.firstObject, {
      name: 'Versioned Ring',
    });

    expect(getModelVersion(store)).toBeGreaterThan(before);
  });

  it('increments model version after object deletion', () => {
    addObject(store);

    const before = getModelVersion(store);

    removeObject(store, TEST_IDS.firstObject);

    expect(getModelVersion(store)).toBeGreaterThan(before);
  });

  it('increments model version after transformation changes', () => {
    addObject(store);

    const before = getModelVersion(store);

    updateObjectTransform(
      store,
      TEST_IDS.firstObject,
      createTransformFixture({
        position: [1, 2, 3],
      }),
    );

    expect(getModelVersion(store)).toBeGreaterThan(before);
  });

  it('keeps model versions monotonic during undo', () => {
    addObject(store);

    const before = getModelVersion(store);

    invokeAction(store, 'undo');

    expect(getModelVersion(store)).toBeGreaterThan(before);
  });

  it('keeps model versions monotonic during redo', () => {
    addObject(store);

    invokeAction(store, 'undo');

    const before = getModelVersion(store);

    invokeAction(store, 'redo');

    expect(getModelVersion(store)).toBeGreaterThan(before);
  });

  it('does not increment model version for camera preferences', () => {
    const before = getModelVersion(store);

    invokeAction(store, 'setCamera', {
      position: [20, 30, 40],
    });

    expect(getModelVersion(store)).toBe(before);
  });

  it('does not increment model version for grid preferences', () => {
    const before = getModelVersion(store);

    invokeAction(store, 'setGrid', {
      visible: false,
    });

    expect(getModelVersion(store)).toBe(before);
  });

  it('does not increment model version for active tool changes', () => {
    const before = getModelVersion(store);

    invokeAction(store, 'setActiveTool', 'move');

    expect(getModelVersion(store)).toBe(before);
  });
});

/* =========================================================
 * Worker generation protection
 * ======================================================= */

describe('Worker generation protection', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);

    addObject(store);
  });

  it('accepts a newer worker generation', () => {
    const before = getWorkerGeneration(store);

    invokeAction(store, 'setWorkerGeneration', before + 1);

    expect(getWorkerGeneration(store)).toBe(before + 1);
  });

  it('does not roll back to an older worker generation', () => {
    const next = getWorkerGeneration(store) + 2;

    invokeAction(store, 'setWorkerGeneration', next);

    expectRejectedOrUnchanged(store, () => invokeAction(store, 'setWorkerGeneration', next - 1));
  });

  it.each([-1, 0.5, NaN, Infinity])('rejects invalid worker generation %s', (generation) => {
    expectRejectedOrUnchanged(store, () => invokeAction(store, 'setWorkerGeneration', generation));
  });

  it('preserves model objects when a worker generation changes', () => {
    const before = cloneTestValue(getObjects(store));

    invokeAction(store, 'setWorkerGeneration', getWorkerGeneration(store) + 1);

    expect(getObjects(store)).toEqual(before);
  });
});

/* =========================================================
 * Stale worker response rejection
 *
 * These tests check rejection and preservation behavior.
 *
 * They do not prove successful native geometry processing.
 * An accepted-response positive control must be added once
 * the real protocol and geometry result contract are known.
 * ======================================================= */

describe('Stale geometry response rejection', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);

    addObject(store);

    invokeAction(store, 'setWorkerGeneration', getWorkerGeneration(store) + 2);
  });

  function expectResponseRejected(response) {
    const before = snapshotModel(store);

    let result;

    try {
      result = invokeAction(store, 'applyGeometryResult', response);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
    }

    if (result && typeof result === 'object') {
      if ('accepted' in result) {
        expect(result.accepted).toBe(false);
      }

      if ('success' in result) {
        expect(result.success).toBe(false);
      }
    }

    expect(snapshotModel(store)).toEqual(before);
  }

  it('rejects a response from an older worker generation', () => {
    const response = createWorkerResponse(store, {
      workerGeneration: getWorkerGeneration(store) - 1,
    });

    expectResponseRejected(response);
  });

  it('rejects a response from a future worker generation', () => {
    const response = createWorkerResponse(store, {
      workerGeneration: getWorkerGeneration(store) + 1,
    });

    expectResponseRejected(response);
  });

  it('rejects a response belonging to another project', () => {
    const response = createWorkerResponse(store, {
      scope: {
        ...getCurrentScope(store),

        projectId: TEST_IDS.secondProject,
      },
    });

    expectResponseRejected(response);
  });

  it('rejects a response belonging to another revision', () => {
    const response = createWorkerResponse(store, {
      scope: {
        ...getCurrentScope(store),

        revisionId: TEST_IDS.secondRevision,
      },
    });

    expectResponseRejected(response);
  });

  it('rejects a response belonging to another workspace', () => {
    const response = createWorkerResponse(store, {
      scope: {
        ...getCurrentScope(store),

        workspaceId: TEST_IDS.secondWorkspace,
      },
    });

    expectResponseRejected(response);
  });

  it('rejects a response from an older workspace generation', () => {
    const response = createWorkerResponse(store, {
      scope: {
        ...getCurrentScope(store),

        workspaceGeneration: getWorkspaceGeneration(store) - 1,
      },
    });

    expectResponseRejected(response);
  });

  it('rejects a response based on an older model version', () => {
    const response = createWorkerResponse(store, {
      scope: {
        ...getCurrentScope(store),

        modelVersion: getModelVersion(store) - 1,
      },
    });

    expectResponseRejected(response);
  });

  it('rejects an unsupported protocol version', () => {
    const response = createWorkerResponse(store, {
      protocolVersion: appConfig.worker.protocolVersion + 1,
    });

    expectResponseRejected(response);
  });

  it('preserves the model after a worker error response', () => {
    const response = createWorkerResponse(store);

    expectResponseRejected(response);
  });

  it('preserves the model after a cancelled worker response', () => {
    const response = createWorkerResponse(store, {
      status: 'cancelled',

      success: false,

      error: {
        code: 'CANCELLED',

        message: 'Synthetic cancellation fixture.',
      },
    });

    expectResponseRejected(response);
  });

  it('rejects a response received after switching projects', () => {
    const previousResponse = createWorkerResponse(store);

    openWorkspace(store, {
      projectId: TEST_IDS.secondProject,

      revisionId: TEST_IDS.secondRevision,

      workspaceId: TEST_IDS.secondWorkspace,

      workspaceGeneration: getWorkspaceGeneration(store) + 1,
    });

    expectResponseRejected(previousResponse);
  });

  it('rejects a response received after a newer model edit', () => {
    const previousResponse = createWorkerResponse(store);

    updateObject(store, TEST_IDS.firstObject, {
      name: 'Newer Model State',
    });

    expectResponseRejected(previousResponse);
  });

  it.each([[null], [undefined], [{}], [{ type: 'unknown' }]])(
    'rejects malformed worker response %j',
    (response) => {
      expectResponseRejected(response);
    },
  );
});

/* =========================================================
 * Immutable state updates
 * ======================================================= */

describe('Immutable workspace state updates', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it('creates a new state reference after object creation', () => {
    const before = store.getState();

    addObject(store);

    expect(store.getState()).not.toBe(before);
  });

  it('does not mutate previous object snapshots', () => {
    addObject(store);

    const previousObject = getObject(store, TEST_IDS.firstObject);

    updateObject(store, TEST_IDS.firstObject, {
      name: 'New Object Name',
    });

    expect(previousObject.name).toBe('Test Ring Band');

    expect(getObject(store, TEST_IDS.firstObject)).not.toBe(previousObject);
  });

  it('does not mutate the supplied object fixture', () => {
    const fixture = createObjectFixture();

    const before = cloneTestValue(fixture);

    addObject(store, fixture);

    updateObject(store, TEST_IDS.firstObject, {
      name: 'Changed Name',
    });

    expect(fixture).toEqual(before);
  });

  it('does not mutate the supplied transform fixture', () => {
    addObject(store);

    const transform = createTransformFixture({
      position: [10, 20, 30],
    });

    const before = cloneTestValue(transform);

    updateObjectTransform(store, TEST_IDS.firstObject, transform);

    expect(transform).toEqual(before);
  });

  it('does not mutate previous transformation vectors', () => {
    addObject(store);

    const previous = getObject(store, TEST_IDS.firstObject).transform;

    updateObjectTransform(
      store,
      TEST_IDS.firstObject,
      createTransformFixture({
        position: [5, 10, 15],
      }),
    );

    expect(previous.position).toEqual([0, 0, 0]);
  });

  it('does not mutate previous selection arrays', () => {
    addObject(store);

    const previousSelection = requireStateValue(store, 'selectedObjectIds');

    selectObject(store, TEST_IDS.firstObject);

    expect([...previousSelection]).toEqual([]);
  });

  it('does not mutate previous camera preferences', () => {
    const previousCamera = requireStateValue(store, 'camera');

    const previousPosition = cloneTestValue(previousCamera.position);

    invokeAction(store, 'setCamera', {
      position: [100, 100, 100],
    });

    expect(previousCamera.position).toEqual(previousPosition);
  });

  it('does not mutate previous grid preferences', () => {
    const previousGrid = requireStateValue(store, 'grid');

    const previousVisibility = previousGrid.visible;

    invokeAction(store, 'setGrid', {
      visible: !previousVisibility,
    });

    expect(previousGrid.visible).toBe(previousVisibility);
  });
});

/* =========================================================
 * Zustand subscription behavior
 * ======================================================= */

describe('Workspace subscriptions', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it('notifies subscribers after a model update', () => {
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);

    try {
      addObject(store);

      expect(listener).toHaveBeenCalled();
    } finally {
      unsubscribe();
    }
  });

  it('provides previous and current state references', () => {
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);

    try {
      addObject(store);

      const [current, previous] = listener.mock.calls.at(-1);

      expect(current).toBe(store.getState());

      expect(current).not.toBe(previous);
    } finally {
      unsubscribe();
    }
  });

  it('stops notifications after unsubscribe', () => {
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);

    unsubscribe();

    addObject(store);

    expect(listener).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * Invalid object inputs
 * ======================================================= */

describe('Invalid workspace object validation', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it.each([[null], [undefined], [{}], [[]], ['invalid-object'], [123]])(
    'rejects invalid object input %j',
    (object) => {
      expectRejectedOrUnchanged(store, () => invokeAction(store, 'addObject', object));
    },
  );

  it.each(['', null, undefined, 123])('rejects invalid object identifier %s', (id) => {
    expectRejectedOrUnchanged(store, () =>
      addObject(
        store,
        createObjectFixture({
          id,
        }),
      ),
    );
  });

  it('rejects an unsupported object type', () => {
    expectRejectedOrUnchanged(store, () =>
      addObject(
        store,
        createObjectFixture({
          type: 'unsupported-geometry-type',
        }),
      ),
    );
  });

  it('rejects object identity replacement', () => {
    addObject(store);

    expectRejectedOrUnchanged(store, () =>
      updateObject(store, TEST_IDS.firstObject, {
        id: TEST_IDS.secondObject,
      }),
    );
  });

  it('rejects a non-finite object transformation', () => {
    expectRejectedOrUnchanged(store, () =>
      addObject(
        store,
        createObjectFixture({
          transform: createTransformFixture({
            position: [NaN, 0, 0],
          }),
        }),
      ),
    );
  });
});

/* =========================================================
 * Workspace reset workflows
 * ======================================================= */

describe('Workspace reset workflows', () => {
  let store;

  beforeEach(() => {
    store = createIsolatedWorkspace();

    openWorkspace(store);
  });

  it('removes workspace objects during reset', () => {
    addObject(store);

    invokeAction(store, 'resetWorkspace');

    expect(getObjects(store)).toEqual([]);
  });

  it('clears selection during reset', () => {
    addObject(store);

    selectObject(store, TEST_IDS.firstObject);

    invokeAction(store, 'resetWorkspace');

    expect(getSelectedIds(store)).toEqual([]);
  });

  it('clears undo and redo history during reset', () => {
    addObject(store);

    addObject(store, createSecondObjectFixture());

    invokeAction(store, 'undo');

    invokeAction(store, 'resetWorkspace');

    expect(getHistory(store, 'past')).toEqual([]);

    expect(getHistory(store, 'future')).toEqual([]);
  });

  it('clears dirty state during reset', () => {
    addObject(store);

    expect(getDirtyState(store)).toBe(true);

    invokeAction(store, 'resetWorkspace');

    expect(getDirtyState(store)).toBe(false);
  });

  it('restores the default active tool', () => {
    invokeAction(store, 'setActiveTool', 'move');

    invokeAction(store, 'resetWorkspace');

    expect(requireStateValue(store, 'activeTool')).toBe(appConfig.workspace.defaultTool);
  });

  it('restores the default transformation mode', () => {
    invokeAction(store, 'setTransformMode', 'rotate');

    invokeAction(store, 'resetWorkspace');

    expect(requireStateValue(store, 'transformMode')).toBe(
      appConfig.workspace.transform.defaultMode,
    );
  });

  it('allows a fresh workspace to open after reset', () => {
    addObject(store);

    invokeAction(store, 'resetWorkspace');

    openWorkspace(store, {
      projectId: TEST_IDS.secondProject,

      revisionId: TEST_IDS.secondRevision,

      workspaceId: TEST_IDS.secondWorkspace,

      workspaceGeneration: getWorkspaceGeneration(store) + 1,
    });

    expect(requireStateValue(store, 'projectId')).toBe(TEST_IDS.secondProject);

    expect(getObjects(store)).toEqual([]);

    expect(getDirtyState(store)).toBe(false);
  });

  it('does not restore stale geometry after reset', () => {
    addObject(store);

    const response = createWorkerResponse(store);

    invokeAction(store, 'resetWorkspace');

    const before = snapshotModel(store);

    try {
      invokeAction(store, 'applyGeometryResult', response);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
    }

    expect(snapshotModel(store)).toEqual(before);
  });
});

/* =========================================================
 * Deterministic workspace regression
 * ======================================================= */

function executeRegressionSequence(store) {
  openWorkspace(store);

  addObject(store);

  addObject(store, createSecondObjectFixture());

  updateObject(store, TEST_IDS.firstObject, {
    name: 'Regression Ring',
  });

  updateObjectTransform(
    store,
    TEST_IDS.firstObject,
    createTransformFixture({
      position: [1.25, -2.5, 3.75],

      rotation: [0, 0, Math.PI / 4],

      scale: [1, 1, 1],
    }),
  );

  setSelection(store, [TEST_IDS.firstObject, TEST_IDS.secondObject]);

  removeObject(store, TEST_IDS.secondObject);

  invokeAction(store, 'undo');

  invokeAction(store, 'redo');

  invokeAction(store, 'clearSelection');

  expectUniqueObjectIds(store);

  expectValidSelection(store);

  return {
    objects: cloneTestValue(
      getObjects(store).map((object) => ({
        id: object.id,

        name: object.name,

        type: object.type,

        transform: object.transform,
      })),
    ),

    selection: getSelectedIds(store),

    dirty: getDirtyState(store),

    modelVersion: getModelVersion(store),
  };
}

describe('Deterministic workspace regression', () => {
  beforeEach(() => {
    enableTestFakeTimers(FIXED_TIMESTAMP);
  });

  it('produces equivalent state for identical operation sequences', () => {
    const first = createIsolatedWorkspace();

    const second = createIsolatedWorkspace();

    const firstResult = executeRegressionSequence(first);

    const secondResult = executeRegressionSequence(second);

    expect(firstResult).toEqual(secondResult);
  });

  it('preserves unique object identifiers during repeated operations', () => {
    const store = createIsolatedWorkspace();

    openWorkspace(store);

    for (let index = 0; index < 25; index += 1) {
      addObject(
        store,
        createObjectFixture({
          id: `regression-object-${index}`,

          name: `Regression Object ${index}`,
        }),
      );
    }

    expect(getObjects(store)).toHaveLength(25);

    expectUniqueObjectIds(store);
  });

  it('preserves model version ordering across repeated edits', () => {
    const store = createIsolatedWorkspace();

    openWorkspace(store);

    addObject(store);

    let previousVersion = getModelVersion(store);

    for (let index = 0; index < 25; index += 1) {
      updateObject(store, TEST_IDS.firstObject, {
        name: `Deterministic Edit ${index}`,
      });

      const currentVersion = getModelVersion(store);

      expect(currentVersion).toBeGreaterThan(previousVersion);

      previousVersion = currentVersion;
    }
  });

  it('preserves selection integrity after repeated deletion and restoration', () => {
    const store = createIsolatedWorkspace();

    openWorkspace(store);

    addObject(store);

    for (let index = 0; index < 10; index += 1) {
      selectObject(store, TEST_IDS.firstObject);

      removeObject(store, TEST_IDS.firstObject);

      expectValidSelection(store);

      invokeAction(store, 'undo');

      expectValidSelection(store);
    }

    expectUniqueObjectIds(store);

    expect(getObjects(store)).toHaveLength(1);
  });

  it('preserves the original transformation after repeated undo and redo', () => {
    const store = createIsolatedWorkspace();

    openWorkspace(store);

    addObject(store);

    const transform = createTransformFixture({
      position: [1.23456789, -2.3456789, 3.456789],

      rotation: [0, 0, Math.PI / 3],

      scale: [1.25, 1.25, 1.25],
    });

    updateObjectTransform(store, TEST_IDS.firstObject, transform);

    for (let index = 0; index < 20; index += 1) {
      invokeAction(store, 'undo');

      invokeAction(store, 'redo');
    }

    expect(getObject(store, TEST_IDS.firstObject).transform).toMatchObject(transform);
  });
});

/* =========================================================
 * Centralized CAD configuration consistency
 * ======================================================= */

describe('Workspace CAD configuration consistency', () => {
  it('uses millimeters as the canonical length unit', () => {
    expect(appConfig.measurement.canonical.length).toBe('mm');
  });

  it('uses radians as the canonical angle unit', () => {
    expect(appConfig.measurement.canonical.angle).toBe('rad');
  });

  it('uses a right-handed coordinate system', () => {
    expect(appConfig.camera.coordinateSystem.handedness).toBe('right');
  });

  it('uses Z-up coordinates', () => {
    expect(appConfig.camera.coordinateSystem.upAxis).toBe('Z');

    expect(appConfig.camera.coordinateSystem.upVector).toEqual([0, 0, 1]);
  });

  it('uses the XY sketch grid plane', () => {
    expect(appConfig.grid.plane).toBe('XY');
  });

  it('defines a positive minimum transformation scale', () => {
    expect(appConfig.workspace.transform.minimumScale).toBeGreaterThan(0);
  });

  it('defines a positive workspace history limit', () => {
    expect(appConfig.workspace.history.maximumEntries).toBeGreaterThan(0);
  });

  it('defines a positive workspace object limit', () => {
    expect(appConfig.workspace.limits.maximumObjects).toBeGreaterThan(0);
  });

  it('defines a positive workspace feature limit', () => {
    expect(appConfig.workspace.limits.maximumFeatures).toBeGreaterThan(0);
  });

  it('keeps worker protocol versions consistent', () => {
    expect(appConfig.worker.protocolVersion).toBe(appConfig.kernel.protocolVersion);
  });
});

/* =========================================================
 * Native CAD verification boundaries
 * ======================================================= */

describe('Workspace geometry verification boundaries', () => {
  it('does not treat rendering meshes as authoritative geometry', () => {
    expect(appConfig.kernel.geometryAuthority.meshIsAuthoritative).toBe(false);
  });

  it('keeps exact B-rep geometry authoritative', () => {
    expect(appConfig.kernel.geometryAuthority.exactGeometry).toBe('brep');
  });

  it('does not persist native kernel handles', () => {
    expect(appConfig.storage.policy.storeNativeKernelHandles).toBe(false);
  });

  it('does not persist native handles in the geometry cache', () => {
    expect(appConfig.cache.geometry.persistNativeKernelHandles).toBe(false);
  });

  it('does not include native handles in autosave', () => {
    expect(appConfig.autosave.saveNativeKernelHandles).toBe(false);
  });

  it('does not include derived meshes in autosave', () => {
    expect(appConfig.autosave.saveDerivedMesh).toBe(false);
  });

  it('does not claim manufacturing certification', () => {
    expect(appConfig.manufacturing.certified).toBe(false);
  });

  it('blocks unverified production exports', () => {
    expect(appConfig.manufacturing.exportPolicy.allowUnverifiedProductionExport).toBe(false);
  });
});

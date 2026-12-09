import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { z } from 'zod';

import appConfig from '../config/appConfig.js';

import * as cadConstants from '../constants/cadConstants.js';
import * as projectSchemas from '../schemas/project.schema.js';

import {
  CANONICAL_UNITS,
  GEOMETRY_TOLERANCES,
  convertLength,
  convertAngle,
  snapToIncrement,
} from '../constants/units.js';

import { ROLES, PROJECT_STATUS, REVISION_STATUS, canEditWorkspace } from '../constants/roles.js';

import {
  DEFAULT_WORKSPACE_PREFERENCES,
  DEFAULT_CAMERA_PREFERENCES,
  DEFAULT_GRID_PREFERENCES,
  DEFAULT_SNAPPING_PREFERENCES,
  STORAGE_SCHEMA_VERSIONS,
  AUTOSAVE_STATUSES,
  buildRecoveryStorageKey,
} from '../constants/storageKeys.js';

import { STORE_SERVICE_NAMES, registerStoreService } from '../store/index.js';

/* =========================================================
   WORKSPACE CONSTANTS
========================================================= */

export const WORKSPACE_SCHEMA_VERSION = STORAGE_SCHEMA_VERSIONS.WORKSPACE ?? 1;

export const FEATURE_SCHEMA_VERSION = appConfig.kernel.featureSchemaVersion ?? 1;

export const WORKSPACE_STATUS = Object.freeze({
  IDLE: 'idle',
  LOADING: 'loading',
  READY: 'ready',
  SAVING: 'saving',
  RECOVERING: 'recovering',
  READ_ONLY: 'read_only',
  ERROR: 'error',
});

export const GEOMETRY_STATUS = Object.freeze({
  PENDING: 'pending',
  GENERATING: 'generating',
  READY: 'ready',
  STALE: 'stale',
  FAILED: 'failed',
  UNAVAILABLE: 'unavailable',
});

export const FEATURE_STATUS = Object.freeze({
  PENDING: 'pending',
  VALID: 'valid',
  INVALID: 'invalid',
  SUPPRESSED: 'suppressed',
  STALE: 'stale',
});

export const WORKSPACE_TOOLS = Object.freeze({
  SELECT: 'select',
  MOVE: 'move',
  ROTATE: 'rotate',
  SCALE: 'scale',
  DUPLICATE: 'duplicate',
  MIRROR: 'mirror',
  ARRAY: 'array',
  DELETE: 'delete',

  BOX: 'box',
  SPHERE: 'sphere',
  CYLINDER: 'cylinder',
  CONE: 'cone',
  TORUS: 'torus',

  LINE: 'line',
  CIRCLE: 'circle',
  RECTANGLE: 'rectangle',
  ARC: 'arc',
  SPLINE: 'spline',

  EXTRUDE: 'extrude',
  REVOLVE: 'revolve',
  SWEEP: 'sweep',
  LOFT: 'loft',
  FILLET: 'fillet',
  CHAMFER: 'chamfer',

  UNION: 'union',
  SUBTRACT: 'subtract',
  INTERSECT: 'intersect',

  MEASURE: 'measure',
  PARAMETRIC_EDIT: 'parametricEdit',
  CONSTRAINTS: 'constraints',
  ENGRAVING: 'engraving',
  REGENERATE: 'regenerate',

  RING: 'ring',
  GEMSTONE: 'gemstone',
  PRONG: 'prong',
  BEZEL: 'bezel',
  PAVE: 'pave',
  CHANNEL: 'channel',
});

export const CAD_OBJECT_TYPES = Object.freeze({
  SOLID: 'solid',
  SURFACE: 'surface',
  CURVE: 'curve',
  SKETCH: 'sketch',
  MESH: 'mesh',
  GEMSTONE: 'gemstone',
  SETTING: 'setting',
  GROUP: 'group',
  REFERENCE: 'reference',
  BOX: 'box',
  SPHERE: 'sphere',
  CYLINDER: 'cylinder',
  CONE: 'cone',
  TORUS: 'torus',
});

export const TRANSFORM_MODES = Object.freeze({
  TRANSLATE: 'translate',
  ROTATE: 'rotate',
  SCALE: 'scale',
});

export const COORDINATE_SYSTEMS = Object.freeze({
  WORLD: 'world',
  LOCAL: 'local',
});

export const VIEWPORT_MODES = Object.freeze({
  SHADED: 'shaded',
  WIREFRAME: 'wireframe',
  SOLID: 'solid',
  RENDERED: 'rendered',
  XRAY: 'xray',
});

export const CAMERA_TYPES = Object.freeze({
  PERSPECTIVE: 'perspective',
  ORTHOGRAPHIC: 'orthographic',
});

export const STANDARD_VIEWS = Object.freeze({
  FRONT: 'front',
  BACK: 'back',
  TOP: 'top',
  BOTTOM: 'bottom',
  LEFT: 'left',
  RIGHT: 'right',
  ISOMETRIC: 'isometric',
});

export const SNAP_MODES = Object.freeze({
  GRID: 'grid',
  ENDPOINT: 'endpoint',
  MIDPOINT: 'midpoint',
  CENTER: 'center',
  INTERSECTION: 'intersection',
  PERPENDICULAR: 'perpendicular',
  TANGENT: 'tangent',
  NEAREST: 'nearest',
  ANGLE: 'angle',
  OBJECT: 'object',
});

export const COMMAND_TYPES = Object.freeze({
  CREATE_OBJECT: 'create_object',
  UPDATE_OBJECT: 'update_object',
  DELETE_OBJECT: 'delete_object',
  DUPLICATE_OBJECT: 'duplicate_object',
  TRANSFORM_OBJECT: 'transform_object',

  CREATE_FEATURE: 'create_feature',
  UPDATE_FEATURE: 'update_feature',
  DELETE_FEATURE: 'delete_feature',
  SUPPRESS_FEATURE: 'suppress_feature',

  CREATE_LAYER: 'create_layer',
  UPDATE_LAYER: 'update_layer',
  DELETE_LAYER: 'delete_layer',

  CREATE_GROUP: 'create_group',
  UPDATE_GROUP: 'update_group',
  DELETE_GROUP: 'delete_group',

  ASSIGN_MATERIAL: 'assign_material',
  CHANGE_VISIBILITY: 'change_visibility',
  CHANGE_LOCK: 'change_lock',

  TRANSACTION: 'transaction',
});

export const WORKSPACE_ERROR_CODES = Object.freeze({
  NOT_OPEN: 'WORKSPACE_NOT_OPEN',
  READ_ONLY: 'WORKSPACE_READ_ONLY',
  INVALID_OBJECT: 'INVALID_CAD_OBJECT',
  OBJECT_NOT_FOUND: 'CAD_OBJECT_NOT_FOUND',
  OBJECT_LOCKED: 'CAD_OBJECT_LOCKED',
  INVALID_FEATURE: 'INVALID_CAD_FEATURE',
  FEATURE_NOT_FOUND: 'CAD_FEATURE_NOT_FOUND',
  INVALID_DEPENDENCY: 'INVALID_FEATURE_DEPENDENCY',
  CIRCULAR_DEPENDENCY: 'CIRCULAR_FEATURE_DEPENDENCY',
  INVALID_TRANSFORM: 'INVALID_TRANSFORM',
  INVALID_LAYER: 'INVALID_LAYER',
  INVALID_GROUP: 'INVALID_GROUP',
  INVALID_PREFERENCES: 'INVALID_WORKSPACE_PREFERENCES',
  INVALID_SNAPSHOT: 'INVALID_WORKSPACE_SNAPSHOT',
  INVALID_REVISION: 'INVALID_WORKSPACE_REVISION',
  TRANSACTION_ACTIVE: 'TRANSACTION_ALREADY_ACTIVE',
  TRANSACTION_REQUIRED: 'TRANSACTION_REQUIRED',
  LIMIT_EXCEEDED: 'WORKSPACE_LIMIT_EXCEEDED',
  UNSAVED_CHANGES: 'WORKSPACE_UNSAVED_CHANGES',
  STALE_RESULT: 'STALE_WORKER_RESULT',
  SAVE_CONFLICT: 'WORKSPACE_SAVE_CONFLICT',
  SERVICE_UNAVAILABLE: 'WORKSPACE_SERVICE_UNAVAILABLE',
});

export const WORKSPACE_LIMITS = Object.freeze({
  MAX_OBJECTS: appConfig.workspace.limits.maximumObjects,

  MAX_FEATURES: appConfig.workspace.limits.maximumFeatures,

  MAX_HISTORY_ENTRIES: appConfig.workspace.history.maximumEntries,

  MAX_LAYERS: 250,

  MAX_GROUPS: 500,

  MAX_SELECTION: appConfig.workspace.limits.maximumObjects,

  MAX_NAME_LENGTH: appConfig.project.limits.maximumNameLength,

  MAX_MODEL_DIMENSION_MM: GEOMETRY_TOLERANCES.MAX_MODEL_DIMENSION_MM,

  MIN_SCALE: appConfig.workspace.transform.minimumScale,

  MAX_SCALE: 1000,

  MAX_PENDING_JOBS: appConfig.worker.queue.maximumSize,

  MAX_HISTORY_BYTES: 32 * 1024 * 1024,

  MAX_DOCUMENT_BYTES: 16 * 1024 * 1024,

  MAX_METADATA_DEPTH: 24,

  MAX_METADATA_NODES: 100000,
});

export const DEFAULT_LAYER_ID = 'default-layer';

export const WORKSPACE_CONFIG = Object.freeze({
  schemaVersion: WORKSPACE_SCHEMA_VERSION,

  featureSchemaVersion: FEATURE_SCHEMA_VERSION,

  canonicalUnits: CANONICAL_UNITS,

  coordinateSystem: Object.freeze({
    handedness: 'right',
    upAxis: 'Z',
    upVector: Object.freeze([0, 0, 1]),
    defaultPlane: 'XY',
  }),

  historyEnabled: appConfig.workspace.history.enabled,

  autosaveEnabled: appConfig.autosave.enabled,

  recoveryEnabled: appConfig.recovery.enabled,

  persistNativeKernelHandles: false,

  persistDerivedMesh: false,

  meshIsAuthoritative: false,
});

/* =========================================================
   ERROR CLASS
========================================================= */

export class WorkspaceError extends Error {
  constructor(code, message, details = null) {
    super(message);

    this.name = 'WorkspaceError';
    this.code = code;
    this.details = details;
  }
}

/* =========================================================
   GENERAL UTILITIES
========================================================= */

function now() {
  return Date.now();
}

function clone(value) {
  return structuredClone(value);
}

function createId(prefix = 'entity') {
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    throw new WorkspaceError(
      WORKSPACE_ERROR_CODES.SERVICE_UNAVAILABLE,
      'Secure UUID generation is unavailable.',
    );
  }

  return `${prefix}-${globalThis.crypto.randomUUID()}`;
}

function isPlainObject(value) {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }

  return value;
}

function unique(values) {
  return [...new Set(values)];
}

function getByteLength(value) {
  return new TextEncoder().encode(JSON.stringify(value)).byteLength;
}

function assert(condition, code, message) {
  if (!condition) {
    throw new WorkspaceError(code, message);
  }
}

function parseSchema(schema, value, code) {
  const result = schema.safeParse(value);

  if (!result.success) {
    throw new WorkspaceError(
      code,
      'Workspace validation failed.',
      result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    );
  }

  return result.data;
}

function isSafeId(value) {
  return (
    typeof value === 'string' &&
    /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(value) &&
    !['__proto__', 'constructor', 'prototype'].includes(value)
  );
}

function assertSafeId(value) {
  assert(isSafeId(value), WORKSPACE_ERROR_CODES.INVALID_OBJECT, 'Invalid workspace identifier.');

  return value;
}

function hasOwn(record, key) {
  return Object.hasOwn(record, key);
}

function getEntity(record, id, code) {
  assertSafeId(id);

  assert(hasOwn(record, id), code, `Entity ${id} does not exist.`);

  return record[id];
}

function normalizeName(value, fallback) {
  return String(value ?? fallback).trim();
}

function assertJsonSafe(value) {
  const ancestors = new Set();

  let nodes = 0;

  const forbiddenFields = new Set([
    '__proto__',
    'prototype',
    'constructor',
    'password',
    'passwordhash',
    'accesstoken',
    'refreshtoken',
    'authorization',
    'apikey',
    'privatekey',
    'kernelhandle',
    'nativehandle',
    'wasmpointer',
    'wasmmemory',
    'meshbuffer',
    'vertexbuffer',
    'indexbuffer',
  ]);

  function visit(current, depth) {
    nodes += 1;

    assert(
      depth <= WORKSPACE_LIMITS.MAX_METADATA_DEPTH && nodes <= WORKSPACE_LIMITS.MAX_METADATA_NODES,
      WORKSPACE_ERROR_CODES.LIMIT_EXCEEDED,
      'Workspace metadata exceeds its limits.',
    );

    if (current === null || typeof current === 'string' || typeof current === 'boolean') {
      return;
    }

    if (typeof current === 'number') {
      assert(
        Number.isFinite(current),
        WORKSPACE_ERROR_CODES.INVALID_OBJECT,
        'Non-finite numbers are not permitted.',
      );

      return;
    }

    assert(
      Array.isArray(current) || isPlainObject(current),
      WORKSPACE_ERROR_CODES.INVALID_OBJECT,
      'Only JSON-compatible workspace metadata is permitted.',
    );

    assert(
      !ancestors.has(current),
      WORKSPACE_ERROR_CODES.INVALID_OBJECT,
      'Circular metadata references are not permitted.',
    );

    ancestors.add(current);

    for (const key of Reflect.ownKeys(current)) {
      if (Array.isArray(current) && key === 'length') {
        continue;
      }

      const descriptor = Object.getOwnPropertyDescriptor(current, key);

      assert(
        typeof key === 'string' &&
          !forbiddenFields.has(key.toLowerCase().replace(/[-_]/g, '')) &&
          descriptor &&
          'value' in descriptor &&
          descriptor.enumerable,
        WORKSPACE_ERROR_CODES.INVALID_OBJECT,
        'Unsafe workspace metadata field.',
      );

      visit(descriptor.value, depth + 1);
    }

    ancestors.delete(current);
  }

  visit(value, 0);

  return value;
}

function normalizeRecord(items, maximum) {
  assert(
    Array.isArray(items) && items.length <= maximum,
    WORKSPACE_ERROR_CODES.LIMIT_EXCEEDED,
    'Entity collection exceeds its limit.',
  );

  const byId = {};
  const ids = [];

  items.forEach((item) => {
    const id = assertSafeId(item.id);

    assert(
      !hasOwn(byId, id),
      WORKSPACE_ERROR_CODES.INVALID_OBJECT,
      `Duplicate entity identifier: ${id}`,
    );

    byId[id] = item;
    ids.push(id);
  });

  return { byId, ids };
}

/* =========================================================
   ZOD VALIDATION SCHEMAS
========================================================= */

const identifierSchema = z.string().refine(isSafeId);

const finiteNumberSchema = z.number().finite();

const timestampSchema = z.number().int().nonnegative().safe();

const nameSchema = z.string().trim().min(1).max(WORKSPACE_LIMITS.MAX_NAME_LENGTH);

const coordinateSchema = finiteNumberSchema
  .min(-WORKSPACE_LIMITS.MAX_MODEL_DIMENSION_MM)
  .max(WORKSPACE_LIMITS.MAX_MODEL_DIMENSION_MM);

export const vector3Schema = z.tuple([finiteNumberSchema, finiteNumberSchema, finiteNumberSchema]);

export const positionSchema = z.tuple([coordinateSchema, coordinateSchema, coordinateSchema]);

const scaleComponentSchema = finiteNumberSchema
  .min(WORKSPACE_LIMITS.MIN_SCALE)
  .max(WORKSPACE_LIMITS.MAX_SCALE);

export const transformSchema = z
  .object({
    position: positionSchema,

    rotation: vector3Schema,

    scale: z.tuple([scaleComponentSchema, scaleComponentSchema, scaleComponentSchema]),

    rotationOrder: z.enum(['XYZ', 'XZY', 'YXZ', 'YZX', 'ZXY', 'ZYX']).default('XYZ'),
  })
  .strict();

export const boundingBoxSchema = z
  .object({
    min: vector3Schema,
    max: vector3Schema,
  })
  .strict()
  .refine(
    ({ min, max }) => min.every((value, index) => value <= max[index]),
    'Invalid bounding box.',
  );

export const geometryMetadataSchema = z
  .object({
    status: z.enum(Object.values(GEOMETRY_STATUS)).default(GEOMETRY_STATUS.PENDING),

    representation: z.enum(['brep', 'mesh', 'curve', 'none']).default('none'),

    sourceFeatureId: identifierSchema.nullable().default(null),

    contentHash: z
      .string()
      .regex(/^[a-fA-F0-9]{64}$/)
      .nullable()
      .default(null),

    kernelVersion: z.string().max(100).nullable().default(null),

    boundingBox: boundingBoxSchema.nullable().default(null),

    volumeMm3: finiteNumberSchema.nonnegative().nullable().default(null),

    surfaceAreaMm2: finiteNumberSchema.nonnegative().nullable().default(null),

    vertexCount: z.number().int().nonnegative().default(0),

    triangleCount: z.number().int().nonnegative().default(0),

    solidValid: z.boolean().nullable().default(null),

    estimated: z.boolean().default(true),

    artifactId: identifierSchema.nullable().default(null),

    updatedAt: timestampSchema.nullable().default(null),
  })
  .strict();

export const workspaceObjectSchema = z
  .object({
    id: identifierSchema,

    name: nameSchema,

    type: z.enum(Object.values(CAD_OBJECT_TYPES)),

    layerId: identifierSchema.default(DEFAULT_LAYER_ID),

    groupId: identifierSchema.nullable().default(null),

    materialId: identifierSchema.nullable().default(null),

    gemstoneId: identifierSchema.nullable().default(null),

    settingId: identifierSchema.nullable().default(null),

    visible: z.boolean().default(true),

    locked: z.boolean().default(false),

    transform: transformSchema,

    geometry: geometryMetadataSchema.default({}),

    metadata: z.record(z.unknown()).default({}),

    createdAt: timestampSchema,

    updatedAt: timestampSchema,
  })
  .strict();

export const workspaceFeatureSchema = z
  .object({
    id: identifierSchema,

    name: nameSchema,

    type: z.string().trim().min(1).max(100),

    schemaVersion: z.number().int().positive().default(FEATURE_SCHEMA_VERSION),

    dependencyIds: z.array(identifierSchema).default([]),

    inputObjectIds: z.array(identifierSchema).default([]),

    outputObjectIds: z.array(identifierSchema).default([]),

    parameters: z.record(z.unknown()).default({}),

    status: z.enum(Object.values(FEATURE_STATUS)).default(FEATURE_STATUS.PENDING),

    suppressed: z.boolean().default(false),

    createdAt: timestampSchema,

    updatedAt: timestampSchema,
  })
  .strict();

export const workspaceLayerSchema = z
  .object({
    id: identifierSchema,

    name: nameSchema,

    color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default('#94A3B8'),

    visible: z.boolean().default(true),

    locked: z.boolean().default(false),

    order: z.number().int().nonnegative().default(0),

    createdAt: timestampSchema,

    updatedAt: timestampSchema,
  })
  .strict();

export const workspaceGroupSchema = z
  .object({
    id: identifierSchema,

    name: nameSchema,

    visible: z.boolean().default(true),

    locked: z.boolean().default(false),

    createdAt: timestampSchema,

    updatedAt: timestampSchema,
  })
  .strict();

export const workspaceRevisionSchema = z
  .object({
    id: identifierSchema.nullable().default(null),

    number: z.number().int().positive().default(1),

    status: z.enum(Object.values(REVISION_STATUS)).default(REVISION_STATUS.DRAFT),

    checksum: z
      .string()
      .regex(/^[a-fA-F0-9]{64}$/)
      .nullable()
      .default(null),

    serverVersion: z.number().int().nonnegative().default(0),

    parentRevisionId: identifierSchema.nullable().default(null),

    savedAt: timestampSchema.nullable().default(null),
  })
  .strict();

export const workspaceProjectSchema = z
  .object({
    id: identifierSchema,

    name: nameSchema,

    ownerId: identifierSchema.nullable().default(null),

    organizationId: identifierSchema.nullable().default(null),

    status: z.enum(Object.values(PROJECT_STATUS)).default(PROJECT_STATUS.DRAFT),

    category: z
      .enum(['ring', 'earring', 'pendant', 'necklace', 'bracelet', 'bangle'])
      .default('ring'),

    unit: z.literal('mm').default('mm'),

    description: z.string().max(5000).default(''),
  })
  .strict();

/* =========================================================
   PREFERENCE SCHEMAS
========================================================= */

export const cameraPreferencesSchema = z
  .object({
    type: z.enum(Object.values(CAMERA_TYPES)),

    position: vector3Schema,

    target: vector3Schema,

    up: z.tuple([z.literal(0), z.literal(0), z.literal(1)]),

    zoom: finiteNumberSchema.positive(),

    fov: finiteNumberSchema.min(1).max(179),

    near: finiteNumberSchema.positive(),

    far: finiteNumberSchema.positive(),

    orthographicScale: finiteNumberSchema.positive(),

    enableDamping: z.boolean(),

    dampingFactor: finiteNumberSchema.min(0).max(1),

    enablePan: z.boolean(),

    enableRotate: z.boolean(),

    enableZoom: z.boolean(),
  })
  .strict()
  .superRefine((camera, context) => {
    if (camera.far <= camera.near) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['far'],
        message: 'Far clipping plane must exceed near plane.',
      });
    }

    if (camera.position.every((value, index) => value === camera.target[index])) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['position'],
        message: 'Camera position cannot equal its target.',
      });
    }
  });

export const gridPreferencesSchema = z
  .object({
    visible: z.boolean(),

    sizeMm: finiteNumberSchema.positive().max(10000),

    divisions: z.number().int().positive().max(1000),

    majorIntervalMm: finiteNumberSchema.positive(),

    plane: z.enum(['XY', 'XZ', 'YZ']),

    showAxes: z.boolean(),

    showOrigin: z.boolean(),

    showViewCube: z.boolean(),

    opacity: finiteNumberSchema.min(0).max(1),
  })
  .strict();

export const snappingPreferencesSchema = z
  .object({
    enabled: z.boolean(),

    gridEnabled: z.boolean(),

    objectEnabled: z.boolean(),

    angleEnabled: z.boolean(),

    activeModes: z.array(z.enum(Object.values(SNAP_MODES))),

    positionIncrementMm: finiteNumberSchema.positive(),

    rotationIncrementDeg: finiteNumberSchema.positive().max(360),

    scaleIncrement: finiteNumberSchema.positive(),

    positionMm: finiteNumberSchema.positive().optional(),

    rotationDeg: finiteNumberSchema.positive().max(360).optional(),

    rotationRad: finiteNumberSchema.positive().optional(),

    scale: finiteNumberSchema.positive().optional(),

    tolerancePx: finiteNumberSchema.positive().max(100),
  })
  .strict();

export const workspacePreferencesSchema = z
  .object({
    schemaVersion: z.literal(WORKSPACE_SCHEMA_VERSION),

    activeTool: z.enum(Object.values(WORKSPACE_TOOLS)),

    coordinateSystem: z.enum(Object.values(COORDINATE_SYSTEMS)),

    viewportMode: z.enum(Object.values(VIEWPORT_MODES)),

    transformMode: z.enum(Object.values(TRANSFORM_MODES)),

    displayLengthUnit: z.enum(['mm', 'cm', 'in']),

    displayAngleUnit: z.enum(['deg', 'rad']),

    camera: cameraPreferencesSchema,

    grid: gridPreferencesSchema,

    snapping: snappingPreferencesSchema,

    layout: z
      .object({
        leftPanelWidth: z.number().min(48).max(800),

        rightPanelWidth: z.number().min(48).max(800),

        bottomPanelHeight: z.number().min(32).max(800),

        leftPanelCollapsed: z.boolean(),

        rightPanelCollapsed: z.boolean(),

        bottomPanelCollapsed: z.boolean(),
      })
      .strict(),

    panelVisibility: z
      .object({
        toolbar: z.boolean(),
        objectExplorer: z.boolean(),
        propertiesPanel: z.boolean(),
        featureTree: z.boolean(),
        layerPanel: z.boolean(),
        statusBar: z.boolean(),
        viewCube: z.boolean(),
        commandHistory: z.boolean(),
      })
      .strict(),
  })
  .strict();

/* =========================================================
   DEFAULT FACTORIES
========================================================= */

export function createDefaultTransform() {
  return {
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    rotationOrder: 'XYZ',
  };
}

export function createDefaultGeometryMetadata() {
  return geometryMetadataSchema.parse({});
}

export function createDefaultCameraPreferences() {
  return cameraPreferencesSchema.parse({
    type: appConfig.camera.type,

    position: [...appConfig.camera.position],

    target: [...appConfig.camera.target],

    up: [0, 0, 1],

    zoom: DEFAULT_CAMERA_PREFERENCES.zoom ?? 1,

    fov: appConfig.camera.perspective.fov,

    near: appConfig.camera.perspective.near,

    far: appConfig.camera.perspective.far,

    orthographicScale: appConfig.camera.orthographic.initialViewHeightMm,

    enableDamping: appConfig.camera.controls.enableDamping,

    dampingFactor: appConfig.camera.controls.dampingFactor,

    enablePan: appConfig.camera.controls.enablePan,

    enableRotate: appConfig.camera.controls.enableRotate,

    enableZoom: appConfig.camera.controls.enableZoom,
  });
}

export function createDefaultGridPreferences() {
  return gridPreferencesSchema.parse({
    visible: appConfig.grid.visible,

    sizeMm: appConfig.grid.sizeMm,

    divisions: appConfig.grid.divisions,

    majorIntervalMm: appConfig.grid.majorIntervalMm,

    plane: 'XY',

    showAxes: appConfig.grid.showAxes,

    showOrigin: appConfig.grid.showOrigin,

    showViewCube: appConfig.grid.showViewCube,

    opacity: DEFAULT_GRID_PREFERENCES.opacity ?? 0.65,
  });
}

export function createDefaultSnappingPreferences() {
  return snappingPreferencesSchema.parse({
    enabled: DEFAULT_SNAPPING_PREFERENCES.enabled ?? true,

    gridEnabled: appConfig.grid.snapping.gridEnabled,

    objectEnabled: appConfig.grid.snapping.objectEnabled,

    angleEnabled: appConfig.grid.snapping.angleEnabled,

    activeModes: [SNAP_MODES.GRID, SNAP_MODES.ENDPOINT, SNAP_MODES.MIDPOINT, SNAP_MODES.CENTER],

    positionIncrementMm: appConfig.grid.snapping.positionMm,

    rotationIncrementDeg: appConfig.grid.snapping.rotationDeg,

    scaleIncrement: appConfig.grid.snapping.scale,

    positionMm: appConfig.grid.snapping.positionMm,

    rotationDeg: appConfig.grid.snapping.rotationDeg,

    rotationRad: (appConfig.grid.snapping.rotationDeg * Math.PI) / 180,

    scale: appConfig.grid.snapping.scale,

    tolerancePx: appConfig.grid.snapping.tolerancePx,
  });
}

export function createDefaultWorkspacePreferences() {
  return workspacePreferencesSchema.parse({
    schemaVersion: WORKSPACE_SCHEMA_VERSION,

    activeTool: WORKSPACE_TOOLS.SELECT,

    coordinateSystem: COORDINATE_SYSTEMS.WORLD,

    viewportMode: VIEWPORT_MODES.SHADED,

    transformMode: TRANSFORM_MODES.TRANSLATE,

    displayLengthUnit: appConfig.measurement.display.length,

    displayAngleUnit: appConfig.measurement.display.angle,

    camera: createDefaultCameraPreferences(),

    grid: createDefaultGridPreferences(),

    snapping: createDefaultSnappingPreferences(),

    layout: {
      ...DEFAULT_WORKSPACE_PREFERENCES.layout,
    },

    panelVisibility: {
      ...DEFAULT_WORKSPACE_PREFERENCES.panelVisibility,
    },
  });
}

export function createDefaultLayer() {
  return workspaceLayerSchema.parse({
    id: DEFAULT_LAYER_ID,

    name: 'Default',

    color: '#94A3B8',

    visible: true,

    locked: false,

    order: 0,

    createdAt: now(),

    updatedAt: now(),
  });
}

export function createCadObject(input = {}) {
  assertJsonSafe(input);

  const timestamp = now();

  return parseSchema(
    workspaceObjectSchema,
    {
      id: input.id === undefined ? createId('object') : input.id,

      name: input.name ?? 'CAD Object',

      type: input.type ?? CAD_OBJECT_TYPES.SOLID,

      layerId: input.layerId ?? DEFAULT_LAYER_ID,

      groupId: input.groupId ?? null,

      materialId: input.materialId ?? null,

      gemstoneId: input.gemstoneId ?? null,

      settingId: input.settingId ?? null,

      visible: input.visible ?? true,

      locked: input.locked ?? false,

      transform: {
        ...createDefaultTransform(),
        ...input.transform,
      },

      geometry: {
        ...createDefaultGeometryMetadata(),
        ...input.geometry,
      },

      metadata:
        input.metadata ??
        (input.parameters ? { parameters: input.parameters } : {}),

      createdAt: timestamp,

      updatedAt: timestamp,
    },
    WORKSPACE_ERROR_CODES.INVALID_OBJECT,
  );
}

export function createCadFeature(input = {}) {
  assertJsonSafe(input);

  const timestamp = now();

  return parseSchema(
    workspaceFeatureSchema,
    {
      id: input.id ?? createId('feature'),

      name: input.name ?? 'CAD Feature',

      type: input.type,

      schemaVersion: FEATURE_SCHEMA_VERSION,

      dependencyIds: unique(input.dependencyIds ?? []),

      inputObjectIds: unique(input.inputObjectIds ?? []),

      outputObjectIds: unique(input.outputObjectIds ?? []),

      parameters: input.parameters ?? {},

      status: FEATURE_STATUS.PENDING,

      suppressed: input.suppressed ?? false,

      createdAt: timestamp,

      updatedAt: timestamp,
    },
    WORKSPACE_ERROR_CODES.INVALID_FEATURE,
  );
}

/* =========================================================
   DOCUMENT STRUCTURE
========================================================= */

export function createEmptyWorkspaceDocument() {
  const defaultLayer = createDefaultLayer();

  return {
    objects: {
      byId: {},
      ids: [],
    },

    features: {
      byId: {},
      ids: [],
    },

    layers: {
      byId: {
        [DEFAULT_LAYER_ID]: defaultLayer,
      },

      ids: [DEFAULT_LAYER_ID],
    },

    groups: {
      byId: {},
      ids: [],
    },
  };
}

export const workspaceDocumentSchema = z
  .object({
    objects: z.array(workspaceObjectSchema).max(WORKSPACE_LIMITS.MAX_OBJECTS),

    features: z.array(workspaceFeatureSchema).max(WORKSPACE_LIMITS.MAX_FEATURES),

    layers: z.array(workspaceLayerSchema).max(WORKSPACE_LIMITS.MAX_LAYERS),

    groups: z.array(workspaceGroupSchema).max(WORKSPACE_LIMITS.MAX_GROUPS),
  })
  .strict();

function denormalizeCollection(collection) {
  return collection.ids.map((id) => collection.byId[id]);
}

export function serializeWorkspaceDocument(document) {
  return clone({
    objects: denormalizeCollection(document.objects),

    features: denormalizeCollection(document.features),

    layers: denormalizeCollection(document.layers),

    groups: denormalizeCollection(document.groups),
  });
}

export function normalizeWorkspaceDocument(input) {
  assertJsonSafe(input);

  assert(
    getByteLength(input) <= WORKSPACE_LIMITS.MAX_DOCUMENT_BYTES,
    WORKSPACE_ERROR_CODES.LIMIT_EXCEEDED,
    'Workspace document exceeds its storage limit.',
  );

  const document = parseSchema(
    workspaceDocumentSchema,
    input,
    WORKSPACE_ERROR_CODES.INVALID_SNAPSHOT,
  );

  const normalized = {
    objects: normalizeRecord(document.objects, WORKSPACE_LIMITS.MAX_OBJECTS),

    features: normalizeRecord(document.features, WORKSPACE_LIMITS.MAX_FEATURES),

    layers: normalizeRecord(document.layers, WORKSPACE_LIMITS.MAX_LAYERS),

    groups: normalizeRecord(document.groups, WORKSPACE_LIMITS.MAX_GROUPS),
  };

  validateWorkspaceDocument(normalized);

  return normalized;
}

/* =========================================================
   FEATURE GRAPH VALIDATION
========================================================= */

export function getFeatureTopologicalOrder(features) {
  const inDegree = new Map();

  const dependents = new Map();

  features.ids.forEach((id) => {
    inDegree.set(id, 0);
    dependents.set(id, []);
  });

  features.ids.forEach((id) => {
    const feature = features.byId[id];

    unique(feature.dependencyIds).forEach((dependencyId) => {
      assert(
        dependencyId !== id && inDegree.has(dependencyId),
        WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
        `Invalid dependency: ${dependencyId}`,
      );

      inDegree.set(id, inDegree.get(id) + 1);

      dependents.get(dependencyId).push(id);
    });
  });

  const queue = features.ids.filter((id) => inDegree.get(id) === 0);

  const result = [];

  let cursor = 0;

  while (cursor < queue.length) {
    const id = queue[cursor];

    cursor += 1;

    result.push(id);

    dependents.get(id).forEach((dependentId) => {
      const nextDegree = inDegree.get(dependentId) - 1;

      inDegree.set(dependentId, nextDegree);

      if (nextDegree === 0) {
        queue.push(dependentId);
      }
    });
  }

  assert(
    result.length === features.ids.length,
    WORKSPACE_ERROR_CODES.CIRCULAR_DEPENDENCY,
    'The feature graph contains a circular dependency.',
  );

  return result;
}

export function getDependentFeatureIds(features, featureIds, recursive = true) {
  const pending = [...featureIds];

  const visited = new Set(featureIds);

  const result = [];

  let cursor = 0;

  while (cursor < pending.length) {
    const currentId = pending[cursor];

    cursor += 1;

    features.ids.forEach((id) => {
      const feature = features.byId[id];

      if (visited.has(id) || !feature.dependencyIds.includes(currentId)) {
        return;
      }

      visited.add(id);
      result.push(id);

      if (recursive) {
        pending.push(id);
      }
    });
  }

  return result;
}

export function validateFeatureGraph(document) {
  const { features, objects } = document;

  const producerByObject = new Map();

  features.ids.forEach((id) => {
    const feature = features.byId[id];

    assert(
      feature.schemaVersion === FEATURE_SCHEMA_VERSION,
      WORKSPACE_ERROR_CODES.INVALID_FEATURE,
      'Unsupported feature schema version.',
    );

    feature.outputObjectIds.forEach((objectId) => {
      assert(
        hasOwn(objects.byId, objectId),
        WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
        `Missing feature output object: ${objectId}`,
      );

      assert(
        !producerByObject.has(objectId),
        WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
        'An object cannot have multiple producing features.',
      );

      producerByObject.set(objectId, id);
    });
  });

  features.ids.forEach((id) => {
    const feature = features.byId[id];

    feature.inputObjectIds.forEach((objectId) => {
      assert(
        hasOwn(objects.byId, objectId),
        WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
        `Missing feature input object: ${objectId}`,
      );

      const producerId = producerByObject.get(objectId);

      if (producerId) {
        assert(
          producerId !== id && feature.dependencyIds.includes(producerId),
          WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
          'Feature input producer must be an explicit dependency.',
        );
      }
    });
  });

  objects.ids.forEach((id) => {
    const object = objects.byId[id];

    const sourceId = object.geometry.sourceFeatureId;

    const producerId = producerByObject.get(id) ?? null;

    assert(
      sourceId === producerId,
      WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
      'Object source feature does not match the feature graph.',
    );
  });

  return getFeatureTopologicalOrder(features);
}

export function validateWorkspaceDocument(document) {
  const { objects, features, layers, groups } = document;

  assert(
    objects.ids.length <= WORKSPACE_LIMITS.MAX_OBJECTS &&
      features.ids.length <= WORKSPACE_LIMITS.MAX_FEATURES &&
      layers.ids.length <= WORKSPACE_LIMITS.MAX_LAYERS &&
      groups.ids.length <= WORKSPACE_LIMITS.MAX_GROUPS,
    WORKSPACE_ERROR_CODES.LIMIT_EXCEEDED,
    'Workspace entity limits exceeded.',
  );

  assert(
    hasOwn(layers.byId, DEFAULT_LAYER_ID),
    WORKSPACE_ERROR_CODES.INVALID_LAYER,
    'The default layer must exist.',
  );

  objects.ids.forEach((id) => {
    const object = objects.byId[id];

    assert(
      hasOwn(layers.byId, object.layerId),
      WORKSPACE_ERROR_CODES.INVALID_LAYER,
      `Missing object layer: ${object.layerId}`,
    );

    if (object.groupId !== null) {
      assert(
        hasOwn(groups.byId, object.groupId),
        WORKSPACE_ERROR_CODES.INVALID_GROUP,
        `Missing object group: ${object.groupId}`,
      );
    }
  });

  validateFeatureGraph(document);

  return true;
}

/* =========================================================
   PROJECT SCHEMA INTEGRATION
========================================================= */

export function validateExternalProject(
  project,
  schema = projectSchemas.projectSchema ?? projectSchemas.ProjectSchema ?? null,
) {
  assertJsonSafe(project);

  assert(
    schema && typeof schema.safeParse === 'function',
    WORKSPACE_ERROR_CODES.SERVICE_UNAVAILABLE,
    'Register the existing project Zod schema explicitly.',
  );

  return parseSchema(schema, project, WORKSPACE_ERROR_CODES.INVALID_SNAPSHOT);
}

export function getCadConstantIntegration() {
  return {
    tools: cadConstants.CAD_TOOLS ?? cadConstants.CAD_TOOL_TYPES ?? WORKSPACE_TOOLS,

    objectTypes: cadConstants.CAD_OBJECT_TYPES ?? WORKSPACE_OBJECT_TYPES_FALLBACK(),

    transformModes: cadConstants.TRANSFORM_MODES ?? TRANSFORM_MODES,
  };
}

function WORKSPACE_OBJECT_TYPES_FALLBACK() {
  return CAD_OBJECT_TYPES;
}

/* =========================================================
   ACCESS CONTROL
========================================================= */

export function isImmutableRevision(revision) {
  return !revision || ![REVISION_STATUS.DRAFT, REVISION_STATUS.REJECTED].includes(revision.status);
}

export function isImmutableProject(project) {
  return !project || ![PROJECT_STATUS.DRAFT, PROJECT_STATUS.REJECTED].includes(project.status);
}

function assertWorkspaceOpen(state) {
  assert(
    state.project !== null && state.workspaceId !== null,
    WORKSPACE_ERROR_CODES.NOT_OPEN,
    'No CAD workspace is open.',
  );
}

function assertWorkspaceEditable(state) {
  assertWorkspaceOpen(state);

  assert(
    state.access.canEdit === true &&
      !isImmutableProject(state.project) &&
      !isImmutableRevision(state.revision),
    WORKSPACE_ERROR_CODES.READ_ONLY,
    'This workspace is read-only.',
  );
}

export function isObjectEffectivelyVisible(document, objectId) {
  const object = document.objects.byId[objectId];

  if (!object) {
    return false;
  }

  const layer = document.layers.byId[object.layerId];

  const group = object.groupId ? document.groups.byId[object.groupId] : null;

  return object.visible && layer?.visible === true && (!group || group.visible);
}

export function isObjectEffectivelyLocked(document, objectId) {
  const object = document.objects.byId[objectId];

  if (!object) {
    return true;
  }

  const layer = document.layers.byId[object.layerId];

  const group = object.groupId ? document.groups.byId[object.groupId] : null;

  return object.locked || !layer || layer.locked || group?.locked === true;
}

function assertObjectEditable(document, objectId) {
  const object = getEntity(document.objects.byId, objectId, WORKSPACE_ERROR_CODES.OBJECT_NOT_FOUND);

  assert(
    !isObjectEffectivelyLocked(document, objectId),
    WORKSPACE_ERROR_CODES.OBJECT_LOCKED,
    `Object ${object.name} is locked.`,
  );

  return object;
}

function assertLayerEditable(document, layerId) {
  const layer = getEntity(document.layers.byId, layerId, WORKSPACE_ERROR_CODES.INVALID_LAYER);

  assert(!layer.locked, WORKSPACE_ERROR_CODES.OBJECT_LOCKED, `Layer ${layer.name} is locked.`);

  return layer;
}

/* =========================================================
   NORMALIZED ENTITY MUTATIONS
========================================================= */

function insertEntity(collection, entity) {
  assert(
    !hasOwn(collection.byId, entity.id),
    WORKSPACE_ERROR_CODES.INVALID_OBJECT,
    `Entity ${entity.id} already exists.`,
  );

  collection.byId[entity.id] = entity;

  collection.ids.push(entity.id);
}

function removeEntity(collection, id) {
  delete collection.byId[id];

  collection.ids = collection.ids.filter((entityId) => entityId !== id);
}

function markGeometryStale(object) {
  object.geometry = {
    ...createDefaultGeometryMetadata(),

    sourceFeatureId: object.geometry.sourceFeatureId,

    status: GEOMETRY_STATUS.STALE,

    updatedAt: now(),
  };
}

function invalidateFeatureResults(document, featureIds) {
  const affectedIds = unique([
    ...featureIds,

    ...getDependentFeatureIds(document.features, featureIds),
  ]);

  affectedIds.forEach((id) => {
    const feature = document.features.byId[id];

    if (!feature) {
      return;
    }

    feature.status = feature.suppressed ? FEATURE_STATUS.SUPPRESSED : FEATURE_STATUS.STALE;

    feature.outputObjectIds.forEach((objectId) => {
      const object = document.objects.byId[objectId];

      if (object) {
        markGeometryStale(object);
      }
    });
  });
}

function invalidateObjectDependents(document, objectIds) {
  const objectIdSet = new Set(objectIds);

  const featureIds = document.features.ids.filter((id) =>
    document.features.byId[id].inputObjectIds.some((objectId) => objectIdSet.has(objectId)),
  );

  invalidateFeatureResults(document, featureIds);
}

function invalidateAllGeometry(document) {
  document.objects.ids.forEach((id) => {
    markGeometryStale(document.objects.byId[id]);
  });

  document.features.ids.forEach((id) => {
    const feature = document.features.byId[id];

    feature.status = feature.suppressed ? FEATURE_STATUS.SUPPRESSED : FEATURE_STATUS.STALE;
  });
}

function sanitizeSelection(document, selection) {
  const ids = unique(selection.ids).filter((id) => isObjectEffectivelyVisible(document, id));

  return {
    ids,

    primaryId: ids.includes(selection.primaryId) ? selection.primaryId : (ids.at(-1) ?? null),

    hoveredId:
      selection.hoveredId && isObjectEffectivelyVisible(document, selection.hoveredId)
        ? selection.hoveredId
        : null,
  };
}

/* =========================================================
   HISTORY MANAGEMENT
========================================================= */

export function createEmptyHistory() {
  return {
    past: [],
    future: [],
    transaction: null,
  };
}

function createHistoryEntry({ type, label, before, after, beforeToken, afterToken }) {
  return deepFreeze({
    id: createId('command'),

    type,

    label,

    before,

    after,

    beforeToken,

    afterToken,

    createdAt: now(),
  });
}

function limitHistory(entries) {
  const limited = entries.slice(-WORKSPACE_LIMITS.MAX_HISTORY_ENTRIES);

  let totalBytes = 0;

  const retained = [];

  for (let index = limited.length - 1; index >= 0; index -= 1) {
    const entry = limited[index];

    totalBytes += getByteLength(entry);

    if (totalBytes > WORKSPACE_LIMITS.MAX_HISTORY_BYTES) {
      break;
    }

    retained.unshift(entry);
  }

  return retained;
}

/* =========================================================
   AUTOSAVE STATE
========================================================= */

export function createInitialAutosaveState() {
  return {
    enabled: appConfig.autosave.enabled,

    status: appConfig.autosave.enabled ? AUTOSAVE_STATUSES.IDLE : AUTOSAVE_STATUSES.DISABLED,

    activeRequestId: null,

    savingToken: null,

    lastSavedAt: null,

    lastAttemptAt: null,

    retryCount: 0,

    nextRetryAt: null,

    error: null,
  };
}

function createDirtyAutosaveState(autosave) {
  return {
    ...autosave,

    status: autosave.enabled ? AUTOSAVE_STATUSES.DIRTY : AUTOSAVE_STATUSES.DISABLED,

    error: null,
  };
}

/* =========================================================
   RECOVERY SNAPSHOT SCHEMA
========================================================= */

export const workspaceSnapshotSchema = z
  .object({
    schemaVersion: z.literal(WORKSPACE_SCHEMA_VERSION),

    featureSchemaVersion: z.literal(FEATURE_SCHEMA_VERSION),

    workspaceId: identifierSchema,

    project: workspaceProjectSchema,

    revision: workspaceRevisionSchema,

    document: workspaceDocumentSchema,

    preferences: workspacePreferencesSchema,

    contentToken: identifierSchema,

    savedContentToken: identifierSchema.nullable(),

    capturedAt: timestampSchema,
  })
  .strict();

export const recoverySnapshotSchema = z
  .object({
    id: identifierSchema,

    userId: identifierSchema,

    organizationId: identifierSchema.nullable(),

    projectId: identifierSchema,

    revisionId: identifierSchema.nullable(),

    storageKey: z.string().min(1),

    createdAt: timestampSchema,

    expiresAt: timestampSchema,

    snapshot: workspaceSnapshotSchema,
  })
  .strict();

/* =========================================================
   INITIAL WORKSPACE STATE
========================================================= */

export function createInitialWorkspaceState(generation = 0) {
  return {
    schemaVersion: WORKSPACE_SCHEMA_VERSION,

    generation,

    workspaceId: null,

    status: WORKSPACE_STATUS.IDLE,

    project: null,

    revision: null,

    access: {
      userId: null,

      organizationId: null,

      role: ROLES.VIEWER,

      canEdit: false,
    },

    document: deepFreeze(createEmptyWorkspaceDocument()),

    preferences: deepFreeze(createDefaultWorkspacePreferences()),

    selection: {
      ids: [],
      primaryId: null,
      hoveredId: null,
    },

    activeLayerId: DEFAULT_LAYER_ID,

    history: createEmptyHistory(),

    contentToken: null,

    savedContentToken: null,

    documentVersion: 0,

    isDirty: false,

    geometryCacheVersion: 0,

    workerGeneration: 0,

    pendingJobs: {},

    autosave: createInitialAutosaveState(),

    recovery: {
      restored: false,

      checkpointId: null,

      restoredAt: null,
    },

    error: null,

    openedAt: null,

    updatedAt: null,
  };
}

/* =========================================================
   WORKSPACE STORE FACTORY
========================================================= */

function prepareWorkspaceOpenData({
  project,
  revision,
  user,
  document,
  preferences,
  readOnly,
  validateProject,
  projectSchema,
  authorizeEdit,
}) {
  assertJsonSafe(project);

  const validatedProject = validateProject
    ? validateExternalProject(
        project,
        projectSchema ?? projectSchemas.projectSchema ?? projectSchemas.ProjectSchema,
      )
    : project;

  const projectMetadata = parseSchema(
    workspaceProjectSchema,
    {
      id: validatedProject.id,
      name: validatedProject.name,
      ownerId: validatedProject.ownerId ?? null,
      organizationId: validatedProject.organizationId ?? null,
      status: validatedProject.status ?? PROJECT_STATUS.DRAFT,
      category: validatedProject.category ?? appConfig.project.defaultCategory,
      unit: validatedProject.unit ?? 'mm',
      description: validatedProject.description ?? '',
    },
    WORKSPACE_ERROR_CODES.INVALID_SNAPSHOT,
  );

  const revisionMetadata = parseSchema(
    workspaceRevisionSchema,
    revision,
    WORKSPACE_ERROR_CODES.INVALID_REVISION,
  );

  const normalizedDocument = document
    ? normalizeWorkspaceDocument(document)
    : createEmptyWorkspaceDocument();

  const normalizedPreferences = preferences
    ? parseSchema(
        workspacePreferencesSchema,
        preferences,
        WORKSPACE_ERROR_CODES.INVALID_PREFERENCES,
      )
    : createDefaultWorkspacePreferences();

  const canEdit = Boolean(
    !readOnly &&
    user &&
    !isImmutableProject(projectMetadata) &&
    !isImmutableRevision(revisionMetadata) &&
    authorizeEdit({
      user,
      project: validatedProject,
      revision: revisionMetadata,
    }) === true,
  );

  return {
    projectMetadata,
    revisionMetadata,
    normalizedDocument,
    normalizedPreferences,
    canEdit,
  };
}

// The action registry intentionally shares this factory's local services and closures.
// eslint-disable-next-line max-lines-per-function
export function createWorkspaceStore(options = {}) {
  /*
   * Optional integration adapters:
   *
   * authorizeEdit({ user, project, revision })
   * projectSchema
   * onInvalidateGeometry(event)
   * onCancelWorkerJobs(event)
   * onDisposeGeometry(event)
   *
   * Native kernel handles, mesh buffers and worker
   * instances must remain inside external services.
   */

  const {
    authorizeEdit = ({ user, project, revision }) => canEditWorkspace(user, project, revision),

    projectSchema = null,

    onInvalidateGeometry = null,

    onCancelWorkerJobs = null,

    onDisposeGeometry = null,
  } = options;

  function notify(callback, event) {
    if (typeof callback !== 'function') {
      return;
    }

    try {
      const result = callback(event);

      if (result?.catch) {
        result.catch(() => {
          // External service owns asynchronous error reporting.
        });
      }
    } catch {
      // External callback failures must not corrupt the store.
    }
  }

  return create()(
    // Keep related state transitions together in the Zustand state creator.
    // eslint-disable-next-line max-lines-per-function
    subscribeWithSelector((set, get) => {
      /* ---------------------------------------------------
         Internal geometry invalidation
      --------------------------------------------------- */

      function emitInvalidation(reason, previousState) {
        const state = get();

        const event = {
          reason,

          workspaceId: previousState.workspaceId,

          generation: previousState.generation,

          previousDocumentVersion: previousState.documentVersion,

          documentVersion: state.documentVersion,

          cacheVersion: state.geometryCacheVersion,

          cancelledJobIds: Object.keys(previousState.pendingJobs),
        };

        notify(onCancelWorkerJobs, event);

        notify(onInvalidateGeometry, event);
      }

      /* ---------------------------------------------------
         Internal document command
      --------------------------------------------------- */

      function commitDocument(type, label, mutate) {
        const state = get();

        assertWorkspaceEditable(state);

        const nextDocument = clone(state.document);

        const result = mutate(nextDocument);

        assertJsonSafe(nextDocument);

        validateWorkspaceDocument(nextDocument);

        assert(
          getByteLength(nextDocument) <= WORKSPACE_LIMITS.MAX_DOCUMENT_BYTES,
          WORKSPACE_ERROR_CODES.LIMIT_EXCEEDED,
          'Workspace document is too large.',
        );

        if (JSON.stringify(nextDocument) === JSON.stringify(state.document)) {
          return result;
        }

        const nextToken = createId('content');

        const frozenDocument = deepFreeze(nextDocument);

        const transaction = state.history.transaction;

        let history = state.history;

        if (!transaction) {
          history = {
            past: WORKSPACE_CONFIG.historyEnabled
              ? limitHistory([
                  ...state.history.past,

                  createHistoryEntry({
                    type,

                    label,

                    before: state.document,

                    after: frozenDocument,

                    beforeToken: state.contentToken,

                    afterToken: nextToken,
                  }),
                ])
              : [],

            future: [],

            transaction: null,
          };
        }

        set({
          document: frozenDocument,

          history,

          contentToken: nextToken,

          documentVersion: state.documentVersion + 1,

          geometryCacheVersion: state.geometryCacheVersion + 1,

          pendingJobs: {},

          selection: sanitizeSelection(nextDocument, state.selection),

          activeLayerId: hasOwn(nextDocument.layers.byId, state.activeLayerId)
            ? state.activeLayerId
            : DEFAULT_LAYER_ID,

          isDirty: nextToken !== state.savedContentToken,

          autosave: createDirtyAutosaveState(state.autosave),

          updatedAt: now(),
        });

        emitInvalidation(type, state);

        return result;
      }

      /* ---------------------------------------------------
         Restore historical document
      --------------------------------------------------- */

      function restoreHistoryDocument(document, token, history, reason) {
        const state = get();

        const nextDocument = clone(document);

        invalidateAllGeometry(nextDocument);

        validateWorkspaceDocument(nextDocument);

        set({
          document: deepFreeze(nextDocument),

          history,

          contentToken: token,

          documentVersion: state.documentVersion + 1,

          geometryCacheVersion: state.geometryCacheVersion + 1,

          pendingJobs: {},

          selection: sanitizeSelection(nextDocument, state.selection),

          activeLayerId: hasOwn(nextDocument.layers.byId, state.activeLayerId)
            ? state.activeLayerId
            : DEFAULT_LAYER_ID,

          isDirty: token !== state.savedContentToken,

          autosave: createDirtyAutosaveState(state.autosave),

          updatedAt: now(),
        });

        emitInvalidation(reason, state);
      }

      /* ---------------------------------------------------
         Preference update helper
      --------------------------------------------------- */

      function updatePreferences(patch) {
        assertJsonSafe(patch);

        const state = get();

        const preferences = parseSchema(
          workspacePreferencesSchema,
          {
            ...state.preferences,
            ...patch,
          },
          WORKSPACE_ERROR_CODES.INVALID_PREFERENCES,
        );

        set({
          preferences: deepFreeze(preferences),
        });

        return preferences;
      }

      /* ---------------------------------------------------
         Store state and public actions
      --------------------------------------------------- */

      return {
        ...createInitialWorkspaceState(),

        /* ================================================
           WORKSPACE LIFECYCLE
        ================================================ */

        openWorkspace({
          project,

          revision = {},

          user = null,

          workspaceId = createId('workspace'),

          document = null,

          preferences = null,

          readOnly = false,

          force = false,

          validateProject = true,
        }) {
          const previousState = get();

          assert(
            force ||
              (!previousState.isDirty &&
                !previousState.history.transaction &&
                !previousState.autosave.activeRequestId),
            WORKSPACE_ERROR_CODES.UNSAVED_CHANGES,
            'Save or discard the current workspace first.',
          );

          assertSafeId(workspaceId);

          const {
            projectMetadata,
            revisionMetadata,
            normalizedDocument,
            normalizedPreferences,
            canEdit,
          } = prepareWorkspaceOpenData({
            project,
            revision,
            user,
            document,
            preferences,
            readOnly,
            validateProject,
            projectSchema,
            authorizeEdit,
          });

          const contentToken = createId('content');

          const generation = previousState.generation + 1;

          set({
            ...createInitialWorkspaceState(generation),

            workspaceId,

            status: canEdit ? WORKSPACE_STATUS.READY : WORKSPACE_STATUS.READ_ONLY,

            project: deepFreeze(projectMetadata),

            revision: deepFreeze(revisionMetadata),

            access: {
              userId: user?.id ?? null,

              organizationId: projectMetadata.organizationId,

              role: user?.role ?? ROLES.VIEWER,

              canEdit,
            },

            document: deepFreeze(normalizedDocument),

            preferences: deepFreeze(normalizedPreferences),

            contentToken,

            savedContentToken: contentToken,

            openedAt: now(),

            updatedAt: now(),
          });

          emitInvalidation('workspace-opened', previousState);

          notify(onDisposeGeometry, {
            workspaceId: previousState.workspaceId,
            generation: previousState.generation,
          });

          return workspaceId;
        },

        closeWorkspace() {
          get().resetWorkspace();

          return true;
        },

        resetWorkspace() {
          const previousState = get();

          set(createInitialWorkspaceState(previousState.generation + 1));

          emitInvalidation('workspace-reset', previousState);

          notify(onDisposeGeometry, {
            workspaceId: previousState.workspaceId,

            generation: previousState.generation,
          });
        },

        revokeWorkspaceAccess() {
          const state = get();

          if (!state.workspaceId) {
            return;
          }

          get().resetWorkspace();
        },

        setReadOnly() {
          const state = get();

          assertWorkspaceOpen(state);

          if (state.history.transaction) {
            get().rollbackTransaction();
          }

          const current = get();

          set({
            status: WORKSPACE_STATUS.READ_ONLY,

            access: {
              ...current.access,
              canEdit: false,
            },

            pendingJobs: {},

            documentVersion: current.documentVersion + 1,

            autosave: {
              ...current.autosave,

              enabled: false,

              status: AUTOSAVE_STATUSES.DISABLED,

              activeRequestId: null,

              savingToken: null,
            },
          });

          emitInvalidation('workspace-read-only', current);
        },

        markDirty() {
          set({ isDirty: true });
          return true;
        },

        markSaved({ modelVersion = null } = {}) {
          const state = get();

          if (modelVersion !== null && modelVersion !== state.documentVersion) {
            return false;
          }

          set({
            isDirty: false,
            savedContentToken: state.contentToken,
          });

          return true;
        },

        setWorkerGeneration(workerGeneration) {
          if (!Number.isSafeInteger(workerGeneration) || workerGeneration < 0) {
            return false;
          }

          if (workerGeneration < get().workerGeneration) {
            return false;
          }

          set({ workerGeneration });
          return true;
        },

        /* ================================================
           CAD OBJECT MANAGEMENT
        ================================================ */

        addObject(input = {}) {
          assert(
            input !== null &&
              typeof input === 'object' &&
              !Array.isArray(input) &&
              Object.keys(input).length > 0,
            WORKSPACE_ERROR_CODES.INVALID_OBJECT,
            'A valid CAD object is required.',
          );

          return commitDocument(
            COMMAND_TYPES.CREATE_OBJECT,

            'Create CAD object',

            (document) => {
              const object = createCadObject({
                ...input,

                layerId: input.layerId ?? get().activeLayerId,
              });

              assertLayerEditable(document, object.layerId);

              insertEntity(document.objects, object);

              return object.id;
            },
          );
        },

        addObjects(inputs) {
          assert(
            Array.isArray(inputs) && inputs.length > 0,
            WORKSPACE_ERROR_CODES.INVALID_OBJECT,
            'A non-empty object array is required.',
          );

          return commitDocument(
            COMMAND_TYPES.CREATE_OBJECT,

            'Create CAD objects',

            (document) =>
              inputs.map((input) => {
                const object = createCadObject({
                  ...input,

                  layerId: input.layerId ?? get().activeLayerId,
                });

                assertLayerEditable(document, object.layerId);

                insertEntity(document.objects, object);

                return object.id;
              }),
          );
        },

        updateObject(objectId, patch) {
          assertJsonSafe(patch);

          const allowedFields = [
            'name',
            'materialId',
            'gemstoneId',
            'settingId',
            'metadata',
            'visible',
            'locked',
          ];

          assert(
            Object.keys(patch).every((key) => allowedFields.includes(key)),
            WORKSPACE_ERROR_CODES.INVALID_OBJECT,
            'Use dedicated actions for structural object changes.',
          );

          return commitDocument(
            COMMAND_TYPES.UPDATE_OBJECT,

            'Update CAD object',

            (document) => {
              const object = assertObjectEditable(document, objectId);

              const updated = parseSchema(
                workspaceObjectSchema,
                {
                  ...object,
                  ...patch,
                  updatedAt: now(),
                },
                WORKSPACE_ERROR_CODES.INVALID_OBJECT,
              );

              document.objects.byId[objectId] = updated;

              if ('metadata' in patch || 'gemstoneId' in patch || 'settingId' in patch) {
                markGeometryStale(updated);

                if (updated.geometry.sourceFeatureId) {
                  invalidateFeatureResults(document, [updated.geometry.sourceFeatureId]);
                }

                invalidateObjectDependents(document, [objectId]);
              }

              return objectId;
            },
          );
        },

        renameObject(objectId, name) {
          return get().updateObject(objectId, {
            name,
          });
        },

        deleteObjects(objectIds) {
          const ids = unique(objectIds);

          return commitDocument(
            COMMAND_TYPES.DELETE_OBJECT,

            'Delete CAD objects',

            (document) => {
              ids.forEach((id) => {
                assertObjectEditable(document, id);

                const referenced = document.features.ids.some((featureId) => {
                  const feature = document.features.byId[featureId];

                  return (
                    feature.inputObjectIds.includes(id) || feature.outputObjectIds.includes(id)
                  );
                });

                assert(
                  !referenced,
                  WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
                  'Remove dependent features before deleting this object.',
                );
              });

              ids.forEach((id) => {
                removeEntity(document.objects, id);
              });

              return ids;
            },
          );
        },

        deleteObject(objectId) {
          return get().deleteObjects([objectId]);
        },

        deleteSelectedObjects() {
          return get().deleteObjects(get().selection.ids);
        },

        duplicateObject(objectId, { name = null, offset = [1, 1, 0] } = {}) {
          const validatedOffset = vector3Schema.parse(offset);

          return commitDocument(
            COMMAND_TYPES.DUPLICATE_OBJECT,

            'Duplicate CAD object',

            (document) => {
              const original = assertObjectEditable(document, objectId);

              assert(
                original.geometry.sourceFeatureId === null,
                WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
                'Parametric duplication requires a duplicate feature.',
              );

              const duplicated = createCadObject({
                ...clone(original),

                id: createId('object'),

                name: name ?? `${original.name} Copy`,

                groupId: null,

                transform: {
                  ...original.transform,

                  position: original.transform.position.map(
                    (value, index) => value + validatedOffset[index],
                  ),
                },

                geometry: {
                  ...createDefaultGeometryMetadata(),

                  status: GEOMETRY_STATUS.STALE,
                },
              });

              insertEntity(document.objects, duplicated);

              return duplicated.id;
            },
          );
        },

        /* ================================================
           OBJECT SELECTION
        ================================================ */

        selectObject(objectId, { additive = false, toggle = false } = {}) {
          const state = get();

          assertWorkspaceOpen(state);

          assert(
            isObjectEffectivelyVisible(state.document, objectId),
            WORKSPACE_ERROR_CODES.INVALID_OBJECT,
            'Hidden or missing objects cannot be selected.',
          );

          const multiSelection = appConfig.workspace.selection.multiSelection;

          let ids = [...state.selection.ids];

          if (toggle && multiSelection && ids.includes(objectId)) {
            ids = ids.filter((id) => id !== objectId);
          } else if (multiSelection && (additive || toggle)) {
            ids = unique([...ids, objectId]);
          } else {
            ids = [objectId];
          }

          set({
            selection: {
              ...state.selection,

              ids,

              primaryId: ids.includes(objectId) ? objectId : (ids.at(-1) ?? null),
            },
          });
        },

        selectObjects(objectIds, { additive = false } = {}) {
          const state = get();

          assertWorkspaceOpen(state);

          let ids = unique(additive ? [...state.selection.ids, ...objectIds] : objectIds).filter(
            (id) => isObjectEffectivelyVisible(state.document, id),
          );

          if (!appConfig.workspace.selection.multiSelection) {
            ids = ids.slice(-1);
          }

          assert(
            ids.length <= WORKSPACE_LIMITS.MAX_SELECTION,
            WORKSPACE_ERROR_CODES.LIMIT_EXCEEDED,
            'Selection limit exceeded.',
          );

          set({
            selection: {
              ...state.selection,

              ids,

              primaryId: ids.at(-1) ?? null,
            },
          });
        },

        selectAllObjects() {
          get().selectObjects(get().document.objects.ids);
        },

        deselectObject(objectId) {
          const state = get();

          const ids = state.selection.ids.filter((id) => id !== objectId);

          set({
            selection: {
              ...state.selection,

              ids,

              primaryId: ids.includes(state.selection.primaryId)
                ? state.selection.primaryId
                : (ids.at(-1) ?? null),
            },
          });
        },

        clearSelection() {
          set({
            selection: {
              ids: [],
              primaryId: null,
              hoveredId: null,
            },
          });
        },

        invertSelection() {
          const state = get();

          const selected = new Set(state.selection.ids);

          get().selectObjects(state.document.objects.ids.filter((id) => !selected.has(id)));
        },

        setHoveredObject(objectId = null) {
          const state = get();

          set({
            selection: {
              ...state.selection,

              hoveredId:
                objectId && isObjectEffectivelyVisible(state.document, objectId) ? objectId : null,
            },
          });
        },

        /* ================================================
           TRANSFORMATION MANAGEMENT

           Positions: millimetres.
           Rotations: radians.
           Scale: positive dimensionless factors.

           Local/world gizmo matrix calculations belong
           to the transformation engine.
        ================================================ */

        setObjectTransform(objectId, transform) {
          return get().setObjectTransforms([
            {
              objectId,
              transform,
            },
          ]);
        },

        setObjectTransforms(updates) {
          assert(
            Array.isArray(updates),
            WORKSPACE_ERROR_CODES.INVALID_TRANSFORM,
            'Transform updates must be an array.',
          );

          return commitDocument(
            COMMAND_TYPES.TRANSFORM_OBJECT,

            'Transform CAD objects',

            (document) => {
              const ids = [];

              updates.forEach(({ objectId, transform }) => {
                assertJsonSafe(transform);

                const object = assertObjectEditable(document, objectId);

                object.transform = parseSchema(
                  transformSchema,
                  {
                    ...object.transform,
                    ...transform,
                  },
                  WORKSPACE_ERROR_CODES.INVALID_TRANSFORM,
                );

                object.updatedAt = now();

                markGeometryStale(object);

                ids.push(objectId);
              });

              invalidateObjectDependents(document, ids);

              return unique(ids);
            },
          );
        },

        translateObjects(objectIds, delta, { unit = 'mm', snap = false } = {}) {
          const state = get();

          const vector = vector3Schema
            .parse(delta)
            .map((value) => convertLength(value, unit, 'mm'));

          const snapping = state.preferences.snapping;

          const updates = unique(objectIds).map((objectId) => {
            const object = assertObjectEditable(state.document, objectId);

            const position = object.transform.position.map((value, index) => {
              const nextValue = value + vector[index];

              return snap && snapping.enabled && snapping.gridEnabled
                ? snapToIncrement(nextValue, snapping.positionIncrementMm)
                : nextValue;
            });

            return {
              objectId,

              transform: {
                position,
              },
            };
          });

          return get().setObjectTransforms(updates);
        },

        moveSelectedObjects(delta, moveOptions) {
          return get().translateObjects(get().selection.ids, delta, moveOptions);
        },

        setObjectRotation(objectId, rotation, { unit = 'rad', snap = false } = {}) {
          const snapping = get().preferences.snapping;

          const increment = convertAngle(snapping.rotationIncrementDeg, 'deg', 'rad');

          const radians = vector3Schema.parse(rotation).map((value) => {
            const converted = convertAngle(value, unit, 'rad');

            return snap && snapping.enabled && snapping.angleEnabled
              ? snapToIncrement(converted, increment)
              : converted;
          });

          return get().setObjectTransform(objectId, {
            rotation: radians,
          });
        },

        scaleObjects(objectIds, factors, { snap = false } = {}) {
          const state = get();

          const scaleFactors =
            typeof factors === 'number'
              ? [factors, factors, factors]
              : vector3Schema.parse(factors);

          const snapping = state.preferences.snapping;

          const updates = unique(objectIds).map((objectId) => {
            const object = assertObjectEditable(state.document, objectId);

            const scale = object.transform.scale.map((value, index) => {
              const result = value * scaleFactors[index];

              return snap && snapping.enabled
                ? snapToIncrement(result, snapping.scaleIncrement)
                : result;
            });

            return {
              objectId,

              transform: {
                scale,
              },
            };
          });

          return get().setObjectTransforms(updates);
        },

        resetObjectTransform(objectId) {
          return get().setObjectTransform(objectId, createDefaultTransform());
        },

        /* ================================================
           PARAMETRIC FEATURE GRAPH
        ================================================ */

        addFeature(input, outputObjects = []) {
          return commitDocument(
            COMMAND_TYPES.CREATE_FEATURE,

            'Create parametric feature',

            (document) => {
              const feature = createCadFeature(input);

              const outputIds = [];

              outputObjects.forEach((output) => {
                const object = createCadObject({
                  ...output,

                  layerId: output.layerId ?? get().activeLayerId,

                  geometry: {
                    ...createDefaultGeometryMetadata(),

                    sourceFeatureId: feature.id,
                  },
                });

                assertLayerEditable(document, object.layerId);

                insertEntity(document.objects, object);

                outputIds.push(object.id);
              });

              feature.outputObjectIds = unique([...feature.outputObjectIds, ...outputIds]);

              feature.outputObjectIds.forEach((objectId) => {
                const object = assertObjectEditable(document, objectId);

                assert(
                  object.geometry.sourceFeatureId === null ||
                    object.geometry.sourceFeatureId === feature.id,
                  WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
                  'The output object already has a producing feature.',
                );

                object.geometry.sourceFeatureId = feature.id;

                markGeometryStale(object);
              });

              feature.inputObjectIds.forEach((objectId) => {
                getEntity(document.objects.byId, objectId, WORKSPACE_ERROR_CODES.OBJECT_NOT_FOUND);
              });

              insertEntity(document.features, feature);

              validateFeatureGraph(document);

              return feature.id;
            },
          );
        },

        updateFeature(featureId, patch) {
          assertJsonSafe(patch);

          const allowedFields = ['name', 'parameters', 'dependencyIds', 'inputObjectIds'];

          assert(
            Object.keys(patch).every((key) => allowedFields.includes(key)),
            WORKSPACE_ERROR_CODES.INVALID_FEATURE,
            'Invalid feature update fields.',
          );

          return commitDocument(
            COMMAND_TYPES.UPDATE_FEATURE,

            'Update parametric feature',

            (document) => {
              const feature = getEntity(
                document.features.byId,
                featureId,
                WORKSPACE_ERROR_CODES.FEATURE_NOT_FOUND,
              );

              const affected = [
                featureId,

                ...getDependentFeatureIds(document.features, [featureId]),
              ];

              affected.forEach((id) => {
                document.features.byId[id].outputObjectIds.forEach((objectId) => {
                  assertObjectEditable(document, objectId);
                });
              });

              document.features.byId[featureId] = parseSchema(
                workspaceFeatureSchema,
                {
                  ...feature,
                  ...patch,

                  updatedAt: now(),

                  status: FEATURE_STATUS.STALE,
                },
                WORKSPACE_ERROR_CODES.INVALID_FEATURE,
              );

              validateFeatureGraph(document);

              invalidateFeatureResults(document, [featureId]);

              return featureId;
            },
          );
        },

        updateFeatureParameters(featureId, parameters, { merge = true } = {}) {
          const feature = getEntity(
            get().document.features.byId,
            featureId,
            WORKSPACE_ERROR_CODES.FEATURE_NOT_FOUND,
          );

          return get().updateFeature(featureId, {
            parameters: merge
              ? {
                  ...feature.parameters,
                  ...parameters,
                }
              : parameters,
          });
        },

        suppressFeature(featureId, suppressed = true) {
          return commitDocument(
            COMMAND_TYPES.SUPPRESS_FEATURE,

            suppressed ? 'Suppress feature' : 'Unsuppress feature',

            (document) => {
              const feature = getEntity(
                document.features.byId,
                featureId,
                WORKSPACE_ERROR_CODES.FEATURE_NOT_FOUND,
              );

              const affectedIds = [
                featureId,

                ...getDependentFeatureIds(document.features, [featureId]),
              ];

              affectedIds.forEach((id) => {
                document.features.byId[id].outputObjectIds.forEach((objectId) => {
                  assertObjectEditable(document, objectId);
                });
              });

              feature.suppressed = Boolean(suppressed);

              feature.updatedAt = now();

              invalidateFeatureResults(document, [featureId]);

              return featureId;
            },
          );
        },

        deleteFeature(featureId, { cascade = false } = {}) {
          return commitDocument(
            COMMAND_TYPES.DELETE_FEATURE,

            'Delete parametric feature',

            (document) => {
              getEntity(document.features.byId, featureId, WORKSPACE_ERROR_CODES.FEATURE_NOT_FOUND);

              const dependents = getDependentFeatureIds(document.features, [featureId]);

              assert(
                cascade || dependents.length === 0,
                WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
                'Dependent features must be removed first.',
              );

              const ids = unique([featureId, ...dependents]);

              const removedFeatures = new Set(ids);

              const outputIds = unique(
                ids.flatMap((id) => document.features.byId[id].outputObjectIds),
              );

              outputIds.forEach((objectId) => {
                assertObjectEditable(document, objectId);

                const referenced = document.features.ids.some(
                  (id) =>
                    !removedFeatures.has(id) &&
                    document.features.byId[id].inputObjectIds.includes(objectId),
                );

                assert(
                  !referenced,
                  WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
                  'A remaining feature references this output.',
                );
              });

              ids.forEach((id) => {
                removeEntity(document.features, id);
              });

              outputIds.forEach((id) => {
                removeEntity(document.objects, id);
              });

              return ids;
            },
          );
        },

        getFeatureExecutionOrder() {
          return getFeatureTopologicalOrder(get().document.features);
        },

        getFeatureDependents(featureId) {
          return getDependentFeatureIds(get().document.features, [featureId]);
        },

        validateFeatureGraph() {
          return validateFeatureGraph(get().document);
        },

        /* ================================================
           LAYER MANAGEMENT
        ================================================ */

        addLayer(input = {}) {
          assertJsonSafe(input);

          return commitDocument(
            COMMAND_TYPES.CREATE_LAYER,

            'Create layer',

            (document) => {
              const layer = parseSchema(
                workspaceLayerSchema,
                {
                  id: input.id ?? createId('layer'),

                  name: input.name ?? 'New Layer',

                  color: input.color ?? '#94A3B8',

                  visible: input.visible ?? true,

                  locked: input.locked ?? false,

                  order: document.layers.ids.length,

                  createdAt: now(),

                  updatedAt: now(),
                },
                WORKSPACE_ERROR_CODES.INVALID_LAYER,
              );

              insertEntity(document.layers, layer);

              return layer.id;
            },
          );
        },

        updateLayer(layerId, patch) {
          assertJsonSafe(patch);

          const allowedFields = ['name', 'color', 'visible', 'locked', 'order'];

          assert(
            Object.keys(patch).every((key) => allowedFields.includes(key)),
            WORKSPACE_ERROR_CODES.INVALID_LAYER,
            'Invalid layer update.',
          );

          return commitDocument(
            COMMAND_TYPES.UPDATE_LAYER,

            'Update layer',

            (document) => {
              const layer = getEntity(
                document.layers.byId,
                layerId,
                WORKSPACE_ERROR_CODES.INVALID_LAYER,
              );

              document.layers.byId[layerId] = parseSchema(
                workspaceLayerSchema,
                {
                  ...layer,
                  ...patch,

                  updatedAt: now(),
                },
                WORKSPACE_ERROR_CODES.INVALID_LAYER,
              );

              return layerId;
            },
          );
        },

        renameLayer(layerId, name) {
          return get().updateLayer(layerId, {
            name,
          });
        },

        setLayerVisibility(layerId, visible) {
          return get().updateLayer(layerId, {
            visible,
          });
        },

        setLayerLocked(layerId, locked) {
          return get().updateLayer(layerId, {
            locked,
          });
        },

        setActiveLayer(layerId) {
          const state = get();

          getEntity(state.document.layers.byId, layerId, WORKSPACE_ERROR_CODES.INVALID_LAYER);

          set({
            activeLayerId: layerId,
          });
        },

        moveObjectsToLayer(objectIds, layerId) {
          return commitDocument(
            COMMAND_TYPES.UPDATE_LAYER,

            'Move objects to layer',

            (document) => {
              assertLayerEditable(document, layerId);

              unique(objectIds).forEach((id) => {
                const object = assertObjectEditable(document, id);

                object.layerId = layerId;

                object.updatedAt = now();
              });

              return layerId;
            },
          );
        },

        deleteLayer(layerId, { moveToLayerId = DEFAULT_LAYER_ID } = {}) {
          assert(
            layerId !== DEFAULT_LAYER_ID && layerId !== moveToLayerId,
            WORKSPACE_ERROR_CODES.INVALID_LAYER,
            'The default layer cannot be deleted.',
          );

          return commitDocument(
            COMMAND_TYPES.DELETE_LAYER,

            'Delete layer',

            (document) => {
              assertLayerEditable(document, layerId);

              assertLayerEditable(document, moveToLayerId);

              document.objects.ids.forEach((id) => {
                const object = document.objects.byId[id];

                if (object.layerId === layerId) {
                  assertObjectEditable(document, id);

                  object.layerId = moveToLayerId;

                  object.updatedAt = now();
                }
              });

              removeEntity(document.layers, layerId);

              return layerId;
            },
          );
        },

        /* ================================================
           OBJECT VISIBILITY AND LOCKING
        ================================================ */

        setObjectsVisibility(objectIds, visible) {
          return commitDocument(
            COMMAND_TYPES.CHANGE_VISIBILITY,

            'Change object visibility',

            (document) => {
              unique(objectIds).forEach((id) => {
                const object = assertObjectEditable(document, id);

                object.visible = Boolean(visible);

                object.updatedAt = now();
              });
            },
          );
        },

        setObjectVisibility(objectId, visible) {
          return get().setObjectsVisibility([objectId], visible);
        },

        hideSelectedObjects() {
          return get().setObjectsVisibility(get().selection.ids, false);
        },

        showAllObjects() {
          const state = get();

          const editableIds = state.document.objects.ids.filter(
            (id) => !isObjectEffectivelyLocked(state.document, id),
          );

          return get().setObjectsVisibility(editableIds, true);
        },

        isolateSelectedObjects() {
          const selected = new Set(get().selection.ids);

          assert(
            selected.size > 0,
            WORKSPACE_ERROR_CODES.INVALID_OBJECT,
            'Select objects before isolating.',
          );

          return commitDocument(
            COMMAND_TYPES.CHANGE_VISIBILITY,

            'Isolate selected objects',

            (document) => {
              document.objects.ids.forEach((id) => {
                if (!isObjectEffectivelyLocked(document, id)) {
                  document.objects.byId[id].visible = selected.has(id);
                }
              });
            },
          );
        },

        setObjectLocked(objectId, locked) {
          return commitDocument(
            COMMAND_TYPES.CHANGE_LOCK,

            'Change object lock',

            (document) => {
              const object = getEntity(
                document.objects.byId,
                objectId,
                WORKSPACE_ERROR_CODES.OBJECT_NOT_FOUND,
              );

              assertLayerEditable(document, object.layerId);

              if (object.groupId) {
                assert(
                  !document.groups.byId[object.groupId].locked,
                  WORKSPACE_ERROR_CODES.OBJECT_LOCKED,
                  'The object group is locked.',
                );
              }

              object.locked = Boolean(locked);

              object.updatedAt = now();
            },
          );
        },

        /* ================================================
           GROUP MANAGEMENT
        ================================================ */

        createGroup(objectIds, name = 'New Group') {
          const ids = unique(objectIds);

          assert(
            ids.length >= 2,
            WORKSPACE_ERROR_CODES.INVALID_GROUP,
            'Select at least two objects.',
          );

          return commitDocument(
            COMMAND_TYPES.CREATE_GROUP,

            'Group CAD objects',

            (document) => {
              const group = parseSchema(
                workspaceGroupSchema,
                {
                  id: createId('group'),

                  name,

                  visible: true,

                  locked: false,

                  createdAt: now(),

                  updatedAt: now(),
                },
                WORKSPACE_ERROR_CODES.INVALID_GROUP,
              );

              ids.forEach((id) => {
                const object = assertObjectEditable(document, id);

                assert(
                  object.groupId === null,
                  WORKSPACE_ERROR_CODES.INVALID_GROUP,
                  'Ungroup existing objects before regrouping.',
                );

                object.groupId = group.id;

                object.updatedAt = now();
              });

              insertEntity(document.groups, group);

              return group.id;
            },
          );
        },

        groupSelectedObjects(name) {
          return get().createGroup(get().selection.ids, name);
        },

        updateGroup(groupId, patch) {
          assertJsonSafe(patch);

          assert(
            Object.keys(patch).every((key) => ['name', 'visible', 'locked'].includes(key)),
            WORKSPACE_ERROR_CODES.INVALID_GROUP,
            'Invalid group update.',
          );

          return commitDocument(
            COMMAND_TYPES.UPDATE_GROUP,

            'Update object group',

            (document) => {
              const group = getEntity(
                document.groups.byId,
                groupId,
                WORKSPACE_ERROR_CODES.INVALID_GROUP,
              );

              document.groups.byId[groupId] = parseSchema(
                workspaceGroupSchema,
                {
                  ...group,
                  ...patch,

                  updatedAt: now(),
                },
                WORKSPACE_ERROR_CODES.INVALID_GROUP,
              );

              return groupId;
            },
          );
        },

        ungroupObjects(groupId) {
          return commitDocument(
            COMMAND_TYPES.DELETE_GROUP,

            'Ungroup CAD objects',

            (document) => {
              const group = getEntity(
                document.groups.byId,
                groupId,
                WORKSPACE_ERROR_CODES.INVALID_GROUP,
              );

              assert(!group.locked, WORKSPACE_ERROR_CODES.OBJECT_LOCKED, 'The group is locked.');

              document.objects.ids.forEach((id) => {
                const object = document.objects.byId[id];

                if (object.groupId === groupId) {
                  assertObjectEditable(document, id);

                  object.groupId = null;

                  object.updatedAt = now();
                }
              });

              removeEntity(document.groups, groupId);

              return groupId;
            },
          );
        },

        /* ================================================
           MATERIAL ASSIGNMENT
        ================================================ */

        assignMaterial(objectIds, materialId) {
          if (materialId !== null) {
            assertSafeId(materialId);
          }

          return commitDocument(
            COMMAND_TYPES.ASSIGN_MATERIAL,

            'Assign material',

            (document) => {
              unique(objectIds).forEach((id) => {
                const object = assertObjectEditable(document, id);

                object.materialId = materialId;

                object.updatedAt = now();
              });

              return materialId;
            },
          );
        },

        assignSelectedMaterial(materialId) {
          return get().assignMaterial(get().selection.ids, materialId);
        },

        /* ================================================
           ACTIVE TOOLS AND VIEWPORT
        ================================================ */

        setActiveTool(tool) {
          const state = get();

          assertWorkspaceOpen(state);

          assert(
            Object.values(WORKSPACE_TOOLS).includes(tool),
            WORKSPACE_ERROR_CODES.INVALID_OBJECT,
            'Unsupported CAD tool.',
          );

          if (![WORKSPACE_TOOLS.SELECT, WORKSPACE_TOOLS.MEASURE].includes(tool)) {
            assertWorkspaceEditable(state);
          }

          return updatePreferences({
            activeTool: tool,
          });
        },

        resetActiveTool() {
          return updatePreferences({
            activeTool: WORKSPACE_TOOLS.SELECT,
          });
        },

        setTransformMode(mode) {
          return updatePreferences({
            transformMode: mode,
          });
        },

        setCoordinateSystem(system) {
          return updatePreferences({
            coordinateSystem: system,
          });
        },

        toggleCoordinateSystem() {
          const current = get().preferences.coordinateSystem;

          return get().setCoordinateSystem(
            current === COORDINATE_SYSTEMS.WORLD
              ? COORDINATE_SYSTEMS.LOCAL
              : COORDINATE_SYSTEMS.WORLD,
          );
        },

        setViewportMode(mode) {
          return updatePreferences({
            viewportMode: mode,
          });
        },

        setDisplayUnits({ length, angle }) {
          const preferences = get().preferences;

          return updatePreferences({
            displayLengthUnit: length ?? preferences.displayLengthUnit,

            displayAngleUnit: angle ?? preferences.displayAngleUnit,
          });
        },

        /* ================================================
           CAMERA PREFERENCES
        ================================================ */

        setCameraPreferences(patch) {
          return updatePreferences({
            camera: {
              ...get().preferences.camera,
              ...patch,
            },
          });
        },

        setCameraType(type) {
          return get().setCameraPreferences({
            type,
          });
        },

        setCameraPosition(position) {
          return get().setCameraPreferences({
            position,
          });
        },

        setCameraTarget(target) {
          return get().setCameraPreferences({
            target,
          });
        },

        setCameraZoom(zoom) {
          return get().setCameraPreferences({
            zoom,
          });
        },

        setStandardView(view) {
          assert(
            Object.values(STANDARD_VIEWS).includes(view),
            WORKSPACE_ERROR_CODES.INVALID_PREFERENCES,
            'Unsupported camera view.',
          );

          const camera = get().preferences.camera;

          const direction = appConfig.camera.standardViews[view];

          const distance = Math.hypot(
            ...camera.position.map((value, index) => value - camera.target[index]),
          );

          const length = Math.hypot(...direction);

          const position = direction.map(
            (value, index) => camera.target[index] + (value / length) * distance,
          );

          return get().setCameraPreferences({
            position,
          });
        },

        resetCamera() {
          return updatePreferences({
            camera: createDefaultCameraPreferences(),
          });
        },

        /* ================================================
           GRID PREFERENCES
        ================================================ */

        setGridPreferences(patch) {
          return updatePreferences({
            grid: {
              ...get().preferences.grid,
              ...patch,
            },
          });
        },

        toggleGrid() {
          return get().setGridPreferences({
            visible: !get().preferences.grid.visible,
          });
        },

        toggleAxes() {
          return get().setGridPreferences({
            showAxes: !get().preferences.grid.showAxes,
          });
        },

        toggleOrigin() {
          return get().setGridPreferences({
            showOrigin: !get().preferences.grid.showOrigin,
          });
        },

        setGridPlane(plane) {
          return get().setGridPreferences({
            plane: String(plane).toUpperCase(),
          });
        },

        resetGrid() {
          return updatePreferences({
            grid: createDefaultGridPreferences(),
          });
        },

        /* ================================================
           SNAPPING PREFERENCES
        ================================================ */

        setSnappingPreferences(patch) {
          const normalizedPatch = { ...patch };

          if (Object.hasOwn(normalizedPatch, 'positionMm')) {
            normalizedPatch.positionIncrementMm = normalizedPatch.positionMm;
          }

          if (Object.hasOwn(normalizedPatch, 'rotationDeg')) {
            normalizedPatch.rotationIncrementDeg = normalizedPatch.rotationDeg;
          }

          if (Object.hasOwn(normalizedPatch, 'rotationRad')) {
            normalizedPatch.rotationIncrementDeg =
              (normalizedPatch.rotationRad * 180) / Math.PI;
          }

          if (Object.hasOwn(normalizedPatch, 'scale')) {
            normalizedPatch.scaleIncrement = normalizedPatch.scale;
          }

          return updatePreferences({
            snapping: {
              ...get().preferences.snapping,

              ...normalizedPatch,
            },
          });
        },

        toggleSnapping() {
          return get().setSnappingPreferences({
            enabled: !get().preferences.snapping.enabled,
          });
        },

        toggleGridSnapping() {
          return get().setSnappingPreferences({
            gridEnabled: !get().preferences.snapping.gridEnabled,
          });
        },

        toggleObjectSnapping() {
          return get().setSnappingPreferences({
            objectEnabled: !get().preferences.snapping.objectEnabled,
          });
        },

        toggleAngleSnapping() {
          return get().setSnappingPreferences({
            angleEnabled: !get().preferences.snapping.angleEnabled,
          });
        },

        toggleSnapMode(mode) {
          const current = get().preferences.snapping.activeModes;

          const activeModes = current.includes(mode)
            ? current.filter((value) => value !== mode)
            : [...current, mode];

          return get().setSnappingPreferences({
            activeModes,
          });
        },

        resetSnapping() {
          return updatePreferences({
            snapping: createDefaultSnappingPreferences(),
          });
        },

        /* ================================================
           WORKSPACE PANEL MANAGEMENT
        ================================================ */

        setWorkspaceLayout(patch) {
          return updatePreferences({
            layout: {
              ...get().preferences.layout,
              ...patch,
            },
          });
        },

        setPanelVisibility(panel, visible) {
          const current = get().preferences.panelVisibility;

          assert(
            hasOwn(current, panel),
            WORKSPACE_ERROR_CODES.INVALID_PREFERENCES,
            'Unknown workspace panel.',
          );

          return updatePreferences({
            panelVisibility: {
              ...current,

              [panel]: Boolean(visible),
            },
          });
        },

        togglePanel(panel) {
          return get().setPanelVisibility(panel, !get().preferences.panelVisibility[panel]);
        },

        resetWorkspacePreferences() {
          set({
            preferences: deepFreeze(createDefaultWorkspacePreferences()),
          });
        },

        hydrateWorkspacePreferences(preferences) {
          assertJsonSafe(preferences);

          const validated = parseSchema(
            workspacePreferencesSchema,
            preferences,
            WORKSPACE_ERROR_CODES.INVALID_PREFERENCES,
          );

          set({
            preferences: deepFreeze(validated),
          });
        },

        /* ================================================
           TRANSACTION MANAGEMENT
        ================================================ */

        beginTransaction(label = 'Workspace transaction') {
          const state = get();

          assertWorkspaceEditable(state);

          assert(
            !state.history.transaction,
            WORKSPACE_ERROR_CODES.TRANSACTION_ACTIVE,
            'A workspace transaction is already active.',
          );

          assert(
            !state.autosave.activeRequestId,
            WORKSPACE_ERROR_CODES.SAVE_CONFLICT,
            'Wait for the current save to complete.',
          );

          const transaction = deepFreeze({
            id: createId('transaction'),

            label: normalizeName(label, 'Workspace transaction'),

            before: state.document,

            beforeToken: state.contentToken,

            selection: clone(state.selection),

            startedAt: now(),
          });

          set({
            history: {
              ...state.history,
              transaction,
            },
          });

          return transaction.id;
        },

        commitTransaction(transactionId) {
          const state = get();

          assertWorkspaceEditable(state);

          const transaction = state.history.transaction;

          assert(
            transaction && transaction.id === transactionId,
            WORKSPACE_ERROR_CODES.TRANSACTION_REQUIRED,
            'No matching transaction is active.',
          );

          if (transaction.beforeToken === state.contentToken) {
            set({
              history: {
                ...state.history,

                transaction: null,
              },
            });

            return false;
          }

          const entry = createHistoryEntry({
            type: COMMAND_TYPES.TRANSACTION,

            label: transaction.label,

            before: transaction.before,

            after: state.document,

            beforeToken: transaction.beforeToken,

            afterToken: state.contentToken,
          });

          set({
            history: {
              past: WORKSPACE_CONFIG.historyEnabled
                ? limitHistory([...state.history.past, entry])
                : [],

              future: [],

              transaction: null,
            },
          });

          return true;
        },

        rollbackTransaction(transactionId = null) {
          const state = get();

          const transaction = state.history.transaction;

          assert(
            transaction && (transactionId === null || transaction.id === transactionId),
            WORKSPACE_ERROR_CODES.TRANSACTION_REQUIRED,
            'No matching transaction is active.',
          );

          restoreHistoryDocument(
            transaction.before,

            transaction.beforeToken,

            {
              ...state.history,

              transaction: null,
            },

            'transaction-rollback',
          );

          set({
            selection: sanitizeSelection(get().document, transaction.selection),
          });

          return true;
        },

        runTransaction(label, callback) {
          assert(
            typeof callback === 'function' && callback.constructor.name !== 'AsyncFunction',
            WORKSPACE_ERROR_CODES.INVALID_OBJECT,
            'A synchronous transaction callback is required.',
          );

          const transactionId = get().beginTransaction(label);

          try {
            const result = callback(get());

            assert(
              !result?.then,
              WORKSPACE_ERROR_CODES.INVALID_OBJECT,
              'Asynchronous transactions are not supported.',
            );

            get().commitTransaction(transactionId);

            return result;
          } catch (error) {
            if (get().history.transaction?.id === transactionId) {
              get().rollbackTransaction(transactionId);
            }

            throw error;
          }
        },

        /* ================================================
           UNDO AND REDO
        ================================================ */

        undo() {
          const state = get();

          assertWorkspaceEditable(state);

          assert(
            !state.history.transaction,
            WORKSPACE_ERROR_CODES.TRANSACTION_ACTIVE,
            'Complete the transaction before undo.',
          );

          const entry = state.history.past.at(-1);

          if (!entry) {
            return false;
          }

          restoreHistoryDocument(
            entry.before,

            entry.beforeToken,

            {
              past: state.history.past.slice(0, -1),

              future: [entry, ...state.history.future],

              transaction: null,
            },

            'undo',
          );

          return true;
        },

        redo() {
          const state = get();

          assertWorkspaceEditable(state);

          assert(
            !state.history.transaction,
            WORKSPACE_ERROR_CODES.TRANSACTION_ACTIVE,
            'Complete the transaction before redo.',
          );

          const entry = state.history.future[0];

          if (!entry) {
            return false;
          }

          restoreHistoryDocument(
            entry.after,

            entry.afterToken,

            {
              past: limitHistory([...state.history.past, entry]),

              future: state.history.future.slice(1),

              transaction: null,
            },

            'redo',
          );

          return true;
        },

        clearHistory() {
          assert(
            !get().history.transaction,
            WORKSPACE_ERROR_CODES.TRANSACTION_ACTIVE,
            'Complete the active transaction first.',
          );

          set({
            history: createEmptyHistory(),
          });
        },

        /* ================================================
           GEOMETRY WORKER REQUEST TRACKING
        ================================================ */

        beginGeometryJob({
          objectId,

          featureId = null,

          operation = 'regenerate',
        }) {
          const state = get();

          assertWorkspaceOpen(state);

          assert(
            !state.history.transaction,
            WORKSPACE_ERROR_CODES.TRANSACTION_ACTIVE,
            'Complete the transaction before regeneration.',
          );

          const object = getEntity(
            state.document.objects.byId,
            objectId,
            WORKSPACE_ERROR_CODES.OBJECT_NOT_FOUND,
          );

          if (featureId !== null) {
            const feature = getEntity(
              state.document.features.byId,
              featureId,
              WORKSPACE_ERROR_CODES.FEATURE_NOT_FOUND,
            );

            assert(
              !feature.suppressed && feature.outputObjectIds.includes(objectId),
              WORKSPACE_ERROR_CODES.INVALID_FEATURE,
              'The feature cannot generate this object.',
            );
          }

          assert(
            object.geometry.sourceFeatureId === featureId,
            WORKSPACE_ERROR_CODES.INVALID_DEPENDENCY,
            'Geometry job source feature mismatch.',
          );

          const existingJobs = Object.values(state.pendingJobs);

          assert(
            existingJobs.length < WORKSPACE_LIMITS.MAX_PENDING_JOBS &&
              !existingJobs.some((job) => job.objectId === objectId),
            WORKSPACE_ERROR_CODES.LIMIT_EXCEEDED,
            'Geometry job limit reached or object already queued.',
          );

          const job = deepFreeze({
            id: createId('geometry-job'),

            objectId,

            featureId,

            operation,

            workspaceId: state.workspaceId,

            generation: state.generation,

            documentVersion: state.documentVersion,

            contentToken: state.contentToken,

            cacheVersion: state.geometryCacheVersion,

            protocolVersion: appConfig.worker.protocolVersion,

            createdAt: now(),
          });

          const document = clone(state.document);

          document.objects.byId[objectId].geometry.status = GEOMETRY_STATUS.GENERATING;

          set({
            document: deepFreeze(document),

            pendingJobs: {
              ...state.pendingJobs,

              [job.id]: job,
            },
          });

          return job;
        },

        isCurrentGeometryJob(jobId) {
          const state = get();

          const job = state.pendingJobs[jobId];

          return Boolean(
            job &&
            job.workspaceId === state.workspaceId &&
            job.generation === state.generation &&
            job.documentVersion === state.documentVersion &&
            job.contentToken === state.contentToken &&
            job.cacheVersion === state.geometryCacheVersion &&
            hasOwn(state.document.objects.byId, job.objectId),
          );
        },

        applyGeometryResult({
          jobId,

          workspaceId,

          generation,

          documentVersion,

          protocolVersion,

          metadata,
        }) {
          const state = get();

          const job = state.pendingJobs[jobId];

          if (
            !get().isCurrentGeometryJob(jobId) ||
            workspaceId !== job.workspaceId ||
            generation !== job.generation ||
            documentVersion !== job.documentVersion ||
            protocolVersion !== job.protocolVersion
          ) {
            return false;
          }

          assertJsonSafe(metadata);

          const geometry = parseSchema(
            geometryMetadataSchema,
            {
              ...metadata,

              sourceFeatureId: job.featureId,

              status: GEOMETRY_STATUS.READY,

              updatedAt: now(),
            },
            WORKSPACE_ERROR_CODES.INVALID_OBJECT,
          );

          assert(
            geometry.vertexCount <= appConfig.tessellation.maximumVertices &&
              geometry.triangleCount <= appConfig.tessellation.maximumTriangles,
            WORKSPACE_ERROR_CODES.LIMIT_EXCEEDED,
            'Geometry tessellation limits exceeded.',
          );

          const document = clone(state.document);

          document.objects.byId[job.objectId].geometry = geometry;

          if (job.featureId) {
            const feature = document.features.byId[job.featureId];

            const allOutputsReady = feature.outputObjectIds.every(
              (objectId) =>
                document.objects.byId[objectId].geometry.status === GEOMETRY_STATUS.READY,
            );

            const dependenciesReady = feature.dependencyIds.every(
              (id) => document.features.byId[id].status === FEATURE_STATUS.VALID,
            );

            if (allOutputsReady && dependenciesReady && !feature.suppressed) {
              feature.status = FEATURE_STATUS.VALID;
            }
          }

          const pendingJobs = {
            ...state.pendingJobs,
          };

          delete pendingJobs[jobId];

          set({
            document: deepFreeze(document),

            pendingJobs,
          });

          return true;
        },

        failGeometryJob(jobId) {
          if (!get().isCurrentGeometryJob(jobId)) {
            return false;
          }

          const state = get();

          const job = state.pendingJobs[jobId];

          const document = clone(state.document);

          document.objects.byId[job.objectId].geometry.status = GEOMETRY_STATUS.FAILED;

          if (job.featureId) {
            document.features.byId[job.featureId].status = FEATURE_STATUS.INVALID;
          }

          const pendingJobs = {
            ...state.pendingJobs,
          };

          delete pendingJobs[jobId];

          set({
            document: deepFreeze(document),

            pendingJobs,
          });

          return true;
        },

        cancelGeometryJob(jobId) {
          const state = get();

          const job = state.pendingJobs[jobId];

          if (!job) {
            return false;
          }

          const document = clone(state.document);

          const object = document.objects.byId[job.objectId];

          if (object) {
            markGeometryStale(object);
          }

          const pendingJobs = {
            ...state.pendingJobs,
          };

          delete pendingJobs[jobId];

          set({
            document: deepFreeze(document),

            pendingJobs,
          });

          notify(onCancelWorkerJobs, {
            reason: 'job-cancelled',

            workspaceId: state.workspaceId,

            generation: state.generation,

            cancelledJobIds: [jobId],
          });

          return true;
        },

        invalidateGeometryCache() {
          const state = get();

          const document = clone(state.document);

          invalidateAllGeometry(document);

          set({
            document: deepFreeze(document),

            pendingJobs: {},

            geometryCacheVersion: state.geometryCacheVersion + 1,
          });

          emitInvalidation('geometry-cache-invalidated', state);
        },

        /* ================================================
           SNAPSHOT SERIALIZATION
        ================================================ */

        createSnapshot() {
          const state = get();

          assertWorkspaceOpen(state);

          assert(
            !state.history.transaction,
            WORKSPACE_ERROR_CODES.TRANSACTION_ACTIVE,
            'Commit the active transaction before creating a snapshot.',
          );

          const document = serializeWorkspaceDocument(state.document);

          /*
           * Derived geometry is deliberately removed.
           * The feature graph and object definitions
           * are the persisted workspace inputs.
           */

          document.objects = document.objects.map((object) => ({
            ...object,

            geometry: {
              ...createDefaultGeometryMetadata(),

              sourceFeatureId: object.geometry.sourceFeatureId,

              status: GEOMETRY_STATUS.STALE,
            },
          }));

          document.features = document.features.map((feature) => ({
            ...feature,

            status: feature.suppressed ? FEATURE_STATUS.SUPPRESSED : FEATURE_STATUS.PENDING,
          }));

          const snapshot = parseSchema(
            workspaceSnapshotSchema,
            {
              schemaVersion: WORKSPACE_SCHEMA_VERSION,

              featureSchemaVersion: FEATURE_SCHEMA_VERSION,

              workspaceId: state.workspaceId,

              project: state.project,

              revision: state.revision,

              document,

              preferences: state.preferences,

              contentToken: state.contentToken,

              savedContentToken: state.savedContentToken,

              capturedAt: now(),
            },
            WORKSPACE_ERROR_CODES.INVALID_SNAPSHOT,
          );

          assertJsonSafe(snapshot);

          return snapshot;
        },

        /* ================================================
           AUTOSAVE INTEGRATION
        ================================================ */

        setAutosaveEnabled(enabled) {
          const state = get();

          assertWorkspaceOpen(state);

          if (enabled) {
            assertWorkspaceEditable(state);
          }

          assert(
            !state.autosave.activeRequestId,
            WORKSPACE_ERROR_CODES.SAVE_CONFLICT,
            'Wait for the active save to finish.',
          );

          let status = AUTOSAVE_STATUSES.DISABLED;

          if (enabled) {
            status = state.isDirty ? AUTOSAVE_STATUSES.DIRTY : AUTOSAVE_STATUSES.IDLE;
          }

          set({
            autosave: {
              ...state.autosave,

              enabled: Boolean(enabled),

              status,
            },
          });
        },

        beginAutosave({ force = false } = {}) {
          const state = get();

          assertWorkspaceEditable(state);

          if (
            state.autosave.activeRequestId ||
            state.history.transaction ||
            (!state.autosave.enabled && !force) ||
            (!state.isDirty && !force)
          ) {
            return null;
          }

          const snapshot = get().createSnapshot();

          const request = deepFreeze({
            id: createId('save'),

            workspaceId: state.workspaceId,

            generation: state.generation,

            projectId: state.project.id,

            revisionId: state.revision.id,

            expectedServerVersion: state.revision.serverVersion,

            contentToken: state.contentToken,

            documentVersion: state.documentVersion,

            snapshot,

            createdAt: now(),
          });

          set({
            autosave: {
              ...state.autosave,

              status: AUTOSAVE_STATUSES.SAVING,

              activeRequestId: request.id,

              savingToken: request.contentToken,

              lastAttemptAt: now(),

              error: null,
            },
          });

          return request;
        },

        completeAutosave({
          requestId,

          generation,

          destination = 'local',

          serverVersion = null,

          revisionId = null,

          checksum = null,
        }) {
          const state = get();

          if (
            generation !== state.generation ||
            requestId !== state.autosave.activeRequestId ||
            !state.autosave.savingToken
          ) {
            return false;
          }

          assert(
            ['local', 'remote'].includes(destination),
            WORKSPACE_ERROR_CODES.SAVE_CONFLICT,
            'Invalid save destination.',
          );

          const savedToken = state.autosave.savingToken;

          const savedAt = now();

          let revision = state.revision;

          /*
           * Local recovery saves do not advance the
           * authoritative server revision or mark the
           * project as remotely saved.
           */

          const authoritative = destination === 'remote' || !appConfig.api.enabled;

          if (destination === 'remote') {
            assert(
              Number.isSafeInteger(serverVersion) &&
                serverVersion > state.revision.serverVersion &&
                isSafeId(revisionId) &&
                typeof checksum === 'string' &&
                /^[a-fA-F0-9]{64}$/.test(checksum),
              WORKSPACE_ERROR_CODES.SAVE_CONFLICT,
              'Invalid authoritative save acknowledgement.',
            );

            revision = parseSchema(
              workspaceRevisionSchema,
              {
                ...state.revision,

                id: revisionId,

                serverVersion,

                checksum,

                savedAt,
              },
              WORKSPACE_ERROR_CODES.INVALID_REVISION,
            );
          }

          const savedContentToken = authoritative ? savedToken : state.savedContentToken;

          const isDirty = state.contentToken !== savedContentToken;

          set({
            revision: deepFreeze(revision),

            savedContentToken,

            isDirty,

            autosave: {
              ...state.autosave,

              status: isDirty ? AUTOSAVE_STATUSES.DIRTY : AUTOSAVE_STATUSES.SAVED,

              activeRequestId: null,

              savingToken: null,

              lastSavedAt: savedAt,

              retryCount: 0,

              nextRetryAt: null,

              error: null,
            },
          });

          return true;
        },

        failAutosave({
          requestId,

          generation,

          conflict = false,
        }) {
          const state = get();

          if (generation !== state.generation || requestId !== state.autosave.activeRequestId) {
            return false;
          }

          const retryCount = state.autosave.retryCount + 1;

          const canRetry = !conflict && retryCount <= appConfig.autosave.retry.maximumAttempts;

          let status = AUTOSAVE_STATUSES.FAILED;

          if (conflict) {
            status = AUTOSAVE_STATUSES.CONFLICT;
          } else if (canRetry) {
            status = AUTOSAVE_STATUSES.RETRYING;
          }

          set({
            autosave: {
              ...state.autosave,

              status,

              activeRequestId: null,

              savingToken: null,

              retryCount,

              nextRetryAt: canRetry ? now() + appConfig.autosave.retry.delayMs : null,

              error: {
                code: conflict ? WORKSPACE_ERROR_CODES.SAVE_CONFLICT : 'AUTOSAVE_FAILED',

                message: conflict ? 'The server revision has changed.' : 'Workspace save failed.',
              },
            },
          });

          return true;
        },

        /* ================================================
           RECOVERY MANAGEMENT
        ================================================ */

        createRecoverySnapshot() {
          const state = get();

          assertWorkspaceEditable(state);

          assert(
            WORKSPACE_CONFIG.recoveryEnabled && isSafeId(state.access.userId),
            WORKSPACE_ERROR_CODES.SERVICE_UNAVAILABLE,
            'User-scoped recovery is unavailable.',
          );

          const snapshot = get().createSnapshot();

          const checkpointId = createId('checkpoint');

          const createdAt = now();

          return parseSchema(
            recoverySnapshotSchema,
            {
              id: checkpointId,

              userId: state.access.userId,

              organizationId: state.access.organizationId,

              projectId: state.project.id,

              revisionId: state.revision.id,

              storageKey: buildRecoveryStorageKey(
                state.access.userId,
                state.project.id,
                checkpointId,
              ),

              createdAt,

              expiresAt: createdAt + appConfig.recovery.retentionMs,

              snapshot,
            },
            WORKSPACE_ERROR_CODES.INVALID_SNAPSHOT,
          );
        },

        restoreRecoverySnapshot(
          recovery,
          {
            user,

            project,

            draftRevision = null,

            force = false,
          },
        ) {
          assertJsonSafe(recovery);

          const checkpoint = parseSchema(
            recoverySnapshotSchema,
            recovery,
            WORKSPACE_ERROR_CODES.INVALID_SNAPSHOT,
          );

          assert(
            checkpoint.expiresAt > now() &&
              checkpoint.userId === user?.id &&
              checkpoint.projectId === project?.id &&
              checkpoint.organizationId === (project?.organizationId ?? null) &&
              checkpoint.snapshot.project.id === checkpoint.projectId,
            WORKSPACE_ERROR_CODES.INVALID_SNAPSHOT,
            'Recovery ownership or expiry validation failed.',
          );

          assert(
            !isImmutableProject(project),
            WORKSPACE_ERROR_CODES.READ_ONLY,
            'Create an authorized draft project revision before recovery.',
          );

          const revision = draftRevision ?? {
            id: null,

            number: checkpoint.snapshot.revision.number + 1,

            status: REVISION_STATUS.DRAFT,

            parentRevisionId: checkpoint.snapshot.revision.id,

            serverVersion: 0,

            checksum: null,
          };

          assert(
            revision.status === REVISION_STATUS.DRAFT &&
              authorizeEdit({
                user,
                project,
                revision,
              }) === true,
            WORKSPACE_ERROR_CODES.READ_ONLY,
            'Recovery requires an editable draft revision.',
          );

          get().openWorkspace({
            project,

            revision,

            user,

            document: checkpoint.snapshot.document,

            preferences: checkpoint.snapshot.preferences,

            force,
          });

          const state = get();

          set({
            contentToken: createId('content'),

            savedContentToken: null,

            isDirty: true,

            recovery: {
              restored: true,

              checkpointId: checkpoint.id,

              restoredAt: now(),
            },

            autosave: createDirtyAutosaveState(state.autosave),
          });

          return state.workspaceId;
        },

        /* ================================================
           REVISION LIFECYCLE

           Approval, review, archival and version
           transitions must originate from the server.
           No local approval action is provided.
        ================================================ */

        applyAuthoritativeRevision({
          projectStatus,

          revision,

          generation,

          expectedDocumentVersion,
        }) {
          const state = get();

          assertWorkspaceOpen(state);

          if (
            generation !== state.generation ||
            expectedDocumentVersion !== state.documentVersion
          ) {
            return false;
          }

          assert(
            !state.isDirty && !state.history.transaction && !state.autosave.activeRequestId,
            WORKSPACE_ERROR_CODES.UNSAVED_CHANGES,
            'Save the workspace before changing its revision lifecycle.',
          );

          const validatedRevision = parseSchema(
            workspaceRevisionSchema,
            revision,
            WORKSPACE_ERROR_CODES.INVALID_REVISION,
          );

          assert(
            validatedRevision.id === state.revision.id &&
              validatedRevision.serverVersion >= state.revision.serverVersion,
            WORKSPACE_ERROR_CODES.INVALID_REVISION,
            'Revision identity or server version mismatch.',
          );

          const project = parseSchema(
            workspaceProjectSchema,
            {
              ...state.project,

              status: projectStatus,
            },
            WORKSPACE_ERROR_CODES.INVALID_REVISION,
          );

          const canEdit =
            state.access.canEdit &&
            !isImmutableProject(project) &&
            !isImmutableRevision(validatedRevision);

          set({
            project: deepFreeze(project),

            revision: deepFreeze(validatedRevision),

            access: {
              ...state.access,

              canEdit,
            },

            status: canEdit ? WORKSPACE_STATUS.READY : WORKSPACE_STATUS.READ_ONLY,

            history: canEdit ? state.history : createEmptyHistory(),
          });

          if (!canEdit) {
            get().setReadOnly();
          }

          return true;
        },

        /* ================================================
           ERROR MANAGEMENT
        ================================================ */

        setWorkspaceError({
          code = 'WORKSPACE_ERROR',

          message = 'A workspace operation failed.',
        } = {}) {
          set({
            error: {
              code: String(code).slice(0, 100),

              message: String(message).slice(0, 500),

              timestamp: now(),
            },
          });
        },

        clearWorkspaceError() {
          set({
            error: null,
          });
        },

        /* ================================================
           VALIDATION AND DIAGNOSTICS
        ================================================ */

        validateWorkspace() {
          try {
            const state = get();

            assertWorkspaceOpen(state);

            validateWorkspaceDocument(state.document);

            return {
              valid: true,

              errors: [],

              executionOrder: getFeatureTopologicalOrder(state.document.features),
            };
          } catch (error) {
            return {
              valid: false,

              errors: [
                {
                  code: error.code ?? 'WORKSPACE_VALIDATION_FAILED',

                  message: error.message,
                },
              ],

              executionOrder: [],
            };
          }
        },

        getDiagnostics() {
          const state = get();

          return {
            schemaVersion: state.schemaVersion,

            featureSchemaVersion: FEATURE_SCHEMA_VERSION,

            status: state.status,

            generation: state.generation,

            workspaceId: state.workspaceId,

            documentVersion: state.documentVersion,

            geometryCacheVersion: state.geometryCacheVersion,

            objectCount: state.document.objects.ids.length,

            featureCount: state.document.features.ids.length,

            layerCount: state.document.layers.ids.length,

            groupCount: state.document.groups.ids.length,

            selectionCount: state.selection.ids.length,

            undoCount: state.history.past.length,

            redoCount: state.history.future.length,

            pendingJobCount: Object.keys(state.pendingJobs).length,

            transactionActive: state.history.transaction !== null,

            dirty: state.isDirty,

            canEdit: state.access.canEdit,

            autosaveStatus: state.autosave.status,

            documentBytes: getByteLength(state.document),

            nativeKernelHandlesStored: false,

            meshBuffersStored: false,
          };
        },
      };
    }),
  );
}

/* =========================================================
   CENTRALIZED WORKSPACE STORE
========================================================= */

export const useWorkspaceStore = createWorkspaceStore();

/* =========================================================
   BASE SELECTORS
========================================================= */

export const selectWorkspaceId = (state) => state.workspaceId;

export const selectWorkspaceStatus = (state) => state.status;

export const selectWorkspaceProject = (state) => state.project;

export const selectWorkspaceRevision = (state) => state.revision;

export const selectWorkspaceAccess = (state) => state.access;

export const selectWorkspaceDocument = (state) => state.document;

export const selectWorkspacePreferences = (state) => state.preferences;

export const selectWorkspaceGeneration = (state) => state.generation;

export const selectDocumentVersion = (state) => state.documentVersion;

export const selectContentToken = (state) => state.contentToken;

export const selectIsWorkspaceDirty = (state) => state.isDirty;

export const selectWorkspaceError = (state) => state.error;

export const selectIsWorkspaceOpen = (state) => state.workspaceId !== null;

export const selectCanEditWorkspace = (state) =>
  state.access.canEdit &&
  !isImmutableProject(state.project) &&
  !isImmutableRevision(state.revision);

export const selectIsWorkspaceReadOnly = (state) => !selectCanEditWorkspace(state);

/* =========================================================
   OBJECT SELECTORS
========================================================= */

export const selectObjectIds = (state) => state.document.objects.ids;

export const selectObjectsById = (state) => state.document.objects.byId;

export const selectObjectCount = (state) => state.document.objects.ids.length;

export const selectObjectById = (objectId) => (state) =>
  state.document.objects.byId[objectId] ?? null;

export const selectObjectTransform = (objectId) => (state) =>
  state.document.objects.byId[objectId]?.transform ?? null;

export const selectObjectGeometry = (objectId) => (state) =>
  state.document.objects.byId[objectId]?.geometry ?? null;

export const selectObjectVisible = (objectId) => (state) =>
  isObjectEffectivelyVisible(state.document, objectId);

export const selectObjectLocked = (objectId) => (state) =>
  isObjectEffectivelyLocked(state.document, objectId);

/* =========================================================
   SELECTION SELECTORS
========================================================= */

export const selectSelection = (state) => state.selection;

export const selectSelectedObjectIds = (state) => state.selection.ids;

export const selectPrimaryObjectId = (state) => state.selection.primaryId;

export const selectHoveredObjectId = (state) => state.selection.hoveredId;

export const selectSelectionCount = (state) => state.selection.ids.length;

export const selectHasSelection = (state) => state.selection.ids.length > 0;

export const selectIsObjectSelected = (objectId) => (state) =>
  state.selection.ids.includes(objectId);

export const selectPrimaryObject = (state) =>
  state.document.objects.byId[state.selection.primaryId] ?? null;

/* =========================================================
   FEATURE SELECTORS
========================================================= */

export const selectFeatureIds = (state) => state.document.features.ids;

export const selectFeaturesById = (state) => state.document.features.byId;

export const selectFeatureCount = (state) => state.document.features.ids.length;

export const selectFeatureById = (featureId) => (state) =>
  state.document.features.byId[featureId] ?? null;

/* =========================================================
   LAYER SELECTORS
========================================================= */

export const selectLayerIds = (state) => state.document.layers.ids;

export const selectLayersById = (state) => state.document.layers.byId;

export const selectActiveLayerId = (state) => state.activeLayerId;

export const selectActiveLayer = (state) => state.document.layers.byId[state.activeLayerId] ?? null;

export const selectLayerById = (layerId) => (state) => state.document.layers.byId[layerId] ?? null;

/* =========================================================
   GROUP SELECTORS
========================================================= */

export const selectGroupIds = (state) => state.document.groups.ids;

export const selectGroupsById = (state) => state.document.groups.byId;

export const selectGroupById = (groupId) => (state) => state.document.groups.byId[groupId] ?? null;

/* =========================================================
   MEMOIZED COLLECTION SELECTORS
========================================================= */

function createMemoizedCollectionSelector(inputSelector, projector) {
  let previousInput;

  let previousResult;

  return (state) => {
    const input = inputSelector(state);

    if (input === previousInput) {
      return previousResult;
    }

    previousInput = input;

    previousResult = Object.freeze(projector(input));

    return previousResult;
  };
}

export const selectAllObjects = createMemoizedCollectionSelector(
  (state) => state.document.objects,

  denormalizeCollection,
);

export const selectAllFeatures = createMemoizedCollectionSelector(
  (state) => state.document.features,

  denormalizeCollection,
);

export const selectAllLayers = createMemoizedCollectionSelector(
  (state) => state.document.layers,

  (layers) => denormalizeCollection(layers).sort((first, second) => first.order - second.order),
);

export const selectAllGroups = createMemoizedCollectionSelector(
  (state) => state.document.groups,

  denormalizeCollection,
);

export const selectVisibleObjectIds = createMemoizedCollectionSelector(
  selectWorkspaceDocument,

  (document) => document.objects.ids.filter((id) => isObjectEffectivelyVisible(document, id)),
);

export const selectLockedObjectIds = createMemoizedCollectionSelector(
  selectWorkspaceDocument,

  (document) => document.objects.ids.filter((id) => isObjectEffectivelyLocked(document, id)),
);

export function createLayerObjectsSelector(layerId) {
  return createMemoizedCollectionSelector(
    (state) => state.document.objects,

    (objects) => denormalizeCollection(objects).filter((object) => object.layerId === layerId),
  );
}

export function createGroupObjectsSelector(groupId) {
  return createMemoizedCollectionSelector(
    (state) => state.document.objects,

    (objects) => denormalizeCollection(objects).filter((object) => object.groupId === groupId),
  );
}

export function createSelectedObjectsSelector() {
  let previousObjects;

  let previousIds;

  let previousResult = Object.freeze([]);

  return (state) => {
    const objects = state.document.objects.byId;

    const ids = state.selection.ids;

    if (objects === previousObjects && ids === previousIds) {
      return previousResult;
    }

    previousObjects = objects;

    previousIds = ids;

    previousResult = Object.freeze(ids.map((id) => objects[id]).filter(Boolean));

    return previousResult;
  };
}

export const selectSelectedObjects = createSelectedObjectsSelector();

/* =========================================================
   HISTORY SELECTORS
========================================================= */

export const selectHistory = (state) => state.history;

export const selectCanUndo = (state) =>
  selectCanEditWorkspace(state) &&
  state.history.transaction === null &&
  state.history.past.length > 0;

export const selectCanRedo = (state) =>
  selectCanEditWorkspace(state) &&
  state.history.transaction === null &&
  state.history.future.length > 0;

export const selectUndoCount = (state) => state.history.past.length;

export const selectRedoCount = (state) => state.history.future.length;

export const selectUndoLabel = (state) => state.history.past.at(-1)?.label ?? null;

export const selectRedoLabel = (state) => state.history.future[0]?.label ?? null;

export const selectActiveTransaction = (state) => state.history.transaction;

export const selectHasActiveTransaction = (state) => state.history.transaction !== null;

/* =========================================================
   VIEWPORT AND PREFERENCE SELECTORS
========================================================= */

export const selectActiveTool = (state) => state.preferences.activeTool;

export const selectTransformMode = (state) => state.preferences.transformMode;

export const selectCoordinateSystem = (state) => state.preferences.coordinateSystem;

export const selectViewportMode = (state) => state.preferences.viewportMode;

export const selectCameraPreferences = (state) => state.preferences.camera;

export const selectGridPreferences = (state) => state.preferences.grid;

export const selectSnappingPreferences = (state) => state.preferences.snapping;

export const selectWorkspaceLayout = (state) => state.preferences.layout;

export const selectPanelVisibility = (state) => state.preferences.panelVisibility;

export const selectDisplayLengthUnit = (state) => state.preferences.displayLengthUnit;

export const selectDisplayAngleUnit = (state) => state.preferences.displayAngleUnit;

/* =========================================================
   AUTOSAVE AND RECOVERY SELECTORS
========================================================= */

export const selectAutosave = (state) => state.autosave;

export const selectAutosaveStatus = (state) => state.autosave.status;

export const selectLastSavedAt = (state) => state.autosave.lastSavedAt;

export const selectIsWorkspaceSaving = (state) => state.autosave.activeRequestId !== null;

export const selectCanAutosave = (state) =>
  selectCanEditWorkspace(state) &&
  state.autosave.enabled &&
  state.isDirty &&
  state.history.transaction === null &&
  state.autosave.activeRequestId === null &&
  state.autosave.status !== AUTOSAVE_STATUSES.CONFLICT;

export const selectRecoveryState = (state) => state.recovery;

/* =========================================================
   GEOMETRY SELECTORS
========================================================= */

export const selectGeometryCacheVersion = (state) => state.geometryCacheVersion;

export const selectPendingGeometryJobs = (state) => state.pendingJobs;

export const selectPendingGeometryJobCount = (state) => Object.keys(state.pendingJobs).length;

export const selectIsGeometryProcessing = (state) => Object.keys(state.pendingJobs).length > 0;

export const selectStaleObjectIds = createMemoizedCollectionSelector(
  (state) => state.document.objects,

  (objects) =>
    objects.ids.filter((id) =>
      [GEOMETRY_STATUS.PENDING, GEOMETRY_STATUS.STALE, GEOMETRY_STATUS.FAILED].includes(
        objects.byId[id].geometry.status,
      ),
    ),
);

/* =========================================================
   REACT WORKSPACE HOOKS
========================================================= */

export function useWorkspaceProject() {
  return useWorkspaceStore(selectWorkspaceProject);
}

export function useWorkspaceRevision() {
  return useWorkspaceStore(selectWorkspaceRevision);
}

export function useWorkspaceDirty() {
  return useWorkspaceStore(selectIsWorkspaceDirty);
}

export function useWorkspaceReadOnly() {
  return useWorkspaceStore(selectIsWorkspaceReadOnly);
}

export function useCadObjects() {
  return useWorkspaceStore(selectAllObjects);
}

export function useCadObject(objectId) {
  return useWorkspaceStore(selectObjectById(objectId));
}

export function useSelectedCadObjects() {
  return useWorkspaceStore(selectSelectedObjects);
}

export function useCadFeatures() {
  return useWorkspaceStore(selectAllFeatures);
}

export function useCadLayers() {
  return useWorkspaceStore(selectAllLayers);
}

export function useCadGroups() {
  return useWorkspaceStore(selectAllGroups);
}

export function useWorkspaceCamera() {
  return useWorkspaceStore(selectCameraPreferences);
}

export function useWorkspaceGrid() {
  return useWorkspaceStore(selectGridPreferences);
}

export function useWorkspaceSnapping() {
  return useWorkspaceStore(selectSnappingPreferences);
}

export function useWorkspaceCanUndo() {
  return useWorkspaceStore(selectCanUndo);
}

export function useWorkspaceCanRedo() {
  return useWorkspaceStore(selectCanRedo);
}

export function useWorkspaceAutosave() {
  return useWorkspaceStore(selectAutosave);
}

/* =========================================================
   NON-REACT WORKSPACE UTILITIES
========================================================= */

export function getWorkspaceState() {
  return useWorkspaceStore.getState();
}

export function getWorkspaceSnapshot() {
  return getWorkspaceState().createSnapshot();
}

export function resetWorkspaceStore() {
  return getWorkspaceState().resetWorkspace();
}

export function getWorkspaceDiagnostics() {
  return getWorkspaceState().getDiagnostics();
}

export function subscribeToWorkspace(selector, listener, options = {}) {
  return useWorkspaceStore.subscribe(
    selector,

    listener,

    {
      equalityFn: options.equalityFn ?? Object.is,

      fireImmediately: options.fireImmediately ?? false,
    },
  );
}

/* =========================================================
   REDUX SERVICE REGISTRATION
========================================================= */

export function createWorkspaceService(workspaceStore = useWorkspaceStore) {
  return {
    reset(context = {}) {
      const state = workspaceStore.getState();

      if (context.signal?.aborted) {
        throw new DOMException('Workspace cleanup aborted.', 'AbortError');
      }

      /*
       * An old user cleanup must not reset a workspace
       * that belongs to a different user or organization.
       */

      if (context.userId && state.access.userId && context.userId !== state.access.userId) {
        return false;
      }

      if (
        context.organizationId &&
        state.access.organizationId &&
        context.organizationId !== state.access.organizationId
      ) {
        return false;
      }

      state.resetWorkspace();

      return true;
    },

    getSnapshot() {
      return workspaceStore.getState().createSnapshot();
    },

    getDiagnostics() {
      return workspaceStore.getState().getDiagnostics();
    },

    hasUnsavedChanges() {
      return workspaceStore.getState().isDirty;
    },
  };
}

export function registerWorkspaceStoreService(workspaceStore = useWorkspaceStore) {
  return registerStoreService(
    STORE_SERVICE_NAMES.WORKSPACE,

    createWorkspaceService(workspaceStore),
  );
}

/* =========================================================
   TEST WORKSPACE FACTORY
========================================================= */

export function createTestWorkspaceStore(options = {}) {
  /*
   * Test-only authorization adapter.
   * Never use this factory for production workspaces.
   */

  return createWorkspaceStore({
    ...options,

    authorizeEdit: options.authorizeEdit ?? (() => true),
  });
}

/* =========================================================
   CENTRALIZED SELECTOR EXPORT
========================================================= */

export const workspaceSelectors = Object.freeze({
  selectWorkspaceId,
  selectWorkspaceStatus,
  selectWorkspaceProject,
  selectWorkspaceRevision,
  selectWorkspaceAccess,
  selectWorkspaceDocument,
  selectWorkspacePreferences,
  selectWorkspaceGeneration,
  selectDocumentVersion,
  selectContentToken,
  selectIsWorkspaceDirty,
  selectWorkspaceError,
  selectIsWorkspaceOpen,
  selectCanEditWorkspace,
  selectIsWorkspaceReadOnly,

  selectObjectIds,
  selectObjectsById,
  selectObjectCount,
  selectObjectById,
  selectObjectTransform,
  selectObjectGeometry,
  selectObjectVisible,
  selectObjectLocked,

  selectSelection,
  selectSelectedObjectIds,
  selectPrimaryObjectId,
  selectHoveredObjectId,
  selectSelectionCount,
  selectHasSelection,
  selectIsObjectSelected,
  selectPrimaryObject,

  selectFeatureIds,
  selectFeaturesById,
  selectFeatureCount,
  selectFeatureById,

  selectLayerIds,
  selectLayersById,
  selectActiveLayerId,
  selectActiveLayer,
  selectLayerById,

  selectGroupIds,
  selectGroupsById,
  selectGroupById,

  selectAllObjects,
  selectAllFeatures,
  selectAllLayers,
  selectAllGroups,
  selectVisibleObjectIds,
  selectLockedObjectIds,
  selectSelectedObjects,

  selectHistory,
  selectCanUndo,
  selectCanRedo,
  selectUndoCount,
  selectRedoCount,
  selectUndoLabel,
  selectRedoLabel,
  selectActiveTransaction,
  selectHasActiveTransaction,

  selectActiveTool,
  selectTransformMode,
  selectCoordinateSystem,
  selectViewportMode,
  selectCameraPreferences,
  selectGridPreferences,
  selectSnappingPreferences,
  selectWorkspaceLayout,
  selectPanelVisibility,
  selectDisplayLengthUnit,
  selectDisplayAngleUnit,

  selectAutosave,
  selectAutosaveStatus,
  selectLastSavedAt,
  selectIsWorkspaceSaving,
  selectCanAutosave,
  selectRecoveryState,

  selectGeometryCacheVersion,
  selectPendingGeometryJobs,
  selectPendingGeometryJobCount,
  selectIsGeometryProcessing,
  selectStaleObjectIds,
});

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default useWorkspaceStore;

/* =========================================================
   IMPLEMENTATION AND INTEGRATION NOTES

   1. Canonical geometry units are millimetres and radians.
      The workspace uses a right-handed Z-up coordinate
      system with an XY default grid.

   2. Z-up and XY defaults intentionally override the
      conflicting Y-up/XZ storage preference fallbacks.

   3. Zustand persist middleware is deliberately excluded.
      IndexedDB recovery and persistence services will
      manage validated snapshots in later steps.

   4. History uses bounded document snapshots. The selected
      history memory budget is 32 MB. Large commands may
      exceed this budget and therefore not remain undoable.

   5. Geometry invalidation is conservative. Document
      commands invalidate outstanding worker requests.
      Fine-grained cache invalidation is a later optimization.

   6. CAD tools currently represent workspace commands and
      modelling intent. Actual extrusion, Boolean operations,
      mirroring, arrays, gemstone geometry and other exact
      operations require the OpenCascade kernel implementation.

   7. Euler rotation values are stored in radians. Local/world
      matrix composition, group pivots, surface snapping and
      camera pole handling belong to the viewport and
      transformation engine.

   8. Parametric objects must be duplicated through a future
      duplicate feature. Standalone duplication does not copy
      native geometry or authoritative geometry artifacts.

   9. Feature-specific parameter schemas, material references,
      gemstone references and setting references require
      validation by their respective domain modules.

   10. Suppression marks dependent results stale. Actual
       suppression evaluation and regeneration require the
       feature graph evaluator.

   11. Worker result metadata is not proof of valid B-rep
       geometry or manufacturing approval.

   12. Autosave and recovery actions implement state transitions
       and snapshot contracts. Scheduling, retry execution,
       IndexedDB writes and remote API persistence are not
       implemented in this file.

   13. registerWorkspaceStoreService() must be called during
       application initialization. External geometry cleanup
       adapters must be registered with the runtime services.

   14. Frontend authorization and immutable revision guards
       are application controls, not security boundaries.
       Server-side authorization remains mandatory.

   15. Recovery creates a draft and never overwrites an
       approved revision. Server-backed draft creation
       requires backend authorization.

   16. This foundation uses an explicit workspace document
       schema. A project schema adapter may be required
       if the existing project schema uses different field
       names or revision structures.

   17. The exact existing project.schema.js and cadConstants.js
       exports could not be retrieved for verification.
       Compatibility adapters are included, but integration
       must be checked against the local repository.

   18. Existing files have not been modified. Syntax, lint,
       dependency compatibility and runtime tests have not
       been executed against the local application.

   19. Full session-generation isolation for asynchronous
       cleanup requires the Redux session service and
       external CAD runtime to share a session identity.

   20. The default store exposes Zustand's standard setState
       API. Application components must use validated
       workspace actions rather than directly mutating state.
========================================================= */

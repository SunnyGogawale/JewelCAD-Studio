import { z } from 'zod';

import appConfig from '../../config/appConfig.js';

import * as storageConstants from '../../constants/storageKeys.js';

import * as projectSchemas from '../../schemas/project.schema.js';

import * as reduxStore from '../../store/index.js';

import useWorkspaceStore from '../../workspaceStore/useWorkspaceStore.js';

/* =========================================================
   STORAGE SERVICE CONSTANTS
========================================================= */

export const STORAGE_SERVICE_VERSION = 1;

export const STORAGE_TYPES = Object.freeze({
  LOCAL: 'localStorage',
  SESSION: 'sessionStorage',
});

export const STORAGE_SCOPES = Object.freeze({
  GLOBAL: 'global',
  USER: 'user',
  ORGANIZATION: 'organization',
  PROJECT: 'project',
  WORKSPACE: 'workspace',
});

export const STORAGE_OPERATIONS = Object.freeze({
  READ: 'read',
  WRITE: 'write',
  REMOVE: 'remove',
  CLEAR: 'clear',
  MIGRATE: 'migrate',
  CLEANUP: 'cleanup',
});

export const STORAGE_EVENTS = Object.freeze({
  CREATED: 'created',
  UPDATED: 'updated',
  REMOVED: 'removed',
  EXPIRED: 'expired',
  MIGRATED: 'migrated',
  CLEARED: 'cleared',
  EXTERNAL_CHANGE: 'external-change',
});

export const STORAGE_ERROR_CODES = Object.freeze({
  DISABLED: 'STORAGE_DISABLED',
  UNAVAILABLE: 'STORAGE_UNAVAILABLE',
  INVALID_TYPE: 'STORAGE_INVALID_TYPE',
  INVALID_KEY: 'STORAGE_INVALID_KEY',
  INVALID_SCOPE: 'STORAGE_INVALID_SCOPE',
  INVALID_VALUE: 'STORAGE_INVALID_VALUE',
  INVALID_RECORD: 'STORAGE_INVALID_RECORD',
  INVALID_SCHEMA: 'STORAGE_INVALID_SCHEMA',
  INVALID_VERSION: 'STORAGE_INVALID_VERSION',
  INVALID_TTL: 'STORAGE_INVALID_TTL',
  INVALID_MIGRATION: 'STORAGE_INVALID_MIGRATION',
  FORBIDDEN_FIELD: 'STORAGE_FORBIDDEN_FIELD',
  QUOTA_EXCEEDED: 'STORAGE_QUOTA_EXCEEDED',
  VALUE_TOO_LARGE: 'STORAGE_VALUE_TOO_LARGE',
  SERIALIZATION_FAILED: 'STORAGE_SERIALIZATION_FAILED',
  DESERIALIZATION_FAILED: 'STORAGE_DESERIALIZATION_FAILED',
  MIGRATION_FAILED: 'STORAGE_MIGRATION_FAILED',
  ACCESS_DENIED: 'STORAGE_ACCESS_DENIED',
  SESSION_CHANGED: 'STORAGE_SESSION_CHANGED',
  CONFLICT: 'STORAGE_CONFLICT',
  READ_FAILED: 'STORAGE_READ_FAILED',
  WRITE_FAILED: 'STORAGE_WRITE_FAILED',
  REMOVE_FAILED: 'STORAGE_REMOVE_FAILED',
  UNKNOWN_ERROR: 'STORAGE_UNKNOWN_ERROR',
});

export const STORAGE_LIMITS = Object.freeze({
  MAX_KEY_LENGTH: 2048,

  MAX_IDENTIFIER_LENGTH: 128,

  MAX_RECORD_BYTES: 256 * 1024,

  MAX_TOTAL_BYTES: 2 * 1024 * 1024,

  MAX_STRING_LENGTH: 4096,

  MAX_ARRAY_LENGTH: 256,

  MAX_OBJECT_PROPERTIES: 256,

  MAX_DEPTH: 16,

  MAX_NODES: 10000,

  MAX_RECORDS: 500,

  MAX_MIGRATION_STEPS: 20,

  MAX_TTL_MS: 365 * 24 * 60 * 60 * 1000,

  MIN_TTL_MS: 1000,

  MAX_LISTENERS: 100,

  DEFAULT_CACHE_TTL_MS: 24 * 60 * 60 * 1000,
});

/* =========================================================
   CENTRALIZED STORAGE CONFIGURATION
========================================================= */

export const STORAGE_SERVICE_CONFIG = Object.freeze({
  enabled: appConfig.storage.localPreferences,

  namespace: storageConstants.STORAGE_NAMESPACE,

  schemaVersion: storageConstants.STORAGE_SCHEMA_VERSION,

  themePersistence: appConfig.storage.persistence.theme,

  workspaceLayoutPersistence: appConfig.storage.persistence.workspaceLayout,

  cameraPersistence: appConfig.storage.persistence.cameraPreferences,

  gridPersistence: appConfig.storage.persistence.gridPreferences,

  namespaceByUser: appConfig.storage.policy.namespaceByUser,

  clearUserDataOnLogout: appConfig.storage.policy.clearUserDataOnLogout,

  crossTabSynchronization: true,

  automaticExpirationCleanup: true,

  automaticQuotaCleanup: true,

  allowMemoryFallback: false,

  persistAuthenticationTokens: false,

  persistPasswords: false,

  persistNativeKernelHandles: false,

  persistAuthoritativeGeometry: false,

  persistDerivedMesh: false,

  persistRecoverySnapshots: false,

  frontendIsSecurityBoundary: false,
});

/* =========================================================
   STORAGE ERROR CLASS
========================================================= */

export class StorageServiceError extends Error {
  constructor(code, message, { operation = null, storageType = null, retryable = false } = {}) {
    super(message);

    this.name = 'StorageServiceError';

    this.code = code;

    this.operation = operation;

    this.storageType = storageType;

    this.retryable = retryable;

    this.timestamp = Date.now();
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      operation: this.operation,
      storageType: this.storageType,
      retryable: this.retryable,
      timestamp: this.timestamp,
    };
  }
}

function assertStorage(condition, code, message) {
  if (!condition) {
    throw new StorageServiceError(code, message);
  }
}

/* =========================================================
   GENERAL UTILITIES
========================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
}

function cloneValue(value) {
  return structuredClone(value);
}

function getByteLength(value) {
  return new TextEncoder().encode(value).byteLength;
}

function getStorageBytes(key, value) {
  // Conservative accounting for UTF-16 browser storage.
  return (key.length + value.length) * 2;
}

function createRecordId() {
  assertStorage(
    typeof globalThis.crypto?.randomUUID === 'function',
    STORAGE_ERROR_CODES.UNAVAILABLE,
    'Secure identifier generation is unavailable.',
  );

  return globalThis.crypto.randomUUID();
}

function isValidTimestamp(value) {
  return Number.isSafeInteger(value) && value >= 0 && value <= 8640000000000000;
}

function normalizeFieldName(value) {
  return String(value)
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
}

/* =========================================================
   STORAGE TYPE VALIDATION
========================================================= */

export function isValidStorageType(type) {
  return Object.values(STORAGE_TYPES).includes(type);
}

export function validateStorageType(type) {
  assertStorage(
    isValidStorageType(type),
    STORAGE_ERROR_CODES.INVALID_TYPE,
    'Unsupported browser storage type.',
  );

  return type;
}

/* =========================================================
   STORAGE IDENTIFIER VALIDATION
========================================================= */

export function validateStorageIdentifier(value, label = 'Storage identifier') {
  assertStorage(
    storageConstants.isValidStorageIdentifier(value) &&
      value.length <= STORAGE_LIMITS.MAX_IDENTIFIER_LENGTH,
    STORAGE_ERROR_CODES.INVALID_KEY,
    `${label} is invalid.`,
  );

  return value;
}

/* =========================================================
   FORBIDDEN STORAGE FIELDS
========================================================= */

export const FORBIDDEN_STORAGE_FIELDS = deepFreeze([
  ...storageConstants.FORBIDDEN_STORAGE_FIELDS,

  'token',
  'tokens',
  'credentials',
  'authentication',
  'authenticationToken',
  'accessToken',
  'refreshToken',
  'sessionToken',
  'csrfToken',
  'xsrfToken',
  'cookie',
  'cookies',
  'authorization',
  'authorizationHeader',
  'password',
  'passwordHash',
  'passwordSalt',
  'currentPassword',
  'newPassword',
  'confirmPassword',
  'otp',
  'pin',
  'secret',
  'apiKey',
  'apiSecret',
  'clientSecret',
  'privateKey',
  'encryptionKey',
  'creditCardNumber',
  'cardNumber',
  'cvv',

  'kernelHandle',
  'nativeHandle',
  'nativeObject',
  'nativeShape',
  'nativePointer',
  'wasmPointer',
  'wasmMemory',
  'webAssemblyMemory',
  'openCascadeHandle',
  'occtHandle',
  'topoDSShape',
  'shapeHandle',
  'geometryHandle',

  'geometry',
  'exactGeometry',
  'authoritativeGeometry',
  'brep',
  'brepData',
  'stepData',
  'cadObjects',
  'featureGraph',
  'features',
  'mesh',
  'meshes',
  'meshData',
  'meshBuffer',
  'vertexBuffer',
  'indexBuffer',
  'normalBuffer',
  'positions',
  'vertices',
  'triangles',
  'indices',
  'normals',
  'tessellation',
  'tessellatedMesh',
  'bufferGeometry',
  'arrayBuffer',
  'binaryData',
  'fileContent',
  'base64Data',
  'recoverySnapshot',
  'projectSnapshot',
  'undoHistory',
  'redoHistory',
]);

const forbiddenFieldSet = new Set(FORBIDDEN_STORAGE_FIELDS.map(normalizeFieldName));

export function isForbiddenStorageField(field) {
  if (typeof field !== 'string') {
    return true;
  }

  return (
    ['__proto__', 'constructor', 'prototype'].includes(field) ||
    forbiddenFieldSet.has(normalizeFieldName(field))
  );
}

/* =========================================================
   SENSITIVE STRING DETECTION
========================================================= */

const SENSITIVE_STRING_PATTERNS = Object.freeze([
  /^Bearer\s+\S+/i,

  /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/,

  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,

  /^data:[^,]+,/i,

  /^blob:/i,

  /^ISO-10303-21;/i,

  /CASCADE\s+Topology/i,
]);

export function containsSensitiveString(value) {
  return (
    typeof value === 'string' &&
    SENSITIVE_STRING_PATTERNS.some((pattern) => pattern.test(value.trim()))
  );
}

/* =========================================================
   SAFE STORAGE VALUE VALIDATION

   Only bounded JSON-compatible preference data is allowed.
   Native objects, binary data and geometry are rejected.
========================================================= */

export function validateSafeStorageValue(value) {
  const ancestors = new Set();

  let nodes = 0;

  function visit(current, depth) {
    nodes += 1;

    assertStorage(
      depth <= STORAGE_LIMITS.MAX_DEPTH && nodes <= STORAGE_LIMITS.MAX_NODES,
      STORAGE_ERROR_CODES.VALUE_TOO_LARGE,
      'Storage value exceeds structural limits.',
    );

    if (current === null || typeof current === 'boolean') {
      return;
    }

    if (typeof current === 'number') {
      assertStorage(
        Number.isFinite(current),
        STORAGE_ERROR_CODES.INVALID_VALUE,
        'Storage value contains a non-finite number.',
      );

      return;
    }

    if (typeof current === 'string') {
      assertStorage(
        current.length <= STORAGE_LIMITS.MAX_STRING_LENGTH,
        STORAGE_ERROR_CODES.VALUE_TOO_LARGE,
        'Storage string exceeds its permitted length.',
      );

      assertStorage(
        !containsSensitiveString(current),
        STORAGE_ERROR_CODES.FORBIDDEN_FIELD,
        'Sensitive or encoded binary data cannot be stored.',
      );

      return;
    }

    assertStorage(
      Array.isArray(current) || isPlainObject(current),
      STORAGE_ERROR_CODES.INVALID_VALUE,
      'Only JSON-compatible preference data is supported.',
    );

    assertStorage(
      !ancestors.has(current),
      STORAGE_ERROR_CODES.INVALID_VALUE,
      'Circular storage values are not supported.',
    );

    ancestors.add(current);

    if (Array.isArray(current)) {
      assertStorage(
        current.length <= STORAGE_LIMITS.MAX_ARRAY_LENGTH,
        STORAGE_ERROR_CODES.VALUE_TOO_LARGE,
        'Storage array exceeds its permitted length.',
      );

      assertStorage(
        Reflect.ownKeys(current).length === current.length + 1,
        STORAGE_ERROR_CODES.INVALID_VALUE,
        'Sparse or extended arrays are not supported.',
      );
    } else {
      assertStorage(
        Reflect.ownKeys(current).length <= STORAGE_LIMITS.MAX_OBJECT_PROPERTIES,
        STORAGE_ERROR_CODES.VALUE_TOO_LARGE,
        'Storage object has too many properties.',
      );
    }

    for (const key of Reflect.ownKeys(current)) {
      if (Array.isArray(current) && key === 'length') {
        continue;
      }

      assertStorage(
        typeof key === 'string' && !isForbiddenStorageField(key),
        STORAGE_ERROR_CODES.FORBIDDEN_FIELD,
        'Storage value contains a forbidden field.',
      );

      const descriptor = Object.getOwnPropertyDescriptor(current, key);

      assertStorage(
        descriptor?.enumerable && Object.hasOwn(descriptor, 'value'),
        STORAGE_ERROR_CODES.INVALID_VALUE,
        'Accessor properties cannot be persisted.',
      );

      visit(descriptor.value, depth + 1);
    }

    ancestors.delete(current);
  }

  visit(value, 0);

  return value;
}

export function isSafeStorageValue(value) {
  try {
    validateSafeStorageValue(value);

    return true;
  } catch {
    return false;
  }
}

/* =========================================================
   SAFE SERIALIZATION
========================================================= */

export function safeSerialize(value) {
  validateSafeStorageValue(value);

  let serialized;

  try {
    serialized = JSON.stringify(value);
  } catch {
    throw new StorageServiceError(
      STORAGE_ERROR_CODES.SERIALIZATION_FAILED,
      'Storage serialization failed.',
    );
  }

  assertStorage(
    typeof serialized === 'string',
    STORAGE_ERROR_CODES.SERIALIZATION_FAILED,
    'Storage value could not be serialized.',
  );

  assertStorage(
    getByteLength(serialized) <= STORAGE_LIMITS.MAX_RECORD_BYTES,
    STORAGE_ERROR_CODES.VALUE_TOO_LARGE,
    'Serialized storage record exceeds its permitted size.',
  );

  return serialized;
}

export function safeDeserialize(serialized) {
  assertStorage(
    typeof serialized === 'string',
    STORAGE_ERROR_CODES.DESERIALIZATION_FAILED,
    'Serialized storage data must be a string.',
  );

  assertStorage(
    getByteLength(serialized) <= STORAGE_LIMITS.MAX_RECORD_BYTES,
    STORAGE_ERROR_CODES.VALUE_TOO_LARGE,
    'Serialized storage data exceeds its permitted size.',
  );

  let parsed;

  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new StorageServiceError(
      STORAGE_ERROR_CODES.DESERIALIZATION_FAILED,
      'Stored data contains invalid JSON.',
    );
  }

  return validateSafeStorageValue(parsed);
}

/* =========================================================
   ZOD PREFERENCE SCHEMAS
========================================================= */

const finiteNumberSchema = z.number().finite();

const identifierSchema = z
  .string()
  .min(1)
  .max(STORAGE_LIMITS.MAX_IDENTIFIER_LENGTH)
  .refine(storageConstants.isValidStorageIdentifier, 'Invalid identifier.');

const timestampSchema = z.number().int().nonnegative().refine(isValidTimestamp);

const vector3Schema = z.tuple([finiteNumberSchema, finiteNumberSchema, finiteNumberSchema]);

const colorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

export const themePreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    mode: z.enum(['light', 'dark', 'system']),

    accentColor: colorSchema.nullable(),

    fontScale: finiteNumberSchema.min(0.75).max(2),

    highContrast: z.boolean(),

    reducedMotion: z.enum(['system', 'reduce', 'no-preference']),

    persist: z.boolean(),
  })
  .strict();

export const workspaceLayoutSchema = z
  .object({
    leftPanelWidth: finiteNumberSchema.min(48).max(600),

    rightPanelWidth: finiteNumberSchema.min(48).max(800),

    bottomPanelHeight: finiteNumberSchema.min(0).max(800),

    leftPanelCollapsed: z.boolean(),

    rightPanelCollapsed: z.boolean(),

    bottomPanelCollapsed: z.boolean(),
  })
  .strict();

export const workspacePanelVisibilitySchema = z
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
  .strict();

/* =========================================================
   CAMERA PREFERENCES

   JewelCAD uses right-handed coordinates and Z-up.
========================================================= */

export const cameraPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    type: z.enum(['perspective', 'orthographic']),

    preset: z.enum(['custom', 'front', 'back', 'top', 'bottom', 'left', 'right', 'isometric']),

    position: vector3Schema,

    target: vector3Schema,

    up: z.tuple([z.literal(0), z.literal(0), z.literal(1)]),

    zoom: finiteNumberSchema.min(0.001).max(1000),

    fov: finiteNumberSchema.min(1).max(179),

    near: finiteNumberSchema.positive(),

    far: finiteNumberSchema.positive(),

    orthographicScale: finiteNumberSchema.min(0.001).max(100000),

    enableDamping: z.boolean(),

    dampingFactor: finiteNumberSchema.min(0).max(1),

    enablePan: z.boolean(),

    enableRotate: z.boolean(),

    enableZoom: z.boolean(),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.far <= value.near) {
      context.addIssue({
        code: z.ZodIssueCode.custom,

        path: ['far'],

        message: 'Far clipping plane must exceed near plane.',
      });
    }

    const distance = Math.hypot(
      value.position[0] - value.target[0],
      value.position[1] - value.target[1],
      value.position[2] - value.target[2],
    );

    if (distance < appConfig.tolerances.geometryMm) {
      context.addIssue({
        code: z.ZodIssueCode.custom,

        path: ['position'],

        message: 'Camera position and target cannot coincide.',
      });
    }
  });

/* =========================================================
   GRID PREFERENCES
========================================================= */

export const gridPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    visible: z.boolean(),

    sizeMm: finiteNumberSchema.min(0.01).max(100000),

    divisions: z.number().int().min(1).max(10000),

    majorIntervalMm: finiteNumberSchema.positive(),

    plane: z.enum(['xy', 'xz', 'yz']),

    showAxes: z.boolean(),

    showOrigin: z.boolean(),

    showViewCube: z.boolean(),

    opacity: finiteNumberSchema.min(0).max(1),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.majorIntervalMm > value.sizeMm) {
      context.addIssue({
        code: z.ZodIssueCode.custom,

        path: ['majorIntervalMm'],

        message: 'Grid interval cannot exceed grid size.',
      });
    }
  });

/* =========================================================
   SNAPPING PREFERENCES
========================================================= */

export const snappingPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    enabled: z.boolean(),

    gridEnabled: z.boolean(),

    objectEnabled: z.boolean(),

    angleEnabled: z.boolean(),

    activeModes: z
      .array(
        z.enum([
          'grid',
          'endpoint',
          'midpoint',
          'center',
          'intersection',
          'nearest',
          'vertex',
          'edge',
          'face',
          'origin',
          'perpendicular',
          'tangent',
        ]),
      )
      .max(12),

    positionIncrementMm: finiteNumberSchema.min(0.0001).max(1000),

    rotationIncrementDeg: finiteNumberSchema.min(0.01).max(360),

    scaleIncrement: finiteNumberSchema.min(0.0001).max(100),

    tolerancePx: finiteNumberSchema.min(1).max(100),
  })
  .strict()
  .refine((value) => new Set(value.activeModes).size === value.activeModes.length, {
    path: ['activeModes'],

    message: 'Duplicate snapping modes are not permitted.',
  });

/* =========================================================
   MEASUREMENT PREFERENCES
========================================================= */

export const measurementPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    length: z.enum(['mm', 'cm', 'in']),

    angle: z.enum(['deg', 'rad']),

    mass: z.enum(['g', 'mg', 'kg', 'ozt']),

    gemstoneWeight: z.enum(['ct', 'g', 'mg']),

    precision: z
      .object({
        length: z.number().int().min(0).max(8),

        angle: z.number().int().min(0).max(8),

        area: z.number().int().min(0).max(8),

        volume: z.number().int().min(0).max(8),

        weight: z.number().int().min(0).max(8),

        currency: z.number().int().min(0).max(4),
      })
      .strict(),

    showUnits: z.boolean(),

    useGrouping: z.boolean(),

    trimTrailingZeros: z.boolean(),
  })
  .strict();

/* =========================================================
   GENERAL APPLICATION PREFERENCES
========================================================= */

export const generalPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    locale: z
      .string()
      .min(2)
      .max(35)
      .refine((value) => {
        try {
          Intl.getCanonicalLocales(value);

          return true;
        } catch {
          return false;
        }
      }),

    timezone: z
      .string()
      .min(1)
      .max(100)
      .refine((value) => {
        try {
          new Intl.DateTimeFormat('en', {
            timeZone: value,
          });

          return true;
        } catch {
          return false;
        }
      }),

    currency: z.string().regex(/^[A-Z]{3}$/),

    sidebarCollapsed: z.boolean(),

    tableDensity: z.enum(['compact', 'standard', 'comfortable']),

    defaultPageSize: z.number().int().min(1).max(100),
  })
  .strict();

/* =========================================================
   ACCESSIBILITY PREFERENCES
========================================================= */

export const accessibilityPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    reducedMotion: z.enum(['system', 'reduce', 'no-preference']),

    highContrast: z.boolean(),

    fontScale: finiteNumberSchema.min(0.75).max(2),

    keyboardNavigation: z.boolean(),
  })
  .strict();

/* =========================================================
   RENDERING PREFERENCES
========================================================= */

export const renderingPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    quality: z.enum(['preview', 'low', 'medium', 'high']),

    shadows: z.boolean(),

    reflections: z.boolean(),

    exposure: finiteNumberSchema.min(0.1).max(5),

    adaptiveQuality: z.boolean(),

    viewportMode: z.enum(['shaded', 'wireframe', 'solid', 'rendered', 'xray']),
  })
  .strict();

/* =========================================================
   AUTOSAVE AND RECOVERY PREFERENCES

   Preferences only. Actual snapshots belong in IndexedDB.
========================================================= */

export const autosavePreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    enabled: z.boolean(),

    intervalMs: z.number().int().min(5000).max(600000),

    warnOnUnsavedChanges: z.boolean(),
  })
  .strict();

export const recoveryPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    enabled: z.boolean(),

    promptOnStartup: z.boolean(),
  })
  .strict();

/* =========================================================
   NOTIFICATION PREFERENCES
========================================================= */

export const notificationPreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    enabled: z.boolean(),

    autosave: z.boolean(),

    recovery: z.boolean(),

    validation: z.boolean(),

    export: z.boolean(),
  })
  .strict();

/* =========================================================
   WORKSPACE PREFERENCES

   No CAD objects, feature graphs or command history.
========================================================= */

export const workspacePreferenceSchema = z
  .object({
    schemaVersion: z.literal(STORAGE_SERVICE_VERSION),

    activeTool: z.enum(['select', 'move', 'rotate', 'scale', 'measure']),

    coordinateSystem: z.enum(['world', 'local']),

    viewportMode: z.enum(['shaded', 'wireframe', 'solid', 'rendered', 'xray']),

    transformMode: z.enum(['translate', 'rotate', 'scale']),

    displayLengthUnit: z.enum(['mm', 'cm', 'in']),

    displayAngleUnit: z.enum(['deg', 'rad']),

    layout: workspaceLayoutSchema,

    panelVisibility: workspacePanelVisibilitySchema,

    camera: cameraPreferenceSchema,

    grid: gridPreferenceSchema,

    snapping: snappingPreferenceSchema,
  })
  .strict();

/* =========================================================
   PROJECT REFERENCE PREFERENCES

   Store identifiers only, never complete project metadata
   or authoritative project documents.
========================================================= */

export const projectReferenceSchema = z
  .object({
    projectId: identifierSchema,

    lastOpenedAt: timestampSchema,
  })
  .strict();

export const recentProjectsSchema = z
  .array(projectReferenceSchema)
  .max(20)
  .refine(
    (items) => new Set(items.map((item) => item.projectId)).size === items.length,
    'Duplicate project references are not permitted.',
  );

export const favoriteProjectsSchema = z
  .array(identifierSchema)
  .max(100)
  .refine(
    (items) => new Set(items).size === items.length,
    'Duplicate favorite projects are not permitted.',
  );

/* =========================================================
   SESSION UI PREFERENCES

   Authentication session identifiers are not persisted.
========================================================= */

export const sessionUiPreferenceSchema = z
  .object({
    activeProjectId: identifierSchema.nullable(),

    activeWorkspaceId: identifierSchema.nullable(),

    recoveryPromptDismissed: z.boolean(),

    lastActivityAt: timestampSchema,
  })
  .strict();

/* =========================================================
   DEFAULT PREFERENCES
========================================================= */

export const DEFAULT_THEME_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  mode: appConfig.theme.defaultMode,

  accentColor: null,

  fontScale: 1,

  highContrast: false,

  reducedMotion: 'system',

  persist: appConfig.theme.persistTheme,
});

export const DEFAULT_CAMERA_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  type: appConfig.camera.type,

  preset: 'isometric',

  position: [...appConfig.camera.position],

  target: [...appConfig.camera.target],

  // Explicitly preserve the PRD's Z-up convention.
  up: [0, 0, 1],

  zoom: 1,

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

export const DEFAULT_GRID_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  visible: appConfig.grid.visible,

  sizeMm: appConfig.grid.sizeMm,

  divisions: appConfig.grid.divisions,

  majorIntervalMm: appConfig.grid.majorIntervalMm,

  // XY is the default construction plane for Z-up CAD.
  plane: 'xy',

  showAxes: appConfig.grid.showAxes,

  showOrigin: appConfig.grid.showOrigin,

  showViewCube: appConfig.grid.showViewCube,

  opacity: 0.65,
});

export const DEFAULT_SNAPPING_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  enabled: true,

  gridEnabled: appConfig.grid.snapping.gridEnabled,

  objectEnabled: appConfig.grid.snapping.objectEnabled,

  angleEnabled: appConfig.grid.snapping.angleEnabled,

  activeModes: ['grid', 'endpoint', 'midpoint', 'center'],

  positionIncrementMm: appConfig.grid.snapping.positionMm,

  rotationIncrementDeg: appConfig.grid.snapping.rotationDeg,

  scaleIncrement: appConfig.grid.snapping.scale,

  tolerancePx: appConfig.grid.snapping.tolerancePx,
});

export const DEFAULT_MEASUREMENT_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  length: appConfig.measurement.display.length,

  angle: appConfig.measurement.display.angle,

  mass: appConfig.measurement.canonical.mass,

  gemstoneWeight: appConfig.measurement.canonical.gemstoneWeight,

  precision: {
    ...appConfig.measurement.precision,
  },

  showUnits: true,

  useGrouping: true,

  trimTrailingZeros: false,
});

export const DEFAULT_GENERAL_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  locale: appConfig.app.locale,

  timezone: appConfig.app.timezone,

  currency: appConfig.app.currency,

  sidebarCollapsed: false,

  tableDensity: 'standard',

  defaultPageSize: appConfig.api.pagination.defaultPageSize,
});

export const DEFAULT_ACCESSIBILITY_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  reducedMotion: 'system',

  highContrast: false,

  fontScale: 1,

  keyboardNavigation: true,
});

export const DEFAULT_RENDERING_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  quality: appConfig.rendering.defaultQuality,

  shadows: appConfig.rendering.shadows.enabled,

  reflections: appConfig.rendering.reflections.enabled,

  exposure: appConfig.rendering.colorManagement.exposure,

  adaptiveQuality: appConfig.webgl.adaptiveQuality,

  viewportMode: 'shaded',
});

export const DEFAULT_AUTOSAVE_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  enabled: appConfig.autosave.enabled,

  intervalMs: appConfig.autosave.intervalMs,

  warnOnUnsavedChanges: appConfig.autosave.warnOnUnsavedChanges,
});

export const DEFAULT_RECOVERY_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  enabled: appConfig.recovery.enabled,

  promptOnStartup: appConfig.recovery.promptOnStartup,
});

export const DEFAULT_NOTIFICATION_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  enabled: true,

  autosave: true,

  recovery: true,

  validation: true,

  export: true,
});

export const DEFAULT_WORKSPACE_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SERVICE_VERSION,

  activeTool: 'select',

  coordinateSystem: 'world',

  viewportMode: 'shaded',

  transformMode: 'translate',

  displayLengthUnit: appConfig.measurement.display.length,

  displayAngleUnit: appConfig.measurement.display.angle,

  layout: {
    leftPanelWidth: appConfig.theme.layout.sidebarWidth,

    rightPanelWidth: appConfig.theme.layout.workspaceRightPanelWidth ?? 320,

    bottomPanelHeight: appConfig.theme.layout.workspaceBottomPanelHeight ?? 220,

    leftPanelCollapsed: false,

    rightPanelCollapsed: false,

    bottomPanelCollapsed: true,
  },

  panelVisibility: {
    toolbar: true,

    objectExplorer: true,

    propertiesPanel: true,

    featureTree: true,

    layerPanel: true,

    statusBar: true,

    viewCube: true,

    commandHistory: false,
  },

  camera: DEFAULT_CAMERA_PREFERENCES,

  grid: DEFAULT_GRID_PREFERENCES,

  snapping: DEFAULT_SNAPPING_PREFERENCES,
});

export const DEFAULT_SESSION_UI_PREFERENCES = deepFreeze({
  activeProjectId: null,

  activeWorkspaceId: null,

  recoveryPromptDismissed: false,

  lastActivityAt: 0,
});

/* =========================================================
   PREFERENCE TYPES
========================================================= */

export const PREFERENCE_TYPES = Object.freeze({
  THEME: 'theme',

  GENERAL: 'general',

  ACCESSIBILITY: 'accessibility',

  WORKSPACE: 'workspace',

  WORKSPACE_LAYOUT: 'workspace-layout',

  PANEL_VISIBILITY: 'panel-visibility',

  CAMERA: 'camera',

  GRID: 'grid',

  SNAPPING: 'snapping',

  MEASUREMENT: 'measurement',

  RENDERING: 'rendering',

  AUTOSAVE: 'autosave',

  RECOVERY: 'recovery',

  NOTIFICATIONS: 'notifications',

  RECENT_PROJECTS: 'recent-projects',

  FAVORITE_PROJECTS: 'favorite-projects',

  SESSION_UI: 'session-ui',
});

/* =========================================================
   PREFERENCE SCHEMA REGISTRY

   This allowlist prevents arbitrary application objects
   from entering browser key-value storage.
========================================================= */

const PREFERENCE_DEFINITIONS = Object.freeze({
  [PREFERENCE_TYPES.THEME]: {
    schema: themePreferenceSchema,

    defaults: DEFAULT_THEME_PREFERENCES,

    scopes: ['global', 'user'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: STORAGE_SERVICE_CONFIG.themePersistence,
  },

  [PREFERENCE_TYPES.GENERAL]: {
    schema: generalPreferenceSchema,

    defaults: DEFAULT_GENERAL_PREFERENCES,

    scopes: ['global', 'user'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: true,
  },

  [PREFERENCE_TYPES.ACCESSIBILITY]: {
    schema: accessibilityPreferenceSchema,

    defaults: DEFAULT_ACCESSIBILITY_PREFERENCES,

    scopes: ['global', 'user'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: true,
  },

  [PREFERENCE_TYPES.WORKSPACE]: {
    schema: workspacePreferenceSchema,

    defaults: DEFAULT_WORKSPACE_PREFERENCES,

    scopes: ['user', 'project', 'workspace'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled:
      STORAGE_SERVICE_CONFIG.workspaceLayoutPersistence &&
      STORAGE_SERVICE_CONFIG.cameraPersistence &&
      STORAGE_SERVICE_CONFIG.gridPersistence,
  },

  [PREFERENCE_TYPES.WORKSPACE_LAYOUT]: {
    schema: workspaceLayoutSchema,

    defaults: DEFAULT_WORKSPACE_PREFERENCES.layout,

    scopes: ['user', 'project', 'workspace'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: STORAGE_SERVICE_CONFIG.workspaceLayoutPersistence,
  },

  [PREFERENCE_TYPES.PANEL_VISIBILITY]: {
    schema: workspacePanelVisibilitySchema,

    defaults: DEFAULT_WORKSPACE_PREFERENCES.panelVisibility,

    scopes: ['user', 'project', 'workspace'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: STORAGE_SERVICE_CONFIG.workspaceLayoutPersistence,
  },

  [PREFERENCE_TYPES.CAMERA]: {
    schema: cameraPreferenceSchema,

    defaults: DEFAULT_CAMERA_PREFERENCES,

    scopes: ['user', 'project', 'workspace'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: STORAGE_SERVICE_CONFIG.cameraPersistence,
  },

  [PREFERENCE_TYPES.GRID]: {
    schema: gridPreferenceSchema,

    defaults: DEFAULT_GRID_PREFERENCES,

    scopes: ['user', 'project', 'workspace'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: STORAGE_SERVICE_CONFIG.gridPersistence,
  },

  [PREFERENCE_TYPES.SNAPPING]: {
    schema: snappingPreferenceSchema,

    defaults: DEFAULT_SNAPPING_PREFERENCES,

    scopes: ['user', 'project', 'workspace'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: true,
  },

  [PREFERENCE_TYPES.MEASUREMENT]: {
    schema: measurementPreferenceSchema,

    defaults: DEFAULT_MEASUREMENT_PREFERENCES,

    scopes: ['global', 'user', 'project'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: true,
  },

  [PREFERENCE_TYPES.RENDERING]: {
    schema: renderingPreferenceSchema,

    defaults: DEFAULT_RENDERING_PREFERENCES,

    scopes: ['user', 'project', 'workspace'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: true,
  },

  [PREFERENCE_TYPES.AUTOSAVE]: {
    schema: autosavePreferenceSchema,

    defaults: DEFAULT_AUTOSAVE_PREFERENCES,

    scopes: ['user', 'project'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: true,
  },

  [PREFERENCE_TYPES.RECOVERY]: {
    schema: recoveryPreferenceSchema,

    defaults: DEFAULT_RECOVERY_PREFERENCES,

    scopes: ['user'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: true,
  },

  [PREFERENCE_TYPES.NOTIFICATIONS]: {
    schema: notificationPreferenceSchema,

    defaults: DEFAULT_NOTIFICATION_PREFERENCES,

    scopes: ['user'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: true,
  },

  [PREFERENCE_TYPES.RECENT_PROJECTS]: {
    schema: recentProjectsSchema,

    defaults: [],

    scopes: ['user', 'organization'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: true,

    enabled: true,
  },

  [PREFERENCE_TYPES.FAVORITE_PROJECTS]: {
    schema: favoriteProjectsSchema,

    defaults: [],

    scopes: ['user', 'organization'],

    storageType: STORAGE_TYPES.LOCAL,

    evictable: false,

    enabled: true,
  },

  [PREFERENCE_TYPES.SESSION_UI]: {
    schema: sessionUiPreferenceSchema,

    defaults: DEFAULT_SESSION_UI_PREFERENCES,

    scopes: ['user'],

    storageType: STORAGE_TYPES.SESSION,

    evictable: true,

    enabled: true,
  },
});

export function getPreferenceDefinition(type) {
  assertStorage(
    typeof type === 'string' && Object.hasOwn(PREFERENCE_DEFINITIONS, type),
    STORAGE_ERROR_CODES.INVALID_SCHEMA,
    'Unknown preference type.',
  );

  return PREFERENCE_DEFINITIONS[type];
}

export function getDefaultPreference(type) {
  return cloneValue(getPreferenceDefinition(type).defaults);
}

/* =========================================================
   PROJECT SCHEMA INTEGRATION

   The local allowlist remains authoritative for storage.
   Optional existing project schemas may add validation.
========================================================= */

function validateExistingProjectSchema(type, value) {
  if (type !== PREFERENCE_TYPES.WORKSPACE) {
    return value;
  }

  const existingSchema =
    projectSchemas.workspacePreferencesSchema ?? projectSchemas.workspacePreferenceSchema;

  if (typeof existingSchema?.safeParse !== 'function') {
    return value;
  }

  const result = existingSchema.safeParse(value);

  assertStorage(
    result.success,
    STORAGE_ERROR_CODES.INVALID_SCHEMA,
    'Workspace preferences do not match the project schema.',
  );

  // Never persist additional fields introduced by transforms.
  return value;
}

export function validatePreference(type, value) {
  const definition = getPreferenceDefinition(type);

  validateSafeStorageValue(value);

  const result = definition.schema.safeParse(value);

  assertStorage(
    result.success,
    STORAGE_ERROR_CODES.INVALID_SCHEMA,
    'Preference data failed schema validation.',
  );

  validateExistingProjectSchema(type, result.data);

  validateSafeStorageValue(result.data);

  return result.data;
}

/* =========================================================
   STORAGE SCOPE SCHEMA
========================================================= */

export const storageScopeSchema = z.discriminatedUnion('scope', [
  z
    .object({
      scope: z.literal('global'),
    })
    .strict(),

  z
    .object({
      scope: z.literal('user'),

      userId: identifierSchema,

      organizationId: identifierSchema.nullable(),
    })
    .strict(),

  z
    .object({
      scope: z.literal('organization'),

      userId: identifierSchema,

      organizationId: identifierSchema,
    })
    .strict(),

  z
    .object({
      scope: z.literal('project'),

      userId: identifierSchema,

      organizationId: identifierSchema.nullable(),

      projectId: identifierSchema,
    })
    .strict(),

  z
    .object({
      scope: z.literal('workspace'),

      userId: identifierSchema,

      organizationId: identifierSchema.nullable(),

      projectId: identifierSchema,

      workspaceId: identifierSchema,
    })
    .strict(),
]);

export const GLOBAL_STORAGE_SCOPE = Object.freeze({
  scope: STORAGE_SCOPES.GLOBAL,
});

export function validateStorageScope(scope) {
  validateSafeStorageValue(scope);

  const result = storageScopeSchema.safeParse(scope);

  assertStorage(result.success, STORAGE_ERROR_CODES.INVALID_SCOPE, 'Invalid storage scope.');

  return result.data;
}

export function createUserStorageScope({ userId, organizationId = null }) {
  return validateStorageScope({
    scope: STORAGE_SCOPES.USER,

    userId,

    organizationId,
  });
}

export function createOrganizationStorageScope({ userId, organizationId }) {
  return validateStorageScope({
    scope: STORAGE_SCOPES.ORGANIZATION,

    userId,

    organizationId,
  });
}

export function createProjectStorageScope({ userId, organizationId = null, projectId }) {
  return validateStorageScope({
    scope: STORAGE_SCOPES.PROJECT,

    userId,

    organizationId,

    projectId,
  });
}

export function createWorkspaceStorageScope({
  userId,
  organizationId = null,
  projectId,
  workspaceId,
}) {
  return validateStorageScope({
    scope: STORAGE_SCOPES.WORKSPACE,

    userId,

    organizationId,

    projectId,

    workspaceId,
  });
}

/* =========================================================
   SCOPED STORAGE KEY BUILDERS

   Organization IDs are encoded as distinct path segments.
   Null organizations cannot collide with actual IDs.
========================================================= */

function getOrganizationSegments(organizationId) {
  return organizationId === null ? ['personal'] : ['organization', organizationId];
}

export function buildPreferenceStorageKey(type, scope = GLOBAL_STORAGE_SCOPE) {
  const definition = getPreferenceDefinition(type);

  const normalizedScope = validateStorageScope(scope);

  assertStorage(
    definition.scopes.includes(normalizedScope.scope),
    STORAGE_ERROR_CODES.INVALID_SCOPE,
    'Preference type is not permitted in this scope.',
  );

  if (normalizedScope.scope === STORAGE_SCOPES.GLOBAL) {
    return storageConstants.buildGlobalStorageKey('preferences', 'service', type);
  }

  const segments = [...getOrganizationSegments(normalizedScope.organizationId)];

  if (
    normalizedScope.scope === STORAGE_SCOPES.PROJECT ||
    normalizedScope.scope === STORAGE_SCOPES.WORKSPACE
  ) {
    segments.push('project', normalizedScope.projectId);
  }

  if (normalizedScope.scope === STORAGE_SCOPES.WORKSPACE) {
    segments.push('workspace', normalizedScope.workspaceId);
  }

  segments.push('preferences', 'service', normalizedScope.scope, type);

  const key = storageConstants.buildUserStorageKey(
    normalizedScope.userId,

    ...segments,
  );

  assertStorage(
    key.length <= STORAGE_LIMITS.MAX_KEY_LENGTH,
    STORAGE_ERROR_CODES.INVALID_KEY,
    'Generated storage key is too long.',
  );

  return key;
}

export function buildUserPreferencePrefix(userId) {
  validateStorageIdentifier(userId, 'User ID');

  return `${storageConstants.buildUserStorageKey(userId)}:`;
}

/* =========================================================
   STORAGE RECORD SCHEMA
========================================================= */

export const storageRecordSchema = z
  .object({
    id: identifierSchema,

    key: z.string().min(1).max(STORAGE_LIMITS.MAX_KEY_LENGTH),

    schemaVersion: z.number().int().positive(),

    type: z.enum(Object.values(PREFERENCE_TYPES)),

    storageType: z.enum([STORAGE_TYPES.LOCAL, STORAGE_TYPES.SESSION]),

    scope: storageScopeSchema,

    value: z.unknown(),

    revision: z.number().int().positive(),

    createdAt: timestampSchema,

    updatedAt: timestampSchema,

    expiresAt: timestampSchema.nullable(),

    evictable: z.boolean(),
  })
  .strict()
  .superRefine((record, context) => {
    if (record.updatedAt < record.createdAt) {
      context.addIssue({
        code: z.ZodIssueCode.custom,

        path: ['updatedAt'],

        message: 'Invalid record timestamp.',
      });
    }

    if (record.expiresAt !== null && record.expiresAt <= record.updatedAt) {
      context.addIssue({
        code: z.ZodIssueCode.custom,

        path: ['expiresAt'],

        message: 'Invalid expiration timestamp.',
      });
    }
  });

/* =========================================================
   TTL VALIDATION
========================================================= */

export function validateStorageTTL(ttlMs) {
  if (ttlMs === null || ttlMs === undefined) {
    return null;
  }

  assertStorage(
    Number.isSafeInteger(ttlMs) &&
      ttlMs >= STORAGE_LIMITS.MIN_TTL_MS &&
      ttlMs <= STORAGE_LIMITS.MAX_TTL_MS,
    STORAGE_ERROR_CODES.INVALID_TTL,
    'Invalid storage expiration duration.',
  );

  return ttlMs;
}

export function calculateStorageExpiration(ttlMs, now = Date.now()) {
  const validatedTTL = validateStorageTTL(ttlMs);

  return validatedTTL === null ? null : now + validatedTTL;
}

export function isStorageRecordExpired(record, now = Date.now()) {
  return record.expiresAt !== null && record.expiresAt <= now;
}

/* =========================================================
   STORAGE RECORD VALIDATION
========================================================= */

export function validatePreferenceRecord(
  record,
  {
    expectedKey = null,

    expectedStorageType = null,

    allowOlderVersion = false,
  } = {},
) {
  validateSafeStorageValue(record);

  const result = storageRecordSchema.safeParse(record);

  assertStorage(
    result.success,
    STORAGE_ERROR_CODES.INVALID_RECORD,
    'Invalid preference storage record.',
  );

  const parsed = result.data;

  assertStorage(
    parsed.schemaVersion === STORAGE_SERVICE_VERSION ||
      (allowOlderVersion && parsed.schemaVersion < STORAGE_SERVICE_VERSION),
    STORAGE_ERROR_CODES.INVALID_VERSION,
    'Unsupported preference storage version.',
  );

  const definition = getPreferenceDefinition(parsed.type);

  assertStorage(
    definition.storageType === parsed.storageType && definition.evictable === parsed.evictable,
    STORAGE_ERROR_CODES.INVALID_RECORD,
    'Stored preference policy does not match its definition.',
  );

  const generatedKey = buildPreferenceStorageKey(
    parsed.type,

    parsed.scope,
  );

  assertStorage(
    generatedKey === parsed.key && (expectedKey === null || expectedKey === parsed.key),
    STORAGE_ERROR_CODES.INVALID_KEY,
    'Storage record key does not match its scope.',
  );

  assertStorage(
    expectedStorageType === null || expectedStorageType === parsed.storageType,
    STORAGE_ERROR_CODES.INVALID_TYPE,
    'Storage record belongs to another storage type.',
  );

  if (parsed.schemaVersion === STORAGE_SERVICE_VERSION) {
    parsed.value = validatePreference(parsed.type, parsed.value);
  }

  return parsed;
}

/* =========================================================
   STORAGE RECORD FACTORY
========================================================= */

export function createPreferenceRecord({
  type,

  scope,

  value,

  previousRecord = null,

  ttlMs = null,

  now = Date.now(),
}) {
  const definition = getPreferenceDefinition(type);

  const normalizedScope = validateStorageScope(scope);

  const key = buildPreferenceStorageKey(type, normalizedScope);

  const updatedAt = Math.max(now, previousRecord?.updatedAt ?? 0);

  const record = {
    id: previousRecord?.id ?? createRecordId(),

    key,

    schemaVersion: STORAGE_SERVICE_VERSION,

    type,

    storageType: definition.storageType,

    scope: normalizedScope,

    value: validatePreference(type, value),

    revision: (previousRecord?.revision ?? 0) + 1,

    createdAt: previousRecord?.createdAt ?? updatedAt,

    updatedAt,

    expiresAt: calculateStorageExpiration(ttlMs, updatedAt),

    evictable: definition.evictable,
  };

  return validatePreferenceRecord(record);
}

/* =========================================================
   STORAGE ERROR NORMALIZATION
========================================================= */

export function isStorageQuotaExceeded(error) {
  return Boolean(
    error?.name === 'QuotaExceededError' ||
    error?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    error?.code === 22 ||
    error?.code === 1014 ||
    error?.code === STORAGE_ERROR_CODES.QUOTA_EXCEEDED,
  );
}

export function normalizeStorageError(
  error,
  {
    operation = null,

    storageType = null,
  } = {},
) {
  if (error instanceof StorageServiceError) {
    return error;
  }

  if (isStorageQuotaExceeded(error)) {
    return new StorageServiceError(
      STORAGE_ERROR_CODES.QUOTA_EXCEEDED,
      'Browser storage quota has been exceeded.',
      {
        operation,

        storageType,

        retryable: true,
      },
    );
  }

  if (error?.name === 'SecurityError') {
    return new StorageServiceError(
      STORAGE_ERROR_CODES.ACCESS_DENIED,
      'Browser storage access was denied.',
      {
        operation,

        storageType,
      },
    );
  }

  const operationCodes = {
    read: STORAGE_ERROR_CODES.READ_FAILED,

    write: STORAGE_ERROR_CODES.WRITE_FAILED,

    remove: STORAGE_ERROR_CODES.REMOVE_FAILED,

    migrate: STORAGE_ERROR_CODES.MIGRATION_FAILED,
  };

  return new StorageServiceError(
    operationCodes[operation] ?? STORAGE_ERROR_CODES.UNKNOWN_ERROR,

    'The browser storage operation failed.',

    {
      operation,

      storageType,
    },
  );
}

/* =========================================================
   BROWSER STORAGE RESOLUTION
========================================================= */

export function resolveBrowserStorage(type) {
  validateStorageType(type);

  try {
    if (typeof window === 'undefined') {
      return null;
    }

    return window[type] ?? null;
  } catch {
    return null;
  }
}

/* =========================================================
   STORAGE AVAILABILITY DETECTION
========================================================= */

export function detectStorageAvailability(storage) {
  if (!storage) {
    return Object.freeze({
      available: false,

      readable: false,

      writable: false,

      quotaExceeded: false,
    });
  }

  let readable = false;

  let probeKey = null;

  try {
    const length = storage.length;

    readable = Number.isInteger(length);

    probeKey = `${STORAGE_SERVICE_CONFIG.namespace}:probe:${createRecordId()}`;

    storage.setItem(probeKey, '1');

    const writable = storage.getItem(probeKey) === '1';

    storage.removeItem(probeKey);

    return Object.freeze({
      available: readable && writable,

      readable,

      writable,

      quotaExceeded: false,
    });
  } catch (error) {
    if (probeKey !== null) {
      try {
        storage.removeItem(probeKey);
      } catch {
        // Probe cleanup is best effort.
      }
    }

    return Object.freeze({
      available: readable,

      readable,

      writable: false,

      quotaExceeded: isStorageQuotaExceeded(error),
    });
  }
}

/* =========================================================
   STORAGE MIGRATION REGISTRY

   Version 1 is the initial service record format.
   No historical formats are assumed or migrated implicitly.
========================================================= */

export function createStorageMigrationRegistry() {
  const migrations = new Map();

  function register({ fromVersion, toVersion, migrate }) {
    assertStorage(
      Number.isSafeInteger(fromVersion) &&
        fromVersion > 0 &&
        toVersion === fromVersion + 1 &&
        typeof migrate === 'function',
      STORAGE_ERROR_CODES.INVALID_MIGRATION,
      'Invalid storage migration definition.',
    );

    assertStorage(
      !migrations.has(fromVersion),
      STORAGE_ERROR_CODES.INVALID_MIGRATION,
      'A migration already exists for this version.',
    );

    migrations.set(
      fromVersion,

      Object.freeze({
        fromVersion,

        toVersion,

        migrate,
      }),
    );

    return () => {
      migrations.delete(fromVersion);
    };
  }

  function migrateRecord(record, targetVersion = STORAGE_SERVICE_VERSION) {
    let current = cloneValue(record);

    const originalIdentity = {
      id: current.id,

      key: current.key,

      type: current.type,

      scope: JSON.stringify(current.scope),

      storageType: current.storageType,
    };

    let steps = 0;

    assertStorage(
      Number.isSafeInteger(current.schemaVersion) &&
        current.schemaVersion > 0 &&
        current.schemaVersion <= targetVersion,
      STORAGE_ERROR_CODES.INVALID_VERSION,
      'Storage record version cannot be migrated.',
    );

    while (current.schemaVersion < targetVersion) {
      steps += 1;

      assertStorage(
        steps <= STORAGE_LIMITS.MAX_MIGRATION_STEPS,
        STORAGE_ERROR_CODES.MIGRATION_FAILED,
        'Storage migration limit exceeded.',
      );

      const migration = migrations.get(current.schemaVersion);

      assertStorage(
        Boolean(migration),
        STORAGE_ERROR_CODES.INVALID_MIGRATION,
        'Required storage migration is unavailable.',
      );

      current = migration.migrate(cloneValue(current));

      validateSafeStorageValue(current);

      assertStorage(
        current.schemaVersion === migration.toVersion &&
          current.id === originalIdentity.id &&
          current.key === originalIdentity.key &&
          current.type === originalIdentity.type &&
          current.storageType === originalIdentity.storageType &&
          JSON.stringify(current.scope) === originalIdentity.scope,
        STORAGE_ERROR_CODES.MIGRATION_FAILED,
        'Migration changed protected record identity.',
      );
    }

    return current;
  }

  return Object.freeze({
    register,

    migrateRecord,

    has(version) {
      return migrations.has(version);
    },

    clear() {
      migrations.clear();
    },
  });
}

/* =========================================================
   IN-MEMORY STORAGE ADAPTER

   Intended for isolated tests only.
   Not used as an implicit browser storage fallback.
========================================================= */

export function createMemoryStorage({ maximumBytes = STORAGE_LIMITS.MAX_TOTAL_BYTES } = {}) {
  const records = new Map();

  function calculateBytes() {
    let bytes = 0;

    for (const [key, value] of records.entries()) {
      bytes += getStorageBytes(key, value);
    }

    return bytes;
  }

  return {
    get length() {
      return records.size;
    },

    key(index) {
      return [...records.keys()][index] ?? null;
    },

    getItem(key) {
      return records.get(String(key)) ?? null;
    },

    setItem(key, value) {
      const normalizedKey = String(key);

      const normalizedValue = String(value);

      const existingValue = records.get(normalizedKey);

      const existingBytes =
        existingValue === undefined ? 0 : getStorageBytes(normalizedKey, existingValue);

      const projectedBytes =
        calculateBytes() - existingBytes + getStorageBytes(normalizedKey, normalizedValue);

      if (projectedBytes > maximumBytes) {
        const error = new Error('Memory storage quota exceeded.');

        error.name = 'QuotaExceededError';

        throw error;
      }

      records.set(normalizedKey, normalizedValue);
    },

    removeItem(key) {
      records.delete(String(key));
    },

    clear() {
      records.clear();
    },
  };
}

/* =========================================================
   STORAGE EVENT BUS
========================================================= */

export function createStorageEventBus() {
  const listeners = new Set();

  function subscribe(listener) {
    assertStorage(
      typeof listener === 'function',
      STORAGE_ERROR_CODES.INVALID_VALUE,
      'Storage listener must be a function.',
    );

    assertStorage(
      listeners.size < STORAGE_LIMITS.MAX_LISTENERS,
      STORAGE_ERROR_CODES.INVALID_VALUE,
      'Storage listener limit exceeded.',
    );

    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }

  function publish(event) {
    const immutableEvent = deepFreeze(cloneValue(event));

    for (const listener of [...listeners]) {
      try {
        Promise.resolve(listener(immutableEvent)).catch(() => {
          // Listener errors cannot interrupt storage.
        });
      } catch {
        // Listener errors cannot interrupt storage.
      }
    }
  }

  return Object.freeze({
    subscribe,

    publish,

    clear() {
      listeners.clear();
    },

    getListenerCount() {
      return listeners.size;
    },
  });
}

/* =========================================================
   CENTRALIZED STORAGE SERVICE FACTORY
========================================================= */

export function createLocalStorageService({
  localStorage = resolveBrowserStorage(STORAGE_TYPES.LOCAL),

  sessionStorage = resolveBrowserStorage(STORAGE_TYPES.SESSION),

  eventTarget = typeof window !== 'undefined' ? window : null,

  config: overrides = {},

  clock = Date.now,

  migrations = createStorageMigrationRegistry(),

  onError = null,
} = {}) {
  const config = Object.freeze({
    ...STORAGE_SERVICE_CONFIG,

    ...overrides,
  });

  const adapters = {
    [STORAGE_TYPES.LOCAL]: localStorage,

    [STORAGE_TYPES.SESSION]: sessionStorage,
  };

  const events = createStorageEventBus();

  let disposed = false;

  let activeScope = null;

  let sessionGeneration = 0;

  let crossTabListenerAttached = false;

  /* -------------------------------------------------------
     Service state
  ------------------------------------------------------- */

  function assertAvailable() {
    assertStorage(
      config.enabled && !disposed,
      STORAGE_ERROR_CODES.DISABLED,
      'Preference storage service is disabled.',
    );
  }

  function reportError(error) {
    if (typeof onError !== 'function') {
      return;
    }

    try {
      Promise.resolve(onError(normalizeStorageError(error).toJSON())).catch(() => {
        // Error handlers are isolated.
      });
    } catch {
      // Error handlers are isolated.
    }
  }

  function getAdapter(type) {
    assertAvailable();

    validateStorageType(type);

    const adapter = adapters[type];

    assertStorage(
      Boolean(adapter),
      STORAGE_ERROR_CODES.UNAVAILABLE,
      'Requested browser storage is unavailable.',
    );

    return adapter;
  }

  /* -------------------------------------------------------
     Active session isolation
  ------------------------------------------------------- */

  function setActiveScope(scope) {
    assertAvailable();

    const normalizedScope = validateStorageScope(scope);

    assertStorage(
      normalizedScope.scope === STORAGE_SCOPES.USER,
      STORAGE_ERROR_CODES.INVALID_SCOPE,
      'The active session requires a user scope.',
    );

    sessionGeneration += 1;

    activeScope = deepFreeze(normalizedScope);

    return cloneValue(activeScope);
  }

  function clearActiveScope() {
    sessionGeneration += 1;

    activeScope = null;
  }

  function getActiveScope() {
    return activeScope ? cloneValue(activeScope) : null;
  }

  function captureSession() {
    return Object.freeze({
      generation: sessionGeneration,

      scope: getActiveScope(),
    });
  }

  function assertCurrentSession(snapshot) {
    assertStorage(
      snapshot?.generation === sessionGeneration,
      STORAGE_ERROR_CODES.SESSION_CHANGED,
      'The active storage session has changed.',
    );
  }

  function assertScopeAccess(scope) {
    const normalized = validateStorageScope(scope);

    if (normalized.scope === STORAGE_SCOPES.GLOBAL) {
      return normalized;
    }

    assertStorage(
      activeScope !== null &&
        activeScope.userId === normalized.userId &&
        activeScope.organizationId === normalized.organizationId,
      STORAGE_ERROR_CODES.ACCESS_DENIED,
      'Preference scope does not belong to the active user.',
    );

    return normalized;
  }

  /* -------------------------------------------------------
     Preference policy validation
  ------------------------------------------------------- */

  function resolvePreference(type, scope) {
    const definition = getPreferenceDefinition(type);

    const normalizedScope = assertScopeAccess(scope);

    assertStorage(
      definition.enabled,
      STORAGE_ERROR_CODES.DISABLED,
      'Persistence is disabled for this preference.',
    );

    return {
      definition,

      scope: normalizedScope,

      key: buildPreferenceStorageKey(type, normalizedScope),

      adapter: getAdapter(definition.storageType),
    };
  }

  /* -------------------------------------------------------
     Storage event publication

     Values are deliberately omitted from events.
     Subscribers must read through the scoped service.
  ------------------------------------------------------- */

  function publishEvent(event, record, source = 'local') {
    events.publish({
      event,

      source,

      key: record.key,

      type: record.type,

      scope: record.scope,

      storageType: record.storageType,

      revision: record.revision,

      timestamp: clock(),
    });
  }

  /* -------------------------------------------------------
     Raw storage access
  ------------------------------------------------------- */

  function readRaw(adapter, key, storageType) {
    try {
      return adapter.getItem(key);
    } catch (error) {
      throw normalizeStorageError(error, {
        operation: STORAGE_OPERATIONS.READ,

        storageType,
      });
    }
  }

  function removeRaw(adapter, key, storageType) {
    try {
      adapter.removeItem(key);
    } catch (error) {
      throw normalizeStorageError(error, {
        operation: STORAGE_OPERATIONS.REMOVE,

        storageType,
      });
    }
  }

  /* -------------------------------------------------------
     Managed record enumeration

     Unrelated origin storage and legacy keys are untouched.
  ------------------------------------------------------- */

  function listManagedRecords(storageType, { includeExpired = true } = {}) {
    const adapter = getAdapter(storageType);

    const records = [];

    const keys = [];

    for (let index = 0; index < adapter.length; index += 1) {
      const key = adapter.key(index);

      if (
        typeof key === 'string' &&
        key.startsWith(`${config.namespace}:v${config.schemaVersion}:`) &&
        key.includes(':preferences:service:')
      ) {
        keys.push(key);
      }
    }

    for (const key of keys) {
      try {
        const raw = readRaw(adapter, key, storageType);

        if (raw === null) {
          continue;
        }

        const record = validatePreferenceRecord(
          safeDeserialize(raw),

          {
            expectedKey: key,

            expectedStorageType: storageType,
          },
        );

        if (includeExpired || !isStorageRecordExpired(record, clock())) {
          records.push({
            record,

            raw,

            bytes: getStorageBytes(key, raw),
          });
        }
      } catch {
        // Invalid or future-version records are not
        // automatically deleted or interpreted.
      }
    }

    return records;
  }

  /* -------------------------------------------------------
     Expiration cleanup
  ------------------------------------------------------- */

  function cleanupExpired(storageType = STORAGE_TYPES.LOCAL) {
    const adapter = getAdapter(storageType);

    const records = listManagedRecords(storageType);

    let removed = 0;

    let releasedBytes = 0;

    for (const entry of records) {
      if (!isStorageRecordExpired(entry.record, clock())) {
        continue;
      }

      // Avoid deleting a record updated by another tab.
      if (readRaw(adapter, entry.record.key, storageType) !== entry.raw) {
        continue;
      }

      removeRaw(adapter, entry.record.key, storageType);

      removed += 1;

      releasedBytes += entry.bytes;

      publishEvent(STORAGE_EVENTS.EXPIRED, entry.record);
    }

    return {
      removed,

      releasedBytes,
    };
  }

  /* -------------------------------------------------------
     Storage usage statistics
  ------------------------------------------------------- */

  function getStorageUsage(storageType = STORAGE_TYPES.LOCAL) {
    const adapter = getAdapter(storageType);

    const prefix = `${config.namespace}:v${config.schemaVersion}:`;

    let managedBytes = 0;

    let managedRecords = 0;

    let originBytes = 0;

    for (let index = 0; index < adapter.length; index += 1) {
      const key = adapter.key(index);

      if (key === null) {
        continue;
      }

      const raw = adapter.getItem(key);

      if (raw === null) {
        continue;
      }

      const bytes = getStorageBytes(key, raw);

      originBytes += bytes;

      if (key.startsWith(prefix) && key.includes(':preferences:service:')) {
        managedBytes += bytes;

        managedRecords += 1;
      }
    }

    return Object.freeze({
      storageType,

      managedBytes,

      managedRecords,

      originBytes,

      maximumManagedBytes: STORAGE_LIMITS.MAX_TOTAL_BYTES,

      usagePercentage: Math.min(
        100,

        (managedBytes / STORAGE_LIMITS.MAX_TOTAL_BYTES) * 100,
      ),

      estimated: true,
    });
  }

  /* -------------------------------------------------------
     Quota management

     Only expired records and explicitly evictable records
     belonging to the active scope may be removed.
  ------------------------------------------------------- */

  function evictPreferences({
    storageType,

    requiredBytes = 0,

    excludedKey = null,

    forceOne = false,
  }) {
    const adapter = getAdapter(storageType);

    cleanupExpired(storageType);

    const candidates = listManagedRecords(storageType)
      .filter(({ record }) => {
        if (!record.evictable || record.key === excludedKey) {
          return false;
        }

        try {
          assertScopeAccess(record.scope);

          return true;
        } catch {
          return false;
        }
      })
      .sort((first, second) => first.record.updatedAt - second.record.updatedAt);

    let removed = 0;

    let releasedBytes = 0;

    for (const candidate of candidates) {
      if (releasedBytes >= requiredBytes && (!forceOne || removed > 0)) {
        break;
      }

      if (readRaw(adapter, candidate.record.key, storageType) !== candidate.raw) {
        continue;
      }

      removeRaw(adapter, candidate.record.key, storageType);

      removed += 1;

      releasedBytes += candidate.bytes;

      publishEvent(STORAGE_EVENTS.REMOVED, candidate.record, 'quota-cleanup');
    }

    return {
      removed,

      releasedBytes,
    };
  }

  /* -------------------------------------------------------
     Storage capacity validation
  ------------------------------------------------------- */

  function ensureCapacity(record, serialized, adapter) {
    const existing = readRaw(adapter, record.key, record.storageType);

    const existingBytes = existing === null ? 0 : getStorageBytes(record.key, existing);

    const additionalBytes = Math.max(
      0,

      getStorageBytes(record.key, serialized) - existingBytes,
    );

    let usage = getStorageUsage(record.storageType);

    const requiredBytes = Math.max(
      0,

      usage.managedBytes + additionalBytes - STORAGE_LIMITS.MAX_TOTAL_BYTES,
    );

    if (
      config.automaticQuotaCleanup &&
      (requiredBytes > 0 || usage.managedRecords >= STORAGE_LIMITS.MAX_RECORDS)
    ) {
      evictPreferences({
        storageType: record.storageType,

        requiredBytes,

        excludedKey: record.key,

        forceOne: existing === null && usage.managedRecords >= STORAGE_LIMITS.MAX_RECORDS,
      });

      usage = getStorageUsage(record.storageType);
    }

    assertStorage(
      usage.managedBytes + additionalBytes <= STORAGE_LIMITS.MAX_TOTAL_BYTES,
      STORAGE_ERROR_CODES.QUOTA_EXCEEDED,
      'JewelCAD preference storage limit exceeded.',
    );

    assertStorage(
      existing !== null || usage.managedRecords < STORAGE_LIMITS.MAX_RECORDS,
      STORAGE_ERROR_CODES.QUOTA_EXCEEDED,
      'Maximum preference record count exceeded.',
    );
  }

  /* -------------------------------------------------------
     Record persistence
  ------------------------------------------------------- */

  function persistRecord(record, { expectedRaw } = {}) {
    const adapter = getAdapter(record.storageType);

    const validatedRecord = validatePreferenceRecord(record);

    const serialized = safeSerialize(validatedRecord);

    ensureCapacity(validatedRecord, serialized, adapter);

    function write() {
      if (expectedRaw !== undefined) {
        assertStorage(
          readRaw(adapter, record.key, record.storageType) === expectedRaw,
          STORAGE_ERROR_CODES.CONFLICT,
          'Preference was changed by another operation.',
        );
      }

      adapter.setItem(record.key, serialized);
    }

    try {
      write();
    } catch (error) {
      if (!isStorageQuotaExceeded(error) || !config.automaticQuotaCleanup) {
        throw normalizeStorageError(error, {
          operation: STORAGE_OPERATIONS.WRITE,

          storageType: record.storageType,
        });
      }

      evictPreferences({
        storageType: record.storageType,

        requiredBytes: getStorageBytes(record.key, serialized),

        excludedKey: record.key,

        forceOne: true,
      });

      try {
        write();
      } catch (retryError) {
        throw normalizeStorageError(retryError, {
          operation: STORAGE_OPERATIONS.WRITE,

          storageType: record.storageType,
        });
      }
    }

    return cloneValue(validatedRecord);
  }

  /* -------------------------------------------------------
     Version migration
  ------------------------------------------------------- */

  function migrateStoredRecord(raw, record) {
    assertScopeAccess(record.scope);

    const migrated = migrations.migrateRecord(record, STORAGE_SERVICE_VERSION);

    const validated = validatePreferenceRecord({
      ...migrated,

      updatedAt: Math.max(migrated.updatedAt, clock()),

      revision: migrated.revision + 1,
    });

    const persisted = persistRecord(
      validated,

      {
        expectedRaw: raw,
      },
    );

    publishEvent(STORAGE_EVENTS.MIGRATED, persisted);

    return persisted;
  }

  /* -------------------------------------------------------
     Read preference record
  ------------------------------------------------------- */

  function getRecord(type, { scope = activeScope ?? GLOBAL_STORAGE_SCOPE } = {}) {
    const resolved = resolvePreference(type, scope);

    const raw = readRaw(
      resolved.adapter,

      resolved.key,

      resolved.definition.storageType,
    );

    if (raw === null) {
      return null;
    }

    let record = validatePreferenceRecord(
      safeDeserialize(raw),

      {
        expectedKey: resolved.key,

        expectedStorageType: resolved.definition.storageType,

        allowOlderVersion: true,
      },
    );

    assertScopeAccess(record.scope);

    if (isStorageRecordExpired(record, clock())) {
      if (
        config.automaticExpirationCleanup &&
        readRaw(resolved.adapter, resolved.key, resolved.definition.storageType) === raw
      ) {
        removeRaw(resolved.adapter, resolved.key, resolved.definition.storageType);

        publishEvent(STORAGE_EVENTS.EXPIRED, record);
      }

      return null;
    }

    if (record.schemaVersion < STORAGE_SERVICE_VERSION) {
      record = migrateStoredRecord(raw, record);
    }

    return cloneValue(record);
  }

  /* -------------------------------------------------------
     Read preference value
  ------------------------------------------------------- */

  function getPreference(
    type,
    {
      scope = activeScope ?? GLOBAL_STORAGE_SCOPE,

      fallbackToDefault = true,

      strict = false,
    } = {},
  ) {
    try {
      const record = getRecord(type, {
        scope,
      });

      if (record !== null) {
        return record.value;
      }
    } catch (error) {
      if (
        strict ||
        error?.code === STORAGE_ERROR_CODES.ACCESS_DENIED ||
        error?.code === STORAGE_ERROR_CODES.INVALID_SCOPE
      ) {
        throw error;
      }

      reportError(error);
    }

    return fallbackToDefault ? getDefaultPreference(type) : null;
  }

  /* -------------------------------------------------------
     Create or replace preference
  ------------------------------------------------------- */

  function setPreference(
    type,
    value,
    {
      scope = activeScope ?? GLOBAL_STORAGE_SCOPE,

      ttlMs = null,

      expectedRevision = undefined,
    } = {},
  ) {
    const resolved = resolvePreference(type, scope);

    const snapshot = captureSession();

    const raw = readRaw(
      resolved.adapter,

      resolved.key,

      resolved.definition.storageType,
    );

    let previousRecord = null;

    if (raw !== null) {
      previousRecord = validatePreferenceRecord(
        safeDeserialize(raw),

        {
          expectedKey: resolved.key,

          expectedStorageType: resolved.definition.storageType,
        },
      );

      if (isStorageRecordExpired(previousRecord, clock())) {
        previousRecord = null;
      }
    }

    if (expectedRevision !== undefined) {
      assertStorage(
        expectedRevision === (previousRecord?.revision ?? 0),
        STORAGE_ERROR_CODES.CONFLICT,
        'Preference revision no longer matches.',
      );
    }

    const record = createPreferenceRecord({
      type,

      scope: resolved.scope,

      value,

      previousRecord,

      ttlMs,

      now: clock(),
    });

    assertCurrentSession(snapshot);

    const persisted = persistRecord(
      record,

      {
        expectedRaw: raw,
      },
    );

    publishEvent(
      previousRecord ? STORAGE_EVENTS.UPDATED : STORAGE_EVENTS.CREATED,

      persisted,
    );

    return persisted;
  }

  /* -------------------------------------------------------
     Preference patching

     Nested objects are replaced explicitly rather than
     recursively merging arbitrary untrusted properties.
  ------------------------------------------------------- */

  function updatePreference(type, patch, options = {}) {
    assertStorage(
      isPlainObject(patch),
      STORAGE_ERROR_CODES.INVALID_VALUE,
      'Preference patch must be a plain object.',
    );

    validateSafeStorageValue(patch);

    const record = getRecord(type, options);

    const current = record?.value ?? getDefaultPreference(type);

    assertStorage(
      isPlainObject(current),
      STORAGE_ERROR_CODES.INVALID_VALUE,
      'This preference does not support object patches.',
    );

    const value = {
      ...current,

      ...patch,
    };

    const remainingTTL =
      record?.expiresAt === null || record?.expiresAt === undefined
        ? null
        : Math.max(
            STORAGE_LIMITS.MIN_TTL_MS,

            record.expiresAt - clock(),
          );

    return setPreference(
      type,
      value,

      {
        ...options,

        ttlMs: Object.hasOwn(options, 'ttlMs') ? options.ttlMs : remainingTTL,

        expectedRevision: record?.revision ?? 0,
      },
    );
  }

  /* -------------------------------------------------------
     Remove preference
  ------------------------------------------------------- */

  function removePreference(
    type,
    {
      scope = activeScope ?? GLOBAL_STORAGE_SCOPE,

      expectedRevision = undefined,
    } = {},
  ) {
    const resolved = resolvePreference(type, scope);

    const raw = readRaw(
      resolved.adapter,

      resolved.key,

      resolved.definition.storageType,
    );

    if (raw === null) {
      return false;
    }

    const record = validatePreferenceRecord(
      safeDeserialize(raw),

      {
        expectedKey: resolved.key,

        expectedStorageType: resolved.definition.storageType,
      },
    );

    if (expectedRevision !== undefined) {
      assertStorage(
        expectedRevision === record.revision,
        STORAGE_ERROR_CODES.CONFLICT,
        'Preference revision no longer matches.',
      );
    }

    assertStorage(
      readRaw(resolved.adapter, resolved.key, resolved.definition.storageType) === raw,
      STORAGE_ERROR_CODES.CONFLICT,
      'Preference changed before removal.',
    );

    removeRaw(resolved.adapter, resolved.key, resolved.definition.storageType);

    publishEvent(STORAGE_EVENTS.REMOVED, record);

    return true;
  }

  /* -------------------------------------------------------
     Preference existence
  ------------------------------------------------------- */

  function hasPreference(type, options = {}) {
    return getRecord(type, options) !== null;
  }

  /* -------------------------------------------------------
     Reset preference
  ------------------------------------------------------- */

  function resetPreference(type, options = {}) {
    return setPreference(
      type,

      getDefaultPreference(type),

      options,
    );
  }

  /* -------------------------------------------------------
     Theme persistence
  ------------------------------------------------------- */

  function getThemePreferences(options = {}) {
    return getPreference(PREFERENCE_TYPES.THEME, options);
  }

  function setThemePreferences(value, options = {}) {
    const validated = validatePreference(PREFERENCE_TYPES.THEME, value);

    if (!validated.persist) {
      removePreference(PREFERENCE_TYPES.THEME, options);

      return null;
    }

    return setPreference(PREFERENCE_TYPES.THEME, validated, options);
  }

  function getThemeMode(options = {}) {
    return getThemePreferences(options).mode;
  }

  function setThemeMode(mode, options = {}) {
    const current = getThemePreferences(options);

    return setThemePreferences(
      {
        ...current,

        mode,
      },

      options,
    );
  }

  /* -------------------------------------------------------
     Workspace layout persistence
  ------------------------------------------------------- */

  function getWorkspaceLayout(options = {}) {
    return getPreference(PREFERENCE_TYPES.WORKSPACE_LAYOUT, options);
  }

  function setWorkspaceLayout(value, options = {}) {
    return setPreference(PREFERENCE_TYPES.WORKSPACE_LAYOUT, value, options);
  }

  /* -------------------------------------------------------
     Camera persistence
  ------------------------------------------------------- */

  function getCameraPreferences(options = {}) {
    return getPreference(PREFERENCE_TYPES.CAMERA, options);
  }

  function setCameraPreferences(value, options = {}) {
    return setPreference(PREFERENCE_TYPES.CAMERA, value, options);
  }

  /* -------------------------------------------------------
     Grid persistence
  ------------------------------------------------------- */

  function getGridPreferences(options = {}) {
    return getPreference(PREFERENCE_TYPES.GRID, options);
  }

  function setGridPreferences(value, options = {}) {
    return setPreference(PREFERENCE_TYPES.GRID, value, options);
  }

  /* -------------------------------------------------------
     Measurement persistence
  ------------------------------------------------------- */

  function getMeasurementPreferences(options = {}) {
    return getPreference(PREFERENCE_TYPES.MEASUREMENT, options);
  }

  function setMeasurementPreferences(value, options = {}) {
    return setPreference(PREFERENCE_TYPES.MEASUREMENT, value, options);
  }

  /* -------------------------------------------------------
     Workspace preference persistence
  ------------------------------------------------------- */

  function getWorkspacePreferences(options = {}) {
    return getPreference(PREFERENCE_TYPES.WORKSPACE, options);
  }

  function setWorkspacePreferences(value, options = {}) {
    return setPreference(PREFERENCE_TYPES.WORKSPACE, value, options);
  }

  /* -------------------------------------------------------
     Recent project references
  ------------------------------------------------------- */

  function addRecentProject(projectId, options = {}) {
    validateStorageIdentifier(projectId, 'Project ID');

    const record = getRecord(PREFERENCE_TYPES.RECENT_PROJECTS, options);

    const current = record?.value ?? [];

    const updated = [
      {
        projectId,

        lastOpenedAt: clock(),
      },

      ...current.filter((item) => item.projectId !== projectId),
    ].slice(0, 20);

    return setPreference(
      PREFERENCE_TYPES.RECENT_PROJECTS,

      updated,

      {
        ...options,

        expectedRevision: record?.revision ?? 0,
      },
    );
  }

  function getRecentProjects(options = {}) {
    return getPreference(PREFERENCE_TYPES.RECENT_PROJECTS, options);
  }

  function removeRecentProject(projectId, options = {}) {
    validateStorageIdentifier(projectId);

    const record = getRecord(PREFERENCE_TYPES.RECENT_PROJECTS, options);

    if (!record) {
      return null;
    }

    return setPreference(
      PREFERENCE_TYPES.RECENT_PROJECTS,

      record.value.filter((item) => item.projectId !== projectId),

      {
        ...options,

        expectedRevision: record.revision,
      },
    );
  }

  /* -------------------------------------------------------
     Favorite project references
  ------------------------------------------------------- */

  function getFavoriteProjects(options = {}) {
    return getPreference(PREFERENCE_TYPES.FAVORITE_PROJECTS, options);
  }

  function toggleFavoriteProject(projectId, options = {}) {
    validateStorageIdentifier(projectId);

    const record = getRecord(PREFERENCE_TYPES.FAVORITE_PROJECTS, options);

    const current = record?.value ?? [];

    const updated = current.includes(projectId)
      ? current.filter((item) => item !== projectId)
      : [...current, projectId];

    return setPreference(
      PREFERENCE_TYPES.FAVORITE_PROJECTS,

      updated,

      {
        ...options,

        expectedRevision: record?.revision ?? 0,
      },
    );
  }

  /* -------------------------------------------------------
     Scoped preference cleanup

     Does not call localStorage.clear() or
     sessionStorage.clear().
  ------------------------------------------------------- */

  function clearScopedPreferences(
    scope,
    {
      storageTypes = [STORAGE_TYPES.LOCAL, STORAGE_TYPES.SESSION],

      includeDescendants = true,
    } = {},
  ) {
    const normalized = assertScopeAccess(scope);

    assertStorage(
      normalized.scope !== STORAGE_SCOPES.GLOBAL,
      STORAGE_ERROR_CODES.ACCESS_DENIED,
      'Global preferences require explicit removal.',
    );

    let removed = 0;

    const errors = [];

    function matches(recordScope) {
      if (
        recordScope.scope === STORAGE_SCOPES.GLOBAL ||
        recordScope.userId !== normalized.userId ||
        recordScope.organizationId !== normalized.organizationId
      ) {
        return false;
      }

      if (!includeDescendants) {
        return JSON.stringify(recordScope) === JSON.stringify(normalized);
      }

      if (
        normalized.scope === STORAGE_SCOPES.PROJECT ||
        normalized.scope === STORAGE_SCOPES.WORKSPACE
      ) {
        if (recordScope.projectId !== normalized.projectId) {
          return false;
        }
      }

      if (
        normalized.scope === STORAGE_SCOPES.WORKSPACE &&
        recordScope.workspaceId !== normalized.workspaceId
      ) {
        return false;
      }

      return true;
    }

    for (const storageType of storageTypes) {
      try {
        const adapter = getAdapter(storageType);

        const entries = listManagedRecords(storageType);

        for (const entry of entries) {
          if (!matches(entry.record.scope)) {
            continue;
          }

          if (readRaw(adapter, entry.record.key, storageType) !== entry.raw) {
            continue;
          }

          removeRaw(adapter, entry.record.key, storageType);

          removed += 1;

          publishEvent(STORAGE_EVENTS.REMOVED, entry.record, 'scope-cleanup');
        }
      } catch (error) {
        errors.push(normalizeStorageError(error).toJSON());
      }
    }

    return {
      removed,

      errors,

      success: errors.length === 0,
    };
  }

  /* -------------------------------------------------------
     Logout cleanup

     Remove all managed user preference keys, including
     malformed records that cannot be safely deserialized.
  ------------------------------------------------------- */

  function clearUserData({
    userId,

    organizationId = undefined,
  }) {
    validateStorageIdentifier(userId);

    assertStorage(
      activeScope?.userId === userId &&
        (organizationId === undefined || activeScope.organizationId === organizationId),
      STORAGE_ERROR_CODES.ACCESS_DENIED,
      'Cannot clear another active user’s preferences.',
    );

    const userPrefix = buildUserPreferencePrefix(userId);

    const prefix =
      organizationId === undefined
        ? userPrefix
        : `${userPrefix}${getOrganizationSegments(organizationId).join(':')}:`;

    let removed = 0;

    const errors = [];

    for (const storageType of Object.values(STORAGE_TYPES)) {
      try {
        const adapter = getAdapter(storageType);

        const keys = [];

        for (let index = 0; index < adapter.length; index += 1) {
          const key = adapter.key(index);

          if (
            typeof key === 'string' &&
            key.startsWith(prefix) &&
            key.includes(':preferences:service:')
          ) {
            keys.push(key);
          }
        }

        for (const key of keys) {
          removeRaw(adapter, key, storageType);

          removed += 1;
        }
      } catch (error) {
        errors.push(normalizeStorageError(error).toJSON());
      }
    }

    events.publish({
      event: STORAGE_EVENTS.CLEARED,

      source: 'logout',

      userId,

      timestamp: clock(),

      removed,
    });

    return {
      removed,

      errors,

      success: errors.length === 0,
    };
  }

  function logoutCleanup({
    expectedUserId = activeScope?.userId,

    expectedOrganizationId = activeScope?.organizationId,
  } = {}) {
    if (!activeScope) {
      return {
        success: true,

        removed: 0,

        errors: [],
      };
    }

    assertStorage(
      expectedUserId === activeScope.userId &&
        expectedOrganizationId === activeScope.organizationId,
      STORAGE_ERROR_CODES.SESSION_CHANGED,
      'Logout cleanup belongs to an outdated session.',
    );

    let result;

    try {
      if (config.clearUserDataOnLogout) {
        result = clearUserData({
          userId: activeScope.userId,
        });
      } else {
        result = clearScopedPreferences(
          activeScope,

          {
            storageTypes: [STORAGE_TYPES.SESSION],
          },
        );
      }
    } finally {
      clearActiveScope();
    }

    return result;
  }

  /* -------------------------------------------------------
     Cross-tab storage synchronization
  ------------------------------------------------------- */

  function handleStorageEvent(event) {
    if (disposed || !config.enabled) {
      return;
    }

    if (event.storageArea !== adapters[STORAGE_TYPES.LOCAL]) {
      return;
    }

    if (event.key === null) {
      events.publish({
        event: STORAGE_EVENTS.EXTERNAL_CHANGE,

        source: 'external',

        type: null,

        scope: getActiveScope(),

        storageType: STORAGE_TYPES.LOCAL,

        timestamp: clock(),

        reloadRequired: true,
      });

      return;
    }

    if (
      typeof event.key !== 'string' ||
      !event.key.startsWith(`${config.namespace}:v${config.schemaVersion}:`) ||
      !event.key.includes(':preferences:service:')
    ) {
      return;
    }

    const serialized = event.newValue ?? event.oldValue;

    if (serialized === null) {
      return;
    }

    try {
      const record = validatePreferenceRecord(
        safeDeserialize(serialized),

        {
          expectedKey: event.key,

          expectedStorageType: STORAGE_TYPES.LOCAL,
        },
      );

      assertScopeAccess(record.scope);

      publishEvent(
        event.newValue === null ? STORAGE_EVENTS.REMOVED : STORAGE_EVENTS.EXTERNAL_CHANGE,

        record,

        'external',
      );
    } catch {
      // Ignore malformed and other-user storage events.
    }
  }

  function startCrossTabSynchronization() {
    if (
      crossTabListenerAttached ||
      !config.crossTabSynchronization ||
      typeof eventTarget?.addEventListener !== 'function'
    ) {
      return false;
    }

    eventTarget.addEventListener('storage', handleStorageEvent);

    crossTabListenerAttached = true;

    return true;
  }

  function stopCrossTabSynchronization() {
    if (!crossTabListenerAttached) {
      return;
    }

    eventTarget?.removeEventListener('storage', handleStorageEvent);

    crossTabListenerAttached = false;
  }

  /* -------------------------------------------------------
     Preference event subscriptions
  ------------------------------------------------------- */

  function subscribe(
    listener,
    {
      type = null,

      externalOnly = false,
    } = {},
  ) {
    if (type !== null) {
      getPreferenceDefinition(type);
    }

    return events.subscribe((event) => {
      if (type !== null && event.type !== type) {
        return;
      }

      if (externalOnly && event.source !== 'external') {
        return;
      }

      listener(event);
    });
  }

  /* -------------------------------------------------------
     Diagnostics
  ------------------------------------------------------- */

  function getDiagnostics() {
    const storage = {};

    for (const type of Object.values(STORAGE_TYPES)) {
      const availability = detectStorageAvailability(adapters[type]);

      let usage = null;

      if (availability.readable && config.enabled && !disposed) {
        try {
          usage = getStorageUsage(type);
        } catch {
          usage = null;
        }
      }

      storage[type] = {
        ...availability,

        usage,
      };
    }

    return {
      enabled: config.enabled,

      disposed,

      schemaVersion: STORAGE_SERVICE_VERSION,

      sessionActive: activeScope !== null,

      sessionGeneration,

      crossTabSynchronization: crossTabListenerAttached,

      listenerCount: events.getListenerCount(),

      storage,
    };
  }

  /* -------------------------------------------------------
     Service initialization
  ------------------------------------------------------- */

  function initialize() {
    assertAvailable();

    const cleanup = {};

    if (config.automaticExpirationCleanup) {
      for (const type of Object.values(STORAGE_TYPES)) {
        if (!adapters[type]) {
          continue;
        }

        try {
          cleanup[type] = cleanupExpired(type);
        } catch (error) {
          reportError(error);
        }
      }
    }

    startCrossTabSynchronization();

    return {
      cleanup,

      diagnostics: getDiagnostics(),
    };
  }

  /* -------------------------------------------------------
     Service disposal
  ------------------------------------------------------- */

  function dispose() {
    if (disposed) {
      return;
    }

    stopCrossTabSynchronization();

    clearActiveScope();

    events.clear();

    disposed = true;
  }

  /* -------------------------------------------------------
     Public storage service interface
  ------------------------------------------------------- */

  return Object.freeze({
    initialize,

    dispose,

    setActiveScope,

    clearActiveScope,

    getActiveScope,

    captureSession,

    assertCurrentSession,

    getRecord,

    getPreference,

    setPreference,

    updatePreference,

    removePreference,

    hasPreference,

    resetPreference,

    getThemePreferences,

    setThemePreferences,

    getThemeMode,

    setThemeMode,

    getWorkspaceLayout,

    setWorkspaceLayout,

    getCameraPreferences,

    setCameraPreferences,

    getGridPreferences,

    setGridPreferences,

    getMeasurementPreferences,

    setMeasurementPreferences,

    getWorkspacePreferences,

    setWorkspacePreferences,

    addRecentProject,

    getRecentProjects,

    removeRecentProject,

    getFavoriteProjects,

    toggleFavoriteProject,

    cleanupExpired,

    getStorageUsage,

    clearScopedPreferences,

    clearUserData,

    logoutCleanup,

    startCrossTabSynchronization,

    stopCrossTabSynchronization,

    subscribe,

    getDiagnostics,

    migrations,
  });
}

/* =========================================================
   CENTRALIZED SERVICE INSTANCE

   Initialization is deferred until AppProviders.
========================================================= */

export const localStorageService = createLocalStorageService();

/* =========================================================
   WORKSPACE PREFERENCE EXTRACTION

   Explicit allowlist. Never spread the complete Zustand
   workspace state into browser storage.
========================================================= */

function pickDefined(source, keys) {
  const result = {};

  if (!isPlainObject(source)) {
    return result;
  }

  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(source, key);

    if (descriptor && Object.hasOwn(descriptor, 'value') && descriptor.value !== undefined) {
      result[key] = descriptor.value;
    }
  }

  return result;
}

export function extractWorkspacePreferences(state) {
  assertStorage(
    isPlainObject(state),
    STORAGE_ERROR_CODES.INVALID_VALUE,
    'Invalid workspace state.',
  );

  const preferences = state.preferences ?? state.workspacePreferences ?? {};

  const source = {
    ...pickDefined(state, [
      'activeTool',
      'coordinateSystem',
      'viewportMode',
      'transformMode',
      'displayLengthUnit',
      'displayAngleUnit',
    ]),

    ...pickDefined(preferences, [
      'activeTool',
      'coordinateSystem',
      'viewportMode',
      'transformMode',
      'displayLengthUnit',
      'displayAngleUnit',
    ]),
  };

  const layout = preferences.layout ?? state.layout;

  const panelVisibility = preferences.panelVisibility ?? state.panelVisibility;

  const camera = preferences.camera ?? state.cameraPreferences ?? state.camera;

  const grid = preferences.grid ?? state.gridPreferences ?? state.grid;

  const snapping = preferences.snapping ?? state.snappingPreferences ?? state.snapping;

  const result = {
    ...cloneValue(DEFAULT_WORKSPACE_PREFERENCES),

    ...source,

    layout: {
      ...DEFAULT_WORKSPACE_PREFERENCES.layout,

      ...pickDefined(
        layout,

        Object.keys(DEFAULT_WORKSPACE_PREFERENCES.layout),
      ),
    },

    panelVisibility: {
      ...DEFAULT_WORKSPACE_PREFERENCES.panelVisibility,

      ...pickDefined(
        panelVisibility,

        Object.keys(DEFAULT_WORKSPACE_PREFERENCES.panelVisibility),
      ),
    },

    camera: {
      ...DEFAULT_CAMERA_PREFERENCES,

      ...pickDefined(
        camera,

        Object.keys(DEFAULT_CAMERA_PREFERENCES),
      ),

      schemaVersion: STORAGE_SERVICE_VERSION,

      up: [0, 0, 1],
    },

    grid: {
      ...DEFAULT_GRID_PREFERENCES,

      ...pickDefined(
        grid,

        Object.keys(DEFAULT_GRID_PREFERENCES),
      ),

      schemaVersion: STORAGE_SERVICE_VERSION,
    },

    snapping: {
      ...DEFAULT_SNAPPING_PREFERENCES,

      ...pickDefined(
        snapping,

        Object.keys(DEFAULT_SNAPPING_PREFERENCES),
      ),

      schemaVersion: STORAGE_SERVICE_VERSION,
    },

    schemaVersion: STORAGE_SERVICE_VERSION,
  };

  // Transient modelling tools are not restored automatically.
  if (!['select', 'move', 'rotate', 'scale', 'measure'].includes(result.activeTool)) {
    result.activeTool = 'select';
  }

  return validatePreference(
    PREFERENCE_TYPES.WORKSPACE,

    result,
  );
}

/* =========================================================
   ZUSTAND WORKSPACE PERSISTENCE ADAPTER
========================================================= */

export function createWorkspacePersistenceAdapter({
  service = localStorageService,

  workspaceStore = useWorkspaceStore,

  applyPreferences = null,
} = {}) {
  function save({ scope }) {
    const snapshot = service.captureSession();

    const state = workspaceStore.getState();

    const preferences = extractWorkspacePreferences(state);

    service.assertCurrentSession(snapshot);

    return service.setWorkspacePreferences(
      preferences,

      {
        scope,
      },
    );
  }

  function load({ scope }) {
    return service.getWorkspacePreferences({
      scope,
    });
  }

  function restore({ scope }) {
    const snapshot = service.captureSession();

    const preferences = load({
      scope,
    });

    service.assertCurrentSession(snapshot);

    assertStorage(
      typeof applyPreferences === 'function',
      STORAGE_ERROR_CODES.INVALID_VALUE,
      'A workspace preference restoration callback is required.',
    );

    // Use existing Zustand preference actions through
    // the supplied callback. Never replace the full state.
    applyPreferences(
      cloneValue(preferences),

      workspaceStore,
    );

    return preferences;
  }

  return Object.freeze({
    save,

    load,

    restore,
  });
}

/* =========================================================
   REDUX PREFERENCE PERSISTENCE ADAPTER

   Explicit selectors and actions avoid assumptions about
   the exact Redux appSlice state structure.
========================================================= */

export function createReduxPreferenceAdapter({
  service = localStorageService,

  store = reduxStore.store ?? reduxStore.default,

  selectors = {},

  actions = {},
} = {}) {
  function save(type, { scope = service.getActiveScope() ?? GLOBAL_STORAGE_SCOPE } = {}) {
    const selector = selectors[type];

    assertStorage(
      typeof store?.getState === 'function' && typeof selector === 'function',
      STORAGE_ERROR_CODES.INVALID_VALUE,
      'Redux preference selector is not configured.',
    );

    const snapshot = service.captureSession();

    const selected = selector(store.getState());

    const value = validatePreference(type, selected);

    service.assertCurrentSession(snapshot);

    if (type === PREFERENCE_TYPES.THEME) {
      return service.setThemePreferences(value, { scope });
    }

    return service.setPreference(
      type,

      value,

      {
        scope,
      },
    );
  }

  function restore(type, { scope = service.getActiveScope() ?? GLOBAL_STORAGE_SCOPE } = {}) {
    const actionCreator = actions[type];

    assertStorage(
      typeof store?.dispatch === 'function' && typeof actionCreator === 'function',
      STORAGE_ERROR_CODES.INVALID_VALUE,
      'Redux preference action is not configured.',
    );

    const snapshot = service.captureSession();

    const value = service.getPreference(
      type,

      {
        scope,
      },
    );

    service.assertCurrentSession(snapshot);

    store.dispatch(actionCreator(cloneValue(value)));

    return value;
  }

  function restoreAll({ scope = service.getActiveScope() ?? GLOBAL_STORAGE_SCOPE } = {}) {
    const restored = {};

    for (const type of Object.keys(actions)) {
      const definition = getPreferenceDefinition(type);

      if (!definition.enabled || !definition.scopes.includes(scope.scope)) {
        continue;
      }

      restored[type] = restore(
        type,

        {
          scope,
        },
      );
    }

    return restored;
  }

  function subscribeToExternalChanges() {
    return service.subscribe(
      (event) => {
        if (event.type === null && event.reloadRequired) {
          restoreAll();

          return;
        }

        if (event.type && typeof actions[event.type] === 'function') {
          restore(
            event.type,

            {
              scope: event.scope,
            },
          );
        }
      },

      {
        externalOnly: true,
      },
    );
  }

  return Object.freeze({
    save,

    restore,

    restoreAll,

    subscribeToExternalChanges,
  });
}

/* =========================================================
   REDUX SERVICE REGISTRATION COMPATIBILITY
========================================================= */

export function createStorageStoreService({ service = localStorageService } = {}) {
  function initialize() {
    return service.initialize();
  }

  function activateSession({ userId, organizationId = null }) {
    return service.setActiveScope(
      createUserStorageScope({
        userId,

        organizationId,
      }),
    );
  }

  function persistPreference({
    type,

    value,

    scope = service.getActiveScope() ?? GLOBAL_STORAGE_SCOPE,
  }) {
    if (type === PREFERENCE_TYPES.THEME) {
      return service.setThemePreferences(
        value,

        {
          scope,
        },
      );
    }

    return service.setPreference(
      type,

      value,

      {
        scope,
      },
    );
  }

  function restorePreference({
    type,

    scope = service.getActiveScope() ?? GLOBAL_STORAGE_SCOPE,
  }) {
    return service.getPreference(
      type,

      {
        scope,
      },
    );
  }

  function reset(context = {}) {
    context.signal?.throwIfAborted();

    const currentScope = service.getActiveScope();

    if (!currentScope) {
      return {
        success: true,

        removed: 0,

        errors: [],
      };
    }

    assertStorage(
      typeof context.userId === 'string' &&
        context.userId === currentScope.userId &&
        (context.organizationId === undefined ||
          context.organizationId === currentScope.organizationId),
      STORAGE_ERROR_CODES.SESSION_CHANGED,
      'Storage cleanup context is outdated or missing.',
    );

    return service.logoutCleanup({
      expectedUserId: currentScope.userId,

      expectedOrganizationId: currentScope.organizationId,
    });
  }

  return Object.freeze({
    initialize,

    activateSession,

    persistPreference,

    restorePreference,

    reset,

    clear: reset,

    logoutCleanup: reset,

    getDiagnostics() {
      return service.getDiagnostics();
    },
  });
}

export function registerLocalStorageService({
  service = localStorageService,

  registry = reduxStore,

  serviceName = null,
} = {}) {
  const names = registry.STORE_SERVICE_NAMES ?? {};

  const resolvedName =
    serviceName ??
    names.LOCAL_STORAGE ??
    names.STORAGE ??
    names.PREFERENCES ??
    names.PREFERENCE_STORAGE;

  assertStorage(
    typeof resolvedName === 'string' && typeof registry.registerStoreService === 'function',
    STORAGE_ERROR_CODES.INVALID_VALUE,
    'Redux storage service registry is not configured.',
  );

  return registry.registerStoreService(
    resolvedName,

    createStorageStoreService({
      service,
    }),
  );
}

/* =========================================================
   ISOLATED TEST SERVICE FACTORY
========================================================= */

export function createTestStorageService({
  maximumBytes = STORAGE_LIMITS.MAX_TOTAL_BYTES,

  initialTime = 1700000000000,

  config = {},
} = {}) {
  let currentTime = initialTime;

  const local = createMemoryStorage({
    maximumBytes,
  });

  const session = createMemoryStorage({
    maximumBytes,
  });

  const service = createLocalStorageService({
    localStorage: local,

    sessionStorage: session,

    eventTarget: null,

    clock: () => currentTime,

    config: {
      ...config,

      enabled: true,

      crossTabSynchronization: false,
    },
  });

  return Object.freeze({
    service,

    localStorage: local,

    sessionStorage: session,

    activateSession({
      userId = 'test-user',

      organizationId = 'test-organization',
    } = {}) {
      return service.setActiveScope(
        createUserStorageScope({
          userId,

          organizationId,
        }),
      );
    },

    advanceTime(milliseconds) {
      assertStorage(
        Number.isSafeInteger(milliseconds) && milliseconds >= 0,
        STORAGE_ERROR_CODES.INVALID_TTL,
        'Invalid test clock increment.',
      );

      currentTime += milliseconds;

      return currentTime;
    },

    getCurrentTime() {
      return currentTime;
    },

    dispose() {
      service.dispose();

      local.clear();

      session.clear();
    },
  });
}

/* =========================================================
   CENTRALIZED PREFERENCE DEFAULTS
========================================================= */

export const STORAGE_PREFERENCE_DEFAULTS = deepFreeze({
  theme: DEFAULT_THEME_PREFERENCES,

  general: DEFAULT_GENERAL_PREFERENCES,

  accessibility: DEFAULT_ACCESSIBILITY_PREFERENCES,

  workspace: DEFAULT_WORKSPACE_PREFERENCES,

  camera: DEFAULT_CAMERA_PREFERENCES,

  grid: DEFAULT_GRID_PREFERENCES,

  snapping: DEFAULT_SNAPPING_PREFERENCES,

  measurement: DEFAULT_MEASUREMENT_PREFERENCES,

  rendering: DEFAULT_RENDERING_PREFERENCES,

  autosave: DEFAULT_AUTOSAVE_PREFERENCES,

  recovery: DEFAULT_RECOVERY_PREFERENCES,

  notifications: DEFAULT_NOTIFICATION_PREFERENCES,

  sessionUI: DEFAULT_SESSION_UI_PREFERENCES,
});

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default localStorageService;

/* =========================================================
   IMPLEMENTATION NOTES AND CURRENT LIMITATIONS

   1. Browser key-value storage is restricted to explicitly
      registered preference schemas. Arbitrary keys and
      arbitrary application objects are not supported.

   2. Authentication tokens, passwords, native CAD handles,
      feature graphs and binary geometry are not permitted.

   3. Field and string detection is defense in depth.
      It cannot identify every possible encoded secret.
      Never pass credentials to preference APIs.

   4. Project geometry, recovery snapshots and authoritative
      revisions must use their dedicated storage services.

   5. Organization preferences are user-and-organization
      scoped local preferences, not shared organization
      settings. Shared settings require backend APIs.

   6. Browser storage is accessible to same-origin scripts.
      Local scope checks are not an authorization boundary.

   7. The service preserves the canonical Z-up coordinate
      system and defaults to the XY construction plane.

   8. Record revisions and raw-value comparisons provide
      best-effort conflict detection. localStorage does not
      support atomic compare-and-swap transactions.

   9. Quota calculations are estimates. Actual browser
      quota and encoding behavior vary.

   10. Quota cleanup removes expired managed records and
       explicitly evictable preferences in the active scope.

   11. Unknown and future-version records are preserved.
       Legacy storage formats require explicit migrations.

   12. Migration registration supports sequential record
       versions. Namespace-changing migrations require a
       separately implemented key migration strategy.

   13. Cross-tab synchronization handles localStorage.
       sessionStorage is intentionally tab-scoped.

   14. Cross-tab preference events do not establish or revoke
       authenticated server sessions.

   15. Logout cleanup removes this service's managed keys.
       IndexedDB, legacy keys, query caches and native
       geometry require their respective cleanup services.

   16. Redux preference selectors, restoration actions and
       Zustand restoration callbacks must be supplied during
       application provider integration.

   17. Existing project schema exports and Redux service
       registry signatures have not been independently
       verified against the local repository.

   18. The strict local preference schemas intentionally
       reject unsupported fields. Compatibility differences
       must be resolved explicitly, not silently discarded.

   19. No previous source files have been modified.

   20. Syntax checks, ESLint and runtime smoke tests must
       be executed in the user's local project.
========================================================= */

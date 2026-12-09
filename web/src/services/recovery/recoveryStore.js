import { openDB } from 'idb';
import { z } from 'zod';

import appConfig from '../../config/appConfig.js';

import * as storageConstants from '../../constants/storageKeys.js';
import * as projectSchemas from '../../schemas/project.schema.js';
import * as reduxStore from '../../store/index.js';
import * as queryModule from '../../config/queryClient.js';
import * as apiModule from '../api/apiClient.js';

import useWorkspaceStore from '../../workspaceStore/useWorkspaceStore.js';
import localStorageService from '../storage/localStorageService.js';

/* =========================================================
   RECOVERY CONSTANTS
========================================================= */

export const RECOVERY_SCHEMA_VERSION = 1;

export const RECOVERY_DATABASE_VERSION = Math.max(storageConstants.INDEXED_DB_VERSION + 1, 2);

export const RECOVERY_DATABASE_NAME = storageConstants.INDEXED_DB_NAME;

export const RECOVERY_STORES = Object.freeze({
  SNAPSHOTS: 'recovery-snapshots',
  AUTOSAVE: 'recovery-autosave',
  SESSIONS: 'recovery-sessions',
  MIGRATIONS: 'recovery-migrations',
});

export const RECOVERY_INDEXES = Object.freeze({
  SCOPE: 'by-scope',
  PROJECT: 'by-scope-project',
  REVISION: 'by-scope-project-revision',
  CREATED_AT: 'by-created-at',
  EXPIRES_AT: 'by-expires-at',
  CHECKSUM: 'by-checksum',
});

export const RECOVERY_TYPES = Object.freeze({
  AUTOSAVE: 'autosave',
  MANUAL_CHECKPOINT: 'manual-checkpoint',
  CRASH_RECOVERY: 'crash-recovery',
  WORKER_FAILURE: 'worker-failure',
  NETWORK_FAILURE: 'network-failure',
  UNSAVED_CHANGES: 'unsaved-changes',
  BEFORE_MIGRATION: 'before-migration',
});

export const RECOVERY_STATUSES = Object.freeze({
  AVAILABLE: 'available',
  CORRUPTED: 'corrupted',
  RESTORED: 'restored',
  DISCARDED: 'discarded',
});

export const AUTOSAVE_STATUSES = Object.freeze({
  IDLE: 'idle',
  DIRTY: 'dirty',
  PENDING: 'pending',
  SAVING: 'saving',
  SAVED: 'saved',
  RETRYING: 'retrying',
  PAUSED: 'paused',
  OFFLINE: 'offline',
  CONFLICT: 'conflict',
  FAILED: 'failed',
  DISABLED: 'disabled',
});

export const RECOVERY_EVENTS = Object.freeze({
  INITIALIZED: 'initialized',
  SNAPSHOT_CREATED: 'snapshot-created',
  SNAPSHOT_REMOVED: 'snapshot-removed',
  SNAPSHOT_CORRUPTED: 'snapshot-corrupted',
  SNAPSHOT_RESTORED: 'snapshot-restored',
  AUTOSAVE_STATUS_CHANGED: 'autosave-status-changed',
  EXTERNAL_CHANGE: 'external-change',
  SESSION_ACTIVATED: 'session-activated',
  SESSION_CLEARED: 'session-cleared',
  DATABASE_BLOCKED: 'database-blocked',
  DATABASE_TERMINATED: 'database-terminated',
  ERROR: 'error',
});

export const RECOVERY_ERROR_CODES = Object.freeze({
  DISABLED: 'RECOVERY_DISABLED',
  UNAVAILABLE: 'RECOVERY_UNAVAILABLE',
  INVALID_SCOPE: 'RECOVERY_INVALID_SCOPE',
  INVALID_SNAPSHOT: 'RECOVERY_INVALID_SNAPSHOT',
  INVALID_SCHEMA: 'RECOVERY_INVALID_SCHEMA',
  INVALID_VERSION: 'RECOVERY_INVALID_VERSION',
  INVALID_CHECKSUM: 'RECOVERY_INVALID_CHECKSUM',
  INVALID_FEATURE_GRAPH: 'RECOVERY_INVALID_FEATURE_GRAPH',
  FORBIDDEN_DATA: 'RECOVERY_FORBIDDEN_DATA',
  SNAPSHOT_TOO_LARGE: 'RECOVERY_SNAPSHOT_TOO_LARGE',
  QUOTA_EXCEEDED: 'RECOVERY_QUOTA_EXCEEDED',
  DATABASE_BLOCKED: 'RECOVERY_DATABASE_BLOCKED',
  DATABASE_FAILED: 'RECOVERY_DATABASE_FAILED',
  NOT_FOUND: 'RECOVERY_NOT_FOUND',
  EXPIRED: 'RECOVERY_EXPIRED',
  CORRUPTED: 'RECOVERY_CORRUPTED',
  ACCESS_DENIED: 'RECOVERY_ACCESS_DENIED',
  SESSION_CHANGED: 'RECOVERY_SESSION_CHANGED',
  STALE_REVISION: 'RECOVERY_STALE_REVISION',
  IMMUTABLE_REVISION: 'RECOVERY_IMMUTABLE_REVISION',
  CONFLICT: 'RECOVERY_CONFLICT',
  MIGRATION_FAILED: 'RECOVERY_MIGRATION_FAILED',
  RESTORE_FAILED: 'RECOVERY_RESTORE_FAILED',
  ADAPTER_REQUIRED: 'RECOVERY_ADAPTER_REQUIRED',
  CANCELLED: 'RECOVERY_CANCELLED',
  UNKNOWN: 'RECOVERY_UNKNOWN_ERROR',
});

/* =========================================================
   CENTRALIZED CONFIGURATION
========================================================= */

const DAY_MS = 24 * 60 * 60 * 1000;

export const RECOVERY_CONFIG = Object.freeze({
  enabled: appConfig.recovery.enabled && appConfig.indexedDB.enabled,

  databaseName: RECOVERY_DATABASE_NAME,

  databaseVersion: RECOVERY_DATABASE_VERSION,

  schemaVersion: RECOVERY_SCHEMA_VERSION,

  featureSchemaVersion: appConfig.kernel.featureSchemaVersion,

  maximumProjects: appConfig.recovery.maximumProjects,

  maximumRevisionsPerProject: appConfig.recovery.maximumRevisionsPerProject,

  maximumStorageBytes: appConfig.recovery.maximumStorageBytes,

  maximumSnapshotBytes: 20 * 1024 * 1024,

  maximumObjects: appConfig.project.limits.maximumObjects,

  maximumFeatures: appConfig.project.limits.maximumFeatures,

  retentionMs: appConfig.recovery.retentionMs ?? appConfig.recovery.retentionDays * DAY_MS,

  promptOnStartup: appConfig.recovery.promptOnStartup,

  clearOnLogout: appConfig.recovery.clearOnLogout,

  preserveLastValidRevision: appConfig.recovery.preserveLastValidRevision,

  restoreAsDraft: true,

  overwriteApprovedRevision: false,

  authoritativeStorage: false,

  persistNativeKernelHandles: false,

  persistDerivedMesh: false,

  persistAuthenticationTokens: false,

  crossTabSynchronization: true,

  autosave: Object.freeze({
    enabled: appConfig.autosave.enabled && appConfig.autosave.destinations.local,

    intervalMs: appConfig.autosave.intervalMs,

    debounceMs: appConfig.autosave.debounceMs,

    onlyWhenDirty: appConfig.autosave.onlyWhenDirty,

    maximumAttempts: appConfig.autosave.retry.maximumAttempts,

    retryDelayMs: appConfig.autosave.retry.delayMs,

    saveOnVisibilityChange: appConfig.autosave.saveOnVisibilityChange,

    allowConcurrentSaves: false,

    discardStaleResults: true,
  }),
});

/* =========================================================
   ERROR HANDLING
========================================================= */

export class RecoveryStoreError extends Error {
  constructor(code, message, options = {}) {
    super(message);

    this.name = 'RecoveryStoreError';
    this.code = code;
    this.retryable = options.retryable ?? false;
    this.timestamp = Date.now();
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      retryable: this.retryable,
      timestamp: this.timestamp,
    };
  }
}

function invariant(condition, code, message) {
  if (!condition) {
    throw new RecoveryStoreError(code, message);
  }
}

export function normalizeRecoveryError(error) {
  if (error instanceof RecoveryStoreError) {
    return error;
  }

  if (error?.name === 'AbortError') {
    return new RecoveryStoreError(
      RECOVERY_ERROR_CODES.CANCELLED,
      'Recovery operation was cancelled.',
    );
  }

  if (error?.name === 'QuotaExceededError') {
    return new RecoveryStoreError(
      RECOVERY_ERROR_CODES.QUOTA_EXCEEDED,
      'IndexedDB storage quota was exceeded.',
      { retryable: true },
    );
  }

  if (
    ['InvalidStateError', 'TransactionInactiveError', 'VersionError', 'NotFoundError'].includes(
      error?.name,
    )
  ) {
    return new RecoveryStoreError(
      RECOVERY_ERROR_CODES.DATABASE_FAILED,
      'IndexedDB operation failed.',
      { retryable: true },
    );
  }

  return new RecoveryStoreError(RECOVERY_ERROR_CODES.UNKNOWN, 'Recovery operation failed.');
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

function clone(value) {
  return structuredClone(value);
}

function createId() {
  invariant(
    typeof globalThis.crypto?.randomUUID === 'function',
    RECOVERY_ERROR_CODES.UNAVAILABLE,
    'Secure identifier generation is unavailable.',
  );

  return globalThis.crypto.randomUUID();
}

function byteLength(value) {
  return new TextEncoder().encode(value).byteLength;
}

function throwIfAborted(signal) {
  signal?.throwIfAborted();
}

function sleep(milliseconds, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, milliseconds);

    function cleanup() {
      signal?.removeEventListener('abort', abort);
    }

    function abort() {
      clearTimeout(timer);
      cleanup();
      reject(signal.reason);
    }

    signal?.addEventListener('abort', abort, {
      once: true,
    });
  });
}

/* =========================================================
   FORBIDDEN DATA POLICY

   Parametric feature graphs are allowed.
   Native CAD objects and derived geometry are prohibited.
========================================================= */

const forbiddenFields = new Set(
  [
    ...storageConstants.FORBIDDEN_STORAGE_FIELDS,

    '__proto__',
    'constructor',
    'prototype',

    'password',
    'passwordHash',
    'credentials',
    'authorization',
    'authentication',
    'accessToken',
    'refreshToken',
    'authToken',
    'sessionToken',
    'csrfToken',
    'xsrfToken',
    'cookie',
    'cookies',
    'jwt',
    'apiKey',
    'apiSecret',
    'privateKey',
    'clientSecret',

    'kernelHandle',
    'nativeHandle',
    'nativeObject',
    'nativeShape',
    'nativePointer',
    'shapeHandle',
    'topoDSShape',
    'occtHandle',
    'wasmPointer',
    'wasmMemory',
    'webAssemblyMemory',

    'mesh',
    'meshes',
    'meshData',
    'meshBuffer',
    'vertexBuffer',
    'indexBuffer',
    'normalBuffer',
    'bufferGeometry',
    'derivedMesh',
    'tessellatedMesh',
    'tessellationBuffers',
    'vertices',
    'triangles',
    'indices',
    'normals',

    'brepData',
    'stepData',
    'exactGeometryData',
    'binaryData',
    'fileContent',
    'base64Data',
    'arrayBuffer',
    'undoHistory',
    'redoHistory',
  ].map((field) => field.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()),
);

const forbiddenStrings = [
  /^Bearer\s+\S+/i,
  /^eyJ[\w-]+\.[\w-]+\.[\w-]+$/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /^data:/i,
  /^blob:/i,
  /^ISO-10303-21;/i,
  /CASCADE\s+Topology/i,
];

export function isForbiddenRecoveryField(field) {
  return forbiddenFields.has(
    String(field)
      .replace(/[^a-zA-Z0-9]/g, '')
      .toLowerCase(),
  );
}

/* =========================================================
   SAFE JSON VALIDATION
========================================================= */

export function validateRecoveryData(
  value,
  {
    maximumDepth = 48,
    maximumNodes = 500000,
    maximumArrayLength = 20000,
    maximumStringLength = 16384,
  } = {},
) {
  const ancestors = new Set();

  let nodes = 0;

  function visit(current, depth) {
    nodes += 1;

    invariant(
      depth <= maximumDepth && nodes <= maximumNodes,
      RECOVERY_ERROR_CODES.SNAPSHOT_TOO_LARGE,
      'Recovery data exceeds structural limits.',
    );

    if (current === null || typeof current === 'boolean') {
      return;
    }

    if (typeof current === 'number') {
      invariant(
        Number.isFinite(current),
        RECOVERY_ERROR_CODES.INVALID_SNAPSHOT,
        'Recovery data contains a non-finite number.',
      );

      return;
    }

    if (typeof current === 'string') {
      invariant(
        current.length <= maximumStringLength,
        RECOVERY_ERROR_CODES.SNAPSHOT_TOO_LARGE,
        'Recovery string exceeds its permitted size.',
      );

      invariant(
        !forbiddenStrings.some((pattern) => pattern.test(current.trim())),
        RECOVERY_ERROR_CODES.FORBIDDEN_DATA,
        'Sensitive or encoded binary data is prohibited.',
      );

      return;
    }

    invariant(
      Array.isArray(current) || isPlainObject(current),
      RECOVERY_ERROR_CODES.FORBIDDEN_DATA,
      'Native objects and binary buffers are prohibited.',
    );

    invariant(
      !ancestors.has(current),
      RECOVERY_ERROR_CODES.INVALID_SNAPSHOT,
      'Circular recovery data is prohibited.',
    );

    ancestors.add(current);

    if (Array.isArray(current)) {
      invariant(
        current.length <= maximumArrayLength &&
          Reflect.ownKeys(current).length === current.length + 1,
        RECOVERY_ERROR_CODES.SNAPSHOT_TOO_LARGE,
        'Invalid or oversized recovery array.',
      );
    }

    for (const key of Reflect.ownKeys(current)) {
      if (Array.isArray(current) && key === 'length') {
        continue;
      }

      invariant(
        typeof key === 'string' && !isForbiddenRecoveryField(key),
        RECOVERY_ERROR_CODES.FORBIDDEN_DATA,
        'Recovery data contains a forbidden field.',
      );

      const descriptor = Object.getOwnPropertyDescriptor(current, key);

      invariant(
        descriptor?.enumerable && Object.hasOwn(descriptor, 'value'),
        RECOVERY_ERROR_CODES.FORBIDDEN_DATA,
        'Accessor properties cannot be persisted.',
      );

      visit(descriptor.value, depth + 1);
    }

    ancestors.delete(current);
  }

  visit(value, 0);

  return value;
}

/* =========================================================
   CANONICAL SERIALIZATION
========================================================= */

export function canonicalSerialize(value) {
  validateRecoveryData(value);

  function serialize(current) {
    if (current === null || typeof current !== 'object') {
      return JSON.stringify(current);
    }

    if (Array.isArray(current)) {
      return `[${current.map(serialize).join(',')}]`;
    }

    const properties = Object.keys(current)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${serialize(current[key])}`);

    return `{${properties.join(',')}}`;
  }

  return serialize(value);
}

/* =========================================================
   SHA-256 CHECKSUM UTILITIES
========================================================= */

export async function calculateSHA256(value) {
  invariant(
    Boolean(globalThis.crypto?.subtle),
    RECOVERY_ERROR_CODES.UNAVAILABLE,
    'SHA-256 requires Web Crypto support.',
  );

  const serialized = typeof value === 'string' ? value : canonicalSerialize(value);

  const buffer = await globalThis.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(serialized),
  );

  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export function isValidSHA256(value) {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
}

/* =========================================================
   ZOD BASE SCHEMAS
========================================================= */

const identifierSchema = z
  .string()
  .min(1)
  .max(128)
  .refine(storageConstants.isValidStorageIdentifier);

const timestampSchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);

const checksumSchema = z.string().regex(/^[a-f0-9]{64}$/);

const finiteNumberSchema = z.number().finite();

const revisionStatusSchema = z.enum([
  'draft',
  'in_review',
  'approved',
  'rejected',
  'superseded',
  'production_exported',
  'archived',
]);

const immutableStatuses = new Set([
  'in_review',
  'approved',
  'production_exported',
  'superseded',
  'archived',
]);

const vector3Schema = z.tuple([finiteNumberSchema, finiteNumberSchema, finiteNumberSchema]);

export const recoveryScopeSchema = z
  .object({
    userId: identifierSchema,

    organizationId: identifierSchema.nullable(),
  })
  .strict();

export const recoveryRevisionSchema = z
  .object({
    id: identifierSchema.nullable(),

    number: z.number().int().positive(),

    status: revisionStatusSchema,

    checksum: checksumSchema.nullable(),

    serverVersion: z.number().int().nonnegative().nullable(),
  })
  .strict();

export const recoveryProjectMetadataSchema = z
  .object({
    id: identifierSchema,

    name: z.string().trim().min(1).max(150),

    description: z.string().max(5000),

    category: z.enum(['ring', 'earring', 'pendant', 'necklace', 'bracelet', 'bangle']),

    ownerId: identifierSchema,

    organizationId: identifierSchema.nullable(),

    unit: z.literal('mm'),

    status: revisionStatusSchema,
  })
  .strict();

/* =========================================================
   CAD TRANSFORMATION SCHEMA

   Canonical position: millimeters.
   Canonical rotation: radians.
========================================================= */

export const recoveryTransformSchema = z
  .object({
    position: vector3Schema,

    rotation: vector3Schema,

    scale: z.tuple([
      finiteNumberSchema.min(0.000001),
      finiteNumberSchema.min(0.000001),
      finiteNumberSchema.min(0.000001),
    ]),
  })
  .strict();

/* =========================================================
   RECOVERY CAD OBJECT SCHEMA

   Geometry is reconstructed from the feature graph.
========================================================= */

export const recoveryCadObjectSchema = z
  .object({
    id: identifierSchema,

    name: z.string().min(1).max(150),

    type: z.string().min(1).max(80),

    featureId: identifierSchema.nullable(),

    parentId: identifierSchema.nullable(),

    layerId: identifierSchema.nullable(),

    materialId: identifierSchema.nullable(),

    gemstoneId: identifierSchema.nullable(),

    visible: z.boolean(),

    locked: z.boolean(),

    transform: recoveryTransformSchema,
  })
  .strict();

/* =========================================================
   PARAMETRIC FEATURE GRAPH SCHEMAS
========================================================= */

export const recoveryFeatureSchema = z
  .object({
    id: identifierSchema,

    type: z.string().min(1).max(100),

    name: z.string().min(1).max(150),

    dependencies: z.array(identifierSchema).max(500),

    parameters: z.record(z.unknown()),

    suppressed: z.boolean(),

    outputObjectIds: z.array(identifierSchema).max(1000),
  })
  .strict();

export const recoveryFeatureGraphSchema = z
  .object({
    schemaVersion: z.number().int().positive(),

    features: z.array(recoveryFeatureSchema).max(RECOVERY_CONFIG.maximumFeatures),
  })
  .strict();

/* =========================================================
   LAYER SCHEMA
========================================================= */

export const recoveryLayerSchema = z
  .object({
    id: identifierSchema,

    name: z.string().min(1).max(150),

    visible: z.boolean(),

    locked: z.boolean(),

    color: z.string().regex(/^#[0-9a-fA-F]{6}$/),

    order: z.number().int().nonnegative(),
  })
  .strict();

/* =========================================================
   MATERIAL AND GEMSTONE REFERENCES

   Store identifiers and design parameters only.
   Current commercial data must be fetched again.
========================================================= */

export const recoveryMaterialReferenceSchema = z
  .object({
    id: identifierSchema,

    version: z.number().int().positive().nullable(),
  })
  .strict();

export const recoveryGemstoneReferenceSchema = z
  .object({
    id: identifierSchema,

    shape: z.string().min(1).max(80),

    dimensionsMm: z
      .object({
        length: finiteNumberSchema.positive(),

        width: finiteNumberSchema.positive(),

        height: finiteNumberSchema.positive(),
      })
      .strict(),
  })
  .strict();

export const recoverySettingSchema = z
  .object({
    id: identifierSchema,

    type: z.enum(['prong', 'bezel', 'pave', 'channel', 'flush', 'tension', 'halo']),

    gemstoneId: identifierSchema,

    featureId: identifierSchema,

    parameters: z.record(z.unknown()),
  })
  .strict();

/* =========================================================
   MANUFACTURING PROFILE REFERENCE

   Previous manufacturing approval is never restored.
========================================================= */

export const recoveryManufacturingProfileSchema = z
  .object({
    id: identifierSchema,

    version: z.number().int().positive(),
  })
  .strict();

/* =========================================================
   RECOVERY DOCUMENT SCHEMA
========================================================= */

export const recoveryDocumentSchema = z
  .object({
    project: recoveryProjectMetadataSchema,

    revision: recoveryRevisionSchema,

    workspaceId: identifierSchema,

    changeSequence: z.number().int().nonnegative(),

    featureGraph: recoveryFeatureGraphSchema,

    objects: z.array(recoveryCadObjectSchema).max(RECOVERY_CONFIG.maximumObjects),

    layers: z.array(recoveryLayerSchema).max(1000),

    materials: z.array(recoveryMaterialReferenceSchema).max(1000),

    gemstones: z.array(recoveryGemstoneReferenceSchema).max(1000),

    settings: z.array(recoverySettingSchema).max(1000),

    manufacturingProfile: recoveryManufacturingProfileSchema.nullable(),

    workspacePreferences: z.record(z.unknown()),

    capturedAt: timestampSchema,
  })
  .strict();

/* =========================================================
   RECOVERY SNAPSHOT SCHEMA
========================================================= */

export const recoverySnapshotSchema = z
  .object({
    id: identifierSchema,

    schemaVersion: z.number().int().positive(),

    featureSchemaVersion: z.number().int().positive(),

    scope: recoveryScopeSchema,

    scopeKey: z.string().min(1).max(512),

    projectId: identifierSchema,

    revisionId: identifierSchema.nullable(),

    revisionKey: z.string().min(1).max(150),

    revisionNumber: z.number().int().positive(),

    changeSequence: z.number().int().nonnegative(),

    type: z.enum(Object.values(RECOVERY_TYPES)),

    status: z.enum(Object.values(RECOVERY_STATUSES)),

    checksum: checksumSchema,

    byteSize: z.number().int().positive(),

    createdAt: timestampSchema,

    updatedAt: timestampSchema,

    expiresAt: timestampSchema,

    restoredAt: timestampSchema.nullable(),

    document: recoveryDocumentSchema,
  })
  .strict();

/* =========================================================
   AUTOSAVE METADATA SCHEMA
========================================================= */

export const autosaveMetadataSchema = z
  .object({
    id: z.string().min(1).max(1024),

    scopeKey: z.string().min(1).max(512),

    projectId: identifierSchema,

    revisionKey: z.string().min(1).max(150),

    snapshotId: identifierSchema,

    changeSequence: z.number().int().nonnegative(),

    checksum: checksumSchema,

    status: z.literal(AUTOSAVE_STATUSES.SAVED),

    lastSavedAt: timestampSchema,
  })
  .strict();

/* =========================================================
   SCOPE HELPERS
========================================================= */

export function validateRecoveryScope(scope) {
  const result = recoveryScopeSchema.safeParse(scope);

  invariant(
    result.success,
    RECOVERY_ERROR_CODES.INVALID_SCOPE,
    'Invalid recovery user or organization scope.',
  );

  return result.data;
}

export function buildRecoveryScopeKey(scope) {
  const normalized = validateRecoveryScope(scope);

  return JSON.stringify([normalized.userId, normalized.organizationId]);
}

export function buildRecoveryRevisionKey(revisionId) {
  return revisionId === null ? 'unsaved' : `revision:${identifierSchema.parse(revisionId)}`;
}

export function buildAutosaveMetadataId(scopeKey, projectId, revisionKey) {
  return JSON.stringify([scopeKey, projectId, revisionKey]);
}

/* =========================================================
   FEATURE GRAPH VALIDATION
========================================================= */

function createUniqueIdMap(items, label) {
  const result = new Map();

  for (const item of items) {
    invariant(
      !result.has(item.id),
      RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
      `Duplicate ${label} identifier.`,
    );

    result.set(item.id, item);
  }

  return result;
}

export function validateFeatureDependencies(features) {
  const featureMap = createUniqueIdMap(features, 'feature');

  const inDegree = new Map();
  const dependents = new Map();

  for (const feature of features) {
    const dependencies = new Set(feature.dependencies);

    invariant(
      dependencies.size === feature.dependencies.length,
      RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
      'Duplicate feature dependencies are prohibited.',
    );

    inDegree.set(feature.id, dependencies.size);

    for (const dependencyId of dependencies) {
      invariant(
        dependencyId !== feature.id && featureMap.has(dependencyId),
        RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
        'Feature dependency is missing or self-referencing.',
      );

      if (!dependents.has(dependencyId)) {
        dependents.set(dependencyId, []);
      }

      dependents.get(dependencyId).push(feature.id);
    }
  }

  const queue = [];

  for (const [id, count] of inDegree) {
    if (count === 0) {
      queue.push(id);
    }
  }

  const ordered = [];

  for (let index = 0; index < queue.length; index += 1) {
    const id = queue[index];

    ordered.push(id);

    for (const dependent of dependents.get(id) ?? []) {
      const count = inDegree.get(dependent) - 1;

      inDegree.set(dependent, count);

      if (count === 0) {
        queue.push(dependent);
      }
    }
  }

  invariant(
    ordered.length === features.length,
    RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
    'Circular feature dependencies were detected.',
  );

  return ordered;
}

/* =========================================================
   OBJECT RELATIONSHIP VALIDATION
========================================================= */

export function validateDocumentRelationships(document) {
  const objects = createUniqueIdMap(document.objects, 'object');

  const features = createUniqueIdMap(document.featureGraph.features, 'feature');

  const layers = createUniqueIdMap(document.layers, 'layer');

  const materials = createUniqueIdMap(document.materials, 'material');

  const gemstones = createUniqueIdMap(document.gemstones, 'gemstone');

  createUniqueIdMap(document.settings, 'setting');

  validateFeatureDependencies(document.featureGraph.features);

  for (const object of document.objects) {
    invariant(
      object.featureId === null || features.has(object.featureId),
      RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
      'Object references an unknown feature.',
    );

    invariant(
      object.layerId === null || layers.has(object.layerId),
      RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
      'Object references an unknown layer.',
    );

    invariant(
      object.materialId === null || materials.has(object.materialId),
      RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
      'Object references an unknown material.',
    );

    invariant(
      object.gemstoneId === null || gemstones.has(object.gemstoneId),
      RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
      'Object references an unknown gemstone.',
    );

    const ancestors = new Set([object.id]);

    let parentId = object.parentId;

    while (parentId !== null) {
      invariant(
        objects.has(parentId) && !ancestors.has(parentId),
        RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
        'Invalid or circular object hierarchy.',
      );

      ancestors.add(parentId);

      parentId = objects.get(parentId).parentId;
    }
  }

  for (const feature of features.values()) {
    invariant(
      new Set(feature.outputObjectIds).size === feature.outputObjectIds.length,
      RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
      'Duplicate feature output references.',
    );

    for (const objectId of feature.outputObjectIds) {
      invariant(
        objects.has(objectId) && objects.get(objectId).featureId === feature.id,
        RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
        'Feature output ownership is inconsistent.',
      );
    }
  }

  for (const setting of document.settings) {
    invariant(
      gemstones.has(setting.gemstoneId) && features.has(setting.featureId),
      RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
      'Jewellery setting references missing design data.',
    );
  }

  return document;
}

/* =========================================================
   EXISTING PROJECT SCHEMA INTEGRATION

   Explicit adapters support differences between the
   persisted recovery format and existing project schemas.
========================================================= */

export function createProjectValidationAdapter({
  featureGraphSchema = projectSchemas.featureGraphSchema ??
    projectSchemas.parametricFeatureGraphSchema,

  workspacePreferencesSchema = projectSchemas.workspacePreferencesSchema ??
    projectSchemas.workspacePreferenceSchema,

  mapFeatureGraph = (value) => value,

  mapWorkspacePreferences = (value) => value,
} = {}) {
  function validate(document) {
    invariant(
      typeof featureGraphSchema?.safeParse === 'function',
      RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
      'Existing project feature graph schema is required.',
    );

    invariant(
      featureGraphSchema.safeParse(mapFeatureGraph(clone(document.featureGraph))).success,
      RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
      'Feature graph failed project schema validation.',
    );

    if (typeof workspacePreferencesSchema?.safeParse === 'function') {
      invariant(
        workspacePreferencesSchema.safeParse(
          mapWorkspacePreferences(clone(document.workspacePreferences)),
        ).success,
        RECOVERY_ERROR_CODES.INVALID_SCHEMA,
        'Workspace preferences failed project validation.',
      );
    }

    return true;
  }

  return Object.freeze({ validate });
}

/* =========================================================
   RECOVERY DOCUMENT VALIDATION
========================================================= */

export function validateRecoveryDocument(
  document,
  { scope, config = RECOVERY_CONFIG, projectValidator = null, requireProjectValidator = true } = {},
) {
  validateRecoveryData(document);

  const result = recoveryDocumentSchema.safeParse(document);

  invariant(
    result.success,
    RECOVERY_ERROR_CODES.INVALID_SCHEMA,
    'Recovery document failed schema validation.',
  );

  const parsed = result.data;

  invariant(
    parsed.featureGraph.schemaVersion === config.featureSchemaVersion,
    RECOVERY_ERROR_CODES.INVALID_VERSION,
    'Unsupported feature graph schema version.',
  );

  invariant(
    parsed.objects.length <= config.maximumObjects &&
      parsed.featureGraph.features.length <= config.maximumFeatures,
    RECOVERY_ERROR_CODES.SNAPSHOT_TOO_LARGE,
    'Recovery document exceeds configured CAD limits.',
  );

  if (scope) {
    const normalized = validateRecoveryScope(scope);

    invariant(
      parsed.project.organizationId === normalized.organizationId,
      RECOVERY_ERROR_CODES.ACCESS_DENIED,
      'Project organization does not match recovery scope.',
    );
  }

  validateDocumentRelationships(parsed);

  invariant(
    !requireProjectValidator || typeof projectValidator?.validate === 'function',
    RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
    'Project validation adapter is required.',
  );

  if (projectValidator) {
    invariant(
      projectValidator.validate(clone(parsed)) === true,
      RECOVERY_ERROR_CODES.INVALID_SCHEMA,
      'Existing project validation failed.',
    );
  }

  const bytes = byteLength(canonicalSerialize(parsed));

  invariant(
    bytes <= config.maximumSnapshotBytes,
    RECOVERY_ERROR_CODES.SNAPSHOT_TOO_LARGE,
    'Recovery document exceeds its configured size limit.',
  );

  return parsed;
}

/* =========================================================
   IMMUTABLE REVISION PROTECTION
========================================================= */

export function assertWritableRecoveryDocument(document) {
  invariant(
    !immutableStatuses.has(document.revision.status) &&
      !immutableStatuses.has(document.project.status),
    RECOVERY_ERROR_CODES.IMMUTABLE_REVISION,
    'Create a new draft before modifying an immutable revision.',
  );

  return document;
}

/* =========================================================
   SNAPSHOT INTEGRITY

   Checksum covers identity, scope and immutable content.
   Operational status fields are excluded.
========================================================= */

function getChecksumPayload(snapshot) {
  return {
    id: snapshot.id,
    schemaVersion: snapshot.schemaVersion,
    featureSchemaVersion: snapshot.featureSchemaVersion,
    scope: snapshot.scope,
    scopeKey: snapshot.scopeKey,
    projectId: snapshot.projectId,
    revisionId: snapshot.revisionId,
    revisionKey: snapshot.revisionKey,
    revisionNumber: snapshot.revisionNumber,
    changeSequence: snapshot.changeSequence,
    type: snapshot.type,
    createdAt: snapshot.createdAt,
    expiresAt: snapshot.expiresAt,
    document: snapshot.document,
  };
}

export async function createRecoverySnapshot({
  scope,
  document,
  type = RECOVERY_TYPES.AUTOSAVE,
  now = Date.now(),
  config = RECOVERY_CONFIG,
  projectValidator,
  requireProjectValidator = true,
}) {
  const normalizedScope = validateRecoveryScope(scope);

  const normalizedDocument = validateRecoveryDocument(document, {
    scope: normalizedScope,
    config,
    projectValidator,
    requireProjectValidator,
  });

  assertWritableRecoveryDocument(normalizedDocument);

  const snapshot = {
    id: createId(),

    schemaVersion: config.schemaVersion,

    featureSchemaVersion: config.featureSchemaVersion,

    scope: normalizedScope,

    scopeKey: buildRecoveryScopeKey(normalizedScope),

    projectId: normalizedDocument.project.id,

    revisionId: normalizedDocument.revision.id,

    revisionKey: buildRecoveryRevisionKey(normalizedDocument.revision.id),

    revisionNumber: normalizedDocument.revision.number,

    changeSequence: normalizedDocument.changeSequence,

    type,

    status: RECOVERY_STATUSES.AVAILABLE,

    checksum: '0'.repeat(64),

    byteSize: 1,

    createdAt: now,

    updatedAt: now,

    expiresAt: now + config.retentionMs,

    restoredAt: null,

    document: normalizedDocument,
  };

  snapshot.checksum = await calculateSHA256(getChecksumPayload(snapshot));

  // Include record metadata in the estimated byte size.
  for (let index = 0; index < 4; index += 1) {
    snapshot.byteSize = byteLength(canonicalSerialize(snapshot));
  }

  invariant(
    snapshot.byteSize <= config.maximumSnapshotBytes,
    RECOVERY_ERROR_CODES.SNAPSHOT_TOO_LARGE,
    'Complete recovery snapshot exceeds the size limit.',
  );

  return recoverySnapshotSchema.parse(snapshot);
}

export async function verifyRecoverySnapshot(
  snapshot,
  {
    scope,
    config = RECOVERY_CONFIG,
    projectValidator,
    requireProjectValidator = true,
    now = Date.now(),
    allowExpired = false,
  } = {},
) {
  validateRecoveryData(snapshot);

  const result = recoverySnapshotSchema.safeParse(snapshot);

  invariant(
    result.success,
    RECOVERY_ERROR_CODES.CORRUPTED,
    'Recovery snapshot is structurally invalid.',
  );

  const parsed = result.data;

  invariant(
    parsed.schemaVersion === config.schemaVersion &&
      parsed.featureSchemaVersion === config.featureSchemaVersion,
    RECOVERY_ERROR_CODES.INVALID_VERSION,
    'Unsupported recovery snapshot version.',
  );

  invariant(
    parsed.scopeKey === buildRecoveryScopeKey(parsed.scope),
    RECOVERY_ERROR_CODES.CORRUPTED,
    'Recovery scope identity is inconsistent.',
  );

  if (scope) {
    invariant(
      parsed.scopeKey === buildRecoveryScopeKey(scope),
      RECOVERY_ERROR_CODES.ACCESS_DENIED,
      'Recovery snapshot belongs to another scope.',
    );
  }

  invariant(
    parsed.projectId === parsed.document.project.id &&
      parsed.revisionId === parsed.document.revision.id &&
      parsed.revisionNumber === parsed.document.revision.number &&
      parsed.changeSequence === parsed.document.changeSequence &&
      parsed.revisionKey === buildRecoveryRevisionKey(parsed.revisionId),
    RECOVERY_ERROR_CODES.CORRUPTED,
    'Recovery snapshot identity is inconsistent.',
  );

  invariant(
    parsed.updatedAt >= parsed.createdAt && parsed.expiresAt > parsed.createdAt,
    RECOVERY_ERROR_CODES.CORRUPTED,
    'Recovery snapshot timestamps are invalid.',
  );

  invariant(
    allowExpired || parsed.expiresAt > now,
    RECOVERY_ERROR_CODES.EXPIRED,
    'Recovery snapshot has expired.',
  );

  invariant(
    parsed.status !== RECOVERY_STATUSES.CORRUPTED && parsed.status !== RECOVERY_STATUSES.DISCARDED,
    RECOVERY_ERROR_CODES.CORRUPTED,
    'Recovery snapshot is unavailable for restoration.',
  );

  validateRecoveryDocument(parsed.document, {
    scope: parsed.scope,
    config,
    projectValidator,
    requireProjectValidator,
  });

  const expectedChecksum = await calculateSHA256(getChecksumPayload(parsed));

  invariant(
    expectedChecksum === parsed.checksum,
    RECOVERY_ERROR_CODES.INVALID_CHECKSUM,
    'Recovery snapshot checksum verification failed.',
  );

  return parsed;
}

/* =========================================================
   INDEXEDDB DATABASE MIGRATION
========================================================= */

function ensureIndex(store, name, keyPath, options = {}) {
  if (!store.indexNames.contains(name)) {
    store.createIndex(name, keyPath, options);
  }
}

function ensureObjectStore(database, transaction, name, options = { keyPath: 'id' }) {
  return database.objectStoreNames.contains(name)
    ? transaction.objectStore(name)
    : database.createObjectStore(name, options);
}

export function upgradeRecoveryDatabase(database, oldVersion, newVersion, transaction) {
  // Preserve all previously declared application stores.
  for (const definition of storageConstants.INDEXED_DB_STORE_DEFINITIONS ?? []) {
    const store = ensureObjectStore(database, transaction, definition.name, definition.options);

    for (const index of definition.indexes ?? []) {
      ensureIndex(store, index.name, index.keyPath, index.options);
    }
  }

  const snapshots = ensureObjectStore(database, transaction, RECOVERY_STORES.SNAPSHOTS);

  ensureIndex(snapshots, RECOVERY_INDEXES.SCOPE, 'scopeKey');

  ensureIndex(snapshots, RECOVERY_INDEXES.PROJECT, ['scopeKey', 'projectId']);

  ensureIndex(snapshots, RECOVERY_INDEXES.REVISION, ['scopeKey', 'projectId', 'revisionKey']);

  ensureIndex(snapshots, RECOVERY_INDEXES.CREATED_AT, 'createdAt');

  ensureIndex(snapshots, RECOVERY_INDEXES.EXPIRES_AT, 'expiresAt');

  ensureIndex(snapshots, RECOVERY_INDEXES.CHECKSUM, ['scopeKey', 'checksum']);

  const autosave = ensureObjectStore(database, transaction, RECOVERY_STORES.AUTOSAVE);

  ensureIndex(autosave, RECOVERY_INDEXES.SCOPE, 'scopeKey');

  ensureIndex(autosave, RECOVERY_INDEXES.PROJECT, ['scopeKey', 'projectId']);

  ensureObjectStore(database, transaction, RECOVERY_STORES.SESSIONS);

  const migrations = ensureObjectStore(database, transaction, RECOVERY_STORES.MIGRATIONS);

  migrations.put({
    id: `database-version-${newVersion}`,
    fromVersion: oldVersion,
    toVersion: newVersion,
    migratedAt: Date.now(),
  });
}

/* =========================================================
   DATABASE CONNECTION FACTORY
========================================================= */

export function createRecoveryDatabase({
  name = RECOVERY_DATABASE_NAME,
  version = RECOVERY_DATABASE_VERSION,
  onBlocked = null,
  onTerminated = null,
  onVersionChange = null,
} = {}) {
  let connection = null;
  let opening = null;
  let generation = 0;

  async function initialize() {
    invariant(
      typeof globalThis.indexedDB !== 'undefined',
      RECOVERY_ERROR_CODES.UNAVAILABLE,
      'IndexedDB is unavailable in this environment.',
    );

    if (connection) {
      return connection;
    }

    if (opening) {
      return opening;
    }

    const currentGeneration = generation;

    opening = openDB(name, version, {
      upgrade: upgradeRecoveryDatabase,

      blocked(currentVersion, requestedVersion) {
        onBlocked?.({
          currentVersion,
          requestedVersion,
        });
      },

      blocking(currentVersion, requestedVersion) {
        close();

        onVersionChange?.({
          currentVersion,
          requestedVersion,
        });
      },

      terminated() {
        connection = null;
        opening = null;
        generation += 1;

        onTerminated?.();
      },
    })
      .then((database) => {
        if (currentGeneration !== generation) {
          database.close();

          throw new RecoveryStoreError(
            RECOVERY_ERROR_CODES.CANCELLED,
            'Database initialization was cancelled.',
          );
        }

        connection = database;

        return database;
      })
      .catch((error) => {
        throw normalizeRecoveryError(error);
      })
      .finally(() => {
        if (currentGeneration === generation) {
          opening = null;
        }
      });

    return opening;
  }

  function close() {
    generation += 1;

    connection?.close();

    connection = null;
    opening = null;
  }

  return Object.freeze({
    initialize,
    close,
    isOpen: () => connection !== null,
    name,
    version,
  });
}

/* =========================================================
   SNAPSHOT MIGRATION REGISTRY

   Existing snapshots are never silently rewritten.
   A registered migration creates a new draft checkpoint.
========================================================= */

export function createRecoveryMigrationRegistry() {
  const migrations = new Map();

  function register({ fromVersion, toVersion, migrate }) {
    invariant(
      Number.isInteger(fromVersion) &&
        fromVersion > 0 &&
        toVersion === fromVersion + 1 &&
        typeof migrate === 'function' &&
        !migrations.has(fromVersion),
      RECOVERY_ERROR_CODES.MIGRATION_FAILED,
      'Invalid recovery migration registration.',
    );

    migrations.set(fromVersion, {
      toVersion,
      migrate,
    });

    return () => migrations.delete(fromVersion);
  }

  function migrateDocument(document, fromVersion, targetVersion) {
    invariant(
      Number.isInteger(fromVersion) &&
        Number.isInteger(targetVersion) &&
        fromVersion > 0 &&
        fromVersion <= targetVersion &&
        targetVersion - fromVersion <= 20,
      RECOVERY_ERROR_CODES.MIGRATION_FAILED,
      'Invalid recovery migration version range.',
    );

    let current = clone(document);
    let version = fromVersion;

    const identity = {
      projectId: document.project.id,
      ownerId: document.project.ownerId,
      organizationId: document.project.organizationId,
    };

    while (version < targetVersion) {
      const migration = migrations.get(version);

      invariant(
        Boolean(migration),
        RECOVERY_ERROR_CODES.MIGRATION_FAILED,
        'Required recovery migration is unavailable.',
      );

      current = migration.migrate(clone(current));

      validateRecoveryData(current);

      invariant(
        current.project.id === identity.projectId &&
          current.project.ownerId === identity.ownerId &&
          current.project.organizationId === identity.organizationId,
        RECOVERY_ERROR_CODES.MIGRATION_FAILED,
        'Migration changed protected project identity.',
      );

      version = migration.toVersion;
    }

    return current;
  }

  return Object.freeze({
    register,
    migrateDocument,
    has: (version) => migrations.has(version),
  });
}

/* =========================================================
   TRANSACTION HELPER
========================================================= */

async function runTransaction(database, storeNames, mode, operation) {
  const transaction = database.transaction(storeNames, mode);

  // Attach a rejection handler immediately.
  const completion = transaction.done;

  completion.catch(() => {});

  try {
    const result = await operation(transaction);

    await completion;

    return result;
  } catch (error) {
    try {
      transaction.abort();
    } catch {
      // Transaction may already have completed.
    }

    await completion.catch(() => {});

    throw normalizeRecoveryError(error);
  }
}

/* =========================================================
   SNAPSHOT METADATA PROJECTION

   Never publish full recovery documents to Redux,
   React Query, BroadcastChannel or notification events.
========================================================= */

export function getSnapshotMetadata(snapshot) {
  return {
    id: snapshot.id,
    projectId: snapshot.projectId,
    projectName: snapshot.document.project.name,
    revisionId: snapshot.revisionId,
    revisionNumber: snapshot.revisionNumber,
    changeSequence: snapshot.changeSequence,
    type: snapshot.type,
    status: snapshot.status,
    checksum: snapshot.checksum,
    byteSize: snapshot.byteSize,
    schemaVersion: snapshot.schemaVersion,
    featureSchemaVersion: snapshot.featureSchemaVersion,
    createdAt: snapshot.createdAt,
    updatedAt: snapshot.updatedAt,
    expiresAt: snapshot.expiresAt,
    restoredAt: snapshot.restoredAt,
  };
}

/* =========================================================
   RETENTION AND QUOTA PLANNING
========================================================= */

function removeUnprotectedRecoveryRecord(record, protectedSet, removed) {
  if (!protectedSet.has(record.id)) {
    removed.add(record.id);
  }
}

function getRemainingRecoveryRecords(records, removed) {
  return records.filter((record) => !removed.has(record.id));
}

function removeExpiredRecoveryRecords(records, now, protectedSet, removed) {
  for (const record of records) {
    if (record.expiresAt <= now || record.status === RECOVERY_STATUSES.DISCARDED) {
      removeUnprotectedRecoveryRecord(record, protectedSet, removed);
    }
  }
}

function enforceProjectRevisionLimit(records, config, protectedSet, removed) {
  const projectGroups = new Map();

  for (const record of getRemainingRecoveryRecords(records, removed)) {
    if (!projectGroups.has(record.projectId)) {
      projectGroups.set(record.projectId, []);
    }

    projectGroups.get(record.projectId).push(record);
  }

  for (const group of projectGroups.values()) {
    group.sort(
      (first, second) =>
        second.createdAt - first.createdAt || second.changeSequence - first.changeSequence,
    );

    const revisionKeys = new Set();

    for (const record of group) {
      if (
        revisionKeys.has(record.revisionKey) ||
        revisionKeys.size < config.maximumRevisionsPerProject
      ) {
        revisionKeys.add(record.revisionKey);
      } else {
        removeUnprotectedRecoveryRecord(record, protectedSet, removed);
      }
    }

    const available = getRemainingRecoveryRecords(group, removed);

    for (let index = config.maximumRevisionsPerProject; index < available.length; index += 1) {
      removeUnprotectedRecoveryRecord(available[index], protectedSet, removed);
    }
  }
}

function enforceMaximumProjectCount(records, config, protectedSet, removed) {
  const latestByProject = new Map();

  for (const record of getRemainingRecoveryRecords(records, removed)) {
    const current = latestByProject.get(record.projectId) ?? 0;
    latestByProject.set(record.projectId, Math.max(current, record.createdAt));
  }

  const projects = [...latestByProject.entries()].sort((first, second) => second[1] - first[1]);

  for (let index = config.maximumProjects; index < projects.length; index += 1) {
    const projectId = projects[index][0];

    for (const record of getRemainingRecoveryRecords(records, removed)) {
      if (record.projectId === projectId) {
        removeUnprotectedRecoveryRecord(record, protectedSet, removed);
      }
    }
  }
}

function getRecoveryRecordPriority(record) {
  if (record.status === RECOVERY_STATUSES.CORRUPTED) {
    return 0;
  }

  return record.type === RECOVERY_TYPES.AUTOSAVE ? 1 : 2;
}

function shouldPreserveRecoveryRecord(record, records, removed, config) {
  if (!config.preserveLastValidRevision || record.status !== RECOVERY_STATUSES.AVAILABLE) {
    return false;
  }

  const validProjectSnapshots = getRemainingRecoveryRecords(records, removed).filter(
    (item) =>
      item.projectId === record.projectId && item.status === RECOVERY_STATUSES.AVAILABLE,
  );

  return validProjectSnapshots.length <= 1;
}

function removeRecoveryRecordsOverQuota(records, removed, candidates, config, totalBytes) {
  let remainingBytes = totalBytes;

  for (const record of candidates) {
    if (remainingBytes <= config.maximumStorageBytes) {
      break;
    }

    if (shouldPreserveRecoveryRecord(record, records, removed, config)) {
      continue;
    }

    removed.add(record.id);
    remainingBytes -= record.byteSize;
  }

  return remainingBytes;
}

export function planRecoveryCleanup(
  snapshots,
  { config = RECOVERY_CONFIG, now = Date.now(), protectedIds = [], incomingSnapshot = null } = {},
) {
  const protectedSet = new Set(protectedIds);

  if (incomingSnapshot) {
    protectedSet.add(incomingSnapshot.id);
  }

  const records = [...snapshots, ...(incomingSnapshot ? [incomingSnapshot] : [])];

  const removed = new Set();

  function canRemove(record) {
    return !protectedSet.has(record.id);
  }

  removeExpiredRecoveryRecords(records, now, protectedSet, removed);
  enforceProjectRevisionLimit(records, config, protectedSet, removed);
  enforceMaximumProjectCount(records, config, protectedSet, removed);

  const candidates = getRemainingRecoveryRecords(records, removed)
    .filter(canRemove)
    .sort(
      (first, second) =>
        getRecoveryRecordPriority(first) - getRecoveryRecordPriority(second) ||
        first.createdAt - second.createdAt,
    );

  let totalBytes = getRemainingRecoveryRecords(records, removed).reduce(
    (total, record) => total + record.byteSize,
    0,
  );

  totalBytes = removeRecoveryRecordsOverQuota(records, removed, candidates, config, totalBytes);

  const finalRecords = getRemainingRecoveryRecords(records, removed);

  const finalProjectCount = new Set(finalRecords.map((record) => record.projectId)).size;

  invariant(
    totalBytes <= config.maximumStorageBytes && finalProjectCount <= config.maximumProjects,
    RECOVERY_ERROR_CODES.QUOTA_EXCEEDED,
    'Recovery limits cannot be satisfied safely.',
  );

  return {
    removeIds: [...removed],
    remainingCount: finalRecords.length,
    remainingBytes: totalBytes,
  };
}

/* =========================================================
   CENTRALIZED RECOVERY STORE FACTORY
========================================================= */

// Store operations share adapters, database connections and lifecycle closures.
// eslint-disable-next-line max-lines-per-function
export function createRecoveryStore({
  config: overrides = {},

  databaseName = RECOVERY_DATABASE_NAME,

  clock = Date.now,

  projectValidator = createProjectValidationAdapter(),

  requireProjectValidator = true,

  authorizeProject = null,

  getCurrentRevision = null,

  channelFactory = typeof BroadcastChannel !== 'undefined'
    ? (name) => new BroadcastChannel(name)
    : null,

  onError = null,
} = {}) {
  const config = Object.freeze({
    ...RECOVERY_CONFIG,
    ...overrides,

    autosave: Object.freeze({
      ...RECOVERY_CONFIG.autosave,
      ...overrides.autosave,
    }),
  });

  const listeners = new Set();

  const migrations = createRecoveryMigrationRegistry();

  const instanceId = createId();

  let activeSession = null;
  let sessionGeneration = 0;
  let channel = null;
  let disposed = false;

  /* -------------------------------------------------------
     Event handling
  ------------------------------------------------------- */

  function publish(type, metadata = {}) {
    const event = {
      type,
      ...metadata,
      timestamp: clock(),
    };

    for (const listener of [...listeners]) {
      try {
        Promise.resolve(listener(clone(event))).catch(() => {});
      } catch {
        // Subscriber failures are isolated.
      }
    }
  }

  function reportError(error) {
    const normalized = normalizeRecoveryError(error);

    publish(RECOVERY_EVENTS.ERROR, {
      error: normalized.toJSON(),
    });

    try {
      Promise.resolve(onError?.(normalized.toJSON())).catch(() => {});
    } catch {
      // Error reporting must not interrupt recovery.
    }

    return normalized;
  }

  const database = createRecoveryDatabase({
    name: databaseName,

    version: config.databaseVersion,

    onBlocked(details) {
      publish(RECOVERY_EVENTS.DATABASE_BLOCKED, details);
    },

    onTerminated() {
      publish(RECOVERY_EVENTS.DATABASE_TERMINATED);
    },

    onVersionChange() {
      clearActiveSession();
    },
  });

  function assertEnabled() {
    invariant(
      config.enabled && !disposed,
      RECOVERY_ERROR_CODES.DISABLED,
      'Recovery service is disabled.',
    );
  }

  /* -------------------------------------------------------
     Cross-tab communication
  ------------------------------------------------------- */

  function broadcast(type, metadata = {}) {
    if (!channel || !activeSession) {
      return;
    }

    try {
      channel.postMessage({
        instanceId,
        type,
        scopeKey: activeSession.scopeKey,
        ...metadata,
      });
    } catch {
      // IndexedDB transactions remain authoritative.
    }
  }

  function startCrossTabSynchronization() {
    if (channel || !config.crossTabSynchronization || !channelFactory) {
      return;
    }

    channel = channelFactory(`${databaseName}:recovery-events`);

    channel.onmessage = ({ data }) => {
      if (
        !isPlainObject(data) ||
        data.instanceId === instanceId ||
        data.scopeKey !== activeSession?.scopeKey
      ) {
        return;
      }

      if (data.type === RECOVERY_EVENTS.SESSION_CLEARED) {
        clearActiveSession();

        publish(RECOVERY_EVENTS.SESSION_CLEARED);

        return;
      }

      publish(RECOVERY_EVENTS.EXTERNAL_CHANGE, {
        sourceEvent: data.type,
      });
    };
  }

  function stopCrossTabSynchronization() {
    channel?.close();

    channel = null;
  }

  /* -------------------------------------------------------
     Database initialization
  ------------------------------------------------------- */

  async function initialize() {
    assertEnabled();

    const connection = await database.initialize();

    startCrossTabSynchronization();

    publish(RECOVERY_EVENTS.INITIALIZED, {
      databaseVersion: connection.version,
    });

    return {
      name: connection.name,
      version: connection.version,
    };
  }

  /* -------------------------------------------------------
     Session lifecycle
  ------------------------------------------------------- */

  function clearActiveSession() {
    sessionGeneration += 1;

    activeSession = null;
  }

  async function activateSession(scope) {
    assertEnabled();

    const normalized = validateRecoveryScope(scope);

    const scopeKey = buildRecoveryScopeKey(normalized);

    const generation = ++sessionGeneration;

    activeSession = null;

    const connection = await database.initialize();

    const epoch = await runTransaction(
      connection,
      RECOVERY_STORES.SESSIONS,
      'readwrite',
      async (transaction) => {
        const store = transaction.objectStore(RECOVERY_STORES.SESSIONS);

        let record = await store.get(scopeKey);

        if (!record) {
          record = {
            id: scopeKey,
            epoch: 1,
            updatedAt: clock(),
          };

          await store.put(record);
        }

        return record.epoch;
      },
    );

    invariant(
      generation === sessionGeneration && !disposed,
      RECOVERY_ERROR_CODES.SESSION_CHANGED,
      'Recovery session changed during initialization.',
    );

    activeSession = {
      scope: normalized,
      scopeKey,
      epoch,
      generation,
    };

    startCrossTabSynchronization();

    publish(RECOVERY_EVENTS.SESSION_ACTIVATED);

    return clone(normalized);
  }

  function captureSession() {
    assertEnabled();

    invariant(
      activeSession !== null,
      RECOVERY_ERROR_CODES.ACCESS_DENIED,
      'An active recovery session is required.',
    );

    return clone(activeSession);
  }

  function assertCurrentSession(session) {
    invariant(
      activeSession !== null &&
        session.generation === sessionGeneration &&
        session.scopeKey === activeSession.scopeKey &&
        session.epoch === activeSession.epoch,
      RECOVERY_ERROR_CODES.SESSION_CHANGED,
      'Recovery operation belongs to an outdated session.',
    );
  }

  async function assertTransactionSession(transaction, session) {
    assertCurrentSession(session);

    const record = await transaction.objectStore(RECOVERY_STORES.SESSIONS).get(session.scopeKey);

    invariant(
      record?.epoch === session.epoch,
      RECOVERY_ERROR_CODES.SESSION_CHANGED,
      'Recovery session was invalidated by another tab.',
    );
  }

  /* -------------------------------------------------------
     Project authorization adapter

     Authorization must come from the current project
     service, not the stored recovery snapshot.
  ------------------------------------------------------- */

  async function assertProjectAccess(session, projectId, operation) {
    identifierSchema.parse(projectId);

    invariant(
      typeof authorizeProject === 'function',
      RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
      'Project authorization adapter is required.',
    );

    const allowed = await authorizeProject({
      scope: clone(session.scope),
      projectId,
      operation,
    });

    assertCurrentSession(session);

    invariant(
      allowed === true,
      RECOVERY_ERROR_CODES.ACCESS_DENIED,
      'Project recovery access was denied.',
    );
  }

  /* -------------------------------------------------------
     Current revision verification
  ------------------------------------------------------- */

  async function assertCurrentRevision(document, session) {
    invariant(
      typeof getCurrentRevision === 'function',
      RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
      'Current revision verification adapter is required.',
    );

    const current = await getCurrentRevision({
      scope: clone(session.scope),
      projectId: document.project.id,
    });

    assertCurrentSession(session);

    invariant(
      Boolean(current),
      RECOVERY_ERROR_CODES.STALE_REVISION,
      'Current project revision is unavailable.',
    );

    invariant(
      !immutableStatuses.has(current.status),
      RECOVERY_ERROR_CODES.IMMUTABLE_REVISION,
      'Current project revision is immutable.',
    );

    invariant(
      current.id === document.revision.id &&
        current.number === document.revision.number &&
        current.checksum === document.revision.checksum &&
        current.serverVersion === document.revision.serverVersion,
      RECOVERY_ERROR_CODES.STALE_REVISION,
      'Recovery snapshot uses an outdated base revision.',
    );
  }

  /* -------------------------------------------------------
     Transactional snapshot removal
  ------------------------------------------------------- */

  async function deleteSnapshotInTransaction(transaction, snapshot) {
    const snapshots = transaction.objectStore(RECOVERY_STORES.SNAPSHOTS);

    const autosave = transaction.objectStore(RECOVERY_STORES.AUTOSAVE);

    const metadataId = buildAutosaveMetadataId(
      snapshot.scopeKey,
      snapshot.projectId,
      snapshot.revisionKey,
    );

    const metadata = await autosave.get(metadataId);

    if (metadata?.snapshotId === snapshot.id) {
      await autosave.delete(metadataId);
    }

    await snapshots.delete(snapshot.id);
  }

  /* -------------------------------------------------------
     Save recovery snapshot

     SHA-256 is calculated before opening the write
     transaction to avoid inactive IndexedDB transactions.
  ------------------------------------------------------- */

  async function saveSnapshot(
    document,
    { type = RECOVERY_TYPES.AUTOSAVE, signal, isCurrent = null } = {},
  ) {
    const session = captureSession();

    throwIfAborted(signal);

    const safeDocument = validateRecoveryDocument(document, {
      scope: session.scope,
      config,
      projectValidator,
      requireProjectValidator,
    });

    assertWritableRecoveryDocument(safeDocument);

    await assertProjectAccess(session, safeDocument.project.id, 'write');

    await assertCurrentRevision(safeDocument, session);

    const snapshot = await createRecoverySnapshot({
      scope: session.scope,
      document: safeDocument,
      type,
      now: clock(),
      config,
      projectValidator,
      requireProjectValidator,
    });

    throwIfAborted(signal);

    assertCurrentSession(session);

    invariant(
      !isCurrent || isCurrent(),
      RECOVERY_ERROR_CODES.STALE_REVISION,
      'Workspace changed while preparing recovery data.',
    );

    const connection = await database.initialize();

    const saved = await runTransaction(
      connection,
      [RECOVERY_STORES.SNAPSHOTS, RECOVERY_STORES.AUTOSAVE, RECOVERY_STORES.SESSIONS],
      'readwrite',
      async (transaction) => {
        await assertTransactionSession(transaction, session);

        throwIfAborted(signal);

        const snapshots = transaction.objectStore(RECOVERY_STORES.SNAPSHOTS);

        const autosave = transaction.objectStore(RECOVERY_STORES.AUTOSAVE);

        const metadataId = buildAutosaveMetadataId(
          session.scopeKey,
          snapshot.projectId,
          snapshot.revisionKey,
        );

        const previous = await autosave.get(metadataId);

        const existing = await snapshots.index(RECOVERY_INDEXES.SCOPE).getAll(session.scopeKey);

        const sameRevision = existing.filter(
          (record) =>
            record.projectId === snapshot.projectId && record.revisionKey === snapshot.revisionKey,
        );

        const latestSequence = Math.max(
          -1,
          previous?.changeSequence ?? -1,
          ...sameRevision.map((record) => record.changeSequence),
        );

        invariant(
          snapshot.changeSequence >= latestSequence,
          RECOVERY_ERROR_CODES.STALE_REVISION,
          'A newer recovery checkpoint already exists.',
        );

        // Identical sequence numbers from independent tabs
        // may represent conflicting edits.
        const sameSequence = sameRevision.filter(
          (record) => record.changeSequence === snapshot.changeSequence,
        );

        for (const record of sameSequence) {
          const previousContent = {
            ...record.document,
            capturedAt: 0,
          };

          const nextContent = {
            ...snapshot.document,
            capturedAt: 0,
          };

          invariant(
            canonicalSerialize(previousContent) === canonicalSerialize(nextContent),
            RECOVERY_ERROR_CODES.CONFLICT,
            'Conflicting edits exist in another workspace.',
          );

          if (
            type === RECOVERY_TYPES.AUTOSAVE &&
            record.status === RECOVERY_STATUSES.AVAILABLE &&
            record.expiresAt > clock()
          ) {
            return record;
          }
        }

        const cleanup = planRecoveryCleanup(existing, {
          config,
          now: clock(),
          incomingSnapshot: snapshot,
        });

        for (const id of cleanup.removeIds) {
          const record = existing.find((item) => item.id === id);

          if (record) {
            await deleteSnapshotInTransaction(transaction, record);
          }
        }

        // Enforce the recovery-store budget across scopes.
        // Other users' data is never evicted automatically.
        const allRecords = await snapshots.getAll();

        const totalBytes = allRecords.reduce(
          (total, record) => total + Math.max(0, record.byteSize ?? 0),
          snapshot.byteSize,
        );

        invariant(
          totalBytes <= config.maximumStorageBytes,
          RECOVERY_ERROR_CODES.QUOTA_EXCEEDED,
          'Global recovery storage budget exceeded.',
        );

        assertCurrentSession(session);

        throwIfAborted(signal);

        invariant(
          !isCurrent || isCurrent(),
          RECOVERY_ERROR_CODES.STALE_REVISION,
          'Workspace changed before checkpoint commit.',
        );

        await snapshots.add(snapshot);

        if (type === RECOVERY_TYPES.AUTOSAVE) {
          await autosave.put(
            autosaveMetadataSchema.parse({
              id: metadataId,
              scopeKey: session.scopeKey,
              projectId: snapshot.projectId,
              revisionKey: snapshot.revisionKey,
              snapshotId: snapshot.id,
              changeSequence: snapshot.changeSequence,
              checksum: snapshot.checksum,
              status: AUTOSAVE_STATUSES.SAVED,
              lastSavedAt: clock(),
            }),
          );
        }

        return snapshot;
      },
    );

    assertCurrentSession(session);

    const metadata = getSnapshotMetadata(saved);

    publish(RECOVERY_EVENTS.SNAPSHOT_CREATED, { snapshot: metadata });

    broadcast(RECOVERY_EVENTS.SNAPSHOT_CREATED);

    return metadata;
  }

  /* -------------------------------------------------------
     Manual checkpoint
  ------------------------------------------------------- */

  function createCheckpoint(document, options = {}) {
    return saveSnapshot(document, {
      ...options,
      type: RECOVERY_TYPES.MANUAL_CHECKPOINT,
    });
  }

  /* -------------------------------------------------------
     Read scoped snapshot
  ------------------------------------------------------- */

  async function readRawSnapshot(id, session) {
    identifierSchema.parse(id);

    const connection = await database.initialize();

    return runTransaction(
      connection,
      [RECOVERY_STORES.SNAPSHOTS, RECOVERY_STORES.SESSIONS],
      'readonly',
      async (transaction) => {
        await assertTransactionSession(transaction, session);

        const record = await transaction.objectStore(RECOVERY_STORES.SNAPSHOTS).get(id);

        invariant(
          record?.scopeKey === session.scopeKey,
          RECOVERY_ERROR_CODES.NOT_FOUND,
          'Recovery snapshot was not found.',
        );

        return record;
      },
    );
  }

  /* -------------------------------------------------------
     Corrupted snapshot handling
  ------------------------------------------------------- */

  async function markSnapshotCorrupted(id, session) {
    const connection = await database.initialize();

    await runTransaction(
      connection,
      [RECOVERY_STORES.SNAPSHOTS, RECOVERY_STORES.SESSIONS],
      'readwrite',
      async (transaction) => {
        await assertTransactionSession(transaction, session);

        const store = transaction.objectStore(RECOVERY_STORES.SNAPSHOTS);

        const record = await store.get(id);

        if (record?.scopeKey !== session.scopeKey) {
          return;
        }

        await store.put({
          ...record,
          status: RECOVERY_STATUSES.CORRUPTED,
          updatedAt: clock(),
        });
      },
    );

    publish(RECOVERY_EVENTS.SNAPSHOT_CORRUPTED, {
      snapshotId: id,
    });

    broadcast(RECOVERY_EVENTS.SNAPSHOT_CORRUPTED);
  }

  /* -------------------------------------------------------
     Verified snapshot retrieval
  ------------------------------------------------------- */

  async function getSnapshot(id, { signal } = {}) {
    const session = captureSession();

    throwIfAborted(signal);

    const record = await readRawSnapshot(id, session);

    await assertProjectAccess(session, record.projectId, 'read');

    try {
      const verified = await verifyRecoverySnapshot(record, {
        scope: session.scope,
        config,
        projectValidator,
        requireProjectValidator,
        now: clock(),
      });

      throwIfAborted(signal);

      assertCurrentSession(session);

      return clone(verified);
    } catch (error) {
      if (
        [
          RECOVERY_ERROR_CODES.CORRUPTED,
          RECOVERY_ERROR_CODES.INVALID_CHECKSUM,
          RECOVERY_ERROR_CODES.FORBIDDEN_DATA,
          RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
        ].includes(error.code)
      ) {
        await markSnapshotCorrupted(id, session).catch(reportError);
      }

      throw error;
    }
  }

  /* -------------------------------------------------------
     Recovery discovery
  ------------------------------------------------------- */

  async function listSnapshots({
    projectId = null,
    includeExpired = false,
    includeCorrupted = false,
  } = {}) {
    const session = captureSession();

    const connection = await database.initialize();

    const records = await runTransaction(
      connection,
      [RECOVERY_STORES.SNAPSHOTS, RECOVERY_STORES.SESSIONS],
      'readonly',
      async (transaction) => {
        await assertTransactionSession(transaction, session);

        const store = transaction.objectStore(RECOVERY_STORES.SNAPSHOTS);

        if (projectId !== null) {
          identifierSchema.parse(projectId);

          return store.index(RECOVERY_INDEXES.PROJECT).getAll([session.scopeKey, projectId]);
        }

        return store.index(RECOVERY_INDEXES.SCOPE).getAll(session.scopeKey);
      },
    );

    const results = [];

    const authorization = new Map();

    for (const record of records) {
      assertCurrentSession(session);

      if (!includeExpired && record.expiresAt <= clock()) {
        continue;
      }

      if (!includeCorrupted && record.status === RECOVERY_STATUSES.CORRUPTED) {
        continue;
      }

      if (record.status === RECOVERY_STATUSES.DISCARDED) {
        continue;
      }

      if (!authorization.has(record.projectId)) {
        try {
          await assertProjectAccess(session, record.projectId, 'read');

          authorization.set(record.projectId, true);
        } catch (error) {
          if (error.code !== RECOVERY_ERROR_CODES.ACCESS_DENIED) {
            throw error;
          }

          authorization.set(record.projectId, false);
        }
      }

      if (!authorization.get(record.projectId)) {
        continue;
      }

      const parsed = recoverySnapshotSchema.safeParse(record);

      if (parsed.success) {
        results.push(getSnapshotMetadata(parsed.data));
      }
    }

    assertCurrentSession(session);

    return results.sort((first, second) => second.createdAt - first.createdAt);
  }

  async function discoverRecoveryProjects() {
    const snapshots = await listSnapshots();

    const projects = new Map();

    for (const snapshot of snapshots) {
      if (snapshot.status !== RECOVERY_STATUSES.AVAILABLE) {
        continue;
      }

      if (!projects.has(snapshot.projectId)) {
        projects.set(snapshot.projectId, {
          projectId: snapshot.projectId,
          projectName: snapshot.projectName,
          latestSnapshot: snapshot,
          snapshotCount: 0,
          verificationRequired: true,
        });
      }

      projects.get(snapshot.projectId).snapshotCount += 1;
    }

    return [...projects.values()];
  }

  async function getLatestSnapshot(projectId) {
    const snapshots = await listSnapshots({
      projectId,
    });

    for (const snapshot of snapshots) {
      if (snapshot.status !== RECOVERY_STATUSES.AVAILABLE) {
        continue;
      }

      try {
        return await getSnapshot(snapshot.id);
      } catch (error) {
        if (
          [
            RECOVERY_ERROR_CODES.CORRUPTED,
            RECOVERY_ERROR_CODES.INVALID_CHECKSUM,
            RECOVERY_ERROR_CODES.INVALID_SCHEMA,
            RECOVERY_ERROR_CODES.INVALID_FEATURE_GRAPH,
            RECOVERY_ERROR_CODES.EXPIRED,
          ].includes(error.code)
        ) {
          continue;
        }

        throw error;
      }
    }

    return null;
  }

  /* -------------------------------------------------------
     Restore as a new draft

     A recovery document never overwrites an existing
     approved revision or restores manufacturing approval.
  ------------------------------------------------------- */

  async function restoreAsDraft(snapshotId, { target = 'new-project', createDraft, signal } = {}) {
    const session = captureSession();

    invariant(
      typeof createDraft === 'function',
      RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
      'Draft creation adapter is required.',
    );

    invariant(
      ['new-project', 'new-revision'].includes(target),
      RECOVERY_ERROR_CODES.RESTORE_FAILED,
      'Unsupported recovery restoration target.',
    );

    const snapshot = await getSnapshot(snapshotId, {
      signal,
    });

    await assertProjectAccess(session, snapshot.projectId, 'restore');

    const document = clone(snapshot.document);

    const source = {
      projectId: document.project.id,
      revisionId: document.revision.id,
      revisionNumber: document.revision.number,
      snapshotId,
      checksum: snapshot.checksum,
    };

    if (target === 'new-project') {
      document.project.id = createId();

      document.project.ownerId = session.scope.userId;

      document.project.name = `${document.project.name.slice(0, 138)} (Recovered)`;
    }

    document.project.status = 'draft';

    document.revision = {
      id: null,
      number: 1,
      status: 'draft',
      checksum: null,
      serverVersion: null,
    };

    document.workspaceId = createId();

    document.changeSequence = 0;

    document.capturedAt = clock();

    const validated = validateRecoveryDocument(document, {
      scope: session.scope,
      config,
      projectValidator,
      requireProjectValidator,
    });

    throwIfAborted(signal);

    assertCurrentSession(session);

    // The adapter must allocate the actual revision number
    // and enforce server-side permissions and concurrency.
    const result = await createDraft({
      target,
      document: clone(validated),
      source,
      scope: clone(session.scope),
      signal,

      policy: {
        createNewRevision: true,
        overwriteExistingRevision: false,
        preserveApproval: false,
        preserveManufacturingValidation: false,
        regenerateGeometry: true,
      },
    });

    assertCurrentSession(session);

    invariant(
      result?.status === 'draft' &&
        typeof result.projectId === 'string' &&
        typeof result.revisionId === 'string' &&
        result.revisionId !== source.revisionId &&
        (target !== 'new-project' || result.projectId !== source.projectId),
      RECOVERY_ERROR_CODES.RESTORE_FAILED,
      'Restoration adapter did not return a new draft.',
    );

    const connection = await database.initialize();

    // The draft may already exist if this bookkeeping
    // transaction fails. Never retry draft creation blindly.
    let bookkeepingComplete = true;

    try {
      await runTransaction(
        connection,
        [RECOVERY_STORES.SNAPSHOTS, RECOVERY_STORES.SESSIONS],
        'readwrite',
        async (transaction) => {
          await assertTransactionSession(transaction, session);

          const store = transaction.objectStore(RECOVERY_STORES.SNAPSHOTS);

          const current = await store.get(snapshotId);

          if (current?.scopeKey === session.scopeKey && current.checksum === snapshot.checksum) {
            await store.put({
              ...current,
              status: RECOVERY_STATUSES.RESTORED,
              restoredAt: clock(),
              updatedAt: clock(),
            });
          }
        },
      );
    } catch (error) {
      bookkeepingComplete = false;

      reportError(error);
    }

    publish(RECOVERY_EVENTS.SNAPSHOT_RESTORED, {
      snapshotId,
      projectId: result.projectId,
      revisionId: result.revisionId,
    });

    broadcast(RECOVERY_EVENTS.SNAPSHOT_RESTORED);

    return {
      projectId: result.projectId,
      revisionId: result.revisionId,
      status: 'draft',
      bookkeepingComplete,
    };
  }

  /* -------------------------------------------------------
     Explicit snapshot deletion
  ------------------------------------------------------- */

  async function deleteSnapshot(id) {
    const session = captureSession();

    const record = await readRawSnapshot(id, session);

    await assertProjectAccess(session, record.projectId, 'delete-recovery');

    const connection = await database.initialize();

    await runTransaction(
      connection,
      [RECOVERY_STORES.SNAPSHOTS, RECOVERY_STORES.AUTOSAVE, RECOVERY_STORES.SESSIONS],
      'readwrite',
      async (transaction) => {
        await assertTransactionSession(transaction, session);

        const current = await transaction.objectStore(RECOVERY_STORES.SNAPSHOTS).get(id);

        if (current?.scopeKey === session.scopeKey) {
          await deleteSnapshotInTransaction(transaction, current);
        }
      },
    );

    publish(RECOVERY_EVENTS.SNAPSHOT_REMOVED, {
      snapshotId: id,
    });

    broadcast(RECOVERY_EVENTS.SNAPSHOT_REMOVED);

    return true;
  }

  /* -------------------------------------------------------
     Retention cleanup
  ------------------------------------------------------- */

  async function cleanupExpiredSnapshots() {
    const session = captureSession();

    const connection = await database.initialize();

    return runTransaction(
      connection,
      [RECOVERY_STORES.SNAPSHOTS, RECOVERY_STORES.AUTOSAVE, RECOVERY_STORES.SESSIONS],
      'readwrite',
      async (transaction) => {
        await assertTransactionSession(transaction, session);

        const records = await transaction
          .objectStore(RECOVERY_STORES.SNAPSHOTS)
          .index(RECOVERY_INDEXES.SCOPE)
          .getAll(session.scopeKey);

        let removed = 0;
        let releasedBytes = 0;

        for (const record of records) {
          if (record.expiresAt > clock()) {
            continue;
          }

          await deleteSnapshotInTransaction(transaction, record);

          removed += 1;

          releasedBytes += record.byteSize ?? 0;
        }

        return {
          removed,
          releasedBytes,
        };
      },
    );
  }

  /* -------------------------------------------------------
     Storage usage and quota diagnostics
  ------------------------------------------------------- */

  async function getStorageUsage() {
    const session = captureSession();

    const connection = await database.initialize();

    const records = await runTransaction(
      connection,
      [RECOVERY_STORES.SNAPSHOTS, RECOVERY_STORES.SESSIONS],
      'readonly',
      async (transaction) => {
        await assertTransactionSession(transaction, session);

        return transaction
          .objectStore(RECOVERY_STORES.SNAPSHOTS)
          .index(RECOVERY_INDEXES.SCOPE)
          .getAll(session.scopeKey);
      },
    );

    const recoveryBytes = records.reduce(
      (total, record) => total + Math.max(0, record.byteSize ?? 0),
      0,
    );

    let originEstimate = null;

    try {
      originEstimate = (await globalThis.navigator?.storage?.estimate?.()) ?? null;
    } catch {
      // Browser storage estimates are optional.
    }

    assertCurrentSession(session);

    return {
      recoveryBytes,

      maximumRecoveryBytes: config.maximumStorageBytes,

      recoveryUsagePercentage: Math.min(100, (recoveryBytes / config.maximumStorageBytes) * 100),

      snapshotCount: records.length,

      projectCount: new Set(records.map((record) => record.projectId)).size,

      originUsageBytes: originEstimate?.usage ?? null,

      originQuotaBytes: originEstimate?.quota ?? null,

      estimated: true,
    };
  }

  /* -------------------------------------------------------
     Autosave metadata retrieval
  ------------------------------------------------------- */

  async function getAutosaveMetadata(projectId, revisionId) {
    const session = captureSession();

    await assertProjectAccess(session, projectId, 'read');

    const id = buildAutosaveMetadataId(
      session.scopeKey,
      projectId,
      buildRecoveryRevisionKey(revisionId),
    );

    const connection = await database.initialize();

    return runTransaction(
      connection,
      [RECOVERY_STORES.AUTOSAVE, RECOVERY_STORES.SESSIONS],
      'readonly',
      async (transaction) => {
        await assertTransactionSession(transaction, session);

        const record = await transaction.objectStore(RECOVERY_STORES.AUTOSAVE).get(id);

        return record ? autosaveMetadataSchema.parse(record) : null;
      },
    );
  }

  /* -------------------------------------------------------
     Logout cleanup

     Session epoch invalidation and snapshot deletion are
     performed in the same IndexedDB write transaction.
  ------------------------------------------------------- */

  async function logoutCleanup({ expectedUserId, expectedOrganizationId } = {}) {
    if (!activeSession) {
      return {
        success: true,
        removed: 0,
      };
    }

    const session = captureSession();

    invariant(
      expectedUserId === session.scope.userId &&
        expectedOrganizationId === session.scope.organizationId,
      RECOVERY_ERROR_CODES.SESSION_CHANGED,
      'Logout cleanup belongs to another session.',
    );

    try {
      const connection = await database.initialize();

      const result = await runTransaction(
        connection,
        [RECOVERY_STORES.SNAPSHOTS, RECOVERY_STORES.AUTOSAVE, RECOVERY_STORES.SESSIONS],
        'readwrite',
        async (transaction) => {
          await assertTransactionSession(transaction, session);

          const sessions = transaction.objectStore(RECOVERY_STORES.SESSIONS);

          await sessions.put({
            id: session.scopeKey,
            epoch: session.epoch + 1,
            updatedAt: clock(),
          });

          let removed = 0;

          if (config.clearOnLogout) {
            const records = await transaction
              .objectStore(RECOVERY_STORES.SNAPSHOTS)
              .index(RECOVERY_INDEXES.SCOPE)
              .getAll(session.scopeKey);

            for (const record of records) {
              await deleteSnapshotInTransaction(transaction, record);

              removed += 1;
            }

            const autosave = transaction.objectStore(RECOVERY_STORES.AUTOSAVE);

            const keys = await autosave.index(RECOVERY_INDEXES.SCOPE).getAllKeys(session.scopeKey);

            for (const key of keys) {
              await autosave.delete(key);
            }
          }

          return {
            success: true,
            removed,
          };
        },
      );

      if (activeSession?.generation === session.generation) {
        broadcast(RECOVERY_EVENTS.SESSION_CLEARED);

        publish(RECOVERY_EVENTS.SESSION_CLEARED);
      }

      return result;
    } finally {
      if (activeSession?.generation === session.generation) {
        clearActiveSession();
      }
    }
  }

  /* -------------------------------------------------------
     Subscriptions and disposal
  ------------------------------------------------------- */

  function subscribe(listener) {
    invariant(
      typeof listener === 'function',
      RECOVERY_ERROR_CODES.INVALID_SCHEMA,
      'Recovery subscriber must be a function.',
    );

    listeners.add(listener);

    return () => listeners.delete(listener);
  }

  function dispose() {
    if (disposed) {
      return;
    }

    disposed = true;

    clearActiveSession();

    stopCrossTabSynchronization();

    database.close();

    listeners.clear();
  }

  return Object.freeze({
    initialize,
    activateSession,
    clearActiveSession,
    captureSession,
    assertCurrentSession,

    saveSnapshot,
    createCheckpoint,
    getSnapshot,
    listSnapshots,
    getLatestSnapshot,
    discoverRecoveryProjects,
    restoreAsDraft,
    deleteSnapshot,

    cleanupExpiredSnapshots,
    getStorageUsage,
    getAutosaveMetadata,

    logoutCleanup,
    subscribe,
    dispose,

    migrations,
    config,

    getActiveScope() {
      return activeSession ? clone(activeSession.scope) : null;
    },

    getDiagnostics() {
      return {
        enabled: config.enabled,
        databaseOpen: database.isOpen(),
        sessionActive: activeSession !== null,
        sessionGeneration,
        crossTabSynchronization: channel !== null,
        listenerCount: listeners.size,
        disposed,
      };
    },
  });
}

/* =========================================================
   ZUSTAND WORKSPACE RECOVERY ADAPTER

   Explicit mapping is required because the live workspace
   and persisted recovery document have different contracts.
========================================================= */

export function createWorkspaceRecoveryAdapter({
  workspaceStore = useWorkspaceStore,

  selectRecoveryDocument,

  selectChangeSequence,

  selectDirty,

  selectProjectId,

  selectRevisionId,

  applyRecoveredDraft,

  onCheckpointSaved = null,
} = {}) {
  const requiredSelectors = [
    selectRecoveryDocument,
    selectChangeSequence,
    selectDirty,
    selectProjectId,
    selectRevisionId,
  ];

  invariant(
    typeof workspaceStore?.getState === 'function' &&
      typeof workspaceStore?.subscribe === 'function' &&
      requiredSelectors.every((selector) => typeof selector === 'function'),
    RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
    'Workspace recovery selectors must be configured.',
  );

  function getIdentity() {
    const state = workspaceStore.getState();

    return {
      projectId: selectProjectId(state),
      revisionId: selectRevisionId(state),
      changeSequence: selectChangeSequence(state),
    };
  }

  function isCurrent(identity) {
    const current = getIdentity();

    return (
      current.projectId === identity.projectId &&
      current.revisionId === identity.revisionId &&
      current.changeSequence === identity.changeSequence
    );
  }

  function captureDocument() {
    const state = workspaceStore.getState();

    const identity = {
      projectId: selectProjectId(state),
      revisionId: selectRevisionId(state),
      changeSequence: selectChangeSequence(state),
    };

    // The selector must explicitly select JSON-safe CAD
    // parameters, never spread the entire Zustand state.
    const selected = selectRecoveryDocument(state);

    validateRecoveryData(selected);

    const document = clone(selected);

    invariant(
      document.project.id === identity.projectId &&
        document.revision.id === identity.revisionId &&
        document.changeSequence === identity.changeSequence,
      RECOVERY_ERROR_CODES.STALE_REVISION,
      'Workspace snapshot identity does not match its state.',
    );

    return {
      document,
      identity,
    };
  }

  function markCheckpointSaved(metadata, identity) {
    if (!isCurrent(identity)) {
      return false;
    }

    // Local recovery must not clear the server dirty flag.
    onCheckpointSaved?.(metadata, workspaceStore);

    return true;
  }

  function restoreDraft(draft) {
    invariant(
      typeof applyRecoveredDraft === 'function',
      RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
      'Workspace restoration action is required.',
    );

    invariant(
      draft.status === 'draft',
      RECOVERY_ERROR_CODES.IMMUTABLE_REVISION,
      'Only a newly created draft can be restored.',
    );

    return applyRecoveredDraft(draft, workspaceStore);
  }

  function subscribe(listener) {
    let previous = getIdentity();

    return workspaceStore.subscribe(() => {
      const current = getIdentity();

      if (
        current.projectId !== previous.projectId ||
        current.revisionId !== previous.revisionId ||
        current.changeSequence !== previous.changeSequence
      ) {
        const oldIdentity = previous;

        previous = current;

        listener(current, oldIdentity);
      }
    });
  }

  return Object.freeze({
    getIdentity,
    isCurrent,
    captureDocument,
    markCheckpointSaved,
    restoreDraft,
    subscribe,

    isDirty() {
      return Boolean(selectDirty(workspaceStore.getState()));
    },
  });
}

/* =========================================================
   AUTOSAVE SCHEDULER

   Local recovery only.
   Remote authoritative saves remain in the project API.
========================================================= */

// Scheduler operations share timers, subscriptions and in-flight save state.
// eslint-disable-next-line max-lines-per-function
export function createAutosaveScheduler({
  recoveryStore,

  workspaceAdapter,

  config = recoveryStore.config.autosave,

  eventTarget = typeof document !== 'undefined' ? document : null,

  onStatusChange = null,
} = {}) {
  invariant(
    recoveryStore && workspaceAdapter,
    RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
    'Autosave requires recovery and workspace adapters.',
  );

  let status = AUTOSAVE_STATUSES.IDLE;

  let running = false;
  let paused = false;

  let intervalTimer = null;
  let debounceTimer = null;

  let unsubscribe = null;
  let unsubscribeRecovery = null;

  let activeController = null;
  let activeSave = null;

  let pending = false;
  let lastSavedAt = null;
  let lastError = null;
  let lastCheckpointIdentity = null;
  let lifecycleGeneration = 0;

  function setStatus(nextStatus, details = {}) {
    status = nextStatus;

    try {
      onStatusChange?.({
        status,
        lastSavedAt,
        lastError,
        ...details,
      });
    } catch {
      // UI subscribers cannot interrupt autosave.
    }
  }

  function setStoppedState() {
    running = false;
    paused = true;
    pending = false;
  }

  function clearDebounce() {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);

      debounceTimer = null;
    }
  }

  function isAlreadyCheckpointed(identity) {
    return (
      lastCheckpointIdentity?.projectId === identity.projectId &&
      lastCheckpointIdentity?.revisionId === identity.revisionId &&
      lastCheckpointIdentity?.changeSequence === identity.changeSequence
    );
  }

  async function performSave(signal) {
    const session = recoveryStore.captureSession();

    const captured = workspaceAdapter.captureDocument();

    if (!captured.identity.projectId || isAlreadyCheckpointed(captured.identity)) {
      setStatus(AUTOSAVE_STATUSES.SAVED);

      return null;
    }

    const attempts = Math.max(1, config.maximumAttempts);

    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      throwIfAborted(signal);

      recoveryStore.assertCurrentSession(session);

      invariant(
        workspaceAdapter.isCurrent(captured.identity),
        RECOVERY_ERROR_CODES.STALE_REVISION,
        'Workspace changed before autosave.',
      );

      setStatus(AUTOSAVE_STATUSES.SAVING, {
        attempt,
      });

      try {
        const metadata = await recoveryStore.saveSnapshot(captured.document, {
          type: RECOVERY_TYPES.AUTOSAVE,
          signal,

          isCurrent: () => workspaceAdapter.isCurrent(captured.identity),
        });

        throwIfAborted(signal);

        recoveryStore.assertCurrentSession(session);

        if (!workspaceAdapter.isCurrent(captured.identity)) {
          pending = true;

          setStatus(AUTOSAVE_STATUSES.DIRTY);

          return metadata;
        }

        lastCheckpointIdentity = clone(captured.identity);

        lastSavedAt = metadata.createdAt;

        lastError = null;

        workspaceAdapter.markCheckpointSaved(metadata, captured.identity);

        setStatus(AUTOSAVE_STATUSES.SAVED);

        return metadata;
      } catch (error) {
        const normalized = normalizeRecoveryError(error);

        lastError = normalized.toJSON();

        if (!normalized.retryable || attempt === attempts) {
          throw normalized;
        }

        setStatus(AUTOSAVE_STATUSES.RETRYING, {
          attempt,
        });

        await sleep(config.retryDelayMs, signal);
      }
    }

    return null;
  }

  function flush() {
    if (!running || paused || !config.enabled) {
      return Promise.resolve(null);
    }

    if (activeSave) {
      pending = true;

      return activeSave;
    }

    if (
      !workspaceAdapter.getIdentity().projectId ||
      (config.onlyWhenDirty && !workspaceAdapter.isDirty())
    ) {
      return Promise.resolve(null);
    }

    clearDebounce();

    pending = false;

    activeController = new AbortController();

    const controller = activeController;

    activeSave = performSave(controller.signal)
      .catch((error) => {
        const normalized = normalizeRecoveryError(error);

        lastError = normalized.toJSON();

        if (normalized.code === RECOVERY_ERROR_CODES.CONFLICT) {
          paused = true;

          setStatus(AUTOSAVE_STATUSES.CONFLICT);
        } else if (normalized.code === RECOVERY_ERROR_CODES.STALE_REVISION) {
          setStatus(AUTOSAVE_STATUSES.DIRTY);
        } else if (
          [RECOVERY_ERROR_CODES.CANCELLED, RECOVERY_ERROR_CODES.SESSION_CHANGED].includes(
            normalized.code,
          )
        ) {
          setStatus(AUTOSAVE_STATUSES.PAUSED);
        } else {
          setStatus(AUTOSAVE_STATUSES.FAILED);
        }

        return null;
      })
      .finally(() => {
        activeSave = null;
        activeController = null;

        if (pending && running && !paused) {
          schedule();
        }
      });

    return activeSave;
  }

  function schedule() {
    if (!running || paused || !config.enabled) {
      return;
    }

    clearDebounce();

    if (activeSave) {
      pending = true;

      return;
    }

    setStatus(AUTOSAVE_STATUSES.PENDING);

    debounceTimer = setTimeout(() => {
      debounceTimer = null;

      void flush();
    }, config.debounceMs);
  }

  function handleWorkspaceChange(current, previous) {
    if (current.projectId !== previous.projectId || current.revisionId !== previous.revisionId) {
      activeController?.abort();

      lastCheckpointIdentity = null;
    }

    if (workspaceAdapter.isDirty()) {
      setStatus(AUTOSAVE_STATUSES.DIRTY);

      schedule();
    }
  }

  function handleVisibilityChange() {
    if (config.saveOnVisibilityChange && eventTarget?.visibilityState === 'hidden') {
      // Best effort only. Browsers may terminate the page
      // before asynchronous IndexedDB work completes.
      void flush();
    }
  }

  function start() {
    if (running) {
      return false;
    }

    if (!config.enabled) {
      setStatus(AUTOSAVE_STATUSES.DISABLED);

      return false;
    }

    recoveryStore.captureSession();

    lifecycleGeneration += 1;
    running = true;
    paused = false;

    unsubscribe = workspaceAdapter.subscribe(handleWorkspaceChange);

    unsubscribeRecovery = recoveryStore.subscribe((event) => {
      if (event.type === RECOVERY_EVENTS.SESSION_CLEARED) {
        void stop();
      }
    });

    intervalTimer = setInterval(() => {
      void flush();
    }, config.intervalMs);

    eventTarget?.addEventListener('visibilitychange', handleVisibilityChange);

    setStatus(AUTOSAVE_STATUSES.IDLE);

    if (workspaceAdapter.isDirty()) {
      schedule();
    }

    return true;
  }

  function pause() {
    lifecycleGeneration += 1;
    paused = true;

    pending = false;

    clearDebounce();

    activeController?.abort();

    setStatus(AUTOSAVE_STATUSES.PAUSED);
  }

  function resume() {
    if (!running) {
      return start();
    }

    recoveryStore.captureSession();

    lifecycleGeneration += 1;
    paused = false;

    lastError = null;

    schedule();

    return true;
  }

  async function stop({ flushBeforeStop = false } = {}) {
    const stopGeneration = ++lifecycleGeneration;

    if (flushBeforeStop && running && !paused) {
      await flush();
    }

    if (stopGeneration !== lifecycleGeneration) {
      return;
    }

    setStoppedState();

    clearDebounce();

    if (intervalTimer !== null) {
      clearInterval(intervalTimer);

      intervalTimer = null;
    }

    unsubscribe?.();
    unsubscribeRecovery?.();

    unsubscribe = null;
    unsubscribeRecovery = null;

    eventTarget?.removeEventListener('visibilitychange', handleVisibilityChange);

    activeController?.abort();

    const saveToWaitFor = activeSave;

    lastCheckpointIdentity = null;

    await saveToWaitFor?.catch(() => {});

    if (stopGeneration === lifecycleGeneration) {
      setStatus(AUTOSAVE_STATUSES.IDLE);
    }
  }

  return Object.freeze({
    start,
    stop,
    pause,
    resume,
    schedule,
    flush,

    getStatus() {
      return {
        status,
        running,
        paused,
        pending,
        saving: activeSave !== null,
        lastSavedAt,
        lastError,
      };
    },
  });
}

/* =========================================================
   TANSTACK QUERY AND API INTEGRATION

   Recovery documents are never inserted into QueryClient.
   Only existing project metadata queries are invalidated.
========================================================= */

export function createRecoveryApiAdapter({
  apiClient = apiModule.apiClient ?? apiModule.default,

  queryClient = queryModule.queryClient ?? queryModule.default,

  createDraftRequest,

  getProjectQueryKeys = () => [],
} = {}) {
  async function createDraft(request) {
    invariant(
      typeof createDraftRequest === 'function',
      RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
      'Backend draft creation endpoint is not configured.',
    );

    const result = await createDraftRequest({
      apiClient,
      ...request,
    });

    invariant(
      result?.status === 'draft' &&
        typeof result.projectId === 'string' &&
        typeof result.revisionId === 'string',
      RECOVERY_ERROR_CODES.RESTORE_FAILED,
      'Backend did not return valid draft metadata.',
    );

    if (queryClient?.invalidateQueries) {
      const keys = getProjectQueryKeys({
        scope: request.scope,
        projectId: result.projectId,
      });

      // A cache invalidation failure must not cause the
      // already completed draft creation to be retried.
      await Promise.allSettled(
        keys.map((queryKey) =>
          queryClient.invalidateQueries({
            queryKey,
          }),
        ),
      );
    }

    return {
      projectId: result.projectId,
      revisionId: result.revisionId,
      status: result.status,
    };
  }

  return Object.freeze({
    createDraft,
  });
}

/* =========================================================
   LOCAL PREFERENCE INTEGRATION
========================================================= */

export function resolveAutosavePreferences({
  preferenceService = localStorageService,

  scope,

  config = RECOVERY_CONFIG.autosave,
} = {}) {
  let preferences = null;

  try {
    preferences = preferenceService.getPreference('autosave', {
      scope,
      fallbackToDefault: true,
    });
  } catch {
    // Preferences may be unavailable before login.
  }

  return {
    ...config,

    enabled: config.enabled && (preferences?.enabled ?? true),

    intervalMs:
      Number.isSafeInteger(preferences?.intervalMs) &&
      preferences.intervalMs >= 5000 &&
      preferences.intervalMs <= 600000
        ? preferences.intervalMs
        : config.intervalMs,
  };
}

/* =========================================================
   APPLICATION RECOVERY SERVICE CONFIGURATION

   Configure once during AppProviders initialization.
   No guessed backend endpoints or authorization rules.
========================================================= */

let configuredRecoveryStore = null;

export function configureRecoveryStore(options = {}) {
  invariant(
    configuredRecoveryStore === null,
    RECOVERY_ERROR_CODES.CONFLICT,
    'Application recovery service is already configured.',
  );

  configuredRecoveryStore = createRecoveryStore(options);

  return configuredRecoveryStore;
}

export function getRecoveryStore() {
  invariant(
    configuredRecoveryStore !== null,
    RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
    'Application recovery service has not been configured.',
  );

  return configuredRecoveryStore;
}

export function disposeRecoveryStore() {
  configuredRecoveryStore?.dispose();

  configuredRecoveryStore = null;
}

/* =========================================================
   REDUX SERVICE REGISTRATION ADAPTER
========================================================= */

export function createRecoveryStoreService({
  service,

  scheduler = null,
} = {}) {
  invariant(
    Boolean(service),
    RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
    'Recovery store service is required.',
  );

  async function initialize() {
    return service.initialize();
  }

  async function activateSession({ userId, organizationId = null }) {
    await scheduler?.stop();

    await service.activateSession({
      userId,
      organizationId,
    });

    await service.cleanupExpiredSnapshots();

    scheduler?.start();

    return {
      success: true,
    };
  }

  async function reset(context = {}) {
    throwIfAborted(context.signal);

    const scope = service.getActiveScope();

    if (!scope) {
      return {
        success: true,
        removed: 0,
      };
    }

    invariant(
      context.userId === scope.userId && (context.organizationId ?? null) === scope.organizationId,
      RECOVERY_ERROR_CODES.SESSION_CHANGED,
      'Recovery cleanup context is outdated.',
    );

    await scheduler?.stop();

    throwIfAborted(context.signal);

    return service.logoutCleanup({
      expectedUserId: scope.userId,
      expectedOrganizationId: scope.organizationId,
    });
  }

  return Object.freeze({
    initialize,
    activateSession,

    reset,
    clear: reset,
    logoutCleanup: reset,

    getDiagnostics() {
      return {
        ...service.getDiagnostics(),

        autosave: scheduler?.getStatus() ?? null,
      };
    },
  });
}

export function registerRecoveryStoreService({
  service = getRecoveryStore(),

  scheduler = null,

  registry = reduxStore,

  serviceName = null,
} = {}) {
  const names = registry.STORE_SERVICE_NAMES ?? {};

  const name = serviceName ?? names.RECOVERY ?? names.RECOVERY_STORE ?? names.AUTOSAVE;

  invariant(
    typeof name === 'string' && typeof registry.registerStoreService === 'function',
    RECOVERY_ERROR_CODES.ADAPTER_REQUIRED,
    'Redux recovery service registry is not configured.',
  );

  return registry.registerStoreService(
    name,

    createRecoveryStoreService({
      service,
      scheduler,
    }),
  );
}

/* =========================================================
   ISOLATED TEST SUPPORT

   Import fake-indexeddb/auto before constructing this
   service in Node.js or Vitest.
========================================================= */

export function createTestRecoveryStore({
  initialTime = 1700000000000,

  config = {},

  authorizeProject = async () => true,

  getCurrentRevision = async () => ({
    id: 'revision-001',
    number: 1,
    status: 'draft',
    checksum: null,
    serverVersion: null,
  }),
} = {}) {
  let currentTime = initialTime;

  const databaseName = `jewelcad-recovery-test-${createId()}`;

  const service = createRecoveryStore({
    databaseName,

    clock: () => currentTime,

    config: {
      ...config,
      enabled: true,
      clearOnLogout: true,
      crossTabSynchronization: false,
    },

    // Isolated tests validate the local recovery contract.
    // Production must retain the existing project validator.
    projectValidator: null,

    requireProjectValidator: false,

    authorizeProject,

    getCurrentRevision,

    channelFactory: null,
  });

  async function initialize() {
    await service.initialize();

    await service.activateSession({
      userId: 'user-001',
      organizationId: 'organization-001',
    });

    return service;
  }

  async function dispose() {
    service.dispose();

    await new Promise((resolve, reject) => {
      const request = globalThis.indexedDB.deleteDatabase(databaseName);

      request.onsuccess = () => resolve();

      request.onerror = () => reject(request.error);

      request.onblocked = () => {
        reject(new Error('Test database deletion was blocked.'));
      };
    });
  }

  return Object.freeze({
    service,
    databaseName,
    initialize,
    dispose,

    advanceTime(milliseconds) {
      invariant(
        Number.isSafeInteger(milliseconds) && milliseconds >= 0,
        RECOVERY_ERROR_CODES.INVALID_SCHEMA,
        'Invalid test clock increment.',
      );

      currentTime += milliseconds;

      return currentTime;
    },

    getCurrentTime() {
      return currentTime;
    },
  });
}

/* =========================================================
   RECOVERY TEST FIXTURE
========================================================= */

export function createRecoveryTestDocument({
  projectId = 'project-001',

  userId = 'user-001',

  organizationId = 'organization-001',

  revisionId = 'revision-001',

  changeSequence = 1,

  capturedAt = 1700000000000,
} = {}) {
  return {
    project: {
      id: projectId,
      name: 'Reference Ring',
      description: 'Recovery validation fixture.',
      category: 'ring',
      ownerId: userId,
      organizationId,
      unit: 'mm',
      status: 'draft',
    },

    revision: {
      id: revisionId,
      number: 1,
      status: 'draft',
      checksum: null,
      serverVersion: null,
    },

    workspaceId: 'workspace-001',

    changeSequence,

    featureGraph: {
      schemaVersion: RECOVERY_CONFIG.featureSchemaVersion,

      features: [
        {
          id: 'feature-001',

          type: 'ring-shank',

          name: 'Reference Ring Shank',

          dependencies: [],

          parameters: {
            innerDiameterMm: 18,
            radialThicknessMm: 1.8,
            bandWidthMm: 3,
          },

          suppressed: false,

          outputObjectIds: ['object-001'],
        },
      ],
    },

    objects: [
      {
        id: 'object-001',

        name: 'Ring Shank',

        type: 'solid',

        featureId: 'feature-001',

        parentId: null,

        layerId: 'layer-001',

        materialId: null,

        gemstoneId: null,

        visible: true,

        locked: false,

        transform: {
          position: [0, 0, 0],

          rotation: [0, 0, 0],

          scale: [1, 1, 1],
        },
      },
    ],

    layers: [
      {
        id: 'layer-001',

        name: 'Default Layer',

        visible: true,

        locked: false,

        color: '#0D9488',

        order: 0,
      },
    ],

    materials: [],

    gemstones: [],

    settings: [],

    manufacturingProfile: null,

    workspacePreferences: {},

    capturedAt,
  };
}

/* =========================================================
   DEFAULT APPLICATION SERVICE FACADE
========================================================= */

export const recoveryStore = Object.freeze({
  initialize: (...args) => getRecoveryStore().initialize(...args),

  activateSession: (...args) => getRecoveryStore().activateSession(...args),

  saveSnapshot: (...args) => getRecoveryStore().saveSnapshot(...args),

  createCheckpoint: (...args) => getRecoveryStore().createCheckpoint(...args),

  getSnapshot: (...args) => getRecoveryStore().getSnapshot(...args),

  listSnapshots: (...args) => getRecoveryStore().listSnapshots(...args),

  getLatestSnapshot: (...args) => getRecoveryStore().getLatestSnapshot(...args),

  discoverRecoveryProjects: (...args) => getRecoveryStore().discoverRecoveryProjects(...args),

  restoreAsDraft: (...args) => getRecoveryStore().restoreAsDraft(...args),

  deleteSnapshot: (...args) => getRecoveryStore().deleteSnapshot(...args),

  cleanupExpiredSnapshots: (...args) => getRecoveryStore().cleanupExpiredSnapshots(...args),

  getStorageUsage: (...args) => getRecoveryStore().getStorageUsage(...args),

  getAutosaveMetadata: (...args) => getRecoveryStore().getAutosaveMetadata(...args),

  logoutCleanup: (...args) => getRecoveryStore().logoutCleanup(...args),

  subscribe: (...args) => getRecoveryStore().subscribe(...args),

  getActiveScope: () => getRecoveryStore().getActiveScope(),

  getDiagnostics: () => getRecoveryStore().getDiagnostics(),

  dispose: disposeRecoveryStore,
});

export default recoveryStore;

/* =========================================================
   IMPLEMENTATION NOTES AND CURRENT LIMITATIONS

   1. IndexedDB database version 2 is selected to introduce
      dedicated recovery stores without replacing existing
      version 1 application stores.

   2. All future IndexedDB consumers must use a compatible
      database version. Existing open version 1 connections
      must close before the upgrade can complete.

   3. Existing legacy recovery records are preserved.
      Their data format has not been verified. Automatic
      legacy snapshot conversion is intentionally omitted.

   4. Snapshot migration registration is provided.
      Historical checksum verification and migration
      execution require a version-specific migration
      workflow before historical snapshots can be restored.

   5. Recovery documents contain parametric feature graphs
      and lightweight CAD object metadata, not exact B-rep
      geometry, native kernel handles or derived meshes.

   6. SHA-256 detects accidental corruption. It does not
      authenticate data against malicious same-origin code.

   7. IndexedDB is not encrypted by this service and is not
      a server-side authorization boundary.

   8. Sensitive-field checks are defense in depth. Arbitrary
      secrets must never be placed inside feature parameters.

   9. Project authorization, current revision verification,
      workspace selectors, project schema mappings and
      draft creation adapters must be configured during
      AppProviders integration.

   10. Exact exports and data shapes from previously
       generated project.schema.js, useWorkspaceStore.js,
       queryClient.js, apiClient.js and store/index.js
       have not been independently verified.

   11. The recovery document format is intentionally strict.
       Existing workspace data must be explicitly mapped
       to this format.

   12. Approved, archived, superseded, production-exported
       and in-review revisions cannot be autosaved as
       editable recovery documents.

   13. Recovery always creates a new draft. Backend revision
       numbering, authorization, idempotency and concurrency
       must be enforced by the draft creation adapter.

   14. Local checkpoints do not mark authoritative remote
       project changes as saved.

   15. Cross-tab IndexedDB transactions and session epochs
       protect local writes. They do not replace server
       optimistic concurrency or distributed locking.

   16. The retention policy limits both distinct revisions
       and total checkpoints per project to the configured
       maximum. Expired snapshots may be removed even when
       they are the last checkpoint.

   17. A 20 MB maximum snapshot size is selected as an
       additional application safety limit.

   18. Storage accounting is estimated. IndexedDB index
       overhead and browser-specific quota costs are not
       fully represented.

   19. Browser quota failures abort the transaction.
       The service does not delete unrelated application
       data to recover browser quota.

   20. Logout cleanup applies to the active user and
       organization recovery scope. Other organizations
       remain isolated.

   21. Browser visibility-change autosave is best effort.
       Recovery after a crash is limited to checkpoints
       successfully committed before the crash.

   22. The production OpenCascade geometry regeneration
       workflow remains for subsequent CAD kernel phases.

   23. No previous source files have been modified.

   24. Local syntax checks, linting, IndexedDB tests and
       production integration tests have not been executed.
========================================================= */

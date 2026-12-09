/**
 * JewelCAD Studio
 * Phase 1 — Step 1.6.2
 * CAD Kernel Communication Protocol
 *
 * Architecture:
 * docs/cad-engine/feasibility.md
 *
 * Implementation boundaries:
 * - Protocol validation only.
 * - No native OpenCascade.js execution.
 * - No simulated successful CAD operations.
 * - Native capability verification remains pending.
 * - Existing CAD constants and project schema exports are
 *   accessed through compatibility adapters.
 * - Repository integration and runtime tests must be verified locally.
 */

import { z } from 'zod';

import appConfig from '../../config/appConfig.js';
import * as cadConstants from '../../constants/cadConstants.js';
import * as unitConstants from '../../constants/units.js';
import * as projectSchemas from '../../schemas/project.schema.js';

/* =========================================================
   1. IMMUTABILITY UTILITIES
========================================================= */

function deepFreeze(value) {
  if (
    value === null ||
    typeof value !== 'object' ||
    ArrayBuffer.isView(value) ||
    Object.isFrozen(value)
  ) {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
}

function enumSchema(values) {
  return z.enum(Object.values(values));
}

function positiveConfigNumber(value, fallback) {
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function positiveConfigInteger(value, fallback) {
  return Number.isSafeInteger(value) && value > 0 ? value : fallback;
}

/* =========================================================
   2. PROTOCOL VERSION
========================================================= */

export const KERNEL_PROTOCOL_VERSION = 1;

export const KERNEL_FEATURE_SCHEMA_VERSION = appConfig.kernel?.featureSchemaVersion ?? 1;

export const SUPPORTED_PROTOCOL_VERSIONS = Object.freeze([KERNEL_PROTOCOL_VERSION]);

export const KERNEL_PROTOCOL_NAME = 'jewelcad-kernel-protocol';

export const KERNEL_ENGINE_NAME = appConfig.kernel?.engine ?? 'opencascade';

export const KERNEL_PROTOCOL_COMPATIBILITY = deepFreeze({
  minimumVersion: 1,
  maximumVersion: 1,
  currentVersion: KERNEL_PROTOCOL_VERSION,
  featureSchemaVersion: KERNEL_FEATURE_SCHEMA_VERSION,
  backwardCompatibility: false,
  forwardCompatibility: false,
});

/* =========================================================
   3. CANONICAL GEOMETRY CONFIGURATION
========================================================= */

export const KERNEL_CANONICAL_UNITS = deepFreeze({
  length: unitConstants.CANONICAL_UNITS?.LENGTH ?? 'mm',

  angle: unitConstants.CANONICAL_UNITS?.ANGLE ?? 'rad',

  area: unitConstants.CANONICAL_UNITS?.AREA ?? 'mm2',

  volume: unitConstants.CANONICAL_UNITS?.VOLUME ?? 'mm3',

  mass: unitConstants.CANONICAL_UNITS?.MASS ?? 'g',
});

export const KERNEL_COORDINATE_SYSTEM = deepFreeze({
  handedness: 'right',
  upAxis: 'Z',
  upVector: [0, 0, 1],
  sketchPlane: 'XY',
});

export const KERNEL_TOLERANCES = deepFreeze({
  geometryMm: positiveConfigNumber(appConfig.tolerances?.geometryMm, 0.0001),

  linearMm: positiveConfigNumber(appConfig.tolerances?.linearMm, 0.001),

  angularRad: positiveConfigNumber(appConfig.tolerances?.angularRad, 0.0001),

  pointMergeMm: positiveConfigNumber(appConfig.tolerances?.pointMergeMm, 0.001),

  curveJoinMm: positiveConfigNumber(appConfig.tolerances?.curveJoinMm, 0.001),

  referenceDimensionMm: positiveConfigNumber(appConfig.tolerances?.referenceDimensionMm, 0.01),

  referenceVolumeMm3: positiveConfigNumber(appConfig.tolerances?.referenceVolumeMm3, 0.01),

  manufacturingCertified: false,
});

/* =========================================================
   4. RESOURCE LIMITS
========================================================= */

export const KERNEL_PROTOCOL_LIMITS = deepFreeze({
  maximumIdentifierLength: 128,
  maximumMessageLength: 1000,
  maximumDiagnosticLength: 2000,

  maximumModelDimensionMm: positiveConfigNumber(
    appConfig.tolerances?.maximumModelDimensionMm,
    1000,
  ),

  minimumFeatureSizeMm: positiveConfigNumber(appConfig.tolerances?.minimumFeatureSizeMm, 0.01),

  maximumObjects: positiveConfigInteger(appConfig.workspace?.limits?.maximumObjects, 1000),

  maximumFeatures: positiveConfigInteger(appConfig.workspace?.limits?.maximumFeatures, 5000),

  maximumVertices: positiveConfigInteger(appConfig.tessellation?.maximumVertices, 1_000_000),

  maximumTriangles: positiveConfigInteger(appConfig.tessellation?.maximumTriangles, 2_000_000),

  maximumQueueSize: positiveConfigInteger(appConfig.worker?.queue?.maximumSize, 20),

  maximumImportBytes: positiveConfigInteger(
    appConfig.import?.maximumFileSizeBytes,
    50 * 1024 * 1024,
  ),

  maximumExportBytes: positiveConfigInteger(
    appConfig.export?.maximumFileSizeBytes,
    100 * 1024 * 1024,
  ),

  maximumMeshBytes: positiveConfigInteger(
    appConfig.cache?.geometry?.maximumBytes,
    128 * 1024 * 1024,
  ),

  maximumJsonBytes: 16 * 1024 * 1024,
  maximumJsonDepth: 48,
  maximumJsonNodes: 250_000,

  maximumSketchPoints: 10_000,
  maximumSketchEntities: 10_000,
  maximumBooleanOperands: 100,
  maximumLoftSections: 100,
  maximumSplineDegree: 10,
  maximumFeatureDependencies: 100,
  maximumScaleFactor: 1000,
  minimumScaleFactor: 0.000001,
  maximumDiagnosticEntries: 100,

  initializationTimeoutMs: positiveConfigInteger(
    appConfig.worker?.timeout?.initializationMs,
    60_000,
  ),

  operationTimeoutMs: positiveConfigInteger(appConfig.worker?.timeout?.operationMs, 30_000),

  exportTimeoutMs: positiveConfigInteger(appConfig.worker?.timeout?.exportMs, 120_000),
});

/* =========================================================
   5. MESSAGE TYPES
========================================================= */

export const KERNEL_MESSAGE_TYPES = deepFreeze({
  REQUEST: 'request',
  RESPONSE: 'response',
  PROGRESS: 'progress',
  EVENT: 'event',
  CANCEL: 'cancel',
});

export const KERNEL_RESPONSE_STATUS = deepFreeze({
  SUCCESS: 'success',
  ERROR: 'error',
  CANCELLED: 'cancelled',
});

export const KERNEL_RUNTIME_STATES = deepFreeze({
  UNINITIALIZED: 'uninitialized',
  INITIALIZING: 'initializing',
  READY: 'ready',
  DEGRADED: 'degraded',
  UNAVAILABLE: 'unavailable',
  RESTARTING: 'restarting',
  FAILED: 'failed',
  DISPOSED: 'disposed',
});

export const KERNEL_CAPABILITY_STATUS = deepFreeze({
  UNVERIFIED: 'unverified',
  SUPPORTED: 'supported',
  UNSUPPORTED: 'unsupported',
  FAILED: 'failed',
  DISABLED: 'disabled',
});

export const KERNEL_VALIDATION_STATUS = deepFreeze({
  PENDING: 'pending',
  RUNNING: 'running',
  PASSED: 'passed',
  WARNING: 'warning',
  FAILED: 'failed',
  UNAVAILABLE: 'unavailable',
});

export const KERNEL_GEOMETRY_TYPES = deepFreeze({
  VERTEX: 'vertex',
  EDGE: 'edge',
  WIRE: 'wire',
  FACE: 'face',
  SHELL: 'shell',
  SOLID: 'solid',
  COMPOUND: 'compound',
  COMPSOLID: 'compsolid',
  MESH: 'mesh',
});

export const KERNEL_GEOMETRY_AUTHORITIES = deepFreeze({
  EXACT_BREP: 'exact-brep',
  DERIVED_MESH: 'derived-mesh',
});

export const KERNEL_PROGRESS_STAGES = deepFreeze({
  QUEUED: 'queued',
  INITIALIZING: 'initializing',
  LOADING_WASM: 'loading-wasm',
  VALIDATING_INPUT: 'validating-input',
  EXECUTING: 'executing',
  VALIDATING_GEOMETRY: 'validating-geometry',
  TESSELLATING: 'tessellating',
  IMPORTING: 'importing',
  EXPORTING: 'exporting',
  REGENERATING: 'regenerating',
  CLEANUP: 'cleanup',
  COMPLETED: 'completed',
});

export const KERNEL_EVENT_TYPES = deepFreeze({
  STATE_CHANGED: 'state-changed',
  CAPABILITIES_CHANGED: 'capabilities-changed',
  DIAGNOSTICS: 'diagnostics',
  RESOURCE_WARNING: 'resource-warning',
  GEOMETRY_INVALIDATED: 'geometry-invalidated',
  FATAL_ERROR: 'fatal-error',
});

/* =========================================================
   6. IMMUTABLE CAD COMMANDS
========================================================= */

export const KERNEL_COMMANDS = deepFreeze({
  INITIALIZE: 'initialize',
  GET_CAPABILITIES: 'getCapabilities',
  GET_DIAGNOSTICS: 'getDiagnostics',
  PING: 'ping',
  CANCEL: 'cancel',
  DISPOSE: 'dispose',

  CREATE_BOX: 'createBox',
  CREATE_CYLINDER: 'createCylinder',
  CREATE_SPHERE: 'createSphere',
  CREATE_CONE: 'createCone',
  CREATE_TORUS: 'createTorus',

  TRANSLATE: 'translate',
  ROTATE: 'rotate',
  SCALE: 'scale',
  MIRROR: 'mirror',
  TRANSFORM: 'transform',

  CREATE_POINT: 'createPoint',
  CREATE_LINE: 'createLine',
  CREATE_CIRCLE: 'createCircle',
  CREATE_RECTANGLE: 'createRectangle',
  CREATE_ARC: 'createArc',
  CREATE_SPLINE: 'createSpline',
  CREATE_WIRE: 'createWire',
  CREATE_FACE: 'createFace',

  EXTRUDE: 'extrude',
  REVOLVE: 'revolve',
  SWEEP: 'sweep',
  LOFT: 'loft',
  FILLET: 'fillet',
  CHAMFER: 'chamfer',

  UNION: 'union',
  SUBTRACT: 'subtract',
  INTERSECT: 'intersect',

  VALIDATE_GEOMETRY: 'validateGeometry',
  CALCULATE_BOUNDING_BOX: 'calculateBoundingBox',
  CALCULATE_VOLUME: 'calculateVolume',
  CALCULATE_SURFACE_AREA: 'calculateSurfaceArea',
  CALCULATE_MASS_PROPERTIES: 'calculateMassProperties',
  TESSELLATE: 'tessellate',
  REGENERATE_FEATURE_GRAPH: 'regenerateFeatureGraph',

  IMPORT_STEP: 'importSTEP',
  EXPORT_STEP: 'exportSTEP',
  IMPORT_STL: 'importSTL',
  EXPORT_STL: 'exportSTL',
  IMPORT_BREP: 'importBREP',
  EXPORT_BREP: 'exportBREP',

  RELEASE_GEOMETRY: 'releaseGeometry',
  RELEASE_PROJECT_GEOMETRY: 'releaseProjectGeometry',
  CLEAR_GEOMETRY_CACHE: 'clearGeometryCache',
});

export const KERNEL_COMMAND_VALUES = Object.freeze(Object.values(KERNEL_COMMANDS));

export const KERNEL_COMMAND_CATEGORIES = deepFreeze({
  LIFECYCLE: 'lifecycle',
  PRIMITIVE: 'primitive',
  TRANSFORMATION: 'transformation',
  SKETCH: 'sketch',
  MODELLING: 'modelling',
  BOOLEAN: 'boolean',
  GEOMETRY: 'geometry',
  PARAMETRIC: 'parametric',
  IMPORT: 'import',
  EXPORT: 'export',
  RESOURCE: 'resource',
});

const C = KERNEL_COMMANDS;

export const KERNEL_COMMAND_GROUPS = deepFreeze({
  lifecycle: [C.INITIALIZE, C.GET_CAPABILITIES, C.GET_DIAGNOSTICS, C.PING, C.CANCEL, C.DISPOSE],

  primitive: [C.CREATE_BOX, C.CREATE_CYLINDER, C.CREATE_SPHERE, C.CREATE_CONE, C.CREATE_TORUS],

  transformation: [C.TRANSLATE, C.ROTATE, C.SCALE, C.MIRROR, C.TRANSFORM],

  sketch: [
    C.CREATE_POINT,
    C.CREATE_LINE,
    C.CREATE_CIRCLE,
    C.CREATE_RECTANGLE,
    C.CREATE_ARC,
    C.CREATE_SPLINE,
    C.CREATE_WIRE,
    C.CREATE_FACE,
  ],

  modelling: [C.EXTRUDE, C.REVOLVE, C.SWEEP, C.LOFT, C.FILLET, C.CHAMFER],

  boolean: [C.UNION, C.SUBTRACT, C.INTERSECT],

  geometry: [
    C.VALIDATE_GEOMETRY,
    C.CALCULATE_BOUNDING_BOX,
    C.CALCULATE_VOLUME,
    C.CALCULATE_SURFACE_AREA,
    C.CALCULATE_MASS_PROPERTIES,
    C.TESSELLATE,
  ],

  parametric: [C.REGENERATE_FEATURE_GRAPH],

  import: [C.IMPORT_STEP, C.IMPORT_STL, C.IMPORT_BREP],

  export: [C.EXPORT_STEP, C.EXPORT_STL, C.EXPORT_BREP],

  resource: [C.RELEASE_GEOMETRY, C.RELEASE_PROJECT_GEOMETRY, C.CLEAR_GEOMETRY_CACHE],
});

export const KERNEL_MUTATING_COMMANDS = Object.freeze([
  ...KERNEL_COMMAND_GROUPS.primitive,
  ...KERNEL_COMMAND_GROUPS.transformation,
  ...KERNEL_COMMAND_GROUPS.sketch,
  ...KERNEL_COMMAND_GROUPS.modelling,
  ...KERNEL_COMMAND_GROUPS.boolean,
  ...KERNEL_COMMAND_GROUPS.parametric,
  ...KERNEL_COMMAND_GROUPS.import,
]);

export const KERNEL_READ_ONLY_COMMANDS = Object.freeze([
  C.GET_CAPABILITIES,
  C.GET_DIAGNOSTICS,
  C.PING,
  ...KERNEL_COMMAND_GROUPS.geometry,
  ...KERNEL_COMMAND_GROUPS.export,
]);

/* =========================================================
   7. STRUCTURED ERROR CODES
========================================================= */

export const KERNEL_ERROR_CODES = deepFreeze({
  INVALID_PROTOCOL_VERSION: 'INVALID_PROTOCOL_VERSION',
  INVALID_MESSAGE: 'INVALID_MESSAGE',
  INVALID_COMMAND: 'INVALID_COMMAND',
  INVALID_PARAMETERS: 'INVALID_PARAMETERS',
  INVALID_RESPONSE: 'INVALID_RESPONSE',
  UNSUPPORTED_COMMAND: 'UNSUPPORTED_COMMAND',

  KERNEL_NOT_INITIALIZED: 'KERNEL_NOT_INITIALIZED',
  KERNEL_INITIALIZATION_FAILED: 'KERNEL_INITIALIZATION_FAILED',
  KERNEL_UNAVAILABLE: 'KERNEL_UNAVAILABLE',
  KERNEL_DISPOSED: 'KERNEL_DISPOSED',

  WORKER_UNAVAILABLE: 'WORKER_UNAVAILABLE',
  WORKER_TERMINATED: 'WORKER_TERMINATED',
  WORKER_GENERATION_MISMATCH: 'WORKER_GENERATION_MISMATCH',
  WORKSPACE_GENERATION_MISMATCH: 'WORKSPACE_GENERATION_MISMATCH',
  SESSION_GENERATION_MISMATCH: 'SESSION_GENERATION_MISMATCH',

  PROJECT_MISMATCH: 'PROJECT_MISMATCH',
  REVISION_MISMATCH: 'REVISION_MISMATCH',
  ORGANIZATION_MISMATCH: 'ORGANIZATION_MISMATCH',
  USER_MISMATCH: 'USER_MISMATCH',

  STALE_MODEL_VERSION: 'STALE_MODEL_VERSION',
  STALE_RESPONSE: 'STALE_RESPONSE',
  DUPLICATE_REQUEST: 'DUPLICATE_REQUEST',
  REQUEST_NOT_FOUND: 'REQUEST_NOT_FOUND',

  GEOMETRY_NOT_FOUND: 'GEOMETRY_NOT_FOUND',
  INVALID_GEOMETRY: 'INVALID_GEOMETRY',
  INVALID_TOPOLOGY: 'INVALID_TOPOLOGY',
  INVALID_TRANSFORMATION: 'INVALID_TRANSFORMATION',
  INVALID_SKETCH: 'INVALID_SKETCH',

  BOOLEAN_OPERATION_FAILED: 'BOOLEAN_OPERATION_FAILED',
  TESSELLATION_FAILED: 'TESSELLATION_FAILED',
  FEATURE_GRAPH_INVALID: 'FEATURE_GRAPH_INVALID',
  FEATURE_REGENERATION_FAILED: 'FEATURE_REGENERATION_FAILED',
  CIRCULAR_DEPENDENCY: 'CIRCULAR_DEPENDENCY',
  MISSING_DEPENDENCY: 'MISSING_DEPENDENCY',

  IMPORT_FAILED: 'IMPORT_FAILED',
  EXPORT_FAILED: 'EXPORT_FAILED',
  UNSUPPORTED_FORMAT: 'UNSUPPORTED_FORMAT',
  INVALID_FILE: 'INVALID_FILE',

  RESOURCE_LIMIT_EXCEEDED: 'RESOURCE_LIMIT_EXCEEDED',
  MEMORY_LIMIT_EXCEEDED: 'MEMORY_LIMIT_EXCEEDED',
  QUEUE_LIMIT_EXCEEDED: 'QUEUE_LIMIT_EXCEEDED',

  OPERATION_TIMEOUT: 'OPERATION_TIMEOUT',
  OPERATION_CANCELLED: 'OPERATION_CANCELLED',

  INVALID_TRANSFERABLE: 'INVALID_TRANSFERABLE',
  SERIALIZATION_FAILED: 'SERIALIZATION_FAILED',
  DESERIALIZATION_FAILED: 'DESERIALIZATION_FAILED',

  APPROVED_REVISION_IMMUTABLE: 'APPROVED_REVISION_IMMUTABLE',
  SCHEMA_COMPATIBILITY_FAILED: 'SCHEMA_COMPATIBILITY_FAILED',

  NATIVE_EXCEPTION: 'NATIVE_EXCEPTION',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
});

export const KERNEL_ERROR_SEVERITIES = deepFreeze({
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical',
});

const E = KERNEL_ERROR_CODES;

export const KERNEL_RECOVERABLE_ERRORS = Object.freeze([
  E.INVALID_PARAMETERS,
  E.UNSUPPORTED_COMMAND,
  E.GEOMETRY_NOT_FOUND,
  E.INVALID_GEOMETRY,
  E.INVALID_TOPOLOGY,
  E.INVALID_TRANSFORMATION,
  E.INVALID_SKETCH,
  E.BOOLEAN_OPERATION_FAILED,
  E.TESSELLATION_FAILED,
  E.FEATURE_GRAPH_INVALID,
  E.FEATURE_REGENERATION_FAILED,
  E.IMPORT_FAILED,
  E.EXPORT_FAILED,
  E.UNSUPPORTED_FORMAT,
  E.INVALID_FILE,
  E.QUEUE_LIMIT_EXCEEDED,
  E.OPERATION_CANCELLED,
  E.STALE_RESPONSE,
]);

export class KernelProtocolError extends Error {
  constructor(
    code,
    message,
    {
      recoverable = KERNEL_RECOVERABLE_ERRORS.includes(code),
      retryable = false,
      severity = 'error',
      details = [],
    } = {},
  ) {
    super(message);
    this.name = 'KernelProtocolError';
    this.code = Object.values(KERNEL_ERROR_CODES).includes(code) ? code : E.INTERNAL_ERROR;
    this.recoverable = recoverable;
    this.retryable = retryable;
    this.severity = severity;
    this.details = details;
  }
  toJSON() {
    return createKernelError(this);
  }
}

/* =========================================================
   8. BASIC VALIDATION SCHEMAS
========================================================= */

const L = KERNEL_PROTOCOL_LIMITS;

const UNSAFE_IDENTIFIERS = new Set(['__proto__', 'prototype', 'constructor']);

export const identifierSchema = z
  .string()
  .min(1)
  .max(L.maximumIdentifierLength)
  .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/)
  .refine((value) => !UNSAFE_IDENTIFIERS.has(value), 'Unsafe identifier.');

export const requestIdSchema = identifierSchema;
export const geometryIdSchema = identifierSchema;
export const featureIdSchema = identifierSchema;

export const generationSchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);

export const modelVersionSchema = generationSchema;

export const timestampSchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);

export const finiteNumberSchema = z.number().finite();

export const nonNegativeNumberSchema = finiteNumberSchema.nonnegative();

export const positiveNumberSchema = finiteNumberSchema.positive();

export const dimensionSchema = finiteNumberSchema
  .min(L.minimumFeatureSizeMm)
  .max(L.maximumModelDimensionMm);

export const coordinateSchema = finiteNumberSchema
  .min(-L.maximumModelDimensionMm)
  .max(L.maximumModelDimensionMm);

export const angleSchema = finiteNumberSchema.min(-Math.PI * 2).max(Math.PI * 2);

export const positiveAngleSchema = finiteNumberSchema.positive().max(Math.PI * 2);

export const toleranceSchema = positiveNumberSchema.max(L.maximumModelDimensionMm);

export const sha256Schema = z
  .string()
  .regex(/^[a-f0-9]{64}$/i)
  .transform((value) => value.toLowerCase());

export const vector2Schema = z.tuple([coordinateSchema, coordinateSchema]);

export const vector3Schema = z.tuple([coordinateSchema, coordinateSchema, coordinateSchema]);

export const directionSchema = z
  .tuple([
    finiteNumberSchema.min(-1).max(1),
    finiteNumberSchema.min(-1).max(1),
    finiteNumberSchema.min(-1).max(1),
  ])
  .refine(([x, y, zValue]) => Math.hypot(x, y, zValue) > 1e-12, 'Direction must not be zero.');

export const normalizedDirectionSchema = directionSchema.transform(([x, y, zValue]) => {
  const length = Math.hypot(x, y, zValue);

  return [x / length, y / length, zValue / length];
});

export const scaleFactorSchema = finiteNumberSchema
  .min(L.minimumScaleFactor)
  .max(L.maximumScaleFactor);

export const scaleVectorSchema = z.tuple([scaleFactorSchema, scaleFactorSchema, scaleFactorSchema]);

export const quaternionSchema = z
  .tuple([finiteNumberSchema, finiteNumberSchema, finiteNumberSchema, finiteNumberSchema])
  .refine(
    (value) => Math.abs(Math.hypot(...value) - 1) <= 0.0001,
    'Quaternion must be normalized.',
  );

export const planeSchema = z.enum(['XY', 'XZ', 'YZ']);

export const canonicalUnitsSchema = z
  .object({
    length: z.literal('mm'),
    angle: z.literal('rad'),
  })
  .strict();

export const coordinateSystemSchema = z
  .object({
    handedness: z.literal('right'),
    upAxis: z.literal('Z'),
    sketchPlane: z.literal('XY'),
  })
  .strict();

export const geometryTypeSchema = enumSchema(KERNEL_GEOMETRY_TYPES);

export const validationStatusSchema = enumSchema(KERNEL_VALIDATION_STATUS);

export const runtimeStateSchema = enumSchema(KERNEL_RUNTIME_STATES);

export const commandSchema = enumSchema(KERNEL_COMMANDS);

export const protocolVersionSchema = z.literal(KERNEL_PROTOCOL_VERSION);

export const emptyPayloadSchema = z.object({}).strict();

/* =========================================================
   9. EXISTING SCHEMA COMPATIBILITY
========================================================= */

/**
 * Existing schema export names must be verified locally.
 * Unknown external schemas are not treated as verified.
 */

function isZodCompatibleSchema(schema) {
  return schema !== null && typeof schema === 'object' && typeof schema.safeParse === 'function';
}

export function resolveProjectSchema(names) {
  for (const name of names) {
    const schema = projectSchemas[name];

    if (isZodCompatibleSchema(schema)) {
      return schema;
    }
  }

  return null;
}

export const existingProjectIdentifierSchema = resolveProjectSchema([
  'identifierSchema',
  'projectIdSchema',
]);

export const existingFeatureGraphSchema = resolveProjectSchema([
  'featureGraphSchema',
  'parametricFeatureGraphSchema',
  'cadFeatureGraphSchema',
]);

export const existingRevisionSchema = resolveProjectSchema([
  'projectRevisionSchema',
  'revisionSchema',
]);

export const KERNEL_INTEGRATION_STATUS = deepFreeze({
  appConfigAvailable: Boolean(appConfig),

  cadConstantsAvailable: Object.keys(cadConstants).length > 0,

  canonicalUnitsAvailable: Boolean(unitConstants.CANONICAL_UNITS),

  projectIdentifierSchemaAvailable: Boolean(existingProjectIdentifierSchema),

  featureGraphSchemaAvailable: Boolean(existingFeatureGraphSchema),

  revisionSchemaAvailable: Boolean(existingRevisionSchema),

  nativeKernelVerified: false,

  repositoryIntegrationVerified: false,
});

export function validateProtocolConfiguration() {
  const issues = [];

  if (
    appConfig.kernel?.protocolVersion !== undefined &&
    appConfig.kernel.protocolVersion !== KERNEL_PROTOCOL_VERSION
  ) {
    issues.push('Kernel protocol version mismatch.');
  }

  if (
    appConfig.worker?.protocolVersion !== undefined &&
    appConfig.worker.protocolVersion !== KERNEL_PROTOCOL_VERSION
  ) {
    issues.push('Worker protocol version mismatch.');
  }

  if (KERNEL_CANONICAL_UNITS.length !== 'mm') {
    issues.push('Canonical length unit must be mm.');
  }

  if (KERNEL_CANONICAL_UNITS.angle !== 'rad') {
    issues.push('Canonical angle unit must be rad.');
  }

  if (
    appConfig.camera?.coordinateSystem?.upAxis &&
    appConfig.camera.coordinateSystem.upAxis !== 'Z'
  ) {
    issues.push('World coordinate system must be Z-up.');
  }

  if (appConfig.grid?.plane && String(appConfig.grid.plane).toUpperCase() !== 'XY') {
    issues.push('Default sketch grid must use the XY plane.');
  }

  if (L.minimumFeatureSizeMm > L.maximumModelDimensionMm) {
    issues.push('Invalid model dimension limits.');
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

/* =========================================================
   10. SAFE SERIALIZABLE DATA
========================================================= */

const FORBIDDEN_FIELDS = new Set([
  '__proto__',
  'prototype',
  'constructor',
  'password',
  'passwordhash',
  'accesstoken',
  'refreshtoken',
  'authtoken',
  'authorization',
  'apikey',
  'apisecret',
  'privatekey',
  'sessiontoken',
  'jwt',
  'kernelhandle',
  'nativehandle',
  'nativepointer',
  'wasmpointer',
  'wasmmemory',
  'rawwasmmemory',
  'webassemblymemory',
]);

function normalizeFieldName(name) {
  return name.replace(/[^A-Za-z0-9_]/g, '').toLowerCase();
}

export function isForbiddenProtocolField(name) {
  return typeof name === 'string' && FORBIDDEN_FIELDS.has(normalizeFieldName(name));
}

function isPlainObject(value) {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function containsCredentialString(value) {
  return (
    /^Bearer\s+\S+/i.test(value) ||
    /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value) ||
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(value)
  );
}

function isProtocolControlCharacter(character) {
  return character.codePointAt(0) <= 0x1f;
}

function containsProtocolControlCharacter(value) {
  for (const character of value) {
    if (isProtocolControlCharacter(character)) {
      return true;
    }
  }

  return false;
}

function replaceProtocolControlCharacters(value, replacement) {
  return [...value]
    .map((character) =>
      isProtocolControlCharacter(character) ? replacement : character,
    )
    .join('');
}

export function validateSafeProtocolData(
  value,
  {
    allowBinary = false,
    maximumDepth = L.maximumJsonDepth,
    maximumNodes = L.maximumJsonNodes,
  } = {},
) {
  const ancestors = new WeakSet();
  const issues = [];

  let visitedNodes = 0;

  // Keep each protocol rejection branch explicit for auditability.
  // eslint-disable-next-line complexity
  function visit(current, depth, path) {
    visitedNodes += 1;

    if (visitedNodes > maximumNodes) {
      issues.push({
        path,
        message: 'Maximum protocol node count exceeded.',
      });

      return false;
    }

    if (depth > maximumDepth) {
      issues.push({
        path,
        message: 'Maximum protocol depth exceeded.',
      });

      return false;
    }

    if (current === null) {
      return true;
    }

    if (typeof current === 'boolean') {
      return true;
    }

    if (typeof current === 'number') {
      if (!Number.isFinite(current)) {
        issues.push({
          path,
          message: 'Non-finite number.',
        });

        return false;
      }

      return true;
    }

    if (typeof current === 'string') {
      if (containsCredentialString(current)) {
        issues.push({
          path,
          message: 'Credential-like value is prohibited.',
        });

        return false;
      }

      return true;
    }

    if (typeof current !== 'object' || current === undefined) {
      issues.push({
        path,
        message: 'Unsupported protocol value.',
      });

      return false;
    }

    if (current instanceof ArrayBuffer || ArrayBuffer.isView(current)) {
      if (!allowBinary) {
        issues.push({
          path,
          message: 'Binary data is not allowed here.',
        });

        return false;
      }

      const buffer = current instanceof ArrayBuffer ? current : current.buffer;

      if (!(buffer instanceof ArrayBuffer)) {
        issues.push({
          path,
          message: 'Shared or unsupported buffer.',
        });

        return false;
      }

      return true;
    }

    if (!Array.isArray(current) && !isPlainObject(current)) {
      issues.push({
        path,
        message: 'Native or non-plain object is prohibited.',
      });

      return false;
    }

    if (ancestors.has(current)) {
      issues.push({
        path,
        message: 'Circular reference detected.',
      });

      return false;
    }

    ancestors.add(current);

    try {
      const descriptors = Object.getOwnPropertyDescriptors(current);

      for (const key of Reflect.ownKeys(descriptors)) {
        if (typeof key !== 'string') {
          issues.push({
            path,
            message: 'Symbol properties are prohibited.',
          });

          return false;
        }

        if (Array.isArray(current) && key === 'length') {
          continue;
        }

        if (Array.isArray(current) && !/^(0|[1-9]\d*)$/.test(key)) {
          issues.push({
            path,
            message: 'Unexpected array property.',
          });

          return false;
        }

        const descriptor = descriptors[key];

        if (!descriptor.enumerable || descriptor.get || descriptor.set) {
          issues.push({
            path: [...path, key],
            message: 'Accessors and hidden properties are prohibited.',
          });

          return false;
        }

        if (isForbiddenProtocolField(key)) {
          issues.push({
            path: [...path, key],
            message: 'Prohibited protocol field.',
          });

          return false;
        }

        if (!visit(descriptor.value, depth + 1, [...path, key])) {
          return false;
        }
      }

      if (Array.isArray(current) && Object.keys(current).length !== current.length) {
        issues.push({
          path,
          message: 'Sparse arrays are prohibited.',
        });

        return false;
      }

      return true;
    } finally {
      ancestors.delete(current);
    }
  }

  let valid = false;

  try {
    valid = visit(value, 0, []);
  } catch {
    issues.push({
      path: [],
      message: 'Protocol data inspection failed.',
    });
  }

  return {
    valid,
    issues,
    visitedNodes,
  };
}

export const safeJsonValueSchema = z.unknown().superRefine((value, context) => {
  const result = validateSafeProtocolData(value);

  if (!result.valid) {
    result.issues.forEach((issue) => {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: issue.path,
        message: issue.message,
      });
    });
  }
});

/* =========================================================
   11. REQUEST SCOPE
========================================================= */

export const projectScopeSchema = z
  .object({
    userId: identifierSchema,
    organizationId: identifierSchema.nullable(),
    projectId: identifierSchema,
    revisionId: identifierSchema,
    workspaceId: identifierSchema,
    sessionGeneration: generationSchema,
    workspaceGeneration: generationSchema,
    modelVersion: modelVersionSchema,
  })
  .strict();

export const globalScopeSchema = z
  .object({
    userId: identifierSchema.nullable(),
    organizationId: identifierSchema.nullable(),
    projectId: z.null(),
    revisionId: z.null(),
    workspaceId: z.null(),
    sessionGeneration: generationSchema,
    workspaceGeneration: generationSchema,
    modelVersion: modelVersionSchema,
  })
  .strict();

export const kernelScopeSchema = z.union([projectScopeSchema, globalScopeSchema]);

export function createGlobalScope({
  userId = null,
  organizationId = null,
  sessionGeneration = 0,
} = {}) {
  return globalScopeSchema.parse({
    userId,
    organizationId,
    projectId: null,
    revisionId: null,
    workspaceId: null,
    sessionGeneration,
    workspaceGeneration: 0,
    modelVersion: 0,
  });
}

export function createProjectScope(scope) {
  return projectScopeSchema.parse(scope);
}

export function isProjectScopedCommand(command) {
  return (
    KERNEL_COMMAND_VALUES.includes(command) && !KERNEL_COMMAND_GROUPS.lifecycle.includes(command)
  );
}

/* =========================================================
   12. GEOMETRY REFERENCE SCHEMA
========================================================= */

export const geometryReferenceSchema = z
  .object({
    geometryId: geometryIdSchema,
    workerGeneration: generationSchema,
    projectId: identifierSchema,
    revisionId: identifierSchema,
    modelVersion: modelVersionSchema,
  })
  .strict();

export const geometryReferenceListSchema = z
  .array(geometryReferenceSchema)
  .min(1)
  .max(L.maximumBooleanOperands)
  .superRefine((references, context) => {
    const identifiers = new Set();

    references.forEach((reference, index) => {
      if (identifiers.has(reference.geometryId)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'geometryId'],
          message: 'Duplicate geometry reference.',
        });
      }

      identifiers.add(reference.geometryId);
    });
  });

export const boundingBoxSchema = z
  .object({
    min: vector3Schema,
    max: vector3Schema,
  })
  .strict()
  .superRefine(({ min, max }, context) => {
    min.forEach((value, index) => {
      if (value > max[index]) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['min', index],
          message: 'Bounding box minimum exceeds maximum.',
        });
      }

      if (max[index] - value > L.maximumModelDimensionMm) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['max', index],
          message: 'Bounding box exceeds model limits.',
        });
      }
    });
  });

/* =========================================================
   13. LIFECYCLE COMMAND PAYLOADS
========================================================= */

export const initializePayloadSchema = z
  .object({
    engine: z.literal(KERNEL_ENGINE_NAME),

    requestedProtocolVersion: protocolVersionSchema,

    featureSchemaVersion: z.literal(KERNEL_FEATURE_SCHEMA_VERSION),

    units: canonicalUnitsSchema,

    coordinateSystem: coordinateSystemSchema,

    enableNativeKernel: z.boolean().default(false),

    enableThreads: z.boolean().default(false),

    enableSimd: z.boolean().default(false),
  })
  .strict();

export const pingPayloadSchema = z
  .object({
    nonce: identifierSchema,
    sentAt: timestampSchema,
  })
  .strict();

export const diagnosticsPayloadSchema = z
  .object({
    includeResourceCounts: z.boolean().default(true),
    includeMemoryMetrics: z.boolean().default(true),
  })
  .strict();

export const cancelPayloadSchema = z
  .object({
    targetRequestId: requestIdSchema,

    reason: z
      .enum([
        'user-cancelled',
        'timeout',
        'workspace-changed',
        'project-closed',
        'session-ended',
        'superseded',
        'worker-restart',
        'application-disposed',
      ])
      .default('user-cancelled'),
  })
  .strict();

export const disposePayloadSchema = z
  .object({
    releaseAllGeometry: z.literal(true).default(true),
  })
  .strict();

/* =========================================================
   14. PRIMITIVE COMMAND PAYLOADS
========================================================= */

const primitivePlacementFields = {
  origin: vector3Schema.default([0, 0, 0]),

  axis: normalizedDirectionSchema.default([0, 0, 1]),
};

export const createBoxPayloadSchema = z
  .object({
    widthMm: dimensionSchema,
    depthMm: dimensionSchema,
    heightMm: dimensionSchema,
    origin: vector3Schema.default([0, 0, 0]),
  })
  .strict();

export const createCylinderPayloadSchema = z
  .object({
    radiusMm: dimensionSchema,
    heightMm: dimensionSchema,
    ...primitivePlacementFields,
    sweepAngleRad: positiveAngleSchema.default(Math.PI * 2),
  })
  .strict();

export const createSpherePayloadSchema = z
  .object({
    radiusMm: dimensionSchema,
    center: vector3Schema.default([0, 0, 0]),
  })
  .strict();

export const createConePayloadSchema = z
  .object({
    bottomRadiusMm: nonNegativeNumberSchema.max(L.maximumModelDimensionMm),

    topRadiusMm: nonNegativeNumberSchema.max(L.maximumModelDimensionMm),

    heightMm: dimensionSchema,

    ...primitivePlacementFields,
  })
  .strict()
  .superRefine((value, context) => {
    const radii = [value.bottomRadiusMm, value.topRadiusMm];

    if (radii.every((radius) => radius === 0)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'At least one cone radius must be positive.',
      });
    }

    radii.forEach((radius, index) => {
      if (radius > 0 && radius < L.minimumFeatureSizeMm) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index === 0 ? 'bottomRadiusMm' : 'topRadiusMm'],
          message: 'Radius is below the minimum feature size.',
        });
      }
    });
  });

export const createTorusPayloadSchema = z
  .object({
    majorRadiusMm: dimensionSchema,
    minorRadiusMm: dimensionSchema,

    ...primitivePlacementFields,

    sweepAngleRad: positiveAngleSchema.default(Math.PI * 2),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.majorRadiusMm <= value.minorRadiusMm) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minorRadiusMm'],
        message: 'Minor radius must be smaller than major radius.',
      });
    }
  });

/* =========================================================
   15. TRANSFORMATION COMMAND PAYLOADS
========================================================= */

export const translatePayloadSchema = z
  .object({
    geometry: geometryReferenceSchema,
    translationMm: vector3Schema,
    preserveSource: z.literal(true).default(true),
  })
  .strict();

export const rotatePayloadSchema = z
  .object({
    geometry: geometryReferenceSchema,
    origin: vector3Schema.default([0, 0, 0]),
    axis: normalizedDirectionSchema,
    angleRad: angleSchema,
    preserveSource: z.literal(true).default(true),
  })
  .strict();

export const scalePayloadSchema = z
  .object({
    geometry: geometryReferenceSchema,
    origin: vector3Schema.default([0, 0, 0]),
    factor: scaleFactorSchema,
    preserveSource: z.literal(true).default(true),
  })
  .strict();

export const mirrorPayloadSchema = z
  .object({
    geometry: geometryReferenceSchema,
    planeOrigin: vector3Schema,
    planeNormal: normalizedDirectionSchema,
    preserveSource: z.literal(true).default(true),
  })
  .strict();

export const transformPayloadSchema = z
  .object({
    geometry: geometryReferenceSchema,

    translationMm: vector3Schema.default([0, 0, 0]),

    rotation: quaternionSchema.default([0, 0, 0, 1]),

    uniformScale: scaleFactorSchema.default(1),

    pivot: vector3Schema.default([0, 0, 0]),

    preserveSource: z.literal(true).default(true),
  })
  .strict();

/**
 * Non-uniform exact geometry scaling is intentionally
 * excluded from the initial transformation contract.
 * It requires separate native capability verification.
 */

/* =========================================================
   16. SKETCH COMMAND PAYLOADS
========================================================= */

export const sketchPlaneSchema = z
  .object({
    plane: planeSchema.default('XY'),
    origin: vector3Schema.default([0, 0, 0]),
  })
  .strict();

export const createPointPayloadSchema = z
  .object({
    position: vector3Schema,
  })
  .strict();

export const createLinePayloadSchema = z
  .object({
    start: vector3Schema,
    end: vector3Schema,
  })
  .strict()
  .superRefine(({ start, end }, context) => {
    const distance = Math.hypot(end[0] - start[0], end[1] - start[1], end[2] - start[2]);

    if (distance < L.minimumFeatureSizeMm) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['end'],
        message: 'Line length is below the minimum feature size.',
      });
    }
  });

export const createCirclePayloadSchema = z
  .object({
    center: vector3Schema,
    radiusMm: dimensionSchema,

    normal: normalizedDirectionSchema.default([0, 0, 1]),
  })
  .strict();

export const createRectanglePayloadSchema = z
  .object({
    widthMm: dimensionSchema,
    heightMm: dimensionSchema,

    placement: sketchPlaneSchema.default({
      plane: 'XY',
      origin: [0, 0, 0],
    }),

    centered: z.boolean().default(false),
  })
  .strict();

export const createArcPayloadSchema = z
  .object({
    center: vector3Schema,
    radiusMm: dimensionSchema,
    normal: normalizedDirectionSchema,
    xDirection: normalizedDirectionSchema,
    startAngleRad: angleSchema,
    sweepAngleRad: positiveAngleSchema,
  })
  .strict()
  .superRefine((value, context) => {
    const dot =
      value.normal[0] * value.xDirection[0] +
      value.normal[1] * value.xDirection[1] +
      value.normal[2] * value.xDirection[2];

    if (Math.abs(dot) > KERNEL_TOLERANCES.angularRad) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['xDirection'],
        message: 'Arc reference direction must be perpendicular to its normal.',
      });
    }
  });

export const createSplinePayloadSchema = z
  .object({
    controlPoints: z.array(vector3Schema).min(2).max(L.maximumSketchPoints),

    degree: z.number().int().min(1).max(L.maximumSplineDegree),

    closed: z.boolean().default(false),

    periodic: z.boolean().default(false),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.controlPoints.length <= value.degree) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['degree'],
        message: 'Spline degree must be smaller than the control point count.',
      });
    }

    if (value.periodic && !value.closed) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['periodic'],
        message: 'Periodic splines must be closed.',
      });
    }
  });

export const createWirePayloadSchema = z
  .object({
    edges: z.array(geometryReferenceSchema).min(1).max(L.maximumSketchEntities),

    closed: z.boolean().default(false),

    toleranceMm: toleranceSchema.default(KERNEL_TOLERANCES.curveJoinMm),
  })
  .strict();

export const createFacePayloadSchema = z
  .object({
    outerWire: geometryReferenceSchema,

    innerWires: z.array(geometryReferenceSchema).max(L.maximumBooleanOperands).default([]),

    requirePlanar: z.boolean().default(true),
  })
  .strict();

/* =========================================================
   17. PARAMETRIC MODELLING PAYLOADS
========================================================= */

export const extrudePayloadSchema = z
  .object({
    profile: geometryReferenceSchema,
    direction: normalizedDirectionSchema,
    distanceMm: dimensionSchema,
    createSolid: z.boolean().default(true),
    preserveSource: z.literal(true).default(true),
  })
  .strict();

export const revolvePayloadSchema = z
  .object({
    profile: geometryReferenceSchema,
    axisOrigin: vector3Schema,
    axisDirection: normalizedDirectionSchema,

    angleRad: positiveAngleSchema.default(Math.PI * 2),

    createSolid: z.boolean().default(true),
    preserveSource: z.literal(true).default(true),
  })
  .strict();

export const sweepPayloadSchema = z
  .object({
    profile: geometryReferenceSchema,
    path: geometryReferenceSchema,

    orientationMode: z.enum(['corrected-frenet', 'frenet', 'fixed']).default('corrected-frenet'),

    createSolid: z.boolean().default(true),
    preserveSource: z.literal(true).default(true),
  })
  .strict();

export const loftPayloadSchema = z
  .object({
    sections: z.array(geometryReferenceSchema).min(2).max(L.maximumLoftSections),

    ruled: z.boolean().default(false),
    createSolid: z.boolean().default(true),
    preserveSource: z.literal(true).default(true),
  })
  .strict();

export const subshapeReferenceSchema = z
  .object({
    geometry: geometryReferenceSchema,
    subshapeId: identifierSchema,

    subshapeType: z.enum(['vertex', 'edge', 'face']),

    topologyVersion: generationSchema,
  })
  .strict();

export const filletPayloadSchema = z
  .object({
    geometry: geometryReferenceSchema,

    edges: z.array(subshapeReferenceSchema).min(1).max(L.maximumSketchEntities),

    radiusMm: dimensionSchema,
    preserveSource: z.literal(true).default(true),
  })
  .strict()
  .superRefine(validateEdgeOwnership);

export const chamferPayloadSchema = z
  .object({
    geometry: geometryReferenceSchema,

    edges: z.array(subshapeReferenceSchema).min(1).max(L.maximumSketchEntities),

    distanceMm: dimensionSchema,
    preserveSource: z.literal(true).default(true),
  })
  .strict()
  .superRefine(validateEdgeOwnership);

function validateEdgeOwnership(value, context) {
  const seen = new Set();

  value.edges.forEach((edge, index) => {
    if (edge.subshapeType !== 'edge' || edge.geometry.geometryId !== value.geometry.geometryId) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['edges', index],
        message: 'Edge must belong to the target geometry.',
      });
    }

    if (seen.has(edge.subshapeId)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['edges', index, 'subshapeId'],
        message: 'Duplicate edge reference.',
      });
    }

    seen.add(edge.subshapeId);
  });
}

/* =========================================================
   18. BOOLEAN OPERATION PAYLOADS
========================================================= */

const booleanOptionsSchema = z
  .object({
    toleranceMm: toleranceSchema.default(KERNEL_TOLERANCES.geometryMm),

    validateResult: z.literal(true).default(true),
    preserveOperands: z.literal(true).default(true),
    allowEmptyResult: z.boolean().default(false),
    allowMultipleSolids: z.boolean().default(false),
  })
  .strict();

export const unionPayloadSchema = z
  .object({
    operands: geometryReferenceListSchema.refine(
      (value) => value.length >= 2,
      'Union requires at least two operands.',
    ),

    options: booleanOptionsSchema.default({}),
  })
  .strict();

export const subtractPayloadSchema = z
  .object({
    target: geometryReferenceSchema,
    tools: geometryReferenceListSchema,
    options: booleanOptionsSchema.default({}),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.tools.some((tool) => tool.geometryId === value.target.geometryId)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['tools'],
        message: 'Target cannot also be a subtraction tool.',
      });
    }
  });

export const intersectPayloadSchema = z
  .object({
    operands: geometryReferenceListSchema.refine(
      (value) => value.length >= 2,
      'Intersection requires at least two operands.',
    ),

    options: booleanOptionsSchema.default({}),
  })
  .strict();

/* =========================================================
   19. GEOMETRY ANALYSIS PAYLOADS
========================================================= */

export const geometryAnalysisPayloadSchema = z
  .object({
    geometry: geometryReferenceSchema,
  })
  .strict();

export const validateGeometryPayloadSchema = z
  .object({
    geometry: geometryReferenceSchema,

    requireSolid: z.boolean().default(true),

    requireClosed: z.boolean().default(true),

    checkSelfIntersections: z.boolean().default(true),

    toleranceMm: toleranceSchema.default(KERNEL_TOLERANCES.geometryMm),
  })
  .strict();

export const calculateMassPropertiesPayloadSchema = z
  .object({
    geometry: geometryReferenceSchema,

    densityGPerCm3: positiveNumberSchema.max(1000).optional(),

    materialId: identifierSchema.optional(),

    densityVerified: z.boolean().default(false),
  })
  .strict()
  .superRefine((value, context) => {
    if (
      value.densityVerified &&
      (value.densityGPerCm3 === undefined || value.materialId === undefined)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Verified density requires a material reference and density value.',
      });
    }
  });

/* =========================================================
   20. TESSELLATION PAYLOADS
========================================================= */

export const tessellationQualitySchema = z.enum(['preview', 'low', 'medium', 'high', 'export']);

export const tessellationOptionsSchema = z
  .object({
    quality: tessellationQualitySchema.default('medium'),

    linearDeflectionMm: positiveNumberSchema.max(L.maximumModelDimensionMm).optional(),

    angularDeflectionRad: positiveNumberSchema.max(Math.PI).optional(),

    relative: z.boolean().default(false),

    computeNormals: z.literal(true).default(true),

    includeUvs: z.boolean().default(false),

    includeFaceIds: z.boolean().default(true),

    maximumVertices: z.number().int().positive().max(L.maximumVertices).default(L.maximumVertices),

    maximumTriangles: z
      .number()
      .int()
      .positive()
      .max(L.maximumTriangles)
      .default(L.maximumTriangles),
  })
  .strict();

export const tessellatePayloadSchema = z
  .object({
    geometry: geometryReferenceSchema,

    options: tessellationOptionsSchema.default({}),
  })
  .strict();

export function resolveTessellationOptions(options = {}) {
  const parsed = tessellationOptionsSchema.parse(options);

  const preset = appConfig.tessellation?.presets?.[parsed.quality];

  return {
    ...parsed,

    linearDeflectionMm: parsed.linearDeflectionMm ?? preset?.linearDeflectionMm ?? 0.05,

    angularDeflectionRad: parsed.angularDeflectionRad ?? preset?.angularDeflectionRad ?? 0.3,
  };
}

/* =========================================================
   21. PARAMETRIC FEATURE GRAPH
========================================================= */

export const KERNEL_FEATURE_TYPES = Object.freeze([
  ...KERNEL_COMMAND_GROUPS.primitive,
  ...KERNEL_COMMAND_GROUPS.transformation,
  ...KERNEL_COMMAND_GROUPS.sketch,
  ...KERNEL_COMMAND_GROUPS.modelling,
  ...KERNEL_COMMAND_GROUPS.boolean,
  'importedGeometry',
]);

export const KERNEL_FEATURE_STATES = deepFreeze({
  PENDING: 'pending',
  EVALUATING: 'evaluating',
  VALID: 'valid',
  WARNING: 'warning',
  FAILED: 'failed',
  SUPPRESSED: 'suppressed',
  BLOCKED: 'blocked',
  STALE: 'stale',
});

const FORBIDDEN_FEATURE_FIELDS = new Set([
  'geometryid',
  'workergeneration',
  'positions',
  'vertices',
  'normals',
  'indices',
  'mesh',
  'meshbuffers',
  'buffergeometry',
  'nativeobject',
]);

function validateFeatureParameters(value, context) {
  const pending = [value];

  while (pending.length > 0) {
    const current = pending.pop();

    if (current === null || typeof current !== 'object') {
      continue;
    }

    for (const [key, child] of Object.entries(current)) {
      if (FORBIDDEN_FEATURE_FIELDS.has(normalizeFieldName(key))) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Feature parameters cannot contain transient geometry resources.',
        });

        return;
      }

      pending.push(child);
    }
  }
}

export const featureParametersSchema = z
  .record(safeJsonValueSchema)
  .superRefine(validateFeatureParameters);

export const sourceArtifactReferenceSchema = z
  .object({
    artifactId: identifierSchema,

    format: z.enum(['step', 'stl', 'brep']),

    checksum: sha256Schema,

    byteLength: z.number().int().positive().max(L.maximumImportBytes),

    lengthUnit: z.literal('mm'),

    sourceLengthUnit: z.enum(['mm', 'cm', 'm', 'in']).optional(),
  })
  .strict();

export const kernelFeatureSchema = z
  .object({
    id: featureIdSchema,

    type: z.enum(KERNEL_FEATURE_TYPES),

    name: z.string().min(1).max(150).optional(),

    dependencies: z.array(featureIdSchema).max(L.maximumFeatureDependencies).default([]),

    parameters: featureParametersSchema,

    suppressed: z.boolean().default(false),

    sourceArtifact: sourceArtifactReferenceSchema.optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (new Set(value.dependencies).size !== value.dependencies.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dependencies'],
        message: 'Duplicate feature dependencies.',
      });
    }

    if (value.dependencies.includes(value.id)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dependencies'],
        message: 'Feature cannot depend on itself.',
      });
    }

    if (value.type === 'importedGeometry' && !value.sourceArtifact) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sourceArtifact'],
        message: 'Imported geometry requires an immutable source artifact.',
      });
    }
  });

export function sortFeatureGraph(features) {
  const byId = new Map();
  const indegree = new Map();
  const dependents = new Map();

  for (const feature of features) {
    if (byId.has(feature.id)) {
      throw new KernelProtocolError(E.FEATURE_GRAPH_INVALID, 'Duplicate feature identifier.');
    }

    byId.set(feature.id, feature);
    indegree.set(feature.id, 0);
    dependents.set(feature.id, []);
  }

  for (const feature of features) {
    for (const dependencyId of feature.dependencies) {
      if (!byId.has(dependencyId)) {
        throw new KernelProtocolError(E.MISSING_DEPENDENCY, 'Feature dependency does not exist.');
      }

      indegree.set(feature.id, indegree.get(feature.id) + 1);

      dependents.get(dependencyId).push(feature.id);
    }
  }

  const queue = features
    .filter((feature) => indegree.get(feature.id) === 0)
    .map((feature) => feature.id);

  const sorted = [];

  let cursor = 0;

  while (cursor < queue.length) {
    const id = queue[cursor];

    cursor += 1;

    sorted.push(byId.get(id));

    for (const dependentId of dependents.get(id)) {
      const remaining = indegree.get(dependentId) - 1;

      indegree.set(dependentId, remaining);

      if (remaining === 0) {
        queue.push(dependentId);
      }
    }
  }

  if (sorted.length !== features.length) {
    throw new KernelProtocolError(
      E.CIRCULAR_DEPENDENCY,
      'Feature graph contains a circular dependency.',
    );
  }

  return sorted;
}

export const kernelFeatureGraphSchema = z
  .object({
    schemaVersion: z.literal(KERNEL_FEATURE_SCHEMA_VERSION),

    projectId: identifierSchema,
    revisionId: identifierSchema,
    modelVersion: modelVersionSchema,

    units: canonicalUnitsSchema,

    coordinateSystem: coordinateSystemSchema,

    features: z.array(kernelFeatureSchema).max(L.maximumFeatures),

    outputFeatureIds: z.array(featureIdSchema).max(L.maximumObjects),
  })
  .strict()
  .superRefine((value, context) => {
    try {
      sortFeatureGraph(value.features);
    } catch (error) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['features'],
        message: error.message,
      });
    }

    const featureIds = new Set(value.features.map((feature) => feature.id));

    if (new Set(value.outputFeatureIds).size !== value.outputFeatureIds.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['outputFeatureIds'],
        message: 'Duplicate output feature identifiers.',
      });
    }

    value.outputFeatureIds.forEach((featureId, index) => {
      if (!featureIds.has(featureId)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['outputFeatureIds', index],
          message: 'Output feature does not exist.',
        });
      }
    });
  });

export function validateExistingFeatureGraph(
  graph,
  { adapter = null, requireExistingSchema = true } = {},
) {
  const protocolResult = kernelFeatureGraphSchema.safeParse(graph);

  if (!protocolResult.success) {
    return {
      valid: false,
      errors: normalizeZodIssues(protocolResult.error),
    };
  }

  if (!existingFeatureGraphSchema) {
    return {
      valid: !requireExistingSchema,

      errors: requireExistingSchema
        ? [
            {
              path: [],
              message: 'Existing feature graph schema could not be resolved.',
            },
          ]
        : [],

      data: requireExistingSchema ? null : protocolResult.data,

      existingSchemaVerified: false,
    };
  }

  try {
    const externalValue =
      typeof adapter === 'function' ? adapter(protocolResult.data) : protocolResult.data;

    const externalResult = existingFeatureGraphSchema.safeParse(externalValue);

    return {
      valid: externalResult.success,

      errors: externalResult.success ? [] : normalizeZodIssues(externalResult.error),

      data: externalResult.success ? protocolResult.data : null,

      existingSchemaVerified: externalResult.success,
    };
  } catch {
    return {
      valid: false,
      errors: [
        {
          path: [],
          message: 'Feature graph schema adapter failed.',
        },
      ],
      existingSchemaVerified: false,
    };
  }
}

export const regenerateFeatureGraphPayloadSchema = z
  .object({
    featureGraph: kernelFeatureGraphSchema,

    changedFeatureIds: z.array(featureIdSchema).max(L.maximumFeatures).default([]),

    forceFullRegeneration: z.boolean().default(false),

    preserveLastValidGeometry: z.literal(true).default(true),

    validateResults: z.literal(true).default(true),
  })
  .strict()
  .superRefine((value, context) => {
    const featureIds = new Set(value.featureGraph.features.map((feature) => feature.id));

    value.changedFeatureIds.forEach((featureId, index) => {
      if (!featureIds.has(featureId)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['changedFeatureIds', index],
          message: 'Changed feature does not exist.',
        });
      }
    });
  });

/* =========================================================
   22. IMPORT AND EXPORT SCHEMAS
========================================================= */

export const kernelExchangeFormatSchema = z.enum(['step', 'stl', 'brep']);

export const kernelImportUnitSchema = z.enum(['mm', 'cm', 'm', 'in']);

export const safeFilenameSchema = z
  .string()
  .min(1)
  .max(180)
  .refine(
    (value) =>
      !/[\\/:*?"<>|]/.test(value) &&
      !containsProtocolControlCharacter(value) &&
      !value.includes('..') &&
      value !== '.' &&
      value.trim() === value,
    'Unsafe filename.',
  );

export const arrayBufferSchema = z
  .instanceof(ArrayBuffer)
  .refine((buffer) => buffer.byteLength > 0, 'Empty or detached buffer.');

export const importBufferSchema = arrayBufferSchema.refine(
  (buffer) => buffer.byteLength <= L.maximumImportBytes,
  'Import file exceeds the configured size limit.',
);

export const exportBufferSchema = arrayBufferSchema.refine(
  (buffer) => buffer.byteLength <= L.maximumExportBytes,
  'Export file exceeds the configured size limit.',
);
const importFields = {
  filename: safeFilenameSchema,
  buffer: importBufferSchema,
  checksum: sha256Schema.optional(),
  normalizeToMillimeters: z.literal(true).default(true),
  preserveOriginalArtifact: z.literal(true).default(true),
};

export const importStepPayloadSchema = z
  .object({
    ...importFields,
    format: z.literal('step'),

    sourceLengthUnit: kernelImportUnitSchema.optional(),

    validateTopology: z.literal(true).default(true),
  })
  .strict();

export const importStlPayloadSchema = z
  .object({
    ...importFields,
    format: z.literal('stl'),

    sourceLengthUnit: kernelImportUnitSchema,

    convertToExactBrep: z.literal(false).default(false),
  })
  .strict();

export const importBrepPayloadSchema = z
  .object({
    ...importFields,
    format: z.literal('brep'),

    sourceLengthUnit: kernelImportUnitSchema,

    sourceKernelVersion: z.string().min(1).max(100).optional(),

    validateTopology: z.literal(true).default(true),
  })
  .strict();

const exportFields = {
  geometry: geometryReferenceSchema,
  filename: safeFilenameSchema,

  lengthUnit: z.literal('mm').default('mm'),

  purpose: z.literal('preview').default('preview'),

  validateGeometry: z.literal(true).default(true),
};

export const exportStepPayloadSchema = z
  .object({
    ...exportFields,
    format: z.literal('step'),

    schema: z.enum(['AP203', 'AP214', 'AP242']).default('AP242'),
  })
  .strict();

export const exportStlPayloadSchema = z
  .object({
    ...exportFields,
    format: z.literal('stl'),

    encoding: z.enum(['binary', 'ascii']).default('binary'),

    requireWatertight: z.boolean().default(true),

    tessellation: tessellationOptionsSchema.default({
      quality: 'export',
    }),
  })
  .strict();

export const exportBrepPayloadSchema = z
  .object({
    ...exportFields,
    format: z.literal('brep'),
  })
  .strict();

/**
 * Browser protocol exports are preview-only.
 *
 * Production export authorization, manufacturing
 * validation, and approved revision checks belong
 * to the future backend geometry service.
 */

/* =========================================================
   23. RESOURCE COMMAND PAYLOADS
========================================================= */

export const releaseGeometryPayloadSchema = z
  .object({
    geometries: geometryReferenceListSchema,
  })
  .strict();

export const releaseProjectGeometryPayloadSchema = z
  .object({
    includeCachedGeometry: z.boolean().default(true),
  })
  .strict();

export const clearGeometryCachePayloadSchema = z
  .object({
    includeTessellation: z.boolean().default(true),
    includeNativeGeometry: z.boolean().default(false),
    preserveActiveGeometry: z.literal(true).default(true),
  })
  .strict();

/* =========================================================
   24. COMMAND PAYLOAD REGISTRY
========================================================= */

export const KERNEL_PAYLOAD_SCHEMAS = Object.freeze({
  [C.INITIALIZE]: initializePayloadSchema,
  [C.GET_CAPABILITIES]: emptyPayloadSchema,
  [C.GET_DIAGNOSTICS]: diagnosticsPayloadSchema,
  [C.PING]: pingPayloadSchema,
  [C.CANCEL]: cancelPayloadSchema,
  [C.DISPOSE]: disposePayloadSchema,

  [C.CREATE_BOX]: createBoxPayloadSchema,
  [C.CREATE_CYLINDER]: createCylinderPayloadSchema,
  [C.CREATE_SPHERE]: createSpherePayloadSchema,
  [C.CREATE_CONE]: createConePayloadSchema,
  [C.CREATE_TORUS]: createTorusPayloadSchema,

  [C.TRANSLATE]: translatePayloadSchema,
  [C.ROTATE]: rotatePayloadSchema,
  [C.SCALE]: scalePayloadSchema,
  [C.MIRROR]: mirrorPayloadSchema,
  [C.TRANSFORM]: transformPayloadSchema,

  [C.CREATE_POINT]: createPointPayloadSchema,
  [C.CREATE_LINE]: createLinePayloadSchema,
  [C.CREATE_CIRCLE]: createCirclePayloadSchema,
  [C.CREATE_RECTANGLE]: createRectanglePayloadSchema,
  [C.CREATE_ARC]: createArcPayloadSchema,
  [C.CREATE_SPLINE]: createSplinePayloadSchema,
  [C.CREATE_WIRE]: createWirePayloadSchema,
  [C.CREATE_FACE]: createFacePayloadSchema,

  [C.EXTRUDE]: extrudePayloadSchema,
  [C.REVOLVE]: revolvePayloadSchema,
  [C.SWEEP]: sweepPayloadSchema,
  [C.LOFT]: loftPayloadSchema,
  [C.FILLET]: filletPayloadSchema,
  [C.CHAMFER]: chamferPayloadSchema,

  [C.UNION]: unionPayloadSchema,
  [C.SUBTRACT]: subtractPayloadSchema,
  [C.INTERSECT]: intersectPayloadSchema,

  [C.VALIDATE_GEOMETRY]: validateGeometryPayloadSchema,

  [C.CALCULATE_BOUNDING_BOX]: geometryAnalysisPayloadSchema,

  [C.CALCULATE_VOLUME]: geometryAnalysisPayloadSchema,

  [C.CALCULATE_SURFACE_AREA]: geometryAnalysisPayloadSchema,

  [C.CALCULATE_MASS_PROPERTIES]: calculateMassPropertiesPayloadSchema,

  [C.TESSELLATE]: tessellatePayloadSchema,

  [C.REGENERATE_FEATURE_GRAPH]: regenerateFeatureGraphPayloadSchema,

  [C.IMPORT_STEP]: importStepPayloadSchema,
  [C.EXPORT_STEP]: exportStepPayloadSchema,

  [C.IMPORT_STL]: importStlPayloadSchema,
  [C.EXPORT_STL]: exportStlPayloadSchema,

  [C.IMPORT_BREP]: importBrepPayloadSchema,
  [C.EXPORT_BREP]: exportBrepPayloadSchema,

  [C.RELEASE_GEOMETRY]: releaseGeometryPayloadSchema,

  [C.RELEASE_PROJECT_GEOMETRY]: releaseProjectGeometryPayloadSchema,

  [C.CLEAR_GEOMETRY_CACHE]: clearGeometryCachePayloadSchema,
});

export function getCommandPayloadSchema(command) {
  return Object.hasOwn(KERNEL_PAYLOAD_SCHEMAS, command) ? KERNEL_PAYLOAD_SCHEMAS[command] : null;
}

/* =========================================================
   25. COMMAND METADATA
========================================================= */

function createCommandMetadata() {
  const entries = [];

  for (const [category, commands] of Object.entries(KERNEL_COMMAND_GROUPS)) {
    for (const command of commands) {
      const lifecycle = category === 'lifecycle';

      const isExchange = category === 'import' || category === 'export';

      let timeoutMs = L.operationTimeoutMs;

      if (command === C.INITIALIZE) {
        timeoutMs = L.initializationTimeoutMs;
      } else if (isExchange) {
        timeoutMs = L.exportTimeoutMs;
      }

      entries.push([
        command,
        {
          command,
          category,

          requiresProject: !lifecycle,

          requiresNativeKernel: !lifecycle,

          mutatesGeometry: KERNEL_MUTATING_COMMANDS.includes(command),

          readOnly: KERNEL_READ_ONLY_COMMANDS.includes(command),

          cancellable: !lifecycle,

          timeoutMs,

          usesTransferableBuffers: isExchange || command === C.TESSELLATE,

          nativeCapabilityVerified: false,
        },
      ]);
    }
  }

  return deepFreeze(Object.fromEntries(entries));
}

export const KERNEL_COMMAND_METADATA = createCommandMetadata();

export function getCommandMetadata(command) {
  return Object.hasOwn(KERNEL_COMMAND_METADATA, command) ? KERNEL_COMMAND_METADATA[command] : null;
}

export function getCommandCategory(command) {
  return getCommandMetadata(command)?.category ?? null;
}

export function getCommandTimeout(command) {
  return getCommandMetadata(command)?.timeoutMs ?? L.operationTimeoutMs;
}

export function isValidKernelCommand(command) {
  return KERNEL_COMMAND_VALUES.includes(command);
}

export function isMutatingKernelCommand(command) {
  return KERNEL_MUTATING_COMMANDS.includes(command);
}

export function isReadOnlyKernelCommand(command) {
  return KERNEL_READ_ONLY_COMMANDS.includes(command);
}

/* =========================================================
   26. STRUCTURED ERROR SCHEMA
========================================================= */

export const kernelErrorSchema = z
  .object({
    code: enumSchema(KERNEL_ERROR_CODES),

    message: z.string().min(1).max(L.maximumMessageLength),

    severity: enumSchema(KERNEL_ERROR_SEVERITIES).default('error'),

    recoverable: z.boolean().default(false),

    retryable: z.boolean().default(false),

    details: z
      .array(
        z
          .object({
            path: z
              .array(z.union([z.string().max(128), z.number().int().nonnegative()]))
              .max(L.maximumJsonDepth),

            message: z.string().max(L.maximumDiagnosticLength),
          })
          .strict(),
      )
      .max(L.maximumDiagnosticEntries)
      .default([]),
  })
  .strict();

export function normalizeZodIssues(error) {
  return (error?.issues ?? []).slice(0, L.maximumDiagnosticEntries).map((issue) => ({
    path: issue.path
      .slice(0, L.maximumJsonDepth)
      .map((segment) => (typeof segment === 'number' ? segment : String(segment).slice(0, 128))),

    // Avoid exposing arbitrary input values.
    message: String(issue.code ?? 'invalid_value').slice(0, L.maximumDiagnosticLength),
  }));
}

export function sanitizeProtocolMessage(message, fallback = 'CAD operation failed.') {
  if (typeof message !== 'string') {
    return fallback;
  }

  const redacted = message
    .replace(/Bearer\s+[^\s]+/gi, '[REDACTED]')
    .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[REDACTED]')
    .replace(
      /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
      '[REDACTED]',
    );

  const sanitized = replaceProtocolControlCharacters(redacted, ' ')
    .trim()
    .slice(0, L.maximumMessageLength);

  return sanitized || fallback;
}

export function createKernelError(error, fallbackCode = E.INTERNAL_ERROR) {
  const trusted = error instanceof KernelProtocolError;

  const code = trusted ? error.code : fallbackCode;

  const safeCode = Object.values(KERNEL_ERROR_CODES).includes(code) ? code : E.INTERNAL_ERROR;

  return kernelErrorSchema.parse({
    code: safeCode,

    message: trusted ? sanitizeProtocolMessage(error.message) : 'CAD operation failed.',

    severity: trusted ? error.severity : 'error',

    recoverable: trusted ? error.recoverable : KERNEL_RECOVERABLE_ERRORS.includes(safeCode),

    retryable: trusted ? error.retryable : false,

    details: trusted
      ? error.details.slice(0, L.maximumDiagnosticEntries).map((detail) => ({
          path: (detail.path ?? [])
            .slice(0, L.maximumJsonDepth)
            .map((segment) =>
              typeof segment === 'number' ? segment : String(segment).slice(0, 128),
            ),

          message: sanitizeProtocolMessage(detail.message, 'Invalid protocol value.'),
        }))
      : [],
  });
}

/* =========================================================
   27. CAPABILITY RESULT SCHEMAS
========================================================= */

export const capabilityEntrySchema = z
  .object({
    command: commandSchema,

    status: enumSchema(KERNEL_CAPABILITY_STATUS),

    verified: z.boolean(),

    reason: z.string().max(L.maximumMessageLength).nullable().default(null),

    verifiedAt: timestampSchema.nullable().default(null),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.status === 'supported' && (!value.verified || value.verifiedAt === null)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Supported capability requires verification evidence.',
      });
    }
  });

export const kernelCapabilitiesSchema = z
  .object({
    protocolVersion: protocolVersionSchema,

    engine: z.literal(KERNEL_ENGINE_NAME),

    engineVersion: z.string().max(100).nullable(),

    occtVersion: z.string().max(100).nullable(),

    runtimeState: runtimeStateSchema,

    nativeKernelInitialized: z.boolean(),

    exactGeometryVerified: z.boolean(),

    wasmAvailable: z.boolean(),

    threadsAvailable: z.boolean(),

    simdAvailable: z.boolean(),

    crossOriginIsolated: z.boolean(),

    capabilities: z.array(capabilityEntrySchema).max(KERNEL_COMMAND_VALUES.length),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.exactGeometryVerified && !value.nativeKernelInitialized) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Exact geometry cannot be verified without an initialized native kernel.',
      });
    }

    const seen = new Set();

    value.capabilities.forEach((entry, index) => {
      if (seen.has(entry.command)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['capabilities', index],
          message: 'Duplicate capability entry.',
        });
      }

      seen.add(entry.command);

      if (
        entry.status === 'supported' &&
        !KERNEL_COMMAND_GROUPS.lifecycle.includes(entry.command) &&
        !value.nativeKernelInitialized
      ) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['capabilities', index],
          message: 'Native capability requires an initialized native kernel.',
        });
      }
    });
  });

export const initializeResultSchema = z
  .object({
    initialized: z.boolean(),

    runtimeState: runtimeStateSchema,

    capabilities: kernelCapabilitiesSchema,
  })
  .strict()
  .superRefine((value, context) => {
    if (value.runtimeState !== value.capabilities.runtimeState) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Runtime state mismatch.',
      });
    }

    if (value.initialized !== value.capabilities.nativeKernelInitialized) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Native initialization status mismatch.',
      });
    }
  });

export const pingResultSchema = z
  .object({
    nonce: identifierSchema,
    sentAt: timestampSchema,
    receivedAt: timestampSchema,
  })
  .strict();

export const diagnosticsResultSchema = z
  .object({
    runtimeState: runtimeStateSchema,

    workerGeneration: generationSchema,

    nativeObjectCount: generationSchema,

    queuedRequestCount: generationSchema,

    activeRequestCount: generationSchema,

    geometryCacheEntries: generationSchema,

    geometryCacheBytes: generationSchema,

    wasmMemoryBytes: generationSchema.nullable(),

    nativeLiveAllocationBytes: generationSchema.nullable(),

    uptimeMs: nonNegativeNumberSchema,
  })
  .strict();

/* =========================================================
   28. GEOMETRY RESULT SCHEMAS
========================================================= */

export const geometryDescriptorSchema = z
  .object({
    geometryId: geometryIdSchema,

    geometryType: geometryTypeSchema,

    authority: enumSchema(KERNEL_GEOMETRY_AUTHORITIES),

    workerGeneration: generationSchema,

    projectId: identifierSchema,
    revisionId: identifierSchema,
    modelVersion: modelVersionSchema,

    validationStatus: validationStatusSchema,

    boundingBox: boundingBoxSchema.nullable(),

    solidCount: z.number().int().nonnegative().max(L.maximumObjects),

    volumeMm3: nonNegativeNumberSchema.nullable(),

    surfaceAreaMm2: nonNegativeNumberSchema.nullable(),

    lengthUnit: z.literal('mm'),

    kernelVersion: z.string().min(1).max(100),

    geometryChecksum: sha256Schema.nullable().default(null),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.geometryType === 'mesh' && value.authority !== 'derived-mesh') {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Mesh geometry cannot be authoritative B-rep geometry.',
      });
    }

    if (value.authority === 'derived-mesh' && value.geometryType !== 'mesh') {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Derived mesh must use the mesh geometry type.',
      });
    }

    if (
      value.geometryType === 'solid' &&
      value.validationStatus === 'passed' &&
      (value.solidCount < 1 || value.volumeMm3 === null || value.volumeMm3 <= 0)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Validated solid requires positive volume and solid count.',
      });
    }
  });

export const geometryResultSchema = z
  .object({
    geometry: geometryDescriptorSchema,

    warnings: z
      .array(z.string().max(L.maximumMessageLength))
      .max(L.maximumDiagnosticEntries)
      .default([]),
  })
  .strict();

export const booleanResultSchema = z
  .object({
    geometry: geometryDescriptorSchema.nullable(),

    empty: z.boolean(),

    warnings: z
      .array(z.string().max(L.maximumMessageLength))
      .max(L.maximumDiagnosticEntries)
      .default([]),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.empty !== (value.geometry === null)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Boolean empty-result state is inconsistent.',
      });
    }
  });

export const geometryCheckSchema = z
  .object({
    code: identifierSchema,

    status: z.enum(['passed', 'warning', 'failed', 'unavailable']),

    severity: enumSchema(KERNEL_ERROR_SEVERITIES),

    message: z.string().max(L.maximumMessageLength),
  })
  .strict();

export const geometryValidationResultSchema = z
  .object({
    geometryId: geometryIdSchema,

    valid: z.boolean(),

    status: validationStatusSchema,

    isSolid: z.boolean().nullable(),

    isClosed: z.boolean().nullable(),

    selfIntersectionsDetected: z.boolean().nullable(),

    checks: z.array(geometryCheckSchema).max(L.maximumDiagnosticEntries),

    manufacturingCertified: z.literal(false),
  })
  .strict()
  .superRefine((value, context) => {
    if (
      value.status === 'passed' &&
      (!value.valid || value.checks.some((check) => check.status === 'failed'))
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Geometry validation result is inconsistent.',
      });
    }
  });

export const boundingBoxResultSchema = z
  .object({
    geometryId: geometryIdSchema,
    boundingBox: boundingBoxSchema,
    lengthUnit: z.literal('mm'),
  })
  .strict();

export const volumeResultSchema = z
  .object({
    geometryId: geometryIdSchema,
    volumeMm3: nonNegativeNumberSchema,

    method: z.enum(['exact-brep', 'mesh-estimate']),

    estimated: z.boolean(),

    unit: z.literal('mm3'),
  })
  .strict()
  .refine(
    (value) => value.estimated === (value.method === 'mesh-estimate'),
    'Volume estimation metadata is inconsistent.',
  );

export const surfaceAreaResultSchema = z
  .object({
    geometryId: geometryIdSchema,

    surfaceAreaMm2: nonNegativeNumberSchema,

    method: z.enum(['exact-brep', 'mesh-estimate']),

    estimated: z.boolean(),

    unit: z.literal('mm2'),
  })
  .strict()
  .refine(
    (value) => value.estimated === (value.method === 'mesh-estimate'),
    'Surface area estimation metadata is inconsistent.',
  );

export const massPropertiesResultSchema = z
  .object({
    geometryId: geometryIdSchema,

    volumeMm3: nonNegativeNumberSchema,

    surfaceAreaMm2: nonNegativeNumberSchema,

    centerOfMass: vector3Schema.nullable(),

    densityGPerCm3: positiveNumberSchema.nullable(),

    massG: nonNegativeNumberSchema.nullable(),

    materialId: identifierSchema.nullable(),

    densityVerified: z.boolean(),

    estimated: z.boolean(),

    manufacturingCertified: z.literal(false),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.massG !== null && value.densityGPerCm3 === null) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Mass calculation requires material density.',
      });
    }

    if (value.densityVerified && (value.materialId === null || value.densityGPerCm3 === null)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Verified density requires material information.',
      });
    }

    if (value.massG !== null && value.densityGPerCm3 !== null) {
      const expectedMass = (value.volumeMm3 / 1000) * value.densityGPerCm3;

      const tolerance = Math.max(1e-9, expectedMass * 1e-8);

      if (Math.abs(value.massG - expectedMass) > tolerance) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['massG'],
          message: 'Mass does not match volume and density.',
        });
      }
    }
  });

/* =========================================================
   29. TRANSFERABLE MESH BUFFER SCHEMAS
========================================================= */

export const float32ArraySchema = z.instanceof(Float32Array);

export const uint32ArraySchema = z.instanceof(Uint32Array);

export const meshBuffersSchema = z
  .object({
    positions: float32ArraySchema,
    normals: float32ArraySchema,
    indices: uint32ArraySchema,
    uvs: float32ArraySchema.optional(),
    faceIds: uint32ArraySchema.optional(),
  })
  .strict();

function addMeshIssue(context, path, message) {
  context.addIssue({
    code: z.ZodIssueCode.custom,
    path,
    message,
  });
}

export function calculateMeshByteLength(buffers) {
  return [buffers.positions, buffers.normals, buffers.indices, buffers.uvs, buffers.faceIds].reduce(
    (total, array) => total + (array?.byteLength ?? 0),
    0,
  );
}

function validateMeshBufferLengths(value, context) {
  const { buffers, vertexCount, triangleCount } = value;

  if (buffers.positions.length !== vertexCount * 3) {
    addMeshIssue(context, ['buffers', 'positions'], 'Position buffer length mismatch.');
  }

  if (buffers.normals.length !== vertexCount * 3) {
    addMeshIssue(context, ['buffers', 'normals'], 'Normal buffer length mismatch.');
  }

  if (buffers.indices.length !== triangleCount * 3) {
    addMeshIssue(context, ['buffers', 'indices'], 'Index buffer length mismatch.');
  }

  if (buffers.uvs && buffers.uvs.length !== vertexCount * 2) {
    addMeshIssue(context, ['buffers', 'uvs'], 'UV buffer length mismatch.');
  }

  if (buffers.faceIds && buffers.faceIds.length !== triangleCount) {
    addMeshIssue(context, ['buffers', 'faceIds'], 'Face identifier buffer length mismatch.');
  }
}

function hasFiniteValues(values) {
  for (const value of values) {
    if (!Number.isFinite(value)) {
      return false;
    }
  }

  return true;
}

function validateMeshBufferContents(value, context) {
  const { buffers, vertexCount } = value;

  const byteLength = calculateMeshByteLength(buffers);

  if (byteLength > L.maximumMeshBytes) {
    addMeshIssue(context, ['buffers'], 'Mesh exceeds configured byte limit.');

    return;
  }

  for (const name of ['positions', 'normals', 'uvs']) {
    if (buffers[name] && !hasFiniteValues(buffers[name])) {
      addMeshIssue(context, ['buffers', name], 'Mesh contains non-finite values.');
    }
  }

  for (let index = 0; index < buffers.indices.length; index += 1) {
    if (buffers.indices[index] >= vertexCount) {
      addMeshIssue(context, ['buffers', 'indices'], 'Mesh index exceeds vertex count.');

      break;
    }
  }

  for (let index = 0; index < buffers.positions.length; index += 1) {
    if (Math.abs(buffers.positions[index]) > L.maximumModelDimensionMm) {
      addMeshIssue(context, ['buffers', 'positions'], 'Mesh position exceeds model limits.');

      break;
    }
  }
}

export const tessellationResultSchema = z
  .object({
    geometryId: geometryIdSchema,

    workerGeneration: generationSchema,

    projectId: identifierSchema,

    revisionId: identifierSchema,

    modelVersion: modelVersionSchema,

    vertexCount: z.number().int().positive().max(L.maximumVertices),

    triangleCount: z.number().int().positive().max(L.maximumTriangles),

    boundingBox: boundingBoxSchema,

    quality: tessellationQualitySchema,

    buffers: meshBuffersSchema,

    lengthUnit: z.literal('mm'),

    upAxis: z.literal('Z'),

    authoritative: z.literal(false),
  })
  .strict()
  .superRefine((value, context) => {
    validateMeshBufferLengths(value, context);
    validateMeshBufferContents(value, context);
  });

/* =========================================================
   30. FEATURE REGENERATION RESULT
========================================================= */

export const evaluatedFeatureSchema = z
  .object({
    featureId: featureIdSchema,

    status: enumSchema(KERNEL_FEATURE_STATES),

    geometry: geometryDescriptorSchema.nullable(),

    error: kernelErrorSchema.nullable(),

    durationMs: nonNegativeNumberSchema,
  })
  .strict()
  .superRefine((value, context) => {
    if (value.status === 'valid' && value.geometry === null) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Valid feature requires evaluated geometry.',
      });
    }

    if (value.status === 'failed' && value.error === null) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Failed feature requires structured error information.',
      });
    }
  });

export const regenerationResultSchema = z
  .object({
    modelVersion: modelVersionSchema,

    complete: z.boolean(),

    features: z.array(evaluatedFeatureSchema).max(L.maximumFeatures),

    outputGeometries: z.array(geometryDescriptorSchema).max(L.maximumObjects),

    durationMs: nonNegativeNumberSchema,
  })
  .strict()
  .superRefine((value, context) => {
    const identifiers = new Set();

    value.features.forEach((feature, index) => {
      if (identifiers.has(feature.featureId)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['features', index],
          message: 'Duplicate evaluated feature.',
        });
      }

      identifiers.add(feature.featureId);
    });

    if (
      value.complete &&
      value.features.some((feature) => !['valid', 'warning', 'suppressed'].includes(feature.status))
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Complete regeneration contains unresolved features.',
      });
    }
  });

/* =========================================================
   31. IMPORT AND EXPORT RESULTS
========================================================= */

export const importResultSchema = z
  .object({
    format: kernelExchangeFormatSchema,

    geometry: geometryDescriptorSchema,

    filename: safeFilenameSchema,

    sourceLengthUnit: kernelImportUnitSchema,

    canonicalLengthUnit: z.literal('mm'),

    sourceChecksum: sha256Schema,

    warnings: z
      .array(z.string().max(L.maximumMessageLength))
      .max(L.maximumDiagnosticEntries)
      .default([]),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.format === 'stl' && value.geometry.authority !== 'derived-mesh') {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'STL import must remain mesh geometry.',
      });
    }
  });

export const exportResultSchema = z
  .object({
    format: kernelExchangeFormatSchema,

    filename: safeFilenameSchema,

    mimeType: z.enum(['application/octet-stream', 'model/step', 'model/stl', 'text/plain']),

    buffer: exportBufferSchema,

    byteLength: z.number().int().positive().max(L.maximumExportBytes),

    checksum: sha256Schema,

    lengthUnit: z.literal('mm'),

    purpose: z.literal('preview'),

    productionApproved: z.literal(false),

    manufacturingCertified: z.literal(false),
  })
  .strict()
  .refine((value) => value.byteLength === value.buffer.byteLength, 'Export buffer size mismatch.');

export const releaseResultSchema = z
  .object({
    releasedCount: generationSchema,
    remainingCount: generationSchema,
  })
  .strict();

export const cacheClearResultSchema = z
  .object({
    releasedEntries: generationSchema,
    releasedBytes: generationSchema,
    remainingEntries: generationSchema,
    remainingBytes: generationSchema,
  })
  .strict();

export const cancelResultSchema = z
  .object({
    targetRequestId: requestIdSchema,

    status: z.enum([
      'queued-cancelled',
      'marked-obsolete',
      'already-completed',
      'not-found',
      'cooperatively-cancelled',
    ]),

    nativeExecutionStopped: z.boolean(),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.status === 'marked-obsolete' && value.nativeExecutionStopped) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Marking a request obsolete does not stop native execution.',
      });
    }
  });

export const disposeResultSchema = z
  .object({
    disposed: z.literal(true),
    releasedGeometryCount: generationSchema,
  })
  .strict();

/* =========================================================
   32. RESULT SCHEMA REGISTRY
========================================================= */

const standardGeometryCommands = [
  ...KERNEL_COMMAND_GROUPS.primitive,
  ...KERNEL_COMMAND_GROUPS.transformation,
  ...KERNEL_COMMAND_GROUPS.sketch,
  ...KERNEL_COMMAND_GROUPS.modelling,
];

export const KERNEL_RESULT_SCHEMAS = Object.freeze({
  ...Object.fromEntries(standardGeometryCommands.map((command) => [command, geometryResultSchema])),

  [C.INITIALIZE]: initializeResultSchema,

  [C.GET_CAPABILITIES]: kernelCapabilitiesSchema,

  [C.GET_DIAGNOSTICS]: diagnosticsResultSchema,

  [C.PING]: pingResultSchema,

  [C.CANCEL]: cancelResultSchema,

  [C.DISPOSE]: disposeResultSchema,

  [C.UNION]: booleanResultSchema,
  [C.SUBTRACT]: booleanResultSchema,
  [C.INTERSECT]: booleanResultSchema,

  [C.VALIDATE_GEOMETRY]: geometryValidationResultSchema,

  [C.CALCULATE_BOUNDING_BOX]: boundingBoxResultSchema,

  [C.CALCULATE_VOLUME]: volumeResultSchema,

  [C.CALCULATE_SURFACE_AREA]: surfaceAreaResultSchema,

  [C.CALCULATE_MASS_PROPERTIES]: massPropertiesResultSchema,

  [C.TESSELLATE]: tessellationResultSchema,

  [C.REGENERATE_FEATURE_GRAPH]: regenerationResultSchema,

  [C.IMPORT_STEP]: importResultSchema,
  [C.IMPORT_STL]: importResultSchema,
  [C.IMPORT_BREP]: importResultSchema,

  [C.EXPORT_STEP]: exportResultSchema,
  [C.EXPORT_STL]: exportResultSchema,
  [C.EXPORT_BREP]: exportResultSchema,

  [C.RELEASE_GEOMETRY]: releaseResultSchema,

  [C.RELEASE_PROJECT_GEOMETRY]: releaseResultSchema,

  [C.CLEAR_GEOMETRY_CACHE]: cacheClearResultSchema,
});

export function getCommandResultSchema(command) {
  return Object.hasOwn(KERNEL_RESULT_SCHEMAS, command) ? KERNEL_RESULT_SCHEMAS[command] : null;
}

/* =========================================================
   33. MESSAGE ENVELOPES
========================================================= */

const commonEnvelopeFields = {
  protocolVersion: protocolVersionSchema,

  requestId: requestIdSchema,

  workerGeneration: generationSchema,

  scope: kernelScopeSchema,

  timestamp: timestampSchema,
};

export const requestEnvelopeSchema = z
  .object({
    ...commonEnvelopeFields,

    messageType: z.literal('request'),

    command: commandSchema,

    payload: z.unknown(),
  })
  .strict();

export const successResponseEnvelopeSchema = z
  .object({
    ...commonEnvelopeFields,

    messageType: z.literal('response'),

    command: commandSchema,

    status: z.literal('success'),

    result: z.unknown(),

    durationMs: nonNegativeNumberSchema,
  })
  .strict();

export const errorResponseEnvelopeSchema = z
  .object({
    ...commonEnvelopeFields,

    messageType: z.literal('response'),

    command: commandSchema,

    status: z.literal('error'),

    error: kernelErrorSchema,

    durationMs: nonNegativeNumberSchema,
  })
  .strict();

export const cancelledResponseEnvelopeSchema = z
  .object({
    ...commonEnvelopeFields,

    messageType: z.literal('response'),

    command: commandSchema,

    status: z.literal('cancelled'),

    error: kernelErrorSchema.extend({
      code: z.literal(E.OPERATION_CANCELLED),
    }),

    durationMs: nonNegativeNumberSchema,
  })
  .strict();

export const responseEnvelopeSchema = z.discriminatedUnion('status', [
  successResponseEnvelopeSchema,
  errorResponseEnvelopeSchema,
  cancelledResponseEnvelopeSchema,
]);

export const progressEnvelopeSchema = z
  .object({
    ...commonEnvelopeFields,

    messageType: z.literal('progress'),

    command: commandSchema,

    stage: enumSchema(KERNEL_PROGRESS_STAGES),

    progress: finiteNumberSchema.min(0).max(1).nullable(),

    message: z.string().max(L.maximumMessageLength).nullable().default(null),
  })
  .strict();

export const cancellationEnvelopeSchema = z
  .object({
    ...commonEnvelopeFields,

    messageType: z.literal('cancel'),

    targetRequestId: requestIdSchema,

    reason: cancelPayloadSchema.shape.reason,
  })
  .strict();

export const kernelEventEnvelopeSchema = z
  .object({
    protocolVersion: protocolVersionSchema,

    messageType: z.literal('event'),

    eventId: identifierSchema,

    workerGeneration: generationSchema,

    scope: kernelScopeSchema,

    timestamp: timestampSchema,

    event: enumSchema(KERNEL_EVENT_TYPES),

    payload: safeJsonValueSchema,
  })
  .strict();

/* =========================================================
   34. EVENT PAYLOAD REGISTRY
========================================================= */

export const KERNEL_EVENT_PAYLOAD_SCHEMAS = Object.freeze({
  [KERNEL_EVENT_TYPES.STATE_CHANGED]: z
    .object({
      previousState: runtimeStateSchema,
      currentState: runtimeStateSchema,
    })
    .strict(),

  [KERNEL_EVENT_TYPES.CAPABILITIES_CHANGED]: kernelCapabilitiesSchema,

  [KERNEL_EVENT_TYPES.DIAGNOSTICS]: diagnosticsResultSchema,

  [KERNEL_EVENT_TYPES.RESOURCE_WARNING]: z
    .object({
      resource: z.enum([
        'wasm-memory',
        'native-objects',
        'geometry-cache',
        'request-queue',
        'mesh-buffers',
      ]),

      currentValue: nonNegativeNumberSchema,

      maximumValue: positiveNumberSchema,

      message: z.string().max(L.maximumMessageLength),
    })
    .strict(),

  [KERNEL_EVENT_TYPES.GEOMETRY_INVALIDATED]: z
    .object({
      geometryIds: z.array(geometryIdSchema).max(L.maximumObjects),

      reason: z.enum([
        'worker-restarted',
        'project-closed',
        'revision-changed',
        'model-changed',
        'session-ended',
        'resource-released',
      ]),
    })
    .strict(),

  [KERNEL_EVENT_TYPES.FATAL_ERROR]: kernelErrorSchema,
});

/* =========================================================
   35. PROTOCOL VALIDATION HELPERS
========================================================= */

function validationFailure(code, message, details = []) {
  return {
    success: false,

    data: null,

    error: createKernelError(new KernelProtocolError(code, message, { details })),
  };
}

function validationSuccess(data) {
  return {
    success: true,
    data,
    error: null,
  };
}

function parseSchema(schema, value, code) {
  const result = schema.safeParse(value);

  if (!result.success) {
    return validationFailure(
      code,
      'Protocol schema validation failed.',
      normalizeZodIssues(result.error),
    );
  }

  return validationSuccess(result.data);
}

export function isSupportedProtocolVersion(version) {
  return SUPPORTED_PROTOCOL_VERSIONS.includes(version);
}

export function assertProtocolCompatibility(version) {
  if (!isSupportedProtocolVersion(version)) {
    throw new KernelProtocolError(E.INVALID_PROTOCOL_VERSION, 'Unsupported CAD protocol version.');
  }

  return true;
}

function validateEnvelopeSafety(message) {
  const result = validateSafeProtocolData(message, { allowBinary: true });

  if (!result.valid) {
    return validationFailure(E.INVALID_MESSAGE, 'Unsafe protocol message.', result.issues);
  }

  if (!isPlainObject(message) || !isSupportedProtocolVersion(message.protocolVersion)) {
    return validationFailure(E.INVALID_PROTOCOL_VERSION, 'Unsupported CAD protocol version.');
  }

  return validationSuccess(message);
}

/* =========================================================
   36. GEOMETRY REFERENCE SCOPE VALIDATION
========================================================= */

export function collectGeometryReferences(payload) {
  const references = [];
  const pending = [payload];

  while (pending.length > 0) {
    const current = pending.pop();

    if (
      current === null ||
      typeof current !== 'object' ||
      current instanceof ArrayBuffer ||
      ArrayBuffer.isView(current)
    ) {
      continue;
    }

    if (
      Object.hasOwn(current, 'geometryId') &&
      Object.hasOwn(current, 'workerGeneration') &&
      Object.hasOwn(current, 'projectId') &&
      Object.hasOwn(current, 'revisionId') &&
      Object.hasOwn(current, 'modelVersion')
    ) {
      references.push(current);
      continue;
    }

    for (const child of Object.values(current)) {
      pending.push(child);
    }
  }

  return references;
}

export function validateGeometryReferenceScope(
  reference,
  envelope,
  { allowOlderModelVersion = false } = {},
) {
  const checks = [
    [reference.workerGeneration === envelope.workerGeneration, E.WORKER_GENERATION_MISMATCH],

    [reference.projectId === envelope.scope.projectId, E.PROJECT_MISMATCH],

    [reference.revisionId === envelope.scope.revisionId, E.REVISION_MISMATCH],

    [
      allowOlderModelVersion
        ? reference.modelVersion <= envelope.scope.modelVersion
        : reference.modelVersion === envelope.scope.modelVersion,

      E.STALE_MODEL_VERSION,
    ],
  ];

  for (const [valid, code] of checks) {
    if (!valid) {
      return validationFailure(code, 'Geometry reference scope mismatch.');
    }
  }

  return validationSuccess(reference);
}

function validateAllGeometryReferences(payload, envelope, options) {
  const references = collectGeometryReferences(payload);

  for (const reference of references) {
    const result = validateGeometryReferenceScope(reference, envelope, options);

    if (!result.success) {
      return result;
    }
  }

  return validationSuccess(payload);
}

/* =========================================================
   37. REQUEST VALIDATION
========================================================= */

export function validateCommandPayload(command, payload) {
  const schema = getCommandPayloadSchema(command);

  if (!schema) {
    return validationFailure(E.INVALID_COMMAND, 'Unknown CAD command.');
  }

  const safe = validateSafeProtocolData(payload, {
    allowBinary: KERNEL_COMMAND_GROUPS.import.includes(command),
  });

  if (!safe.valid) {
    return validationFailure(E.INVALID_PARAMETERS, 'Unsafe command payload.', safe.issues);
  }

  return parseSchema(schema, payload, E.INVALID_PARAMETERS);
}

function validateFeatureGraphScope(payload, scope) {
  const graph = payload.featureGraph;

  if (graph.projectId !== scope.projectId) {
    return validationFailure(E.PROJECT_MISMATCH, 'Feature graph project mismatch.');
  }

  if (graph.revisionId !== scope.revisionId) {
    return validationFailure(E.REVISION_MISMATCH, 'Feature graph revision mismatch.');
  }

  if (graph.modelVersion !== scope.modelVersion) {
    return validationFailure(E.STALE_MODEL_VERSION, 'Feature graph model version mismatch.');
  }

  return validationSuccess(payload);
}

export function validateKernelRequest(message) {
  const safe = validateEnvelopeSafety(message);

  if (!safe.success) {
    return safe;
  }

  const parsed = parseSchema(requestEnvelopeSchema, message, E.INVALID_MESSAGE);

  if (!parsed.success) {
    return parsed;
  }

  const request = parsed.data;

  const metadata = getCommandMetadata(request.command);

  if (!metadata) {
    return validationFailure(E.INVALID_COMMAND, 'Unknown CAD command.');
  }

  if (metadata.requiresProject && !projectScopeSchema.safeParse(request.scope).success) {
    return validationFailure(
      E.INVALID_PARAMETERS,
      'CAD command requires a complete project scope.',
    );
  }

  const payloadResult = validateCommandPayload(request.command, request.payload);

  if (!payloadResult.success) {
    return payloadResult;
  }

  const normalizedRequest = {
    ...request,
    payload: payloadResult.data,
  };

  const referencesResult = validateAllGeometryReferences(
    normalizedRequest.payload,
    normalizedRequest,
    {
      allowOlderModelVersion: request.command === C.RELEASE_GEOMETRY,
    },
  );

  if (!referencesResult.success) {
    return referencesResult;
  }

  if (request.command === C.REGENERATE_FEATURE_GRAPH) {
    const graphResult = validateFeatureGraphScope(normalizedRequest.payload, request.scope);

    if (!graphResult.success) {
      return graphResult;
    }
  }

  return validationSuccess(normalizedRequest);
}

/* =========================================================
   38. RESPONSE VALIDATION
========================================================= */

export function validateCommandResult(command, result) {
  const schema = getCommandResultSchema(command);

  if (!schema) {
    return validationFailure(E.INVALID_COMMAND, 'Unknown CAD result command.');
  }

  return parseSchema(schema, result, E.INVALID_RESPONSE);
}

export function validateKernelResponse(message) {
  const safe = validateEnvelopeSafety(message);

  if (!safe.success) {
    return safe;
  }

  const parsed = parseSchema(responseEnvelopeSchema, message, E.INVALID_RESPONSE);

  if (!parsed.success) {
    return parsed;
  }

  const response = parsed.data;

  if (response.status !== 'success') {
    return validationSuccess(response);
  }

  const result = validateCommandResult(response.command, response.result);

  if (!result.success) {
    return result;
  }

  const normalizedResponse = {
    ...response,
    result: result.data,
  };

  const referenceResult = validateAllGeometryReferences(
    normalizedResponse.result,
    normalizedResponse,
  );

  if (!referenceResult.success) {
    return referenceResult;
  }

  if (
    response.command === C.REGENERATE_FEATURE_GRAPH &&
    normalizedResponse.result.modelVersion !== response.scope.modelVersion
  ) {
    return validationFailure(E.STALE_MODEL_VERSION, 'Regeneration result version mismatch.');
  }

  return validationSuccess(normalizedResponse);
}

/* =========================================================
   39. PROGRESS AND EVENT VALIDATION
========================================================= */

export function validateKernelProgress(message) {
  const safe = validateEnvelopeSafety(message);

  if (!safe.success) {
    return safe;
  }

  return parseSchema(progressEnvelopeSchema, message, E.INVALID_MESSAGE);
}

export function validateKernelCancellation(message) {
  const safe = validateEnvelopeSafety(message);

  if (!safe.success) {
    return safe;
  }

  return parseSchema(cancellationEnvelopeSchema, message, E.INVALID_MESSAGE);
}

export function validateKernelEvent(message) {
  const safe = validateEnvelopeSafety(message);

  if (!safe.success) {
    return safe;
  }

  const parsed = parseSchema(kernelEventEnvelopeSchema, message, E.INVALID_MESSAGE);

  if (!parsed.success) {
    return parsed;
  }

  const schema = KERNEL_EVENT_PAYLOAD_SCHEMAS[parsed.data.event];

  const payload = parseSchema(schema, parsed.data.payload, E.INVALID_PARAMETERS);

  if (!payload.success) {
    return payload;
  }

  return validationSuccess({
    ...parsed.data,
    payload: payload.data,
  });
}

export function validateKernelMessage(message) {
  const safe = validateEnvelopeSafety(message);

  if (!safe.success) {
    return safe;
  }

  switch (message.messageType) {
    case KERNEL_MESSAGE_TYPES.REQUEST:
      return validateKernelRequest(message);

    case KERNEL_MESSAGE_TYPES.RESPONSE:
      return validateKernelResponse(message);

    case KERNEL_MESSAGE_TYPES.PROGRESS:
      return validateKernelProgress(message);

    case KERNEL_MESSAGE_TYPES.CANCEL:
      return validateKernelCancellation(message);

    case KERNEL_MESSAGE_TYPES.EVENT:
      return validateKernelEvent(message);

    default:
      return validationFailure(E.INVALID_MESSAGE, 'Unsupported protocol message type.');
  }
}

export function assertValidKernelMessage(message) {
  const result = validateKernelMessage(message);

  if (!result.success) {
    throw new KernelProtocolError(result.error.code, result.error.message, result.error);
  }

  return result.data;
}

/* =========================================================
   40. REQUEST IDENTIFIER GENERATION
========================================================= */

export function createRequestId(prefix = 'cad', { cryptoProvider = globalThis.crypto } = {}) {
  identifierSchema.parse(prefix);

  if (typeof cryptoProvider?.randomUUID === 'function') {
    return identifierSchema.parse(`${prefix}-${cryptoProvider.randomUUID()}`);
  }

  if (typeof cryptoProvider?.getRandomValues !== 'function') {
    throw new KernelProtocolError(
      E.INTERNAL_ERROR,
      'Secure request identifier generation is unavailable.',
    );
  }

  const bytes = new Uint8Array(16);

  cryptoProvider.getRandomValues(bytes);

  const suffix = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

  return identifierSchema.parse(`${prefix}-${suffix}`);
}

/* =========================================================
   41. MESSAGE FACTORIES
========================================================= */

export function createKernelRequest({
  command,
  payload = {},
  scope = createGlobalScope(),
  workerGeneration = 0,
  requestId = createRequestId(),
  timestamp = Date.now(),
}) {
  return assertValidKernelMessage({
    protocolVersion: KERNEL_PROTOCOL_VERSION,

    messageType: KERNEL_MESSAGE_TYPES.REQUEST,

    requestId,
    workerGeneration,
    scope,
    timestamp,
    command,
    payload,
  });
}

function createResponseBase(request, durationMs, timestamp) {
  const parsed = validateKernelRequest(request);

  if (!parsed.success) {
    throw new KernelProtocolError(parsed.error.code, parsed.error.message, parsed.error);
  }

  return {
    protocolVersion: KERNEL_PROTOCOL_VERSION,

    messageType: KERNEL_MESSAGE_TYPES.RESPONSE,

    requestId: request.requestId,

    workerGeneration: request.workerGeneration,

    scope: request.scope,

    timestamp,

    command: request.command,

    durationMs,
  };
}

/**
 * This factory only validates an actual supplied result.
 * It does not execute or verify native geometry.
 */

export function createKernelSuccessResponse(
  request,
  result,
  { durationMs = 0, timestamp = Date.now() } = {},
) {
  return assertValidKernelMessage({
    ...createResponseBase(request, durationMs, timestamp),

    status: KERNEL_RESPONSE_STATUS.SUCCESS,

    result,
  });
}

export function createKernelErrorResponse(
  request,
  error,
  { durationMs = 0, timestamp = Date.now() } = {},
) {
  return assertValidKernelMessage({
    ...createResponseBase(request, durationMs, timestamp),

    status: KERNEL_RESPONSE_STATUS.ERROR,

    error: createKernelError(error),
  });
}

export function createKernelCancelledResponse(
  request,
  { durationMs = 0, timestamp = Date.now() } = {},
) {
  return assertValidKernelMessage({
    ...createResponseBase(request, durationMs, timestamp),

    status: KERNEL_RESPONSE_STATUS.CANCELLED,

    error: createKernelError(
      new KernelProtocolError(E.OPERATION_CANCELLED, 'CAD request was cancelled.', {
        recoverable: true,
        retryable: false,
      }),
    ),
  });
}

export function createKernelProgress(
  request,
  { stage, progress = null, message = null, timestamp = Date.now() },
) {
  return assertValidKernelMessage({
    protocolVersion: KERNEL_PROTOCOL_VERSION,

    messageType: KERNEL_MESSAGE_TYPES.PROGRESS,

    requestId: request.requestId,

    workerGeneration: request.workerGeneration,

    scope: request.scope,

    timestamp,

    command: request.command,

    stage,

    progress,

    message: message === null ? null : sanitizeProtocolMessage(message),
  });
}

export function createKernelCancellation(
  targetRequest,
  {
    requestId = createRequestId('cancel'),

    reason = 'user-cancelled',

    timestamp = Date.now(),
  } = {},
) {
  return assertValidKernelMessage({
    protocolVersion: KERNEL_PROTOCOL_VERSION,

    messageType: KERNEL_MESSAGE_TYPES.CANCEL,

    requestId,

    targetRequestId: targetRequest.requestId,

    workerGeneration: targetRequest.workerGeneration,

    scope: targetRequest.scope,

    timestamp,

    reason,
  });
}

export function createKernelEvent({
  event,
  payload,
  scope = createGlobalScope(),
  workerGeneration = 0,
  eventId = createRequestId('event'),
  timestamp = Date.now(),
}) {
  return assertValidKernelMessage({
    protocolVersion: KERNEL_PROTOCOL_VERSION,

    messageType: KERNEL_MESSAGE_TYPES.EVENT,

    eventId,
    workerGeneration,
    scope,
    timestamp,
    event,
    payload,
  });
}

/* =========================================================
   42. STALE RESPONSE PROTECTION
========================================================= */

export function compareKernelScopes(expected, received) {
  const fields = [
    ['userId', E.USER_MISMATCH],

    ['organizationId', E.ORGANIZATION_MISMATCH],

    ['projectId', E.PROJECT_MISMATCH],

    ['revisionId', E.REVISION_MISMATCH],

    ['workspaceId', E.WORKSPACE_GENERATION_MISMATCH],

    ['sessionGeneration', E.SESSION_GENERATION_MISMATCH],

    ['workspaceGeneration', E.WORKSPACE_GENERATION_MISMATCH],

    ['modelVersion', E.STALE_MODEL_VERSION],
  ];

  for (const [field, code] of fields) {
    if (expected[field] !== received[field]) {
      return {
        matches: false,
        field,
        code,
      };
    }
  }

  return {
    matches: true,
    field: null,
    code: null,
  };
}

export function validateResponseCorrelation(
  request,
  response,
  {
    currentScope = request.scope,

    currentWorkerGeneration = request.workerGeneration,

    cancelled = false,

    requestActive = true,
  } = {},
) {
  if (!requestActive || cancelled) {
    return validationFailure(E.STALE_RESPONSE, 'Request is no longer active.');
  }

  if (response.requestId !== request.requestId) {
    return validationFailure(E.REQUEST_NOT_FOUND, 'Response request identifier mismatch.');
  }

  if (response.command !== request.command) {
    return validationFailure(E.INVALID_RESPONSE, 'Response command mismatch.');
  }

  if (
    response.workerGeneration !== request.workerGeneration ||
    response.workerGeneration !== currentWorkerGeneration
  ) {
    return validationFailure(
      E.WORKER_GENERATION_MISMATCH,
      'Response belongs to an obsolete worker.',
    );
  }

  const requestScopeResult = compareKernelScopes(request.scope, response.scope);

  if (!requestScopeResult.matches) {
    return validationFailure(requestScopeResult.code, 'Response scope does not match its request.');
  }

  const currentScopeResult = compareKernelScopes(currentScope, response.scope);

  if (!currentScopeResult.matches) {
    return validationFailure(currentScopeResult.code, 'Response belongs to an obsolete workspace.');
  }

  return validationSuccess(response);
}

export function validateResponseAgainstRequest(request, response, options = {}) {
  const parsedRequest = validateKernelRequest(request);

  if (!parsedRequest.success) {
    return parsedRequest;
  }

  const parsedResponse = validateKernelResponse(response);

  if (!parsedResponse.success) {
    return parsedResponse;
  }

  const correlation = validateResponseCorrelation(parsedRequest.data, parsedResponse.data, options);

  if (!correlation.success) {
    return correlation;
  }

  const currentRequest = parsedRequest.data;
  const currentResponse = parsedResponse.data;

  if (currentResponse.status !== 'success') {
    return validationSuccess(currentResponse);
  }

  const { payload } = currentRequest;
  const { result } = currentResponse;

  if (
    currentRequest.command === C.PING &&
    (payload.nonce !== result.nonce || payload.sentAt !== result.sentAt)
  ) {
    return validationFailure(E.INVALID_RESPONSE, 'Ping correlation mismatch.');
  }

  if (KERNEL_COMMAND_GROUPS.boolean.includes(currentRequest.command)) {
    if (result.empty && !payload.options.allowEmptyResult) {
      return validationFailure(E.INVALID_GEOMETRY, 'Unexpected empty Boolean result.');
    }

    if (result.geometry?.solidCount > 1 && !payload.options.allowMultipleSolids) {
      return validationFailure(E.INVALID_GEOMETRY, 'Unexpected multi-solid Boolean result.');
    }
  }

  if (payload.geometry && result.geometryId && payload.geometry.geometryId !== result.geometryId) {
    return validationFailure(E.INVALID_RESPONSE, 'Result geometry identifier mismatch.');
  }

  if (
    currentRequest.command === C.TESSELLATE &&
    (result.vertexCount > payload.options.maximumVertices ||
      result.triangleCount > payload.options.maximumTriangles)
  ) {
    return validationFailure(E.RESOURCE_LIMIT_EXCEEDED, 'Tessellation exceeds request limits.');
  }

  if (
    KERNEL_COMMAND_GROUPS.import.includes(currentRequest.command) ||
    KERNEL_COMMAND_GROUPS.export.includes(currentRequest.command)
  ) {
    if (result.format !== payload.format) {
      return validationFailure(E.INVALID_RESPONSE, 'Exchange format mismatch.');
    }
  }

  if (currentRequest.command === C.CANCEL && result.targetRequestId !== payload.targetRequestId) {
    return validationFailure(E.INVALID_RESPONSE, 'Cancellation target mismatch.');
  }

  return validationSuccess(currentResponse);
}

export function isStaleKernelResponse(request, response, options) {
  return !validateResponseCorrelation(request, response, options).success;
}

/* =========================================================
   43. REVISION IMMUTABILITY GUARD
========================================================= */

export function validateRevisionMutation(command, revision) {
  if (!isMutatingKernelCommand(command)) {
    return validationSuccess(revision);
  }

  if (!revision || typeof revision !== 'object') {
    return validationFailure(E.INVALID_PARAMETERS, 'Revision information is required.');
  }

  const immutableStatuses = [
    'approved',
    'production_exported',
    'archived',
    'superseded',
    'in_review',
  ];

  if (immutableStatuses.includes(revision.status) || revision.immutable === true) {
    return validationFailure(
      E.APPROVED_REVISION_IMMUTABLE,
      'This revision is immutable. Create a new draft revision.',
    );
  }

  if (revision.status !== 'draft') {
    return validationFailure(E.INVALID_PARAMETERS, 'Geometry mutations require a draft revision.');
  }

  return validationSuccess(revision);
}

/**
 * Revision checks are client-side consistency guards.
 * They do not establish backend authorization.
 */

/* =========================================================
   44. TRANSFERABLE BUFFER MANAGEMENT
========================================================= */

export function collectTransferableBuffers(
  message,
  {
    excludedBuffers = [],
    maximumBytes = L.maximumImportBytes + L.maximumExportBytes + L.maximumMeshBytes,
  } = {},
) {
  const excluded = new Set(excludedBuffers);
  const collected = new Set();
  const visited = new WeakSet();

  let totalBytes = 0;

  const pending = [message];

  while (pending.length > 0) {
    const value = pending.pop();

    if (value === null || typeof value !== 'object') {
      continue;
    }

    if (visited.has(value)) {
      continue;
    }

    visited.add(value);

    if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) {
      const buffer = value instanceof ArrayBuffer ? value : value.buffer;

      if (!(buffer instanceof ArrayBuffer) || excluded.has(buffer)) {
        throw new KernelProtocolError(
          E.INVALID_TRANSFERABLE,
          'Shared, native, or excluded buffer cannot be transferred.',
        );
      }

      if (buffer.byteLength === 0) {
        throw new KernelProtocolError(E.INVALID_TRANSFERABLE, 'Empty or detached buffer.');
      }

      if (
        ArrayBuffer.isView(value) &&
        (value.byteOffset !== 0 || value.byteLength !== buffer.byteLength)
      ) {
        throw new KernelProtocolError(
          E.INVALID_TRANSFERABLE,
          'Transfer requires an independently owned full buffer.',
        );
      }

      if (!collected.has(buffer)) {
        collected.add(buffer);

        totalBytes += buffer.byteLength;
      }

      if (totalBytes > maximumBytes) {
        throw new KernelProtocolError(
          E.RESOURCE_LIMIT_EXCEEDED,
          'Transferable buffer limit exceeded.',
        );
      }

      continue;
    }

    for (const child of Object.values(value)) {
      pending.push(child);
    }
  }

  return {
    transferables: [...collected],
    totalBytes,
    bufferCount: collected.size,
  };
}

export function copyFloat32Buffer(value) {
  return new Float32Array(float32ArraySchema.parse(value));
}

export function copyUint32Buffer(value) {
  return new Uint32Array(uint32ArraySchema.parse(value));
}

export function createOwnedMeshBuffers(buffers) {
  const parsed = meshBuffersSchema.parse(buffers);

  const owned = {
    positions: copyFloat32Buffer(parsed.positions),

    normals: copyFloat32Buffer(parsed.normals),

    indices: copyUint32Buffer(parsed.indices),
  };

  if (parsed.uvs) {
    owned.uvs = copyFloat32Buffer(parsed.uvs);
  }

  if (parsed.faceIds) {
    owned.faceIds = copyUint32Buffer(parsed.faceIds);
  }

  return owned;
}

export function prepareKernelMessageForTransfer(message, options = {}) {
  const validated = assertValidKernelMessage(message);

  const transfer = collectTransferableBuffers(validated, options);

  return {
    message: validated,

    transferables: transfer.transferables,

    totalBytes: transfer.totalBytes,

    bufferCount: transfer.bufferCount,
  };
}

export function postKernelMessage(target, message, options = {}) {
  if (typeof target?.postMessage !== 'function') {
    throw new KernelProtocolError(E.WORKER_UNAVAILABLE, 'Worker message target is unavailable.');
  }

  const prepared = prepareKernelMessageForTransfer(message, options);

  target.postMessage(prepared.message, prepared.transferables);

  return {
    requestId: prepared.message.requestId ?? null,

    transferredBytes: prepared.totalBytes,

    transferredBufferCount: prepared.bufferCount,
  };
}

/**
 * The worker must provide its WASM memory buffer in
 * excludedBuffers and copy native views before transfer.
 *
 * Generic JavaScript cannot reliably determine whether
 * every arbitrary ArrayBuffer originated from WASM.
 *
 * Ownership must also be enforced by the native adapter.
 */

/* =========================================================
   45. SAFE JSON SERIALIZATION
========================================================= */

export function serializeKernelMessage(message) {
  const validated = assertValidKernelMessage(message);

  const safe = validateSafeProtocolData(validated, { allowBinary: false });

  if (!safe.valid) {
    throw new KernelProtocolError(
      E.SERIALIZATION_FAILED,
      'Binary or unsafe protocol data cannot be serialized as JSON.',
    );
  }

  const serialized = JSON.stringify(validated);

  const byteLength = new TextEncoder().encode(serialized).byteLength;

  if (byteLength > L.maximumJsonBytes) {
    throw new KernelProtocolError(
      E.RESOURCE_LIMIT_EXCEEDED,
      'Serialized message exceeds JSON size limit.',
    );
  }

  return serialized;
}

export function deserializeKernelMessage(serialized) {
  if (typeof serialized !== 'string') {
    return validationFailure(E.DESERIALIZATION_FAILED, 'Serialized message must be a string.');
  }

  const byteLength = new TextEncoder().encode(serialized).byteLength;

  if (byteLength > L.maximumJsonBytes) {
    return validationFailure(
      E.RESOURCE_LIMIT_EXCEEDED,
      'Serialized message exceeds JSON size limit.',
    );
  }

  try {
    const parsed = JSON.parse(serialized);

    return validateKernelMessage(parsed);
  } catch {
    return validationFailure(E.DESERIALIZATION_FAILED, 'Invalid protocol JSON.');
  }
}

/* =========================================================
   46. SHA-256 CHECKSUM UTILITIES
========================================================= */

export async function calculateProtocolChecksum(
  buffer,
  { cryptoProvider = globalThis.crypto } = {},
) {
  arrayBufferSchema.parse(buffer);

  if (typeof cryptoProvider?.subtle?.digest !== 'function') {
    throw new KernelProtocolError(E.INTERNAL_ERROR, 'SHA-256 checksum support is unavailable.');
  }

  const digest = await cryptoProvider.subtle.digest('SHA-256', buffer);

  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function verifyProtocolChecksum(buffer, expectedChecksum, options) {
  const expected = sha256Schema.parse(expectedChecksum);

  const actual = await calculateProtocolChecksum(buffer, options);

  return {
    valid: actual === expected,
    expected,
    actual,
  };
}

/* =========================================================
   47. REQUEST TRACKING
========================================================= */

export function createKernelRequestTracker({
  maximumRequests = L.maximumQueueSize,
  clock = Date.now,
} = {}) {
  const pending = new Map();

  const maximum = positiveConfigInteger(maximumRequests, L.maximumQueueSize);

  function register(request) {
    const parsed = validateKernelRequest(request);

    if (!parsed.success) {
      throw new KernelProtocolError(parsed.error.code, parsed.error.message, parsed.error);
    }

    if (pending.has(request.requestId)) {
      throw new KernelProtocolError(
        E.DUPLICATE_REQUEST,
        'Request identifier is already registered.',
      );
    }

    if (pending.size >= maximum) {
      throw new KernelProtocolError(
        E.QUEUE_LIMIT_EXCEEDED,
        'Maximum pending request count exceeded.',
      );
    }

    const createdAt = clock();

    // Store correlation metadata only.
    // Do not retain large import buffers in the tracker.

    const entry = {
      requestId: request.requestId,
      command: request.command,
      scope: { ...request.scope },
      workerGeneration: request.workerGeneration,
      createdAt,
      expiresAt: createdAt + getCommandTimeout(request.command),
      cancelled: false,
    };

    pending.set(request.requestId, entry);

    return { ...entry, scope: { ...entry.scope } };
  }

  function get(requestId) {
    const entry = pending.get(requestId);

    return entry
      ? {
          ...entry,
          scope: { ...entry.scope },
        }
      : null;
  }

  function cancel(requestId) {
    const entry = pending.get(requestId);

    if (!entry) {
      return false;
    }

    entry.cancelled = true;

    return true;
  }

  function complete(requestId) {
    return pending.delete(requestId);
  }

  function removeExpired() {
    const expired = [];

    const now = clock();

    for (const [requestId, entry] of pending) {
      if (entry.expiresAt <= now) {
        expired.push({
          ...entry,
          scope: { ...entry.scope },
        });

        pending.delete(requestId);
      }
    }

    return expired;
  }

  function invalidateScope(scope) {
    const invalidated = [];

    for (const [requestId, entry] of pending) {
      const comparison = compareKernelScopes(scope, entry.scope);

      if (!comparison.matches) {
        invalidated.push(requestId);
        pending.delete(requestId);
      }
    }

    return invalidated;
  }

  function invalidateWorkerGeneration(generation) {
    const invalidated = [];

    for (const [requestId, entry] of pending) {
      if (entry.workerGeneration !== generation) {
        invalidated.push(requestId);
        pending.delete(requestId);
      }
    }

    return invalidated;
  }

  function validateResponse(response, options = {}) {
    const entry = pending.get(response.requestId);

    if (!entry) {
      return validationFailure(E.REQUEST_NOT_FOUND, 'Response has no active request.');
    }

    if (entry.expiresAt <= clock()) {
      pending.delete(entry.requestId);

      return validationFailure(E.OPERATION_TIMEOUT, 'Request deadline has expired.');
    }

    const parsed = validateKernelResponse(response);

    if (!parsed.success) {
      return parsed;
    }

    return validateResponseCorrelation(entry, parsed.data, {
      ...options,
      cancelled: entry.cancelled || options.cancelled === true,
    });
  }

  function clear() {
    const identifiers = [...pending.keys()];

    pending.clear();

    return identifiers;
  }

  return Object.freeze({
    register,
    get,
    cancel,
    complete,
    removeExpired,
    invalidateScope,
    invalidateWorkerGeneration,
    validateResponse,
    clear,

    has: (requestId) => pending.has(requestId),

    size: () => pending.size,

    maximumRequests: maximum,
  });
}

/* =========================================================
   48. UNVERIFIED CAPABILITY FACTORY
========================================================= */

export function createUnverifiedCapabilities({
  runtimeState = KERNEL_RUNTIME_STATES.UNINITIALIZED,

  wasmAvailable = false,

  crossOriginIsolated = false,
} = {}) {
  return kernelCapabilitiesSchema.parse({
    protocolVersion: KERNEL_PROTOCOL_VERSION,

    engine: KERNEL_ENGINE_NAME,

    engineVersion: null,

    occtVersion: null,

    runtimeState,

    nativeKernelInitialized: false,

    exactGeometryVerified: false,

    wasmAvailable,

    threadsAvailable: false,

    simdAvailable: false,

    crossOriginIsolated,

    capabilities: KERNEL_COMMAND_VALUES.map((command) => ({
      command,

      status: KERNEL_CAPABILITY_STATUS.UNVERIFIED,

      verified: false,

      verifiedAt: null,

      reason: 'Capability has not been verified.',
    })),
  });
}

/* =========================================================
   49. ISOLATED TESTING UTILITIES
========================================================= */

export function createProtocolTestScope(overrides = {}) {
  return createProjectScope({
    userId: 'test-user',

    organizationId: 'test-organization',

    projectId: 'test-project',

    revisionId: 'test-revision',

    workspaceId: 'test-workspace',

    sessionGeneration: 1,

    workspaceGeneration: 1,

    modelVersion: 1,

    ...overrides,
  });
}

export function createProtocolTestRequest({
  command = C.CREATE_CYLINDER,

  payload = {
    radiusMm: 9,
    heightMm: 3,
    origin: [0, 0, 0],
    axis: [0, 0, 1],
  },

  scope = createProtocolTestScope(),

  workerGeneration = 1,

  requestId = 'test-request-001',

  timestamp = 1_700_000_000_000,
} = {}) {
  return createKernelRequest({
    command,
    payload,
    scope,
    workerGeneration,
    requestId,
    timestamp,
  });
}

export function createProtocolTestClock(initialTime = 1_700_000_000_000) {
  let currentTime = timestampSchema.parse(initialTime);

  return Object.freeze({
    now() {
      return currentTime;
    },

    advance(milliseconds) {
      const duration = generationSchema.parse(milliseconds);

      currentTime = timestampSchema.parse(currentTime + duration);

      return currentTime;
    },
  });
}

export function createProtocolTestGeometryReference(
  scope = createProtocolTestScope(),
  overrides = {},
) {
  return geometryReferenceSchema.parse({
    geometryId: 'test-geometry',

    workerGeneration: 1,

    projectId: scope.projectId,

    revisionId: scope.revisionId,

    modelVersion: scope.modelVersion,

    ...overrides,
  });
}

/**
 * Test fixtures describe protocol inputs only.
 * They do not represent executed native geometry.
 */

export function createAnalyticalRingFeatureGraph(scope = createProtocolTestScope()) {
  return kernelFeatureGraphSchema.parse({
    schemaVersion: KERNEL_FEATURE_SCHEMA_VERSION,

    projectId: scope.projectId,

    revisionId: scope.revisionId,

    modelVersion: scope.modelVersion,

    units: {
      length: 'mm',
      angle: 'rad',
    },

    coordinateSystem: {
      handedness: 'right',
      upAxis: 'Z',
      sketchPlane: 'XY',
    },

    features: [
      {
        id: 'outer-cylinder',

        type: C.CREATE_CYLINDER,

        dependencies: [],

        parameters: {
          radiusMm: 10.8,
          heightMm: 3,
          origin: [0, 0, 0],
          axis: [0, 0, 1],
        },

        suppressed: false,
      },

      {
        id: 'inner-cylinder',

        type: C.CREATE_CYLINDER,

        dependencies: [],

        parameters: {
          radiusMm: 9,
          heightMm: 3,
          origin: [0, 0, 0],
          axis: [0, 0, 1],
        },

        suppressed: false,
      },

      {
        id: 'ring-shank',

        type: C.SUBTRACT,

        dependencies: ['outer-cylinder', 'inner-cylinder'],

        parameters: {
          targetFeatureId: 'outer-cylinder',
          toolFeatureId: 'inner-cylinder',
        },

        suppressed: false,
      },
    ],

    outputFeatureIds: ['ring-shank'],
  });
}

/* =========================================================
   50. PROTOCOL REGISTRY VERIFICATION
========================================================= */

export function validateProtocolRegistry() {
  const issues = [];

  const commandSet = new Set(KERNEL_COMMAND_VALUES);

  if (commandSet.size !== KERNEL_COMMAND_VALUES.length) {
    issues.push('Duplicate command identifiers.');
  }

  for (const command of KERNEL_COMMAND_VALUES) {
    if (!getCommandPayloadSchema(command)) {
      issues.push(`Missing payload schema: ${command}`);
    }

    if (!getCommandResultSchema(command)) {
      issues.push(`Missing result schema: ${command}`);
    }

    if (!getCommandMetadata(command)) {
      issues.push(`Missing command metadata: ${command}`);
    }
  }

  const groupedCommands = Object.values(KERNEL_COMMAND_GROUPS).flat();

  if (new Set(groupedCommands).size !== groupedCommands.length) {
    issues.push('Command appears in multiple categories.');
  }

  for (const command of groupedCommands) {
    if (!commandSet.has(command)) {
      issues.push(`Unknown grouped command: ${command}`);
    }
  }

  const configuration = validateProtocolConfiguration();

  issues.push(...configuration.issues);

  return {
    valid: issues.length === 0,
    issues,

    commandCount: KERNEL_COMMAND_VALUES.length,

    payloadSchemaCount: Object.keys(KERNEL_PAYLOAD_SCHEMAS).length,

    resultSchemaCount: Object.keys(KERNEL_RESULT_SCHEMAS).length,

    nativeKernelVerified: false,
  };
}

/* =========================================================
   51. CENTRALIZED PROTOCOL CONFIGURATION
========================================================= */

export const KERNEL_PROTOCOL_CONFIG = deepFreeze({
  name: KERNEL_PROTOCOL_NAME,

  version: KERNEL_PROTOCOL_VERSION,

  featureSchemaVersion: KERNEL_FEATURE_SCHEMA_VERSION,

  engine: KERNEL_ENGINE_NAME,

  compatibility: KERNEL_PROTOCOL_COMPATIBILITY,

  units: KERNEL_CANONICAL_UNITS,

  coordinateSystem: KERNEL_COORDINATE_SYSTEM,

  tolerances: KERNEL_TOLERANCES,

  limits: KERNEL_PROTOCOL_LIMITS,

  messages: KERNEL_MESSAGE_TYPES,

  responseStatus: KERNEL_RESPONSE_STATUS,

  runtimeStates: KERNEL_RUNTIME_STATES,

  capabilityStatus: KERNEL_CAPABILITY_STATUS,

  geometryTypes: KERNEL_GEOMETRY_TYPES,

  geometryAuthorities: KERNEL_GEOMETRY_AUTHORITIES,

  validationStatus: KERNEL_VALIDATION_STATUS,

  progressStages: KERNEL_PROGRESS_STAGES,

  events: KERNEL_EVENT_TYPES,

  commands: KERNEL_COMMANDS,

  commandGroups: KERNEL_COMMAND_GROUPS,

  commandMetadata: KERNEL_COMMAND_METADATA,

  errorCodes: KERNEL_ERROR_CODES,

  featureStates: KERNEL_FEATURE_STATES,

  integration: KERNEL_INTEGRATION_STATUS,

  security: {
    allowNativeHandles: false,

    allowAuthenticationTokens: false,

    allowRawWasmMemory: false,

    allowSharedArrayBuffers: false,

    allowUnverifiedProductionExport: false,

    requireProjectScope: true,

    requireRevisionScope: true,

    requireGenerationValidation: true,

    requireModelVersionValidation: true,

    frontendIsAuthorizationBoundary: false,
  },

  feasibility: {
    nativeKernelInstalled: false,

    nativeOperationsVerified: false,

    exactGeometryVerified: false,

    manufacturingCertified: false,

    status: 'pending',
  },
});

/* =========================================================
   52. DEFAULT EXPORT
========================================================= */

const kernelProtocol = Object.freeze({
  config: KERNEL_PROTOCOL_CONFIG,

  commands: KERNEL_COMMANDS,

  errors: KERNEL_ERROR_CODES,

  messages: KERNEL_MESSAGE_TYPES,

  runtimeStates: KERNEL_RUNTIME_STATES,

  payloadSchemas: KERNEL_PAYLOAD_SCHEMAS,

  resultSchemas: KERNEL_RESULT_SCHEMAS,

  createRequestId,

  createGlobalScope,

  createProjectScope,

  createRequest: createKernelRequest,

  createSuccessResponse: createKernelSuccessResponse,

  createErrorResponse: createKernelErrorResponse,

  createCancelledResponse: createKernelCancelledResponse,

  createProgress: createKernelProgress,

  createCancellation: createKernelCancellation,

  createEvent: createKernelEvent,

  validateMessage: validateKernelMessage,

  validateRequest: validateKernelRequest,

  validateResponse: validateKernelResponse,

  validateProgress: validateKernelProgress,

  validateCancellation: validateKernelCancellation,

  validateEvent: validateKernelEvent,

  validateCommandPayload,

  validateCommandResult,

  validateResponseCorrelation,

  validateResponseAgainstRequest,

  validateRevisionMutation,

  validateExistingFeatureGraph,

  validateProtocolRegistry,

  validateProtocolConfiguration,

  assertValidMessage: assertValidKernelMessage,

  assertProtocolCompatibility,

  getCommandMetadata,

  getCommandCategory,

  getCommandTimeout,

  getCommandPayloadSchema,

  getCommandResultSchema,

  isValidCommand: isValidKernelCommand,

  isMutatingCommand: isMutatingKernelCommand,

  isReadOnlyCommand: isReadOnlyKernelCommand,

  isStaleResponse: isStaleKernelResponse,

  collectTransferableBuffers,

  createOwnedMeshBuffers,

  prepareMessageForTransfer: prepareKernelMessageForTransfer,

  postMessage: postKernelMessage,

  serialize: serializeKernelMessage,

  deserialize: deserializeKernelMessage,

  calculateChecksum: calculateProtocolChecksum,

  verifyChecksum: verifyProtocolChecksum,

  createRequestTracker: createKernelRequestTracker,

  createUnverifiedCapabilities,

  resolveTessellationOptions,

  sortFeatureGraph,
});

export default kernelProtocol;

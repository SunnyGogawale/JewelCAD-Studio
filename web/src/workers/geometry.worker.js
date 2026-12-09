// web/src/workers/geometry.worker.js

import appConfig from '../config/appConfig.js';

import * as protocol from '../cad/kernel/kernelProtocol.js';
import * as capabilities from '../cad/kernel/kernelCapabilities.js';
import * as cadConstants from '../constants/cadConstants.js';
import * as units from '../constants/units.js';

/**
 * JewelCAD Studio — Geometry Worker
 *
 * Phase 1 implementation constraints:
 *
 * 1. Three.js meshes are never authoritative CAD geometry.
 * 2. Native OpenCascade objects remain inside the worker.
 * 3. Canonical geometry uses millimeters and radians.
 * 4. The coordinate system is right-handed and Z-up.
 * 5. Native operations require verified bindings.
 * 6. Unsupported operations return structured errors.
 * 7. Native geometry success is never simulated.
 * 8. Production manufacturing validation is not implemented.
 * 9. OpenCascade.js distribution and bindings remain unselected.
 * 10. Exact protocol schema compatibility requires local testing.
 */

export const GEOMETRY_WORKER_VERSION = '1.0.0';

export const GEOMETRY_WORKER_STATUS = Object.freeze({
  IDLE: 'idle',
  INITIALIZING: 'initializing',
  READY: 'ready',
  BUSY: 'busy',
  FAILED: 'failed',
  DISPOSING: 'disposing',
  DISPOSED: 'disposed',
});

export const GEOMETRY_WORKER_ERROR_CODES = Object.freeze({
  INVALID_REQUEST: 'INVALID_REQUEST',
  INVALID_RESPONSE: 'INVALID_RESPONSE',
  INVALID_PAYLOAD: 'INVALID_PAYLOAD',
  INVALID_CONFIGURATION: 'INVALID_CONFIGURATION',
  INVALID_SCOPE: 'INVALID_SCOPE',
  INVALID_GEOMETRY: 'INVALID_GEOMETRY',
  INVALID_DIMENSION: 'INVALID_DIMENSION',
  INVALID_TRANSFERABLE: 'INVALID_TRANSFERABLE',

  PROTOCOL_UNAVAILABLE: 'PROTOCOL_UNAVAILABLE',
  PROTOCOL_MISMATCH: 'PROTOCOL_MISMATCH',

  WORKER_NOT_READY: 'WORKER_NOT_READY',
  WORKER_DISPOSED: 'WORKER_DISPOSED',
  WORKER_BUSY: 'WORKER_BUSY',
  WORKER_FAILED: 'WORKER_FAILED',

  INITIALIZATION_FAILED: 'INITIALIZATION_FAILED',
  INITIALIZATION_TIMEOUT: 'INITIALIZATION_TIMEOUT',

  WASM_DISABLED: 'WASM_DISABLED',
  WASM_UNAVAILABLE: 'WASM_UNAVAILABLE',
  WASM_LOAD_FAILED: 'WASM_LOAD_FAILED',
  WASM_BINDINGS_UNAVAILABLE: 'WASM_BINDINGS_UNAVAILABLE',

  NATIVE_KERNEL_UNAVAILABLE: 'NATIVE_KERNEL_UNAVAILABLE',
  CAPABILITY_UNAVAILABLE: 'CAPABILITY_UNAVAILABLE',
  UNSUPPORTED_COMMAND: 'UNSUPPORTED_COMMAND',
  NATIVE_OPERATION_FAILED: 'NATIVE_OPERATION_FAILED',

  STALE_WORKER_GENERATION: 'STALE_WORKER_GENERATION',
  STALE_WORKSPACE: 'STALE_WORKSPACE',
  STALE_MODEL_VERSION: 'STALE_MODEL_VERSION',

  DUPLICATE_REQUEST: 'DUPLICATE_REQUEST',
  QUEUE_FULL: 'QUEUE_FULL',
  REQUEST_CANCELLED: 'REQUEST_CANCELLED',
  REQUEST_TIMEOUT: 'REQUEST_TIMEOUT',

  OBJECT_NOT_FOUND: 'OBJECT_NOT_FOUND',
  DUPLICATE_OBJECT: 'DUPLICATE_OBJECT',
  OBJECT_LIMIT_EXCEEDED: 'OBJECT_LIMIT_EXCEEDED',

  MEMORY_LIMIT_EXCEEDED: 'MEMORY_LIMIT_EXCEEDED',
  TESSELLATION_LIMIT_EXCEEDED: 'TESSELLATION_LIMIT_EXCEEDED',

  TRANSACTION_FAILED: 'TRANSACTION_FAILED',
  NATIVE_DISPOSAL_FAILED: 'NATIVE_DISPOSAL_FAILED',

  SERIALIZATION_FAILED: 'SERIALIZATION_FAILED',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
});

const STATUS = GEOMETRY_WORKER_STATUS;
const ERROR = GEOMETRY_WORKER_ERROR_CODES;

const workerConfig = appConfig.worker ?? {};
const kernelConfig = appConfig.kernel ?? {};
const wasmConfig = appConfig.wasm ?? {};
const workspaceConfig = appConfig.workspace ?? {};
const toleranceConfig = appConfig.tolerances ?? {};
const tessellationConfig = appConfig.tessellation ?? {};

export const GEOMETRY_WORKER_CONFIG = Object.freeze({
  protocolVersion: kernelConfig.protocolVersion ?? workerConfig.protocolVersion ?? 1,

  workerEnabled: workerConfig.enabled ?? true,
  kernelEnabled: kernelConfig.enabled ?? false,
  wasmEnabled: wasmConfig.enabled ?? false,

  initializationTimeoutMs: workerConfig.timeout?.initializationMs ?? 60_000,

  operationTimeoutMs: workerConfig.timeout?.operationMs ?? 30_000,

  exportTimeoutMs: workerConfig.timeout?.exportMs ?? 120_000,

  maximumQueueSize: workerConfig.queue?.maximumSize ?? 20,

  maximumConcurrentOperations: 1,

  maximumObjects: workspaceConfig.limits?.maximumObjects ?? 1_000,

  maximumFeatures: workspaceConfig.limits?.maximumFeatures ?? 5_000,

  maximumVertices: tessellationConfig.maximumVertices ?? 1_000_000,

  maximumTriangles: tessellationConfig.maximumTriangles ?? 2_000_000,

  minimumFeatureSizeMm: toleranceConfig.minimumFeatureSizeMm ?? 0.01,

  maximumModelDimensionMm: toleranceConfig.maximumModelDimensionMm ?? 1_000,

  geometryToleranceMm: toleranceConfig.geometryMm ?? 0.0001,

  linearToleranceMm: toleranceConfig.linearMm ?? 0.001,

  angularToleranceRad: toleranceConfig.angularRad ?? 0.0001,

  maximumWasmMemoryBytes: wasmConfig.memory?.maximumBytes ?? 1_024 * 1_024 * 1_024,

  maximumTransferBytes: 128 * 1_024 * 1_024,

  maximumRequestHistory: 10_000,

  maximumPayloadDepth: 64,

  transferBuffers: workerConfig.transferBuffers ?? true,

  cancellationEnabled: workerConfig.cancellation?.enabled ?? true,

  diagnosticsEnabled: workerConfig.diagnostics ?? true,

  wasmLoaderUrl: wasmConfig.loaderURL ?? '/wasm/opencascade.js',

  wasmBinaryUrl: wasmConfig.wasmURL ?? '/wasm/opencascade.wasm',

  allowMultithreading: wasmConfig.threads?.enabled ?? false,

  lengthUnit: units.CANONICAL_UNITS?.LENGTH ?? 'mm',

  angleUnit: units.CANONICAL_UNITS?.ANGLE ?? 'rad',

  upAxis: 'Z',

  sketchPlane: 'XY',

  handedness: 'right',

  geometryAuthority: 'brep',

  renderingGeometry: 'triangle-mesh',

  manufacturingCertified: false,
});

const REQUEST_SCHEMA_NAMES = [
  'kernelRequestSchema',
  'requestEnvelopeSchema',
  'kernelRequestEnvelopeSchema',
  'commandRequestSchema',
  'requestMessageSchema',
];

const RESPONSE_SCHEMA_NAMES = [
  'kernelResponseSchema',
  'responseEnvelopeSchema',
  'kernelResponseEnvelopeSchema',
  'responseMessageSchema',
];

const PROGRESS_SCHEMA_NAMES = [
  'kernelProgressSchema',
  'progressEnvelopeSchema',
  'kernelProgressEnvelopeSchema',
  'progressMessageSchema',
];

const CANCELLATION_SCHEMA_NAMES = [
  'kernelCancellationSchema',
  'cancellationEnvelopeSchema',
  'cancelRequestSchema',
  'cancellationMessageSchema',
];

const INITIALIZATION_COMMAND_NAMES = [
  'INITIALIZE',
  'INITIALIZE_KERNEL',
  'INIT',
  'KERNEL_INITIALIZE',
];

const MAX_IDENTIFIER_LENGTH = 150;

const FORBIDDEN_PAYLOAD_KEYS = new Set([
  '__proto__',
  'prototype',
  'constructor',
  'kernelHandle',
  'wasmPointer',
  'wasmMemory',
  'nativeHandle',
  'nativePointer',
]);

/* =========================================================
 * General utilities
 * ======================================================= */

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isPlainObject(value) {
  if (!isObject(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function timestamp() {
  return new Date().toISOString();
}

export class GeometryWorkerError extends Error {
  constructor(code, message, options = {}) {
    super(message, {
      cause: options.cause,
    });

    this.name = 'GeometryWorkerError';
    this.code = code ?? ERROR.INTERNAL_ERROR;

    this.recoverable = options.recoverable ?? false;

    this.modelStatePreserved = options.modelStatePreserved ?? false;

    this.timestamp = timestamp();
  }

  toJSON() {
    return {
      code: this.code,
      message: this.message,
      recoverable: this.recoverable,
    };
  }
}

function monotonicTime() {
  return globalThis.performance?.now?.() ?? Date.now();
}

function normalizeType(value) {
  return typeof value === 'string' ? value.toLowerCase().replaceAll('-', '_') : '';
}

function cloneValue(value) {
  return globalThis.structuredClone(value);
}

function assertIdentifier(value, field) {
  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value.length > MAX_IDENTIFIER_LENGTH ||
    !/^[A-Za-z0-9._:-]+$/.test(value)
  ) {
    throw new GeometryWorkerError(ERROR.INVALID_PAYLOAD, `Invalid ${field}.`);
  }

  return value;
}

function nullableIdentifier(value, field) {
  return value === null || value === undefined ? null : assertIdentifier(value, field);
}

function assertCounter(value, field) {
  if (!isNonNegativeInteger(value)) {
    throw new GeometryWorkerError(
      ERROR.INVALID_SCOPE,
      `${field} must be a non-negative safe integer.`,
    );
  }

  return value;
}

function nextCounter(value, field) {
  return assertCounter(value + 1, field);
}

function assertFiniteNumber(value, field) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new GeometryWorkerError(ERROR.INVALID_PAYLOAD, `${field} must be a finite number.`);
  }

  return value;
}

export function validateDimension(value, field, config = GEOMETRY_WORKER_CONFIG) {
  assertFiniteNumber(value, field);

  if (value < config.minimumFeatureSizeMm || value > config.maximumModelDimensionMm) {
    throw new GeometryWorkerError(
      ERROR.INVALID_DIMENSION,
      `${field} is outside the configured geometry limits.`,
    );
  }

  return value;
}

export function validatePoint3D(point, config = GEOMETRY_WORKER_CONFIG) {
  const coordinates = Array.isArray(point) ? point : [point?.x, point?.y, point?.z];

  if (coordinates.length !== 3) {
    throw new GeometryWorkerError(
      ERROR.INVALID_PAYLOAD,
      'A point requires exactly three coordinates.',
    );
  }

  const values = coordinates.map((value, index) => {
    assertFiniteNumber(value, `coordinate[${index}]`);

    if (Math.abs(value) > config.maximumModelDimensionMm) {
      throw new GeometryWorkerError(
        ERROR.INVALID_DIMENSION,
        'Point exceeds the configured modelling range.',
      );
    }

    return value;
  });

  return Object.freeze({
    x: values[0],
    y: values[1],
    z: values[2],
  });
}

export function validateAngle(value) {
  return assertFiniteNumber(value, 'angleRad');
}

function normalizeConfiguration(overrides = {}) {
  const config = {
    ...GEOMETRY_WORKER_CONFIG,
    ...overrides,
  };

  const integerFields = [
    'protocolVersion',
    'initializationTimeoutMs',
    'operationTimeoutMs',
    'exportTimeoutMs',
    'maximumQueueSize',
    'maximumObjects',
    'maximumFeatures',
    'maximumVertices',
    'maximumTriangles',
    'maximumWasmMemoryBytes',
    'maximumTransferBytes',
    'maximumRequestHistory',
    'maximumPayloadDepth',
  ];

  for (const field of integerFields) {
    if (!isPositiveInteger(config[field])) {
      throw new GeometryWorkerError(
        ERROR.INVALID_CONFIGURATION,
        `Invalid configuration field: ${field}.`,
      );
    }
  }

  const positiveFields = [
    'minimumFeatureSizeMm',
    'maximumModelDimensionMm',
    'geometryToleranceMm',
    'linearToleranceMm',
    'angularToleranceRad',
  ];

  for (const field of positiveFields) {
    if (!Number.isFinite(config[field]) || config[field] <= 0) {
      throw new GeometryWorkerError(
        ERROR.INVALID_CONFIGURATION,
        `Invalid numerical configuration: ${field}.`,
      );
    }
  }

  if (config.minimumFeatureSizeMm > config.maximumModelDimensionMm) {
    throw new GeometryWorkerError(
      ERROR.INVALID_CONFIGURATION,
      'Minimum feature size exceeds maximum model size.',
    );
  }

  if (config.maximumConcurrentOperations !== 1) {
    throw new GeometryWorkerError(
      ERROR.INVALID_CONFIGURATION,
      'Native geometry execution must be sequential.',
    );
  }

  if (
    config.lengthUnit !== 'mm' ||
    config.angleUnit !== 'rad' ||
    config.upAxis !== 'Z' ||
    config.sketchPlane !== 'XY'
  ) {
    throw new GeometryWorkerError(
      ERROR.INVALID_CONFIGURATION,
      'Canonical CAD coordinate conventions do not match.',
    );
  }

  return Object.freeze(config);
}

/* =========================================================
 * Structured errors
 * ======================================================= */

export function normalizeGeometryWorkerError(error, fallbackCode = ERROR.INTERNAL_ERROR) {
  if (error instanceof GeometryWorkerError) {
    return error;
  }

  // Do not expose native stacks, file contents,
  // credentials or raw WASM exceptions to the UI.
  return new GeometryWorkerError(
    fallbackCode,
    'The geometry worker could not complete the operation.',
    {
      cause: error,
    },
  );
}

/* =========================================================
 * Protocol integration
 * ======================================================= */

function findSchema(source, names) {
  for (const name of names) {
    const schema = source[name];

    if (typeof schema?.safeParse === 'function') {
      return schema;
    }
  }

  return null;
}

function findCommand(registry, names) {
  const visited = new WeakSet();

  function search(value) {
    if (!isObject(value) || visited.has(value)) {
      return null;
    }

    visited.add(value);

    for (const name of names) {
      if (typeof value[name] === 'string') {
        return value[name];
      }
    }

    for (const child of Object.values(value)) {
      const result = search(child);

      if (result) {
        return result;
      }
    }

    return null;
  }

  return search(registry);
}

function parseSchema(schema, input, errorCode) {
  if (!schema) {
    throw new GeometryWorkerError(
      ERROR.PROTOCOL_UNAVAILABLE,
      'The required CAD protocol schema is unavailable.',
    );
  }

  const result = schema.safeParse(input);

  if (!result.success) {
    throw new GeometryWorkerError(errorCode, 'CAD message schema validation failed.');
  }

  return result.data;
}

export function normalizeWorkspaceScope(scope) {
  if (!isObject(scope)) {
    throw new GeometryWorkerError(ERROR.INVALID_SCOPE, 'Workspace scope is required.');
  }

  return Object.freeze({
    projectId: nullableIdentifier(scope.projectId, 'projectId'),

    revisionId: nullableIdentifier(scope.revisionId, 'revisionId'),

    workspaceId: nullableIdentifier(scope.workspaceId, 'workspaceId'),

    workspaceGeneration: assertCounter(scope.workspaceGeneration, 'workspaceGeneration'),

    modelVersion: assertCounter(scope.modelVersion, 'modelVersion'),
  });
}

function workspaceMatches(first, second) {
  return (
    first.projectId === second.projectId &&
    first.revisionId === second.revisionId &&
    first.workspaceId === second.workspaceId &&
    first.workspaceGeneration === second.workspaceGeneration
  );
}

export function createWorkerProtocolAdapter({
  source = protocol,
  schemas = {},
  responseBuilder,
  progressBuilder,
  initializationCommand,
} = {}) {
  const commands =
    source.KERNEL_COMMANDS ??
    source.CAD_COMMANDS ??
    source.KERNEL_COMMAND_TYPES ??
    source.COMMAND_TYPES ??
    {};

  const requestSchema = schemas.request ?? findSchema(source, REQUEST_SCHEMA_NAMES);

  const responseSchema = schemas.response ?? findSchema(source, RESPONSE_SCHEMA_NAMES);

  const progressSchema = schemas.progress ?? findSchema(source, PROGRESS_SCHEMA_NAMES);

  const cancellationSchema = schemas.cancellation ?? findSchema(source, CANCELLATION_SCHEMA_NAMES);

  const initializeCommand =
    initializationCommand ?? findCommand(commands, INITIALIZATION_COMMAND_NAMES);

  function assertAvailable() {
    if (!requestSchema || !responseSchema || !initializeCommand) {
      throw new GeometryWorkerError(
        ERROR.PROTOCOL_UNAVAILABLE,
        'The worker requires compatible request and response schemas.',
      );
    }
  }

  function parseIncoming(rawMessage) {
    assertAvailable();

    const type = normalizeType(rawMessage?.type ?? rawMessage?.messageType);

    if (type === 'cancel' || type === 'cancellation' || type === 'cancel_request') {
      return {
        kind: 'cancel',

        data: parseSchema(cancellationSchema, rawMessage, ERROR.INVALID_REQUEST),
      };
    }

    return {
      kind: 'request',

      data: parseSchema(requestSchema, rawMessage, ERROR.INVALID_REQUEST),
    };
  }

  function createResponse({
    request,
    status,
    payload = null,
    error = null,
    resultModelVersion,
    modelStatePreserved = true,
  }) {
    const envelope = responseBuilder
      ? responseBuilder({
          request,
          status,
          payload,
          error,
          resultModelVersion,
          modelStatePreserved,
        })
      : {
          type: 'response',

          protocolVersion: request.protocolVersion,

          requestId: request.requestId,
          command: request.command,

          workerGeneration: request.workerGeneration,

          scope: request.scope,

          status,

          success: status === 'success',

          payload,

          error,

          modelStatePreserved,

          ...(resultModelVersion !== undefined ? { resultModelVersion } : {}),

          timestamp: timestamp(),
        };

    return parseSchema(responseSchema, envelope, ERROR.INVALID_RESPONSE);
  }

  function createProgress(request, progress) {
    if (!progressSchema) {
      return null;
    }

    const envelope = progressBuilder
      ? progressBuilder(request, progress)
      : {
          type: 'progress',

          protocolVersion: request.protocolVersion,

          requestId: request.requestId,
          command: request.command,

          workerGeneration: request.workerGeneration,

          scope: request.scope,

          payload: progress,

          timestamp: timestamp(),
        };

    return parseSchema(progressSchema, envelope, ERROR.INVALID_RESPONSE);
  }

  return Object.freeze({
    commands,
    initializeCommand,
    assertAvailable,
    parseIncoming,
    createResponse,
    createProgress,
  });
}

/* =========================================================
 * Payload safety
 * ======================================================= */

export function validateSerializablePayload(
  value,
  {
    maximumDepth = GEOMETRY_WORKER_CONFIG.maximumPayloadDepth,

    maximumBytes = GEOMETRY_WORKER_CONFIG.maximumTransferBytes,
  } = {},
) {
  const activeObjects = new WeakSet();
  const countedBuffers = new Set();

  let totalBytes = 0;

  function countBytes(bytes) {
    totalBytes += bytes;

    if (totalBytes > maximumBytes) {
      throw new GeometryWorkerError(
        ERROR.MEMORY_LIMIT_EXCEEDED,
        'The CAD payload exceeds its memory budget.',
      );
    }
  }

  function visit(item, depth) {
    if (depth > maximumDepth) {
      throw new GeometryWorkerError(
        ERROR.INVALID_PAYLOAD,
        'The CAD payload exceeds the nesting limit.',
      );
    }

    if (item === null || item === undefined) {
      countBytes(8);
      return;
    }

    if (typeof item === 'number') {
      assertFiniteNumber(item, 'payload number');
      countBytes(8);
      return;
    }

    if (typeof item === 'string') {
      countBytes(item.length * 2);
      return;
    }

    if (typeof item === 'boolean') {
      countBytes(4);
      return;
    }

    if (typeof item !== 'object') {
      throw new GeometryWorkerError(ERROR.INVALID_PAYLOAD, 'Unsupported CAD payload value.');
    }

    if (
      typeof SharedArrayBuffer !== 'undefined' &&
      (item instanceof SharedArrayBuffer ||
        (ArrayBuffer.isView(item) && item.buffer instanceof SharedArrayBuffer))
    ) {
      throw new GeometryWorkerError(
        ERROR.INVALID_TRANSFERABLE,
        'Shared memory is not accepted in Phase 1.',
      );
    }

    if (item instanceof ArrayBuffer || ArrayBuffer.isView(item)) {
      const buffer = item instanceof ArrayBuffer ? item : item.buffer;

      try {
        new Uint8Array(buffer);
      } catch {
        throw new GeometryWorkerError(
          ERROR.INVALID_TRANSFERABLE,
          'A CAD payload contains a detached buffer.',
        );
      }

      if (!countedBuffers.has(buffer)) {
        countedBuffers.add(buffer);
        countBytes(buffer.byteLength);
      }

      return;
    }

    if (activeObjects.has(item)) {
      throw new GeometryWorkerError(
        ERROR.INVALID_PAYLOAD,
        'Circular CAD payload references are unsupported.',
      );
    }

    activeObjects.add(item);

    try {
      if (Array.isArray(item)) {
        countBytes(item.length * 8);

        for (const child of item) {
          visit(child, depth + 1);
        }

        return;
      }

      if (!isPlainObject(item)) {
        throw new GeometryWorkerError(
          ERROR.INVALID_PAYLOAD,
          'Only plain data objects may cross the worker boundary.',
        );
      }

      for (const [key, child] of Object.entries(item)) {
        if (FORBIDDEN_PAYLOAD_KEYS.has(key)) {
          throw new GeometryWorkerError(
            ERROR.INVALID_PAYLOAD,
            `Forbidden CAD payload field: ${key}.`,
          );
        }

        countBytes(key.length * 2);
        visit(child, depth + 1);
      }
    } finally {
      activeObjects.delete(item);
    }
  }

  visit(value, 0);

  return {
    valid: true,
    estimatedBytes: totalBytes,
  };
}

/* =========================================================
 * Transferable geometry buffers
 * ======================================================= */

export function collectWorkerTransferables(value) {
  const buffers = new Set();
  const visited = new WeakSet();

  function visit(item) {
    if (item === null || typeof item !== 'object' || visited.has(item)) {
      return;
    }

    visited.add(item);

    if (item instanceof ArrayBuffer) {
      buffers.add(item);
      return;
    }

    if (ArrayBuffer.isView(item)) {
      if (item.buffer instanceof ArrayBuffer) {
        buffers.add(item.buffer);
      }

      return;
    }

    for (const child of Object.values(item)) {
      visit(child);
    }
  }

  visit(value);

  return [...buffers];
}

export function createOwnedGeometryBuffers(mesh, config = GEOMETRY_WORKER_CONFIG) {
  if (!isObject(mesh)) {
    throw new GeometryWorkerError(ERROR.INVALID_GEOMETRY, 'Tessellation output is missing.');
  }

  if (!Array.isArray(mesh.positions) && !ArrayBuffer.isView(mesh.positions)) {
    throw new GeometryWorkerError(ERROR.INVALID_GEOMETRY, 'Mesh positions are required.');
  }

  if (!Array.isArray(mesh.indices) && !ArrayBuffer.isView(mesh.indices)) {
    throw new GeometryWorkerError(ERROR.INVALID_GEOMETRY, 'Mesh indices are required.');
  }

  const vertexCount = mesh.positions.length / 3;
  const triangleCount = mesh.indices.length / 3;

  if (!isPositiveInteger(vertexCount) || !isPositiveInteger(triangleCount)) {
    throw new GeometryWorkerError(ERROR.INVALID_GEOMETRY, 'Invalid triangle mesh dimensions.');
  }

  if (vertexCount > config.maximumVertices || triangleCount > config.maximumTriangles) {
    throw new GeometryWorkerError(
      ERROR.TESSELLATION_LIMIT_EXCEEDED,
      'The generated mesh exceeds tessellation limits.',
    );
  }

  for (const value of mesh.positions) {
    if (!Number.isFinite(value) || Math.abs(value) > config.maximumModelDimensionMm) {
      throw new GeometryWorkerError(
        ERROR.INVALID_GEOMETRY,
        'The mesh contains invalid coordinates.',
      );
    }
  }

  for (const index of mesh.indices) {
    if (!isNonNegativeInteger(index) || index >= vertexCount) {
      throw new GeometryWorkerError(
        ERROR.INVALID_GEOMETRY,
        'The mesh contains invalid triangle indices.',
      );
    }
  }

  // Always copy native views into independent buffers.
  // Never transfer an Emscripten WASM heap buffer.
  const positions = new Float32Array(mesh.positions);

  const indices = new Uint32Array(mesh.indices);

  let normals = null;

  if (mesh.normals !== undefined && mesh.normals !== null) {
    if (mesh.normals.length !== positions.length) {
      throw new GeometryWorkerError(
        ERROR.INVALID_GEOMETRY,
        'Mesh normals do not match vertex positions.',
      );
    }

    for (const value of mesh.normals) {
      assertFiniteNumber(value, 'mesh normal');
    }

    normals = new Float32Array(mesh.normals);
  }

  const totalBytes = positions.byteLength + indices.byteLength + (normals?.byteLength ?? 0);

  if (totalBytes > config.maximumTransferBytes) {
    throw new GeometryWorkerError(
      ERROR.MEMORY_LIMIT_EXCEEDED,
      'Tessellation exceeds the transfer budget.',
    );
  }

  return {
    positions,
    indices,
    normals,
    vertexCount,
    triangleCount,
    totalBytes,
    geometryType: 'triangle-mesh',
    authoritative: false,
    unit: 'mm',
    upAxis: 'Z',
  };
}

/* =========================================================
 * Native object ownership
 * ======================================================= */

export function disposeNativeObject(object) {
  if (!object) {
    return;
  }

  if (typeof object.delete !== 'function') {
    throw new GeometryWorkerError(
      ERROR.NATIVE_DISPOSAL_FAILED,
      'The native object has no verified disposal method.',
    );
  }

  if (typeof object.isDeleted === 'function' && object.isDeleted()) {
    return;
  }

  object.delete();
}

export class NativeResourceScope {
  constructor() {
    this.resources = new Set();
    this.disposed = false;
  }

  own(resource) {
    if (this.disposed) {
      throw new GeometryWorkerError(
        ERROR.NATIVE_DISPOSAL_FAILED,
        'The native resource scope is closed.',
      );
    }

    if (!resource || typeof resource.delete !== 'function') {
      throw new GeometryWorkerError(ERROR.WASM_BINDINGS_UNAVAILABLE, 'Invalid native resource.');
    }

    this.resources.add(resource);

    return resource;
  }

  release(resource) {
    if (!this.resources.delete(resource)) {
      throw new GeometryWorkerError(
        ERROR.INVALID_GEOMETRY,
        'The native resource is not owned by this scope.',
      );
    }

    return resource;
  }

  get size() {
    return this.resources.size;
  }

  dispose() {
    if (this.disposed) {
      return;
    }

    this.disposed = true;

    const resources = [...this.resources].reverse();

    this.resources.clear();

    let failure = null;

    for (const resource of resources) {
      try {
        disposeNativeObject(resource);
      } catch (error) {
        failure ??= error;
      }
    }

    if (failure) {
      throw new GeometryWorkerError(
        ERROR.NATIVE_DISPOSAL_FAILED,
        'One or more native resources could not be disposed.',
        {
          cause: failure,
        },
      );
    }
  }
}

/* =========================================================
 * Exact B-rep object registry
 * ======================================================= */

export class NativeGeometryRegistry {
  constructor({ maximumObjects = GEOMETRY_WORKER_CONFIG.maximumObjects } = {}) {
    this.maximumObjects = maximumObjects;
    this.objects = new Map();
  }

  has(objectId) {
    return this.objects.has(objectId);
  }

  get size() {
    return this.objects.size;
  }

  get(objectId) {
    const entry = this.objects.get(objectId);

    if (!entry) {
      throw new GeometryWorkerError(
        ERROR.OBJECT_NOT_FOUND,
        'The requested native geometry object does not exist.',
      );
    }

    return entry;
  }

  add(objectId, shape, metadata = {}) {
    assertIdentifier(objectId, 'objectId');

    if (this.objects.has(objectId)) {
      throw new GeometryWorkerError(
        ERROR.DUPLICATE_OBJECT,
        'A geometry object with this identifier already exists.',
      );
    }

    if (this.objects.size >= this.maximumObjects) {
      throw new GeometryWorkerError(
        ERROR.OBJECT_LIMIT_EXCEEDED,
        'The workspace geometry object limit was reached.',
      );
    }

    if (!shape || typeof shape.delete !== 'function') {
      throw new GeometryWorkerError(ERROR.INVALID_GEOMETRY, 'A valid native shape is required.');
    }

    for (const entry of this.objects.values()) {
      if (entry.shape === shape) {
        throw new GeometryWorkerError(
          ERROR.INVALID_GEOMETRY,
          'A native shape cannot have multiple registry owners.',
        );
      }
    }

    validateSerializablePayload(metadata);

    this.objects.set(objectId, {
      objectId,
      shape,
      metadata: cloneValue(metadata),
      createdAt: timestamp(),
    });

    return objectId;
  }

  remove(objectId) {
    const entry = this.get(objectId);

    // Remove ownership before attempting native disposal.
    this.objects.delete(objectId);

    disposeNativeObject(entry.shape);
  }

  listMetadata() {
    return [...this.objects.values()].map((entry) => ({
      objectId: entry.objectId,
      metadata: cloneValue(entry.metadata),
      createdAt: entry.createdAt,
      geometryType: 'brep',
    }));
  }

  clear() {
    const entries = [...this.objects.values()].reverse();

    this.objects.clear();

    let failure = null;

    for (const entry of entries) {
      try {
        disposeNativeObject(entry.shape);
      } catch (error) {
        failure ??= error;
      }
    }

    if (failure) {
      throw new GeometryWorkerError(
        ERROR.NATIVE_DISPOSAL_FAILED,
        'Native geometry registry cleanup failed.',
        {
          cause: failure,
        },
      );
    }
  }
}

/* =========================================================
 * Cancellation and deadlines
 * ======================================================= */

export class GeometryOperationContext {
  constructor({ request, timeoutMs, clock = monotonicTime, onProgress }) {
    this.request = request;
    this.clock = clock;
    this.onProgress = onProgress;

    this.startedAt = clock();
    this.deadline = this.startedAt + timeoutMs;

    this.cancelled = false;
    this.cancelReason = null;

    this.lastProgress = 0;

    this.controller = new AbortController();
  }

  get signal() {
    return this.controller.signal;
  }

  cancel(reason = 'Operation cancelled.') {
    if (this.cancelled) {
      return;
    }

    this.cancelled = true;
    this.cancelReason = reason;

    this.controller.abort();
  }

  checkpoint() {
    if (this.cancelled) {
      throw new GeometryWorkerError(ERROR.REQUEST_CANCELLED, 'The CAD operation was cancelled.');
    }

    if (this.clock() >= this.deadline) {
      throw new GeometryWorkerError(
        ERROR.REQUEST_TIMEOUT,
        'The CAD operation exceeded its deadline.',
        {
          recoverable: true,
        },
      );
    }
  }

  reportProgress(value, stage = 'processing') {
    this.checkpoint();

    if (!Number.isFinite(value) || value < 0 || value > 100) {
      throw new GeometryWorkerError(
        ERROR.INVALID_PAYLOAD,
        'Progress must be between zero and one hundred.',
      );
    }

    if (value < this.lastProgress) {
      return;
    }

    this.lastProgress = value;

    this.onProgress?.({
      percentage: value,
      stage: String(stage).slice(0, 100),
    });
  }

  async yieldControl() {
    // Yield to the worker event loop so cancellation
    // messages can be processed between native operations.
    await new Promise((resolve) => {
      globalThis.setTimeout(resolve, 0);
    });

    this.checkpoint();
  }

  getElapsedTimeMs() {
    return Math.max(0, this.clock() - this.startedAt);
  }
}

/* =========================================================
 * OpenCascade.js WebAssembly loading
 * ======================================================= */

export function resolveTrustedAssetUrl(assetUrl, baseUrl = globalThis.location?.href) {
  if (typeof assetUrl !== 'string' || !baseUrl) {
    throw new GeometryWorkerError(
      ERROR.INVALID_CONFIGURATION,
      'Invalid configured WASM asset URL.',
    );
  }

  const base = new URL(baseUrl);
  const resolved = new URL(assetUrl, base);

  if (
    !['http:', 'https:'].includes(resolved.protocol) ||
    resolved.origin !== base.origin ||
    resolved.username ||
    resolved.password
  ) {
    throw new GeometryWorkerError(
      ERROR.INVALID_CONFIGURATION,
      'Only trusted same-origin WASM assets are allowed.',
    );
  }

  return resolved.href;
}

export function inspectWasmEnvironment() {
  return {
    webAssembly: typeof WebAssembly === 'object',

    sharedArrayBuffer: typeof SharedArrayBuffer !== 'undefined',

    crossOriginIsolated: globalThis.crossOriginIsolated === true,

    hardwareConcurrency: globalThis.navigator?.hardwareConcurrency ?? null,

    moduleWorker: true,
  };
}

export function inspectNativeMemory(module) {
  const heap = module?.HEAPU8;

  const byteLength = heap?.buffer?.byteLength ?? module?.wasmMemory?.buffer?.byteLength ?? null;

  return {
    observable: byteLength !== null,
    allocatedBytes: byteLength,
  };
}

export function assertNativeMemoryBudget(module, config = GEOMETRY_WORKER_CONFIG) {
  const memory = inspectNativeMemory(module);

  if (memory.observable && memory.allocatedBytes > config.maximumWasmMemoryBytes) {
    throw new GeometryWorkerError(
      ERROR.MEMORY_LIMIT_EXCEEDED,
      'The native WASM heap exceeds its configured budget.',
    );
  }

  return memory;
}

function resolveOpenCascadeFactory(module) {
  const factory = module.default ?? module.initOpenCascade ?? module.createOpenCascade;

  if (typeof factory !== 'function') {
    throw new GeometryWorkerError(
      ERROR.WASM_BINDINGS_UNAVAILABLE,
      'The configured OpenCascade loader has no supported factory export.',
    );
  }

  return factory;
}

export async function loadOpenCascadeModule({
  config = GEOMETRY_WORKER_CONFIG,
  moduleLoader = (url) => import(/* @vite-ignore */ url),

  context,
  baseUrl,
} = {}) {
  if (!config.kernelEnabled || !config.wasmEnabled) {
    throw new GeometryWorkerError(ERROR.WASM_DISABLED, 'Native CAD initialization is disabled.');
  }

  const environment = inspectWasmEnvironment();

  if (!environment.webAssembly) {
    throw new GeometryWorkerError(
      ERROR.WASM_UNAVAILABLE,
      'WebAssembly is unavailable in this browser.',
    );
  }

  // A threaded Emscripten build requires a separate
  // verified distribution and worker asset configuration.
  if (config.allowMultithreading) {
    throw new GeometryWorkerError(
      ERROR.CAPABILITY_UNAVAILABLE,
      'Multithreaded OpenCascade builds are not verified in Phase 1.',
    );
  }

  const loaderUrl = resolveTrustedAssetUrl(config.wasmLoaderUrl, baseUrl);

  const binaryUrl = resolveTrustedAssetUrl(config.wasmBinaryUrl, baseUrl);

  context?.checkpoint();

  let loader;

  try {
    loader = await moduleLoader(loaderUrl);
  } catch (error) {
    throw new GeometryWorkerError(
      ERROR.WASM_LOAD_FAILED,
      'The configured OpenCascade.js loader could not be loaded.',
      {
        cause: error,
      },
    );
  }

  context?.checkpoint();

  const factory = resolveOpenCascadeFactory(loader);

  let module;

  try {
    module = await factory({
      locateFile(path) {
        if (path.endsWith('.wasm')) {
          return binaryUrl;
        }

        return resolveTrustedAssetUrl(path, loaderUrl);
      },

      noInitialRun: true,

      print() {
        // Native stdout is not forwarded to application logs.
      },

      printErr() {
        // Native stderr may contain sensitive model data.
      },
    });
  } catch (error) {
    throw new GeometryWorkerError(
      ERROR.INITIALIZATION_FAILED,
      'OpenCascade WebAssembly initialization failed.',
      {
        cause: error,
      },
    );
  }

  context?.checkpoint();

  if (!isObject(module)) {
    throw new GeometryWorkerError(
      ERROR.WASM_BINDINGS_UNAVAILABLE,
      'The OpenCascade factory returned an invalid module.',
    );
  }

  assertNativeMemoryBudget(module, config);

  return module;
}

/* =========================================================
 * Native binding inspection
 * ======================================================= */

export const NATIVE_BINDING_CANDIDATES = Object.freeze({
  box: Object.freeze(['BRepPrimAPI_MakeBox_2', 'BRepPrimAPI_MakeBox_1', 'BRepPrimAPI_MakeBox']),

  cylinder: Object.freeze(['BRepPrimAPI_MakeCylinder_1', 'BRepPrimAPI_MakeCylinder']),

  sphere: Object.freeze(['BRepPrimAPI_MakeSphere_1', 'BRepPrimAPI_MakeSphere']),

  cone: Object.freeze(['BRepPrimAPI_MakeCone_1', 'BRepPrimAPI_MakeCone']),

  torus: Object.freeze(['BRepPrimAPI_MakeTorus_1', 'BRepPrimAPI_MakeTorus']),

  validation: Object.freeze(['BRepCheck_Analyzer_1', 'BRepCheck_Analyzer']),

  booleanUnion: Object.freeze(['BRepAlgoAPI_Fuse_3', 'BRepAlgoAPI_Fuse']),

  booleanSubtract: Object.freeze(['BRepAlgoAPI_Cut_3', 'BRepAlgoAPI_Cut']),

  booleanIntersect: Object.freeze(['BRepAlgoAPI_Common_3', 'BRepAlgoAPI_Common']),

  tessellation: Object.freeze(['BRepMesh_IncrementalMesh_2', 'BRepMesh_IncrementalMesh']),

  stepImport: Object.freeze(['STEPControl_Reader_1', 'STEPControl_Reader']),

  stepExport: Object.freeze(['STEPControl_Writer_1', 'STEPControl_Writer']),

  stlImport: Object.freeze(['StlAPI_Reader']),

  stlExport: Object.freeze(['StlAPI_Writer']),
});

export function inspectNativeBindings(module) {
  const result = {};

  for (const [feature, names] of Object.entries(NATIVE_BINDING_CANDIDATES)) {
    result[feature] = {
      present: names.some((name) => typeof module?.[name] === 'function'),

      candidates: names.filter((name) => typeof module?.[name] === 'function'),

      // Binding presence alone does not verify
      // constructor signatures or geometry correctness.
      verified: false,
    };
  }

  return result;
}

/* =========================================================
 * Native operation adapter
 *
 * Phase 4 must supply build-specific implementations.
 * Constructor names are not guessed at execution time.
 * ======================================================= */

export function createNativeOperationRegistry() {
  const operations = new Map();

  function register({
    command,
    execute,
    verify,
    mutatesModel = false,
    restoresModel = false,
    timeoutCategory = 'operation',
  }) {
    assertIdentifier(command, 'command');

    if (typeof execute !== 'function' || typeof verify !== 'function') {
      throw new GeometryWorkerError(
        ERROR.INVALID_CONFIGURATION,
        'Native operations require execution and verification functions.',
      );
    }

    if (operations.has(command)) {
      throw new GeometryWorkerError(
        ERROR.INVALID_CONFIGURATION,
        'The native command is already registered.',
      );
    }

    operations.set(command, {
      command,
      execute,
      verify,
      mutatesModel,
      restoresModel,
      timeoutCategory,
      verified: false,
    });
  }

  async function verifyAll(module, context) {
    const results = [];

    for (const operation of operations.values()) {
      context?.checkpoint();

      operation.verified = false;

      try {
        // Verification must run a real native fixture
        // and validate its expected geometry.
        const result = await operation.verify({
          module,
          context,
        });

        operation.verified = result === true;
      } catch {
        operation.verified = false;
      }

      context?.checkpoint();

      results.push({
        command: operation.command,
        verified: operation.verified,
      });
    }

    return results;
  }

  function get(command) {
    const operation = operations.get(command);

    if (!operation || !operation.verified) {
      throw new GeometryWorkerError(
        ERROR.CAPABILITY_UNAVAILABLE,
        `Native command is not verified: ${command}.`,
        {
          modelStatePreserved: true,
        },
      );
    }

    return operation;
  }

  function supportedCommands() {
    return [...operations.values()]
      .filter((operation) => operation.verified)
      .map((operation) => operation.command);
  }

  function resetVerification() {
    for (const operation of operations.values()) {
      operation.verified = false;
    }
  }

  return Object.freeze({
    register,
    verifyAll,
    get,
    supportedCommands,
    resetVerification,
  });
}

/* =========================================================
 * Native kernel runtime
 * ======================================================= */

export class NativeKernelRuntime {
  constructor({
    config = GEOMETRY_WORKER_CONFIG,
    moduleLoader,
    operationRegistry = createNativeOperationRegistry(),
    baseUrl,
  } = {}) {
    this.config = config;
    this.moduleLoader = moduleLoader;
    this.baseUrl = baseUrl;

    this.operationRegistry = operationRegistry;

    this.module = null;
    this.initialized = false;
    this.nativeReady = false;

    this.bindingReport = {};
    this.verificationResults = [];

    this.geometry = new NativeGeometryRegistry({
      maximumObjects: config.maximumObjects,
    });
  }

  async initialize(context) {
    if (this.initialized) {
      return this.getCapabilities();
    }

    // A disabled kernel still permits transport-level
    // initialization, but never native CAD readiness.
    if (!this.config.kernelEnabled || !this.config.wasmEnabled) {
      this.initialized = true;
      this.nativeReady = false;

      return this.getCapabilities();
    }

    context.checkpoint();

    this.module = await loadOpenCascadeModule({
      config: this.config,
      moduleLoader: this.moduleLoader,
      context,
      baseUrl: this.baseUrl,
    });

    this.bindingReport = inspectNativeBindings(this.module);

    this.verificationResults = await this.operationRegistry.verifyAll(this.module, context);

    assertNativeMemoryBudget(this.module, this.config);

    context.checkpoint();

    this.initialized = true;

    // No native operation is enabled unless a real
    // registered verification fixture succeeds.
    this.nativeReady = this.operationRegistry.supportedCommands().length > 0;

    return this.getCapabilities();
  }

  getCapabilities() {
    const supportedCommands = this.operationRegistry.supportedCommands();

    return {
      transportReady: this.initialized,
      nativeReady: this.nativeReady,

      engine: 'opencascade',

      engineVersion: kernelConfig.version ?? 'unselected',

      nativeKernel: {
        initialized: this.module !== null,
        verified: this.nativeReady,
      },

      capabilities: {
        supportedCommands,

        nativeGeometry: this.nativeReady,

        exactGeometry: this.nativeReady,

        geometryAuthority: 'brep',

        renderingGeometry: 'triangle-mesh',

        canonicalUnits: {
          length: 'mm',
          angle: 'rad',
        },

        coordinateSystem: {
          handedness: 'right',
          upAxis: 'Z',
          sketchPlane: 'XY',
        },

        environment: inspectWasmEnvironment(),

        bindings: cloneValue(this.bindingReport),

        verification: cloneValue(this.verificationResults),

        memory: inspectNativeMemory(this.module),

        multithreading: false,

        manufacturingCertified: false,

        productionExportVerified: false,

        kernelEnabled: this.config.kernelEnabled,

        wasmEnabled: this.config.wasmEnabled,

        capabilityContractVersion:
          capabilities.KERNEL_CAPABILITY_VERSION ??
          capabilities.KERNEL_CAPABILITIES_VERSION ??
          null,

        cadConstantsVersion: cadConstants.CAD_CONSTANTS_VERSION ?? null,
      },
    };
  }

  getOperation(command) {
    if (!this.initialized || !this.nativeReady || !this.module) {
      throw new GeometryWorkerError(
        ERROR.NATIVE_KERNEL_UNAVAILABLE,
        'No verified native CAD kernel is available.',
        {
          modelStatePreserved: true,
        },
      );
    }

    return this.operationRegistry.get(command);
  }

  async execute(operation, payload, context) {
    context.checkpoint();

    assertNativeMemoryBudget(this.module, this.config);

    const resources = new NativeResourceScope();

    try {
      /*
       * Native operation contract:
       *
       * Read-only operations return:
       *   { payload: serializableData }
       *
       * Mutations return:
       *   {
       *     payload: serializableData,
       *     commit: synchronousFunction
       *   }
       *
       * Mutations must stage new shapes without modifying
       * existing authoritative geometry before commit.
       *
       * A failed commit invalidates the native model.
       * Phase 4 must implement atomic graph transactions.
       */

      const result = await operation.execute({
        module: this.module,
        geometry: this.geometry,
        resources,
        payload,
        context,
        config: this.config,
      });

      context.checkpoint();

      if (!isObject(result)) {
        throw new GeometryWorkerError(
          ERROR.NATIVE_OPERATION_FAILED,
          'Native operation returned an invalid result.',
        );
      }

      if (operation.mutatesModel && typeof result.commit !== 'function') {
        throw new GeometryWorkerError(
          ERROR.TRANSACTION_FAILED,
          'Native mutations require an explicit commit function.',
        );
      }

      if (!operation.mutatesModel && result.commit !== undefined) {
        throw new GeometryWorkerError(
          ERROR.TRANSACTION_FAILED,
          'A read-only command cannot commit a model mutation.',
        );
      }

      validateSerializablePayload(result.payload ?? null, {
        maximumBytes: this.config.maximumTransferBytes,

        maximumDepth: this.config.maximumPayloadDepth,
      });

      assertNativeMemoryBudget(this.module, this.config);

      return {
        payload: result.payload ?? null,

        commit: result.commit ?? null,

        dispose() {
          resources.dispose();
        },
      };
    } catch (error) {
      try {
        resources.dispose();
      } catch (disposalError) {
        throw normalizeGeometryWorkerError(disposalError, ERROR.NATIVE_DISPOSAL_FAILED);
      }

      throw normalizeGeometryWorkerError(error, ERROR.NATIVE_OPERATION_FAILED);
    }
  }

  dispose() {
    try {
      this.geometry.clear();
    } finally {
      this.operationRegistry.resetVerification();

      this.module = null;
      this.initialized = false;
      this.nativeReady = false;

      this.bindingReport = {};
      this.verificationResults = [];
    }

    // Dropping module references does not guarantee
    // immediate release of Emscripten linear memory.
    // Worker termination is the hard isolation boundary.
  }
}

/* =========================================================
 * Geometry worker controller
 * ======================================================= */

export class GeometryWorkerController {
  constructor(options = {}) {
    this.config = normalizeConfiguration(options.config);

    this.protocol = options.protocolAdapter ?? createWorkerProtocolAdapter();

    this.transport = options.transport;

    if (typeof this.transport?.postMessage !== 'function') {
      throw new GeometryWorkerError(ERROR.INVALID_CONFIGURATION, 'A worker transport is required.');
    }

    this.clock = options.clock ?? monotonicTime;

    this.kernel =
      options.kernel ??
      new NativeKernelRuntime({
        config: this.config,
        moduleLoader: options.moduleLoader,
        operationRegistry: options.operationRegistry,
        baseUrl: options.baseUrl,
      });

    this.status = STATUS.IDLE;

    this.workerGeneration = null;
    this.workspaceScope = null;
    this.modelVersion = 0;

    this.queue = [];
    this.pendingIds = new Set();
    this.completedIds = new Set();

    this.activeRequest = null;
    this.activeContext = null;

    this.processing = false;
    this.disposed = false;

    this.metrics = {
      receivedRequests: 0,
      completedRequests: 0,
      failedRequests: 0,
      cancelledRequests: 0,
      rejectedRequests: 0,
      transferredBytes: 0,
      nativeOperations: 0,
      totalExecutionTimeMs: 0,
    };
  }

  getSnapshot() {
    return {
      status: this.status,
      workerGeneration: this.workerGeneration,

      workspaceScope: this.workspaceScope ? { ...this.workspaceScope } : null,

      modelVersion: this.modelVersion,

      queueSize: this.queue.length,

      activeRequestId: this.activeRequest?.requestId ?? null,

      nativeReady: this.kernel.nativeReady === true,

      metrics: {
        ...this.metrics,
      },
    };
  }

  assertAvailable() {
    if (this.disposed) {
      throw new GeometryWorkerError(
        ERROR.WORKER_DISPOSED,
        'The geometry worker has been disposed.',
      );
    }

    if (!this.config.workerEnabled) {
      throw new GeometryWorkerError(ERROR.WORKER_NOT_READY, 'Geometry workers are disabled.');
    }

    if (this.status === STATUS.FAILED) {
      throw new GeometryWorkerError(
        ERROR.WORKER_FAILED,
        'The worker must be terminated and recreated.',
      );
    }
  }

  normalizeRequest(message) {
    const protocolVersion = message.protocolVersion ?? message.version;

    if (protocolVersion !== this.config.protocolVersion) {
      throw new GeometryWorkerError(
        ERROR.PROTOCOL_MISMATCH,
        'The request protocol version does not match.',
      );
    }

    const workerGeneration = assertCounter(message.workerGeneration, 'workerGeneration');

    const scope = normalizeWorkspaceScope(message.scope ?? message.context ?? message);

    const payload = message.payload ?? {};

    validateSerializablePayload(payload, {
      maximumBytes: this.config.maximumTransferBytes,

      maximumDepth: this.config.maximumPayloadDepth,
    });

    return {
      ...message,

      protocolVersion,

      requestId: assertIdentifier(message.requestId, 'requestId'),

      command: assertIdentifier(message.command, 'command'),

      workerGeneration,
      scope,
      payload,
    };
  }

  validateRequestScope(request) {
    if (this.workerGeneration !== null && request.workerGeneration !== this.workerGeneration) {
      throw new GeometryWorkerError(
        ERROR.STALE_WORKER_GENERATION,
        'The request belongs to another worker generation.',
      );
    }

    if (this.workspaceScope && !workspaceMatches(request.scope, this.workspaceScope)) {
      throw new GeometryWorkerError(
        ERROR.STALE_WORKSPACE,
        'The request belongs to another workspace.',
      );
    }

    if (this.workspaceScope && request.scope.modelVersion !== this.modelVersion) {
      throw new GeometryWorkerError(
        ERROR.STALE_MODEL_VERSION,
        'The request uses an obsolete model version.',
      );
    }
  }

  assertRequestUnique(requestId) {
    if (this.pendingIds.has(requestId) || this.completedIds.has(requestId)) {
      throw new GeometryWorkerError(
        ERROR.DUPLICATE_REQUEST,
        'The request identifier has already been used.',
      );
    }

    // Do not evict completed identifiers and accidentally
    // allow replay of an earlier mutation.
    if (this.completedIds.size + this.pendingIds.size >= this.config.maximumRequestHistory) {
      throw new GeometryWorkerError(
        ERROR.MEMORY_LIMIT_EXCEEDED,
        'The request history limit requires a worker restart.',
      );
    }
  }

  postMessage(message) {
    validateSerializablePayload(message, {
      maximumBytes: this.config.maximumTransferBytes,

      maximumDepth: this.config.maximumPayloadDepth,
    });

    // Clone first so transfer ownership cannot detach
    // native heap views or cached application geometry.
    const ownedMessage = cloneValue(message);

    const transferables = this.config.transferBuffers
      ? collectWorkerTransferables(ownedMessage)
      : [];

    const transferredBytes = transferables.reduce((total, buffer) => total + buffer.byteLength, 0);

    if (transferredBytes > this.config.maximumTransferBytes) {
      throw new GeometryWorkerError(
        ERROR.MEMORY_LIMIT_EXCEEDED,
        'Worker response exceeds the transfer limit.',
      );
    }

    this.transport.postMessage(ownedMessage, transferables);

    this.metrics.transferredBytes += transferredBytes;
  }

  sendError(request, error, modelStatePreserved = true) {
    const normalized = normalizeGeometryWorkerError(error);

    const response = this.protocol.createResponse({
      request,

      status: normalized.code === ERROR.REQUEST_CANCELLED ? 'cancelled' : 'error',

      error: normalized.toJSON(),

      modelStatePreserved,
    });

    this.postMessage(response);
  }

  sendProgress(request, progress) {
    const message = this.protocol.createProgress(request, progress);

    if (message) {
      this.postMessage(message);
    }
  }

  receive(rawMessage) {
    let request = null;
    let accepted = false;

    try {
      this.assertAvailable();

      const parsed = this.protocol.parseIncoming(rawMessage);

      if (parsed.kind === 'cancel') {
        this.handleCancellation(parsed.data);

        return;
      }

      request = this.normalizeRequest(parsed.data);

      this.metrics.receivedRequests += 1;

      this.validateRequestScope(request);

      this.assertRequestUnique(request.requestId);

      const initialization = request.command === this.protocol.initializeCommand;

      if (!initialization && this.status !== STATUS.READY && this.status !== STATUS.BUSY) {
        throw new GeometryWorkerError(
          ERROR.WORKER_NOT_READY,
          'Initialize the worker before sending CAD commands.',
        );
      }

      if (this.pendingIds.size >= this.config.maximumQueueSize) {
        throw new GeometryWorkerError(ERROR.QUEUE_FULL, 'The geometry worker queue is full.');
      }

      this.pendingIds.add(request.requestId);

      accepted = true;

      this.queue.push(request);

      this.processQueue().catch((error) => {
        this.failWorker(error);
      });
    } catch (error) {
      this.metrics.rejectedRequests += 1;

      if (accepted && request) {
        this.pendingIds.delete(request.requestId);
      }

      if (request) {
        try {
          this.sendError(request, error, true);
        } catch (responseError) {
          this.failWorker(responseError);
        }

        return;
      }

      // Invalid envelopes without a trustworthy request
      // identity cannot receive a correlated response.
      this.failWorker(error);
    }
  }

  getOperationTimeout(operation) {
    return operation?.timeoutCategory === 'export'
      ? this.config.exportTimeoutMs
      : this.config.operationTimeoutMs;
  }

  async processQueue() {
    if (this.processing || this.disposed || this.status === STATUS.FAILED) {
      return;
    }

    this.processing = true;

    try {
      while (this.queue.length > 0 && !this.disposed && this.status !== STATUS.FAILED) {
        const request = this.queue.shift();

        this.activeRequest = request;

        try {
          await this.processRequest(request);
        } finally {
          this.pendingIds.delete(request.requestId);

          this.completedIds.add(request.requestId);

          this.activeRequest = null;
          this.activeContext = null;
        }
      }
    } finally {
      this.processing = false;

      if (this.status === STATUS.BUSY) {
        this.status = STATUS.READY;
      }
    }
  }

  createOperationContext(request, timeoutMs) {
    const context = new GeometryOperationContext({
      request,
      timeoutMs,
      clock: this.clock,

      onProgress: (progress) => {
        this.sendProgress(request, progress);
      },
    });

    this.activeContext = context;

    return context;
  }

  async processRequest(request) {
    const startedAt = this.clock();

    let preparedResult = null;
    let mutationStarted = false;
    let initializationStarted = false;
    let commitStarted = false;

    try {
      this.validateRequestScope(request);

      if (request.command === this.protocol.initializeCommand) {
        initializationStarted = true;

        await this.initialize(request);

        this.metrics.completedRequests += 1;

        return;
      }

      const operation = this.kernel.getOperation(request.command);

      const context = this.createOperationContext(request, this.getOperationTimeout(operation));

      this.status = STATUS.BUSY;

      mutationStarted = operation.mutatesModel;

      preparedResult = await this.kernel.execute(operation, request.payload, context);

      // Allow pending cancellation messages to arrive
      // before committing authoritative geometry.
      await context.yieldControl();

      this.assertAvailable();
      this.validateRequestScope(request);
      context.checkpoint();

      const nextModelVersion = operation.mutatesModel
        ? nextCounter(this.modelVersion, 'modelVersion')
        : this.modelVersion;

      let payload = preparedResult.payload;

      if (operation.mutatesModel) {
        if (!isPlainObject(payload)) {
          throw new GeometryWorkerError(
            ERROR.INVALID_RESPONSE,
            'A native mutation must return an object payload.',
          );
        }

        payload = {
          ...payload,
          modelVersion: nextModelVersion,
        };
      }

      if (operation.restoresModel && payload?.restored !== true) {
        throw new GeometryWorkerError(
          ERROR.TRANSACTION_FAILED,
          'The native operation did not verify graph restoration.',
        );
      }

      // Validate the outgoing envelope before committing.
      const response = this.protocol.createResponse({
        request,
        status: 'success',
        payload,

        resultModelVersion: operation.mutatesModel ? nextModelVersion : undefined,

        modelStatePreserved: true,
      });

      validateSerializablePayload(response, {
        maximumBytes: this.config.maximumTransferBytes,

        maximumDepth: this.config.maximumPayloadDepth,
      });

      if (operation.mutatesModel) {
        commitStarted = true;

        const commitResult = preparedResult.commit();

        if (commitResult && typeof commitResult.then === 'function') {
          throw new GeometryWorkerError(
            ERROR.TRANSACTION_FAILED,
            'Native commit functions must be synchronous.',
          );
        }

        this.modelVersion = nextModelVersion;
      }

      preparedResult.dispose();
      preparedResult = null;

      this.postMessage(response);

      this.metrics.completedRequests += 1;
      this.metrics.nativeOperations += 1;

      this.status = STATUS.READY;
    } catch (error) {
      let normalized = normalizeGeometryWorkerError(error, ERROR.NATIVE_OPERATION_FAILED);

      if (preparedResult) {
        try {
          preparedResult.dispose();
        } catch (disposalError) {
          normalized = normalizeGeometryWorkerError(disposalError, ERROR.NATIVE_DISPOSAL_FAILED);
        }
      }

      const nativeStateUncertain =
        initializationStarted ||
        mutationStarted ||
        commitStarted ||
        normalized.code === ERROR.NATIVE_DISPOSAL_FAILED ||
        normalized.code === ERROR.MEMORY_LIMIT_EXCEEDED;

      if (normalized.code === ERROR.REQUEST_CANCELLED) {
        this.metrics.cancelledRequests += 1;
      } else {
        this.metrics.failedRequests += 1;
      }

      try {
        this.sendError(request, normalized, !nativeStateUncertain);
      } catch (responseError) {
        this.failWorker(responseError);
        return;
      }

      if (nativeStateUncertain) {
        this.failWorker(normalized, {
          notifyTransport: false,
        });

        return;
      }

      if (!this.disposed) {
        this.status = this.kernel.initialized ? STATUS.READY : STATUS.IDLE;
      }
    } finally {
      this.metrics.totalExecutionTimeMs += Math.max(0, this.clock() - startedAt);
    }
  }

  /* -------------------------------------------------------
   * Worker initialization
   * ----------------------------------------------------- */

  async initialize(request) {
    if (this.status !== STATUS.IDLE) {
      throw new GeometryWorkerError(ERROR.WORKER_BUSY, 'The worker has already been initialized.');
    }

    this.status = STATUS.INITIALIZING;

    this.workerGeneration = request.workerGeneration;

    this.workspaceScope = normalizeWorkspaceScope(request.scope);

    this.modelVersion = request.scope.modelVersion;

    const context = this.createOperationContext(request, this.config.initializationTimeoutMs);

    // Initialization configuration is controlled by
    // appConfig.js, not arbitrary incoming asset URLs.
    const result = await this.kernel.initialize(context);

    context.checkpoint();
    this.assertAvailable();

    const response = this.protocol.createResponse({
      request,
      status: 'success',
      payload: result,
      modelStatePreserved: true,
    });

    this.postMessage(response);

    this.status = STATUS.READY;
  }

  /* -------------------------------------------------------
   * Cooperative cancellation
   * ----------------------------------------------------- */

  handleCancellation(message) {
    if (!this.config.cancellationEnabled) {
      return false;
    }

    const protocolVersion = message.protocolVersion ?? message.version;

    if (protocolVersion !== this.config.protocolVersion) {
      return false;
    }

    if (message.workerGeneration !== this.workerGeneration) {
      return false;
    }

    const scope = normalizeWorkspaceScope(message.scope ?? message.context ?? message);

    if (!this.workspaceScope || !workspaceMatches(scope, this.workspaceScope)) {
      return false;
    }

    const requestId = assertIdentifier(message.requestId, 'requestId');

    if (this.activeRequest?.requestId === requestId) {
      if (scope.modelVersion !== this.activeRequest.scope.modelVersion) {
        return false;
      }

      this.activeContext?.cancel();

      return true;
    }

    const index = this.queue.findIndex((request) => request.requestId === requestId);

    if (index === -1) {
      return false;
    }

    const request = this.queue[index];

    if (request.scope.modelVersion !== scope.modelVersion) {
      return false;
    }

    this.queue.splice(index, 1);

    this.pendingIds.delete(requestId);
    this.completedIds.add(requestId);

    this.metrics.cancelledRequests += 1;

    this.sendError(
      request,
      new GeometryWorkerError(ERROR.REQUEST_CANCELLED, 'The queued CAD request was cancelled.', {
        modelStatePreserved: true,
      }),
      true,
    );

    return true;
  }

  /* -------------------------------------------------------
   * Fatal error handling
   * ----------------------------------------------------- */

  failWorker(error, { notifyTransport = true } = {}) {
    if (this.disposed || this.status === STATUS.FAILED) {
      return;
    }

    this.status = STATUS.FAILED;

    this.activeContext?.cancel();

    const normalized = normalizeGeometryWorkerError(error, ERROR.WORKER_FAILED);

    const queuedRequests = [...this.queue];

    this.queue = [];

    for (const request of queuedRequests) {
      this.pendingIds.delete(request.requestId);

      this.completedIds.add(request.requestId);

      try {
        this.sendError(
          request,
          new GeometryWorkerError(ERROR.WORKER_FAILED, 'The native worker is no longer usable.'),
          false,
        );
      } catch {
        // The transport may already be unavailable.
      }
    }

    // Never delete native resources while an asynchronous
    // operation may still hold references to them.
    // The client must terminate a failed active worker.
    if (!this.activeRequest) {
      try {
        this.kernel.dispose();
      } catch {
        // Native memory is reclaimed by worker termination.
      }
    }

    if (notifyTransport) {
      this.transport.reportFatalError?.(normalized);
    }
  }

  /* -------------------------------------------------------
   * Worker disposal
   * ----------------------------------------------------- */

  dispose() {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.status = STATUS.DISPOSING;

    this.activeContext?.cancel();

    this.queue = [];
    this.pendingIds.clear();
    this.completedIds.clear();

    if (!this.activeRequest) {
      try {
        this.kernel.dispose();
      } finally {
        this.status = STATUS.DISPOSED;
      }
    } else {
      // Do not dispose live native objects underneath
      // an executing operation.
      this.status = STATUS.DISPOSED;
    }

    this.workspaceScope = null;

    this.transport.close?.();
  }
}

/* =========================================================
 * Worker transport
 * ======================================================= */

export function createGeometryWorkerTransport(workerScope) {
  return Object.freeze({
    postMessage(message, transferables = []) {
      workerScope.postMessage(message, transferables);
    },

    reportFatalError(error) {
      // Trigger the standard Worker error event handled
      // by kernelClient.js without inventing a protocol event.
      workerScope.setTimeout(() => {
        throw new Error(`Geometry worker failure: ${error.code}`);
      }, 0);
    },

    close() {
      workerScope.close();
    },
  });
}

export function createGeometryWorkerController(options = {}) {
  return new GeometryWorkerController(options);
}

/* =========================================================
 * Worker bootstrap
 * ======================================================= */

export function bootstrapGeometryWorker(workerScope, options = {}) {
  const controller = createGeometryWorkerController({
    ...options,

    transport: options.transport ?? createGeometryWorkerTransport(workerScope),
  });

  const handleMessage = (event) => {
    controller.receive(event.data);
  };

  const handleMessageError = () => {
    controller.failWorker(
      new GeometryWorkerError(
        ERROR.SERIALIZATION_FAILED,
        'The incoming worker message could not be decoded.',
      ),
    );
  };

  workerScope.addEventListener('message', handleMessage);

  workerScope.addEventListener('messageerror', handleMessageError);

  return {
    controller,

    dispose() {
      workerScope.removeEventListener('message', handleMessage);

      workerScope.removeEventListener('messageerror', handleMessageError);

      controller.dispose();
    },
  };
}

/* =========================================================
 * Isolated testing utilities
 *
 * No native geometry success is synthesized.
 * Native adapters must be supplied explicitly by tests.
 * ======================================================= */

export function createTestWorkerTransport({ cloneMessages = true } = {}) {
  const messages = [];
  const fatalErrors = [];

  let closed = false;

  return {
    postMessage(message, transferables = []) {
      if (closed) {
        throw new Error('Test worker transport is closed.');
      }

      const recordedMessage = cloneMessages
        ? globalThis.structuredClone(message, {
            transfer: transferables,
          })
        : message;

      messages.push({
        message: recordedMessage,
        transferCount: transferables.length,
      });
    },

    reportFatalError(error) {
      fatalErrors.push({
        code: error.code,
        message: error.message,
      });
    },

    close() {
      closed = true;
    },

    getMessages() {
      return [...messages];
    },

    getLastMessage() {
      return messages.at(-1)?.message ?? null;
    },

    getFatalErrors() {
      return [...fatalErrors];
    },

    isClosed() {
      return closed;
    },

    clear() {
      messages.length = 0;
      fatalErrors.length = 0;
    },
  };
}

export function createTestGeometryWorker(options = {}) {
  const transport = options.transport ?? createTestWorkerTransport();

  let currentTime = 0;

  const controller = createGeometryWorkerController({
    ...options,

    config: {
      kernelEnabled: false,
      wasmEnabled: false,
      ...options.config,
    },

    transport,

    clock: options.clock ?? (() => currentTime),
  });

  return {
    controller,
    transport,

    receive(message) {
      controller.receive(cloneValue(message));
    },

    advanceTime(milliseconds) {
      if (!Number.isFinite(milliseconds) || milliseconds < 0) {
        throw new TypeError('Invalid test clock increment.');
      }

      currentTime += milliseconds;
    },

    async waitForIdle({ maximumWaitMs = 1_000 } = {}) {
      const startedAt = monotonicTime();

      while (controller.processing || controller.queue.length > 0) {
        if (monotonicTime() - startedAt > maximumWaitMs) {
          throw new Error('Test worker did not become idle.');
        }

        await new Promise((resolve) => {
          globalThis.setTimeout(resolve, 0);
        });
      }

      return controller.getSnapshot();
    },

    getMessages() {
      return transport.getMessages();
    },

    getLastMessage() {
      return transport.getLastMessage();
    },

    getSnapshot() {
      return controller.getSnapshot();
    },

    dispose() {
      controller.dispose();
    },
  };
}

/* =========================================================
 * Automatic dedicated worker initialization
 * ======================================================= */

const isDedicatedWorker =
  typeof DedicatedWorkerGlobalScope !== 'undefined' &&
  globalThis instanceof DedicatedWorkerGlobalScope;

let workerRuntime = null;

if (isDedicatedWorker) {
  workerRuntime = bootstrapGeometryWorker(globalThis);
}

/* =========================================================
 * Public exports
 * ======================================================= */

export const geometryWorkerService = Object.freeze({
  version: GEOMETRY_WORKER_VERSION,

  createController: createGeometryWorkerController,

  createProtocolAdapter: createWorkerProtocolAdapter,

  createOperationRegistry: createNativeOperationRegistry,

  createTestWorker: createTestGeometryWorker,

  createTestTransport: createTestWorkerTransport,

  inspectWasmEnvironment,
  inspectNativeBindings,
  inspectNativeMemory,

  validateSerializablePayload,
  createOwnedGeometryBuffers,

  loadOpenCascadeModule,

  bootstrap: bootstrapGeometryWorker,

  getRuntime() {
    return workerRuntime;
  },
});

export default geometryWorkerService;

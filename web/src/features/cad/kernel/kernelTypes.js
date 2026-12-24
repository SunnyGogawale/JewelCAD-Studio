/**
 * @file kernelTypes.js
 * @module JewelCAD/Kernel/Types
 * @phase 6
 * @step 6.1.4
 *
 * Serializable CAD kernel descriptor contracts.
 *
 * IMPORTANT:
 * - Contract-only implementation.
 * - No OpenCascade initialization.
 * - No geometry generation or execution.
 * - No geometry worker communication.
 * - No workspace or project mutation.
 * - No manufacturing validation or geometry export.
 * - No technical acceptance authorization.
 */

import * as kernelConfigModule from "../config/cadKernelConfig.js";
import * as kernelConstantsModule from "../constants/cadKernelConstants.js";
import * as kernelUtilsModule from "../utils/cadKernelUtils.js";

/* =========================================================
 * MODULE INFORMATION
 * ======================================================= */

export const KERNEL_TYPES_VERSION = "1.0.0";
export const KERNEL_TYPES_PHASE = "6.1.4";
export const KERNEL_CONTRACT_VERSION = 1;
export const KERNEL_TYPES_MODE = "contract-only";

export const KERNEL_EXECUTION_ENABLED = false;
export const KERNEL_INITIALIZATION_ENABLED = false;
export const KERNEL_GEOMETRY_GENERATION_ENABLED = false;
export const KERNEL_WORKER_EXECUTION_ENABLED = false;
export const KERNEL_TECHNICAL_ACCEPTANCE_GRANTED = false;

/* =========================================================
 * INTERNAL HELPERS
 * ======================================================= */

function deepFreeze(value) {
  if (value !== null && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }

  return value;
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function cloneSerializable(value) {
  return JSON.parse(JSON.stringify(value));
}

function immutableCopy(value) {
  return deepFreeze(cloneSerializable(value));
}

function enumContains(collection, value) {
  return Object.values(collection).includes(value);
}

/* =========================================================
 * COORDINATE CONTRACT
 * ======================================================= */

export const KERNEL_TYPE_COORDINATES = deepFreeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

/* =========================================================
 * RESOURCE LIMITS
 *
 * Conservative descriptor-level limits.
 * Upstream configuration compatibility remains unverified.
 * ======================================================= */

export const KERNEL_TYPE_LIMITS = deepFreeze({
  maximumIdentifierLength: 128,
  maximumLabelLength: 256,
  maximumMessageLength: 2048,
  maximumCoordinateMagnitude: 100000,
  maximumDescriptorBytes: 1048576,
  maximumMetadataBytes: 16384,
  maximumPayloadDepth: 20,
  maximumPayloadNodes: 100000,
  maximumReferences: 1000,
  maximumDependencies: 1000,
  maximumIssues: 250,
  maximumOperationsPerBatch: 100,
  maximumPreviewVertices: 250000,
  maximumPreviewTriangles: 250000,
  maximumPreviewIndices: 750000,
});

/* =========================================================
 * RESTRICTED CAPABILITIES
 * ======================================================= */

export const KERNEL_TYPE_RESTRICTIONS = deepFreeze({
  kernelInitialization: false,
  kernelExecution: false,
  openCascadeExecution: false,
  wasmExecution: false,
  geometryWorkerExecution: false,
  exactCadModeling: false,
  geometryGeneration: false,
  topologyGeneration: false,
  featureExecution: false,
  booleanExecution: false,
  tessellationExecution: false,
  nativeHandleAllocation: false,
  workspaceMutation: false,
  zustandMutation: false,
  commandExecution: false,
  transactionExecution: false,
  historyRecording: false,
  undoExecution: false,
  redoExecution: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
  technicalAcceptance: false,
});

/* =========================================================
 * GEOMETRY TYPES
 * ======================================================= */

export const KERNEL_GEOMETRY_TYPE = deepFreeze({
  POINT: "point",
  CURVE: "curve",
  SURFACE: "surface",
  SOLID: "solid",
  COMPOUND: "compound",
});

export const KERNEL_CURVE_TYPE = deepFreeze({
  LINE: "line",
  POLYLINE: "polyline",
  CIRCLE: "circle",
  ARC: "arc",
  ELLIPSE: "ellipse",
  SPLINE: "spline",
});

export const KERNEL_SURFACE_TYPE = deepFreeze({
  PLANE: "plane",
  CYLINDER: "cylinder",
  CONE: "cone",
  SPHERE: "sphere",
  TORUS: "torus",
  BSPLINE: "bspline",
});

export const KERNEL_SOLID_TYPE = deepFreeze({
  BOX: "box",
  CYLINDER: "cylinder",
  CONE: "cone",
  SPHERE: "sphere",
  TORUS: "torus",
  FEATURE: "feature",
});

export const KERNEL_TOPOLOGY_TYPE = deepFreeze({
  VERTEX: "vertex",
  EDGE: "edge",
  WIRE: "wire",
  FACE: "face",
  SHELL: "shell",
  SOLID: "solid",
  COMPSOLID: "compsolid",
  COMPOUND: "compound",
});

export const KERNEL_REPRESENTATION_TYPE = deepFreeze({
  DESCRIPTOR: "descriptor",
  ANALYTIC: "analytic",
  BREP: "brep",
  TESSELLATED: "tessellated",
});

export const KERNEL_GEOMETRY_STATUS = deepFreeze({
  DECLARED: "declared",
  UNVERIFIED: "unverified",
  INVALID: "invalid",
});

/* =========================================================
 * FEATURE AND OPERATION TYPES
 *
 * Identifiers are proposed contracts, not executable commands.
 * ======================================================= */

export const KERNEL_FEATURE_TYPE = deepFreeze({
  PRIMITIVE: "primitive",
  EXTRUDE: "extrude",
  REVOLVE: "revolve",
  SWEEP: "sweep",
  LOFT: "loft",
  BOOLEAN: "boolean",
  FILLET: "fillet",
  CHAMFER: "chamfer",
  SHELL: "shell",
  OFFSET: "offset",
});

export const KERNEL_OPERATION_TYPE = deepFreeze({
  CREATE_PRIMITIVE: "kernel.create-primitive",
  EXTRUDE: "kernel.extrude",
  REVOLVE: "kernel.revolve",
  SWEEP: "kernel.sweep",
  LOFT: "kernel.loft",
  BOOLEAN_UNION: "kernel.boolean-union",
  BOOLEAN_SUBTRACT: "kernel.boolean-subtract",
  BOOLEAN_INTERSECT: "kernel.boolean-intersect",
  FILLET: "kernel.fillet",
  CHAMFER: "kernel.chamfer",
  SHELL: "kernel.shell",
  OFFSET: "kernel.offset",
  TESSELLATE: "kernel.tessellate",
  INSPECT_TOPOLOGY: "kernel.inspect-topology",
  VALIDATE_GEOMETRY: "kernel.validate-geometry",
});

export const KERNEL_BOOLEAN_TYPE = deepFreeze({
  UNION: "union",
  SUBTRACT: "subtract",
  INTERSECT: "intersect",
});

export const KERNEL_REFERENCE_TYPE = deepFreeze({
  OBJECT: "object",
  SKETCH: "sketch",
  GEOMETRY: "geometry",
  TOPOLOGY: "topology",
  FEATURE: "feature",
});

export const KERNEL_OPERATION_CATEGORY = deepFreeze({
  PRIMITIVE: "primitive",
  FEATURE: "feature",
  BOOLEAN: "boolean",
  TOPOLOGY: "topology",
  TESSELLATION: "tessellation",
  VALIDATION: "validation",
});

export const KERNEL_OPERATION_DEFINITIONS = deepFreeze({
  [KERNEL_OPERATION_TYPE.CREATE_PRIMITIVE]: {
    category: KERNEL_OPERATION_CATEGORY.PRIMITIVE,
    minimumReferences: 0,
    maximumReferences: 0,
  },

  [KERNEL_OPERATION_TYPE.EXTRUDE]: {
    category: KERNEL_OPERATION_CATEGORY.FEATURE,
    minimumReferences: 1,
    maximumReferences: 1,
  },

  [KERNEL_OPERATION_TYPE.REVOLVE]: {
    category: KERNEL_OPERATION_CATEGORY.FEATURE,
    minimumReferences: 1,
    maximumReferences: 1,
  },

  [KERNEL_OPERATION_TYPE.SWEEP]: {
    category: KERNEL_OPERATION_CATEGORY.FEATURE,
    minimumReferences: 2,
    maximumReferences: 2,
  },

  [KERNEL_OPERATION_TYPE.LOFT]: {
    category: KERNEL_OPERATION_CATEGORY.FEATURE,
    minimumReferences: 2,
    maximumReferences: 1000,
  },

  [KERNEL_OPERATION_TYPE.BOOLEAN_UNION]: {
    category: KERNEL_OPERATION_CATEGORY.BOOLEAN,
    minimumReferences: 2,
    maximumReferences: 1000,
  },

  [KERNEL_OPERATION_TYPE.BOOLEAN_SUBTRACT]: {
    category: KERNEL_OPERATION_CATEGORY.BOOLEAN,
    minimumReferences: 2,
    maximumReferences: 1000,
  },

  [KERNEL_OPERATION_TYPE.BOOLEAN_INTERSECT]: {
    category: KERNEL_OPERATION_CATEGORY.BOOLEAN,
    minimumReferences: 2,
    maximumReferences: 1000,
  },

  [KERNEL_OPERATION_TYPE.FILLET]: {
    category: KERNEL_OPERATION_CATEGORY.FEATURE,
    minimumReferences: 2,
    maximumReferences: 1000,
  },

  [KERNEL_OPERATION_TYPE.CHAMFER]: {
    category: KERNEL_OPERATION_CATEGORY.FEATURE,
    minimumReferences: 2,
    maximumReferences: 1000,
  },

  [KERNEL_OPERATION_TYPE.SHELL]: {
    category: KERNEL_OPERATION_CATEGORY.FEATURE,
    minimumReferences: 1,
    maximumReferences: 1000,
  },

  [KERNEL_OPERATION_TYPE.OFFSET]: {
    category: KERNEL_OPERATION_CATEGORY.FEATURE,
    minimumReferences: 1,
    maximumReferences: 1,
  },

  [KERNEL_OPERATION_TYPE.TESSELLATE]: {
    category: KERNEL_OPERATION_CATEGORY.TESSELLATION,
    minimumReferences: 1,
    maximumReferences: 1,
  },

  [KERNEL_OPERATION_TYPE.INSPECT_TOPOLOGY]: {
    category: KERNEL_OPERATION_CATEGORY.TOPOLOGY,
    minimumReferences: 1,
    maximumReferences: 1,
  },

  [KERNEL_OPERATION_TYPE.VALIDATE_GEOMETRY]: {
    category: KERNEL_OPERATION_CATEGORY.VALIDATION,
    minimumReferences: 1,
    maximumReferences: 1,
  },
});

/* =========================================================
 * LIFECYCLE CONTRACTS
 * ======================================================= */

export const KERNEL_REQUEST_STATUS = deepFreeze({
  DECLARED: "declared",
  VALIDATED: "validated",
  INVALID: "invalid",
  BLOCKED: "blocked",
  CANCELLED: "cancelled",
  STALE: "stale",
});

export const KERNEL_RESULT_STATUS = deepFreeze({
  BLOCKED: "blocked",
  INVALID: "invalid",
  CANCELLED: "cancelled",
  STALE: "stale",
});

export const KERNEL_REQUEST_TRANSITIONS = deepFreeze({
  [KERNEL_REQUEST_STATUS.DECLARED]: [
    KERNEL_REQUEST_STATUS.VALIDATED,
    KERNEL_REQUEST_STATUS.INVALID,
    KERNEL_REQUEST_STATUS.BLOCKED,
    KERNEL_REQUEST_STATUS.CANCELLED,
    KERNEL_REQUEST_STATUS.STALE,
  ],

  [KERNEL_REQUEST_STATUS.VALIDATED]: [
    KERNEL_REQUEST_STATUS.BLOCKED,
    KERNEL_REQUEST_STATUS.CANCELLED,
    KERNEL_REQUEST_STATUS.STALE,
  ],

  [KERNEL_REQUEST_STATUS.INVALID]: [],
  [KERNEL_REQUEST_STATUS.BLOCKED]: [],
  [KERNEL_REQUEST_STATUS.CANCELLED]: [],
  [KERNEL_REQUEST_STATUS.STALE]: [],
});

export const KERNEL_VALIDATION_CODE = deepFreeze({
  OK: "OK",
  INVALID_TYPE: "INVALID_TYPE",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_REVISION: "INVALID_REVISION",
  INVALID_VERSION: "INVALID_VERSION",
  INVALID_COORDINATES: "INVALID_COORDINATES",
  INVALID_REFERENCE: "INVALID_REFERENCE",
  INVALID_OPERATION: "INVALID_OPERATION",
  INVALID_STATUS: "INVALID_STATUS",
  INVALID_TRANSITION: "INVALID_TRANSITION",
  INVALID_PAYLOAD: "INVALID_PAYLOAD",
  INVALID_METADATA: "INVALID_METADATA",
  INVALID_GEOMETRY: "INVALID_GEOMETRY",
  INVALID_TOPOLOGY: "INVALID_TOPOLOGY",
  INVALID_FEATURE: "INVALID_FEATURE",
  INVALID_RESULT: "INVALID_RESULT",
  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",
  DUPLICATE_REFERENCE: "DUPLICATE_REFERENCE",
  MISSING_REFERENCE: "MISSING_REFERENCE",
  STALE_REVISION: "STALE_REVISION",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  NON_SERIALIZABLE: "NON_SERIALIZABLE",
  UNSUPPORTED_FIELD: "UNSUPPORTED_FIELD",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  INTEGRATION_UNVERIFIED: "INTEGRATION_UNVERIFIED",
});

/* =========================================================
 * VALIDATION REPORT CONTRACT
 * ======================================================= */

export function createKernelTypeIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

export function createKernelTypeValidationResult(issues = [], details = {}) {
  const normalizedIssues = issues.slice(0, KERNEL_TYPE_LIMITS.maximumIssues);

  return deepFreeze({
    ...details,
    version: KERNEL_TYPES_VERSION,
    contractVersion: KERNEL_CONTRACT_VERSION,
    valid: issues.length === 0,
    code: issues.length === 0 ? KERNEL_VALIDATION_CODE.OK : issues[0].code,
    issueCount: issues.length,
    issues: normalizedIssues,
    issuesTruncated: issues.length > normalizedIssues.length,
    mode: KERNEL_TYPES_MODE,
    executionEnabled: false,
    geometryGenerated: false,
    workspaceMutated: false,
    technicalAcceptanceGranted: false,
    runtimeVerified: false,
  });
}

export class KernelTypeError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "KernelTypeError";
    this.report = report;
    this.issues = report?.issues ?? [];
  }
}

function assertValid(report, message) {
  if (!report.valid) {
    throw new KernelTypeError(message, report);
  }
}

/* =========================================================
 * BASIC TYPE GUARDS
 * ======================================================= */

export function isKernelIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= KERNEL_TYPE_LIMITS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !["constructor", "prototype", "__proto__"].includes(value)
  );
}

export function isKernelRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isKernelFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function isKernelGeometryType(value) {
  return enumContains(KERNEL_GEOMETRY_TYPE, value);
}

export function isKernelTopologyType(value) {
  return enumContains(KERNEL_TOPOLOGY_TYPE, value);
}

export function isKernelFeatureType(value) {
  return enumContains(KERNEL_FEATURE_TYPE, value);
}

export function isKernelOperationType(value) {
  return enumContains(KERNEL_OPERATION_TYPE, value);
}

export function isKernelReferenceType(value) {
  return enumContains(KERNEL_REFERENCE_TYPE, value);
}

export function isKernelRequestStatus(value) {
  return enumContains(KERNEL_REQUEST_STATUS, value);
}

export function isKernelResultStatus(value) {
  return enumContains(KERNEL_RESULT_STATUS, value);
}

export function isKernelRepresentationType(value) {
  return enumContains(KERNEL_REPRESENTATION_TYPE, value);
}

export function isKernelVector3(value) {
  return (
    isPlainObject(value) &&
    Object.keys(value).length === 3 &&
    ["x", "y", "z"].every(
      (axis) =>
        hasOwn(value, axis) &&
        isKernelFiniteNumber(value[axis]) &&
        Math.abs(value[axis]) <= KERNEL_TYPE_LIMITS.maximumCoordinateMagnitude,
    )
  );
}

/* =========================================================
 * SERIALIZABLE DATA VALIDATION
 *
 * Rejects native objects, functions, getters, cycles,
 * sparse arrays and unsupported JavaScript values.
 *
 * This is not a security sandbox for hostile proxies.
 * ======================================================= */

export function validateKernelSerializableData(
  value,
  { maximumBytes = KERNEL_TYPE_LIMITS.maximumDescriptorBytes } = {},
) {
  const issues = [];
  const ancestors = new WeakSet();

  let visitedNodes = 0;
  let estimatedBytes = 0;
  let stopped = false;

  const encoder = new TextEncoder();

  function fail(code, path, message) {
    if (issues.length < KERNEL_TYPE_LIMITS.maximumIssues) {
      issues.push(createKernelTypeIssue(code, path, message));
    }

    stopped = true;
  }

  function addBytes(count, path) {
    estimatedBytes += count;

    if (estimatedBytes > maximumBytes) {
      fail(
        KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        path,
        "Serialized data exceeds the byte limit.",
      );
    }
  }

  function visit(current, path, depth) {
    if (stopped) return;

    visitedNodes += 1;

    if (
      visitedNodes > KERNEL_TYPE_LIMITS.maximumPayloadNodes ||
      depth > KERNEL_TYPE_LIMITS.maximumPayloadDepth
    ) {
      fail(
        KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        path,
        "Payload traversal limit exceeded.",
      );

      return;
    }

    if (current === null) {
      addBytes(4, path);
      return;
    }

    if (typeof current === "string") {
      if (current.length > maximumBytes) {
        fail(
          KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
          path,
          "String exceeds the byte limit.",
        );

        return;
      }

      addBytes(encoder.encode(JSON.stringify(current)).length, path);

      return;
    }

    if (typeof current === "boolean") {
      addBytes(current ? 4 : 5, path);
      return;
    }

    if (typeof current === "number") {
      if (!Number.isFinite(current)) {
        fail(
          KERNEL_VALIDATION_CODE.NON_SERIALIZABLE,
          path,
          "Non-finite numbers are not supported.",
        );

        return;
      }

      addBytes(JSON.stringify(current).length, path);

      return;
    }

    if (
      typeof current !== "object" ||
      (!Array.isArray(current) && !isPlainObject(current))
    ) {
      fail(
        KERNEL_VALIDATION_CODE.NON_SERIALIZABLE,
        path,
        "Only plain JSON-compatible data is supported.",
      );

      return;
    }

    if (ancestors.has(current)) {
      fail(
        KERNEL_VALIDATION_CODE.NON_SERIALIZABLE,
        path,
        "Circular reference detected.",
      );

      return;
    }

    if (
      Array.isArray(current) &&
      current.length > KERNEL_TYPE_LIMITS.maximumPayloadNodes
    ) {
      fail(
        KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        path,
        "Array length exceeds the resource limit.",
      );

      return;
    }

    ancestors.add(current);

    const keys = Reflect.ownKeys(current);

    if (keys.length > KERNEL_TYPE_LIMITS.maximumPayloadNodes) {
      fail(
        KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        path,
        "Object property limit exceeded.",
      );

      return;
    }

    addBytes(2, path);

    if (Array.isArray(current)) {
      if (keys.length !== current.length + 1) {
        fail(
          KERNEL_VALIDATION_CODE.NON_SERIALIZABLE,
          path,
          "Sparse or extended arrays are not supported.",
        );

        return;
      }

      for (let index = 0; index < current.length && !stopped; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(
          current,
          String(index),
        );

        if (
          !descriptor ||
          !hasOwn(descriptor, "value") ||
          !descriptor.enumerable
        ) {
          fail(
            KERNEL_VALIDATION_CODE.NON_SERIALIZABLE,
            `${path}[${index}]`,
            "Invalid array property.",
          );

          break;
        }

        if (index > 0) addBytes(1, path);

        visit(descriptor.value, `${path}[${index}]`, depth + 1);
      }
    } else {
      let index = 0;

      for (const key of keys) {
        if (stopped) break;

        if (
          typeof key !== "string" ||
          ["__proto__", "prototype", "constructor"].includes(key)
        ) {
          fail(
            KERNEL_VALIDATION_CODE.NON_SERIALIZABLE,
            path,
            "Unsupported object property.",
          );

          break;
        }

        const descriptor = Object.getOwnPropertyDescriptor(current, key);

        if (
          !descriptor ||
          !hasOwn(descriptor, "value") ||
          !descriptor.enumerable
        ) {
          fail(
            KERNEL_VALIDATION_CODE.NON_SERIALIZABLE,
            `${path}.${key}`,
            "Accessor or hidden properties are unsupported.",
          );

          break;
        }

        if (key.length > maximumBytes) {
          fail(
            KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
            path,
            "Property name exceeds the byte limit.",
          );

          break;
        }

        addBytes(
          encoder.encode(JSON.stringify(key)).length + 1 + (index > 0 ? 1 : 0),
          path,
        );

        visit(descriptor.value, `${path}.${key}`, depth + 1);

        index += 1;
      }
    }

    ancestors.delete(current);
  }

  if (
    !Number.isSafeInteger(maximumBytes) ||
    maximumBytes < 1 ||
    maximumBytes > KERNEL_TYPE_LIMITS.maximumDescriptorBytes
  ) {
    fail(
      KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
      "maximumBytes",
      "Invalid serialization budget.",
    );
  } else {
    try {
      visit(value, "$", 0);
    } catch {
      fail(
        KERNEL_VALIDATION_CODE.NON_SERIALIZABLE,
        "$",
        "Payload inspection failed.",
      );
    }
  }

  return createKernelTypeValidationResult(issues, {
    visitedNodes,
    estimatedBytes,
    maximumBytes,
    complete: !stopped,
  });
}

/* =========================================================
 * SHARED CONTRACT VALIDATORS
 * ======================================================= */

function validateExactFields(value, fields, path, issues) {
  if (!isPlainObject(value)) {
    issues.push(
      createKernelTypeIssue(
        KERNEL_VALIDATION_CODE.INVALID_TYPE,
        path,
        "Expected a plain object.",
      ),
    );

    return false;
  }

  fields.forEach((field) => {
    if (!hasOwn(value, field)) {
      issues.push(
        createKernelTypeIssue(
          KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
          `${path}.${field}`,
          "Required field is missing.",
        ),
      );
    }
  });

  Object.keys(value).forEach((field) => {
    if (!fields.includes(field)) {
      issues.push(
        createKernelTypeIssue(
          KERNEL_VALIDATION_CODE.UNSUPPORTED_FIELD,
          `${path}.${field}`,
          "Unsupported contract field.",
        ),
      );
    }
  });

  return true;
}

function appendIssue(issues, condition, code, path, message) {
  if (!condition) {
    issues.push(createKernelTypeIssue(code, path, message));
  }
}

function validateContractVersion(value, issues, path = "contractVersion") {
  appendIssue(
    issues,
    value === KERNEL_CONTRACT_VERSION,
    KERNEL_VALIDATION_CODE.INVALID_VERSION,
    path,
    "Unsupported kernel contract version.",
  );
}

function validateIdentifier(value, path, issues) {
  appendIssue(
    issues,
    isKernelIdentifier(value),
    KERNEL_VALIDATION_CODE.INVALID_IDENTIFIER,
    path,
    "Invalid identifier.",
  );
}

function validateRevision(value, path, issues) {
  appendIssue(
    issues,
    isKernelRevision(value),
    KERNEL_VALIDATION_CODE.INVALID_REVISION,
    path,
    "Expected a non-negative safe integer revision.",
  );
}

function validateDisabledFlag(value, path, issues) {
  appendIssue(
    issues,
    value === false,
    KERNEL_VALIDATION_CODE.EXECUTION_DISABLED,
    path,
    "Restricted capability must remain disabled.",
  );
}

function validateContractMode(value, issues) {
  appendIssue(
    issues,
    value === KERNEL_TYPES_MODE,
    KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
    "mode",
    "Only contract-only mode is supported.",
  );
}

export function validateKernelCoordinates(value) {
  const serialization = validateKernelSerializableData(value);

  if (!serialization.valid) {
    return serialization;
  }

  const issues = [];

  if (
    validateExactFields(
      value,
      Object.keys(KERNEL_TYPE_COORDINATES),
      "coordinates",
      issues,
    )
  ) {
    Object.entries(KERNEL_TYPE_COORDINATES).forEach(([key, expected]) => {
      appendIssue(
        issues,
        value[key] === expected,
        KERNEL_VALIDATION_CODE.INVALID_COORDINATES,
        `coordinates.${key}`,
        `Expected ${expected}.`,
      );
    });
  }

  return createKernelTypeValidationResult(issues);
}

export function validateKernelMetadata(value) {
  const report = validateKernelSerializableData(value, {
    maximumBytes: KERNEL_TYPE_LIMITS.maximumMetadataBytes,
  });

  if (!report.valid) return report;

  const issues = [];

  appendIssue(
    issues,
    isPlainObject(value),
    KERNEL_VALIDATION_CODE.INVALID_METADATA,
    "metadata",
    "Metadata must be a plain object.",
  );

  return createKernelTypeValidationResult(issues);
}

/* =========================================================
 * VECTOR CONTRACT
 * ======================================================= */

export function createKernelVector3(x = 0, y = 0, z = 0) {
  const value = { x, y, z };

  const issues = [];

  appendIssue(
    issues,
    isKernelVector3(value),
    KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
    "vector",
    "Invalid three-dimensional vector.",
  );

  assertValid(
    createKernelTypeValidationResult(issues),
    "Unable to create kernel vector.",
  );

  return Object.freeze(value);
}

/* =========================================================
 * REFERENCE DESCRIPTORS
 * ======================================================= */

export function validateKernelReference(reference) {
  const serialization = validateKernelSerializableData(reference);

  if (!serialization.valid) return serialization;

  const issues = [];

  if (
    validateExactFields(
      reference,
      ["id", "type", "revision", "contractVersion", "resolved"],
      "reference",
      issues,
    )
  ) {
    validateIdentifier(reference.id, "reference.id", issues);

    validateRevision(reference.revision, "reference.revision", issues);

    validateContractVersion(reference.contractVersion, issues);

    appendIssue(
      issues,
      isKernelReferenceType(reference.type),
      KERNEL_VALIDATION_CODE.INVALID_REFERENCE,
      "reference.type",
      "Unsupported reference type.",
    );

    validateDisabledFlag(reference.resolved, "reference.resolved", issues);
  }

  return createKernelTypeValidationResult(issues);
}

export function createKernelReference({ id, type, revision = 0 } = {}) {
  const reference = {
    id,
    type,
    revision,
    contractVersion: KERNEL_CONTRACT_VERSION,
    resolved: false,
  };

  assertValid(
    validateKernelReference(reference),
    "Unable to create kernel reference.",
  );

  return immutableCopy(reference);
}

export function getKernelReferenceKey(reference) {
  const report = validateKernelReference(reference);

  if (!report.valid) return null;

  return `${reference.type}:${reference.id}`;
}

export function validateKernelReferences(
  references,
  { minimum = 0, maximum = KERNEL_TYPE_LIMITS.maximumReferences } = {},
) {
  const serialization = validateKernelSerializableData(references);

  if (!serialization.valid) return serialization;

  const issues = [];
  const identifiers = new Set();

  if (
    !Number.isSafeInteger(minimum) ||
    !Number.isSafeInteger(maximum) ||
    minimum < 0 ||
    maximum < minimum ||
    maximum > KERNEL_TYPE_LIMITS.maximumReferences
  ) {
    issues.push(
      createKernelTypeIssue(
        KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "references",
        "Invalid reference collection limits.",
      ),
    );

    return createKernelTypeValidationResult(issues);
  }

  if (
    !Array.isArray(references) ||
    references.length < minimum ||
    references.length > maximum
  ) {
    issues.push(
      createKernelTypeIssue(
        KERNEL_VALIDATION_CODE.INVALID_REFERENCE,
        "references",
        "Reference collection violates its limits.",
      ),
    );

    return createKernelTypeValidationResult(issues);
  }

  for (let index = 0; index < references.length; index += 1) {
    const reference = references[index];
    const report = validateKernelReference(reference);

    if (!report.valid) {
      issues.push(
        ...report.issues.map((issue) => ({
          ...issue,
          path: `references[${index}].${issue.path}`,
        })),
      );

      continue;
    }

    const key = getKernelReferenceKey(reference);

    if (identifiers.has(key)) {
      issues.push(
        createKernelTypeIssue(
          KERNEL_VALIDATION_CODE.DUPLICATE_REFERENCE,
          `references[${index}]`,
          "Duplicate reference detected.",
        ),
      );
    }

    identifiers.add(key);
  }

  return createKernelTypeValidationResult(issues, {
    referenceCount: references.length,
    referencesResolved: false,
  });
}

/* =========================================================
 * GEOMETRY DESCRIPTORS
 * ======================================================= */

export function validateKernelGeometryDescriptor(descriptor) {
  const serialization = validateKernelSerializableData(descriptor);

  if (!serialization.valid) return serialization;

  const issues = [];

  if (
    validateExactFields(
      descriptor,
      [
        "id",
        "revision",
        "type",
        "representation",
        "status",
        "parameters",
        "metadata",
        "coordinates",
        "contractVersion",
        "mode",
        "executionEnabled",
        "materialized",
        "exactGeometryVerified",
      ],
      "geometry",
      issues,
    )
  ) {
    validateIdentifier(descriptor.id, "geometry.id", issues);

    validateRevision(descriptor.revision, "geometry.revision", issues);

    validateContractVersion(descriptor.contractVersion, issues);

    validateContractMode(descriptor.mode, issues);

    appendIssue(
      issues,
      isKernelGeometryType(descriptor.type),
      KERNEL_VALIDATION_CODE.INVALID_GEOMETRY,
      "geometry.type",
      "Unsupported geometry type.",
    );

    appendIssue(
      issues,
      isKernelRepresentationType(descriptor.representation),
      KERNEL_VALIDATION_CODE.INVALID_GEOMETRY,
      "geometry.representation",
      "Unsupported representation intent.",
    );

    appendIssue(
      issues,
      enumContains(KERNEL_GEOMETRY_STATUS, descriptor.status),
      KERNEL_VALIDATION_CODE.INVALID_STATUS,
      "geometry.status",
      "Unsupported geometry status.",
    );

    appendIssue(
      issues,
      isPlainObject(descriptor.parameters),
      KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
      "geometry.parameters",
      "Geometry parameters must be a plain object.",
    );

    issues.push(...validateKernelCoordinates(descriptor.coordinates).issues);

    issues.push(...validateKernelMetadata(descriptor.metadata).issues);

    ["executionEnabled", "materialized", "exactGeometryVerified"].forEach(
      (field) => {
        validateDisabledFlag(descriptor[field], `geometry.${field}`, issues);
      },
    );
  }

  return createKernelTypeValidationResult(issues, {
    parameterSemanticsVerified: false,
    topologyVerified: false,
  });
}

export function createKernelGeometryDescriptor({
  id,
  revision = 0,
  type,
  representation = KERNEL_REPRESENTATION_TYPE.DESCRIPTOR,
  parameters = {},
  metadata = {},
} = {}) {
  const descriptor = {
    id,
    revision,
    type,
    representation,
    status: KERNEL_GEOMETRY_STATUS.DECLARED,
    parameters,
    metadata,
    coordinates: KERNEL_TYPE_COORDINATES,
    contractVersion: KERNEL_CONTRACT_VERSION,
    mode: KERNEL_TYPES_MODE,
    executionEnabled: false,
    materialized: false,
    exactGeometryVerified: false,
  };

  assertValid(
    validateKernelGeometryDescriptor(descriptor),
    "Unable to create geometry descriptor.",
  );

  return immutableCopy(descriptor);
}

/* =========================================================
 * TOPOLOGY REFERENCE CONTRACTS
 * ======================================================= */

export function validateKernelTopologyReference(reference) {
  const serialization = validateKernelSerializableData(reference);

  if (!serialization.valid) return serialization;

  const issues = [];

  if (
    validateExactFields(
      reference,
      [
        "id",
        "geometryId",
        "geometryRevision",
        "type",
        "localIndex",
        "contractVersion",
        "resolved",
        "persistentNamingVerified",
      ],
      "topology",
      issues,
    )
  ) {
    validateIdentifier(reference.id, "topology.id", issues);

    validateIdentifier(reference.geometryId, "topology.geometryId", issues);

    validateRevision(
      reference.geometryRevision,
      "topology.geometryRevision",
      issues,
    );

    validateContractVersion(reference.contractVersion, issues);

    appendIssue(
      issues,
      isKernelTopologyType(reference.type),
      KERNEL_VALIDATION_CODE.INVALID_TOPOLOGY,
      "topology.type",
      "Unsupported topology type.",
    );

    appendIssue(
      issues,
      Number.isSafeInteger(reference.localIndex) && reference.localIndex >= 0,
      KERNEL_VALIDATION_CODE.INVALID_TOPOLOGY,
      "topology.localIndex",
      "Invalid topology index.",
    );

    validateDisabledFlag(reference.resolved, "topology.resolved", issues);

    validateDisabledFlag(
      reference.persistentNamingVerified,
      "topology.persistentNamingVerified",
      issues,
    );
  }

  return createKernelTypeValidationResult(issues, {
    topologyVerified: false,
    persistentNamingVerified: false,
  });
}

export function createKernelTopologyReference({
  id,
  geometryId,
  geometryRevision = 0,
  type,
  localIndex,
} = {}) {
  const reference = {
    id,
    geometryId,
    geometryRevision,
    type,
    localIndex,
    contractVersion: KERNEL_CONTRACT_VERSION,
    resolved: false,
    persistentNamingVerified: false,
  };

  assertValid(
    validateKernelTopologyReference(reference),
    "Unable to create topology reference.",
  );

  return immutableCopy(reference);
}

/* =========================================================
 * FEATURE DESCRIPTORS
 * ======================================================= */

export function validateKernelFeatureDescriptor(descriptor) {
  const serialization = validateKernelSerializableData(descriptor);

  if (!serialization.valid) return serialization;

  const issues = [];

  if (
    validateExactFields(
      descriptor,
      [
        "id",
        "revision",
        "type",
        "label",
        "dependencies",
        "parameters",
        "metadata",
        "coordinates",
        "contractVersion",
        "mode",
        "executionEnabled",
        "generatedGeometryId",
      ],
      "feature",
      issues,
    )
  ) {
    validateIdentifier(descriptor.id, "feature.id", issues);

    validateRevision(descriptor.revision, "feature.revision", issues);

    validateContractVersion(descriptor.contractVersion, issues);

    validateContractMode(descriptor.mode, issues);

    appendIssue(
      issues,
      isKernelFeatureType(descriptor.type),
      KERNEL_VALIDATION_CODE.INVALID_FEATURE,
      "feature.type",
      "Unsupported feature type.",
    );

    appendIssue(
      issues,
      typeof descriptor.label === "string" &&
        descriptor.label.trim().length > 0 &&
        descriptor.label.length <= KERNEL_TYPE_LIMITS.maximumLabelLength,
      KERNEL_VALIDATION_CODE.INVALID_FEATURE,
      "feature.label",
      "Invalid feature label.",
    );

    appendIssue(
      issues,
      isPlainObject(descriptor.parameters),
      KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
      "feature.parameters",
      "Feature parameters must be a plain object.",
    );

    const dependencies = validateKernelReferences(descriptor.dependencies, {
      maximum: KERNEL_TYPE_LIMITS.maximumDependencies,
    });

    issues.push(...dependencies.issues);

    if (dependencies.valid) {
      descriptor.dependencies.forEach((reference) => {
        appendIssue(
          issues,
          !(
            reference.type === KERNEL_REFERENCE_TYPE.FEATURE &&
            reference.id === descriptor.id
          ),
          KERNEL_VALIDATION_CODE.INVALID_REFERENCE,
          "feature.dependencies",
          "A feature cannot depend on itself.",
        );
      });
    }

    issues.push(...validateKernelCoordinates(descriptor.coordinates).issues);

    issues.push(...validateKernelMetadata(descriptor.metadata).issues);

    validateDisabledFlag(
      descriptor.executionEnabled,
      "feature.executionEnabled",
      issues,
    );

    appendIssue(
      issues,
      descriptor.generatedGeometryId === null,
      KERNEL_VALIDATION_CODE.EXECUTION_DISABLED,
      "feature.generatedGeometryId",
      "Generated geometry is not supported.",
    );
  }

  return createKernelTypeValidationResult(issues, {
    dependencyGraphVerified: false,
    parameterSemanticsVerified: false,
    featureExecuted: false,
  });
}

export function createKernelFeatureDescriptor({
  id,
  revision = 0,
  type,
  label = "CAD Feature",
  dependencies = [],
  parameters = {},
  metadata = {},
} = {}) {
  const descriptor = {
    id,
    revision,
    type,
    label,
    dependencies,
    parameters,
    metadata,
    coordinates: KERNEL_TYPE_COORDINATES,
    contractVersion: KERNEL_CONTRACT_VERSION,
    mode: KERNEL_TYPES_MODE,
    executionEnabled: false,
    generatedGeometryId: null,
  };

  assertValid(
    validateKernelFeatureDescriptor(descriptor),
    "Unable to create feature descriptor.",
  );

  return immutableCopy(descriptor);
}

/* =========================================================
 * OPERATION DESCRIPTORS
 * ======================================================= */

export function getKernelOperationDefinition(type) {
  if (!isKernelOperationType(type)) return null;

  return KERNEL_OPERATION_DEFINITIONS[type] ?? null;
}

export function validateKernelOperationDescriptor(descriptor) {
  const serialization = validateKernelSerializableData(descriptor);

  if (!serialization.valid) return serialization;

  const issues = [];

  if (
    validateExactFields(
      descriptor,
      [
        "id",
        "type",
        "category",
        "references",
        "payload",
        "metadata",
        "coordinates",
        "contractVersion",
        "mode",
        "executionEnabled",
      ],
      "operation",
      issues,
    )
  ) {
    validateIdentifier(descriptor.id, "operation.id", issues);

    validateContractVersion(descriptor.contractVersion, issues);

    validateContractMode(descriptor.mode, issues);

    const definition = getKernelOperationDefinition(descriptor.type);

    appendIssue(
      issues,
      definition !== null,
      KERNEL_VALIDATION_CODE.INVALID_OPERATION,
      "operation.type",
      "Unsupported kernel operation.",
    );

    if (definition) {
      appendIssue(
        issues,
        descriptor.category === definition.category,
        KERNEL_VALIDATION_CODE.INVALID_OPERATION,
        "operation.category",
        "Operation category does not match its type.",
      );

      issues.push(
        ...validateKernelReferences(descriptor.references, {
          minimum: definition.minimumReferences,
          maximum: definition.maximumReferences,
        }).issues,
      );
    }

    appendIssue(
      issues,
      isPlainObject(descriptor.payload),
      KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
      "operation.payload",
      "Operation payload must be a plain object.",
    );

    issues.push(...validateKernelCoordinates(descriptor.coordinates).issues);

    issues.push(...validateKernelMetadata(descriptor.metadata).issues);

    validateDisabledFlag(
      descriptor.executionEnabled,
      "operation.executionEnabled",
      issues,
    );
  }

  return createKernelTypeValidationResult(issues, {
    operationPayloadSemanticsVerified: false,
    referenceRolesVerified: false,
    executable: false,
  });
}

export function createKernelOperationDescriptor({
  id,
  type,
  references = [],
  payload = {},
  metadata = {},
} = {}) {
  const definition = getKernelOperationDefinition(type);

  const descriptor = {
    id,
    type,
    category: definition?.category ?? null,
    references,
    payload,
    metadata,
    coordinates: KERNEL_TYPE_COORDINATES,
    contractVersion: KERNEL_CONTRACT_VERSION,
    mode: KERNEL_TYPES_MODE,
    executionEnabled: false,
  };

  assertValid(
    validateKernelOperationDescriptor(descriptor),
    "Unable to create operation descriptor.",
  );

  return immutableCopy(descriptor);
}

/* =========================================================
 * WORKSPACE REVISION CONTEXT
 * ======================================================= */

export function validateKernelRequestContext(context) {
  const serialization = validateKernelSerializableData(context);

  if (!serialization.valid) return serialization;

  const issues = [];

  if (
    validateExactFields(
      context,
      [
        "workspaceId",
        "workspaceRevision",
        "requestSequence",
        "expectedReferences",
        "coordinates",
        "workspaceVerified",
        "authorizationVerified",
      ],
      "context",
      issues,
    )
  ) {
    validateIdentifier(context.workspaceId, "context.workspaceId", issues);

    validateRevision(
      context.workspaceRevision,
      "context.workspaceRevision",
      issues,
    );

    validateRevision(
      context.requestSequence,
      "context.requestSequence",
      issues,
    );

    issues.push(...validateKernelReferences(context.expectedReferences).issues);

    issues.push(...validateKernelCoordinates(context.coordinates).issues);

    validateDisabledFlag(
      context.workspaceVerified,
      "context.workspaceVerified",
      issues,
    );

    validateDisabledFlag(
      context.authorizationVerified,
      "context.authorizationVerified",
      issues,
    );
  }

  return createKernelTypeValidationResult(issues);
}

export function createKernelRequestContext({
  workspaceId,
  workspaceRevision = 0,
  requestSequence = 0,
  expectedReferences = [],
} = {}) {
  const context = {
    workspaceId,
    workspaceRevision,
    requestSequence,
    expectedReferences,
    coordinates: KERNEL_TYPE_COORDINATES,
    workspaceVerified: false,
    authorizationVerified: false,
  };

  assertValid(
    validateKernelRequestContext(context),
    "Unable to create kernel request context.",
  );

  return immutableCopy(context);
}

/* =========================================================
 * REQUEST DESCRIPTORS
 * ======================================================= */

export function validateKernelRequest(request) {
  const serialization = validateKernelSerializableData(request);

  if (!serialization.valid) return serialization;

  const issues = [];

  if (
    validateExactFields(
      request,
      [
        "id",
        "operation",
        "context",
        "status",
        "contractVersion",
        "mode",
        "executionEnabled",
        "dispatchEnabled",
      ],
      "request",
      issues,
    )
  ) {
    validateIdentifier(request.id, "request.id", issues);

    validateContractVersion(request.contractVersion, issues);

    validateContractMode(request.mode, issues);

    const operationReport = validateKernelOperationDescriptor(
      request.operation,
    );

    const contextReport = validateKernelRequestContext(request.context);

    issues.push(...operationReport.issues);
    issues.push(...contextReport.issues);

    appendIssue(
      issues,
      isKernelRequestStatus(request.status),
      KERNEL_VALIDATION_CODE.INVALID_STATUS,
      "request.status",
      "Unsupported request status.",
    );

    if (operationReport.valid && contextReport.valid) {
      const expectedReferences = new Map(
        request.context.expectedReferences.map((reference) => [
          getKernelReferenceKey(reference),
          reference.revision,
        ]),
      );

      request.operation.references.forEach((reference) => {
        const key = getKernelReferenceKey(reference);

        if (!expectedReferences.has(key)) {
          issues.push(
            createKernelTypeIssue(
              KERNEL_VALIDATION_CODE.MISSING_REFERENCE,
              "request.context.expectedReferences",
              `Missing reference: ${key}.`,
            ),
          );
        } else if (expectedReferences.get(key) !== reference.revision) {
          issues.push(
            createKernelTypeIssue(
              KERNEL_VALIDATION_CODE.STALE_REVISION,
              "request.context.expectedReferences",
              `Reference revision mismatch: ${key}.`,
            ),
          );
        }
      });
    }

    validateDisabledFlag(
      request.executionEnabled,
      "request.executionEnabled",
      issues,
    );

    validateDisabledFlag(
      request.dispatchEnabled,
      "request.dispatchEnabled",
      issues,
    );
  }

  return createKernelTypeValidationResult(issues, {
    liveWorkspaceVerified: false,
    authorizationVerified: false,
    dispatchEnabled: false,
  });
}

export function createKernelRequest({ id, operation, context } = {}) {
  const request = {
    id,
    operation,
    context,
    status: KERNEL_REQUEST_STATUS.DECLARED,
    contractVersion: KERNEL_CONTRACT_VERSION,
    mode: KERNEL_TYPES_MODE,
    executionEnabled: false,
    dispatchEnabled: false,
  };

  assertValid(
    validateKernelRequest(request),
    "Unable to create kernel request.",
  );

  return immutableCopy(request);
}

/* =========================================================
 * REQUEST LIFECYCLE VALIDATION
 * ======================================================= */

export function getKernelRequestTransitions(status) {
  if (!isKernelRequestStatus(status)) {
    return Object.freeze([]);
  }

  return KERNEL_REQUEST_TRANSITIONS[status];
}

export function isKernelTerminalRequestStatus(status) {
  return (
    isKernelRequestStatus(status) &&
    getKernelRequestTransitions(status).length === 0
  );
}

export function canTransitionKernelRequest(currentStatus, nextStatus) {
  return (
    isKernelRequestStatus(currentStatus) &&
    isKernelRequestStatus(nextStatus) &&
    getKernelRequestTransitions(currentStatus).includes(nextStatus)
  );
}

export function validateKernelRequestTransition(currentStatus, nextStatus) {
  const issues = [];

  appendIssue(
    issues,
    canTransitionKernelRequest(currentStatus, nextStatus),
    KERNEL_VALIDATION_CODE.INVALID_TRANSITION,
    "status",
    "Unsupported kernel request transition.",
  );

  return createKernelTypeValidationResult(issues);
}

export function createKernelRequestTransition(request, nextStatus) {
  assertValid(validateKernelRequest(request), "Invalid kernel request.");

  assertValid(
    validateKernelRequestTransition(request.status, nextStatus),
    "Invalid kernel request transition.",
  );

  const nextRequest = {
    ...request,
    status: nextStatus,
  };

  assertValid(
    validateKernelRequest(nextRequest),
    "Invalid transitioned request.",
  );

  return immutableCopy(nextRequest);
}

/* =========================================================
 * REVISION COMPATIBILITY
 *
 * Compares supplied descriptors only.
 * Does not inspect the live workspace.
 * ======================================================= */

export function validateKernelRequestRevision(request, context) {
  const requestReport = validateKernelRequest(request);
  const contextReport = validateKernelRequestContext(context);

  const issues = [...requestReport.issues, ...contextReport.issues];

  if (requestReport.valid && contextReport.valid) {
    appendIssue(
      issues,
      request.context.workspaceId === context.workspaceId,
      KERNEL_VALIDATION_CODE.INVALID_REFERENCE,
      "workspaceId",
      "Workspace identity mismatch.",
    );

    appendIssue(
      issues,
      request.context.workspaceRevision === context.workspaceRevision,
      KERNEL_VALIDATION_CODE.STALE_REVISION,
      "workspaceRevision",
      "Workspace revision mismatch.",
    );

    appendIssue(
      issues,
      request.context.requestSequence === context.requestSequence,
      KERNEL_VALIDATION_CODE.STALE_REVISION,
      "requestSequence",
      "Request sequence mismatch.",
    );

    const currentReferences = new Map(
      context.expectedReferences.map((reference) => [
        getKernelReferenceKey(reference),
        reference.revision,
      ]),
    );

    request.context.expectedReferences.forEach((reference) => {
      const key = getKernelReferenceKey(reference);

      appendIssue(
        issues,
        currentReferences.has(key) &&
          currentReferences.get(key) === reference.revision,
        KERNEL_VALIDATION_CODE.STALE_REVISION,
        "expectedReferences",
        `Missing or stale reference: ${key}.`,
      );
    });
  }

  return createKernelTypeValidationResult(issues, {
    stale: issues.some(
      (issue) => issue.code === KERNEL_VALIDATION_CODE.STALE_REVISION,
    ),
    liveWorkspaceVerified: false,
    contentIdentityVerified: false,
  });
}

/* =========================================================
 * TESSELLATION RESOURCE DESCRIPTORS
 *
 * Counts only. No mesh buffers or generated geometry.
 * ======================================================= */

export function validateKernelMeshBudget(budget) {
  const serialization = validateKernelSerializableData(budget);

  if (!serialization.valid) return serialization;

  const issues = [];

  if (
    validateExactFields(
      budget,
      ["vertexCount", "triangleCount", "indexCount", "generated"],
      "meshBudget",
      issues,
    )
  ) {
    const fields = {
      vertexCount: KERNEL_TYPE_LIMITS.maximumPreviewVertices,
      triangleCount: KERNEL_TYPE_LIMITS.maximumPreviewTriangles,
      indexCount: KERNEL_TYPE_LIMITS.maximumPreviewIndices,
    };

    Object.entries(fields).forEach(([key, maximum]) => {
      appendIssue(
        issues,
        Number.isSafeInteger(budget[key]) &&
          budget[key] >= 0 &&
          budget[key] <= maximum,
        KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        `meshBudget.${key}`,
        "Mesh count violates the resource limit.",
      );
    });

    appendIssue(
      issues,
      budget.indexCount === budget.triangleCount * 3,
      KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
      "meshBudget.indexCount",
      "Indexed triangles require three indices each.",
    );

    appendIssue(
      issues,
      budget.triangleCount === 0 || budget.vertexCount >= 3,
      KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
      "meshBudget.vertexCount",
      "A triangle requires at least three vertices.",
    );

    validateDisabledFlag(budget.generated, "meshBudget.generated", issues);
  }

  return createKernelTypeValidationResult(issues, {
    meshVerified: false,
    tessellationExecuted: false,
  });
}

export function createKernelMeshBudget({
  vertexCount = 0,
  triangleCount = 0,
  indexCount = triangleCount * 3,
} = {}) {
  const budget = {
    vertexCount,
    triangleCount,
    indexCount,
    generated: false,
  };

  assertValid(
    validateKernelMeshBudget(budget),
    "Unable to create mesh budget.",
  );

  return immutableCopy(budget);
}

/* =========================================================
 * RESULT DESCRIPTORS
 *
 * Successful execution results are intentionally unsupported.
 * ======================================================= */

export function validateKernelResult(result) {
  const serialization = validateKernelSerializableData(result);

  if (!serialization.valid) return serialization;

  const issues = [];

  if (
    validateExactFields(
      result,
      [
        "requestId",
        "operationId",
        "workspaceId",
        "workspaceRevision",
        "status",
        "code",
        "message",
        "outputs",
        "contractVersion",
        "mode",
        "executed",
        "executionEnabled",
        "geometryGenerated",
        "workspaceMutated",
        "technicalAcceptanceGranted",
      ],
      "result",
      issues,
    )
  ) {
    ["requestId", "operationId", "workspaceId"].forEach((field) => {
      validateIdentifier(result[field], `result.${field}`, issues);
    });

    validateRevision(
      result.workspaceRevision,
      "result.workspaceRevision",
      issues,
    );

    validateContractVersion(result.contractVersion, issues);

    validateContractMode(result.mode, issues);

    appendIssue(
      issues,
      isKernelResultStatus(result.status),
      KERNEL_VALIDATION_CODE.INVALID_STATUS,
      "result.status",
      "Successful execution results are unsupported.",
    );

    const allowedCodes = {
      [KERNEL_RESULT_STATUS.BLOCKED]: KERNEL_VALIDATION_CODE.EXECUTION_DISABLED,
      [KERNEL_RESULT_STATUS.INVALID]: KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
      [KERNEL_RESULT_STATUS.CANCELLED]:
        KERNEL_VALIDATION_CODE.EXECUTION_DISABLED,
      [KERNEL_RESULT_STATUS.STALE]: KERNEL_VALIDATION_CODE.STALE_REVISION,
    };

    appendIssue(
      issues,
      isKernelResultStatus(result.status) &&
        result.code === allowedCodes[result.status],
      KERNEL_VALIDATION_CODE.INVALID_RESULT,
      "result.code",
      "Result code does not match its status.",
    );

    appendIssue(
      issues,
      typeof result.message === "string" &&
        result.message.trim().length > 0 &&
        result.message.length <= KERNEL_TYPE_LIMITS.maximumMessageLength,
      KERNEL_VALIDATION_CODE.INVALID_RESULT,
      "result.message",
      "Invalid result message.",
    );

    appendIssue(
      issues,
      Array.isArray(result.outputs) && result.outputs.length === 0,
      KERNEL_VALIDATION_CODE.EXECUTION_DISABLED,
      "result.outputs",
      "Generated outputs are prohibited.",
    );

    [
      "executed",
      "executionEnabled",
      "geometryGenerated",
      "workspaceMutated",
      "technicalAcceptanceGranted",
    ].forEach((field) => {
      validateDisabledFlag(result[field], `result.${field}`, issues);
    });
  }

  return createKernelTypeValidationResult(issues);
}

export function createBlockedKernelResult(
  request,
  message = "CAD kernel execution is disabled in contract-only mode.",
) {
  assertValid(
    validateKernelRequest(request),
    "Cannot create a result for an invalid request.",
  );

  const result = {
    requestId: request.id,
    operationId: request.operation.id,
    workspaceId: request.context.workspaceId,
    workspaceRevision: request.context.workspaceRevision,
    status: KERNEL_RESULT_STATUS.BLOCKED,
    code: KERNEL_VALIDATION_CODE.EXECUTION_DISABLED,
    message,
    outputs: [],
    contractVersion: KERNEL_CONTRACT_VERSION,
    mode: KERNEL_TYPES_MODE,
    executed: false,
    executionEnabled: false,
    geometryGenerated: false,
    workspaceMutated: false,
    technicalAcceptanceGranted: false,
  };

  assertValid(
    validateKernelResult(result),
    "Unable to create blocked kernel result.",
  );

  return immutableCopy(result);
}

export function validateKernelResultCompatibility(result, request) {
  const resultReport = validateKernelResult(result);
  const requestReport = validateKernelRequest(request);

  const issues = [...resultReport.issues, ...requestReport.issues];

  if (resultReport.valid && requestReport.valid) {
    const comparisons = [
      ["requestId", result.requestId, request.id],
      ["operationId", result.operationId, request.operation.id],
      ["workspaceId", result.workspaceId, request.context.workspaceId],
      [
        "workspaceRevision",
        result.workspaceRevision,
        request.context.workspaceRevision,
      ],
    ];

    comparisons.forEach(([field, actual, expected]) => {
      appendIssue(
        issues,
        actual === expected,
        KERNEL_VALIDATION_CODE.INVALID_RESULT,
        `result.${field}`,
        "Result does not match its request.",
      );
    });
  }

  return createKernelTypeValidationResult(issues, {
    executionVerified: false,
    originAuthenticated: false,
  });
}

/* =========================================================
 * REQUEST COLLECTION VALIDATION
 * ======================================================= */

export function validateKernelRequestCollection(requests) {
  const serialization = validateKernelSerializableData(requests);

  if (!serialization.valid) return serialization;

  const issues = [];

  if (
    !Array.isArray(requests) ||
    requests.length === 0 ||
    requests.length > KERNEL_TYPE_LIMITS.maximumOperationsPerBatch
  ) {
    issues.push(
      createKernelTypeIssue(
        KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "requests",
        "Invalid request collection size.",
      ),
    );

    return createKernelTypeValidationResult(issues);
  }

  const requestIds = new Set();
  const operationIds = new Set();

  let workspaceId = null;
  let workspaceRevision = null;
  let previousSequence = null;

  requests.forEach((request, index) => {
    const report = validateKernelRequest(request);

    if (!report.valid) {
      issues.push(...report.issues);
      return;
    }

    appendIssue(
      issues,
      !requestIds.has(request.id),
      KERNEL_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
      `requests[${index}].id`,
      "Duplicate request identifier.",
    );

    appendIssue(
      issues,
      !operationIds.has(request.operation.id),
      KERNEL_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
      `requests[${index}].operation.id`,
      "Duplicate operation identifier.",
    );

    requestIds.add(request.id);
    operationIds.add(request.operation.id);

    if (workspaceId === null) {
      workspaceId = request.context.workspaceId;
      workspaceRevision = request.context.workspaceRevision;
    }

    appendIssue(
      issues,
      request.context.workspaceId === workspaceId &&
        request.context.workspaceRevision === workspaceRevision,
      KERNEL_VALIDATION_CODE.STALE_REVISION,
      `requests[${index}].context`,
      "Requests must share one workspace revision.",
    );

    appendIssue(
      issues,
      previousSequence === null ||
        request.context.requestSequence > previousSequence,
      KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
      `requests[${index}].context.requestSequence`,
      "Request sequences must increase.",
    );

    previousSequence = request.context.requestSequence;
  });

  return createKernelTypeValidationResult(issues, {
    requestCount: requests.length,
    atomicExecutionEnabled: false,
    transactionCreated: false,
    dispatchEnabled: false,
  });
}

/* =========================================================
 * SAFE FACTORY WRAPPERS
 * ======================================================= */

function tryCreate(factory, input) {
  try {
    return deepFreeze({
      ok: true,
      value: factory(input),
      issues: [],
      executionEnabled: false,
    });
  } catch (error) {
    return deepFreeze({
      ok: false,
      value: null,
      issues:
        error instanceof KernelTypeError
          ? error.issues
          : [
              createKernelTypeIssue(
                KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
                "$",
                "Descriptor creation failed.",
              ),
            ],
      executionEnabled: false,
    });
  }
}

export function tryCreateKernelReference(input) {
  return tryCreate(createKernelReference, input);
}

export function tryCreateKernelGeometryDescriptor(input) {
  return tryCreate(createKernelGeometryDescriptor, input);
}

export function tryCreateKernelTopologyReference(input) {
  return tryCreate(createKernelTopologyReference, input);
}

export function tryCreateKernelFeatureDescriptor(input) {
  return tryCreate(createKernelFeatureDescriptor, input);
}

export function tryCreateKernelOperationDescriptor(input) {
  return tryCreate(createKernelOperationDescriptor, input);
}

export function tryCreateKernelRequestContext(input) {
  return tryCreate(createKernelRequestContext, input);
}

export function tryCreateKernelRequest(input) {
  return tryCreate(createKernelRequest, input);
}

/* =========================================================
 * DEPENDENCY COMPATIBILITY INSPECTION
 *
 * Namespace imports avoid assuming unverified named exports.
 * Export presence does not establish semantic compatibility.
 * ======================================================= */

export function inspectKernelTypeDependencies() {
  const dependencies = [
    {
      name: "cadKernelConfig.js",
      expectedExport: "kernelConfig",
      module: kernelConfigModule,
    },
    {
      name: "cadKernelConstants.js",
      expectedExport: "kernelConstants",
      module: kernelConstantsModule,
    },
    {
      name: "cadKernelUtils.js",
      expectedExport: null,
      module: kernelUtilsModule,
    },
  ];

  return deepFreeze(
    dependencies.map((dependency) => ({
      name: dependency.name,
      available: Object.keys(dependency.module).length > 0,
      expectedExport: dependency.expectedExport,
      expectedExportAvailable:
        dependency.expectedExport === null
          ? null
          : hasOwn(dependency.module, dependency.expectedExport),
      exports: Object.keys(dependency.module).sort(),
      semanticCompatibilityVerified: false,
      runtimeIntegrationVerified: false,
      status: "unverified",
    })),
  );
}

export function validateKernelTypesCompatibility() {
  const dependencies = inspectKernelTypeDependencies();
  const issues = [];

  dependencies.forEach((dependency) => {
    appendIssue(
      issues,
      dependency.available && dependency.expectedExportAvailable !== false,
      KERNEL_VALIDATION_CODE.INTEGRATION_UNVERIFIED,
      dependency.name,
      "Expected upstream exports are unavailable.",
    );
  });

  issues.push(
    createKernelTypeIssue(
      KERNEL_VALIDATION_CODE.INTEGRATION_UNVERIFIED,
      "upstreamContracts",
      "Upstream semantic compatibility requires source inspection.",
    ),
  );

  return createKernelTypeValidationResult(issues, {
    dependencies,
    status: "unverified",
    integrationVerified: false,
  });
}

/* =========================================================
 * EXECUTION RESTRICTION ACCESSORS
 * ======================================================= */

export function isKernelExecutionEnabled() {
  return false;
}

export function isKernelInitializationEnabled() {
  return false;
}

export function isKernelGeometryGenerationEnabled() {
  return false;
}

export function isKernelWorkerExecutionEnabled() {
  return false;
}

export function isKernelTechnicalAcceptanceGranted() {
  return false;
}

export function isKernelOperationSupported(type) {
  return isKernelOperationType(type);
}

export function isKernelOperationExecutable() {
  return false;
}

export function getKernelTypeRestrictions() {
  return KERNEL_TYPE_RESTRICTIONS;
}

export function getKernelTypeExecutionStatus() {
  return deepFreeze({
    phase: KERNEL_TYPES_PHASE,
    version: KERNEL_TYPES_VERSION,
    mode: KERNEL_TYPES_MODE,
    initializationEnabled: false,
    executionEnabled: false,
    dispatchEnabled: false,
    workerExecutionEnabled: false,
    geometryGenerationEnabled: false,
    exactGeometryVerified: false,
    technicalAcceptanceGranted: false,
    runtimeVerified: false,
    restrictions: KERNEL_TYPE_RESTRICTIONS,
  });
}

/* =========================================================
 * SELF-CHECK FIXTURES
 *
 * Pure descriptor fixtures only.
 * No test files or external dependencies.
 * ======================================================= */

function createKernelTypeFixture() {
  const reference = createKernelReference({
    id: "fixture-sketch-001",
    type: KERNEL_REFERENCE_TYPE.SKETCH,
    revision: 1,
  });

  const operation = createKernelOperationDescriptor({
    id: "fixture-operation-001",
    type: KERNEL_OPERATION_TYPE.EXTRUDE,
    references: [reference],
    payload: {
      distance: 10,
    },
  });

  const context = createKernelRequestContext({
    workspaceId: "fixture-workspace",
    workspaceRevision: 1,
    requestSequence: 1,
    expectedReferences: [reference],
  });

  const request = createKernelRequest({
    id: "fixture-request-001",
    operation,
    context,
  });

  return {
    reference,
    operation,
    context,
    request,
  };
}

/* =========================================================
 * SELF-CHECKS
 * ======================================================= */

export function runKernelTypesSelfChecks() {
  const checks = [];

  function check(id, label, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        id,
        label,
        passed,
        status: passed ? "passed" : "failed",
        error: null,
      });
    } catch (error) {
      checks.push({
        id,
        label,
        passed: false,
        status: "failed",
        error:
          error instanceof Error
            ? error.message
            : "Unknown self-check failure.",
      });
    }
  }

  check(
    "KT-001",
    "Coordinate contract",
    () => validateKernelCoordinates(KERNEL_TYPE_COORDINATES).valid,
  );

  check(
    "KT-002",
    "Reject incorrect units",
    () =>
      !validateKernelCoordinates({
        ...KERNEL_TYPE_COORDINATES,
        lengthUnit: "cm",
      }).valid,
  );

  check("KT-003", "Valid identifier", () =>
    isKernelIdentifier("kernel-object-001"),
  );

  check(
    "KT-004",
    "Reject reserved identifier",
    () => !isKernelIdentifier("__proto__"),
  );

  check("KT-005", "Reject negative revision", () => !isKernelRevision(-1));

  check(
    "KT-006",
    "Reject unsafe revision",
    () => !isKernelRevision(Number.MAX_SAFE_INTEGER + 1),
  );

  check("KT-007", "Valid vector", () =>
    isKernelVector3(createKernelVector3(1, 2, 3)),
  );

  check(
    "KT-008",
    "Reject non-finite number",
    () =>
      !validateKernelSerializableData({
        value: Infinity,
      }).valid,
  );

  check(
    "KT-009",
    "Reject native object",
    () => !validateKernelSerializableData(new Date()).valid,
  );

  check(
    "KT-010",
    "Reject function",
    () =>
      !validateKernelSerializableData({
        callback: () => {},
      }).valid,
  );

  check("KT-011", "Reject circular data", () => {
    const value = {};

    value.self = value;

    return !validateKernelSerializableData(value).valid;
  });

  check("KT-012", "Reject accessor property", () => {
    const value = {
      get property() {
        throw new Error("Getter must not execute.");
      },
    };

    return !validateKernelSerializableData(value).valid;
  });

  check(
    "KT-013",
    "Reject sparse array",
    () => !validateKernelSerializableData(new Array(3)).valid,
  );

  check(
    "KT-014",
    "Reject oversized data",
    () =>
      !validateKernelSerializableData("x".repeat(100), { maximumBytes: 10 })
        .valid,
  );

  check("KT-015", "Create reference", () => {
    const { reference } = createKernelTypeFixture();

    return validateKernelReference(reference).valid;
  });

  check("KT-016", "Reject duplicate references", () => {
    const { reference } = createKernelTypeFixture();

    return !validateKernelReferences([reference, reference]).valid;
  });

  check("KT-017", "Create geometry descriptor", () => {
    const geometry = createKernelGeometryDescriptor({
      id: "geometry-001",
      type: KERNEL_GEOMETRY_TYPE.SOLID,
      parameters: {
        radius: 5,
        height: 10,
      },
    });

    return (
      validateKernelGeometryDescriptor(geometry).valid &&
      geometry.materialized === false
    );
  });

  check("KT-018", "Create topology reference", () => {
    const reference = createKernelTopologyReference({
      id: "edge-001",
      geometryId: "geometry-001",
      type: KERNEL_TOPOLOGY_TYPE.EDGE,
      localIndex: 0,
    });

    return validateKernelTopologyReference(reference).valid;
  });

  check(
    "KT-019",
    "Reject negative topology index",
    () =>
      !tryCreateKernelTopologyReference({
        id: "edge-001",
        geometryId: "geometry-001",
        type: KERNEL_TOPOLOGY_TYPE.EDGE,
        localIndex: -1,
      }).ok,
  );

  check("KT-020", "Create feature descriptor", () => {
    const feature = createKernelFeatureDescriptor({
      id: "feature-001",
      type: KERNEL_FEATURE_TYPE.EXTRUDE,
    });

    return (
      validateKernelFeatureDescriptor(feature).valid &&
      feature.generatedGeometryId === null
    );
  });

  check(
    "KT-021",
    "Reject feature self-dependency",
    () =>
      !tryCreateKernelFeatureDescriptor({
        id: "feature-001",
        type: KERNEL_FEATURE_TYPE.EXTRUDE,
        dependencies: [
          createKernelReference({
            id: "feature-001",
            type: KERNEL_REFERENCE_TYPE.FEATURE,
          }),
        ],
      }).ok,
  );

  check("KT-022", "Create operation descriptor", () => {
    const { operation } = createKernelTypeFixture();

    return validateKernelOperationDescriptor(operation).valid;
  });

  check(
    "KT-023",
    "Reject unsupported operation",
    () =>
      !tryCreateKernelOperationDescriptor({
        id: "operation-001",
        type: "kernel.unknown",
      }).ok,
  );

  check(
    "KT-024",
    "Reject missing operation references",
    () =>
      !tryCreateKernelOperationDescriptor({
        id: "operation-001",
        type: KERNEL_OPERATION_TYPE.EXTRUDE,
        references: [],
      }).ok,
  );

  check("KT-025", "Create request", () => {
    const { request } = createKernelTypeFixture();

    return validateKernelRequest(request).valid;
  });

  check("KT-026", "Reject execution flag", () => {
    const { request } = createKernelTypeFixture();

    return !validateKernelRequest({
      ...request,
      executionEnabled: true,
    }).valid;
  });

  check("KT-027", "Reject missing expected reference", () => {
    const { request } = createKernelTypeFixture();

    return !validateKernelRequest({
      ...request,
      context: {
        ...request.context,
        expectedReferences: [],
      },
    }).valid;
  });

  check("KT-028", "Reject stale reference revision", () => {
    const { request, reference } = createKernelTypeFixture();

    return !validateKernelRequest({
      ...request,
      context: {
        ...request.context,
        expectedReferences: [
          {
            ...reference,
            revision: 2,
          },
        ],
      },
    }).valid;
  });

  check("KT-029", "Valid request transition", () => {
    const { request } = createKernelTypeFixture();

    const next = createKernelRequestTransition(
      request,
      KERNEL_REQUEST_STATUS.VALIDATED,
    );

    return (
      next.status === KERNEL_REQUEST_STATUS.VALIDATED &&
      request.status === KERNEL_REQUEST_STATUS.DECLARED
    );
  });

  check(
    "KT-030",
    "Reject terminal transition",
    () =>
      !canTransitionKernelRequest(
        KERNEL_REQUEST_STATUS.BLOCKED,
        KERNEL_REQUEST_STATUS.DECLARED,
      ),
  );

  check(
    "KT-031",
    "Reject executing status",
    () => !isKernelRequestStatus("executing"),
  );

  check("KT-032", "Detect stale workspace revision", () => {
    const { request, context } = createKernelTypeFixture();

    return validateKernelRequestRevision(request, {
      ...context,
      workspaceRevision: 2,
    }).stale;
  });

  check(
    "KT-033",
    "Validate mesh budget",
    () =>
      validateKernelMeshBudget(
        createKernelMeshBudget({
          vertexCount: 3,
          triangleCount: 1,
        }),
      ).valid,
  );

  check(
    "KT-034",
    "Reject excessive mesh budget",
    () =>
      !validateKernelMeshBudget({
        vertexCount: 999999999,
        triangleCount: 1,
        indexCount: 3,
        generated: false,
      }).valid,
  );

  check("KT-035", "Create blocked result", () => {
    const { request } = createKernelTypeFixture();

    const result = createBlockedKernelResult(request);

    return (
      validateKernelResult(result).valid &&
      result.executed === false &&
      result.outputs.length === 0
    );
  });

  check("KT-036", "Reject successful result", () => {
    const { request } = createKernelTypeFixture();

    return !validateKernelResult({
      ...createBlockedKernelResult(request),
      status: "success",
    }).valid;
  });

  check("KT-037", "Reject generated output", () => {
    const { request } = createKernelTypeFixture();

    return !validateKernelResult({
      ...createBlockedKernelResult(request),
      outputs: [{ id: "generated-001" }],
    }).valid;
  });

  check("KT-038", "Result request compatibility", () => {
    const { request } = createKernelTypeFixture();

    return validateKernelResultCompatibility(
      createBlockedKernelResult(request),
      request,
    ).valid;
  });

  check("KT-039", "Reject duplicate request IDs", () => {
    const { request } = createKernelTypeFixture();

    return !validateKernelRequestCollection([request, request]).valid;
  });

  check("KT-040", "Immutable descriptor contracts", () => {
    const { request } = createKernelTypeFixture();

    return (
      Object.isFrozen(request) &&
      Object.isFrozen(request.operation) &&
      Object.isFrozen(request.operation.payload) &&
      Object.isFrozen(request.context.expectedReferences)
    );
  });

  check("KT-041", "All restrictions disabled", () =>
    Object.values(KERNEL_TYPE_RESTRICTIONS).every((value) => value === false),
  );

  check(
    "KT-042",
    "Execution remains disabled",
    () =>
      !isKernelExecutionEnabled() &&
      !isKernelInitializationEnabled() &&
      !isKernelGeometryGenerationEnabled() &&
      !isKernelWorkerExecutionEnabled(),
  );

  check(
    "KT-043",
    "Technical acceptance remains blocked",
    () => !isKernelTechnicalAcceptanceGranted(),
  );

  check(
    "KT-044",
    "Upstream compatibility remains unverified",
    () => !validateKernelTypesCompatibility().valid,
  );

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: KERNEL_TYPES_VERSION,
    phase: KERNEL_TYPES_PHASE,
    mode: KERNEL_TYPES_MODE,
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
    executionEnabled: false,
    browserRuntimeVerified: false,
    integrationVerified: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * DIAGNOSTICS
 * ======================================================= */

export function createKernelTypesDiagnostics({
  includeSelfChecks = false,
} = {}) {
  const compatibility = validateKernelTypesCompatibility();

  const selfChecks = includeSelfChecks ? runKernelTypesSelfChecks() : null;

  return deepFreeze({
    version: KERNEL_TYPES_VERSION,
    phase: KERNEL_TYPES_PHASE,
    contractVersion: KERNEL_CONTRACT_VERSION,
    mode: KERNEL_TYPES_MODE,

    status: "contract-only-unverified",

    coordinates: KERNEL_TYPE_COORDINATES,
    limits: KERNEL_TYPE_LIMITS,
    restrictions: KERNEL_TYPE_RESTRICTIONS,

    contracts: {
      geometryTypes: Object.keys(KERNEL_GEOMETRY_TYPE).length,
      topologyTypes: Object.keys(KERNEL_TOPOLOGY_TYPE).length,
      featureTypes: Object.keys(KERNEL_FEATURE_TYPE).length,
      operationTypes: Object.keys(KERNEL_OPERATION_TYPE).length,
      referenceTypes: Object.keys(KERNEL_REFERENCE_TYPE).length,
      requestStatuses: Object.keys(KERNEL_REQUEST_STATUS).length,
      resultStatuses: Object.keys(KERNEL_RESULT_STATUS).length,
    },

    compatibility,
    selfChecks,

    previousPhaseGates: {
      phaseThreeDeferredSteps: 5,
      phaseFourTechnicalAcceptanceGranted: false,
      phaseFiveTechnicalAcceptanceGranted: false,
      phaseFiveWorkspaceIntegrationVerified: false,
    },

    kernelInitialized: false,
    executionEnabled: false,
    workerExecutionEnabled: false,
    geometryGenerated: false,
    exactGeometryVerified: false,
    topologyVerified: false,
    workspaceMutated: false,
    projectPersistenceEnabled: false,
    runtimeIntegrationVerified: false,
    technicalAcceptanceGranted: false,
  });
}

export function getKernelTypesFailedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(report.checks.filter((check) => check.passed === false));
}

export function serializeKernelTypesReport(report) {
  assertValid(
    validateKernelSerializableData(report),
    "Invalid kernel types diagnostic report.",
  );

  return JSON.stringify(report, null, 2);
}

export function printKernelTypesReport(report) {
  return serializeKernelTypesReport(report);
}

/* =========================================================
 * AGGREGATE TYPE CONTRACT
 * ======================================================= */

export const KERNEL_TYPES = deepFreeze({
  version: KERNEL_TYPES_VERSION,
  phase: KERNEL_TYPES_PHASE,
  contractVersion: KERNEL_CONTRACT_VERSION,
  mode: KERNEL_TYPES_MODE,

  coordinates: KERNEL_TYPE_COORDINATES,
  limits: KERNEL_TYPE_LIMITS,
  restrictions: KERNEL_TYPE_RESTRICTIONS,

  geometry: KERNEL_GEOMETRY_TYPE,
  curves: KERNEL_CURVE_TYPE,
  surfaces: KERNEL_SURFACE_TYPE,
  solids: KERNEL_SOLID_TYPE,
  topology: KERNEL_TOPOLOGY_TYPE,
  representations: KERNEL_REPRESENTATION_TYPE,
  features: KERNEL_FEATURE_TYPE,
  operations: KERNEL_OPERATION_TYPE,
  operationDefinitions: KERNEL_OPERATION_DEFINITIONS,
  operationCategories: KERNEL_OPERATION_CATEGORY,
  references: KERNEL_REFERENCE_TYPE,
  booleans: KERNEL_BOOLEAN_TYPE,
  geometryStatuses: KERNEL_GEOMETRY_STATUS,
  requestStatuses: KERNEL_REQUEST_STATUS,
  resultStatuses: KERNEL_RESULT_STATUS,
  requestTransitions: KERNEL_REQUEST_TRANSITIONS,
  validationCodes: KERNEL_VALIDATION_CODE,

  executionEnabled: false,
  technicalAcceptanceGranted: false,
});

/* =========================================================
 * DEFAULT SERVICE
 * ======================================================= */

export const kernelTypesService = Object.freeze({
  types: KERNEL_TYPES,

  createVector3: createKernelVector3,

  createReference: createKernelReference,
  validateReference: validateKernelReference,
  validateReferences: validateKernelReferences,

  createGeometry: createKernelGeometryDescriptor,
  validateGeometry: validateKernelGeometryDescriptor,

  createTopologyReference: createKernelTopologyReference,
  validateTopologyReference: validateKernelTopologyReference,

  createFeature: createKernelFeatureDescriptor,
  validateFeature: validateKernelFeatureDescriptor,

  createOperation: createKernelOperationDescriptor,
  validateOperation: validateKernelOperationDescriptor,
  getOperationDefinition: getKernelOperationDefinition,

  createRequestContext: createKernelRequestContext,
  validateRequestContext: validateKernelRequestContext,

  createRequest: createKernelRequest,
  validateRequest: validateKernelRequest,
  validateRequestRevision: validateKernelRequestRevision,
  validateRequestCollection: validateKernelRequestCollection,

  canTransitionRequest: canTransitionKernelRequest,
  transitionRequest: createKernelRequestTransition,

  createBlockedResult: createBlockedKernelResult,
  validateResult: validateKernelResult,
  validateResultCompatibility: validateKernelResultCompatibility,

  createMeshBudget: createKernelMeshBudget,
  validateMeshBudget: validateKernelMeshBudget,

  validateSerializableData: validateKernelSerializableData,

  inspectDependencies: inspectKernelTypeDependencies,
  validateCompatibility: validateKernelTypesCompatibility,

  createDiagnostics: createKernelTypesDiagnostics,
  runSelfChecks: runKernelTypesSelfChecks,
  getFailedChecks: getKernelTypesFailedChecks,
  serializeReport: serializeKernelTypesReport,

  isExecutionEnabled: isKernelExecutionEnabled,
  isOperationExecutable: isKernelOperationExecutable,
  isTechnicalAcceptanceGranted: isKernelTechnicalAcceptanceGranted,

  getExecutionStatus: getKernelTypeExecutionStatus,
});

export default kernelTypesService;

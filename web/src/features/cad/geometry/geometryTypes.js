
/**
 * JewelCAD Studio
 * Phase 6.2.3 - Geometry Descriptor Types
 *
 * Immutable, serializable, contract-only geometry descriptors.
 *
 * Coordinate conventions:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * This module does not create actual CAD geometry.
 * No OpenCascade, WASM, workers, native handles,
 * workspace mutation, persistence or export.
 */

import * as geometryConfig from "../config/geometryConfig.js";

import {
  GEOMETRY_TYPE,
  GEOMETRY_CURVE_TYPE,
  GEOMETRY_SURFACE_TYPE,
  GEOMETRY_SOLID_TYPE,
  GEOMETRY_PRIMITIVE_TYPE,
  GEOMETRY_REPRESENTATION_TYPE,
  GEOMETRY_STATUS,
  GEOMETRY_LIFECYCLE_STATUS,
  GEOMETRY_REFERENCE_TYPE,
  GEOMETRY_COORDINATE_SYSTEM,
  GEOMETRY_VALIDATION_CODE,
  GEOMETRY_CONSTANTS_CONTRACT_VERSION,
  GEOMETRY_CONSTANTS_RESTRICTIONS,
  GEOMETRY_CONSTANTS_ACCEPTANCE_GATES,
  isGeometryType,
  isGeometryCurveType,
  isGeometrySurfaceType,
  isGeometrySolidType,
  isGeometryPrimitiveType,
  isGeometryRepresentationType,
  isGeometryStatus,
  isGeometryLifecycleStatus,
  isGeometryReferenceType,
  canTransitionGeometryLifecycle,
  validateGeometryConstants,
  validateGeometryConstantsConfigCompatibility,
} from "../constants/geometryConstants.js";

import * as kernelTypes from "../kernel/kernelTypes.js";

/* =========================================================
 * 01. MODULE INFORMATION
 * ======================================================= */

export const GEOMETRY_TYPES_VERSION = "1.0.0";

export const GEOMETRY_TYPES_PHASE = "6.2.3";

export const GEOMETRY_TYPES_CONTRACT_VERSION = 1;

export const GEOMETRY_TYPES_MODE = "contract-only";

export const GEOMETRY_TYPES_EXECUTION_ENABLED = false;

export const GEOMETRY_TYPES_MATERIALIZATION_ENABLED = false;

export const GEOMETRY_TYPES_ACCEPTANCE_GRANTED = false;

/* =========================================================
 * 02. INTERNAL UTILITIES
 * ======================================================= */

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(
    object,
    key,
  );
}

function isPlainObject(value) {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return (
    prototype === Object.prototype ||
    prototype === null
  );
}

function deepFreeze(value, visited = new WeakSet()) {
  if (
    value === null ||
    typeof value !== "object" ||
    visited.has(value)
  ) {
    return value;
  }

  visited.add(value);

  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(
      value,
      key,
    );

    if (descriptor && hasOwn(descriptor, "value")) {
      deepFreeze(descriptor.value, visited);
    }
  }

  return Object.freeze(value);
}

function readDataProperty(object, key) {
  if (object === null || typeof object !== "object") {
    return undefined;
  }

  const descriptor = Object.getOwnPropertyDescriptor(
    object,
    key,
  );

  return descriptor && hasOwn(descriptor, "value")
    ? descriptor.value
    : undefined;
}

function isFiniteNumber(value) {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  );
}

function isSafeRevision(value) {
  return (
    Number.isSafeInteger(value) &&
    value >= 0
  );
}

function isBoolean(value) {
  return typeof value === "boolean";
}

function isSafeKey(key) {
  return (
    typeof key === "string" &&
    key.length > 0 &&
    key.length <= 128 &&
    ![
      "__proto__",
      "prototype",
      "constructor",
      "toJSON",
    ].includes(key)
  );
}

const EMPTY_ARRAY = Object.freeze([]);

const CODE = GEOMETRY_VALIDATION_CODE;

/* =========================================================
 * 03. RESOURCE LIMITS
 * ======================================================= */

/**
 * Conservative descriptor-level limits.
 *
 * These limits do not represent native CAD memory budgets.
 * Actual upstream configuration compatibility must be
 * verified before technical acceptance.
 */

export const GEOMETRY_TYPES_LIMITS = deepFreeze({
  maximumIdentifierLength: 128,

  maximumLabelLength: 256,

  maximumMetadataBytes: 16384,

  maximumDescriptorBytes: 1048576,

  maximumCollectionBytes: 4194304,

  maximumPayloadDepth: 20,

  maximumPayloadNodes: 100000,

  maximumObjectFields: 256,

  maximumArrayLength: 10000,

  maximumStringLength: 16384,

  maximumCoordinateMagnitude: 100000,

  minimumLength: 0.001,

  maximumLength: 100000,

  minimumRadius: 0.001,

  maximumRadius: 50000,

  minimumAngle: 0.000001,

  maximumAngle: Math.PI * 2,

  linearTolerance: 0.000001,

  angularTolerance: 0.000001,

  maximumDescriptors: 1000,

  maximumDependencies: 1000,

  maximumCompoundMembers: 1000,

  maximumCurvePoints: 1000,

  maximumSplineDegree: 10,

  maximumSurfaceControlPoints: 4096,

  maximumIssues: 250,
});

const LIMITS = GEOMETRY_TYPES_LIMITS;

/* =========================================================
 * 04. COORDINATES AND RESTRICTIONS
 * ======================================================= */

export const GEOMETRY_TYPES_COORDINATES =
  GEOMETRY_COORDINATE_SYSTEM;

export const GEOMETRY_TYPES_RESTRICTIONS = deepFreeze({
  ...GEOMETRY_CONSTANTS_RESTRICTIONS,

  descriptorMaterialization: false,

  nativeGeometryCreation: false,

  nativeTopologyCreation: false,

  descriptorPersistence: false,

  registryCommit: false,

  runtimeAuthorization: false,

  technicalAcceptance: false,
});

export const GEOMETRY_TYPES_ACCEPTANCE_GATES =
  deepFreeze({
    ...GEOMETRY_CONSTANTS_ACCEPTANCE_GATES,

    phase3DeferredSteps: 5,

    phase4TechnicalAcceptanceGranted: false,

    phase5TechnicalAcceptanceGranted: false,

    phase61TechnicalAcceptanceGranted: false,

    phase62ContractDevelopmentAuthorized: true,

    phase62RepositoryVerified: false,

    phase62IntegrationVerified: false,

    phase62RuntimeVerified: false,

    phase62TechnicalAcceptanceGranted: false,

    executionAuthorized: false,

    technicalAcceptanceGranted: false,
  });

/* =========================================================
 * 05. DESCRIPTOR IDENTIFIERS
 * ======================================================= */

export const GEOMETRY_DESCRIPTOR_KIND = deepFreeze({
  POINT: "point",

  CURVE: "curve",

  SURFACE: "surface",

  SOLID: "solid",

  COMPOUND: "compound",
});

export const GEOMETRY_DESCRIPTOR_ORIGIN = deepFreeze({
  USER_DECLARED: "user-declared",

  SKETCH_DECLARED: "sketch-declared",

  PRIMITIVE_DECLARED: "primitive-declared",

  FEATURE_DECLARED: "feature-declared",

  COMPOUND_DECLARED: "compound-declared",
});

export const GEOMETRY_OWNER_TYPE = deepFreeze({
  WORKSPACE: "workspace",

  OBJECT: "object",

  SKETCH: "sketch",

  FEATURE: "feature",
});

export const GEOMETRY_DESCRIPTOR_STATUS = GEOMETRY_STATUS;

export const GEOMETRY_DESCRIPTOR_LIFECYCLE =
  GEOMETRY_LIFECYCLE_STATUS;

/* =========================================================
 * 06. DESCRIPTOR FIELD CONTRACT
 * ======================================================= */

export const GEOMETRY_DESCRIPTOR_FIELDS = deepFreeze([
  "id",

  "revision",

  "type",

  "subtype",

  "label",

  "representation",

  "status",

  "lifecycleStatus",

  "origin",

  "owner",

  "parameters",

  "dependencies",

  "metadata",

  "coordinates",

  "contractVersion",

  "mode",

  "executionEnabled",

  "materialized",

  "geometryGenerated",

  "topologyGenerated",

  "exactGeometryVerified",

  "nativeHandleAllocated",

  "persistenceEnabled",

  "technicalAcceptanceGranted",
]);

export const GEOMETRY_REFERENCE_FIELDS = deepFreeze([
  "id",
  "type",
  "revision",
  "contractVersion",
  "resolved",
]);

export const GEOMETRY_OWNER_FIELDS = deepFreeze([
  "workspaceId",
  "workspaceRevision",
  "ownerType",
  "ownerId",
  "ownerRevision",
  "ownershipVerified",
]);

export const GEOMETRY_REVISION_TOKEN_FIELDS = deepFreeze([
  "geometryId",
  "geometryRevision",
  "workspaceId",
  "workspaceRevision",
  "contentToken",
  "contractVersion",
  "authenticated",
]);

/* =========================================================
 * 07. PARAMETER CONTRACTS
 * ======================================================= */

export const GEOMETRY_POINT_PARAMETER_FIELDS =
  deepFreeze([
    "position",
  ]);

export const GEOMETRY_CURVE_PARAMETER_CONTRACTS =
  deepFreeze({
    [GEOMETRY_CURVE_TYPE.LINE]: [
      "start",
      "end",
    ],

    [GEOMETRY_CURVE_TYPE.POLYLINE]: [
      "points",
      "closed",
    ],

    [GEOMETRY_CURVE_TYPE.CIRCLE]: [
      "center",
      "normal",
      "radius",
    ],

    [GEOMETRY_CURVE_TYPE.ARC]: [
      "center",
      "normal",
      "xDirection",
      "radius",
      "startAngle",
      "sweepAngle",
    ],

    [GEOMETRY_CURVE_TYPE.ELLIPSE]: [
      "center",
      "normal",
      "xDirection",
      "radiusX",
      "radiusY",
    ],

    [GEOMETRY_CURVE_TYPE.SPLINE]: [
      "controlPoints",
      "degree",
      "closed",
    ],
  });

export const GEOMETRY_SURFACE_PARAMETER_CONTRACTS =
  deepFreeze({
    [GEOMETRY_SURFACE_TYPE.PLANE]: [
      "origin",
      "normal",
      "xDirection",
    ],

    [GEOMETRY_SURFACE_TYPE.CYLINDER]: [
      "origin",
      "axis",
      "radius",
    ],

    [GEOMETRY_SURFACE_TYPE.CONE]: [
      "origin",
      "axis",
      "radius",
      "semiAngle",
    ],

    [GEOMETRY_SURFACE_TYPE.SPHERE]: [
      "center",
      "radius",
    ],

    [GEOMETRY_SURFACE_TYPE.TORUS]: [
      "center",
      "axis",
      "majorRadius",
      "minorRadius",
    ],

    [GEOMETRY_SURFACE_TYPE.BSPLINE]: [
      "controlPoints",
      "uCount",
      "vCount",
      "uDegree",
      "vDegree",
    ],
  });

/**
 * Primitive payload names intentionally match the
 * previously delivered kernelValidation.js contracts.
 */

export const GEOMETRY_PRIMITIVE_PARAMETER_CONTRACTS =
  deepFreeze({
    [GEOMETRY_PRIMITIVE_TYPE.BOX]: [
      "primitiveType",
      "origin",
      "width",
      "height",
      "depth",
    ],

    [GEOMETRY_PRIMITIVE_TYPE.CYLINDER]: [
      "primitiveType",
      "origin",
      "axis",
      "radius",
      "height",
    ],

    [GEOMETRY_PRIMITIVE_TYPE.CONE]: [
      "primitiveType",
      "origin",
      "axis",
      "bottomRadius",
      "topRadius",
      "height",
    ],

    [GEOMETRY_PRIMITIVE_TYPE.SPHERE]: [
      "primitiveType",
      "center",
      "radius",
    ],

    [GEOMETRY_PRIMITIVE_TYPE.TORUS]: [
      "primitiveType",
      "center",
      "axis",
      "majorRadius",
      "minorRadius",
    ],
  });

export const GEOMETRY_FEATURE_SOLID_PARAMETER_FIELDS =
  deepFreeze([
    "featureId",
    "featureRevision",
  ]);

export const GEOMETRY_COMPOUND_PARAMETER_FIELDS =
  deepFreeze([
    "memberReferences",
  ]);

/* =========================================================
 * 08. VALIDATION REPORTS
 * ======================================================= */

function createCollector() {
  const issues = [];

  let issueCount = 0;

  return {
    add(code, path, message) {
      issueCount += 1;

      if (issues.length < LIMITS.maximumIssues) {
        issues.push({
          code,
          path,
          message,
          severity: "error",
        });
      }
    },

    append(report, prefix = "") {
      for (const issue of report.issues) {
        this.add(
          issue.code,

          prefix
            ? `${prefix}.${issue.path}`
            : issue.path,

          issue.message,
        );
      }

      issueCount += Math.max(
        0,
        report.issueCount - report.issues.length,
      );
    },

    get count() {
      return issueCount;
    },

    report(details = {}) {
      return deepFreeze({
        ...details,

        version: GEOMETRY_TYPES_VERSION,

        phase: GEOMETRY_TYPES_PHASE,

        contractVersion:
          GEOMETRY_TYPES_CONTRACT_VERSION,

        mode: GEOMETRY_TYPES_MODE,

        valid: issueCount === 0,

        code: issueCount === 0
          ? CODE.OK
          : issues[0]?.code ?? CODE.INVALID_TYPE,

        issueCount,

        issues: [...issues],

        issuesTruncated:
          issueCount > issues.length,

        executionEnabled: false,

        materialized: false,

        geometryGenerated: false,

        topologyGenerated: false,

        workspaceMutated: false,

        runtimeVerified: false,

        technicalAcceptanceGranted: false,
      });
    },
  };
}

export class GeometryTypeError extends Error {
  constructor(report) {
    super("Geometry descriptor validation failed.");

    this.name = "GeometryTypeError";

    this.code = report.code;

    this.report = report;
  }
}

export function assertGeometryTypeValidation(report) {
  if (!report || report.valid !== true) {
    throw new GeometryTypeError(
      report ?? {
        code: CODE.INVALID_TYPE,
        issues: [],
      },
    );
  }

  return report;
}

/* =========================================================
 * 09. BOUNDED SERIALIZABLE DATA
 * ======================================================= */

/**
 * Creates a detached JSON-compatible copy.
 *
 * Rejects:
 * - Native objects and class instances
 * - Functions and symbols
 * - Undefined and non-finite numbers
 * - Circular references
 * - Sparse arrays
 * - Array subclasses
 * - Accessor properties
 * - Dangerous property names
 * - Oversized payloads
 *
 * This is not a security sandbox for hostile proxies.
 */

function inspectSerializableData(
  value,
  maximumBytes = LIMITS.maximumDescriptorBytes,
) {
  const collector = createCollector();

  const active = new WeakSet();

  const encoder = new TextEncoder();

  let visitedNodes = 0;

  let estimatedBytes = 0;

  let complete = true;

  function reject(code, path, message) {
    collector.add(code, path, message);

    complete = false;

    throw new Error("GEOMETRY_SERIALIZATION_REJECTED");
  }

  function addBytes(bytes, path) {
    estimatedBytes += bytes;

    if (estimatedBytes > maximumBytes) {
      reject(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        path,
        "Serialized payload exceeds its byte budget.",
      );
    }
  }

  function copy(input, depth, path) {
    visitedNodes += 1;

    if (
      visitedNodes > LIMITS.maximumPayloadNodes ||
      depth > LIMITS.maximumPayloadDepth
    ) {
      reject(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        path,
        "Payload depth or node limit exceeded.",
      );
    }

    if (input === null) {
      addBytes(4, path);

      return null;
    }

    if (typeof input === "boolean") {
      addBytes(input ? 4 : 5, path);

      return input;
    }

    if (typeof input === "number") {
      if (!Number.isFinite(input)) {
        reject(
          CODE.NON_SERIALIZABLE,
          path,
          "Non-finite numbers are prohibited.",
        );
      }

      addBytes(
        JSON.stringify(input).length,
        path,
      );

      return Object.is(input, -0) ? 0 : input;
    }

    if (typeof input === "string") {
      if (input.length > LIMITS.maximumStringLength) {
        reject(
          CODE.RESOURCE_LIMIT_EXCEEDED,
          path,
          "String exceeds its length budget.",
        );
      }

      addBytes(
        encoder.encode(
          JSON.stringify(input),
        ).length,
        path,
      );

      return input;
    }

    if (typeof input !== "object") {
      reject(
        CODE.NON_SERIALIZABLE,
        path,
        "Unsupported serialized data type.",
      );
    }

    if (active.has(input)) {
      reject(
        CODE.NON_SERIALIZABLE,
        path,
        "Circular references are prohibited.",
      );
    }

    active.add(input);

    try {
      if (Array.isArray(input)) {
        if (
          Object.getPrototypeOf(input) !==
          Array.prototype
        ) {
          reject(
            CODE.NON_SERIALIZABLE,
            path,
            "Array subclasses are prohibited.",
          );
        }

        if (input.length > LIMITS.maximumArrayLength) {
          reject(
            CODE.RESOURCE_LIMIT_EXCEEDED,
            path,
            "Array length exceeds its budget.",
          );
        }

        const keys = Reflect.ownKeys(input);

        if (keys.length !== input.length + 1) {
          reject(
            CODE.NON_SERIALIZABLE,
            path,
            "Sparse arrays or custom array properties are prohibited.",
          );
        }

        const output = [];

        addBytes(2, path);

        for (
          let index = 0;
          index < input.length;
          index += 1
        ) {
          const descriptor =
            Object.getOwnPropertyDescriptor(
              input,
              String(index),
            );

          if (
            !descriptor ||
            !descriptor.enumerable ||
            !hasOwn(descriptor, "value")
          ) {
            reject(
              CODE.NON_SERIALIZABLE,
              path,
              "Invalid array element descriptor.",
            );
          }

          if (index > 0) {
            addBytes(1, path);
          }

          output.push(
            copy(
              descriptor.value,
              depth + 1,
              `${path}[${index}]`,
            ),
          );
        }

        return output;
      }

      if (!isPlainObject(input)) {
        reject(
          CODE.NON_SERIALIZABLE,
          path,
          "Only plain data objects are supported.",
        );
      }

      const keys = Reflect.ownKeys(input);

      if (keys.length > LIMITS.maximumObjectFields) {
        reject(
          CODE.RESOURCE_LIMIT_EXCEEDED,
          path,
          "Object field count exceeds its budget.",
        );
      }

      for (const key of keys) {
        if (!isSafeKey(key)) {
          reject(
            CODE.NON_SERIALIZABLE,
            path,
            "Unsupported object property name.",
          );
        }
      }

      const output = Object.create(null);

      addBytes(2, path);

      let fieldIndex = 0;

      for (const key of keys.sort()) {
        const descriptor =
          Object.getOwnPropertyDescriptor(input, key);

        if (
          !descriptor ||
          !descriptor.enumerable ||
          !hasOwn(descriptor, "value")
        ) {
          reject(
            CODE.NON_SERIALIZABLE,
            path,
            "Accessor and hidden properties are prohibited.",
          );
        }

        if (fieldIndex > 0) {
          addBytes(1, path);
        }

        addBytes(
          encoder.encode(
            JSON.stringify(key),
          ).length + 1,
          path,
        );

        output[key] = copy(
          descriptor.value,
          depth + 1,
          `${path}.${key}`,
        );

        fieldIndex += 1;
      }

      return output;
    } finally {
      active.delete(input);
    }
  }

  let result = null;

  try {
    result = copy(value, 0, "payload");
  } catch {
    complete = false;

    if (collector.count === 0) {
      collector.add(
        CODE.NON_SERIALIZABLE,
        "payload",
        "Payload inspection could not be completed.",
      );
    }
  }

  return {
    value: result,

    report: collector.report({
      visitedNodes,

      estimatedBytes,

      maximumBytes,

      complete,
    }),
  };
}

export function validateGeometrySerializableData(
  value,
  {
    maximumBytes = LIMITS.maximumDescriptorBytes,
  } = {},
) {
  if (
    !Number.isSafeInteger(maximumBytes) ||
    maximumBytes <= 0 ||
    maximumBytes > LIMITS.maximumCollectionBytes
  ) {
    const collector = createCollector();

    collector.add(
      CODE.INVALID_RESOURCE_BUDGET,
      "maximumBytes",
      "Invalid serialization byte budget.",
    );

    return collector.report({
      complete: false,
    });
  }

  return inspectSerializableData(
    value,
    maximumBytes,
  ).report;
}

function cloneSerializableData(
  value,
  maximumBytes = LIMITS.maximumDescriptorBytes,
) {
  const inspection = inspectSerializableData(
    value,
    maximumBytes,
  );

  assertGeometryTypeValidation(inspection.report);

  return inspection.value;
}

/**
 * Serializes previously sanitized data without invoking
 * arbitrary user-defined toJSON methods.
 */

function canonicalStringify(value) {
  if (value === null) {
    return "null";
  }

  if (typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map(canonicalStringify).join(",")}]`;
  }

  return `{${Object.keys(value)
    .sort()
    .map(
      key =>
        `${JSON.stringify(key)}:${canonicalStringify(
          value[key],
        )}`,
    )
    .join(",")}}`;
}

export function serializeGeometryData(value) {
  return canonicalStringify(
    cloneSerializableData(value),
  );
}

/* =========================================================
 * 10. EXACT FIELD VALIDATION
 * ======================================================= */

function validateFields(
  object,
  fields,
  collector,
  path,
) {
  if (!isPlainObject(object)) {
    collector.add(
      CODE.INVALID_TYPE,
      path,
      "Expected a plain data object.",
    );

    return false;
  }

  let valid = true;

  for (const field of fields) {
    if (!hasOwn(object, field)) {
      collector.add(
        CODE.MISSING_FIELD,
        `${path}.${field}`,
        "Required field is missing.",
      );

      valid = false;
    }
  }

  for (const field of Object.keys(object)) {
    if (!fields.includes(field)) {
      collector.add(
        CODE.UNSUPPORTED_FIELD,
        `${path}.${field}`,
        "Unsupported field.",
      );

      valid = false;
    }
  }

  return valid;
}

function sanitizeInput(
  input,
  collector,
  maximumBytes = LIMITS.maximumDescriptorBytes,
) {
  const inspection = inspectSerializableData(
    input,
    maximumBytes,
  );

  if (!inspection.report.valid) {
    collector.append(inspection.report);

    return {
      valid: false,
      value: null,
    };
  }

  return {
    valid: true,
    value: inspection.value,
  };
}

/* =========================================================
 * 11. GEOMETRY IDENTIFIERS AND REVISIONS
 * ======================================================= */

export function isGeometryIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= LIMITS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    isSafeKey(value)
  );
}

export function isGeometryRevision(value) {
  return isSafeRevision(value);
}

export function validateGeometryIdentifier(value) {
  const collector = createCollector();

  if (!isGeometryIdentifier(value)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "id",
      "Invalid geometry identifier.",
    );
  }

  return collector.report();
}

export function createGeometryIdentifier({
  namespace = "geometry",
  sequence,
} = {}) {
  if (
    !isGeometryIdentifier(namespace) ||
    !Number.isSafeInteger(sequence) ||
    sequence <= 0
  ) {
    const collector = createCollector();

    collector.add(
      CODE.INVALID_IDENTIFIER,
      "id",
      "Invalid identifier namespace or sequence.",
    );

    throw new GeometryTypeError(
      collector.report(),
    );
  }

  const identifier = `${namespace}:${sequence}`;

  assertGeometryTypeValidation(
    validateGeometryIdentifier(identifier),
  );

  return identifier;
}

/* =========================================================
 * 12. VECTOR CONTRACTS
 * ======================================================= */

export function isGeometryVector3(value) {
  const inspection = inspectSerializableData(
    value,
    1024,
  );

  if (!inspection.report.valid) {
    return false;
  }

  const vector = inspection.value;

  return (
    isPlainObject(vector) &&
    Object.keys(vector).length === 3 &&
    ["x", "y", "z"].every(
      axis =>
        hasOwn(vector, axis) &&
        isFiniteNumber(vector[axis]) &&
        Math.abs(vector[axis]) <=
          LIMITS.maximumCoordinateMagnitude,
    )
  );
}

export function createGeometryVector3(
  x = 0,
  y = 0,
  z = 0,
) {
  const vector = { x, y, z };

  if (!isGeometryVector3(vector)) {
    const collector = createCollector();

    collector.add(
      CODE.INVALID_VECTOR,
      "vector",
      "Invalid three-dimensional vector.",
    );

    throw new GeometryTypeError(
      collector.report(),
    );
  }

  return deepFreeze(
    cloneSerializableData(vector),
  );
}

function vectorDistance(a, b) {
  return Math.hypot(
    a.x - b.x,
    a.y - b.y,
    a.z - b.z,
  );
}

function vectorDot(a, b) {
  return (
    a.x * b.x +
    a.y * b.y +
    a.z * b.z
  );
}

export function isGeometryUnitDirection(value) {
  if (!isGeometryVector3(value)) {
    return false;
  }

  const vector = cloneSerializableData(value);

  return (
    Math.abs(
      Math.hypot(
        vector.x,
        vector.y,
        vector.z,
      ) - 1,
    ) <= LIMITS.angularTolerance
  );
}

/* =========================================================
 * 13. COORDINATE VALIDATION
 * ======================================================= */

export function validateGeometryCoordinates(
  coordinates,
) {
  const collector = createCollector();

  const input = sanitizeInput(
    coordinates,
    collector,
    1024,
  );

  if (!input.valid) {
    return collector.report();
  }

  const expected = GEOMETRY_TYPES_COORDINATES;

  if (
    validateFields(
      input.value,
      Object.keys(expected),
      collector,
      "coordinates",
    )
  ) {
    for (const key of Object.keys(expected)) {
      if (input.value[key] !== expected[key]) {
        collector.add(
          CODE.INVALID_COORDINATES,
          `coordinates.${key}`,
          "Coordinate convention mismatch.",
        );
      }
    }
  }

  return collector.report();
}

/* =========================================================
 * 14. NUMERICAL VALIDATION HELPERS
 * ======================================================= */

function requireVector(
  value,
  collector,
  path,
) {
  if (!isGeometryVector3(value)) {
    collector.add(
      CODE.INVALID_VECTOR,
      path,
      "Expected a bounded three-dimensional vector.",
    );

    return false;
  }

  return true;
}

function requireDirection(
  value,
  collector,
  path,
) {
  if (!isGeometryUnitDirection(value)) {
    collector.add(
      CODE.INVALID_DIRECTION,
      path,
      "Expected a normalized direction vector.",
    );

    return false;
  }

  return true;
}

function requireLength(
  value,
  collector,
  path,
) {
  if (
    !isFiniteNumber(value) ||
    value < LIMITS.minimumLength ||
    value > LIMITS.maximumLength
  ) {
    collector.add(
      CODE.INVALID_LENGTH,
      path,
      "Length is outside the supported range.",
    );

    return false;
  }

  return true;
}

function requireRadius(
  value,
  collector,
  path,
  allowZero = false,
) {
  if (allowZero && value === 0) {
    return true;
  }

  if (
    !isFiniteNumber(value) ||
    value < LIMITS.minimumRadius ||
    value > LIMITS.maximumRadius
  ) {
    collector.add(
      CODE.INVALID_RADIUS,
      path,
      "Radius is outside the supported range.",
    );

    return false;
  }

  return true;
}

function requireBoolean(
  value,
  collector,
  path,
) {
  if (!isBoolean(value)) {
    collector.add(
      CODE.INVALID_TYPE,
      path,
      "Expected a boolean value.",
    );

    return false;
  }

  return true;
}

function requireOrthogonalDirections(
  first,
  second,
  collector,
  path,
) {
  const firstValid = requireDirection(
    first,
    collector,
    `${path}.first`,
  );

  const secondValid = requireDirection(
    second,
    collector,
    `${path}.second`,
  );

  if (
    firstValid &&
    secondValid &&
    Math.abs(
      vectorDot(first, second),
    ) > LIMITS.angularTolerance
  ) {
    collector.add(
      CODE.INVALID_DIRECTION,
      path,
      "Direction vectors must be orthogonal.",
    );
  }
}

/* =========================================================
 * 15. OWNERSHIP CONTRACTS
 * ======================================================= */

export function isGeometryOwnerType(value) {
  return Object.values(
    GEOMETRY_OWNER_TYPE,
  ).includes(value);
}

export function validateGeometryOwner(owner) {
  const collector = createCollector();

  const input = sanitizeInput(
    owner,
    collector,
    4096,
  );

  if (
    !input.valid ||
    !validateFields(
      input.value,
      GEOMETRY_OWNER_FIELDS,
      collector,
      "owner",
    )
  ) {
    return collector.report();
  }

  const value = input.value;

  if (!isGeometryIdentifier(value.workspaceId)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "owner.workspaceId",
      "Invalid workspace identifier.",
    );
  }

  if (!isGeometryRevision(value.workspaceRevision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "owner.workspaceRevision",
      "Invalid workspace revision.",
    );
  }

  if (!isGeometryOwnerType(value.ownerType)) {
    collector.add(
      CODE.INVALID_TYPE,
      "owner.ownerType",
      "Unsupported owner type.",
    );
  }

  if (!isGeometryIdentifier(value.ownerId)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "owner.ownerId",
      "Invalid owner identifier.",
    );
  }

  if (!isGeometryRevision(value.ownerRevision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "owner.ownerRevision",
      "Invalid owner revision.",
    );
  }

  if (
    value.ownerType === GEOMETRY_OWNER_TYPE.WORKSPACE &&
    (
      value.ownerId !== value.workspaceId ||
      value.ownerRevision !== value.workspaceRevision
    )
  ) {
    collector.add(
      CODE.OWNER_MISMATCH,
      "owner",
      "Workspace ownership identifiers and revisions must match.",
    );
  }

  if (value.ownershipVerified !== false) {
    collector.add(
      CODE.INVALID_RESTRICTION,
      "owner.ownershipVerified",
      "Actual workspace ownership is not verified.",
    );
  }

  return collector.report({
    ownershipVerified: false,
  });
}

export function createGeometryOwner({
  workspaceId,

  workspaceRevision = 0,

  ownerType = GEOMETRY_OWNER_TYPE.WORKSPACE,

  ownerId = workspaceId,

  ownerRevision = workspaceRevision,
} = {}) {
  const owner = {
    workspaceId,

    workspaceRevision,

    ownerType,

    ownerId,

    ownerRevision,

    ownershipVerified: false,
  };

  assertGeometryTypeValidation(
    validateGeometryOwner(owner),
  );

  return deepFreeze(
    cloneSerializableData(owner),
  );
}

/* =========================================================
 * 16. GEOMETRY DEPENDENCY REFERENCES
 * ======================================================= */

/**
 * Structurally compatible with the previously delivered
 * Phase 6.1 kernel reference contract.
 */

export function validateGeometryReference(reference) {
  const collector = createCollector();

  const input = sanitizeInput(
    reference,
    collector,
    4096,
  );

  if (
    !input.valid ||
    !validateFields(
      input.value,
      GEOMETRY_REFERENCE_FIELDS,
      collector,
      "reference",
    )
  ) {
    return collector.report();
  }

  const value = input.value;

  if (!isGeometryIdentifier(value.id)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "reference.id",
      "Invalid dependency identifier.",
    );
  }

  if (!isGeometryReferenceType(value.type)) {
    collector.add(
      CODE.INVALID_REFERENCE,
      "reference.type",
      "Unsupported dependency reference type.",
    );
  }

  if (!isGeometryRevision(value.revision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "reference.revision",
      "Invalid dependency revision.",
    );
  }

  if (
    value.contractVersion !==
    GEOMETRY_TYPES_CONTRACT_VERSION
  ) {
    collector.add(
      CODE.INVALID_VERSION,
      "reference.contractVersion",
      "Reference contract version mismatch.",
    );
  }

  if (value.resolved !== false) {
    collector.add(
      CODE.INVALID_RESTRICTION,
      "reference.resolved",
      "Dependency references must remain unresolved.",
    );
  }

  return collector.report({
    referenceResolved: false,
  });
}

export function createGeometryReference({
  id,
  type,
  revision = 0,
} = {}) {
  const reference = {
    id,

    type,

    revision,

    contractVersion:
      GEOMETRY_TYPES_CONTRACT_VERSION,

    resolved: false,
  };

  assertGeometryTypeValidation(
    validateGeometryReference(reference),
  );

  return deepFreeze(
    cloneSerializableData(reference),
  );
}

export function getGeometryReferenceKey(reference) {
  if (!validateGeometryReference(reference).valid) {
    return null;
  }

  const value = cloneSerializableData(reference);

  return `${value.type}:${value.id}`;
}

export function validateGeometryReferences(
  references,
  {
    minimum = 0,
    maximum = LIMITS.maximumDependencies,
    geometryId = null,
  } = {},
) {
  const collector = createCollector();

  if (
    !Number.isSafeInteger(minimum) ||
    !Number.isSafeInteger(maximum) ||
    minimum < 0 ||
    maximum < minimum ||
    maximum > LIMITS.maximumDependencies
  ) {
    collector.add(
      CODE.INVALID_RESOURCE_BUDGET,
      "references",
      "Invalid dependency collection limits.",
    );

    return collector.report();
  }

  const input = sanitizeInput(
    references,
    collector,
  );

  if (!input.valid) {
    return collector.report();
  }

  const values = input.value;

  if (
    !Array.isArray(values) ||
    values.length < minimum ||
    values.length > maximum
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT_EXCEEDED,
      "references",
      "Invalid dependency collection size.",
    );

    return collector.report();
  }

  const keys = new Set();

  for (let index = 0; index < values.length; index += 1) {
    const reference = values[index];

    const report = validateGeometryReference(
      reference,
    );

    if (!report.valid) {
      collector.append(
        report,
        `references[${index}]`,
      );

      continue;
    }

    const key = `${reference.type}:${reference.id}`;

    if (keys.has(key)) {
      collector.add(
        CODE.DUPLICATE_REFERENCE,
        `references[${index}]`,
        "Duplicate dependency reference.",
      );
    }

    keys.add(key);

    if (
      reference.type ===
        GEOMETRY_REFERENCE_TYPE.GEOMETRY &&
      reference.id === geometryId
    ) {
      collector.add(
        CODE.SELF_DEPENDENCY,
        `references[${index}]`,
        "Geometry cannot reference itself.",
      );
    }
  }

  return collector.report({
    referenceCount: values.length,

    referencesResolved: false,
  });
}

/* =========================================================
 * 17. METADATA CONTRACTS
 * ======================================================= */

export function validateGeometryMetadata(metadata) {
  const collector = createCollector();

  const input = sanitizeInput(
    metadata,
    collector,
    LIMITS.maximumMetadataBytes,
  );

  if (
    input.valid &&
    !isPlainObject(input.value)
  ) {
    collector.add(
      CODE.INVALID_TYPE,
      "metadata",
      "Metadata must be a plain data object.",
    );
  }

  return collector.report();
}

/* =========================================================
 * 18. POINT PARAMETER VALIDATION
 * ======================================================= */

export function validateGeometryPointParameters(
  parameters,
) {
  const collector = createCollector();

  const input = sanitizeInput(
    parameters,
    collector,
  );

  if (
    input.valid &&
    validateFields(
      input.value,
      GEOMETRY_POINT_PARAMETER_FIELDS,
      collector,
      "parameters",
    )
  ) {
    requireVector(
      input.value.position,
      collector,
      "parameters.position",
    );
  }

  return collector.report();
}

/* =========================================================
 * 19. CURVE POINT COLLECTIONS
 * ======================================================= */

function validateCurvePoints(
  points,
  collector,
  path,
  {
    minimum = 2,
    closed = false,
    rejectAdjacentDuplicates = true,
  } = {},
) {
  if (
    !Array.isArray(points) ||
    points.length < minimum ||
    points.length > LIMITS.maximumCurvePoints
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT_EXCEEDED,
      path,
      "Invalid curve point collection size.",
    );

    return;
  }

  const validPoints = points.every(
    (point, index) =>
      requireVector(
        point,
        collector,
        `${path}[${index}]`,
      ),
  );

  if (!validPoints) {
    return;
  }

  if (rejectAdjacentDuplicates) {
    for (
      let index = 1;
      index < points.length;
      index += 1
    ) {
      if (
        vectorDistance(
          points[index - 1],
          points[index],
        ) < LIMITS.minimumLength
      ) {
        collector.add(
          CODE.INVALID_LENGTH,
          `${path}[${index}]`,
          "Adjacent curve points are coincident or too close.",
        );
      }
    }
  }

  if (
    closed &&
    vectorDistance(
      points[0],
      points[points.length - 1],
    ) < LIMITS.minimumLength
  ) {
    collector.add(
      CODE.DUPLICATE_IDENTIFIER,
      path,
      "Closed curves must not repeat their initial point.",
    );
  }
}

/* =========================================================
 * 20. CURVE PARAMETER VALIDATION
 * ======================================================= */

export function validateGeometryCurveParameters(
  subtype,
  parameters,
) {
  const collector = createCollector();

  if (!isGeometryCurveType(subtype)) {
    collector.add(
      CODE.INVALID_CURVE,
      "subtype",
      "Unsupported curve subtype.",
    );

    return collector.report();
  }

  const input = sanitizeInput(
    parameters,
    collector,
  );

  if (
    !input.valid ||
    !validateFields(
      input.value,
      GEOMETRY_CURVE_PARAMETER_CONTRACTS[subtype],
      collector,
      "parameters",
    )
  ) {
    return collector.report();
  }

  const p = input.value;

  switch (subtype) {
    case GEOMETRY_CURVE_TYPE.LINE: {
      const startValid = requireVector(
        p.start,
        collector,
        "parameters.start",
      );

      const endValid = requireVector(
        p.end,
        collector,
        "parameters.end",
      );

      if (startValid && endValid) {
        requireLength(
          vectorDistance(p.start, p.end),
          collector,
          "parameters.length",
        );
      }

      break;
    }

    case GEOMETRY_CURVE_TYPE.POLYLINE: {
      requireBoolean(
        p.closed,
        collector,
        "parameters.closed",
      );

      validateCurvePoints(
        p.points,
        collector,
        "parameters.points",
        {
          minimum: p.closed === true ? 3 : 2,
          closed: p.closed === true,
        },
      );

      break;
    }

    case GEOMETRY_CURVE_TYPE.CIRCLE: {
      requireVector(
        p.center,
        collector,
        "parameters.center",
      );

      requireDirection(
        p.normal,
        collector,
        "parameters.normal",
      );

      requireRadius(
        p.radius,
        collector,
        "parameters.radius",
      );

      break;
    }

    case GEOMETRY_CURVE_TYPE.ARC: {
      requireVector(
        p.center,
        collector,
        "parameters.center",
      );

      requireOrthogonalDirections(
        p.normal,
        p.xDirection,
        collector,
        "parameters.orientation",
      );

      requireRadius(
        p.radius,
        collector,
        "parameters.radius",
      );

      if (
        !isFiniteNumber(p.startAngle) ||
        Math.abs(p.startAngle) >
          LIMITS.maximumAngle
      ) {
        collector.add(
          CODE.INVALID_ANGLE,
          "parameters.startAngle",
          "Invalid arc start angle.",
        );
      }

      if (
        !isFiniteNumber(p.sweepAngle) ||
        Math.abs(p.sweepAngle) <
          LIMITS.minimumAngle ||
        Math.abs(p.sweepAngle) >=
          LIMITS.maximumAngle
      ) {
        collector.add(
          CODE.INVALID_ANGLE,
          "parameters.sweepAngle",
          "Arc sweep must be nonzero and less than a full revolution.",
        );
      }

      break;
    }

    case GEOMETRY_CURVE_TYPE.ELLIPSE: {
      requireVector(
        p.center,
        collector,
        "parameters.center",
      );

      requireOrthogonalDirections(
        p.normal,
        p.xDirection,
        collector,
        "parameters.orientation",
      );

      requireRadius(
        p.radiusX,
        collector,
        "parameters.radiusX",
      );

      requireRadius(
        p.radiusY,
        collector,
        "parameters.radiusY",
      );

      break;
    }

    case GEOMETRY_CURVE_TYPE.SPLINE: {
      requireBoolean(
        p.closed,
        collector,
        "parameters.closed",
      );

      validateCurvePoints(
        p.controlPoints,
        collector,
        "parameters.controlPoints",
        {
          minimum: p.closed === true ? 3 : 2,
          closed: p.closed === true,
        },
      );

      if (
        !Number.isSafeInteger(p.degree) ||
        p.degree < 1 ||
        p.degree > LIMITS.maximumSplineDegree ||
        !Array.isArray(p.controlPoints) ||
        p.degree >= p.controlPoints.length
      ) {
        collector.add(
          CODE.INVALID_CURVE,
          "parameters.degree",
          "Invalid spline degree.",
        );
      }

      break;
    }

    default:
      collector.add(
        CODE.INVALID_CURVE,
        "subtype",
        "Curve parameter contract is unavailable.",
      );
  }

  return collector.report({
    curveGenerated: false,

    exactCurveVerified: false,
  });
}

/* =========================================================
 * 21. SURFACE PARAMETER VALIDATION
 * ======================================================= */

function validateTorusRadii(
  parameters,
  collector,
) {
  const majorValid = requireRadius(
    parameters.majorRadius,
    collector,
    "parameters.majorRadius",
  );

  const minorValid = requireRadius(
    parameters.minorRadius,
    collector,
    "parameters.minorRadius",
  );

  if (
    majorValid &&
    minorValid &&
    parameters.majorRadius <=
      parameters.minorRadius +
      LIMITS.linearTolerance
  ) {
    collector.add(
      CODE.INVALID_RADIUS,
      "parameters",
      "Major radius must exceed minor radius.",
    );
  }
}

export function validateGeometrySurfaceParameters(
  subtype,
  parameters,
) {
  const collector = createCollector();

  if (!isGeometrySurfaceType(subtype)) {
    collector.add(
      CODE.INVALID_SURFACE,
      "subtype",
      "Unsupported surface subtype.",
    );

    return collector.report();
  }

  const input = sanitizeInput(
    parameters,
    collector,
  );

  if (
    !input.valid ||
    !validateFields(
      input.value,
      GEOMETRY_SURFACE_PARAMETER_CONTRACTS[subtype],
      collector,
      "parameters",
    )
  ) {
    return collector.report();
  }

  const p = input.value;

  switch (subtype) {
    case GEOMETRY_SURFACE_TYPE.PLANE:
      requireVector(
        p.origin,
        collector,
        "parameters.origin",
      );

      requireOrthogonalDirections(
        p.normal,
        p.xDirection,
        collector,
        "parameters.orientation",
      );

      break;

    case GEOMETRY_SURFACE_TYPE.CYLINDER:
      requireVector(
        p.origin,
        collector,
        "parameters.origin",
      );

      requireDirection(
        p.axis,
        collector,
        "parameters.axis",
      );

      requireRadius(
        p.radius,
        collector,
        "parameters.radius",
      );

      break;

    case GEOMETRY_SURFACE_TYPE.CONE:
      requireVector(
        p.origin,
        collector,
        "parameters.origin",
      );

      requireDirection(
        p.axis,
        collector,
        "parameters.axis",
      );

      requireRadius(
        p.radius,
        collector,
        "parameters.radius",
        true,
      );

      if (
        !isFiniteNumber(p.semiAngle) ||
        Math.abs(p.semiAngle) <
          LIMITS.minimumAngle ||
        Math.abs(p.semiAngle) >= Math.PI / 2
      ) {
        collector.add(
          CODE.INVALID_ANGLE,
          "parameters.semiAngle",
          "Cone semi-angle must be nonzero and less than PI/2 in magnitude.",
        );
      }

      break;

    case GEOMETRY_SURFACE_TYPE.SPHERE:
      requireVector(
        p.center,
        collector,
        "parameters.center",
      );

      requireRadius(
        p.radius,
        collector,
        "parameters.radius",
      );

      break;

    case GEOMETRY_SURFACE_TYPE.TORUS:
      requireVector(
        p.center,
        collector,
        "parameters.center",
      );

      requireDirection(
        p.axis,
        collector,
        "parameters.axis",
      );

      validateTorusRadii(p, collector);

      break;

    case GEOMETRY_SURFACE_TYPE.BSPLINE: {
      const validCounts =
        Number.isSafeInteger(p.uCount) &&
        Number.isSafeInteger(p.vCount) &&
        p.uCount >= 2 &&
        p.vCount >= 2 &&
        p.uCount <= LIMITS.maximumSurfaceControlPoints &&
        p.vCount <= LIMITS.maximumSurfaceControlPoints &&
        p.uCount * p.vCount <=
          LIMITS.maximumSurfaceControlPoints;

      if (
        !validCounts ||
        !Array.isArray(p.controlPoints) ||
        p.controlPoints.length !==
          p.uCount * p.vCount
      ) {
        collector.add(
          CODE.INVALID_SURFACE,
          "parameters.controlPoints",
          "Invalid B-spline control point grid.",
        );
      } else {
        for (
          let index = 0;
          index < p.controlPoints.length;
          index += 1
        ) {
          requireVector(
            p.controlPoints[index],
            collector,
            `parameters.controlPoints[${index}]`,
          );
        }
      }

      if (
        !Number.isSafeInteger(p.uDegree) ||
        !Number.isSafeInteger(p.vDegree) ||
        p.uDegree < 1 ||
        p.vDegree < 1 ||
        p.uDegree > LIMITS.maximumSplineDegree ||
        p.vDegree > LIMITS.maximumSplineDegree ||
        p.uDegree >= p.uCount ||
        p.vDegree >= p.vCount
      ) {
        collector.add(
          CODE.INVALID_SURFACE,
          "parameters.degree",
          "Invalid B-spline surface degree.",
        );
      }

      break;
    }

    default:
      collector.add(
        CODE.INVALID_SURFACE,
        "subtype",
        "Surface parameter contract is unavailable.",
      );
  }

  return collector.report({
    surfaceGenerated: false,

    exactSurfaceVerified: false,
  });
}

/* =========================================================
 * 22. PRIMITIVE PARAMETER VALIDATION
 * ======================================================= */

export function validateGeometryPrimitiveParameters(
  subtype,
  parameters,
) {
  const collector = createCollector();

  if (!isGeometryPrimitiveType(subtype)) {
    collector.add(
      CODE.INVALID_PRIMITIVE,
      "subtype",
      "Unsupported primitive subtype.",
    );

    return collector.report();
  }

  const input = sanitizeInput(
    parameters,
    collector,
  );

  if (
    !input.valid ||
    !validateFields(
      input.value,
      GEOMETRY_PRIMITIVE_PARAMETER_CONTRACTS[subtype],
      collector,
      "parameters",
    )
  ) {
    return collector.report();
  }

  const p = input.value;

  if (p.primitiveType !== subtype) {
    collector.add(
      CODE.INVALID_PRIMITIVE,
      "parameters.primitiveType",
      "Primitive type differs from descriptor subtype.",
    );
  }

  switch (subtype) {
    case GEOMETRY_PRIMITIVE_TYPE.BOX:
      requireVector(
        p.origin,
        collector,
        "parameters.origin",
      );

      requireLength(
        p.width,
        collector,
        "parameters.width",
      );

      requireLength(
        p.height,
        collector,
        "parameters.height",
      );

      requireLength(
        p.depth,
        collector,
        "parameters.depth",
      );

      break;

    case GEOMETRY_PRIMITIVE_TYPE.CYLINDER:
      requireVector(
        p.origin,
        collector,
        "parameters.origin",
      );

      requireDirection(
        p.axis,
        collector,
        "parameters.axis",
      );

      requireRadius(
        p.radius,
        collector,
        "parameters.radius",
      );

      requireLength(
        p.height,
        collector,
        "parameters.height",
      );

      break;

    case GEOMETRY_PRIMITIVE_TYPE.CONE: {
      requireVector(
        p.origin,
        collector,
        "parameters.origin",
      );

      requireDirection(
        p.axis,
        collector,
        "parameters.axis",
      );

      requireLength(
        p.height,
        collector,
        "parameters.height",
      );

      const bottomValid = requireRadius(
        p.bottomRadius,
        collector,
        "parameters.bottomRadius",
        true,
      );

      const topValid = requireRadius(
        p.topRadius,
        collector,
        "parameters.topRadius",
        true,
      );

      if (
        bottomValid &&
        topValid &&
        Math.abs(
          p.bottomRadius - p.topRadius,
        ) <= LIMITS.linearTolerance
      ) {
        collector.add(
          CODE.INVALID_PRIMITIVE,
          "parameters",
          "Cone radii must differ and cannot both be zero.",
        );
      }

      break;
    }

    case GEOMETRY_PRIMITIVE_TYPE.SPHERE:
      requireVector(
        p.center,
        collector,
        "parameters.center",
      );

      requireRadius(
        p.radius,
        collector,
        "parameters.radius",
      );

      break;

    case GEOMETRY_PRIMITIVE_TYPE.TORUS:
      requireVector(
        p.center,
        collector,
        "parameters.center",
      );

      requireDirection(
        p.axis,
        collector,
        "parameters.axis",
      );

      validateTorusRadii(p, collector);

      break;

    default:
      collector.add(
        CODE.INVALID_PRIMITIVE,
        "subtype",
        "Primitive parameter contract is unavailable.",
      );
  }

  return collector.report({
    primitiveGenerated: false,
  });
}

/* =========================================================
 * 23. SOLID PARAMETER VALIDATION
 * ======================================================= */

export function validateGeometrySolidParameters(
  subtype,
  parameters,
) {
  if (isGeometryPrimitiveType(subtype)) {
    return validateGeometryPrimitiveParameters(
      subtype,
      parameters,
    );
  }

  const collector = createCollector();

  if (subtype !== GEOMETRY_SOLID_TYPE.FEATURE) {
    collector.add(
      CODE.INVALID_SOLID,
      "subtype",
      "Unsupported solid subtype.",
    );

    return collector.report();
  }

  const input = sanitizeInput(
    parameters,
    collector,
  );

  if (
    !input.valid ||
    !validateFields(
      input.value,
      GEOMETRY_FEATURE_SOLID_PARAMETER_FIELDS,
      collector,
      "parameters",
    )
  ) {
    return collector.report();
  }

  if (!isGeometryIdentifier(input.value.featureId)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "parameters.featureId",
      "Invalid feature identifier.",
    );
  }

  if (
    !isGeometryRevision(input.value.featureRevision)
  ) {
    collector.add(
      CODE.INVALID_REVISION,
      "parameters.featureRevision",
      "Invalid feature revision.",
    );
  }

  return collector.report({
    featureExecuted: false,

    solidGenerated: false,
  });
}

/* =========================================================
 * 24. COMPOUND PARAMETER VALIDATION
 * ======================================================= */

export function validateGeometryCompoundParameters(
  parameters,
  geometryId = null,
) {
  const collector = createCollector();

  const input = sanitizeInput(
    parameters,
    collector,
  );

  if (
    !input.valid ||
    !validateFields(
      input.value,
      GEOMETRY_COMPOUND_PARAMETER_FIELDS,
      collector,
      "parameters",
    )
  ) {
    return collector.report();
  }

  const members = input.value.memberReferences;

  const report = validateGeometryReferences(
    members,
    {
      minimum: 1,

      maximum: LIMITS.maximumCompoundMembers,

      geometryId,
    },
  );

  collector.append(report);

  if (report.valid) {
    for (const reference of members) {
      if (
        reference.type !==
        GEOMETRY_REFERENCE_TYPE.GEOMETRY
      ) {
        collector.add(
          CODE.INVALID_REFERENCE,
          "parameters.memberReferences",
          "Compound members must be geometry references.",
        );
      }
    }
  }

  return collector.report({
    compoundGenerated: false,
  });
}

/* =========================================================
 * 25. PARAMETER CONTRACT ROUTER
 * ======================================================= */

export function getGeometryParameterContract(
  type,
  subtype = null,
) {
  switch (type) {
    case GEOMETRY_TYPE.POINT:
      return subtype === null
        ? GEOMETRY_POINT_PARAMETER_FIELDS
        : null;

    case GEOMETRY_TYPE.CURVE:
      return isGeometryCurveType(subtype)
        ? GEOMETRY_CURVE_PARAMETER_CONTRACTS[subtype]
        : null;

    case GEOMETRY_TYPE.SURFACE:
      return isGeometrySurfaceType(subtype)
        ? GEOMETRY_SURFACE_PARAMETER_CONTRACTS[subtype]
        : null;

    case GEOMETRY_TYPE.SOLID:
      if (isGeometryPrimitiveType(subtype)) {
        return GEOMETRY_PRIMITIVE_PARAMETER_CONTRACTS[
          subtype
        ];
      }

      return subtype === GEOMETRY_SOLID_TYPE.FEATURE
        ? GEOMETRY_FEATURE_SOLID_PARAMETER_FIELDS
        : null;

    case GEOMETRY_TYPE.COMPOUND:
      return subtype === null
        ? GEOMETRY_COMPOUND_PARAMETER_FIELDS
        : null;

    default:
      return null;
  }
}

export function validateGeometryParameters(
  type,
  subtype,
  parameters,
  geometryId = null,
) {
  const collector = createCollector();

  if (getGeometryParameterContract(type, subtype) === null) {
    collector.add(
      CODE.INVALID_GEOMETRY_TYPE,
      "type",
      "Unsupported geometry type or subtype combination.",
    );

    return collector.report();
  }

  switch (type) {
    case GEOMETRY_TYPE.POINT:
      return validateGeometryPointParameters(
        parameters,
      );

    case GEOMETRY_TYPE.CURVE:
      return validateGeometryCurveParameters(
        subtype,
        parameters,
      );

    case GEOMETRY_TYPE.SURFACE:
      return validateGeometrySurfaceParameters(
        subtype,
        parameters,
      );

    case GEOMETRY_TYPE.SOLID:
      return validateGeometrySolidParameters(
        subtype,
        parameters,
      );

    case GEOMETRY_TYPE.COMPOUND:
      return validateGeometryCompoundParameters(
        parameters,
        geometryId,
      );

    default:
      collector.add(
        CODE.INVALID_GEOMETRY_TYPE,
        "type",
        "Unknown geometry parameter contract.",
      );

      return collector.report();
  }
}

/* =========================================================
 * 26. REPRESENTATION CONTRACTS
 * ======================================================= */

export function validateGeometryRepresentation(
  representation,
) {
  const collector = createCollector();

  if (!isGeometryRepresentationType(representation)) {
    collector.add(
      CODE.INVALID_REPRESENTATION,
      "representation",
      "Unsupported representation identifier.",
    );
  }

  return collector.report({
    representationIntentOnly: true,

    representationMaterialized: false,
  });
}

/* =========================================================
 * 27. DESCRIPTOR LIFECYCLE COMPATIBILITY
 * ======================================================= */

export const GEOMETRY_STATUS_LIFECYCLE_COMPATIBILITY =
  deepFreeze({
    [GEOMETRY_STATUS.DECLARED]: [
      GEOMETRY_LIFECYCLE_STATUS.DRAFT,

      GEOMETRY_LIFECYCLE_STATUS.DECLARED,
    ],

    [GEOMETRY_STATUS.UNVERIFIED]: [
      GEOMETRY_LIFECYCLE_STATUS.STRUCTURALLY_VALIDATED,

      GEOMETRY_LIFECYCLE_STATUS.STALE,

      GEOMETRY_LIFECYCLE_STATUS.ARCHIVED,

      GEOMETRY_LIFECYCLE_STATUS.DISPOSED,
    ],

    [GEOMETRY_STATUS.INVALID]: [
      GEOMETRY_LIFECYCLE_STATUS.INVALID,

      GEOMETRY_LIFECYCLE_STATUS.ARCHIVED,

      GEOMETRY_LIFECYCLE_STATUS.DISPOSED,
    ],
  });

export function validateGeometryDescriptorLifecycle(
  status,
  lifecycleStatus,
) {
  const collector = createCollector();

  if (
    !isGeometryStatus(status) ||
    !isGeometryLifecycleStatus(lifecycleStatus)
  ) {
    collector.add(
      CODE.INVALID_STATUS,
      "lifecycle",
      "Invalid descriptor lifecycle status.",
    );
  } else if (
    !GEOMETRY_STATUS_LIFECYCLE_COMPATIBILITY[
      status
    ].includes(lifecycleStatus)
  ) {
    collector.add(
      CODE.INVALID_STATUS,
      "lifecycle",
      "Descriptor status and lifecycle status are incompatible.",
    );
  }

  return collector.report();
}

/* =========================================================
 * 28. DESCRIPTOR DEPENDENCY CONSISTENCY
 * ======================================================= */

function validateDescriptorDependencyConsistency(
  descriptor,
  collector,
) {
  const dependencies = descriptor.dependencies;

  if (
    descriptor.type === GEOMETRY_TYPE.SOLID &&
    descriptor.subtype === GEOMETRY_SOLID_TYPE.FEATURE
  ) {
    const match = dependencies.some(
      reference =>
        reference.type ===
          GEOMETRY_REFERENCE_TYPE.FEATURE &&
        reference.id ===
          descriptor.parameters.featureId &&
        reference.revision ===
          descriptor.parameters.featureRevision,
    );

    if (!match) {
      collector.add(
        CODE.MISSING_REFERENCE,
        "dependencies",
        "Feature solid requires a matching feature dependency.",
      );
    }
  }

  if (descriptor.type === GEOMETRY_TYPE.COMPOUND) {
    for (const member of
      descriptor.parameters.memberReferences
    ) {
      const match = dependencies.some(
        reference =>
          reference.type === member.type &&
          reference.id === member.id &&
          reference.revision === member.revision,
      );

      if (!match) {
        collector.add(
          CODE.MISSING_REFERENCE,
          "dependencies",
          "Compound member is missing from the dependency collection.",
        );
      }
    }
  }
}

/* =========================================================
 * 29. COMPLETE DESCRIPTOR VALIDATION
 * ======================================================= */

export function validateGeometryDescriptor(descriptor) {
  const collector = createCollector();

  const input = sanitizeInput(
    descriptor,
    collector,
  );

  if (
    !input.valid ||
    !validateFields(
      input.value,
      GEOMETRY_DESCRIPTOR_FIELDS,
      collector,
      "geometry",
    )
  ) {
    return collector.report();
  }

  const value = input.value;

  if (!isGeometryIdentifier(value.id)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "geometry.id",
      "Invalid geometry identifier.",
    );
  }

  if (!isGeometryRevision(value.revision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "geometry.revision",
      "Invalid geometry revision.",
    );
  }

  if (!isGeometryType(value.type)) {
    collector.add(
      CODE.INVALID_GEOMETRY_TYPE,
      "geometry.type",
      "Unsupported geometry type.",
    );
  }

  if (
    typeof value.label !== "string" ||
    value.label.trim().length === 0 ||
    value.label.length > LIMITS.maximumLabelLength
  ) {
    collector.add(
      CODE.INVALID_FIELD,
      "geometry.label",
      "Invalid geometry label.",
    );
  }

  if (
    !Object.values(
      GEOMETRY_DESCRIPTOR_ORIGIN,
    ).includes(value.origin)
  ) {
    collector.add(
      CODE.INVALID_FIELD,
      "geometry.origin",
      "Unsupported descriptor origin.",
    );
  }

  if (
    value.contractVersion !==
    GEOMETRY_TYPES_CONTRACT_VERSION
  ) {
    collector.add(
      CODE.INVALID_VERSION,
      "geometry.contractVersion",
      "Geometry contract version mismatch.",
    );
  }

  if (value.mode !== GEOMETRY_TYPES_MODE) {
    collector.add(
      CODE.INVALID_RESTRICTION,
      "geometry.mode",
      "Geometry must remain in contract-only mode.",
    );
  }

  const disabledFields = [
    "executionEnabled",

    "materialized",

    "geometryGenerated",

    "topologyGenerated",

    "exactGeometryVerified",

    "nativeHandleAllocated",

    "persistenceEnabled",

    "technicalAcceptanceGranted",
  ];

  for (const field of disabledFields) {
    if (value[field] !== false) {
      collector.add(
        CODE.INVALID_RESTRICTION,
        `geometry.${field}`,
        "Restricted geometry capability must remain false.",
      );
    }
  }

  collector.append(
    validateGeometryRepresentation(
      value.representation,
    ),
  );

  collector.append(
    validateGeometryDescriptorLifecycle(
      value.status,
      value.lifecycleStatus,
    ),
  );

  collector.append(
    validateGeometryCoordinates(
      value.coordinates,
    ),
  );

  collector.append(
    validateGeometryOwner(
      value.owner,
    ),
  );

  collector.append(
    validateGeometryMetadata(
      value.metadata,
    ),
  );

  const parameterReport = validateGeometryParameters(
    value.type,
    value.subtype,
    value.parameters,
    value.id,
  );

  collector.append(parameterReport);

  const dependencyReport = validateGeometryReferences(
    value.dependencies,
    {
      geometryId: value.id,
    },
  );

  collector.append(dependencyReport);

  if (
    parameterReport.valid &&
    dependencyReport.valid
  ) {
    validateDescriptorDependencyConsistency(
      value,
      collector,
    );
  }

  if (
    value.origin ===
      GEOMETRY_DESCRIPTOR_ORIGIN.PRIMITIVE_DECLARED &&
    (
      value.type !== GEOMETRY_TYPE.SOLID ||
      !isGeometryPrimitiveType(value.subtype)
    )
  ) {
    collector.add(
      CODE.INVALID_PRIMITIVE,
      "geometry.origin",
      "Primitive origin requires a primitive solid descriptor.",
    );
  }

  if (
    value.origin ===
      GEOMETRY_DESCRIPTOR_ORIGIN.COMPOUND_DECLARED &&
    value.type !== GEOMETRY_TYPE.COMPOUND
  ) {
    collector.add(
      CODE.INVALID_GEOMETRY_TYPE,
      "geometry.origin",
      "Compound origin requires a compound descriptor.",
    );
  }

  if (
    value.origin ===
      GEOMETRY_DESCRIPTOR_ORIGIN.FEATURE_DECLARED &&
    (
      value.type !== GEOMETRY_TYPE.SOLID ||
      value.subtype !== GEOMETRY_SOLID_TYPE.FEATURE
    )
  ) {
    collector.add(
      CODE.INVALID_FEATURE,
      "geometry.origin",
      "Feature origin requires a feature solid descriptor.",
    );
  }

  return collector.report({
    descriptorStructurallyValidated:
      collector.count === 0,

    ownershipVerified: false,

    dependencyGraphVerified: false,

    nativeGeometryVerified: false,
  });
}

/* =========================================================
 * 30. CENTRALIZED DESCRIPTOR FACTORY
 * ======================================================= */

export function createGeometryDescriptor(input = {}) {
  const data = cloneSerializableData(input);

  const collector = createCollector();

  if (!isPlainObject(data)) {
    collector.add(
      CODE.INVALID_TYPE,
      "input",
      "Descriptor input must be a plain data object.",
    );

    throw new GeometryTypeError(
      collector.report(),
    );
  }

  const allowedFields = [
    "id",

    "revision",

    "type",

    "subtype",

    "label",

    "representation",

    "origin",

    "owner",

    "parameters",

    "dependencies",

    "metadata",
  ];

  for (const field of Object.keys(data)) {
    if (!allowedFields.includes(field)) {
      collector.add(
        CODE.UNSUPPORTED_FIELD,
        `input.${field}`,
        "Unsupported descriptor factory input.",
      );
    }
  }

  assertGeometryTypeValidation(
    collector.report(),
  );

  const descriptor = {
    id: data.id,

    revision: data.revision ?? 0,

    type: data.type,

    subtype: data.subtype ?? null,

    label: data.label ?? "CAD Geometry",

    representation:
      data.representation ??
      GEOMETRY_REPRESENTATION_TYPE.DESCRIPTOR,

    status: GEOMETRY_STATUS.DECLARED,

    lifecycleStatus:
      GEOMETRY_LIFECYCLE_STATUS.DECLARED,

    origin:
      data.origin ??
      GEOMETRY_DESCRIPTOR_ORIGIN.USER_DECLARED,

    owner: data.owner,

    parameters: data.parameters ?? {},

    dependencies: data.dependencies ?? [],

    metadata: data.metadata ?? {},

    coordinates: GEOMETRY_TYPES_COORDINATES,

    contractVersion:
      GEOMETRY_TYPES_CONTRACT_VERSION,

    mode: GEOMETRY_TYPES_MODE,

    executionEnabled: false,

    materialized: false,

    geometryGenerated: false,

    topologyGenerated: false,

    exactGeometryVerified: false,

    nativeHandleAllocated: false,

    persistenceEnabled: false,

    technicalAcceptanceGranted: false,
  };

  assertGeometryTypeValidation(
    validateGeometryDescriptor(descriptor),
  );

  return deepFreeze(
    cloneSerializableData(descriptor),
  );
}

/* =========================================================
 * 31. SPECIALIZED DESCRIPTOR FACTORIES
 * ======================================================= */

function createTypedDescriptor(
  input,
  type,
  subtype = null,
  origin = null,
) {
  const data = cloneSerializableData(input);

  const collector = createCollector();

  if (!isPlainObject(data)) {
    collector.add(
      CODE.INVALID_TYPE,
      "input",
      "Typed descriptor input must be a plain object.",
    );

    throw new GeometryTypeError(
      collector.report(),
    );
  }

  if (
    hasOwn(data, "type") &&
    data.type !== type
  ) {
    collector.add(
      CODE.INVALID_GEOMETRY_TYPE,
      "input.type",
      "Descriptor type differs from the factory type.",
    );
  }

  if (
    hasOwn(data, "subtype") &&
    data.subtype !== subtype
  ) {
    collector.add(
      CODE.INVALID_GEOMETRY_TYPE,
      "input.subtype",
      "Descriptor subtype differs from the factory subtype.",
    );
  }

  if (
    origin !== null &&
    hasOwn(data, "origin") &&
    data.origin !== origin
  ) {
    collector.add(
      CODE.INVALID_FIELD,
      "input.origin",
      "Descriptor origin differs from the factory origin.",
    );
  }

  assertGeometryTypeValidation(
    collector.report(),
  );

  return createGeometryDescriptor({
    ...data,

    type,

    subtype,

    ...(origin === null ? {} : { origin }),
  });
}

export function createGeometryPointDescriptor(
  input = {},
) {
  return createTypedDescriptor(
    input,
    GEOMETRY_TYPE.POINT,
  );
}

export function createGeometryCurveDescriptor(
  subtype,
  input = {},
) {
  return createTypedDescriptor(
    input,
    GEOMETRY_TYPE.CURVE,
    subtype,
  );
}

export function createGeometrySurfaceDescriptor(
  subtype,
  input = {},
) {
  return createTypedDescriptor(
    input,
    GEOMETRY_TYPE.SURFACE,
    subtype,
  );
}

export function createGeometrySolidDescriptor(
  subtype,
  input = {},
) {
  return createTypedDescriptor(
    input,
    GEOMETRY_TYPE.SOLID,
    subtype,
  );
}

export function createGeometryPrimitiveDescriptor(
  subtype,
  input = {},
) {
  if (!isGeometryPrimitiveType(subtype)) {
    const collector = createCollector();

    collector.add(
      CODE.INVALID_PRIMITIVE,
      "subtype",
      "Unsupported primitive subtype.",
    );

    throw new GeometryTypeError(
      collector.report(),
    );
  }

  return createTypedDescriptor(
    input,

    GEOMETRY_TYPE.SOLID,

    subtype,

    GEOMETRY_DESCRIPTOR_ORIGIN.PRIMITIVE_DECLARED,
  );
}

export function createGeometryFeatureSolidDescriptor(
  input = {},
) {
  return createTypedDescriptor(
    input,

    GEOMETRY_TYPE.SOLID,

    GEOMETRY_SOLID_TYPE.FEATURE,

    GEOMETRY_DESCRIPTOR_ORIGIN.FEATURE_DECLARED,
  );
}

export function createGeometryCompoundDescriptor(
  input = {},
) {
  return createTypedDescriptor(
    input,

    GEOMETRY_TYPE.COMPOUND,

    null,

    GEOMETRY_DESCRIPTOR_ORIGIN.COMPOUND_DECLARED,
  );
}

/* =========================================================
 * 32. SAFE FACTORY WRAPPERS
 * ======================================================= */

function tryCreate(factory, ...args) {
  try {
    return deepFreeze({
      ok: true,

      value: factory(...args),

      issues: [],

      executionEnabled: false,
    });
  } catch (error) {
    const issues = error instanceof GeometryTypeError
      ? error.report.issues
      : [
          {
            code: CODE.INVALID_GEOMETRY,

            path: "factory",

            message:
              "Geometry descriptor creation failed.",

            severity: "error",
          },
        ];

    return deepFreeze({
      ok: false,

      value: null,

      issues,

      executionEnabled: false,
    });
  }
}

export function tryCreateGeometryDescriptor(input) {
  return tryCreate(
    createGeometryDescriptor,
    input,
  );
}

export function tryCreateGeometryPointDescriptor(input) {
  return tryCreate(
    createGeometryPointDescriptor,
    input,
  );
}

export function tryCreateGeometryCurveDescriptor(
  subtype,
  input,
) {
  return tryCreate(
    createGeometryCurveDescriptor,
    subtype,
    input,
  );
}

export function tryCreateGeometrySurfaceDescriptor(
  subtype,
  input,
) {
  return tryCreate(
    createGeometrySurfaceDescriptor,
    subtype,
    input,
  );
}

export function tryCreateGeometrySolidDescriptor(
  subtype,
  input,
) {
  return tryCreate(
    createGeometrySolidDescriptor,
    subtype,
    input,
  );
}

export function tryCreateGeometryPrimitiveDescriptor(
  subtype,
  input,
) {
  return tryCreate(
    createGeometryPrimitiveDescriptor,
    subtype,
    input,
  );
}

export function tryCreateGeometryCompoundDescriptor(
  input,
) {
  return tryCreate(
    createGeometryCompoundDescriptor,
    input,
  );
}

/* =========================================================
 * 33. DESCRIPTOR PREDICATES
 * ======================================================= */

export function isGeometryDescriptor(value) {
  return validateGeometryDescriptor(value).valid;
}

function hasDescriptorType(value, type) {
  const input = inspectSerializableData(value);

  return (
    input.report.valid &&
    validateGeometryDescriptor(input.value).valid &&
    input.value.type === type
  );
}

export function isGeometryPointDescriptor(value) {
  return hasDescriptorType(
    value,
    GEOMETRY_TYPE.POINT,
  );
}

export function isGeometryCurveDescriptor(value) {
  return hasDescriptorType(
    value,
    GEOMETRY_TYPE.CURVE,
  );
}

export function isGeometrySurfaceDescriptor(value) {
  return hasDescriptorType(
    value,
    GEOMETRY_TYPE.SURFACE,
  );
}

export function isGeometrySolidDescriptor(value) {
  return hasDescriptorType(
    value,
    GEOMETRY_TYPE.SOLID,
  );
}

export function isGeometryCompoundDescriptor(value) {
  return hasDescriptorType(
    value,
    GEOMETRY_TYPE.COMPOUND,
  );
}

export function isGeometryPrimitiveDescriptor(value) {
  const input = inspectSerializableData(value);

  return (
    input.report.valid &&
    validateGeometryDescriptor(input.value).valid &&
    input.value.type === GEOMETRY_TYPE.SOLID &&
    isGeometryPrimitiveType(input.value.subtype)
  );
}

export function isGeometryMaterialized() {
  return false;
}

/* =========================================================
 * 34. REVISION TOKEN CONTRACTS
 * ======================================================= */

/**
 * Content tokens are deterministic comparison values.
 * They are not cryptographic signatures, authorization
 * credentials or proof of live workspace state.
 */

export function createGeometryRevisionToken(descriptor) {
  const value = cloneSerializableData(descriptor);

  assertGeometryTypeValidation(
    validateGeometryDescriptor(value),
  );

  return deepFreeze({
    geometryId: value.id,

    geometryRevision: value.revision,

    workspaceId: value.owner.workspaceId,

    workspaceRevision: value.owner.workspaceRevision,

    contentToken: canonicalStringify(value),

    contractVersion:
      GEOMETRY_TYPES_CONTRACT_VERSION,

    authenticated: false,
  });
}

export function validateGeometryRevisionToken(
  token,
  descriptor,
) {
  const collector = createCollector();

  const descriptorReport =
    validateGeometryDescriptor(descriptor);

  collector.append(descriptorReport);

  if (!descriptorReport.valid) {
    return collector.report({
      stale: true,
    });
  }

  /*
   * Tokens contain serialized descriptors. Their strings
   * may exceed ordinary metadata string limits.
   *
   * Validate token fields directly without evaluating
   * accessors or accepting arbitrary nested values.
   */

  if (!isPlainObject(token)) {
    collector.add(
      CODE.INVALID_TYPE,
      "token",
      "Invalid revision token.",
    );

    return collector.report({
      stale: true,
    });
  }

  const keys = Reflect.ownKeys(token);

  if (
    keys.length !== GEOMETRY_REVISION_TOKEN_FIELDS.length ||
    keys.some(
      key =>
        typeof key !== "string" ||
        !GEOMETRY_REVISION_TOKEN_FIELDS.includes(key),
    )
  ) {
    collector.add(
      CODE.INVALID_FIELD,
      "token",
      "Unexpected revision token fields.",
    );

    return collector.report({
      stale: true,
    });
  }

  const expected = createGeometryRevisionToken(
    descriptor,
  );

  for (const key of GEOMETRY_REVISION_TOKEN_FIELDS) {
    if (
      readDataProperty(token, key) !== expected[key]
    ) {
      collector.add(
        CODE.STALE_REVISION,
        `token.${key}`,
        "Revision token differs from the supplied descriptor.",
      );
    }
  }

  return collector.report({
    stale: collector.count > 0,

    liveWorkspaceVerified: false,

    authenticated: false,
  });
}

/* =========================================================
 * 35. WORKSPACE REVISION COMPATIBILITY
 * ======================================================= */

export function validateGeometryWorkspaceRevision(
  descriptor,
  context,
) {
  const collector = createCollector();

  const descriptorReport =
    validateGeometryDescriptor(descriptor);

  collector.append(descriptorReport);

  const input = sanitizeInput(
    context,
    collector,
    4096,
  );

  if (
    !descriptorReport.valid ||
    !input.valid ||
    !validateFields(
      input.value,
      ["workspaceId", "workspaceRevision"],
      collector,
      "context",
    )
  ) {
    return collector.report({
      stale: true,
    });
  }

  const value = cloneSerializableData(descriptor);

  if (
    !isGeometryIdentifier(input.value.workspaceId) ||
    input.value.workspaceId !== value.owner.workspaceId
  ) {
    collector.add(
      CODE.WORKSPACE_MISMATCH,
      "context.workspaceId",
      "Workspace identifier mismatch.",
    );
  }

  if (
    !isGeometryRevision(input.value.workspaceRevision) ||
    input.value.workspaceRevision !==
      value.owner.workspaceRevision
  ) {
    collector.add(
      CODE.STALE_REVISION,
      "context.workspaceRevision",
      "Workspace revision mismatch.",
    );
  }

  return collector.report({
    stale: collector.count > 0,

    liveWorkspaceVerified: false,

    authorizationVerified: false,
  });
}

/* =========================================================
 * 36. DETACHED LIFECYCLE PROPOSALS
 * ======================================================= */

/**
 * Creates an immutable proposed descriptor revision.
 *
 * No registry commit or workspace mutation occurs.
 */

export function createGeometryLifecycleProposal({
  descriptor,

  nextStatus,

  expectedToken,
} = {}) {
  const current = cloneSerializableData(descriptor);

  assertGeometryTypeValidation(
    validateGeometryDescriptor(current),
  );

  assertGeometryTypeValidation(
    validateGeometryRevisionToken(
      expectedToken,
      current,
    ),
  );

  const collector = createCollector();

  if (
    !canTransitionGeometryLifecycle(
      current.lifecycleStatus,
      nextStatus,
    )
  ) {
    collector.add(
      CODE.INVALID_TRANSITION,
      "nextStatus",
      "Descriptor lifecycle transition is not permitted.",
    );
  }

  if (
    current.revision >= Number.MAX_SAFE_INTEGER
  ) {
    collector.add(
      CODE.INVALID_REVISION,
      "revision",
      "Geometry revision limit reached.",
    );
  }

  assertGeometryTypeValidation(
    collector.report(),
  );

  let status = GEOMETRY_STATUS.UNVERIFIED;

  if (
    nextStatus === GEOMETRY_LIFECYCLE_STATUS.DECLARED
  ) {
    status = GEOMETRY_STATUS.DECLARED;
  }

  if (
    nextStatus === GEOMETRY_LIFECYCLE_STATUS.INVALID ||
    current.status === GEOMETRY_STATUS.INVALID
  ) {
    status = GEOMETRY_STATUS.INVALID;
  }

  const proposedDescriptor = {
    ...current,

    revision: current.revision + 1,

    status,

    lifecycleStatus: nextStatus,
  };

  assertGeometryTypeValidation(
    validateGeometryDescriptor(proposedDescriptor),
  );

  return deepFreeze({
    geometryId: current.id,

    beforeRevision: current.revision,

    afterRevision: proposedDescriptor.revision,

    previousStatus: current.lifecycleStatus,

    nextStatus,

    proposedDescriptor:
      cloneSerializableData(proposedDescriptor),

    mode: GEOMETRY_TYPES_MODE,

    committed: false,

    workspaceMutated: false,

    materialized: false,

    executionEnabled: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 37. DESCRIPTOR COLLECTION VALIDATION
 * ======================================================= */

export function validateGeometryDescriptorCollection(
  descriptors,
) {
  const collector = createCollector();

  const input = sanitizeInput(
    descriptors,
    collector,
    LIMITS.maximumCollectionBytes,
  );

  if (!input.valid) {
    return collector.report();
  }

  const values = input.value;

  if (
    !Array.isArray(values) ||
    values.length > LIMITS.maximumDescriptors
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT_EXCEEDED,
      "descriptors",
      "Invalid geometry descriptor collection size.",
    );

    return collector.report();
  }

  const identifiers = new Set();

  let workspaceId = null;

  let workspaceRevision = null;

  for (
    let index = 0;
    index < values.length;
    index += 1
  ) {
    const descriptor = values[index];

    const report = validateGeometryDescriptor(
      descriptor,
    );

    if (!report.valid) {
      collector.append(
        report,
        `descriptors[${index}]`,
      );

      continue;
    }

    if (identifiers.has(descriptor.id)) {
      collector.add(
        CODE.DUPLICATE_IDENTIFIER,
        `descriptors[${index}].id`,
        "Duplicate geometry identifier.",
      );
    }

    identifiers.add(descriptor.id);

    if (workspaceId === null) {
      workspaceId = descriptor.owner.workspaceId;

      workspaceRevision =
        descriptor.owner.workspaceRevision;
    }

    if (descriptor.owner.workspaceId !== workspaceId) {
      collector.add(
        CODE.WORKSPACE_MISMATCH,
        `descriptors[${index}].owner`,
        "Collection contains multiple workspaces.",
      );
    }

    if (
      descriptor.owner.workspaceRevision !==
      workspaceRevision
    ) {
      collector.add(
        CODE.STALE_REVISION,
        `descriptors[${index}].owner`,
        "Collection contains inconsistent workspace revisions.",
      );
    }
  }

  return collector.report({
    descriptorCount: values.length,

    uniqueIdentifierCount: identifiers.size,

    dependencyGraphVerified: false,

    registryCommitted: false,
  });
}

export function createGeometryDescriptorCollection(
  descriptors = [],
) {
  const value = cloneSerializableData(
    descriptors,
    LIMITS.maximumCollectionBytes,
  );

  assertGeometryTypeValidation(
    validateGeometryDescriptorCollection(value),
  );

  return deepFreeze(value);
}

/* =========================================================
 * 38. COLLECTION DEPENDENCY VALIDATION
 * ======================================================= */

/**
 * Validates geometry-to-geometry dependencies within
 * the supplied collection.
 *
 * External object, sketch, topology and feature
 * references remain unresolved.
 */

export function validateGeometryCollectionDependencies(
  descriptors,
) {
  const collector = createCollector();

  const collectionReport =
    validateGeometryDescriptorCollection(descriptors);

  collector.append(collectionReport);

  if (!collectionReport.valid) {
    return collector.report({
      dependencyGraphVerified: false,
    });
  }

  const values = cloneSerializableData(
    descriptors,
    LIMITS.maximumCollectionBytes,
  );

  const index = new Map(
    values.map(value => [value.id, value]),
  );

  const outgoing = new Map();

  const indegree = new Map();

  let externalReferenceCount = 0;

  let dependencyEdgeCount = 0;

  for (const descriptor of values) {
    outgoing.set(descriptor.id, []);

    indegree.set(descriptor.id, 0);
  }

  for (const descriptor of values) {
    for (const reference of descriptor.dependencies) {
      if (
        reference.type !==
        GEOMETRY_REFERENCE_TYPE.GEOMETRY
      ) {
        externalReferenceCount += 1;

        continue;
      }

      dependencyEdgeCount += 1;

      const target = index.get(reference.id);

      if (!target) {
        collector.add(
          CODE.MISSING_REFERENCE,
          `geometry.${descriptor.id}.dependencies`,
          "Geometry dependency is missing from the collection.",
        );

        continue;
      }

      if (target.revision !== reference.revision) {
        collector.add(
          CODE.STALE_REVISION,
          `geometry.${descriptor.id}.dependencies`,
          "Geometry dependency revision is stale.",
        );
      }

      if (
        target.status === GEOMETRY_STATUS.INVALID ||
        [
          GEOMETRY_LIFECYCLE_STATUS.STALE,

          GEOMETRY_LIFECYCLE_STATUS.ARCHIVED,

          GEOMETRY_LIFECYCLE_STATUS.DISPOSED,
        ].includes(target.lifecycleStatus)
      ) {
        collector.add(
          CODE.INVALID_DEPENDENCY,
          `geometry.${descriptor.id}.dependencies`,
          "Geometry dependency is not eligible for active use.",
        );
      }

      outgoing.get(reference.id).push(
        descriptor.id,
      );

      indegree.set(
        descriptor.id,

        indegree.get(descriptor.id) + 1,
      );
    }
  }

  // Iterative Kahn topological inspection.

  const queue = values
    .filter(value => indegree.get(value.id) === 0)
    .map(value => value.id)
    .sort();

  const orderedGeometryIds = [];

  let cursor = 0;

  while (cursor < queue.length) {
    const id = queue[cursor];

    cursor += 1;

    orderedGeometryIds.push(id);

    for (const dependent of outgoing.get(id)) {
      const nextDegree =
        indegree.get(dependent) - 1;

      indegree.set(
        dependent,
        nextDegree,
      );

      if (nextDegree === 0) {
        queue.push(dependent);
      }
    }
  }

  if (orderedGeometryIds.length !== values.length) {
    collector.add(
      CODE.CYCLIC_DEPENDENCY,
      "dependencies",
      "Geometry dependency collection contains a cycle.",
    );
  }

  return collector.report({
    descriptorCount: values.length,

    dependencyEdgeCount,

    externalReferenceCount,

    orderedGeometryIds,

    localDependencyGraphValid:
      collector.count === 0,

    externalReferencesVerified: false,

    dependencyGraphVerified: false,

    executionOrderAuthorized: false,
  });
}

/* =========================================================
 * 39. READ-ONLY DESCRIPTOR SELECTORS
 * ======================================================= */

export function getGeometryDescriptorById(
  descriptors,
  id,
) {
  if (
    !isGeometryIdentifier(id) ||
    !validateGeometryDescriptorCollection(
      descriptors,
    ).valid
  ) {
    return null;
  }

  const values = cloneSerializableData(
    descriptors,
    LIMITS.maximumCollectionBytes,
  );

  return deepFreeze(
    values.find(value => value.id === id) ?? null,
  );
}

export function getGeometryDescriptorsByType(
  descriptors,
  type,
) {
  if (
    !isGeometryType(type) ||
    !validateGeometryDescriptorCollection(
      descriptors,
    ).valid
  ) {
    return EMPTY_ARRAY;
  }

  const values = cloneSerializableData(
    descriptors,
    LIMITS.maximumCollectionBytes,
  );

  return deepFreeze(
    values.filter(value => value.type === type),
  );
}

export function getGeometryDescriptorsByOwner(
  descriptors,
  ownerType,
  ownerId,
) {
  if (
    !isGeometryOwnerType(ownerType) ||
    !isGeometryIdentifier(ownerId) ||
    !validateGeometryDescriptorCollection(
      descriptors,
    ).valid
  ) {
    return EMPTY_ARRAY;
  }

  const values = cloneSerializableData(
    descriptors,
    LIMITS.maximumCollectionBytes,
  );

  return deepFreeze(
    values.filter(
      value =>
        value.owner.ownerType === ownerType &&
        value.owner.ownerId === ownerId,
    ),
  );
}

export function getGeometryDescriptorsByLifecycle(
  descriptors,
  lifecycleStatus,
) {
  if (
    !isGeometryLifecycleStatus(lifecycleStatus) ||
    !validateGeometryDescriptorCollection(
      descriptors,
    ).valid
  ) {
    return EMPTY_ARRAY;
  }

  const values = cloneSerializableData(
    descriptors,
    LIMITS.maximumCollectionBytes,
  );

  return deepFreeze(
    values.filter(
      value =>
        value.lifecycleStatus === lifecycleStatus,
    ),
  );
}

export function getGeometryDescriptorDependencies(
  descriptor,
) {
  if (!validateGeometryDescriptor(descriptor).valid) {
    return EMPTY_ARRAY;
  }

  return deepFreeze(
    cloneSerializableData(descriptor).dependencies,
  );
}

/* =========================================================
 * 40. DESCRIPTOR STATISTICS
 * ======================================================= */

export function getGeometryDescriptorStatistics(
  descriptors,
) {
  const report =
    validateGeometryDescriptorCollection(descriptors);

  if (!report.valid) {
    return null;
  }

  const values = cloneSerializableData(
    descriptors,
    LIMITS.maximumCollectionBytes,
  );

  const byType = Object.fromEntries(
    Object.values(GEOMETRY_TYPE).map(
      type => [type, 0],
    ),
  );

  const byLifecycle = Object.fromEntries(
    Object.values(
      GEOMETRY_LIFECYCLE_STATUS,
    ).map(status => [status, 0]),
  );

  let primitiveCount = 0;

  let dependencyCount = 0;

  for (const descriptor of values) {
    byType[descriptor.type] += 1;

    byLifecycle[descriptor.lifecycleStatus] += 1;

    dependencyCount += descriptor.dependencies.length;

    if (
      descriptor.type === GEOMETRY_TYPE.SOLID &&
      isGeometryPrimitiveType(descriptor.subtype)
    ) {
      primitiveCount += 1;
    }
  }

  return deepFreeze({
    totalDescriptors: values.length,

    byType,

    byLifecycle,

    primitiveCount,

    dependencyCount,

    materializedCount: 0,

    generatedGeometryCount: 0,

    generatedTopologyCount: 0,

    runtimeVerified: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * 41. KERNEL CONTRACT ADAPTER
 * ======================================================= */

/**
 * Phase 6.2 descriptors intentionally contain additional
 * fields not accepted by the Phase 6.1 kernel descriptor.
 *
 * This adapter projects a detached subset.
 * It does not dispatch an operation or resolve references.
 */

export function createKernelGeometryDescriptorProjection(
  descriptor,
) {
  const value = cloneSerializableData(descriptor);

  assertGeometryTypeValidation(
    validateGeometryDescriptor(value),
  );

  const projection = {
    id: value.id,

    revision: value.revision,

    type: value.type,

    representation: value.representation,

    status: value.status,

    parameters: value.parameters,

    metadata: value.metadata,

    coordinates: value.coordinates,

    contractVersion:
      GEOMETRY_TYPES_CONTRACT_VERSION,

    mode: GEOMETRY_TYPES_MODE,

    executionEnabled: false,

    materialized: false,

    exactGeometryVerified: false,
  };

  return deepFreeze(
    cloneSerializableData(projection),
  );
}

export function validateKernelGeometryProjection(
  descriptor,
) {
  const collector = createCollector();

  const report = validateGeometryDescriptor(
    descriptor,
  );

  collector.append(report);

  if (!report.valid) {
    return collector.report();
  }

  if (
    typeof kernelTypes.validateKernelGeometryDescriptor
      !== "function"
  ) {
    collector.add(
      CODE.MISSING_EXPORT,
      "kernelTypes",
      "Kernel geometry descriptor validator is unavailable.",
    );

    return collector.report();
  }

  let compatible = false;

  try {
    const projection =
      createKernelGeometryDescriptorProjection(
        descriptor,
      );

    const upstreamReport =
      kernelTypes.validateKernelGeometryDescriptor(
        projection,
      );

    compatible = upstreamReport?.valid === true;
  } catch {
    compatible = false;
  }

  if (!compatible) {
    collector.add(
      CODE.CONTRACT_MISMATCH,
      "kernelProjection",
      "Kernel geometry projection is incompatible.",
    );
  }

  return collector.report({
    projectionCompatible: compatible,

    semanticCompatibilityVerified: false,

    kernelExecuted: false,
  });
}

/* =========================================================
 * 42. DEPENDENCY INSPECTION
 * ======================================================= */

export function inspectGeometryTypesDependencies() {
  const configExports = [
    "GEOMETRY_CONTRACT_VERSION",

    "GEOMETRY_CONFIG_MODE",

    "GEOMETRY_COORDINATES",

    "GEOMETRY_RESTRICTIONS",

    "GEOMETRY_ACCEPTANCE_GATES",
  ];

  const kernelExports = [
    "KERNEL_CONTRACT_VERSION",

    "KERNEL_TYPE_COORDINATES",

    "KERNEL_GEOMETRY_TYPE",

    "KERNEL_CURVE_TYPE",

    "KERNEL_SURFACE_TYPE",

    "KERNEL_SOLID_TYPE",

    "KERNEL_REFERENCE_TYPE",

    "KERNEL_REPRESENTATION_TYPE",

    "validateKernelGeometryDescriptor",

    "validateKernelReference",
  ];

  const missingConfigExports = configExports.filter(
    key => !hasOwn(geometryConfig, key),
  );

  const missingKernelExports = kernelExports.filter(
    key => !hasOwn(kernelTypes, key),
  );

  const invalidKernelFunctions = [
    "validateKernelGeometryDescriptor",

    "validateKernelReference",
  ].filter(
    key => typeof kernelTypes[key] !== "function",
  );

  return deepFreeze({
    modules: [
      {
        name: "geometryConfig",

        loaded: true,

        missingExports: missingConfigExports,
      },

      {
        name: "geometryConstants",

        loaded: true,

        contractVersion:
          GEOMETRY_CONSTANTS_CONTRACT_VERSION,
      },

      {
        name: "kernelTypes",

        loaded: true,

        missingExports: missingKernelExports,

        incompatibleFunctions:
          invalidKernelFunctions,
      },
    ],

    requiredExportsAvailable:
      missingConfigExports.length === 0 &&
      missingKernelExports.length === 0 &&
      invalidKernelFunctions.length === 0,

    actualSourceInspected: false,

    transitiveSideEffectsAudited: false,

    integrationVerified: false,
  });
}

/* =========================================================
 * 43. IDENTIFIER COVERAGE
 * ======================================================= */

function sameIdentifierValues(local, upstream) {
  if (!isPlainObject(upstream)) {
    return false;
  }

  const keys = Reflect.ownKeys(upstream);

  const actual = keys.map(
    key => readDataProperty(upstream, key),
  );

  const expected = Object.values(local);

  return (
    actual.length === expected.length &&
    new Set(actual).size === actual.length &&
    expected.every(value => actual.includes(value))
  );
}

export function inspectGeometryTypesCoverage() {
  const comparisons = [
    {
      group: "geometry",

      local: GEOMETRY_TYPE,

      upstream: kernelTypes.KERNEL_GEOMETRY_TYPE,
    },

    {
      group: "curve",

      local: GEOMETRY_CURVE_TYPE,

      upstream: kernelTypes.KERNEL_CURVE_TYPE,
    },

    {
      group: "surface",

      local: GEOMETRY_SURFACE_TYPE,

      upstream: kernelTypes.KERNEL_SURFACE_TYPE,
    },

    {
      group: "solid",

      local: GEOMETRY_SOLID_TYPE,

      upstream: kernelTypes.KERNEL_SOLID_TYPE,
    },

    {
      group: "reference",

      local: GEOMETRY_REFERENCE_TYPE,

      upstream: kernelTypes.KERNEL_REFERENCE_TYPE,
    },

    {
      group: "representation",

      local: GEOMETRY_REPRESENTATION_TYPE,

      upstream: kernelTypes.KERNEL_REPRESENTATION_TYPE,
    },
  ].map(({ group, local, upstream }) => ({
    group,

    expectedCount: Object.values(local).length,

    compatible: sameIdentifierValues(
      local,
      upstream,
    ),
  }));

  const parameterCoverage = [
    {
      group: "curve",

      expected: Object.values(GEOMETRY_CURVE_TYPE),

      actual: Object.keys(
        GEOMETRY_CURVE_PARAMETER_CONTRACTS,
      ),
    },

    {
      group: "surface",

      expected: Object.values(GEOMETRY_SURFACE_TYPE),

      actual: Object.keys(
        GEOMETRY_SURFACE_PARAMETER_CONTRACTS,
      ),
    },

    {
      group: "primitive",

      expected: Object.values(GEOMETRY_PRIMITIVE_TYPE),

      actual: Object.keys(
        GEOMETRY_PRIMITIVE_PARAMETER_CONTRACTS,
      ),
    },
  ].map(({ group, expected, actual }) => ({
    group,

    expectedCount: expected.length,

    actualCount: actual.length,

    complete:
      expected.length === actual.length &&
      expected.every(value => actual.includes(value)),
  }));

  return deepFreeze({
    comparisons,

    parameterCoverage,

    kernelIdentifierCoverageCompatible:
      comparisons.every(value => value.compatible),

    parameterCoverageComplete:
      parameterCoverage.every(value => value.complete),

    nativeGeometryCoverageVerified: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * 44. CONFIGURATION COMPATIBILITY
 * ======================================================= */

export function validateGeometryTypesConfigCompatibility() {
  const collector = createCollector();

  const versions = [
    geometryConfig.GEOMETRY_CONTRACT_VERSION,

    GEOMETRY_CONSTANTS_CONTRACT_VERSION,

    kernelTypes.KERNEL_CONTRACT_VERSION,
  ];

  if (
    versions.some(
      version =>
        version !== GEOMETRY_TYPES_CONTRACT_VERSION,
    )
  ) {
    collector.add(
      CODE.INVALID_VERSION,
      "contractVersion",
      "Geometry and kernel contract versions differ.",
    );
  }

  if (
    geometryConfig.GEOMETRY_CONFIG_MODE !==
    GEOMETRY_TYPES_MODE
  ) {
    collector.add(
      CODE.INVALID_RESTRICTION,
      "mode",
      "Geometry configuration is not contract-only.",
    );
  }

  collector.append(
    validateGeometryCoordinates(
      geometryConfig.GEOMETRY_COORDINATES,
    ),
    "geometryConfig",
  );

  collector.append(
    validateGeometryCoordinates(
      kernelTypes.KERNEL_TYPE_COORDINATES,
    ),
    "kernelTypes",
  );

  const configReport =
    validateGeometryConstantsConfigCompatibility();

  if (!configReport.valid) {
    collector.add(
      CODE.CONTRACT_MISMATCH,
      "geometryConstants",
      "Geometry constants configuration compatibility failed.",
    );
  }

  const coverage = inspectGeometryTypesCoverage();

  if (
    !coverage.kernelIdentifierCoverageCompatible ||
    !coverage.parameterCoverageComplete
  ) {
    collector.add(
      CODE.CONTRACT_MISMATCH,
      "coverage",
      "Geometry identifier or parameter coverage mismatch.",
    );
  }

  const dependencies =
    inspectGeometryTypesDependencies();

  if (!dependencies.requiredExportsAvailable) {
    collector.add(
      CODE.MISSING_EXPORT,
      "dependencies",
      "Required upstream exports are unavailable.",
    );
  }

  return collector.report({
    numericBudgetCompatibilityVerified: false,

    semanticCompatibilityVerified: false,

    integrationVerified: false,
  });
}

/* =========================================================
 * 45. EXECUTION RESTRICTION VALIDATION
 * ======================================================= */

export function validateGeometryTypesRestrictions() {
  const collector = createCollector();

  for (const [key, value] of Object.entries(
    GEOMETRY_TYPES_RESTRICTIONS,
  )) {
    if (value !== false) {
      collector.add(
        CODE.INVALID_RESTRICTION,
        `restrictions.${key}`,
        "Geometry execution restriction is enabled.",
      );
    }
  }

  const configRestrictions =
    geometryConfig.GEOMETRY_RESTRICTIONS;

  const kernelRestrictions =
    kernelTypes.KERNEL_TYPE_RESTRICTIONS;

  for (const restrictions of [
    configRestrictions,

    kernelRestrictions,
  ]) {
    if (!isPlainObject(restrictions)) {
      collector.add(
        CODE.INVALID_RESTRICTION,
        "restrictions",
        "Upstream restriction manifest is unavailable.",
      );

      continue;
    }

    for (const key of [
      "kernelExecution",

      "geometryGeneration",

      "topologyGeneration",

      "workspaceMutation",

      "geometryExport",

      "manufacturingValidation",

      "projectPersistence",

      "backendIntegration",

      "technicalAcceptance",
    ]) {
      if (readDataProperty(restrictions, key) !== false) {
        collector.add(
          CODE.INVALID_RESTRICTION,
          `restrictions.${key}`,
          "Mandatory upstream restriction is missing or enabled.",
        );
      }
    }

    for (const key of Reflect.ownKeys(restrictions)) {
      if (
        typeof key !== "string" ||
        readDataProperty(restrictions, key) !== false
      ) {
        collector.add(
          CODE.INVALID_RESTRICTION,
          "restrictions",
          "Upstream restriction manifest contains an enabled or invalid entry.",
        );
      }
    }
  }

  return collector.report();
}

/* =========================================================
 * 46. LOCAL TYPE CONTRACT VALIDATION
 * ======================================================= */

export function validateGeometryTypes() {
  const collector = createCollector();

  const constantsReport =
    validateGeometryConstants();

  if (!constantsReport.valid) {
    collector.add(
      CODE.CONTRACT_MISMATCH,
      "geometryConstants",
      "Geometry constants are structurally invalid.",
    );
  }

  const coverage = inspectGeometryTypesCoverage();

  if (!coverage.parameterCoverageComplete) {
    collector.add(
      CODE.CONTRACT_MISMATCH,
      "parameterCoverage",
      "Geometry parameter contract coverage is incomplete.",
    );
  }

  if (
    new Set(GEOMETRY_DESCRIPTOR_FIELDS).size !==
    GEOMETRY_DESCRIPTOR_FIELDS.length
  ) {
    collector.add(
      CODE.DUPLICATE_IDENTIFIER,
      "descriptorFields",
      "Duplicate geometry descriptor field.",
    );
  }

  for (const value of Object.values(
    GEOMETRY_TYPES_RESTRICTIONS,
  )) {
    if (value !== false) {
      collector.add(
        CODE.INVALID_RESTRICTION,
        "restrictions",
        "Local execution restrictions must remain disabled.",
      );
    }
  }

  return collector.report();
}

export function validateGeometryTypesCompatibility() {
  const collector = createCollector();

  collector.append(
    validateGeometryTypes(),
  );

  collector.append(
    validateGeometryTypesConfigCompatibility(),
  );

  collector.append(
    validateGeometryTypesRestrictions(),
  );

  collector.add(
    CODE.INTEGRATION_UNVERIFIED,
    "integration",
    "Actual repository and upstream semantic integration remain unverified.",
  );

  return collector.report({
    integrationVerified: false,

    runtimeVerified: false,

    executionAuthorized: false,
  });
}

/* =========================================================
 * 47. EXECUTION STATUS ACCESSORS
 * ======================================================= */

export function isGeometryTypesExecutionEnabled() {
  return false;
}

export function isGeometryTypesMaterializationEnabled() {
  return false;
}

export function isGeometryTypesAcceptanceGranted() {
  return false;
}

export function getGeometryTypesRestrictions() {
  return GEOMETRY_TYPES_RESTRICTIONS;
}

export function getGeometryTypesLimits() {
  return GEOMETRY_TYPES_LIMITS;
}

export function getGeometryTypesAcceptanceGates() {
  return GEOMETRY_TYPES_ACCEPTANCE_GATES;
}

export function getGeometryTypesExecutionStatus() {
  return deepFreeze({
    mode: GEOMETRY_TYPES_MODE,

    executionEnabled: false,

    executionAuthorized: false,

    materializationEnabled: false,

    geometryGenerationEnabled: false,

    topologyGenerationEnabled: false,

    nativeAllocationEnabled: false,

    workspaceMutationEnabled: false,

    persistenceEnabled: false,

    runtimeVerified: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 48. STRUCTURAL SELF-CHECK FIXTURES
 * ======================================================= */

function createSelfCheckFixtures() {
  const origin = createGeometryVector3(
    0,
    0,
    0,
  );

  const xDirection = createGeometryVector3(
    1,
    0,
    0,
  );

  const yDirection = createGeometryVector3(
    0,
    1,
    0,
  );

  const owner = createGeometryOwner({
    workspaceId: "workspace:self-check",

    workspaceRevision: 1,
  });

  const point = createGeometryPointDescriptor({
    id: "geometry:point",

    owner,

    parameters: {
      position: origin,
    },
  });

  const line = createGeometryCurveDescriptor(
    GEOMETRY_CURVE_TYPE.LINE,
    {
      id: "geometry:line",

      owner,

      parameters: {
        start: origin,

        end: createGeometryVector3(10, 0, 0),
      },
    },
  );

  const box = createGeometryPrimitiveDescriptor(
    GEOMETRY_PRIMITIVE_TYPE.BOX,
    {
      id: "geometry:box",

      owner,

      parameters: {
        primitiveType: "box",

        origin,

        width: 10,

        height: 20,

        depth: 30,
      },
    },
  );

  const cylinder = createGeometryPrimitiveDescriptor(
    GEOMETRY_PRIMITIVE_TYPE.CYLINDER,
    {
      id: "geometry:cylinder",

      owner,

      parameters: {
        primitiveType: "cylinder",

        origin,

        axis: yDirection,

        radius: 5,

        height: 10,
      },
    },
  );

  const plane = createGeometrySurfaceDescriptor(
    GEOMETRY_SURFACE_TYPE.PLANE,
    {
      id: "geometry:plane",

      owner,

      parameters: {
        origin,

        normal: yDirection,

        xDirection,
      },
    },
  );

  const boxReference = createGeometryReference({
    id: box.id,

    type: GEOMETRY_REFERENCE_TYPE.GEOMETRY,

    revision: box.revision,
  });

  const compound = createGeometryCompoundDescriptor({
    id: "geometry:compound",

    owner,

    parameters: {
      memberReferences: [boxReference],
    },

    dependencies: [boxReference],
  });

  return {
    origin,

    xDirection,

    yDirection,

    owner,

    point,

    line,

    box,

    cylinder,

    plane,

    boxReference,

    compound,
  };
}

/* =========================================================
 * 49. STRUCTURAL SELF-CHECKS
 * ======================================================= */

export function runGeometryTypesSelfChecks({
  includeUpstreamChecks = false,
} = {}) {
  const checks = [];

  function check(id, callback) {
    let passed = false;

    try {
      passed = callback() === true;
    } catch {
      passed = false;
    }

    checks.push({
      id,

      passed,

      status: passed ? "passed" : "failed",
    });
  }

  function skip(id) {
    checks.push({
      id,

      passed: null,

      status: "skipped",
    });
  }

  let fixtures = null;

  check("fixture-creation", () => {
    fixtures = createSelfCheckFixtures();

    return fixtures !== null;
  });

  check("local-type-contracts", () =>
    validateGeometryTypes().valid,
  );

  check("contract-only-mode", () =>
    GEOMETRY_TYPES_MODE === "contract-only",
  );

  check("contract-version", () =>
    GEOMETRY_TYPES_CONTRACT_VERSION === 1,
  );

  check("valid-identifier", () =>
    isGeometryIdentifier("geometry:001"),
  );

  check("invalid-identifier", () =>
    !isGeometryIdentifier("invalid identifier"),
  );

  check("reserved-identifier", () =>
    !isGeometryIdentifier("constructor"),
  );

  check("deterministic-identifier", () =>
    createGeometryIdentifier({
      namespace: "geometry",
      sequence: 1,
    }) === "geometry:1",
  );

  check("valid-revision", () =>
    isGeometryRevision(0),
  );

  check("negative-revision-rejected", () =>
    !isGeometryRevision(-1),
  );

  check("fractional-revision-rejected", () =>
    !isGeometryRevision(1.5),
  );

  check("valid-vector", () =>
    isGeometryVector3(fixtures.origin),
  );

  check("non-finite-vector-rejected", () =>
    !isGeometryVector3({
      x: Infinity,
      y: 0,
      z: 0,
    }),
  );

  check("unit-direction", () =>
    isGeometryUnitDirection(
      fixtures.yDirection,
    ),
  );

  check("zero-direction-rejected", () =>
    !isGeometryUnitDirection(
      fixtures.origin,
    ),
  );

  check("coordinates-valid", () =>
    validateGeometryCoordinates(
      GEOMETRY_TYPES_COORDINATES,
    ).valid,
  );

  check("wrong-up-axis-rejected", () =>
    !validateGeometryCoordinates({
      ...GEOMETRY_TYPES_COORDINATES,
      upAxis: "Z",
    }).valid,
  );

  check("valid-owner", () =>
    validateGeometryOwner(
      fixtures.owner,
    ).valid,
  );

  check("owner-mismatch-rejected", () =>
    !validateGeometryOwner({
      ...fixtures.owner,
      ownerId: "other-workspace",
    }).valid,
  );

  check("verified-owner-claim-rejected", () =>
    !validateGeometryOwner({
      ...fixtures.owner,
      ownershipVerified: true,
    }).valid,
  );

  check("point-descriptor-valid", () =>
    isGeometryPointDescriptor(
      fixtures.point,
    ),
  );

  check("curve-descriptor-valid", () =>
    isGeometryCurveDescriptor(
      fixtures.line,
    ),
  );

  check("surface-descriptor-valid", () =>
    isGeometrySurfaceDescriptor(
      fixtures.plane,
    ),
  );

  check("solid-descriptor-valid", () =>
    isGeometrySolidDescriptor(
      fixtures.box,
    ),
  );

  check("primitive-descriptor-valid", () =>
    isGeometryPrimitiveDescriptor(
      fixtures.cylinder,
    ),
  );

  check("compound-descriptor-valid", () =>
    isGeometryCompoundDescriptor(
      fixtures.compound,
    ),
  );

  check("descriptor-immutable", () =>
    Object.isFrozen(fixtures.box),
  );

  check("nested-parameters-immutable", () =>
    Object.isFrozen(fixtures.box.parameters),
  );

  check("nested-vector-immutable", () =>
    Object.isFrozen(
      fixtures.box.parameters.origin,
    ),
  );

  check("negative-radius-rejected", () =>
    !validateGeometryPrimitiveParameters(
      "cylinder",
      {
        ...fixtures.cylinder.parameters,
        radius: -1,
      },
    ).valid,
  );

  check("zero-height-rejected", () =>
    !validateGeometryPrimitiveParameters(
      "cylinder",
      {
        ...fixtures.cylinder.parameters,
        height: 0,
      },
    ).valid,
  );

  check("zero-length-line-rejected", () =>
    !validateGeometryCurveParameters(
      "line",
      {
        start: fixtures.origin,
        end: fixtures.origin,
      },
    ).valid,
  );

  check("invalid-plane-orientation-rejected", () =>
    !validateGeometrySurfaceParameters(
      "plane",
      {
        origin: fixtures.origin,

        normal: fixtures.yDirection,

        xDirection: fixtures.yDirection,
      },
    ).valid,
  );

  check("invalid-torus-radii-rejected", () =>
    !validateGeometryPrimitiveParameters(
      "torus",
      {
        primitiveType: "torus",

        center: fixtures.origin,

        axis: fixtures.yDirection,

        majorRadius: 2,

        minorRadius: 5,
      },
    ).valid,
  );

  check("invalid-cone-radii-rejected", () =>
    !validateGeometryPrimitiveParameters(
      "cone",
      {
        primitiveType: "cone",

        origin: fixtures.origin,

        axis: fixtures.yDirection,

        bottomRadius: 0,

        topRadius: 0,

        height: 10,
      },
    ).valid,
  );

  check("unknown-parameter-rejected", () =>
    !validateGeometryPointParameters({
      position: fixtures.origin,
      unknown: true,
    }).valid,
  );

  check("valid-reference", () =>
    validateGeometryReference(
      fixtures.boxReference,
    ).valid,
  );

  check("duplicate-reference-rejected", () =>
    !validateGeometryReferences([
      fixtures.boxReference,
      fixtures.boxReference,
    ]).valid,
  );

  check("self-dependency-rejected", () =>
    !validateGeometryReferences(
      [fixtures.boxReference],
      {
        geometryId: fixtures.box.id,
      },
    ).valid,
  );

  check("resolved-reference-rejected", () =>
    !validateGeometryReference({
      ...fixtures.boxReference,
      resolved: true,
    }).valid,
  );

  check("missing-compound-dependency-rejected", () =>
    !validateGeometryDescriptor({
      ...fixtures.compound,
      dependencies: [],
    }).valid,
  );

  check("materialization-claim-rejected", () =>
    !validateGeometryDescriptor({
      ...fixtures.box,
      materialized: true,
    }).valid,
  );

  check("native-handle-claim-rejected", () =>
    !validateGeometryDescriptor({
      ...fixtures.box,
      nativeHandleAllocated: true,
    }).valid,
  );

  check("execution-claim-rejected", () =>
    !validateGeometryDescriptor({
      ...fixtures.box,
      executionEnabled: true,
    }).valid,
  );

  check("function-serialization-rejected", () =>
    !validateGeometrySerializableData({
      callback: () => true,
    }).valid,
  );

  check("native-object-rejected", () =>
    !validateGeometrySerializableData(
      new Date(),
    ).valid,
  );

  check("circular-data-rejected", () => {
    const value = {};

    value.self = value;

    return !validateGeometrySerializableData(
      value,
    ).valid;
  });

  check("sparse-array-rejected", () =>
    !validateGeometrySerializableData(
      new Array(3),
    ).valid,
  );

  check("array-subclass-rejected", () => {
    class CustomArray extends Array {}

    return !validateGeometrySerializableData(
      new CustomArray(),
    ).valid;
  });

  check("accessor-not-invoked", () => {
    let invoked = false;

    const value = {};

    Object.defineProperty(value, "property", {
      enumerable: true,

      get() {
        invoked = true;

        return 1;
      },
    });

    return (
      !validateGeometrySerializableData(value).valid &&
      invoked === false
    );
  });

  check("toJSON-property-rejected", () =>
    !validateGeometrySerializableData({
      toJSON: "unsupported",
    }).valid,
  );

  check("serialization-budget-enforced", () =>
    !validateGeometrySerializableData(
      "oversized",
      {
        maximumBytes: 2,
      },
    ).valid,
  );

  check("canonical-serialization", () =>
    serializeGeometryData({
      a: 1,
      b: 2,
    }) ===
    serializeGeometryData({
      b: 2,
      a: 1,
    }),
  );

  check("descriptor-round-trip", () =>
    validateGeometryDescriptor(
      JSON.parse(
        serializeGeometryData(fixtures.box),
      ),
    ).valid,
  );

  check("valid-revision-token", () =>
    validateGeometryRevisionToken(
      createGeometryRevisionToken(fixtures.box),

      fixtures.box,
    ).valid,
  );

  check("stale-revision-token-rejected", () =>
    !validateGeometryRevisionToken(
      createGeometryRevisionToken(fixtures.box),

      {
        ...fixtures.box,
        revision: 1,
      },
    ).valid,
  );

  check("changed-content-token-rejected", () =>
    !validateGeometryRevisionToken(
      createGeometryRevisionToken(fixtures.box),

      {
        ...fixtures.box,
        label: "Changed label",
      },
    ).valid,
  );

  check("stale-workspace-rejected", () =>
    !validateGeometryWorkspaceRevision(
      fixtures.box,
      {
        workspaceId: fixtures.owner.workspaceId,

        workspaceRevision: 2,
      },
    ).valid,
  );

  check("lifecycle-proposal-detached", () => {
    const proposal = createGeometryLifecycleProposal({
      descriptor: fixtures.box,

      nextStatus:
        GEOMETRY_LIFECYCLE_STATUS.STRUCTURALLY_VALIDATED,

      expectedToken:
        createGeometryRevisionToken(fixtures.box),
    });

    return (
      proposal.committed === false &&
      proposal.afterRevision === 1 &&
      fixtures.box.revision === 0 &&
      proposal.proposedDescriptor.materialized === false
    );
  });

  check("duplicate-descriptor-rejected", () =>
    !validateGeometryDescriptorCollection([
      fixtures.box,
      fixtures.box,
    ]).valid,
  );

  check("collection-valid", () =>
    validateGeometryDescriptorCollection([
      fixtures.box,
      fixtures.compound,
    ]).valid,
  );

  check("local-dependency-graph-valid", () =>
    validateGeometryCollectionDependencies([
      fixtures.compound,
      fixtures.box,
    ]).localDependencyGraphValid,
  );

  check("missing-dependency-rejected", () =>
    !validateGeometryCollectionDependencies([
      fixtures.compound,
    ]).valid,
  );

  check("cyclic-dependency-rejected", () => {
    const firstReference = createGeometryReference({
      id: "geometry:cycle-b",

      type: "geometry",
    });

    const secondReference = createGeometryReference({
      id: "geometry:cycle-a",

      type: "geometry",
    });

    const first = createGeometryPointDescriptor({
      id: "geometry:cycle-a",

      owner: fixtures.owner,

      parameters: {
        position: fixtures.origin,
      },

      dependencies: [firstReference],
    });

    const second = createGeometryPointDescriptor({
      id: "geometry:cycle-b",

      owner: fixtures.owner,

      parameters: {
        position: fixtures.origin,
      },

      dependencies: [secondReference],
    });

    return !validateGeometryCollectionDependencies([
      first,
      second,
    ]).valid;
  });

  check("selector-by-id", () =>
    getGeometryDescriptorById(
      [fixtures.box],

      fixtures.box.id,
    )?.id === fixtures.box.id,
  );

  check("selector-by-type", () =>
    getGeometryDescriptorsByType(
      [
        fixtures.box,

        fixtures.line,
      ],

      GEOMETRY_TYPE.SOLID,
    ).length === 1,
  );

  check("statistics-materialization-zero", () =>
    getGeometryDescriptorStatistics([
      fixtures.box,
      fixtures.line,
    ])?.materializedCount === 0,
  );

  check("safe-factory-failure", () =>
    !tryCreateGeometryDescriptor({}).ok,
  );

  check("parameter-coverage-complete", () =>
    inspectGeometryTypesCoverage()
      .parameterCoverageComplete,
  );

  check("kernel-projection-detached", () => {
    const projection =
      createKernelGeometryDescriptorProjection(
        fixtures.box,
      );

    return (
      projection.materialized === false &&
      projection.executionEnabled === false &&
      !hasOwn(projection, "owner")
    );
  });

  if (includeUpstreamChecks === true) {
    check("kernel-projection-compatible", () =>
      validateKernelGeometryProjection(
        fixtures.box,
      ).valid,
    );

    check("configuration-compatible", () =>
      validateGeometryTypesConfigCompatibility()
        .valid,
    );

    check("upstream-restrictions-preserved", () =>
      validateGeometryTypesRestrictions().valid,
    );
  } else {
    skip("kernel-projection-compatible");

    skip("configuration-compatible");

    skip("upstream-restrictions-preserved");
  }

  check("execution-disabled", () =>
    !isGeometryTypesExecutionEnabled(),
  );

  check("materialization-disabled", () =>
    !isGeometryTypesMaterializationEnabled(),
  );

  check("technical-acceptance-disabled", () =>
    !isGeometryTypesAcceptanceGranted(),
  );

  check("phase3-deferred-preserved", () =>
    GEOMETRY_TYPES_ACCEPTANCE_GATES
      .phase3DeferredSteps === 5,
  );

  check("phase4-acceptance-preserved", () =>
    GEOMETRY_TYPES_ACCEPTANCE_GATES
      .phase4TechnicalAcceptanceGranted === false,
  );

  check("phase5-acceptance-preserved", () =>
    GEOMETRY_TYPES_ACCEPTANCE_GATES
      .phase5TechnicalAcceptanceGranted === false,
  );

  check("phase61-acceptance-preserved", () =>
    GEOMETRY_TYPES_ACCEPTANCE_GATES
      .phase61TechnicalAcceptanceGranted === false,
  );

  const passedChecks = checks.filter(
    value => value.status === "passed",
  ).length;

  const failedChecks = checks.filter(
    value => value.status === "failed",
  ).length;

  const skippedChecks = checks.filter(
    value => value.status === "skipped",
  ).length;

  return deepFreeze({
    version: GEOMETRY_TYPES_VERSION,

    phase: GEOMETRY_TYPES_PHASE,

    totalChecks: checks.length,

    executedChecks:
      passedChecks + failedChecks,

    passedChecks,

    failedChecks,

    skippedChecks,

    passed:
      passedChecks > 0 &&
      failedChecks === 0,

    allChecksPassed:
      checks.length > 0 &&
      passedChecks === checks.length,

    checks,

    upstreamChecksRequested:
      includeUpstreamChecks === true,

    repositoryVerified: false,

    integrationVerified: false,

    runtimeVerified: false,

    executionEnabled: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 50. CENTRALIZED DIAGNOSTICS
 * ======================================================= */

export function createGeometryTypesDiagnostics({
  includeSelfChecks = false,

  includeUpstreamChecks = false,
} = {}) {
  const localValidation =
    validateGeometryTypes();

  const dependencies =
    inspectGeometryTypesDependencies();

  const coverage =
    inspectGeometryTypesCoverage();

  const configCompatibility =
    validateGeometryTypesConfigCompatibility();

  const restrictions =
    validateGeometryTypesRestrictions();

  const selfChecks = includeSelfChecks === true
    ? runGeometryTypesSelfChecks({
        includeUpstreamChecks,
      })
    : null;

  return deepFreeze({
    version: GEOMETRY_TYPES_VERSION,

    phase: GEOMETRY_TYPES_PHASE,

    contractVersion:
      GEOMETRY_TYPES_CONTRACT_VERSION,

    mode: GEOMETRY_TYPES_MODE,

    diagnosticStatus: "blocked",

    sourceContractDefined: true,

    localValidation,

    dependencies,

    coverage,

    configCompatibility,

    restrictions,

    selfChecks,

    structuralValidationPassed:
      localValidation.valid,

    structuralSelfChecksExecuted:
      selfChecks !== null,

    acceptanceGates:
      GEOMETRY_TYPES_ACCEPTANCE_GATES,

    executionStatus:
      getGeometryTypesExecutionStatus(),

    assumptions: [
      "Phase 6.2 parameter contracts are proposed descriptor contracts.",

      "Actual upstream source contracts require repository inspection.",

      "Kernel projection compatibility does not prove exact CAD geometry validity.",

      "Ownership and external references remain unverified.",

      "Resource limits describe serialized data, not native memory.",

      "Lifecycle proposals do not commit registry or workspace changes.",

      "Spline descriptors do not yet define complete knot and weight contracts.",

      "Representation identifiers express intent only.",
    ],

    repositoryVerified: false,

    integrationVerified: false,

    runtimeVerified: false,

    executionAuthorized: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 51. DIAGNOSTIC SELECTORS
 * ======================================================= */

export function getGeometryTypesFailedChecks({
  includeUpstreamChecks = false,
} = {}) {
  const report = runGeometryTypesSelfChecks({
    includeUpstreamChecks,
  });

  return deepFreeze(
    report.checks.filter(
      check => check.status === "failed",
    ),
  );
}

export function serializeGeometryDescriptor(descriptor) {
  const value = cloneSerializableData(descriptor);

  assertGeometryTypeValidation(
    validateGeometryDescriptor(value),
  );

  return canonicalStringify(value);
}

export function serializeGeometryTypesDiagnostics(
  options = {},
) {
  return JSON.stringify(
    createGeometryTypesDiagnostics(options),
    null,
    2,
  );
}

export function printGeometryTypesDiagnostics(
  options = {},
) {
  const report =
    createGeometryTypesDiagnostics(options);

  console.info(
    "[JewelCAD Studio] Geometry types diagnostics",
  );

  console.info(
    "Diagnostic status:",
    report.diagnosticStatus,
  );

  console.table(
    report.coverage.comparisons,
  );

  console.table(
    report.coverage.parameterCoverage,
  );

  if (report.selfChecks !== null) {
    console.table(
      report.selfChecks.checks,
    );
  }

  console.info(
    "Execution status:",
    report.executionStatus,
  );

  return report;
}

/* =========================================================
 * 52. CENTRALIZED TYPES AGGREGATE
 * ======================================================= */

export const GEOMETRY_TYPES = deepFreeze({
  version: GEOMETRY_TYPES_VERSION,

  phase: GEOMETRY_TYPES_PHASE,

  contractVersion:
    GEOMETRY_TYPES_CONTRACT_VERSION,

  mode: GEOMETRY_TYPES_MODE,

  coordinates:
    GEOMETRY_TYPES_COORDINATES,

  descriptorKinds:
    GEOMETRY_DESCRIPTOR_KIND,

  descriptorOrigins:
    GEOMETRY_DESCRIPTOR_ORIGIN,

  ownerTypes:
    GEOMETRY_OWNER_TYPE,

  descriptorFields:
    GEOMETRY_DESCRIPTOR_FIELDS,

  referenceFields:
    GEOMETRY_REFERENCE_FIELDS,

  ownerFields:
    GEOMETRY_OWNER_FIELDS,

  revisionTokenFields:
    GEOMETRY_REVISION_TOKEN_FIELDS,

  parameterContracts: {
    point:
      GEOMETRY_POINT_PARAMETER_FIELDS,

    curve:
      GEOMETRY_CURVE_PARAMETER_CONTRACTS,

    surface:
      GEOMETRY_SURFACE_PARAMETER_CONTRACTS,

    primitive:
      GEOMETRY_PRIMITIVE_PARAMETER_CONTRACTS,

    featureSolid:
      GEOMETRY_FEATURE_SOLID_PARAMETER_FIELDS,

    compound:
      GEOMETRY_COMPOUND_PARAMETER_FIELDS,
  },

  limits:
    GEOMETRY_TYPES_LIMITS,

  restrictions:
    GEOMETRY_TYPES_RESTRICTIONS,

  acceptanceGates:
    GEOMETRY_TYPES_ACCEPTANCE_GATES,

  executionEnabled: false,

  materializationEnabled: false,

  technicalAcceptanceGranted: false,
});

/* =========================================================
 * 53. CENTRALIZED GEOMETRY TYPES SERVICE
 * ======================================================= */

export const geometryTypesService = Object.freeze({
  version: GEOMETRY_TYPES_VERSION,

  phase: GEOMETRY_TYPES_PHASE,

  contractVersion:
    GEOMETRY_TYPES_CONTRACT_VERSION,

  mode: GEOMETRY_TYPES_MODE,

  types: GEOMETRY_TYPES,

  isIdentifier:
    isGeometryIdentifier,

  isRevision:
    isGeometryRevision,

  createIdentifier:
    createGeometryIdentifier,

  createVector3:
    createGeometryVector3,

  isVector3:
    isGeometryVector3,

  isUnitDirection:
    isGeometryUnitDirection,

  createOwner:
    createGeometryOwner,

  validateOwner:
    validateGeometryOwner,

  createReference:
    createGeometryReference,

  validateReference:
    validateGeometryReference,

  validateReferences:
    validateGeometryReferences,

  getReferenceKey:
    getGeometryReferenceKey,

  validateCoordinates:
    validateGeometryCoordinates,

  validateMetadata:
    validateGeometryMetadata,

  validateSerializableData:
    validateGeometrySerializableData,

  getParameterContract:
    getGeometryParameterContract,

  validateParameters:
    validateGeometryParameters,

  validatePointParameters:
    validateGeometryPointParameters,

  validateCurveParameters:
    validateGeometryCurveParameters,

  validateSurfaceParameters:
    validateGeometrySurfaceParameters,

  validatePrimitiveParameters:
    validateGeometryPrimitiveParameters,

  validateSolidParameters:
    validateGeometrySolidParameters,

  validateCompoundParameters:
    validateGeometryCompoundParameters,

  validateRepresentation:
    validateGeometryRepresentation,

  validateLifecycle:
    validateGeometryDescriptorLifecycle,

  createDescriptor:
    createGeometryDescriptor,

  createPoint:
    createGeometryPointDescriptor,

  createCurve:
    createGeometryCurveDescriptor,

  createSurface:
    createGeometrySurfaceDescriptor,

  createSolid:
    createGeometrySolidDescriptor,

  createPrimitive:
    createGeometryPrimitiveDescriptor,

  createFeatureSolid:
    createGeometryFeatureSolidDescriptor,

  createCompound:
    createGeometryCompoundDescriptor,

  tryCreateDescriptor:
    tryCreateGeometryDescriptor,

  tryCreatePoint:
    tryCreateGeometryPointDescriptor,

  tryCreateCurve:
    tryCreateGeometryCurveDescriptor,

  tryCreateSurface:
    tryCreateGeometrySurfaceDescriptor,

  tryCreateSolid:
    tryCreateGeometrySolidDescriptor,

  tryCreatePrimitive:
    tryCreateGeometryPrimitiveDescriptor,

  tryCreateCompound:
    tryCreateGeometryCompoundDescriptor,

  validateDescriptor:
    validateGeometryDescriptor,

  isDescriptor:
    isGeometryDescriptor,

  isPoint:
    isGeometryPointDescriptor,

  isCurve:
    isGeometryCurveDescriptor,

  isSurface:
    isGeometrySurfaceDescriptor,

  isSolid:
    isGeometrySolidDescriptor,

  isPrimitive:
    isGeometryPrimitiveDescriptor,

  isCompound:
    isGeometryCompoundDescriptor,

  isMaterialized:
    isGeometryMaterialized,

  createRevisionToken:
    createGeometryRevisionToken,

  validateRevisionToken:
    validateGeometryRevisionToken,

  validateWorkspaceRevision:
    validateGeometryWorkspaceRevision,

  createLifecycleProposal:
    createGeometryLifecycleProposal,

  createCollection:
    createGeometryDescriptorCollection,

  validateCollection:
    validateGeometryDescriptorCollection,

  validateCollectionDependencies:
    validateGeometryCollectionDependencies,

  getById:
    getGeometryDescriptorById,

  getByType:
    getGeometryDescriptorsByType,

  getByOwner:
    getGeometryDescriptorsByOwner,

  getByLifecycle:
    getGeometryDescriptorsByLifecycle,

  getDependencies:
    getGeometryDescriptorDependencies,

  getStatistics:
    getGeometryDescriptorStatistics,

  createKernelProjection:
    createKernelGeometryDescriptorProjection,

  validateKernelProjection:
    validateKernelGeometryProjection,

  inspectDependencies:
    inspectGeometryTypesDependencies,

  inspectCoverage:
    inspectGeometryTypesCoverage,

  validateTypes:
    validateGeometryTypes,

  validateConfigCompatibility:
    validateGeometryTypesConfigCompatibility,

  validateRestrictions:
    validateGeometryTypesRestrictions,

  validateCompatibility:
    validateGeometryTypesCompatibility,

  getLimits:
    getGeometryTypesLimits,

  getRestrictions:
    getGeometryTypesRestrictions,

  getAcceptanceGates:
    getGeometryTypesAcceptanceGates,

  getExecutionStatus:
    getGeometryTypesExecutionStatus,

  isExecutionEnabled:
    isGeometryTypesExecutionEnabled,

  isMaterializationEnabled:
    isGeometryTypesMaterializationEnabled,

  isAcceptanceGranted:
    isGeometryTypesAcceptanceGranted,

  runSelfChecks:
    runGeometryTypesSelfChecks,

  createDiagnostics:
    createGeometryTypesDiagnostics,

  getFailedChecks:
    getGeometryTypesFailedChecks,

  serializeDescriptor:
    serializeGeometryDescriptor,

  serializeDiagnostics:
    serializeGeometryTypesDiagnostics,

  printDiagnostics:
    printGeometryTypesDiagnostics,
});

export default geometryTypesService;

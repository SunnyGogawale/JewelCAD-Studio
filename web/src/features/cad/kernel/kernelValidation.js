/**
 * @file kernelValidation.js
 * @module JewelCAD/Kernel/Validation
 * @phase 6
 * @step 6.1.5
 *
 * Centralized contract-only CAD kernel validation.
 *
 * No kernel initialization, native handles, geometry execution,
 * workspace mutation, persistence or manufacturing validation.
 */

import * as kernelConfig from "../config/cadKernelConfig.js";
import * as kernelConstants from "../constants/cadKernelConstants.js";
import * as kernelUtils from "../utils/cadKernelUtils.js";
import * as kernelTypes from "./kernelTypes.js";

/* =========================================================
 * MODULE INFORMATION
 * ======================================================= */

export const KERNEL_VALIDATION_VERSION = "1.0.0";
export const KERNEL_VALIDATION_PHASE = "6.1.5";
export const KERNEL_VALIDATION_CONTRACT_VERSION = 1;
export const KERNEL_VALIDATION_MODE = "contract-only";

export const KERNEL_VALIDATION_EXECUTION_ENABLED = false;
export const KERNEL_VALIDATION_MUTATION_ENABLED = false;
export const KERNEL_VALIDATION_ACCEPTANCE_GRANTED = false;

/* =========================================================
 * INTERNAL UTILITIES
 * ======================================================= */

function deepFreeze(value) {
  if (value !== null && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }

  return value;
}

function immutableCopy(value) {
  return deepFreeze(JSON.parse(JSON.stringify(value)));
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

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isSafeCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function contains(collection, value) {
  return Object.values(collection).includes(value);
}

/* =========================================================
 * SHARED TYPE CONTRACTS
 * ======================================================= */

const {
  KERNEL_OPERATION_TYPE: OPERATION,
  KERNEL_REFERENCE_TYPE: REFERENCE,
  KERNEL_GEOMETRY_TYPE: GEOMETRY,
  KERNEL_TOPOLOGY_TYPE: TOPOLOGY,
  KERNEL_FEATURE_TYPE: FEATURE,
  KERNEL_SOLID_TYPE: SOLID,
  KERNEL_TYPE_LIMITS: TYPE_LIMITS,
  KERNEL_TYPE_COORDINATES: COORDINATES,
  KERNEL_TYPE_RESTRICTIONS: TYPE_RESTRICTIONS,
} = kernelTypes;

/* =========================================================
 * VALIDATION COORDINATES
 * ======================================================= */

export const KERNEL_VALIDATION_COORDINATES = deepFreeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

/* =========================================================
 * VALIDATION LIMITS
 *
 * Provisional semantic limits.
 * Upstream configuration reconciliation is pending.
 * ======================================================= */

export const KERNEL_VALIDATION_LIMITS = deepFreeze({
  minimumLength: 0.001,
  maximumLength: 100000,
  minimumRadius: 0.001,
  maximumRadius: 50000,
  minimumAngle: 0.000001,
  maximumAngle: Math.PI * 2,
  linearTolerance: 0.000001,
  angularTolerance: 0.000001,
  maximumCoordinateMagnitude: TYPE_LIMITS.maximumCoordinateMagnitude,
  maximumDescriptorBytes: TYPE_LIMITS.maximumDescriptorBytes,
  maximumMetadataBytes: TYPE_LIMITS.maximumMetadataBytes,
  maximumReferences: TYPE_LIMITS.maximumReferences,
  maximumDependencies: TYPE_LIMITS.maximumDependencies,
  maximumFeatures: 1000,
  maximumGeometries: 1000,
  maximumTopologyReferences: 5000,
  maximumDependencyEdges: 20000,
  maximumDependencyDepth: 64,
  maximumIssues: TYPE_LIMITS.maximumIssues,
  maximumOperationsPerBatch: TYPE_LIMITS.maximumOperationsPerBatch,
  maximumPreviewVertices: TYPE_LIMITS.maximumPreviewVertices,
  maximumPreviewTriangles: TYPE_LIMITS.maximumPreviewTriangles,
  maximumPreviewIndices: TYPE_LIMITS.maximumPreviewIndices,
  maximumSnapshotBytes: TYPE_LIMITS.maximumDescriptorBytes,
});

/* =========================================================
 * VALIDATION STATUS
 * ======================================================= */

export const KERNEL_VALIDATION_STATUS = deepFreeze({
  VALID: "valid",
  INVALID: "invalid",
  BLOCKED: "blocked",
  STALE: "stale",
  UNVERIFIED: "unverified",
});

/* =========================================================
 * VALIDATION CATEGORIES
 * ======================================================= */

export const KERNEL_VALIDATION_CATEGORY = deepFreeze({
  CONFIGURATION: "configuration",
  SERIALIZATION: "serialization",
  COORDINATES: "coordinates",
  GEOMETRY: "geometry",
  TOPOLOGY: "topology",
  PRIMITIVE: "primitive",
  FEATURE: "feature",
  OPERATION: "operation",
  REFERENCE: "reference",
  DEPENDENCY: "dependency",
  REVISION: "revision",
  REQUEST: "request",
  RESULT: "result",
  RESOURCE: "resource",
  RESTRICTION: "restriction",
  INTEGRATION: "integration",
  ACCEPTANCE: "acceptance",
});

/* =========================================================
 * VALIDATION CODES
 * ======================================================= */

export const KERNEL_VALIDATION_CODE = deepFreeze({
  OK: "OK",
  INVALID_TYPE: "INVALID_TYPE",
  INVALID_FIELD: "INVALID_FIELD",
  INVALID_NUMBER: "INVALID_NUMBER",
  INVALID_LENGTH: "INVALID_LENGTH",
  INVALID_RADIUS: "INVALID_RADIUS",
  INVALID_ANGLE: "INVALID_ANGLE",
  INVALID_VECTOR: "INVALID_VECTOR",
  INVALID_DIRECTION: "INVALID_DIRECTION",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_REVISION: "INVALID_REVISION",
  INVALID_COORDINATES: "INVALID_COORDINATES",
  INVALID_PRIMITIVE: "INVALID_PRIMITIVE",
  INVALID_OPERATION: "INVALID_OPERATION",
  INVALID_PAYLOAD: "INVALID_PAYLOAD",
  INVALID_REFERENCE: "INVALID_REFERENCE",
  INVALID_GEOMETRY: "INVALID_GEOMETRY",
  INVALID_TOPOLOGY: "INVALID_TOPOLOGY",
  INVALID_FEATURE: "INVALID_FEATURE",
  INVALID_REQUEST: "INVALID_REQUEST",
  INVALID_RESULT: "INVALID_RESULT",
  INVALID_DEPENDENCY: "INVALID_DEPENDENCY",
  INVALID_BOOLEAN_OPERAND: "INVALID_BOOLEAN_OPERAND",
  MISSING_FIELD: "MISSING_FIELD",
  MISSING_REFERENCE: "MISSING_REFERENCE",
  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",
  DUPLICATE_REFERENCE: "DUPLICATE_REFERENCE",
  UNSUPPORTED_FIELD: "UNSUPPORTED_FIELD",
  UNSUPPORTED_OPERATION: "UNSUPPORTED_OPERATION",
  UNSUPPORTED_PRIMITIVE: "UNSUPPORTED_PRIMITIVE",
  UNSUPPORTED_CAPABILITY: "UNSUPPORTED_CAPABILITY",
  SELF_DEPENDENCY: "SELF_DEPENDENCY",
  CYCLIC_DEPENDENCY: "CYCLIC_DEPENDENCY",
  DEPENDENCY_DEPTH_EXCEEDED: "DEPENDENCY_DEPTH_EXCEEDED",
  STALE_REVISION: "STALE_REVISION",
  WORKSPACE_MISMATCH: "WORKSPACE_MISMATCH",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  NON_SERIALIZABLE: "NON_SERIALIZABLE",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  INTEGRATION_UNVERIFIED: "INTEGRATION_UNVERIFIED",
  ACCEPTANCE_PENDING: "ACCEPTANCE_PENDING",
});

/* =========================================================
 * RESTRICTED CAPABILITIES
 * ======================================================= */

export const KERNEL_VALIDATION_RESTRICTIONS = deepFreeze({
  ...TYPE_RESTRICTIONS,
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
 * PRIMITIVE PAYLOAD CONTRACTS
 * ======================================================= */

export const KERNEL_PRIMITIVE_PAYLOAD_CONTRACTS = deepFreeze({
  [SOLID.BOX]: ["primitiveType", "origin", "width", "height", "depth"],

  [SOLID.CYLINDER]: ["primitiveType", "origin", "axis", "radius", "height"],

  [SOLID.CONE]: [
    "primitiveType",
    "origin",
    "axis",
    "bottomRadius",
    "topRadius",
    "height",
  ],

  [SOLID.SPHERE]: ["primitiveType", "center", "radius"],

  [SOLID.TORUS]: [
    "primitiveType",
    "center",
    "axis",
    "majorRadius",
    "minorRadius",
  ],
});

/* =========================================================
 * OPERATION PAYLOAD CONTRACTS
 *
 * These are proposed semantic schemas, not execution APIs.
 * ======================================================= */

export const KERNEL_OPERATION_PAYLOAD_CONTRACTS = deepFreeze({
  [OPERATION.EXTRUDE]: ["distance", "direction", "solid"],

  [OPERATION.REVOLVE]: ["axisOrigin", "axisDirection", "angle", "solid"],

  [OPERATION.SWEEP]: ["solid", "orientation"],

  [OPERATION.LOFT]: ["solid", "ruled", "closed"],

  [OPERATION.BOOLEAN_UNION]: ["tolerance"],

  [OPERATION.BOOLEAN_SUBTRACT]: ["tolerance"],

  [OPERATION.BOOLEAN_INTERSECT]: ["tolerance"],

  [OPERATION.FILLET]: ["radius"],

  [OPERATION.CHAMFER]: ["distance"],

  [OPERATION.SHELL]: ["thickness", "direction"],

  [OPERATION.OFFSET]: ["distance", "direction"],

  [OPERATION.TESSELLATE]: [
    "linearDeflection",
    "angularDeflection",
    "relative",
    "budget",
  ],

  [OPERATION.INSPECT_TOPOLOGY]: ["topologyType"],

  [OPERATION.VALIDATE_GEOMETRY]: ["checkLevel"],
});

export const KERNEL_SWEEP_ORIENTATION = deepFreeze({
  FRENET: "frenet",
  CORRECTED_FRENET: "corrected-frenet",
  FIXED: "fixed",
});

export const KERNEL_OFFSET_DIRECTION = deepFreeze({
  INWARD: "inward",
  OUTWARD: "outward",
});

export const KERNEL_GEOMETRY_CHECK_LEVEL = deepFreeze({
  BASIC: "basic",
  TOPOLOGY: "topology",
  FULL: "full",
});

/* =========================================================
 * STRUCTURED VALIDATION REPORTS
 * ======================================================= */

export function createKernelValidationIssue(
  code,
  path,
  message,
  category = KERNEL_VALIDATION_CATEGORY.OPERATION,
) {
  return Object.freeze({
    code,
    path,
    message,
    category,
    severity: "error",
  });
}

function createIssueCollector() {
  const issues = [];
  let issueCount = 0;

  return {
    add(code, path, message, category) {
      issueCount += 1;

      if (issues.length < KERNEL_VALIDATION_LIMITS.maximumIssues) {
        issues.push(createKernelValidationIssue(code, path, message, category));
      }
    },

    require(condition, code, path, message, category) {
      if (!condition) {
        this.add(code, path, message, category);
      }

      return Boolean(condition);
    },

    merge(report, prefix = "") {
      const incoming = Array.isArray(report?.issues) ? report.issues : [];

      incoming.forEach((issue) => {
        this.add(
          issue.code ?? KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
          prefix ? `${prefix}.${issue.path ?? "$"}` : (issue.path ?? "$"),
          issue.message ?? "Validation failed.",
          issue.category ?? KERNEL_VALIDATION_CATEGORY.OPERATION,
        );
      });

      if (report?.valid === false) {
        const reportedCount = Number.isSafeInteger(report.issueCount)
          ? report.issueCount
          : incoming.length;

        issueCount += Math.max(0, reportedCount - incoming.length);

        if (incoming.length === 0) {
          this.add(
            KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
            prefix || "$",
            "Upstream validation failed.",
          );
        }
      }
    },

    get count() {
      return issueCount;
    },

    get valid() {
      return issueCount === 0;
    },

    get issues() {
      return issues.slice();
    },
  };
}

function finalizeReport(collector, details = {}) {
  const issues = collector.issues;

  const stale = issues.some(
    (issue) => issue.code === KERNEL_VALIDATION_CODE.STALE_REVISION,
  );

  return deepFreeze({
    ...details,

    version: KERNEL_VALIDATION_VERSION,
    phase: KERNEL_VALIDATION_PHASE,
    contractVersion: KERNEL_VALIDATION_CONTRACT_VERSION,

    valid: collector.valid,

    status: collector.valid
      ? KERNEL_VALIDATION_STATUS.VALID
      : stale
        ? KERNEL_VALIDATION_STATUS.STALE
        : KERNEL_VALIDATION_STATUS.INVALID,

    code: collector.valid
      ? KERNEL_VALIDATION_CODE.OK
      : (issues[0]?.code ?? KERNEL_VALIDATION_CODE.INVALID_PAYLOAD),

    issueCount: collector.count,
    issues,
    issuesTruncated: collector.count > issues.length,

    mode: KERNEL_VALIDATION_MODE,

    executable: false,
    executionEnabled: false,
    kernelInitialized: false,
    geometryGenerated: false,
    topologyGenerated: false,
    workspaceMutated: false,
    persistenceEnabled: false,
    authorizationVerified: false,
    runtimeVerified: false,
    technicalAcceptanceGranted: false,
  });
}

export class KernelValidationError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "KernelValidationError";
    this.report = report;
    this.issues = report?.issues ?? [];
  }
}

export function assertKernelValidation(
  report,
  message = "Kernel contract validation failed.",
) {
  if (report?.valid !== true) {
    throw new KernelValidationError(message, report);
  }

  return report;
}

/* =========================================================
 * SERIALIZATION VALIDATION
 *
 * Reuses the Step 6.1.4 structural validator.
 * ======================================================= */

export function validateKernelData(
  value,
  { maximumBytes = KERNEL_VALIDATION_LIMITS.maximumDescriptorBytes } = {},
) {
  const collector = createIssueCollector();

  if (
    !Number.isSafeInteger(maximumBytes) ||
    maximumBytes < 1 ||
    maximumBytes > KERNEL_VALIDATION_LIMITS.maximumDescriptorBytes
  ) {
    collector.add(
      KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
      "maximumBytes",
      "Invalid serialization budget.",
      KERNEL_VALIDATION_CATEGORY.RESOURCE,
    );

    return finalizeReport(collector);
  }

  const report = kernelTypes.validateKernelSerializableData(value, {
    maximumBytes,
  });

  collector.merge(report);

  return finalizeReport(collector, {
    visitedNodes: report.visitedNodes ?? 0,
    estimatedBytes: report.estimatedBytes ?? 0,
    maximumBytes,
    complete: report.complete === true,
  });
}

/* =========================================================
 * EXACT FIELD VALIDATION
 * ======================================================= */

function validateFields(value, fields, collector, path = "payload") {
  if (
    !collector.require(
      isPlainObject(value),
      KERNEL_VALIDATION_CODE.INVALID_TYPE,
      path,
      "Expected a plain object.",
    )
  ) {
    return false;
  }

  fields.forEach((field) => {
    collector.require(
      hasOwn(value, field),
      KERNEL_VALIDATION_CODE.MISSING_FIELD,
      `${path}.${field}`,
      "Required field is missing.",
    );
  });

  const allowedFields = new Set(fields);

  Object.keys(value).forEach((field) => {
    collector.require(
      allowedFields.has(field),
      KERNEL_VALIDATION_CODE.UNSUPPORTED_FIELD,
      `${path}.${field}`,
      "Unsupported field.",
    );
  });

  return true;
}

/* =========================================================
 * NUMERIC VALIDATION
 * ======================================================= */

function validateNumberRange(
  value,
  minimum,
  maximum,
  collector,
  path,
  code = KERNEL_VALIDATION_CODE.INVALID_NUMBER,
) {
  return collector.require(
    isFiniteNumber(value) && value >= minimum && value <= maximum,
    code,
    path,
    `Expected a finite number between ${minimum} and ${maximum}.`,
  );
}

function validateBoolean(value, collector, path) {
  return collector.require(
    typeof value === "boolean",
    KERNEL_VALIDATION_CODE.INVALID_TYPE,
    path,
    "Expected a boolean value.",
  );
}

function validateLengthValue(value, collector, path) {
  return validateNumberRange(
    value,
    KERNEL_VALIDATION_LIMITS.minimumLength,
    KERNEL_VALIDATION_LIMITS.maximumLength,
    collector,
    path,
    KERNEL_VALIDATION_CODE.INVALID_LENGTH,
  );
}

function validateRadiusValue(value, collector, path, allowZero = false) {
  if (allowZero && value === 0) {
    return true;
  }

  return validateNumberRange(
    value,
    KERNEL_VALIDATION_LIMITS.minimumRadius,
    KERNEL_VALIDATION_LIMITS.maximumRadius,
    collector,
    path,
    KERNEL_VALIDATION_CODE.INVALID_RADIUS,
  );
}

function validateAngleValue(value, collector, path) {
  return validateNumberRange(
    value,
    KERNEL_VALIDATION_LIMITS.minimumAngle,
    KERNEL_VALIDATION_LIMITS.maximumAngle,
    collector,
    path,
    KERNEL_VALIDATION_CODE.INVALID_ANGLE,
  );
}

export function validateKernelLength(value) {
  const collector = createIssueCollector();

  validateLengthValue(value, collector, "length");

  return finalizeReport(collector);
}

export function validateKernelRadius(value) {
  const collector = createIssueCollector();

  validateRadiusValue(value, collector, "radius");

  return finalizeReport(collector);
}

export function validateKernelAngle(value) {
  const collector = createIssueCollector();

  validateAngleValue(value, collector, "angle");

  return finalizeReport(collector);
}

/* =========================================================
 * VECTOR AND DIRECTION VALIDATION
 * ======================================================= */

function validateVectorValue(value, collector, path) {
  return collector.require(
    kernelTypes.isKernelVector3(value),
    KERNEL_VALIDATION_CODE.INVALID_VECTOR,
    path,
    "Expected a finite x, y, z vector.",
  );
}

function validateDirectionValue(value, collector, path) {
  if (!validateVectorValue(value, collector, path)) {
    return false;
  }

  const length = Math.hypot(value.x, value.y, value.z);

  return collector.require(
    Math.abs(length - 1) <= KERNEL_VALIDATION_LIMITS.linearTolerance,
    KERNEL_VALIDATION_CODE.INVALID_DIRECTION,
    path,
    "Direction must be a normalized unit vector.",
  );
}

export function validateKernelDirection(value) {
  const collector = createIssueCollector();

  const serialization = validateKernelData(value);

  collector.merge(serialization);

  if (serialization.valid) {
    validateDirectionValue(value, collector, "direction");
  }

  return finalizeReport(collector);
}

/* =========================================================
 * PRIMITIVE PARAMETER VALIDATION
 * ======================================================= */

export function validateKernelPrimitivePayload(payload) {
  const collector = createIssueCollector();

  const serialization = validateKernelData(payload);

  collector.merge(serialization);

  if (!serialization.valid) {
    return finalizeReport(collector);
  }

  if (!isPlainObject(payload)) {
    collector.add(
      KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
      "payload",
      "Primitive payload must be a plain object.",
    );

    return finalizeReport(collector);
  }

  const type = payload.primitiveType;

  const fields = hasOwn(KERNEL_PRIMITIVE_PAYLOAD_CONTRACTS, type)
    ? KERNEL_PRIMITIVE_PAYLOAD_CONTRACTS[type]
    : null;

  if (!fields) {
    collector.add(
      KERNEL_VALIDATION_CODE.UNSUPPORTED_PRIMITIVE,
      "payload.primitiveType",
      "Unsupported solid primitive.",
      KERNEL_VALIDATION_CATEGORY.PRIMITIVE,
    );

    return finalizeReport(collector);
  }

  validateFields(payload, fields, collector);

  switch (type) {
    case SOLID.BOX: {
      validateVectorValue(payload.origin, collector, "payload.origin");

      ["width", "height", "depth"].forEach((field) => {
        validateLengthValue(payload[field], collector, `payload.${field}`);
      });

      break;
    }

    case SOLID.CYLINDER: {
      validateVectorValue(payload.origin, collector, "payload.origin");

      validateDirectionValue(payload.axis, collector, "payload.axis");

      validateRadiusValue(payload.radius, collector, "payload.radius");

      validateLengthValue(payload.height, collector, "payload.height");

      break;
    }

    case SOLID.CONE: {
      validateVectorValue(payload.origin, collector, "payload.origin");

      validateDirectionValue(payload.axis, collector, "payload.axis");

      validateRadiusValue(
        payload.bottomRadius,
        collector,
        "payload.bottomRadius",
        true,
      );

      validateRadiusValue(
        payload.topRadius,
        collector,
        "payload.topRadius",
        true,
      );

      validateLengthValue(payload.height, collector, "payload.height");

      collector.require(
        payload.bottomRadius > 0 || payload.topRadius > 0,
        KERNEL_VALIDATION_CODE.INVALID_PRIMITIVE,
        "payload",
        "Cone radii cannot both be zero.",
      );

      collector.require(
        isFiniteNumber(payload.bottomRadius) &&
          isFiniteNumber(payload.topRadius) &&
          Math.abs(payload.bottomRadius - payload.topRadius) >
            KERNEL_VALIDATION_LIMITS.linearTolerance,
        KERNEL_VALIDATION_CODE.INVALID_PRIMITIVE,
        "payload",
        "Equal cone radii must use a cylinder descriptor.",
      );

      break;
    }

    case SOLID.SPHERE: {
      validateVectorValue(payload.center, collector, "payload.center");

      validateRadiusValue(payload.radius, collector, "payload.radius");

      break;
    }

    case SOLID.TORUS: {
      validateVectorValue(payload.center, collector, "payload.center");

      validateDirectionValue(payload.axis, collector, "payload.axis");

      validateRadiusValue(
        payload.majorRadius,
        collector,
        "payload.majorRadius",
      );

      validateRadiusValue(
        payload.minorRadius,
        collector,
        "payload.minorRadius",
      );

      collector.require(
        isFiniteNumber(payload.majorRadius) &&
          isFiniteNumber(payload.minorRadius) &&
          payload.majorRadius - payload.minorRadius >
            KERNEL_VALIDATION_LIMITS.linearTolerance,
        KERNEL_VALIDATION_CODE.INVALID_PRIMITIVE,
        "payload",
        "Only non-self-intersecting ring torus intent is supported.",
      );

      break;
    }

    default:
      collector.add(
        KERNEL_VALIDATION_CODE.UNSUPPORTED_PRIMITIVE,
        "payload.primitiveType",
        "Primitive is not supported.",
      );
  }

  return finalizeReport(collector, {
    primitiveType: type,
    parameterContractValidated: collector.valid,
    geometricFeasibilityVerified: false,
  });
}

/* =========================================================
 * OPERATION PARAMETER VALIDATION
 * ======================================================= */

export function validateKernelOperationPayload(operationType, payload) {
  const collector = createIssueCollector();

  if (!kernelTypes.isKernelOperationType(operationType)) {
    collector.add(
      KERNEL_VALIDATION_CODE.UNSUPPORTED_OPERATION,
      "operationType",
      "Unsupported kernel operation.",
    );

    return finalizeReport(collector);
  }

  if (operationType === OPERATION.CREATE_PRIMITIVE) {
    return validateKernelPrimitivePayload(payload);
  }

  const serialization = validateKernelData(payload);

  collector.merge(serialization);

  if (!serialization.valid) {
    return finalizeReport(collector);
  }

  const fields = KERNEL_OPERATION_PAYLOAD_CONTRACTS[operationType];

  if (!fields) {
    collector.add(
      KERNEL_VALIDATION_CODE.UNSUPPORTED_OPERATION,
      "operationType",
      "Operation payload contract is unavailable.",
    );

    return finalizeReport(collector);
  }

  if (!validateFields(payload, fields, collector)) {
    return finalizeReport(collector);
  }

  switch (operationType) {
    case OPERATION.EXTRUDE: {
      validateLengthValue(payload.distance, collector, "payload.distance");

      validateDirectionValue(payload.direction, collector, "payload.direction");

      validateBoolean(payload.solid, collector, "payload.solid");

      break;
    }

    case OPERATION.REVOLVE: {
      validateVectorValue(payload.axisOrigin, collector, "payload.axisOrigin");

      validateDirectionValue(
        payload.axisDirection,
        collector,
        "payload.axisDirection",
      );

      validateAngleValue(payload.angle, collector, "payload.angle");

      validateBoolean(payload.solid, collector, "payload.solid");

      break;
    }

    case OPERATION.SWEEP: {
      validateBoolean(payload.solid, collector, "payload.solid");

      collector.require(
        contains(KERNEL_SWEEP_ORIENTATION, payload.orientation),
        KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
        "payload.orientation",
        "Unsupported sweep orientation.",
      );

      break;
    }

    case OPERATION.LOFT: {
      ["solid", "ruled", "closed"].forEach((field) => {
        validateBoolean(payload[field], collector, `payload.${field}`);
      });

      break;
    }

    case OPERATION.BOOLEAN_UNION:
    case OPERATION.BOOLEAN_SUBTRACT:
    case OPERATION.BOOLEAN_INTERSECT: {
      validateNumberRange(
        payload.tolerance,
        KERNEL_VALIDATION_LIMITS.linearTolerance,
        KERNEL_VALIDATION_LIMITS.minimumLength,
        collector,
        "payload.tolerance",
      );

      break;
    }

    case OPERATION.FILLET: {
      validateRadiusValue(payload.radius, collector, "payload.radius");

      break;
    }

    case OPERATION.CHAMFER: {
      validateLengthValue(payload.distance, collector, "payload.distance");

      break;
    }

    case OPERATION.SHELL:
    case OPERATION.OFFSET: {
      const field =
        operationType === OPERATION.SHELL ? "thickness" : "distance";

      validateLengthValue(payload[field], collector, `payload.${field}`);

      collector.require(
        contains(KERNEL_OFFSET_DIRECTION, payload.direction),
        KERNEL_VALIDATION_CODE.INVALID_DIRECTION,
        "payload.direction",
        "Unsupported offset direction.",
      );

      break;
    }

    case OPERATION.TESSELLATE: {
      validateNumberRange(
        payload.linearDeflection,
        KERNEL_VALIDATION_LIMITS.linearTolerance,
        KERNEL_VALIDATION_LIMITS.maximumLength,
        collector,
        "payload.linearDeflection",
      );

      validateNumberRange(
        payload.angularDeflection,
        KERNEL_VALIDATION_LIMITS.minimumAngle,
        Math.PI,
        collector,
        "payload.angularDeflection",
        KERNEL_VALIDATION_CODE.INVALID_ANGLE,
      );

      validateBoolean(payload.relative, collector, "payload.relative");

      collector.merge(
        kernelTypes.validateKernelMeshBudget(payload.budget),
        "payload.budget",
      );

      break;
    }

    case OPERATION.INSPECT_TOPOLOGY: {
      collector.require(
        kernelTypes.isKernelTopologyType(payload.topologyType),
        KERNEL_VALIDATION_CODE.INVALID_TOPOLOGY,
        "payload.topologyType",
        "Unsupported topology type.",
      );

      break;
    }

    case OPERATION.VALIDATE_GEOMETRY: {
      collector.require(
        contains(KERNEL_GEOMETRY_CHECK_LEVEL, payload.checkLevel),
        KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
        "payload.checkLevel",
        "Unsupported geometry check level.",
      );

      break;
    }

    default:
      collector.add(
        KERNEL_VALIDATION_CODE.UNSUPPORTED_OPERATION,
        "operationType",
        "Operation validation is unavailable.",
      );
  }

  return finalizeReport(collector, {
    operationType,
    parameterContractValidated: collector.valid,
    geometricFeasibilityVerified: false,
  });
}

/* =========================================================
 * OPERATION REFERENCE ROLE VALIDATION
 *
 * Ordered reference roles:
 * - Extrude/revolve: sketch profile.
 * - Sweep: sketch profile, then sketch/geometry path.
 * - Loft: ordered sketch sections.
 * - Boolean: ordered geometry operands.
 * - Fillet/chamfer: geometry, followed by topology.
 * - Shell: geometry, followed by optional topology.
 * ======================================================= */

export function validateKernelOperationReferences(operation) {
  const collector = createIssueCollector();

  const structural = kernelTypes.validateKernelOperationDescriptor(operation);

  collector.merge(structural);

  if (!structural.valid) {
    return finalizeReport(collector);
  }

  const { type, references } = operation;

  function requireRole(index, allowedTypes) {
    collector.require(
      Boolean(references[index]) &&
        allowedTypes.includes(references[index].type),
      KERNEL_VALIDATION_CODE.INVALID_REFERENCE,
      `references[${index}]`,
      `Expected reference type: ${allowedTypes.join(" or ")}.`,
      KERNEL_VALIDATION_CATEGORY.REFERENCE,
    );
  }

  switch (type) {
    case OPERATION.CREATE_PRIMITIVE:
      break;

    case OPERATION.EXTRUDE:
    case OPERATION.REVOLVE:
      requireRole(0, [REFERENCE.SKETCH]);
      break;

    case OPERATION.SWEEP:
      requireRole(0, [REFERENCE.SKETCH]);

      requireRole(1, [REFERENCE.SKETCH, REFERENCE.GEOMETRY]);

      break;

    case OPERATION.LOFT:
      references.forEach((_, index) => {
        requireRole(index, [REFERENCE.SKETCH]);
      });

      break;

    case OPERATION.BOOLEAN_UNION:
    case OPERATION.BOOLEAN_SUBTRACT:
    case OPERATION.BOOLEAN_INTERSECT:
      references.forEach((_, index) => {
        requireRole(index, [REFERENCE.GEOMETRY]);
      });

      break;

    case OPERATION.FILLET:
    case OPERATION.CHAMFER:
    case OPERATION.SHELL:
      requireRole(0, [REFERENCE.GEOMETRY]);

      references.slice(1).forEach((_, index) => {
        requireRole(index + 1, [REFERENCE.TOPOLOGY]);
      });

      break;

    case OPERATION.OFFSET:
    case OPERATION.TESSELLATE:
    case OPERATION.INSPECT_TOPOLOGY:
    case OPERATION.VALIDATE_GEOMETRY:
      requireRole(0, [REFERENCE.GEOMETRY]);
      break;

    default:
      collector.add(
        KERNEL_VALIDATION_CODE.UNSUPPORTED_OPERATION,
        "operation.type",
        "Unsupported reference role contract.",
      );
  }

  return finalizeReport(collector, {
    referenceCount: references.length,
    referenceRolesValidated: collector.valid,
    referencesResolved: false,
  });
}

/* =========================================================
 * GEOMETRY DESCRIPTOR VALIDATION
 * ======================================================= */

export function validateKernelGeometryContract(geometry) {
  const collector = createIssueCollector();

  const structural = kernelTypes.validateKernelGeometryDescriptor(geometry);

  collector.merge(structural);

  if (!structural.valid) {
    return finalizeReport(collector);
  }

  let primitiveParametersValidated = false;

  if (
    geometry.type === GEOMETRY.SOLID &&
    hasOwn(geometry.parameters, "primitiveType")
  ) {
    const primitiveReport = validateKernelPrimitivePayload(geometry.parameters);

    collector.merge(primitiveReport, "geometry.parameters");

    primitiveParametersValidated = primitiveReport.valid;
  }

  return finalizeReport(collector, {
    geometryId: geometry.id,
    geometryRevision: geometry.revision,
    primitiveParametersValidated,
    completeGeometrySemanticsVerified: false,
    exactGeometryVerified: false,
    topologyVerified: false,
  });
}

/* =========================================================
 * SNAPSHOT CONTRACT
 *
 * Read-only supplied data.
 * No direct workspace or Zustand access.
 * ======================================================= */

export function validateKernelValidationSnapshot(snapshot) {
  const collector = createIssueCollector();

  const serialization = validateKernelData(snapshot, {
    maximumBytes: KERNEL_VALIDATION_LIMITS.maximumSnapshotBytes,
  });

  collector.merge(serialization);

  if (!serialization.valid) {
    return finalizeReport(collector);
  }

  if (
    !validateFields(
      snapshot,
      [
        "workspaceId",
        "revision",
        "coordinates",
        "geometries",
        "topologyReferences",
        "features",
        "references",
      ],
      collector,
      "snapshot",
    )
  ) {
    return finalizeReport(collector);
  }

  collector.require(
    kernelTypes.isKernelIdentifier(snapshot.workspaceId),
    KERNEL_VALIDATION_CODE.INVALID_IDENTIFIER,
    "snapshot.workspaceId",
    "Invalid workspace identifier.",
  );

  collector.require(
    kernelTypes.isKernelRevision(snapshot.revision),
    KERNEL_VALIDATION_CODE.INVALID_REVISION,
    "snapshot.revision",
    "Invalid workspace revision.",
  );

  collector.merge(kernelTypes.validateKernelCoordinates(snapshot.coordinates));

  const collections = [
    {
      field: "geometries",
      maximum: KERNEL_VALIDATION_LIMITS.maximumGeometries,
      validator: validateKernelGeometryContract,
    },

    {
      field: "topologyReferences",
      maximum: KERNEL_VALIDATION_LIMITS.maximumTopologyReferences,
      validator: kernelTypes.validateKernelTopologyReference,
    },

    {
      field: "features",
      maximum: KERNEL_VALIDATION_LIMITS.maximumFeatures,
      validator: kernelTypes.validateKernelFeatureDescriptor,
    },

    {
      field: "references",
      maximum: KERNEL_VALIDATION_LIMITS.maximumReferences,
      validator: kernelTypes.validateKernelReference,
    },
  ];

  for (const collection of collections) {
    const values = snapshot[collection.field];

    if (
      !collector.require(
        Array.isArray(values) && values.length <= collection.maximum,
        KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        `snapshot.${collection.field}`,
        "Invalid collection or resource limit exceeded.",
      )
    ) {
      continue;
    }

    const identifiers = new Set();

    values.forEach((value, index) => {
      const path = `snapshot.${collection.field}[${index}]`;

      const report = collection.validator(value);

      collector.merge(report, path);

      if (!report.valid) return;

      const identifier =
        collection.field === "references"
          ? `${value.type}:${value.id}`
          : value.id;

      collector.require(
        !identifiers.has(identifier),
        KERNEL_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
        `${path}.id`,
        "Duplicate descriptor identifier.",
      );

      identifiers.add(identifier);
    });
  }

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  const geometryMap = new Map(
    snapshot.geometries.map((geometry) => [geometry.id, geometry]),
  );

  const featureMap = new Map(
    snapshot.features.map((feature) => [feature.id, feature]),
  );

  const topologyMap = new Map(
    snapshot.topologyReferences.map((topology) => [topology.id, topology]),
  );

  const topologyLocations = new Set();

  snapshot.topologyReferences.forEach((topology, index) => {
    const geometry = geometryMap.get(topology.geometryId);

    collector.require(
      Boolean(geometry),
      KERNEL_VALIDATION_CODE.MISSING_REFERENCE,
      `snapshot.topologyReferences[${index}]`,
      "Topology owner geometry is missing.",
    );

    if (geometry) {
      collector.require(
        geometry.revision === topology.geometryRevision,
        KERNEL_VALIDATION_CODE.STALE_REVISION,
        `snapshot.topologyReferences[${index}]`,
        "Topology owner revision mismatch.",
      );
    }

    const key = JSON.stringify([
      topology.geometryId,
      topology.geometryRevision,
      topology.type,
      topology.localIndex,
    ]);

    collector.require(
      !topologyLocations.has(key),
      KERNEL_VALIDATION_CODE.DUPLICATE_REFERENCE,
      `snapshot.topologyReferences[${index}]`,
      "Duplicate topology location.",
    );

    topologyLocations.add(key);
  });

  snapshot.references.forEach((reference, index) => {
    const path = `snapshot.references[${index}]`;

    let expectedRevision = null;

    if (reference.type === REFERENCE.GEOMETRY) {
      expectedRevision = geometryMap.get(reference.id)?.revision ?? null;
    }

    if (reference.type === REFERENCE.FEATURE) {
      expectedRevision = featureMap.get(reference.id)?.revision ?? null;
    }

    if (reference.type === REFERENCE.TOPOLOGY) {
      expectedRevision =
        topologyMap.get(reference.id)?.geometryRevision ?? null;
    }

    if (
      [REFERENCE.GEOMETRY, REFERENCE.FEATURE, REFERENCE.TOPOLOGY].includes(
        reference.type,
      )
    ) {
      collector.require(
        expectedRevision !== null,
        KERNEL_VALIDATION_CODE.MISSING_REFERENCE,
        path,
        "Referenced descriptor is missing.",
      );

      if (expectedRevision !== null) {
        collector.require(
          reference.revision === expectedRevision,
          KERNEL_VALIDATION_CODE.STALE_REVISION,
          path,
          "Reference revision mismatch.",
        );
      }
    }
  });

  return finalizeReport(collector, {
    workspaceId: snapshot.workspaceId,
    workspaceRevision: snapshot.revision,
    geometryCount: snapshot.geometries.length,
    topologyCount: snapshot.topologyReferences.length,
    featureCount: snapshot.features.length,
    referenceCount: snapshot.references.length,
    liveWorkspaceVerified: false,
    topologyExistenceVerified: false,
    featureGraphVerified: false,
  });
}

export function createKernelValidationSnapshot({
  workspaceId,
  revision = 0,
  geometries = [],
  topologyReferences = [],
  features = [],
  references = [],
} = {}) {
  const snapshot = {
    workspaceId,
    revision,
    coordinates: KERNEL_VALIDATION_COORDINATES,
    geometries,
    topologyReferences,
    features,
    references,
  };

  assertKernelValidation(validateKernelValidationSnapshot(snapshot));

  return immutableCopy(snapshot);
}

/* =========================================================
 * SNAPSHOT INDEXES
 *
 * Ephemeral local indexes.
 * Never stored in Zustand or serialized state.
 * ======================================================= */

function createSnapshotIndexes(snapshot) {
  return {
    geometries: new Map(snapshot.geometries.map((value) => [value.id, value])),

    topology: new Map(
      snapshot.topologyReferences.map((value) => [value.id, value]),
    ),

    features: new Map(snapshot.features.map((value) => [value.id, value])),

    references: new Map(
      snapshot.references.map((value) => [`${value.type}:${value.id}`, value]),
    ),
  };
}

function inspectReference(reference, indexes, collector, path) {
  const key = `${reference.type}:${reference.id}`;

  const declared = indexes.references.get(key);

  if (
    !collector.require(
      Boolean(declared),
      KERNEL_VALIDATION_CODE.MISSING_REFERENCE,
      path,
      "Reference is absent from the supplied snapshot.",
    )
  ) {
    return false;
  }

  return collector.require(
    declared.revision === reference.revision,
    KERNEL_VALIDATION_CODE.STALE_REVISION,
    path,
    "Reference revision is stale.",
  );
}

/* =========================================================
 * GEOMETRY AND TOPOLOGY REFERENCE VALIDATION
 * ======================================================= */

export function validateKernelReferenceAgainstSnapshot(reference, snapshot) {
  const collector = createIssueCollector();

  const referenceReport = kernelTypes.validateKernelReference(reference);

  const snapshotReport = validateKernelValidationSnapshot(snapshot);

  collector.merge(referenceReport);
  collector.merge(snapshotReport);

  if (referenceReport.valid && snapshotReport.valid) {
    inspectReference(
      reference,
      createSnapshotIndexes(snapshot),
      collector,
      "reference",
    );
  }

  return finalizeReport(collector, {
    descriptorReferenceVerified: collector.valid,
    nativeReferenceResolved: false,
    liveWorkspaceVerified: false,
  });
}

export function validateKernelTopologyContract(topology, geometry) {
  const collector = createIssueCollector();

  const topologyReport = kernelTypes.validateKernelTopologyReference(topology);

  const geometryReport = validateKernelGeometryContract(geometry);

  collector.merge(topologyReport);
  collector.merge(geometryReport);

  if (topologyReport.valid && geometryReport.valid) {
    collector.require(
      topology.geometryId === geometry.id,
      KERNEL_VALIDATION_CODE.INVALID_TOPOLOGY,
      "topology.geometryId",
      "Topology owner geometry mismatch.",
    );

    collector.require(
      topology.geometryRevision === geometry.revision,
      KERNEL_VALIDATION_CODE.STALE_REVISION,
      "topology.geometryRevision",
      "Topology owner revision mismatch.",
    );

    if (geometry.type === GEOMETRY.POINT) {
      collector.require(
        topology.type === TOPOLOGY.VERTEX,
        KERNEL_VALIDATION_CODE.INVALID_TOPOLOGY,
        "topology.type",
        "Point geometry supports only vertex intent.",
      );
    }

    if (geometry.type === GEOMETRY.CURVE) {
      collector.require(
        [TOPOLOGY.VERTEX, TOPOLOGY.EDGE, TOPOLOGY.WIRE].includes(topology.type),
        KERNEL_VALIDATION_CODE.INVALID_TOPOLOGY,
        "topology.type",
        "Invalid curve topology intent.",
      );
    }

    if (geometry.type === GEOMETRY.SURFACE) {
      collector.require(
        [
          TOPOLOGY.VERTEX,
          TOPOLOGY.EDGE,
          TOPOLOGY.WIRE,
          TOPOLOGY.FACE,
          TOPOLOGY.SHELL,
        ].includes(topology.type),
        KERNEL_VALIDATION_CODE.INVALID_TOPOLOGY,
        "topology.type",
        "Invalid surface topology intent.",
      );
    }
  }

  return finalizeReport(collector, {
    descriptorOwnershipVerified: collector.valid,
    topologyExistenceVerified: false,
    topologyIndexVerified: false,
    persistentNamingVerified: false,
  });
}

/* =========================================================
 * BOOLEAN OPERAND VALIDATION
 * ======================================================= */

function isBooleanOperation(type) {
  return [
    OPERATION.BOOLEAN_UNION,
    OPERATION.BOOLEAN_SUBTRACT,
    OPERATION.BOOLEAN_INTERSECT,
  ].includes(type);
}

function inspectBooleanOperands(operation, indexes, collector) {
  const operandIds = new Set();

  operation.references.forEach((reference, index) => {
    const path = `references[${index}]`;

    collector.require(
      reference.type === REFERENCE.GEOMETRY,
      KERNEL_VALIDATION_CODE.INVALID_BOOLEAN_OPERAND,
      path,
      "Boolean operands must be geometry references.",
    );

    collector.require(
      !operandIds.has(reference.id),
      KERNEL_VALIDATION_CODE.DUPLICATE_REFERENCE,
      path,
      "Boolean operands must be distinct.",
    );

    operandIds.add(reference.id);

    const geometry = indexes.geometries.get(reference.id);

    if (
      !collector.require(
        Boolean(geometry),
        KERNEL_VALIDATION_CODE.MISSING_REFERENCE,
        path,
        "Boolean operand descriptor is missing.",
      )
    ) {
      return;
    }

    collector.require(
      geometry.type === GEOMETRY.SOLID,
      KERNEL_VALIDATION_CODE.INVALID_BOOLEAN_OPERAND,
      path,
      "Only solid Boolean operand intent is supported.",
    );

    collector.require(
      geometry.revision === reference.revision,
      KERNEL_VALIDATION_CODE.STALE_REVISION,
      path,
      "Boolean operand revision is stale.",
    );

    collector.require(
      geometry.status !== kernelTypes.KERNEL_GEOMETRY_STATUS.INVALID,
      KERNEL_VALIDATION_CODE.INVALID_GEOMETRY,
      path,
      "Invalid geometry cannot be a Boolean operand.",
    );
  });
}

export function validateKernelBooleanOperands(operation, snapshot) {
  const collector = createIssueCollector();

  const operationReport =
    kernelTypes.validateKernelOperationDescriptor(operation);

  const snapshotReport = validateKernelValidationSnapshot(snapshot);

  collector.merge(operationReport);
  collector.merge(snapshotReport);

  if (!operationReport.valid || !snapshotReport.valid) {
    return finalizeReport(collector);
  }

  if (
    collector.require(
      isBooleanOperation(operation.type),
      KERNEL_VALIDATION_CODE.INVALID_OPERATION,
      "operation.type",
      "Expected a Boolean operation.",
    )
  ) {
    const indexes = createSnapshotIndexes(snapshot);

    operation.references.forEach((reference, index) => {
      inspectReference(reference, indexes, collector, `references[${index}]`);
    });

    inspectBooleanOperands(operation, indexes, collector);
  }

  return finalizeReport(collector, {
    operandCount: operation.references.length,
    operandDescriptorsValidated: collector.valid,
    operandSolidityVerified: false,
    intersectionVerified: false,
    booleanExecuted: false,
  });
}

/* =========================================================
 * FEATURE DEPENDENCY GRAPH VALIDATION
 *
 * Iterative topological sorting.
 * No recursive graph traversal.
 * ======================================================= */

export function validateKernelFeatureDependencies(features) {
  const collector = createIssueCollector();

  const serialization = validateKernelData(features);

  collector.merge(serialization);

  if (!serialization.valid) {
    return finalizeReport(collector);
  }

  if (
    !collector.require(
      Array.isArray(features) &&
        features.length <= KERNEL_VALIDATION_LIMITS.maximumFeatures,
      KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
      "features",
      "Invalid feature collection.",
    )
  ) {
    return finalizeReport(collector);
  }

  const featureMap = new Map();

  features.forEach((feature, index) => {
    const report = kernelTypes.validateKernelFeatureDescriptor(feature);

    collector.merge(report, `features[${index}]`);

    if (!report.valid) return;

    collector.require(
      !featureMap.has(feature.id),
      KERNEL_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
      `features[${index}].id`,
      "Duplicate feature identifier.",
    );

    featureMap.set(feature.id, feature);
  });

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  const indegree = new Map();
  const dependents = new Map();
  const depths = new Map();

  let dependencyEdges = 0;

  featureMap.forEach((_, id) => {
    indegree.set(id, 0);
    dependents.set(id, []);
    depths.set(id, 0);
  });

  for (const feature of features) {
    for (const dependency of feature.dependencies) {
      dependencyEdges += 1;

      if (dependencyEdges > KERNEL_VALIDATION_LIMITS.maximumDependencyEdges) {
        collector.add(
          KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
          "features.dependencies",
          "Feature dependency edge limit exceeded.",
        );

        return finalizeReport(collector, {
          dependencyEdges,
          complete: false,
        });
      }

      if (dependency.type !== REFERENCE.FEATURE) {
        continue;
      }

      if (dependency.id === feature.id) {
        collector.add(
          KERNEL_VALIDATION_CODE.SELF_DEPENDENCY,
          `features.${feature.id}`,
          "Feature cannot depend on itself.",
        );

        continue;
      }

      const target = featureMap.get(dependency.id);

      if (!target) {
        collector.add(
          KERNEL_VALIDATION_CODE.MISSING_REFERENCE,
          `features.${feature.id}.dependencies`,
          `Missing feature: ${dependency.id}.`,
        );

        continue;
      }

      collector.require(
        target.revision === dependency.revision,
        KERNEL_VALIDATION_CODE.STALE_REVISION,
        `features.${feature.id}.dependencies`,
        `Stale feature dependency: ${dependency.id}.`,
      );

      indegree.set(feature.id, indegree.get(feature.id) + 1);

      dependents.get(dependency.id).push(feature.id);
    }
  }

  if (!collector.valid) {
    return finalizeReport(collector, {
      dependencyEdges,
      orderedFeatureIds: [],
      complete: false,
    });
  }

  const queue = [];

  indegree.forEach((count, id) => {
    if (count === 0) queue.push(id);
  });

  queue.sort();

  const orderedFeatureIds = [];
  let cursor = 0;
  let maximumDepth = 0;

  while (cursor < queue.length) {
    const id = queue[cursor];

    cursor += 1;
    orderedFeatureIds.push(id);

    const currentDepth = depths.get(id);

    maximumDepth = Math.max(maximumDepth, currentDepth);

    const children = dependents.get(id);

    children.sort();

    for (const child of children) {
      depths.set(child, Math.max(depths.get(child), currentDepth + 1));

      const remaining = indegree.get(child) - 1;

      indegree.set(child, remaining);

      if (remaining === 0) {
        queue.push(child);
      }
    }
  }

  const unresolvedFeatureIds = [];

  indegree.forEach((count, id) => {
    if (count > 0) {
      unresolvedFeatureIds.push(id);
    }
  });

  unresolvedFeatureIds.sort();

  collector.require(
    orderedFeatureIds.length === features.length,
    KERNEL_VALIDATION_CODE.CYCLIC_DEPENDENCY,
    "features.dependencies",
    "Feature graph contains a cycle or cycle-dependent nodes.",
    KERNEL_VALIDATION_CATEGORY.DEPENDENCY,
  );

  collector.require(
    maximumDepth <= KERNEL_VALIDATION_LIMITS.maximumDependencyDepth,
    KERNEL_VALIDATION_CODE.DEPENDENCY_DEPTH_EXCEEDED,
    "features.dependencies",
    "Maximum feature dependency depth exceeded.",
  );

  return finalizeReport(collector, {
    featureCount: features.length,
    dependencyEdges,
    maximumDepth,
    orderedFeatureIds: collector.valid ? orderedFeatureIds : [],
    unresolvedFeatureIds,
    featureDependencyGraphValidated: collector.valid,
    externalDependenciesVerified: false,
    featureExecutionEnabled: false,
  });
}

/* =========================================================
 * COMPLETE FEATURE REFERENCE VALIDATION
 * ======================================================= */

export function validateKernelFeatureGraph(snapshot) {
  const collector = createIssueCollector();

  const snapshotReport = validateKernelValidationSnapshot(snapshot);

  collector.merge(snapshotReport);

  if (!snapshotReport.valid) {
    return finalizeReport(collector);
  }

  const graphReport = validateKernelFeatureDependencies(snapshot.features);

  collector.merge(graphReport);

  const indexes = createSnapshotIndexes(snapshot);

  snapshot.features.forEach((feature) => {
    feature.dependencies.forEach((reference, index) => {
      inspectReference(
        reference,
        indexes,
        collector,
        `features.${feature.id}.dependencies[${index}]`,
      );
    });
  });

  return finalizeReport(collector, {
    featureCount: snapshot.features.length,
    orderedFeatureIds: collector.valid ? graphReport.orderedFeatureIds : [],
    suppliedFeatureGraphValidated: collector.valid,
    featureParameterSemanticsVerified: false,
    liveFeatureGraphVerified: false,
  });
}

/* =========================================================
 * RESOURCE BUDGET VALIDATION
 * ======================================================= */

export const KERNEL_RESOURCE_BUDGET_LIMITS = deepFreeze({
  features: KERNEL_VALIDATION_LIMITS.maximumFeatures,
  geometries: KERNEL_VALIDATION_LIMITS.maximumGeometries,
  topologyReferences: KERNEL_VALIDATION_LIMITS.maximumTopologyReferences,
  references: KERNEL_VALIDATION_LIMITS.maximumReferences,
  dependencyEdges: KERNEL_VALIDATION_LIMITS.maximumDependencyEdges,
  operations: KERNEL_VALIDATION_LIMITS.maximumOperationsPerBatch,
  vertices: KERNEL_VALIDATION_LIMITS.maximumPreviewVertices,
  triangles: KERNEL_VALIDATION_LIMITS.maximumPreviewTriangles,
  indices: KERNEL_VALIDATION_LIMITS.maximumPreviewIndices,
  bytes: KERNEL_VALIDATION_LIMITS.maximumDescriptorBytes,
});

export function validateKernelResourceBudget(resources) {
  const collector = createIssueCollector();

  const serialization = validateKernelData(resources);

  collector.merge(serialization);

  if (!serialization.valid) {
    return finalizeReport(collector);
  }

  if (
    !collector.require(
      isPlainObject(resources) && Object.keys(resources).length > 0,
      KERNEL_VALIDATION_CODE.INVALID_TYPE,
      "resources",
      "Expected non-empty resource counts.",
    )
  ) {
    return finalizeReport(collector);
  }

  Object.entries(resources).forEach(([key, count]) => {
    if (
      !collector.require(
        hasOwn(KERNEL_RESOURCE_BUDGET_LIMITS, key),
        KERNEL_VALIDATION_CODE.UNSUPPORTED_FIELD,
        `resources.${key}`,
        "Unsupported resource count.",
      )
    ) {
      return;
    }

    collector.require(
      isSafeCount(count) && count <= KERNEL_RESOURCE_BUDGET_LIMITS[key],
      KERNEL_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
      `resources.${key}`,
      "Resource count exceeds its limit.",
    );
  });

  if (hasOwn(resources, "triangles") && hasOwn(resources, "indices")) {
    collector.require(
      resources.indices === resources.triangles * 3,
      KERNEL_VALIDATION_CODE.INVALID_PAYLOAD,
      "resources.indices",
      "Triangle index count is inconsistent.",
    );
  }

  return finalizeReport(collector, {
    checkedResources: Object.keys(resources).length,
    completeResourceEstimateVerified: false,
    nativeMemoryUsageVerified: false,
  });
}

/* =========================================================
 * CAPABILITY RESTRICTION VALIDATION
 *
 * Validates an explicit capability map.
 * Does not authorize execution.
 * ======================================================= */

export function validateKernelCapabilities(capabilities) {
  const collector = createIssueCollector();

  const serialization = validateKernelData(capabilities);

  collector.merge(serialization);

  if (!serialization.valid) {
    return finalizeReport(collector);
  }

  const restrictedKeys = Object.keys(KERNEL_VALIDATION_RESTRICTIONS);

  if (validateFields(capabilities, restrictedKeys, collector, "capabilities")) {
    restrictedKeys.forEach((key) => {
      collector.require(
        capabilities[key] === false,
        KERNEL_VALIDATION_CODE.UNSUPPORTED_CAPABILITY,
        `capabilities.${key}`,
        "Restricted capability must remain disabled.",
        KERNEL_VALIDATION_CATEGORY.RESTRICTION,
      );
    });
  }

  return finalizeReport(collector, {
    restrictedCapabilityCount: restrictedKeys.length,
    restrictedCapabilitiesDisabled: collector.valid,
    applicationWideRestrictionsVerified: false,
  });
}

/* =========================================================
 * COMPLETE OPERATION VALIDATION
 * ======================================================= */

function inspectOperationAgainstIndexes(operation, indexes, collector) {
  operation.references.forEach((reference, index) => {
    inspectReference(reference, indexes, collector, `references[${index}]`);

    if (reference.type === REFERENCE.GEOMETRY) {
      const geometry = indexes.geometries.get(reference.id);

      if (geometry) {
        collector.require(
          geometry.status !== kernelTypes.KERNEL_GEOMETRY_STATUS.INVALID,
          KERNEL_VALIDATION_CODE.INVALID_GEOMETRY,
          `references[${index}]`,
          "Invalid geometry descriptor.",
        );
      }
    }
  });

  if (isBooleanOperation(operation.type)) {
    inspectBooleanOperands(operation, indexes, collector);
  }

  if (operation.type === OPERATION.SWEEP) {
    const path = operation.references[1];

    if (path?.type === REFERENCE.GEOMETRY) {
      const geometry = indexes.geometries.get(path.id);

      collector.require(
        geometry?.type === GEOMETRY.CURVE,
        KERNEL_VALIDATION_CODE.INVALID_GEOMETRY,
        "references[1]",
        "Sweep path must have curve intent.",
      );
    }
  }

  if (
    [OPERATION.FILLET, OPERATION.CHAMFER, OPERATION.SHELL].includes(
      operation.type,
    )
  ) {
    const owner = operation.references[0];

    const geometry = indexes.geometries.get(owner?.id);

    collector.require(
      geometry?.type === GEOMETRY.SOLID,
      KERNEL_VALIDATION_CODE.INVALID_GEOMETRY,
      "references[0]",
      "Operation requires solid geometry intent.",
    );

    const expectedTopology =
      operation.type === OPERATION.SHELL ? TOPOLOGY.FACE : TOPOLOGY.EDGE;

    operation.references.slice(1).forEach((reference, index) => {
      const path = `references[${index + 1}]`;

      const topology = indexes.topology.get(reference.id);

      if (
        !collector.require(
          Boolean(topology),
          KERNEL_VALIDATION_CODE.MISSING_REFERENCE,
          path,
          "Topology descriptor is missing.",
        )
      ) {
        return;
      }

      collector.require(
        topology.type === expectedTopology,
        KERNEL_VALIDATION_CODE.INVALID_TOPOLOGY,
        path,
        `Expected ${expectedTopology} topology.`,
      );

      collector.require(
        topology.geometryId === owner?.id &&
          topology.geometryRevision === owner?.revision,
        KERNEL_VALIDATION_CODE.INVALID_TOPOLOGY,
        path,
        "Topology does not belong to the operand revision.",
      );

      if (geometry) {
        collector.merge(
          validateKernelTopologyContract(topology, geometry),
          path,
        );
      }
    });
  }
}

export function validateKernelOperationContract(operation, snapshot = null) {
  const collector = createIssueCollector();

  const structural = kernelTypes.validateKernelOperationDescriptor(operation);

  collector.merge(structural);

  if (!structural.valid) {
    return finalizeReport(collector);
  }

  const payloadReport = validateKernelOperationPayload(
    operation.type,
    operation.payload,
  );

  const referenceReport = validateKernelOperationReferences(operation);

  collector.merge(payloadReport);
  collector.merge(referenceReport);

  let snapshotReferencesValidated = false;

  if (snapshot !== null) {
    const snapshotReport = validateKernelValidationSnapshot(snapshot);

    collector.merge(snapshotReport);

    if (snapshotReport.valid && referenceReport.valid) {
      const previousIssueCount = collector.count;

      inspectOperationAgainstIndexes(
        operation,
        createSnapshotIndexes(snapshot),
        collector,
      );

      snapshotReferencesValidated = collector.count === previousIssueCount;
    }
  }

  return finalizeReport(collector, {
    operationId: operation.id,
    operationType: operation.type,
    payloadValidated: payloadReport.valid,
    referenceRolesValidated: referenceReport.valid,
    snapshotProvided: snapshot !== null,
    snapshotReferencesValidated,
    profileClosureVerified: false,
    profilePlanarityVerified: false,
    geometricFeasibilityVerified: false,
    executionReadinessVerified: false,
  });
}

/* =========================================================
 * WORKSPACE REVISION COMPATIBILITY
 * ======================================================= */

export function validateKernelWorkspaceRevision(request, snapshot) {
  const collector = createIssueCollector();

  const requestReport = kernelTypes.validateKernelRequest(request);

  const snapshotReport = validateKernelValidationSnapshot(snapshot);

  collector.merge(requestReport);
  collector.merge(snapshotReport);

  if (!requestReport.valid || !snapshotReport.valid) {
    return finalizeReport(collector);
  }

  collector.require(
    request.context.workspaceId === snapshot.workspaceId,
    KERNEL_VALIDATION_CODE.WORKSPACE_MISMATCH,
    "workspaceId",
    "Request belongs to another workspace.",
    KERNEL_VALIDATION_CATEGORY.REVISION,
  );

  collector.require(
    request.context.workspaceRevision === snapshot.revision,
    KERNEL_VALIDATION_CODE.STALE_REVISION,
    "workspaceRevision",
    "Request workspace revision is stale.",
    KERNEL_VALIDATION_CATEGORY.REVISION,
  );

  const indexes = createSnapshotIndexes(snapshot);

  request.context.expectedReferences.forEach((reference, index) => {
    inspectReference(
      reference,
      indexes,
      collector,
      `expectedReferences[${index}]`,
    );
  });

  return finalizeReport(collector, {
    requestId: request.id,
    suppliedWorkspaceRevisionValidated: collector.valid,
    liveWorkspaceVerified: false,
    requestSequenceVerified: false,
    contentIdentityVerified: false,
  });
}

/* =========================================================
 * COMPLETE REQUEST VALIDATION
 * ======================================================= */

export function validateKernelRequestContract(
  request,
  {
    snapshot = null,
    currentContext = null,
    capabilities = KERNEL_VALIDATION_RESTRICTIONS,
  } = {},
) {
  const collector = createIssueCollector();

  const structural = kernelTypes.validateKernelRequest(request);

  collector.merge(structural);

  collector.merge(validateKernelCapabilities(capabilities));

  if (!structural.valid) {
    return finalizeReport(collector);
  }

  const operationReport = validateKernelOperationContract(
    request.operation,
    snapshot,
  );

  collector.merge(operationReport);

  let revisionValidated = false;
  let contextValidated = false;
  let graphValidated = false;

  if (snapshot !== null) {
    const revisionReport = validateKernelWorkspaceRevision(request, snapshot);

    const graphReport = validateKernelFeatureGraph(snapshot);

    collector.merge(revisionReport);
    collector.merge(graphReport);

    revisionValidated = revisionReport.valid;

    graphValidated = graphReport.valid;
  }

  if (currentContext !== null) {
    const contextReport = kernelTypes.validateKernelRequestRevision(
      request,
      currentContext,
    );

    collector.merge(contextReport);

    contextValidated = contextReport.valid;
  }

  return finalizeReport(collector, {
    requestId: request.id,
    operationId: request.operation.id,
    operationType: request.operation.type,
    structuralContractValidated: true,
    operationContractValidated: operationReport.valid,
    snapshotProvided: snapshot !== null,
    suppliedRevisionValidated: revisionValidated,
    suppliedContextValidated: contextValidated,
    suppliedFeatureGraphValidated: graphValidated,
    executionStatus: "blocked",
    executionBlockReason: KERNEL_VALIDATION_CODE.EXECUTION_DISABLED,
    dispatchEnabled: false,
    liveWorkspaceVerified: false,
    authorizationVerified: false,
  });
}

/* =========================================================
 * RESULT COMPATIBILITY
 * ======================================================= */

export function validateKernelResultContract(result, request) {
  const collector = createIssueCollector();

  const resultReport = kernelTypes.validateKernelResult(result);

  const requestReport = kernelTypes.validateKernelRequest(request);

  collector.merge(resultReport);
  collector.merge(requestReport);

  if (resultReport.valid && requestReport.valid) {
    collector.merge(
      kernelTypes.validateKernelResultCompatibility(result, request),
    );

    const terminalStatusMap = {
      blocked: "blocked",
      invalid: "invalid",
      cancelled: "cancelled",
      stale: "stale",
    };

    if (kernelTypes.isKernelTerminalRequestStatus(request.status)) {
      collector.require(
        result.status === terminalStatusMap[request.status],
        KERNEL_VALIDATION_CODE.INVALID_RESULT,
        "result.status",
        "Result conflicts with terminal request status.",
      );
    }

    collector.require(
      result.outputs.length === 0,
      KERNEL_VALIDATION_CODE.EXECUTION_DISABLED,
      "result.outputs",
      "Contract-only results cannot contain generated outputs.",
    );
  }

  return finalizeReport(collector, {
    requestResultIdentityValidated: collector.valid,
    originAuthenticated: false,
    executionVerified: false,
  });
}

/* =========================================================
 * REQUEST BATCH VALIDATION
 *
 * Validates descriptors only.
 * No transaction creation or sequential execution.
 * ======================================================= */

export function validateKernelRequestBatch(requests, { snapshot = null } = {}) {
  const collector = createIssueCollector();

  const collectionReport =
    kernelTypes.validateKernelRequestCollection(requests);

  collector.merge(collectionReport);

  if (!collectionReport.valid) {
    return finalizeReport(collector);
  }

  let indexes = null;

  if (snapshot !== null) {
    const snapshotReport = validateKernelValidationSnapshot(snapshot);

    collector.merge(snapshotReport);

    if (!snapshotReport.valid) {
      return finalizeReport(collector);
    }

    collector.merge(validateKernelFeatureGraph(snapshot));

    indexes = createSnapshotIndexes(snapshot);
  }

  requests.forEach((request, index) => {
    const path = `requests[${index}]`;

    const operationReport = validateKernelOperationContract(request.operation);

    collector.merge(operationReport, path);

    if (indexes && operationReport.valid) {
      collector.require(
        request.context.workspaceId === snapshot.workspaceId,
        KERNEL_VALIDATION_CODE.WORKSPACE_MISMATCH,
        `${path}.context.workspaceId`,
        "Workspace identity mismatch.",
      );

      collector.require(
        request.context.workspaceRevision === snapshot.revision,
        KERNEL_VALIDATION_CODE.STALE_REVISION,
        `${path}.context.workspaceRevision`,
        "Workspace revision mismatch.",
      );

      request.context.expectedReferences.forEach(
        (reference, referenceIndex) => {
          inspectReference(
            reference,
            indexes,
            collector,
            `${path}.expectedReferences[${referenceIndex}]`,
          );
        },
      );

      inspectOperationAgainstIndexes(request.operation, indexes, collector);
    }
  });

  return finalizeReport(collector, {
    requestCount: requests.length,
    snapshotProvided: snapshot !== null,
    atomicExecutionEnabled: false,
    transactionCreated: false,
    sequentialSimulationPerformed: false,
    dispatchEnabled: false,
  });
}

/* =========================================================
 * SAFE VALIDATION WRAPPER
 * ======================================================= */

export function tryValidateKernelRequest(request, options = {}) {
  try {
    return validateKernelRequestContract(request, options);
  } catch {
    const collector = createIssueCollector();

    collector.add(
      KERNEL_VALIDATION_CODE.INVALID_REQUEST,
      "request",
      "Kernel request validation could not complete.",
    );

    return finalizeReport(collector, {
      complete: false,
      executionStatus: "blocked",
    });
  }
}

/* =========================================================
 * DEPENDENCY DIAGNOSTICS
 *
 * Namespace imports are intentional because exact upstream
 * exports have not been inspected in the actual repository.
 * ======================================================= */

export function inspectKernelValidationDependencies() {
  const modules = [
    {
      path: "../config/cadKernelConfig.js",
      namespace: kernelConfig,
      requiredExports: [],
    },

    {
      path: "../constants/cadKernelConstants.js",
      namespace: kernelConstants,
      requiredExports: [],
    },

    {
      path: "../utils/cadKernelUtils.js",
      namespace: kernelUtils,
      requiredExports: [],
    },

    {
      path: "./kernelTypes.js",
      namespace: kernelTypes,
      requiredExports: [
        "KERNEL_OPERATION_TYPE",
        "KERNEL_REFERENCE_TYPE",
        "KERNEL_GEOMETRY_TYPE",
        "KERNEL_TOPOLOGY_TYPE",
        "KERNEL_FEATURE_TYPE",
        "KERNEL_SOLID_TYPE",
        "KERNEL_TYPE_LIMITS",
        "KERNEL_TYPE_COORDINATES",
        "KERNEL_TYPE_RESTRICTIONS",
        "validateKernelSerializableData",
        "validateKernelCoordinates",
        "validateKernelReference",
        "validateKernelGeometryDescriptor",
        "validateKernelTopologyReference",
        "validateKernelFeatureDescriptor",
        "validateKernelOperationDescriptor",
        "validateKernelRequest",
        "validateKernelRequestRevision",
        "validateKernelRequestCollection",
        "validateKernelResult",
        "validateKernelResultCompatibility",
        "validateKernelMeshBudget",
        "isKernelIdentifier",
        "isKernelRevision",
        "isKernelVector3",
        "isKernelOperationType",
        "isKernelTopologyType",
        "isKernelTerminalRequestStatus",
      ],
    },
  ];

  return deepFreeze(
    modules.map((module) => {
      const exports = Object.keys(module.namespace).sort();

      const missingExports = module.requiredExports.filter(
        (name) => !hasOwn(module.namespace, name),
      );

      return {
        path: module.path,
        available: exports.length > 0,
        exportCount: exports.length,
        exports,
        missingExports,
        requiredExportsAvailable: missingExports.length === 0,
        semanticCompatibilityVerified: false,
        runtimeIntegrationVerified: false,
        status: "unverified",
      };
    }),
  );
}

/* =========================================================
 * OPERATION COVERAGE DIAGNOSTICS
 * ======================================================= */

export function inspectKernelOperationCoverage() {
  const operations = Object.values(OPERATION);

  const covered = operations.filter(
    (type) =>
      type === OPERATION.CREATE_PRIMITIVE ||
      hasOwn(KERNEL_OPERATION_PAYLOAD_CONTRACTS, type),
  );

  const missing = operations.filter((type) => !covered.includes(type));

  const unexpected = Object.keys(KERNEL_OPERATION_PAYLOAD_CONTRACTS).filter(
    (type) => !operations.includes(type),
  );

  return deepFreeze({
    operationCount: operations.length,
    coveredCount: covered.length,
    missingCount: missing.length,
    covered,
    missing,
    unexpected,
    complete: missing.length === 0 && unexpected.length === 0,
    executionEnabled: false,
  });
}

/* =========================================================
 * COORDINATE COMPATIBILITY
 * ======================================================= */

export function validateKernelCoordinateCompatibility() {
  const collector = createIssueCollector();

  collector.merge(
    kernelTypes.validateKernelCoordinates(KERNEL_VALIDATION_COORDINATES),
  );

  Object.entries(KERNEL_VALIDATION_COORDINATES).forEach(([key, value]) => {
    collector.require(
      COORDINATES[key] === value,
      KERNEL_VALIDATION_CODE.INVALID_COORDINATES,
      `coordinates.${key}`,
      "Kernel type coordinate mismatch.",
    );
  });

  return finalizeReport(collector, {
    kernelTypeCoordinatesValidated: collector.valid,
    upstreamConfigurationVerified: false,
  });
}

/* =========================================================
 * INTEGRATION COMPATIBILITY
 * ======================================================= */

export function validateKernelValidationCompatibility() {
  const collector = createIssueCollector();

  const dependencies = inspectKernelValidationDependencies();

  dependencies.forEach((dependency) => {
    collector.require(
      dependency.available && dependency.requiredExportsAvailable,
      KERNEL_VALIDATION_CODE.INTEGRATION_UNVERIFIED,
      dependency.path,
      "Required dependency exports are unavailable.",
    );
  });

  const coverage = inspectKernelOperationCoverage();

  collector.require(
    coverage.complete,
    KERNEL_VALIDATION_CODE.UNSUPPORTED_OPERATION,
    "operationContracts",
    "Operation contract coverage is incomplete.",
  );

  collector.merge(validateKernelCoordinateCompatibility());

  collector.merge(validateKernelCapabilities(KERNEL_VALIDATION_RESTRICTIONS));

  Object.entries(TYPE_RESTRICTIONS).forEach(([key, value]) => {
    collector.require(
      value === false,
      KERNEL_VALIDATION_CODE.UNSUPPORTED_CAPABILITY,
      `kernelTypes.restrictions.${key}`,
      "Upstream restriction is not disabled.",
    );
  });

  collector.add(
    KERNEL_VALIDATION_CODE.INTEGRATION_UNVERIFIED,
    "upstreamContracts",
    "Configuration, constants and utility semantics require repository inspection.",
    KERNEL_VALIDATION_CATEGORY.INTEGRATION,
  );

  return finalizeReport(collector, {
    dependencies,
    coverage,
    integrationStatus: "unverified",
    semanticCompatibilityVerified: false,
    runtimeIntegrationVerified: false,
  });
}

/* =========================================================
 * ACCEPTANCE GATES
 * ======================================================= */

export function inspectKernelValidationAcceptance() {
  return deepFreeze({
    phase: KERNEL_VALIDATION_PHASE,
    mode: KERNEL_VALIDATION_MODE,

    phaseThreeDeferredSteps: 5,

    phaseFourTechnicalAcceptanceGranted: false,
    phaseFourExactGeometryGateSatisfied: false,

    phaseFiveTechnicalAcceptanceGranted: false,
    phaseFiveWorkspaceIntegrationVerified: false,
    phaseFiveSourceAuditCompleted: false,

    phaseSixContractDevelopmentAuthorized: true,
    phaseSixExecutionAuthorized: false,

    upstreamContractsVerified: false,
    repositoryVerificationCompleted: false,
    browserRuntimeVerified: false,
    exactGeometryVerified: false,
    manufacturingVerified: false,

    technicalAcceptanceGranted: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * SELF-CHECK FIXTURES
 *
 * Local immutable descriptors only.
 * ======================================================= */

function createValidationFixture() {
  const geometryA = kernelTypes.createKernelGeometryDescriptor({
    id: "geometry-a",
    revision: 1,
    type: GEOMETRY.SOLID,
    parameters: {
      primitiveType: SOLID.BOX,
      origin: { x: 0, y: 0, z: 0 },
      width: 10,
      height: 10,
      depth: 10,
    },
  });

  const geometryB = kernelTypes.createKernelGeometryDescriptor({
    id: "geometry-b",
    revision: 1,
    type: GEOMETRY.SOLID,
    parameters: {
      primitiveType: SOLID.SPHERE,
      center: { x: 5, y: 5, z: 5 },
      radius: 5,
    },
  });

  const sketchReference = kernelTypes.createKernelReference({
    id: "sketch-a",
    type: REFERENCE.SKETCH,
    revision: 1,
  });

  const geometryReferenceA = kernelTypes.createKernelReference({
    id: geometryA.id,
    type: REFERENCE.GEOMETRY,
    revision: geometryA.revision,
  });

  const geometryReferenceB = kernelTypes.createKernelReference({
    id: geometryB.id,
    type: REFERENCE.GEOMETRY,
    revision: geometryB.revision,
  });

  const topology = kernelTypes.createKernelTopologyReference({
    id: "edge-a",
    geometryId: geometryA.id,
    geometryRevision: geometryA.revision,
    type: TOPOLOGY.EDGE,
    localIndex: 0,
  });

  const topologyReference = kernelTypes.createKernelReference({
    id: topology.id,
    type: REFERENCE.TOPOLOGY,
    revision: topology.geometryRevision,
  });

  const snapshot = createKernelValidationSnapshot({
    workspaceId: "workspace-a",
    revision: 1,
    geometries: [geometryA, geometryB],
    topologyReferences: [topology],
    references: [
      sketchReference,
      geometryReferenceA,
      geometryReferenceB,
      topologyReference,
    ],
  });

  const operation = kernelTypes.createKernelOperationDescriptor({
    id: "operation-a",
    type: OPERATION.EXTRUDE,
    references: [sketchReference],
    payload: {
      distance: 10,
      direction: { x: 0, y: 1, z: 0 },
      solid: true,
    },
  });

  const context = kernelTypes.createKernelRequestContext({
    workspaceId: snapshot.workspaceId,
    workspaceRevision: snapshot.revision,
    requestSequence: 1,
    expectedReferences: [sketchReference],
  });

  const request = kernelTypes.createKernelRequest({
    id: "request-a",
    operation,
    context,
  });

  return {
    geometryA,
    geometryB,
    geometryReferenceA,
    geometryReferenceB,
    sketchReference,
    topology,
    topologyReference,
    snapshot,
    operation,
    context,
    request,
  };
}

function createFeatureFixture(id, dependencies = []) {
  return kernelTypes.createKernelFeatureDescriptor({
    id,
    revision: 1,
    type: FEATURE.EXTRUDE,
    dependencies,
    parameters: {
      distance: 10,
    },
  });
}

/* =========================================================
 * SELF-CHECKS
 * ======================================================= */

export function runKernelValidationSelfChecks() {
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
          error instanceof Error ? error.message : "Unknown self-check error.",
      });
    }
  }

  const origin = { x: 0, y: 0, z: 0 };
  const axis = { x: 0, y: 1, z: 0 };

  const boxPayload = {
    primitiveType: SOLID.BOX,
    origin,
    width: 10,
    height: 10,
    depth: 10,
  };

  check(
    "KV-001",
    "Coordinate compatibility",
    () => validateKernelCoordinateCompatibility().valid,
  );

  check("KV-002", "Valid length", () => validateKernelLength(10).valid);

  check("KV-003", "Reject zero length", () => !validateKernelLength(0).valid);

  check(
    "KV-004",
    "Reject negative radius",
    () => !validateKernelRadius(-1).valid,
  );

  check(
    "KV-005",
    "Reject infinite radius",
    () => !validateKernelRadius(Infinity).valid,
  );

  check(
    "KV-006",
    "Full revolution angle",
    () => validateKernelAngle(Math.PI * 2).valid,
  );

  check(
    "KV-007",
    "Reject excessive angle",
    () => !validateKernelAngle(Math.PI * 3).valid,
  );

  check(
    "KV-008",
    "Valid unit direction",
    () => validateKernelDirection(axis).valid,
  );

  check(
    "KV-009",
    "Reject zero direction",
    () => !validateKernelDirection(origin).valid,
  );

  check(
    "KV-010",
    "Reject non-unit direction",
    () =>
      !validateKernelDirection({
        x: 0,
        y: 2,
        z: 0,
      }).valid,
  );

  check(
    "KV-011",
    "Valid box payload",
    () => validateKernelPrimitivePayload(boxPayload).valid,
  );

  check(
    "KV-012",
    "Reject zero box width",
    () =>
      !validateKernelPrimitivePayload({
        ...boxPayload,
        width: 0,
      }).valid,
  );

  check(
    "KV-013",
    "Reject unknown primitive",
    () =>
      !validateKernelPrimitivePayload({
        primitiveType: "unknown",
      }).valid,
  );

  check(
    "KV-014",
    "Valid cylinder",
    () =>
      validateKernelPrimitivePayload({
        primitiveType: SOLID.CYLINDER,
        origin,
        axis,
        radius: 5,
        height: 10,
      }).valid,
  );

  check(
    "KV-015",
    "Valid cone",
    () =>
      validateKernelPrimitivePayload({
        primitiveType: SOLID.CONE,
        origin,
        axis,
        bottomRadius: 5,
        topRadius: 0,
        height: 10,
      }).valid,
  );

  check(
    "KV-016",
    "Reject degenerate cone",
    () =>
      !validateKernelPrimitivePayload({
        primitiveType: SOLID.CONE,
        origin,
        axis,
        bottomRadius: 0,
        topRadius: 0,
        height: 10,
      }).valid,
  );

  check(
    "KV-017",
    "Valid sphere",
    () =>
      validateKernelPrimitivePayload({
        primitiveType: SOLID.SPHERE,
        center: origin,
        radius: 5,
      }).valid,
  );

  check(
    "KV-018",
    "Valid ring torus",
    () =>
      validateKernelPrimitivePayload({
        primitiveType: SOLID.TORUS,
        center: origin,
        axis,
        majorRadius: 10,
        minorRadius: 2,
      }).valid,
  );

  check(
    "KV-019",
    "Reject horn torus intent",
    () =>
      !validateKernelPrimitivePayload({
        primitiveType: SOLID.TORUS,
        center: origin,
        axis,
        majorRadius: 5,
        minorRadius: 5,
      }).valid,
  );

  check(
    "KV-020",
    "Valid extrusion",
    () =>
      validateKernelOperationPayload(OPERATION.EXTRUDE, {
        distance: 10,
        direction: axis,
        solid: true,
      }).valid,
  );

  check(
    "KV-021",
    "Reject missing extrusion direction",
    () =>
      !validateKernelOperationPayload(OPERATION.EXTRUDE, {
        distance: 10,
        solid: true,
      }).valid,
  );

  check(
    "KV-022",
    "Valid revolve",
    () =>
      validateKernelOperationPayload(OPERATION.REVOLVE, {
        axisOrigin: origin,
        axisDirection: axis,
        angle: Math.PI,
        solid: true,
      }).valid,
  );

  check(
    "KV-023",
    "Valid sweep",
    () =>
      validateKernelOperationPayload(OPERATION.SWEEP, {
        solid: true,
        orientation: KERNEL_SWEEP_ORIENTATION.CORRECTED_FRENET,
      }).valid,
  );

  check(
    "KV-024",
    "Reject invalid sweep orientation",
    () =>
      !validateKernelOperationPayload(OPERATION.SWEEP, {
        solid: true,
        orientation: "unknown",
      }).valid,
  );

  check(
    "KV-025",
    "Valid loft",
    () =>
      validateKernelOperationPayload(OPERATION.LOFT, {
        solid: true,
        ruled: false,
        closed: false,
      }).valid,
  );

  check(
    "KV-026",
    "Valid Boolean tolerance",
    () =>
      validateKernelOperationPayload(OPERATION.BOOLEAN_UNION, {
        tolerance: 0.00001,
      }).valid,
  );

  check(
    "KV-027",
    "Reject excessive Boolean tolerance",
    () =>
      !validateKernelOperationPayload(OPERATION.BOOLEAN_SUBTRACT, {
        tolerance: 100,
      }).valid,
  );

  check(
    "KV-028",
    "Valid fillet radius",
    () =>
      validateKernelOperationPayload(OPERATION.FILLET, {
        radius: 1,
      }).valid,
  );

  check(
    "KV-029",
    "Valid chamfer distance",
    () =>
      validateKernelOperationPayload(OPERATION.CHAMFER, {
        distance: 1,
      }).valid,
  );

  check(
    "KV-030",
    "Valid shell thickness",
    () =>
      validateKernelOperationPayload(OPERATION.SHELL, {
        thickness: 1,
        direction: "inward",
      }).valid,
  );

  check(
    "KV-031",
    "Valid offset distance",
    () =>
      validateKernelOperationPayload(OPERATION.OFFSET, {
        distance: 1,
        direction: "outward",
      }).valid,
  );

  check(
    "KV-032",
    "Valid tessellation budget",
    () =>
      validateKernelOperationPayload(OPERATION.TESSELLATE, {
        linearDeflection: 0.1,
        angularDeflection: 0.1,
        relative: false,
        budget: kernelTypes.createKernelMeshBudget({
          vertexCount: 3,
          triangleCount: 1,
        }),
      }).valid,
  );

  check(
    "KV-033",
    "Reject unknown operation",
    () => !validateKernelOperationPayload("kernel.unknown", {}).valid,
  );

  check(
    "KV-034",
    "Reject extra payload fields",
    () =>
      !validateKernelPrimitivePayload({
        ...boxPayload,
        execute: true,
      }).valid,
  );

  check("KV-035", "Reject circular data", () => {
    const value = {};

    value.self = value;

    return !validateKernelData(value).valid;
  });

  check("KV-036", "Reject accessor data", () => {
    const value = {
      get field() {
        throw new Error("Unexpected getter execution.");
      },
    };

    return !validateKernelData(value).valid;
  });

  check(
    "KV-037",
    "Reject native objects",
    () => !validateKernelData(new Date()).valid,
  );

  check(
    "KV-038",
    "Reject oversized resource budget",
    () =>
      !validateKernelResourceBudget({
        vertices: 999999999,
      }).valid,
  );

  check(
    "KV-039",
    "Reject unknown resource key",
    () =>
      !validateKernelResourceBudget({
        unsupported: 1,
      }).valid,
  );

  check(
    "KV-040",
    "Validate resource budget",
    () =>
      validateKernelResourceBudget({
        vertices: 3,
        triangles: 1,
        indices: 3,
      }).valid,
  );

  check("KV-041", "Validate snapshot", () => {
    const { snapshot } = createValidationFixture();

    return validateKernelValidationSnapshot(snapshot).valid;
  });

  check("KV-042", "Reject duplicate geometry", () => {
    const { snapshot, geometryA } = createValidationFixture();

    return !validateKernelValidationSnapshot({
      ...snapshot,
      geometries: [geometryA, geometryA],
    }).valid;
  });

  check("KV-043", "Validate topology ownership", () => {
    const { topology, geometryA } = createValidationFixture();

    return validateKernelTopologyContract(topology, geometryA).valid;
  });

  check("KV-044", "Reject stale topology", () => {
    const { topology, geometryA } = createValidationFixture();

    return !validateKernelTopologyContract(
      {
        ...topology,
        geometryRevision: 0,
      },
      geometryA,
    ).valid;
  });

  check("KV-045", "Reject wrong topology owner", () => {
    const { topology, geometryB } = createValidationFixture();

    return !validateKernelTopologyContract(topology, geometryB).valid;
  });

  check("KV-046", "Validate declared reference", () => {
    const { sketchReference, snapshot } = createValidationFixture();

    return validateKernelReferenceAgainstSnapshot(sketchReference, snapshot)
      .valid;
  });

  check("KV-047", "Reject stale reference", () => {
    const { sketchReference, snapshot } = createValidationFixture();

    return !validateKernelReferenceAgainstSnapshot(
      {
        ...sketchReference,
        revision: 0,
      },
      snapshot,
    ).valid;
  });

  check("KV-048", "Validate Boolean operands", () => {
    const fixture = createValidationFixture();

    const operation = kernelTypes.createKernelOperationDescriptor({
      id: "boolean-a",
      type: OPERATION.BOOLEAN_SUBTRACT,
      references: [fixture.geometryReferenceA, fixture.geometryReferenceB],
      payload: {
        tolerance: 0.00001,
      },
    });

    return validateKernelBooleanOperands(operation, fixture.snapshot).valid;
  });

  check("KV-049", "Reject incorrect reference role", () => {
    const fixture = createValidationFixture();

    const operation = kernelTypes.createKernelOperationDescriptor({
      id: "extrude-b",
      type: OPERATION.EXTRUDE,
      references: [fixture.geometryReferenceA],
      payload: fixture.operation.payload,
    });

    return !validateKernelOperationReferences(operation).valid;
  });

  check("KV-050", "Validate feature dependency order", () => {
    const featureA = createFeatureFixture("feature-a");

    const featureB = createFeatureFixture("feature-b", [
      kernelTypes.createKernelReference({
        id: featureA.id,
        type: REFERENCE.FEATURE,
        revision: 1,
      }),
    ]);

    const report = validateKernelFeatureDependencies([featureB, featureA]);

    return (
      report.valid &&
      report.orderedFeatureIds[0] === featureA.id &&
      report.orderedFeatureIds[1] === featureB.id
    );
  });

  check("KV-051", "Reject cyclic feature dependencies", () => {
    const referenceA = kernelTypes.createKernelReference({
      id: "feature-a",
      type: REFERENCE.FEATURE,
      revision: 1,
    });

    const referenceB = kernelTypes.createKernelReference({
      id: "feature-b",
      type: REFERENCE.FEATURE,
      revision: 1,
    });

    const featureA = createFeatureFixture("feature-a", [referenceB]);

    const featureB = createFeatureFixture("feature-b", [referenceA]);

    return !validateKernelFeatureDependencies([featureA, featureB]).valid;
  });

  check("KV-052", "Reject missing feature dependency", () => {
    const feature = createFeatureFixture("feature-a", [
      kernelTypes.createKernelReference({
        id: "missing-feature",
        type: REFERENCE.FEATURE,
        revision: 1,
      }),
    ]);

    return !validateKernelFeatureDependencies([feature]).valid;
  });

  check("KV-053", "Reject duplicate feature IDs", () => {
    const feature = createFeatureFixture("feature-a");

    return !validateKernelFeatureDependencies([feature, feature]).valid;
  });

  check("KV-054", "Validate complete request", () => {
    const { request, snapshot, context } = createValidationFixture();

    const report = validateKernelRequestContract(request, {
      snapshot,
      currentContext: context,
    });

    return (
      report.valid &&
      report.executionEnabled === false &&
      report.executionStatus === "blocked"
    );
  });

  check("KV-055", "Reject stale workspace revision", () => {
    const { request, snapshot } = createValidationFixture();

    return !validateKernelWorkspaceRevision(request, {
      ...snapshot,
      revision: 2,
    }).valid;
  });

  check("KV-056", "Reject different workspace", () => {
    const { request, snapshot } = createValidationFixture();

    return !validateKernelWorkspaceRevision(request, {
      ...snapshot,
      workspaceId: "workspace-b",
    }).valid;
  });

  check("KV-057", "Validate blocked result", () => {
    const { request } = createValidationFixture();

    return validateKernelResultContract(
      kernelTypes.createBlockedKernelResult(request),
      request,
    ).valid;
  });

  check("KV-058", "Reject mismatched result identity", () => {
    const { request } = createValidationFixture();

    return !validateKernelResultContract(
      {
        ...kernelTypes.createBlockedKernelResult(request),
        requestId: "another-request",
      },
      request,
    ).valid;
  });

  check("KV-059", "Reject generated result outputs", () => {
    const { request } = createValidationFixture();

    return !validateKernelResultContract(
      {
        ...kernelTypes.createBlockedKernelResult(request),
        outputs: [{ id: "generated" }],
      },
      request,
    ).valid;
  });

  check("KV-060", "Reject duplicate batch requests", () => {
    const { request } = createValidationFixture();

    return !validateKernelRequestBatch([request, request]).valid;
  });

  check(
    "KV-061",
    "Validate disabled capabilities",
    () => validateKernelCapabilities(KERNEL_VALIDATION_RESTRICTIONS).valid,
  );

  check(
    "KV-062",
    "Reject kernel execution activation",
    () =>
      !validateKernelCapabilities({
        ...KERNEL_VALIDATION_RESTRICTIONS,
        kernelExecution: true,
      }).valid,
  );

  check(
    "KV-063",
    "Reject unauthorized capability field",
    () =>
      !validateKernelCapabilities({
        ...KERNEL_VALIDATION_RESTRICTIONS,
        unknownExecution: true,
      }).valid,
  );

  check(
    "KV-064",
    "Complete operation coverage",
    () => inspectKernelOperationCoverage().complete,
  );

  check("KV-065", "Immutable validation snapshot", () => {
    const { snapshot } = createValidationFixture();

    return (
      Object.isFrozen(snapshot) &&
      Object.isFrozen(snapshot.geometries) &&
      Object.isFrozen(snapshot.geometries[0])
    );
  });

  check("KV-066", "Validation does not mutate request", () => {
    const { request, snapshot } = createValidationFixture();

    const before = JSON.stringify(request);

    validateKernelRequestContract(request, { snapshot });

    return JSON.stringify(request) === before;
  });

  check(
    "KV-067",
    "Integration remains unverified",
    () => !validateKernelValidationCompatibility().valid,
  );

  check(
    "KV-068",
    "Technical acceptance remains pending",
    () => !inspectKernelValidationAcceptance().technicalAcceptanceGranted,
  );

  const passed = checks.filter((checkResult) => checkResult.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: KERNEL_VALIDATION_VERSION,
    phase: KERNEL_VALIDATION_PHASE,
    mode: KERNEL_VALIDATION_MODE,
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
    geometryGenerated: false,
    workspaceMutated: false,
    integrationVerified: false,
    browserRuntimeVerified: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * DIAGNOSTIC REPORT
 * ======================================================= */

export function createKernelValidationDiagnostics({
  includeSelfChecks = false,
} = {}) {
  const compatibility = validateKernelValidationCompatibility();

  const coverage = inspectKernelOperationCoverage();

  const selfChecks = includeSelfChecks ? runKernelValidationSelfChecks() : null;

  return deepFreeze({
    version: KERNEL_VALIDATION_VERSION,
    phase: KERNEL_VALIDATION_PHASE,
    contractVersion: KERNEL_VALIDATION_CONTRACT_VERSION,

    mode: KERNEL_VALIDATION_MODE,
    status: "contract-only-unverified",

    coordinates: KERNEL_VALIDATION_COORDINATES,

    limits: KERNEL_VALIDATION_LIMITS,

    restrictions: KERNEL_VALIDATION_RESTRICTIONS,

    compatibility,
    coverage,
    selfChecks,

    acceptance: inspectKernelValidationAcceptance(),

    executionEnabled: false,
    mutationEnabled: false,
    kernelInitialized: false,
    geometryGenerated: false,
    topologyGenerated: false,
    nativeHandlesAllocated: false,
    workspaceMutated: false,
    projectPersistenceEnabled: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * DIAGNOSTIC ACCESSORS
 * ======================================================= */

export function getKernelValidationFailedChecks(report) {
  const checks = Array.isArray(report?.checks)
    ? report.checks
    : report?.selfChecks?.checks;

  if (!Array.isArray(checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(
    checks.filter((checkResult) => checkResult.passed === false),
  );
}

export function getKernelValidationIssuesByCode(report, code) {
  if (!Array.isArray(report?.issues)) {
    return Object.freeze([]);
  }

  return immutableCopy(report.issues.filter((issue) => issue.code === code));
}

export function getKernelValidationIssuesByCategory(report, category) {
  if (!Array.isArray(report?.issues)) {
    return Object.freeze([]);
  }

  return immutableCopy(
    report.issues.filter((issue) => issue.category === category),
  );
}

export function serializeKernelValidationReport(report) {
  assertKernelValidation(
    validateKernelData(report),
    "Invalid kernel validation report.",
  );

  return JSON.stringify(report, null, 2);
}

export function printKernelValidationReport(report) {
  return serializeKernelValidationReport(report);
}

/* =========================================================
 * EXECUTION STATUS
 * ======================================================= */

export function isKernelValidationExecutionEnabled() {
  return false;
}

export function isKernelValidationMutationEnabled() {
  return false;
}

export function isKernelValidationAcceptanceGranted() {
  return false;
}

export function getKernelValidationExecutionStatus() {
  return deepFreeze({
    version: KERNEL_VALIDATION_VERSION,
    phase: KERNEL_VALIDATION_PHASE,
    mode: KERNEL_VALIDATION_MODE,

    executionEnabled: false,
    mutationEnabled: false,
    dispatchEnabled: false,
    kernelInitialized: false,
    workerExecutionEnabled: false,
    exactGeometryVerified: false,
    geometryGenerated: false,
    workspaceMutated: false,
    technicalAcceptanceGranted: false,

    restrictions: KERNEL_VALIDATION_RESTRICTIONS,
  });
}

/* =========================================================
 * DEFAULT VALIDATION SERVICE
 * ======================================================= */

export const kernelValidationService = Object.freeze({
  version: KERNEL_VALIDATION_VERSION,
  phase: KERNEL_VALIDATION_PHASE,
  mode: KERNEL_VALIDATION_MODE,

  limits: KERNEL_VALIDATION_LIMITS,
  restrictions: KERNEL_VALIDATION_RESTRICTIONS,

  validateData: validateKernelData,

  validateLength: validateKernelLength,
  validateRadius: validateKernelRadius,
  validateAngle: validateKernelAngle,
  validateDirection: validateKernelDirection,

  validatePrimitive: validateKernelPrimitivePayload,

  validateOperationPayload: validateKernelOperationPayload,

  validateOperationReferences: validateKernelOperationReferences,

  validateGeometry: validateKernelGeometryContract,

  validateTopology: validateKernelTopologyContract,

  validateReference: validateKernelReferenceAgainstSnapshot,

  validateBooleanOperands: validateKernelBooleanOperands,

  validateFeatureDependencies: validateKernelFeatureDependencies,

  validateFeatureGraph: validateKernelFeatureGraph,

  createSnapshot: createKernelValidationSnapshot,

  validateSnapshot: validateKernelValidationSnapshot,

  validateResourceBudget: validateKernelResourceBudget,

  validateCapabilities: validateKernelCapabilities,

  validateOperation: validateKernelOperationContract,

  validateWorkspaceRevision: validateKernelWorkspaceRevision,

  validateRequest: validateKernelRequestContract,

  tryValidateRequest: tryValidateKernelRequest,

  validateResult: validateKernelResultContract,

  validateRequestBatch: validateKernelRequestBatch,

  inspectDependencies: inspectKernelValidationDependencies,

  inspectOperationCoverage: inspectKernelOperationCoverage,

  validateCoordinateCompatibility: validateKernelCoordinateCompatibility,

  validateCompatibility: validateKernelValidationCompatibility,

  inspectAcceptance: inspectKernelValidationAcceptance,

  createDiagnostics: createKernelValidationDiagnostics,

  runSelfChecks: runKernelValidationSelfChecks,

  getFailedChecks: getKernelValidationFailedChecks,

  getIssuesByCode: getKernelValidationIssuesByCode,

  getIssuesByCategory: getKernelValidationIssuesByCategory,

  serializeReport: serializeKernelValidationReport,

  isExecutionEnabled: isKernelValidationExecutionEnabled,

  isMutationEnabled: isKernelValidationMutationEnabled,

  isAcceptanceGranted: isKernelValidationAcceptanceGranted,

  getExecutionStatus: getKernelValidationExecutionStatus,
});

export default kernelValidationService;

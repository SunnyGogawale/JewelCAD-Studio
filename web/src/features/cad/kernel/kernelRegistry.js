/**
 * @file kernelRegistry.js
 * @module JewelCAD/Kernel/Registry
 * @phase 6
 * @step 6.1.6
 *
 * Immutable, contract-only CAD kernel registry.
 *
 * Registration describes supported contracts only.
 * Registration never authorizes or performs CAD execution.
 */

import * as kernelConfig from "../config/cadKernelConfig.js";
import * as kernelConstants from "../constants/cadKernelConstants.js";
import * as kernelUtils from "../utils/cadKernelUtils.js";
import * as kernelTypes from "./kernelTypes.js";
import * as kernelValidation from "./kernelValidation.js";

/* =========================================================
 * MODULE INFORMATION
 * ======================================================= */

export const KERNEL_REGISTRY_VERSION = "1.0.0";
export const KERNEL_REGISTRY_PHASE = "6.1.6";
export const KERNEL_REGISTRY_CONTRACT_VERSION = 1;
export const KERNEL_REGISTRY_MODE = "contract-only";

export const KERNEL_REGISTRY_EXECUTION_ENABLED = false;
export const KERNEL_REGISTRY_MUTATION_ENABLED = false;
export const KERNEL_REGISTRY_PERSISTENCE_ENABLED = false;
export const KERNEL_REGISTRY_ACCEPTANCE_GRANTED = false;

/* =========================================================
 * INTERNAL UTILITIES
 * ======================================================= */

function deepFreeze(value) {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }

  return value;
}

function immutableCopy(value) {
  return deepFreeze(JSON.parse(JSON.stringify(value)));
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function compareIdentifiers(first, second) {
  if (first === second) return 0;

  return first < second ? -1 : 1;
}

function uniqueSorted(values) {
  return [...new Set(values)].sort(compareIdentifiers);
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value) &&
    !["constructor", "prototype", "__proto__"].includes(value)
  );
}

function isEnumObject(value) {
  return (
    isPlainObject(value) &&
    Object.keys(value).length > 0 &&
    Object.values(value).every(isIdentifier)
  );
}

function getEnumValues(value) {
  return isEnumObject(value) ? uniqueSorted(Object.values(value)) : [];
}

function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort(compareIdentifiers)
        .map((key) => [key, canonicalize(value[key])]),
    );
  }

  return value;
}

function canonicalString(value) {
  return JSON.stringify(canonicalize(value));
}

function byteLength(value) {
  return new TextEncoder().encode(value).byteLength;
}

/* =========================================================
 * COORDINATE CONTRACT
 * ======================================================= */

export const KERNEL_REGISTRY_COORDINATES = deepFreeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

/* =========================================================
 * REGISTRY RESOURCE LIMITS
 * ======================================================= */

export const KERNEL_REGISTRY_LIMITS = deepFreeze({
  maximumOperations: 128,
  maximumPrimitives: 64,
  maximumFeatures: 128,
  maximumGeometryTypes: 64,
  maximumTopologyTypes: 64,
  maximumRegistrations: 448,
  maximumPayloadFields: 64,
  maximumReferenceRoles: 16,
  maximumReferenceTypesPerRole: 8,
  maximumReferencesPerRole: 128,
  maximumIdentifierLength: 128,
  maximumLabelLength: 128,
  maximumDescriptorBytes: 32768,
  maximumSnapshotBytes: Math.min(
    2097152,
    kernelTypes.KERNEL_TYPE_LIMITS?.maximumDescriptorBytes ?? 32768,
  ),
  maximumIssues: 250,
});

/* =========================================================
 * REGISTRATION TYPES
 * ======================================================= */

export const KERNEL_REGISTRATION_TYPE = deepFreeze({
  OPERATION: "operation",
  PRIMITIVE: "primitive",
  FEATURE: "feature",
  GEOMETRY: "geometry",
  TOPOLOGY: "topology",
});

export const KERNEL_REGISTRATION_TYPES = Object.freeze(
  Object.values(KERNEL_REGISTRATION_TYPE),
);

/* =========================================================
 * OPERATION CATEGORIES
 * ======================================================= */

export const KERNEL_REGISTRY_CATEGORY = deepFreeze({
  PRIMITIVE: "primitive",
  FEATURE: "feature",
  BOOLEAN: "boolean",
  MODIFICATION: "modification",
  TESSELLATION: "tessellation",
  INSPECTION: "inspection",
  VALIDATION: "validation",
  GEOMETRY: "geometry",
  TOPOLOGY: "topology",
});

export const KERNEL_REGISTRY_CATEGORIES = Object.freeze(
  Object.values(KERNEL_REGISTRY_CATEGORY),
);

/* =========================================================
 * REGISTRY STATUS
 * ======================================================= */

export const KERNEL_REGISTRY_STATUS = deepFreeze({
  READY: "ready",
  INVALID: "invalid",
  BLOCKED: "blocked",
  STALE: "stale",
  UNVERIFIED: "unverified",
});

/* =========================================================
 * VALIDATION CODES
 * ======================================================= */

export const KERNEL_REGISTRY_CODE = deepFreeze({
  OK: "OK",
  INVALID_TYPE: "INVALID_TYPE",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_DESCRIPTOR: "INVALID_DESCRIPTOR",
  INVALID_CATEGORY: "INVALID_CATEGORY",
  INVALID_CAPABILITY: "INVALID_CAPABILITY",
  INVALID_REFERENCE_ROLE: "INVALID_REFERENCE_ROLE",
  INVALID_PAYLOAD_CONTRACT: "INVALID_PAYLOAD_CONTRACT",
  INVALID_REVISION: "INVALID_REVISION",
  INVALID_SNAPSHOT: "INVALID_SNAPSHOT",
  INVALID_TOKEN: "INVALID_TOKEN",
  INVALID_FILTER: "INVALID_FILTER",
  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",
  DUPLICATE_REGISTRATION: "DUPLICATE_REGISTRATION",
  DUPLICATE_REFERENCE: "DUPLICATE_REFERENCE",
  MISSING_REGISTRATION: "MISSING_REGISTRATION",
  MISSING_EXPORT: "MISSING_EXPORT",
  MISSING_FIELD: "MISSING_FIELD",
  UNSUPPORTED_FIELD: "UNSUPPORTED_FIELD",
  UNSUPPORTED_OPERATION: "UNSUPPORTED_OPERATION",
  UNSUPPORTED_REGISTRATION: "UNSUPPORTED_REGISTRATION",
  UNSUPPORTED_CAPABILITY: "UNSUPPORTED_CAPABILITY",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  NON_SERIALIZABLE: "NON_SERIALIZABLE",
  CONTRACT_MISMATCH: "CONTRACT_MISMATCH",
  COORDINATE_MISMATCH: "COORDINATE_MISMATCH",
  STALE_REVISION: "STALE_REVISION",
  REGISTRY_MISMATCH: "REGISTRY_MISMATCH",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  MUTATION_DISABLED: "MUTATION_DISABLED",
  INTEGRATION_UNVERIFIED: "INTEGRATION_UNVERIFIED",
  ACCEPTANCE_PENDING: "ACCEPTANCE_PENDING",
});

/* =========================================================
 * RESTRICTED CAPABILITIES
 * ======================================================= */

export const KERNEL_REGISTRY_RESTRICTIONS = deepFreeze({
  kernelInitialization: false,
  kernelExecution: false,
  openCascadeInitialization: false,
  openCascadeExecution: false,
  wasmInitialization: false,
  wasmExecution: false,
  geometryWorkerExecution: false,
  exactCadModeling: false,
  geometryGeneration: false,
  topologyGeneration: false,
  primitiveExecution: false,
  featureExecution: false,
  booleanExecution: false,
  tessellationExecution: false,
  nativeHandleAllocation: false,
  executableHandlerRegistration: false,
  runtimeRegistryMutation: false,
  workspaceMutation: false,
  zustandMutation: false,
  commandExecution: false,
  transactionExecution: false,
  transactionCommit: false,
  transactionRollback: false,
  historyRecording: false,
  undoExecution: false,
  redoExecution: false,
  manufacturingValidation: false,
  geometryExport: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
  technicalAcceptance: false,
});

/* =========================================================
 * CAPABILITY IDENTIFIERS
 *
 * Contract classification only.
 * These identifiers do not activate capabilities.
 * ======================================================= */

export const KERNEL_REGISTRY_CAPABILITY = deepFreeze({
  PRIMITIVE: "primitiveExecution",
  FEATURE: "featureExecution",
  BOOLEAN: "booleanExecution",
  MODIFICATION: "geometryGeneration",
  TESSELLATION: "tessellationExecution",
  INSPECTION: "topologyGeneration",
  VALIDATION: "kernelExecution",
  GEOMETRY: "geometryGeneration",
  TOPOLOGY: "topologyGeneration",
});

const capabilityValues = new Set(Object.values(KERNEL_REGISTRY_CAPABILITY));

/* =========================================================
 * UPSTREAM CONTRACT REFERENCES
 * ======================================================= */

const OPERATION = kernelTypes.KERNEL_OPERATION_TYPE ?? {};
const PRIMITIVE = kernelTypes.KERNEL_SOLID_TYPE ?? {};
const FEATURE = kernelTypes.KERNEL_FEATURE_TYPE ?? {};
const GEOMETRY = kernelTypes.KERNEL_GEOMETRY_TYPE ?? {};
const TOPOLOGY = kernelTypes.KERNEL_TOPOLOGY_TYPE ?? {};
const REFERENCE = kernelTypes.KERNEL_REFERENCE_TYPE ?? {};

const operationValues = getEnumValues(OPERATION);
const primitiveValues = getEnumValues(PRIMITIVE).filter(
  (typeId) => typeId !== PRIMITIVE.FEATURE,
);
const featureValues = getEnumValues(FEATURE);
const geometryValues = getEnumValues(GEOMETRY);
const topologyValues = getEnumValues(TOPOLOGY);
const referenceValues = getEnumValues(REFERENCE);

/* =========================================================
 * VALIDATOR REFERENCES
 *
 * Serializable identifiers only.
 * No function references are stored in registrations.
 * ======================================================= */

export const KERNEL_REGISTRY_VALIDATOR = deepFreeze({
  OPERATION: "kernelValidation.validateKernelOperationPayload",

  PRIMITIVE: "kernelValidation.validateKernelPrimitivePayload",

  FEATURE: "kernelTypes.validateKernelFeatureDescriptor",

  GEOMETRY: "kernelValidation.validateKernelGeometryContract",

  TOPOLOGY: "kernelTypes.validateKernelTopologyReference",
});

const validatorExports = Object.freeze({
  [KERNEL_REGISTRY_VALIDATOR.OPERATION]: {
    namespace: kernelValidation,
    exportName: "validateKernelOperationPayload",
  },

  [KERNEL_REGISTRY_VALIDATOR.PRIMITIVE]: {
    namespace: kernelValidation,
    exportName: "validateKernelPrimitivePayload",
  },

  [KERNEL_REGISTRY_VALIDATOR.FEATURE]: {
    namespace: kernelTypes,
    exportName: "validateKernelFeatureDescriptor",
  },

  [KERNEL_REGISTRY_VALIDATOR.GEOMETRY]: {
    namespace: kernelValidation,
    exportName: "validateKernelGeometryContract",
  },

  [KERNEL_REGISTRY_VALIDATOR.TOPOLOGY]: {
    namespace: kernelTypes,
    exportName: "validateKernelTopologyReference",
  },
});

/* =========================================================
 * STRUCTURED VALIDATION REPORTS
 * ======================================================= */

export function createKernelRegistryIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createCollector() {
  const issues = [];
  let issueCount = 0;

  return {
    add(code, path, message) {
      issueCount += 1;

      if (issues.length < KERNEL_REGISTRY_LIMITS.maximumIssues) {
        issues.push(createKernelRegistryIssue(code, path, message));
      }
    },

    require(condition, code, path, message) {
      if (!condition) {
        this.add(code, path, message);
      }

      return Boolean(condition);
    },

    merge(report, prefix = "") {
      if (report?.valid === true) return;

      const incoming = Array.isArray(report?.issues) ? report.issues : [];

      if (incoming.length === 0) {
        this.add(
          KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,
          prefix || "$",
          "Upstream validation did not succeed.",
        );

        return;
      }

      incoming
        .slice(0, KERNEL_REGISTRY_LIMITS.maximumIssues)
        .forEach((issue) => {
          this.add(
            issue.code ?? KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,

            prefix ? `${prefix}.${issue.path ?? "$"}` : (issue.path ?? "$"),

            issue.message ?? "Upstream contract validation failed.",
          );
        });

      if (
        Number.isSafeInteger(report.issueCount) &&
        report.issueCount > incoming.length
      ) {
        issueCount += report.issueCount - incoming.length;
      }
    },

    get valid() {
      return issueCount === 0;
    },

    get count() {
      return issueCount;
    },

    get issues() {
      return issues.slice();
    },
  };
}

function finalizeReport(collector, details = {}) {
  const issues = collector.issues;

  const stale = issues.some(
    (issue) => issue.code === KERNEL_REGISTRY_CODE.STALE_REVISION,
  );

  return deepFreeze({
    ...details,

    version: KERNEL_REGISTRY_VERSION,
    phase: KERNEL_REGISTRY_PHASE,
    contractVersion: KERNEL_REGISTRY_CONTRACT_VERSION,

    valid: collector.valid,

    status: collector.valid
      ? KERNEL_REGISTRY_STATUS.READY
      : stale
        ? KERNEL_REGISTRY_STATUS.STALE
        : KERNEL_REGISTRY_STATUS.INVALID,

    code: collector.valid
      ? KERNEL_REGISTRY_CODE.OK
      : (issues[0]?.code ?? KERNEL_REGISTRY_CODE.INVALID_DESCRIPTOR),

    issueCount: collector.count,
    issues,
    issuesTruncated: collector.count > issues.length,

    mode: KERNEL_REGISTRY_MODE,

    executionEnabled: false,
    mutationEnabled: false,
    handlerRegistered: false,
    registryMutated: false,
    workspaceMutated: false,
    geometryGenerated: false,
    persistenceEnabled: false,
    runtimeVerified: false,
    technicalAcceptanceGranted: false,
  });
}

export class KernelRegistryError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "KernelRegistryError";
    this.report = report;
    this.issues = report?.issues ?? [];
  }
}

export function assertKernelRegistryValidation(
  report,
  message = "Kernel registry validation failed.",
) {
  if (report?.valid !== true) {
    throw new KernelRegistryError(message, report);
  }

  return report;
}

/* =========================================================
 * SERIALIZATION VALIDATION
 * ======================================================= */

export function validateKernelRegistryData(
  value,
  { maximumBytes = KERNEL_REGISTRY_LIMITS.maximumDescriptorBytes } = {},
) {
  const collector = createCollector();

  if (
    !Number.isSafeInteger(maximumBytes) ||
    maximumBytes < 1 ||
    maximumBytes > KERNEL_REGISTRY_LIMITS.maximumSnapshotBytes
  ) {
    collector.add(
      KERNEL_REGISTRY_CODE.RESOURCE_LIMIT_EXCEEDED,
      "maximumBytes",
      "Invalid registry serialization budget.",
    );

    return finalizeReport(collector);
  }

  const validator = kernelTypes.validateKernelSerializableData;

  if (typeof validator !== "function") {
    collector.add(
      KERNEL_REGISTRY_CODE.MISSING_EXPORT,
      "kernelTypes.validateKernelSerializableData",
      "Required upstream serialization validator is missing.",
    );

    return finalizeReport(collector, {
      complete: false,
    });
  }

  try {
    const upstream = validator(value, {
      maximumBytes,
    });

    collector.merge(upstream);

    if (!collector.valid) {
      return finalizeReport(collector, {
        complete: false,
      });
    }

    if (upstream.complete !== true) {
      collector.add(
        KERNEL_REGISTRY_CODE.NON_SERIALIZABLE,
        "$",
        "Upstream serialization inspection is incomplete.",
      );

      return finalizeReport(collector, {
        complete: false,
      });
    }

    const serialized = JSON.stringify(value);

    if (typeof serialized !== "string") {
      throw new Error("Invalid serialized value.");
    }

    const bytes = byteLength(serialized);

    collector.require(
      bytes <= maximumBytes,
      KERNEL_REGISTRY_CODE.RESOURCE_LIMIT_EXCEEDED,
      "$",
      "Serialized registry data exceeds its byte budget.",
    );

    return finalizeReport(collector, {
      byteLength: bytes,
      maximumBytes,
      complete: collector.valid,
    });
  } catch {
    collector.add(
      KERNEL_REGISTRY_CODE.NON_SERIALIZABLE,
      "$",
      "Registry serialization validation could not complete.",
    );

    return finalizeReport(collector, {
      complete: false,
    });
  }
}

/* =========================================================
 * EXACT FIELD VALIDATION
 * ======================================================= */

function validateFields(value, fields, collector, path) {
  if (
    !collector.require(
      isPlainObject(value),
      KERNEL_REGISTRY_CODE.INVALID_TYPE,
      path,
      "Expected a plain object.",
    )
  ) {
    return false;
  }

  const allowed = new Set(fields);

  fields.forEach((field) => {
    collector.require(
      hasOwn(value, field),
      KERNEL_REGISTRY_CODE.MISSING_FIELD,
      `${path}.${field}`,
      "Required field is missing.",
    );
  });

  Object.keys(value).forEach((field) => {
    collector.require(
      allowed.has(field),
      KERNEL_REGISTRY_CODE.UNSUPPORTED_FIELD,
      `${path}.${field}`,
      "Unsupported registry field.",
    );
  });

  return true;
}

/* =========================================================
 * REFERENCE ROLE CONTRACTS
 * ======================================================= */

export const KERNEL_REFERENCE_ROLE = deepFreeze({
  PROFILE: "profile",
  PATH: "path",
  SECTION: "section",
  TARGET: "target",
  TOOL: "tool",
  OPERAND: "operand",
  EDGE: "edge",
  FACE: "face",
});

export const KERNEL_REFERENCE_ROLE_ORDER = deepFreeze({
  FIXED: "fixed",
  REPEATING: "repeating",
});

function createRole(
  role,
  allowedTypes,
  minimumCount,
  maximumCount,
  topologyType = null,
) {
  return {
    role,
    allowedTypes: uniqueSorted(allowedTypes.filter(isIdentifier)),
    minimumCount,
    maximumCount,

    order:
      maximumCount > 1
        ? KERNEL_REFERENCE_ROLE_ORDER.REPEATING
        : KERNEL_REFERENCE_ROLE_ORDER.FIXED,

    topologyType,
  };
}

export function validateKernelRegistryReferenceRole(role) {
  const collector = createCollector();

  collector.merge(validateKernelRegistryData(role));

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (
    !validateFields(
      role,
      [
        "role",
        "allowedTypes",
        "minimumCount",
        "maximumCount",
        "order",
        "topologyType",
      ],
      collector,
      "role",
    )
  ) {
    return finalizeReport(collector);
  }

  collector.require(
    Object.values(KERNEL_REFERENCE_ROLE).includes(role.role),
    KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
    "role.role",
    "Unsupported reference role.",
  );

  const allowedTypesValid =
    Array.isArray(role.allowedTypes) &&
    role.allowedTypes.length > 0 &&
    role.allowedTypes.length <=
      KERNEL_REGISTRY_LIMITS.maximumReferenceTypesPerRole;

  collector.require(
    allowedTypesValid,
    KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
    "role.allowedTypes",
    "Invalid allowed reference types.",
  );

  if (allowedTypesValid) {
    collector.require(
      role.allowedTypes.every((type) => referenceValues.includes(type)),
      KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
      "role.allowedTypes",
      "Unsupported reference type.",
    );

    collector.require(
      new Set(role.allowedTypes).size === role.allowedTypes.length,
      KERNEL_REGISTRY_CODE.DUPLICATE_REFERENCE,
      "role.allowedTypes",
      "Duplicate allowed reference type.",
    );
  }

  collector.require(
    isRevision(role.minimumCount) &&
      isRevision(role.maximumCount) &&
      role.maximumCount >= 1 &&
      role.minimumCount <= role.maximumCount &&
      role.maximumCount <= KERNEL_REGISTRY_LIMITS.maximumReferencesPerRole,
    KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
    "role.count",
    "Invalid reference role cardinality.",
  );

  collector.require(
    role.order ===
      (role.maximumCount > 1
        ? KERNEL_REFERENCE_ROLE_ORDER.REPEATING
        : KERNEL_REFERENCE_ROLE_ORDER.FIXED),
    KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
    "role.order",
    "Reference role order is inconsistent.",
  );

  collector.require(
    role.topologyType === null ||
      (topologyValues.includes(role.topologyType) &&
        allowedTypesValid &&
        role.allowedTypes.length === 1 &&
        role.allowedTypes[0] === REFERENCE.TOPOLOGY),
    KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
    "role.topologyType",
    "Invalid topology role restriction.",
  );

  return finalizeReport(collector);
}

/* =========================================================
 * OPERATION POLICY DEFINITIONS
 *
 * Provisional cardinality contracts.
 * These must be reconciled with kernelTypes.js.
 * ======================================================= */

function createOperationPolicies() {
  const maximum = KERNEL_REGISTRY_LIMITS.maximumReferencesPerRole;

  const profile = () =>
    createRole(KERNEL_REFERENCE_ROLE.PROFILE, [REFERENCE.SKETCH], 1, 1);

  const target = () =>
    createRole(KERNEL_REFERENCE_ROLE.TARGET, [REFERENCE.GEOMETRY], 1, 1);

  const operand = () =>
    createRole(KERNEL_REFERENCE_ROLE.OPERAND, [REFERENCE.GEOMETRY], 2, maximum);

  const edge = () =>
    createRole(
      KERNEL_REFERENCE_ROLE.EDGE,
      [REFERENCE.TOPOLOGY],
      1,
      maximum,
      TOPOLOGY.EDGE ?? null,
    );

  const policies = [
    {
      id: OPERATION.CREATE_PRIMITIVE,
      label: "Create Primitive",
      category: KERNEL_REGISTRY_CATEGORY.PRIMITIVE,
      capability: KERNEL_REGISTRY_CAPABILITY.PRIMITIVE,
      referenceRoles: [],
    },

    {
      id: OPERATION.EXTRUDE,
      label: "Extrude",
      category: KERNEL_REGISTRY_CATEGORY.FEATURE,
      capability: KERNEL_REGISTRY_CAPABILITY.FEATURE,
      referenceRoles: [profile()],
    },

    {
      id: OPERATION.REVOLVE,
      label: "Revolve",
      category: KERNEL_REGISTRY_CATEGORY.FEATURE,
      capability: KERNEL_REGISTRY_CAPABILITY.FEATURE,
      referenceRoles: [profile()],
    },

    {
      id: OPERATION.SWEEP,
      label: "Sweep",
      category: KERNEL_REGISTRY_CATEGORY.FEATURE,
      capability: KERNEL_REGISTRY_CAPABILITY.FEATURE,

      referenceRoles: [
        profile(),

        createRole(
          KERNEL_REFERENCE_ROLE.PATH,
          [REFERENCE.SKETCH, REFERENCE.GEOMETRY],
          1,
          1,
        ),
      ],
    },

    {
      id: OPERATION.LOFT,
      label: "Loft",
      category: KERNEL_REGISTRY_CATEGORY.FEATURE,
      capability: KERNEL_REGISTRY_CAPABILITY.FEATURE,

      referenceRoles: [
        createRole(
          KERNEL_REFERENCE_ROLE.SECTION,
          [REFERENCE.SKETCH],
          2,
          maximum,
        ),
      ],
    },

    {
      id: OPERATION.BOOLEAN_UNION,
      label: "Boolean Union",
      category: KERNEL_REGISTRY_CATEGORY.BOOLEAN,
      capability: KERNEL_REGISTRY_CAPABILITY.BOOLEAN,
      referenceRoles: [operand()],
    },

    {
      id: OPERATION.BOOLEAN_SUBTRACT,
      label: "Boolean Subtract",
      category: KERNEL_REGISTRY_CATEGORY.BOOLEAN,
      capability: KERNEL_REGISTRY_CAPABILITY.BOOLEAN,

      referenceRoles: [
        target(),

        createRole(
          KERNEL_REFERENCE_ROLE.TOOL,
          [REFERENCE.GEOMETRY],
          1,
          maximum - 1,
        ),
      ],
    },

    {
      id: OPERATION.BOOLEAN_INTERSECT,
      label: "Boolean Intersect",
      category: KERNEL_REGISTRY_CATEGORY.BOOLEAN,
      capability: KERNEL_REGISTRY_CAPABILITY.BOOLEAN,
      referenceRoles: [operand()],
    },

    {
      id: OPERATION.FILLET,
      label: "Fillet",
      category: KERNEL_REGISTRY_CATEGORY.MODIFICATION,
      capability: KERNEL_REGISTRY_CAPABILITY.MODIFICATION,
      referenceRoles: [target(), edge()],
    },

    {
      id: OPERATION.CHAMFER,
      label: "Chamfer",
      category: KERNEL_REGISTRY_CATEGORY.MODIFICATION,
      capability: KERNEL_REGISTRY_CAPABILITY.MODIFICATION,
      referenceRoles: [target(), edge()],
    },

    {
      id: OPERATION.SHELL,
      label: "Shell",
      category: KERNEL_REGISTRY_CATEGORY.MODIFICATION,
      capability: KERNEL_REGISTRY_CAPABILITY.MODIFICATION,

      referenceRoles: [
        target(),

        createRole(
          KERNEL_REFERENCE_ROLE.FACE,
          [REFERENCE.TOPOLOGY],
          0,
          maximum,
          TOPOLOGY.FACE ?? null,
        ),
      ],
    },

    {
      id: OPERATION.OFFSET,
      label: "Offset",
      category: KERNEL_REGISTRY_CATEGORY.MODIFICATION,
      capability: KERNEL_REGISTRY_CAPABILITY.MODIFICATION,
      referenceRoles: [target()],
    },

    {
      id: OPERATION.TESSELLATE,
      label: "Tessellate",
      category: KERNEL_REGISTRY_CATEGORY.TESSELLATION,
      capability: KERNEL_REGISTRY_CAPABILITY.TESSELLATION,
      referenceRoles: [target()],
    },

    {
      id: OPERATION.INSPECT_TOPOLOGY,
      label: "Inspect Topology",
      category: KERNEL_REGISTRY_CATEGORY.INSPECTION,
      capability: KERNEL_REGISTRY_CAPABILITY.INSPECTION,
      referenceRoles: [target()],
    },

    {
      id: OPERATION.VALIDATE_GEOMETRY,
      label: "Validate Geometry",
      category: KERNEL_REGISTRY_CATEGORY.VALIDATION,
      capability: KERNEL_REGISTRY_CAPABILITY.VALIDATION,
      referenceRoles: [target()],
    },
  ];

  return policies.filter((policy) => isIdentifier(policy.id));
}

const operationPolicies = deepFreeze(createOperationPolicies());

/* =========================================================
 * REGISTRATION IDENTIFIERS
 *
 * Type-qualified identifiers prevent collisions between
 * operation, primitive, feature and topology identifiers.
 * ======================================================= */

export function createKernelRegistrationIdentifier(registrationType, typeId) {
  if (
    !KERNEL_REGISTRATION_TYPES.includes(registrationType) ||
    !isIdentifier(typeId)
  ) {
    return null;
  }

  const identifier = `${registrationType}:${typeId}`;

  return isIdentifier(identifier) ? identifier : null;
}

/* =========================================================
 * REGISTRATION CONTRACTS
 * ======================================================= */

const registrationFields = Object.freeze([
  "id",
  "typeId",
  "registrationType",
  "label",
  "category",
  "capability",
  "contractVersion",
  "payloadFields",
  "referenceRoles",
  "validatorRef",
  "coordinates",
  "planned",
  "contractOnly",
  "executionEnabled",
  "handlerRegistered",
  "persistenceEnabled",
]);

const registrationTypeContracts = Object.freeze({
  [KERNEL_REGISTRATION_TYPE.OPERATION]: {
    values: operationValues,
    validatorRef: KERNEL_REGISTRY_VALIDATOR.OPERATION,
    maximum: KERNEL_REGISTRY_LIMITS.maximumOperations,
  },

  [KERNEL_REGISTRATION_TYPE.PRIMITIVE]: {
    values: primitiveValues,
    validatorRef: KERNEL_REGISTRY_VALIDATOR.PRIMITIVE,
    maximum: KERNEL_REGISTRY_LIMITS.maximumPrimitives,
  },

  [KERNEL_REGISTRATION_TYPE.FEATURE]: {
    values: featureValues,
    validatorRef: KERNEL_REGISTRY_VALIDATOR.FEATURE,
    maximum: KERNEL_REGISTRY_LIMITS.maximumFeatures,
  },

  [KERNEL_REGISTRATION_TYPE.GEOMETRY]: {
    values: geometryValues,
    validatorRef: KERNEL_REGISTRY_VALIDATOR.GEOMETRY,
    maximum: KERNEL_REGISTRY_LIMITS.maximumGeometryTypes,
  },

  [KERNEL_REGISTRATION_TYPE.TOPOLOGY]: {
    values: topologyValues,
    validatorRef: KERNEL_REGISTRY_VALIDATOR.TOPOLOGY,
    maximum: KERNEL_REGISTRY_LIMITS.maximumTopologyTypes,
  },
});

function getOperationPayloadFields(typeId) {
  if (typeId === OPERATION.CREATE_PRIMITIVE) {
    // Primitive-specific fields are resolved separately.
    return ["primitiveType"];
  }

  const fields = kernelValidation.KERNEL_OPERATION_PAYLOAD_CONTRACTS?.[typeId];

  return Array.isArray(fields) ? uniqueSorted(fields) : null;
}

function getPrimitivePayloadFields(typeId) {
  const fields = kernelValidation.KERNEL_PRIMITIVE_PAYLOAD_CONTRACTS?.[typeId];

  return Array.isArray(fields) ? uniqueSorted(fields) : null;
}

function getExpectedRegistrationPolicy(registrationType, typeId) {
  if (registrationType === KERNEL_REGISTRATION_TYPE.OPERATION) {
    return operationPolicies.find((policy) => policy.id === typeId) ?? null;
  }

  const mapping = {
    primitive: {
      category: KERNEL_REGISTRY_CATEGORY.PRIMITIVE,
      capability: KERNEL_REGISTRY_CAPABILITY.PRIMITIVE,
    },

    feature: {
      category: KERNEL_REGISTRY_CATEGORY.FEATURE,
      capability: KERNEL_REGISTRY_CAPABILITY.FEATURE,
    },

    geometry: {
      category: KERNEL_REGISTRY_CATEGORY.GEOMETRY,
      capability: KERNEL_REGISTRY_CAPABILITY.GEOMETRY,
    },

    topology: {
      category: KERNEL_REGISTRY_CATEGORY.TOPOLOGY,
      capability: KERNEL_REGISTRY_CAPABILITY.TOPOLOGY,
    },
  };

  return mapping[registrationType] ?? null;
}

/* =========================================================
 * VALIDATOR AVAILABILITY
 * ======================================================= */

export function inspectKernelRegistryValidator(validatorRef) {
  const known =
    typeof validatorRef === "string" && hasOwn(validatorExports, validatorRef);

  const descriptor = known ? validatorExports[validatorRef] : null;

  return deepFreeze({
    validatorRef: typeof validatorRef === "string" ? validatorRef : null,

    known,

    available:
      known &&
      typeof descriptor.namespace[descriptor.exportName] === "function",

    exportName: descriptor?.exportName ?? null,

    handlerRegistered: false,
    executionEnabled: false,
    semanticCompatibilityVerified: false,
  });
}

/* =========================================================
 * REGISTRATION VALIDATION
 * ======================================================= */

export function validateKernelRegistration(registration) {
  const collector = createCollector();

  collector.merge(validateKernelRegistryData(registration));

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (
    !validateFields(registration, registrationFields, collector, "registration")
  ) {
    return finalizeReport(collector);
  }

  const {
    id,
    typeId,
    registrationType,
    category,
    capability,
    payloadFields,
    referenceRoles,
    validatorRef,
  } = registration;

  const typeContract = hasOwn(registrationTypeContracts, registrationType)
    ? registrationTypeContracts[registrationType]
    : null;

  collector.require(
    Boolean(typeContract),
    KERNEL_REGISTRY_CODE.UNSUPPORTED_REGISTRATION,
    "registration.registrationType",
    "Unsupported registration type.",
  );

  collector.require(
    isIdentifier(typeId) && typeContract?.values.includes(typeId),
    KERNEL_REGISTRY_CODE.INVALID_IDENTIFIER,
    "registration.typeId",
    "Unknown upstream type identifier.",
  );

  collector.require(
    isIdentifier(id) &&
      id === createKernelRegistrationIdentifier(registrationType, typeId),
    KERNEL_REGISTRY_CODE.INVALID_IDENTIFIER,
    "registration.id",
    "Registration identifier is not canonical.",
  );

  collector.require(
    typeof registration.label === "string" &&
      registration.label.trim().length > 0 &&
      registration.label.length <= KERNEL_REGISTRY_LIMITS.maximumLabelLength,
    KERNEL_REGISTRY_CODE.INVALID_DESCRIPTOR,
    "registration.label",
    "Invalid registration label.",
  );

  collector.require(
    KERNEL_REGISTRY_CATEGORIES.includes(category),
    KERNEL_REGISTRY_CODE.INVALID_CATEGORY,
    "registration.category",
    "Unsupported registration category.",
  );

  collector.require(
    capabilityValues.has(capability) &&
      KERNEL_REGISTRY_RESTRICTIONS[capability] === false,
    KERNEL_REGISTRY_CODE.INVALID_CAPABILITY,
    "registration.capability",
    "Invalid or unrestricted capability identifier.",
  );

  collector.require(
    registration.contractVersion === KERNEL_REGISTRY_CONTRACT_VERSION,
    KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,
    "registration.contractVersion",
    "Unsupported registry contract version.",
  );

  collector.require(
    canonicalString(registration.coordinates) ===
      canonicalString(KERNEL_REGISTRY_COORDINATES),
    KERNEL_REGISTRY_CODE.COORDINATE_MISMATCH,
    "registration.coordinates",
    "Coordinate contract mismatch.",
  );

  collector.require(
    registration.planned === true &&
      registration.contractOnly === true &&
      registration.executionEnabled === false &&
      registration.handlerRegistered === false &&
      registration.persistenceEnabled === false,
    KERNEL_REGISTRY_CODE.UNSUPPORTED_CAPABILITY,
    "registration",
    "Registration must remain contract-only.",
  );

  const validPayloadFields =
    Array.isArray(payloadFields) &&
    payloadFields.length <= KERNEL_REGISTRY_LIMITS.maximumPayloadFields &&
    payloadFields.every(isIdentifier);

  collector.require(
    validPayloadFields,
    KERNEL_REGISTRY_CODE.INVALID_PAYLOAD_CONTRACT,
    "registration.payloadFields",
    "Invalid payload field contract.",
  );

  if (validPayloadFields) {
    collector.require(
      canonicalString(payloadFields) ===
        canonicalString(uniqueSorted(payloadFields)),
      KERNEL_REGISTRY_CODE.INVALID_PAYLOAD_CONTRACT,
      "registration.payloadFields",
      "Payload fields must be unique and sorted.",
    );
  }

  const validRoles =
    Array.isArray(referenceRoles) &&
    referenceRoles.length <= KERNEL_REGISTRY_LIMITS.maximumReferenceRoles;

  collector.require(
    validRoles,
    KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
    "registration.referenceRoles",
    "Invalid reference role collection.",
  );

  if (validRoles) {
    const roleNames = new Set();

    referenceRoles.forEach((role, index) => {
      const report = validateKernelRegistryReferenceRole(role);

      collector.merge(report, `registration.referenceRoles[${index}]`);

      if (report.valid) {
        collector.require(
          !roleNames.has(role.role),
          KERNEL_REGISTRY_CODE.DUPLICATE_REFERENCE,
          `registration.referenceRoles[${index}]`,
          "Duplicate reference role.",
        );

        roleNames.add(role.role);

        collector.require(
          index === referenceRoles.length - 1 ||
            (role.minimumCount === 1 && role.maximumCount === 1),
          KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
          `registration.referenceRoles[${index}]`,
          "Only the final role may have variable cardinality.",
        );
      }
    });
  }

  const validator = inspectKernelRegistryValidator(validatorRef);

  collector.require(
    validator.available && validatorRef === typeContract?.validatorRef,
    KERNEL_REGISTRY_CODE.MISSING_EXPORT,
    "registration.validatorRef",
    "Required validator is unavailable or incompatible.",
  );

  const expectedPolicy = getExpectedRegistrationPolicy(
    registrationType,
    typeId,
  );

  collector.require(
    Boolean(expectedPolicy) &&
      category === expectedPolicy.category &&
      capability === expectedPolicy.capability,
    KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,
    "registration",
    "Registration classification conflicts with policy.",
  );

  if (registrationType === KERNEL_REGISTRATION_TYPE.OPERATION) {
    const expectedFields = getOperationPayloadFields(typeId);

    collector.require(
      expectedFields !== null &&
        canonicalString(payloadFields) === canonicalString(expectedFields),
      KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,
      "registration.payloadFields",
      "Operation payload fields differ from kernel validation.",
    );

    collector.require(
      canonicalString(referenceRoles) ===
        canonicalString(expectedPolicy?.referenceRoles ?? []),
      KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,
      "registration.referenceRoles",
      "Operation reference roles differ from registry policy.",
    );
  } else {
    const expectedFields =
      registrationType === KERNEL_REGISTRATION_TYPE.PRIMITIVE
        ? getPrimitivePayloadFields(typeId)
        : [];

    collector.require(
      expectedFields !== null &&
        canonicalString(payloadFields) === canonicalString(expectedFields),
      KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,
      "registration.payloadFields",
      "Registration payload fields are incompatible.",
    );

    collector.require(
      validRoles && referenceRoles.length === 0,
      KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
      "registration.referenceRoles",
      "Non-operation registrations cannot declare operation roles.",
    );
  }

  return finalizeReport(collector, {
    validatorAvailable: validator.available,
    structuralContractValidated: collector.valid,
    semanticCompatibilityVerified: false,
  });
}

/* =========================================================
 * REGISTRATION FACTORY
 * ======================================================= */

function formatTypeLabel(typeId) {
  return typeId
    .split(/[._:-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function createKernelRegistration(registrationType, typeId) {
  const typeContract = hasOwn(registrationTypeContracts, registrationType)
    ? registrationTypeContracts[registrationType]
    : null;

  const policy = getExpectedRegistrationPolicy(registrationType, typeId);

  if (!typeContract || !typeContract.values.includes(typeId) || !policy) {
    const collector = createCollector();

    collector.add(
      KERNEL_REGISTRY_CODE.UNSUPPORTED_REGISTRATION,
      "typeId",
      "Registration type or identifier is unsupported.",
    );

    throw new KernelRegistryError(
      "Cannot create kernel registration.",
      finalizeReport(collector),
    );
  }

  let payloadFields = [];

  if (registrationType === KERNEL_REGISTRATION_TYPE.OPERATION) {
    payloadFields = getOperationPayloadFields(typeId);
  }

  if (registrationType === KERNEL_REGISTRATION_TYPE.PRIMITIVE) {
    payloadFields = getPrimitivePayloadFields(typeId);
  }

  const registration = {
    id: createKernelRegistrationIdentifier(registrationType, typeId),

    typeId,
    registrationType,

    label: policy.label ?? formatTypeLabel(typeId),

    category: policy.category,
    capability: policy.capability,

    contractVersion: KERNEL_REGISTRY_CONTRACT_VERSION,

    payloadFields,
    referenceRoles: policy.referenceRoles ?? [],

    validatorRef: typeContract.validatorRef,

    coordinates: KERNEL_REGISTRY_COORDINATES,

    planned: true,
    contractOnly: true,
    executionEnabled: false,
    handlerRegistered: false,
    persistenceEnabled: false,
  };

  assertKernelRegistryValidation(validateKernelRegistration(registration));

  return immutableCopy(registration);
}

export function createKernelOperationRegistration(operationType) {
  return createKernelRegistration(
    KERNEL_REGISTRATION_TYPE.OPERATION,
    operationType,
  );
}

export function createKernelPrimitiveRegistration(primitiveType) {
  return createKernelRegistration(
    KERNEL_REGISTRATION_TYPE.PRIMITIVE,
    primitiveType,
  );
}

export function createKernelFeatureRegistration(featureType) {
  return createKernelRegistration(
    KERNEL_REGISTRATION_TYPE.FEATURE,
    featureType,
  );
}

export function createKernelGeometryRegistration(geometryType) {
  return createKernelRegistration(
    KERNEL_REGISTRATION_TYPE.GEOMETRY,
    geometryType,
  );
}

export function createKernelTopologyRegistration(topologyType) {
  return createKernelRegistration(
    KERNEL_REGISTRATION_TYPE.TOPOLOGY,
    topologyType,
  );
}

export function tryCreateKernelRegistration(registrationType, typeId) {
  try {
    return deepFreeze({
      ok: true,

      value: createKernelRegistration(registrationType, typeId),

      issues: [],
      executionEnabled: false,
    });
  } catch (error) {
    return deepFreeze({
      ok: false,
      value: null,

      issues: error?.report?.issues ?? [
        createKernelRegistryIssue(
          KERNEL_REGISTRY_CODE.INVALID_DESCRIPTOR,
          "registration",
          "Registration creation failed.",
        ),
      ],

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * COLLECTION VALIDATION
 * ======================================================= */

export function validateKernelRegistrationCollection(registrations) {
  const collector = createCollector();

  collector.merge(
    validateKernelRegistryData(registrations, {
      maximumBytes: KERNEL_REGISTRY_LIMITS.maximumSnapshotBytes,
    }),
  );

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (
    !collector.require(
      Array.isArray(registrations) &&
        registrations.length <= KERNEL_REGISTRY_LIMITS.maximumRegistrations,
      KERNEL_REGISTRY_CODE.RESOURCE_LIMIT_EXCEEDED,
      "registrations",
      "Invalid registration collection or limit exceeded.",
    )
  ) {
    return finalizeReport(collector);
  }

  const identifiers = new Set();
  const typeIdentifiers = new Set();

  const counts = Object.fromEntries(
    KERNEL_REGISTRATION_TYPES.map((type) => [type, 0]),
  );

  registrations.forEach((registration, index) => {
    const report = validateKernelRegistration(registration);

    collector.merge(report, `registrations[${index}]`);

    if (!report.valid) return;

    collector.require(
      !identifiers.has(registration.id),
      KERNEL_REGISTRY_CODE.DUPLICATE_IDENTIFIER,
      `registrations[${index}].id`,
      "Duplicate registry identifier.",
    );

    identifiers.add(registration.id);

    const key = `${registration.registrationType}:${registration.typeId}`;

    collector.require(
      !typeIdentifiers.has(key),
      KERNEL_REGISTRY_CODE.DUPLICATE_REGISTRATION,
      `registrations[${index}]`,
      "Duplicate type registration.",
    );

    typeIdentifiers.add(key);

    counts[registration.registrationType] += 1;
  });

  Object.entries(counts).forEach(([type, count]) => {
    collector.require(
      count <= registrationTypeContracts[type].maximum,
      KERNEL_REGISTRY_CODE.RESOURCE_LIMIT_EXCEEDED,
      `registrations.${type}`,
      "Registration type limit exceeded.",
    );
  });

  return finalizeReport(collector, {
    registrationCount: registrations.length,
    counts,
    duplicateIdentifiersRejected: true,
  });
}

/* =========================================================
 * DETERMINISTIC INDEXES
 *
 * Indexes contain identifiers only.
 * No executable handlers or native objects.
 * ======================================================= */

function createIndexes(registrations) {
  const byId = Object.create(null);
  const byType = Object.create(null);
  const byCategory = Object.create(null);
  const byCapability = Object.create(null);

  KERNEL_REGISTRATION_TYPES.forEach((type) => {
    byType[type] = [];
  });

  KERNEL_REGISTRY_CATEGORIES.forEach((category) => {
    byCategory[category] = [];
  });

  uniqueSorted([...capabilityValues]).forEach((capability) => {
    byCapability[capability] = [];
  });

  registrations.forEach((registration, index) => {
    byId[registration.id] = index;

    byType[registration.registrationType].push(registration.id);

    byCategory[registration.category].push(registration.id);

    byCapability[registration.capability].push(registration.id);
  });

  return {
    byId,
    byType,
    byCategory,
    byCapability,
  };
}

function createRegistryStatistics(registrations) {
  const counts = Object.fromEntries(
    KERNEL_REGISTRATION_TYPES.map((type) => [type, 0]),
  );

  registrations.forEach((registration) => {
    counts[registration.registrationType] += 1;
  });

  return {
    totalRegistrations: registrations.length,

    operationCount: counts.operation,
    primitiveCount: counts.primitive,
    featureCount: counts.feature,
    geometryTypeCount: counts.geometry,
    topologyTypeCount: counts.topology,

    enabledOperationCount: 0,
    executableHandlerCount: 0,
    nativeHandleCount: 0,
  };
}

/* =========================================================
 * REGISTRY SNAPSHOT CONTRACT
 * ======================================================= */

const snapshotFields = Object.freeze([
  "id",
  "revision",
  "version",
  "contractVersion",
  "mode",
  "coordinates",
  "registrations",
  "indexes",
  "statistics",
  "restrictions",
  "executionEnabled",
  "mutationEnabled",
  "persistenceEnabled",
]);

export function validateKernelRegistrySnapshot(snapshot) {
  const collector = createCollector();

  collector.merge(
    validateKernelRegistryData(snapshot, {
      maximumBytes: KERNEL_REGISTRY_LIMITS.maximumSnapshotBytes,
    }),
  );

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (!validateFields(snapshot, snapshotFields, collector, "snapshot")) {
    return finalizeReport(collector);
  }

  collector.require(
    isIdentifier(snapshot.id),
    KERNEL_REGISTRY_CODE.INVALID_IDENTIFIER,
    "snapshot.id",
    "Invalid registry identifier.",
  );

  collector.require(
    isRevision(snapshot.revision),
    KERNEL_REGISTRY_CODE.INVALID_REVISION,
    "snapshot.revision",
    "Invalid registry revision.",
  );

  collector.require(
    snapshot.version === KERNEL_REGISTRY_VERSION &&
      snapshot.contractVersion === KERNEL_REGISTRY_CONTRACT_VERSION &&
      snapshot.mode === KERNEL_REGISTRY_MODE,
    KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,
    "snapshot",
    "Registry snapshot version or mode mismatch.",
  );

  collector.require(
    canonicalString(snapshot.coordinates) ===
      canonicalString(KERNEL_REGISTRY_COORDINATES),
    KERNEL_REGISTRY_CODE.COORDINATE_MISMATCH,
    "snapshot.coordinates",
    "Registry coordinates are incompatible.",
  );

  collector.require(
    canonicalString(snapshot.restrictions) ===
      canonicalString(KERNEL_REGISTRY_RESTRICTIONS),
    KERNEL_REGISTRY_CODE.UNSUPPORTED_CAPABILITY,
    "snapshot.restrictions",
    "Registry restrictions must remain unchanged.",
  );

  collector.require(
    snapshot.executionEnabled === false &&
      snapshot.mutationEnabled === false &&
      snapshot.persistenceEnabled === false,
    KERNEL_REGISTRY_CODE.UNSUPPORTED_CAPABILITY,
    "snapshot",
    "Registry snapshot cannot enable execution or mutation.",
  );

  const collectionReport = validateKernelRegistrationCollection(
    snapshot.registrations,
  );

  collector.merge(collectionReport);

  if (collectionReport.valid) {
    const identifiers = snapshot.registrations.map(
      (registration) => registration.id,
    );

    collector.require(
      canonicalString(identifiers) ===
        canonicalString([...identifiers].sort(compareIdentifiers)),
      KERNEL_REGISTRY_CODE.INVALID_SNAPSHOT,
      "snapshot.registrations",
      "Registrations must be deterministically ordered.",
    );

    collector.require(
      canonicalString(snapshot.indexes) ===
        canonicalString(createIndexes(snapshot.registrations)),
      KERNEL_REGISTRY_CODE.INVALID_SNAPSHOT,
      "snapshot.indexes",
      "Registry indexes do not match registrations.",
    );

    collector.require(
      canonicalString(snapshot.statistics) ===
        canonicalString(createRegistryStatistics(snapshot.registrations)),
      KERNEL_REGISTRY_CODE.INVALID_SNAPSHOT,
      "snapshot.statistics",
      "Registry statistics are inconsistent.",
    );
  }

  return finalizeReport(collector, {
    registryId: typeof snapshot.id === "string" ? snapshot.id : null,

    registryRevision: isRevision(snapshot.revision) ? snapshot.revision : null,

    indexesVerified: collector.valid,
    liveRegistryVerified: false,
  });
}

/* =========================================================
 * SNAPSHOT FACTORY
 * ======================================================= */

export function createKernelRegistrySnapshot({
  id = "jewelcad-kernel-registry",
  revision = 0,
  registrations = [],
} = {}) {
  assertKernelRegistryValidation(
    validateKernelRegistrationCollection(registrations),
  );

  const ordered = [...registrations].sort((first, second) =>
    compareIdentifiers(first.id, second.id),
  );

  const snapshot = {
    id,
    revision,
    version: KERNEL_REGISTRY_VERSION,

    contractVersion: KERNEL_REGISTRY_CONTRACT_VERSION,

    mode: KERNEL_REGISTRY_MODE,
    coordinates: KERNEL_REGISTRY_COORDINATES,

    registrations: ordered,

    indexes: createIndexes(ordered),

    statistics: createRegistryStatistics(ordered),

    restrictions: KERNEL_REGISTRY_RESTRICTIONS,

    executionEnabled: false,
    mutationEnabled: false,
    persistenceEnabled: false,
  };

  assertKernelRegistryValidation(validateKernelRegistrySnapshot(snapshot));

  return immutableCopy(snapshot);
}

export function tryCreateKernelRegistrySnapshot(input = {}) {
  try {
    return deepFreeze({
      ok: true,
      value: createKernelRegistrySnapshot(input),
      issues: [],
      executionEnabled: false,
    });
  } catch (error) {
    return deepFreeze({
      ok: false,
      value: null,

      issues: error?.report?.issues ?? [
        createKernelRegistryIssue(
          KERNEL_REGISTRY_CODE.INVALID_SNAPSHOT,
          "snapshot",
          "Registry snapshot creation failed.",
        ),
      ],

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * DEFAULT REGISTRATION COVERAGE
 * ======================================================= */

export function inspectKernelRegistryCoverage(snapshot) {
  const collector = createCollector();

  collector.merge(validateKernelRegistrySnapshot(snapshot));

  if (!collector.valid) {
    return finalizeReport(collector, {
      complete: false,
      groups: [],
    });
  }

  const groups = [];

  KERNEL_REGISTRATION_TYPES.forEach((type) => {
    const expected = registrationTypeContracts[type].values;

    const actual = snapshot.registrations
      .filter((registration) => registration.registrationType === type)
      .map((registration) => registration.typeId);

    const actualSet = new Set(actual);

    const missing = expected.filter((identifier) => !actualSet.has(identifier));

    const expectedSet = new Set(expected);

    const unexpected = actual.filter(
      (identifier) => !expectedSet.has(identifier),
    );

    const complete =
      expected.length > 0 && missing.length === 0 && unexpected.length === 0;

    collector.require(
      complete,
      KERNEL_REGISTRY_CODE.MISSING_REGISTRATION,
      `coverage.${type}`,
      "Registry coverage is incomplete.",
    );

    groups.push({
      registrationType: type,
      expectedCount: expected.length,
      actualCount: actual.length,
      missing,
      unexpected,
      complete,
    });
  });

  return finalizeReport(collector, {
    complete: collector.valid,
    groups,
    operationCoverageVerified:
      groups.find(
        (group) =>
          group.registrationType === KERNEL_REGISTRATION_TYPE.OPERATION,
      )?.complete ?? false,

    executionCoverageVerified: false,
  });
}

/* =========================================================
 * DEFAULT REGISTRY CREATION
 *
 * Lazy creation prevents eager registry construction
 * before upstream contract diagnostics are requested.
 * ======================================================= */

export function createDefaultKernelRegistrySnapshot() {
  const collector = createCollector();

  const registrations = [];

  KERNEL_REGISTRATION_TYPES.forEach((type) => {
    const identifiers = registrationTypeContracts[type].values;

    if (identifiers.length === 0) {
      collector.add(
        KERNEL_REGISTRY_CODE.MISSING_EXPORT,
        `registrationTypes.${type}`,
        "Upstream type enumeration is unavailable.",
      );

      return;
    }

    identifiers.forEach((identifier) => {
      const result = tryCreateKernelRegistration(type, identifier);

      if (result.ok) {
        registrations.push(result.value);
      } else {
        collector.merge({
          valid: false,
          issues: result.issues,
        });
      }
    });
  });

  assertKernelRegistryValidation(
    finalizeReport(collector),
    "Default kernel registry is incomplete.",
  );

  const snapshot = createKernelRegistrySnapshot({
    id: "jewelcad-kernel-registry",
    revision: 0,
    registrations,
  });

  assertKernelRegistryValidation(
    inspectKernelRegistryCoverage(snapshot),
    "Default registry coverage is incomplete.",
  );

  return snapshot;
}

let cachedDefaultSnapshot = null;

export function getDefaultKernelRegistrySnapshot() {
  if (cachedDefaultSnapshot === null) {
    cachedDefaultSnapshot = createDefaultKernelRegistrySnapshot();
  }

  return cachedDefaultSnapshot;
}

/* =========================================================
 * REGISTRY REVISION TOKEN
 *
 * Full canonical content comparison.
 * Not a cryptographic authentication token.
 * ======================================================= */

export function createKernelRegistryRevisionToken(snapshot) {
  assertKernelRegistryValidation(validateKernelRegistrySnapshot(snapshot));

  return deepFreeze({
    registryId: snapshot.id,
    revision: snapshot.revision,

    contractVersion: KERNEL_REGISTRY_CONTRACT_VERSION,

    registrationCount: snapshot.registrations.length,

    contentSignature: canonicalString(snapshot),

    executionEnabled: false,
  });
}

export function validateKernelRegistryRevisionToken(token, snapshot) {
  const collector = createCollector();

  collector.merge(validateKernelRegistrySnapshot(snapshot));

  collector.merge(
    validateKernelRegistryData(token, {
      maximumBytes: KERNEL_REGISTRY_LIMITS.maximumSnapshotBytes,
    }),
  );

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (
    !validateFields(
      token,
      [
        "registryId",
        "revision",
        "contractVersion",
        "registrationCount",
        "contentSignature",
        "executionEnabled",
      ],
      collector,
      "token",
    )
  ) {
    return finalizeReport(collector);
  }

  collector.require(
    token.registryId === snapshot.id,
    KERNEL_REGISTRY_CODE.REGISTRY_MISMATCH,
    "token.registryId",
    "Registry identity mismatch.",
  );

  collector.require(
    token.revision === snapshot.revision,
    KERNEL_REGISTRY_CODE.STALE_REVISION,
    "token.revision",
    "Registry revision is stale.",
  );

  collector.require(
    token.contractVersion === KERNEL_REGISTRY_CONTRACT_VERSION &&
      token.executionEnabled === false,
    KERNEL_REGISTRY_CODE.INVALID_TOKEN,
    "token",
    "Invalid registry revision token.",
  );

  collector.require(
    token.registrationCount === snapshot.registrations.length &&
      token.contentSignature === canonicalString(snapshot),
    KERNEL_REGISTRY_CODE.STALE_REVISION,
    "token.contentSignature",
    "Registry content differs from the expected snapshot.",
  );

  return finalizeReport(collector, {
    revisionVerified: collector.valid,
    contentIdentityVerified: collector.valid,
    originAuthenticated: false,
  });
}

/* =========================================================
 * REGISTRY REVISION COMPATIBILITY
 * ======================================================= */

export function validateKernelRegistryRevision(snapshot, expectedRevision) {
  const collector = createCollector();

  collector.merge(validateKernelRegistrySnapshot(snapshot));

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  collector.require(
    isRevision(expectedRevision),
    KERNEL_REGISTRY_CODE.INVALID_REVISION,
    "expectedRevision",
    "Expected revision is invalid.",
  );

  collector.require(
    snapshot.revision === expectedRevision,
    KERNEL_REGISTRY_CODE.STALE_REVISION,
    "snapshot.revision",
    "Registry revision mismatch.",
  );

  return finalizeReport(collector, {
    revisionVerified: collector.valid,
    contentIdentityVerified: false,
  });
}

/* =========================================================
 * READ-ONLY REGISTRY SELECTORS
 *
 * Validated immutable snapshots are cached by identity.
 * Mutable external snapshots are never trusted or cached.
 * ======================================================= */

const validatedSnapshots = new WeakSet();

function isDeepFrozen(value) {
  if (value === null || typeof value !== "object") {
    return true;
  }

  return Object.isFrozen(value) && Object.values(value).every(isDeepFrozen);
}

function getReadableSnapshot(snapshot) {
  const candidate = snapshot ?? getDefaultKernelRegistrySnapshot();

  if (
    candidate !== null &&
    typeof candidate === "object" &&
    validatedSnapshots.has(candidate)
  ) {
    return candidate;
  }

  assertKernelRegistryValidation(validateKernelRegistrySnapshot(candidate));

  if (isDeepFrozen(candidate)) {
    validatedSnapshots.add(candidate);

    return candidate;
  }

  const copy = immutableCopy(candidate);

  validatedSnapshots.add(copy);

  return copy;
}

export function getKernelRegistration(identifier, snapshot = null) {
  if (!isIdentifier(identifier)) {
    return null;
  }

  const readable = getReadableSnapshot(snapshot);

  if (!hasOwn(readable.indexes.byId, identifier)) {
    return null;
  }

  return readable.registrations[readable.indexes.byId[identifier]] ?? null;
}

export function getKernelRegistrationByType(
  registrationType,
  typeId,
  snapshot = null,
) {
  const identifier = createKernelRegistrationIdentifier(
    registrationType,
    typeId,
  );

  return identifier === null
    ? null
    : getKernelRegistration(identifier, snapshot);
}

export function getKernelOperationRegistration(operationType, snapshot = null) {
  return getKernelRegistrationByType(
    KERNEL_REGISTRATION_TYPE.OPERATION,
    operationType,
    snapshot,
  );
}

export function getKernelPrimitiveRegistration(primitiveType, snapshot = null) {
  return getKernelRegistrationByType(
    KERNEL_REGISTRATION_TYPE.PRIMITIVE,
    primitiveType,
    snapshot,
  );
}

export function getKernelFeatureRegistration(featureType, snapshot = null) {
  return getKernelRegistrationByType(
    KERNEL_REGISTRATION_TYPE.FEATURE,
    featureType,
    snapshot,
  );
}

export function getKernelGeometryRegistration(geometryType, snapshot = null) {
  return getKernelRegistrationByType(
    KERNEL_REGISTRATION_TYPE.GEOMETRY,
    geometryType,
    snapshot,
  );
}

export function getKernelTopologyRegistration(topologyType, snapshot = null) {
  return getKernelRegistrationByType(
    KERNEL_REGISTRATION_TYPE.TOPOLOGY,
    topologyType,
    snapshot,
  );
}

export function hasKernelRegistration(identifier, snapshot = null) {
  return getKernelRegistration(identifier, snapshot) !== null;
}

export function getKernelRegistrations(snapshot = null) {
  return getReadableSnapshot(snapshot).registrations;
}

function selectIndexedRegistrations(readable, index, key) {
  if (!hasOwn(index, key)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    index[key].map(
      (identifier) => readable.registrations[readable.indexes.byId[identifier]],
    ),
  );
}

export function getKernelRegistrationsByType(
  registrationType,
  snapshot = null,
) {
  const readable = getReadableSnapshot(snapshot);

  return selectIndexedRegistrations(
    readable,
    readable.indexes.byType,
    registrationType,
  );
}

export function getKernelRegistrationsByCategory(category, snapshot = null) {
  const readable = getReadableSnapshot(snapshot);

  return selectIndexedRegistrations(
    readable,
    readable.indexes.byCategory,
    category,
  );
}

export function getKernelRegistrationsByCapability(
  capability,
  snapshot = null,
) {
  const readable = getReadableSnapshot(snapshot);

  return selectIndexedRegistrations(
    readable,
    readable.indexes.byCapability,
    capability,
  );
}

export function getRegisteredKernelOperations(snapshot = null) {
  return getKernelRegistrationsByType(
    KERNEL_REGISTRATION_TYPE.OPERATION,
    snapshot,
  );
}

export function getRegisteredKernelPrimitives(snapshot = null) {
  return getKernelRegistrationsByType(
    KERNEL_REGISTRATION_TYPE.PRIMITIVE,
    snapshot,
  );
}

export function getRegisteredKernelFeatures(snapshot = null) {
  return getKernelRegistrationsByType(
    KERNEL_REGISTRATION_TYPE.FEATURE,
    snapshot,
  );
}

export function getRegisteredKernelGeometryTypes(snapshot = null) {
  return getKernelRegistrationsByType(
    KERNEL_REGISTRATION_TYPE.GEOMETRY,
    snapshot,
  );
}

export function getRegisteredKernelTopologyTypes(snapshot = null) {
  return getKernelRegistrationsByType(
    KERNEL_REGISTRATION_TYPE.TOPOLOGY,
    snapshot,
  );
}

export function getKernelOperationsByCategory(category, snapshot = null) {
  return Object.freeze(
    getKernelRegistrationsByCategory(category, snapshot).filter(
      (registration) =>
        registration.registrationType === KERNEL_REGISTRATION_TYPE.OPERATION,
    ),
  );
}

export function getKernelRegistryStatistics(snapshot = null) {
  return getReadableSnapshot(snapshot).statistics;
}

/* =========================================================
 * CAPABILITY FILTERING
 * ======================================================= */

export function validateKernelRegistryCapabilities(capabilities) {
  const collector = createCollector();

  collector.merge(validateKernelRegistryData(capabilities));

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  const keys = Object.keys(KERNEL_REGISTRY_RESTRICTIONS);

  if (validateFields(capabilities, keys, collector, "capabilities")) {
    keys.forEach((key) => {
      collector.require(
        capabilities[key] === false,
        KERNEL_REGISTRY_CODE.UNSUPPORTED_CAPABILITY,
        `capabilities.${key}`,
        "Restricted capability cannot be activated.",
      );
    });
  }

  return finalizeReport(collector, {
    restrictedCapabilityCount: keys.length,
    applicationWideRestrictionsVerified: false,
  });
}

export function isKernelRegistryCapabilityEnabled() {
  return false;
}

export function isKernelOperationExecutable() {
  return false;
}

export function getEnabledKernelOperations() {
  return Object.freeze([]);
}

export function getDisabledKernelOperations(snapshot = null) {
  return getRegisteredKernelOperations(snapshot);
}

export function getPlannedKernelOperations(snapshot = null) {
  return getRegisteredKernelOperations(snapshot);
}

export function filterKernelRegistrations(filters = {}, snapshot = null) {
  const collector = createCollector();

  collector.merge(validateKernelRegistryData(filters));

  const allowedFields = [
    "registrationType",
    "category",
    "capability",
    "planned",
    "executionEnabled",
  ];

  if (collector.valid && isPlainObject(filters)) {
    Object.keys(filters).forEach((key) => {
      collector.require(
        allowedFields.includes(key),
        KERNEL_REGISTRY_CODE.INVALID_FILTER,
        `filters.${key}`,
        "Unsupported registry filter.",
      );
    });

    if (hasOwn(filters, "registrationType")) {
      collector.require(
        KERNEL_REGISTRATION_TYPES.includes(filters.registrationType),
        KERNEL_REGISTRY_CODE.INVALID_FILTER,
        "filters.registrationType",
        "Unknown registration type.",
      );
    }

    if (hasOwn(filters, "category")) {
      collector.require(
        KERNEL_REGISTRY_CATEGORIES.includes(filters.category),
        KERNEL_REGISTRY_CODE.INVALID_FILTER,
        "filters.category",
        "Unknown registry category.",
      );
    }

    if (hasOwn(filters, "capability")) {
      collector.require(
        capabilityValues.has(filters.capability),
        KERNEL_REGISTRY_CODE.INVALID_FILTER,
        "filters.capability",
        "Unknown registry capability.",
      );
    }

    ["planned", "executionEnabled"].forEach((key) => {
      if (hasOwn(filters, key)) {
        collector.require(
          typeof filters[key] === "boolean",
          KERNEL_REGISTRY_CODE.INVALID_FILTER,
          `filters.${key}`,
          "Expected a boolean filter.",
        );
      }
    });
  } else {
    collector.add(
      KERNEL_REGISTRY_CODE.INVALID_FILTER,
      "filters",
      "Invalid registry filters.",
    );
  }

  assertKernelRegistryValidation(finalizeReport(collector));

  return Object.freeze(
    getKernelRegistrations(snapshot).filter((registration) =>
      Object.entries(filters).every(
        ([key, value]) => registration[key] === value,
      ),
    ),
  );
}

/* =========================================================
 * OPERATION REFERENCE CARDINALITY
 * ======================================================= */

export function validateKernelRegistryOperationReferences(
  operation,
  snapshot = null,
) {
  const collector = createCollector();

  const validator = kernelTypes.validateKernelOperationDescriptor;

  if (typeof validator !== "function") {
    collector.add(
      KERNEL_REGISTRY_CODE.MISSING_EXPORT,
      "kernelTypes.validateKernelOperationDescriptor",
      "Operation descriptor validator is unavailable.",
    );

    return finalizeReport(collector);
  }

  try {
    collector.merge(validator(operation));

    if (!collector.valid) {
      return finalizeReport(collector);
    }

    const registration = getKernelOperationRegistration(
      operation.type,
      snapshot,
    );

    if (!registration) {
      collector.add(
        KERNEL_REGISTRY_CODE.UNSUPPORTED_OPERATION,
        "operation.type",
        "Operation is not registered.",
      );

      return finalizeReport(collector);
    }

    const references = operation.references;
    const roles = registration.referenceRoles;

    if (!Array.isArray(references)) {
      collector.add(
        KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
        "operation.references",
        "Operation references must be an array.",
      );

      return finalizeReport(collector);
    }

    const minimumCount = roles.reduce(
      (sum, role) => sum + role.minimumCount,
      0,
    );

    const maximumCount = roles.reduce(
      (sum, role) => sum + role.maximumCount,
      0,
    );

    collector.require(
      references.length >= minimumCount && references.length <= maximumCount,
      KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
      "operation.references",
      "Operation reference cardinality is invalid.",
    );

    const referenceKeys = new Set();

    references.forEach((reference, index) => {
      const key = JSON.stringify([reference.type, reference.id]);

      collector.require(
        !referenceKeys.has(key),
        KERNEL_REGISTRY_CODE.DUPLICATE_REFERENCE,
        `operation.references[${index}]`,
        "Duplicate operation reference.",
      );

      referenceKeys.add(key);
    });

    let cursor = 0;

    const assignments = [];

    roles.forEach((role, roleIndex) => {
      const count =
        roleIndex === roles.length - 1
          ? Math.max(0, references.length - cursor)
          : role.maximumCount;

      collector.require(
        count >= role.minimumCount && count <= role.maximumCount,
        KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
        `operation.referenceRoles.${role.role}`,
        "Reference role count is invalid.",
      );

      const end = Math.min(cursor + count, references.length);

      for (let index = cursor; index < end; index += 1) {
        const reference = references[index];

        collector.require(
          role.allowedTypes.includes(reference.type),
          KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
          `operation.references[${index}]`,
          `Reference does not satisfy role ${role.role}.`,
        );

        assignments.push({
          index,
          role: role.role,
          referenceId: reference.id,
          referenceType: reference.type,

          expectedTopologyType: role.topologyType,
        });
      }

      cursor = end;
    });

    collector.require(
      cursor === references.length,
      KERNEL_REGISTRY_CODE.INVALID_REFERENCE_ROLE,
      "operation.references",
      "Unassigned operation references remain.",
    );

    const upstream = kernelValidation.validateKernelOperationReferences;

    if (typeof upstream === "function") {
      collector.merge(upstream(operation));
    } else {
      collector.add(
        KERNEL_REGISTRY_CODE.MISSING_EXPORT,
        "kernelValidation.validateKernelOperationReferences",
        "Upstream reference validator is unavailable.",
      );
    }

    return finalizeReport(collector, {
      operationType: operation.type,
      referenceCount: references.length,
      minimumCount,
      maximumCount,

      assignments: collector.valid ? assignments : [],

      referenceRolesValidated: collector.valid,
      topologyOwnershipVerified: false,
      nativeReferencesResolved: false,
    });
  } catch {
    collector.add(
      KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,
      "operation",
      "Operation reference validation could not complete.",
    );

    return finalizeReport(collector);
  }
}

/* =========================================================
 * OPERATION PAYLOAD CONTRACT COMPATIBILITY
 *
 * Calls known pure validators only.
 * Never resolves arbitrary functions from descriptors.
 * ======================================================= */

export function validateKernelRegistryOperationPayload(
  operationType,
  payload,
  snapshot = null,
) {
  const collector = createCollector();

  try {
    const registration = getKernelOperationRegistration(
      operationType,
      snapshot,
    );

    if (!registration) {
      collector.add(
        KERNEL_REGISTRY_CODE.UNSUPPORTED_OPERATION,
        "operationType",
        "Operation is not registered.",
      );

      return finalizeReport(collector);
    }

    collector.merge(validateKernelRegistryData(payload));

    if (!collector.valid) {
      return finalizeReport(collector);
    }

    if (!isPlainObject(payload)) {
      collector.add(
        KERNEL_REGISTRY_CODE.INVALID_PAYLOAD_CONTRACT,
        "payload",
        "Operation payload must be a plain object.",
      );

      return finalizeReport(collector);
    }

    let expectedFields = registration.payloadFields;

    if (operationType === OPERATION.CREATE_PRIMITIVE) {
      const primitive = getKernelPrimitiveRegistration(
        payload.primitiveType,
        snapshot,
      );

      if (!primitive) {
        collector.add(
          KERNEL_REGISTRY_CODE.UNSUPPORTED_REGISTRATION,
          "payload.primitiveType",
          "Primitive type is not registered.",
        );

        return finalizeReport(collector);
      }

      expectedFields = primitive.payloadFields;
    }

    validateFields(payload, expectedFields, collector, "payload");

    if (!collector.valid) {
      return finalizeReport(collector);
    }

    const validator = kernelValidation.validateKernelOperationPayload;

    if (typeof validator !== "function") {
      collector.add(
        KERNEL_REGISTRY_CODE.MISSING_EXPORT,
        "kernelValidation.validateKernelOperationPayload",
        "Operation payload validator is unavailable.",
      );

      return finalizeReport(collector);
    }

    collector.merge(validator(operationType, payload));

    return finalizeReport(collector, {
      operationType,
      registrationId: registration.id,
      payloadContractValidated: collector.valid,
      validatorRef: registration.validatorRef,
      geometricFeasibilityVerified: false,
    });
  } catch {
    collector.add(
      KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,
      "payload",
      "Operation payload validation could not complete.",
    );

    return finalizeReport(collector);
  }
}

/* =========================================================
 * COMPLETE OPERATION COMPATIBILITY
 * ======================================================= */

export function validateKernelRegistryOperation(
  operation,
  {
    registrySnapshot = null,
    expectedRegistryToken = null,
    workspaceSnapshot = null,
  } = {},
) {
  const collector = createCollector();

  try {
    const readable = getReadableSnapshot(registrySnapshot);

    if (expectedRegistryToken !== null) {
      collector.merge(
        validateKernelRegistryRevisionToken(expectedRegistryToken, readable),
      );
    }

    const structuralValidator = kernelTypes.validateKernelOperationDescriptor;

    if (typeof structuralValidator !== "function") {
      collector.add(
        KERNEL_REGISTRY_CODE.MISSING_EXPORT,
        "kernelTypes.validateKernelOperationDescriptor",
        "Structural operation validator is missing.",
      );

      return finalizeReport(collector);
    }

    collector.merge(structuralValidator(operation));

    if (!collector.valid) {
      return finalizeReport(collector);
    }

    const payloadReport = validateKernelRegistryOperationPayload(
      operation.type,
      operation.payload,
      readable,
    );

    const referenceReport = validateKernelRegistryOperationReferences(
      operation,
      readable,
    );

    collector.merge(payloadReport);
    collector.merge(referenceReport);

    const upstreamValidator = kernelValidation.validateKernelOperationContract;

    if (typeof upstreamValidator !== "function") {
      collector.add(
        KERNEL_REGISTRY_CODE.MISSING_EXPORT,
        "kernelValidation.validateKernelOperationContract",
        "Semantic operation validator is unavailable.",
      );

      return finalizeReport(collector);
    }

    const upstreamReport = upstreamValidator(operation, workspaceSnapshot);

    collector.merge(upstreamReport);

    return finalizeReport(collector, {
      operationId: operation.id,
      operationType: operation.type,

      registryId: readable.id,
      registryRevision: readable.revision,

      payloadValidated: payloadReport.valid,
      referenceRolesValidated: referenceReport.valid,

      registryRevisionVerified:
        expectedRegistryToken !== null && collector.valid,

      suppliedWorkspaceReferencesValidated:
        workspaceSnapshot !== null &&
        upstreamReport.valid &&
        upstreamReport.snapshotReferencesValidated === true,

      topologyExistenceVerified: false,
      exactGeometryVerified: false,
      executable: false,
      executionStatus: "blocked",
    });
  } catch {
    collector.add(
      KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,
      "operation",
      "Registry operation validation could not complete.",
    );

    return finalizeReport(collector);
  }
}

/* =========================================================
 * REGISTRATION PROPOSAL VALIDATION
 *
 * Offline immutable snapshot construction only.
 * No mutation of the active/default registry.
 * ======================================================= */

export function inspectKernelRegistrationEligibility(
  registration,
  snapshot = null,
) {
  const collector = createCollector();

  try {
    const readable = getReadableSnapshot(snapshot);

    collector.merge(validateKernelRegistration(registration));

    if (!collector.valid) {
      return finalizeReport(collector);
    }

    collector.require(
      !hasOwn(readable.indexes.byId, registration.id),
      KERNEL_REGISTRY_CODE.DUPLICATE_REGISTRATION,
      "registration.id",
      "Registration already exists.",
    );

    collector.require(
      readable.registrations.length <
        KERNEL_REGISTRY_LIMITS.maximumRegistrations,
      KERNEL_REGISTRY_CODE.RESOURCE_LIMIT_EXCEEDED,
      "registrations",
      "Registry capacity is exhausted.",
    );

    const typeCount =
      readable.indexes.byType[registration.registrationType].length;

    collector.require(
      typeCount <
        registrationTypeContracts[registration.registrationType].maximum,
      KERNEL_REGISTRY_CODE.RESOURCE_LIMIT_EXCEEDED,
      "registration.registrationType",
      "Registration type capacity is exhausted.",
    );

    collector.require(
      readable.revision < Number.MAX_SAFE_INTEGER,
      KERNEL_REGISTRY_CODE.INVALID_REVISION,
      "snapshot.revision",
      "Registry revision cannot be incremented safely.",
    );

    return finalizeReport(collector, {
      registrationId: registration.id,
      eligibleForSnapshotProposal: collector.valid,

      eligibleForRuntimeRegistration: false,
      registrationApplied: false,
    });
  } catch {
    collector.add(
      KERNEL_REGISTRY_CODE.INVALID_SNAPSHOT,
      "snapshot",
      "Registration eligibility could not be evaluated.",
    );

    return finalizeReport(collector);
  }
}

export function createKernelRegistrationProposal({
  registration,
  snapshot,
  expectedToken,
} = {}) {
  const collector = createCollector();

  try {
    if (!snapshot || !expectedToken) {
      collector.add(
        KERNEL_REGISTRY_CODE.INVALID_TOKEN,
        "expectedToken",
        "An explicit snapshot and revision token are required.",
      );

      return finalizeReport(collector, {
        proposedSnapshot: null,
      });
    }

    collector.merge(
      validateKernelRegistryRevisionToken(expectedToken, snapshot),
    );

    collector.merge(
      inspectKernelRegistrationEligibility(registration, snapshot),
    );

    if (!collector.valid) {
      return finalizeReport(collector, {
        proposedSnapshot: null,
      });
    }

    const proposedSnapshot = createKernelRegistrySnapshot({
      id: snapshot.id,
      revision: snapshot.revision + 1,

      registrations: [...snapshot.registrations, registration],
    });

    return finalizeReport(collector, {
      registryId: snapshot.id,
      expectedRevision: snapshot.revision,
      proposedRevision: proposedSnapshot.revision,
      registrationId: registration.id,
      proposedSnapshot,

      atomic: true,
      applied: false,
      committed: false,
      runtimeRegistrationEnabled: false,
    });
  } catch {
    collector.add(
      KERNEL_REGISTRY_CODE.INVALID_DESCRIPTOR,
      "registration",
      "Registration proposal could not be constructed.",
    );

    return finalizeReport(collector, {
      proposedSnapshot: null,
      applied: false,
      committed: false,
    });
  }
}

/* =========================================================
 * BLOCKED RUNTIME OPERATIONS
 * ======================================================= */

function createBlockedRegistryResult(operation) {
  return deepFreeze({
    version: KERNEL_REGISTRY_VERSION,
    phase: KERNEL_REGISTRY_PHASE,
    mode: KERNEL_REGISTRY_MODE,

    operation,
    valid: false,
    status: KERNEL_REGISTRY_STATUS.BLOCKED,

    code: KERNEL_REGISTRY_CODE.MUTATION_DISABLED,

    issueCount: 1,

    issues: [
      createKernelRegistryIssue(
        KERNEL_REGISTRY_CODE.MUTATION_DISABLED,
        operation,
        "Runtime registry mutation and execution are disabled.",
      ),
    ],

    executionEnabled: false,
    mutationEnabled: false,
    registryMutated: false,
    workspaceMutated: false,
    handlerRegistered: false,
    committed: false,
    persistenceEnabled: false,
  });
}

export function registerKernelHandler() {
  return createBlockedRegistryResult("register-handler");
}

export function registerKernelOperation() {
  return createBlockedRegistryResult("register-operation");
}

export function unregisterKernelOperation() {
  return createBlockedRegistryResult("unregister-operation");
}

export function replaceKernelRegistry() {
  return createBlockedRegistryResult("replace-registry");
}

export function clearKernelRegistry() {
  return createBlockedRegistryResult("clear-registry");
}

export function commitKernelRegistrationProposal() {
  return createBlockedRegistryResult("commit-registration-proposal");
}

export function executeRegisteredKernelOperation() {
  return createBlockedRegistryResult("execute-operation");
}

/* =========================================================
 * UPSTREAM DEPENDENCY DIAGNOSTICS
 * ======================================================= */

export function inspectKernelRegistryDependencies() {
  const dependencies = [
    {
      path: "../config/cadKernelConfig.js",
      namespace: kernelConfig,
      required: [],
    },

    {
      path: "../constants/cadKernelConstants.js",
      namespace: kernelConstants,
      required: [],
    },

    {
      path: "../utils/cadKernelUtils.js",
      namespace: kernelUtils,
      required: [],
    },

    {
      path: "./kernelTypes.js",
      namespace: kernelTypes,

      required: [
        "KERNEL_OPERATION_TYPE",
        "KERNEL_SOLID_TYPE",
        "KERNEL_FEATURE_TYPE",
        "KERNEL_GEOMETRY_TYPE",
        "KERNEL_TOPOLOGY_TYPE",
        "KERNEL_REFERENCE_TYPE",
        "KERNEL_TYPE_COORDINATES",
        "KERNEL_TYPE_RESTRICTIONS",
        "validateKernelSerializableData",
        "validateKernelOperationDescriptor",
        "validateKernelFeatureDescriptor",
        "validateKernelTopologyReference",
      ],
    },

    {
      path: "./kernelValidation.js",
      namespace: kernelValidation,

      required: [
        "KERNEL_OPERATION_PAYLOAD_CONTRACTS",
        "KERNEL_PRIMITIVE_PAYLOAD_CONTRACTS",
        "KERNEL_VALIDATION_COORDINATES",
        "KERNEL_VALIDATION_RESTRICTIONS",
        "validateKernelOperationPayload",
        "validateKernelPrimitivePayload",
        "validateKernelOperationReferences",
        "validateKernelOperationContract",
        "validateKernelGeometryContract",
      ],
    },
  ];

  return deepFreeze(
    dependencies.map((dependency) => {
      const exports = Object.keys(dependency.namespace).sort(
        compareIdentifiers,
      );

      const missingExports = dependency.required.filter(
        (name) => !hasOwn(dependency.namespace, name),
      );

      const invalidFunctionExports = dependency.required.filter(
        (name) =>
          name.startsWith("validate") &&
          typeof dependency.namespace[name] !== "function",
      );

      return {
        path: dependency.path,
        available: exports.length > 0,
        exportCount: exports.length,
        exports,
        missingExports,
        invalidFunctionExports,

        requiredExportsAvailable:
          missingExports.length === 0 && invalidFunctionExports.length === 0,

        semanticCompatibilityVerified: false,
        runtimeIntegrationVerified: false,
        status: "unverified",
      };
    }),
  );
}

/* =========================================================
 * IDENTIFIER COMPATIBILITY
 * ======================================================= */

export function inspectKernelRegistryIdentifiers() {
  const collector = createCollector();

  const groups = [
    ["operations", OPERATION],
    ["primitives", PRIMITIVE],
    ["features", FEATURE],
    ["geometryTypes", GEOMETRY],
    ["topologyTypes", TOPOLOGY],
    ["referenceTypes", REFERENCE],
  ];

  const summaries = [];

  groups.forEach(([name, enumeration]) => {
    const valid = isEnumObject(enumeration);

    collector.require(
      valid,
      KERNEL_REGISTRY_CODE.MISSING_EXPORT,
      name,
      "Upstream enumeration is missing or invalid.",
    );

    const values = valid ? Object.values(enumeration) : [];

    const unique = uniqueSorted(values);

    collector.require(
      unique.length === values.length,
      KERNEL_REGISTRY_CODE.DUPLICATE_IDENTIFIER,
      name,
      "Upstream enumeration contains duplicate values.",
    );

    summaries.push({
      name,
      count: values.length,
      uniqueCount: unique.length,
      identifiers: unique,
    });
  });

  const policyIds = operationPolicies.map((policy) => policy.id);

  collector.require(
    new Set(policyIds).size === policyIds.length,
    KERNEL_REGISTRY_CODE.DUPLICATE_IDENTIFIER,
    "operationPolicies",
    "Duplicate operation policy identifiers.",
  );

  collector.require(
    canonicalString(uniqueSorted(policyIds)) ===
      canonicalString(operationValues),
    KERNEL_REGISTRY_CODE.CONTRACT_MISMATCH,
    "operationPolicies",
    "Operation policies do not cover upstream identifiers.",
  );

  return finalizeReport(collector, {
    groups: summaries,
    operationPolicyCount: policyIds.length,
    sharedConstantsCompatibilityVerified: false,
  });
}

/* =========================================================
 * COORDINATE COMPATIBILITY
 * ======================================================= */

export function validateKernelRegistryCoordinates() {
  const collector = createCollector();

  const upstream = [
    {
      path: "kernelTypes.KERNEL_TYPE_COORDINATES",
      value: kernelTypes.KERNEL_TYPE_COORDINATES,
    },

    {
      path: "kernelValidation.KERNEL_VALIDATION_COORDINATES",

      value: kernelValidation.KERNEL_VALIDATION_COORDINATES,
    },
  ];

  upstream.forEach(({ path, value }) => {
    collector.require(
      isPlainObject(value),
      KERNEL_REGISTRY_CODE.MISSING_EXPORT,
      path,
      "Upstream coordinate contract is unavailable.",
    );

    Object.entries(KERNEL_REGISTRY_COORDINATES).forEach(([key, expected]) => {
      collector.require(
        value?.[key] === expected,
        KERNEL_REGISTRY_CODE.COORDINATE_MISMATCH,
        `${path}.${key}`,
        "Upstream coordinate value is incompatible.",
      );
    });
  });

  return finalizeReport(collector, {
    coordinates: KERNEL_REGISTRY_COORDINATES,
    configurationCoordinatesVerified: false,
  });
}

/* =========================================================
 * RESTRICTION COMPATIBILITY
 * ======================================================= */

export function inspectKernelRegistryRestrictions() {
  const collector = createCollector();

  collector.merge(
    validateKernelRegistryCapabilities(KERNEL_REGISTRY_RESTRICTIONS),
  );

  const upstream = [
    {
      path: "kernelTypes.KERNEL_TYPE_RESTRICTIONS",
      value: kernelTypes.KERNEL_TYPE_RESTRICTIONS,
    },

    {
      path: "kernelValidation.KERNEL_VALIDATION_RESTRICTIONS",

      value: kernelValidation.KERNEL_VALIDATION_RESTRICTIONS,
    },
  ];

  upstream.forEach(({ path, value }) => {
    if (!isPlainObject(value) || Object.keys(value).length === 0) {
      collector.add(
        KERNEL_REGISTRY_CODE.MISSING_EXPORT,
        path,
        "Upstream restriction contract is unavailable.",
      );

      return;
    }

    Object.entries(value).forEach(([key, enabled]) => {
      collector.require(
        enabled === false,
        KERNEL_REGISTRY_CODE.UNSUPPORTED_CAPABILITY,
        `${path}.${key}`,
        "Upstream restricted capability is not disabled.",
      );
    });
  });

  return finalizeReport(collector, {
    restrictions: KERNEL_REGISTRY_RESTRICTIONS,
    applicationWideRestrictionsVerified: false,
  });
}

/* =========================================================
 * RESOURCE LIMIT COMPATIBILITY
 * ======================================================= */

export function inspectKernelRegistryResourceLimits() {
  const collector = createCollector();

  Object.entries(KERNEL_REGISTRY_LIMITS).forEach(([key, value]) => {
    collector.require(
      Number.isSafeInteger(value) && value > 0,
      KERNEL_REGISTRY_CODE.RESOURCE_LIMIT_EXCEEDED,
      `limits.${key}`,
      "Invalid registry resource limit.",
    );
  });

  const combinedLimit =
    KERNEL_REGISTRY_LIMITS.maximumOperations +
    KERNEL_REGISTRY_LIMITS.maximumPrimitives +
    KERNEL_REGISTRY_LIMITS.maximumFeatures +
    KERNEL_REGISTRY_LIMITS.maximumGeometryTypes +
    KERNEL_REGISTRY_LIMITS.maximumTopologyTypes;

  collector.require(
    combinedLimit <= KERNEL_REGISTRY_LIMITS.maximumRegistrations,
    KERNEL_REGISTRY_CODE.RESOURCE_LIMIT_EXCEEDED,
    "limits.maximumRegistrations",
    "Combined registration limits exceed registry capacity.",
  );

  const upstreamBytes = kernelTypes.KERNEL_TYPE_LIMITS?.maximumDescriptorBytes;

  collector.require(
    Number.isSafeInteger(upstreamBytes) && upstreamBytes > 0,
    KERNEL_REGISTRY_CODE.MISSING_EXPORT,
    "kernelTypes.KERNEL_TYPE_LIMITS.maximumDescriptorBytes",
    "Upstream descriptor byte limit is unavailable.",
  );

  return finalizeReport(collector, {
    limits: KERNEL_REGISTRY_LIMITS,
    combinedLimit,

    upstreamMaximumDescriptorBytes: Number.isSafeInteger(upstreamBytes)
      ? upstreamBytes
      : null,

    effectiveDescriptorByteLimit:
      Number.isSafeInteger(upstreamBytes) && upstreamBytes > 0
        ? Math.min(upstreamBytes, KERNEL_REGISTRY_LIMITS.maximumDescriptorBytes)
        : null,

    nativeMemoryUsageVerified: false,
    configurationLimitsReconciled: false,
  });
}

/* =========================================================
 * INTEGRATION COMPATIBILITY
 * ======================================================= */

export function validateKernelRegistryCompatibility(snapshot = null) {
  const collector = createCollector();

  const dependencies = inspectKernelRegistryDependencies();

  dependencies.forEach((dependency) => {
    collector.require(
      dependency.available && dependency.requiredExportsAvailable,
      KERNEL_REGISTRY_CODE.MISSING_EXPORT,
      dependency.path,
      "Required registry dependency is unavailable.",
    );
  });

  const identifiers = inspectKernelRegistryIdentifiers();

  const coordinates = validateKernelRegistryCoordinates();

  const restrictions = inspectKernelRegistryRestrictions();

  const resources = inspectKernelRegistryResourceLimits();

  collector.merge(identifiers);
  collector.merge(coordinates);
  collector.merge(restrictions);
  collector.merge(resources);

  let coverage = null;

  try {
    coverage = inspectKernelRegistryCoverage(getReadableSnapshot(snapshot));

    collector.merge(coverage);
  } catch (error) {
    collector.merge(
      error?.report ?? {
        valid: false,
        issues: [],
      },
      "registry",
    );
  }

  const structuralChecksPassed = collector.valid;

  collector.add(
    KERNEL_REGISTRY_CODE.INTEGRATION_UNVERIFIED,
    "upstreamContracts",
    "Repository-level configuration, constants, utility and runtime compatibility remain unverified.",
  );

  return finalizeReport(collector, {
    dependencies,
    identifiers,
    coordinates,
    restrictions,
    resources,
    coverage,

    structuralChecksPassed,
    integrationStatus: "unverified",
    semanticCompatibilityVerified: false,
    runtimeIntegrationVerified: false,
  });
}

/* =========================================================
 * TECHNICAL ACCEPTANCE GATES
 * ======================================================= */

export function inspectKernelRegistryAcceptance() {
  return deepFreeze({
    phase: KERNEL_REGISTRY_PHASE,
    mode: KERNEL_REGISTRY_MODE,

    phaseThreeDeferredSteps: 5,

    phaseFourTechnicalAcceptanceGranted: false,
    phaseFourExactGeometryGateSatisfied: false,

    phaseFiveTechnicalAcceptanceGranted: false,
    phaseFiveSourceAuditCompleted: false,
    phaseFiveWorkspaceIntegrationVerified: false,

    phaseSixContractDevelopmentAuthorized: true,
    phaseSixExecutionAuthorized: false,

    upstreamContractsVerified: false,
    registryRuntimeVerified: false,
    browserRuntimeVerified: false,
    exactGeometryVerified: false,
    manufacturingVerified: false,

    technicalAcceptanceGranted: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * SELF-CHECKS
 *
 * In-memory contract fixtures only.
 * No additional test files or dependencies.
 * ======================================================= */

export function runKernelRegistrySelfChecks() {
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

  const defaultSnapshot = () => getDefaultKernelRegistrySnapshot();

  const extrudeRegistration = () =>
    createKernelOperationRegistration(OPERATION.EXTRUDE);

  const emptySnapshot = () =>
    createKernelRegistrySnapshot({
      id: "registry-fixture",
      revision: 0,
      registrations: [],
    });

  const extrusionPayload = {
    distance: 10,
    direction: { x: 0, y: 1, z: 0 },
    solid: true,
  };

  check(
    "KR-001",
    "Coordinate compatibility",
    () => validateKernelRegistryCoordinates().valid,
  );

  check(
    "KR-002",
    "Identifier compatibility",
    () => inspectKernelRegistryIdentifiers().valid,
  );

  check(
    "KR-003",
    "Resource limit compatibility",
    () => inspectKernelRegistryResourceLimits().valid,
  );

  check(
    "KR-004",
    "Restriction compatibility",
    () => inspectKernelRegistryRestrictions().valid,
  );

  check(
    "KR-005",
    "Create default registry",
    () => validateKernelRegistrySnapshot(defaultSnapshot()).valid,
  );

  check(
    "KR-006",
    "Complete registration coverage",
    () => inspectKernelRegistryCoverage(defaultSnapshot()).complete,
  );

  check(
    "KR-007",
    "All 15 operations registered",
    () => getRegisteredKernelOperations().length === 15,
  );

  check(
    "KR-008",
    "All five primitives registered",
    () => getRegisteredKernelPrimitives().length === 5,
  );

  check(
    "KR-009",
    "Feature coverage",
    () =>
      getRegisteredKernelFeatures().length === featureValues.length &&
      featureValues.length > 0,
  );

  check(
    "KR-010",
    "Geometry type coverage",
    () =>
      getRegisteredKernelGeometryTypes().length === geometryValues.length &&
      geometryValues.length > 0,
  );

  check(
    "KR-011",
    "Topology type coverage",
    () =>
      getRegisteredKernelTopologyTypes().length === topologyValues.length &&
      topologyValues.length > 0,
  );

  check(
    "KR-012",
    "Canonical registration identifier",
    () =>
      createKernelRegistrationIdentifier(
        KERNEL_REGISTRATION_TYPE.OPERATION,
        OPERATION.EXTRUDE,
      ) === `operation:${OPERATION.EXTRUDE}`,
  );

  check(
    "KR-013",
    "Reject invalid identifiers",
    () => createKernelRegistrationIdentifier("operation", "__proto__") === null,
  );

  check(
    "KR-014",
    "Reject unknown operation",
    () =>
      !tryCreateKernelRegistration(
        KERNEL_REGISTRATION_TYPE.OPERATION,
        "unknown-operation",
      ).ok,
  );

  check(
    "KR-015",
    "Operation lookup",
    () =>
      getKernelOperationRegistration(OPERATION.EXTRUDE)?.typeId ===
      OPERATION.EXTRUDE,
  );

  check(
    "KR-016",
    "Primitive lookup",
    () =>
      getKernelPrimitiveRegistration(PRIMITIVE.BOX)?.typeId === PRIMITIVE.BOX,
  );

  check(
    "KR-017",
    "Unknown lookup returns null",
    () => getKernelOperationRegistration("unknown-operation") === null,
  );

  check(
    "KR-018",
    "Boolean category indexing",
    () =>
      getKernelOperationsByCategory(KERNEL_REGISTRY_CATEGORY.BOOLEAN).length ===
      3,
  );

  check(
    "KR-019",
    "Capability filtering",
    () =>
      getKernelRegistrationsByCapability(KERNEL_REGISTRY_CAPABILITY.BOOLEAN)
        .length === 3,
  );

  check(
    "KR-020",
    "Enabled operation list is empty",
    () => getEnabledKernelOperations().length === 0,
  );

  check(
    "KR-021",
    "Execution filter returns no operations",
    () =>
      filterKernelRegistrations({
        executionEnabled: true,
      }).length === 0,
  );

  check(
    "KR-022",
    "Combined registration filters",
    () =>
      filterKernelRegistrations({
        registrationType: KERNEL_REGISTRATION_TYPE.OPERATION,

        category: KERNEL_REGISTRY_CATEGORY.BOOLEAN,

        executionEnabled: false,
      }).length === 3,
  );

  check("KR-023", "Reject unsupported filters", () => {
    try {
      filterKernelRegistrations({
        handler: true,
      });

      return false;
    } catch {
      return true;
    }
  });

  check("KR-024", "Reject duplicate registration", () => {
    const registration = extrudeRegistration();

    return !validateKernelRegistrationCollection([registration, registration])
      .valid;
  });

  check(
    "KR-025",
    "Reject executable handler field",
    () =>
      !validateKernelRegistration({
        ...extrudeRegistration(),
        handler: () => null,
      }).valid,
  );

  check(
    "KR-026",
    "Reject native object field",
    () =>
      !validateKernelRegistration({
        ...extrudeRegistration(),
        nativeHandle: new Date(),
      }).valid,
  );

  check(
    "KR-027",
    "Reject execution activation",
    () =>
      !validateKernelRegistration({
        ...extrudeRegistration(),
        executionEnabled: true,
      }).valid,
  );

  check(
    "KR-028",
    "Reject handler registration activation",
    () =>
      !validateKernelRegistration({
        ...extrudeRegistration(),
        handlerRegistered: true,
      }).valid,
  );

  check(
    "KR-029",
    "Reject unknown validator reference",
    () =>
      !validateKernelRegistration({
        ...extrudeRegistration(),
        validatorRef: "unknown.validator",
      }).valid,
  );

  check(
    "KR-030",
    "Known validator availability",
    () =>
      inspectKernelRegistryValidator(KERNEL_REGISTRY_VALIDATOR.OPERATION)
        .available,
  );

  check(
    "KR-031",
    "Reject payload contract mismatch",
    () =>
      !validateKernelRegistration({
        ...extrudeRegistration(),
        payloadFields: ["distance"],
      }).valid,
  );

  check(
    "KR-032",
    "Reject reference role mismatch",
    () =>
      !validateKernelRegistration({
        ...extrudeRegistration(),
        referenceRoles: [],
      }).valid,
  );

  check(
    "KR-033",
    "Reject invalid role cardinality",
    () =>
      !validateKernelRegistryReferenceRole({
        role: KERNEL_REFERENCE_ROLE.PROFILE,
        allowedTypes: [REFERENCE.SKETCH],
        minimumCount: 2,
        maximumCount: 1,
        order: "fixed",
        topologyType: null,
      }).valid,
  );

  check(
    "KR-034",
    "Valid extrusion payload",
    () =>
      validateKernelRegistryOperationPayload(
        OPERATION.EXTRUDE,
        extrusionPayload,
      ).valid,
  );

  check(
    "KR-035",
    "Reject incomplete extrusion payload",
    () =>
      !validateKernelRegistryOperationPayload(OPERATION.EXTRUDE, {
        distance: 10,
      }).valid,
  );

  check(
    "KR-036",
    "Reject invalid extrusion direction",
    () =>
      !validateKernelRegistryOperationPayload(OPERATION.EXTRUDE, {
        ...extrusionPayload,
        direction: { x: 0, y: 0, z: 0 },
      }).valid,
  );

  check(
    "KR-037",
    "Valid primitive payload",
    () =>
      validateKernelRegistryOperationPayload(OPERATION.CREATE_PRIMITIVE, {
        primitiveType: PRIMITIVE.BOX,
        origin: { x: 0, y: 0, z: 0 },
        width: 10,
        height: 10,
        depth: 10,
      }).valid,
  );

  check(
    "KR-038",
    "Reject unsupported primitive payload",
    () =>
      !validateKernelRegistryOperationPayload(OPERATION.CREATE_PRIMITIVE, {
        primitiveType: "unknown",
      }).valid,
  );

  check("KR-039", "Immutable registry snapshot", () =>
    isDeepFrozen(defaultSnapshot()),
  );

  check("KR-040", "Immutable registration lookup", () =>
    isDeepFrozen(getKernelOperationRegistration(OPERATION.EXTRUDE)),
  );

  check("KR-041", "Deterministic registry ordering", () => {
    const original = defaultSnapshot();

    const reversed = createKernelRegistrySnapshot({
      id: original.id,
      revision: original.revision,

      registrations: [...original.registrations].reverse(),
    });

    return canonicalString(original) === canonicalString(reversed);
  });

  check(
    "KR-042",
    "Reject tampered indexes",
    () =>
      !validateKernelRegistrySnapshot({
        ...defaultSnapshot(),
        indexes: {},
      }).valid,
  );

  check(
    "KR-043",
    "Reject tampered statistics",
    () =>
      !validateKernelRegistrySnapshot({
        ...defaultSnapshot(),
        statistics: {
          ...defaultSnapshot().statistics,
          executableHandlerCount: 1,
        },
      }).valid,
  );

  check(
    "KR-044",
    "Validate registry revision",
    () => validateKernelRegistryRevision(defaultSnapshot(), 0).valid,
  );

  check(
    "KR-045",
    "Reject stale registry revision",
    () => !validateKernelRegistryRevision(defaultSnapshot(), 1).valid,
  );

  check("KR-046", "Validate registry revision token", () => {
    const snapshot = defaultSnapshot();

    return validateKernelRegistryRevisionToken(
      createKernelRegistryRevisionToken(snapshot),
      snapshot,
    ).valid;
  });

  check("KR-047", "Reject stale revision token", () => {
    const snapshot = defaultSnapshot();

    const token = createKernelRegistryRevisionToken(snapshot);

    return !validateKernelRegistryRevisionToken(
      {
        ...token,
        revision: token.revision + 1,
      },
      snapshot,
    ).valid;
  });

  check("KR-048", "Reject changed registry content", () => {
    const snapshot = defaultSnapshot();

    const token = createKernelRegistryRevisionToken(snapshot);

    return !validateKernelRegistryRevisionToken(
      {
        ...token,
        contentSignature: "modified",
      },
      snapshot,
    ).valid;
  });

  check("KR-049", "Reject circular registration data", () => {
    const value = {};

    value.self = value;

    return !validateKernelRegistryData(value).valid;
  });

  check(
    "KR-050",
    "Reject non-serializable functions",
    () =>
      !validateKernelRegistryData({
        handler: () => null,
      }).valid,
  );

  check(
    "KR-051",
    "Reject oversized registration data",
    () =>
      !validateKernelRegistryData({
        value: "x".repeat(40000),
      }).valid,
  );

  check(
    "KR-052",
    "Reject unauthorized capability activation",
    () =>
      !validateKernelRegistryCapabilities({
        ...KERNEL_REGISTRY_RESTRICTIONS,
        kernelExecution: true,
      }).valid,
  );

  check(
    "KR-053",
    "Validate disabled capability map",
    () =>
      validateKernelRegistryCapabilities(KERNEL_REGISTRY_RESTRICTIONS).valid,
  );

  check("KR-054", "Create immutable registration proposal", () => {
    const snapshot = emptySnapshot();

    const proposal = createKernelRegistrationProposal({
      registration: extrudeRegistration(),
      snapshot,

      expectedToken: createKernelRegistryRevisionToken(snapshot),
    });

    return (
      proposal.valid &&
      proposal.applied === false &&
      proposal.proposedRevision === 1 &&
      proposal.proposedSnapshot?.registrations.length === 1 &&
      snapshot.registrations.length === 0
    );
  });

  check("KR-055", "Reject duplicate registration proposal", () => {
    const snapshot = defaultSnapshot();

    return !createKernelRegistrationProposal({
      registration: extrudeRegistration(),
      snapshot,

      expectedToken: createKernelRegistryRevisionToken(snapshot),
    }).valid;
  });

  check(
    "KR-056",
    "Reject proposal without revision token",
    () =>
      !createKernelRegistrationProposal({
        registration: extrudeRegistration(),
        snapshot: emptySnapshot(),
      }).valid,
  );

  check(
    "KR-057",
    "Block executable handler registration",
    () => registerKernelHandler().status === "blocked",
  );

  check(
    "KR-058",
    "Block runtime operation registration",
    () => registerKernelOperation().status === "blocked",
  );

  check(
    "KR-059",
    "Block operation removal",
    () => unregisterKernelOperation().status === "blocked",
  );

  check(
    "KR-060",
    "Block registry replacement",
    () => replaceKernelRegistry().status === "blocked",
  );

  check(
    "KR-061",
    "Block registry clearing",
    () => clearKernelRegistry().status === "blocked",
  );

  check(
    "KR-062",
    "Block registration proposal commit",
    () => commitKernelRegistrationProposal().status === "blocked",
  );

  check(
    "KR-063",
    "Block registered operation execution",
    () => executeRegisteredKernelOperation().status === "blocked",
  );

  check("KR-064", "Default snapshot remains unchanged", () => {
    const before = defaultSnapshot();

    registerKernelOperation();
    clearKernelRegistry();

    return before === defaultSnapshot();
  });

  check(
    "KR-065",
    "No executable handlers registered",
    () => getKernelRegistryStatistics().executableHandlerCount === 0,
  );

  check(
    "KR-066",
    "No native handles registered",
    () => getKernelRegistryStatistics().nativeHandleCount === 0,
  );

  check(
    "KR-067",
    "Integration remains unverified",
    () => !validateKernelRegistryCompatibility().valid,
  );

  check(
    "KR-068",
    "Technical acceptance remains pending",
    () => !inspectKernelRegistryAcceptance().technicalAcceptanceGranted,
  );

  check(
    "KR-069",
    "Preserve five deferred Phase 3 steps",
    () => inspectKernelRegistryAcceptance().phaseThreeDeferredSteps === 5,
  );

  check("KR-070", "Preserve Phase 4 and Phase 5 blockers", () => {
    const acceptance = inspectKernelRegistryAcceptance();

    return (
      acceptance.phaseFourTechnicalAcceptanceGranted === false &&
      acceptance.phaseFiveTechnicalAcceptanceGranted === false
    );
  });

  const passed = checks.filter((result) => result.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: KERNEL_REGISTRY_VERSION,
    phase: KERNEL_REGISTRY_PHASE,
    mode: KERNEL_REGISTRY_MODE,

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
    registryMutated: false,
    workspaceMutated: false,
    geometryGenerated: false,
    integrationVerified: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * CENTRALIZED DIAGNOSTIC REPORT
 * ======================================================= */

export function createKernelRegistryDiagnostics({
  snapshot = null,
  includeSelfChecks = false,
} = {}) {
  let statistics = null;
  let snapshotError = null;

  try {
    statistics = getKernelRegistryStatistics(snapshot);
  } catch (error) {
    snapshotError =
      error instanceof Error
        ? error.message
        : "Registry snapshot is unavailable.";
  }

  return deepFreeze({
    version: KERNEL_REGISTRY_VERSION,
    phase: KERNEL_REGISTRY_PHASE,

    contractVersion: KERNEL_REGISTRY_CONTRACT_VERSION,

    mode: KERNEL_REGISTRY_MODE,
    status: "contract-only-unverified",

    coordinates: KERNEL_REGISTRY_COORDINATES,
    limits: KERNEL_REGISTRY_LIMITS,
    restrictions: KERNEL_REGISTRY_RESTRICTIONS,

    statistics,
    snapshotError,

    compatibility: validateKernelRegistryCompatibility(snapshot),

    selfChecks: includeSelfChecks ? runKernelRegistrySelfChecks() : null,

    acceptance: inspectKernelRegistryAcceptance(),

    executionEnabled: false,
    mutationEnabled: false,
    handlerRegistered: false,
    kernelInitialized: false,
    geometryGenerated: false,
    nativeHandlesAllocated: false,
    workspaceMutated: false,
    persistenceEnabled: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * DIAGNOSTIC ACCESSORS
 * ======================================================= */

export function getKernelRegistryFailedChecks(report) {
  const checks = Array.isArray(report?.checks)
    ? report.checks
    : report?.selfChecks?.checks;

  if (!Array.isArray(checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(checks.filter((result) => result.passed === false));
}

export function getKernelRegistryIssuesByCode(report, code) {
  if (!Array.isArray(report?.issues)) {
    return Object.freeze([]);
  }

  return immutableCopy(report.issues.filter((issue) => issue.code === code));
}

export function serializeKernelRegistryReport(report) {
  assertKernelRegistryValidation(
    validateKernelRegistryData(report, {
      maximumBytes: KERNEL_REGISTRY_LIMITS.maximumSnapshotBytes,
    }),
    "Registry report is not serializable.",
  );

  return JSON.stringify(report, null, 2);
}

export function printKernelRegistryReport(report) {
  return serializeKernelRegistryReport(report);
}

/* =========================================================
 * EXECUTION STATUS
 * ======================================================= */

export function isKernelRegistryExecutionEnabled() {
  return false;
}

export function isKernelRegistryMutationEnabled() {
  return false;
}

export function isKernelRegistryPersistenceEnabled() {
  return false;
}

export function isKernelRegistryAcceptanceGranted() {
  return false;
}

export function getKernelRegistryExecutionStatus() {
  return deepFreeze({
    version: KERNEL_REGISTRY_VERSION,
    phase: KERNEL_REGISTRY_PHASE,
    mode: KERNEL_REGISTRY_MODE,

    executionEnabled: false,
    mutationEnabled: false,
    handlerRegistrationEnabled: false,
    kernelInitialized: false,
    workerExecutionEnabled: false,
    geometryGenerated: false,
    nativeHandlesAllocated: false,
    workspaceMutated: false,
    persistenceEnabled: false,
    technicalAcceptanceGranted: false,

    restrictions: KERNEL_REGISTRY_RESTRICTIONS,
  });
}

/* =========================================================
 * READ-ONLY REGISTRY FACADE
 * ======================================================= */

export const kernelRegistry = Object.freeze({
  version: KERNEL_REGISTRY_VERSION,
  phase: KERNEL_REGISTRY_PHASE,
  mode: KERNEL_REGISTRY_MODE,

  coordinates: KERNEL_REGISTRY_COORDINATES,
  limits: KERNEL_REGISTRY_LIMITS,
  restrictions: KERNEL_REGISTRY_RESTRICTIONS,

  getSnapshot: getDefaultKernelRegistrySnapshot,

  createSnapshot: createKernelRegistrySnapshot,

  tryCreateSnapshot: tryCreateKernelRegistrySnapshot,

  validateSnapshot: validateKernelRegistrySnapshot,

  createRegistration: createKernelRegistration,

  tryCreateRegistration: tryCreateKernelRegistration,

  validateRegistration: validateKernelRegistration,

  validateRegistrationCollection: validateKernelRegistrationCollection,

  getRegistration: getKernelRegistration,

  getRegistrationByType: getKernelRegistrationByType,

  hasRegistration: hasKernelRegistration,

  getRegistrations: getKernelRegistrations,

  getOperation: getKernelOperationRegistration,

  getPrimitive: getKernelPrimitiveRegistration,

  getFeature: getKernelFeatureRegistration,

  getGeometryType: getKernelGeometryRegistration,

  getTopologyType: getKernelTopologyRegistration,

  getOperations: getRegisteredKernelOperations,

  getPrimitives: getRegisteredKernelPrimitives,

  getFeatures: getRegisteredKernelFeatures,

  getGeometryTypes: getRegisteredKernelGeometryTypes,

  getTopologyTypes: getRegisteredKernelTopologyTypes,

  getByType: getKernelRegistrationsByType,

  getByCategory: getKernelRegistrationsByCategory,

  getByCapability: getKernelRegistrationsByCapability,

  getOperationsByCategory: getKernelOperationsByCategory,

  getEnabledOperations: getEnabledKernelOperations,

  getDisabledOperations: getDisabledKernelOperations,

  getPlannedOperations: getPlannedKernelOperations,

  filter: filterKernelRegistrations,

  getStatistics: getKernelRegistryStatistics,

  inspectValidator: inspectKernelRegistryValidator,

  validateCapabilities: validateKernelRegistryCapabilities,

  validateOperation: validateKernelRegistryOperation,

  validateOperationPayload: validateKernelRegistryOperationPayload,

  validateOperationReferences: validateKernelRegistryOperationReferences,

  createRevisionToken: createKernelRegistryRevisionToken,

  validateRevisionToken: validateKernelRegistryRevisionToken,

  validateRevision: validateKernelRegistryRevision,

  inspectRegistrationEligibility: inspectKernelRegistrationEligibility,

  createRegistrationProposal: createKernelRegistrationProposal,

  inspectCoverage: inspectKernelRegistryCoverage,

  inspectDependencies: inspectKernelRegistryDependencies,

  inspectIdentifiers: inspectKernelRegistryIdentifiers,

  validateCoordinates: validateKernelRegistryCoordinates,

  inspectRestrictions: inspectKernelRegistryRestrictions,

  inspectResourceLimits: inspectKernelRegistryResourceLimits,

  validateCompatibility: validateKernelRegistryCompatibility,

  inspectAcceptance: inspectKernelRegistryAcceptance,

  createDiagnostics: createKernelRegistryDiagnostics,

  runSelfChecks: runKernelRegistrySelfChecks,

  getFailedChecks: getKernelRegistryFailedChecks,

  getIssuesByCode: getKernelRegistryIssuesByCode,

  serializeReport: serializeKernelRegistryReport,

  isExecutionEnabled: isKernelRegistryExecutionEnabled,

  isMutationEnabled: isKernelRegistryMutationEnabled,

  isPersistenceEnabled: isKernelRegistryPersistenceEnabled,

  isAcceptanceGranted: isKernelRegistryAcceptanceGranted,

  getExecutionStatus: getKernelRegistryExecutionStatus,
});

export const kernelRegistryService = kernelRegistry;

export default kernelRegistry;

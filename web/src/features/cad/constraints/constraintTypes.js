import {
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../config/basicToolsConfig.js";

import { BASIC_CONSTRAINT_TYPE as CONSTRAINT_TYPE } from "../constants/basicToolsConstants.js";

import {
  validateBasicSerializablePayload as validateSerializablePayload,
  validateBasicResourceBudget as validateResourceBudget,
} from "../utils/basicToolsUtils.js";

import {
  validateSketchEntity,
  validateSketchReference,
  validateSketchEntityReference,
  validateSketchConstructionPlane,
  createSketchReference,
  isSketchIdentifier,
} from "../sketch/sketchTypes.js";

import * as sketchUtilsModule from "../sketch/sketchUtils.js";
import * as snapConfigModule from "../snapping/snapConfig.js";
import * as snapUtilsModule from "../snapping/snapUtils.js";

import { getSnapEngineExecutionStatus } from "../snapping/snapEngine.js";

// ============================================================
// 1. METADATA AND EXECUTION POLICY
// ============================================================

export const CONSTRAINT_TYPES_VERSION = "1.0.0";

export const CONSTRAINT_TYPES_PHASE = "5.5.4";

export const CONSTRAINT_CONTRACT_VERSION = 1;

export const CONSTRAINT_MODE = "descriptor-only";

export const CONSTRAINT_SOLVER_ENABLED = false;

export const CONSTRAINT_EXECUTION_ENABLED = false;

export const CONSTRAINT_APPLICATION_ENABLED = false;

export const CONSTRAINT_PERSISTENCE_ENABLED = false;

export { CONSTRAINT_TYPE };

const config = BASIC_TOOLS_DEFAULT_CONFIG;

const TWO_PI = Math.PI * 2;

// ============================================================
// 2. CONSTRAINT CONSTANTS
// ============================================================

export const CONSTRAINT_CATEGORY = Object.freeze({
  GEOMETRIC: "geometric",
  DIMENSIONAL: "dimensional",
  POSITIONAL: "positional",
});

export const CONSTRAINT_STATUS = Object.freeze({
  DEFINED: "defined",
  INVALID: "invalid",
  BLOCKED: "blocked",
  ARCHIVED: "archived",
});

export const CONSTRAINT_SOLVER_STATUS = Object.freeze({
  DISABLED: "disabled",
  UNSOLVED: "unsolved",
  UNVERIFIED: "unverified",
});

export const CONSTRAINT_REFERENCE_TYPE = Object.freeze({
  ENTITY: "entity",
  POINT: "point",
});

export const CONSTRAINT_DIMENSION_TYPE = Object.freeze({
  LENGTH: "length",
  ANGLE: "angle",
  RADIUS: "radius",
  POSITION: "position",
});

export const CONSTRAINT_COORDINATE_SPACE = Object.freeze({
  CONSTRUCTION_PLANE: "construction-plane",
});

export const CONSTRAINT_TANGENCY_MODE = Object.freeze({
  UNSPECIFIED: "unspecified",
  EXTERNAL: "external",
  INTERNAL: "internal",
});

export const CONSTRAINT_TYPES = Object.freeze([
  CONSTRAINT_TYPE.COINCIDENT,
  CONSTRAINT_TYPE.HORIZONTAL,
  CONSTRAINT_TYPE.VERTICAL,
  CONSTRAINT_TYPE.PARALLEL,
  CONSTRAINT_TYPE.PERPENDICULAR,
  CONSTRAINT_TYPE.EQUAL,
  CONSTRAINT_TYPE.DISTANCE,
  CONSTRAINT_TYPE.ANGLE,
  CONSTRAINT_TYPE.RADIUS,
  CONSTRAINT_TYPE.FIXED,
  CONSTRAINT_TYPE.TANGENT,
]);

export const CONSTRAINT_COORDINATES = Object.freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
  coordinateSpace: "construction-plane",
  dimensions: 2,
});

// ============================================================
// 3. RESOURCE AND NUMERICAL LIMITS
// ============================================================

export const CONSTRAINT_LIMITS = Object.freeze({
  maximumConstraints: config.constraints.maximumConstraints,

  maximumConstraintsPerEntity: config.constraints.maximumConstraintsPerEntity,

  maximumEntities: config.sketch.maximumEntitiesPerSketch,

  maximumReferencesPerConstraint: 2,

  maximumIdentifierLength: 128,

  maximumNameLength: 128,

  maximumDescriptionLength: 2048,

  maximumCoordinateMagnitude: config.numeric.maximumCoordinateMagnitude,

  minimumDistance: config.numeric.minimumLength,

  maximumDistance: config.numeric.maximumLength,

  minimumRadius: config.numeric.minimumRadius,

  maximumRadius: config.numeric.maximumRadius,

  minimumAngle: 0,

  maximumAngle: TWO_PI,

  linearTolerance: config.tolerances.linear,

  angularTolerance: config.tolerances.angular,

  maximumDescriptorBytes: 32768,

  maximumCollectionBytes: config.commands.maximumPayloadBytes,

  maximumIssues: 250,
});

const LIMITS = CONSTRAINT_LIMITS;

// ============================================================
// 4. VALIDATION CODES
// ============================================================

export const CONSTRAINT_VALIDATION_CODE = Object.freeze({
  OK: "ok",

  INVALID_TYPE: "invalid-type",

  INVALID_IDENTIFIER: "invalid-identifier",

  INVALID_DESCRIPTOR: "invalid-descriptor",

  INVALID_REFERENCE: "invalid-reference",

  INVALID_PARAMETERS: "invalid-parameters",

  INVALID_DIMENSION: "invalid-dimension",

  INVALID_COORDINATE: "invalid-coordinate",

  INVALID_REVISION: "invalid-revision",

  INVALID_METADATA: "invalid-metadata",

  INVALID_SNAPSHOT: "invalid-snapshot",

  INVALID_STATUS: "invalid-status",

  DUPLICATE_IDENTIFIER: "duplicate-identifier",

  DUPLICATE_REFERENCE: "duplicate-reference",

  DUPLICATE_CONSTRAINT: "duplicate-constraint",

  CONFLICTING_DIMENSION: "conflicting-dimension",

  MISSING_ENTITY: "missing-entity",

  UNSUPPORTED_ENTITY: "unsupported-entity",

  UNSUPPORTED_COMBINATION: "unsupported-combination",

  UNSUPPORTED_CONSTRAINT: "unsupported-constraint",

  STALE_REVISION: "stale-revision",

  SKETCH_MISMATCH: "sketch-mismatch",

  PLANE_MISMATCH: "plane-mismatch",

  LOCKED_ENTITY: "locked-entity",

  HIDDEN_ENTITY: "hidden-entity",

  NON_SERIALIZABLE: "non-serializable",

  RESOURCE_LIMIT: "resource-limit",

  EXECUTION_DISABLED: "execution-disabled",

  SOLVER_DISABLED: "solver-disabled",

  INTEGRATION_UNVERIFIED: "integration-unverified",
});

const CODE = CONSTRAINT_VALIDATION_CODE;

// ============================================================
// 5. CONSTRAINT DEFINITIONS
// ============================================================

function definition(
  type,
  category,
  referenceType,
  referenceCount,
  parameterKeys,
  options = {},
) {
  return Object.freeze({
    type,
    category,
    referenceType,
    referenceCount,

    parameterKeys: Object.freeze([...parameterKeys]),

    symmetricReferences: options.symmetricReferences === true,

    dimensional: category === CONSTRAINT_CATEGORY.DIMENSIONAL,

    descriptorSupported: true,
    solverSupported: false,
    executionEnabled: false,
    applicationEnabled: false,
  });
}

export const CONSTRAINT_DEFINITIONS = Object.freeze({
  [CONSTRAINT_TYPE.COINCIDENT]: definition(
    CONSTRAINT_TYPE.COINCIDENT,
    CONSTRAINT_CATEGORY.GEOMETRIC,
    CONSTRAINT_REFERENCE_TYPE.POINT,
    2,
    [],
    { symmetricReferences: true },
  ),

  [CONSTRAINT_TYPE.HORIZONTAL]: definition(
    CONSTRAINT_TYPE.HORIZONTAL,
    CONSTRAINT_CATEGORY.GEOMETRIC,
    CONSTRAINT_REFERENCE_TYPE.ENTITY,
    1,
    [],
  ),

  [CONSTRAINT_TYPE.VERTICAL]: definition(
    CONSTRAINT_TYPE.VERTICAL,
    CONSTRAINT_CATEGORY.GEOMETRIC,
    CONSTRAINT_REFERENCE_TYPE.ENTITY,
    1,
    [],
  ),

  [CONSTRAINT_TYPE.PARALLEL]: definition(
    CONSTRAINT_TYPE.PARALLEL,
    CONSTRAINT_CATEGORY.GEOMETRIC,
    CONSTRAINT_REFERENCE_TYPE.ENTITY,
    2,
    [],
    { symmetricReferences: true },
  ),

  [CONSTRAINT_TYPE.PERPENDICULAR]: definition(
    CONSTRAINT_TYPE.PERPENDICULAR,
    CONSTRAINT_CATEGORY.GEOMETRIC,
    CONSTRAINT_REFERENCE_TYPE.ENTITY,
    2,
    [],
    { symmetricReferences: true },
  ),

  [CONSTRAINT_TYPE.EQUAL]: definition(
    CONSTRAINT_TYPE.EQUAL,
    CONSTRAINT_CATEGORY.GEOMETRIC,
    CONSTRAINT_REFERENCE_TYPE.ENTITY,
    2,
    [],
    { symmetricReferences: true },
  ),

  [CONSTRAINT_TYPE.DISTANCE]: definition(
    CONSTRAINT_TYPE.DISTANCE,
    CONSTRAINT_CATEGORY.DIMENSIONAL,
    CONSTRAINT_REFERENCE_TYPE.POINT,
    2,
    ["value", "unit"],
    { symmetricReferences: true },
  ),

  [CONSTRAINT_TYPE.ANGLE]: definition(
    CONSTRAINT_TYPE.ANGLE,
    CONSTRAINT_CATEGORY.DIMENSIONAL,
    CONSTRAINT_REFERENCE_TYPE.ENTITY,
    2,
    ["value", "unit"],
  ),

  [CONSTRAINT_TYPE.RADIUS]: definition(
    CONSTRAINT_TYPE.RADIUS,
    CONSTRAINT_CATEGORY.DIMENSIONAL,
    CONSTRAINT_REFERENCE_TYPE.ENTITY,
    1,
    ["value", "unit"],
  ),

  [CONSTRAINT_TYPE.FIXED]: definition(
    CONSTRAINT_TYPE.FIXED,
    CONSTRAINT_CATEGORY.POSITIONAL,
    CONSTRAINT_REFERENCE_TYPE.POINT,
    1,
    ["position", "unit"],
  ),

  [CONSTRAINT_TYPE.TANGENT]: definition(
    CONSTRAINT_TYPE.TANGENT,
    CONSTRAINT_CATEGORY.GEOMETRIC,
    CONSTRAINT_REFERENCE_TYPE.ENTITY,
    2,
    ["mode"],
    { symmetricReferences: true },
  ),
});

// ============================================================
// 6. DEFAULT PARAMETERS
// ============================================================

export const CONSTRAINT_DEFAULT_PARAMETERS = Object.freeze({
  [CONSTRAINT_TYPE.COINCIDENT]: Object.freeze({}),

  [CONSTRAINT_TYPE.HORIZONTAL]: Object.freeze({}),

  [CONSTRAINT_TYPE.VERTICAL]: Object.freeze({}),

  [CONSTRAINT_TYPE.PARALLEL]: Object.freeze({}),

  [CONSTRAINT_TYPE.PERPENDICULAR]: Object.freeze({}),

  [CONSTRAINT_TYPE.EQUAL]: Object.freeze({}),

  [CONSTRAINT_TYPE.DISTANCE]: Object.freeze({
    value: 10,
    unit: "mm",
  }),

  [CONSTRAINT_TYPE.ANGLE]: Object.freeze({
    value: Math.PI / 2,
    unit: "rad",
  }),

  [CONSTRAINT_TYPE.RADIUS]: Object.freeze({
    value: 5,
    unit: "mm",
  }),

  [CONSTRAINT_TYPE.FIXED]: Object.freeze({
    position: Object.freeze([0, 0]),
    unit: "mm",
  }),

  [CONSTRAINT_TYPE.TANGENT]: Object.freeze({
    mode: CONSTRAINT_TANGENCY_MODE.UNSPECIFIED,
  }),
});

export const CONSTRAINT_METADATA_DEFAULTS = Object.freeze({
  name: "Untitled constraint",
  description: "",
  createdAt: null,
  updatedAt: null,
  createdBy: null,
  source: "manual",
});

const METADATA_SOURCES = Object.freeze([
  "manual",
  "generated",
  "duplicate",
  "fixture",
]);

// ============================================================
// 7. INTERNAL UTILITIES
// ============================================================

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isNumberInRange(value, minimum, maximum) {
  return isFiniteNumber(value) && value >= minimum && value <= maximum;
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length <= LIMITS.maximumIdentifierLength &&
    isSketchIdentifier(value)
  );
}

function isPoint2(value) {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    Object.hasOwn(value, 0) &&
    Object.hasOwn(value, 1) &&
    value.every((coordinate) =>
      isNumberInRange(
        coordinate,
        -LIMITS.maximumCoordinateMagnitude,
        LIMITS.maximumCoordinateMagnitude,
      ),
    )
  );
}

function hasExactKeys(value, keys) {
  if (!isPlainObject(value)) {
    return false;
  }

  const actual = Object.keys(value);

  return (
    actual.length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key))
  );
}

function compareText(first, second) {
  if (first === second) return 0;

  return first < second ? -1 : 1;
}

function freezeDeep(value) {
  if (value !== null && typeof value === "object") {
    Object.values(value).forEach(freezeDeep);

    Object.freeze(value);
  }

  return value;
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function immutableData(value) {
  return freezeDeep(cloneData(value));
}

function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort(compareText)
        .map((key) => [key, canonicalize(value[key])]),
    );
  }

  return Object.is(value, -0) ? 0 : value;
}

function canonicalString(value) {
  return JSON.stringify(canonicalize(value));
}

function sameData(first, second) {
  return canonicalString(first) === canonicalString(second);
}

function isCanonicalTimestamp(value) {
  if (value === null) return true;

  if (typeof value !== "string") {
    return false;
  }

  const timestamp = new Date(value);

  return (
    Number.isFinite(timestamp.getTime()) && timestamp.toISOString() === value
  );
}

// ============================================================
// 8. VALIDATION REPORT FOUNDATION
// ============================================================

export function createConstraintIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function addIssue(issues, code, path, message) {
  if (issues.length < LIMITS.maximumIssues) {
    issues.push(createConstraintIssue(code, path, message));
  }
}

function appendIssues(target, validation, prefix = "") {
  for (const entry of validation.issues ?? []) {
    addIssue(
      target,
      entry.code,
      prefix ? `${prefix}.${entry.path}` : entry.path,
      entry.message,
    );
  }
}

function report(issues = [], details = {}) {
  return freezeDeep({
    ...details,

    version: CONSTRAINT_TYPES_VERSION,

    contractVersion: CONSTRAINT_CONTRACT_VERSION,

    valid: issues.length === 0,

    code: issues.length === 0 ? CODE.OK : issues[0].code,

    issueCount: issues.length,

    issues: issues.slice(0, LIMITS.maximumIssues),

    issuesTruncated: issues.length >= LIMITS.maximumIssues,

    solverEnabled: false,
    executionEnabled: false,
    applicationEnabled: false,
    geometryModified: false,
    constraintsSolved: false,
    runtimeVerified: false,
  });
}

export class ConstraintContractError extends Error {
  constructor(message, validationReport) {
    super(message);

    this.name = "ConstraintContractError";

    this.report = validationReport;

    this.issues = validationReport?.issues ?? [];
  }
}

function requireValid(validation, message) {
  if (!validation.valid) {
    throw new ConstraintContractError(message, validation);
  }
}

function safeFactory(callback) {
  try {
    return freezeDeep({
      ok: true,
      value: callback(),
      issues: [],
      solverEnabled: false,
      executionEnabled: false,
    });
  } catch (error) {
    return freezeDeep({
      ok: false,
      value: null,

      issues: error.issues ?? [
        createConstraintIssue(
          CODE.INVALID_DESCRIPTOR,
          "constraint",
          "Constraint factory rejected the input.",
        ),
      ],

      solverEnabled: false,
      executionEnabled: false,
    });
  }
}

// ============================================================
// 9. SERIALIZABLE DATA VALIDATION
// ============================================================

export function validateConstraintSerializableData(
  value,
  { maximumBytes = LIMITS.maximumDescriptorBytes } = {},
) {
  try {
    if (
      !Number.isSafeInteger(maximumBytes) ||
      maximumBytes < 1 ||
      maximumBytes > LIMITS.maximumCollectionBytes
    ) {
      return report([
        createConstraintIssue(
          CODE.RESOURCE_LIMIT,
          "maximumBytes",
          "Invalid serialization budget.",
        ),
      ]);
    }

    const validation = validateSerializablePayload(value);

    if (!validation.valid) {
      return report([
        createConstraintIssue(
          CODE.NON_SERIALIZABLE,
          "data",
          "Data violates the shared serialization contract.",
        ),
      ]);
    }

    const serialized = JSON.stringify(value);

    if (typeof serialized !== "string") {
      throw new Error("Invalid serialization.");
    }

    const byteLength =
      typeof TextEncoder !== "undefined"
        ? new TextEncoder().encode(serialized).length
        : serialized.length * 3;

    if (byteLength > maximumBytes) {
      return report([
        createConstraintIssue(
          CODE.RESOURCE_LIMIT,
          "data",
          "Serialized data exceeds the constraint budget.",
        ),
      ]);
    }

    return report([], { byteLength });
  } catch {
    return report([
      createConstraintIssue(
        CODE.NON_SERIALIZABLE,
        "data",
        "Serializable data validation failed.",
      ),
    ]);
  }
}

// ============================================================
// 10. TYPE AND DEFINITION HELPERS
// ============================================================

export function isConstraintType(type) {
  return CONSTRAINT_TYPES.includes(type);
}

export function isConstraintCategory(category) {
  return Object.values(CONSTRAINT_CATEGORY).includes(category);
}

export function isConstraintStatus(status) {
  return Object.values(CONSTRAINT_STATUS).includes(status);
}

export function getConstraintDefinition(type) {
  return isConstraintType(type) ? CONSTRAINT_DEFINITIONS[type] : null;
}

export function getConstraintDefinitions() {
  return Object.freeze(CONSTRAINT_TYPES.map(getConstraintDefinition));
}

export function getConstraintTypesByCategory(category) {
  if (!isConstraintCategory(category)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    CONSTRAINT_TYPES.filter(
      (type) => CONSTRAINT_DEFINITIONS[type].category === category,
    ),
  );
}

export function getConstraintDefaultParameters(type) {
  return isConstraintType(type) ? CONSTRAINT_DEFAULT_PARAMETERS[type] : null;
}

export function isDimensionalConstraint(type) {
  return getConstraintDefinition(type)?.dimensional === true;
}

export function isConstraintDescriptorSupported(type) {
  return isConstraintType(type);
}

export function isConstraintSolverSupported() {
  return false;
}

// ============================================================
// 11. DIMENSIONAL PARAMETER VALIDATION
// ============================================================

export function validateConstraintParameters(type, parameters) {
  const serialization = validateConstraintSerializableData(parameters);

  if (!serialization.valid) {
    return serialization;
  }

  const constraintDefinition = getConstraintDefinition(type);

  if (!constraintDefinition) {
    return report([
      createConstraintIssue(
        CODE.UNSUPPORTED_CONSTRAINT,
        "type",
        "Unknown constraint type.",
      ),
    ]);
  }

  if (!hasExactKeys(parameters, constraintDefinition.parameterKeys)) {
    return report([
      createConstraintIssue(
        CODE.INVALID_PARAMETERS,
        "parameters",
        "Unexpected or missing constraint parameters.",
      ),
    ]);
  }

  const issues = [];

  switch (type) {
    case CONSTRAINT_TYPE.DISTANCE: {
      if (
        parameters.unit !== "mm" ||
        !isNumberInRange(
          parameters.value,
          LIMITS.minimumDistance,
          LIMITS.maximumDistance,
        )
      ) {
        addIssue(
          issues,
          CODE.INVALID_DIMENSION,
          "parameters.value",
          "Distance must be a supported positive millimeter value.",
        );
      }

      break;
    }

    case CONSTRAINT_TYPE.ANGLE: {
      // Directed angle in [0, 2π).
      // A full revolution is equivalent to zero.
      if (
        parameters.unit !== "rad" ||
        !isFiniteNumber(parameters.value) ||
        parameters.value < 0 ||
        parameters.value >= TWO_PI
      ) {
        addIssue(
          issues,
          CODE.INVALID_DIMENSION,
          "parameters.value",
          "Angle must be in radians within [0, 2π).",
        );
      }

      break;
    }

    case CONSTRAINT_TYPE.RADIUS: {
      if (
        parameters.unit !== "mm" ||
        !isNumberInRange(
          parameters.value,
          LIMITS.minimumRadius,
          LIMITS.maximumRadius,
        )
      ) {
        addIssue(
          issues,
          CODE.INVALID_DIMENSION,
          "parameters.value",
          "Radius must be a supported positive millimeter value.",
        );
      }

      break;
    }

    case CONSTRAINT_TYPE.FIXED: {
      if (parameters.unit !== "mm" || !isPoint2(parameters.position)) {
        addIssue(
          issues,
          CODE.INVALID_COORDINATE,
          "parameters.position",
          "Fixed position must contain bounded plane coordinates in millimeters.",
        );
      }

      break;
    }

    case CONSTRAINT_TYPE.TANGENT: {
      if (!Object.values(CONSTRAINT_TANGENCY_MODE).includes(parameters.mode)) {
        addIssue(
          issues,
          CODE.INVALID_PARAMETERS,
          "parameters.mode",
          "Unsupported tangency mode.",
        );
      }

      break;
    }

    default:
      break;
  }

  return report(issues);
}

export function createConstraintParameters(type, parameters) {
  requireValid(
    validateConstraintParameters(type, parameters),
    "Invalid constraint parameters.",
  );

  return immutableData(parameters);
}

// ============================================================
// 12. CONSTRAINT METADATA
// ============================================================

export function validateConstraintMetadata(metadata) {
  const serialization = validateConstraintSerializableData(metadata);

  if (!serialization.valid) {
    return serialization;
  }

  const issues = [];

  if (!hasExactKeys(metadata, Object.keys(CONSTRAINT_METADATA_DEFAULTS))) {
    return report([
      createConstraintIssue(
        CODE.INVALID_METADATA,
        "metadata",
        "Metadata fields are invalid.",
      ),
    ]);
  }

  if (
    typeof metadata.name !== "string" ||
    metadata.name.trim().length === 0 ||
    metadata.name.length > LIMITS.maximumNameLength
  ) {
    addIssue(
      issues,
      CODE.INVALID_METADATA,
      "metadata.name",
      "Constraint name is invalid.",
    );
  }

  if (
    typeof metadata.description !== "string" ||
    metadata.description.length > LIMITS.maximumDescriptionLength
  ) {
    addIssue(
      issues,
      CODE.INVALID_METADATA,
      "metadata.description",
      "Constraint description is invalid.",
    );
  }

  if (
    !isCanonicalTimestamp(metadata.createdAt) ||
    !isCanonicalTimestamp(metadata.updatedAt)
  ) {
    addIssue(
      issues,
      CODE.INVALID_METADATA,
      "metadata.timestamps",
      "Timestamps must be canonical UTC ISO strings or null.",
    );
  }

  if (
    metadata.createdAt !== null &&
    metadata.updatedAt !== null &&
    metadata.updatedAt < metadata.createdAt
  ) {
    addIssue(
      issues,
      CODE.INVALID_METADATA,
      "metadata.updatedAt",
      "Updated timestamp precedes creation.",
    );
  }

  if (metadata.createdBy !== null && !isIdentifier(metadata.createdBy)) {
    addIssue(
      issues,
      CODE.INVALID_IDENTIFIER,
      "metadata.createdBy",
      "Creator identifier is invalid.",
    );
  }

  if (!METADATA_SOURCES.includes(metadata.source)) {
    addIssue(
      issues,
      CODE.INVALID_METADATA,
      "metadata.source",
      "Metadata source is unsupported.",
    );
  }

  return report(issues);
}

export function createConstraintMetadata(input = {}) {
  requireValid(
    validateConstraintSerializableData(input),
    "Invalid metadata input.",
  );

  if (!isPlainObject(input)) {
    throw new ConstraintContractError(
      "Metadata must be a plain object.",
      report([
        createConstraintIssue(
          CODE.INVALID_METADATA,
          "metadata",
          "Expected a plain object.",
        ),
      ]),
    );
  }

  const metadata = {
    ...CONSTRAINT_METADATA_DEFAULTS,
    ...input,
  };

  requireValid(
    validateConstraintMetadata(metadata),
    "Invalid constraint metadata.",
  );

  return immutableData(metadata);
}

// ============================================================
// 13. REVISION-PROTECTED REFERENCE CONTRACT
// ============================================================
//
// Reuses the canonical sketch reference:
//
// {
//   entityId,
//   type: 'entity' | 'point',
//   role: null | string,
//   index: null | integer
// }
//
// Constraint references wrap the canonical reference
// with an explicit expected entity revision.
//
// ============================================================

export function validateConstraintReference(reference) {
  const serialization = validateConstraintSerializableData(reference);

  if (!serialization.valid) {
    return serialization;
  }

  const issues = [];

  if (!hasExactKeys(reference, ["reference", "expectedEntityRevision"])) {
    return report([
      createConstraintIssue(
        CODE.INVALID_REFERENCE,
        "reference",
        "Constraint reference structure is invalid.",
      ),
    ]);
  }

  const sketchValidation = validateSketchReference(reference.reference);

  if (!sketchValidation.valid) {
    addIssue(
      issues,
      CODE.INVALID_REFERENCE,
      "reference.reference",
      "Canonical sketch reference validation failed.",
    );
  }

  if (!isRevision(reference.expectedEntityRevision)) {
    addIssue(
      issues,
      CODE.INVALID_REVISION,
      "reference.expectedEntityRevision",
      "Expected entity revision is invalid.",
    );
  }

  return report(issues);
}

export function createConstraintReference(input) {
  requireValid(
    validateConstraintSerializableData(input),
    "Invalid constraint reference input.",
  );

  if (!hasExactKeys(input, ["reference", "expectedEntityRevision"])) {
    throw new ConstraintContractError(
      "Invalid constraint reference input.",
      report([
        createConstraintIssue(
          CODE.INVALID_REFERENCE,
          "reference",
          "Unexpected reference fields.",
        ),
      ]),
    );
  }

  const reference = {
    reference: createSketchReference(input.reference),

    expectedEntityRevision: input.expectedEntityRevision,
  };

  requireValid(
    validateConstraintReference(reference),
    "Invalid constraint reference.",
  );

  return immutableData(reference);
}

export function tryCreateConstraintReference(input) {
  return safeFactory(() => createConstraintReference(input));
}

export function createConstraintEntityReference({
  entityId,
  expectedEntityRevision,
}) {
  return createConstraintReference({
    reference: {
      entityId,
      type: CONSTRAINT_REFERENCE_TYPE.ENTITY,
      role: null,
      index: null,
    },

    expectedEntityRevision,
  });
}

export function createConstraintPointReference({
  entityId,
  role,
  index = null,
  expectedEntityRevision,
}) {
  return createConstraintReference({
    reference: {
      entityId,
      type: CONSTRAINT_REFERENCE_TYPE.POINT,
      role,
      index,
    },

    expectedEntityRevision,
  });
}

function getReferenceIdentity(reference) {
  return canonicalString(reference.reference);
}

// ============================================================
// 14. REFERENCE COLLECTION VALIDATION
// ============================================================

export function validateConstraintReferences(type, references) {
  const serialization = validateConstraintSerializableData(references);

  if (!serialization.valid) {
    return serialization;
  }

  const constraintDefinition = getConstraintDefinition(type);

  if (!constraintDefinition) {
    return report([
      createConstraintIssue(
        CODE.UNSUPPORTED_CONSTRAINT,
        "type",
        "Unknown constraint type.",
      ),
    ]);
  }

  if (
    !Array.isArray(references) ||
    references.length !== constraintDefinition.referenceCount ||
    references.length > LIMITS.maximumReferencesPerConstraint
  ) {
    return report([
      createConstraintIssue(
        CODE.INVALID_REFERENCE,
        "references",
        "Incorrect constraint reference count.",
      ),
    ]);
  }

  const issues = [];
  const identities = new Set();
  const entityRevisions = new Map();

  references.forEach((reference, index) => {
    const validation = validateConstraintReference(reference);

    if (!validation.valid) {
      appendIssues(issues, validation, `references.${index}`);

      return;
    }

    if (reference.reference.type !== constraintDefinition.referenceType) {
      addIssue(
        issues,
        CODE.INVALID_REFERENCE,
        `references.${index}.type`,
        "Reference type does not match the constraint contract.",
      );
    }

    const identity = getReferenceIdentity(reference);

    if (identities.has(identity)) {
      addIssue(
        issues,
        CODE.DUPLICATE_REFERENCE,
        `references.${index}`,
        "The same reference cannot be used twice.",
      );
    }

    identities.add(identity);

    const entityId = reference.reference.entityId;

    if (
      entityRevisions.has(entityId) &&
      entityRevisions.get(entityId) !== reference.expectedEntityRevision
    ) {
      addIssue(
        issues,
        CODE.STALE_REVISION,
        `references.${index}`,
        "References to the same entity have conflicting revisions.",
      );
    }

    entityRevisions.set(entityId, reference.expectedEntityRevision);
  });

  return report(issues);
}

// ============================================================
// 15. CONSTRAINT DESCRIPTOR CONTRACT
// ============================================================

const DESCRIPTOR_KEYS = Object.freeze([
  "id",
  "sketchId",
  "planeId",
  "type",
  "category",
  "contractVersion",
  "revision",
  "expectedSketchRevision",
  "expectedPlaneRevision",
  "status",
  "mode",
  "references",
  "parameters",
  "metadata",
  "coordinateSpace",
  "lengthUnit",
  "angleUnit",
  "handedness",
  "upAxis",
  "solverStatus",
  "solverEnabled",
  "executionEnabled",
  "applicationEnabled",
  "persistenceEnabled",
  "satisfied",
]);

export function validateConstraintDescriptor(descriptor) {
  const serialization = validateConstraintSerializableData(descriptor);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(descriptor, DESCRIPTOR_KEYS)) {
    return report([
      createConstraintIssue(
        CODE.INVALID_DESCRIPTOR,
        "descriptor",
        "Constraint descriptor fields are invalid.",
      ),
    ]);
  }

  const issues = [];

  for (const field of ["id", "sketchId", "planeId"]) {
    if (!isIdentifier(descriptor[field])) {
      addIssue(
        issues,
        CODE.INVALID_IDENTIFIER,
        field,
        "Invalid constraint identifier.",
      );
    }
  }

  for (const field of [
    "revision",
    "expectedSketchRevision",
    "expectedPlaneRevision",
  ]) {
    if (!isRevision(descriptor[field])) {
      addIssue(
        issues,
        CODE.INVALID_REVISION,
        field,
        "Invalid constraint revision.",
      );
    }
  }

  const constraintDefinition = getConstraintDefinition(descriptor.type);

  if (!constraintDefinition) {
    addIssue(
      issues,
      CODE.UNSUPPORTED_CONSTRAINT,
      "type",
      "Constraint type is unsupported.",
    );
  } else if (descriptor.category !== constraintDefinition.category) {
    addIssue(
      issues,
      CODE.INVALID_DESCRIPTOR,
      "category",
      "Constraint category is incompatible.",
    );
  }

  if (
    descriptor.contractVersion !== CONSTRAINT_CONTRACT_VERSION ||
    descriptor.mode !== CONSTRAINT_MODE
  ) {
    addIssue(
      issues,
      CODE.INVALID_DESCRIPTOR,
      "contractVersion",
      "Constraint contract version or mode is invalid.",
    );
  }

  if (
    descriptor.status !== CONSTRAINT_STATUS.DEFINED &&
    descriptor.status !== CONSTRAINT_STATUS.ARCHIVED
  ) {
    addIssue(
      issues,
      CODE.INVALID_STATUS,
      "status",
      "Only defined or archived descriptors are accepted.",
    );
  }

  if (
    descriptor.coordinateSpace !==
      CONSTRAINT_COORDINATE_SPACE.CONSTRUCTION_PLANE ||
    descriptor.lengthUnit !== "mm" ||
    descriptor.angleUnit !== "rad" ||
    descriptor.handedness !== "right" ||
    descriptor.upAxis !== "Y"
  ) {
    addIssue(
      issues,
      CODE.INVALID_COORDINATE,
      "coordinates",
      "Constraint coordinate contract is incompatible.",
    );
  }

  if (
    descriptor.solverStatus !== CONSTRAINT_SOLVER_STATUS.DISABLED ||
    descriptor.solverEnabled !== false ||
    descriptor.executionEnabled !== false ||
    descriptor.applicationEnabled !== false ||
    descriptor.persistenceEnabled !== false ||
    descriptor.satisfied !== null
  ) {
    addIssue(
      issues,
      CODE.EXECUTION_DISABLED,
      "capabilities",
      "Solver and application capabilities must remain disabled.",
    );
  }

  appendIssues(
    issues,
    validateConstraintReferences(descriptor.type, descriptor.references),
  );

  appendIssues(
    issues,
    validateConstraintParameters(descriptor.type, descriptor.parameters),
  );

  appendIssues(issues, validateConstraintMetadata(descriptor.metadata));

  return report(issues);
}

// ============================================================
// 16. IMMUTABLE DESCRIPTOR FACTORY
// ============================================================

const FACTORY_KEYS = Object.freeze([
  "id",
  "sketchId",
  "planeId",
  "type",
  "revision",
  "expectedSketchRevision",
  "expectedPlaneRevision",
  "status",
  "references",
  "parameters",
  "metadata",
]);

export function createConstraintDescriptor(input) {
  requireValid(
    validateConstraintSerializableData(input),
    "Invalid constraint descriptor input.",
  );

  if (
    !isPlainObject(input) ||
    Object.keys(input).some((key) => !FACTORY_KEYS.includes(key))
  ) {
    throw new ConstraintContractError(
      "Invalid constraint descriptor input.",
      report([
        createConstraintIssue(
          CODE.INVALID_DESCRIPTOR,
          "input",
          "Unexpected descriptor factory fields.",
        ),
      ]),
    );
  }

  const constraintDefinition = getConstraintDefinition(input.type);

  if (!constraintDefinition) {
    throw new ConstraintContractError(
      "Unsupported constraint type.",
      report([
        createConstraintIssue(
          CODE.UNSUPPORTED_CONSTRAINT,
          "type",
          "Constraint type is unsupported.",
        ),
      ]),
    );
  }

  // Dimensional targets and fixed positions
  // must always be explicitly supplied.
  // UI defaults are not silently committed.
  const parameters =
    input.parameters ??
    (constraintDefinition.parameterKeys.length === 0 ? {} : null);

  const descriptor = {
    id: input.id,

    sketchId: input.sketchId,

    planeId: input.planeId,

    type: input.type,

    category: constraintDefinition.category,

    contractVersion: CONSTRAINT_CONTRACT_VERSION,

    revision: input.revision ?? 0,

    expectedSketchRevision: input.expectedSketchRevision,

    expectedPlaneRevision: input.expectedPlaneRevision,

    status: input.status ?? CONSTRAINT_STATUS.DEFINED,

    mode: CONSTRAINT_MODE,

    references: input.references,

    parameters,

    metadata: createConstraintMetadata(input.metadata ?? {}),

    coordinateSpace: CONSTRAINT_COORDINATE_SPACE.CONSTRUCTION_PLANE,

    lengthUnit: "mm",

    angleUnit: "rad",

    handedness: "right",

    upAxis: "Y",

    solverStatus: CONSTRAINT_SOLVER_STATUS.DISABLED,

    solverEnabled: false,

    executionEnabled: false,

    applicationEnabled: false,

    persistenceEnabled: false,

    satisfied: null,
  };

  requireValid(
    validateConstraintDescriptor(descriptor),
    "Invalid constraint descriptor.",
  );

  return immutableData(descriptor);
}

export function tryCreateConstraintDescriptor(input) {
  return safeFactory(() => createConstraintDescriptor(input));
}

// ============================================================
// 17. TYPE-SPECIFIC FACTORIES
// ============================================================

function createTypedConstraint(type, input) {
  requireValid(
    validateConstraintSerializableData(input),
    "Invalid typed constraint input.",
  );

  if (
    !isPlainObject(input) ||
    (Object.hasOwn(input, "type") && input.type !== type)
  ) {
    throw new ConstraintContractError(
      "Constraint type mismatch.",
      report([
        createConstraintIssue(
          CODE.INVALID_TYPE,
          "type",
          "Input does not match the requested factory.",
        ),
      ]),
    );
  }

  return createConstraintDescriptor({
    ...input,
    type,
  });
}

export function createCoincidentConstraint(input) {
  return createTypedConstraint(CONSTRAINT_TYPE.COINCIDENT, input);
}

export function createHorizontalConstraint(input) {
  return createTypedConstraint(CONSTRAINT_TYPE.HORIZONTAL, input);
}

export function createVerticalConstraint(input) {
  return createTypedConstraint(CONSTRAINT_TYPE.VERTICAL, input);
}

export function createParallelConstraint(input) {
  return createTypedConstraint(CONSTRAINT_TYPE.PARALLEL, input);
}

export function createPerpendicularConstraint(input) {
  return createTypedConstraint(CONSTRAINT_TYPE.PERPENDICULAR, input);
}

export function createEqualConstraint(input) {
  return createTypedConstraint(CONSTRAINT_TYPE.EQUAL, input);
}

export function createDistanceConstraint(input) {
  return createTypedConstraint(CONSTRAINT_TYPE.DISTANCE, input);
}

export function createAngleConstraint(input) {
  return createTypedConstraint(CONSTRAINT_TYPE.ANGLE, input);
}

export function createRadiusConstraint(input) {
  return createTypedConstraint(CONSTRAINT_TYPE.RADIUS, input);
}

export function createFixedConstraint(input) {
  return createTypedConstraint(CONSTRAINT_TYPE.FIXED, input);
}

export function createTangentConstraint(input) {
  return createTypedConstraint(CONSTRAINT_TYPE.TANGENT, input);
}

// ============================================================
// 18. SAFE TYPE-SPECIFIC FACTORIES
// ============================================================

export const tryCreateCoincidentConstraint = (input) =>
  safeFactory(() => createCoincidentConstraint(input));

export const tryCreateHorizontalConstraint = (input) =>
  safeFactory(() => createHorizontalConstraint(input));

export const tryCreateVerticalConstraint = (input) =>
  safeFactory(() => createVerticalConstraint(input));

export const tryCreateParallelConstraint = (input) =>
  safeFactory(() => createParallelConstraint(input));

export const tryCreatePerpendicularConstraint = (input) =>
  safeFactory(() => createPerpendicularConstraint(input));

export const tryCreateEqualConstraint = (input) =>
  safeFactory(() => createEqualConstraint(input));

export const tryCreateDistanceConstraint = (input) =>
  safeFactory(() => createDistanceConstraint(input));

export const tryCreateAngleConstraint = (input) =>
  safeFactory(() => createAngleConstraint(input));

export const tryCreateRadiusConstraint = (input) =>
  safeFactory(() => createRadiusConstraint(input));

export const tryCreateFixedConstraint = (input) =>
  safeFactory(() => createFixedConstraint(input));

export const tryCreateTangentConstraint = (input) =>
  safeFactory(() => createTangentConstraint(input));

// ============================================================
// 19. ENTITY REFERENCE ELIGIBILITY
// ============================================================

export function validateConstraintEntityReference(reference, entity) {
  const referenceValidation = validateConstraintReference(reference);

  if (!referenceValidation.valid) {
    return referenceValidation;
  }

  const serialization = validateConstraintSerializableData(entity, {
    maximumBytes: LIMITS.maximumCollectionBytes,
  });

  if (!serialization.valid) {
    return serialization;
  }

  const entityValidation = validateSketchEntity(entity);

  if (!entityValidation.valid) {
    return report([
      createConstraintIssue(
        CODE.UNSUPPORTED_ENTITY,
        "entity",
        "Canonical sketch entity validation failed.",
      ),
    ]);
  }

  const issues = [];

  if (reference.reference.entityId !== entity.id) {
    addIssue(
      issues,
      CODE.INVALID_REFERENCE,
      "reference.entityId",
      "Reference and entity identifiers differ.",
    );
  }

  if (reference.expectedEntityRevision !== entity.revision) {
    addIssue(
      issues,
      CODE.STALE_REVISION,
      "reference.expectedEntityRevision",
      "Referenced entity revision changed.",
    );
  }

  if (!validateSketchEntityReference(reference.reference, entity).valid) {
    addIssue(
      issues,
      CODE.INVALID_REFERENCE,
      "reference.reference",
      "Reference role or index is incompatible with the entity.",
    );
  }

  if (entity.status !== "defined") {
    addIssue(
      issues,
      CODE.UNSUPPORTED_ENTITY,
      "entity.status",
      "Only defined sketch entities are supported.",
    );
  }

  if (entity.visible !== true) {
    addIssue(
      issues,
      CODE.HIDDEN_ENTITY,
      "entity.visible",
      "Hidden entities cannot receive new constraint proposals.",
    );
  }

  if (entity.locked !== false) {
    addIssue(
      issues,
      CODE.LOCKED_ENTITY,
      "entity.locked",
      "Locked entities cannot receive new constraint proposals.",
    );
  }

  return report(issues);
}

// ============================================================
// 20. SUPPORTED ENTITY COMBINATIONS
// ============================================================

const CIRCULAR_TYPES = Object.freeze(["circle", "arc"]);

const LINEAR_CONSTRAINTS = Object.freeze([
  CONSTRAINT_TYPE.HORIZONTAL,
  CONSTRAINT_TYPE.VERTICAL,
  CONSTRAINT_TYPE.PARALLEL,
  CONSTRAINT_TYPE.PERPENDICULAR,
  CONSTRAINT_TYPE.ANGLE,
]);

function isCircularEntity(entity) {
  return CIRCULAR_TYPES.includes(entity.type);
}

function isSupportedPointReference(reference, entity) {
  const { role } = reference.reference;

  switch (entity.type) {
    case "line":
      return ["start", "end"].includes(role);

    case "polyline":
      return role === "vertex";

    case "circle":
    case "ellipse":
      return role === "center";

    case "arc":
      return ["start", "end", "center"].includes(role);

    default:
      // Spline control points are not automatically
      // treated as points on a curve.
      return false;
  }
}

export function validateConstraintEntityCombination(descriptor, entities) {
  const validation = validateConstraintDescriptor(descriptor);

  if (!validation.valid) {
    return validation;
  }

  const serialization = validateConstraintSerializableData(entities, {
    maximumBytes: LIMITS.maximumCollectionBytes,
  });

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !Array.isArray(entities) ||
    entities.length !== descriptor.references.length
  ) {
    return report([
      createConstraintIssue(
        CODE.INVALID_REFERENCE,
        "entities",
        "Resolved entity count is incompatible.",
      ),
    ]);
  }

  const issues = [];

  entities.forEach((entity, index) => {
    const entityValidation = validateConstraintEntityReference(
      descriptor.references[index],
      entity,
    );

    appendIssues(issues, entityValidation, `entities.${index}`);

    if (!entityValidation.valid) {
      return;
    }

    if (entity.sketchId !== descriptor.sketchId) {
      addIssue(
        issues,
        CODE.SKETCH_MISMATCH,
        `entities.${index}.sketchId`,
        "Cross-sketch constraints are unsupported.",
      );
    }

    if (entity.planeId !== descriptor.planeId) {
      addIssue(
        issues,
        CODE.PLANE_MISMATCH,
        `entities.${index}.planeId`,
        "Cross-plane constraints are unsupported.",
      );
    }

    const reference = descriptor.references[index];

    if (
      reference.reference.type === CONSTRAINT_REFERENCE_TYPE.POINT &&
      !isSupportedPointReference(reference, entity)
    ) {
      addIssue(
        issues,
        CODE.UNSUPPORTED_ENTITY,
        `entities.${index}`,
        "Point semantics are not supported for this entity.",
      );
    }
  });

  if (issues.length > 0) {
    return report(issues);
  }

  const type = descriptor.type;

  if (LINEAR_CONSTRAINTS.includes(type)) {
    if (entities.some((entity) => entity.type !== "line")) {
      addIssue(
        issues,
        CODE.UNSUPPORTED_COMBINATION,
        "entities",
        "This constraint requires line entities.",
      );
    }
  }

  if (type === CONSTRAINT_TYPE.EQUAL) {
    const allLines = entities.every((entity) => entity.type === "line");

    const allCircular = entities.every(isCircularEntity);

    if (!allLines && !allCircular) {
      addIssue(
        issues,
        CODE.UNSUPPORTED_COMBINATION,
        "entities",
        "Equal supports line lengths or circular radii only.",
      );
    }
  }

  if (type === CONSTRAINT_TYPE.RADIUS) {
    if (!isCircularEntity(entities[0])) {
      addIssue(
        issues,
        CODE.UNSUPPORTED_COMBINATION,
        "entities",
        "Radius requires a circle or arc.",
      );
    }
  }

  if (type === CONSTRAINT_TYPE.TANGENT) {
    const [first, second] = entities;

    const lineCircular =
      (first.type === "line" && isCircularEntity(second)) ||
      (second.type === "line" && isCircularEntity(first));

    const circularCircular =
      isCircularEntity(first) && isCircularEntity(second);

    if (!lineCircular && !circularCircular) {
      addIssue(
        issues,
        CODE.UNSUPPORTED_COMBINATION,
        "entities",
        "Tangency supports line-circular or circular-circular contracts only.",
      );
    }

    if (
      lineCircular &&
      descriptor.parameters.mode !== CONSTRAINT_TANGENCY_MODE.UNSPECIFIED
    ) {
      addIssue(
        issues,
        CODE.INVALID_PARAMETERS,
        "parameters.mode",
        "Internal and external modes require two circular entities.",
      );
    }
  }

  return report(issues, {
    referenceSemanticsValidated: issues.length === 0,

    geometricSatisfactionVerified: false,

    solvabilityVerified: false,

    topologyVerified: false,
  });
}

// ============================================================
// 21. DETERMINISTIC CONSTRAINT SIGNATURES
// ============================================================
//
// Signatures are independent of:
// - Descriptor ID
// - Metadata
// - Revision numbers
//
// Symmetric constraints normalize reference order.
// Directed angle constraints preserve reference order.
//
// These are canonical strings, not cryptographic hashes.
//
// ============================================================

function getSignatureReferences(descriptor) {
  const references = descriptor.references.map(
    (reference) => reference.reference,
  );

  const constraintDefinition = getConstraintDefinition(descriptor.type);

  if (constraintDefinition.symmetricReferences) {
    references.sort((first, second) =>
      compareText(canonicalString(first), canonicalString(second)),
    );
  }

  return references;
}

export function createConstraintRelationshipSignature(descriptor) {
  requireValid(
    validateConstraintDescriptor(descriptor),
    "Invalid constraint relationship.",
  );

  return canonicalString({
    contractVersion: CONSTRAINT_CONTRACT_VERSION,

    sketchId: descriptor.sketchId,

    planeId: descriptor.planeId,

    type: descriptor.type,

    references: getSignatureReferences(descriptor),
  });
}

export function createConstraintSignature(descriptor) {
  requireValid(
    validateConstraintDescriptor(descriptor),
    "Invalid constraint signature input.",
  );

  return canonicalString({
    relationship: createConstraintRelationshipSignature(descriptor),

    parameters: descriptor.parameters,
  });
}

export function areConstraintsEquivalent(first, second) {
  try {
    return (
      createConstraintSignature(first) === createConstraintSignature(second)
    );
  } catch {
    return false;
  }
}

export function haveSameConstraintRelationship(first, second) {
  try {
    return (
      createConstraintRelationshipSignature(first) ===
      createConstraintRelationshipSignature(second)
    );
  } catch {
    return false;
  }
}

// ============================================================
// 22. DIMENSIONAL TARGET COMPARISON
// ============================================================

function angularDistance(first, second) {
  const difference = Math.abs(first - second) % TWO_PI;

  return Math.min(difference, TWO_PI - difference);
}

function haveEquivalentTargets(first, second) {
  if (first.type !== second.type) {
    return false;
  }

  const a = first.parameters;
  const b = second.parameters;

  switch (first.type) {
    case CONSTRAINT_TYPE.DISTANCE:
    case CONSTRAINT_TYPE.RADIUS:
      return Math.abs(a.value - b.value) <= LIMITS.linearTolerance;

    case CONSTRAINT_TYPE.ANGLE:
      return angularDistance(a.value, b.value) <= LIMITS.angularTolerance;

    case CONSTRAINT_TYPE.FIXED:
      return (
        Math.hypot(
          a.position[0] - b.position[0],
          a.position[1] - b.position[1],
        ) <= LIMITS.linearTolerance
      );

    default:
      return sameData(a, b);
  }
}

// ============================================================
// 23. BOUNDED RESOURCE VALIDATION
// ============================================================

export function validateConstraintResourceBudget({
  constraints = 0,
  entities = 0,
  referencesPerConstraint = 0,
  constraintsPerEntity = 0,
} = {}) {
  const issues = [];

  const counts = {
    constraints: [constraints, LIMITS.maximumConstraints],

    entities: [entities, LIMITS.maximumEntities],

    referencesPerConstraint: [
      referencesPerConstraint,
      LIMITS.maximumReferencesPerConstraint,
    ],

    constraintsPerEntity: [
      constraintsPerEntity,
      LIMITS.maximumConstraintsPerEntity,
    ],
  };

  Object.entries(counts).forEach(([key, [value, maximum]]) => {
    if (!Number.isSafeInteger(value) || value < 0 || value > maximum) {
      addIssue(
        issues,
        CODE.RESOURCE_LIMIT,
        key,
        `${key} exceeds the supported budget.`,
      );
    }
  });

  const sharedBudget = validateResourceBudget(
    {
      entitiesPerSketch: entities,
    },
    {
      entitiesPerSketch: LIMITS.maximumEntities,
    },
  );

  if (!sharedBudget.valid) {
    addIssue(
      issues,
      CODE.RESOURCE_LIMIT,
      "entities",
      "Shared CAD resource budget failed.",
    );
  }

  return report(issues);
}

// ============================================================
// 24. COLLECTION VALIDATION
// ============================================================

export function validateConstraintCollection(constraints) {
  const serialization = validateConstraintSerializableData(constraints, {
    maximumBytes: LIMITS.maximumCollectionBytes,
  });

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !Array.isArray(constraints) ||
    constraints.length > LIMITS.maximumConstraints
  ) {
    return report([
      createConstraintIssue(
        CODE.RESOURCE_LIMIT,
        "constraints",
        "Constraint collection exceeds its supported bounds.",
      ),
    ]);
  }

  const issues = [];

  const identifiers = new Set();

  const relationships = new Map();

  const entityCounts = new Map();

  let activeCount = 0;
  let archivedCount = 0;

  constraints.forEach((descriptor, index) => {
    if (issues.length >= LIMITS.maximumIssues) {
      return;
    }

    const validation = validateConstraintDescriptor(descriptor);

    if (!validation.valid) {
      appendIssues(issues, validation, `constraints.${index}`);

      return;
    }

    if (identifiers.has(descriptor.id)) {
      addIssue(
        issues,
        CODE.DUPLICATE_IDENTIFIER,
        `constraints.${index}.id`,
        "Duplicate constraint identifier.",
      );
    }

    identifiers.add(descriptor.id);

    // Archived descriptors retain unique IDs but
    // do not participate in active relationship checks.
    if (descriptor.status === CONSTRAINT_STATUS.ARCHIVED) {
      archivedCount += 1;
      return;
    }

    activeCount += 1;

    const relationship = createConstraintRelationshipSignature(descriptor);

    const previous = relationships.get(relationship);

    if (previous) {
      if (haveEquivalentTargets(previous, descriptor)) {
        addIssue(
          issues,
          CODE.DUPLICATE_CONSTRAINT,
          `constraints.${index}`,
          "Equivalent active constraint already exists.",
        );
      } else {
        addIssue(
          issues,
          CODE.CONFLICTING_DIMENSION,
          `constraints.${index}`,
          "The same relationship has incompatible targets or modes.",
        );
      }
    } else {
      relationships.set(relationship, descriptor);
    }

    const referencedEntities = new Set(
      descriptor.references.map((reference) => reference.reference.entityId),
    );

    for (const entityId of referencedEntities) {
      const key = canonicalString([descriptor.sketchId, entityId]);

      const count = (entityCounts.get(key) ?? 0) + 1;

      entityCounts.set(key, count);

      if (count > LIMITS.maximumConstraintsPerEntity) {
        addIssue(
          issues,
          CODE.RESOURCE_LIMIT,
          `constraints.${index}.references`,
          "Entity constraint limit exceeded.",
        );
      }
    }
  });

  return report(issues, {
    constraintCount: constraints.length,

    activeCount,

    archivedCount,

    uniqueIdentifierCount: identifiers.size,

    referencedEntityCount: entityCounts.size,

    directDuplicateChecksSupported: true,

    directTargetConflictChecksSupported: true,

    globalConflictAnalysisVerified: false,

    overConstraintAnalysisVerified: false,

    underConstraintAnalysisVerified: false,

    solvabilityVerified: false,
  });
}

export function createConstraintCollection(constraints = []) {
  requireValid(
    validateConstraintCollection(constraints),
    "Invalid constraint collection.",
  );

  return immutableData(constraints);
}

export function tryCreateConstraintCollection(constraints) {
  return safeFactory(() => createConstraintCollection(constraints));
}

// ============================================================
// 25. SKETCH SNAPSHOT ADAPTER CONTRACT
// ============================================================
//
// This is a proposed read-only integration adapter.
// It is not a replacement for sketchStore.js.
//
// {
//   sketchId,
//   sketchRevision,
//   plane,
//   planeRevision,
//   coordinates,
//   entities: []
// }
//
// ============================================================

export function validateConstraintSketchSnapshot(snapshot) {
  const serialization = validateConstraintSerializableData(snapshot, {
    maximumBytes: LIMITS.maximumCollectionBytes,
  });

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !hasExactKeys(snapshot, [
      "sketchId",
      "sketchRevision",
      "plane",
      "planeRevision",
      "coordinates",
      "entities",
    ])
  ) {
    return report([
      createConstraintIssue(
        CODE.INVALID_SNAPSHOT,
        "snapshot",
        "Sketch snapshot structure is invalid.",
      ),
    ]);
  }

  const issues = [];

  if (
    !isIdentifier(snapshot.sketchId) ||
    !isRevision(snapshot.sketchRevision) ||
    !isRevision(snapshot.planeRevision)
  ) {
    addIssue(
      issues,
      CODE.INVALID_REVISION,
      "snapshot",
      "Sketch identity or revision is invalid.",
    );
  }

  if (!validateSketchConstructionPlane(snapshot.plane).valid) {
    addIssue(
      issues,
      CODE.PLANE_MISMATCH,
      "snapshot.plane",
      "Construction plane validation failed.",
    );
  }

  if (!sameData(snapshot.coordinates, CONSTRAINT_COORDINATES)) {
    addIssue(
      issues,
      CODE.INVALID_COORDINATE,
      "snapshot.coordinates",
      "Snapshot coordinate contract is incompatible.",
    );
  }

  if (
    !Array.isArray(snapshot.entities) ||
    snapshot.entities.length > LIMITS.maximumEntities
  ) {
    addIssue(
      issues,
      CODE.RESOURCE_LIMIT,
      "snapshot.entities",
      "Snapshot entity budget exceeded.",
    );

    return report(issues);
  }

  if (issues.length > 0) {
    return report(issues);
  }

  const identifiers = new Set();

  snapshot.entities.forEach((entity, index) => {
    if (issues.length >= LIMITS.maximumIssues) {
      return;
    }

    if (!validateSketchEntity(entity).valid) {
      addIssue(
        issues,
        CODE.UNSUPPORTED_ENTITY,
        `snapshot.entities.${index}`,
        "Canonical entity validation failed.",
      );

      return;
    }

    if (identifiers.has(entity.id)) {
      addIssue(
        issues,
        CODE.DUPLICATE_IDENTIFIER,
        `snapshot.entities.${index}.id`,
        "Duplicate sketch entity identifier.",
      );
    }

    identifiers.add(entity.id);

    if (entity.sketchId !== snapshot.sketchId) {
      addIssue(
        issues,
        CODE.SKETCH_MISMATCH,
        `snapshot.entities.${index}.sketchId`,
        "Entity belongs to another sketch.",
      );
    }

    if (entity.planeId !== snapshot.plane.id) {
      addIssue(
        issues,
        CODE.PLANE_MISMATCH,
        `snapshot.entities.${index}.planeId`,
        "Entity belongs to another plane.",
      );
    }
  });

  return report(issues, {
    entityCount: snapshot.entities.length,
  });
}

export function createConstraintSketchSnapshot(snapshot) {
  requireValid(
    validateConstraintSketchSnapshot(snapshot),
    "Invalid constraint sketch snapshot.",
  );

  return immutableData(snapshot);
}

export function tryCreateConstraintSketchSnapshot(snapshot) {
  return safeFactory(() => createConstraintSketchSnapshot(snapshot));
}

// ============================================================
// 26. REVISION COMPATIBILITY
// ============================================================

function validateAgainstValidatedSnapshot(descriptor, snapshot, entityMap) {
  const issues = [];

  if (descriptor.sketchId !== snapshot.sketchId) {
    addIssue(
      issues,
      CODE.SKETCH_MISMATCH,
      "sketchId",
      "Constraint belongs to another sketch.",
    );
  }

  if (descriptor.planeId !== snapshot.plane.id) {
    addIssue(
      issues,
      CODE.PLANE_MISMATCH,
      "planeId",
      "Constraint belongs to another plane.",
    );
  }

  if (descriptor.expectedSketchRevision !== snapshot.sketchRevision) {
    addIssue(
      issues,
      CODE.STALE_REVISION,
      "expectedSketchRevision",
      "Sketch revision changed.",
    );
  }

  if (descriptor.expectedPlaneRevision !== snapshot.planeRevision) {
    addIssue(
      issues,
      CODE.STALE_REVISION,
      "expectedPlaneRevision",
      "Construction plane revision changed.",
    );
  }

  const entities = [];

  descriptor.references.forEach((reference, index) => {
    const entity = entityMap.get(reference.reference.entityId);

    if (!entity) {
      addIssue(
        issues,
        CODE.MISSING_ENTITY,
        `references.${index}`,
        "Referenced sketch entity does not exist.",
      );

      return;
    }

    if (entity.revision !== reference.expectedEntityRevision) {
      addIssue(
        issues,
        CODE.STALE_REVISION,
        `references.${index}.expectedEntityRevision`,
        "Referenced entity revision changed.",
      );
    }

    entities.push(entity);
  });

  if (issues.length > 0) {
    return report(issues);
  }

  return validateConstraintEntityCombination(descriptor, entities);
}

export function validateConstraintRevisionCompatibility(descriptor, snapshot) {
  const descriptorValidation = validateConstraintDescriptor(descriptor);

  if (!descriptorValidation.valid) {
    return descriptorValidation;
  }

  const snapshotValidation = validateConstraintSketchSnapshot(snapshot);

  if (!snapshotValidation.valid) {
    return snapshotValidation;
  }

  const entityMap = new Map(
    snapshot.entities.map((entity) => [entity.id, entity]),
  );

  return validateAgainstValidatedSnapshot(descriptor, snapshot, entityMap);
}

// ============================================================
// 27. COLLECTION AND SNAPSHOT COMPATIBILITY
// ============================================================

export function validateConstraintCollectionCompatibility(
  constraints,
  snapshot,
) {
  const collectionValidation = validateConstraintCollection(constraints);

  if (!collectionValidation.valid) {
    return collectionValidation;
  }

  const snapshotValidation = validateConstraintSketchSnapshot(snapshot);

  if (!snapshotValidation.valid) {
    return snapshotValidation;
  }

  const entityMap = new Map(
    snapshot.entities.map((entity) => [entity.id, entity]),
  );

  const issues = [];

  let checkedConstraints = 0;

  constraints.forEach((descriptor, index) => {
    if (issues.length >= LIMITS.maximumIssues) {
      return;
    }

    if (
      descriptor.sketchId !== snapshot.sketchId ||
      descriptor.planeId !== snapshot.plane.id
    ) {
      addIssue(
        issues,
        CODE.SKETCH_MISMATCH,
        `constraints.${index}`,
        "Constraint belongs to another sketch or plane.",
      );

      return;
    }

    if (descriptor.status === CONSTRAINT_STATUS.ARCHIVED) {
      return;
    }

    checkedConstraints += 1;

    const validation = validateAgainstValidatedSnapshot(
      descriptor,
      snapshot,
      entityMap,
    );

    appendIssues(issues, validation, `constraints.${index}`);
  });

  return report(issues, {
    checkedConstraints,

    revisionsVerified: issues.length === 0,

    globalConstraintAnalysisVerified: false,

    solverCompatibilityVerified: false,
  });
}

// ============================================================
// 28. READ-ONLY COLLECTION HELPERS
// ============================================================

export function getConstraintById(constraints, constraintId) {
  if (
    !isIdentifier(constraintId) ||
    !validateConstraintCollection(constraints).valid
  ) {
    return null;
  }

  const descriptor = constraints.find((entry) => entry.id === constraintId);

  return descriptor ? immutableData(descriptor) : null;
}

export function getConstraintsByType(constraints, type) {
  if (
    !isConstraintType(type) ||
    !validateConstraintCollection(constraints).valid
  ) {
    return Object.freeze([]);
  }

  return immutableData(constraints.filter((entry) => entry.type === type));
}

export function getConstraintsByEntity(constraints, entityId) {
  if (
    !isIdentifier(entityId) ||
    !validateConstraintCollection(constraints).valid
  ) {
    return Object.freeze([]);
  }

  return immutableData(
    constraints.filter((descriptor) =>
      descriptor.references.some(
        (reference) => reference.reference.entityId === entityId,
      ),
    ),
  );
}

export function getActiveConstraints(constraints) {
  if (!validateConstraintCollection(constraints).valid) {
    return Object.freeze([]);
  }

  return immutableData(
    constraints.filter(
      (descriptor) => descriptor.status === CONSTRAINT_STATUS.DEFINED,
    ),
  );
}

// ============================================================
// 29. DISABLED SOLVER CONTRACT
// ============================================================

export function createConstraintSolverContract() {
  return freezeDeep({
    version: CONSTRAINT_TYPES_VERSION,

    contractVersion: CONSTRAINT_CONTRACT_VERSION,

    mode: CONSTRAINT_MODE,

    status: CONSTRAINT_SOLVER_STATUS.DISABLED,

    solverEnabled: false,

    executionEnabled: false,

    applicationEnabled: false,

    persistenceEnabled: false,

    maximumIterations: config.constraints.maximumSolverIterations,

    convergenceTolerance: config.constraints.convergenceTolerance,

    iterationsPerformed: 0,

    residual: null,

    degreesOfFreedom: null,

    converged: null,

    satisfied: null,

    solvabilityVerified: false,

    conflictAnalysisVerified: false,

    geometryModified: false,

    constraintsSolved: false,
  });
}

export function validateConstraintSolverContract(contract) {
  const serialization = validateConstraintSerializableData(contract);

  if (!serialization.valid) {
    return serialization;
  }

  return sameData(contract, createConstraintSolverContract())
    ? report()
    : report([
        createConstraintIssue(
          CODE.SOLVER_DISABLED,
          "solver",
          "Solver contract must remain disabled and unsolved.",
        ),
      ]);
}

export function isConstraintSolverEnabled() {
  return false;
}

export function isConstraintExecutionEnabled() {
  return false;
}

export function isConstraintApplicationEnabled() {
  return false;
}

export function getConstraintExecutionStatus() {
  return freezeDeep({
    mode: CONSTRAINT_MODE,

    descriptorCreationSupported: true,

    structuralValidationSupported: true,

    referenceValidationSupported: true,

    solverEnabled: false,

    executionEnabled: false,

    applicationEnabled: false,

    geometryCorrectionEnabled: false,

    commandRegistrationEnabled: false,

    workerExecutionEnabled: false,

    workspaceMutationEnabled: false,

    persistenceEnabled: false,

    runtimeVerified: false,
  });
}

function blockedOperation(operation) {
  return freezeDeep({
    operation,

    status: CONSTRAINT_STATUS.BLOCKED,

    valid: false,

    executed: false,

    applied: false,

    solverEnabled: false,

    constraintsSolved: false,

    geometryModified: false,

    workspaceMutated: false,

    issues: [
      createConstraintIssue(
        CODE.EXECUTION_DISABLED,
        operation,
        "Active constraint operations are disabled in Step 5.5.4.",
      ),
    ],
  });
}

export function solveConstraints() {
  return blockedOperation("solve-constraints");
}

export function applyConstraint() {
  return blockedOperation("apply-constraint");
}

export function executeConstraint() {
  return blockedOperation("execute-constraint");
}

export function removeConstraint() {
  return blockedOperation("remove-constraint");
}

// ============================================================
// 30. DEPENDENCY COMPATIBILITY
// ============================================================

export function inspectConstraintDependencies() {
  return freezeDeep({
    basicToolsConfigAvailable: Boolean(BASIC_TOOLS_DEFAULT_CONFIG),

    basicToolsConstantsAvailable: Boolean(CONSTRAINT_TYPE),

    sharedSerializableValidatorAvailable:
      typeof validateSerializablePayload === "function",

    sharedResourceValidatorAvailable:
      typeof validateResourceBudget === "function",

    sketchEntityValidatorAvailable: typeof validateSketchEntity === "function",

    sketchReferenceValidatorAvailable:
      typeof validateSketchReference === "function",

    sketchEntityReferenceValidatorAvailable:
      typeof validateSketchEntityReference === "function",

    sketchPlaneValidatorAvailable:
      typeof validateSketchConstructionPlane === "function",

    sketchReferenceFactoryAvailable:
      typeof createSketchReference === "function",

    sketchUtilsExports: Object.keys(sketchUtilsModule).sort(compareText),

    snapConfigExports: Object.keys(snapConfigModule).sort(compareText),

    snapUtilsExports: Object.keys(snapUtilsModule).sort(compareText),

    snapEngineStatusAvailable:
      typeof getSnapEngineExecutionStatus === "function",

    sketchUtilsSemanticCompatibilityVerified: false,

    snapConfigSemanticCompatibilityVerified: false,

    snapUtilsSemanticCompatibilityVerified: false,

    snapEngineIntegrationVerified: false,

    workspaceStoreIntegrationVerified: false,

    sketchStoreIntegrationVerified: false,

    solverIntegrationVerified: false,

    runtimeVerified: false,
  });
}

// ============================================================
// 31. RESTRICTED CAPABILITY PROTECTION
// ============================================================

export function inspectConstraintRestrictions() {
  const capabilities = BASIC_TOOLS_RESTRICTED_CAPABILITIES.map(
    (capability) => ({
      capability,

      enabled: config.features[capability] === true,

      explicitlyDisabled: config.features[capability] === false,
    }),
  );

  let snapEngineDisabled = false;

  try {
    const status = getSnapEngineExecutionStatus();

    snapEngineDisabled =
      status.executionEnabled === false &&
      status.applicationEnabled === false &&
      status.autoSelectionEnabled === false;
  } catch {
    snapEngineDisabled = false;
  }

  const valid =
    capabilities.every((entry) => entry.explicitlyDisabled) &&
    config.constraints.solverEnabled === false &&
    config.features.constraintSolving === false &&
    config.features.commandExecution === false &&
    config.features.snappingExecution === false &&
    CONSTRAINT_SOLVER_ENABLED === false &&
    CONSTRAINT_EXECUTION_ENABLED === false &&
    CONSTRAINT_APPLICATION_ENABLED === false &&
    CONSTRAINT_PERSISTENCE_ENABLED === false &&
    snapEngineDisabled;

  return freezeDeep({
    valid,

    capabilities,

    snapEngineDisabled,

    solverEnabled: false,

    commandExecutionEnabled: false,

    geometryGenerationEnabled: false,

    geometryCorrectionEnabled: false,

    workerExecutionEnabled: false,

    projectPersistenceEnabled: false,
  });
}

// ============================================================
// 32. CONFIGURATION COMPATIBILITY
// ============================================================

export function validateConstraintTypesCompatibility() {
  const issues = [];

  const configuredTypes = config.constraints.supportedTypes;

  if (
    !Array.isArray(configuredTypes) ||
    configuredTypes.length !== CONSTRAINT_TYPES.length ||
    new Set(configuredTypes).size !== configuredTypes.length ||
    CONSTRAINT_TYPES.some((type) => !configuredTypes.includes(type))
  ) {
    addIssue(
      issues,
      CODE.INTEGRATION_UNVERIFIED,
      "configuration.supportedTypes",
      "Constraint types differ from the shared configuration.",
    );
  }

  if (
    BASIC_TOOLS_COORDINATES.handedness !== CONSTRAINT_COORDINATES.handedness ||
    BASIC_TOOLS_COORDINATES.upAxis !== CONSTRAINT_COORDINATES.upAxis ||
    BASIC_TOOLS_COORDINATES.lengthUnit !== CONSTRAINT_COORDINATES.lengthUnit ||
    BASIC_TOOLS_COORDINATES.angleUnit !== CONSTRAINT_COORDINATES.angleUnit
  ) {
    addIssue(
      issues,
      CODE.INVALID_COORDINATE,
      "coordinates",
      "Shared coordinate system is incompatible.",
    );
  }

  if (
    new Set(CONSTRAINT_TYPES).size !== CONSTRAINT_TYPES.length ||
    CONSTRAINT_TYPES.some(
      (type) =>
        !CONSTRAINT_DEFINITIONS[type] ||
        CONSTRAINT_DEFINITIONS[type].type !== type,
    )
  ) {
    addIssue(
      issues,
      CODE.INVALID_TYPE,
      "definitions",
      "Constraint definitions are incomplete or duplicated.",
    );
  }

  if (
    !Number.isSafeInteger(LIMITS.maximumConstraints) ||
    LIMITS.maximumConstraints < 1 ||
    !Number.isSafeInteger(LIMITS.maximumConstraintsPerEntity) ||
    LIMITS.maximumConstraintsPerEntity < 1 ||
    LIMITS.maximumConstraintsPerEntity > LIMITS.maximumConstraints
  ) {
    addIssue(
      issues,
      CODE.RESOURCE_LIMIT,
      "limits",
      "Constraint resource configuration is invalid.",
    );
  }

  if (!inspectConstraintRestrictions().valid) {
    addIssue(
      issues,
      CODE.EXECUTION_DISABLED,
      "capabilities",
      "Restricted capabilities are not safely disabled.",
    );
  }

  return report(issues, {
    supportedTypeCount: CONSTRAINT_TYPES.length,

    dependencyContractsVerified: false,

    technicalAcceptancePassed: false,
  });
}

// ============================================================
// 33. INTEGRATION DIAGNOSTICS
// ============================================================

export function createConstraintTypesDiagnostics() {
  return freezeDeep({
    version: CONSTRAINT_TYPES_VERSION,

    phase: CONSTRAINT_TYPES_PHASE,

    contractVersion: CONSTRAINT_CONTRACT_VERSION,

    mode: CONSTRAINT_MODE,

    status: "integration-unverified",

    coordinates: CONSTRAINT_COORDINATES,

    definitions: CONSTRAINT_DEFINITIONS,

    limits: CONSTRAINT_LIMITS,

    supportedTypes: CONSTRAINT_TYPES,

    dependencies: inspectConstraintDependencies(),

    restrictions: inspectConstraintRestrictions(),

    compatibility: validateConstraintTypesCompatibility(),

    solver: createConstraintSolverContract(),

    structuralValidationSupported: true,

    directConflictDetectionSupported: true,

    globalConflictAnalysisVerified: false,

    degreesOfFreedomAnalysisVerified: false,

    runtimeVerified: false,

    technicalAcceptancePassed: false,

    solverEnabled: false,

    executionEnabled: false,
  });
}

// ============================================================
// 34. ISOLATED FIXTURE HELPERS
// ============================================================

function createFixtureEntity({
  id,
  type = "line",
  parameters = {
    start: [0, 0],
    end: [10, 0],
  },
  revision = 0,
  visible = true,
  locked = false,
}) {
  return {
    id,

    sketchId: "fixture-sketch",

    planeId: "fixture-plane",

    type,

    contractVersion: 1,

    revision,

    status: "defined",

    parameters,

    metadata: {
      name: "Fixture entity",
      description: "",
      createdAt: null,
      updatedAt: null,
      createdBy: null,
      source: "fixture",
    },

    constraintIds: [],

    construction: false,

    visible,

    locked,

    lengthUnit: "mm",

    angleUnit: "rad",

    executionEnabled: false,
  };
}

function createFixtureSnapshot() {
  return {
    sketchId: "fixture-sketch",

    sketchRevision: 0,

    planeRevision: 0,

    plane: {
      id: "fixture-plane",

      type: "XZ",

      origin: [0, 0, 0],

      u: [1, 0, 0],

      v: [0, 0, -1],

      normal: [0, 1, 0],

      lengthUnit: "mm",

      handedness: "right",

      upAxis: "Y",
    },

    coordinates: {
      ...CONSTRAINT_COORDINATES,
    },

    entities: [
      createFixtureEntity({
        id: "line-a",
      }),

      createFixtureEntity({
        id: "line-b",

        parameters: {
          start: [0, 0],
          end: [0, 10],
        },
      }),

      createFixtureEntity({
        id: "circle-a",

        type: "circle",

        parameters: {
          center: [5, 5],
          radius: 5,
        },
      }),

      createFixtureEntity({
        id: "circle-b",

        type: "circle",

        parameters: {
          center: [15, 5],
          radius: 5,
        },
      }),
    ],
  };
}

function fixtureEntityReference(entityId) {
  return createConstraintEntityReference({
    entityId,

    expectedEntityRevision: 0,
  });
}

function fixturePointReference(entityId, role = "start") {
  return createConstraintPointReference({
    entityId,

    role,

    expectedEntityRevision: 0,
  });
}

function fixtureInput(overrides = {}) {
  return {
    id: "constraint-a",

    sketchId: "fixture-sketch",

    planeId: "fixture-plane",

    expectedSketchRevision: 0,

    expectedPlaneRevision: 0,

    references: [fixtureEntityReference("line-a")],

    ...overrides,
  };
}

function fixtureHorizontal(overrides = {}) {
  return createHorizontalConstraint(fixtureInput(overrides));
}

function fixtureDistance(overrides = {}) {
  return createDistanceConstraint(
    fixtureInput({
      references: [
        fixturePointReference("line-a", "start"),

        fixturePointReference("line-a", "end"),
      ],

      parameters: {
        value: 10,
        unit: "mm",
      },

      ...overrides,
    }),
  );
}

// ============================================================
// 35. ISOLATED PURE-FUNCTION SELF-CHECKS
// ============================================================

export function runConstraintTypesSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        name,

        passed,

        status: passed ? "passed" : "failed",
      });
    } catch (error) {
      checks.push({
        name,

        passed: false,

        status: "failed",

        message: error.message,
      });
    }
  }

  check(
    "All eleven constraint types defined",
    () => CONSTRAINT_TYPES.length === 11,
  );

  check(
    "Unique constraint type identifiers",
    () => new Set(CONSTRAINT_TYPES).size === 11,
  );

  check(
    "Geometric category lookup",
    () =>
      getConstraintTypesByCategory(CONSTRAINT_CATEGORY.GEOMETRIC).length === 7,
  );

  check(
    "Dimensional category lookup",
    () =>
      getConstraintTypesByCategory(CONSTRAINT_CATEGORY.DIMENSIONAL).length ===
      3,
  );

  check(
    "Unknown constraint type rejected",
    () => getConstraintDefinition("unsupported") === null,
  );

  check(
    "Horizontal descriptor creation",
    () => validateConstraintDescriptor(fixtureHorizontal()).valid,
  );

  check(
    "Vertical descriptor creation",
    () =>
      validateConstraintDescriptor(createVerticalConstraint(fixtureInput()))
        .valid,
  );

  check(
    "Coincident descriptor creation",
    () =>
      validateConstraintDescriptor(
        createCoincidentConstraint(
          fixtureInput({
            references: [
              fixturePointReference("line-a"),
              fixturePointReference("line-b"),
            ],
          }),
        ),
      ).valid,
  );

  check(
    "Parallel descriptor creation",
    () =>
      validateConstraintDescriptor(
        createParallelConstraint(
          fixtureInput({
            references: [
              fixtureEntityReference("line-a"),
              fixtureEntityReference("line-b"),
            ],
          }),
        ),
      ).valid,
  );

  check(
    "Perpendicular descriptor creation",
    () =>
      validateConstraintDescriptor(
        createPerpendicularConstraint(
          fixtureInput({
            references: [
              fixtureEntityReference("line-a"),
              fixtureEntityReference("line-b"),
            ],
          }),
        ),
      ).valid,
  );

  check(
    "Equal descriptor creation",
    () =>
      validateConstraintDescriptor(
        createEqualConstraint(
          fixtureInput({
            references: [
              fixtureEntityReference("line-a"),
              fixtureEntityReference("line-b"),
            ],
          }),
        ),
      ).valid,
  );

  check(
    "Distance descriptor creation",
    () => validateConstraintDescriptor(fixtureDistance()).valid,
  );

  check(
    "Angle descriptor creation",
    () =>
      validateConstraintDescriptor(
        createAngleConstraint(
          fixtureInput({
            references: [
              fixtureEntityReference("line-a"),
              fixtureEntityReference("line-b"),
            ],

            parameters: {
              value: Math.PI / 2,
              unit: "rad",
            },
          }),
        ),
      ).valid,
  );

  check(
    "Radius descriptor creation",
    () =>
      validateConstraintDescriptor(
        createRadiusConstraint(
          fixtureInput({
            references: [fixtureEntityReference("circle-a")],

            parameters: {
              value: 5,
              unit: "mm",
            },
          }),
        ),
      ).valid,
  );

  check(
    "Fixed point descriptor creation",
    () =>
      validateConstraintDescriptor(
        createFixedConstraint(
          fixtureInput({
            references: [fixturePointReference("line-a")],

            parameters: {
              position: [0, 0],
              unit: "mm",
            },
          }),
        ),
      ).valid,
  );

  check(
    "Tangent descriptor creation",
    () =>
      validateConstraintDescriptor(
        createTangentConstraint(
          fixtureInput({
            references: [
              fixtureEntityReference("line-a"),
              fixtureEntityReference("circle-a"),
            ],

            parameters: {
              mode: "unspecified",
            },
          }),
        ),
      ).valid,
  );

  check("Immutable descriptor and nested references", () => {
    const descriptor = fixtureHorizontal();

    return (
      Object.isFrozen(descriptor) &&
      Object.isFrozen(descriptor.references) &&
      Object.isFrozen(descriptor.references[0].reference)
    );
  });

  check("Factory preserves caller-owned input", () => {
    const input = fixtureInput();

    const before = canonicalString(input);

    createHorizontalConstraint(input);

    return canonicalString(input) === before && !Object.isFrozen(input);
  });

  check(
    "Negative distance rejected",
    () =>
      !validateConstraintParameters(CONSTRAINT_TYPE.DISTANCE, {
        value: -1,
        unit: "mm",
      }).valid,
  );

  check(
    "Zero distance rejected",
    () =>
      !validateConstraintParameters(CONSTRAINT_TYPE.DISTANCE, {
        value: 0,
        unit: "mm",
      }).valid,
  );

  check(
    "Incorrect distance unit rejected",
    () =>
      !validateConstraintParameters(CONSTRAINT_TYPE.DISTANCE, {
        value: 10,
        unit: "cm",
      }).valid,
  );

  check(
    "Degrees rejected in angle contract",
    () =>
      !validateConstraintParameters(CONSTRAINT_TYPE.ANGLE, {
        value: 90,
        unit: "deg",
      }).valid,
  );

  check(
    "Full revolution angle rejected",
    () =>
      !validateConstraintParameters(CONSTRAINT_TYPE.ANGLE, {
        value: TWO_PI,
        unit: "rad",
      }).valid,
  );

  check(
    "Zero directed angle accepted",
    () =>
      validateConstraintParameters(CONSTRAINT_TYPE.ANGLE, {
        value: 0,
        unit: "rad",
      }).valid,
  );

  check(
    "Non-finite radius rejected",
    () =>
      !validateConstraintParameters(CONSTRAINT_TYPE.RADIUS, {
        value: Infinity,
        unit: "mm",
      }).valid,
  );

  check(
    "Radius upper bound enforced",
    () =>
      !validateConstraintParameters(CONSTRAINT_TYPE.RADIUS, {
        value: LIMITS.maximumRadius + 1,
        unit: "mm",
      }).valid,
  );

  check(
    "Invalid fixed coordinate rejected",
    () =>
      !validateConstraintParameters(CONSTRAINT_TYPE.FIXED, {
        position: [Infinity, 0],
        unit: "mm",
      }).valid,
  );

  check(
    "Three-dimensional fixed point rejected",
    () =>
      !validateConstraintParameters(CONSTRAINT_TYPE.FIXED, {
        position: [0, 0, 0],
        unit: "mm",
      }).valid,
  );

  check(
    "Unexpected parameter rejected",
    () =>
      !validateConstraintParameters(CONSTRAINT_TYPE.HORIZONTAL, { value: 1 })
        .valid,
  );

  check(
    "Invalid tangent mode rejected",
    () =>
      !validateConstraintParameters(CONSTRAINT_TYPE.TANGENT, {
        mode: "unknown",
      }).valid,
  );

  check(
    "Explicit dimensional target required",
    () =>
      !tryCreateDistanceConstraint(
        fixtureInput({
          references: [
            fixturePointReference("line-a", "start"),

            fixturePointReference("line-a", "end"),
          ],
        }),
      ).ok,
  );

  check("Duplicate reference rejected", () => {
    const reference = fixtureEntityReference("line-a");

    return !validateConstraintReferences(CONSTRAINT_TYPE.PARALLEL, [
      reference,
      reference,
    ]).valid;
  });

  check(
    "Incorrect reference count rejected",
    () =>
      !validateConstraintReferences(CONSTRAINT_TYPE.PARALLEL, [
        fixtureEntityReference("line-a"),
      ]).valid,
  );

  check(
    "Incorrect reference type rejected",
    () =>
      !validateConstraintReferences(CONSTRAINT_TYPE.HORIZONTAL, [
        fixturePointReference("line-a"),
      ]).valid,
  );

  check(
    "Invalid entity revision rejected",
    () =>
      !validateConstraintReference({
        reference: fixtureEntityReference("line-a").reference,

        expectedEntityRevision: -1,
      }).valid,
  );

  check(
    "Canonical sketch snapshot accepted",
    () => validateConstraintSketchSnapshot(createFixtureSnapshot()).valid,
  );

  check(
    "Horizontal line compatibility",
    () =>
      validateConstraintRevisionCompatibility(
        fixtureHorizontal(),
        createFixtureSnapshot(),
      ).valid,
  );

  check(
    "Horizontal circle rejected",
    () =>
      !validateConstraintRevisionCompatibility(
        fixtureHorizontal({
          references: [fixtureEntityReference("circle-a")],
        }),
        createFixtureSnapshot(),
      ).valid,
  );

  check(
    "Radius on line rejected",
    () =>
      !validateConstraintRevisionCompatibility(
        createRadiusConstraint(
          fixtureInput({
            parameters: {
              value: 5,
              unit: "mm",
            },
          }),
        ),
        createFixtureSnapshot(),
      ).valid,
  );

  check(
    "Equal line and circle rejected",
    () =>
      !validateConstraintRevisionCompatibility(
        createEqualConstraint(
          fixtureInput({
            references: [
              fixtureEntityReference("line-a"),
              fixtureEntityReference("circle-a"),
            ],
          }),
        ),
        createFixtureSnapshot(),
      ).valid,
  );

  check(
    "Equal circular radii contract accepted",
    () =>
      validateConstraintRevisionCompatibility(
        createEqualConstraint(
          fixtureInput({
            references: [
              fixtureEntityReference("circle-a"),
              fixtureEntityReference("circle-b"),
            ],
          }),
        ),
        createFixtureSnapshot(),
      ).valid,
  );

  check(
    "Line-circle tangent contract accepted",
    () =>
      validateConstraintRevisionCompatibility(
        createTangentConstraint(
          fixtureInput({
            references: [
              fixtureEntityReference("line-a"),
              fixtureEntityReference("circle-a"),
            ],

            parameters: {
              mode: "unspecified",
            },
          }),
        ),
        createFixtureSnapshot(),
      ).valid,
  );

  check(
    "Line-line tangent contract rejected",
    () =>
      !validateConstraintRevisionCompatibility(
        createTangentConstraint(
          fixtureInput({
            references: [
              fixtureEntityReference("line-a"),
              fixtureEntityReference("line-b"),
            ],

            parameters: {
              mode: "unspecified",
            },
          }),
        ),
        createFixtureSnapshot(),
      ).valid,
  );

  check(
    "External line-circle tangency rejected",
    () =>
      !validateConstraintRevisionCompatibility(
        createTangentConstraint(
          fixtureInput({
            references: [
              fixtureEntityReference("line-a"),
              fixtureEntityReference("circle-a"),
            ],

            parameters: {
              mode: "external",
            },
          }),
        ),
        createFixtureSnapshot(),
      ).valid,
  );

  check("Hidden entity rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.entities[0].visible = false;

    return !validateConstraintRevisionCompatibility(
      fixtureHorizontal(),
      snapshot,
    ).valid;
  });

  check("Locked entity rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.entities[0].locked = true;

    return !validateConstraintRevisionCompatibility(
      fixtureHorizontal(),
      snapshot,
    ).valid;
  });

  check("Stale sketch revision rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.sketchRevision = 1;

    return !validateConstraintRevisionCompatibility(
      fixtureHorizontal(),
      snapshot,
    ).valid;
  });

  check("Stale plane revision rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.planeRevision = 1;

    return !validateConstraintRevisionCompatibility(
      fixtureHorizontal(),
      snapshot,
    ).valid;
  });

  check("Stale entity revision rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.entities[0].revision = 1;

    return !validateConstraintRevisionCompatibility(
      fixtureHorizontal(),
      snapshot,
    ).valid;
  });

  check("Missing referenced entity rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.entities.shift();

    return !validateConstraintRevisionCompatibility(
      fixtureHorizontal(),
      snapshot,
    ).valid;
  });

  check(
    "Cross-plane constraint rejected",
    () =>
      !validateConstraintRevisionCompatibility(
        fixtureHorizontal({
          planeId: "another-plane",
        }),
        createFixtureSnapshot(),
      ).valid,
  );

  check("Duplicate snapshot entity rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.entities.push(cloneData(snapshot.entities[0]));

    return !validateConstraintSketchSnapshot(snapshot).valid;
  });

  check(
    "Deterministic constraint signature",
    () =>
      createConstraintSignature(fixtureDistance()) ===
      createConstraintSignature(fixtureDistance()),
  );

  check("Signature ignores descriptor identity", () =>
    areConstraintsEquivalent(
      fixtureDistance(),
      fixtureDistance({
        id: "constraint-b",
      }),
    ),
  );

  check("Symmetric reference ordering normalized", () => {
    const first = fixtureDistance();

    const second = fixtureDistance({
      id: "constraint-b",

      references: [...first.references].reverse(),
    });

    return areConstraintsEquivalent(first, second);
  });

  check("Directed angle reference ordering preserved", () => {
    const references = [
      fixtureEntityReference("line-a"),
      fixtureEntityReference("line-b"),
    ];

    const first = createAngleConstraint(
      fixtureInput({
        references,

        parameters: {
          value: Math.PI / 2,
          unit: "rad",
        },
      }),
    );

    const second = createAngleConstraint(
      fixtureInput({
        id: "constraint-b",

        references: [...references].reverse(),

        parameters: {
          value: Math.PI / 2,
          unit: "rad",
        },
      }),
    );

    return !areConstraintsEquivalent(first, second);
  });

  check("Duplicate constraint identifier rejected", () => {
    const descriptor = fixtureHorizontal();

    return !validateConstraintCollection([descriptor, descriptor]).valid;
  });

  check(
    "Equivalent active constraint rejected",
    () =>
      !validateConstraintCollection([
        fixtureDistance(),

        fixtureDistance({
          id: "constraint-b",
        }),
      ]).valid,
  );

  check("Conflicting dimensional target detected", () => {
    const validation = validateConstraintCollection([
      fixtureDistance(),

      fixtureDistance({
        id: "constraint-b",

        parameters: {
          value: 20,
          unit: "mm",
        },
      }),
    ]);

    return validation.issues.some(
      (entry) => entry.code === CODE.CONFLICTING_DIMENSION,
    );
  });

  check(
    "Tolerance-equivalent dimensions rejected",
    () =>
      !validateConstraintCollection([
        fixtureDistance(),

        fixtureDistance({
          id: "constraint-b",

          parameters: {
            value: 10 + LIMITS.linearTolerance / 2,

            unit: "mm",
          },
        }),
      ]).valid,
  );

  check(
    "Archived relationship does not block active descriptor",
    () =>
      validateConstraintCollection([
        fixtureDistance(),

        fixtureDistance({
          id: "constraint-b",

          status: CONSTRAINT_STATUS.ARCHIVED,
        }),
      ]).valid,
  );

  check(
    "Collection resource limit enforced",
    () =>
      !validateConstraintResourceBudget({
        constraints: LIMITS.maximumConstraints + 1,
      }).valid,
  );

  check(
    "Per-entity resource limit enforced",
    () =>
      !validateConstraintResourceBudget({
        constraintsPerEntity: LIMITS.maximumConstraintsPerEntity + 1,
      }).valid,
  );

  check(
    "Invalid metadata timestamp rejected",
    () =>
      !validateConstraintMetadata({
        ...CONSTRAINT_METADATA_DEFAULTS,

        createdAt: "invalid-date",
      }).valid,
  );

  check("Cyclic payload rejected", () => {
    const value = {};

    value.self = value;

    return !validateConstraintSerializableData(value).valid;
  });

  check(
    "Function payload rejected",
    () =>
      !validateConstraintSerializableData({
        callback: () => true,
      }).valid,
  );

  check(
    "Constraint execution flag tampering rejected",
    () =>
      !validateConstraintDescriptor({
        ...fixtureHorizontal(),

        executionEnabled: true,
      }).valid,
  );

  check(
    "Constraint satisfaction remains unknown",
    () => fixtureHorizontal().satisfied === null,
  );

  check(
    "Valid disabled solver contract",
    () =>
      validateConstraintSolverContract(createConstraintSolverContract()).valid,
  );

  check(
    "Enabled solver contract rejected",
    () =>
      !validateConstraintSolverContract({
        ...createConstraintSolverContract(),

        solverEnabled: true,
      }).valid,
  );

  check(
    "Constraint solving blocked",
    () => solveConstraints().status === CONSTRAINT_STATUS.BLOCKED,
  );

  check(
    "Constraint application blocked",
    () => applyConstraint().status === CONSTRAINT_STATUS.BLOCKED,
  );

  check(
    "Constraint removal blocked",
    () => removeConstraint().status === CONSTRAINT_STATUS.BLOCKED,
  );

  check(
    "Collection compatibility accepted",
    () =>
      validateConstraintCollectionCompatibility(
        [fixtureHorizontal()],
        createFixtureSnapshot(),
      ).valid,
  );

  check(
    "Restricted capabilities remain disabled",
    () => inspectConstraintRestrictions().valid,
  );

  check(
    "Shared configuration compatibility",
    () => validateConstraintTypesCompatibility().valid,
  );

  const passed = checks.filter((entry) => entry.passed).length;

  const failed = checks.length - passed;

  return freezeDeep({
    version: CONSTRAINT_TYPES_VERSION,

    phase: CONSTRAINT_TYPES_PHASE,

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

    isolatedChecksExecuted: true,

    applicationRuntimeVerified: false,

    technicalAcceptancePassed: false,

    solverEnabled: false,

    executionEnabled: false,
  });
}

// ============================================================
// 36. DIAGNOSTIC REPORT HELPERS
// ============================================================

export function getConstraintTypesFailedChecks(selfCheckReport) {
  return immutableData(
    (selfCheckReport?.checks ?? []).filter((entry) => entry.passed === false),
  );
}

export function serializeConstraintTypesReport(diagnosticReport) {
  return JSON.stringify(diagnosticReport, null, 2);
}

export function printConstraintTypesReport(
  diagnosticReport = runConstraintTypesSelfChecks(),
) {
  console.table(diagnosticReport.checks ?? []);

  console.log(diagnosticReport.summary ?? diagnosticReport);

  return diagnosticReport;
}

// ============================================================
// 37. DEFAULT SERVICE EXPORT
// ============================================================

const constraintTypesService = Object.freeze({
  version: CONSTRAINT_TYPES_VERSION,

  phase: CONSTRAINT_TYPES_PHASE,

  contractVersion: CONSTRAINT_CONTRACT_VERSION,

  mode: CONSTRAINT_MODE,

  types: CONSTRAINT_TYPES,

  categories: CONSTRAINT_CATEGORY,

  definitions: CONSTRAINT_DEFINITIONS,

  limits: CONSTRAINT_LIMITS,

  coordinates: CONSTRAINT_COORDINATES,

  getDefinition: getConstraintDefinition,

  getDefinitions: getConstraintDefinitions,

  getTypesByCategory: getConstraintTypesByCategory,

  getDefaultParameters: getConstraintDefaultParameters,

  isConstraintType,

  isDimensionalConstraint,

  validateSerializableData: validateConstraintSerializableData,

  validateParameters: validateConstraintParameters,

  createParameters: createConstraintParameters,

  validateMetadata: validateConstraintMetadata,

  createMetadata: createConstraintMetadata,

  createReference: createConstraintReference,

  tryCreateReference: tryCreateConstraintReference,

  createEntityReference: createConstraintEntityReference,

  createPointReference: createConstraintPointReference,

  validateReference: validateConstraintReference,

  validateReferences: validateConstraintReferences,

  createDescriptor: createConstraintDescriptor,

  tryCreateDescriptor: tryCreateConstraintDescriptor,

  validateDescriptor: validateConstraintDescriptor,

  createCoincident: createCoincidentConstraint,

  createHorizontal: createHorizontalConstraint,

  createVertical: createVerticalConstraint,

  createParallel: createParallelConstraint,

  createPerpendicular: createPerpendicularConstraint,

  createEqual: createEqualConstraint,

  createDistance: createDistanceConstraint,

  createAngle: createAngleConstraint,

  createRadius: createRadiusConstraint,

  createFixed: createFixedConstraint,

  createTangent: createTangentConstraint,

  validateEntityReference: validateConstraintEntityReference,

  validateEntityCombination: validateConstraintEntityCombination,

  createSignature: createConstraintSignature,

  createRelationshipSignature: createConstraintRelationshipSignature,

  areEquivalent: areConstraintsEquivalent,

  haveSameRelationship: haveSameConstraintRelationship,

  validateResourceBudget: validateConstraintResourceBudget,

  createCollection: createConstraintCollection,

  tryCreateCollection: tryCreateConstraintCollection,

  validateCollection: validateConstraintCollection,

  createSketchSnapshot: createConstraintSketchSnapshot,

  tryCreateSketchSnapshot: tryCreateConstraintSketchSnapshot,

  validateSketchSnapshot: validateConstraintSketchSnapshot,

  validateRevisionCompatibility: validateConstraintRevisionCompatibility,

  validateCollectionCompatibility: validateConstraintCollectionCompatibility,

  getById: getConstraintById,

  getByType: getConstraintsByType,

  getByEntity: getConstraintsByEntity,

  getActiveConstraints,

  createSolverContract: createConstraintSolverContract,

  validateSolverContract: validateConstraintSolverContract,

  getExecutionStatus: getConstraintExecutionStatus,

  isSolverEnabled: isConstraintSolverEnabled,

  solve: solveConstraints,

  apply: applyConstraint,

  execute: executeConstraint,

  remove: removeConstraint,

  inspectDependencies: inspectConstraintDependencies,

  inspectRestrictions: inspectConstraintRestrictions,

  validateCompatibility: validateConstraintTypesCompatibility,

  diagnostics: createConstraintTypesDiagnostics,

  selfChecks: runConstraintTypesSelfChecks,

  getFailedChecks: getConstraintTypesFailedChecks,

  serializeReport: serializeConstraintTypesReport,

  printReport: printConstraintTypesReport,
});

export default constraintTypesService;

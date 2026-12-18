/**
 * JewelCAD Studio
 *
 * Phase 5 — Basic CAD Tools
 * Step 5.7.2 — Sketch Diagnostics
 *
 * Pure, read-only, preview-only diagnostic service.
 *
 * Coordinates:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * No active CAD execution, geometry generation,
 * Zustand mutation, constraint solving, snapping
 * execution or project persistence.
 */

import * as basicToolsConfig from "../config/basicToolsConfig.js";

import * as basicToolsConstants from "../constants/basicToolsConstants.js";

import * as basicToolsUtils from "./basicToolsUtils.js";

import * as basicToolsDiagnostics from "./basicToolsDiagnostics.js";

import * as sketchTypes from "../sketch/sketchTypes.js";

import * as sketchUtils from "../sketch/sketchUtils.js";

import * as linePrimitive from "../sketch/primitives/line.js";

import * as polylinePrimitive from "../sketch/primitives/polyline.js";

import * as circlePrimitive from "../sketch/primitives/circle.js";

import * as arcPrimitive from "../sketch/primitives/arc.js";

import * as ellipsePrimitive from "../sketch/primitives/ellipse.js";

import * as splinePrimitive from "../sketch/primitives/spline.js";

import * as snapConfig from "../snapping/snapConfig.js";

import * as snapUtils from "../snapping/snapUtils.js";

import * as snapEngine from "../snapping/snapEngine.js";

import * as constraintTypes from "../constraints/constraintTypes.js";

import * as constraintValidation from "../constraints/constraintValidation.js";

/* =========================================================
 * 01. MODULE METADATA
 * ======================================================= */

export const SKETCH_DIAGNOSTICS_VERSION = "1.0.0";

export const SKETCH_DIAGNOSTICS_PHASE = "5.7.2";

export const SKETCH_DIAGNOSTICS_CONTRACT_VERSION = 1;

export const SKETCH_DIAGNOSTICS_MODE = "read-only-preview";

export const SKETCH_DIAGNOSTICS_EXECUTION_ENABLED = false;

export const SKETCH_DIAGNOSTICS_MUTATION_ENABLED = false;

export const SKETCH_DIAGNOSTICS_ACCEPTANCE_ENABLED = false;

/* =========================================================
 * 02. DIAGNOSTIC CONSTANTS
 * ======================================================= */

export const SKETCH_DIAGNOSTIC_STATUS = Object.freeze({
  PASSED: "passed",
  FAILED: "failed",
  WARNING: "warning",
  SKIPPED: "skipped",
  UNVERIFIED: "unverified",
});

export const SKETCH_DIAGNOSTIC_CATEGORY = Object.freeze({
  DEPENDENCIES: "dependencies",
  CONFIGURATION: "configuration",
  DOCUMENT: "document",
  ENTITY: "entity",
  PRIMITIVES: "primitives",
  COORDINATES: "coordinates",
  PLANES: "planes",
  PARAMETERS: "parameters",
  DEGENERACY: "degeneracy",
  PROFILE: "profile",
  INTERSECTION: "intersection",
  PREVIEW: "preview",
  RESOURCES: "resources",
  REVISION: "revision",
  SELECTION: "selection",
  SNAPPING: "snapping",
  CONSTRAINTS: "constraints",
  STORE: "store",
  HOOKS: "hooks",
  COMPONENTS: "components",
  THEME: "theme",
  RESTRICTIONS: "restrictions",
  INTEGRATION: "integration",
  ACCEPTANCE: "acceptance",
  SELF_CHECKS: "self-checks",
});

export const SKETCH_DIAGNOSTIC_ERROR = Object.freeze({
  INVALID_INPUT: "invalid-input",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_DOCUMENT: "invalid-document",
  INVALID_ENTITY: "invalid-entity",
  INVALID_POINT: "invalid-point",
  INVALID_PLANE: "invalid-plane",
  INVALID_PREVIEW: "invalid-preview",
  INVALID_REPORT: "invalid-report",
  INVALID_SELECTION: "invalid-selection",
  INVALID_REVISION: "invalid-revision",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  DUPLICATE_POINT: "duplicate-point",
  DEGENERATE_GEOMETRY: "degenerate-geometry",
  SELF_INTERSECTION: "self-intersection",
  COLLINEAR_OVERLAP: "collinear-overlap",
  STALE_REVISION: "stale-revision",
  STALE_SELECTION: "stale-selection",
  MISSING_REFERENCE: "missing-reference",
  CONSTRAINT_CONFLICT: "constraint-conflict",
  RESOURCE_LIMIT: "resource-limit",
  NON_SERIALIZABLE: "non-serializable",
  MISSING_DEPENDENCY: "missing-dependency",
  UNSUPPORTED_CONTRACT: "unsupported-contract",
  RESTRICTED_CAPABILITY: "restricted-capability",
  INTEGRATION_UNVERIFIED: "integration-unverified",
  DIAGNOSTIC_EXCEPTION: "diagnostic-exception",
});

const STATUS_VALUES = Object.freeze(Object.values(SKETCH_DIAGNOSTIC_STATUS));

const CATEGORY_VALUES = Object.freeze(
  Object.values(SKETCH_DIAGNOSTIC_CATEGORY),
);

const PRIMITIVE_TYPES = Object.freeze([
  "line",
  "polyline",
  "circle",
  "arc",
  "ellipse",
  "spline",
]);

const EMPTY_ARRAY = Object.freeze([]);

/* =========================================================
 * 03. RESOURCE LIMITS
 * ======================================================= */

export const SKETCH_DIAGNOSTICS_LIMITS = Object.freeze({
  maximumDiagnostics: 250,
  maximumIdentifierLength: 128,
  maximumEntities: 2000,
  maximumPointsPerEntity: 1000,
  maximumPreviewObjects: 2000,
  maximumPreviewVertices: 250000,
  maximumVerticesPerEntity: 4096,
  maximumPreviewSegments: 512,
  maximumConstraints: 2000,
  maximumConstraintsPerEntity: 32,
  maximumSelectedEntities: 1000,
  maximumSnapCandidates: 1000,
  maximumIntersectionPairs: 50000,
  maximumDuplicateComparisons: 500000,
  maximumReportedFindings: 100,
  maximumCoordinateMagnitude: 100000,
  maximumDocumentBytes: 4194304,
  maximumReportBytes: 1048576,
  maximumDetailsBytes: 16384,
  maximumSelfChecks: 100,
  minimumSegmentLength: 0.001,
  minimumArea: 0.000001,
  pointTolerance: 0.000001,
  linearTolerance: 0.000001,
  angularTolerance: 0.000001,
  intersectionTolerance: 0.00001,
});

export const SKETCH_DIAGNOSTICS_COORDINATES = Object.freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
  defaultPlane: "XZ",
  supportedPlanes: Object.freeze(["XY", "XZ", "YZ"]),
});

export const SKETCH_DIAGNOSTICS_DEFAULT_OPTIONS = Object.freeze({
  includeDependencies: true,
  includeConfiguration: true,
  includePrimitives: true,
  includeDocument: true,
  includeProfiles: true,
  includePreviews: true,
  includeSelection: true,
  includeSnapping: true,
  includeConstraints: true,
  includeIntegration: true,
  includeSelfChecks: true,
  maximumDiagnostics: 250,
});

/* =========================================================
 * 04. RESTRICTED CAPABILITIES
 * ======================================================= */

export const SKETCH_DIAGNOSTICS_RESTRICTIONS = Object.freeze({
  sketchPrimitiveExecution: false,
  sketchInteraction: false,
  commandExecution: false,
  commandRegistration: false,
  transformCommandExecution: false,
  objectCommandExecution: false,
  arrayCommandExecution: false,
  commandHistoryExecution: false,
  snappingExecution: false,
  snappingApplication: false,
  constraintSolving: false,
  workspaceIntegration: false,
  workspaceMutation: false,
  zustandMutation: false,
  previewGeometryExecution: false,
  geometryGeneration: false,
  exactCadModeling: false,
  geometryWorkerExecution: false,
  openCascadeExecution: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
  automaticTechnicalAcceptance: false,
});

const REQUIRED_UPSTREAM_DISABLED_FLAGS = Object.freeze([
  "sketchPrimitiveExecution",
  "sketchInteraction",
  "commandExecution",
  "transformCommandExecution",
  "objectCommandExecution",
  "arrayCommandExecution",
  "commandHistoryExecution",
  "snappingExecution",
  "constraintSolving",
  "workspaceIntegration",
  "previewGeometryExecution",
  "exactCadModeling",
  "geometryWorkerExecution",
  "openCascadeExecution",
  "geometryExport",
  "manufacturingValidation",
  "projectPersistence",
  "projectIntegration",
  "backendIntegration",
]);

/* =========================================================
 * 05. BASIC HELPERS
 * ======================================================= */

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

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function compareText(first, second) {
  return first < second ? -1 : first > second ? 1 : 0;
}

function freezeOwnedData(value) {
  if (value !== null && typeof value === "object") {
    for (const key of Object.keys(value)) {
      freezeOwnedData(value[key]);
    }

    Object.freeze(value);
  }

  return value;
}

function safeErrorMessage(error) {
  return String(
    error instanceof Error ? error.message : "Unexpected diagnostic error",
  ).slice(0, 1024);
}

function getByteLength(text) {
  return new TextEncoder().encode(text).byteLength;
}

function isBoundedString(value, maximumLength = 1024) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= maximumLength
  );
}

export function isSketchDiagnosticIdentifier(value) {
  return (
    typeof value === "string" &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value) &&
    !["__proto__", "constructor", "prototype"].includes(value)
  );
}

/* =========================================================
 * 06. ERROR AND VALIDATION REPORTS
 * ======================================================= */

export class SketchDiagnosticError extends Error {
  constructor(code, message) {
    super(message);

    this.name = "SketchDiagnosticError";
    this.code = code;
  }
}

function createIssue(code, path, message) {
  return {
    code,
    path,
    message,
    severity: "error",
  };
}

function createValidationReport(issues = [], details = {}) {
  return freezeOwnedData({
    ...details,

    valid: issues.length === 0,

    issueCount: issues.length,

    issues,

    executionEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,

    exactGeometryVerified: false,

    technicallyAccepted: false,
  });
}

/* =========================================================
 * 07. SERIALIZABLE DATA VALIDATION
 * ======================================================= */

export function validateSketchDiagnosticData(
  value,
  { maximumBytes = SKETCH_DIAGNOSTICS_LIMITS.maximumDocumentBytes } = {},
) {
  try {
    if (
      !Number.isSafeInteger(maximumBytes) ||
      maximumBytes <= 0 ||
      maximumBytes > SKETCH_DIAGNOSTICS_LIMITS.maximumDocumentBytes
    ) {
      return false;
    }

    const validator = sketchTypes.validateSketchSerializableData;

    if (typeof validator !== "function") {
      return false;
    }

    const report = validator(value, {
      maximumBytes,
    });

    if (report?.valid !== true || report?.complete === false) {
      return false;
    }

    const serialized = JSON.stringify(value);

    return (
      typeof serialized === "string" &&
      getByteLength(serialized) <= maximumBytes
    );
  } catch {
    return false;
  }
}

function cloneSerializableData(
  value,
  maximumBytes = SKETCH_DIAGNOSTICS_LIMITS.maximumDocumentBytes,
) {
  if (!validateSketchDiagnosticData(value, { maximumBytes })) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.NON_SERIALIZABLE,
      "Invalid or oversized diagnostic data.",
    );
  }

  return freezeOwnedData(JSON.parse(JSON.stringify(value)));
}

/* =========================================================
 * 08. DIAGNOSTIC IDENTIFIER FACTORY
 * ======================================================= */

export function createSketchDiagnosticIdentifier(category, key) {
  if (
    !CATEGORY_VALUES.includes(category) ||
    !isSketchDiagnosticIdentifier(key)
  ) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_IDENTIFIER,
      "Invalid diagnostic identifier.",
    );
  }

  const id = `sketch:${category}:${key}`;

  if (!isSketchDiagnosticIdentifier(id)) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_IDENTIFIER,
      "Diagnostic identifier is too long.",
    );
  }

  return id;
}

/* =========================================================
 * 09. DIAGNOSTIC DESCRIPTOR CONTRACT
 * ======================================================= */

export function validateSketchDiagnosticDescriptor(descriptor) {
  if (
    !isPlainObject(descriptor) ||
    !validateSketchDiagnosticData(descriptor, { maximumBytes: 20480 })
  ) {
    return false;
  }

  const expectedKeys = [
    "id",
    "phase",
    "contractVersion",
    "category",
    "label",
    "status",
    "severity",
    "message",
    "verificationLevel",
    "details",
    "executionEnabled",
    "mutationEnabled",
    "technicalAcceptanceGranted",
  ];

  if (
    Object.keys(descriptor).length !== expectedKeys.length ||
    !expectedKeys.every((key) => hasOwn(descriptor, key))
  ) {
    return false;
  }

  return (
    isSketchDiagnosticIdentifier(descriptor.id) &&
    descriptor.id.startsWith(`sketch:${descriptor.category}:`) &&
    descriptor.phase === SKETCH_DIAGNOSTICS_PHASE &&
    descriptor.contractVersion === 1 &&
    CATEGORY_VALUES.includes(descriptor.category) &&
    STATUS_VALUES.includes(descriptor.status) &&
    ["info", "warning", "error", "critical"].includes(descriptor.severity) &&
    [
      "contract",
      "pure-function",
      "integration",
      "browser-runtime",
      "technical-acceptance",
    ].includes(descriptor.verificationLevel) &&
    !(
      descriptor.status === "passed" &&
      ["browser-runtime", "technical-acceptance"].includes(
        descriptor.verificationLevel,
      )
    ) &&
    isBoundedString(descriptor.label, 160) &&
    isBoundedString(descriptor.message) &&
    validateSketchDiagnosticData(descriptor.details, {
      maximumBytes: SKETCH_DIAGNOSTICS_LIMITS.maximumDetailsBytes,
    }) &&
    descriptor.executionEnabled === false &&
    descriptor.mutationEnabled === false &&
    descriptor.technicalAcceptanceGranted === false
  );
}

export function createSketchDiagnosticDescriptor({
  category,
  key,
  label,
  status,
  message,
  severity,
  verificationLevel = "contract",
  details = null,
} = {}) {
  const descriptor = {
    id: createSketchDiagnosticIdentifier(category, key),

    phase: SKETCH_DIAGNOSTICS_PHASE,

    contractVersion: SKETCH_DIAGNOSTICS_CONTRACT_VERSION,

    category,

    label,

    status,

    severity:
      severity ??
      (status === "failed"
        ? "error"
        : status === "warning"
          ? "warning"
          : "info"),

    message,

    verificationLevel,

    details,

    executionEnabled: false,

    mutationEnabled: false,

    technicalAcceptanceGranted: false,
  };

  if (!validateSketchDiagnosticDescriptor(descriptor)) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_INPUT,
      "Invalid sketch diagnostic descriptor.",
    );
  }

  return cloneSerializableData(descriptor, 20480);
}

export function tryCreateSketchDiagnosticDescriptor(input) {
  try {
    return Object.freeze({
      ok: true,

      value: createSketchDiagnosticDescriptor(input),

      error: null,
    });
  } catch (error) {
    return Object.freeze({
      ok: false,

      value: null,

      error: safeErrorMessage(error),
    });
  }
}

/* =========================================================
 * 10. SHARED DIAGNOSTIC ADAPTER
 * ======================================================= */

export function toBasicToolsDiagnostic(diagnostic) {
  if (!validateSketchDiagnosticDescriptor(diagnostic)) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_INPUT,
      "Invalid sketch diagnostic.",
    );
  }

  /*
   * Shared Step 5.7.1 categories are narrower.
   * Preserve the original category in details.
   */

  const category =
    diagnostic.category === "acceptance"
      ? "acceptance"
      : diagnostic.category === "restrictions"
        ? "restrictions"
        : diagnostic.category === "self-checks"
          ? "self-checks"
          : "integration";

  const key = diagnostic.id.toLowerCase();

  return basicToolsDiagnostics.createDiagnosticDescriptor({
    key,

    category,

    label: diagnostic.label,

    status: diagnostic.status,

    severity: diagnostic.severity,

    message: diagnostic.message,

    verificationLevel: diagnostic.verificationLevel,

    details: {
      sourcePhase: SKETCH_DIAGNOSTICS_PHASE,

      sourceId: diagnostic.id,

      sourceCategory: diagnostic.category,
    },
  });
}

/* =========================================================
 * 11. SAFE DIAGNOSTIC EVALUATION
 * ======================================================= */

function runCheck(
  category,
  key,
  label,
  evaluator,
  verificationLevel = "contract",
) {
  const base = {
    category,
    key,
    label,
    verificationLevel,
  };

  try {
    const result = evaluator();

    if (typeof result === "boolean") {
      return createSketchDiagnosticDescriptor({
        ...base,

        status: result ? "passed" : "failed",

        message: result
          ? "Diagnostic condition satisfied."
          : "Diagnostic condition failed.",
      });
    }

    if (!isPlainObject(result) || !STATUS_VALUES.includes(result.status)) {
      return createSketchDiagnosticDescriptor({
        ...base,

        status: "unverified",

        message: "Unsupported diagnostic result contract.",
      });
    }

    return createSketchDiagnosticDescriptor({
      ...base,

      status: result.status,

      severity: result.severity,

      message: result.message ?? "Diagnostic completed.",

      details: result.details ?? null,
    });
  } catch (error) {
    return createSketchDiagnosticDescriptor({
      ...base,

      status: "failed",

      message: safeErrorMessage(error),
    });
  }
}

function unverified(
  category,
  key,
  label,
  message,
  verificationLevel = "integration",
) {
  return createSketchDiagnosticDescriptor({
    category,
    key,
    label,
    message,
    verificationLevel,
    status: "unverified",
  });
}

function skipped(category, key, label) {
  return createSketchDiagnosticDescriptor({
    category,
    key,
    label,
    status: "skipped",
    message: "Diagnostic omitted by options.",
  });
}

function inspectValidator(validator, ...args) {
  if (typeof validator !== "function") {
    return {
      status: "unverified",

      message: "Expected validator is unavailable.",
    };
  }

  const result = validator(...args);

  if (typeof result?.valid !== "boolean" || result?.complete === false) {
    return {
      status: "unverified",

      message: "Validation result is incomplete or unsupported.",
    };
  }

  return {
    status: result.valid ? "passed" : "failed",

    message: result.valid
      ? "Supplied descriptor accepted."
      : "Supplied descriptor rejected.",

    details: {
      issueCount: Number.isSafeInteger(result.issueCount)
        ? result.issueCount
        : null,

      exactGeometryVerified: false,
    },
  };
}

/* =========================================================
 * 12. OPTIONS VALIDATION
 * ======================================================= */

export function normalizeSketchDiagnosticOptions(options = {}) {
  if (
    !isPlainObject(options) ||
    !validateSketchDiagnosticData(options, { maximumBytes: 16384 })
  ) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_INPUT,
      "Invalid sketch diagnostic options.",
    );
  }

  const normalized = {
    ...SKETCH_DIAGNOSTICS_DEFAULT_OPTIONS,
  };

  for (const key of Object.keys(options)) {
    if (!hasOwn(normalized, key)) {
      throw new SketchDiagnosticError(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_INPUT,
        `Unknown diagnostic option: ${key}`,
      );
    }

    const value = options[key];

    if (key === "maximumDiagnostics") {
      if (
        !Number.isSafeInteger(value) ||
        value <= 0 ||
        value > SKETCH_DIAGNOSTICS_LIMITS.maximumDiagnostics
      ) {
        throw new SketchDiagnosticError(
          SKETCH_DIAGNOSTIC_ERROR.RESOURCE_LIMIT,
          "Invalid diagnostic capacity.",
        );
      }
    } else if (typeof value !== "boolean") {
      throw new SketchDiagnosticError(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_INPUT,
        `${key} must be a boolean.`,
      );
    }

    normalized[key] = value;
  }

  return Object.freeze(normalized);
}

/* =========================================================
 * 13. DEPENDENCY DIAGNOSTICS
 * ======================================================= */

const DEPENDENCIES = Object.freeze([
  {
    id: "basic-tools-config",
    module: basicToolsConfig,
    exports: [
      "BASIC_TOOLS_DEFAULT_CONFIG",
      "BASIC_TOOLS_COORDINATES",
      "BASIC_TOOLS_FEATURES",
    ],
  },

  {
    id: "basic-tools-constants",
    module: basicToolsConstants,
    exports: ["SKETCH_PRIMITIVE", "CONSTRUCTION_PLANE"],
  },

  {
    id: "basic-tools-utils",
    module: basicToolsUtils,
    exports: [
      "validateSerializablePayload",
      "validateResourceBudget",
      "getConstructionPlaneBasis",
    ],
  },

  {
    id: "basic-tools-diagnostics",
    module: basicToolsDiagnostics,
    exports: ["createDiagnosticDescriptor", "validateDiagnosticDescriptor"],
  },

  {
    id: "sketch-types",
    module: sketchTypes,
    exports: [
      "validateSketchDocument",
      "validateSketchEntity",
      "validateSketchPrimitiveParameters",
      "validateSketchConstructionPlane",
      "validateSketchPreviewDescriptor",
      "validateSketchPreviewCompatibility",
      "createSketchEntity",
      "createSketchDocument",
      "createSketchConstructionPlane",
      "getSketchPrimitiveDefaults",
    ],
  },

  {
    id: "sketch-utils",
    module: sketchUtils,
    exports: [],
  },

  {
    id: "line",
    module: linePrimitive,
    exports: [],
  },

  {
    id: "polyline",
    module: polylinePrimitive,
    exports: [],
  },

  {
    id: "circle",
    module: circlePrimitive,
    exports: [],
  },

  {
    id: "arc",
    module: arcPrimitive,
    exports: [],
  },

  {
    id: "ellipse",
    module: ellipsePrimitive,
    exports: [],
  },

  {
    id: "spline",
    module: splinePrimitive,
    exports: [],
  },

  {
    id: "snap-config",
    module: snapConfig,
    exports: [],
  },

  {
    id: "snap-utils",
    module: snapUtils,
    exports: [],
  },

  {
    id: "snap-engine",
    module: snapEngine,
    exports: [
      "validateSnapEngineCandidate",
      "validateSnapEngineResult",
      "validateSnapEngineRevisionToken",
    ],
  },

  {
    id: "constraint-types",
    module: constraintTypes,
    exports: [],
  },

  {
    id: "constraint-validation",
    module: constraintValidation,
    exports: [],
  },
]);

export function inspectSketchDiagnosticDependencies() {
  return Object.freeze(
    DEPENDENCIES.map((dependency) =>
      runCheck(
        "dependencies",

        dependency.id,

        `${dependency.id} dependency`,

        () => {
          const missing = dependency.exports.filter(
            (name) => !hasOwn(dependency.module, name),
          );

          if (missing.length > 0) {
            return {
              status: "failed",

              message: "Required dependency exports are missing.",

              details: {
                missingExports: missing,
              },
            };
          }

          if (dependency.exports.length === 0) {
            return {
              status: "unverified",

              message:
                "Module loaded; semantic export contract remains unverified.",

              details: {
                moduleLoaded: true,

                exportCount: Object.keys(dependency.module).length,

                semanticCompatibilityVerified: false,
              },
            };
          }

          return {
            status: "passed",

            message: "Expected dependency exports are available.",

            details: {
              moduleLoaded: true,

              semanticCompatibilityVerified: false,
            },
          };
        },
      ),
    ),
  );
}

/* =========================================================
 * 14. POINT AND VECTOR VALIDATION
 * ======================================================= */

export function isSketchDiagnosticPoint(point) {
  return (
    Array.isArray(point) &&
    point.length === 2 &&
    hasOwn(point, 0) &&
    hasOwn(point, 1) &&
    point.every(
      (value) =>
        isFiniteNumber(value) &&
        Math.abs(value) <= SKETCH_DIAGNOSTICS_LIMITS.maximumCoordinateMagnitude,
    )
  );
}

export function isSketchDiagnosticWorldPoint(point) {
  return (
    Array.isArray(point) &&
    point.length === 3 &&
    [0, 1, 2].every(
      (index) =>
        hasOwn(point, index) &&
        isFiniteNumber(point[index]) &&
        Math.abs(point[index]) <=
          SKETCH_DIAGNOSTICS_LIMITS.maximumCoordinateMagnitude,
    )
  );
}

export function calculateSketchDiagnosticDistance(first, second) {
  if (!isSketchDiagnosticPoint(first) || !isSketchDiagnosticPoint(second)) {
    return null;
  }

  return Math.hypot(second[0] - first[0], second[1] - first[1]);
}

function dot3(first, second) {
  return first[0] * second[0] + first[1] * second[1] + first[2] * second[2];
}

function cross2(first, second) {
  return first[0] * second[1] - first[1] * second[0];
}

function subtract2(first, second) {
  return [first[0] - second[0], first[1] - second[1]];
}

/* =========================================================
 * 15. CONSTRUCTION PLANE CONVERSIONS
 * ======================================================= */

export function diagnosticPlaneToWorld(point, plane) {
  if (
    !isSketchDiagnosticPoint(point) ||
    sketchTypes.validateSketchConstructionPlane(plane)?.valid !== true
  ) {
    return null;
  }

  const world = [0, 1, 2].map(
    (index) =>
      plane.origin[index] +
      point[0] * plane.u[index] +
      point[1] * plane.v[index],
  );

  return isSketchDiagnosticWorldPoint(world) ? Object.freeze(world) : null;
}

export function diagnosticWorldToPlane(point, plane) {
  if (
    !isSketchDiagnosticWorldPoint(point) ||
    sketchTypes.validateSketchConstructionPlane(plane)?.valid !== true
  ) {
    return null;
  }

  const offset = point.map((value, index) => value - plane.origin[index]);

  const localPoint = [dot3(offset, plane.u), dot3(offset, plane.v)];

  const normalDistance = dot3(offset, plane.normal);

  if (!isSketchDiagnosticPoint(localPoint)) {
    return null;
  }

  return freezeOwnedData({
    point: localPoint,

    normalDistance,

    coplanar:
      Math.abs(normalDistance) <= SKETCH_DIAGNOSTICS_LIMITS.linearTolerance,
  });
}

/* =========================================================
 * 16. COORDINATE AND CONFIGURATION CHECKS
 * ======================================================= */

export function inspectSketchConfiguration() {
  const coordinates = basicToolsConfig.BASIC_TOOLS_COORDINATES;

  return Object.freeze([
    runCheck(
      "configuration",
      "preview-only",
      "Sketch preview-only configuration",
      () =>
        basicToolsConfig.BASIC_TOOLS_DEFAULT_CONFIG?.sketch?.previewOnly ===
        true,
    ),

    runCheck(
      "coordinates",
      "coordinate-contract",
      "Sketch coordinate contract",
      () =>
        [
          ["handedness", "right"],
          ["upAxis", "Y"],
          ["lengthUnit", "mm"],
          ["angleUnit", "rad"],
        ].every(
          ([key, value]) =>
            coordinates?.[key] === value &&
            sketchTypes.SKETCH_COORDINATE_CONTRACT?.[key] === value,
        ),
    ),

    runCheck(
      "configuration",
      "primitive-identifiers",
      "Sketch primitive identifier compatibility",
      () => {
        const canonical = Object.values(
          basicToolsConstants.SKETCH_PRIMITIVE ?? {},
        ).sort(compareText);

        return (
          JSON.stringify(canonical) ===
          JSON.stringify([...PRIMITIVE_TYPES].sort(compareText))
        );
      },
    ),

    ...["XY", "XZ", "YZ"].map((type) =>
      runCheck(
        "planes",

        type.toLowerCase(),

        `${type} coordinate round-trip`,

        () => {
          const plane = sketchTypes.createSketchConstructionPlane({
            type,

            origin: [1, 2, 3],
          });

          const point = [2.5, -4.25];

          const world = diagnosticPlaneToWorld(point, plane);

          const restored = diagnosticWorldToPlane(world, plane);

          return (
            restored?.coplanar === true &&
            calculateSketchDiagnosticDistance(point, restored.point) <=
              SKETCH_DIAGNOSTICS_LIMITS.pointTolerance
          );
        },

        "pure-function",
      ),
    ),
  ]);
}

/* =========================================================
 * 17. PRIMITIVE PARAMETER DIAGNOSTICS
 * ======================================================= */

export function inspectSketchPrimitiveContracts() {
  return Object.freeze(
    PRIMITIVE_TYPES.flatMap((type) => [
      runCheck(
        "primitives",

        `${type}-defaults`,

        `${type} default parameters`,

        () => {
          const defaults = sketchTypes.getSketchPrimitiveDefaults(type);

          return inspectValidator(
            sketchTypes.validateSketchPrimitiveParameters,
            type,
            defaults,
          );
        },

        "pure-function",
      ),

      runCheck(
        "primitives",

        `${type}-descriptor`,

        `${type} entity descriptor`,

        () => {
          const entity = sketchTypes.createSketchEntity({
            id: `fixture-${type}`,

            sketchId: "fixture-sketch",

            planeId: "plane-xz",

            type,

            parameters: sketchTypes.getSketchPrimitiveDefaults(type),
          });

          return inspectValidator(sketchTypes.validateSketchEntity, entity);
        },

        "pure-function",
      ),

      unverified(
        "primitives",

        `${type}-module-integration`,

        `${type} primitive module integration`,

        "Primitive-specific factory, metric and preview contracts require repository verification.",
      ),
    ]),
  );
}

/* =========================================================
 * 18. DUPLICATE POINT DETECTION
 * ======================================================= */

export function findSketchDiagnosticDuplicatePoints(
  points,
  tolerance = SKETCH_DIAGNOSTICS_LIMITS.pointTolerance,
) {
  if (
    !Array.isArray(points) ||
    points.length > SKETCH_DIAGNOSTICS_LIMITS.maximumPointsPerEntity ||
    !points.every(isSketchDiagnosticPoint) ||
    !isFiniteNumber(tolerance) ||
    tolerance <= 0 ||
    tolerance > 0.001
  ) {
    return freezeOwnedData({
      valid: false,
      complete: false,
      duplicates: [],
      comparisons: 0,
    });
  }

  const duplicates = [];

  let comparisons = 0;

  let duplicateCount = 0;

  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      comparisons++;

      if (comparisons > SKETCH_DIAGNOSTICS_LIMITS.maximumDuplicateComparisons) {
        return freezeOwnedData({
          valid: false,
          complete: false,
          duplicates: [],
          comparisons,
        });
      }

      if (
        calculateSketchDiagnosticDistance(points[i], points[j]) <= tolerance
      ) {
        duplicateCount++;

        if (
          duplicates.length < SKETCH_DIAGNOSTICS_LIMITS.maximumReportedFindings
        ) {
          duplicates.push({
            firstIndex: i,
            duplicateIndex: j,
          });
        }
      }
    }
  }

  return freezeOwnedData({
    valid: true,

    complete: true,

    duplicateCount,

    duplicates,

    findingsTruncated: duplicateCount > duplicates.length,

    comparisons,
  });
}

/* =========================================================
 * 19. DEGENERATE SEGMENT DIAGNOSTICS
 * ======================================================= */

export function inspectSketchDiagnosticSegments(points, closed = false) {
  if (
    !Array.isArray(points) ||
    points.length < (closed ? 3 : 2) ||
    points.length > SKETCH_DIAGNOSTICS_LIMITS.maximumPointsPerEntity ||
    !points.every(isSketchDiagnosticPoint) ||
    typeof closed !== "boolean"
  ) {
    return freezeOwnedData({
      valid: false,
      complete: false,
      degenerateSegments: [],
    });
  }

  const segmentCount = closed ? points.length : points.length - 1;

  const degenerateSegments = [];

  let degenerateCount = 0;

  let totalLength = 0;

  for (let index = 0; index < segmentCount; index++) {
    const next = (index + 1) % points.length;

    const length = calculateSketchDiagnosticDistance(
      points[index],
      points[next],
    );

    totalLength += length;

    if (length < SKETCH_DIAGNOSTICS_LIMITS.minimumSegmentLength) {
      degenerateCount++;

      if (
        degenerateSegments.length <
        SKETCH_DIAGNOSTICS_LIMITS.maximumReportedFindings
      ) {
        degenerateSegments.push({
          segmentIndex: index,
          startIndex: index,
          endIndex: next,
          length,
        });
      }
    }
  }

  return freezeOwnedData({
    valid: degenerateCount === 0,

    complete: true,

    closed,

    segmentCount,

    totalLength,

    degenerateCount,

    degenerateSegments,

    findingsTruncated: degenerateCount > degenerateSegments.length,

    exactGeometryVerified: false,
  });
}

/* =========================================================
 * 20. POLYGON AREA AND ORIENTATION
 * ======================================================= */

export function calculateSketchDiagnosticSignedArea(points) {
  if (
    !Array.isArray(points) ||
    points.length < 3 ||
    points.length > SKETCH_DIAGNOSTICS_LIMITS.maximumPointsPerEntity ||
    !points.every(isSketchDiagnosticPoint)
  ) {
    return null;
  }

  /*
   * Translate to the first vertex to reduce
   * cancellation for large coordinate offsets.
   */

  const origin = points[0];

  let twiceArea = 0;

  for (let index = 0; index < points.length; index++) {
    const current = subtract2(points[index], origin);

    const next = subtract2(points[(index + 1) % points.length], origin);

    twiceArea += cross2(current, next);
  }

  return twiceArea / 2;
}

export function inspectSketchPolygonOrientation(points) {
  const signedArea = calculateSketchDiagnosticSignedArea(points);

  if (signedArea === null) {
    return null;
  }

  const area = Math.abs(signedArea);

  const degenerate = area < SKETCH_DIAGNOSTICS_LIMITS.minimumArea;

  return Object.freeze({
    signedArea,

    area,

    orientation: degenerate
      ? "degenerate"
      : signedArea > 0
        ? "counterclockwise"
        : "clockwise",

    degenerate,

    areaUnit: "mm2",

    topologyVerified: false,
  });
}

/* =========================================================
 * 21. SEGMENT INTERSECTION CLASSIFICATION
 * ======================================================= */

export function classifySketchSegmentIntersection(
  firstStart,
  firstEnd,
  secondStart,
  secondEnd,
  tolerance = SKETCH_DIAGNOSTICS_LIMITS.intersectionTolerance,
) {
  const points = [firstStart, firstEnd, secondStart, secondEnd];

  if (
    !points.every(isSketchDiagnosticPoint) ||
    !isFiniteNumber(tolerance) ||
    tolerance <= 0 ||
    tolerance > 0.001
  ) {
    return null;
  }

  const r = subtract2(firstEnd, firstStart);

  const s = subtract2(secondEnd, secondStart);

  const delta = subtract2(secondStart, firstStart);

  const rLength = Math.hypot(...r);

  const sLength = Math.hypot(...s);

  if (rLength < tolerance || sLength < tolerance) {
    return Object.freeze({
      type: "degenerate",
      intersects: false,
    });
  }

  const denominator = cross2(r, s);

  const angularTolerance = SKETCH_DIAGNOSTICS_LIMITS.angularTolerance;

  if (Math.abs(denominator) <= angularTolerance * rLength * sLength) {
    const distanceFromLine = Math.abs(cross2(delta, r)) / rLength;

    if (distanceFromLine > tolerance) {
      return Object.freeze({
        type: "parallel",
        intersects: false,
      });
    }

    const unit = [r[0] / rLength, r[1] / rLength];

    const project = (point) => {
      const offset = subtract2(point, firstStart);

      return offset[0] * unit[0] + offset[1] * unit[1];
    };

    const a = project(secondStart);

    const b = project(secondEnd);

    const overlapStart = Math.max(0, Math.min(a, b));

    const overlapEnd = Math.min(rLength, Math.max(a, b));

    const overlap = overlapEnd - overlapStart;

    return Object.freeze({
      type:
        overlap > tolerance
          ? "collinear-overlap"
          : overlap >= -tolerance
            ? "touching"
            : "disjoint",

      intersects: overlap >= -tolerance,
    });
  }

  const t = cross2(delta, s) / denominator;

  const u = cross2(delta, r) / denominator;

  const tTolerance = tolerance / rLength;

  const uTolerance = tolerance / sLength;

  if (
    t < -tTolerance ||
    t > 1 + tTolerance ||
    u < -uTolerance ||
    u > 1 + uTolerance
  ) {
    return Object.freeze({
      type: "disjoint",
      intersects: false,
    });
  }

  const interior =
    t > tTolerance &&
    t < 1 - tTolerance &&
    u > uTolerance &&
    u < 1 - uTolerance;

  return freezeOwnedData({
    type: interior ? "crossing" : "touching",

    intersects: true,

    point: [firstStart[0] + t * r[0], firstStart[1] + t * r[1]],

    exactGeometryVerified: false,
  });
}

/* =========================================================
 * 22. BOUNDED SELF-INTERSECTION DIAGNOSTICS
 * ======================================================= */

export function inspectSketchSelfIntersections(points, closed = false) {
  const segments = inspectSketchDiagnosticSegments(points, closed);

  if (!segments.complete || !segments.valid) {
    return freezeOwnedData({
      valid: false,
      complete: false,
      intersectionCount: null,
      intersections: [],
      topologyVerified: false,
    });
  }

  const count = segments.segmentCount;

  const maximumPairs = (count * (count - 1)) / 2;

  if (maximumPairs > SKETCH_DIAGNOSTICS_LIMITS.maximumIntersectionPairs) {
    return freezeOwnedData({
      valid: false,

      complete: false,

      status: "unverified",

      reason: "intersection-budget-exceeded",

      intersectionCount: null,

      intersections: [],

      topologyVerified: false,
    });
  }

  let comparisons = 0;

  let intersectionCount = 0;

  const intersections = [];

  for (let first = 0; first < count; first++) {
    for (let second = first + 1; second < count; second++) {
      comparisons++;

      const adjacent =
        second === first + 1 || (closed && first === 0 && second === count - 1);

      const result = classifySketchSegmentIntersection(
        points[first],

        points[(first + 1) % points.length],

        points[second],

        points[(second + 1) % points.length],
      );

      if (!result?.intersects) {
        continue;
      }

      /*
       * Shared endpoints of adjacent segments
       * are permitted. Overlapping adjacent
       * segments are not permitted.
       */

      if (adjacent && result.type === "touching") {
        continue;
      }

      intersectionCount++;

      if (
        intersections.length < SKETCH_DIAGNOSTICS_LIMITS.maximumReportedFindings
      ) {
        intersections.push({
          firstSegment: first,

          secondSegment: second,

          type: result.type,

          point: result.point ?? null,
        });
      }
    }
  }

  return freezeOwnedData({
    valid: intersectionCount === 0,

    complete: true,

    intersectionCount,

    intersections,

    comparisons,

    findingsTruncated: intersectionCount > intersections.length,

    topologyVerified: false,

    exactGeometryVerified: false,
  });
}

/* =========================================================
 * 23. ENTITY PROFILE DIAGNOSTICS
 * ======================================================= */

export function inspectSketchEntityProfile(entity) {
  const validation = sketchTypes.validateSketchEntity(entity);

  if (validation?.valid !== true) {
    return freezeOwnedData({
      valid: false,

      complete: false,

      status: "invalid",

      entityId: null,

      profileCandidate: false,

      topologyVerified: false,
    });
  }

  const parameters = entity.parameters;

  const intent = sketchTypes.getSketchEntityProfileIntent(entity);

  let points = null;

  let closed = false;

  if (entity.type === "line") {
    points = [parameters.start, parameters.end];
  }

  if (entity.type === "polyline") {
    points = parameters.points;

    closed = parameters.closed;
  }

  if (points === null) {
    return freezeOwnedData({
      valid: true,

      complete: false,

      status: "unverified",

      entityId: entity.id,

      entityType: entity.type,

      construction: entity.construction,

      profileCandidate: intent?.intendedProfileCandidate === true,

      reason:
        "Analytic curve or spline topology requires additional verification.",

      topologyVerified: false,

      exactGeometryVerified: false,

      manufacturingVerified: false,
    });
  }

  const duplicates = findSketchDiagnosticDuplicatePoints(points);

  const segments = inspectSketchDiagnosticSegments(points, closed);

  const orientation = closed ? inspectSketchPolygonOrientation(points) : null;

  const intersections = inspectSketchSelfIntersections(points, closed);

  const complete =
    duplicates.complete && segments.complete && intersections.complete;

  const valid =
    duplicates.valid &&
    duplicates.duplicateCount === 0 &&
    segments.valid &&
    intersections.valid &&
    (!closed || orientation?.degenerate === false);

  return freezeOwnedData({
    valid,

    complete,

    status: !complete ? "unverified" : valid ? "ready" : "invalid",

    entityId: entity.id,

    entityType: entity.type,

    closed,

    construction: entity.construction,

    profileCandidate: closed && !entity.construction && valid && complete,

    duplicates,

    segments,

    orientation,

    intersections,

    topologyVerified: false,

    exactGeometryVerified: false,

    manufacturingVerified: false,
  });
}

/* =========================================================
 * 24. DOCUMENT AND ENTITY VALIDATION
 * ======================================================= */

export function validateSketchDiagnosticDocument(document) {
  const issues = [];

  if (!isPlainObject(document) || !validateSketchDiagnosticData(document)) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_DOCUMENT,
        "document",
        "Invalid or oversized sketch document.",
      ),
    );

    return createValidationReport(issues);
  }

  const validation = sketchTypes.validateSketchDocument(document);

  if (validation?.valid !== true || validation?.complete === false) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_DOCUMENT,
        "document",
        "Canonical sketch document validation failed.",
      ),
    );

    return createValidationReport(issues);
  }

  const identifiers = new Set();

  const typeCounts = Object.fromEntries(
    PRIMITIVE_TYPES.map((type) => [type, 0]),
  );

  let invalidEntityCount = 0;

  let constructionCount = 0;

  for (const entity of document.entities) {
    if (identifiers.has(entity.id)) {
      issues.push(
        createIssue(
          SKETCH_DIAGNOSTIC_ERROR.DUPLICATE_IDENTIFIER,
          "entities",
          `Duplicate entity: ${entity.id}`,
        ),
      );
    }

    identifiers.add(entity.id);

    if (
      sketchTypes.validateSketchEntity(entity)?.valid !== true ||
      entity.sketchId !== document.id ||
      entity.planeId !== document.plane.id
    ) {
      invalidEntityCount++;
    }

    if (hasOwn(typeCounts, entity.type)) {
      typeCounts[entity.type]++;
    }

    if (entity.construction) {
      constructionCount++;
    }
  }

  if (invalidEntityCount > 0) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_ENTITY,
        "entities",
        "One or more entities have invalid document references.",
      ),
    );
  }

  return createValidationReport(issues, {
    documentId: document.id,

    revision: document.revision,

    entityCount: document.entities.length,

    constructionCount,

    invalidEntityCount,

    typeCounts,

    planeId: document.plane.id,

    planeType: document.plane.type,
  });
}

/* =========================================================
 * 25. DOCUMENT PROFILE AGGREGATION
 * ======================================================= */

export function inspectSketchDocumentProfiles(document) {
  const validation = validateSketchDiagnosticDocument(document);

  if (!validation.valid) {
    return freezeOwnedData({
      valid: false,

      complete: false,

      profiles: [],

      topologyVerified: false,
    });
  }

  /*
   * Global work budget across the document.
   * Prevent thousands of individually valid
   * entities from causing unbounded pair checks.
   */

  let estimatedPairs = 0;

  for (const entity of document.entities) {
    const points =
      entity.type === "polyline"
        ? entity.parameters.points.length
        : entity.type === "line"
          ? 2
          : 0;

    estimatedPairs += points * (points - 1);
  }

  if (estimatedPairs > SKETCH_DIAGNOSTICS_LIMITS.maximumDuplicateComparisons) {
    return freezeOwnedData({
      valid: false,

      complete: false,

      reason: "document-profile-budget-exceeded",

      profiles: [],

      topologyVerified: false,
    });
  }

  const profiles = [];

  let readyCount = 0;

  let invalidCount = 0;

  let unverifiedCount = 0;

  for (const entity of document.entities) {
    const profile = inspectSketchEntityProfile(entity);

    if (profile.status === "ready") {
      readyCount++;
    } else if (profile.status === "invalid") {
      invalidCount++;
    } else {
      unverifiedCount++;
    }

    if (profiles.length < SKETCH_DIAGNOSTICS_LIMITS.maximumReportedFindings) {
      profiles.push({
        entityId: entity.id,

        type: entity.type,

        status: profile.status,

        profileCandidate: profile.profileCandidate === true,
      });
    }
  }

  return freezeOwnedData({
    valid: invalidCount === 0,

    complete: unverifiedCount === 0,

    entityCount: document.entities.length,

    readyCount,

    invalidCount,

    unverifiedCount,

    profiles,

    findingsTruncated: document.entities.length > profiles.length,

    crossEntityTopologyVerified: false,

    topologyVerified: false,

    manufacturingVerified: false,
  });
}

/* =========================================================
 * 26. PREVIEW RESOURCE BUDGET
 * ======================================================= */

export function validateSketchPreviewResources(previews) {
  const issues = [];

  if (
    !Array.isArray(previews) ||
    previews.length > SKETCH_DIAGNOSTICS_LIMITS.maximumPreviewObjects ||
    !validateSketchDiagnosticData(previews)
  ) {
    return createValidationReport([
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.RESOURCE_LIMIT,
        "previews",
        "Invalid or oversized preview collection.",
      ),
    ]);
  }

  let vertexCount = 0;

  let segmentCount = 0;

  const identifiers = new Set();

  for (const preview of previews) {
    const validation = sketchTypes.validateSketchPreviewDescriptor(preview);

    if (validation?.valid !== true) {
      if (issues.length < 100) {
        issues.push(
          createIssue(
            SKETCH_DIAGNOSTIC_ERROR.INVALID_PREVIEW,
            "previews",
            "Invalid preview descriptor.",
          ),
        );
      }

      continue;
    }

    if (identifiers.has(preview.id) && issues.length < 100) {
      issues.push(
        createIssue(
          SKETCH_DIAGNOSTIC_ERROR.DUPLICATE_IDENTIFIER,
          "previews",
          `Duplicate preview: ${preview.id}`,
        ),
      );
    }

    identifiers.add(preview.id);

    const vertices = preview.points.length;

    const segments =
      preview.type === "points"
        ? 0
        : preview.closed
          ? vertices
          : Math.max(0, vertices - 1);

    vertexCount += vertices;

    segmentCount += segments;

    if (
      (vertices > SKETCH_DIAGNOSTICS_LIMITS.maximumVerticesPerEntity ||
        segments > SKETCH_DIAGNOSTICS_LIMITS.maximumPreviewSegments) &&
      issues.length < 100
    ) {
      issues.push(
        createIssue(
          SKETCH_DIAGNOSTIC_ERROR.RESOURCE_LIMIT,
          "previews",
          "Per-preview resource budget exceeded.",
        ),
      );
    }
  }

  if (vertexCount > SKETCH_DIAGNOSTICS_LIMITS.maximumPreviewVertices) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.RESOURCE_LIMIT,
        "previews",
        "Total preview vertex budget exceeded.",
      ),
    );
  }

  return createValidationReport(issues, {
    previewCount: previews.length,

    vertexCount,

    segmentCount,

    nativeGeometryAllocated: false,
  });
}

/* =========================================================
 * 27. PREVIEW AND ENTITY COMPATIBILITY
 * ======================================================= */

export function validateSketchDiagnosticPreviews(previews, document) {
  const documentValidation = validateSketchDiagnosticDocument(document);

  const resourceValidation = validateSketchPreviewResources(previews);

  if (!documentValidation.valid || !resourceValidation.valid) {
    return createValidationReport([
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_PREVIEW,
        "previews",
        "Document or preview resource validation failed.",
      ),
    ]);
  }

  const entities = new Map(
    document.entities.map((entity) => [entity.id, entity]),
  );

  let invalidCount = 0;

  let staleCount = 0;

  let hiddenCount = 0;

  for (const preview of previews) {
    const entity = entities.get(preview.entityId);

    if (!entity) {
      invalidCount++;

      continue;
    }

    if (
      preview.entityRevision !== entity.revision ||
      preview.planeId !== entity.planeId
    ) {
      staleCount++;

      continue;
    }

    if (
      sketchTypes.validateSketchPreviewCompatibility(preview, entity)?.valid !==
      true
    ) {
      invalidCount++;
    }

    if (entity.visible === false) {
      hiddenCount++;
    }
  }

  const issues = [];

  if (invalidCount > 0) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_PREVIEW,
        "previews",
        "Invalid preview entity references.",
      ),
    );
  }

  if (staleCount > 0) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.STALE_REVISION,
        "previews",
        "Stale preview descriptors detected.",
      ),
    );
  }

  return createValidationReport(issues, {
    previewCount: previews.length,

    invalidCount,

    staleCount,

    hiddenCount,

    vertexCount: resourceValidation.vertexCount,

    renderVisibilityVerified: false,

    sampledGeometryVerified: false,
  });
}

/* =========================================================
 * 28. SKETCH REVISION TOKEN
 * ======================================================= */

export function createSketchDiagnosticRevisionToken(document) {
  if (!validateSketchDiagnosticDocument(document).valid) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_DOCUMENT,
      "Cannot create a token for an invalid document.",
    );
  }

  return freezeOwnedData({
    sketchId: document.id,

    sketchRevision: document.revision,

    planeId: document.plane.id,

    entityRevisions: document.entities
      .map((entity) => ({
        entityId: entity.id,

        revision: entity.revision,
      }))
      .sort((first, second) => compareText(first.entityId, second.entityId)),
  });
}

export function validateSketchDiagnosticRevision(document, token) {
  try {
    if (!isPlainObject(token) || !validateSketchDiagnosticData(token)) {
      return Object.freeze({
        valid: false,
        status: "unverified",
        stale: null,
      });
    }

    const expected = createSketchDiagnosticRevisionToken(document);

    const valid =
      token.sketchId === expected.sketchId &&
      token.sketchRevision === expected.sketchRevision &&
      token.planeId === expected.planeId &&
      Array.isArray(token.entityRevisions) &&
      token.entityRevisions.length === expected.entityRevisions.length &&
      expected.entityRevisions.every(
        (item, index) =>
          token.entityRevisions[index]?.entityId === item.entityId &&
          token.entityRevisions[index]?.revision === item.revision,
      );

    return Object.freeze({
      valid,

      status: valid ? "compatible" : "stale",

      stale: !valid,

      contentAuthenticated: false,

      liveStoreVerified: false,
    });
  } catch {
    return Object.freeze({
      valid: false,
      status: "invalid",
      stale: null,
    });
  }
}

/* =========================================================
 * 29. SELECTION DIAGNOSTICS
 * ======================================================= */

export function validateSketchDiagnosticSelection(selection, document) {
  if (
    !validateSketchDiagnosticDocument(document).valid ||
    !isPlainObject(selection) ||
    !validateSketchDiagnosticData(selection) ||
    !Array.isArray(selection.selectedIds) ||
    selection.selectedIds.length >
      SKETCH_DIAGNOSTICS_LIMITS.maximumSelectedEntities
  ) {
    return createValidationReport([
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_SELECTION,
        "selection",
        "Invalid selection descriptor.",
      ),
    ]);
  }

  const issues = [];

  const entities = new Map(
    document.entities.map((entity) => [entity.id, entity]),
  );

  const selected = new Set();

  let staleCount = 0;

  let duplicateCount = 0;

  let hiddenCount = 0;

  let lockedCount = 0;

  for (const id of selection.selectedIds) {
    if (selected.has(id)) {
      duplicateCount++;
    }

    selected.add(id);

    const entity = entities.get(id);

    if (!entity) {
      staleCount++;

      continue;
    }

    if (!entity.visible) {
      hiddenCount++;
    }

    if (entity.locked) {
      lockedCount++;
    }
  }

  if (staleCount > 0) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.STALE_SELECTION,
        "selectedIds",
        "Selection contains missing entities.",
      ),
    );
  }

  if (duplicateCount > 0) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.DUPLICATE_IDENTIFIER,
        "selectedIds",
        "Selection contains duplicate identifiers.",
      ),
    );
  }

  if (hiddenCount > 0) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_SELECTION,
        "selectedIds",
        "Selection contains hidden entities.",
      ),
    );
  }

  if (selection.activeId !== null && !selected.has(selection.activeId)) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_SELECTION,
        "activeId",
        "Active entity must belong to the selection.",
      ),
    );
  }

  if (
    selection.sketchId !== document.id ||
    selection.sketchRevision !== document.revision
  ) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.STALE_REVISION,
        "selection",
        "Selection revision is stale.",
      ),
    );
  }

  return createValidationReport(issues, {
    selectionCount: selection.selectedIds.length,

    staleCount,

    duplicateCount,

    hiddenCount,

    lockedCount,

    selectionMutated: false,
  });
}

/* =========================================================
 * 30. SUPPLIED SNAP RESULT DIAGNOSTICS
 * ======================================================= */

export function inspectSketchSnapResult(result, document) {
  /*
   * Structural inspection only.
   *
   * Do not invoke evaluateSnapEngine or
   * validateSnapEngineResult because upstream
   * validation may re-evaluate candidates.
   */

  if (
    !validateSketchDiagnosticDocument(document).valid ||
    !isPlainObject(result) ||
    !validateSketchDiagnosticData(result) ||
    !Array.isArray(result.candidates) ||
    result.candidates.length > SKETCH_DIAGNOSTICS_LIMITS.maximumSnapCandidates
  ) {
    return createValidationReport([
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_INPUT,
        "snapResult",
        "Invalid supplied snap result.",
      ),
    ]);
  }

  const issues = [];

  const token = result.revisionToken;

  if (
    token?.sketchId !== document.id ||
    token?.sketchRevision !== document.revision ||
    token?.planeId !== document.plane.id
  ) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.STALE_REVISION,
        "revisionToken",
        "Snap result references a stale sketch.",
      ),
    );
  }

  if (
    result.valid !== true ||
    result.complete !== true ||
    !["ready", "empty"].includes(result.status) ||
    result.candidateCount !== result.candidates.length ||
    result.executionEnabled !== false ||
    result.applicationEnabled !== false ||
    result.autoSelectionEnabled !== false ||
    result.workspaceMutated !== false ||
    result.selectedCandidateId !== null ||
    result.appliedCandidateId !== null
  ) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.RESTRICTED_CAPABILITY,
        "snapResult",
        "Invalid or active snap result contract.",
      ),
    );
  }

  const identifiers = new Set();

  const entities = new Map(
    document.entities.map((entity) => [entity.id, entity]),
  );

  let invalidCount = 0;

  for (const candidate of result.candidates) {
    if (
      !isPlainObject(candidate) ||
      !isBoundedString(candidate.id, 4096) ||
      identifiers.has(candidate.id) ||
      candidate.planeId !== document.plane.id ||
      !isSketchDiagnosticPoint(candidate.localPoint) ||
      !isSketchDiagnosticWorldPoint(candidate.worldPoint) ||
      candidate.applied !== false ||
      candidate.selected !== false ||
      candidate.executionEnabled !== false ||
      candidate.applicationEnabled !== false ||
      !Array.isArray(candidate.sources) ||
      candidate.sources.length > 1000
    ) {
      invalidCount++;

      continue;
    }

    identifiers.add(candidate.id);

    const expectedWorld = diagnosticPlaneToWorld(
      candidate.localPoint,
      document.plane,
    );

    if (
      expectedWorld === null ||
      Math.hypot(
        ...expectedWorld.map(
          (value, index) => value - candidate.worldPoint[index],
        ),
      ) > SKETCH_DIAGNOSTICS_LIMITS.linearTolerance
    ) {
      invalidCount++;

      continue;
    }

    for (const source of candidate.sources) {
      const entity = entities.get(source?.entityId);

      if (!entity || source.entityRevision !== entity.revision) {
        invalidCount++;

        break;
      }
    }
  }

  if (invalidCount > 0) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_INPUT,
        "candidates",
        "Invalid, duplicate or stale snap candidates.",
      ),
    );
  }

  return createValidationReport(issues, {
    candidateCount: result.candidates.length,

    invalidCount,

    snappingExecuted: false,

    candidatesApplied: false,

    providerEligibilityVerified: false,

    viewportRevisionVerified: false,

    rankingVerified: false,
  });
}

/* =========================================================
 * 31. CONSTRAINT REFERENCE ADAPTER
 * ======================================================= */

/*
 * Proposed diagnostic-only constraint projection:
 *
 * {
 *   id: "constraint-001",
 *   type: "distance",
 *   references: [
 *     {
 *       entityId: "line-001",
 *       type: "point",
 *       role: "start",
 *       index: null
 *     }
 *   ],
 *   value: 10
 * }
 *
 * This is not a replacement for constraintTypes.js.
 */

export function inspectSketchConstraintReferences(constraints, document) {
  if (
    !validateSketchDiagnosticDocument(document).valid ||
    !Array.isArray(constraints) ||
    constraints.length > SKETCH_DIAGNOSTICS_LIMITS.maximumConstraints ||
    !validateSketchDiagnosticData(constraints)
  ) {
    return createValidationReport([
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_INPUT,
        "constraints",
        "Invalid constraint diagnostic projection.",
      ),
    ]);
  }

  const supportedTypes =
    basicToolsConfig.BASIC_TOOLS_DEFAULT_CONFIG?.constraints?.supportedTypes ??
    [];

  const entities = new Map(
    document.entities.map((entity) => [entity.id, entity]),
  );

  const identifiers = new Set();

  const entityCounts = new Map();

  let invalidCount = 0;

  let missingReferenceCount = 0;

  for (const constraint of constraints) {
    if (
      !isPlainObject(constraint) ||
      !isSketchDiagnosticIdentifier(constraint.id) ||
      identifiers.has(constraint.id) ||
      !supportedTypes.includes(constraint.type) ||
      !Array.isArray(constraint.references) ||
      constraint.references.length === 0 ||
      constraint.references.length > 32
    ) {
      invalidCount++;

      continue;
    }

    identifiers.add(constraint.id);

    const referencedEntities = new Set();

    for (const reference of constraint.references) {
      const entity = entities.get(reference?.entityId);

      if (!entity) {
        missingReferenceCount++;

        continue;
      }

      referencedEntities.add(entity.id);

      if (
        sketchTypes.validateSketchEntityReference(reference, entity)?.valid !==
        true
      ) {
        invalidCount++;
      }
    }

    for (const entityId of referencedEntities) {
      entityCounts.set(entityId, (entityCounts.get(entityId) ?? 0) + 1);
    }
  }

  const overBudgetEntities = [...entityCounts.values()].filter(
    (count) => count > SKETCH_DIAGNOSTICS_LIMITS.maximumConstraintsPerEntity,
  ).length;

  const issues = [];

  if (invalidCount > 0) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.INVALID_INPUT,
        "constraints",
        "Invalid constraint descriptors or references.",
      ),
    );
  }

  if (missingReferenceCount > 0) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.MISSING_REFERENCE,
        "constraints",
        "Constraint references missing entities.",
      ),
    );
  }

  if (overBudgetEntities > 0) {
    issues.push(
      createIssue(
        SKETCH_DIAGNOSTIC_ERROR.RESOURCE_LIMIT,
        "constraints",
        "Per-entity constraint budget exceeded.",
      ),
    );
  }

  return createValidationReport(issues, {
    constraintCount: constraints.length,

    invalidCount,

    missingReferenceCount,

    overBudgetEntities,

    canonicalConstraintContractVerified: false,

    constraintsSolved: false,

    solvabilityVerified: false,
  });
}

/* =========================================================
 * 32. LIMITED CONSTRAINT CONFLICT DIAGNOSTICS
 * ======================================================= */

export function inspectSketchConstraintConflicts(constraints, document) {
  const validation = inspectSketchConstraintReferences(constraints, document);

  if (!validation.valid) {
    return freezeOwnedData({
      valid: false,

      complete: false,

      conflicts: [],

      conflictCount: null,

      solvabilityVerified: false,
    });
  }

  const groups = new Map();

  const conflicts = [];

  let conflictCount = 0;

  let evaluatedCount = 0;

  /*
   * Only detect conflicting explicit distance
   * or radius values with identical ordered
   * references.
   *
   * Do not infer general geometric conflicts.
   */

  for (const constraint of constraints) {
    if (
      !["distance", "radius"].includes(constraint.type) ||
      !isFiniteNumber(constraint.value) ||
      constraint.value < 0
    ) {
      continue;
    }

    evaluatedCount++;

    const key = JSON.stringify([
      constraint.type,

      constraint.references.map((reference) => [
        reference.entityId,
        reference.type,
        reference.role ?? null,
        reference.index ?? null,
      ]),
    ]);

    const group = groups.get(key);

    if (!group) {
      groups.set(key, {
        id: constraint.id,
        value: constraint.value,
      });

      continue;
    }

    if (
      Math.abs(group.value - constraint.value) >
      SKETCH_DIAGNOSTICS_LIMITS.linearTolerance
    ) {
      conflictCount++;

      if (
        conflicts.length < SKETCH_DIAGNOSTICS_LIMITS.maximumReportedFindings
      ) {
        conflicts.push({
          firstConstraintId: group.id,

          secondConstraintId: constraint.id,

          type: constraint.type,

          firstValue: group.value,

          secondValue: constraint.value,
        });
      }
    }
  }

  return freezeOwnedData({
    valid: conflictCount === 0,

    complete: true,

    evaluatedCount,

    conflictCount,

    conflicts,

    findingsTruncated: conflictCount > conflicts.length,

    scope: "identical-ordered-reference-values",

    generalConflictDetectionVerified: false,

    constraintsSolved: false,

    solvabilityVerified: false,
  });
}

/* =========================================================
 * 33. DOCUMENT DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectSketchDocument(document, expectedRevisionToken = null) {
  if (document === null) {
    return Object.freeze([
      unverified(
        "document",
        "document-snapshot",
        "Sketch document snapshot",
        "No sketch document was supplied.",
      ),

      unverified(
        "revision",
        "document-revision",
        "Sketch revision compatibility",
        "No revision evidence was supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runCheck(
      "document",
      "document-snapshot",
      "Sketch document validation",
      () => {
        const result = validateSketchDiagnosticDocument(document);

        return {
          status: result.valid ? "passed" : "failed",

          message: result.valid
            ? "Canonical document accepted."
            : "Document validation failed.",

          details: {
            issueCount: result.issueCount,

            entityCount: result.entityCount ?? null,

            typeCounts: result.typeCounts ?? null,
          },
        };
      },
    ),

    runCheck(
      "revision",
      "document-revision",
      "Sketch and entity revision compatibility",
      () => {
        const result = validateSketchDiagnosticRevision(
          document,
          expectedRevisionToken,
        );

        return {
          status: result.valid
            ? "passed"
            : result.status === "unverified"
              ? "unverified"
              : "failed",

          message: result.valid
            ? "Supplied revision token matches."
            : "Revision compatibility is not established.",

          details: result,
        };
      },
    ),
  ]);
}

/* =========================================================
 * 34. PROFILE DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectSketchProfiles(document) {
  if (document === null) {
    return Object.freeze([
      unverified(
        "profile",
        "profile-analysis",
        "Sketch profile analysis",
        "No sketch document was supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runCheck(
      "profile",
      "profile-analysis",
      "Linear profile and degeneracy analysis",
      () => {
        const result = inspectSketchDocumentProfiles(document);

        return {
          status:
            (result.invalidCount ?? 0) > 0
              ? "failed"
              : !result.complete
                ? "unverified"
                : result.valid
                  ? "passed"
                  : "failed",

          message: "Bounded linear profile diagnostics completed.",

          details: {
            readyCount: result.readyCount ?? null,

            invalidCount: result.invalidCount ?? null,

            unverifiedCount: result.unverifiedCount ?? null,

            complete: result.complete,

            topologyVerified: false,
          },
        };
      },
      "pure-function",
    ),

    unverified(
      "intersection",
      "cross-entity-intersections",
      "Cross-entity profile intersections",
      "Intersections across independent sketch entities and analytic curves require further verification.",
    ),
  ]);
}

/* =========================================================
 * 35. PREVIEW DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectSketchPreviews(previews, document) {
  if (previews === null || document === null) {
    return Object.freeze([
      unverified(
        "preview",
        "preview-compatibility",
        "Preview descriptor compatibility",
        "No preview collection and document were supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runCheck("resources", "preview-budget", "Preview resource budget", () => {
      const result = validateSketchPreviewResources(previews);

      return {
        status: result.valid ? "passed" : "failed",

        message: result.valid
          ? "Preview resources are within limits."
          : "Preview resource validation failed.",

        details: {
          previewCount: result.previewCount ?? null,

          vertexCount: result.vertexCount ?? null,

          segmentCount: result.segmentCount ?? null,
        },
      };
    }),

    runCheck(
      "preview",
      "preview-compatibility",
      "Preview entity and revision compatibility",
      () => {
        const result = validateSketchDiagnosticPreviews(previews, document);

        return {
          status: result.valid ? "passed" : "failed",

          message: result.valid
            ? "Preview descriptor references match."
            : "Preview references are invalid or stale.",

          details: {
            staleCount: result.staleCount ?? null,

            invalidCount: result.invalidCount ?? null,

            hiddenCount: result.hiddenCount ?? null,
          },
        };
      },
    ),
  ]);
}

/* =========================================================
 * 36. SELECTION DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectSketchSelection(selection, document) {
  if (selection === null || document === null) {
    return Object.freeze([
      unverified(
        "selection",
        "selection-snapshot",
        "Sketch selection integrity",
        "No selection snapshot was supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runCheck(
      "selection",
      "selection-snapshot",
      "Sketch selection integrity",
      () => {
        const result = validateSketchDiagnosticSelection(selection, document);

        return {
          status: result.valid ? "passed" : "failed",

          message: result.valid
            ? "Selection references are valid."
            : "Invalid or stale selection detected.",

          details: {
            staleCount: result.staleCount ?? null,

            duplicateCount: result.duplicateCount ?? null,

            hiddenCount: result.hiddenCount ?? null,

            lockedCount: result.lockedCount ?? null,
          },
        };
      },
    ),
  ]);
}

/* =========================================================
 * 37. SNAPPING DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectSketchSnapping(result, document) {
  if (result === null || document === null) {
    return Object.freeze([
      unverified(
        "snapping",
        "snap-result",
        "Supplied snap result compatibility",
        "No external snap result was supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runCheck(
      "snapping",
      "snap-result",
      "Supplied snap candidate references",
      () => {
        const report = inspectSketchSnapResult(result, document);

        return {
          status: report.valid ? "passed" : "failed",

          message: report.valid
            ? "Supplied snap result passed structural checks."
            : "Snap result is invalid or stale.",

          details: {
            candidateCount: report.candidateCount ?? null,

            invalidCount: report.invalidCount ?? null,

            providerEligibilityVerified: false,

            snappingExecuted: false,
          },
        };
      },
    ),
  ]);
}

/* =========================================================
 * 38. CONSTRAINT DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectSketchConstraints(constraints, document) {
  if (constraints === null || document === null) {
    return Object.freeze([
      unverified(
        "constraints",
        "constraint-references",
        "Constraint reference integrity",
        "No diagnostic constraint projection was supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runCheck(
      "constraints",
      "constraint-references",
      "Constraint reference integrity",
      () => {
        const report = inspectSketchConstraintReferences(constraints, document);

        return {
          status: report.valid ? "passed" : "failed",

          message: report.valid
            ? "Projected constraint references are valid."
            : "Constraint reference validation failed.",

          details: {
            constraintCount: report.constraintCount ?? null,

            missingReferenceCount: report.missingReferenceCount ?? null,

            canonicalContractVerified: false,
          },
        };
      },
    ),

    runCheck(
      "constraints",
      "explicit-value-conflicts",
      "Explicit constraint value conflicts",
      () => {
        const report = inspectSketchConstraintConflicts(constraints, document);

        return {
          status: !report.complete
            ? "unverified"
            : report.valid
              ? "passed"
              : "failed",

          message:
            "Limited identical-reference value conflict analysis completed.",

          details: {
            evaluatedCount: report.evaluatedCount ?? null,

            conflictCount: report.conflictCount ?? null,

            solvabilityVerified: false,
          },
        };
      },
      "pure-function",
    ),
  ]);
}

/* =========================================================
 * 39. STORE, HOOK AND COMPONENT CONTRACTS
 * ======================================================= */

export const SKETCH_UI_DEPENDENCY_CONTRACTS = freezeOwnedData([
  {
    category: "store",

    key: "sketch-store",

    path: "../store/sketchStore.js",

    label: "Sketch Zustand store",
  },

  {
    category: "hooks",

    key: "use-sketch",

    path: "../hooks/useSketch.js",

    label: "Sketch state hook",
  },

  {
    category: "hooks",

    key: "use-sketch-interaction",

    path: "../hooks/useSketchInteraction.js",

    label: "Sketch interaction hook",
  },

  {
    category: "components",

    key: "sketch-toolbar",

    path: "../components/sketch/SketchToolbar.jsx",

    label: "Sketch toolbar",
  },

  {
    category: "components",

    key: "sketch-properties",

    path: "../components/sketch/SketchProperties.jsx",

    label: "Sketch properties panel",
  },

  {
    category: "components",

    key: "sketch-preview",

    path: "../components/sketch/SketchPreview.jsx",

    label: "Sketch preview component",
  },

  {
    category: "components",

    key: "snap-indicator",

    path: "../components/sketch/SnapIndicator.jsx",

    label: "Snap indicator component",
  },
]);

export function inspectSketchUIIntegration() {
  return Object.freeze([
    ...SKETCH_UI_DEPENDENCY_CONTRACTS.map((dependency) =>
      unverified(
        dependency.category,

        dependency.key,

        dependency.label,

        `Repository and runtime verification required: ${dependency.path}`,
      ),
    ),

    unverified(
      "theme",
      "centralized-mui-theme",
      "Centralized Material UI theme",
      "Theme provider, workspaceTokens.js and component token consumption require browser verification.",
    ),

    unverified(
      "theme",
      "light-dark-mode",
      "Light and dark theme compatibility",
      "Actual sketch controls and viewport styling require visual verification.",
      "browser-runtime",
    ),

    unverified(
      "components",
      "scrollbar-policy",
      "Workspace scrollbar policy",
      "Hidden scrollbar styling and retained scrolling behavior require browser verification.",
      "browser-runtime",
    ),

    unverified(
      "store",
      "optimized-selectors",
      "Sketch selector performance",
      "Live selector subscriptions and re-render counts remain unverified.",
      "browser-runtime",
    ),
  ]);
}

/* =========================================================
 * 40. RESTRICTED CAPABILITY CHECKS
 * ======================================================= */

export function inspectSketchDiagnosticRestrictions() {
  const features = basicToolsConfig.BASIC_TOOLS_FEATURES;

  return Object.freeze([
    ...REQUIRED_UPSTREAM_DISABLED_FLAGS.map((capability) =>
      runCheck(
        "restrictions",

        capability.toLowerCase(),

        `${capability} disabled`,

        () => ({
          status:
            features?.[capability] === false
              ? "passed"
              : features?.[capability] === undefined
                ? "unverified"
                : "failed",

          severity: features?.[capability] === false ? "info" : "critical",

          message:
            features?.[capability] === false
              ? "Capability explicitly disabled."
              : "Disabled capability could not be confirmed.",
        }),
      ),
    ),

    runCheck(
      "restrictions",
      "sketch-execution",
      "Sketch execution boundary",
      () => sketchTypes.SKETCH_EXECUTION_ENABLED === false,
    ),

    runCheck(
      "restrictions",
      "snap-execution",
      "Snap engine execution boundary",
      () =>
        snapEngine.SNAP_ENGINE_EXECUTION_ENABLED === false &&
        snapEngine.SNAP_ENGINE_APPLICATION_ENABLED === false &&
        snapEngine.SNAP_ENGINE_AUTO_SELECTION_ENABLED === false,
    ),

    runCheck(
      "restrictions",
      "constraint-solver",
      "Constraint solver disabled",
      () =>
        basicToolsConfig.BASIC_TOOLS_DEFAULT_CONFIG?.constraints
          ?.solverEnabled === false,
    ),

    runCheck(
      "restrictions",
      "local-boundary",
      "Diagnostic-only execution boundary",
      () =>
        Object.values(SKETCH_DIAGNOSTICS_RESTRICTIONS).every(
          (value) => value === false,
        ),
    ),
  ]);
}

/* =========================================================
 * 41. TECHNICAL ACCEPTANCE GATES
 * ======================================================= */

export function inspectSketchAcceptanceGates() {
  return Object.freeze([
    unverified(
      "acceptance",
      "exact-geometry",
      "Exact sketch geometry",
      "Exact kernel geometry is not verified.",
      "technical-acceptance",
    ),

    unverified(
      "acceptance",
      "topology",
      "Complete profile topology",
      "Cross-entity closure and exact curve topology remain unverified.",
      "technical-acceptance",
    ),

    unverified(
      "acceptance",
      "constraint-solvability",
      "Constraint solvability",
      "No constraint solver is executed.",
      "technical-acceptance",
    ),

    unverified(
      "acceptance",
      "manufacturing",
      "Manufacturing feasibility",
      "Manufacturing tolerances and feasibility remain unverified.",
      "technical-acceptance",
    ),

    unverified(
      "acceptance",
      "browser-runtime",
      "Sketch browser runtime",
      "Actual application behavior remains unverified.",
      "browser-runtime",
    ),

    unverified(
      "acceptance",
      "phase-four",
      "Phase 4 technical acceptance",
      "Previous workspace and exact CAD feasibility gates remain pending.",
      "technical-acceptance",
    ),

    unverified(
      "acceptance",
      "phase-five",
      "Phase 5 technical acceptance",
      "Phase 5.1 through Phase 5.6 acceptance remains pending.",
      "technical-acceptance",
    ),

    unverified(
      "acceptance",
      "phase-three-deferred",
      "Five deferred Phase 3 steps",
      "All five unresolved Phase 3 steps remain deferred.",
      "technical-acceptance",
    ),
  ]);
}

/* =========================================================
 * 42. DIAGNOSTIC COLLECTION VALIDATION
 * ======================================================= */

export function validateSketchDiagnosticCollection(diagnostics) {
  if (
    !Array.isArray(diagnostics) ||
    diagnostics.length > SKETCH_DIAGNOSTICS_LIMITS.maximumDiagnostics ||
    !validateSketchDiagnosticData(diagnostics, {
      maximumBytes: SKETCH_DIAGNOSTICS_LIMITS.maximumReportBytes,
    })
  ) {
    return false;
  }

  const identifiers = new Set();

  for (const diagnostic of diagnostics) {
    if (
      !validateSketchDiagnosticDescriptor(diagnostic) ||
      identifiers.has(diagnostic.id)
    ) {
      return false;
    }

    identifiers.add(diagnostic.id);
  }

  return true;
}

/* =========================================================
 * 43. DIAGNOSTIC SUMMARY
 * ======================================================= */

function summarizeValidatedDiagnostics(diagnostics) {
  const summary = {
    total: diagnostics.length,

    passed: 0,

    failed: 0,

    warning: 0,

    skipped: 0,

    unverified: 0,

    criticalFailures: 0,

    evaluated: 0,

    passPercentage: null,

    coveragePercentage: 0,
  };

  for (const diagnostic of diagnostics) {
    summary[diagnostic.status]++;

    if (diagnostic.status === "failed" && diagnostic.severity === "critical") {
      summary.criticalFailures++;
    }
  }

  summary.evaluated = summary.passed + summary.failed + summary.warning;

  if (summary.evaluated > 0) {
    summary.passPercentage = Number(
      ((summary.passed / summary.evaluated) * 100).toFixed(2),
    );
  }

  if (summary.total > 0) {
    summary.coveragePercentage = Number(
      ((summary.evaluated / summary.total) * 100).toFixed(2),
    );
  }

  return Object.freeze(summary);
}

export function summarizeSketchDiagnostics(diagnostics) {
  if (!validateSketchDiagnosticCollection(diagnostics)) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_REPORT,
      "Invalid diagnostic collection.",
    );
  }

  return summarizeValidatedDiagnostics(diagnostics);
}

export function summarizeSketchDiagnosticsByCategory(diagnostics) {
  if (!validateSketchDiagnosticCollection(diagnostics)) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_REPORT,
      "Invalid diagnostic collection.",
    );
  }

  return Object.freeze(
    CATEGORY_VALUES.map((category) =>
      Object.freeze({
        category,

        ...summarizeValidatedDiagnostics(
          diagnostics.filter((item) => item.category === category),
        ),
      }),
    ),
  );
}

/* =========================================================
 * 44. ISOLATED FIXTURE FACTORIES
 * ======================================================= */

function createFixtureDocument() {
  const plane = sketchTypes.createSketchConstructionPlane({
    type: "XZ",
  });

  const entity = sketchTypes.createSketchEntity({
    id: "fixture-line",

    sketchId: "fixture-sketch",

    planeId: plane.id,

    type: "line",

    parameters: {
      start: [0, 0],
      end: [10, 0],
    },
  });

  return sketchTypes.createSketchDocument({
    id: "fixture-sketch",

    plane,

    entities: [entity],
  });
}

function createFixtureDiagnostic(overrides = {}) {
  return createSketchDiagnosticDescriptor({
    category: "configuration",

    key: "fixture",

    label: "Diagnostic fixture",

    status: "passed",

    message: "Fixture accepted.",

    ...overrides,
  });
}

/* =========================================================
 * 45. PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runSketchDiagnosticsSelfChecks() {
  const checks = [];

  function check(key, label, evaluator) {
    if (checks.length >= SKETCH_DIAGNOSTICS_LIMITS.maximumSelfChecks) {
      throw new SketchDiagnosticError(
        SKETCH_DIAGNOSTIC_ERROR.RESOURCE_LIMIT,
        "Self-check capacity exceeded.",
      );
    }

    checks.push(
      runCheck("self-checks", key, label, evaluator, "pure-function"),
    );
  }

  check(
    "identifier",
    "Deterministic diagnostic identifier",
    () =>
      createSketchDiagnosticIdentifier("entity", "fixture") ===
      "sketch:entity:fixture",
  );

  check("descriptor", "Valid immutable diagnostic descriptor", () => {
    const descriptor = createFixtureDiagnostic();

    return (
      Object.isFrozen(descriptor) &&
      validateSketchDiagnosticDescriptor(descriptor)
    );
  });

  check(
    "descriptor-restriction",
    "Execution flag protection",
    () =>
      !validateSketchDiagnosticDescriptor({
        ...createFixtureDiagnostic(),

        executionEnabled: true,
      }),
  );

  check(
    "acceptance-protection",
    "Automatic acceptance rejected",
    () =>
      !validateSketchDiagnosticDescriptor({
        ...createFixtureDiagnostic(),

        technicalAcceptanceGranted: true,
      }),
  );

  check(
    "runtime-protection",
    "Runtime certification rejected",
    () =>
      !validateSketchDiagnosticDescriptor({
        ...createFixtureDiagnostic(),

        verificationLevel: "browser-runtime",
      }),
  );

  check(
    "shared-adapter",
    "Basic tools diagnostic adapter",
    () =>
      basicToolsDiagnostics.validateDiagnosticDescriptor(
        toBasicToolsDiagnostic(createFixtureDiagnostic()),
      ).valid,
  );

  check(
    "duplicate-diagnostics",
    "Duplicate diagnostic identifiers rejected",
    () => {
      const item = createFixtureDiagnostic();

      return !validateSketchDiagnosticCollection([item, item]);
    },
  );

  check("point-valid", "Valid local point", () =>
    isSketchDiagnosticPoint([1, 2]),
  );

  check(
    "point-invalid",
    "Non-finite point rejected",
    () => !isSketchDiagnosticPoint([Infinity, 0]),
  );

  check(
    "point-sparse",
    "Sparse point rejected",
    () => !isSketchDiagnosticPoint(new Array(2)),
  );

  check("world-point", "Valid world coordinate", () =>
    isSketchDiagnosticWorldPoint([1, 2, 3]),
  );

  check(
    "distance",
    "Millimeter distance calculation",
    () => calculateSketchDiagnosticDistance([0, 0], [3, 4]) === 5,
  );

  check(
    "duplicate-points",
    "Duplicate point detection",
    () =>
      findSketchDiagnosticDuplicatePoints([
        [0, 0],
        [1, 0],
        [0, 0],
      ]).duplicateCount === 1,
  );

  check(
    "distinct-points",
    "Distinct point acceptance",
    () =>
      findSketchDiagnosticDuplicatePoints([
        [0, 0],
        [1, 0],
        [2, 0],
      ]).duplicateCount === 0,
  );

  check(
    "degenerate-segment",
    "Degenerate segment detection",
    () =>
      !inspectSketchDiagnosticSegments([
        [0, 0],
        [0, 0],
      ]).valid,
  );

  check(
    "segment-length",
    "Valid segment length",
    () =>
      inspectSketchDiagnosticSegments([
        [0, 0],
        [10, 0],
      ]).totalLength === 10,
  );

  check(
    "closed-profile",
    "Closed polygon segment count",
    () =>
      inspectSketchDiagnosticSegments(
        [
          [0, 0],
          [10, 0],
          [10, 10],
          [0, 10],
        ],
        true,
      ).segmentCount === 4,
  );

  check(
    "polygon-area",
    "Polygon signed area",
    () =>
      calculateSketchDiagnosticSignedArea([
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 10],
      ]) === 100,
  );

  check(
    "polygon-orientation",
    "Clockwise polygon orientation",
    () =>
      inspectSketchPolygonOrientation([
        [0, 0],
        [0, 10],
        [10, 10],
        [10, 0],
      ]).orientation === "clockwise",
  );

  check(
    "zero-area",
    "Degenerate polygon area",
    () =>
      inspectSketchPolygonOrientation([
        [0, 0],
        [1, 0],
        [2, 0],
      ]).degenerate,
  );

  check(
    "segment-crossing",
    "Crossing segments detected",
    () =>
      classifySketchSegmentIntersection([0, 0], [10, 10], [0, 10], [10, 0])
        .type === "crossing",
  );

  check(
    "segment-parallel",
    "Parallel segments detected",
    () =>
      classifySketchSegmentIntersection([0, 0], [10, 0], [0, 1], [10, 1])
        .type === "parallel",
  );

  check(
    "segment-overlap",
    "Collinear overlap detected",
    () =>
      classifySketchSegmentIntersection([0, 0], [10, 0], [5, 0], [15, 0])
        .type === "collinear-overlap",
  );

  check(
    "simple-polygon",
    "Simple polygon accepted",
    () =>
      inspectSketchSelfIntersections(
        [
          [0, 0],
          [10, 0],
          [10, 10],
          [0, 10],
        ],
        true,
      ).valid,
  );

  check(
    "bow-tie-polygon",
    "Self-intersecting polygon rejected",
    () =>
      inspectSketchSelfIntersections(
        [
          [0, 0],
          [10, 10],
          [0, 10],
          [10, 0],
        ],
        true,
      ).intersectionCount === 1,
  );

  check(
    "intersection-budget",
    "Intersection work budget enforced",
    () =>
      !inspectSketchSelfIntersections(
        Array.from({ length: 400 }, (_, index) => [index, index % 2]),
        false,
      ).complete,
  );

  check(
    "document",
    "Canonical sketch document fixture",
    () => validateSketchDiagnosticDocument(createFixtureDocument()).valid,
  );

  check(
    "document-profile",
    "Linear entity profile diagnostics",
    () =>
      inspectSketchDocumentProfiles(createFixtureDocument()).readyCount === 1,
  );

  check("revision-valid", "Matching sketch revision token", () => {
    const document = createFixtureDocument();

    const token = createSketchDiagnosticRevisionToken(document);

    return validateSketchDiagnosticRevision(document, token).valid;
  });

  check("revision-stale", "Stale sketch revision rejected", () => {
    const document = createFixtureDocument();

    const token = createSketchDiagnosticRevisionToken(document);

    return (
      validateSketchDiagnosticRevision(document, {
        ...token,

        sketchRevision: token.sketchRevision + 1,
      }).stale === true
    );
  });

  check("selection-valid", "Valid sketch selection", () => {
    const document = createFixtureDocument();

    return validateSketchDiagnosticSelection(
      {
        sketchId: document.id,

        sketchRevision: document.revision,

        selectedIds: ["fixture-line"],

        activeId: "fixture-line",
      },
      document,
    ).valid;
  });

  check("selection-stale", "Missing selection entity rejected", () => {
    const document = createFixtureDocument();

    return !validateSketchDiagnosticSelection(
      {
        sketchId: document.id,

        sketchRevision: document.revision,

        selectedIds: ["missing-entity"],

        activeId: null,
      },
      document,
    ).valid;
  });

  check(
    "preview-empty",
    "Empty preview collection accepted",
    () => validateSketchPreviewResources([]).valid,
  );

  check(
    "preview-budget",
    "Oversized preview collection rejected",
    () =>
      !validateSketchPreviewResources(
        Array(SKETCH_DIAGNOSTICS_LIMITS.maximumPreviewObjects + 1).fill(null),
      ).valid,
  );

  check(
    "constraint-empty",
    "Empty constraint projection accepted",
    () => inspectSketchConstraintReferences([], createFixtureDocument()).valid,
  );

  check("serializable-cycle", "Cyclic data rejected", () => {
    const data = {};

    data.self = data;

    return !validateSketchDiagnosticData(data);
  });

  check("input-preservation", "Caller-owned diagnostic data preserved", () => {
    const details = {
      nested: {
        value: 1,
      },
    };

    const descriptor = createFixtureDiagnostic({ details });

    return (
      !Object.isFrozen(details) &&
      !Object.isFrozen(details.nested) &&
      Object.isFrozen(descriptor.details.nested)
    );
  });

  check("summary", "Diagnostic summary accuracy", () => {
    const summary = summarizeSketchDiagnostics([
      createFixtureDiagnostic({
        key: "pass",
      }),

      createFixtureDiagnostic({
        key: "unknown",

        status: "unverified",
      }),
    ]);

    return (
      summary.total === 2 &&
      summary.passed === 1 &&
      summary.unverified === 1 &&
      summary.coveragePercentage === 50
    );
  });

  check("restrictions", "Restricted capabilities remain disabled", () =>
    Object.values(SKETCH_DIAGNOSTICS_RESTRICTIONS).every(
      (value) => value === false,
    ),
  );

  check("acceptance-gates", "Acceptance gates remain unverified", () =>
    inspectSketchAcceptanceGates().every(
      (item) => item.status === "unverified",
    ),
  );

  const summary = summarizeValidatedDiagnostics(checks);

  return freezeOwnedData({
    version: SKETCH_DIAGNOSTICS_VERSION,

    phase: SKETCH_DIAGNOSTICS_PHASE,

    passed: summary.total > 0 && summary.passed === summary.total,

    checks,

    summary,

    executionEnabled: false,

    integrationVerified: false,

    browserRuntimeVerified: false,

    technicallyAccepted: false,
  });
}

/* =========================================================
 * 46. ATOMIC DIAGNOSTIC COLLECTOR
 * ======================================================= */

function createDiagnosticCollector(maximum) {
  const items = [];

  const identifiers = new Set();

  function append(diagnostics) {
    if (
      !Array.isArray(diagnostics) ||
      items.length + diagnostics.length > maximum
    ) {
      throw new SketchDiagnosticError(
        SKETCH_DIAGNOSTIC_ERROR.RESOURCE_LIMIT,
        "Diagnostic collection budget exceeded.",
      );
    }

    for (const diagnostic of diagnostics) {
      if (
        !validateSketchDiagnosticDescriptor(diagnostic) ||
        identifiers.has(diagnostic.id)
      ) {
        throw new SketchDiagnosticError(
          SKETCH_DIAGNOSTIC_ERROR.INVALID_REPORT,
          "Invalid or duplicate diagnostic.",
        );
      }

      identifiers.add(diagnostic.id);

      items.push(diagnostic);
    }
  }

  function collect() {
    return Object.freeze(
      [...items].sort((first, second) => compareText(first.id, second.id)),
    );
  }

  return Object.freeze({
    append,
    collect,
  });
}

/* =========================================================
 * 47. REPORT STATUS
 * ======================================================= */

function resolveReportStatus(summary) {
  if (summary.failed > 0) {
    return "failed";
  }

  if (summary.warning > 0) {
    return "warning";
  }

  if (summary.unverified > 0 || summary.skipped > 0 || summary.total === 0) {
    return "unverified";
  }

  return "passed";
}

function createReportBase() {
  return {
    version: SKETCH_DIAGNOSTICS_VERSION,

    phase: SKETCH_DIAGNOSTICS_PHASE,

    contractVersion: SKETCH_DIAGNOSTICS_CONTRACT_VERSION,

    mode: SKETCH_DIAGNOSTICS_MODE,

    atomic: true,

    coordinates: SKETCH_DIAGNOSTICS_COORDINATES,

    restrictions: SKETCH_DIAGNOSTICS_RESTRICTIONS,

    executionEnabled: false,

    mutationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,

    snappingExecuted: false,

    constraintsSolved: false,

    integrationVerified: false,

    browserRuntimeVerified: false,

    topologyVerified: false,

    exactGeometryVerified: false,

    manufacturingVerified: false,

    technicallyAccepted: false,

    projectPersistenceEnabled: false,

    deferredPhaseThreeSteps: 5,
  };
}

function createFailedReport(error) {
  return freezeOwnedData({
    ...createReportBase(),

    status: "failed",

    valid: false,

    complete: false,

    passed: false,

    diagnostics: [],

    summary: summarizeValidatedDiagnostics([]),

    categories: [],

    error: {
      code: error?.code ?? SKETCH_DIAGNOSTIC_ERROR.DIAGNOSTIC_EXCEPTION,

      message: safeErrorMessage(error),
    },
  });
}

/* =========================================================
 * 48. CENTRALIZED SKETCH DIAGNOSTIC REPORT
 * ======================================================= */

export function createSketchDiagnostics({
  options = {},
  document = null,
  expectedRevisionToken = null,
  previews = null,
  selection = null,
  snapResult = null,
  constraints = null,
} = {}) {
  try {
    const normalized = normalizeSketchDiagnosticOptions(options);

    const collector = createDiagnosticCollector(normalized.maximumDiagnostics);

    function include(enabled, category, key, label, provider) {
      collector.append(enabled ? provider() : [skipped(category, key, label)]);
    }

    include(
      normalized.includeDependencies,
      "dependencies",
      "dependency-group",
      "Sketch dependencies",
      inspectSketchDiagnosticDependencies,
    );

    include(
      normalized.includeConfiguration,
      "configuration",
      "configuration-group",
      "Sketch configuration",
      inspectSketchConfiguration,
    );

    include(
      normalized.includePrimitives,
      "primitives",
      "primitive-group",
      "Sketch primitive contracts",
      inspectSketchPrimitiveContracts,
    );

    include(
      normalized.includeDocument,
      "document",
      "document-group",
      "Sketch document diagnostics",
      () => inspectSketchDocument(document, expectedRevisionToken),
    );

    include(
      normalized.includeProfiles,
      "profile",
      "profile-group",
      "Sketch profile diagnostics",
      () => inspectSketchProfiles(document),
    );

    include(
      normalized.includePreviews,
      "preview",
      "preview-group",
      "Sketch preview diagnostics",
      () => inspectSketchPreviews(previews, document),
    );

    include(
      normalized.includeSelection,
      "selection",
      "selection-group",
      "Sketch selection diagnostics",
      () => inspectSketchSelection(selection, document),
    );

    include(
      normalized.includeSnapping,
      "snapping",
      "snapping-group",
      "Sketch snapping diagnostics",
      () => inspectSketchSnapping(snapResult, document),
    );

    include(
      normalized.includeConstraints,
      "constraints",
      "constraint-group",
      "Sketch constraint diagnostics",
      () => inspectSketchConstraints(constraints, document),
    );

    include(
      normalized.includeIntegration,
      "integration",
      "integration-group",
      "Sketch UI integration",
      inspectSketchUIIntegration,
    );

    /*
     * Restrictions and acceptance gates
     * cannot be omitted through options.
     */

    collector.append(inspectSketchDiagnosticRestrictions());

    collector.append(inspectSketchAcceptanceGates());

    include(
      normalized.includeSelfChecks,
      "self-checks",
      "self-check-group",
      "Sketch diagnostic self-checks",
      () => runSketchDiagnosticsSelfChecks().checks,
    );

    const diagnostics = collector.collect();

    const summary = summarizeValidatedDiagnostics(diagnostics);

    const status = resolveReportStatus(summary);

    const report = {
      ...createReportBase(),

      status,

      valid: true,

      complete: true,

      passed: status === "passed",

      noDetectedFailures: summary.failed === 0,

      diagnostics,

      summary,

      categories: summarizeSketchDiagnosticsByCategory(diagnostics),

      options: normalized,

      error: null,
    };

    return cloneSerializableData(
      report,
      SKETCH_DIAGNOSTICS_LIMITS.maximumReportBytes,
    );
  } catch (error) {
    return createFailedReport(error);
  }
}

/* =========================================================
 * 49. REPORT VALIDATION
 * ======================================================= */

export function validateSketchDiagnosticReport(report) {
  if (
    !isPlainObject(report) ||
    !validateSketchDiagnosticData(report, {
      maximumBytes: SKETCH_DIAGNOSTICS_LIMITS.maximumReportBytes,
    })
  ) {
    return Object.freeze({
      valid: false,
      technicallyAccepted: false,
    });
  }

  const base = createReportBase();

  const compatible = Object.entries(base).every(([key, value]) => {
    if (value !== null && typeof value === "object") {
      return JSON.stringify(report[key]) === JSON.stringify(value);
    }

    return report[key] === value;
  });

  if (!compatible || !validateSketchDiagnosticCollection(report.diagnostics)) {
    return Object.freeze({
      valid: false,
      technicallyAccepted: false,
    });
  }

  const summary = summarizeValidatedDiagnostics(report.diagnostics);

  const summaryCompatible =
    JSON.stringify(report.summary) === JSON.stringify(summary);

  if (!summaryCompatible) {
    return Object.freeze({
      valid: false,
      technicallyAccepted: false,
    });
  }

  if (report.valid === false && report.complete === false) {
    return Object.freeze({
      valid:
        report.status === "failed" &&
        report.passed === false &&
        report.diagnostics.length === 0 &&
        isPlainObject(report.error),

      complete: false,

      technicallyAccepted: false,
    });
  }

  const status = resolveReportStatus(summary);

  const identifiers = new Set(report.diagnostics.map((item) => item.id));

  const requiredGates = inspectSketchAcceptanceGates();

  const gatesPresent = requiredGates.every(
    (gate) =>
      identifiers.has(gate.id) &&
      report.diagnostics.some(
        (item) => item.id === gate.id && item.status === "unverified",
      ),
  );

  const restrictionChecksPresent = inspectSketchDiagnosticRestrictions().every(
    (check) => identifiers.has(check.id),
  );

  const categoriesCompatible =
    JSON.stringify(report.categories) ===
    JSON.stringify(summarizeSketchDiagnosticsByCategory(report.diagnostics));

  return Object.freeze({
    valid:
      report.valid === true &&
      report.complete === true &&
      report.error === null &&
      report.status === status &&
      report.passed === (status === "passed") &&
      report.noDetectedFailures === (summary.failed === 0) &&
      gatesPresent &&
      restrictionChecksPresent &&
      categoriesCompatible,

    complete: report.complete === true,

    technicallyAccepted: false,

    originAuthenticated: false,
  });
}

/* =========================================================
 * 50. DIAGNOSTIC FILTERING
 * ======================================================= */

export function filterSketchDiagnostics(
  diagnostics,
  { statuses = null, categories = null, search = "" } = {},
) {
  if (
    !validateSketchDiagnosticCollection(diagnostics) ||
    (statuses !== null &&
      (!Array.isArray(statuses) ||
        statuses.length > STATUS_VALUES.length ||
        !statuses.every((status) => STATUS_VALUES.includes(status)))) ||
    (categories !== null &&
      (!Array.isArray(categories) ||
        categories.length > CATEGORY_VALUES.length ||
        !categories.every((category) => CATEGORY_VALUES.includes(category)))) ||
    typeof search !== "string" ||
    search.length > 256
  ) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_INPUT,
      "Invalid diagnostic filter.",
    );
  }

  const query = search.trim().toLowerCase();

  const filtered = diagnostics.filter((diagnostic) => {
    const statusMatches =
      statuses === null || statuses.includes(diagnostic.status);

    const categoryMatches =
      categories === null || categories.includes(diagnostic.category);

    const searchMatches =
      query.length === 0 ||
      [
        diagnostic.id,
        diagnostic.label,
        diagnostic.message,
        diagnostic.category,
      ].some((value) => value.toLowerCase().includes(query));

    return statusMatches && categoryMatches && searchMatches;
  });

  return cloneSerializableData(
    filtered,
    SKETCH_DIAGNOSTICS_LIMITS.maximumReportBytes,
  );
}

export function getFailedSketchDiagnostics(report) {
  return filterSketchDiagnostics(report?.diagnostics ?? EMPTY_ARRAY, {
    statuses: ["failed"],
  });
}

export function getUnverifiedSketchDiagnostics(report) {
  return filterSketchDiagnostics(report?.diagnostics ?? EMPTY_ARRAY, {
    statuses: ["unverified"],
  });
}

/* =========================================================
 * 51. REPORT SERIALIZATION
 * ======================================================= */

export function serializeSketchDiagnosticReport(
  report,
  { pretty = true } = {},
) {
  if (!validateSketchDiagnosticReport(report).valid) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_REPORT,
      "Cannot serialize an invalid report.",
    );
  }

  const serialized = JSON.stringify(report, null, pretty ? 2 : 0);

  if (
    getByteLength(serialized) > SKETCH_DIAGNOSTICS_LIMITS.maximumReportBytes
  ) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.RESOURCE_LIMIT,
      "Serialized report exceeds byte budget.",
    );
  }

  return serialized;
}

/* =========================================================
 * 52. CONSOLE REPORT DESCRIPTORS
 * ======================================================= */

export function createSketchDiagnosticConsoleRows(report) {
  if (!validateSketchDiagnosticReport(report).valid) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_REPORT,
      "Invalid diagnostic report.",
    );
  }

  return freezeOwnedData(
    report.diagnostics.map((diagnostic) => ({
      category: diagnostic.category,

      label: diagnostic.label,

      status: diagnostic.status,

      severity: diagnostic.severity,

      verification: diagnostic.verificationLevel,

      message: diagnostic.message,
    })),
  );
}

export function printSketchDiagnosticReport(report) {
  if (!validateSketchDiagnosticReport(report).valid) {
    throw new SketchDiagnosticError(
      SKETCH_DIAGNOSTIC_ERROR.INVALID_REPORT,
      "Invalid diagnostic report.",
    );
  }

  const summary = report.summary;

  return [
    "JewelCAD Studio — Sketch Diagnostics",

    `Version: ${report.version}`,

    `Phase: ${report.phase}`,

    `Status: ${report.status}`,

    `Complete: ${report.complete}`,

    `Total: ${summary.total}`,

    `Passed: ${summary.passed}`,

    `Failed: ${summary.failed}`,

    `Warnings: ${summary.warning}`,

    `Skipped: ${summary.skipped}`,

    `Unverified: ${summary.unverified}`,

    `Coverage: ${summary.coveragePercentage}%`,

    "Exact geometry: Unverified",

    "Topology: Unverified",

    "Manufacturing feasibility: Unverified",

    "Constraint solvability: Unverified",

    "Browser runtime: Unverified",

    "Technical acceptance: Pending",

    "CAD execution: Disabled",

    "Workspace mutation: Disabled",

    "Phase 3 deferred steps: 5",

    ...(report.error ? [`Error: ${report.error.message}`] : []),
  ].join("\n");
}

/* =========================================================
 * 53. EXECUTION BOUNDARY
 * ======================================================= */

export function isSketchDiagnosticExecutionEnabled() {
  return false;
}

export function isSketchDiagnosticMutationEnabled() {
  return false;
}

export function getSketchDiagnosticExecutionStatus() {
  return Object.freeze({
    version: SKETCH_DIAGNOSTICS_VERSION,

    phase: SKETCH_DIAGNOSTICS_PHASE,

    mode: SKETCH_DIAGNOSTICS_MODE,

    diagnosticEvaluationEnabled: true,

    cadExecutionEnabled: false,

    commandExecutionEnabled: false,

    workspaceMutationEnabled: false,

    snappingExecutionEnabled: false,

    constraintSolvingEnabled: false,

    geometryGenerationEnabled: false,

    persistenceEnabled: false,

    automaticAcceptanceEnabled: false,

    restrictions: SKETCH_DIAGNOSTICS_RESTRICTIONS,
  });
}

/* =========================================================
 * 54. PUBLIC DIAGNOSTICS SERVICE
 * ======================================================= */

export const sketchDiagnosticsService = Object.freeze({
  version: SKETCH_DIAGNOSTICS_VERSION,

  phase: SKETCH_DIAGNOSTICS_PHASE,

  contractVersion: SKETCH_DIAGNOSTICS_CONTRACT_VERSION,

  mode: SKETCH_DIAGNOSTICS_MODE,

  limits: SKETCH_DIAGNOSTICS_LIMITS,

  coordinates: SKETCH_DIAGNOSTICS_COORDINATES,

  restrictions: SKETCH_DIAGNOSTICS_RESTRICTIONS,

  normalizeOptions: normalizeSketchDiagnosticOptions,

  createIdentifier: createSketchDiagnosticIdentifier,

  createDescriptor: createSketchDiagnosticDescriptor,

  tryCreateDescriptor: tryCreateSketchDiagnosticDescriptor,

  validateDescriptor: validateSketchDiagnosticDescriptor,

  validateData: validateSketchDiagnosticData,

  toBasicToolsDiagnostic,

  inspectDependencies: inspectSketchDiagnosticDependencies,

  inspectConfiguration: inspectSketchConfiguration,

  inspectPrimitives: inspectSketchPrimitiveContracts,

  planeToWorld: diagnosticPlaneToWorld,

  worldToPlane: diagnosticWorldToPlane,

  calculateDistance: calculateSketchDiagnosticDistance,

  findDuplicatePoints: findSketchDiagnosticDuplicatePoints,

  inspectSegments: inspectSketchDiagnosticSegments,

  calculateSignedArea: calculateSketchDiagnosticSignedArea,

  inspectPolygonOrientation: inspectSketchPolygonOrientation,

  classifySegmentIntersection: classifySketchSegmentIntersection,

  inspectSelfIntersections: inspectSketchSelfIntersections,

  inspectEntityProfile: inspectSketchEntityProfile,

  inspectDocumentProfiles: inspectSketchDocumentProfiles,

  validateDocument: validateSketchDiagnosticDocument,

  validatePreviewResources: validateSketchPreviewResources,

  validatePreviews: validateSketchDiagnosticPreviews,

  createRevisionToken: createSketchDiagnosticRevisionToken,

  validateRevision: validateSketchDiagnosticRevision,

  validateSelection: validateSketchDiagnosticSelection,

  inspectSnapResult: inspectSketchSnapResult,

  inspectConstraintReferences: inspectSketchConstraintReferences,

  inspectConstraintConflicts: inspectSketchConstraintConflicts,

  inspectUIIntegration: inspectSketchUIIntegration,

  inspectRestrictions: inspectSketchDiagnosticRestrictions,

  inspectAcceptanceGates: inspectSketchAcceptanceGates,

  validateCollection: validateSketchDiagnosticCollection,

  summarize: summarizeSketchDiagnostics,

  summarizeByCategory: summarizeSketchDiagnosticsByCategory,

  runSelfChecks: runSketchDiagnosticsSelfChecks,

  createReport: createSketchDiagnostics,

  validateReport: validateSketchDiagnosticReport,

  filter: filterSketchDiagnostics,

  getFailed: getFailedSketchDiagnostics,

  getUnverified: getUnverifiedSketchDiagnostics,

  serializeReport: serializeSketchDiagnosticReport,

  createConsoleRows: createSketchDiagnosticConsoleRows,

  printReport: printSketchDiagnosticReport,

  isExecutionEnabled: isSketchDiagnosticExecutionEnabled,

  isMutationEnabled: isSketchDiagnosticMutationEnabled,

  getExecutionStatus: getSketchDiagnosticExecutionStatus,
});

/* =========================================================
 * 55. DEFAULT EXPORT
 * ======================================================= */

export default sketchDiagnosticsService;

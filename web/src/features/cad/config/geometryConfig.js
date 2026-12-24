/**
 * JewelCAD Studio
 * Phase 6.2.1 - Geometry & Topology Configuration
 *
 * Contract-only configuration foundation.
 *
 * Coordinate conventions:
 * - Right-handed coordinate system
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * This module does not initialize a CAD kernel, generate geometry,
 * allocate native resources, or mutate workspace state.
 */

import * as cadKernelConfig from "./cadKernelConfig.js";
import * as cadKernelConstants from "../constants/cadKernelConstants.js";
import * as cadKernelUtils from "../utils/cadKernelUtils.js";
import * as kernelTypes from "../kernel/kernelTypes.js";
import * as kernelValidation from "../kernel/kernelValidation.js";

/* =========================================================
 * 01. MODULE INFORMATION
 * ======================================================= */

export const GEOMETRY_CONFIG_VERSION = "1.0.0";

export const GEOMETRY_CONFIG_PHASE = "6.2.1";

export const GEOMETRY_CONTRACT_VERSION = 1;

export const GEOMETRY_CONFIG_MODE = "contract-only";

export const GEOMETRY_CONFIG_MODULE = "geometryConfig";

export const GEOMETRY_EXECUTION_ENABLED = false;

export const TOPOLOGY_EXECUTION_ENABLED = false;

export const GEOMETRY_GENERATION_ENABLED = false;

export const TOPOLOGY_GENERATION_ENABLED = false;

export const GEOMETRY_TECHNICAL_ACCEPTANCE_GRANTED = false;

/* =========================================================
 * 02. INTERNAL IMMUTABILITY UTILITIES
 * ======================================================= */

function deepFreeze(value, visited = new WeakSet()) {
  if (value === null || typeof value !== "object" || visited.has(value)) {
    return value;
  }

  visited.add(value);

  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);

    if (descriptor && Object.hasOwn(descriptor, "value")) {
      deepFreeze(descriptor.value, visited);
    }
  }

  return Object.freeze(value);
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isPositiveNumber(value) {
  return isFiniteNumber(value) && value > 0;
}

function isNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function isSafeIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 128 &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !["constructor", "prototype", "__proto__"].includes(value)
  );
}

function readOwnDataProperty(object, key) {
  if (object === null || typeof object !== "object") {
    return undefined;
  }

  const descriptor = Object.getOwnPropertyDescriptor(object, key);

  if (!descriptor || !hasOwn(descriptor, "value")) {
    return undefined;
  }

  return descriptor.value;
}

function getOwnDataKeys(object) {
  if (!isPlainObject(object)) {
    return null;
  }

  const keys = Reflect.ownKeys(object);

  for (const key of keys) {
    if (typeof key !== "string") {
      return null;
    }

    const descriptor = Object.getOwnPropertyDescriptor(object, key);

    if (
      !descriptor ||
      !descriptor.enumerable ||
      !hasOwn(descriptor, "value") ||
      ["__proto__", "prototype", "constructor"].includes(key)
    ) {
      return null;
    }
  }

  return keys;
}

/* =========================================================
 * 03. COORDINATE CONFIGURATION
 * ======================================================= */

export const GEOMETRY_COORDINATES = deepFreeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

export const GEOMETRY_AXIS_CONFIG = deepFreeze({
  x: [1, 0, 0],
  y: [0, 1, 0],
  z: [0, 0, 1],

  origin: [0, 0, 0],

  defaultUp: [0, 1, 0],

  defaultPlane: "XZ",
});

export const GEOMETRY_PLANE_CONFIG = deepFreeze({
  XY: {
    id: "XY",
    origin: [0, 0, 0],
    u: [1, 0, 0],
    v: [0, 1, 0],
    normal: [0, 0, 1],
  },

  XZ: {
    id: "XZ",
    origin: [0, 0, 0],
    u: [1, 0, 0],
    v: [0, 0, -1],
    normal: [0, 1, 0],
  },

  YZ: {
    id: "YZ",
    origin: [0, 0, 0],
    u: [0, 1, 0],
    v: [0, 0, 1],
    normal: [1, 0, 0],
  },
});

/* =========================================================
 * 04. SUPPORTED GEOMETRY TYPES
 * ======================================================= */

/**
 * Independent expected contract values.
 *
 * These declarations are checked against kernelTypes.js.
 * They are not evidence of executable kernel support.
 */

export const GEOMETRY_SUPPORTED_TYPES = deepFreeze([
  "point",
  "curve",
  "surface",
  "solid",
  "compound",
]);

export const GEOMETRY_SUPPORTED_CURVE_TYPES = deepFreeze([
  "line",
  "polyline",
  "circle",
  "arc",
  "ellipse",
  "spline",
]);

export const GEOMETRY_SUPPORTED_SURFACE_TYPES = deepFreeze([
  "plane",
  "cylinder",
  "cone",
  "sphere",
  "torus",
  "bspline",
]);

export const GEOMETRY_SUPPORTED_SOLID_TYPES = deepFreeze([
  "box",
  "cylinder",
  "cone",
  "sphere",
  "torus",
  "feature",
]);

export const GEOMETRY_SUPPORTED_PRIMITIVES = deepFreeze([
  "box",
  "cylinder",
  "cone",
  "sphere",
  "torus",
]);

export const GEOMETRY_SUPPORTED_TOPOLOGY_TYPES = deepFreeze([
  "vertex",
  "edge",
  "wire",
  "face",
  "shell",
  "solid",
  "compsolid",
  "compound",
]);

export const GEOMETRY_SUPPORTED_FEATURE_TYPES = deepFreeze([
  "primitive",
  "extrude",
  "revolve",
  "sweep",
  "loft",
  "boolean",
  "fillet",
  "chamfer",
  "shell",
  "offset",
]);

export const GEOMETRY_SUPPORTED_REPRESENTATIONS = deepFreeze([
  "descriptor",
  "analytic",
  "brep",
  "tessellated",
]);

/* =========================================================
 * 05. GEOMETRY TYPE DEFINITIONS
 * ======================================================= */

export const GEOMETRY_TYPE_CONFIG = deepFreeze({
  point: {
    dimension: 0,
    descriptorSupported: true,
    generationEnabled: false,
    exactGeometryVerified: false,
  },

  curve: {
    dimension: 1,
    descriptorSupported: true,
    generationEnabled: false,
    exactGeometryVerified: false,
  },

  surface: {
    dimension: 2,
    descriptorSupported: true,
    generationEnabled: false,
    exactGeometryVerified: false,
  },

  solid: {
    dimension: 3,
    descriptorSupported: true,
    generationEnabled: false,
    exactGeometryVerified: false,
  },

  compound: {
    dimension: null,
    descriptorSupported: true,
    generationEnabled: false,
    exactGeometryVerified: false,
  },
});

/* =========================================================
 * 06. TOPOLOGY TYPE DEFINITIONS
 * ======================================================= */

export const GEOMETRY_TOPOLOGY_CONFIG = deepFreeze({
  vertex: {
    dimension: 0,
    referenceSupported: true,
    generationEnabled: false,
  },

  edge: {
    dimension: 1,
    referenceSupported: true,
    generationEnabled: false,
  },

  wire: {
    dimension: 1,
    referenceSupported: true,
    generationEnabled: false,
  },

  face: {
    dimension: 2,
    referenceSupported: true,
    generationEnabled: false,
  },

  shell: {
    dimension: 2,
    referenceSupported: true,
    generationEnabled: false,
  },

  solid: {
    dimension: 3,
    referenceSupported: true,
    generationEnabled: false,
  },

  compsolid: {
    dimension: 3,
    referenceSupported: true,
    generationEnabled: false,
  },

  compound: {
    dimension: null,
    referenceSupported: true,
    generationEnabled: false,
  },
});

/**
 * Conservative descriptor-level compatibility rules.
 *
 * These rules do not establish native topology existence,
 * geometric validity, or OpenCascade topology semantics.
 */

export const GEOMETRY_TOPOLOGY_COMPATIBILITY = deepFreeze({
  point: ["vertex"],

  curve: ["vertex", "edge", "wire"],

  surface: ["vertex", "edge", "wire", "face", "shell"],

  solid: ["vertex", "edge", "wire", "face", "shell", "solid"],

  compound: [
    "vertex",
    "edge",
    "wire",
    "face",
    "shell",
    "solid",
    "compsolid",
    "compound",
  ],
});

/* =========================================================
 * 07. NUMERICAL CONFIGURATION
 * ======================================================= */

export const GEOMETRY_NUMERIC_CONFIG = deepFreeze({
  minimumLength: 0.001,
  maximumLength: 100000,

  minimumRadius: 0.001,
  maximumRadius: 50000,

  minimumAngle: 0.000001,
  maximumAngle: Math.PI * 2,

  maximumCoordinateMagnitude: 100000,

  minimumScale: 0.0001,
  maximumScale: 10000,

  minimumCurveDegree: 1,
  maximumCurveDegree: 10,

  minimumSurfaceDegree: 1,
  maximumSurfaceDegree: 10,

  maximumIdentifierLength: 128,
  maximumLabelLength: 256,
});

/* =========================================================
 * 08. NUMERICAL TOLERANCES
 * ======================================================= */

/**
 * Structural and mathematical tolerances only.
 *
 * Exact kernel and manufacturing tolerances remain unset
 * until the corresponding technical gates are satisfied.
 */

export const GEOMETRY_TOLERANCES = deepFreeze({
  linear: 0.000001,

  angular: 0.000001,

  coordinate: 0.000001,

  vectorEquality: 0.000001,

  pointEquality: 0.000001,

  directionNormalization: 0.000001,

  collinearity: 0.000001,

  intersection: 0.00001,

  closure: 0.00001,

  zeroLength: 0.000000001,

  minimumArea: 0.000001,

  minimumVolume: 0.000000001,

  exactKernelTolerance: null,

  manufacturingTolerance: null,
});

/* =========================================================
 * 09. RESOURCE BUDGET CONFIGURATION
 * ======================================================= */

/**
 * Proposed conservative descriptor-level resource ceilings.
 *
 * These values do not represent native kernel memory,
 * execution capacity, or verified performance benchmarks.
 */

export const GEOMETRY_RESOURCE_LIMITS = deepFreeze({
  maximumGeometries: 1000,

  maximumTopologyReferences: 5000,

  maximumFeatures: 1000,

  maximumReferences: 1000,

  maximumDependencies: 1000,

  maximumDependencyEdges: 20000,

  maximumDependencyDepth: 64,

  maximumPointsPerCurve: 1000,

  maximumControlPoints: 1000,

  maximumCurvesPerGeometry: 1000,

  maximumSurfacesPerGeometry: 1000,

  maximumChildrenPerCompound: 1000,

  maximumVertices: 250000,

  maximumTriangles: 250000,

  maximumIndices: 750000,

  maximumDescriptorBytes: 1048576,

  maximumSnapshotBytes: 1048576,

  maximumMetadataBytes: 16384,

  maximumPayloadDepth: 20,

  maximumPayloadNodes: 100000,

  maximumIssues: 250,

  maximumDiagnosticChecks: 250,

  maximumOperationsPerBatch: 100,
});

export const GEOMETRY_RESOURCE_BUDGET_KEYS = deepFreeze({
  geometries: "maximumGeometries",

  topologyReferences: "maximumTopologyReferences",

  features: "maximumFeatures",

  references: "maximumReferences",

  dependencies: "maximumDependencies",

  dependencyEdges: "maximumDependencyEdges",

  dependencyDepth: "maximumDependencyDepth",

  pointsPerCurve: "maximumPointsPerCurve",

  controlPoints: "maximumControlPoints",

  curvesPerGeometry: "maximumCurvesPerGeometry",

  surfacesPerGeometry: "maximumSurfacesPerGeometry",

  childrenPerCompound: "maximumChildrenPerCompound",

  vertices: "maximumVertices",

  triangles: "maximumTriangles",

  indices: "maximumIndices",

  descriptorBytes: "maximumDescriptorBytes",

  snapshotBytes: "maximumSnapshotBytes",

  metadataBytes: "maximumMetadataBytes",

  payloadDepth: "maximumPayloadDepth",

  payloadNodes: "maximumPayloadNodes",

  operations: "maximumOperationsPerBatch",
});

/* =========================================================
 * 10. CURVE CONFIGURATION
 * ======================================================= */

export const GEOMETRY_CURVE_CONFIG = deepFreeze({
  line: {
    minimumPoints: 2,
    maximumPoints: 2,
    closedSupported: false,
    descriptorSupported: true,
  },

  polyline: {
    minimumPoints: 2,
    maximumPoints: 1000,
    closedSupported: true,
    descriptorSupported: true,
  },

  circle: {
    minimumRadius: 0.001,
    maximumRadius: 50000,
    closed: true,
    descriptorSupported: true,
  },

  arc: {
    minimumRadius: 0.001,
    maximumRadius: 50000,
    minimumSweepAngle: 0.000001,
    maximumSweepAngle: Math.PI * 2,
    descriptorSupported: true,
  },

  ellipse: {
    minimumRadius: 0.001,
    maximumRadius: 50000,
    closed: true,
    descriptorSupported: true,
  },

  spline: {
    minimumControlPoints: 2,
    maximumControlPoints: 1000,
    minimumDegree: 1,
    maximumDegree: 10,
    closedSupported: true,
    descriptorSupported: true,
  },
});

/* =========================================================
 * 11. SURFACE CONFIGURATION
 * ======================================================= */

export const GEOMETRY_SURFACE_CONFIG = deepFreeze({
  plane: {
    descriptorSupported: true,
    periodicU: false,
    periodicV: false,
  },

  cylinder: {
    descriptorSupported: true,
    periodicU: true,
    periodicV: false,
  },

  cone: {
    descriptorSupported: true,
    periodicU: true,
    periodicV: false,
  },

  sphere: {
    descriptorSupported: true,
    periodicU: true,
    periodicV: false,
  },

  torus: {
    descriptorSupported: true,
    periodicU: true,
    periodicV: true,
  },

  bspline: {
    descriptorSupported: true,
    periodicU: null,
    periodicV: null,
    minimumDegree: 1,
    maximumDegree: 10,
  },
});

/* =========================================================
 * 12. BOUNDING BOX CONFIGURATION
 * ======================================================= */

export const GEOMETRY_BOUNDS_CONFIG = deepFreeze({
  supportedTypes: ["axis-aligned", "oriented"],

  defaultType: "axis-aligned",

  descriptorSupported: true,

  minimumCoordinate: -100000,

  maximumCoordinate: 100000,

  allowDegenerateBounds: true,

  requireOrderedExtents: true,

  requireFiniteCoordinates: true,

  boundsComputationEnabled: false,

  nativeBoundsInspectionEnabled: false,

  exactBoundsVerified: false,
});

/* =========================================================
 * 13. MEASUREMENT CONFIGURATION
 * ======================================================= */

export const GEOMETRY_METRICS_CONFIG = deepFreeze({
  supportedMetrics: [
    "length",
    "perimeter",
    "area",
    "volume",
    "centroid",
    "distance",
    "angle",
  ],

  units: {
    length: "mm",
    perimeter: "mm",
    area: "mm2",
    volume: "mm3",
    centroid: "mm",
    distance: "mm",
    angle: "rad",
  },

  descriptorSupported: true,

  measurementExecutionEnabled: false,

  exactMeasurementEnabled: false,

  nativeMeasurementEnabled: false,

  manufacturingMeasurementEnabled: false,

  approximateResultsVerified: false,
});

/* =========================================================
 * 14. REVISION CONFIGURATION
 * ======================================================= */

export const GEOMETRY_REVISION_CONFIG = deepFreeze({
  initialRevision: 0,

  minimumRevision: 0,

  maximumRevision: Number.MAX_SAFE_INTEGER,

  requireGeometryRevision: true,

  requireTopologyOwnerRevision: true,

  requireWorkspaceRevision: true,

  requireExpectedRevision: true,

  rejectStaleReferences: true,

  rejectDuplicateIdentifiers: true,

  persistentNamingVerified: false,

  liveWorkspaceVerificationEnabled: false,

  automaticRevisionMutationEnabled: false,
});

/* =========================================================
 * 15. EXECUTION RESTRICTIONS
 * ======================================================= */

export const GEOMETRY_RESTRICTIONS = deepFreeze({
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

  runtimeSessionCreation: false,

  nativeResourceAllocation: false,

  nativeResourceRelease: false,

  geometryMaterialization: false,

  topologyMaterialization: false,

  geometryRegistryMutation: false,

  topologyRegistryMutation: false,

  geometryMeasurementExecution: false,

  boundsComputationExecution: false,

  persistentTopologyNaming: false,

  recoveryExecution: false,

  automaticRetry: false,

  runtimeAuthorization: false,
});

export const GEOMETRY_REQUIRED_RESTRICTIONS = deepFreeze(
  Object.keys(GEOMETRY_RESTRICTIONS),
);

/* =========================================================
 * 16. FEATURE CONFIGURATION
 * ======================================================= */

export const GEOMETRY_FEATURES = deepFreeze({
  configuration: true,

  descriptorContracts: true,

  coordinateValidation: true,

  resourceBudgetValidation: true,

  restrictionValidation: true,

  configurationDiagnostics: true,

  structuralSelfChecks: true,

  geometryDescriptorFactories: false,

  topologyDescriptorFactories: false,

  geometryRegistryIntegration: false,

  topologyRegistryIntegration: false,

  geometryReferenceResolution: false,

  geometryBoundsIntegration: false,

  geometryMetricsIntegration: false,

  workspaceIntegration: false,

  runtimeExecution: false,
});

/* =========================================================
 * 17. TECHNICAL ACCEPTANCE GATES
 * ======================================================= */

export const GEOMETRY_ACCEPTANCE_GATES = deepFreeze({
  phase3DeferredSteps: 5,

  phase4TechnicalAcceptanceGranted: false,

  phase4ExactCadFeasibilityVerified: false,

  phase4CylinderRoundTripVerified: false,

  phase4RingRoundTripVerified: false,

  phase4PerformanceBenchmarkVerified: false,

  phase5TechnicalAcceptanceGranted: false,

  phase5CommandDiagnosticsComplete: false,

  phase5WorkspaceIntegrationVerified: false,

  phase61SourceDeliveryReported: true,

  phase61RepositoryVerified: false,

  phase61StructuralChecksVerified: false,

  phase61IntegrationVerified: false,

  phase61TechnicalAcceptanceGranted: false,

  phase61PreliminaryAuditFindings: 12,

  phase62ContractDevelopmentAuthorized: true,

  phase62RepositoryVerified: false,

  phase62IntegrationVerified: false,

  phase62RuntimeVerified: false,

  phase62TechnicalAcceptanceGranted: false,

  executionAuthorized: false,

  manufacturingAcceptanceGranted: false,

  technicalAcceptanceGranted: false,
});

/* =========================================================
 * 18. CENTRALIZED CONFIGURATION
 * ======================================================= */

export const GEOMETRY_CONFIG = deepFreeze({
  module: GEOMETRY_CONFIG_MODULE,

  version: GEOMETRY_CONFIG_VERSION,

  phase: GEOMETRY_CONFIG_PHASE,

  contractVersion: GEOMETRY_CONTRACT_VERSION,

  mode: GEOMETRY_CONFIG_MODE,

  coordinates: GEOMETRY_COORDINATES,

  axes: GEOMETRY_AXIS_CONFIG,

  planes: GEOMETRY_PLANE_CONFIG,

  supportedTypes: GEOMETRY_SUPPORTED_TYPES,

  supportedCurveTypes: GEOMETRY_SUPPORTED_CURVE_TYPES,

  supportedSurfaceTypes: GEOMETRY_SUPPORTED_SURFACE_TYPES,

  supportedSolidTypes: GEOMETRY_SUPPORTED_SOLID_TYPES,

  supportedPrimitives: GEOMETRY_SUPPORTED_PRIMITIVES,

  supportedTopologyTypes: GEOMETRY_SUPPORTED_TOPOLOGY_TYPES,

  supportedFeatureTypes: GEOMETRY_SUPPORTED_FEATURE_TYPES,

  supportedRepresentations: GEOMETRY_SUPPORTED_REPRESENTATIONS,

  geometryTypes: GEOMETRY_TYPE_CONFIG,

  topologyTypes: GEOMETRY_TOPOLOGY_CONFIG,

  topologyCompatibility: GEOMETRY_TOPOLOGY_COMPATIBILITY,

  numeric: GEOMETRY_NUMERIC_CONFIG,

  tolerances: GEOMETRY_TOLERANCES,

  resources: GEOMETRY_RESOURCE_LIMITS,

  resourceBudgetKeys: GEOMETRY_RESOURCE_BUDGET_KEYS,

  curves: GEOMETRY_CURVE_CONFIG,

  surfaces: GEOMETRY_SURFACE_CONFIG,

  bounds: GEOMETRY_BOUNDS_CONFIG,

  metrics: GEOMETRY_METRICS_CONFIG,

  revisions: GEOMETRY_REVISION_CONFIG,

  features: GEOMETRY_FEATURES,

  restrictions: GEOMETRY_RESTRICTIONS,

  acceptanceGates: GEOMETRY_ACCEPTANCE_GATES,

  executionEnabled: false,

  geometryGenerationEnabled: false,

  topologyGenerationEnabled: false,

  technicalAcceptanceGranted: false,
});

/* =========================================================
 * 19. VALIDATION CODES
 * ======================================================= */

export const GEOMETRY_CONFIG_VALIDATION_CODE = deepFreeze({
  OK: "OK",

  INVALID_TYPE: "INVALID_TYPE",

  INVALID_FIELD: "INVALID_FIELD",

  INVALID_VERSION: "INVALID_VERSION",

  INVALID_COORDINATES: "INVALID_COORDINATES",

  INVALID_NUMBER: "INVALID_NUMBER",

  INVALID_RANGE: "INVALID_RANGE",

  INVALID_TOLERANCE: "INVALID_TOLERANCE",

  INVALID_RESOURCE_BUDGET: "INVALID_RESOURCE_BUDGET",

  INVALID_GEOMETRY_TYPE: "INVALID_GEOMETRY_TYPE",

  INVALID_TOPOLOGY_TYPE: "INVALID_TOPOLOGY_TYPE",

  INVALID_RESTRICTION: "INVALID_RESTRICTION",

  MISSING_FIELD: "MISSING_FIELD",

  MISSING_EXPORT: "MISSING_EXPORT",

  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",

  UNSUPPORTED_FIELD: "UNSUPPORTED_FIELD",

  UNSUPPORTED_CAPABILITY: "UNSUPPORTED_CAPABILITY",

  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",

  CONTRACT_MISMATCH: "CONTRACT_MISMATCH",

  EXECUTION_DISABLED: "EXECUTION_DISABLED",

  INTEGRATION_UNVERIFIED: "INTEGRATION_UNVERIFIED",

  ACCEPTANCE_PENDING: "ACCEPTANCE_PENDING",
});

export const GEOMETRY_CONFIG_DIAGNOSTIC_STATUS = deepFreeze({
  PASSED: "passed",

  FAILED: "failed",

  UNVERIFIED: "unverified",

  BLOCKED: "blocked",

  SKIPPED: "skipped",
});

export const GEOMETRY_CONFIG_DIAGNOSTIC_SEVERITY = deepFreeze({
  INFO: "info",

  WARNING: "warning",

  ERROR: "error",

  CRITICAL: "critical",
});

const CODE = GEOMETRY_CONFIG_VALIDATION_CODE;

const STATUS = GEOMETRY_CONFIG_DIAGNOSTIC_STATUS;

/* =========================================================
 * 20. VALIDATION REPORT FACTORIES
 * ======================================================= */

function createIssue(code, path, message) {
  return deepFreeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createValidationResult(issues = []) {
  const maximumIssues = GEOMETRY_RESOURCE_LIMITS.maximumIssues;

  return deepFreeze({
    version: GEOMETRY_CONFIG_VERSION,

    phase: GEOMETRY_CONFIG_PHASE,

    contractVersion: GEOMETRY_CONTRACT_VERSION,

    mode: GEOMETRY_CONFIG_MODE,

    valid: issues.length === 0,

    code: issues.length === 0 ? CODE.OK : issues[0].code,

    issueCount: issues.length,

    issues: issues.slice(0, maximumIssues),

    issuesTruncated: issues.length > maximumIssues,

    executionEnabled: false,

    executionAuthorized: false,

    geometryGenerated: false,

    topologyGenerated: false,

    workspaceMutated: false,

    runtimeVerified: false,

    technicalAcceptanceGranted: false,
  });
}

export class GeometryConfigError extends Error {
  constructor(report) {
    super("Geometry configuration validation failed.");

    this.name = "GeometryConfigError";

    this.code = report.code;

    this.report = report;
  }
}

/* =========================================================
 * 21. SAFE CONFIGURATION ACCESSORS
 * ======================================================= */

export function getGeometryConfig() {
  return GEOMETRY_CONFIG;
}

export function getGeometryCoordinates() {
  return GEOMETRY_COORDINATES;
}

export function getGeometryNumericConfig() {
  return GEOMETRY_NUMERIC_CONFIG;
}

export function getGeometryTolerances() {
  return GEOMETRY_TOLERANCES;
}

export function getGeometryResourceLimits() {
  return GEOMETRY_RESOURCE_LIMITS;
}

export function getGeometryRestrictions() {
  return GEOMETRY_RESTRICTIONS;
}

export function getGeometryAcceptanceGates() {
  return GEOMETRY_ACCEPTANCE_GATES;
}

export function getGeometryFeatures() {
  return GEOMETRY_FEATURES;
}

export function getGeometryConfigSection(section) {
  if (typeof section !== "string" || !hasOwn(GEOMETRY_CONFIG, section)) {
    return null;
  }

  return GEOMETRY_CONFIG[section];
}

export function getGeometryTypeConfig(type) {
  if (typeof type !== "string" || !hasOwn(GEOMETRY_TYPE_CONFIG, type)) {
    return null;
  }

  return GEOMETRY_TYPE_CONFIG[type];
}

export function getTopologyTypeConfig(type) {
  if (typeof type !== "string" || !hasOwn(GEOMETRY_TOPOLOGY_CONFIG, type)) {
    return null;
  }

  return GEOMETRY_TOPOLOGY_CONFIG[type];
}

export function getGeometryPlaneConfig(planeId) {
  if (typeof planeId !== "string" || !hasOwn(GEOMETRY_PLANE_CONFIG, planeId)) {
    return null;
  }

  return GEOMETRY_PLANE_CONFIG[planeId];
}

export function getGeometryCurveConfig(type) {
  if (typeof type !== "string" || !hasOwn(GEOMETRY_CURVE_CONFIG, type)) {
    return null;
  }

  return GEOMETRY_CURVE_CONFIG[type];
}

export function getGeometrySurfaceConfig(type) {
  if (typeof type !== "string" || !hasOwn(GEOMETRY_SURFACE_CONFIG, type)) {
    return null;
  }

  return GEOMETRY_SURFACE_CONFIG[type];
}

export function getGeometryTolerance(name) {
  if (typeof name !== "string" || !hasOwn(GEOMETRY_TOLERANCES, name)) {
    return null;
  }

  return GEOMETRY_TOLERANCES[name];
}

export function getGeometryResourceLimit(name) {
  if (typeof name !== "string" || !hasOwn(GEOMETRY_RESOURCE_LIMITS, name)) {
    return null;
  }

  return GEOMETRY_RESOURCE_LIMITS[name];
}

export function getGeometryMeasurementUnit(metric) {
  if (
    typeof metric !== "string" ||
    !hasOwn(GEOMETRY_METRICS_CONFIG.units, metric)
  ) {
    return null;
  }

  return GEOMETRY_METRICS_CONFIG.units[metric];
}

/* =========================================================
 * 22. SUPPORTED TYPE SELECTORS
 * ======================================================= */

export function isSupportedGeometryType(type) {
  return GEOMETRY_SUPPORTED_TYPES.includes(type);
}

export function isSupportedCurveType(type) {
  return GEOMETRY_SUPPORTED_CURVE_TYPES.includes(type);
}

export function isSupportedSurfaceType(type) {
  return GEOMETRY_SUPPORTED_SURFACE_TYPES.includes(type);
}

export function isSupportedSolidType(type) {
  return GEOMETRY_SUPPORTED_SOLID_TYPES.includes(type);
}

export function isSupportedPrimitiveType(type) {
  return GEOMETRY_SUPPORTED_PRIMITIVES.includes(type);
}

export function isSupportedTopologyType(type) {
  return GEOMETRY_SUPPORTED_TOPOLOGY_TYPES.includes(type);
}

export function isSupportedGeometryFeatureType(type) {
  return GEOMETRY_SUPPORTED_FEATURE_TYPES.includes(type);
}

export function isSupportedGeometryRepresentation(type) {
  return GEOMETRY_SUPPORTED_REPRESENTATIONS.includes(type);
}

export function isGeometryFeatureEnabled(feature) {
  return (
    typeof feature === "string" &&
    hasOwn(GEOMETRY_FEATURES, feature) &&
    GEOMETRY_FEATURES[feature] === true
  );
}

export function getCompatibleTopologyTypes(geometryType) {
  if (
    typeof geometryType !== "string" ||
    !hasOwn(GEOMETRY_TOPOLOGY_COMPATIBILITY, geometryType)
  ) {
    return Object.freeze([]);
  }

  return GEOMETRY_TOPOLOGY_COMPATIBILITY[geometryType];
}

export function isGeometryTopologyCompatible(geometryType, topologyType) {
  return getCompatibleTopologyTypes(geometryType).includes(topologyType);
}

/* =========================================================
 * 23. EXECUTION STATUS ACCESSORS
 * ======================================================= */

export function isGeometryExecutionEnabled() {
  return false;
}

export function isTopologyExecutionEnabled() {
  return false;
}

export function isGeometryGenerationEnabled() {
  return false;
}

export function isTopologyGenerationEnabled() {
  return false;
}

export function isGeometryTechnicalAcceptanceGranted() {
  return false;
}

export function isGeometryCapabilityEnabled() {
  return false;
}

export function isGeometryOperationExecutable() {
  return false;
}

export function getGeometryExecutionStatus() {
  return deepFreeze({
    mode: GEOMETRY_CONFIG_MODE,

    executionEnabled: false,

    executionAuthorized: false,

    kernelInitialized: false,

    geometryGenerationEnabled: false,

    topologyGenerationEnabled: false,

    nativeAllocationEnabled: false,

    workspaceMutationEnabled: false,

    measurementExecutionEnabled: false,

    exportEnabled: false,

    persistenceEnabled: false,

    manufacturingValidationEnabled: false,

    runtimeVerified: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 24. COORDINATE VALIDATION
 * ======================================================= */

export function validateGeometryCoordinates(
  coordinates = GEOMETRY_COORDINATES,
) {
  const issues = [];

  const keys = getOwnDataKeys(coordinates);

  if (!keys) {
    issues.push(
      createIssue(
        CODE.INVALID_TYPE,
        "coordinates",
        "Coordinates must be a plain data object.",
      ),
    );

    return createValidationResult(issues);
  }

  for (const key of Object.keys(GEOMETRY_COORDINATES)) {
    if (readOwnDataProperty(coordinates, key) !== GEOMETRY_COORDINATES[key]) {
      issues.push(
        createIssue(
          CODE.INVALID_COORDINATES,
          `coordinates.${key}`,
          "Coordinate convention does not match the required contract.",
        ),
      );
    }
  }

  for (const key of keys) {
    if (!hasOwn(GEOMETRY_COORDINATES, key)) {
      issues.push(
        createIssue(
          CODE.UNSUPPORTED_FIELD,
          "coordinates",
          "Unsupported coordinate field.",
        ),
      );
    }
  }

  return createValidationResult(issues);
}

/* =========================================================
 * 25. RESTRICTION VALIDATION
 * ======================================================= */

export function validateGeometryRestrictions(
  restrictions = GEOMETRY_RESTRICTIONS,
) {
  const issues = [];

  const keys = getOwnDataKeys(restrictions);

  if (!keys) {
    return createValidationResult([
      createIssue(
        CODE.INVALID_TYPE,
        "restrictions",
        "Restrictions must be a plain data object.",
      ),
    ]);
  }

  for (const key of GEOMETRY_REQUIRED_RESTRICTIONS) {
    if (!hasOwn(restrictions, key)) {
      issues.push(
        createIssue(
          CODE.MISSING_FIELD,
          `restrictions.${key}`,
          "Mandatory execution restriction is missing.",
        ),
      );

      continue;
    }

    if (readOwnDataProperty(restrictions, key) !== false) {
      issues.push(
        createIssue(
          CODE.INVALID_RESTRICTION,
          `restrictions.${key}`,
          "Restricted capability must remain false.",
        ),
      );
    }
  }

  for (const key of keys) {
    if (!hasOwn(GEOMETRY_RESTRICTIONS, key)) {
      issues.push(
        createIssue(
          CODE.UNSUPPORTED_CAPABILITY,
          "restrictions",
          "Unknown capability is not authorized.",
        ),
      );
    }
  }

  return createValidationResult(issues);
}

/* =========================================================
 * 26. RESOURCE BUDGET VALIDATION
 * ======================================================= */

export function validateGeometryResourceBudget(resources) {
  const issues = [];

  const keys = getOwnDataKeys(resources);

  if (!keys || keys.length === 0) {
    return createValidationResult([
      createIssue(
        CODE.INVALID_RESOURCE_BUDGET,
        "resources",
        "Resource budget must be a nonempty plain data object.",
      ),
    ]);
  }

  for (const key of keys) {
    if (!hasOwn(GEOMETRY_RESOURCE_BUDGET_KEYS, key)) {
      issues.push(
        createIssue(
          CODE.UNSUPPORTED_FIELD,
          "resources",
          "Unknown resource budget field.",
        ),
      );

      continue;
    }

    const value = readOwnDataProperty(resources, key);

    const limitName = GEOMETRY_RESOURCE_BUDGET_KEYS[key];

    const maximum = GEOMETRY_RESOURCE_LIMITS[limitName];

    if (!isNonNegativeInteger(value)) {
      issues.push(
        createIssue(
          CODE.INVALID_RESOURCE_BUDGET,
          `resources.${key}`,
          "Resource count must be a nonnegative safe integer.",
        ),
      );

      continue;
    }

    if (value > maximum) {
      issues.push(
        createIssue(
          CODE.RESOURCE_LIMIT_EXCEEDED,
          `resources.${key}`,
          "Resource count exceeds its configured ceiling.",
        ),
      );
    }
  }

  const triangles = readOwnDataProperty(resources, "triangles");

  const indices = readOwnDataProperty(resources, "indices");

  const vertices = readOwnDataProperty(resources, "vertices");

  if (
    isNonNegativeInteger(triangles) &&
    isNonNegativeInteger(indices) &&
    triangles <= GEOMETRY_RESOURCE_LIMITS.maximumTriangles &&
    indices !== triangles * 3
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_RESOURCE_BUDGET,
        "resources.indices",
        "Triangle index count must equal triangle count multiplied by three.",
      ),
    );
  }

  if (
    isNonNegativeInteger(triangles) &&
    isNonNegativeInteger(vertices) &&
    triangles > 0 &&
    vertices < 3
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_RESOURCE_BUDGET,
        "resources.vertices",
        "A nonempty triangle collection requires at least three vertices.",
      ),
    );
  }

  return createValidationResult(issues);
}

/* =========================================================
 * 27. STRICT CONFIGURATION COMPARISON
 * ======================================================= */

/**
 * Compare candidate configuration with the canonical,
 * immutable configuration.
 *
 * Candidate configuration cannot override safety limits,
 * execution restrictions, acceptance gates, or coordinates.
 *
 * Intended for ordinary application data, not hostile proxies.
 */

function compareCanonicalValue(candidate, expected, path, issues, depth = 0) {
  if (issues.length >= GEOMETRY_RESOURCE_LIMITS.maximumIssues) {
    return;
  }

  if (depth > GEOMETRY_RESOURCE_LIMITS.maximumPayloadDepth) {
    issues.push(
      createIssue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        path,
        "Configuration nesting exceeds the allowed depth.",
      ),
    );

    return;
  }

  if (expected === null || typeof expected !== "object") {
    if (!Object.is(candidate, expected)) {
      issues.push(
        createIssue(
          CODE.CONTRACT_MISMATCH,
          path,
          "Value differs from the canonical configuration.",
        ),
      );
    }

    return;
  }

  if (Array.isArray(expected)) {
    if (
      !Array.isArray(candidate) ||
      Object.getPrototypeOf(candidate) !== Array.prototype ||
      candidate.length !== expected.length
    ) {
      issues.push(
        createIssue(
          CODE.CONTRACT_MISMATCH,
          path,
          "Array does not match the canonical configuration.",
        ),
      );

      return;
    }

    const candidateKeys = Reflect.ownKeys(candidate);

    if (candidateKeys.length !== expected.length + 1) {
      issues.push(
        createIssue(
          CODE.INVALID_FIELD,
          path,
          "Array contains missing or unsupported properties.",
        ),
      );

      return;
    }

    for (let index = 0; index < expected.length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(
        candidate,
        String(index),
      );

      if (
        !descriptor ||
        !descriptor.enumerable ||
        !hasOwn(descriptor, "value")
      ) {
        issues.push(
          createIssue(
            CODE.INVALID_FIELD,
            `${path}[${index}]`,
            "Array entries must be ordinary data properties.",
          ),
        );

        continue;
      }

      compareCanonicalValue(
        descriptor.value,
        expected[index],
        `${path}[${index}]`,
        issues,
        depth + 1,
      );
    }

    return;
  }

  const candidateKeys = getOwnDataKeys(candidate);

  if (!candidateKeys) {
    issues.push(
      createIssue(
        CODE.INVALID_TYPE,
        path,
        "Configuration section must be a plain data object.",
      ),
    );

    return;
  }

  const expectedKeys = Object.keys(expected);

  if (candidateKeys.length !== expectedKeys.length) {
    issues.push(
      createIssue(
        CODE.CONTRACT_MISMATCH,
        path,
        "Configuration section has an incompatible field count.",
      ),
    );
  }

  for (const key of expectedKeys) {
    if (issues.length >= GEOMETRY_RESOURCE_LIMITS.maximumIssues) {
      break;
    }

    if (!hasOwn(candidate, key)) {
      issues.push(
        createIssue(
          CODE.MISSING_FIELD,
          `${path}.${key}`,
          "Required configuration field is missing.",
        ),
      );

      continue;
    }

    compareCanonicalValue(
      readOwnDataProperty(candidate, key),
      expected[key],
      `${path}.${key}`,
      issues,
      depth + 1,
    );
  }

  if (
    candidateKeys.some((key) => !hasOwn(expected, key)) &&
    issues.length < GEOMETRY_RESOURCE_LIMITS.maximumIssues
  ) {
    issues.push(
      createIssue(
        CODE.UNSUPPORTED_FIELD,
        path,
        "Configuration contains unsupported fields.",
      ),
    );
  }
}

/* =========================================================
 * 28. NUMERIC CONFIGURATION VALIDATION
 * ======================================================= */

export function validateGeometryNumericConfig(
  numeric = GEOMETRY_NUMERIC_CONFIG,
) {
  const issues = [];

  compareCanonicalValue(numeric, GEOMETRY_NUMERIC_CONFIG, "numeric", issues);

  if (issues.length > 0) {
    return createValidationResult(issues);
  }

  const ranges = [
    ["minimumLength", "maximumLength"],
    ["minimumRadius", "maximumRadius"],
    ["minimumAngle", "maximumAngle"],
    ["minimumScale", "maximumScale"],
    ["minimumCurveDegree", "maximumCurveDegree"],
    ["minimumSurfaceDegree", "maximumSurfaceDegree"],
  ];

  for (const [minimumKey, maximumKey] of ranges) {
    const minimum = readOwnDataProperty(numeric, minimumKey);

    const maximum = readOwnDataProperty(numeric, maximumKey);

    if (
      !isPositiveNumber(minimum) ||
      !isPositiveNumber(maximum) ||
      minimum > maximum
    ) {
      issues.push(
        createIssue(
          CODE.INVALID_RANGE,
          `numeric.${minimumKey}`,
          "Invalid configured numeric range.",
        ),
      );
    }
  }

  return createValidationResult(issues);
}

/* =========================================================
 * 29. TOLERANCE VALIDATION
 * ======================================================= */

export function validateGeometryTolerances(tolerances = GEOMETRY_TOLERANCES) {
  const issues = [];

  compareCanonicalValue(tolerances, GEOMETRY_TOLERANCES, "tolerances", issues);

  if (issues.length > 0) {
    return createValidationResult(issues);
  }

  for (const key of Object.keys(GEOMETRY_TOLERANCES)) {
    const value = readOwnDataProperty(tolerances, key);

    if (key === "exactKernelTolerance" || key === "manufacturingTolerance") {
      if (value !== null) {
        issues.push(
          createIssue(
            CODE.INVALID_TOLERANCE,
            `tolerances.${key}`,
            "Unverified exact or manufacturing tolerance must remain null.",
          ),
        );
      }

      continue;
    }

    if (!isPositiveNumber(value)) {
      issues.push(
        createIssue(
          CODE.INVALID_TOLERANCE,
          `tolerances.${key}`,
          "Tolerance must be a finite positive number.",
        ),
      );
    }
  }

  return createValidationResult(issues);
}

/* =========================================================
 * 30. RESOURCE LIMIT CONFIGURATION VALIDATION
 * ======================================================= */

export function validateGeometryResourceLimits(
  resources = GEOMETRY_RESOURCE_LIMITS,
) {
  const issues = [];

  compareCanonicalValue(
    resources,
    GEOMETRY_RESOURCE_LIMITS,
    "resources",
    issues,
  );

  if (issues.length > 0) {
    return createValidationResult(issues);
  }

  for (const key of Object.keys(GEOMETRY_RESOURCE_LIMITS)) {
    const value = readOwnDataProperty(resources, key);

    if (!Number.isSafeInteger(value) || value <= 0) {
      issues.push(
        createIssue(
          CODE.INVALID_RESOURCE_BUDGET,
          `resources.${key}`,
          "Resource ceiling must be a positive safe integer.",
        ),
      );
    }
  }

  if (resources.maximumIndices !== resources.maximumTriangles * 3) {
    issues.push(
      createIssue(
        CODE.INVALID_RESOURCE_BUDGET,
        "resources.maximumIndices",
        "Maximum index count is incompatible with triangle capacity.",
      ),
    );
  }

  if (resources.maximumMetadataBytes > resources.maximumDescriptorBytes) {
    issues.push(
      createIssue(
        CODE.INVALID_RESOURCE_BUDGET,
        "resources.maximumMetadataBytes",
        "Metadata ceiling exceeds descriptor capacity.",
      ),
    );
  }

  return createValidationResult(issues);
}

/* =========================================================
 * 31. COMPLETE CONFIGURATION VALIDATION
 * ======================================================= */

export function validateGeometryConfig(config = GEOMETRY_CONFIG) {
  const issues = [];

  compareCanonicalValue(config, GEOMETRY_CONFIG, "geometryConfig", issues);

  if (issues.length > 0) {
    return createValidationResult(issues);
  }

  const reports = [
    validateGeometryCoordinates(config.coordinates),

    validateGeometryNumericConfig(config.numeric),

    validateGeometryTolerances(config.tolerances),

    validateGeometryResourceLimits(config.resources),

    validateGeometryRestrictions(config.restrictions),
  ];

  for (const report of reports) {
    issues.push(...report.issues);
  }

  return createValidationResult(issues);
}

export function assertGeometryConfig(config = GEOMETRY_CONFIG) {
  const report = validateGeometryConfig(config);

  if (!report.valid) {
    throw new GeometryConfigError(report);
  }

  return GEOMETRY_CONFIG;
}

/* =========================================================
 * 32. UPSTREAM MODULE INSPECTION
 * ======================================================= */

/**
 * Static imports require successful module loading first.
 *
 * This inspection cannot detect a missing file or an upstream
 * import-time exception because those failures occur before
 * this module becomes available.
 */

const UPSTREAM_MODULES = Object.freeze([
  {
    name: "cadKernelConfig",
    namespace: cadKernelConfig,
    requiredExports: [],
  },

  {
    name: "cadKernelConstants",
    namespace: cadKernelConstants,
    requiredExports: [],
  },

  {
    name: "cadKernelUtils",
    namespace: cadKernelUtils,
    requiredExports: [],
  },

  {
    name: "kernelTypes",
    namespace: kernelTypes,
    requiredExports: [
      "KERNEL_CONTRACT_VERSION",
      "KERNEL_TYPE_COORDINATES",
      "KERNEL_TYPE_LIMITS",
      "KERNEL_TYPE_RESTRICTIONS",
      "KERNEL_GEOMETRY_TYPE",
      "KERNEL_CURVE_TYPE",
      "KERNEL_SURFACE_TYPE",
      "KERNEL_SOLID_TYPE",
      "KERNEL_TOPOLOGY_TYPE",
      "KERNEL_FEATURE_TYPE",
      "KERNEL_REPRESENTATION_TYPE",
    ],
  },

  {
    name: "kernelValidation",
    namespace: kernelValidation,
    requiredExports: [
      "KERNEL_VALIDATION_CONTRACT_VERSION",
      "KERNEL_VALIDATION_COORDINATES",
      "KERNEL_VALIDATION_LIMITS",
      "KERNEL_VALIDATION_RESTRICTIONS",
      "KERNEL_PRIMITIVE_PAYLOAD_CONTRACTS",
    ],
  },
]);

export function inspectGeometryConfigDependencies() {
  const modules = UPSTREAM_MODULES.map((module) => {
    const missingExports = module.requiredExports.filter(
      (name) => !hasOwn(module.namespace, name),
    );

    const requiredExportsKnown = module.requiredExports.length > 0;

    return {
      name: module.name,

      moduleLoaded: true,

      exportCount: Object.keys(module.namespace).length,

      requiredExportCount: module.requiredExports.length,

      missingExports,

      requiredExportsKnown,

      status: !requiredExportsKnown
        ? STATUS.UNVERIFIED
        : missingExports.length > 0
          ? STATUS.FAILED
          : STATUS.PASSED,

      semanticCompatibilityVerified: false,

      moduleSideEffectsAudited: false,
    };
  });

  return deepFreeze({
    moduleCount: modules.length,

    modules,

    complete: false,

    repositoryVerified: false,

    integrationVerified: false,

    executionAuthorized: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 33. UPSTREAM COMPATIBILITY HELPERS
 * ======================================================= */

function enumMatches(expected, upstreamEnum) {
  const keys = getOwnDataKeys(upstreamEnum);

  if (!keys) {
    return false;
  }

  const values = keys.map((key) => readOwnDataProperty(upstreamEnum, key));

  return (
    values.length === expected.length &&
    new Set(values).size === values.length &&
    expected.every((value) => values.includes(value))
  );
}

function createDiagnosticCheck(id, status, message, severity = "info") {
  return deepFreeze({
    id,
    status,
    message,
    severity,
  });
}

function createBooleanCheck(
  id,
  passed,
  successMessage,
  failureMessage,
  failureSeverity = "error",
) {
  return createDiagnosticCheck(
    id,
    passed ? STATUS.PASSED : STATUS.FAILED,
    passed ? successMessage : failureMessage,
    passed ? "info" : failureSeverity,
  );
}

function inspectUpstreamRestrictions(restrictions, requiredKeys) {
  const keys = getOwnDataKeys(restrictions);

  if (!keys || keys.length === 0) {
    return false;
  }

  return (
    requiredKeys.every(
      (key) =>
        hasOwn(restrictions, key) &&
        readOwnDataProperty(restrictions, key) === false,
    ) && keys.every((key) => readOwnDataProperty(restrictions, key) === false)
  );
}

const REQUIRED_KERNEL_RESTRICTIONS = deepFreeze([
  "kernelInitialization",
  "kernelExecution",
  "openCascadeExecution",
  "wasmExecution",
  "geometryWorkerExecution",
  "exactCadModeling",
  "geometryGeneration",
  "topologyGeneration",
  "featureExecution",
  "booleanExecution",
  "tessellationExecution",
  "nativeHandleAllocation",
  "workspaceMutation",
  "zustandMutation",
  "commandExecution",
  "transactionExecution",
  "historyRecording",
  "undoExecution",
  "redoExecution",
  "geometryExport",
  "manufacturingValidation",
  "projectPersistence",
  "projectIntegration",
  "backendIntegration",
  "technicalAcceptance",
]);

/* =========================================================
 * 34. UPSTREAM TYPE COVERAGE
 * ======================================================= */

export function inspectGeometryTypeCoverage() {
  const contracts = [
    {
      id: "geometry-types",
      expected: GEOMETRY_SUPPORTED_TYPES,
      actual: kernelTypes.KERNEL_GEOMETRY_TYPE,
    },

    {
      id: "curve-types",
      expected: GEOMETRY_SUPPORTED_CURVE_TYPES,
      actual: kernelTypes.KERNEL_CURVE_TYPE,
    },

    {
      id: "surface-types",
      expected: GEOMETRY_SUPPORTED_SURFACE_TYPES,
      actual: kernelTypes.KERNEL_SURFACE_TYPE,
    },

    {
      id: "solid-types",
      expected: GEOMETRY_SUPPORTED_SOLID_TYPES,
      actual: kernelTypes.KERNEL_SOLID_TYPE,
    },

    {
      id: "topology-types",
      expected: GEOMETRY_SUPPORTED_TOPOLOGY_TYPES,
      actual: kernelTypes.KERNEL_TOPOLOGY_TYPE,
    },

    {
      id: "feature-types",
      expected: GEOMETRY_SUPPORTED_FEATURE_TYPES,
      actual: kernelTypes.KERNEL_FEATURE_TYPE,
    },

    {
      id: "representation-types",
      expected: GEOMETRY_SUPPORTED_REPRESENTATIONS,
      actual: kernelTypes.KERNEL_REPRESENTATION_TYPE,
    },
  ];

  const coverage = contracts.map((contract) => ({
    id: contract.id,

    expectedCount: contract.expected.length,

    actualCount: isPlainObject(contract.actual)
      ? Object.keys(contract.actual).length
      : 0,

    compatible: enumMatches(contract.expected, contract.actual),
  }));

  const primitiveKeys = getOwnDataKeys(
    kernelValidation.KERNEL_PRIMITIVE_PAYLOAD_CONTRACTS,
  );

  coverage.push({
    id: "primitive-types",

    expectedCount: GEOMETRY_SUPPORTED_PRIMITIVES.length,

    actualCount: primitiveKeys?.length ?? 0,

    compatible:
      primitiveKeys !== null &&
      primitiveKeys.length === GEOMETRY_SUPPORTED_PRIMITIVES.length &&
      GEOMETRY_SUPPORTED_PRIMITIVES.every((type) =>
        primitiveKeys.includes(type),
      ),
  });

  return deepFreeze({
    coverage,

    compatible: coverage.every((item) => item.compatible),

    geometryGenerated: false,

    topologyGenerated: false,

    runtimeVerified: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 35. UPSTREAM RESOURCE COMPATIBILITY
 * ======================================================= */

export function inspectGeometryResourceCompatibility() {
  const comparisons = [
    {
      local: "maximumDescriptorBytes",
      upstream: "maximumDescriptorBytes",
      source: kernelTypes.KERNEL_TYPE_LIMITS,
    },

    {
      local: "maximumMetadataBytes",
      upstream: "maximumMetadataBytes",
      source: kernelTypes.KERNEL_TYPE_LIMITS,
    },

    {
      local: "maximumPayloadDepth",
      upstream: "maximumPayloadDepth",
      source: kernelTypes.KERNEL_TYPE_LIMITS,
    },

    {
      local: "maximumPayloadNodes",
      upstream: "maximumPayloadNodes",
      source: kernelTypes.KERNEL_TYPE_LIMITS,
    },

    {
      local: "maximumReferences",
      upstream: "maximumReferences",
      source: kernelTypes.KERNEL_TYPE_LIMITS,
    },

    {
      local: "maximumDependencies",
      upstream: "maximumDependencies",
      source: kernelTypes.KERNEL_TYPE_LIMITS,
    },

    {
      local: "maximumOperationsPerBatch",
      upstream: "maximumOperationsPerBatch",
      source: kernelTypes.KERNEL_TYPE_LIMITS,
    },

    {
      local: "maximumVertices",
      upstream: "maximumPreviewVertices",
      source: kernelTypes.KERNEL_TYPE_LIMITS,
    },

    {
      local: "maximumTriangles",
      upstream: "maximumPreviewTriangles",
      source: kernelTypes.KERNEL_TYPE_LIMITS,
    },

    {
      local: "maximumIndices",
      upstream: "maximumPreviewIndices",
      source: kernelTypes.KERNEL_TYPE_LIMITS,
    },

    {
      local: "maximumGeometries",
      upstream: "maximumGeometries",
      source: kernelValidation.KERNEL_VALIDATION_LIMITS,
    },

    {
      local: "maximumTopologyReferences",
      upstream: "maximumTopologyReferences",
      source: kernelValidation.KERNEL_VALIDATION_LIMITS,
    },

    {
      local: "maximumFeatures",
      upstream: "maximumFeatures",
      source: kernelValidation.KERNEL_VALIDATION_LIMITS,
    },

    {
      local: "maximumDependencyEdges",
      upstream: "maximumDependencyEdges",
      source: kernelValidation.KERNEL_VALIDATION_LIMITS,
    },

    {
      local: "maximumDependencyDepth",
      upstream: "maximumDependencyDepth",
      source: kernelValidation.KERNEL_VALIDATION_LIMITS,
    },

    {
      local: "maximumSnapshotBytes",
      upstream: "maximumSnapshotBytes",
      source: kernelValidation.KERNEL_VALIDATION_LIMITS,
    },

    {
      local: "maximumIssues",
      upstream: "maximumIssues",
      source: kernelTypes.KERNEL_TYPE_LIMITS,
    },
  ];

  const results = comparisons.map((item) => {
    const localLimit = GEOMETRY_RESOURCE_LIMITS[item.local];

    const upstreamLimit = readOwnDataProperty(item.source, item.upstream);

    const upstreamLimitValid =
      Number.isSafeInteger(upstreamLimit) && upstreamLimit > 0;

    return {
      local: item.local,

      upstream: item.upstream,

      localLimit,

      upstreamLimit: upstreamLimitValid ? upstreamLimit : null,

      compatible: upstreamLimitValid && localLimit <= upstreamLimit,
    };
  });

  return deepFreeze({
    comparisons: results,

    compatible: results.every((item) => item.compatible),

    nativeMemoryVerified: false,

    performanceVerified: false,

    executionAuthorized: false,
  });
}

/* =========================================================
 * 36. INTEGRATION COMPATIBILITY VALIDATION
 * ======================================================= */

export function validateGeometryConfigCompatibility() {
  const issues = [];

  const dependencies = inspectGeometryConfigDependencies();

  for (const module of dependencies.modules) {
    if (module.status === STATUS.FAILED) {
      issues.push(
        createIssue(
          CODE.MISSING_EXPORT,
          `dependencies.${module.name}`,
          "Required upstream exports are missing.",
        ),
      );
    }
  }

  if (kernelTypes.KERNEL_CONTRACT_VERSION !== GEOMETRY_CONTRACT_VERSION) {
    issues.push(
      createIssue(
        CODE.INVALID_VERSION,
        "kernelTypes.contractVersion",
        "Kernel type contract version is incompatible.",
      ),
    );
  }

  if (
    kernelValidation.KERNEL_VALIDATION_CONTRACT_VERSION !==
    GEOMETRY_CONTRACT_VERSION
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_VERSION,
        "kernelValidation.contractVersion",
        "Kernel validation contract version is incompatible.",
      ),
    );
  }

  const coordinateContracts = [
    kernelTypes.KERNEL_TYPE_COORDINATES,

    kernelValidation.KERNEL_VALIDATION_COORDINATES,
  ];

  for (const coordinates of coordinateContracts) {
    if (
      coordinates === undefined ||
      !validateGeometryCoordinates(coordinates).valid
    ) {
      issues.push(
        createIssue(
          CODE.INVALID_COORDINATES,
          "dependencies.coordinates",
          "Upstream coordinate contract is missing or incompatible.",
        ),
      );
    }
  }

  if (!inspectGeometryTypeCoverage().compatible) {
    issues.push(
      createIssue(
        CODE.CONTRACT_MISMATCH,
        "dependencies.typeCoverage",
        "Upstream geometry or topology identifiers are incompatible.",
      ),
    );
  }

  if (!inspectGeometryResourceCompatibility().compatible) {
    issues.push(
      createIssue(
        CODE.CONTRACT_MISMATCH,
        "dependencies.resources",
        "Upstream resource limits are missing or incompatible.",
      ),
    );
  }

  const restrictionContracts = [
    kernelTypes.KERNEL_TYPE_RESTRICTIONS,

    kernelValidation.KERNEL_VALIDATION_RESTRICTIONS,
  ];

  for (const restrictions of restrictionContracts) {
    if (
      !inspectUpstreamRestrictions(restrictions, REQUIRED_KERNEL_RESTRICTIONS)
    ) {
      issues.push(
        createIssue(
          CODE.INVALID_RESTRICTION,
          "dependencies.restrictions",
          "Upstream restrictions are missing or unsafe.",
        ),
      );
    }
  }

  issues.push(
    createIssue(
      CODE.INTEGRATION_UNVERIFIED,
      "integration",
      "Actual repository contracts and technical acceptance remain unverified.",
    ),
  );

  return createValidationResult(issues);
}

/* =========================================================
 * 37. STRUCTURAL SELF-CHECKS
 * ======================================================= */

export function runGeometryConfigSelfChecks() {
  const checks = [];

  function check(id, callback) {
    if (checks.length >= GEOMETRY_RESOURCE_LIMITS.maximumDiagnosticChecks) {
      return;
    }

    let passed = false;

    try {
      passed = callback() === true;
    } catch {
      passed = false;
    }

    checks.push(
      createBooleanCheck(
        id,
        passed,
        "Structural self-check passed.",
        "Structural self-check failed.",
      ),
    );
  }

  // Configuration and immutability.

  check("config-valid", () => validateGeometryConfig().valid);

  check("config-frozen", () => Object.isFrozen(GEOMETRY_CONFIG));

  check("coordinates-frozen", () => Object.isFrozen(GEOMETRY_COORDINATES));

  check("nested-plane-frozen", () =>
    Object.isFrozen(GEOMETRY_PLANE_CONFIG.XZ.u),
  );

  check("resource-limits-frozen", () =>
    Object.isFrozen(GEOMETRY_RESOURCE_LIMITS),
  );

  check("restrictions-frozen", () => Object.isFrozen(GEOMETRY_RESTRICTIONS));

  // Coordinate conventions.

  check("coordinates-valid", () => validateGeometryCoordinates().valid);

  check("right-handed", () => GEOMETRY_COORDINATES.handedness === "right");

  check("y-up", () => GEOMETRY_COORDINATES.upAxis === "Y");

  check("millimeters", () => GEOMETRY_COORDINATES.lengthUnit === "mm");

  check("radians", () => GEOMETRY_COORDINATES.angleUnit === "rad");

  check(
    "reject-left-handed",
    () =>
      !validateGeometryCoordinates({
        ...GEOMETRY_COORDINATES,
        handedness: "left",
      }).valid,
  );

  check(
    "reject-z-up",
    () =>
      !validateGeometryCoordinates({
        ...GEOMETRY_COORDINATES,
        upAxis: "Z",
      }).valid,
  );

  check(
    "reject-degrees",
    () =>
      !validateGeometryCoordinates({
        ...GEOMETRY_COORDINATES,
        angleUnit: "deg",
      }).valid,
  );

  check(
    "reject-extra-coordinate-field",
    () =>
      !validateGeometryCoordinates({
        ...GEOMETRY_COORDINATES,
        unsupported: true,
      }).valid,
  );

  // Supported types.

  check("geometry-type-count", () => GEOMETRY_SUPPORTED_TYPES.length === 5);

  check("curve-type-count", () => GEOMETRY_SUPPORTED_CURVE_TYPES.length === 6);

  check(
    "surface-type-count",
    () => GEOMETRY_SUPPORTED_SURFACE_TYPES.length === 6,
  );

  check("primitive-count", () => GEOMETRY_SUPPORTED_PRIMITIVES.length === 5);

  check(
    "topology-type-count",
    () => GEOMETRY_SUPPORTED_TOPOLOGY_TYPES.length === 8,
  );

  check(
    "feature-type-count",
    () => GEOMETRY_SUPPORTED_FEATURE_TYPES.length === 10,
  );

  check("solid-supported", () => isSupportedGeometryType("solid"));

  check("unknown-geometry-rejected", () => !isSupportedGeometryType("unknown"));

  check("unknown-topology-rejected", () => !isSupportedTopologyType("unknown"));

  check("point-vertex-compatible", () =>
    isGeometryTopologyCompatible("point", "vertex"),
  );

  check(
    "point-face-incompatible",
    () => !isGeometryTopologyCompatible("point", "face"),
  );

  check(
    "curve-solid-incompatible",
    () => !isGeometryTopologyCompatible("curve", "solid"),
  );

  check("solid-face-compatible", () =>
    isGeometryTopologyCompatible("solid", "face"),
  );

  // Numeric configuration.

  check("numeric-valid", () => validateGeometryNumericConfig().valid);

  check(
    "reject-invalid-minimum-length",
    () =>
      !validateGeometryNumericConfig({
        ...GEOMETRY_NUMERIC_CONFIG,
        minimumLength: -1,
      }).valid,
  );

  check(
    "reject-infinite-coordinate-limit",
    () =>
      !validateGeometryNumericConfig({
        ...GEOMETRY_NUMERIC_CONFIG,
        maximumCoordinateMagnitude: Infinity,
      }).valid,
  );

  check("tolerances-valid", () => validateGeometryTolerances().valid);

  check(
    "exact-tolerance-unset",
    () => GEOMETRY_TOLERANCES.exactKernelTolerance === null,
  );

  check(
    "manufacturing-tolerance-unset",
    () => GEOMETRY_TOLERANCES.manufacturingTolerance === null,
  );

  // Resource budgets.

  check("resource-limits-valid", () => validateGeometryResourceLimits().valid);

  check(
    "resource-budget-valid",
    () =>
      validateGeometryResourceBudget({
        geometries: 10,
        topologyReferences: 100,
      }).valid,
  );

  check(
    "resource-budget-zero-valid",
    () =>
      validateGeometryResourceBudget({
        geometries: 0,
      }).valid,
  );

  check(
    "reject-resource-overflow",
    () =>
      !validateGeometryResourceBudget({
        geometries: GEOMETRY_RESOURCE_LIMITS.maximumGeometries + 1,
      }).valid,
  );

  check(
    "reject-negative-resource",
    () =>
      !validateGeometryResourceBudget({
        geometries: -1,
      }).valid,
  );

  check(
    "reject-fractional-resource",
    () =>
      !validateGeometryResourceBudget({
        geometries: 1.5,
      }).valid,
  );

  check(
    "reject-unknown-resource",
    () =>
      !validateGeometryResourceBudget({
        nativeHandles: 1,
      }).valid,
  );

  check(
    "reject-empty-resource-budget",
    () => !validateGeometryResourceBudget({}).valid,
  );

  check(
    "triangle-budget-valid",
    () =>
      validateGeometryResourceBudget({
        vertices: 3,
        triangles: 1,
        indices: 3,
      }).valid,
  );

  check(
    "reject-invalid-triangle-indices",
    () =>
      !validateGeometryResourceBudget({
        triangles: 2,
        indices: 5,
      }).valid,
  );

  check(
    "reject-insufficient-vertices",
    () =>
      !validateGeometryResourceBudget({
        vertices: 2,
        triangles: 1,
      }).valid,
  );

  // Execution restrictions.

  check("restrictions-valid", () => validateGeometryRestrictions().valid);

  check("reject-missing-restriction", () => {
    const candidate = { ...GEOMETRY_RESTRICTIONS };

    delete candidate.kernelExecution;

    return !validateGeometryRestrictions(candidate).valid;
  });

  check(
    "reject-enabled-kernel",
    () =>
      !validateGeometryRestrictions({
        ...GEOMETRY_RESTRICTIONS,
        kernelExecution: true,
      }).valid,
  );

  check(
    "reject-enabled-wasm",
    () =>
      !validateGeometryRestrictions({
        ...GEOMETRY_RESTRICTIONS,
        wasmExecution: true,
      }).valid,
  );

  check(
    "reject-enabled-workspace-mutation",
    () =>
      !validateGeometryRestrictions({
        ...GEOMETRY_RESTRICTIONS,
        workspaceMutation: true,
      }).valid,
  );

  check(
    "reject-unknown-capability",
    () =>
      !validateGeometryRestrictions({
        ...GEOMETRY_RESTRICTIONS,
        unknownCapability: false,
      }).valid,
  );

  check("execution-disabled", () => !isGeometryExecutionEnabled());

  check("geometry-generation-disabled", () => !isGeometryGenerationEnabled());

  check("topology-generation-disabled", () => !isTopologyGenerationEnabled());

  check(
    "technical-acceptance-disabled",
    () => !isGeometryTechnicalAcceptanceGranted(),
  );

  // Safe accessors.

  check(
    "unknown-section-safe",
    () => getGeometryConfigSection("unknown") === null,
  );

  check(
    "prototype-section-safe",
    () => getGeometryConfigSection("__proto__") === null,
  );

  check("unknown-plane-safe", () => getGeometryPlaneConfig("unknown") === null);

  check(
    "unknown-tolerance-safe",
    () => getGeometryTolerance("unknown") === null,
  );

  check(
    "unknown-resource-safe",
    () => getGeometryResourceLimit("unknown") === null,
  );

  check("area-unit-valid", () => getGeometryMeasurementUnit("area") === "mm2");

  check(
    "volume-unit-valid",
    () => getGeometryMeasurementUnit("volume") === "mm3",
  );

  // Data safety.

  check("reject-accessor-property", () => {
    let accessed = false;

    const candidate = {};

    Object.defineProperty(candidate, "geometries", {
      enumerable: true,
      get() {
        accessed = true;
        return 1;
      },
    });

    return (
      !validateGeometryResourceBudget(candidate).valid && accessed === false
    );
  });

  check(
    "reject-native-object",
    () => !validateGeometryResourceBudget(new Date()).valid,
  );

  check(
    "reject-dangerous-property",
    () => !validateGeometryResourceBudget(JSON.parse('{"__proto__":1}')).valid,
  );

  check(
    "reject-config-override",
    () =>
      !validateGeometryConfig({
        ...GEOMETRY_CONFIG,
        executionEnabled: true,
      }).valid,
  );

  check("reject-sparse-type-array", () => {
    const supportedTypes = [...GEOMETRY_SUPPORTED_TYPES];

    delete supportedTypes[0];

    return !validateGeometryConfig({
      ...GEOMETRY_CONFIG,
      supportedTypes,
    }).valid;
  });

  check(
    "safe-identifier-contract",
    () =>
      isSafeIdentifier("geometry-001") &&
      !isSafeIdentifier("__proto__") &&
      !isSafeIdentifier("invalid identifier"),
  );

  // Previous acceptance gates.

  check(
    "phase3-deferred-steps-preserved",
    () => GEOMETRY_ACCEPTANCE_GATES.phase3DeferredSteps === 5,
  );

  check(
    "phase4-acceptance-preserved",
    () => GEOMETRY_ACCEPTANCE_GATES.phase4TechnicalAcceptanceGranted === false,
  );

  check(
    "phase5-acceptance-preserved",
    () => GEOMETRY_ACCEPTANCE_GATES.phase5TechnicalAcceptanceGranted === false,
  );

  check(
    "phase61-acceptance-preserved",
    () => GEOMETRY_ACCEPTANCE_GATES.phase61TechnicalAcceptanceGranted === false,
  );

  check(
    "phase61-findings-preserved",
    () => GEOMETRY_ACCEPTANCE_GATES.phase61PreliminaryAuditFindings === 12,
  );

  check(
    "phase62-execution-not-authorized",
    () => GEOMETRY_ACCEPTANCE_GATES.executionAuthorized === false,
  );

  const passedChecks = checks.filter(
    (item) => item.status === STATUS.PASSED,
  ).length;

  const failedChecks = checks.filter(
    (item) => item.status === STATUS.FAILED,
  ).length;

  return deepFreeze({
    version: GEOMETRY_CONFIG_VERSION,

    phase: GEOMETRY_CONFIG_PHASE,

    mode: GEOMETRY_CONFIG_MODE,

    totalChecks: checks.length,

    passedChecks,

    failedChecks,

    passed: failedChecks === 0,

    checks,

    structuralChecksExecuted: true,

    integrationVerified: false,

    runtimeVerified: false,

    executionEnabled: false,

    executionAuthorized: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 38. CENTRALIZED DIAGNOSTICS
 * ======================================================= */

export function createGeometryConfigDiagnostics({
  includeSelfChecks = false,
} = {}) {
  const configValidation = validateGeometryConfig();

  const dependencies = inspectGeometryConfigDependencies();

  const typeCoverage = inspectGeometryTypeCoverage();

  const resourceCompatibility = inspectGeometryResourceCompatibility();

  const compatibility = validateGeometryConfigCompatibility();

  const checks = [
    createBooleanCheck(
      "local-configuration",
      configValidation.valid,
      "Local configuration is structurally valid.",
      "Local configuration is invalid.",
    ),

    createBooleanCheck(
      "coordinate-conventions",
      validateGeometryCoordinates().valid,
      "Right-handed Y-up coordinates are preserved.",
      "Coordinate convention mismatch.",
    ),

    createBooleanCheck(
      "resource-limits",
      validateGeometryResourceLimits().valid,
      "Local resource limits are structurally valid.",
      "Local resource limits are invalid.",
    ),

    createBooleanCheck(
      "execution-restrictions",
      validateGeometryRestrictions().valid,
      "Mandatory local execution restrictions are disabled.",
      "Mandatory execution restrictions are missing or unsafe.",
      "critical",
    ),

    createBooleanCheck(
      "upstream-type-coverage",
      typeCoverage.compatible,
      "Inspected upstream type identifiers match.",
      "Upstream type identifier mismatch.",
    ),

    createBooleanCheck(
      "upstream-resource-compatibility",
      resourceCompatibility.compatible,
      "Inspected resource ceilings are compatible.",
      "Upstream resource ceiling mismatch.",
    ),

    createDiagnosticCheck(
      "repository-source-verification",
      STATUS.UNVERIFIED,
      "Actual repository source audit remains outstanding.",
      "warning",
    ),

    createDiagnosticCheck(
      "phase61-technical-acceptance",
      STATUS.BLOCKED,
      "Phase 6.1 technical acceptance has not been granted.",
      "warning",
    ),

    createDiagnosticCheck(
      "phase62-technical-acceptance",
      STATUS.BLOCKED,
      "Phase 6.2 technical acceptance has not been granted.",
      "warning",
    ),

    createDiagnosticCheck(
      "runtime-execution",
      STATUS.BLOCKED,
      "CAD kernel runtime execution is prohibited.",
      "info",
    ),
  ];

  for (const module of dependencies.modules) {
    checks.push(
      createDiagnosticCheck(
        `dependency-${module.name}`,
        module.status,
        module.status === STATUS.PASSED
          ? "Required export names are present."
          : "Required export contract is missing or unverified.",
        module.status === STATUS.FAILED
          ? "error"
          : module.status === STATUS.UNVERIFIED
            ? "warning"
            : "info",
      ),
    );
  }

  const selfChecks =
    includeSelfChecks === true ? runGeometryConfigSelfChecks() : null;

  checks.push(
    createDiagnosticCheck(
      "local-self-checks",
      selfChecks === null
        ? STATUS.SKIPPED
        : selfChecks.passed
          ? STATUS.PASSED
          : STATUS.FAILED,
      selfChecks === null
        ? "Structural self-checks were not requested."
        : selfChecks.passed
          ? "Local structural self-checks passed."
          : "One or more local structural self-checks failed.",
      selfChecks && !selfChecks.passed ? "error" : "info",
    ),
  );

  const statistics = {
    totalChecks: checks.length,

    passedChecks: checks.filter((check) => check.status === STATUS.PASSED)
      .length,

    failedChecks: checks.filter((check) => check.status === STATUS.FAILED)
      .length,

    unverifiedChecks: checks.filter(
      (check) => check.status === STATUS.UNVERIFIED,
    ).length,

    blockedChecks: checks.filter((check) => check.status === STATUS.BLOCKED)
      .length,

    skippedChecks: checks.filter((check) => check.status === STATUS.SKIPPED)
      .length,
  };

  return deepFreeze({
    version: GEOMETRY_CONFIG_VERSION,

    phase: GEOMETRY_CONFIG_PHASE,

    contractVersion: GEOMETRY_CONTRACT_VERSION,

    mode: GEOMETRY_CONFIG_MODE,

    diagnosticStatus: STATUS.BLOCKED,

    localConfigurationValid: configValidation.valid,

    compatibility,

    dependencies,

    typeCoverage,

    resourceCompatibility,

    configValidation,

    selfChecks,

    statistics,

    checks,

    acceptanceGates: GEOMETRY_ACCEPTANCE_GATES,

    executionStatus: getGeometryExecutionStatus(),

    structuralSelfChecksExecuted: selfChecks !== null,

    repositoryVerified: false,

    integrationVerified: false,

    runtimeVerified: false,

    executionAuthorized: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 39. DIAGNOSTIC SELECTORS
 * ======================================================= */

export function getGeometryConfigFailedChecks({
  includeSelfChecks = false,
} = {}) {
  const report = createGeometryConfigDiagnostics({
    includeSelfChecks,
  });

  return deepFreeze(
    report.checks.filter((check) => check.status === STATUS.FAILED),
  );
}

export function getGeometryConfigUnverifiedChecks() {
  const report = createGeometryConfigDiagnostics();

  return deepFreeze(
    report.checks.filter((check) => check.status === STATUS.UNVERIFIED),
  );
}

export function getGeometryConfigBlockedChecks() {
  const report = createGeometryConfigDiagnostics();

  return deepFreeze(
    report.checks.filter((check) => check.status === STATUS.BLOCKED),
  );
}

/* =========================================================
 * 40. SAFE DIAGNOSTIC SERIALIZATION
 * ======================================================= */

/**
 * Serialize only internally constructed diagnostic reports.
 *
 * Arbitrary external reports are not accepted, preventing
 * external getters, toJSON hooks, and unrelated application
 * data from entering the serialized output.
 */

export function serializeGeometryConfigDiagnostics({
  includeSelfChecks = false,
} = {}) {
  const report = createGeometryConfigDiagnostics({
    includeSelfChecks,
  });

  return JSON.stringify(report, null, 2);
}

export function printGeometryConfigDiagnostics({
  includeSelfChecks = false,
} = {}) {
  const report = createGeometryConfigDiagnostics({
    includeSelfChecks,
  });

  console.info("[JewelCAD Studio] Geometry configuration diagnostics");

  console.table(report.checks);

  console.info("Statistics:", report.statistics);

  console.info("Execution status:", report.executionStatus);

  if (report.selfChecks) {
    console.table(report.selfChecks.checks);
  }

  return report;
}

/* =========================================================
 * 41. CENTRALIZED CONFIGURATION SERVICE
 * ======================================================= */

export const geometryConfigService = Object.freeze({
  version: GEOMETRY_CONFIG_VERSION,

  phase: GEOMETRY_CONFIG_PHASE,

  contractVersion: GEOMETRY_CONTRACT_VERSION,

  mode: GEOMETRY_CONFIG_MODE,

  config: GEOMETRY_CONFIG,

  getConfig: getGeometryConfig,

  getSection: getGeometryConfigSection,

  getCoordinates: getGeometryCoordinates,

  getNumericConfig: getGeometryNumericConfig,

  getTolerances: getGeometryTolerances,

  getTolerance: getGeometryTolerance,

  getResourceLimits: getGeometryResourceLimits,

  getResourceLimit: getGeometryResourceLimit,

  getRestrictions: getGeometryRestrictions,

  getFeatures: getGeometryFeatures,

  getAcceptanceGates: getGeometryAcceptanceGates,

  getGeometryTypeConfig,

  getTopologyTypeConfig,

  getGeometryPlaneConfig,

  getGeometryCurveConfig,

  getGeometrySurfaceConfig,

  getGeometryMeasurementUnit,

  getCompatibleTopologyTypes,

  isSupportedGeometryType,

  isSupportedCurveType,

  isSupportedSurfaceType,

  isSupportedSolidType,

  isSupportedPrimitiveType,

  isSupportedTopologyType,

  isSupportedGeometryFeatureType,

  isSupportedGeometryRepresentation,

  isGeometryTopologyCompatible,

  isGeometryFeatureEnabled,

  isGeometryCapabilityEnabled,

  isGeometryOperationExecutable,

  isGeometryExecutionEnabled,

  isTopologyExecutionEnabled,

  isGeometryGenerationEnabled,

  isTopologyGenerationEnabled,

  isGeometryTechnicalAcceptanceGranted,

  getExecutionStatus: getGeometryExecutionStatus,

  validateConfig: validateGeometryConfig,

  assertConfig: assertGeometryConfig,

  validateCoordinates: validateGeometryCoordinates,

  validateNumericConfig: validateGeometryNumericConfig,

  validateTolerances: validateGeometryTolerances,

  validateResourceLimits: validateGeometryResourceLimits,

  validateResourceBudget: validateGeometryResourceBudget,

  validateRestrictions: validateGeometryRestrictions,

  validateCompatibility: validateGeometryConfigCompatibility,

  inspectDependencies: inspectGeometryConfigDependencies,

  inspectTypeCoverage: inspectGeometryTypeCoverage,

  inspectResourceCompatibility: inspectGeometryResourceCompatibility,

  runSelfChecks: runGeometryConfigSelfChecks,

  createDiagnostics: createGeometryConfigDiagnostics,

  getFailedChecks: getGeometryConfigFailedChecks,

  getUnverifiedChecks: getGeometryConfigUnverifiedChecks,

  getBlockedChecks: getGeometryConfigBlockedChecks,

  serializeDiagnostics: serializeGeometryConfigDiagnostics,

  printDiagnostics: printGeometryConfigDiagnostics,
});

export default geometryConfigService;

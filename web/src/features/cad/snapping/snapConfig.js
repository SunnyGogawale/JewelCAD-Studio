import {
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../config/basicToolsConfig.js";

import {
  BASIC_SNAP_MODE as SNAP_MODE,
  BASIC_CONSTRUCTION_PLANE as CONSTRUCTION_PLANE,
  BASIC_COORDINATE_SPACE as COORDINATE_SPACE,
} from "../constants/basicToolsConstants.js";

import { validateBasicSerializablePayload as validateSerializablePayload } from "../utils/basicToolsUtils.js";

import { getConstructionPlaneBasis } from "../utils/workspaceUtils.js";

/**
 * JewelCAD Studio
 * Phase 5 — Basic CAD Tools
 * Step 5.5.1 — Snapping Configuration Foundation
 *
 * Configuration-only implementation.
 *
 * No snapping execution.
 * No command execution.
 * No Zustand mutation.
 * No geometry generation.
 * No constraint solving.
 * No project persistence.
 */

export const SNAP_CONFIG_VERSION = "1.0.0";
export const SNAP_CONFIG_PHASE = "5.5.1";
export const SNAP_CONFIG_CONTRACT_VERSION = 1;

export const SNAP_EXECUTION_ENABLED = false;

const CONFIG = BASIC_TOOLS_DEFAULT_CONFIG;
const TWO_PI = Math.PI * 2;

const VALIDATION_CODE = Object.freeze({
  OK: "ok",
  NON_SERIALIZABLE_PAYLOAD: "non-serializable-payload",
  INVALID_TYPE: "invalid-type",
  RESOURCE_LIMIT_EXCEEDED: "resource-limit-exceeded",
  INVALID_PAYLOAD: "invalid-payload",
  NON_FINITE_NUMBER: "non-finite-number",
  RESTRICTED_CAPABILITY: "restricted-capability",
  OUT_OF_RANGE: "out-of-range",
  UNSUPPORTED_SNAP_MODE: "unsupported-snap-mode",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  UNSUPPORTED_PLANE: "unsupported-plane",
  CONFIGURATION_MISMATCH: "configuration-mismatch",
  UNVERIFIED_INTEGRATION: "unverified-integration",
  EXECUTION_DISABLED: "execution-disabled",
  INVALID_IDENTIFIER: "invalid-identifier",
  HIDDEN_OBJECT: "hidden-object",
  LOCKED_OBJECT: "locked-object",
  INVALID_SELECTION: "invalid-selection",
  INVALID_TRANSFORM: "invalid-transform",
  UNSUPPORTED_COORDINATE_SPACE: "unsupported-coordinate-space",
});

const RESERVED_KEYS = new Set(["__proto__", "prototype", "constructor"]);

/* =========================================================
 * 1. Internal configuration utilities
 * ======================================================= */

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

function isIntegerInRange(value, minimum, maximum) {
  return Number.isSafeInteger(value) && value >= minimum && value <= maximum;
}

function validateConstructionPlaneBasis(basis) {
  const axes = ["u", "v", "normal"].map((key) => basis?.[key]);

  if (
    axes.some(
      (axis) =>
        axis === null ||
        typeof axis !== "object" ||
        !["x", "y", "z"].every((component) => isFiniteNumber(axis[component])),
    )
  ) {
    return { valid: false };
  }

  const [u, v, normal] = axes;
  const dot = (first, second) =>
    first.x * second.x + first.y * second.y + first.z * second.z;
  const cross = {
    x: u.y * v.z - u.z * v.y,
    y: u.z * v.x - u.x * v.z,
    z: u.x * v.y - u.y * v.x,
  };
  const tolerance = 1e-9;

  return {
    valid:
      [u, v, normal].every(
        (axis) => Math.abs(dot(axis, axis) - 1) <= tolerance,
      ) &&
      Math.abs(dot(u, v)) <= tolerance &&
      Math.abs(dot(u, normal)) <= tolerance &&
      Math.abs(dot(v, normal)) <= tolerance &&
      Math.abs(cross.x - normal.x) <= tolerance &&
      Math.abs(cross.y - normal.y) <= tolerance &&
      Math.abs(cross.z - normal.z) <= tolerance,
  };
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function deepFreeze(value) {
  if (value !== null && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);

    if (!Object.isFrozen(value)) {
      Object.freeze(value);
    }
  }

  return value;
}

function immutableCopy(value) {
  return deepFreeze(cloneData(value));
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
  return deepFreeze({
    ...details,
    version: SNAP_CONFIG_VERSION,
    valid: issues.length === 0,
    code: issues[0]?.code ?? VALIDATION_CODE.OK,
    issueCount: issues.length,
    issues,
    executionEnabled: false,
    geometryGenerated: false,
    workspaceMutated: false,
    runtimeVerified: false,
  });
}

function inspectSerializable(value, path = "configuration") {
  const report = validateSerializablePayload(value);

  if (!report.valid) {
    return [
      createIssue(
        VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
        path,
        "Configuration must contain bounded plain serializable data.",
      ),
    ];
  }

  return [];
}

export class SnapConfigurationError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "SnapConfigurationError";
    this.report = report;
    this.issues = report?.issues ?? [];
  }
}

function requireValid(report, message) {
  if (!report.valid) {
    throw new SnapConfigurationError(message, report);
  }
}

/* =========================================================
 * 2. Configuration identifiers
 * ======================================================= */

export const SNAP_CONFIG_MODE = Object.freeze({
  CONFIGURATION_ONLY: "configuration-only",
});

export const SNAP_CANDIDATE_CATEGORY = Object.freeze({
  GRID: "grid",
  POINT: "point",
  CURVE: "curve",
  RELATIONAL: "relational",
  ANGULAR: "angular",
});

export const SNAP_TOLERANCE_MODE = Object.freeze({
  PIXEL: "pixel",
  WORLD: "world",
  HYBRID: "hybrid",
});

export const SNAP_GRID_ORIGIN_MODE = Object.freeze({
  CONSTRUCTION_PLANE: "construction-plane",
  WORLD_ORIGIN: "world-origin",
  CUSTOM: "custom",
});

export const SNAP_ANGLE_REFERENCE = Object.freeze({
  CONSTRUCTION_PLANE_U: "construction-plane-u",
  CONSTRUCTION_PLANE_V: "construction-plane-v",
  PREVIOUS_SEGMENT: "previous-segment",
  CUSTOM_DIRECTION: "custom-direction",
});

export const SNAP_DISTANCE_METRIC = Object.freeze({
  SCREEN_EUCLIDEAN: "screen-euclidean",
  WORLD_EUCLIDEAN: "world-euclidean",
});

export const SNAP_PRIORITY_POLICY = Object.freeze({
  DISTANCE_THEN_PRIORITY: "distance-then-priority",
  PRIORITY_THEN_DISTANCE: "priority-then-distance",
});

export const SNAP_CONFIG_STATUS = Object.freeze({
  VALID: "valid",
  INVALID: "invalid",
  DISABLED: "disabled",
  UNVERIFIED: "unverified",
});

export const SNAP_SUPPORTED_MODES = Object.freeze([
  SNAP_MODE.GRID,
  SNAP_MODE.ENDPOINT,
  SNAP_MODE.MIDPOINT,
  SNAP_MODE.CENTER,
  SNAP_MODE.INTERSECTION,
  SNAP_MODE.NEAREST,
  SNAP_MODE.PERPENDICULAR,
  SNAP_MODE.TANGENT,
  SNAP_MODE.ANGLE,
]);

export const SNAP_SUPPORTED_PLANES = Object.freeze([
  CONSTRUCTION_PLANE.XY,
  CONSTRUCTION_PLANE.XZ,
  CONSTRUCTION_PLANE.YZ,
]);

export const SNAP_SUPPORTED_COORDINATE_SPACES = Object.freeze([
  COORDINATE_SPACE.WORLD,
  COORDINATE_SPACE.LOCAL,
]);

/* =========================================================
 * 3. Restricted capabilities
 * ======================================================= */

export const SNAP_RESTRICTED_CAPABILITIES = Object.freeze([
  ...new Set([
    ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,
    "snappingExecution",
    "constraintSolving",
    "commandExecution",
    "commandHistoryExecution",
    "sketchPrimitiveExecution",
    "interactivePrimitiveExecution",
    "previewGeometryExecution",
    "geometryGeneration",
    "workspaceMutation",
    "automaticSnapApplication",
    "automaticConstraintCreation",
    "globalEventRegistration",
    "geometryImport",
  ]),
]);

export const SNAP_DISABLED_CAPABILITIES = deepFreeze(
  Object.fromEntries(
    SNAP_RESTRICTED_CAPABILITIES.map((capability) => [capability, false]),
  ),
);

/* =========================================================
 * 4. Metadata configuration
 * ======================================================= */

export const SNAP_CONFIG_METADATA = deepFreeze({
  name: "JewelCAD Studio Snapping Configuration",
  version: SNAP_CONFIG_VERSION,
  contractVersion: SNAP_CONFIG_CONTRACT_VERSION,
  phase: SNAP_CONFIG_PHASE,

  mode: SNAP_CONFIG_MODE.CONFIGURATION_ONLY,

  implementationStatus: "foundation",

  previewOnly: true,
  configurationEnabled: true,

  executionEnabled: false,
  integrationVerified: false,
  runtimeVerified: false,

  exactGeometrySupported: false,
  constraintSolverSupported: false,
});

/* =========================================================
 * 5. Coordinate system configuration
 * ======================================================= */

export const SNAP_COORDINATE_CONFIG = deepFreeze({
  handedness: CONFIG.coordinates.handedness,
  upAxis: CONFIG.coordinates.upAxis,

  lengthUnit: CONFIG.coordinates.lengthUnit,
  angleUnit: CONFIG.coordinates.angleUnit,

  defaultPlane: CONFIG.coordinates.defaultPlane,

  supportedPlanes: [...SNAP_SUPPORTED_PLANES],

  supportedCoordinateSpaces: [...SNAP_SUPPORTED_COORDINATE_SPACES],

  defaultCoordinateSpace: COORDINATE_SPACE.WORLD,

  worldDimensions: 3,
  localDimensions: 2,

  planeDefinitions: cloneData(CONFIG.coordinates.planeDefinitions),

  requireExplicitPlaneOrigin: true,
  requireRightHandedBasis: true,
  requireOrthonormalBasis: true,

  requireExplicitLocalFrame: true,
  requireVerifiedTransformContract: true,

  allowParentRelativeTransforms: false,
  allowReflectedAffineTransforms: false,

  allowImplicitCoordinateConversion: false,
  allowOffPlaneCandidates: false,

  coordinateConversionEnabled: false,
});

/* =========================================================
 * 6. Numeric and tolerance limits
 * ======================================================= */

export const SNAP_NUMERIC_LIMITS = deepFreeze({
  minimumGridIncrement: CONFIG.snapping.grid.minimumIncrement,

  maximumGridIncrement: CONFIG.snapping.grid.maximumIncrement,

  minimumAngleIncrement: CONFIG.snapping.angle.minimumIncrement,

  maximumAngleIncrement: CONFIG.snapping.angle.maximumIncrement,

  minimumPixelTolerance: CONFIG.snapping.minimumPixelTolerance,

  maximumPixelTolerance: CONFIG.snapping.maximumPixelTolerance,

  minimumWorldTolerance: CONFIG.snapping.minimumWorldTolerance,

  maximumWorldTolerance: CONFIG.snapping.maximumWorldTolerance,

  maximumCoordinateMagnitude: CONFIG.numeric.maximumCoordinateMagnitude,

  linearTolerance: CONFIG.tolerances.linear,

  angularTolerance: CONFIG.tolerances.angular,

  pointEqualityTolerance: CONFIG.tolerances.pointEquality,

  intersectionTolerance: CONFIG.tolerances.intersection,

  candidateComparisonTolerance: CONFIG.tolerances.snapComparison,

  zeroLengthTolerance: CONFIG.tolerances.zeroLength,

  maximumSearchDistance: CONFIG.snapping.maximumSearchDistance,

  allowNonFiniteValues: false,
  allowNegativeTolerances: false,
  allowZeroTolerance: false,
});

export const SNAP_TOLERANCE_CONFIG = deepFreeze({
  mode: SNAP_TOLERANCE_MODE.HYBRID,

  pixelTolerance: CONFIG.snapping.pixelTolerance,

  worldTolerance: CONFIG.snapping.worldTolerance,

  planeTolerance: CONFIG.tolerances.linear,

  angularTolerance: CONFIG.tolerances.angular,

  duplicateCandidateTolerance: CONFIG.tolerances.snapComparison,

  minimumPixelTolerance: SNAP_NUMERIC_LIMITS.minimumPixelTolerance,

  maximumPixelTolerance: SNAP_NUMERIC_LIMITS.maximumPixelTolerance,

  minimumWorldTolerance: SNAP_NUMERIC_LIMITS.minimumWorldTolerance,

  maximumWorldTolerance: SNAP_NUMERIC_LIMITS.maximumWorldTolerance,

  screenDistanceMetric: SNAP_DISTANCE_METRIC.SCREEN_EUCLIDEAN,

  worldDistanceMetric: SNAP_DISTANCE_METRIC.WORLD_EUCLIDEAN,

  pixelUnit: "css-px",
  worldUnit: "mm",
  angleUnit: "rad",

  requireViewportProjection: true,
  requireFiniteProjection: true,

  rejectBehindCamera: true,
  rejectOutsideViewport: true,

  // Hybrid mode requires both independent
  // pixel and world tolerance checks to pass.
  hybridRequiresBoth: true,

  allowImplicitPixelToWorldConversion: false,
  automaticToleranceAdjustmentEnabled: false,
});

/* =========================================================
 * 7. Grid snapping configuration
 * ======================================================= */

export const SNAP_GRID_CONFIG = deepFreeze({
  mode: SNAP_MODE.GRID,
  category: SNAP_CANDIDATE_CATEGORY.GRID,

  planned: true,
  enabled: false,

  defaultSelected: CONFIG.snapping.grid.defaultEnabled,

  increment: CONFIG.snapping.grid.defaultIncrement,

  minimumIncrement: SNAP_NUMERIC_LIMITS.minimumGridIncrement,

  maximumIncrement: SNAP_NUMERIC_LIMITS.maximumGridIncrement,

  originMode: SNAP_GRID_ORIGIN_MODE.CONSTRUCTION_PLANE,

  customOrigin: {
    x: 0,
    y: 0,
    z: 0,
  },

  snapToConstructionPlane: true,

  supportedPlanes: [...SNAP_SUPPORTED_PLANES],

  uniformSpacing: true,

  // The future grid engine will round relative
  // to the selected construction-plane origin.
  roundingPolicy: "nearest-away-from-zero",

  allowNegativeCoordinates: true,
  allowOffPlaneCandidates: false,

  adaptiveGridEnabled: false,
  automaticGridAdjustmentEnabled: false,

  lengthUnit: "mm",
});

/* =========================================================
 * 8. Endpoint snapping configuration
 * ======================================================= */

export const SNAP_ENDPOINT_CONFIG = deepFreeze({
  mode: SNAP_MODE.ENDPOINT,
  category: SNAP_CANDIDATE_CATEGORY.POINT,

  planned: true,
  enabled: false,

  supportedEntityTypes: ["line", "polyline", "arc", "spline"],

  includeLineEndpoints: true,
  includePolylineVertices: true,
  includeArcEndpoints: true,

  includeOpenSplineEndpoints: true,
  includeClosedSplineSeam: false,

  includeCircleSeam: false,
  includeEllipseSeam: false,

  includeConstructionGeometry: true,

  requireValidatedEntity: true,
  requireMatchingEntityRevision: true,

  rejectDegenerateEntities: true,
  rejectDuplicateCandidates: true,
});

/* =========================================================
 * 9. Midpoint snapping configuration
 * ======================================================= */

export const SNAP_MIDPOINT_CONFIG = deepFreeze({
  mode: SNAP_MODE.MIDPOINT,
  category: SNAP_CANDIDATE_CATEGORY.POINT,

  planned: true,
  enabled: false,

  supportedEntityTypes: ["line", "polyline", "arc"],

  includeLineMidpoints: true,
  includePolylineSegmentMidpoints: true,
  includeClosedPolylineClosingSegment: true,
  includeArcAngularMidpoints: true,

  includeSplineMidpoints: false,
  includeEllipseMidpoints: false,

  midpointPolicy: "entity-segment",

  includeConstructionGeometry: true,

  requireValidatedEntity: true,
  requireMatchingEntityRevision: true,

  rejectDegenerateEntities: true,
  rejectDuplicateCandidates: true,
});

/* =========================================================
 * 10. Center snapping configuration
 * ======================================================= */

export const SNAP_CENTER_CONFIG = deepFreeze({
  mode: SNAP_MODE.CENTER,
  category: SNAP_CANDIDATE_CATEGORY.POINT,

  planned: true,
  enabled: false,

  supportedEntityTypes: ["circle", "arc", "ellipse"],

  includeCircleCenter: true,
  includeArcCenter: true,
  includeEllipseCenter: true,

  includeBoundingBoxCenter: false,
  includeObjectOrigin: false,
  includeSplineControlHullCenter: false,

  includeConstructionGeometry: true,

  requireValidatedEntity: true,
  requireMatchingEntityRevision: true,

  rejectDegenerateEntities: true,
  rejectDuplicateCandidates: true,
});

/* =========================================================
 * 11. Intersection snapping configuration
 * ======================================================= */

export const SNAP_INTERSECTION_CONFIG = deepFreeze({
  mode: SNAP_MODE.INTERSECTION,
  category: SNAP_CANDIDATE_CATEGORY.RELATIONAL,

  planned: true,
  enabled: false,

  supportedEntityTypes: [
    "line",
    "polyline",
    "circle",
    "arc",
    "ellipse",
    "spline",
  ],

  supportedAnalyticPairs: [
    ["line", "line"],
    ["line", "circle"],
    ["line", "arc"],
    ["circle", "circle"],
    ["circle", "arc"],
    ["arc", "arc"],
  ],

  approximatePairsRequireExplicitSupport: true,

  allowApproximateIntersections: false,
  allowExactKernelIntersections: false,

  allowExtendedLineIntersections: false,
  allowProjectedIntersections: false,
  allowCrossPlaneIntersections: false,
  allowSelfIntersections: false,

  requireCoplanarEntities: true,
  requireMatchingEntityRevision: true,
  requireValidatedEntity: true,

  rejectCoincidentOverlaps: true,
  rejectDegenerateEntities: true,
  rejectDuplicateCandidates: true,

  maximumPairChecks: 10000,
  maximumCandidatesPerPair: 8,

  intersectionTolerance: CONFIG.tolerances.intersection,

  includeConstructionGeometry: true,
});

/* =========================================================
 * 12. Nearest snapping configuration
 * ======================================================= */

export const SNAP_NEAREST_CONFIG = deepFreeze({
  mode: SNAP_MODE.NEAREST,
  category: SNAP_CANDIDATE_CATEGORY.CURVE,

  planned: true,
  enabled: false,

  supportedEntityTypes: [
    "line",
    "polyline",
    "circle",
    "arc",
    "ellipse",
    "spline",
  ],

  requireFiniteCurveDomain: true,
  requireValidatedEntity: true,
  requireMatchingEntityRevision: true,

  clampToEntityDomain: true,

  allowCurveExtension: false,
  allowApproximateCurveSearch: false,

  approximateSearchRequiresExplicitSupport: true,

  maximumIterations: 64,
  maximumSamplesPerEntity: 256,

  convergenceTolerance: CONFIG.tolerances.linear,

  includeConstructionGeometry: true,

  rejectDegenerateEntities: true,
  rejectDuplicateCandidates: true,
});

/* =========================================================
 * 13. Perpendicular snapping configuration
 * ======================================================= */

export const SNAP_PERPENDICULAR_CONFIG = deepFreeze({
  mode: SNAP_MODE.PERPENDICULAR,
  category: SNAP_CANDIDATE_CATEGORY.RELATIONAL,

  planned: true,
  enabled: false,

  supportedEntityTypes: ["line", "polyline"],

  requireReferencePoint: true,
  requireCoplanarReference: true,

  requireValidatedEntity: true,
  requireMatchingEntityRevision: true,

  clampToEntityDomain: true,

  allowExtendedLineProjection: false,
  allowZeroLengthProjection: false,

  perpendicularAngle: Math.PI / 2,

  angularTolerance: CONFIG.tolerances.angular,

  includeConstructionGeometry: true,

  rejectDegenerateEntities: true,
  rejectDuplicateCandidates: true,

  automaticConstraintCreation: false,
});

/* =========================================================
 * 14. Tangent snapping configuration
 * ======================================================= */

export const SNAP_TANGENT_CONFIG = deepFreeze({
  mode: SNAP_MODE.TANGENT,
  category: SNAP_CANDIDATE_CATEGORY.RELATIONAL,

  planned: true,
  enabled: false,

  supportedEntityTypes: ["circle", "arc", "ellipse", "spline"],

  analyticEntityTypes: ["circle", "arc"],

  requireReferencePoint: true,
  requireCoplanarReference: true,

  requireValidatedEntity: true,
  requireMatchingEntityRevision: true,

  requireFiniteCurveDomain: true,

  allowApproximateTangents: false,
  allowExtendedCurveTangents: false,

  rejectInteriorReferenceForCircle: true,
  rejectUndefinedTangents: true,
  rejectDegenerateEntities: true,
  rejectDuplicateCandidates: true,

  maximumCandidatesPerEntity: 8,
  maximumIterations: 64,

  angularTolerance: CONFIG.tolerances.angular,

  includeConstructionGeometry: true,

  automaticConstraintCreation: false,
});

/* =========================================================
 * 15. Angular snapping configuration
 * ======================================================= */

export const SNAP_ANGLE_CONFIG = deepFreeze({
  mode: SNAP_MODE.ANGLE,
  category: SNAP_CANDIDATE_CATEGORY.ANGULAR,

  planned: true,
  enabled: false,

  increment: CONFIG.snapping.angle.defaultIncrement,

  minimumIncrement: SNAP_NUMERIC_LIMITS.minimumAngleIncrement,

  maximumIncrement: SNAP_NUMERIC_LIMITS.maximumAngleIncrement,

  reference: SNAP_ANGLE_REFERENCE.CONSTRUCTION_PLANE_U,

  supportedReferences: Object.values(SNAP_ANGLE_REFERENCE),

  supportedPlanes: [...SNAP_SUPPORTED_PLANES],

  angleUnit: "rad",
  displayAngleUnit: "deg",

  fullCircleAngle: TWO_PI,

  normalizationRange: "zero-to-two-pi",

  roundingPolicy: "nearest-away-from-zero",

  requireReferencePoint: true,
  requireReferenceDirection: true,
  requireNonZeroDirection: true,

  preserveDisplacementLength: true,

  allowClockwise: true,
  allowCounterclockwise: true,

  allowOffPlaneCandidates: false,

  // Angular snapping modifies a directional
  // intent rather than competing as a point.
  participatesInPointRanking: false,

  automaticConstraintCreation: false,
});

/* =========================================================
 * 16. Snap mode registry
 * ======================================================= */

export const SNAP_MODE_CONFIGS = deepFreeze({
  [SNAP_MODE.GRID]: SNAP_GRID_CONFIG,
  [SNAP_MODE.ENDPOINT]: SNAP_ENDPOINT_CONFIG,
  [SNAP_MODE.MIDPOINT]: SNAP_MIDPOINT_CONFIG,
  [SNAP_MODE.CENTER]: SNAP_CENTER_CONFIG,
  [SNAP_MODE.INTERSECTION]: SNAP_INTERSECTION_CONFIG,
  [SNAP_MODE.NEAREST]: SNAP_NEAREST_CONFIG,
  [SNAP_MODE.PERPENDICULAR]: SNAP_PERPENDICULAR_CONFIG,
  [SNAP_MODE.TANGENT]: SNAP_TANGENT_CONFIG,
  [SNAP_MODE.ANGLE]: SNAP_ANGLE_CONFIG,
});

/* =========================================================
 * 17. Candidate priority configuration
 * ======================================================= */

export const SNAP_POINT_PRIORITY_ORDER = Object.freeze([
  ...CONFIG.snapping.priority,
]);

export const SNAP_PRIORITY_CONFIG = deepFreeze({
  policy: SNAP_PRIORITY_POLICY.DISTANCE_THEN_PRIORITY,

  pointPriorityOrder: [...SNAP_POINT_PRIORITY_ORDER],

  angularPriorityOrder: [SNAP_MODE.ANGLE],

  preferNearestCandidate: CONFIG.snapping.preferNearestCandidate,

  compareDistanceWithinSameMetric: true,

  distanceTieTolerance: CONFIG.tolerances.snapComparison,

  useDeterministicTieBreaking: true,

  tieBreakOrder: ["distance", "mode-priority", "entity-id", "candidate-id"],

  rejectDuplicateCandidateIds: true,
  mergeCoincidentCandidates: false,

  allowAngularPointCompetition: false,
  automaticCandidateSelectionEnabled: false,
});

/* =========================================================
 * 18. Object eligibility policies
 * ======================================================= */

export const SNAP_OBJECT_POLICY = deepFreeze({
  ignoreHiddenObjects: CONFIG.snapping.ignoreHiddenObjects,

  includeLockedObjects: CONFIG.snapping.includeLockedObjects,

  lockedObjectsReferenceOnly: true,

  includeConstructionGeometry: true,

  includeSelectedEntities: true,

  includeDraftEntities: false,
  includeArchivedEntities: false,
  includeInvalidEntities: false,

  includePreviewDescriptors: false,

  requireExplicitVisibility: true,
  requireExplicitLockState: true,

  requireValidEntityIdentifier: true,
  requireEntityRevision: true,

  requireMatchingConstructionPlane: true,
  requireVerifiedCoordinateFrame: true,

  allowSelfSnap: false,
  allowCrossSketchSnap: false,
  allowCrossPlaneSnap: false,

  allowParentRelativeTransforms: false,
  allowReflectedAffineTransforms: false,

  allowLockedObjectMutation: false,
  allowHiddenObjectMutation: false,
});

/* =========================================================
 * 19. Search and resource limits
 * ======================================================= */

export const SNAP_RESOURCE_LIMITS = deepFreeze({
  maximumCandidates: CONFIG.snapping.maximumCandidates,

  maximumSearchDistance: CONFIG.snapping.maximumSearchDistance,

  maximumSearchEntities: CONFIG.sketch.maximumEntitiesPerSketch,

  maximumSearchObjects: CONFIG.objects.maximumObjects,

  maximumPointsPerEntity: CONFIG.sketch.maximumPointsPerEntity,

  maximumCandidatesPerEntity: 128,

  maximumIntersectionPairChecks: 10000,

  maximumCurveIterations: 64,

  maximumCurveSamplesPerEntity: 256,

  maximumTotalCurveSamples: 100000,

  maximumDiagnosticIssues: CONFIG.performance.maximumDiagnosticIssues,

  maximumDiagnosticSamples: CONFIG.performance.maximumDiagnosticSamples,

  maximumPayloadBytes: CONFIG.commands.maximumPayloadBytes,

  maximumPayloadDepth: CONFIG.commands.maximumPayloadDepth,

  maximumPayloadNodes: CONFIG.commands.maximumPayloadNodes,

  maximumCalculationTimeMs: CONFIG.performance.maximumSnapCalculationMs,

  maximumUpdateRateHz: 60,

  rejectExceededBudgets: true,
  rejectPartialCandidateResults: true,

  allowUnboundedSearch: false,
  allowBackgroundWorkers: false,
  allowAutomaticBudgetExpansion: false,
});

/* =========================================================
 * 20. Search configuration
 * ======================================================= */

export const SNAP_SEARCH_CONFIG = deepFreeze({
  enabled: false,

  maximumCandidates: SNAP_RESOURCE_LIMITS.maximumCandidates,

  maximumSearchDistance: SNAP_RESOURCE_LIMITS.maximumSearchDistance,

  maximumSearchEntities: SNAP_RESOURCE_LIMITS.maximumSearchEntities,

  maximumSearchObjects: SNAP_RESOURCE_LIMITS.maximumSearchObjects,

  maximumCandidatesPerEntity: SNAP_RESOURCE_LIMITS.maximumCandidatesPerEntity,

  maximumIntersectionPairChecks:
    SNAP_RESOURCE_LIMITS.maximumIntersectionPairChecks,

  maximumCurveIterations: SNAP_RESOURCE_LIMITS.maximumCurveIterations,

  maximumCurveSamplesPerEntity:
    SNAP_RESOURCE_LIMITS.maximumCurveSamplesPerEntity,

  maximumTotalCurveSamples: SNAP_RESOURCE_LIMITS.maximumTotalCurveSamples,

  maximumCalculationTimeMs: SNAP_RESOURCE_LIMITS.maximumCalculationTimeMs,

  requireBroadPhaseFiltering: true,
  requireDistanceFiltering: true,
  requireConstructionPlaneFiltering: true,

  requireRevisionCompatibility: true,

  allowUnboundedSearch: false,
  allowPartialResults: false,

  spatialIndexEnabled: false,
  cachingEnabled: false,
  backgroundWorkerEnabled: false,
});

/* =========================================================
 * 21. Interaction and indicator configuration
 * ======================================================= */

export const SNAP_INTERACTION_CONFIG = deepFreeze({
  enabled: false,

  defaultRequestedEnabled: CONFIG.snapping.defaultEnabled,

  defaultMode: CONFIG.snapping.defaultMode,

  requestedModes: [SNAP_MODE.GRID],

  allowMultipleRequestedModes: true,

  requireExplicitUserActivation: true,

  requireValidPointerDescriptor: true,
  requireVerifiedViewport: true,
  requireVerifiedConstructionPlane: true,

  requireCurrentWorkspaceRevision: true,
  requireCurrentSketchRevision: true,

  automaticActivationEnabled: false,
  automaticCandidateApplicationEnabled: false,

  registerGlobalEventListeners: false,

  clearCandidateOnCancel: true,
  clearCandidateOnPlaneChange: true,
  clearCandidateOnToolChange: true,
  clearCandidateOnRevisionChange: true,

  preserveBrowserShortcuts: true,
  ignoreEditableElements: true,
});

export const SNAP_INDICATOR_CONFIG = deepFreeze({
  enabled: false,

  requestedVisible: CONFIG.snapping.showSnapIndicator,

  useCentralizedTheme: true,

  showModeLabel: true,
  showCandidateMarker: true,
  showReferenceGeometry: true,
  showDistanceLabel: false,

  markerSizePx: 12,
  minimumMarkerSizePx: 6,
  maximumMarkerSizePx: 24,

  maximumVisibleIndicators: 1,

  pointerEventsEnabled: false,

  hideWhenCandidateInvalid: true,
  hideWhenRevisionStale: true,
  hideWhenViewportUnverified: true,

  geometryGenerationEnabled: false,
  automaticRenderingEnabled: false,
});

/* =========================================================
 * 22. Centralized default configuration
 * ======================================================= */

export const SNAP_DEFAULT_CONFIG = deepFreeze({
  metadata: SNAP_CONFIG_METADATA,

  coordinates: SNAP_COORDINATE_CONFIG,
  numeric: SNAP_NUMERIC_LIMITS,
  tolerances: SNAP_TOLERANCE_CONFIG,

  modes: SNAP_MODE_CONFIGS,
  priority: SNAP_PRIORITY_CONFIG,

  objects: SNAP_OBJECT_POLICY,

  resources: SNAP_RESOURCE_LIMITS,
  search: SNAP_SEARCH_CONFIG,

  interaction: SNAP_INTERACTION_CONFIG,
  indicator: SNAP_INDICATOR_CONFIG,

  capabilities: SNAP_DISABLED_CAPABILITIES,
});

/* =========================================================
 * 23. Configuration shape validation
 * ======================================================= */

function inspectConfigurationShape(value, template, path, issues) {
  if (issues.length >= SNAP_RESOURCE_LIMITS.maximumDiagnosticIssues) {
    return;
  }

  if (Array.isArray(template)) {
    if (!Array.isArray(value)) {
      issues.push(
        createIssue(VALIDATION_CODE.INVALID_TYPE, path, "Expected an array."),
      );

      return;
    }

    if (value.length > 1000) {
      issues.push(
        createIssue(
          VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
          path,
          "Configuration array exceeds supported limits.",
        ),
      );
    }

    return;
  }

  if (isPlainObject(template)) {
    if (!isPlainObject(value)) {
      issues.push(
        createIssue(
          VALIDATION_CODE.INVALID_TYPE,
          path,
          "Expected a plain object.",
        ),
      );

      return;
    }

    for (const key of Object.keys(value)) {
      if (RESERVED_KEYS.has(key) || !Object.hasOwn(template, key)) {
        issues.push(
          createIssue(
            VALIDATION_CODE.INVALID_PAYLOAD,
            `${path}.${key}`,
            "Unknown or prohibited configuration property.",
          ),
        );
      }

      if (issues.length >= SNAP_RESOURCE_LIMITS.maximumDiagnosticIssues) {
        return;
      }
    }

    for (const key of Object.keys(template)) {
      if (!Object.hasOwn(value, key)) {
        issues.push(
          createIssue(
            VALIDATION_CODE.INVALID_PAYLOAD,
            `${path}.${key}`,
            "Required configuration property is missing.",
          ),
        );

        continue;
      }

      inspectConfigurationShape(
        value[key],
        template[key],
        `${path}.${key}`,
        issues,
      );

      if (issues.length >= SNAP_RESOURCE_LIMITS.maximumDiagnosticIssues) {
        return;
      }
    }

    return;
  }

  if (typeof value !== typeof template) {
    issues.push(
      createIssue(
        VALIDATION_CODE.INVALID_TYPE,
        path,
        `Expected ${typeof template}.`,
      ),
    );

    return;
  }

  if (typeof template === "number" && !Number.isFinite(value)) {
    issues.push(
      createIssue(
        VALIDATION_CODE.NON_FINITE_NUMBER,
        path,
        "Numeric configuration must be finite.",
      ),
    );
  }
}

/* =========================================================
 * 24. Supported configuration overrides
 * ======================================================= */

/**
 * Only explicitly supported settings may change.
 *
 * All execution flags, coordinate contracts,
 * resource ceilings and safety policies remain fixed.
 */

const MUTABLE_CONFIGURATION_PATHS = new Set([
  "coordinates.defaultPlane",
  "coordinates.defaultCoordinateSpace",

  "tolerances.mode",
  "tolerances.pixelTolerance",
  "tolerances.worldTolerance",

  `modes.${SNAP_MODE.GRID}.increment`,
  `modes.${SNAP_MODE.GRID}.originMode`,
  `modes.${SNAP_MODE.GRID}.customOrigin.x`,
  `modes.${SNAP_MODE.GRID}.customOrigin.y`,
  `modes.${SNAP_MODE.GRID}.customOrigin.z`,

  `modes.${SNAP_MODE.ANGLE}.increment`,
  `modes.${SNAP_MODE.ANGLE}.reference`,

  "priority.policy",
  "priority.pointPriorityOrder",
  "priority.preferNearestCandidate",
  "priority.tieBreakOrder",

  "objects.includeLockedObjects",
  "objects.includeConstructionGeometry",
  "objects.includeSelectedEntities",

  "search.maximumCandidates",
  "search.maximumSearchDistance",
  "search.maximumSearchEntities",
  "search.maximumSearchObjects",
  "search.maximumCandidatesPerEntity",
  "search.maximumIntersectionPairChecks",
  "search.maximumCurveIterations",
  "search.maximumCurveSamplesPerEntity",
  "search.maximumTotalCurveSamples",
  "search.maximumCalculationTimeMs",

  "interaction.defaultRequestedEnabled",
  "interaction.defaultMode",
  "interaction.requestedModes",
  "interaction.allowMultipleRequestedModes",

  "indicator.requestedVisible",
  "indicator.showModeLabel",
  "indicator.showCandidateMarker",
  "indicator.showReferenceGeometry",
  "indicator.showDistanceLabel",
  "indicator.markerSizePx",
]);

export const SNAP_CONFIG_OVERRIDE_PATHS = Object.freeze([
  ...MUTABLE_CONFIGURATION_PATHS,
]);

function dataEqual(first, second) {
  if (Object.is(first, second)) {
    return true;
  }

  if (Array.isArray(first) && Array.isArray(second)) {
    return (
      first.length === second.length &&
      first.every((value, index) => dataEqual(value, second[index]))
    );
  }

  if (isPlainObject(first) && isPlainObject(second)) {
    const firstKeys = Object.keys(first).sort();
    const secondKeys = Object.keys(second).sort();

    return (
      dataEqual(firstKeys, secondKeys) &&
      firstKeys.every((key) => dataEqual(first[key], second[key]))
    );
  }

  return false;
}

function inspectFixedConfiguration(value, template, path, issues) {
  if (issues.length >= SNAP_RESOURCE_LIMITS.maximumDiagnosticIssues) {
    return;
  }

  if (MUTABLE_CONFIGURATION_PATHS.has(path)) {
    return;
  }

  if (isPlainObject(template) && isPlainObject(value)) {
    for (const key of Object.keys(template)) {
      const nextPath = path ? `${path}.${key}` : key;

      inspectFixedConfiguration(value[key], template[key], nextPath, issues);

      if (issues.length >= SNAP_RESOURCE_LIMITS.maximumDiagnosticIssues) {
        return;
      }
    }

    return;
  }

  if (!dataEqual(value, template)) {
    issues.push(
      createIssue(
        VALIDATION_CODE.RESTRICTED_CAPABILITY,
        path,
        "This configuration property is immutable.",
      ),
    );
  }
}

function mergeConfiguration(target, overrides, path = "") {
  for (const key of Object.keys(overrides)) {
    const nextPath = path ? `${path}.${key}` : key;

    if (RESERVED_KEYS.has(key) || !Object.hasOwn(target, key)) {
      throw new SnapConfigurationError(
        "Unsupported configuration override.",
        createValidationReport([
          createIssue(
            VALIDATION_CODE.INVALID_PAYLOAD,
            nextPath,
            "Unknown or prohibited override.",
          ),
        ]),
      );
    }

    const value = overrides[key];

    if (isPlainObject(target[key]) && isPlainObject(value)) {
      mergeConfiguration(target[key], value, nextPath);

      continue;
    }

    if (!MUTABLE_CONFIGURATION_PATHS.has(nextPath)) {
      throw new SnapConfigurationError(
        "Restricted configuration override.",
        createValidationReport([
          createIssue(
            VALIDATION_CODE.RESTRICTED_CAPABILITY,
            nextPath,
            "Property cannot be overridden.",
          ),
        ]),
      );
    }

    target[key] = cloneData(value);
  }

  return target;
}

/* =========================================================
 * 25. Numeric configuration validation
 * ======================================================= */

function inspectRange(issues, value, minimum, maximum, path, integer = false) {
  const valid = integer
    ? isIntegerInRange(value, minimum, maximum)
    : isNumberInRange(value, minimum, maximum);

  if (!valid) {
    issues.push(
      createIssue(
        VALIDATION_CODE.OUT_OF_RANGE,
        path,
        `Expected ${
          integer ? "an integer" : "a finite number"
        } between ${minimum} and ${maximum}.`,
      ),
    );
  }
}

function inspectEnum(issues, value, allowed, path) {
  if (!allowed.includes(value)) {
    issues.push(
      createIssue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        path,
        "Unsupported configuration value.",
      ),
    );
  }
}

function inspectUniqueValues(
  issues,
  values,
  allowed,
  path,
  requireAll = false,
) {
  if (!Array.isArray(values)) {
    issues.push(
      createIssue(VALIDATION_CODE.INVALID_TYPE, path, "Expected an array."),
    );

    return;
  }

  if (values.some((value) => !allowed.includes(value))) {
    issues.push(
      createIssue(
        VALIDATION_CODE.UNSUPPORTED_SNAP_MODE,
        path,
        "Array contains an unsupported value.",
      ),
    );
  }

  if (new Set(values).size !== values.length) {
    issues.push(
      createIssue(
        VALIDATION_CODE.DUPLICATE_IDENTIFIER,
        path,
        "Duplicate values are not allowed.",
      ),
    );
  }

  if (requireAll && values.length !== allowed.length) {
    issues.push(
      createIssue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        path,
        "Every supported value must appear exactly once.",
      ),
    );
  }
}

/* =========================================================
 * 26. Construction-plane validation
 * ======================================================= */

export function isSupportedSnapPlane(plane) {
  return SNAP_SUPPORTED_PLANES.includes(plane);
}

export function isSupportedSnapCoordinateSpace(space) {
  return SNAP_SUPPORTED_COORDINATE_SPACES.includes(space);
}

export function validateSnapConstructionPlane(plane) {
  const issues = [];

  if (!isSupportedSnapPlane(plane)) {
    return createValidationReport([
      createIssue(
        VALIDATION_CODE.UNSUPPORTED_PLANE,
        "plane",
        "Only XY, XZ and YZ planes are supported.",
      ),
    ]);
  }

  let basis = null;

  try {
    basis = getConstructionPlaneBasis(plane.toLowerCase());

    const report = validateConstructionPlaneBasis(basis);

    if (!report.valid) {
      issues.push(
        createIssue(
          VALIDATION_CODE.CONFIGURATION_MISMATCH,
          "plane.basis",
          "Construction-plane basis validation failed.",
        ),
      );
    }

    const expected = SNAP_COORDINATE_CONFIG.planeDefinitions[plane];

    if (!basis || !expected) {
      issues.push(
        createIssue(
          VALIDATION_CODE.CONFIGURATION_MISMATCH,
          "plane.basis",
          "Construction-plane definition is missing.",
        ),
      );
    } else {
      for (const [key, expectedKey] of [
        ["u", "uAxis"],
        ["v", "vAxis"],
        ["normal", "normal"],
      ]) {
        const actual = basis[key];

        const actualArray = Array.isArray(actual)
          ? actual
          : [actual?.x, actual?.y, actual?.z];

        if (!dataEqual(actualArray, expected[expectedKey])) {
          issues.push(
            createIssue(
              VALIDATION_CODE.CONFIGURATION_MISMATCH,
              `plane.basis.${key}`,
              "Plane basis differs from the centralized coordinate contract.",
            ),
          );
        }
      }
    }
  } catch (error) {
    issues.push(
      createIssue(
        VALIDATION_CODE.UNVERIFIED_INTEGRATION,
        "plane.basis",
        error.message,
      ),
    );
  }

  return createValidationReport(issues, {
    plane,
    basis: issues.length === 0 ? cloneData(basis) : null,

    handedness: "right",
    upAxis: "Y",
    lengthUnit: "mm",

    coordinateConversionEnabled: false,
  });
}

/* =========================================================
 * 27. Complete configuration validation
 * ======================================================= */

export function validateSnapConfig(configuration = SNAP_DEFAULT_CONFIG) {
  const issues = inspectSerializable(configuration);

  if (issues.length > 0) {
    return createValidationReport(issues);
  }

  inspectConfigurationShape(
    configuration,
    SNAP_DEFAULT_CONFIG,
    "configuration",
    issues,
  );

  if (issues.length > 0) {
    return createValidationReport(issues);
  }

  inspectFixedConfiguration(configuration, SNAP_DEFAULT_CONFIG, "", issues);

  const {
    coordinates,
    tolerances,
    modes,
    priority,
    search,
    interaction,
    indicator,
    capabilities,
  } = configuration;

  inspectEnum(
    issues,
    coordinates.defaultPlane,
    SNAP_SUPPORTED_PLANES,
    "coordinates.defaultPlane",
  );

  inspectEnum(
    issues,
    coordinates.defaultCoordinateSpace,
    SNAP_SUPPORTED_COORDINATE_SPACES,
    "coordinates.defaultCoordinateSpace",
  );

  inspectEnum(
    issues,
    tolerances.mode,
    Object.values(SNAP_TOLERANCE_MODE),
    "tolerances.mode",
  );

  inspectRange(
    issues,
    tolerances.pixelTolerance,
    SNAP_NUMERIC_LIMITS.minimumPixelTolerance,
    SNAP_NUMERIC_LIMITS.maximumPixelTolerance,
    "tolerances.pixelTolerance",
  );

  inspectRange(
    issues,
    tolerances.worldTolerance,
    SNAP_NUMERIC_LIMITS.minimumWorldTolerance,
    SNAP_NUMERIC_LIMITS.maximumWorldTolerance,
    "tolerances.worldTolerance",
  );

  const grid = modes[SNAP_MODE.GRID];
  const angle = modes[SNAP_MODE.ANGLE];

  inspectRange(
    issues,
    grid.increment,
    SNAP_NUMERIC_LIMITS.minimumGridIncrement,
    SNAP_NUMERIC_LIMITS.maximumGridIncrement,
    "modes.grid.increment",
  );

  inspectEnum(
    issues,
    grid.originMode,
    Object.values(SNAP_GRID_ORIGIN_MODE),
    "modes.grid.originMode",
  );

  for (const axis of ["x", "y", "z"]) {
    inspectRange(
      issues,
      grid.customOrigin[axis],
      -SNAP_NUMERIC_LIMITS.maximumCoordinateMagnitude,
      SNAP_NUMERIC_LIMITS.maximumCoordinateMagnitude,
      `modes.grid.customOrigin.${axis}`,
    );
  }

  inspectRange(
    issues,
    angle.increment,
    SNAP_NUMERIC_LIMITS.minimumAngleIncrement,
    SNAP_NUMERIC_LIMITS.maximumAngleIncrement,
    "modes.angle.increment",
  );

  inspectEnum(
    issues,
    angle.reference,
    Object.values(SNAP_ANGLE_REFERENCE),
    "modes.angle.reference",
  );

  inspectEnum(
    issues,
    priority.policy,
    Object.values(SNAP_PRIORITY_POLICY),
    "priority.policy",
  );

  const pointModes = SNAP_SUPPORTED_MODES.filter(
    (mode) => mode !== SNAP_MODE.ANGLE,
  );

  inspectUniqueValues(
    issues,
    priority.pointPriorityOrder,
    pointModes,
    "priority.pointPriorityOrder",
    true,
  );

  const distanceFirst =
    priority.policy === SNAP_PRIORITY_POLICY.DISTANCE_THEN_PRIORITY;

  const expectedTieBreakOrder = distanceFirst
    ? ["distance", "mode-priority", "entity-id", "candidate-id"]
    : ["mode-priority", "distance", "entity-id", "candidate-id"];

  if (
    priority.preferNearestCandidate !== distanceFirst ||
    !dataEqual(priority.tieBreakOrder, expectedTieBreakOrder)
  ) {
    issues.push(
      createIssue(
        VALIDATION_CODE.CONFIGURATION_MISMATCH,
        "priority",
        "Priority policy, distance preference and tie-breaking order must agree.",
      ),
    );
  }

  const searchLimits = [
    "maximumCandidates",
    "maximumSearchDistance",
    "maximumSearchEntities",
    "maximumSearchObjects",
    "maximumCandidatesPerEntity",
    "maximumIntersectionPairChecks",
    "maximumCurveIterations",
    "maximumCurveSamplesPerEntity",
    "maximumTotalCurveSamples",
    "maximumCalculationTimeMs",
  ];

  for (const key of searchLimits) {
    const integer = ![
      "maximumSearchDistance",
      "maximumCalculationTimeMs",
    ].includes(key);

    inspectRange(
      issues,
      search[key],
      integer ? 1 : 0.001,
      SNAP_RESOURCE_LIMITS[key],
      `search.${key}`,
      integer,
    );
  }

  if (search.maximumCandidatesPerEntity > search.maximumCandidates) {
    issues.push(
      createIssue(
        VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "search.maximumCandidatesPerEntity",
        "Per-entity candidates cannot exceed the total candidate budget.",
      ),
    );
  }

  if (search.maximumCurveSamplesPerEntity > search.maximumTotalCurveSamples) {
    issues.push(
      createIssue(
        VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "search.maximumCurveSamplesPerEntity",
        "Per-entity samples cannot exceed the total sample budget.",
      ),
    );
  }

  if (search.maximumSearchDistance < tolerances.worldTolerance) {
    issues.push(
      createIssue(
        VALIDATION_CODE.CONFIGURATION_MISMATCH,
        "search.maximumSearchDistance",
        "Search distance cannot be smaller than the world tolerance.",
      ),
    );
  }

  inspectEnum(
    issues,
    interaction.defaultMode,
    SNAP_SUPPORTED_MODES,
    "interaction.defaultMode",
  );

  inspectUniqueValues(
    issues,
    interaction.requestedModes,
    SNAP_SUPPORTED_MODES,
    "interaction.requestedModes",
  );

  if (
    interaction.defaultRequestedEnabled &&
    !interaction.requestedModes.includes(interaction.defaultMode)
  ) {
    issues.push(
      createIssue(
        VALIDATION_CODE.CONFIGURATION_MISMATCH,
        "interaction.requestedModes",
        "Requested modes must include the default mode.",
      ),
    );
  }

  if (
    !interaction.allowMultipleRequestedModes &&
    interaction.requestedModes.length > 1
  ) {
    issues.push(
      createIssue(
        VALIDATION_CODE.CONFIGURATION_MISMATCH,
        "interaction.requestedModes",
        "Multiple requested modes are disabled.",
      ),
    );
  }

  inspectRange(
    issues,
    indicator.markerSizePx,
    indicator.minimumMarkerSizePx,
    indicator.maximumMarkerSizePx,
    "indicator.markerSizePx",
  );

  for (const capability of SNAP_RESTRICTED_CAPABILITIES) {
    if (capabilities[capability] !== false) {
      issues.push(
        createIssue(
          VALIDATION_CODE.RESTRICTED_CAPABILITY,
          `capabilities.${capability}`,
          "Restricted capability must remain disabled.",
        ),
      );
    }
  }

  for (const mode of SNAP_SUPPORTED_MODES) {
    if (modes[mode].enabled !== false) {
      issues.push(
        createIssue(
          VALIDATION_CODE.EXECUTION_DISABLED,
          `modes.${mode}.enabled`,
          "Snap mode execution must remain disabled.",
        ),
      );
    }
  }

  const maximumIssues = SNAP_RESOURCE_LIMITS.maximumDiagnosticIssues;

  const limitedIssues = issues.slice(0, maximumIssues);

  return createValidationReport(limitedIssues, {
    status:
      issues.length === 0
        ? SNAP_CONFIG_STATUS.VALID
        : SNAP_CONFIG_STATUS.INVALID,

    totalIssueCount: issues.length,
    issuesTruncated: issues.length > maximumIssues,

    supportedModeCount: SNAP_SUPPORTED_MODES.length,

    enabledModeCount: 0,

    configurationOnly: true,
    constraintSolverEnabled: false,
  });
}

/* =========================================================
 * 28. Immutable configuration factories
 * ======================================================= */

export function createSnapConfig(overrides = {}) {
  requireValid(
    createValidationReport(inspectSerializable(overrides, "overrides")),
    "Invalid snapping configuration overrides.",
  );

  if (!isPlainObject(overrides)) {
    throw new SnapConfigurationError(
      "Invalid configuration overrides.",
      createValidationReport([
        createIssue(
          VALIDATION_CODE.INVALID_TYPE,
          "overrides",
          "Overrides must be a plain object.",
        ),
      ]),
    );
  }

  const configuration = mergeConfiguration(
    cloneData(SNAP_DEFAULT_CONFIG),
    overrides,
  );

  requireValid(
    validateSnapConfig(configuration),
    "Snapping configuration validation failed.",
  );

  return deepFreeze(configuration);
}

export function tryCreateSnapConfig(overrides = {}) {
  try {
    return deepFreeze({
      ok: true,
      value: createSnapConfig(overrides),
      issues: [],
      executionEnabled: false,
    });
  } catch (error) {
    return deepFreeze({
      ok: false,
      value: null,

      issues: error.issues ?? [
        createIssue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          "overrides",
          error.message,
        ),
      ],

      executionEnabled: false,
    });
  }
}

export function resetSnapConfig() {
  // Returns the immutable default configuration.
  // Does not reset Zustand or any workspace state.
  return SNAP_DEFAULT_CONFIG;
}

/* =========================================================
 * 29. Configuration access helpers
 * ======================================================= */

export function getSnapConfig() {
  return SNAP_DEFAULT_CONFIG;
}

export function getSnapConfigSection(
  section,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  if (
    typeof section !== "string" ||
    RESERVED_KEYS.has(section) ||
    !Object.hasOwn(SNAP_DEFAULT_CONFIG, section)
  ) {
    return null;
  }

  if (!validateSnapConfig(configuration).valid) {
    return null;
  }

  return immutableCopy(configuration[section]);
}

export function getSnapConfigValue(path, configuration = SNAP_DEFAULT_CONFIG) {
  if (typeof path !== "string" || path.length === 0 || path.length > 256) {
    return undefined;
  }

  if (!validateSnapConfig(configuration).valid) {
    return undefined;
  }

  const segments = path.split(".");

  if (
    segments.length > 12 ||
    segments.some((segment) => !segment || RESERVED_KEYS.has(segment))
  ) {
    return undefined;
  }

  let current = configuration;

  for (const segment of segments) {
    if (
      current === null ||
      typeof current !== "object" ||
      !Object.hasOwn(current, segment)
    ) {
      return undefined;
    }

    current = current[segment];
  }

  return current !== null && typeof current === "object"
    ? immutableCopy(current)
    : current;
}

export function isKnownSnapMode(mode) {
  return SNAP_SUPPORTED_MODES.includes(mode);
}

export function getSnapModeConfig(mode, configuration = SNAP_DEFAULT_CONFIG) {
  if (!isKnownSnapMode(mode)) {
    return null;
  }

  if (!validateSnapConfig(configuration).valid) {
    return null;
  }

  return immutableCopy(configuration.modes[mode]);
}

export function getPlannedSnapModes() {
  return SNAP_SUPPORTED_MODES;
}

export function getRequestedSnapModes(configuration = SNAP_DEFAULT_CONFIG) {
  if (!validateSnapConfig(configuration).valid) {
    return Object.freeze([]);
  }

  if (!configuration.interaction.defaultRequestedEnabled) {
    return Object.freeze([]);
  }

  return Object.freeze([...configuration.interaction.requestedModes]);
}

export function getEnabledSnapModes() {
  // Requested configuration is not execution permission.
  return Object.freeze([]);
}

export function isSnapModeRequested(mode, configuration = SNAP_DEFAULT_CONFIG) {
  return (
    isKnownSnapMode(mode) && getRequestedSnapModes(configuration).includes(mode)
  );
}

export function isSnapModeEnabled() {
  return false;
}

export function isSnapExecutionEnabled() {
  return false;
}

export function isSnapCapabilityEnabled() {
  return false;
}

/* =========================================================
 * 30. Priority access helpers
 * ======================================================= */

export function getSnapPriorityOrder(configuration = SNAP_DEFAULT_CONFIG) {
  if (!validateSnapConfig(configuration).valid) {
    return Object.freeze([]);
  }

  return Object.freeze([...configuration.priority.pointPriorityOrder]);
}

export function getSnapModePriority(mode, configuration = SNAP_DEFAULT_CONFIG) {
  if (!isKnownSnapMode(mode) || mode === SNAP_MODE.ANGLE) {
    return null;
  }

  const index = getSnapPriorityOrder(configuration).indexOf(mode);

  return index >= 0 ? index : null;
}

export function getSnapPriorityPolicy(configuration = SNAP_DEFAULT_CONFIG) {
  if (!validateSnapConfig(configuration).valid) {
    return null;
  }

  return immutableCopy(configuration.priority);
}

/* =========================================================
 * 31. Tolerance validation helpers
 * ======================================================= */

export function validateSnapPixelTolerance(value) {
  const issues = [];

  inspectRange(
    issues,
    value,
    SNAP_NUMERIC_LIMITS.minimumPixelTolerance,
    SNAP_NUMERIC_LIMITS.maximumPixelTolerance,
    "pixelTolerance",
  );

  return createValidationReport(issues, {
    unit: "css-px",
  });
}

export function validateSnapWorldTolerance(value) {
  const issues = [];

  inspectRange(
    issues,
    value,
    SNAP_NUMERIC_LIMITS.minimumWorldTolerance,
    SNAP_NUMERIC_LIMITS.maximumWorldTolerance,
    "worldTolerance",
  );

  return createValidationReport(issues, {
    unit: "mm",
  });
}

export function validateSnapGridIncrement(value) {
  const issues = [];

  inspectRange(
    issues,
    value,
    SNAP_NUMERIC_LIMITS.minimumGridIncrement,
    SNAP_NUMERIC_LIMITS.maximumGridIncrement,
    "gridIncrement",
  );

  return createValidationReport(issues, {
    unit: "mm",
  });
}

export function validateSnapAngleIncrement(value) {
  const issues = [];

  inspectRange(
    issues,
    value,
    SNAP_NUMERIC_LIMITS.minimumAngleIncrement,
    SNAP_NUMERIC_LIMITS.maximumAngleIncrement,
    "angleIncrement",
  );

  return createValidationReport(issues, {
    unit: "rad",
  });
}

/* =========================================================
 * 32. Resource-budget validation
 * ======================================================= */

const SNAP_RESOURCE_USAGE_KEYS = Object.freeze({
  candidates: "maximumCandidates",
  searchEntities: "maximumSearchEntities",
  searchObjects: "maximumSearchObjects",

  candidatesPerEntity: "maximumCandidatesPerEntity",

  intersectionPairChecks: "maximumIntersectionPairChecks",

  curveIterations: "maximumCurveIterations",

  curveSamplesPerEntity: "maximumCurveSamplesPerEntity",

  totalCurveSamples: "maximumTotalCurveSamples",

  searchDistance: "maximumSearchDistance",

  calculationTimeMs: "maximumCalculationTimeMs",
});

export function validateSnapResourceBudget(
  usage,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  const configReport = validateSnapConfig(configuration);

  if (!configReport.valid) {
    return createValidationReport(configReport.issues);
  }

  const issues = inspectSerializable(usage, "usage");

  if (issues.length > 0) {
    return createValidationReport(issues);
  }

  if (!isPlainObject(usage)) {
    return createValidationReport([
      createIssue(
        VALIDATION_CODE.INVALID_TYPE,
        "usage",
        "Resource usage must be a plain object.",
      ),
    ]);
  }

  const checkedResources = [];

  for (const [key, value] of Object.entries(usage)) {
    if (!Object.hasOwn(SNAP_RESOURCE_USAGE_KEYS, key)) {
      issues.push(
        createIssue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          `usage.${key}`,
          "Unknown resource usage property.",
        ),
      );

      continue;
    }

    const limitKey = SNAP_RESOURCE_USAGE_KEYS[key];

    const limit = configuration.search[limitKey];

    const integer = !["searchDistance", "calculationTimeMs"].includes(key);

    const valid = integer
      ? isIntegerInRange(value, 0, limit)
      : isNumberInRange(value, 0, limit);

    checkedResources.push({
      resource: key,
      value,
      limit,
      valid,
    });

    if (!valid) {
      issues.push(
        createIssue(
          VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
          `usage.${key}`,
          `Resource usage exceeds its limit of ${limit}.`,
        ),
      );
    }
  }

  if (
    Object.hasOwn(usage, "candidates") &&
    Object.hasOwn(usage, "candidatesPerEntity") &&
    usage.candidatesPerEntity > usage.candidates
  ) {
    issues.push(
      createIssue(
        VALIDATION_CODE.CONFIGURATION_MISMATCH,
        "usage.candidatesPerEntity",
        "Per-entity usage exceeds total candidate usage.",
      ),
    );
  }

  if (
    Object.hasOwn(usage, "totalCurveSamples") &&
    Object.hasOwn(usage, "curveSamplesPerEntity") &&
    usage.curveSamplesPerEntity > usage.totalCurveSamples
  ) {
    issues.push(
      createIssue(
        VALIDATION_CODE.CONFIGURATION_MISMATCH,
        "usage.curveSamplesPerEntity",
        "Per-entity sample usage exceeds total sample usage.",
      ),
    );
  }

  const complete = Object.keys(SNAP_RESOURCE_USAGE_KEYS).every((key) =>
    Object.hasOwn(usage, key),
  );

  return createValidationReport(issues, {
    checkedResources,
    complete,
    partialReport: !complete,
    resourceExecutionAuthorized: false,
  });
}

/* =========================================================
 * 33. Object policy compatibility
 * ======================================================= */

/**
 * Evaluates configuration policy against a
 * provisional plain-data reference descriptor.
 *
 * Does not search or modify workspace objects.
 */

export function validateSnapReferencePolicy(
  reference,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  const configReport = validateSnapConfig(configuration);

  if (!configReport.valid) {
    return createValidationReport(configReport.issues);
  }

  const issues = inspectSerializable(reference, "reference");

  if (issues.length > 0) {
    return createValidationReport(issues);
  }

  if (!isPlainObject(reference)) {
    return createValidationReport([
      createIssue(
        VALIDATION_CODE.INVALID_TYPE,
        "reference",
        "Reference must be a plain descriptor.",
      ),
    ]);
  }

  const allowedKeys = new Set([
    "id",
    "revision",
    "visible",
    "locked",
    "construction",
    "selected",
    "status",
    "planeId",
    "activePlaneId",
    "sketchId",
    "activeSketchId",
    "selfReference",
    "parentRelative",
    "reflected",
  ]);

  for (const key of Object.keys(reference)) {
    if (!allowedKeys.has(key)) {
      issues.push(
        createIssue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          `reference.${key}`,
          "Unsupported reference property.",
        ),
      );
    }
  }

  const validIdentifier = (value) =>
    typeof value === "string" &&
    value.length <= 128 &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !RESERVED_KEYS.has(value.toLowerCase());

  for (const key of [
    "id",
    "planeId",
    "activePlaneId",
    "sketchId",
    "activeSketchId",
  ]) {
    if (!validIdentifier(reference[key])) {
      issues.push(
        createIssue(
          VALIDATION_CODE.INVALID_IDENTIFIER,
          `reference.${key}`,
          "Valid reference identifier required.",
        ),
      );
    }
  }

  if (!Number.isSafeInteger(reference.revision) || reference.revision < 0) {
    issues.push(
      createIssue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "reference.revision",
        "Valid nonnegative revision required.",
      ),
    );
  }

  const booleanKeys = [
    "visible",
    "locked",
    "construction",
    "selected",
    "selfReference",
    "parentRelative",
    "reflected",
  ];

  for (const key of booleanKeys) {
    if (typeof reference[key] !== "boolean") {
      issues.push(
        createIssue(
          VALIDATION_CODE.INVALID_TYPE,
          `reference.${key}`,
          "Explicit boolean state required.",
        ),
      );
    }
  }

  if (reference.visible !== true) {
    issues.push(
      createIssue(
        VALIDATION_CODE.HIDDEN_OBJECT,
        "reference.visible",
        "Hidden references are excluded.",
      ),
    );
  }

  if (
    reference.locked === true &&
    !configuration.objects.includeLockedObjects
  ) {
    issues.push(
      createIssue(
        VALIDATION_CODE.LOCKED_OBJECT,
        "reference.locked",
        "Locked reference targets are excluded by policy.",
      ),
    );
  }

  if (
    reference.construction === true &&
    !configuration.objects.includeConstructionGeometry
  ) {
    issues.push(
      createIssue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "reference.construction",
        "Construction references are excluded.",
      ),
    );
  }

  if (
    reference.selected === true &&
    !configuration.objects.includeSelectedEntities
  ) {
    issues.push(
      createIssue(
        VALIDATION_CODE.INVALID_SELECTION,
        "reference.selected",
        "Selected references are excluded.",
      ),
    );
  }

  if (reference.status !== "defined") {
    issues.push(
      createIssue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "reference.status",
        "Only defined reference entities are supported.",
      ),
    );
  }

  if (reference.planeId !== reference.activePlaneId) {
    issues.push(
      createIssue(
        VALIDATION_CODE.UNSUPPORTED_PLANE,
        "reference.planeId",
        "Cross-plane snapping is unsupported.",
      ),
    );
  }

  if (reference.sketchId !== reference.activeSketchId) {
    issues.push(
      createIssue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "reference.sketchId",
        "Cross-sketch snapping is unsupported.",
      ),
    );
  }

  if (reference.selfReference !== false) {
    issues.push(
      createIssue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "reference.selfReference",
        "Self-snapping is unsupported.",
      ),
    );
  }

  if (reference.parentRelative !== false || reference.reflected !== false) {
    issues.push(
      createIssue(
        VALIDATION_CODE.INVALID_TRANSFORM,
        "reference",
        "Parent-relative and reflected affine references are unsupported.",
      ),
    );
  }

  return createValidationReport(issues, {
    policyEligible: issues.length === 0,

    referenceOnly: true,

    lockedObjectMutationAllowed: false,
    hiddenObjectMutationAllowed: false,

    actualEntityVerified: false,
    coordinateFrameVerified: false,
    revisionCompatibilityVerified: false,

    snappingAuthorized: false,
  });
}

/* =========================================================
 * 34. Workspace compatibility contract
 * ======================================================= */

/**
 * Provisional adapter contract.
 *
 * This validates reported metadata only.
 * It does not import or mutate workspaceStore.js.
 */

export function validateSnapWorkspaceCompatibility(workspace) {
  const issues = inspectSerializable(workspace, "workspace");

  if (issues.length > 0) {
    return createValidationReport(issues);
  }

  if (!isPlainObject(workspace)) {
    return createValidationReport([
      createIssue(
        VALIDATION_CODE.INVALID_TYPE,
        "workspace",
        "Workspace compatibility metadata is required.",
      ),
    ]);
  }

  const expectedCoordinates = {
    handedness: "right",
    upAxis: "Y",
    lengthUnit: "mm",
    angleUnit: "rad",
  };

  for (const [key, expected] of Object.entries(expectedCoordinates)) {
    if (workspace.coordinates?.[key] !== expected) {
      issues.push(
        createIssue(
          VALIDATION_CODE.CONFIGURATION_MISMATCH,
          `workspace.coordinates.${key}`,
          `Expected coordinate contract value: ${expected}.`,
        ),
      );
    }
  }

  if (!isSupportedSnapPlane(workspace.constructionPlane)) {
    issues.push(
      createIssue(
        VALIDATION_CODE.UNSUPPORTED_PLANE,
        "workspace.constructionPlane",
        "Unsupported construction plane.",
      ),
    );
  }

  if (!isSupportedSnapCoordinateSpace(workspace.coordinateSpace)) {
    issues.push(
      createIssue(
        VALIDATION_CODE.UNSUPPORTED_COORDINATE_SPACE,
        "workspace.coordinateSpace",
        "Unsupported coordinate space.",
      ),
    );
  }

  if (!Number.isSafeInteger(workspace.revision) || workspace.revision < 0) {
    issues.push(
      createIssue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "workspace.revision",
        "Valid workspace revision required.",
      ),
    );
  }

  for (const capability of [
    ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,
    "snappingExecution",
    "commandExecution",
    "constraintSolving",
    "previewGeometryExecution",
  ]) {
    if (workspace.capabilities?.[capability] !== false) {
      issues.push(
        createIssue(
          VALIDATION_CODE.RESTRICTED_CAPABILITY,
          `workspace.capabilities.${capability}`,
          "Capability must be explicitly disabled.",
        ),
      );
    }
  }

  if (
    workspace.coordinateSpace === COORDINATE_SPACE.LOCAL &&
    workspace.localFrameVerified !== true
  ) {
    issues.push(
      createIssue(
        VALIDATION_CODE.UNVERIFIED_INTEGRATION,
        "workspace.localFrameVerified",
        "Local coordinates require a verified frame contract.",
      ),
    );
  }

  return createValidationReport(issues, {
    metadataCompatible: issues.length === 0,

    actualWorkspaceVerified: false,
    actualViewportVerified: false,
    actualTransformContractVerified: false,

    integrationVerified: false,
    snappingAuthorized: false,
  });
}

/* =========================================================
 * 35. Restricted execution interface
 * ======================================================= */

export function getSnapRestrictedCapabilities() {
  return SNAP_DISABLED_CAPABILITIES;
}

export function executeSnapping() {
  return deepFreeze({
    ok: false,
    status: SNAP_CONFIG_STATUS.DISABLED,

    code: VALIDATION_CODE.EXECUTION_DISABLED,

    message: "Snapping execution is disabled in Phase 5.5.1.",

    candidates: [],
    selectedCandidate: null,

    executionEnabled: false,
    workspaceMutated: false,
    geometryGenerated: false,
  });
}

export function applySnapCandidate() {
  return deepFreeze({
    ok: false,
    status: SNAP_CONFIG_STATUS.DISABLED,

    code: VALIDATION_CODE.EXECUTION_DISABLED,

    message: "Automatic snap candidate application is disabled.",

    candidateApplied: false,
    workspaceMutated: false,
    commandExecuted: false,
  });
}

/* =========================================================
 * 36. Compatibility diagnostics
 * ======================================================= */

export function inspectSnapConfigCompatibility() {
  const checks = [];

  function check(name, passed, message) {
    checks.push({
      name,
      status: passed ? "passed" : "failed",
      message,
    });
  }

  check(
    "configuration-valid",
    validateSnapConfig().valid,
    "Centralized snapping configuration must be valid.",
  );

  check(
    "right-handed-coordinates",
    CONFIG.coordinates.handedness === "right",
    "Right-handed coordinates required.",
  );

  check(
    "y-up-coordinate-system",
    CONFIG.coordinates.upAxis === "Y",
    "Y-up coordinates required.",
  );

  check(
    "millimeter-length-unit",
    CONFIG.coordinates.lengthUnit === "mm",
    "Millimeter length unit required.",
  );

  check(
    "radian-angle-unit",
    CONFIG.coordinates.angleUnit === "rad",
    "Radian angle unit required.",
  );

  check(
    "supported-snap-modes",
    SNAP_SUPPORTED_MODES.length === 9 &&
      new Set(SNAP_SUPPORTED_MODES).size === 9 &&
      dataEqual(
        [...SNAP_SUPPORTED_MODES].sort(),
        Object.values(SNAP_MODE)
          .filter((mode) => mode !== SNAP_MODE.NONE)
          .sort(),
      ),
    "Nine unique canonical snapping modes required.",
  );

  check(
    "point-priority-completeness",
    SNAP_POINT_PRIORITY_ORDER.length === 8 &&
      new Set(SNAP_POINT_PRIORITY_ORDER).size === 8 &&
      !SNAP_POINT_PRIORITY_ORDER.includes(SNAP_MODE.ANGLE),
    "Angular snapping must remain separate from point ranking.",
  );

  for (const plane of SNAP_SUPPORTED_PLANES) {
    check(
      `construction-plane-${plane}`,
      validateSnapConstructionPlane(plane).valid,
      "Construction-plane basis must match the shared contract.",
    );
  }

  check(
    "shared-snapping-disabled",
    CONFIG.snapping.enabled === false &&
      CONFIG.features.snappingExecution === false,
    "Shared snapping execution must remain disabled.",
  );

  check(
    "shared-snap-modes-disabled",
    SNAP_SUPPORTED_MODES.every(
      (mode) => CONFIG.snapping[mode]?.enabled === false,
    ),
    "Shared snap modes must remain disabled.",
  );

  check(
    "shared-constraint-solver-disabled",
    CONFIG.constraints.solverEnabled === false &&
      CONFIG.features.constraintSolving === false,
    "Constraint solving must remain disabled.",
  );

  check(
    "shared-command-execution-disabled",
    CONFIG.features.commandExecution === false,
    "Command execution must remain disabled.",
  );

  check(
    "shared-restricted-capabilities",
    BASIC_TOOLS_RESTRICTED_CAPABILITIES.every(
      (capability) => CONFIG.features[capability] === false,
    ),
    "Shared restricted capabilities must remain disabled.",
  );

  check(
    "local-restricted-capabilities",
    Object.values(SNAP_DISABLED_CAPABILITIES).every(
      (enabled) => enabled === false,
    ),
    "Local restricted capabilities must remain disabled.",
  );

  check(
    "hidden-object-protection",
    SNAP_OBJECT_POLICY.ignoreHiddenObjects === true,
    "Hidden objects must be excluded.",
  );

  check(
    "locked-object-reference-only",
    SNAP_OBJECT_POLICY.lockedObjectsReferenceOnly &&
      !SNAP_OBJECT_POLICY.allowLockedObjectMutation,
    "Locked objects may only be reference targets.",
  );

  check(
    "resource-budget-compatibility",
    SNAP_RESOURCE_LIMITS.maximumCandidates <=
      CONFIG.snapping.maximumCandidates &&
      SNAP_RESOURCE_LIMITS.maximumSearchDistance <=
        CONFIG.snapping.maximumSearchDistance,
    "Snapping budgets must not exceed shared limits.",
  );

  check(
    "configuration-immutability",
    Object.isFrozen(SNAP_DEFAULT_CONFIG) &&
      Object.isFrozen(SNAP_DEFAULT_CONFIG.modes) &&
      Object.isFrozen(SNAP_DEFAULT_CONFIG.priority.pointPriorityOrder),
    "Default configuration must be deeply immutable.",
  );

  const unverifiedDependencies = [
    "sketchTypes.js",
    "sketchUtils.js",
    "workspaceStore.js",
    "sketchStore.js",
    "useSketchInteraction.js",
    "SketchPreview.jsx",
    "moveCommand.js",
    "rotateCommand.js",
    "scaleCommand.js",
    "mirrorCommand.js",
    "rectangularArrayCommand.js",
    "polarArrayCommand.js",
    "viewport-projection-contract",
    "local-coordinate-frame-contract",
  ];

  for (const dependency of unverifiedDependencies) {
    checks.push({
      name: `integration:${dependency}`,
      status: "unverified",

      message:
        "Actual source contract and runtime integration require verification.",
    });
  }

  const passed = checks.filter((item) => item.status === "passed").length;

  const failed = checks.filter((item) => item.status === "failed").length;

  const unverified = checks.filter(
    (item) => item.status === "unverified",
  ).length;

  return deepFreeze({
    version: SNAP_CONFIG_VERSION,
    phase: SNAP_CONFIG_PHASE,

    compatible: failed === 0,

    integrationVerified: false,
    runtimeVerified: false,
    technicalAcceptanceComplete: false,

    checks,

    summary: {
      total: checks.length,
      passed,
      failed,
      unverified,
    },

    executionEnabled: false,
  });
}

/* =========================================================
 * 37. Isolated self-check fixtures
 * ======================================================= */

function createReferenceFixture(overrides = {}) {
  return {
    id: "entity-fixture-001",
    revision: 1,

    visible: true,
    locked: false,
    construction: false,
    selected: false,

    status: "defined",

    planeId: "plane-xz",
    activePlaneId: "plane-xz",

    sketchId: "sketch-001",
    activeSketchId: "sketch-001",

    selfReference: false,
    parentRelative: false,
    reflected: false,

    ...overrides,
  };
}

function createWorkspaceFixture(overrides = {}) {
  return {
    coordinates: {
      handedness: "right",
      upAxis: "Y",
      lengthUnit: "mm",
      angleUnit: "rad",
    },

    constructionPlane: CONSTRUCTION_PLANE.XZ,
    coordinateSpace: COORDINATE_SPACE.WORLD,

    revision: 1,

    localFrameVerified: false,

    capabilities: cloneData(SNAP_DISABLED_CAPABILITIES),

    ...overrides,
  };
}

/* =========================================================
 * 38. Pure-function self-checks
 * ======================================================= */

export function runSnapConfigSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        name,
        passed,
        status: passed ? "passed" : "failed",
        message: passed ? "Check passed." : "Unexpected result.",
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

  check("default-configuration-valid", () => validateSnapConfig().valid);

  check("nine-supported-snap-modes", () => getPlannedSnapModes().length === 9);

  check(
    "eight-point-priority-modes",
    () => getSnapPriorityOrder().length === 8,
  );

  check(
    "angular-priority-separation",
    () => getSnapModePriority(SNAP_MODE.ANGLE) === null,
  );

  check(
    "endpoint-highest-default-priority",
    () => getSnapModePriority(SNAP_MODE.ENDPOINT) === 0,
  );

  check(
    "grid-lowest-default-priority",
    () => getSnapModePriority(SNAP_MODE.GRID) === 7,
  );

  check("default-requested-grid-mode", () =>
    isSnapModeRequested(SNAP_MODE.GRID),
  );

  check(
    "requested-mode-not-execution-permission",
    () =>
      isSnapModeRequested(SNAP_MODE.GRID) && !isSnapModeEnabled(SNAP_MODE.GRID),
  );

  check("no-enabled-snap-modes", () => getEnabledSnapModes().length === 0);

  check(
    "deeply-frozen-default-config",
    () =>
      Object.isFrozen(SNAP_DEFAULT_CONFIG) &&
      Object.isFrozen(SNAP_DEFAULT_CONFIG.modes) &&
      Object.isFrozen(SNAP_DEFAULT_CONFIG.modes.grid.customOrigin),
  );

  check("valid-pixel-tolerance", () => validateSnapPixelTolerance(12).valid);

  check(
    "reject-zero-pixel-tolerance",
    () => !validateSnapPixelTolerance(0).valid,
  );

  check(
    "reject-negative-pixel-tolerance",
    () => !validateSnapPixelTolerance(-1).valid,
  );

  check(
    "reject-nonfinite-pixel-tolerance",
    () => !validateSnapPixelTolerance(Infinity).valid,
  );

  check("valid-world-tolerance", () => validateSnapWorldTolerance(0.1).valid);

  check(
    "reject-negative-world-tolerance",
    () => !validateSnapWorldTolerance(-0.1).valid,
  );

  check(
    "reject-nan-world-tolerance",
    () => !validateSnapWorldTolerance(NaN).valid,
  );

  check("valid-grid-increment", () => validateSnapGridIncrement(1).valid);

  check(
    "reject-zero-grid-increment",
    () => !validateSnapGridIncrement(0).valid,
  );

  check(
    "reject-excessive-grid-increment",
    () =>
      !validateSnapGridIncrement(SNAP_NUMERIC_LIMITS.maximumGridIncrement + 1)
        .valid,
  );

  check(
    "valid-angle-increment",
    () => validateSnapAngleIncrement(Math.PI / 12).valid,
  );

  check(
    "reject-negative-angle-increment",
    () => !validateSnapAngleIncrement(-Math.PI).valid,
  );

  check(
    "reject-excessive-angle-increment",
    () => !validateSnapAngleIncrement(TWO_PI + 1).valid,
  );

  check("supported-world-coordinate-space", () =>
    isSupportedSnapCoordinateSpace("world"),
  );

  check("supported-local-coordinate-space", () =>
    isSupportedSnapCoordinateSpace("local"),
  );

  check(
    "reject-unsupported-coordinate-space",
    () => !isSupportedSnapCoordinateSpace("screen"),
  );

  for (const plane of SNAP_SUPPORTED_PLANES) {
    check(
      `valid-construction-plane-${plane}`,
      () => validateSnapConstructionPlane(plane).valid,
    );
  }

  check(
    "reject-unsupported-plane",
    () => !validateSnapConstructionPlane("AB").valid,
  );

  check("valid-configuration-overrides", () => {
    const configuration = createSnapConfig({
      tolerances: {
        pixelTolerance: 16,
        worldTolerance: 0.2,
      },

      modes: {
        grid: {
          increment: 5,
        },

        angle: {
          increment: Math.PI / 6,
        },
      },
    });

    return (
      configuration.tolerances.pixelTolerance === 16 &&
      configuration.tolerances.worldTolerance === 0.2 &&
      configuration.modes.grid.increment === 5 &&
      configuration.modes.angle.increment === Math.PI / 6
    );
  });

  check("override-does-not-mutate-defaults", () => {
    createSnapConfig({
      tolerances: {
        pixelTolerance: 20,
      },
    });

    return (
      SNAP_DEFAULT_CONFIG.tolerances.pixelTolerance ===
      CONFIG.snapping.pixelTolerance
    );
  });

  check("override-input-not-mutated", () => {
    const overrides = {
      modes: {
        grid: {
          increment: 2,
        },
      },
    };

    const before = JSON.stringify(overrides);

    createSnapConfig(overrides);

    return JSON.stringify(overrides) === before;
  });

  check(
    "reject-unknown-override",
    () =>
      !tryCreateSnapConfig({
        unsupportedProperty: true,
      }).ok,
  );

  check(
    "reject-execution-override",
    () =>
      !tryCreateSnapConfig({
        modes: {
          grid: {
            enabled: true,
          },
        },
      }).ok,
  );

  check(
    "reject-command-execution-override",
    () =>
      !tryCreateSnapConfig({
        capabilities: {
          commandExecution: true,
        },
      }).ok,
  );

  check(
    "reject-constraint-solving-override",
    () =>
      !tryCreateSnapConfig({
        capabilities: {
          constraintSolving: true,
        },
      }).ok,
  );

  check(
    "reject-coordinate-handedness-override",
    () =>
      !tryCreateSnapConfig({
        coordinates: {
          handedness: "left",
        },
      }).ok,
  );

  check(
    "reject-up-axis-override",
    () =>
      !tryCreateSnapConfig({
        coordinates: {
          upAxis: "Z",
        },
      }).ok,
  );

  check(
    "reject-length-unit-override",
    () =>
      !tryCreateSnapConfig({
        coordinates: {
          lengthUnit: "cm",
        },
      }).ok,
  );

  check(
    "reject-angle-unit-override",
    () =>
      !tryCreateSnapConfig({
        coordinates: {
          angleUnit: "deg",
        },
      }).ok,
  );

  check(
    "reject-duplicate-priority-modes",
    () =>
      !tryCreateSnapConfig({
        priority: {
          pointPriorityOrder: [
            "endpoint",
            "endpoint",
            "midpoint",
            "center",
            "perpendicular",
            "tangent",
            "nearest",
            "grid",
          ],
        },
      }).ok,
  );

  check(
    "reject-angular-mode-in-point-priority",
    () =>
      !tryCreateSnapConfig({
        priority: {
          pointPriorityOrder: [
            "endpoint",
            "intersection",
            "midpoint",
            "center",
            "perpendicular",
            "tangent",
            "nearest",
            "angle",
          ],
        },
      }).ok,
  );

  check(
    "reject-inconsistent-priority-policy",
    () =>
      !tryCreateSnapConfig({
        priority: {
          policy: SNAP_PRIORITY_POLICY.PRIORITY_THEN_DISTANCE,
        },
      }).ok,
  );

  check(
    "valid-priority-first-configuration",
    () =>
      tryCreateSnapConfig({
        priority: {
          policy: SNAP_PRIORITY_POLICY.PRIORITY_THEN_DISTANCE,

          preferNearestCandidate: false,

          tieBreakOrder: [
            "mode-priority",
            "distance",
            "entity-id",
            "candidate-id",
          ],
        },
      }).ok,
  );

  check("valid-requested-mode-configuration", () => {
    const configuration = createSnapConfig({
      interaction: {
        defaultMode: SNAP_MODE.ENDPOINT,

        requestedModes: [SNAP_MODE.ENDPOINT, SNAP_MODE.MIDPOINT],
      },
    });

    return (
      getRequestedSnapModes(configuration).length === 2 &&
      getEnabledSnapModes().length === 0
    );
  });

  check(
    "reject-duplicate-requested-modes",
    () =>
      !tryCreateSnapConfig({
        interaction: {
          requestedModes: [SNAP_MODE.GRID, SNAP_MODE.GRID],
        },
      }).ok,
  );

  check(
    "reject-missing-default-requested-mode",
    () =>
      !tryCreateSnapConfig({
        interaction: {
          requestedModes: [SNAP_MODE.ENDPOINT],
        },
      }).ok,
  );

  check(
    "reject-hidden-object-policy-override",
    () =>
      !tryCreateSnapConfig({
        objects: {
          ignoreHiddenObjects: false,
        },
      }).ok,
  );

  check(
    "reject-locked-object-mutation-override",
    () =>
      !tryCreateSnapConfig({
        objects: {
          allowLockedObjectMutation: true,
        },
      }).ok,
  );

  check(
    "valid-search-budget-reduction",
    () =>
      tryCreateSnapConfig({
        search: {
          maximumCandidates: 500,
        },
      }).ok,
  );

  check(
    "reject-search-budget-expansion",
    () =>
      !tryCreateSnapConfig({
        search: {
          maximumCandidates: SNAP_RESOURCE_LIMITS.maximumCandidates + 1,
        },
      }).ok,
  );

  check(
    "reject-invalid-per-entity-budget",
    () =>
      !tryCreateSnapConfig({
        search: {
          maximumCandidates: 10,
          maximumCandidatesPerEntity: 20,
        },
      }).ok,
  );

  check(
    "reject-search-distance-below-tolerance",
    () =>
      !tryCreateSnapConfig({
        search: {
          maximumSearchDistance: 0.01,
        },
        tolerances: {
          worldTolerance: 0.1,
        },
      }).ok,
  );

  check("valid-partial-resource-budget", () => {
    const report = validateSnapResourceBudget({
      candidates: 50,
      searchEntities: 10,
    });

    return (
      report.valid &&
      report.complete === false &&
      report.resourceExecutionAuthorized === false
    );
  });

  check(
    "reject-excessive-candidate-usage",
    () =>
      !validateSnapResourceBudget({
        candidates: SNAP_RESOURCE_LIMITS.maximumCandidates + 1,
      }).valid,
  );

  check(
    "reject-negative-resource-usage",
    () =>
      !validateSnapResourceBudget({
        candidates: -1,
      }).valid,
  );

  check(
    "reject-fractional-resource-count",
    () =>
      !validateSnapResourceBudget({
        candidates: 2.5,
      }).valid,
  );

  check(
    "reject-unknown-resource-usage",
    () =>
      !validateSnapResourceBudget({
        unknownResource: 1,
      }).valid,
  );

  check(
    "reject-inconsistent-resource-usage",
    () =>
      !validateSnapResourceBudget({
        candidates: 10,
        candidatesPerEntity: 20,
      }).valid,
  );

  check(
    "valid-reference-policy",
    () => validateSnapReferencePolicy(createReferenceFixture()).policyEligible,
  );

  check(
    "reject-hidden-reference",
    () =>
      !validateSnapReferencePolicy(
        createReferenceFixture({
          visible: false,
        }),
      ).valid,
  );

  check("locked-reference-is-read-only", () => {
    const report = validateSnapReferencePolicy(
      createReferenceFixture({
        locked: true,
      }),
    );

    return (
      report.policyEligible &&
      report.referenceOnly &&
      !report.lockedObjectMutationAllowed &&
      !report.snappingAuthorized
    );
  });

  check("locked-reference-policy-exclusion", () => {
    const configuration = createSnapConfig({
      objects: {
        includeLockedObjects: false,
      },
    });

    return !validateSnapReferencePolicy(
      createReferenceFixture({
        locked: true,
      }),
      configuration,
    ).valid;
  });

  check(
    "reject-cross-plane-reference",
    () =>
      !validateSnapReferencePolicy(
        createReferenceFixture({
          planeId: "plane-xy",
        }),
      ).valid,
  );

  check(
    "reject-cross-sketch-reference",
    () =>
      !validateSnapReferencePolicy(
        createReferenceFixture({
          sketchId: "sketch-002",
        }),
      ).valid,
  );

  check(
    "reject-self-reference",
    () =>
      !validateSnapReferencePolicy(
        createReferenceFixture({
          selfReference: true,
        }),
      ).valid,
  );

  check(
    "reject-parent-relative-reference",
    () =>
      !validateSnapReferencePolicy(
        createReferenceFixture({
          parentRelative: true,
        }),
      ).valid,
  );

  check(
    "reject-reflected-reference",
    () =>
      !validateSnapReferencePolicy(
        createReferenceFixture({
          reflected: true,
        }),
      ).valid,
  );

  check(
    "reject-draft-reference",
    () =>
      !validateSnapReferencePolicy(
        createReferenceFixture({
          status: "draft",
        }),
      ).valid,
  );

  check("valid-workspace-metadata-contract", () => {
    const report = validateSnapWorkspaceCompatibility(createWorkspaceFixture());

    return (
      report.metadataCompatible &&
      !report.integrationVerified &&
      !report.snappingAuthorized
    );
  });

  check(
    "reject-unverified-local-frame",
    () =>
      !validateSnapWorkspaceCompatibility(
        createWorkspaceFixture({
          coordinateSpace: "local",
          localFrameVerified: false,
        }),
      ).valid,
  );

  check("reject-workspace-execution-capability", () => {
    const workspace = createWorkspaceFixture();

    workspace.capabilities.snappingExecution = true;

    return !validateSnapWorkspaceCompatibility(workspace).valid;
  });

  check(
    "reject-nonserializable-override",
    () =>
      !tryCreateSnapConfig({
        tolerances: {
          pixelTolerance: Infinity,
        },
      }).ok,
  );

  check("reject-circular-override", () => {
    const overrides = {};

    overrides.circular = overrides;

    return !tryCreateSnapConfig(overrides).ok;
  });

  check(
    "reject-prototype-pollution-override",
    () =>
      !tryCreateSnapConfig(
        JSON.parse('{"__proto__":{"executionEnabled":true}}'),
      ).ok,
  );

  check(
    "safe-config-value-access",
    () =>
      getSnapConfigValue("modes.grid.increment") ===
      CONFIG.snapping.grid.defaultIncrement,
  );

  check(
    "reject-prohibited-config-path",
    () => getSnapConfigValue("__proto__.constructor") === undefined,
  );

  check("immutable-config-section-access", () =>
    Object.isFrozen(getSnapConfigSection("tolerances")),
  );

  check(
    "configuration-reset-is-pure",
    () => resetSnapConfig() === SNAP_DEFAULT_CONFIG,
  );

  check(
    "snapping-execution-disabled",
    () => !isSnapExecutionEnabled() && executeSnapping().ok === false,
  );

  check(
    "candidate-application-disabled",
    () => applySnapCandidate().ok === false,
  );

  check("all-restricted-capabilities-disabled", () =>
    Object.values(getSnapRestrictedCapabilities()).every(
      (enabled) => enabled === false,
    ),
  );

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: SNAP_CONFIG_VERSION,
    phase: SNAP_CONFIG_PHASE,

    passed: failed === 0,

    checks,

    summary: {
      total: checks.length,
      passed,
      failed,

      percentage:
        checks.length === 0
          ? 0
          : Number(((passed / checks.length) * 100).toFixed(2)),
    },

    executionEnabled: false,
    integrationVerified: false,
    technicalAcceptanceComplete: false,
  });
}

/* =========================================================
 * 39. Consolidated diagnostics
 * ======================================================= */

export function createSnapConfigDiagnostics({
  configuration = SNAP_DEFAULT_CONFIG,
  includeSelfChecks = false,
} = {}) {
  const validation = validateSnapConfig(configuration);

  const compatibility = inspectSnapConfigCompatibility();

  const selfChecks = includeSelfChecks ? runSnapConfigSelfChecks() : null;

  return deepFreeze({
    version: SNAP_CONFIG_VERSION,
    phase: SNAP_CONFIG_PHASE,

    implementationStatus: "foundation",
    mode: SNAP_CONFIG_MODE.CONFIGURATION_ONLY,

    configurationValid: validation.valid,

    validation,
    compatibility,
    selfChecks,

    coordinateSystem: {
      handedness: "right",
      upAxis: "Y",
      lengthUnit: "mm",
      angleUnit: "rad",

      supportedPlanes: [...SNAP_SUPPORTED_PLANES],

      supportedCoordinateSpaces: [...SNAP_SUPPORTED_COORDINATE_SPACES],
    },

    plannedModes: [...SNAP_SUPPORTED_MODES],

    requestedModes: validation.valid
      ? [...getRequestedSnapModes(configuration)]
      : [],

    enabledModes: [],

    resourceLimits: SNAP_RESOURCE_LIMITS,

    restrictedCapabilities: SNAP_DISABLED_CAPABILITIES,

    executionEnabled: false,
    candidateGenerationEnabled: false,
    candidateRankingEnabled: false,
    candidateApplicationEnabled: false,

    constraintSolverEnabled: false,
    workspaceIntegrationEnabled: false,

    technicalAcceptance: {
      phase4: "pending",
      phase5_1: "pending",
      phase5_2: "pending",
      phase5_3: "pending",
      phase5_4: "pending",
      phase5_5: "pending",

      phase3DeferredSteps: 5,
    },

    runtimeIntegrationVerified: false,
  });
}

export function serializeSnapConfigDiagnostics(report) {
  requireValid(
    createValidationReport(inspectSerializable(report, "diagnostics")),
    "Invalid snapping diagnostic report.",
  );

  return JSON.stringify(report, null, 2);
}

export function printSnapConfigReport(options = {}) {
  const report = createSnapConfigDiagnostics(options);

  console.group(`JewelCAD Snapping Configuration — ${SNAP_CONFIG_PHASE}`);

  console.table(report.compatibility.checks);

  console.table([report.compatibility.summary]);

  if (report.selfChecks) {
    console.table(report.selfChecks.checks);

    console.table([report.selfChecks.summary]);
  }

  console.info("Configuration valid:", report.configurationValid);

  console.info("Snapping execution enabled:", report.executionEnabled);

  console.info(
    "Runtime integration verified:",
    report.runtimeIntegrationVerified,
  );

  console.groupEnd();

  return report;
}

/* =========================================================
 * 40. Read-only snapping configuration service
 * ======================================================= */

const snapConfigService = Object.freeze({
  version: SNAP_CONFIG_VERSION,
  phase: SNAP_CONFIG_PHASE,

  contractVersion: SNAP_CONFIG_CONTRACT_VERSION,

  defaults: SNAP_DEFAULT_CONFIG,

  supportedModes: SNAP_SUPPORTED_MODES,
  supportedPlanes: SNAP_SUPPORTED_PLANES,

  supportedCoordinateSpaces: SNAP_SUPPORTED_COORDINATE_SPACES,

  limits: SNAP_RESOURCE_LIMITS,

  getConfig: getSnapConfig,
  createConfig: createSnapConfig,
  tryCreateConfig: tryCreateSnapConfig,
  validateConfig: validateSnapConfig,
  resetConfig: resetSnapConfig,

  getSection: getSnapConfigSection,
  getValue: getSnapConfigValue,

  getModeConfig: getSnapModeConfig,

  getPlannedModes: getPlannedSnapModes,
  getRequestedModes: getRequestedSnapModes,
  getEnabledModes: getEnabledSnapModes,

  isKnownMode: isKnownSnapMode,
  isModeRequested: isSnapModeRequested,
  isModeEnabled: isSnapModeEnabled,

  getPriorityOrder: getSnapPriorityOrder,
  getModePriority: getSnapModePriority,
  getPriorityPolicy: getSnapPriorityPolicy,

  validatePixelTolerance: validateSnapPixelTolerance,

  validateWorldTolerance: validateSnapWorldTolerance,

  validateGridIncrement: validateSnapGridIncrement,

  validateAngleIncrement: validateSnapAngleIncrement,

  validateConstructionPlane: validateSnapConstructionPlane,

  validateResourceBudget: validateSnapResourceBudget,

  validateReferencePolicy: validateSnapReferencePolicy,

  validateWorkspaceCompatibility: validateSnapWorkspaceCompatibility,

  getRestrictedCapabilities: getSnapRestrictedCapabilities,

  isExecutionEnabled: isSnapExecutionEnabled,

  isCapabilityEnabled: isSnapCapabilityEnabled,

  execute: executeSnapping,
  applyCandidate: applySnapCandidate,

  inspectCompatibility: inspectSnapConfigCompatibility,

  createDiagnostics: createSnapConfigDiagnostics,

  runSelfChecks: runSnapConfigSelfChecks,

  printReport: printSnapConfigReport,
});

export default snapConfigService;

/**
 * JewelCAD Studio
 * Phase 6 — CAD Kernel & Feature Graph
 * Step 6.1.1 — CAD Kernel Configuration
 *
 * Development mode: Contract only
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * No kernel initialization.
 * No WASM loading.
 * No worker execution.
 * No geometry generation.
 * No workspace mutation.
 * No project persistence.
 */

/* -------------------------------------------------------------------------- */
/* 01. Configuration metadata                                                 */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_CONFIG_VERSION = "1.0.0";

export const CAD_KERNEL_CONFIG_PHASE = "6.1.1";

export const CAD_KERNEL_CONTRACT_VERSION = 1;

export const CAD_KERNEL_MODE = "contract-only";

export const CAD_KERNEL_EXECUTION_ENABLED = false;

export const CAD_KERNEL_METADATA = Object.freeze({
  application: "JewelCAD Studio",
  module: "CAD Kernel",
  version: CAD_KERNEL_CONFIG_VERSION,
  contractVersion: CAD_KERNEL_CONTRACT_VERSION,
  phase: "6",
  step: CAD_KERNEL_CONFIG_PHASE,
  mode: CAD_KERNEL_MODE,
  implementationStatus: "configuration-foundation",
  executionEnabled: false,
  runtimeVerified: false,
  technicalAcceptancePassed: false,
});

/* -------------------------------------------------------------------------- */
/* 02. Internal configuration utilities                                       */
/* -------------------------------------------------------------------------- */

const FORBIDDEN_KEYS = Object.freeze(["__proto__", "prototype", "constructor"]);

const MAXIMUM_CONFIG_DEPTH = 24;

const MAXIMUM_CONFIG_NODES = 20000;

const MAXIMUM_CONFIG_BYTES = 262144;

const MAXIMUM_CONFIG_ISSUES = 250;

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

function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 128 &&
    /^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(value) &&
    !FORBIDDEN_KEYS.includes(value)
  );
}

function deepFreeze(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  for (const child of Object.values(value)) {
    deepFreeze(child);
  }

  return Object.freeze(value);
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function getByteLength(value) {
  return new TextEncoder().encode(JSON.stringify(value)).length;
}

function createIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createValidationReport(issues = [], details = {}) {
  return deepFreeze({
    ...details,
    version: CAD_KERNEL_CONFIG_VERSION,
    contractVersion: CAD_KERNEL_CONTRACT_VERSION,
    valid: issues.length === 0,
    issueCount: issues.length,
    issues: [...issues],
    mode: CAD_KERNEL_MODE,
    executionEnabled: false,
    runtimeVerified: false,
    technicalAcceptancePassed: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 03. Coordinate conventions                                                 */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_COORDINATES = deepFreeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
  areaUnit: "mm2",
  volumeUnit: "mm3",
  defaultPlane: "XZ",

  origin: {
    x: 0,
    y: 0,
    z: 0,
  },

  upVector: {
    x: 0,
    y: 1,
    z: 0,
  },

  supportedPlanes: ["XY", "XZ", "YZ"],

  planes: {
    XY: {
      u: [1, 0, 0],
      v: [0, 1, 0],
      normal: [0, 0, 1],
    },

    XZ: {
      u: [1, 0, 0],
      v: [0, 0, -1],
      normal: [0, 1, 0],
    },

    YZ: {
      u: [0, 1, 0],
      v: [0, 0, 1],
      normal: [1, 0, 0],
    },
  },

  kernelCoordinateAdapterEnabled: false,
});

/* -------------------------------------------------------------------------- */
/* 04. Numeric configuration                                                  */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_NUMERIC_CONFIG = deepFreeze({
  minimumLength: 0.001,
  maximumLength: 100000,

  minimumRadius: 0.001,
  maximumRadius: 50000,

  minimumScale: 0.0001,
  maximumScale: 10000,

  maximumCoordinateMagnitude: 100000,

  minimumAngle: -Math.PI * 2,
  maximumAngle: Math.PI * 2,

  fullCircleAngle: Math.PI * 2,

  minimumThickness: 0.001,
  maximumThickness: 10000,

  displayLengthPrecision: 3,
  displayAnglePrecision: 2,
  internalCalculationPrecision: 12,

  allowNonFiniteValues: false,
  allowNegativeScale: false,
  allowZeroScale: false,
  allowDegenerateSolids: false,
});

/* -------------------------------------------------------------------------- */
/* 05. Geometry tolerance configuration                                       */
/* -------------------------------------------------------------------------- */

/**
 * Proposed numerical contract values.
 *
 * These values are not measured OpenCascade tolerances,
 * manufacturing tolerances or casting tolerances.
 */

export const CAD_KERNEL_TOLERANCES = deepFreeze({
  linear: 0.000001,
  angular: 0.000001,

  pointEquality: 0.000001,
  vectorEquality: 0.000001,

  intersection: 0.00001,
  topologyComparison: 0.00001,

  zeroLength: 0.000000001,

  minimumEdgeLength: 0.001,
  minimumFaceArea: 0.000001,
  minimumSolidVolume: 0.000000001,

  proposedBooleanFuzzyTolerance: 0.00001,
  proposedMaximumHealingTolerance: 0.001,

  exactKernelTolerance: null,
  manufacturingTolerance: null,
  castingTolerance: null,

  toleranceCalibrationVerified: false,
  automaticToleranceAdjustmentEnabled: false,
  automaticShapeHealingEnabled: false,
});

/* -------------------------------------------------------------------------- */
/* 06. Engine provider configuration                                          */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_ENGINE_CONFIG = deepFreeze({
  provider: "opencascade",
  plannedPackage: "opencascade.js",

  packageVersion: null,
  resolvedBuildVersion: null,
  supportedApiVersion: null,

  initializationMode: "disabled",
  initializationEnabled: false,
  automaticInitializationEnabled: false,

  singletonRequired: true,
  lazyInitializationRequired: true,
  explicitInitializationRequired: true,

  nativeHandleOwnershipRequired: true,
  explicitDisposalRequired: true,
  nativeHandleTrackingRequired: true,

  packageAvailabilityVerified: false,
  apiCompatibilityVerified: false,
  runtimeCompatibilityVerified: false,

  fallbackGeometryEnabled: false,
  silentFallbackEnabled: false,

  lifecycleStates: [
    "uninitialized",
    "initializing",
    "ready",
    "busy",
    "failed",
    "disposing",
    "disposed",
  ],

  currentLifecycleState: "uninitialized",
});

/* -------------------------------------------------------------------------- */
/* 07. WASM configuration                                                     */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_WASM_CONFIG = deepFreeze({
  enabled: false,
  loadingEnabled: false,
  preloadingEnabled: false,
  compilationEnabled: false,
  instantiationEnabled: false,

  moduleUrl: null,
  binaryUrl: null,
  assetBaseUrl: null,

  loadingStrategy: "explicit",

  initialMemoryBytes: 64 * 1024 * 1024,
  maximumMemoryBytes: 512 * 1024 * 1024,

  memoryGrowthAllowed: false,

  loadingTimeoutMs: 30000,
  initializationTimeoutMs: 30000,

  retryCount: 0,
  automaticRetryEnabled: false,

  threadsEnabled: false,
  simdEnabled: false,
  sharedMemoryEnabled: false,

  integrityVerificationRequired: true,
  expectedIntegrityHash: null,

  binaryAvailabilityVerified: false,
  browserCompatibilityVerified: false,
  memoryCompatibilityVerified: false,
  crossOriginIsolationVerified: false,
});

/* -------------------------------------------------------------------------- */
/* 08. Worker configuration                                                   */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_WORKER_CONFIG = deepFreeze({
  enabled: false,
  executionEnabled: false,
  creationEnabled: false,
  automaticStartupEnabled: false,

  workerType: "module",
  workerEntryUrl: null,

  minimumWorkers: 0,
  maximumWorkers: 1,

  maximumQueuedRequests: 32,
  maximumConcurrentRequests: 1,

  requestTimeoutMs: 30000,
  initializationTimeoutMs: 30000,
  disposalTimeoutMs: 5000,

  cancellationSupportedByContract: true,
  cancellationExecutionEnabled: false,

  transferablesSupportedByContract: true,
  transferableExecutionEnabled: false,

  sharedArrayBufferEnabled: false,

  requireRequestIdentifier: true,
  requireProtocolVersion: true,
  requireWorkspaceRevision: true,
  requireSerializableMetadata: true,
  rejectDuplicateRequestIdentifiers: true,
  rejectStaleResponses: true,

  automaticRestartEnabled: false,
  maximumRestartAttempts: 0,

  existingWorkerIntegrationVerified: false,
});

/* -------------------------------------------------------------------------- */
/* 09. Capability definitions                                                 */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_CAPABILITY = Object.freeze({
  CONFIGURATION: "configuration",
  CONTRACT_VALIDATION: "contractValidation",
  STATIC_DIAGNOSTICS: "staticDiagnostics",
  ISOLATED_SELF_CHECKS: "isolatedSelfChecks",

  KERNEL_INITIALIZATION: "kernelInitialization",
  WASM_LOADING: "wasmLoading",
  WORKER_CREATION: "workerCreation",
  WORKER_EXECUTION: "workerExecution",

  GEOMETRY_EXECUTION: "geometryExecution",
  EXACT_CAD_MODELING: "exactCadModeling",
  SOLID_PRIMITIVE_EXECUTION: "solidPrimitiveExecution",
  PROFILE_MODELING: "profileModeling",
  BOOLEAN_EXECUTION: "booleanExecution",
  SOLID_MODIFICATION: "solidModification",

  FEATURE_GRAPH_EXECUTION: "featureGraphExecution",
  FEATURE_REBUILDING: "featureRebuilding",
  PARAMETRIC_REGENERATION: "parametricRegeneration",

  TOPOLOGY_EXTRACTION: "topologyExtraction",
  TOPOLOGY_SELECTION: "topologySelection",
  TOPOLOGY_MUTATION: "topologyMutation",

  TESSELLATION_EXECUTION: "tessellationExecution",
  MESH_GENERATION: "meshGeneration",
  GEOMETRY_VISUALIZATION: "geometryVisualization",
  PREVIEW_GEOMETRY_EXECUTION: "previewGeometryExecution",

  SHAPE_HEALING: "shapeHealing",
  GEOMETRY_ANALYSIS: "geometryAnalysis",

  COMMAND_EXECUTION: "commandExecution",
  COMMAND_REGISTRATION: "commandRegistration",
  TRANSACTION_EXECUTION: "transactionExecution",
  TRANSACTION_COMMIT: "transactionCommit",
  TRANSACTION_ROLLBACK: "transactionRollback",
  PROPOSAL_APPLICATION: "proposalApplication",

  HISTORY_RECORDING: "historyRecording",
  UNDO_EXECUTION: "undoExecution",
  REDO_EXECUTION: "redoExecution",

  SNAPPING_EXECUTION: "snappingExecution",
  CONSTRAINT_SOLVING: "constraintSolving",

  WORKSPACE_MUTATION: "workspaceMutation",
  WORKSPACE_INTEGRATION: "workspaceIntegration",

  GEOMETRY_IMPORT: "geometryImport",
  GEOMETRY_EXPORT: "geometryExport",
  MANUFACTURING_VALIDATION: "manufacturingValidation",

  PROJECT_PERSISTENCE: "projectPersistence",
  PROJECT_INTEGRATION: "projectIntegration",
  BACKEND_INTEGRATION: "backendIntegration",
});

export const CAD_KERNEL_FEATURES = deepFreeze({
  configuration: true,
  contractValidation: true,
  staticDiagnostics: true,
  isolatedSelfChecks: true,

  kernelInitialization: false,
  wasmLoading: false,
  workerCreation: false,
  workerExecution: false,

  geometryExecution: false,
  exactCadModeling: false,
  solidPrimitiveExecution: false,
  profileModeling: false,
  booleanExecution: false,
  solidModification: false,

  featureGraphExecution: false,
  featureRebuilding: false,
  parametricRegeneration: false,

  topologyExtraction: false,
  topologySelection: false,
  topologyMutation: false,

  tessellationExecution: false,
  meshGeneration: false,
  geometryVisualization: false,
  previewGeometryExecution: false,

  shapeHealing: false,
  geometryAnalysis: false,

  commandExecution: false,
  commandRegistration: false,
  transactionExecution: false,
  transactionCommit: false,
  transactionRollback: false,
  proposalApplication: false,

  historyRecording: false,
  undoExecution: false,
  redoExecution: false,

  snappingExecution: false,
  constraintSolving: false,

  workspaceMutation: false,
  workspaceIntegration: false,

  geometryImport: false,
  geometryExport: false,
  manufacturingValidation: false,

  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
});

export const CAD_KERNEL_RESTRICTED_CAPABILITIES = Object.freeze(
  Object.keys(CAD_KERNEL_FEATURES).filter(
    (capability) => CAD_KERNEL_FEATURES[capability] === false,
  ),
);

/* -------------------------------------------------------------------------- */
/* 10. Solid primitive definitions                                            */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_SOLID_PRIMITIVE_CONFIG = deepFreeze({
  enabled: false,

  supportedTypes: ["box", "cylinder", "sphere", "cone", "torus"],

  maximumPrimitivesPerRequest: 1,

  definitions: {
    box: {
      planned: true,
      enabled: false,

      requiredParameters: ["width", "height", "depth"],

      defaults: {
        width: 10,
        height: 10,
        depth: 10,
      },
    },

    cylinder: {
      planned: true,
      enabled: false,

      requiredParameters: ["radius", "height"],

      defaults: {
        radius: 5,
        height: 10,
      },
    },

    sphere: {
      planned: true,
      enabled: false,

      requiredParameters: ["radius"],

      defaults: {
        radius: 5,
      },
    },

    cone: {
      planned: true,
      enabled: false,

      requiredParameters: ["bottomRadius", "topRadius", "height"],

      defaults: {
        bottomRadius: 5,
        topRadius: 0,
        height: 10,
      },
    },

    torus: {
      planned: true,
      enabled: false,

      requiredParameters: ["majorRadius", "minorRadius"],

      defaults: {
        majorRadius: 10,
        minorRadius: 2,
      },

      requireMajorRadiusGreaterThanMinorRadius: true,
    },
  },

  defaultAxis: "Y",

  requireFiniteParameters: true,
  requirePositiveDimensions: true,
  allowZeroConeEndRadius: true,
  allowDegenerateGeometry: false,
});

/* -------------------------------------------------------------------------- */
/* 11. Profile modelling configuration                                        */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_PROFILE_CONFIG = deepFreeze({
  enabled: false,

  supportedOperations: ["extrude", "revolve", "sweep", "loft"],

  requireValidProfile: true,
  requirePlanarProfileForSolidExtrusion: true,
  requireClosedProfileForSolid: true,

  rejectSelfIntersectingProfiles: true,
  rejectDegenerateProfiles: true,
  rejectMissingReferences: true,

  automaticProfileRepairEnabled: false,

  definitions: {
    extrude: {
      planned: true,
      enabled: false,

      defaultDistance: 5,

      minimumDistance: 0.001,
      maximumDistance: 100000,

      directionModes: ["profile-normal", "custom-vector"],

      defaultDirectionMode: "profile-normal",

      symmetricExtrusionPlanned: true,
      draftAnglePlanned: true,
    },

    revolve: {
      planned: true,
      enabled: false,

      defaultAngle: Math.PI * 2,

      minimumAngle: 0.000001,
      maximumAngle: Math.PI * 2,

      requireValidAxis: true,
      defaultAxis: "Y",

      partialRevolutionPlanned: true,
    },

    sweep: {
      planned: true,
      enabled: false,

      requireProfile: true,
      requirePath: true,
      requireValidPath: true,

      rejectZeroLengthPath: true,

      orientationModes: ["fixed", "frenet", "minimum-twist"],

      defaultOrientationMode: "minimum-twist",

      maximumPathSegments: 2048,
    },

    loft: {
      planned: true,
      enabled: false,

      minimumProfiles: 2,
      maximumProfiles: 64,

      requireOrderedProfiles: true,
      requireCompatibleProfiles: true,

      ruledSurfacePlanned: true,
      smoothLoftPlanned: true,
    },
  },
});

/* -------------------------------------------------------------------------- */
/* 12. Boolean operation configuration                                        */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_BOOLEAN_CONFIG = deepFreeze({
  enabled: false,

  supportedOperations: ["union", "subtract", "intersect"],

  definitions: {
    union: {
      planned: true,
      enabled: false,
      minimumOperands: 2,
      maximumOperands: 32,
    },

    subtract: {
      planned: true,
      enabled: false,
      minimumOperands: 2,
      maximumOperands: 32,
      requireExplicitTarget: true,
      preserveOperandOrder: true,
    },

    intersect: {
      planned: true,
      enabled: false,
      minimumOperands: 2,
      maximumOperands: 32,
    },
  },

  requireValidOperands: true,
  requireDistinctOperandIdentifiers: true,
  requireCompatibleCoordinateSystems: true,
  requireCurrentObjectRevisions: true,

  preserveSourceOperands: true,
  allowInPlaceMutation: false,

  automaticHealingEnabled: false,
  automaticRetryEnabled: false,
  automaticToleranceEscalationEnabled: false,

  validateResultRequired: true,

  emptyResultPolicy: "report-without-commit",

  fuzzyTolerance: 0.00001,

  maximumOperationTimeMs: 30000,
});

/* -------------------------------------------------------------------------- */
/* 13. Solid modification configuration                                       */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_MODIFICATION_CONFIG = deepFreeze({
  enabled: false,

  supportedOperations: ["fillet", "chamfer", "shell", "offset"],

  definitions: {
    fillet: {
      planned: true,
      enabled: false,
      defaultRadius: 0.5,
      minimumRadius: 0.001,
      maximumRadius: 10000,
      requireEdgeReferences: true,
    },

    chamfer: {
      planned: true,
      enabled: false,
      defaultDistance: 0.5,
      minimumDistance: 0.001,
      maximumDistance: 10000,
      requireEdgeReferences: true,
    },

    shell: {
      planned: true,
      enabled: false,
      defaultThickness: 0.8,
      minimumThickness: 0.001,
      maximumThickness: 10000,
      requireValidSolid: true,
    },

    offset: {
      planned: true,
      enabled: false,
      defaultDistance: 0.5,
      minimumAbsoluteDistance: 0.001,
      maximumAbsoluteDistance: 10000,
      requireValidShape: true,
    },
  },

  requireCurrentTopologyReferences: true,
  rejectStaleTopologyReferences: true,
  preserveSourceShape: true,

  automaticRepairEnabled: false,
  automaticTopologyRemappingEnabled: false,
});

/* -------------------------------------------------------------------------- */
/* 14. Parametric feature graph configuration                                 */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_FEATURE_GRAPH_CONFIG = deepFreeze({
  enabled: false,

  graphType: "directed-acyclic-graph",

  executionEnabled: false,
  rebuildingEnabled: false,
  regenerationEnabled: false,
  automaticRebuildEnabled: false,

  supportedFeatureTypes: [
    "sketch",
    "box",
    "cylinder",
    "sphere",
    "cone",
    "torus",
    "extrude",
    "revolve",
    "sweep",
    "loft",
    "union",
    "subtract",
    "intersect",
    "fillet",
    "chamfer",
    "shell",
    "offset",
  ],

  featureStatuses: [
    "defined",
    "pending",
    "dirty",
    "blocked",
    "failed",
    "suppressed",
    "ready",
  ],

  defaultFeatureStatus: "defined",

  maximumFeatures: 2000,
  maximumDependenciesPerFeature: 64,
  maximumDependencyEdges: 20000,
  maximumDependencyDepth: 128,
  maximumParametersPerFeature: 128,

  requireUniqueFeatureIdentifiers: true,
  requireUniqueDependencyIdentifiers: true,

  rejectCircularDependencies: true,
  rejectSelfDependencies: true,
  rejectMissingDependencies: true,
  rejectStaleFeatureRevisions: true,

  deterministicOrderingRequired: true,
  topologicalOrderingRequired: true,

  atomicRebuildRequired: true,
  preserveLastValidResult: true,

  partialCommitEnabled: false,
  featureSuppressionExecutionEnabled: false,
  featureReorderingExecutionEnabled: false,

  featurePersistenceEnabled: false,
});

/* -------------------------------------------------------------------------- */
/* 15. Topology configuration                                                 */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_TOPOLOGY_CONFIG = deepFreeze({
  enabled: false,
  extractionEnabled: false,
  selectionEnabled: false,
  mutationEnabled: false,

  supportedShapeTypes: [
    "compound",
    "compsolid",
    "solid",
    "shell",
    "face",
    "wire",
    "edge",
    "vertex",
  ],

  supportedReferenceTypes: ["shape", "solid", "face", "edge", "vertex"],

  referenceStrategy: "revision-scoped",

  maximumShapeReferences: 10000,
  maximumTopologyReferences: 100000,
  maximumReferencesPerFeature: 256,

  requireShapeIdentifier: true,
  requireShapeRevision: true,
  requireTopologyIdentifier: true,
  requireTopologyType: true,

  rejectStaleReferences: true,
  rejectUnknownReferences: true,
  rejectDuplicateReferences: true,

  stableTopologyNamingVerified: false,

  automaticReferenceRemappingEnabled: false,
  automaticTopologyRepairEnabled: false,

  nativeTopologyHandlesInStateAllowed: false,
  topologyPersistenceEnabled: false,
});

/* -------------------------------------------------------------------------- */
/* 16. Tessellation configuration                                             */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_TESSELLATION_CONFIG = deepFreeze({
  enabled: false,
  executionEnabled: false,
  meshGenerationEnabled: false,
  viewportIntegrationEnabled: false,

  defaultQuality: "medium",

  qualityPresets: {
    low: {
      linearDeflection: 0.2,
      angularDeflection: 0.5,
    },

    medium: {
      linearDeflection: 0.05,
      angularDeflection: 0.25,
    },

    high: {
      linearDeflection: 0.01,
      angularDeflection: 0.1,
    },

    ultra: {
      linearDeflection: 0.005,
      angularDeflection: 0.05,
    },
  },

  minimumLinearDeflection: 0.001,
  maximumLinearDeflection: 10,

  minimumAngularDeflection: 0.001,
  maximumAngularDeflection: Math.PI,

  relativeDeflection: false,
  parallelMeshingEnabled: false,

  maximumVerticesPerShape: 250000,
  maximumTrianglesPerShape: 500000,

  maximumTotalVertices: 1000000,
  maximumTotalTriangles: 2000000,

  maximumMeshBytes: 64 * 1024 * 1024,

  indexedGeometryRequired: true,
  finiteVertexCoordinatesRequired: true,
  validIndexRangeRequired: true,

  rejectDegenerateTriangles: true,
  rejectNonFiniteNormals: true,

  generateNormalsPlanned: true,
  generateUVsPlanned: false,

  automaticQualityAdjustmentEnabled: false,
  automaticRemeshingEnabled: false,

  meshPersistenceEnabled: false,
});

/* -------------------------------------------------------------------------- */
/* 17. Geometry analysis configuration                                        */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_ANALYSIS_CONFIG = deepFreeze({
  enabled: false,

  shapeValidityCheckEnabled: false,
  boundingBoxCalculationEnabled: false,
  volumeCalculationEnabled: false,
  surfaceAreaCalculationEnabled: false,
  centerOfMassCalculationEnabled: false,

  closedSolidValidationEnabled: false,
  manifoldValidationEnabled: false,
  selfIntersectionValidationEnabled: false,

  minimumThicknessAnalysisEnabled: false,
  manufacturingValidationEnabled: false,

  plannedAnalyses: [
    "shape-validity",
    "bounding-box",
    "surface-area",
    "volume",
    "center-of-mass",
    "closed-solid",
    "manifold",
    "self-intersection",
    "minimum-thickness",
  ],

  automaticShapeHealingEnabled: false,
  automaticCorrectionEnabled: false,

  requireExactGeometryForManufacturing: true,

  analysisResultsVerified: false,
});

/* -------------------------------------------------------------------------- */
/* 18. Resource budgets                                                       */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_RESOURCE_LIMITS = deepFreeze({
  maximumShapes: 1000,
  maximumSolids: 1000,

  maximumFeatures: 2000,
  maximumFeatureDependencies: 20000,

  maximumTopologyReferences: 100000,

  maximumOperandsPerOperation: 32,
  maximumOperationsPerRequest: 1,

  maximumQueuedRequests: 32,
  maximumConcurrentRequests: 1,

  maximumNativeHandles: 10000,

  maximumRequestBytes: 1024 * 1024,
  maximumResponseBytes: 64 * 1024 * 1024,

  maximumGeometryBufferBytes: 64 * 1024 * 1024,
  maximumTotalGeometryBytes: 256 * 1024 * 1024,

  maximumWasmMemoryBytes: 512 * 1024 * 1024,

  maximumOperationTimeMs: 30000,
  maximumInitializationTimeMs: 30000,
  maximumDisposalTimeMs: 5000,

  maximumDiagnosticEntries: 250,

  maximumConfigurationBytes: MAXIMUM_CONFIG_BYTES,
  maximumConfigurationDepth: MAXIMUM_CONFIG_DEPTH,
  maximumConfigurationNodes: MAXIMUM_CONFIG_NODES,

  runtimeEnforcementVerified: false,
});

/* -------------------------------------------------------------------------- */
/* 19. Native resource management configuration                               */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_MEMORY_CONFIG = deepFreeze({
  enabled: false,

  nativeHandleTrackingEnabled: false,
  automaticDisposalEnabled: false,

  explicitOwnershipRequired: true,
  explicitDisposalRequired: true,

  disposeTemporaryShapesRequired: true,
  disposeFailedResultsRequired: true,
  disposeCancelledResultsRequired: true,
  disposeStaleResultsRequired: true,

  doubleDisposalProtectionRequired: true,
  useAfterDisposalProtectionRequired: true,

  maximumNativeHandles: 10000,

  nativeHandlesInZustandAllowed: false,
  nativeHandlesInReduxAllowed: false,
  nativeHandlesInLocalStorageAllowed: false,

  threeJsInstancesInStateAllowed: false,
  geometryBuffersInStateAllowed: false,

  resourceLeakVerificationPassed: false,
});

/* -------------------------------------------------------------------------- */
/* 20. Request and operation contracts                                        */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_REQUEST_CONFIG = deepFreeze({
  enabled: false,

  protocolVersion: CAD_KERNEL_CONTRACT_VERSION,

  requestIdentifierRequired: true,
  operationIdentifierRequired: true,
  workspaceIdentifierRequired: true,
  workspaceRevisionRequired: true,
  objectRevisionRequired: true,

  requireSerializablePayload: true,
  requireSerializableMetadata: true,

  rejectUnknownOperations: true,
  rejectUnsupportedCapabilities: true,
  rejectDuplicateRequestIdentifiers: true,
  rejectConcurrentExecution: true,
  rejectStaleRequests: true,
  rejectStaleResponses: true,

  atomicOperationRequired: true,
  partialResultCommitEnabled: false,

  maximumOperationsPerRequest: 1,
  maximumPayloadBytes: 1024 * 1024,
  maximumPayloadDepth: 24,

  timeoutMs: 30000,

  cancellationExecutionEnabled: false,
  retryExecutionEnabled: false,

  statuses: [
    "defined",
    "validated",
    "blocked",
    "queued",
    "executing",
    "completed",
    "failed",
    "cancelled",
    "disposed",
  ],

  defaultStatus: "defined",

  existingKernelProtocolCompatibilityVerified: false,
});

/* -------------------------------------------------------------------------- */
/* 21. Geometry exchange configuration                                        */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_EXCHANGE_CONFIG = deepFreeze({
  importEnabled: false,
  exportEnabled: false,

  plannedImportFormats: ["step", "iges", "brep", "stl"],

  plannedExportFormats: ["step", "iges", "brep", "stl", "obj", "glb"],

  defaultLengthUnit: "mm",

  requireExplicitUnitConversion: true,
  requireGeometryValidation: true,

  maximumImportBytes: 64 * 1024 * 1024,
  maximumExportBytes: 64 * 1024 * 1024,

  automaticImportEnabled: false,
  automaticExportEnabled: false,

  roundTripVerificationPassed: false,
  manufacturingExportVerified: false,
});

/* -------------------------------------------------------------------------- */
/* 22. Previous phase acceptance gates                                         */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_ACCEPTANCE_GATES = deepFreeze({
  phase3DeferredStepCount: 5,
  phase3DeferredStepIdentifiersVerified: false,

  phase4SourceDeliveryReported: true,
  phase4TechnicalAcceptancePassed: false,

  phase4ExactCadFeasibilityVerified: false,
  phase4CylinderRoundTripVerified: false,
  phase4RingRoundTripVerified: false,
  phase4PerformanceBenchmarkVerified: false,

  phase5SourceDeliveryReported: true,
  phase5TechnicalAcceptancePassed: false,

  phase5WorkspaceIntegrationVerified: false,
  phase5CommandContractCompatibilityVerified: false,
  phase5ProductionBuildVerified: false,
  phase5BrowserRuntimeVerified: false,

  blockedStep: "5.7.4",
  blockedStepStatus: "blocked",

  blockedFilePath: "web/src/features/cad/pages/WorkspacePage.jsx",

  phase6ContractDevelopmentAuthorized: true,
  phase6RuntimeDevelopmentAuthorized: false,

  phase6TechnicalAcceptancePassed: false,

  actualKernelExecutionAuthorized: false,
  geometryExecutionAuthorized: false,
  manufacturingExecutionAuthorized: false,

  automaticGatePromotionEnabled: false,
});

/* -------------------------------------------------------------------------- */
/* 23. Configuration policy                                                   */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_CONFIG_POLICY = deepFreeze({
  allowUnknownConfigurationKeys: false,
  allowNonSerializableConfiguration: false,

  allowExecutionFlagOverrides: false,
  allowCoordinateConventionOverrides: false,
  allowAcceptanceGateOverrides: false,
  allowResourceLimitEscalation: false,

  allowRuntimeProviderOverrides: false,
  allowRuntimeUrlOverrides: false,

  allowAutomaticKernelInitialization: false,
  allowAutomaticWorkerCreation: false,

  configurationPersistenceEnabled: false,

  requireImmutableConfiguration: true,
  requireExplicitValidation: true,

  maximumConfigurationDepth: MAXIMUM_CONFIG_DEPTH,
  maximumConfigurationNodes: MAXIMUM_CONFIG_NODES,
  maximumConfigurationBytes: MAXIMUM_CONFIG_BYTES,
  maximumValidationIssues: MAXIMUM_CONFIG_ISSUES,
});

/* -------------------------------------------------------------------------- */
/* 24. Centralized default configuration                                      */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_DEFAULT_CONFIG = deepFreeze({
  metadata: CAD_KERNEL_METADATA,

  coordinates: CAD_KERNEL_COORDINATES,
  numeric: CAD_KERNEL_NUMERIC_CONFIG,
  tolerances: CAD_KERNEL_TOLERANCES,

  engine: CAD_KERNEL_ENGINE_CONFIG,
  wasm: CAD_KERNEL_WASM_CONFIG,
  worker: CAD_KERNEL_WORKER_CONFIG,

  features: CAD_KERNEL_FEATURES,

  primitives: CAD_KERNEL_SOLID_PRIMITIVE_CONFIG,
  profiles: CAD_KERNEL_PROFILE_CONFIG,
  booleans: CAD_KERNEL_BOOLEAN_CONFIG,
  modifications: CAD_KERNEL_MODIFICATION_CONFIG,

  featureGraph: CAD_KERNEL_FEATURE_GRAPH_CONFIG,
  topology: CAD_KERNEL_TOPOLOGY_CONFIG,

  tessellation: CAD_KERNEL_TESSELLATION_CONFIG,
  analysis: CAD_KERNEL_ANALYSIS_CONFIG,

  resources: CAD_KERNEL_RESOURCE_LIMITS,
  memory: CAD_KERNEL_MEMORY_CONFIG,

  requests: CAD_KERNEL_REQUEST_CONFIG,
  exchange: CAD_KERNEL_EXCHANGE_CONFIG,

  acceptance: CAD_KERNEL_ACCEPTANCE_GATES,
  policy: CAD_KERNEL_CONFIG_POLICY,
});

/* -------------------------------------------------------------------------- */
/* 25. Configuration serialization validation                                 */
/* -------------------------------------------------------------------------- */

export function validateCadKernelConfigData(value) {
  const issues = [];
  const ancestors = new Set();

  let visitedNodes = 0;
  let complete = true;

  function addIssue(code, path, message) {
    if (issues.length >= MAXIMUM_CONFIG_ISSUES) {
      complete = false;
      return;
    }

    issues.push(createIssue(code, path, message));
  }

  function visit(current, path, depth) {
    if (!complete) {
      return;
    }

    visitedNodes += 1;

    if (visitedNodes > MAXIMUM_CONFIG_NODES) {
      addIssue(
        "NODE_BUDGET_EXCEEDED",
        path,
        "Configuration node budget exceeded.",
      );

      complete = false;
      return;
    }

    if (depth > MAXIMUM_CONFIG_DEPTH) {
      addIssue(
        "DEPTH_BUDGET_EXCEEDED",
        path,
        "Configuration depth budget exceeded.",
      );

      return;
    }

    if (current === null) {
      return;
    }

    if (typeof current === "string") {
      if (current.length > MAXIMUM_CONFIG_BYTES) {
        addIssue(
          "STRING_BUDGET_EXCEEDED",
          path,
          "Configuration string is too large.",
        );
      }

      return;
    }

    if (typeof current === "boolean") {
      return;
    }

    if (typeof current === "number") {
      if (!Number.isFinite(current)) {
        addIssue(
          "NON_FINITE_NUMBER",
          path,
          "Only finite numbers are permitted.",
        );
      }

      return;
    }

    if (typeof current !== "object") {
      addIssue(
        "NON_SERIALIZABLE_VALUE",
        path,
        "Unsupported configuration value.",
      );

      return;
    }

    if (ancestors.has(current)) {
      addIssue(
        "CIRCULAR_REFERENCE",
        path,
        "Circular configuration references are prohibited.",
      );

      return;
    }

    if (!Array.isArray(current) && !isPlainObject(current)) {
      addIssue(
        "NON_PLAIN_OBJECT",
        path,
        "Only plain objects and arrays are permitted.",
      );

      return;
    }

    ancestors.add(current);

    if (Array.isArray(current)) {
      if (current.length > MAXIMUM_CONFIG_NODES) {
        addIssue(
          "ARRAY_BUDGET_EXCEEDED",
          path,
          "Configuration array is too large.",
        );

        complete = false;
        ancestors.delete(current);
        return;
      }

      const keys = Reflect.ownKeys(current);

      if (keys.length !== current.length + 1) {
        addIssue(
          "INVALID_ARRAY_PROPERTIES",
          path,
          "Sparse arrays and extra array properties are prohibited.",
        );
      }

      for (let index = 0; index < current.length; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(
          current,
          String(index),
        );

        if (
          !descriptor ||
          !Object.hasOwn(descriptor, "value") ||
          !descriptor.enumerable
        ) {
          addIssue(
            "INVALID_ARRAY_ELEMENT",
            `${path}[${index}]`,
            "Sparse arrays and accessor elements are prohibited.",
          );

          continue;
        }

        visit(descriptor.value, `${path}[${index}]`, depth + 1);

        if (!complete) {
          break;
        }
      }
    } else {
      const keys = Reflect.ownKeys(current);

      if (keys.length > MAXIMUM_CONFIG_NODES) {
        addIssue(
          "PROPERTY_BUDGET_EXCEEDED",
          path,
          "Configuration property budget exceeded.",
        );

        complete = false;
      } else {
        for (const key of keys) {
          if (typeof key !== "string" || FORBIDDEN_KEYS.includes(key)) {
            addIssue(
              "FORBIDDEN_PROPERTY",
              path,
              "Unsupported configuration property.",
            );

            continue;
          }

          const descriptor = Object.getOwnPropertyDescriptor(current, key);

          if (
            !descriptor ||
            !Object.hasOwn(descriptor, "value") ||
            !descriptor.enumerable
          ) {
            addIssue(
              "INVALID_PROPERTY_DESCRIPTOR",
              `${path}.${key}`,
              "Accessor and hidden properties are prohibited.",
            );

            continue;
          }

          visit(descriptor.value, `${path}.${key}`, depth + 1);

          if (!complete) {
            break;
          }
        }
      }
    }

    ancestors.delete(current);
  }

  let byteLength = null;

  try {
    visit(value, "config", 0);

    if (issues.length === 0 && complete) {
      byteLength = getByteLength(value);

      if (byteLength > MAXIMUM_CONFIG_BYTES) {
        addIssue(
          "BYTE_BUDGET_EXCEEDED",
          "config",
          "Configuration byte budget exceeded.",
        );
      }
    }
  } catch {
    addIssue(
      "CONFIG_INSPECTION_FAILED",
      "config",
      "Configuration could not be safely inspected.",
    );

    complete = false;
  }

  return createValidationReport(issues, {
    complete,
    visitedNodes,
    byteLength,
    maximumBytes: MAXIMUM_CONFIG_BYTES,
  });
}

/* -------------------------------------------------------------------------- */
/* 26. Configuration override policy                                          */
/* -------------------------------------------------------------------------- */

/**
 * Only explicitly approved numeric tuning paths may
 * be overridden during contract-only development.
 *
 * All execution flags, runtime URLs, coordinate conventions,
 * provider settings and acceptance gates remain immutable.
 */

export const CAD_KERNEL_OVERRIDABLE_PATHS = Object.freeze([
  "numeric.displayLengthPrecision",
  "numeric.displayAnglePrecision",

  "tessellation.defaultQuality",

  "resources.maximumShapes",
  "resources.maximumSolids",
  "resources.maximumFeatures",
  "resources.maximumFeatureDependencies",
  "resources.maximumTopologyReferences",
  "resources.maximumOperandsPerOperation",
  "resources.maximumQueuedRequests",
  "resources.maximumNativeHandles",
  "resources.maximumOperationTimeMs",
  "resources.maximumDiagnosticEntries",
]);

const OVERRIDABLE_PATH_SET = new Set(CAD_KERNEL_OVERRIDABLE_PATHS);

function getOverrideValidationIssue(path, value, defaultValue) {
  if (!OVERRIDABLE_PATH_SET.has(path)) {
    return createIssue(
      "PROTECTED_CONFIGURATION_PATH",
      path,
      "This configuration path cannot be overridden.",
    );
  }

  if (path === "tessellation.defaultQuality") {
    if (
      typeof value !== "string" ||
      !Object.hasOwn(CAD_KERNEL_TESSELLATION_CONFIG.qualityPresets, value)
    ) {
      return createIssue(
        "INVALID_QUALITY_PRESET",
        path,
        "Unsupported tessellation quality preset.",
      );
    }

    return null;
  }

  if (path.startsWith("numeric.")) {
    if (!isNonNegativeInteger(value) || value > 6) {
      return createIssue(
        "INVALID_DISPLAY_PRECISION",
        path,
        "Display precision must be an integer from 0 to 6.",
      );
    }

    return null;
  }

  if (path.startsWith("resources.")) {
    if (!isPositiveInteger(value) || value > defaultValue) {
      return createIssue(
        "INVALID_RESOURCE_OVERRIDE",
        path,
        "Resource overrides may only reduce the default limit.",
      );
    }

    return null;
  }

  return createIssue(
    "UNSUPPORTED_OVERRIDE",
    path,
    "Unsupported configuration override.",
  );
}

/* -------------------------------------------------------------------------- */
/* 27. Configuration structure validation                                     */
/* -------------------------------------------------------------------------- */

function validateConfigurationStructure(configuration) {
  const issues = [];

  function addIssue(code, path, message) {
    if (issues.length < MAXIMUM_CONFIG_ISSUES) {
      issues.push(createIssue(code, path, message));
    }
  }

  function compare(actual, expected, path) {
    if (issues.length >= MAXIMUM_CONFIG_ISSUES) {
      return;
    }

    if (OVERRIDABLE_PATH_SET.has(path)) {
      const issue = getOverrideValidationIssue(path, actual, expected);

      if (issue) {
        issues.push(issue);
      }

      return;
    }

    if (Array.isArray(expected)) {
      if (!Array.isArray(actual) || actual.length !== expected.length) {
        addIssue(
          "INVALID_ARRAY_CONTRACT",
          path,
          "Configuration array differs from its contract.",
        );

        return;
      }

      for (let index = 0; index < expected.length; index += 1) {
        compare(actual[index], expected[index], `${path}[${index}]`);
      }

      return;
    }

    if (isPlainObject(expected)) {
      if (!isPlainObject(actual)) {
        addIssue(
          "INVALID_OBJECT_CONTRACT",
          path,
          "Expected a configuration object.",
        );

        return;
      }

      for (const key of Object.keys(actual)) {
        if (!Object.hasOwn(expected, key)) {
          addIssue(
            "UNKNOWN_CONFIGURATION_KEY",
            path ? `${path}.${key}` : key,
            "Unknown configuration property.",
          );
        }
      }

      for (const key of Object.keys(expected)) {
        const childPath = path ? `${path}.${key}` : key;

        if (!Object.hasOwn(actual, key)) {
          addIssue(
            "MISSING_CONFIGURATION_KEY",
            childPath,
            "Required configuration property is missing.",
          );

          continue;
        }

        compare(actual[key], expected[key], childPath);
      }

      return;
    }

    if (!Object.is(actual, expected)) {
      addIssue(
        "PROTECTED_CONFIGURATION_VALUE",
        path,
        "Protected configuration value differs from its contract.",
      );
    }
  }

  compare(configuration, CAD_KERNEL_DEFAULT_CONFIG, "");

  return issues;
}

/* -------------------------------------------------------------------------- */
/* 28. Numeric and tolerance validation                                       */
/* -------------------------------------------------------------------------- */

export function validateCadKernelNumericConfig(
  numeric = CAD_KERNEL_NUMERIC_CONFIG,
) {
  const issues = [];

  if (!isPlainObject(numeric)) {
    return createValidationReport([
      createIssue(
        "INVALID_NUMERIC_CONFIG",
        "numeric",
        "Numeric configuration must be a plain object.",
      ),
    ]);
  }

  const ranges = [
    ["minimumLength", "maximumLength"],
    ["minimumRadius", "maximumRadius"],
    ["minimumScale", "maximumScale"],
    ["minimumThickness", "maximumThickness"],
  ];

  for (const [minimumKey, maximumKey] of ranges) {
    const minimum = numeric[minimumKey];
    const maximum = numeric[maximumKey];

    if (
      !isPositiveNumber(minimum) ||
      !isPositiveNumber(maximum) ||
      minimum > maximum
    ) {
      issues.push(
        createIssue(
          "INVALID_NUMERIC_RANGE",
          `numeric.${minimumKey}`,
          `Invalid range between ${minimumKey} and ${maximumKey}.`,
        ),
      );
    }
  }

  if (
    !isFiniteNumber(numeric.minimumAngle) ||
    !isFiniteNumber(numeric.maximumAngle) ||
    numeric.minimumAngle >= numeric.maximumAngle
  ) {
    issues.push(
      createIssue("INVALID_ANGLE_RANGE", "numeric", "Invalid angular range."),
    );
  }

  if (!isPositiveNumber(numeric.maximumCoordinateMagnitude)) {
    issues.push(
      createIssue(
        "INVALID_COORDINATE_LIMIT",
        "numeric.maximumCoordinateMagnitude",
        "Coordinate limit must be positive.",
      ),
    );
  }

  return createValidationReport(issues);
}

export function validateCadKernelTolerances(
  tolerances = CAD_KERNEL_TOLERANCES,
) {
  const issues = [];

  if (!isPlainObject(tolerances)) {
    return createValidationReport([
      createIssue(
        "INVALID_TOLERANCE_CONFIG",
        "tolerances",
        "Tolerance configuration must be a plain object.",
      ),
    ]);
  }

  const positiveFields = [
    "linear",
    "angular",
    "pointEquality",
    "vectorEquality",
    "intersection",
    "topologyComparison",
    "zeroLength",
    "minimumEdgeLength",
    "minimumFaceArea",
    "minimumSolidVolume",
    "proposedBooleanFuzzyTolerance",
    "proposedMaximumHealingTolerance",
  ];

  for (const field of positiveFields) {
    if (!isPositiveNumber(tolerances[field])) {
      issues.push(
        createIssue(
          "INVALID_TOLERANCE",
          `tolerances.${field}`,
          "Tolerance must be a positive finite number.",
        ),
      );
    }
  }

  if (tolerances.zeroLength >= tolerances.linear) {
    issues.push(
      createIssue(
        "INVALID_TOLERANCE_ORDER",
        "tolerances.zeroLength",
        "Zero-length tolerance must be smaller than linear tolerance.",
      ),
    );
  }

  if (
    tolerances.proposedBooleanFuzzyTolerance >
    tolerances.proposedMaximumHealingTolerance
  ) {
    issues.push(
      createIssue(
        "INVALID_HEALING_TOLERANCE",
        "tolerances.proposedBooleanFuzzyTolerance",
        "Boolean tolerance exceeds the proposed healing limit.",
      ),
    );
  }

  for (const field of [
    "exactKernelTolerance",
    "manufacturingTolerance",
    "castingTolerance",
  ]) {
    if (tolerances[field] !== null) {
      issues.push(
        createIssue(
          "UNVERIFIED_TOLERANCE",
          `tolerances.${field}`,
          "Unverified exact or manufacturing tolerance must remain null.",
        ),
      );
    }
  }

  return createValidationReport(issues);
}

/* -------------------------------------------------------------------------- */
/* 29. Coordinate validation                                                  */
/* -------------------------------------------------------------------------- */

function dot(left, right) {
  return left[0] * right[0] + left[1] * right[1] + left[2] * right[2];
}

function cross(left, right) {
  return [
    left[1] * right[2] - left[2] * right[1],
    left[2] * right[0] - left[0] * right[2],
    left[0] * right[1] - left[1] * right[0],
  ];
}

function isVector3Array(value) {
  return (
    Array.isArray(value) && value.length === 3 && value.every(isFiniteNumber)
  );
}

export function validateCadKernelCoordinates(
  coordinates = CAD_KERNEL_COORDINATES,
) {
  const issues = [];

  if (!isPlainObject(coordinates)) {
    return createValidationReport([
      createIssue(
        "INVALID_COORDINATES",
        "coordinates",
        "Coordinate configuration must be a plain object.",
      ),
    ]);
  }

  const required = {
    handedness: "right",
    upAxis: "Y",
    lengthUnit: "mm",
    angleUnit: "rad",
    defaultPlane: "XZ",
  };

  for (const [key, expected] of Object.entries(required)) {
    if (coordinates[key] !== expected) {
      issues.push(
        createIssue(
          "COORDINATE_CONVENTION_MISMATCH",
          `coordinates.${key}`,
          `Expected ${expected}.`,
        ),
      );
    }
  }

  for (const planeId of ["XY", "XZ", "YZ"]) {
    const plane = coordinates.planes?.[planeId];

    if (
      !plane ||
      !isVector3Array(plane.u) ||
      !isVector3Array(plane.v) ||
      !isVector3Array(plane.normal)
    ) {
      issues.push(
        createIssue(
          "INVALID_PLANE_BASIS",
          `coordinates.planes.${planeId}`,
          "Invalid construction plane basis.",
        ),
      );

      continue;
    }

    const calculatedNormal = cross(plane.u, plane.v);

    const orthonormal =
      Math.abs(dot(plane.u, plane.u) - 1) <= 1e-9 &&
      Math.abs(dot(plane.v, plane.v) - 1) <= 1e-9 &&
      Math.abs(dot(plane.normal, plane.normal) - 1) <= 1e-9 &&
      Math.abs(dot(plane.u, plane.v)) <= 1e-9 &&
      Math.abs(dot(plane.u, plane.normal)) <= 1e-9 &&
      Math.abs(dot(plane.v, plane.normal)) <= 1e-9;

    const rightHanded = calculatedNormal.every(
      (value, index) => Math.abs(value - plane.normal[index]) <= 1e-9,
    );

    const canonical =
      JSON.stringify(plane) ===
      JSON.stringify(CAD_KERNEL_COORDINATES.planes[planeId]);

    if (!orthonormal || !rightHanded || !canonical) {
      issues.push(
        createIssue(
          "INVALID_COORDINATE_BASIS",
          `coordinates.planes.${planeId}`,
          "Construction plane must preserve its canonical right-handed basis.",
        ),
      );
    }
  }

  return createValidationReport(issues);
}

/* -------------------------------------------------------------------------- */
/* 30. Capability restriction validation                                      */
/* -------------------------------------------------------------------------- */

export function validateCadKernelCapabilities(features = CAD_KERNEL_FEATURES) {
  const issues = [];

  if (!isPlainObject(features)) {
    return createValidationReport([
      createIssue(
        "INVALID_CAPABILITIES",
        "features",
        "Capability configuration must be a plain object.",
      ),
    ]);
  }

  for (const key of Object.keys(features)) {
    if (!Object.hasOwn(CAD_KERNEL_FEATURES, key)) {
      issues.push(
        createIssue(
          "UNKNOWN_CAPABILITY",
          `features.${key}`,
          "Unknown CAD kernel capability.",
        ),
      );
    }
  }

  for (const [key, expected] of Object.entries(CAD_KERNEL_FEATURES)) {
    if (features[key] !== expected) {
      issues.push(
        createIssue(
          expected === false
            ? "RESTRICTED_CAPABILITY_ENABLED"
            : "REQUIRED_CAPABILITY_DISABLED",
          `features.${key}`,
          `Capability must remain ${expected}.`,
        ),
      );
    }
  }

  return createValidationReport(issues, {
    capabilityCount: Object.keys(CAD_KERNEL_FEATURES).length,

    restrictedCapabilityCount: CAD_KERNEL_RESTRICTED_CAPABILITIES.length,
  });
}

/* -------------------------------------------------------------------------- */
/* 31. Resource configuration validation                                      */
/* -------------------------------------------------------------------------- */

export function validateCadKernelResourceLimits(
  resources = CAD_KERNEL_RESOURCE_LIMITS,
) {
  const issues = [];

  if (!isPlainObject(resources)) {
    return createValidationReport([
      createIssue(
        "INVALID_RESOURCE_CONFIG",
        "resources",
        "Resource limits must be a plain object.",
      ),
    ]);
  }

  for (const [key, defaultValue] of Object.entries(
    CAD_KERNEL_RESOURCE_LIMITS,
  )) {
    const value = resources[key];

    if (typeof defaultValue === "boolean") {
      if (value !== defaultValue) {
        issues.push(
          createIssue(
            "INVALID_RESOURCE_FLAG",
            `resources.${key}`,
            "Resource verification flag cannot be changed.",
          ),
        );
      }

      continue;
    }

    if (!isPositiveInteger(value) || value > defaultValue) {
      issues.push(
        createIssue(
          "INVALID_RESOURCE_LIMIT",
          `resources.${key}`,
          "Resource limit must be positive and cannot exceed its default.",
        ),
      );
    }
  }

  if (resources.maximumSolids > resources.maximumShapes) {
    issues.push(
      createIssue(
        "RESOURCE_RELATION_MISMATCH",
        "resources.maximumSolids",
        "Solid limit cannot exceed the shape limit.",
      ),
    );
  }

  if (resources.maximumConcurrentRequests > resources.maximumQueuedRequests) {
    issues.push(
      createIssue(
        "RESOURCE_RELATION_MISMATCH",
        "resources.maximumConcurrentRequests",
        "Concurrent request limit cannot exceed queue capacity.",
      ),
    );
  }

  if (
    resources.maximumGeometryBufferBytes > resources.maximumTotalGeometryBytes
  ) {
    issues.push(
      createIssue(
        "RESOURCE_RELATION_MISMATCH",
        "resources.maximumGeometryBufferBytes",
        "Single geometry buffer cannot exceed the total geometry budget.",
      ),
    );
  }

  return createValidationReport(issues);
}

/* -------------------------------------------------------------------------- */
/* 32. Tessellation configuration validation                                  */
/* -------------------------------------------------------------------------- */

export function validateCadKernelTessellationConfig(
  tessellation = CAD_KERNEL_TESSELLATION_CONFIG,
) {
  const issues = [];

  if (!isPlainObject(tessellation)) {
    return createValidationReport([
      createIssue(
        "INVALID_TESSELLATION_CONFIG",
        "tessellation",
        "Tessellation configuration must be a plain object.",
      ),
    ]);
  }

  const presets = tessellation.qualityPresets;

  if (!isPlainObject(presets)) {
    return createValidationReport([
      createIssue(
        "INVALID_QUALITY_PRESETS",
        "tessellation.qualityPresets",
        "Tessellation quality presets are required.",
      ),
    ]);
  }

  if (!Object.hasOwn(presets, tessellation.defaultQuality)) {
    issues.push(
      createIssue(
        "UNKNOWN_DEFAULT_QUALITY",
        "tessellation.defaultQuality",
        "Default quality preset is unavailable.",
      ),
    );
  }

  for (const quality of ["low", "medium", "high", "ultra"]) {
    const preset = presets[quality];

    if (
      !preset ||
      !isPositiveNumber(preset.linearDeflection) ||
      !isPositiveNumber(preset.angularDeflection) ||
      preset.linearDeflection < tessellation.minimumLinearDeflection ||
      preset.linearDeflection > tessellation.maximumLinearDeflection ||
      preset.angularDeflection < tessellation.minimumAngularDeflection ||
      preset.angularDeflection > tessellation.maximumAngularDeflection
    ) {
      issues.push(
        createIssue(
          "INVALID_TESSELLATION_PRESET",
          `tessellation.qualityPresets.${quality}`,
          "Tessellation preset exceeds configured deflection limits.",
        ),
      );
    }
  }

  if (
    tessellation.maximumVerticesPerShape > tessellation.maximumTotalVertices ||
    tessellation.maximumTrianglesPerShape > tessellation.maximumTotalTriangles
  ) {
    issues.push(
      createIssue(
        "INVALID_MESH_BUDGET",
        "tessellation",
        "Per-shape mesh limits cannot exceed total mesh limits.",
      ),
    );
  }

  if (
    tessellation.enabled !== false ||
    tessellation.executionEnabled !== false ||
    tessellation.meshGenerationEnabled !== false
  ) {
    issues.push(
      createIssue(
        "TESSELLATION_EXECUTION_PROHIBITED",
        "tessellation",
        "Tessellation execution must remain disabled.",
      ),
    );
  }

  return createValidationReport(issues);
}

/* -------------------------------------------------------------------------- */
/* 33. Central configuration validation                                       */
/* -------------------------------------------------------------------------- */

export function validateCadKernelConfig(
  configuration = CAD_KERNEL_DEFAULT_CONFIG,
) {
  const dataReport = validateCadKernelConfigData(configuration);

  if (!dataReport.valid || !dataReport.complete) {
    return dataReport;
  }

  const structureIssues = validateConfigurationStructure(configuration);

  if (structureIssues.length > 0) {
    return createValidationReport(structureIssues, {
      complete: structureIssues.length < MAXIMUM_CONFIG_ISSUES,
    });
  }

  const reports = [
    validateCadKernelCoordinates(configuration.coordinates),

    validateCadKernelNumericConfig(configuration.numeric),

    validateCadKernelTolerances(configuration.tolerances),

    validateCadKernelCapabilities(configuration.features),

    validateCadKernelResourceLimits(configuration.resources),

    validateCadKernelTessellationConfig(configuration.tessellation),
  ];

  const issues = reports.flatMap((report) => report.issues);

  if (
    configuration.wasm.initialMemoryBytes >
    configuration.wasm.maximumMemoryBytes
  ) {
    issues.push(
      createIssue(
        "INVALID_WASM_MEMORY_RANGE",
        "wasm",
        "Initial WASM memory cannot exceed maximum memory.",
      ),
    );
  }

  if (
    configuration.wasm.maximumMemoryBytes >
    configuration.resources.maximumWasmMemoryBytes
  ) {
    issues.push(
      createIssue(
        "WASM_MEMORY_BUDGET_EXCEEDED",
        "wasm.maximumMemoryBytes",
        "WASM memory exceeds the global resource budget.",
      ),
    );
  }

  if (
    configuration.worker.maximumConcurrentRequests >
    configuration.worker.maximumWorkers
  ) {
    issues.push(
      createIssue(
        "INVALID_WORKER_CONCURRENCY",
        "worker.maximumConcurrentRequests",
        "Worker concurrency exceeds worker capacity.",
      ),
    );
  }

  return createValidationReport(issues.slice(0, MAXIMUM_CONFIG_ISSUES), {
    complete: issues.length <= MAXIMUM_CONFIG_ISSUES,
    checkedSections: reports.length,
    configurationByteLength: dataReport.byteLength,
  });
}

/* -------------------------------------------------------------------------- */
/* 34. Configuration factory                                                  */
/* -------------------------------------------------------------------------- */

export class CadKernelConfigError extends Error {
  constructor(report) {
    super("Invalid CAD kernel configuration.");

    this.name = "CadKernelConfigError";
    this.report = report;
    this.issues = report.issues;
  }
}

function applyConfigurationOverrides(
  target,
  overrides,
  path = "",
  issues = [],
) {
  for (const [key, value] of Object.entries(overrides)) {
    if (issues.length >= MAXIMUM_CONFIG_ISSUES) {
      break;
    }

    const childPath = path ? `${path}.${key}` : key;

    if (FORBIDDEN_KEYS.includes(key) || !Object.hasOwn(target, key)) {
      issues.push(
        createIssue(
          "UNKNOWN_OVERRIDE_KEY",
          childPath,
          "Unknown configuration override.",
        ),
      );

      continue;
    }

    if (isPlainObject(value)) {
      if (!isPlainObject(target[key])) {
        issues.push(
          createIssue(
            "INVALID_OVERRIDE_STRUCTURE",
            childPath,
            "Invalid configuration override structure.",
          ),
        );

        continue;
      }

      applyConfigurationOverrides(target[key], value, childPath, issues);

      continue;
    }

    const issue = getOverrideValidationIssue(childPath, value, target[key]);

    if (issue) {
      issues.push(issue);
      continue;
    }

    target[key] = value;
  }

  return issues;
}

export function createCadKernelConfig(overrides = {}) {
  const dataReport = validateCadKernelConfigData(overrides);

  if (!dataReport.valid || !dataReport.complete) {
    throw new CadKernelConfigError(dataReport);
  }

  if (!isPlainObject(overrides)) {
    throw new CadKernelConfigError(
      createValidationReport([
        createIssue(
          "INVALID_OVERRIDES",
          "overrides",
          "Configuration overrides must be a plain object.",
        ),
      ]),
    );
  }

  const configuration = cloneData(CAD_KERNEL_DEFAULT_CONFIG);

  const issues = applyConfigurationOverrides(configuration, overrides);

  if (issues.length > 0) {
    throw new CadKernelConfigError(
      createValidationReport(issues, {
        complete: issues.length < MAXIMUM_CONFIG_ISSUES,
      }),
    );
  }

  const report = validateCadKernelConfig(configuration);

  if (!report.valid || !report.complete) {
    throw new CadKernelConfigError(report);
  }

  return deepFreeze(configuration);
}

export function tryCreateCadKernelConfig(overrides = {}) {
  try {
    return deepFreeze({
      ok: true,
      value: createCadKernelConfig(overrides),
      issues: [],
      executionEnabled: false,
    });
  } catch (error) {
    const issues =
      error instanceof CadKernelConfigError
        ? error.issues
        : [
            createIssue(
              "CONFIG_CREATION_FAILED",
              "overrides",
              "CAD kernel configuration creation failed.",
            ),
          ];

    return deepFreeze({
      ok: false,
      value: null,
      issues,
      executionEnabled: false,
    });
  }
}

/* -------------------------------------------------------------------------- */
/* 35. Configuration accessors                                                */
/* -------------------------------------------------------------------------- */

export function getCadKernelConfig() {
  return CAD_KERNEL_DEFAULT_CONFIG;
}

export function getCadKernelConfigSection(section) {
  if (
    !isIdentifier(section) ||
    !Object.hasOwn(CAD_KERNEL_DEFAULT_CONFIG, section)
  ) {
    return null;
  }

  return CAD_KERNEL_DEFAULT_CONFIG[section];
}

export function getCadKernelConfigValue(path) {
  if (typeof path !== "string" || path.length === 0 || path.length > 256) {
    return null;
  }

  const segments = path.split(".");

  if (
    segments.length > MAXIMUM_CONFIG_DEPTH ||
    segments.some(
      (segment) => !isIdentifier(segment) || FORBIDDEN_KEYS.includes(segment),
    )
  ) {
    return null;
  }

  let current = CAD_KERNEL_DEFAULT_CONFIG;

  for (const segment of segments) {
    if (
      current === null ||
      typeof current !== "object" ||
      !Object.hasOwn(current, segment)
    ) {
      return null;
    }

    current = current[segment];
  }

  return current;
}

/* -------------------------------------------------------------------------- */
/* 36. Capability accessors                                                   */
/* -------------------------------------------------------------------------- */

export function isCadKernelCapabilityKnown(capability) {
  return (
    typeof capability === "string" &&
    Object.hasOwn(CAD_KERNEL_FEATURES, capability)
  );
}

export function isCadKernelCapabilityEnabled(capability) {
  return (
    isCadKernelCapabilityKnown(capability) &&
    CAD_KERNEL_FEATURES[capability] === true
  );
}

export function isCadKernelCapabilityRestricted(capability) {
  return (
    isCadKernelCapabilityKnown(capability) &&
    CAD_KERNEL_FEATURES[capability] === false
  );
}

export function getEnabledCadKernelCapabilities() {
  return Object.freeze(
    Object.keys(CAD_KERNEL_FEATURES).filter(isCadKernelCapabilityEnabled),
  );
}

export function getRestrictedCadKernelCapabilities() {
  return CAD_KERNEL_RESTRICTED_CAPABILITIES;
}

export function isCadKernelExecutionEnabled() {
  return false;
}

export function isCadKernelInitializationEnabled() {
  return false;
}

export function isCadKernelRuntimeAuthorized() {
  return false;
}

export function isCadKernelTechnicallyAccepted() {
  return false;
}

/* -------------------------------------------------------------------------- */
/* 37. Primitive configuration accessors                                      */
/* -------------------------------------------------------------------------- */

export function getPlannedCadKernelPrimitives() {
  return CAD_KERNEL_SOLID_PRIMITIVE_CONFIG.supportedTypes;
}

export function getCadKernelPrimitiveConfig(type) {
  if (
    !isIdentifier(type) ||
    !Object.hasOwn(CAD_KERNEL_SOLID_PRIMITIVE_CONFIG.definitions, type)
  ) {
    return null;
  }

  return CAD_KERNEL_SOLID_PRIMITIVE_CONFIG.definitions[type];
}

export function isCadKernelPrimitivePlanned(type) {
  return getCadKernelPrimitiveConfig(type)?.planned === true;
}

export function isCadKernelPrimitiveEnabled() {
  return false;
}

/* -------------------------------------------------------------------------- */
/* 38. Modelling configuration accessors                                      */
/* -------------------------------------------------------------------------- */

export function getCadKernelProfileOperationConfig(type) {
  if (
    !isIdentifier(type) ||
    !Object.hasOwn(CAD_KERNEL_PROFILE_CONFIG.definitions, type)
  ) {
    return null;
  }

  return CAD_KERNEL_PROFILE_CONFIG.definitions[type];
}

export function getCadKernelBooleanOperationConfig(type) {
  if (
    !isIdentifier(type) ||
    !Object.hasOwn(CAD_KERNEL_BOOLEAN_CONFIG.definitions, type)
  ) {
    return null;
  }

  return CAD_KERNEL_BOOLEAN_CONFIG.definitions[type];
}

export function getCadKernelModificationConfig(type) {
  if (
    !isIdentifier(type) ||
    !Object.hasOwn(CAD_KERNEL_MODIFICATION_CONFIG.definitions, type)
  ) {
    return null;
  }

  return CAD_KERNEL_MODIFICATION_CONFIG.definitions[type];
}

export function getCadKernelTessellationPreset(
  quality = CAD_KERNEL_TESSELLATION_CONFIG.defaultQuality,
) {
  if (
    !isIdentifier(quality) ||
    !Object.hasOwn(CAD_KERNEL_TESSELLATION_CONFIG.qualityPresets, quality)
  ) {
    return null;
  }

  return CAD_KERNEL_TESSELLATION_CONFIG.qualityPresets[quality];
}

/* -------------------------------------------------------------------------- */
/* 39. Effective resource budget accessors                                    */
/* -------------------------------------------------------------------------- */

/**
 * A reduced global resource limit must also constrain
 * the corresponding subsystem limit.
 *
 * This returns a contract-level effective budget.
 * No runtime enforcement is performed.
 */

export function getCadKernelEffectiveResourceLimits(
  configuration = CAD_KERNEL_DEFAULT_CONFIG,
) {
  const validation = validateCadKernelConfig(configuration);

  if (!validation.valid || !validation.complete) {
    return null;
  }

  const {
    resources,
    featureGraph,
    topology,
    worker,
    memory,
    requests,
    booleans,
  } = configuration;

  return deepFreeze({
    maximumShapes: resources.maximumShapes,

    maximumSolids: Math.min(resources.maximumSolids, resources.maximumShapes),

    maximumFeatures: Math.min(
      resources.maximumFeatures,
      featureGraph.maximumFeatures,
    ),

    maximumFeatureDependencies: Math.min(
      resources.maximumFeatureDependencies,
      featureGraph.maximumDependencyEdges,
    ),

    maximumTopologyReferences: Math.min(
      resources.maximumTopologyReferences,
      topology.maximumTopologyReferences,
    ),

    maximumQueuedRequests: Math.min(
      resources.maximumQueuedRequests,
      worker.maximumQueuedRequests,
    ),

    maximumConcurrentRequests: Math.min(
      resources.maximumConcurrentRequests,
      worker.maximumConcurrentRequests,
      worker.maximumWorkers,
    ),

    maximumNativeHandles: Math.min(
      resources.maximumNativeHandles,
      memory.maximumNativeHandles,
    ),

    maximumOperandsPerOperation: Math.min(
      resources.maximumOperandsPerOperation,
      booleans.definitions.union.maximumOperands,
      booleans.definitions.subtract.maximumOperands,
      booleans.definitions.intersect.maximumOperands,
    ),

    maximumRequestBytes: Math.min(
      resources.maximumRequestBytes,
      requests.maximumPayloadBytes,
    ),

    maximumOperationTimeMs: Math.min(
      resources.maximumOperationTimeMs,
      requests.timeoutMs,
      worker.requestTimeoutMs,
      booleans.maximumOperationTimeMs,
    ),

    runtimeEnforcementVerified: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 40. Existing workspace compatibility inspection                            */
/* -------------------------------------------------------------------------- */

/**
 * This accepts an explicitly supplied read-only projection.
 *
 * It does not assume the existing Zustand store shape.
 * It does not import or access the workspace store.
 */

export function validateCadKernelWorkspaceCompatibility(workspace = null) {
  if (workspace === null) {
    return deepFreeze({
      valid: false,
      status: "unverified",
      checked: false,
      issues: [],
      reason: "WORKSPACE_PROJECTION_UNAVAILABLE",
      liveWorkspaceVerified: false,
      executionEnabled: false,
    });
  }

  const dataReport = validateCadKernelConfigData(workspace);

  if (!dataReport.valid || !isPlainObject(workspace)) {
    return deepFreeze({
      valid: false,
      status: "invalid",
      checked: false,
      issues: dataReport.valid
        ? [
            createIssue(
              "INVALID_WORKSPACE_PROJECTION",
              "workspace",
              "Workspace projection must be a plain object.",
            ),
          ]
        : dataReport.issues,
      liveWorkspaceVerified: false,
      executionEnabled: false,
    });
  }

  const issues = [];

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
          "WORKSPACE_COORDINATE_MISMATCH",
          `workspace.coordinates.${key}`,
          `Expected ${expected}.`,
        ),
      );
    }
  }

  const requiredDisabledCapabilities = [
    "exactCadModeling",
    "geometryWorkerExecution",
    "openCascadeExecution",
    "geometryExport",
    "manufacturingValidation",
    "projectPersistence",
    "projectIntegration",
    "backendIntegration",
  ];

  for (const capability of requiredDisabledCapabilities) {
    if (workspace.capabilities?.[capability] !== false) {
      issues.push(
        createIssue(
          "WORKSPACE_CAPABILITY_UNVERIFIED",
          `workspace.capabilities.${capability}`,
          "Workspace capability must be explicitly disabled.",
        ),
      );
    }
  }

  return deepFreeze({
    valid: issues.length === 0,

    status: issues.length === 0 ? "contract-compatible" : "incompatible",

    checked: true,
    issues,

    projectionOnly: true,
    liveWorkspaceVerified: false,
    sourceCompatibilityVerified: false,

    workspaceMutated: false,
    executionEnabled: false,
    technicalAcceptancePassed: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 41. Existing kernel compatibility inspection                               */
/* -------------------------------------------------------------------------- */

export function inspectExistingCadKernelIntegration() {
  return deepFreeze({
    status: "unverified",

    existingKernelProtocolInspected: false,
    existingKernelClientInspected: false,
    existingGeometryWorkerInspected: false,

    existingOpenCascadePackageVerified: false,
    existingWasmAssetsVerified: false,

    existingProtocolCompatibilityVerified: false,
    existingWorkerCompatibilityVerified: false,

    duplicateImplementationRisk: true,

    requiredSourceInspection: [
      "kernelProtocol.js",
      "kernelClient.js",
      "geometry.worker.js",
      "workspaceStore.js",
      "basicToolsConfig.js",
      "basicToolsAcceptance.js",
    ],

    runtimeIntegrationReady: false,
    runtimeExecutionAuthorized: false,

    sourceFilesModified: false,
    kernelInitialized: false,
    workerCreated: false,
    wasmLoaded: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 42. Acceptance gate inspection                                             */
/* -------------------------------------------------------------------------- */

export function inspectCadKernelAcceptanceGates() {
  return deepFreeze({
    ...CAD_KERNEL_ACCEPTANCE_GATES,

    contractDevelopmentReady: true,
    runtimeDevelopmentReady: false,

    outstandingGates: [
      "Inspect the existing Phase 1 kernel source.",
      "Resolve all five deferred Phase 3 steps when authorized.",
      "Complete Phase 4 exact CAD feasibility verification.",
      "Recover blocked Phase 5 Step 5.7.4.",
      "Reconcile Phase 5 command contracts.",
      "Verify Phase 5 production build and browser runtime.",
      "Complete Phase 4 and Phase 5 technical acceptance.",
      "Obtain explicit authorization for runtime kernel development.",
    ],

    technicalAcceptancePassed: false,
    executionEnabled: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 43. Isolated self-checks                                                    */
/* -------------------------------------------------------------------------- */

export function runCadKernelConfigSelfChecks() {
  const checks = [];

  function check(id, label, verify) {
    try {
      const passed = verify() === true;

      checks.push({
        id,
        label,
        passed,
        status: passed ? "passed" : "failed",
      });
    } catch {
      checks.push({
        id,
        label,
        passed: false,
        status: "failed",
        error: "Isolated check raised an exception.",
      });
    }
  }

  check(
    "config.01",
    "Default configuration is valid",
    () => validateCadKernelConfig().valid,
  );

  check("config.02", "Default configuration is immutable", () =>
    Object.isFrozen(CAD_KERNEL_DEFAULT_CONFIG),
  );

  check("config.03", "Nested configuration is immutable", () =>
    Object.isFrozen(CAD_KERNEL_DEFAULT_CONFIG.featureGraph),
  );

  check(
    "config.04",
    "Configuration factory succeeds",
    () => tryCreateCadKernelConfig().ok,
  );

  check(
    "config.05",
    "Coordinate conventions are valid",
    () => validateCadKernelCoordinates().valid,
  );

  check(
    "config.06",
    "Right-handed coordinates preserved",
    () => CAD_KERNEL_COORDINATES.handedness === "right",
  );

  check(
    "config.07",
    "Y-up coordinates preserved",
    () => CAD_KERNEL_COORDINATES.upAxis === "Y",
  );

  check(
    "config.08",
    "Millimeter units preserved",
    () => CAD_KERNEL_COORDINATES.lengthUnit === "mm",
  );

  check(
    "config.09",
    "Radian units preserved",
    () => CAD_KERNEL_COORDINATES.angleUnit === "rad",
  );

  check(
    "config.10",
    "Numeric configuration is valid",
    () => validateCadKernelNumericConfig().valid,
  );

  check(
    "config.11",
    "Tolerance configuration is valid",
    () => validateCadKernelTolerances().valid,
  );

  check(
    "config.12",
    "Resource configuration is valid",
    () => validateCadKernelResourceLimits().valid,
  );

  check(
    "config.13",
    "Tessellation configuration is valid",
    () => validateCadKernelTessellationConfig().valid,
  );

  check(
    "config.14",
    "Capability configuration is valid",
    () => validateCadKernelCapabilities().valid,
  );

  check(
    "config.15",
    "Kernel execution remains disabled",
    () => !isCadKernelExecutionEnabled(),
  );

  check(
    "config.16",
    "Kernel initialization remains disabled",
    () => !isCadKernelInitializationEnabled(),
  );

  check(
    "config.17",
    "WASM loading remains disabled",
    () => CAD_KERNEL_WASM_CONFIG.loadingEnabled === false,
  );

  check(
    "config.18",
    "Worker creation remains disabled",
    () => CAD_KERNEL_WORKER_CONFIG.creationEnabled === false,
  );

  check(
    "config.19",
    "Unknown capability rejected",
    () => !isCadKernelCapabilityEnabled("unknownCapability"),
  );

  check("config.20", "All restricted capabilities disabled", () =>
    CAD_KERNEL_RESTRICTED_CAPABILITIES.every(
      (capability) => !isCadKernelCapabilityEnabled(capability),
    ),
  );

  check(
    "config.21",
    "Execution override rejected",
    () =>
      !tryCreateCadKernelConfig({
        features: {
          geometryExecution: true,
        },
      }).ok,
  );

  check(
    "config.22",
    "Coordinate override rejected",
    () =>
      !tryCreateCadKernelConfig({
        coordinates: {
          upAxis: "Z",
        },
      }).ok,
  );

  check(
    "config.23",
    "Acceptance override rejected",
    () =>
      !tryCreateCadKernelConfig({
        acceptance: {
          phase4TechnicalAcceptancePassed: true,
        },
      }).ok,
  );

  check(
    "config.24",
    "Runtime URL override rejected",
    () =>
      !tryCreateCadKernelConfig({
        wasm: {
          binaryUrl: "/kernel.wasm",
        },
      }).ok,
  );

  check(
    "config.25",
    "Unknown configuration key rejected",
    () =>
      !tryCreateCadKernelConfig({
        unsupportedSection: true,
      }).ok,
  );

  check(
    "config.26",
    "Resource escalation rejected",
    () =>
      !tryCreateCadKernelConfig({
        resources: {
          maximumShapes: 1001,
        },
      }).ok,
  );

  check(
    "config.27",
    "Resource reduction accepted",
    () =>
      tryCreateCadKernelConfig({
        resources: {
          maximumShapes: 500,
          maximumSolids: 500,
        },
      }).ok,
  );

  check(
    "config.28",
    "Invalid resource relationship rejected",
    () =>
      !tryCreateCadKernelConfig({
        resources: {
          maximumShapes: 500,
        },
      }).ok,
  );

  check("config.29", "Effective resource limits respected", () => {
    const configuration = createCadKernelConfig({
      resources: {
        maximumFeatures: 500,
      },
    });

    return (
      getCadKernelEffectiveResourceLimits(configuration)?.maximumFeatures ===
      500
    );
  });

  check(
    "config.30",
    "Display precision override accepted",
    () =>
      tryCreateCadKernelConfig({
        numeric: {
          displayLengthPrecision: 4,
        },
      }).ok,
  );

  check(
    "config.31",
    "Invalid display precision rejected",
    () =>
      !tryCreateCadKernelConfig({
        numeric: {
          displayLengthPrecision: 20,
        },
      }).ok,
  );

  check(
    "config.32",
    "Quality override accepted",
    () =>
      tryCreateCadKernelConfig({
        tessellation: {
          defaultQuality: "high",
        },
      }).ok,
  );

  check(
    "config.33",
    "Unknown quality rejected",
    () =>
      !tryCreateCadKernelConfig({
        tessellation: {
          defaultQuality: "unknown",
        },
      }).ok,
  );

  check(
    "config.34",
    "Non-finite data rejected",
    () =>
      !validateCadKernelConfigData({
        value: Infinity,
      }).valid,
  );

  check(
    "config.35",
    "Function data rejected",
    () =>
      !validateCadKernelConfigData({
        value: () => null,
      }).valid,
  );

  check("config.36", "Circular data rejected", () => {
    const value = {};
    value.self = value;

    return !validateCadKernelConfigData(value).valid;
  });

  check(
    "config.37",
    "Sparse arrays rejected",
    () => !validateCadKernelConfigData(new Array(3)).valid,
  );

  check(
    "config.38",
    "Native objects rejected",
    () =>
      !validateCadKernelConfigData({
        value: new Date(0),
      }).valid,
  );

  check(
    "config.39",
    "Forbidden properties rejected",
    () =>
      !validateCadKernelConfigData(JSON.parse('{"__proto__":{"enabled":true}}'))
        .valid,
  );

  check("config.40", "Accessor properties rejected", () => {
    let getterInvoked = false;

    const value = {};

    Object.defineProperty(value, "enabled", {
      enumerable: true,
      get() {
        getterInvoked = true;
        return true;
      },
    });

    return !validateCadKernelConfigData(value).valid && !getterInvoked;
  });

  check("config.41", "Known primitive available", () =>
    isCadKernelPrimitivePlanned("cylinder"),
  );

  check(
    "config.42",
    "Unknown primitive rejected",
    () => getCadKernelPrimitiveConfig("unknown") === null,
  );

  check(
    "config.43",
    "Primitive execution remains disabled",
    () => !isCadKernelPrimitiveEnabled("cylinder"),
  );

  check(
    "config.44",
    "Boolean contract available",
    () => getCadKernelBooleanOperationConfig("union")?.planned === true,
  );

  check(
    "config.45",
    "Profile operation contract available",
    () => getCadKernelProfileOperationConfig("extrude")?.planned === true,
  );

  check(
    "config.46",
    "Feature graph cycle protection required",
    () => CAD_KERNEL_FEATURE_GRAPH_CONFIG.rejectCircularDependencies === true,
  );

  check(
    "config.47",
    "Topology references remain revision scoped",
    () => CAD_KERNEL_TOPOLOGY_CONFIG.referenceStrategy === "revision-scoped",
  );

  check(
    "config.48",
    "Native handles prohibited in state",
    () => CAD_KERNEL_MEMORY_CONFIG.nativeHandlesInZustandAllowed === false,
  );

  check(
    "config.49",
    "Deferred Phase 3 steps preserved",
    () => CAD_KERNEL_ACCEPTANCE_GATES.phase3DeferredStepCount === 5,
  );

  check(
    "config.50",
    "Phase 4 technical acceptance pending",
    () => CAD_KERNEL_ACCEPTANCE_GATES.phase4TechnicalAcceptancePassed === false,
  );

  check(
    "config.51",
    "Phase 5 technical acceptance pending",
    () => CAD_KERNEL_ACCEPTANCE_GATES.phase5TechnicalAcceptancePassed === false,
  );

  check(
    "config.52",
    "Step 5.7.4 remains blocked",
    () =>
      CAD_KERNEL_ACCEPTANCE_GATES.blockedStep === "5.7.4" &&
      CAD_KERNEL_ACCEPTANCE_GATES.blockedStepStatus === "blocked",
  );

  check(
    "config.53",
    "Contract development authorized",
    () =>
      CAD_KERNEL_ACCEPTANCE_GATES.phase6ContractDevelopmentAuthorized === true,
  );

  check(
    "config.54",
    "Runtime development unauthorized",
    () => !isCadKernelRuntimeAuthorized(),
  );

  check(
    "config.55",
    "Technical acceptance not granted",
    () => !isCadKernelTechnicallyAccepted(),
  );

  check(
    "config.56",
    "Unknown workspace remains unverified",
    () => validateCadKernelWorkspaceCompatibility().status === "unverified",
  );

  check(
    "config.57",
    "Unknown configuration section rejected",
    () => getCadKernelConfigSection("unknown") === null,
  );

  check(
    "config.58",
    "Safe configuration path lookup",
    () => getCadKernelConfigValue("coordinates.lengthUnit") === "mm",
  );

  check(
    "config.59",
    "Prototype path rejected",
    () => getCadKernelConfigValue("__proto__.constructor") === null,
  );

  check(
    "config.60",
    "Configuration generation deterministic",
    () =>
      JSON.stringify(createCadKernelConfig()) ===
      JSON.stringify(createCadKernelConfig()),
  );

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: CAD_KERNEL_CONFIG_VERSION,
    phase: CAD_KERNEL_CONFIG_PHASE,
    mode: CAD_KERNEL_MODE,

    passed: checks.length > 0 && failed === 0,

    summary: {
      total: checks.length,
      passed,
      failed,
      percentage: Number(((passed / checks.length) * 100).toFixed(2)),
    },

    checks,

    isolatedChecksOnly: true,
    kernelInitialized: false,
    wasmLoaded: false,
    workerCreated: false,
    geometryGenerated: false,
    workspaceMutated: false,

    runtimeVerified: false,
    technicalAcceptancePassed: false,
    executionEnabled: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 44. Configuration diagnostics                                              */
/* -------------------------------------------------------------------------- */

export function createCadKernelConfigDiagnostics({
  includeSelfChecks = true,
} = {}) {
  if (typeof includeSelfChecks !== "boolean") {
    throw new TypeError("includeSelfChecks must be a boolean.");
  }

  const validation = validateCadKernelConfig();

  const selfChecks = includeSelfChecks ? runCadKernelConfigSelfChecks() : null;

  return deepFreeze({
    version: CAD_KERNEL_CONFIG_VERSION,
    phase: CAD_KERNEL_CONFIG_PHASE,
    contractVersion: CAD_KERNEL_CONTRACT_VERSION,

    mode: CAD_KERNEL_MODE,

    status:
      validation.valid &&
      validation.complete &&
      (!selfChecks || selfChecks.passed)
        ? "contract-ready"
        : "configuration-invalid",

    configurationValid: validation.valid && validation.complete,

    metadata: CAD_KERNEL_METADATA,

    coordinates: CAD_KERNEL_COORDINATES,

    capabilities: {
      total: Object.keys(CAD_KERNEL_FEATURES).length,

      enabled: getEnabledCadKernelCapabilities(),

      restricted: getRestrictedCadKernelCapabilities(),
    },

    plannedOperations: {
      primitives: CAD_KERNEL_SOLID_PRIMITIVE_CONFIG.supportedTypes,

      profiles: CAD_KERNEL_PROFILE_CONFIG.supportedOperations,

      booleans: CAD_KERNEL_BOOLEAN_CONFIG.supportedOperations,

      modifications: CAD_KERNEL_MODIFICATION_CONFIG.supportedOperations,
    },

    resources: CAD_KERNEL_RESOURCE_LIMITS,

    effectiveResources: getCadKernelEffectiveResourceLimits(),

    validation,
    selfChecks,

    existingKernelIntegration: inspectExistingCadKernelIntegration(),

    acceptanceGates: inspectCadKernelAcceptanceGates(),

    contractDevelopmentAuthorized: true,
    runtimeDevelopmentAuthorized: false,

    kernelInitialized: false,
    wasmLoaded: false,
    workerCreated: false,
    geometryGenerated: false,
    workspaceMutated: false,
    projectPersisted: false,

    runtimeVerified: false,
    technicalAcceptancePassed: false,
    executionEnabled: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 45. Diagnostic selectors                                                   */
/* -------------------------------------------------------------------------- */

export function getCadKernelConfigFailedChecks(
  report = runCadKernelConfigSelfChecks(),
) {
  const dataReport = validateCadKernelConfigData(report);

  if (
    !dataReport.valid ||
    !dataReport.complete ||
    !Array.isArray(report?.checks) ||
    report.checks.length > 60
  ) {
    return Object.freeze([]);
  }

  return deepFreeze(
    cloneData(report.checks.filter((check) => check?.passed === false)),
  );
}

export function getCadKernelConfigStatus() {
  const validation = validateCadKernelConfig();

  return deepFreeze({
    version: CAD_KERNEL_CONFIG_VERSION,
    phase: CAD_KERNEL_CONFIG_PHASE,
    mode: CAD_KERNEL_MODE,

    configurationValid: validation.valid && validation.complete,

    contractDevelopmentAuthorized: true,
    runtimeDevelopmentAuthorized: false,

    kernelInitializationEnabled: false,
    wasmLoadingEnabled: false,
    workerExecutionEnabled: false,
    geometryExecutionEnabled: false,

    phase4TechnicalAcceptancePassed: false,
    phase5TechnicalAcceptancePassed: false,
    phase6TechnicalAcceptancePassed: false,

    phase3DeferredStepCount: 5,

    blockedStep: "5.7.4",

    executionEnabled: false,
    technicalAcceptancePassed: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 46. Configuration serialization                                            */
/* -------------------------------------------------------------------------- */

export function serializeCadKernelConfig(
  configuration = CAD_KERNEL_DEFAULT_CONFIG,
  { pretty = true } = {},
) {
  if (typeof pretty !== "boolean") {
    throw new TypeError("Pretty must be a boolean.");
  }

  const report = validateCadKernelConfig(configuration);

  if (!report.valid || !report.complete) {
    throw new CadKernelConfigError(report);
  }

  const serialized = JSON.stringify(configuration, null, pretty ? 2 : 0);

  if (new TextEncoder().encode(serialized).length > MAXIMUM_CONFIG_BYTES) {
    throw new RangeError("Serialized configuration exceeds its byte budget.");
  }

  return serialized;
}

export function printCadKernelConfigDiagnostics() {
  const report = createCadKernelConfigDiagnostics();

  return JSON.stringify(report, null, 2);
}

/* -------------------------------------------------------------------------- */
/* 47. Default configuration service                                          */
/* -------------------------------------------------------------------------- */

const cadKernelConfigService = Object.freeze({
  version: CAD_KERNEL_CONFIG_VERSION,
  phase: CAD_KERNEL_CONFIG_PHASE,
  contractVersion: CAD_KERNEL_CONTRACT_VERSION,
  mode: CAD_KERNEL_MODE,

  config: CAD_KERNEL_DEFAULT_CONFIG,

  getConfig: getCadKernelConfig,
  getSection: getCadKernelConfigSection,
  getValue: getCadKernelConfigValue,

  createConfig: createCadKernelConfig,
  tryCreateConfig: tryCreateCadKernelConfig,

  validateConfig: validateCadKernelConfig,
  validateConfigData: validateCadKernelConfigData,

  validateCoordinates: validateCadKernelCoordinates,
  validateNumericConfig: validateCadKernelNumericConfig,
  validateTolerances: validateCadKernelTolerances,

  validateCapabilities: validateCadKernelCapabilities,
  validateResourceLimits: validateCadKernelResourceLimits,

  validateTessellation: validateCadKernelTessellationConfig,

  validateWorkspaceCompatibility: validateCadKernelWorkspaceCompatibility,

  isCapabilityKnown: isCadKernelCapabilityKnown,
  isCapabilityEnabled: isCadKernelCapabilityEnabled,
  isCapabilityRestricted: isCadKernelCapabilityRestricted,

  getEnabledCapabilities: getEnabledCadKernelCapabilities,

  getRestrictedCapabilities: getRestrictedCadKernelCapabilities,

  getPlannedPrimitives: getPlannedCadKernelPrimitives,

  getPrimitiveConfig: getCadKernelPrimitiveConfig,

  isPrimitivePlanned: isCadKernelPrimitivePlanned,
  isPrimitiveEnabled: isCadKernelPrimitiveEnabled,

  getProfileOperationConfig: getCadKernelProfileOperationConfig,

  getBooleanOperationConfig: getCadKernelBooleanOperationConfig,

  getModificationConfig: getCadKernelModificationConfig,

  getTessellationPreset: getCadKernelTessellationPreset,

  getEffectiveResourceLimits: getCadKernelEffectiveResourceLimits,

  inspectExistingIntegration: inspectExistingCadKernelIntegration,

  inspectAcceptanceGates: inspectCadKernelAcceptanceGates,

  runSelfChecks: runCadKernelConfigSelfChecks,

  getFailedChecks: getCadKernelConfigFailedChecks,

  createDiagnostics: createCadKernelConfigDiagnostics,

  serializeConfig: serializeCadKernelConfig,

  printDiagnostics: printCadKernelConfigDiagnostics,

  getStatus: getCadKernelConfigStatus,

  isExecutionEnabled: isCadKernelExecutionEnabled,

  isInitializationEnabled: isCadKernelInitializationEnabled,

  isRuntimeAuthorized: isCadKernelRuntimeAuthorized,

  isTechnicallyAccepted: isCadKernelTechnicallyAccepted,
});

export default cadKernelConfigService;

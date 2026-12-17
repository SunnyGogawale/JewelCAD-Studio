/**
 * JewelCAD Studio
 * Phase 5 — Basic CAD Tools & Sketching
 * Step 5.1.1 — Centralized Basic Tools Configuration
 *
 * File:
 * web/src/features/cad/config/basicToolsConfig.js
 *
 * Responsibilities:
 * - Centralized basic CAD tools configuration.
 * - Sketch primitive configuration.
 * - Transformation command configuration.
 * - Snapping and geometric tolerance configuration.
 * - Command execution and history limits.
 * - Immutable configuration defaults.
 * - Safe configuration overrides.
 * - Configuration validation.
 * - Workspace compatibility verification.
 * - Preview-only capability enforcement.
 *
 * Restrictions:
 * - No exact CAD modelling.
 * - No geometry worker execution.
 * - No OpenCascade initialization.
 * - No manufacturing validation.
 * - No geometry export.
 * - No project persistence.
 * - No backend integration.
 */

export const BASIC_TOOLS_CONFIG_VERSION = "1.0.0";

export const BASIC_TOOLS_CONFIG_PHASE = "5.1.1";

const EMPTY_OBJECT = Object.freeze({});

const BLOCKED_KEYS = Object.freeze(["__proto__", "prototype", "constructor"]);

/* =========================================================
   SECTION 1 — INTERNAL CONFIGURATION UTILITIES
   ========================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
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

function isBlockedKey(key) {
  return BLOCKED_KEYS.includes(key);
}

function deepFreeze(value) {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
    return value;
  }

  for (const child of Object.values(value)) {
    deepFreeze(child);
  }

  return Object.freeze(value);
}

function cloneConfiguration(value) {
  if (Array.isArray(value)) {
    return value.map(cloneConfiguration);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [
        key,
        cloneConfiguration(child),
      ]),
    );
  }

  return value;
}

function createIssue(path, message) {
  return Object.freeze({
    path,
    message,
  });
}

function getConfigurationValue(configuration, path) {
  if (
    !isPlainObject(configuration) ||
    typeof path !== "string" ||
    path.trim() === ""
  ) {
    return undefined;
  }

  const segments = path.split(".");

  let current = configuration;

  for (const segment of segments) {
    if (
      isBlockedKey(segment) ||
      current === null ||
      typeof current !== "object" ||
      !hasOwn(current, segment)
    ) {
      return undefined;
    }

    current = current[segment];
  }

  return current;
}

/* =========================================================
   SECTION 2 — CONFIGURATION METADATA
   ========================================================= */

export const BASIC_TOOLS_METADATA = deepFreeze({
  name: "JewelCAD Studio Basic CAD Tools",

  version: BASIC_TOOLS_CONFIG_VERSION,

  phase: 5,

  step: BASIC_TOOLS_CONFIG_PHASE,

  mode: "preview",

  implementationStatus: "foundation",

  exactGeometrySupported: false,

  runtimeVerified: false,
});

/* =========================================================
   SECTION 3 — COORDINATE CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_COORDINATES = deepFreeze({
  handedness: "right",

  upAxis: "Y",

  lengthUnit: "mm",

  angleUnit: "rad",

  defaultPlane: "XZ",

  supportedPlanes: ["XY", "XZ", "YZ"],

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

  planeDefinitions: {
    XY: {
      uAxis: [1, 0, 0],
      vAxis: [0, 1, 0],
      normal: [0, 0, 1],
    },

    XZ: {
      uAxis: [1, 0, 0],
      vAxis: [0, 0, -1],
      normal: [0, 1, 0],
    },

    YZ: {
      uAxis: [0, 1, 0],
      vAxis: [0, 0, 1],
      normal: [1, 0, 0],
    },
  },
});

/* =========================================================
   SECTION 4 — NUMERIC CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_NUMERIC_CONFIG = deepFreeze({
  minimumLength: 0.001,

  maximumLength: 100000,

  maximumCoordinateMagnitude: 100000,

  minimumRadius: 0.001,

  maximumRadius: 50000,

  minimumScale: 0.0001,

  maximumScale: 10000,

  minimumAngle: -Math.PI * 2,

  maximumAngle: Math.PI * 2,

  fullCircleAngle: Math.PI * 2,

  displayLengthPrecision: 3,

  displayAnglePrecision: 2,

  displayScalePrecision: 4,

  internalCalculationPrecision: 12,

  allowNonFiniteValues: false,

  allowNegativeScale: false,

  allowZeroScale: false,
});

/* =========================================================
   SECTION 5 — GEOMETRIC TOLERANCES
   ========================================================= */

export const BASIC_TOOLS_TOLERANCES = deepFreeze({
  /**
   * Preview tolerances only.
   *
   * These values are not manufacturing
   * or exact CAD kernel tolerances.
   */

  linear: 0.000001,

  angular: 0.000001,

  pointEquality: 0.000001,

  vectorEquality: 0.000001,

  intersection: 0.00001,

  collinearity: 0.000001,

  minimumSegmentLength: 0.001,

  minimumCurveLength: 0.001,

  minimumPreviewArea: 0.000001,

  zeroLength: 0.000000001,

  matrixComparison: 0.000001,

  snapComparison: 0.00001,

  manufacturingTolerance: null,

  exactKernelTolerance: null,
});

/* =========================================================
   SECTION 6 — FEATURE AVAILABILITY
   ========================================================= */

export const BASIC_TOOLS_FEATURES = deepFreeze({
  /**
   * These flags describe current implementation
   * availability, not future planned support.
   */

  configuration: true,

  sketchPrimitiveExecution: false,

  sketchInteraction: false,

  transformCommandExecution: false,

  objectCommandExecution: false,

  arrayCommandExecution: false,

  snappingExecution: false,

  constraintSolving: false,

  commandExecution: false,

  commandHistoryExecution: false,

  workspaceIntegration: false,

  previewGeometryExecution: false,

  exactCadModeling: false,

  geometryWorkerExecution: false,

  openCascadeExecution: false,

  geometryExport: false,

  manufacturingValidation: false,

  projectPersistence: false,

  projectIntegration: false,

  backendIntegration: false,
});

export const BASIC_TOOLS_RESTRICTED_CAPABILITIES = deepFreeze([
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
   SECTION 7 — SKETCH CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_SKETCH_CONFIG = deepFreeze({
  enabled: false,

  previewOnly: true,

  defaultTool: "select",

  defaultPlane: "XZ",

  maximumEntities: 10000,

  maximumEntitiesPerSketch: 2000,

  maximumSketches: 100,

  maximumPointsPerEntity: 1000,

  minimumPointDistance: 0.001,

  allowOpenProfiles: true,

  allowClosedProfiles: true,

  allowConstructionGeometry: true,

  allowDuplicatePoints: false,

  allowZeroLengthEntities: false,

  allowNonPlanarEntities: false,

  autoCloseProfiles: false,

  autoMergePoints: false,

  continuousDrawing: true,

  cancelOnEscape: true,

  completeOnEnter: true,

  primitives: {
    line: {
      planned: true,

      enabled: false,

      minimumPoints: 2,

      maximumPoints: 2,

      minimumLength: 0.001,

      maximumLength: 100000,

      defaultLength: 10,
    },

    polyline: {
      planned: true,

      enabled: false,

      minimumPoints: 2,

      maximumPoints: 1000,

      minimumSegmentLength: 0.001,

      allowClosed: true,

      defaultClosed: false,
    },

    circle: {
      planned: true,

      enabled: false,

      minimumRadius: 0.001,

      maximumRadius: 50000,

      defaultRadius: 5,

      minimumSegments: 16,

      defaultSegments: 64,

      maximumSegments: 256,
    },

    arc: {
      planned: true,

      enabled: false,

      minimumRadius: 0.001,

      maximumRadius: 50000,

      defaultRadius: 5,

      minimumSweepAngle: 0.000001,

      maximumSweepAngle: Math.PI * 2,

      defaultStartAngle: 0,

      defaultSweepAngle: Math.PI / 2,

      defaultClockwise: false,

      minimumSegments: 8,

      defaultSegments: 32,

      maximumSegments: 256,
    },

    ellipse: {
      planned: true,

      enabled: false,

      minimumRadius: 0.001,

      maximumRadius: 50000,

      defaultMajorRadius: 8,

      defaultMinorRadius: 4,

      defaultRotation: 0,

      minimumSegments: 16,

      defaultSegments: 64,

      maximumSegments: 256,
    },

    spline: {
      planned: true,

      enabled: false,

      minimumControlPoints: 2,

      maximumControlPoints: 256,

      minimumDegree: 1,

      maximumDegree: 5,

      defaultDegree: 3,

      defaultTension: 0.5,

      minimumSegments: 16,

      defaultSegments: 64,

      maximumSegments: 512,

      allowClosed: true,

      defaultClosed: false,
    },

    construction: {
      planned: true,

      enabled: false,

      includeInSolidProfiles: false,

      includeInManufacturing: false,
    },

    trim: {
      planned: true,

      enabled: false,

      preserveOriginalOnFailure: true,
    },

    offset: {
      planned: true,

      enabled: false,

      minimumDistance: 0.001,

      maximumDistance: 10000,

      defaultDistance: 1,

      preserveOriginal: true,
    },
  },
});

/* =========================================================
   SECTION 8 — TRANSFORMATION CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_TRANSFORM_CONFIG = deepFreeze({
  enabled: false,

  previewOnly: true,

  maximumSelectionSize: 1000,

  defaultCoordinateSpace: "world",

  supportedCoordinateSpaces: ["world", "local"],

  defaultPivot: "selection-center",

  supportedPivots: ["origin", "object-origin", "selection-center", "custom"],

  allowLockedObjectTransforms: false,

  allowHiddenObjectTransforms: false,

  allowNonFiniteTransforms: false,

  preserveOriginalOnFailure: true,

  move: {
    planned: true,

    enabled: false,

    defaultIncrement: 1,

    minimumIncrement: 0.001,

    maximumIncrement: 100000,

    defaultVector: {
      x: 0,
      y: 0,
      z: 0,
    },
  },

  rotate: {
    planned: true,

    enabled: false,

    defaultAxis: "Y",

    supportedAxes: ["X", "Y", "Z"],

    defaultIncrement: Math.PI / 12,

    minimumIncrement: Math.PI / 18000,

    maximumIncrement: Math.PI * 2,

    normalizeAngles: true,
  },

  scale: {
    planned: true,

    enabled: false,

    uniformByDefault: true,

    minimumFactor: 0.0001,

    maximumFactor: 10000,

    defaultFactor: 1,

    allowNegativeScale: false,

    allowZeroScale: false,
  },

  mirror: {
    planned: true,

    enabled: false,

    defaultPlane: "YZ",

    supportedPlanes: ["XY", "XZ", "YZ"],

    preserveOriginal: true,

    /**
     * Mirroring must eventually use a supported
     * reflection representation rather than
     * bypassing positive-scale validation.
     */
    allowNegativeScale: false,
  },
});

/* =========================================================
   SECTION 9 — OBJECT COMMAND CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_OBJECT_CONFIG = deepFreeze({
  enabled: false,

  maximumObjects: 10000,

  maximumSelectionSize: 1000,

  maximumObjectNameLength: 128,

  requireUniqueIdentifiers: true,

  allowEmptyNames: false,

  allowLockedObjectDeletion: false,

  allowLockedObjectDuplication: false,

  allowHiddenObjectDuplication: false,

  duplicate: {
    planned: true,

    enabled: false,

    defaultCount: 1,

    maximumCount: 100,

    preserveSource: true,

    generateUniqueIdentifiers: true,

    nameSuffix: " Copy",

    defaultOffset: {
      x: 1,
      y: 0,
      z: 0,
    },
  },

  delete: {
    planned: true,

    enabled: false,

    requireConfirmation: true,

    removeStaleSelection: true,

    preserveLockedObjects: true,

    recordHistory: true,
  },

  rename: {
    planned: true,

    enabled: false,

    trimWhitespace: true,
  },

  visibility: {
    planned: true,

    enabled: false,

    defaultVisible: true,
  },

  locking: {
    planned: true,

    enabled: false,

    defaultLocked: false,
  },
});

/* =========================================================
   SECTION 10 — ARRAY CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_ARRAY_CONFIG = deepFreeze({
  enabled: false,

  previewOnly: true,

  maximumGeneratedObjects: 1000,

  preserveSource: true,

  generateUniqueIdentifiers: true,

  rectangular: {
    planned: true,

    enabled: false,

    minimumRows: 1,

    maximumRows: 100,

    defaultRows: 2,

    minimumColumns: 1,

    maximumColumns: 100,

    defaultColumns: 2,

    minimumLayers: 1,

    maximumLayers: 100,

    defaultLayers: 1,

    minimumSpacing: 0.001,

    maximumSpacing: 100000,

    defaultSpacing: {
      x: 10,
      y: 10,
      z: 10,
    },
  },

  polar: {
    planned: true,

    enabled: false,

    minimumCount: 2,

    maximumCount: 360,

    defaultCount: 6,

    defaultAxis: "Y",

    minimumSweepAngle: 0.000001,

    maximumSweepAngle: Math.PI * 2,

    defaultSweepAngle: Math.PI * 2,

    rotateObjects: true,

    includeDuplicateEndpoint: false,
  },
});

/* =========================================================
   SECTION 11 — SNAPPING CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_SNAPPING_CONFIG = deepFreeze({
  enabled: false,

  previewOnly: true,

  defaultEnabled: true,

  defaultMode: "grid",

  maximumCandidates: 1000,

  maximumSearchDistance: 100,

  pixelTolerance: 12,

  minimumPixelTolerance: 2,

  maximumPixelTolerance: 50,

  worldTolerance: 0.1,

  minimumWorldTolerance: 0.000001,

  maximumWorldTolerance: 10,

  preferNearestCandidate: true,

  ignoreHiddenObjects: true,

  includeLockedObjects: true,

  showSnapIndicator: true,

  grid: {
    planned: true,

    enabled: false,

    defaultEnabled: true,

    defaultIncrement: 1,

    minimumIncrement: 0.001,

    maximumIncrement: 1000,

    snapToConstructionPlane: true,
  },

  endpoint: {
    planned: true,
    enabled: false,
  },

  midpoint: {
    planned: true,
    enabled: false,
  },

  center: {
    planned: true,
    enabled: false,
  },

  intersection: {
    planned: true,
    enabled: false,
  },

  nearest: {
    planned: true,
    enabled: false,
  },

  perpendicular: {
    planned: true,
    enabled: false,
  },

  tangent: {
    planned: true,
    enabled: false,
  },

  angle: {
    planned: true,

    enabled: false,

    defaultIncrement: Math.PI / 12,

    minimumIncrement: Math.PI / 18000,

    maximumIncrement: Math.PI * 2,
  },

  priority: [
    "endpoint",
    "intersection",
    "midpoint",
    "center",
    "perpendicular",
    "tangent",
    "nearest",
    "grid",
  ],
});

/* =========================================================
   SECTION 12 — CONSTRAINT CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_CONSTRAINT_CONFIG = deepFreeze({
  enabled: false,

  validationOnly: true,

  solverEnabled: false,

  maximumConstraints: 2000,

  maximumConstraintsPerEntity: 32,

  maximumSolverIterations: 100,

  convergenceTolerance: 0.000001,

  rejectConflictingConstraints: true,

  supportedTypes: [
    "coincident",
    "horizontal",
    "vertical",
    "parallel",
    "perpendicular",
    "equal",
    "distance",
    "angle",
    "radius",
    "fixed",
    "tangent",
  ],
});

/* =========================================================
   SECTION 13 — COMMAND EXECUTION CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_COMMAND_CONFIG = deepFreeze({
  enabled: false,

  previewOnly: true,

  requireValidation: true,

  requireUniqueCommandId: true,

  requireRegisteredCommand: true,

  rejectUnsupportedCommands: true,

  rejectConcurrentExecution: true,

  rejectLockedObjectChanges: true,

  requireSerializablePayload: true,

  requireSerializableResult: true,

  atomicExecution: true,

  rollbackOnFailure: true,

  allowNestedTransactions: false,

  maximumRegisteredCommands: 256,

  maximumQueuedCommands: 100,

  maximumCommandsPerTransaction: 100,

  maximumAffectedObjects: 1000,

  maximumPayloadDepth: 20,

  maximumPayloadNodes: 100000,

  maximumPayloadBytes: 1048576,

  executionTimeoutMs: 5000,

  /**
   * Timeout is a configuration target.
   * This module does not execute or interrupt
   * commands.
   */

  statuses: [
    "idle",
    "validating",
    "executing",
    "completed",
    "failed",
    "cancelled",
    "rolled-back",
  ],
});

/* =========================================================
   SECTION 14 — COMMAND HISTORY CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_HISTORY_CONFIG = deepFreeze({
  enabled: false,

  maximumEntries: 100,

  maximumTransactionEntries: 100,

  maximumHistoryBytes: 16777216,

  recordSuccessfulCommands: true,

  recordFailedCommands: false,

  recordCancelledCommands: false,

  clearRedoOnNewCommand: true,

  mergeContinuousTransforms: true,

  mergeWindowMs: 250,

  preserveAtomicTransactions: true,

  allowUndoDuringExecution: false,

  allowRedoDuringExecution: false,

  storeNativeGeometryHandles: false,

  storeThreeJsInstances: false,

  storeLargeMeshBuffers: false,

  persistHistory: false,
});

/* =========================================================
   SECTION 15 — INTERACTION CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_INTERACTION_CONFIG = deepFreeze({
  enabled: false,

  pointer: {
    clickTolerancePx: 4,

    dragThresholdPx: 5,

    doubleClickIntervalMs: 300,

    minimumPointerMovePx: 1,

    enablePointerCapture: true,

    cancelOnPointerLoss: true,
  },

  keyboard: {
    enabled: false,

    ignoreEditableElements: true,

    ignoreContentEditable: true,

    ignoreRepeatedKeyDown: true,

    preserveBrowserShortcuts: true,

    cancelKey: "Escape",

    confirmKey: "Enter",

    deleteKey: "Delete",

    multiSelectionModifier: "Shift",
  },

  numericInput: {
    enabled: false,

    allowScientificNotation: false,

    allowExpressions: false,

    rejectNonFiniteValues: true,

    commitOnEnter: true,

    cancelOnEscape: true,

    maximumInputLength: 64,
  },

  selection: {
    enabled: false,

    allowSingleSelection: true,

    allowMultipleSelection: true,

    allowBoxSelection: false,

    maximumSelectionSize: 1000,

    ignoreHiddenObjects: true,

    allowLockedObjectSelection: true,
  },
});

/* =========================================================
   SECTION 16 — PREVIEW CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_PREVIEW_CONFIG = deepFreeze({
  enabled: false,

  geometryMode: "preview",

  maximumPreviewObjects: 2000,

  maximumPreviewVertices: 250000,

  maximumVerticesPerEntity: 4096,

  maximumPreviewSegments: 512,

  maximumPreviewUpdateRate: 60,

  minimumPreviewUpdateIntervalMs: 16,

  disposeTemporaryGeometry: true,

  disposeOwnedMaterials: true,

  reuseSharedMaterials: true,

  clearPreviewOnCancel: true,

  clearPreviewOnUnmount: true,

  clearPreviewOnToolChange: true,

  clearPreviewOnCommandFailure: true,

  storeGeometryInZustand: false,

  storeMaterialsInZustand: false,

  storeTexturesInZustand: false,

  storeNativeHandlesInZustand: false,

  /**
   * Visual colors, line widths and typography
   * must come from the centralized Material UI
   * theme and workspaceTokens.js.
   */

  useCentralizedTheme: true,
});

/* =========================================================
   SECTION 17 — PERFORMANCE CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_PERFORMANCE_CONFIG = deepFreeze({
  targetFPS: 60,

  minimumBenchmarkFPS: 30,

  maximumInteractionFrameTimeMs: 33.333333,

  maximumCommandDurationMs: 5000,

  maximumSnapCalculationMs: 8,

  maximumPreviewCalculationMs: 16,

  maximumDiagnosticSamples: 300,

  maximumDiagnosticIssues: 250,

  maximumResourceEntries: 10000,

  enableMemoizedSelectors: true,

  enableGeometryReuse: true,

  enableResourceTracking: true,

  enableDevelopmentDiagnostics: true,

  enableAutomaticQualityReduction: false,

  enableBackgroundGeometryWorkers: false,
});

/* =========================================================
   SECTION 18 — CENTRAL CONFIGURATION
   ========================================================= */

export const BASIC_TOOLS_DEFAULT_CONFIG = deepFreeze({
  metadata: BASIC_TOOLS_METADATA,

  coordinates: BASIC_TOOLS_COORDINATES,

  numeric: BASIC_TOOLS_NUMERIC_CONFIG,

  tolerances: BASIC_TOOLS_TOLERANCES,

  features: BASIC_TOOLS_FEATURES,

  sketch: BASIC_TOOLS_SKETCH_CONFIG,

  transforms: BASIC_TOOLS_TRANSFORM_CONFIG,

  objects: BASIC_TOOLS_OBJECT_CONFIG,

  arrays: BASIC_TOOLS_ARRAY_CONFIG,

  snapping: BASIC_TOOLS_SNAPPING_CONFIG,

  constraints: BASIC_TOOLS_CONSTRAINT_CONFIG,

  commands: BASIC_TOOLS_COMMAND_CONFIG,

  history: BASIC_TOOLS_HISTORY_CONFIG,

  interaction: BASIC_TOOLS_INTERACTION_CONFIG,

  preview: BASIC_TOOLS_PREVIEW_CONFIG,

  performance: BASIC_TOOLS_PERFORMANCE_CONFIG,
});

/* =========================================================
   SECTION 19 — OVERRIDE POLICY
   ========================================================= */

/**
 * Only explicitly approved numeric settings
 * may be overridden during Step 5.1.1.
 *
 * Feature flags, execution capabilities,
 * coordinate definitions and hard safety limits
 * cannot be changed through this factory.
 */

export const BASIC_TOOLS_OVERRIDE_LIMITS = deepFreeze({
  "numeric.displayLengthPrecision": {
    minimum: 0,
    maximum: 6,
    integer: true,
  },

  "numeric.displayAnglePrecision": {
    minimum: 0,
    maximum: 6,
    integer: true,
  },

  "numeric.displayScalePrecision": {
    minimum: 0,
    maximum: 8,
    integer: true,
  },

  "sketch.primitives.line.defaultLength": {
    minimum: 0.001,
    maximum: 100000,
  },

  "sketch.primitives.circle.defaultRadius": {
    minimum: 0.001,
    maximum: 50000,
  },

  "sketch.primitives.circle.defaultSegments": {
    minimum: 16,
    maximum: 256,
    integer: true,
  },

  "sketch.primitives.arc.defaultRadius": {
    minimum: 0.001,
    maximum: 50000,
  },

  "sketch.primitives.arc.defaultSweepAngle": {
    minimum: 0.000001,
    maximum: Math.PI * 2,
  },

  "sketch.primitives.arc.defaultSegments": {
    minimum: 8,
    maximum: 256,
    integer: true,
  },

  "sketch.primitives.ellipse.defaultMajorRadius": {
    minimum: 0.001,
    maximum: 50000,
  },

  "sketch.primitives.ellipse.defaultMinorRadius": {
    minimum: 0.001,
    maximum: 50000,
  },

  "sketch.primitives.ellipse.defaultSegments": {
    minimum: 16,
    maximum: 256,
    integer: true,
  },

  "sketch.primitives.spline.defaultDegree": {
    minimum: 1,
    maximum: 5,
    integer: true,
  },

  "sketch.primitives.spline.defaultTension": {
    minimum: 0,
    maximum: 1,
  },

  "sketch.primitives.spline.defaultSegments": {
    minimum: 16,
    maximum: 512,
    integer: true,
  },

  "sketch.primitives.offset.defaultDistance": {
    minimum: 0.001,
    maximum: 10000,
  },

  "transforms.move.defaultIncrement": {
    minimum: 0.001,
    maximum: 100000,
  },

  "transforms.rotate.defaultIncrement": {
    minimum: Math.PI / 18000,
    maximum: Math.PI * 2,
  },

  "transforms.scale.defaultFactor": {
    minimum: 0.0001,
    maximum: 10000,
  },

  "objects.duplicate.defaultCount": {
    minimum: 1,
    maximum: 100,
    integer: true,
  },

  "arrays.rectangular.defaultRows": {
    minimum: 1,
    maximum: 100,
    integer: true,
  },

  "arrays.rectangular.defaultColumns": {
    minimum: 1,
    maximum: 100,
    integer: true,
  },

  "arrays.rectangular.defaultLayers": {
    minimum: 1,
    maximum: 100,
    integer: true,
  },

  "arrays.polar.defaultCount": {
    minimum: 2,
    maximum: 360,
    integer: true,
  },

  "arrays.polar.defaultSweepAngle": {
    minimum: 0.000001,
    maximum: Math.PI * 2,
  },

  "snapping.pixelTolerance": {
    minimum: 2,
    maximum: 50,
    integer: true,
  },

  "snapping.worldTolerance": {
    minimum: 0.000001,
    maximum: 10,
  },

  "snapping.grid.defaultIncrement": {
    minimum: 0.001,
    maximum: 1000,
  },

  "snapping.angle.defaultIncrement": {
    minimum: Math.PI / 18000,
    maximum: Math.PI * 2,
  },

  "history.maximumEntries": {
    minimum: 1,
    maximum: 100,
    integer: true,
  },

  "history.mergeWindowMs": {
    minimum: 0,
    maximum: 1000,
    integer: true,
  },

  "interaction.pointer.clickTolerancePx": {
    minimum: 1,
    maximum: 20,
    integer: true,
  },

  "interaction.pointer.dragThresholdPx": {
    minimum: 1,
    maximum: 30,
    integer: true,
  },

  "preview.maximumPreviewUpdateRate": {
    minimum: 15,
    maximum: 60,
    integer: true,
  },
});

/* =========================================================
   SECTION 20 — OVERRIDE VALUE VALIDATION
   ========================================================= */

function validateOverrideValue(path, value) {
  const rule = BASIC_TOOLS_OVERRIDE_LIMITS[path];

  if (!rule || !hasOwn(BASIC_TOOLS_OVERRIDE_LIMITS, path)) {
    return createIssue(path, "Configuration override is not permitted.");
  }

  if (!isFiniteNumber(value)) {
    return createIssue(path, "Value must be a finite number.");
  }

  if (rule.integer === true && !Number.isSafeInteger(value)) {
    return createIssue(path, "Value must be a safe integer.");
  }

  if (value < rule.minimum || value > rule.maximum) {
    return createIssue(
      path,
      `Value must be between ${rule.minimum} and ${rule.maximum}.`,
    );
  }

  return null;
}

/* =========================================================
   SECTION 21 — SAFE OVERRIDE COLLECTION
   ========================================================= */

function collectOverrides(
  overrides,
  issues,
  entries,
  parentPath = "",
  ancestors = new WeakSet(),
  depth = 0,
) {
  if (depth > 12) {
    issues.push(createIssue(parentPath, "Maximum override depth exceeded."));

    return;
  }

  if (!isPlainObject(overrides)) {
    issues.push(
      createIssue(
        parentPath || "configuration",
        "Overrides must be a plain object.",
      ),
    );

    return;
  }

  if (ancestors.has(overrides)) {
    issues.push(
      createIssue(parentPath, "Circular configuration override detected."),
    );

    return;
  }

  ancestors.add(overrides);

  for (const key of Reflect.ownKeys(overrides)) {
    if (typeof key !== "string" || isBlockedKey(key) || key.includes(".")) {
      issues.push(createIssue(parentPath, "Unsupported configuration key."));

      continue;
    }

    const path = parentPath ? `${parentPath}.${key}` : key;

    const descriptor = Object.getOwnPropertyDescriptor(overrides, key);

    if (!descriptor || !hasOwn(descriptor, "value") || !descriptor.enumerable) {
      issues.push(
        createIssue(path, "Configuration accessors are not permitted."),
      );

      continue;
    }

    const value = descriptor.value;

    if (isPlainObject(value)) {
      const knownPrefix = Object.keys(BASIC_TOOLS_OVERRIDE_LIMITS).some(
        (allowedPath) => allowedPath.startsWith(`${path}.`),
      );

      if (!knownPrefix) {
        issues.push(
          createIssue(path, "Configuration section cannot be overridden."),
        );

        continue;
      }

      collectOverrides(value, issues, entries, path, ancestors, depth + 1);

      continue;
    }

    const issue = validateOverrideValue(path, value);

    if (issue) {
      issues.push(issue);
      continue;
    }

    entries.push({
      path,
      value,
    });
  }

  ancestors.delete(overrides);
}

function setConfigurationValue(configuration, path, value) {
  const segments = path.split(".");

  let current = configuration;

  for (let index = 0; index < segments.length - 1; index += 1) {
    current = current[segments[index]];
  }

  current[segments.at(-1)] = value;
}

/* =========================================================
   SECTION 22 — CONFIGURATION STRUCTURE VALIDATION
   ========================================================= */

function validateConfigurationStructure(
  candidate,
  reference,
  issues,
  path = "",
  ancestors = new WeakSet(),
) {
  if (reference !== null && typeof reference === "object") {
    if (
      Array.isArray(reference)
        ? !Array.isArray(candidate)
        : !isPlainObject(candidate)
    ) {
      issues.push(
        createIssue(
          path || "configuration",
          "Invalid configuration structure.",
        ),
      );

      return;
    }

    if (ancestors.has(candidate)) {
      issues.push(createIssue(path, "Circular configuration detected."));

      return;
    }

    ancestors.add(candidate);

    for (const key of Reflect.ownKeys(candidate)) {
      if (
        typeof key !== "string" ||
        !hasOwn(reference, key) ||
        isBlockedKey(key)
      ) {
        issues.push(
          createIssue(path, `Unknown configuration key: ${String(key)}`),
        );
      }
    }

    for (const key of Object.keys(reference)) {
      const childPath = path ? `${path}.${key}` : key;

      const descriptor = Object.getOwnPropertyDescriptor(candidate, key);

      if (
        !descriptor ||
        !hasOwn(descriptor, "value") ||
        !descriptor.enumerable
      ) {
        issues.push(
          createIssue(childPath, "Missing or invalid configuration value."),
        );

        continue;
      }

      validateConfigurationStructure(
        descriptor.value,
        reference[key],
        issues,
        childPath,
        ancestors,
      );
    }

    if (Array.isArray(reference) && candidate.length !== reference.length) {
      issues.push(
        createIssue(path, "Configuration array length cannot change."),
      );
    }

    ancestors.delete(candidate);

    return;
  }

  if (hasOwn(BASIC_TOOLS_OVERRIDE_LIMITS, path)) {
    const issue = validateOverrideValue(path, candidate);

    if (issue) {
      issues.push(issue);
    }

    return;
  }

  if (!Object.is(candidate, reference)) {
    issues.push(
      createIssue(path, "Protected configuration value has changed."),
    );
  }
}

/* =========================================================
   SECTION 23 — RANGE VALIDATION
   ========================================================= */

function validateRange(issues, path, minimum, maximum, defaultValue) {
  if (
    !isFiniteNumber(minimum) ||
    !isFiniteNumber(maximum) ||
    minimum > maximum
  ) {
    issues.push(createIssue(path, "Invalid minimum and maximum range."));

    return;
  }

  if (
    !isFiniteNumber(defaultValue) ||
    defaultValue < minimum ||
    defaultValue > maximum
  ) {
    issues.push(
      createIssue(path, "Default value is outside its permitted range."),
    );
  }
}

/* =========================================================
   SECTION 24 — CROSS-CONFIGURATION VALIDATION
   ========================================================= */

function validateConfigurationRelationships(config, issues) {
  const {
    numeric,
    tolerances,
    sketch,
    transforms,
    objects,
    arrays,
    snapping,
    commands,
    history,
    preview,
    performance,
  } = config;

  const primitives = sketch.primitives;

  validateRange(
    issues,
    "sketch.primitives.line",
    primitives.line.minimumLength,
    primitives.line.maximumLength,
    primitives.line.defaultLength,
  );

  for (const name of ["circle", "arc"]) {
    const primitive = primitives[name];

    validateRange(
      issues,
      `sketch.primitives.${name}.radius`,
      primitive.minimumRadius,
      primitive.maximumRadius,
      primitive.defaultRadius,
    );
  }

  for (const name of ["circle", "arc", "ellipse", "spline"]) {
    const primitive = primitives[name];

    validateRange(
      issues,
      `sketch.primitives.${name}.segments`,
      primitive.minimumSegments,
      primitive.maximumSegments,
      primitive.defaultSegments,
    );

    if (primitive.maximumSegments > preview.maximumPreviewSegments) {
      issues.push(
        createIssue(
          `sketch.primitives.${name}.maximumSegments`,
          "Primitive exceeds preview segment budget.",
        ),
      );
    }
  }

  const ellipse = primitives.ellipse;

  validateRange(
    issues,
    "sketch.primitives.ellipse.majorRadius",
    ellipse.minimumRadius,
    ellipse.maximumRadius,
    ellipse.defaultMajorRadius,
  );

  validateRange(
    issues,
    "sketch.primitives.ellipse.minorRadius",
    ellipse.minimumRadius,
    ellipse.maximumRadius,
    ellipse.defaultMinorRadius,
  );

  if (ellipse.defaultMinorRadius > ellipse.defaultMajorRadius) {
    issues.push(
      createIssue(
        "sketch.primitives.ellipse",
        "Minor radius cannot exceed major radius.",
      ),
    );
  }

  validateRange(
    issues,
    "sketch.primitives.arc.sweepAngle",
    primitives.arc.minimumSweepAngle,
    primitives.arc.maximumSweepAngle,
    primitives.arc.defaultSweepAngle,
  );

  validateRange(
    issues,
    "sketch.primitives.spline.degree",
    primitives.spline.minimumDegree,
    primitives.spline.maximumDegree,
    primitives.spline.defaultDegree,
  );

  if (
    primitives.spline.defaultDegree >= primitives.spline.maximumControlPoints
  ) {
    issues.push(
      createIssue(
        "sketch.primitives.spline.defaultDegree",
        "Spline degree must be below the control-point limit.",
      ),
    );
  }

  validateRange(
    issues,
    "sketch.primitives.offset.distance",
    primitives.offset.minimumDistance,
    primitives.offset.maximumDistance,
    primitives.offset.defaultDistance,
  );

  validateRange(
    issues,
    "transforms.move",
    transforms.move.minimumIncrement,
    transforms.move.maximumIncrement,
    transforms.move.defaultIncrement,
  );

  validateRange(
    issues,
    "transforms.rotate",
    transforms.rotate.minimumIncrement,
    transforms.rotate.maximumIncrement,
    transforms.rotate.defaultIncrement,
  );

  validateRange(
    issues,
    "transforms.scale",
    transforms.scale.minimumFactor,
    transforms.scale.maximumFactor,
    transforms.scale.defaultFactor,
  );

  validateRange(
    issues,
    "snapping.grid",
    snapping.grid.minimumIncrement,
    snapping.grid.maximumIncrement,
    snapping.grid.defaultIncrement,
  );

  validateRange(
    issues,
    "snapping.angle",
    snapping.angle.minimumIncrement,
    snapping.angle.maximumIncrement,
    snapping.angle.defaultIncrement,
  );

  validateRange(
    issues,
    "snapping.pixelTolerance",
    snapping.minimumPixelTolerance,
    snapping.maximumPixelTolerance,
    snapping.pixelTolerance,
  );

  validateRange(
    issues,
    "snapping.worldTolerance",
    snapping.minimumWorldTolerance,
    snapping.maximumWorldTolerance,
    snapping.worldTolerance,
  );

  validateRange(
    issues,
    "arrays.polar.count",
    arrays.polar.minimumCount,
    arrays.polar.maximumCount,
    arrays.polar.defaultCount,
  );

  validateRange(
    issues,
    "arrays.polar.sweepAngle",
    arrays.polar.minimumSweepAngle,
    arrays.polar.maximumSweepAngle,
    arrays.polar.defaultSweepAngle,
  );

  const rectangular = arrays.rectangular;

  for (const dimension of ["Rows", "Columns", "Layers"]) {
    validateRange(
      issues,
      `arrays.rectangular.${dimension}`,
      rectangular[`minimum${dimension}`],
      rectangular[`maximum${dimension}`],
      rectangular[`default${dimension}`],
    );
  }

  const defaultArraySize =
    rectangular.defaultRows *
    rectangular.defaultColumns *
    rectangular.defaultLayers;

  if (defaultArraySize > arrays.maximumGeneratedObjects) {
    issues.push(
      createIssue(
        "arrays.rectangular",
        "Default array exceeds the object generation limit.",
      ),
    );
  }

  if (objects.duplicate.defaultCount > objects.duplicate.maximumCount) {
    issues.push(
      createIssue(
        "objects.duplicate.defaultCount",
        "Default duplicate count exceeds its limit.",
      ),
    );
  }

  if (sketch.maximumEntitiesPerSketch > sketch.maximumEntities) {
    issues.push(
      createIssue(
        "sketch.maximumEntitiesPerSketch",
        "Per-sketch limit exceeds the global entity limit.",
      ),
    );
  }

  if (primitives.polyline.maximumPoints > sketch.maximumPointsPerEntity) {
    issues.push(
      createIssue(
        "sketch.primitives.polyline.maximumPoints",
        "Polyline exceeds the entity point limit.",
      ),
    );
  }

  if (primitives.spline.maximumControlPoints > sketch.maximumPointsPerEntity) {
    issues.push(
      createIssue(
        "sketch.primitives.spline.maximumControlPoints",
        "Spline exceeds the entity point limit.",
      ),
    );
  }

  if (transforms.maximumSelectionSize > objects.maximumObjects) {
    issues.push(
      createIssue(
        "transforms.maximumSelectionSize",
        "Selection limit exceeds the object limit.",
      ),
    );
  }

  if (commands.maximumAffectedObjects > objects.maximumObjects) {
    issues.push(
      createIssue(
        "commands.maximumAffectedObjects",
        "Command exceeds the global object limit.",
      ),
    );
  }

  if (arrays.maximumGeneratedObjects > objects.maximumObjects) {
    issues.push(
      createIssue(
        "arrays.maximumGeneratedObjects",
        "Array generation exceeds the object limit.",
      ),
    );
  }

  if (
    !isPositiveInteger(history.maximumEntries) ||
    history.maximumEntries > 100
  ) {
    issues.push(
      createIssue("history.maximumEntries", "Invalid bounded history limit."),
    );
  }

  if (
    history.maximumTransactionEntries > commands.maximumCommandsPerTransaction
  ) {
    issues.push(
      createIssue(
        "history.maximumTransactionEntries",
        "History transaction exceeds command limit.",
      ),
    );
  }

  if (preview.maximumVerticesPerEntity > preview.maximumPreviewVertices) {
    issues.push(
      createIssue(
        "preview.maximumVerticesPerEntity",
        "Entity vertex limit exceeds global preview budget.",
      ),
    );
  }

  if (
    !isPositiveNumber(tolerances.zeroLength) ||
    tolerances.zeroLength >= numeric.minimumLength
  ) {
    issues.push(
      createIssue(
        "tolerances.zeroLength",
        "Zero-length tolerance must be below minimum length.",
      ),
    );
  }

  if (performance.minimumBenchmarkFPS > performance.targetFPS) {
    issues.push(
      createIssue(
        "performance.minimumBenchmarkFPS",
        "Minimum benchmark exceeds target FPS.",
      ),
    );
  }

  if (commands.executionTimeoutMs > performance.maximumCommandDurationMs) {
    issues.push(
      createIssue(
        "commands.executionTimeoutMs",
        "Command timeout exceeds performance budget.",
      ),
    );
  }
}

/* =========================================================
   SECTION 25 — PUBLIC CONFIGURATION VALIDATOR
   ========================================================= */

export function validateBasicToolsConfig(
  configuration = BASIC_TOOLS_DEFAULT_CONFIG,
) {
  const issues = [];

  try {
    validateConfigurationStructure(
      configuration,
      BASIC_TOOLS_DEFAULT_CONFIG,
      issues,
    );

    if (issues.length === 0) {
      validateConfigurationRelationships(configuration, issues);
    }
  } catch (error) {
    issues.push(
      createIssue(
        "configuration",
        error instanceof Error
          ? error.message
          : "Configuration validation failed.",
      ),
    );
  }

  return deepFreeze({
    valid: issues.length === 0,

    version: BASIC_TOOLS_CONFIG_VERSION,

    issueCount: issues.length,

    issues,
  });
}

/* =========================================================
   SECTION 26 — CONFIGURATION ERROR
   ========================================================= */

export class BasicToolsConfigurationError extends Error {
  constructor(message, issues = []) {
    super(message);

    this.name = "BasicToolsConfigurationError";

    this.issues = deepFreeze(
      issues.map((issue) => ({
        path: issue.path,
        message: issue.message,
      })),
    );
  }
}

/* =========================================================
   SECTION 27 — CONFIGURATION FACTORY
   ========================================================= */

export function createBasicToolsConfig(overrides = EMPTY_OBJECT) {
  const issues = [];

  const entries = [];

  collectOverrides(overrides, issues, entries);

  if (issues.length > 0) {
    throw new BasicToolsConfigurationError(
      "Invalid basic tools configuration overrides.",
      issues,
    );
  }

  const configuration = cloneConfiguration(BASIC_TOOLS_DEFAULT_CONFIG);

  for (const entry of entries) {
    setConfigurationValue(configuration, entry.path, entry.value);
  }

  const validation = validateBasicToolsConfig(configuration);

  if (!validation.valid) {
    throw new BasicToolsConfigurationError(
      "Basic tools configuration validation failed.",
      validation.issues,
    );
  }

  return deepFreeze(configuration);
}

/* =========================================================
   SECTION 28 — SAFE CONFIGURATION FACTORY
   ========================================================= */

export function tryCreateBasicToolsConfig(overrides = EMPTY_OBJECT) {
  try {
    const configuration = createBasicToolsConfig(overrides);

    return deepFreeze({
      success: true,

      configuration,

      issues: [],
    });
  } catch (error) {
    return deepFreeze({
      success: false,

      configuration: null,

      issues:
        error instanceof BasicToolsConfigurationError
          ? error.issues
          : [
              createIssue(
                "configuration",
                error instanceof Error
                  ? error.message
                  : "Configuration creation failed.",
              ),
            ],
    });
  }
}

/* =========================================================
   SECTION 29 — CONFIGURATION ACCESSORS
   ========================================================= */

export function getBasicToolsConfig() {
  return BASIC_TOOLS_DEFAULT_CONFIG;
}

export function getBasicToolsConfigValue(
  path,
  fallback = undefined,
  configuration = BASIC_TOOLS_DEFAULT_CONFIG,
) {
  const value = getConfigurationValue(configuration, path);

  return value === undefined ? fallback : value;
}

export function getBasicToolsConfigSection(
  section,
  configuration = BASIC_TOOLS_DEFAULT_CONFIG,
) {
  if (
    typeof section !== "string" ||
    isBlockedKey(section) ||
    !isPlainObject(configuration) ||
    !hasOwn(configuration, section)
  ) {
    return null;
  }

  return configuration[section];
}

export function getSketchPrimitiveConfig(
  primitive,
  configuration = BASIC_TOOLS_DEFAULT_CONFIG,
) {
  if (typeof primitive !== "string" || isBlockedKey(primitive)) {
    return null;
  }

  const primitives = configuration?.sketch?.primitives;

  if (!isPlainObject(primitives) || !hasOwn(primitives, primitive)) {
    return null;
  }

  return primitives[primitive];
}

export function getTransformToolConfig(
  tool,
  configuration = BASIC_TOOLS_DEFAULT_CONFIG,
) {
  const supportedTools = ["move", "rotate", "scale", "mirror"];

  if (!supportedTools.includes(tool)) {
    return null;
  }

  return configuration?.transforms?.[tool] ?? null;
}

/* =========================================================
   SECTION 30 — CAPABILITY ACCESSORS
   ========================================================= */

export function isBasicToolsCapabilityEnabled(capability) {
  if (
    typeof capability !== "string" ||
    isBlockedKey(capability) ||
    !hasOwn(BASIC_TOOLS_FEATURES, capability)
  ) {
    return false;
  }

  if (BASIC_TOOLS_RESTRICTED_CAPABILITIES.includes(capability)) {
    return false;
  }

  return BASIC_TOOLS_FEATURES[capability] === true;
}

export function isSketchPrimitivePlanned(primitive) {
  return getSketchPrimitiveConfig(primitive)?.planned === true;
}

export function isSketchPrimitiveEnabled(primitive) {
  return (
    isBasicToolsCapabilityEnabled("sketchPrimitiveExecution") &&
    BASIC_TOOLS_SKETCH_CONFIG.enabled &&
    getSketchPrimitiveConfig(primitive)?.enabled === true
  );
}

export function getPlannedSketchPrimitives() {
  return Object.freeze(
    Object.entries(BASIC_TOOLS_SKETCH_CONFIG.primitives)
      .filter(([, configuration]) => configuration.planned === true)
      .map(([name]) => name),
  );
}

export function getEnabledSketchPrimitives() {
  return Object.freeze(
    getPlannedSketchPrimitives().filter(isSketchPrimitiveEnabled),
  );
}

/* =========================================================
   SECTION 31 — WORKSPACE COMPATIBILITY
   ========================================================= */

/**
 * The caller must map the actual Phase 4
 * workspace configuration into this contract.
 *
 * Missing evidence is unverified, not passed.
 *
 * Expected contract:
 *
 * {
 *   coordinates: {
 *     handedness: "right",
 *     upAxis: "Y",
 *     lengthUnit: "mm",
 *     angleUnit: "rad"
 *   },
 *   capabilities: {
 *     exactCadModeling: false,
 *     geometryWorkerExecution: false,
 *     openCascadeExecution: false,
 *     geometryExport: false,
 *     manufacturingValidation: false,
 *     projectPersistence: false,
 *     projectIntegration: false,
 *     backendIntegration: false
 *   },
 *   history: {
 *     maximumEntries: 100
 *   }
 * }
 */

export function validateBasicToolsWorkspaceCompatibility(
  workspace = EMPTY_OBJECT,
) {
  const checks = [];

  function addCheck(id, expected, actual, available, matches) {
    checks.push({
      id,

      expected,

      actual:
        available &&
        (actual === null ||
          typeof actual === "string" ||
          typeof actual === "boolean" ||
          isFiniteNumber(actual))
          ? actual
          : null,

      status: !available ? "unverified" : matches ? "passed" : "failed",
    });
  }

  const expectedCoordinates = {
    handedness: BASIC_TOOLS_COORDINATES.handedness,

    upAxis: BASIC_TOOLS_COORDINATES.upAxis,

    lengthUnit: BASIC_TOOLS_COORDINATES.lengthUnit,

    angleUnit: BASIC_TOOLS_COORDINATES.angleUnit,
  };

  for (const [key, expected] of Object.entries(expectedCoordinates)) {
    const coordinates = workspace?.coordinates;

    const available = isPlainObject(coordinates) && hasOwn(coordinates, key);

    const actual = available ? coordinates[key] : undefined;

    addCheck(
      `coordinates.${key}`,
      expected,
      actual,
      available,
      actual === expected,
    );
  }

  for (const capability of BASIC_TOOLS_RESTRICTED_CAPABILITIES) {
    const capabilities = workspace?.capabilities;

    const available =
      isPlainObject(capabilities) && hasOwn(capabilities, capability);

    const actual = available ? capabilities[capability] : undefined;

    addCheck(
      `capabilities.${capability}`,
      false,
      actual,
      available,
      actual === false,
    );
  }

  const history = workspace?.history;

  const historyAvailable =
    isPlainObject(history) && hasOwn(history, "maximumEntries");

  const historyLimit = historyAvailable ? history.maximumEntries : undefined;

  addCheck(
    "history.maximumEntries",
    `Integer between 1 and ${BASIC_TOOLS_HISTORY_CONFIG.maximumEntries}`,
    historyLimit,
    historyAvailable,
    isPositiveInteger(historyLimit) &&
      historyLimit <= BASIC_TOOLS_HISTORY_CONFIG.maximumEntries,
  );

  const passed = checks.filter((check) => check.status === "passed").length;

  const failed = checks.filter((check) => check.status === "failed").length;

  const unverified = checks.filter(
    (check) => check.status === "unverified",
  ).length;

  return deepFreeze({
    compatible: failed === 0 && unverified === 0,

    hasKnownConflicts: failed > 0,

    status: failed > 0 ? "failed" : unverified > 0 ? "unverified" : "passed",

    summary: {
      total: checks.length,
      passed,
      failed,
      unverified,
    },

    checks,

    /**
     * Compatibility of supplied values does not
     * independently verify actual integration.
     */
    runtimeVerified: false,
  });
}

/* =========================================================
   SECTION 32 — CONFIGURATION DIAGNOSTICS
   ========================================================= */

export function createBasicToolsConfigDiagnostics(
  configuration = BASIC_TOOLS_DEFAULT_CONFIG,
  workspace = EMPTY_OBJECT,
) {
  const validation = validateBasicToolsConfig(configuration);

  const compatibility = validateBasicToolsWorkspaceCompatibility(workspace);

  const features = configuration?.features;

  const restrictions = BASIC_TOOLS_RESTRICTED_CAPABILITIES.map(
    (capability) => ({
      capability,

      expected: false,

      status:
        !isPlainObject(features) || !hasOwn(features, capability)
          ? "unverified"
          : features[capability] === false
            ? "passed"
            : "failed",
    }),
  );

  const restrictionsVerified = restrictions.every(
    (item) => item.status === "passed",
  );

  return deepFreeze({
    version: BASIC_TOOLS_CONFIG_VERSION,

    phase: BASIC_TOOLS_CONFIG_PHASE,

    configurationValid: validation.valid,

    workspaceCompatible: compatibility.compatible,

    restrictionsVerified,

    status:
      !validation.valid ||
      compatibility.hasKnownConflicts ||
      restrictions.some((item) => item.status === "failed")
        ? "failed"
        : !compatibility.compatible || !restrictionsVerified
          ? "unverified"
          : "passed",

    configurationValidation: validation,

    workspaceCompatibility: compatibility,

    restrictions,

    implementation: {
      configurationDelivered: true,

      previewExecutionImplemented: false,

      commandExecutionImplemented: false,

      exactCadImplemented: false,

      runtimeVerified: false,
    },

    phase4AcceptanceVerified: false,

    deferredPhase3StepCount: 5,
  });
}

/* =========================================================
   SECTION 33 — ISOLATED SELF-CHECKS
   ========================================================= */

/**
 * These self-checks verify this module only.
 *
 * They do not verify actual Phase 4 integration,
 * browser behavior or manufacturing accuracy.
 */

export function runBasicToolsConfigSelfChecks() {
  const checks = [];

  function check(id, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        id,

        passed,

        status: passed ? "passed" : "failed",

        message: passed
          ? "Check passed."
          : "Expected condition was not satisfied.",
      });
    } catch (error) {
      checks.push({
        id,

        passed: false,

        status: "failed",

        message:
          error instanceof Error
            ? error.message
            : "Unexpected self-check error.",
      });
    }
  }

  function rejectsOverride(overrides) {
    return tryCreateBasicToolsConfig(overrides).success === false;
  }

  const workspaceFixture = {
    coordinates: {
      handedness: "right",
      upAxis: "Y",
      lengthUnit: "mm",
      angleUnit: "rad",
    },

    capabilities: Object.fromEntries(
      BASIC_TOOLS_RESTRICTED_CAPABILITIES.map((capability) => [
        capability,
        false,
      ]),
    ),

    history: {
      maximumEntries: 100,
    },
  };

  check("config.default-valid", () => validateBasicToolsConfig().valid);

  check("config.root-frozen", () =>
    Object.isFrozen(BASIC_TOOLS_DEFAULT_CONFIG),
  );

  check("config.nested-frozen", () =>
    Object.isFrozen(BASIC_TOOLS_DEFAULT_CONFIG.sketch.primitives.circle),
  );

  check("config.array-frozen", () =>
    Object.isFrozen(BASIC_TOOLS_COORDINATES.supportedPlanes),
  );

  check(
    "coordinates.right-handed",
    () => BASIC_TOOLS_COORDINATES.handedness === "right",
  );

  check("coordinates.y-up", () => BASIC_TOOLS_COORDINATES.upAxis === "Y");

  check(
    "coordinates.millimeters",
    () => BASIC_TOOLS_COORDINATES.lengthUnit === "mm",
  );

  check(
    "coordinates.radians",
    () => BASIC_TOOLS_COORDINATES.angleUnit === "rad",
  );

  check(
    "coordinates.default-plane",
    () => BASIC_TOOLS_COORDINATES.defaultPlane === "XZ",
  );

  check("coordinates.xz-right-handed-basis", () => {
    const { uAxis, vAxis, normal } =
      BASIC_TOOLS_COORDINATES.planeDefinitions.XZ;

    const cross = [
      uAxis[1] * vAxis[2] - uAxis[2] * vAxis[1],

      uAxis[2] * vAxis[0] - uAxis[0] * vAxis[2],

      uAxis[0] * vAxis[1] - uAxis[1] * vAxis[0],
    ];

    return cross.every((value, index) => value === normal[index]);
  });

  check("capability.configuration-enabled", () =>
    isBasicToolsCapabilityEnabled("configuration"),
  );

  check(
    "capability.execution-disabled",
    () => !isBasicToolsCapabilityEnabled("commandExecution"),
  );

  check(
    "capability.unknown-disabled",
    () => !isBasicToolsCapabilityEnabled("unknown-capability"),
  );

  check("capability.restrictions", () =>
    BASIC_TOOLS_RESTRICTED_CAPABILITIES.every(
      (capability) => !isBasicToolsCapabilityEnabled(capability),
    ),
  );

  check("sketch.line-planned", () => isSketchPrimitivePlanned("line"));

  check("sketch.circle-disabled", () => !isSketchPrimitiveEnabled("circle"));

  check(
    "sketch.no-enabled-primitives",
    () => getEnabledSketchPrimitives().length === 0,
  );

  check(
    "sketch.unknown-primitive",
    () => getSketchPrimitiveConfig("unknown") === null,
  );

  check(
    "transform.move-configuration",
    () => getTransformToolConfig("move")?.defaultIncrement === 1,
  );

  check(
    "transform.unknown-tool",
    () => getTransformToolConfig("unknown") === null,
  );

  check("override.valid-numeric-value", () => {
    const config = createBasicToolsConfig({
      snapping: {
        grid: {
          defaultIncrement: 0.5,
        },
      },
    });

    return config.snapping.grid.defaultIncrement === 0.5;
  });

  check("override.original-preserved", () => {
    createBasicToolsConfig({
      snapping: {
        grid: {
          defaultIncrement: 0.5,
        },
      },
    });

    return BASIC_TOOLS_DEFAULT_CONFIG.snapping.grid.defaultIncrement === 1;
  });

  check("override.result-frozen", () =>
    Object.isFrozen(createBasicToolsConfig()),
  );

  check("override.reject-negative-increment", () =>
    rejectsOverride({
      snapping: {
        grid: {
          defaultIncrement: -1,
        },
      },
    }),
  );

  check("override.reject-zero-increment", () =>
    rejectsOverride({
      snapping: {
        grid: {
          defaultIncrement: 0,
        },
      },
    }),
  );

  check("override.reject-nan", () =>
    rejectsOverride({
      snapping: {
        grid: {
          defaultIncrement: NaN,
        },
      },
    }),
  );

  check("override.reject-infinity", () =>
    rejectsOverride({
      snapping: {
        grid: {
          defaultIncrement: Infinity,
        },
      },
    }),
  );

  check("override.reject-string", () =>
    rejectsOverride({
      snapping: {
        grid: {
          defaultIncrement: "1",
        },
      },
    }),
  );

  check("override.reject-fractional-segments", () =>
    rejectsOverride({
      sketch: {
        primitives: {
          circle: {
            defaultSegments: 64.5,
          },
        },
      },
    }),
  );

  check("override.reject-excessive-segments", () =>
    rejectsOverride({
      sketch: {
        primitives: {
          circle: {
            defaultSegments: 10000,
          },
        },
      },
    }),
  );

  check("override.reject-coordinate-change", () =>
    rejectsOverride({
      coordinates: {
        upAxis: "Z",
      },
    }),
  );

  check("override.reject-exact-cad", () =>
    rejectsOverride({
      features: {
        exactCadModeling: true,
      },
    }),
  );

  check("override.reject-backend", () =>
    rejectsOverride({
      features: {
        backendIntegration: true,
      },
    }),
  );

  check("override.reject-unknown-key", () =>
    rejectsOverride({
      unknownConfiguration: true,
    }),
  );

  check("override.reject-prototype-key", () =>
    rejectsOverride(JSON.parse('{"__proto__":{"polluted":true}}')),
  );

  check("override.reject-accessor", () => {
    const overrides = {};

    Object.defineProperty(overrides, "numeric", {
      enumerable: true,

      get() {
        throw new Error("Getter must not execute.");
      },
    });

    return rejectsOverride(overrides);
  });

  check("override.reject-invalid-ellipse", () =>
    rejectsOverride({
      sketch: {
        primitives: {
          ellipse: {
            defaultMajorRadius: 2,
            defaultMinorRadius: 4,
          },
        },
      },
    }),
  );

  check("override.reject-excessive-array", () =>
    rejectsOverride({
      arrays: {
        rectangular: {
          defaultRows: 100,
          defaultColumns: 100,
          defaultLayers: 100,
        },
      },
    }),
  );

  check("override.reject-history-overflow", () =>
    rejectsOverride({
      history: {
        maximumEntries: 101,
      },
    }),
  );

  check(
    "accessor.valid-path",
    () => getBasicToolsConfigValue("coordinates.upAxis") === "Y",
  );

  check(
    "accessor.fallback",
    () => getBasicToolsConfigValue("unknown.path", "fallback") === "fallback",
  );

  check(
    "accessor.blocked-path",
    () => getBasicToolsConfigValue("__proto__.constructor", null) === null,
  );

  check(
    "workspace.missing-unverified",
    () => validateBasicToolsWorkspaceCompatibility().status === "unverified",
  );

  check(
    "workspace.fixture-compatible",
    () => validateBasicToolsWorkspaceCompatibility(workspaceFixture).compatible,
  );

  check(
    "workspace.reject-z-up",
    () =>
      validateBasicToolsWorkspaceCompatibility({
        ...workspaceFixture,

        coordinates: {
          ...workspaceFixture.coordinates,
          upAxis: "Z",
        },
      }).hasKnownConflicts,
  );

  check(
    "workspace.reject-enabled-worker",
    () =>
      validateBasicToolsWorkspaceCompatibility({
        ...workspaceFixture,

        capabilities: {
          ...workspaceFixture.capabilities,
          geometryWorkerExecution: true,
        },
      }).hasKnownConflicts,
  );

  check(
    "workspace.reject-unbounded-history",
    () =>
      validateBasicToolsWorkspaceCompatibility({
        ...workspaceFixture,

        history: {
          maximumEntries: 1000,
        },
      }).hasKnownConflicts,
  );

  check(
    "diagnostics.default-unverified",
    () => createBasicToolsConfigDiagnostics().status === "unverified",
  );

  check(
    "diagnostics.runtime-not-verified",
    () =>
      createBasicToolsConfigDiagnostics(
        BASIC_TOOLS_DEFAULT_CONFIG,
        workspaceFixture,
      ).implementation.runtimeVerified === false,
  );

  check("serialization.json-round-trip", () => {
    const serialized = JSON.stringify(BASIC_TOOLS_DEFAULT_CONFIG);

    const restored = JSON.parse(serialized);

    return validateBasicToolsConfig(restored).valid;
  });

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: BASIC_TOOLS_CONFIG_VERSION,

    phase: BASIC_TOOLS_CONFIG_PHASE,

    diagnosticType: "isolated-configuration-self-checks",

    passed: failed === 0,

    summary: {
      total: checks.length,
      passed,
      failed,

      percentage: checks.length === 0 ? 0 : (passed / checks.length) * 100,
    },

    checks,

    runtimeVerified: false,

    phase4AcceptanceVerified: false,

    deferredPhase3StepCount: 5,
  });
}

/* =========================================================
   SECTION 34 — DEFAULT CONFIGURATION SERVICE
   ========================================================= */

export const basicToolsConfigService = Object.freeze({
  version: BASIC_TOOLS_CONFIG_VERSION,

  phase: BASIC_TOOLS_CONFIG_PHASE,

  defaults: BASIC_TOOLS_DEFAULT_CONFIG,

  metadata: BASIC_TOOLS_METADATA,

  coordinates: BASIC_TOOLS_COORDINATES,

  numeric: BASIC_TOOLS_NUMERIC_CONFIG,

  tolerances: BASIC_TOOLS_TOLERANCES,

  features: BASIC_TOOLS_FEATURES,

  sketch: BASIC_TOOLS_SKETCH_CONFIG,

  transforms: BASIC_TOOLS_TRANSFORM_CONFIG,

  objects: BASIC_TOOLS_OBJECT_CONFIG,

  arrays: BASIC_TOOLS_ARRAY_CONFIG,

  snapping: BASIC_TOOLS_SNAPPING_CONFIG,

  constraints: BASIC_TOOLS_CONSTRAINT_CONFIG,

  commands: BASIC_TOOLS_COMMAND_CONFIG,

  history: BASIC_TOOLS_HISTORY_CONFIG,

  interaction: BASIC_TOOLS_INTERACTION_CONFIG,

  preview: BASIC_TOOLS_PREVIEW_CONFIG,

  performance: BASIC_TOOLS_PERFORMANCE_CONFIG,

  restrictedCapabilities: BASIC_TOOLS_RESTRICTED_CAPABILITIES,

  overrideLimits: BASIC_TOOLS_OVERRIDE_LIMITS,

  get: getBasicToolsConfig,

  getValue: getBasicToolsConfigValue,

  getSection: getBasicToolsConfigSection,

  create: createBasicToolsConfig,

  tryCreate: tryCreateBasicToolsConfig,

  validate: validateBasicToolsConfig,

  getPrimitive: getSketchPrimitiveConfig,

  getTransform: getTransformToolConfig,

  isCapabilityEnabled: isBasicToolsCapabilityEnabled,

  isPrimitivePlanned: isSketchPrimitivePlanned,

  isPrimitiveEnabled: isSketchPrimitiveEnabled,

  getPlannedPrimitives: getPlannedSketchPrimitives,

  getEnabledPrimitives: getEnabledSketchPrimitives,

  validateWorkspace: validateBasicToolsWorkspaceCompatibility,

  diagnose: createBasicToolsConfigDiagnostics,

  runSelfChecks: runBasicToolsConfigSelfChecks,
});

export default basicToolsConfigService;

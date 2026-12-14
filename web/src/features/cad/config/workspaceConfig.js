/**
 * =========================================================
 * JewelCAD Studio
 * Phase 4 — CAD Workspace & Geometry Foundation
 * Step 4.1.1 — CAD Workspace Configuration
 * =========================================================
 *
 * Centralized configuration for independent CAD workspace
 * development using Three.js and React Three Fiber.
 *
 * All dimensional values use millimeters.
 * All internal angular values use radians.
 *
 * Existing application source files are unavailable.
 * This file defines an independent configuration contract.
 * Existing workspaceTokens.js, appConfig.js and Material UI
 * theme integration must be verified before application wiring.
 *
 * No CAD kernel, manufacturing validation or geometry
 * generation capability is enabled by this configuration.
 * =========================================================
 */

export const WORKSPACE_CONFIG_VERSION = "1.0.0";

/* =========================================================
 * 1. Configuration utilities
 * ======================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function deepFreeze(value) {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
}

function cloneValue(value) {
  if (Array.isArray(value)) {
    return value.map(cloneValue);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, cloneValue(entry)]),
    );
  }

  return value;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isPositiveNumber(value) {
  return isFiniteNumber(value) && value > 0;
}

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function isVector3(value) {
  return (
    Array.isArray(value) && value.length === 3 && value.every(isFiniteNumber)
  );
}

function isNumberInRange(value, min, max) {
  return isFiniteNumber(value) && value >= min && value <= max;
}

function isSupportedValue(value, values) {
  return Object.values(values).includes(value);
}

function mergeKnownConfiguration(base, overrides, path = "workspace") {
  if (!isPlainObject(overrides)) {
    throw new TypeError(`${path} overrides must be an object.`);
  }

  const result = cloneValue(base);

  for (const [key, value] of Object.entries(overrides)) {
    if (!Object.prototype.hasOwnProperty.call(base, key)) {
      throw new Error(`Unknown configuration property: ${path}.${key}`);
    }

    const currentValue = base[key];

    if (isPlainObject(currentValue)) {
      result[key] = mergeKnownConfiguration(
        currentValue,
        value,
        `${path}.${key}`,
      );
    } else {
      result[key] = cloneValue(value);
    }
  }

  return result;
}

/* =========================================================
 * 2. Workspace identifiers
 * ======================================================= */

export const WORKSPACE_MODES = deepFreeze({
  PREVIEW: "preview",
  SKETCH: "sketch",
  MODEL: "model",
  INSPECT: "inspect",
  RENDER: "render",
});

export const WORKSPACE_VIEW_MODES = deepFreeze({
  PERSPECTIVE: "perspective",
  ORTHOGRAPHIC: "orthographic",
});

export const WORKSPACE_CAMERA_VIEWS = deepFreeze({
  PERSPECTIVE: "perspective",
  FRONT: "front",
  BACK: "back",
  LEFT: "left",
  RIGHT: "right",
  TOP: "top",
  BOTTOM: "bottom",
  ISOMETRIC: "isometric",
});

export const WORKSPACE_DISPLAY_MODES = deepFreeze({
  SHADED: "shaded",
  WIREFRAME: "wireframe",
  SHADED_EDGES: "shaded-edges",
  XRAY: "xray",
});

export const WORKSPACE_SELECTION_MODES = deepFreeze({
  SINGLE: "single",
  MULTIPLE: "multiple",
  OBJECT: "object",
  FACE: "face",
  EDGE: "edge",
  VERTEX: "vertex",
});

export const WORKSPACE_TRANSFORM_MODES = deepFreeze({
  NONE: "none",
  TRANSLATE: "translate",
  ROTATE: "rotate",
  SCALE: "scale",
});

export const WORKSPACE_TRANSFORM_SPACES = deepFreeze({
  WORLD: "world",
  LOCAL: "local",
});

export const WORKSPACE_PLANES = deepFreeze({
  XY: "xy",
  XZ: "xz",
  YZ: "yz",
});

export const WORKSPACE_QUALITY_LEVELS = deepFreeze({
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
});

export const WORKSPACE_GEOMETRY_SOURCES = deepFreeze({
  NONE: "none",
  PREVIEW_MESH: "preview-mesh",
  CAD_KERNEL: "cad-kernel",
});

export const WORKSPACE_KERNEL_STATES = deepFreeze({
  NOT_INITIALIZED: "not-initialized",
  LOADING: "loading",
  READY: "ready",
  ERROR: "error",
  UNAVAILABLE: "unavailable",
  DISPOSED: "disposed",
});

export const WORKSPACE_STATES = deepFreeze({
  INITIALIZING: "initializing",
  READY: "ready",
  LOADING: "loading",
  ERROR: "error",
  UNAVAILABLE: "unavailable",
  CONTEXT_LOST: "context-lost",
  DISPOSED: "disposed",
});

/* =========================================================
 * 3. Unit configuration
 * ======================================================= */

export const WORKSPACE_UNITS = deepFreeze({
  MILLIMETER: "mm",
  CENTIMETER: "cm",
  METER: "m",
  INCH: "in",
});

export const WORKSPACE_ANGLE_UNITS = deepFreeze({
  RADIANS: "rad",
  DEGREES: "deg",
});

export const WORKSPACE_UNIT_FACTORS = deepFreeze({
  mm: 1,
  cm: 10,
  m: 1000,
  in: 25.4,
});

export function convertWorkspaceLength(
  value,
  fromUnit = WORKSPACE_UNITS.MILLIMETER,
  toUnit = WORKSPACE_UNITS.MILLIMETER,
) {
  if (!isFiniteNumber(value)) {
    throw new TypeError("Length must be a finite number.");
  }

  if (
    !isSupportedValue(fromUnit, WORKSPACE_UNITS) ||
    !isSupportedValue(toUnit, WORKSPACE_UNITS)
  ) {
    throw new Error("Unsupported workspace length unit.");
  }

  const result =
    (value * WORKSPACE_UNIT_FACTORS[fromUnit]) / WORKSPACE_UNIT_FACTORS[toUnit];

  if (!Number.isFinite(result)) {
    throw new RangeError("Converted length exceeds numeric limits.");
  }

  return result;
}

export function degreesToRadians(value) {
  if (!isFiniteNumber(value)) {
    throw new TypeError("Angle must be a finite number.");
  }

  return value * (Math.PI / 180);
}

export function radiansToDegrees(value) {
  if (!isFiniteNumber(value)) {
    throw new TypeError("Angle must be a finite number.");
  }

  const result = value * (180 / Math.PI);

  if (!Number.isFinite(result)) {
    throw new RangeError("Converted angle exceeds numeric limits.");
  }

  return result;
}

/* =========================================================
 * 4. Camera view definitions
 *
 * Three.js uses a Y-up coordinate system.
 * Ground plane: XZ.
 * ======================================================= */

export const WORKSPACE_CAMERA_PRESETS = deepFreeze({
  perspective: {
    projection: WORKSPACE_VIEW_MODES.PERSPECTIVE,
    direction: [1, 0.75, 1],
    up: [0, 1, 0],
    label: "Perspective",
  },

  front: {
    projection: WORKSPACE_VIEW_MODES.ORTHOGRAPHIC,
    direction: [0, 0, 1],
    up: [0, 1, 0],
    label: "Front",
  },

  back: {
    projection: WORKSPACE_VIEW_MODES.ORTHOGRAPHIC,
    direction: [0, 0, -1],
    up: [0, 1, 0],
    label: "Back",
  },

  left: {
    projection: WORKSPACE_VIEW_MODES.ORTHOGRAPHIC,
    direction: [-1, 0, 0],
    up: [0, 1, 0],
    label: "Left",
  },

  right: {
    projection: WORKSPACE_VIEW_MODES.ORTHOGRAPHIC,
    direction: [1, 0, 0],
    up: [0, 1, 0],
    label: "Right",
  },

  top: {
    projection: WORKSPACE_VIEW_MODES.ORTHOGRAPHIC,
    direction: [0, 1, 0],
    up: [0, 0, -1],
    label: "Top",
  },

  bottom: {
    projection: WORKSPACE_VIEW_MODES.ORTHOGRAPHIC,
    direction: [0, -1, 0],
    up: [0, 0, 1],
    label: "Bottom",
  },

  isometric: {
    projection: WORKSPACE_VIEW_MODES.ORTHOGRAPHIC,
    direction: [1, 1, 1],
    up: [0, 1, 0],
    label: "Isometric",
  },
});

/* =========================================================
 * 5. Rendering quality presets
 *
 * These are proposed preview rendering budgets.
 * They are not benchmarked performance guarantees.
 * ======================================================= */

export const WORKSPACE_RENDER_QUALITY_PRESETS = deepFreeze({
  low: {
    pixelRatio: [1, 1],
    antialias: false,
    shadows: false,
    shadowMapSize: 512,
    ambientOcclusion: false,
    environmentReflections: false,
  },

  medium: {
    pixelRatio: [1, 1.5],
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    ambientOcclusion: false,
    environmentReflections: false,
  },

  high: {
    pixelRatio: [1, 2],
    antialias: true,
    shadows: true,
    shadowMapSize: 2048,
    ambientOcclusion: false,
    environmentReflections: false,
  },
});

/* =========================================================
 * 6. Default workspace configuration
 * ======================================================= */

export const DEFAULT_WORKSPACE_CONFIG = deepFreeze({
  version: WORKSPACE_CONFIG_VERSION,

  workspace: {
    name: "JewelCAD Studio Workspace",

    defaultMode: WORKSPACE_MODES.PREVIEW,

    defaultView: WORKSPACE_CAMERA_VIEWS.PERSPECTIVE,

    defaultDisplayMode: WORKSPACE_DISPLAY_MODES.SHADED,

    defaultSelectionMode: WORKSPACE_SELECTION_MODES.OBJECT,

    defaultTransformMode: WORKSPACE_TRANSFORM_MODES.NONE,

    defaultTransformSpace: WORKSPACE_TRANSFORM_SPACES.WORLD,

    defaultConstructionPlane: WORKSPACE_PLANES.XZ,

    coordinateSystem: "right-handed",

    upAxis: "Y",

    origin: [0, 0, 0],
  },

  /* -------------------------------------------------------
   * Units
   * ----------------------------------------------------- */

  units: {
    lengthUnitFactors: WORKSPACE_UNIT_FACTORS,

    internalLengthUnit: WORKSPACE_UNITS.MILLIMETER,

    displayLengthUnit: WORKSPACE_UNITS.MILLIMETER,

    internalAngleUnit: WORKSPACE_ANGLE_UNITS.RADIANS,

    displayAngleUnit: WORKSPACE_ANGLE_UNITS.DEGREES,

    lengthPrecision: 3,

    anglePrecision: 2,

    scalePrecision: 3,

    weightPrecision: 3,
  },

  /* -------------------------------------------------------
   * Viewport
   * ----------------------------------------------------- */

  viewport: {
    enabled: true,

    frameloop: "demand",

    minimumWidth: 320,

    minimumHeight: 280,

    defaultQuality: WORKSPACE_QUALITY_LEVELS.MEDIUM,

    antialias: true,

    alpha: false,

    preserveDrawingBuffer: false,

    powerPreference: "high-performance",

    enableContextRecovery: true,

    showViewCube: true,

    showOrientationGizmo: true,

    showViewportToolbar: true,

    showViewportStatus: true,

    showPerformanceMonitor: false,

    showCoordinates: true,

    respectReducedMotion: true,
  },

  /* -------------------------------------------------------
   * Camera
   *
   * Perspective FOV is expressed in degrees because
   * Three.js PerspectiveCamera expects degrees.
   * ----------------------------------------------------- */

  camera: {
    defaultProjection: WORKSPACE_VIEW_MODES.PERSPECTIVE,

    position: [80, 60, 80],

    target: [0, 0, 0],

    up: [0, 1, 0],

    perspective: {
      fov: 45,
      near: 0.1,
      far: 10000,
      zoom: 1,
    },

    orthographic: {
      viewHeight: 100,
      near: 0.1,
      far: 10000,
      zoom: 1,
    },

    fitToView: {
      paddingFactor: 1.25,
      minimumDistance: 5,
      maximumDistance: 2000,
    },

    transition: {
      enabled: true,
      durationMs: 250,
    },
  },

  /* -------------------------------------------------------
   * Camera controls
   * ----------------------------------------------------- */

  controls: {
    enabled: true,

    enableRotate: true,

    enablePan: true,

    enableZoom: true,

    enableDamping: true,

    dampingFactor: 0.08,

    rotateSpeed: 0.7,

    panSpeed: 0.8,

    zoomSpeed: 0.9,

    minDistance: 1,

    maxDistance: 5000,

    minZoom: 0.05,

    maxZoom: 100,

    minPolarAngle: 0,

    maxPolarAngle: Math.PI,

    screenSpacePanning: true,

    autoRotate: false,
  },

  /* -------------------------------------------------------
   * Grid
   * ----------------------------------------------------- */

  grid: {
    visible: true,

    plane: WORKSPACE_PLANES.XZ,

    position: [0, 0, 0],

    size: 200,

    divisions: 200,

    minorSpacing: 1,

    majorSpacing: 10,

    minorLineWidth: 1,

    majorLineWidth: 1,

    opacity: 0.65,

    fadeDistance: 250,

    fadeStrength: 1,

    infiniteGrid: false,

    followCamera: false,

    showMajorLines: true,

    showMinorLines: true,
  },

  /* -------------------------------------------------------
   * Axes
   * ----------------------------------------------------- */

  axes: {
    visible: true,

    showX: true,

    showY: true,

    showZ: true,

    showLabels: true,

    showOrigin: true,

    length: 30,

    originMarkerSize: 1.5,

    lineWidth: 1,
  },

  /* -------------------------------------------------------
   * Lighting
   *
   * Preview lighting only.
   * ----------------------------------------------------- */

  lighting: {
    ambient: {
      enabled: true,
      intensity: 0.6,
    },

    hemisphere: {
      enabled: true,
      intensity: 0.8,
    },

    key: {
      enabled: true,
      intensity: 2,
      position: [60, 100, 80],
      castShadow: true,
    },

    fill: {
      enabled: true,
      intensity: 0.8,
      position: [-60, 40, 20],
    },

    rim: {
      enabled: true,
      intensity: 1.2,
      position: [0, 50, -80],
    },
  },

  /* -------------------------------------------------------
   * Preview rendering
   * ----------------------------------------------------- */

  rendering: {
    quality: WORKSPACE_QUALITY_LEVELS.MEDIUM,

    exposure: 1,

    toneMapping: "aces-filmic",

    outputColorSpace: "srgb",

    showShadows: true,

    showEdges: false,

    wireframe: false,

    xrayOpacity: 0.2,

    previewMetalness: 0.85,

    previewRoughness: 0.25,

    environmentEnabled: false,

    externalEnvironmentAssets: false,
  },

  /* -------------------------------------------------------
   * Selection
   *
   * Object selection is planned for preview meshes.
   * Exact CAD topology selection remains disabled.
   * ----------------------------------------------------- */

  selection: {
    enabled: true,

    mode: WORKSPACE_SELECTION_MODES.OBJECT,

    allowMultiple: true,

    clearOnEmptyClick: true,

    hoverHighlight: true,

    selectionOutline: true,

    showBoundingBox: false,

    maxSelectedObjects: 100,

    pointerThresholdPx: 5,

    faceSelectionEnabled: false,

    edgeSelectionEnabled: false,

    vertexSelectionEnabled: false,
  },

  /* -------------------------------------------------------
   * Transform controls
   *
   * Preview transforms are not persisted CAD operations.
   * ----------------------------------------------------- */

  transform: {
    enabled: false,

    mode: WORKSPACE_TRANSFORM_MODES.NONE,

    space: WORKSPACE_TRANSFORM_SPACES.WORLD,

    gizmoSize: 1,

    showX: true,

    showY: true,

    showZ: true,

    allowTranslate: false,

    allowRotate: false,

    allowScale: false,

    allowNegativeScale: false,

    minimumScale: 0.001,

    maximumScale: 1000,
  },

  /* -------------------------------------------------------
   * Snapping
   * ----------------------------------------------------- */

  snapping: {
    enabled: false,

    grid: false,

    translation: false,

    rotation: false,

    scale: false,

    vertex: false,

    edge: false,

    midpoint: false,

    center: false,

    intersection: false,

    translationStep: 0.1,

    rotationStep: degreesToRadians(15),

    scaleStep: 0.1,

    pointerTolerancePx: 10,
  },

  /* -------------------------------------------------------
   * Geometry
   *
   * Exact B-rep is the intended future CAD authority.
   * Three.js meshes are derived visual representations.
   * ----------------------------------------------------- */

  geometry: {
    source: WORKSPACE_GEOMETRY_SOURCES.NONE,

    authority: "none",

    intendedAuthority: "exact-brep",

    allowPreviewMeshes: true,

    allowExactGeometry: false,

    allowBooleanOperations: false,

    allowExtrude: false,

    allowRevolve: false,

    allowSweep: false,

    allowLoft: false,

    allowFillet: false,

    allowChamfer: false,

    allowGeometryExport: false,

    allowManufacturingExport: false,

    manufacturingValidated: false,

    previewTessellation: {
      linearDeflection: 0.05,

      angularDeflection: degreesToRadians(10),

      maximumTriangles: 250000,
    },

    feasibility: {
      provisionalFixtureToleranceMm: 0.01,

      manufacturingToleranceVerified: false,
    },
  },

  /* -------------------------------------------------------
   * OpenCascade.js feasibility configuration
   * ----------------------------------------------------- */

  kernel: {
    enabled: false,

    engine: "opencascade.js",

    runtime: "wasm",

    state: WORKSPACE_KERNEL_STATES.NOT_INITIALIZED,

    initializeAutomatically: false,

    workerRequired: true,

    bindingsVerified: false,

    licensingReviewed: false,

    stepExchangeVerified: false,

    memoryBenchmarkVerified: false,

    initializationTimeoutMs: 30000,

    operationTimeoutMs: 60000,

    disposeOnShutdown: true,
  },

  /* -------------------------------------------------------
   * Geometry worker
   * ----------------------------------------------------- */

  worker: {
    enabled: false,

    protocolVersion: 1,

    maxConcurrentOperations: 1,

    maxQueuedOperations: 20,

    requestTimeoutMs: 60000,

    cancellationEnabled: false,

    transferBuffers: true,

    terminateOnDispose: true,
  },

  /* -------------------------------------------------------
   * History
   * ----------------------------------------------------- */

  history: {
    enabled: false,

    maximumEntries: 100,

    undoEnabled: false,

    redoEnabled: false,

    transactionGrouping: true,
  },

  /* -------------------------------------------------------
   * Persistence
   * ----------------------------------------------------- */

  persistence: {
    enabled: false,

    autosaveEnabled: false,

    autosaveIntervalMs: 30000,

    localRecoveryEnabled: false,

    saveProjectEnabled: false,

    restoreProjectEnabled: false,

    geometryCacheEnabled: false,
  },

  /* -------------------------------------------------------
   * Performance budgets
   *
   * Advisory limits for future enforcement.
   * ----------------------------------------------------- */

  performance: {
    targetFps: 60,

    minimumAcceptableFps: 30,

    maxPreviewObjects: 250,

    maxPreviewTriangles: 1000000,

    maxTextureSize: 2048,

    maxPixelRatio: 2,

    disposeUnusedGeometry: true,

    disposeUnusedMaterials: true,

    pauseWhenHidden: true,

    monitorFrameTime: false,
  },

  /* -------------------------------------------------------
   * Input configuration
   * ----------------------------------------------------- */

  input: {
    keyboardEnabled: true,

    mouseEnabled: true,

    touchEnabled: true,

    pointerCaptureEnabled: true,

    preventBrowserContextMenu: false,

    ignoreEditableElements: true,

    ignoreOpenDialogs: true,

    dragThresholdPx: 5,

    doubleClickThresholdMs: 300,
  },

  /* -------------------------------------------------------
   * UI integration
   *
   * No duplicate palette, layout dimensions or theme.
   * Existing workspaceTokens.js remains authoritative
   * after its actual integration contract is verified.
   * ----------------------------------------------------- */

  ui: {
    centralizedTheme: true,

    workspaceTokensRequired: true,

    showTopToolbar: true,

    showLeftToolbar: true,

    showRightPropertiesPanel: true,

    showBottomStatusBar: true,

    showObjectTree: true,

    showLayersPanel: true,

    showHistoryPanel: false,

    showSelectionInformation: true,

    responsivePanels: true,

    keyboardAccessible: true,

    respectReducedMotion: true,
  },

  /* -------------------------------------------------------
   * Feature restrictions
   * ----------------------------------------------------- */

  features: {
    independentViewport: true,

    cameraControls: true,

    workspaceGrid: true,

    orientationAxes: true,

    previewMeshRendering: true,

    previewObjectSelection: true,

    projectIntegration: false,

    projectCreation: false,

    projectSaving: false,

    templateApplication: false,

    exactCadKernel: false,

    cadModelling: false,

    cadImport: false,

    cadExport: false,

    manufacturingValidation: false,

    manufacturingExport: false,

    weightCalculation: false,

    costCalculation: false,

    backendGeometryJobs: false,

    desktopIntegration: false,
  },
});

/* =========================================================
 * 7. Configuration validation
 * ======================================================= */

export function validateWorkspaceConfig(config) {
  const errors = [];

  function requireCondition(condition, message) {
    if (!condition) {
      errors.push(message);
    }
  }

  if (!isPlainObject(config)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Workspace configuration must be an object."]),
    });
  }

  const {
    version,
    workspace,
    units,
    viewport,
    camera,
    controls,
    grid,
    axes,
    lighting,
    rendering,
    selection,
    transform,
    snapping,
    geometry,
    kernel,
    worker,
    history,
    persistence,
    performance,
    input,
    ui,
    features,
  } = config;

  const requiredSections = {
    workspace,
    units,
    viewport,
    camera,
    controls,
    grid,
    axes,
    lighting,
    rendering,
    selection,
    transform,
    snapping,
    geometry,
    kernel,
    worker,
    history,
    persistence,
    performance,
    input,
    ui,
    features,
  };

  requireCondition(
    version === WORKSPACE_CONFIG_VERSION,
    "Unsupported workspace configuration version.",
  );

  for (const [key, value] of Object.entries(requiredSections)) {
    requireCondition(
      isPlainObject(value),
      `Missing or invalid configuration section: ${key}.`,
    );
  }

  if (errors.length > 0) {
    return Object.freeze({
      valid: false,
      errors: Object.freeze(errors),
    });
  }

  /* Validate property structure and primitive types. */

  function validateStructure(reference, candidate, path) {
    for (const [key, expected] of Object.entries(reference)) {
      const currentPath = `${path}.${key}`;

      const actual = candidate[key];

      if (isPlainObject(expected)) {
        if (!isPlainObject(actual)) {
          errors.push(`${currentPath} must be an object.`);

          continue;
        }

        validateStructure(expected, actual, currentPath);
      } else if (Array.isArray(expected)) {
        requireCondition(
          isVector3(actual),
          `${currentPath} must contain three finite numbers.`,
        );
      } else {
        requireCondition(
          typeof actual === typeof expected,
          `${currentPath} has an invalid value type.`,
        );

        if (typeof expected === "number") {
          requireCondition(
            isFiniteNumber(actual),
            `${currentPath} must be finite.`,
          );
        }
      }
    }

    for (const key of Object.keys(candidate)) {
      requireCondition(
        Object.prototype.hasOwnProperty.call(reference, key),
        `Unknown property: ${path}.${key}.`,
      );
    }
  }

  validateStructure(DEFAULT_WORKSPACE_CONFIG, config, "workspaceConfig");

  if (errors.length > 0) {
    return Object.freeze({
      valid: false,
      errors: Object.freeze(errors),
    });
  }

  /* Workspace */

  requireCondition(
    workspace.coordinateSystem === "right-handed",
    "Workspace must use right-handed coordinates.",
  );

  requireCondition(
    workspace.upAxis === "Y",
    "Workspace must use the Y-up convention.",
  );

  requireCondition(
    workspace.defaultMode === WORKSPACE_MODES.PREVIEW,
    "Only preview mode is enabled in this phase.",
  );

  requireCondition(
    isSupportedValue(workspace.defaultView, WORKSPACE_CAMERA_VIEWS),
    "Invalid default camera view.",
  );

  requireCondition(
    isSupportedValue(workspace.defaultDisplayMode, WORKSPACE_DISPLAY_MODES),
    "Invalid workspace display mode.",
  );

  requireCondition(
    workspace.defaultSelectionMode === WORKSPACE_SELECTION_MODES.OBJECT,
    "Exact topology selection is unavailable.",
  );

  requireCondition(
    workspace.defaultTransformMode === WORKSPACE_TRANSFORM_MODES.NONE,
    "Workspace transforms are not enabled.",
  );

  requireCondition(
    isSupportedValue(
      workspace.defaultTransformSpace,
      WORKSPACE_TRANSFORM_SPACES,
    ),
    "Invalid transform coordinate space.",
  );

  requireCondition(
    isSupportedValue(workspace.defaultConstructionPlane, WORKSPACE_PLANES),
    "Invalid construction plane.",
  );

  /* Units */

  requireCondition(
    units.internalLengthUnit === "mm",
    "Internal dimensional units must be millimeters.",
  );

  requireCondition(
    units.internalAngleUnit === "rad",
    "Internal angular units must be radians.",
  );

  requireCondition(
    isSupportedValue(units.displayLengthUnit, WORKSPACE_UNITS),
    "Invalid display length unit.",
  );

  requireCondition(
    isSupportedValue(units.displayAngleUnit, WORKSPACE_ANGLE_UNITS),
    "Invalid display angle unit.",
  );

  for (const key of [
    "lengthPrecision",
    "anglePrecision",
    "scalePrecision",
    "weightPrecision",
  ]) {
    requireCondition(
      Number.isInteger(units[key]) && isNumberInRange(units[key], 0, 8),
      `Invalid unit precision: ${key}.`,
    );
  }

  /* Viewport */

  requireCondition(
    ["always", "demand", "never"].includes(viewport.frameloop),
    "Invalid viewport frameloop.",
  );

  requireCondition(
    isPositiveInteger(viewport.minimumWidth) &&
      isPositiveInteger(viewport.minimumHeight),
    "Invalid minimum viewport dimensions.",
  );

  requireCondition(
    isSupportedValue(viewport.defaultQuality, WORKSPACE_QUALITY_LEVELS),
    "Invalid viewport quality level.",
  );

  requireCondition(
    ["default", "high-performance", "low-power"].includes(
      viewport.powerPreference,
    ),
    "Invalid WebGL power preference.",
  );

  /* Camera */

  requireCondition(
    isSupportedValue(camera.defaultProjection, WORKSPACE_VIEW_MODES),
    "Invalid camera projection.",
  );

  requireCondition(
    camera.position.some((value, index) => value !== camera.target[index]),
    "Camera position must differ from its target.",
  );

  requireCondition(
    Math.hypot(...camera.up) > 0,
    "Camera up vector cannot be zero.",
  );

  requireCondition(
    isNumberInRange(camera.perspective.fov, 1, 179),
    "Invalid perspective field of view.",
  );

  for (const projection of [camera.perspective, camera.orthographic]) {
    requireCondition(
      isPositiveNumber(projection.near) && projection.far > projection.near,
      "Invalid camera clipping planes.",
    );

    requireCondition(
      isPositiveNumber(projection.zoom),
      "Camera zoom must be positive.",
    );
  }

  requireCondition(
    isPositiveNumber(camera.orthographic.viewHeight),
    "Orthographic view height must be positive.",
  );

  requireCondition(
    camera.fitToView.paddingFactor >= 1,
    "Fit-to-view padding must be at least 1.",
  );

  requireCondition(
    isPositiveNumber(camera.fitToView.minimumDistance) &&
      camera.fitToView.maximumDistance >= camera.fitToView.minimumDistance,
    "Invalid fit-to-view distance limits.",
  );

  requireCondition(
    camera.transition.durationMs >= 0,
    "Camera transition duration cannot be negative.",
  );

  /* Controls */

  requireCondition(
    isNumberInRange(controls.dampingFactor, 0, 1),
    "Invalid camera damping factor.",
  );

  requireCondition(
    isPositiveNumber(controls.minDistance) &&
      controls.maxDistance > controls.minDistance,
    "Invalid camera distance limits.",
  );

  requireCondition(
    isPositiveNumber(controls.minZoom) && controls.maxZoom >= controls.minZoom,
    "Invalid camera zoom limits.",
  );

  requireCondition(
    isNumberInRange(controls.minPolarAngle, 0, Math.PI) &&
      isNumberInRange(controls.maxPolarAngle, controls.minPolarAngle, Math.PI),
    "Invalid camera polar angle limits.",
  );

  for (const key of ["rotateSpeed", "panSpeed", "zoomSpeed"]) {
    requireCondition(
      isPositiveNumber(controls[key]),
      `Invalid camera control speed: ${key}.`,
    );
  }

  /* Grid */

  requireCondition(
    isSupportedValue(grid.plane, WORKSPACE_PLANES),
    "Invalid grid plane.",
  );

  requireCondition(
    isPositiveNumber(grid.size) && isPositiveInteger(grid.divisions),
    "Invalid grid dimensions.",
  );

  requireCondition(
    isPositiveNumber(grid.minorSpacing) &&
      grid.majorSpacing >= grid.minorSpacing,
    "Invalid grid spacing.",
  );

  requireCondition(
    Math.abs(grid.size / grid.divisions - grid.minorSpacing) < 1e-9,
    "Grid divisions must match minor spacing.",
  );

  requireCondition(
    isNumberInRange(grid.opacity, 0, 1),
    "Grid opacity must be between 0 and 1.",
  );

  requireCondition(
    isPositiveNumber(grid.fadeDistance) && grid.fadeStrength >= 0,
    "Invalid grid fade settings.",
  );

  /* Axes */

  requireCondition(
    isPositiveNumber(axes.length) &&
      isPositiveNumber(axes.originMarkerSize) &&
      isPositiveNumber(axes.lineWidth),
    "Invalid workspace axes configuration.",
  );

  /* Lighting */

  for (const light of Object.values(lighting)) {
    requireCondition(
      light.intensity >= 0,
      "Light intensity cannot be negative.",
    );
  }

  /* Rendering */

  requireCondition(
    isSupportedValue(rendering.quality, WORKSPACE_QUALITY_LEVELS),
    "Invalid rendering quality.",
  );

  requireCondition(
    ["none", "linear", "reinhard", "cineon", "aces-filmic"].includes(
      rendering.toneMapping,
    ),
    "Unsupported tone mapping mode.",
  );

  requireCondition(
    rendering.outputColorSpace === "srgb",
    "Unsupported output color space.",
  );

  requireCondition(
    isPositiveNumber(rendering.exposure),
    "Invalid rendering exposure.",
  );

  for (const key of ["xrayOpacity", "previewMetalness", "previewRoughness"]) {
    requireCondition(
      isNumberInRange(rendering[key], 0, 1),
      `Invalid rendering property: ${key}.`,
    );
  }

  /* Selection */

  requireCondition(
    selection.mode === WORKSPACE_SELECTION_MODES.OBJECT,
    "Only object selection is currently supported.",
  );

  requireCondition(
    isPositiveInteger(selection.maxSelectedObjects),
    "Invalid selection limit.",
  );

  requireCondition(
    selection.pointerThresholdPx >= 0,
    "Invalid selection pointer threshold.",
  );

  /* Transform */

  requireCondition(
    transform.mode === WORKSPACE_TRANSFORM_MODES.NONE,
    "Transform operations remain disabled.",
  );

  requireCondition(
    isSupportedValue(transform.space, WORKSPACE_TRANSFORM_SPACES),
    "Invalid transform space.",
  );

  requireCondition(
    isPositiveNumber(transform.gizmoSize),
    "Invalid transform gizmo size.",
  );

  requireCondition(
    isPositiveNumber(transform.minimumScale) &&
      transform.maximumScale >= transform.minimumScale,
    "Invalid transform scale limits.",
  );

  /* Snapping */

  requireCondition(
    isPositiveNumber(snapping.translationStep) &&
      isPositiveNumber(snapping.rotationStep) &&
      snapping.rotationStep <= Math.PI * 2 &&
      isPositiveNumber(snapping.scaleStep),
    "Invalid snapping increments.",
  );

  requireCondition(
    isPositiveNumber(snapping.pointerTolerancePx),
    "Invalid snapping pointer tolerance.",
  );

  /* Geometry */

  requireCondition(
    [
      WORKSPACE_GEOMETRY_SOURCES.NONE,
      WORKSPACE_GEOMETRY_SOURCES.PREVIEW_MESH,
    ].includes(geometry.source),
    "Exact CAD geometry is unavailable.",
  );

  requireCondition(
    geometry.authority === "none",
    "Preview meshes cannot become CAD authority.",
  );

  requireCondition(
    geometry.intendedAuthority === "exact-brep",
    "Invalid intended CAD geometry authority.",
  );

  requireCondition(
    isPositiveNumber(geometry.previewTessellation.linearDeflection) &&
      isPositiveNumber(geometry.previewTessellation.angularDeflection) &&
      isPositiveInteger(geometry.previewTessellation.maximumTriangles),
    "Invalid preview tessellation configuration.",
  );

  requireCondition(
    isPositiveNumber(geometry.feasibility.provisionalFixtureToleranceMm),
    "Invalid provisional fixture tolerance.",
  );

  /* Kernel and worker */

  requireCondition(
    kernel.engine === "opencascade.js" && kernel.runtime === "wasm",
    "Invalid planned CAD kernel configuration.",
  );

  requireCondition(
    kernel.state === WORKSPACE_KERNEL_STATES.NOT_INITIALIZED,
    "CAD kernel has not been initialized.",
  );

  requireCondition(
    isPositiveInteger(kernel.initializationTimeoutMs) &&
      isPositiveInteger(kernel.operationTimeoutMs),
    "Invalid CAD kernel timeout.",
  );

  requireCondition(
    isPositiveInteger(worker.protocolVersion) &&
      isPositiveInteger(worker.maxConcurrentOperations) &&
      isPositiveInteger(worker.maxQueuedOperations) &&
      isPositiveInteger(worker.requestTimeoutMs),
    "Invalid geometry worker configuration.",
  );

  /* History and persistence */

  requireCondition(
    isPositiveInteger(history.maximumEntries),
    "Invalid history capacity.",
  );

  requireCondition(
    isPositiveInteger(persistence.autosaveIntervalMs),
    "Invalid autosave interval.",
  );

  /* Performance */

  requireCondition(
    isPositiveNumber(performance.targetFps) &&
      isPositiveNumber(performance.minimumAcceptableFps) &&
      performance.minimumAcceptableFps <= performance.targetFps,
    "Invalid performance frame-rate targets.",
  );

  for (const key of [
    "maxPreviewObjects",
    "maxPreviewTriangles",
    "maxTextureSize",
  ]) {
    requireCondition(
      isPositiveInteger(performance[key]),
      `Invalid performance limit: ${key}.`,
    );
  }

  requireCondition(
    isNumberInRange(performance.maxPixelRatio, 1, 4),
    "Invalid maximum device pixel ratio.",
  );

  /* Input */

  requireCondition(
    input.dragThresholdPx >= 0 &&
      isPositiveInteger(input.doubleClickThresholdMs),
    "Invalid pointer interaction configuration.",
  );

  /* UI */

  requireCondition(
    ui.centralizedTheme === true && ui.workspaceTokensRequired === true,
    "Centralized theme and workspace tokens are required.",
  );

  /* Unsupported capabilities must remain disabled. */

  const restrictedFlags = [
    [kernel, "enabled"],
    [kernel, "initializeAutomatically"],
    [kernel, "bindingsVerified"],
    [kernel, "licensingReviewed"],
    [kernel, "stepExchangeVerified"],
    [kernel, "memoryBenchmarkVerified"],

    [worker, "enabled"],
    [worker, "cancellationEnabled"],

    [geometry, "allowExactGeometry"],
    [geometry, "allowBooleanOperations"],
    [geometry, "allowExtrude"],
    [geometry, "allowRevolve"],
    [geometry, "allowSweep"],
    [geometry, "allowLoft"],
    [geometry, "allowFillet"],
    [geometry, "allowChamfer"],
    [geometry, "allowGeometryExport"],
    [geometry, "allowManufacturingExport"],
    [geometry, "manufacturingValidated"],

    [geometry.feasibility, "manufacturingToleranceVerified"],

    [selection, "faceSelectionEnabled"],
    [selection, "edgeSelectionEnabled"],
    [selection, "vertexSelectionEnabled"],

    [transform, "enabled"],
    [transform, "allowTranslate"],
    [transform, "allowRotate"],
    [transform, "allowScale"],

    [snapping, "enabled"],
    [snapping, "grid"],
    [snapping, "translation"],
    [snapping, "rotation"],
    [snapping, "scale"],
    [snapping, "vertex"],
    [snapping, "edge"],
    [snapping, "midpoint"],
    [snapping, "center"],
    [snapping, "intersection"],

    [history, "enabled"],
    [history, "undoEnabled"],
    [history, "redoEnabled"],

    [persistence, "enabled"],
    [persistence, "autosaveEnabled"],
    [persistence, "localRecoveryEnabled"],
    [persistence, "saveProjectEnabled"],
    [persistence, "restoreProjectEnabled"],
    [persistence, "geometryCacheEnabled"],

    [rendering, "environmentEnabled"],
    [rendering, "externalEnvironmentAssets"],
  ];

  for (const [section, key] of restrictedFlags) {
    requireCondition(
      section[key] === false,
      `Unsupported capability must remain disabled: ${key}.`,
    );
  }

  const restrictedFeatures = [
    "projectIntegration",
    "projectCreation",
    "projectSaving",
    "templateApplication",
    "exactCadKernel",
    "cadModelling",
    "cadImport",
    "cadExport",
    "manufacturingValidation",
    "manufacturingExport",
    "weightCalculation",
    "costCalculation",
    "backendGeometryJobs",
    "desktopIntegration",
  ];

  for (const key of restrictedFeatures) {
    requireCondition(
      features[key] === false,
      `Unsupported feature must remain disabled: ${key}.`,
    );
  }

  return Object.freeze({
    valid: errors.length === 0,
    errors: Object.freeze(errors),
  });
}

/* =========================================================
 * 8. Configuration factory
 * ======================================================= */

export function createWorkspaceConfig(overrides = {}) {
  const configuration = mergeKnownConfiguration(
    DEFAULT_WORKSPACE_CONFIG,
    overrides,
  );

  const validation = validateWorkspaceConfig(configuration);

  if (!validation.valid) {
    throw new Error(
      ["Invalid CAD workspace configuration:", ...validation.errors].join("\n"),
    );
  }

  return deepFreeze(configuration);
}

/* =========================================================
 * 9. Default configuration instance
 * ======================================================= */

export const workspaceConfig = createWorkspaceConfig();

/* =========================================================
 * 10. Camera preset utilities
 * ======================================================= */

export function getWorkspaceCameraPreset(
  view = WORKSPACE_CAMERA_VIEWS.PERSPECTIVE,
) {
  if (!isSupportedValue(view, WORKSPACE_CAMERA_VIEWS)) {
    throw new Error(`Unsupported camera view: ${view}`);
  }

  return WORKSPACE_CAMERA_PRESETS[view];
}

export function getWorkspaceCameraPosition(
  view = WORKSPACE_CAMERA_VIEWS.PERSPECTIVE,
  distance = 100,
  target = [0, 0, 0],
) {
  if (!isPositiveNumber(distance)) {
    throw new RangeError("Camera distance must be positive.");
  }

  if (!isVector3(target)) {
    throw new TypeError("Camera target must be a valid Vector3.");
  }

  const preset = getWorkspaceCameraPreset(view);

  const direction = preset.direction;

  const magnitude = Math.hypot(...direction);

  const position = direction.map(
    (value, index) => target[index] + (value / magnitude) * distance,
  );

  if (!isVector3(position)) {
    throw new RangeError("Camera position exceeds numeric limits.");
  }

  return Object.freeze(position);
}

/* =========================================================
 * 11. Rendering quality utilities
 * ======================================================= */

export function getWorkspaceRenderQuality(
  quality = WORKSPACE_QUALITY_LEVELS.MEDIUM,
) {
  if (!isSupportedValue(quality, WORKSPACE_QUALITY_LEVELS)) {
    throw new Error(`Unsupported rendering quality: ${quality}`);
  }

  return WORKSPACE_RENDER_QUALITY_PRESETS[quality];
}

export function resolveWorkspacePixelRatio(
  devicePixelRatio = 1,
  quality = WORKSPACE_QUALITY_LEVELS.MEDIUM,
  config = workspaceConfig,
) {
  if (!isPositiveNumber(devicePixelRatio)) {
    throw new TypeError("Device pixel ratio must be positive.");
  }

  const preset = getWorkspaceRenderQuality(quality);

  const [minimum, maximum] = preset.pixelRatio;

  const upperLimit = Math.min(maximum, config.performance.maxPixelRatio);

  return Math.min(Math.max(devicePixelRatio, minimum), upperLimit);
}

/* =========================================================
 * 12. Viewport renderer configuration
 *
 * Intended for future React Three Fiber Canvas.
 * ======================================================= */

export function getWorkspaceRendererOptions(config = workspaceConfig) {
  const quality = getWorkspaceRenderQuality(config.rendering.quality);

  return Object.freeze({
    antialias: config.viewport.antialias && quality.antialias,

    alpha: config.viewport.alpha,

    powerPreference: config.viewport.powerPreference,

    preserveDrawingBuffer: config.viewport.preserveDrawingBuffer,
  });
}

export function getWorkspaceCanvasOptions(config = workspaceConfig) {
  const quality = getWorkspaceRenderQuality(config.rendering.quality);

  const [minimumDpr, maximumDpr] = quality.pixelRatio;

  return deepFreeze({
    frameloop: config.viewport.frameloop,

    dpr: [minimumDpr, Math.min(maximumDpr, config.performance.maxPixelRatio)],

    shadows: config.rendering.showShadows && quality.shadows,

    gl: {
      ...getWorkspaceRendererOptions(config),
    },

    camera: {
      position: [...config.camera.position],

      up: [...config.camera.up],

      fov: config.camera.perspective.fov,

      near: config.camera.perspective.near,

      far: config.camera.perspective.far,

      zoom: config.camera.perspective.zoom,
    },
  });
}

/* =========================================================
 * 13. Camera control options
 * ======================================================= */

export function getWorkspaceControlOptions(
  config = workspaceConfig,
  { reducedMotion = false } = {},
) {
  const controls = config.controls;

  return deepFreeze({
    enabled: controls.enabled,

    enableRotate: controls.enableRotate,

    enablePan: controls.enablePan,

    enableZoom: controls.enableZoom,

    enableDamping: controls.enableDamping && !reducedMotion,

    dampingFactor: controls.dampingFactor,

    rotateSpeed: controls.rotateSpeed,

    panSpeed: controls.panSpeed,

    zoomSpeed: controls.zoomSpeed,

    minDistance: controls.minDistance,

    maxDistance: controls.maxDistance,

    minZoom: controls.minZoom,

    maxZoom: controls.maxZoom,

    minPolarAngle: controls.minPolarAngle,

    maxPolarAngle: controls.maxPolarAngle,

    screenSpacePanning: controls.screenSpacePanning,

    autoRotate: controls.autoRotate && !reducedMotion,

    target: [...config.camera.target],
  });
}

/* =========================================================
 * 14. Grid utilities
 * ======================================================= */

export function getWorkspaceGridRotation(plane = WORKSPACE_PLANES.XZ) {
  switch (plane) {
    case WORKSPACE_PLANES.XZ:
      return Object.freeze([0, 0, 0]);

    case WORKSPACE_PLANES.XY:
      return Object.freeze([Math.PI / 2, 0, 0]);

    case WORKSPACE_PLANES.YZ:
      return Object.freeze([0, 0, Math.PI / 2]);

    default:
      throw new Error(`Unsupported grid plane: ${plane}`);
  }
}

export function getWorkspaceGridOptions(config = workspaceConfig) {
  const grid = config.grid;

  return deepFreeze({
    visible: grid.visible,

    size: grid.size,

    divisions: grid.divisions,

    position: [...grid.position],

    rotation: [...getWorkspaceGridRotation(grid.plane)],

    minorSpacing: grid.minorSpacing,

    majorSpacing: grid.majorSpacing,

    opacity: grid.opacity,

    fadeDistance: grid.fadeDistance,

    fadeStrength: grid.fadeStrength,

    infiniteGrid: grid.infiniteGrid,

    followCamera: grid.followCamera,

    showMajorLines: grid.showMajorLines,

    showMinorLines: grid.showMinorLines,
  });
}

/* =========================================================
 * 15. Formatting utilities
 * ======================================================= */

export function formatWorkspaceLength(
  valueInMillimeters,
  {
    unit = workspaceConfig.units.displayLengthUnit,

    precision = workspaceConfig.units.lengthPrecision,

    locale = "en-IN",

    includeUnit = true,
  } = {},
) {
  if (!Number.isInteger(precision) || !isNumberInRange(precision, 0, 8)) {
    throw new RangeError("Invalid length display precision.");
  }

  const converted = convertWorkspaceLength(
    valueInMillimeters,
    WORKSPACE_UNITS.MILLIMETER,
    unit,
  );

  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
    useGrouping: false,
  }).format(Object.is(converted, -0) ? 0 : converted);

  return includeUnit ? `${formatted} ${unit}` : formatted;
}

export function formatWorkspaceAngle(
  valueInRadians,
  {
    unit = workspaceConfig.units.displayAngleUnit,

    precision = workspaceConfig.units.anglePrecision,

    locale = "en-IN",

    includeUnit = true,
  } = {},
) {
  if (!isFiniteNumber(valueInRadians)) {
    throw new TypeError("Angle must be a finite number.");
  }

  if (!isSupportedValue(unit, WORKSPACE_ANGLE_UNITS)) {
    throw new Error("Unsupported angular display unit.");
  }

  if (!Number.isInteger(precision) || !isNumberInRange(precision, 0, 8)) {
    throw new RangeError("Invalid angle display precision.");
  }

  const value =
    unit === WORKSPACE_ANGLE_UNITS.DEGREES
      ? radiansToDegrees(valueInRadians)
      : valueInRadians;

  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
    useGrouping: false,
  }).format(Object.is(value, -0) ? 0 : value);

  if (!includeUnit) {
    return formatted;
  }

  return unit === WORKSPACE_ANGLE_UNITS.DEGREES
    ? `${formatted}°`
    : `${formatted} rad`;
}

/* =========================================================
 * 16. Feature availability
 *
 * Configuration flags express development intent.
 * They do not prove that a component is implemented.
 * ======================================================= */

export function isWorkspaceFeatureConfigured(
  feature,
  config = workspaceConfig,
) {
  return (
    Object.prototype.hasOwnProperty.call(config.features, feature) &&
    config.features[feature] === true
  );
}

export function getWorkspaceConfiguredFeatures(config = workspaceConfig) {
  return Object.freeze(
    Object.entries(config.features)
      .filter(([, configured]) => configured)
      .map(([feature]) => feature),
  );
}

export function getWorkspaceDisabledFeatures(config = workspaceConfig) {
  return Object.freeze(
    Object.entries(config.features)
      .filter(([, configured]) => !configured)
      .map(([feature]) => feature),
  );
}

/* =========================================================
 * 17. Integration diagnostics
 * ======================================================= */

export function getWorkspaceConfigDiagnostics(config = workspaceConfig) {
  const validation = validateWorkspaceConfig(config);

  if (!validation.valid) {
    return deepFreeze({
      version: WORKSPACE_CONFIG_VERSION,

      configurationValid: false,

      errors: [...validation.errors],

      runtimeVerified: false,
    });
  }

  return deepFreeze({
    version: WORKSPACE_CONFIG_VERSION,

    configurationValid: true,

    errors: [],

    developmentMode: "independent-preview-workspace",

    coordinateSystem: config.workspace.coordinateSystem,

    upAxis: config.workspace.upAxis,

    internalLengthUnit: config.units.internalLengthUnit,

    internalAngleUnit: config.units.internalAngleUnit,

    geometryAuthority: config.geometry.authority,

    intendedGeometryAuthority: config.geometry.intendedAuthority,

    configuredFeatures: [...getWorkspaceConfiguredFeatures(config)],

    disabledFeatures: [...getWorkspaceDisabledFeatures(config)],

    kernel: {
      engine: config.kernel.engine,

      runtime: config.kernel.runtime,

      enabled: config.kernel.enabled,

      state: config.kernel.state,

      feasibilityVerified: false,
    },

    verification: {
      existingSourceInspected: false,

      workspaceTokensIntegrationVerified: false,

      appConfigIntegrationVerified: false,

      materialUiThemeVerified: false,

      threeJsIntegrationVerified: false,

      reactThreeFiberIntegrationVerified: false,

      viewportRenderingVerified: false,

      cameraControlsVerified: false,

      gridRenderingVerified: false,

      objectSelectionVerified: false,

      workerProtocolVerified: false,

      exactGeometryVerified: false,

      manufacturingValidationVerified: false,

      productionBuildVerified: false,

      runtimeVerified: false,
    },

    deferredPhase3Steps: [
      {
        step: "3.1.3",
        file: "project.schema.js",
        status: "deferred",
      },

      {
        step: "3.4.1",
        file: "Projects.jsx",
        status: "deferred",
      },

      {
        step: "3.4.6",
        file: "AppRoutes.jsx",
        status: "deferred",
      },

      {
        step: "3.4.7",
        file: "navigationConfig.js",
        status: "deferred",
      },

      {
        step: "3.4.8",
        file: "Dashboard.jsx",
        status: "deferred",
      },
    ],
  });
}

/* =========================================================
 * 18. Default export
 * ======================================================= */

export default workspaceConfig;

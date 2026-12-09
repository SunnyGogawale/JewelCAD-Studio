import env, { resolvePublicAssetUrl } from './env.js';

// ============================================================
// JEWELCAD STUDIO
// Phase 1 - Step 1.2.7
// Centralized Immutable Application Configuration
// ============================================================

// ============================================================
// 01. CONFIGURATION UTILITIES
// ============================================================

function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
    return value;
  }

  for (const nestedValue of Object.values(value)) {
    deepFreeze(nestedValue);
  }

  return Object.freeze(value);
}

const MB = 1024 * 1024;

const DAY_MS = 24 * 60 * 60 * 1000;

const DEG_TO_RAD = Math.PI / 180;

const RAD_TO_DEG = 180 / Math.PI;

const toBytes = (megabytes) => megabytes * MB;

const toRadians = (degrees) => degrees * DEG_TO_RAD;

// ============================================================
// 02. APPLICATION CONFIGURATION
// ============================================================

export const applicationConfig = deepFreeze({
  name: env.VITE_APP_NAME,

  shortName: env.VITE_APP_SHORT_NAME,

  version: env.VITE_APP_VERSION,

  description: env.VITE_APP_DESCRIPTION,

  environment: env.VITE_APP_ENV,

  locale: env.VITE_APP_LOCALE,

  timezone: env.VITE_APP_TIMEZONE,

  currency: env.VITE_APP_CURRENCY,

  basePath: env.VITE_APP_BASE_PATH,

  runtime: {
    mode: env.MODE,

    isDevelopment: env.DEV,

    isProduction: env.PROD,

    isTest: env.TEST,

    isStaging: env.STAGING,

    isServerRendering: env.SSR,
  },
});

// ============================================================
// 03. APPLICATION FEATURE FLAGS
// ============================================================

export const featureConfig = deepFreeze({
  authentication: env.VITE_ENABLE_AUTH,

  backendApi: env.VITE_ENABLE_BACKEND_API,

  mockData: env.VITE_ENABLE_MOCK_DATA,

  projectManagement: env.VITE_ENABLE_PROJECT_MANAGEMENT,

  cadWorkspace: env.VITE_ENABLE_CAD_WORKSPACE,

  cadKernel: env.VITE_ENABLE_CAD_KERNEL,

  ringDesigner: env.VITE_ENABLE_RING_DESIGNER,

  gemstoneLibrary: env.VITE_ENABLE_GEMSTONE_LIBRARY,

  settingBuilder: env.VITE_ENABLE_SETTING_BUILDER,

  manufacturingValidation: env.VITE_ENABLE_MANUFACTURING_VALIDATION,

  weightCalculator: env.VITE_ENABLE_WEIGHT_CALCULATOR,

  costCalculator: env.VITE_ENABLE_COST_CALCULATOR,

  cadImport: env.VITE_ENABLE_CAD_IMPORT,

  cadExport: env.VITE_ENABLE_CAD_EXPORT,

  projectVersioning: env.VITE_ENABLE_PROJECT_VERSIONING,

  collaboration: env.VITE_ENABLE_COLLABORATION,

  aiAssistant: env.VITE_ENABLE_AI_ASSISTANT,

  desktopIntegration: env.VITE_ENABLE_DESKTOP_INTEGRATION,

  viewport3D: env.VITE_ENABLE_3D_VIEWPORT,

  geometryWorker: env.VITE_ENABLE_GEOMETRY_WORKER,

  geometryCache: env.VITE_ENABLE_GEOMETRY_CACHE,

  localRecovery: env.VITE_ENABLE_LOCAL_RECOVERY,

  autosave: env.VITE_ENABLE_AUTOSAVE,

  lazyLoading: env.VITE_ENABLE_LAZY_LOADING,

  performanceMonitoring: env.VITE_ENABLE_PERFORMANCE_MONITORING,

  externalAssets: env.VITE_ENABLE_EXTERNAL_ASSETS,

  publicProjectSharing: env.VITE_ENABLE_PUBLIC_PROJECT_SHARING,

  localPreferences: env.VITE_ENABLE_LOCAL_PREFERENCES,

  devtools: env.VITE_ENABLE_DEVTOOLS,
});

// ============================================================
// 04. API CONFIGURATION
// ============================================================

export const apiConfig = deepFreeze({
  enabled: env.VITE_ENABLE_BACKEND_API,

  baseURL: env.VITE_API_BASE_URL,

  timeout: env.VITE_API_TIMEOUT_MS,

  withCredentials: env.VITE_API_WITH_CREDENTIALS,

  headers: {
    Accept: 'application/json',
  },

  retry: {
    count: env.VITE_API_RETRY_COUNT,

    delayMs: env.VITE_API_RETRY_DELAY_MS,

    methods: ['GET', 'HEAD', 'OPTIONS'],

    statusCodes: [408, 429, 500, 502, 503, 504],

    respectRetryAfter: true,
  },

  pagination: {
    defaultPage: 1,

    defaultPageSize: env.VITE_API_DEFAULT_PAGE_SIZE,

    maxPageSize: env.VITE_API_MAX_PAGE_SIZE,

    pageSizeOptions: [10, 25, 50, 100].filter((size) => size <= env.VITE_API_MAX_PAGE_SIZE),
  },
});

// ============================================================
// 05. ROUTING CONFIGURATION
// ============================================================

export const routingConfig = deepFreeze({
  basePath: env.VITE_APP_BASE_PATH,

  basename: env.VITE_APP_BASE_PATH === '/' ? '/' : env.VITE_APP_BASE_PATH.replace(/\/$/, ''),

  defaultRoute: env.VITE_DEFAULT_ROUTE,

  loginRoute: env.VITE_LOGIN_ROUTE,

  notFoundRoute: env.VITE_NOT_FOUND_ROUTE,

  authenticationEnabled: env.VITE_ENABLE_AUTH,
});

// ============================================================
// 06. MATERIAL UI THEME CONFIGURATION
// ============================================================

export const themeConfig = deepFreeze({
  defaultMode: env.VITE_DEFAULT_THEME,

  supportedModes: ['light', 'dark', 'system'],

  enableThemeSwitcher: env.VITE_ENABLE_THEME_SWITCHER,

  persistTheme: env.VITE_PERSIST_THEME,

  responsive: env.VITE_ENABLE_RESPONSIVE_LAYOUT,

  animations: {
    enabled: env.VITE_ENABLE_UI_ANIMATIONS,

    respectReducedMotion: env.VITE_RESPECT_REDUCED_MOTION,

    duration: {
      shortest: 150,

      shorter: 200,

      standard: 300,

      complex: 375,
    },
  },

  typography: {
    fontFamily: env.VITE_DEFAULT_FONT_FAMILY,

    fontSize: 14,

    fontWeightLight: 300,

    fontWeightRegular: 400,

    fontWeightMedium: 500,

    fontWeightBold: 700,
  },

  shape: {
    borderRadius: env.VITE_DEFAULT_BORDER_RADIUS,
  },

  layout: {
    sidebarWidth: env.VITE_DEFAULT_SIDEBAR_WIDTH,

    collapsedSidebarWidth: env.VITE_COLLAPSED_SIDEBAR_WIDTH,

    headerHeight: 64,

    mobileHeaderHeight: 56,

    footerHeight: 32,

    workspaceToolbarHeight: 48,

    workspaceLeftPanelWidth: 72,

    workspaceRightPanelWidth: 320,

    workspaceBottomPanelHeight: 220,

    minimumViewportWidth: 320,
  },

  breakpoints: {
    xs: 0,

    sm: 600,

    md: 900,

    lg: 1200,

    xl: 1536,
  },
});

// ============================================================
// 07. CAD KERNEL CONFIGURATION
// ============================================================

export const kernelConfig = deepFreeze({
  enabled: env.VITE_ENABLE_CAD_KERNEL,

  engine: env.VITE_CAD_KERNEL_ENGINE,

  version: env.VITE_CAD_KERNEL_VERSION,

  protocolVersion: env.VITE_CAD_PROTOCOL_VERSION,

  featureSchemaVersion: env.VITE_CAD_FEATURE_SCHEMA_VERSION,

  lazyLoad: env.VITE_CAD_KERNEL_LAZY_LOAD,

  initializationTimeoutMs: env.VITE_CAD_KERNEL_INIT_TIMEOUT_MS,

  features: {
    exactGeometry: env.VITE_CAD_ENABLE_EXACT_GEOMETRY,

    booleanOperations: env.VITE_CAD_ENABLE_BOOLEAN_OPERATIONS,

    parametricFeatures: env.VITE_CAD_ENABLE_PARAMETRIC_FEATURES,
  },

  validation: {
    validateOperationResults: env.VITE_CAD_VALIDATE_OPERATION_RESULTS,

    preserveLastValidGeometry: env.VITE_CAD_PRESERVE_LAST_VALID_GEOMETRY,
  },

  geometryAuthority: {
    exactGeometry: 'brep',

    renderingGeometry: 'triangle-mesh',

    featureGraph: 'parametric-feature-graph',

    meshIsAuthoritative: false,
  },
});

// ============================================================
// 08. OPENCASCADE WEBASSEMBLY CONFIGURATION
// ============================================================

export const wasmConfig = deepFreeze({
  enabled: env.VITE_ENABLE_CAD_KERNEL && env.VITE_CAD_KERNEL_ENGINE === 'opencascade',

  basePath: env.VITE_CAD_WASM_BASE_PATH,

  baseURL: resolvePublicAssetUrl(env.VITE_CAD_WASM_BASE_PATH),

  wasmFile: env.VITE_CAD_WASM_FILE,

  loaderFile: env.VITE_CAD_WASM_LOADER_FILE,

  wasmURL: resolvePublicAssetUrl(`${env.VITE_CAD_WASM_BASE_PATH}${env.VITE_CAD_WASM_FILE}`),

  loaderURL: resolvePublicAssetUrl(
    `${env.VITE_CAD_WASM_BASE_PATH}${env.VITE_CAD_WASM_LOADER_FILE}`,
  ),

  threads: {
    enabled: env.VITE_CAD_WASM_ENABLE_THREADS,

    requiresCrossOriginIsolation: env.VITE_ENABLE_CAD_KERNEL && env.VITE_CAD_WASM_ENABLE_THREADS,
  },

  simd: {
    enabled: env.VITE_CAD_WASM_ENABLE_SIMD,
  },

  memory: {
    initialMB: env.VITE_CAD_WASM_INITIAL_MEMORY_MB,

    maximumMB: env.VITE_CAD_WASM_MAX_MEMORY_MB,

    initialBytes: toBytes(env.VITE_CAD_WASM_INITIAL_MEMORY_MB),

    maximumBytes: toBytes(env.VITE_CAD_WASM_MAX_MEMORY_MB),

    pageSizeBytes: 65536,

    initialPages: toBytes(env.VITE_CAD_WASM_INITIAL_MEMORY_MB) / 65536,

    maximumPages: toBytes(env.VITE_CAD_WASM_MAX_MEMORY_MB) / 65536,
  },

  initializationTimeoutMs: env.VITE_CAD_KERNEL_INIT_TIMEOUT_MS,

  // Runtime compatibility must be verified during
  // the OpenCascade feasibility phase.

  feasibility: {
    status: 'pending',

    verifiedBuild: false,

    verifiedBindings: false,

    verifiedLicense: false,

    verifiedMemoryConfiguration: false,

    verifiedStepExchange: false,

    verifiedThreadSupport: false,
  },
});

// ============================================================
// 09. GEOMETRY WEB WORKER CONFIGURATION
// ============================================================

export const workerConfig = deepFreeze({
  enabled: env.VITE_ENABLE_GEOMETRY_WORKER,

  type: 'module',

  protocolVersion: env.VITE_CAD_PROTOCOL_VERSION,

  timeout: {
    initializationMs: env.VITE_GEOMETRY_WORKER_INIT_TIMEOUT_MS,

    operationMs: env.VITE_GEOMETRY_WORKER_OPERATION_TIMEOUT_MS,

    exportMs: env.VITE_GEOMETRY_WORKER_EXPORT_TIMEOUT_MS,
  },

  queue: {
    maximumSize: env.VITE_GEOMETRY_WORKER_MAX_QUEUE_SIZE,

    maximumConcurrentJobs: env.VITE_GEOMETRY_WORKER_MAX_CONCURRENT_JOBS,
  },

  restart: {
    enabled: env.VITE_GEOMETRY_WORKER_AUTO_RESTART,

    maximumAttempts: env.VITE_GEOMETRY_WORKER_MAX_RESTARTS,

    delayMs: env.VITE_GEOMETRY_WORKER_RESTART_DELAY_MS,
  },

  cancellation: {
    enabled: env.VITE_GEOMETRY_WORKER_ENABLE_CANCELLATION,
  },

  transferBuffers: env.VITE_GEOMETRY_WORKER_TRANSFER_BUFFERS,

  discardStaleResults: env.VITE_GEOMETRY_WORKER_DISCARD_STALE_RESULTS,

  diagnostics: env.VITE_ENABLE_WORKER_DIAGNOSTICS,
});

// ============================================================
// 10. MEASUREMENT AND UNIT CONFIGURATION
// ============================================================

export const measurementConfig = deepFreeze({
  canonical: {
    length: env.VITE_CAD_LENGTH_UNIT,

    angle: env.VITE_CAD_ANGLE_UNIT,

    area: env.VITE_CAD_AREA_UNIT,

    volume: env.VITE_CAD_VOLUME_UNIT,

    mass: env.VITE_CAD_MASS_UNIT,

    density: env.VITE_CAD_DENSITY_UNIT,

    gemstoneWeight: env.VITE_CAD_GEMSTONE_WEIGHT_UNIT,
  },

  display: {
    length: env.VITE_CAD_DISPLAY_LENGTH_UNIT,

    angle: env.VITE_CAD_DISPLAY_ANGLE_UNIT,

    supportedLengthUnits: ['mm', 'cm', 'in'],

    supportedAngleUnits: ['deg', 'rad'],
  },

  precision: {
    length: env.VITE_CAD_LENGTH_DECIMAL_PLACES,

    angle: env.VITE_CAD_ANGLE_DECIMAL_PLACES,

    area: env.VITE_CAD_AREA_DECIMAL_PLACES,

    volume: env.VITE_CAD_VOLUME_DECIMAL_PLACES,

    weight: env.VITE_CAD_WEIGHT_DECIMAL_PLACES,

    currency: env.VITE_CAD_CURRENCY_DECIMAL_PLACES,
  },

  conversion: {
    millimetersPerCentimeter: 10,

    millimetersPerMeter: 1000,

    millimetersPerInch: 25.4,

    squareMillimetersPerSquareCentimeter: 100,

    cubicMillimetersPerCubicCentimeter: 1000,

    gramsPerKilogram: 1000,

    gramsPerCarat: 0.2,

    caratsPerGram: 5,

    degreesToRadians: DEG_TO_RAD,

    radiansToDegrees: RAD_TO_DEG,
  },

  // Display rounding must not modify stored geometry.

  roundGeometryInternally: false,
});

// ============================================================
// 11. GEOMETRY TOLERANCE CONFIGURATION
// ============================================================

export const toleranceConfig = deepFreeze({
  geometryMm: env.VITE_CAD_GEOMETRY_TOLERANCE_MM,

  linearMm: env.VITE_CAD_LINEAR_TOLERANCE_MM,

  angularRad: env.VITE_CAD_ANGULAR_TOLERANCE_RAD,

  pointMergeMm: env.VITE_CAD_POINT_MERGE_TOLERANCE_MM,

  curveJoinMm: env.VITE_CAD_CURVE_JOIN_TOLERANCE_MM,

  referenceDimensionMm: env.VITE_CAD_REFERENCE_DIMENSION_TOLERANCE_MM,

  referenceVolumeMm3: env.VITE_CAD_REFERENCE_VOLUME_TOLERANCE_MM3,

  minimumFeatureSizeMm: env.VITE_CAD_MIN_FEATURE_SIZE_MM,

  maximumModelDimensionMm: env.VITE_CAD_MAX_MODEL_DIMENSION_MM,

  // Engineering defaults are not manufacturing certification.

  manufacturingCertified: false,
});

// ============================================================
// 12. TESSELLATION CONFIGURATION
// ============================================================

const tessellationPresets = {
  preview: {
    linearDeflectionMm: env.VITE_CAD_PREVIEW_LINEAR_DEFLECTION_MM,

    angularDeflectionRad: env.VITE_CAD_PREVIEW_ANGULAR_DEFLECTION_RAD,
  },

  low: {
    linearDeflectionMm: env.VITE_CAD_PREVIEW_LINEAR_DEFLECTION_MM,

    angularDeflectionRad: env.VITE_CAD_PREVIEW_ANGULAR_DEFLECTION_RAD,
  },

  medium: {
    linearDeflectionMm: env.VITE_CAD_TESSELLATION_LINEAR_DEFLECTION_MM,

    angularDeflectionRad: env.VITE_CAD_TESSELLATION_ANGULAR_DEFLECTION_RAD,
  },

  high: {
    linearDeflectionMm: env.VITE_CAD_HIGH_QUALITY_LINEAR_DEFLECTION_MM,

    angularDeflectionRad: env.VITE_CAD_HIGH_QUALITY_ANGULAR_DEFLECTION_RAD,
  },

  export: {
    linearDeflectionMm: env.VITE_CAD_EXPORT_LINEAR_DEFLECTION_MM,

    angularDeflectionRad: env.VITE_CAD_EXPORT_ANGULAR_DEFLECTION_RAD,
  },
};

export const tessellationConfig = deepFreeze({
  defaultQuality: env.VITE_CAD_TESSELLATION_QUALITY,

  relative: env.VITE_CAD_TESSELLATION_RELATIVE,

  computeNormals: env.VITE_CAD_TESSELLATION_COMPUTE_NORMALS,

  maximumVertices: env.VITE_CAD_MAX_MESH_VERTICES,

  maximumTriangles: env.VITE_CAD_MAX_MESH_TRIANGLES,

  presets: tessellationPresets,

  activePreset: tessellationPresets[env.VITE_CAD_TESSELLATION_QUALITY],

  buffers: {
    positionArrayType: 'Float32Array',

    normalArrayType: 'Float32Array',

    indexArrayType: 'Uint32Array',

    transferOwnership: env.VITE_GEOMETRY_WORKER_TRANSFER_BUFFERS,
  },
});

// ============================================================
// 13. WEBGL AND THREE.JS CONFIGURATION
// ============================================================

export const webglConfig = deepFreeze({
  enabled: env.VITE_ENABLE_3D_VIEWPORT,

  requireWebGL2: env.VITE_REQUIRE_WEBGL2,

  renderer: {
    antialias: env.VITE_WEBGL_ANTIALIAS,

    alpha: env.VITE_WEBGL_ALPHA,

    preserveDrawingBuffer: env.VITE_WEBGL_PRESERVE_DRAWING_BUFFER,

    powerPreference: env.VITE_WEBGL_POWER_PREFERENCE,
  },

  pixelRatio: {
    minimum: env.VITE_WEBGL_MIN_DPR,

    maximum: env.VITE_WEBGL_MAX_DPR,

    range: [env.VITE_WEBGL_MIN_DPR, env.VITE_WEBGL_MAX_DPR],
  },

  shadows: {
    enabled: env.VITE_WEBGL_ENABLE_SHADOWS,
  },

  toneMapping: {
    enabled: env.VITE_WEBGL_ENABLE_TONE_MAPPING,

    exposure: env.VITE_WEBGL_EXPOSURE,
  },

  contextRecovery: {
    enabled: env.VITE_WEBGL_ENABLE_CONTEXT_RECOVERY,
  },

  renderMode: env.VITE_VIEWPORT_RENDER_MODE,

  targetFps: env.VITE_VIEWPORT_TARGET_FPS,

  targetFrameTimeMs: 1000 / env.VITE_VIEWPORT_TARGET_FPS,

  adaptiveQuality: env.VITE_ENABLE_ADAPTIVE_RENDER_QUALITY,

  instancing: env.VITE_ENABLE_VIEWPORT_INSTANCING,
});

// ============================================================
// 14. CAD CAMERA CONFIGURATION
// ============================================================

export const cameraConfig = deepFreeze({
  type: env.VITE_CAD_DEFAULT_CAMERA,

  perspective: {
    fov: env.VITE_CAD_CAMERA_FOV,

    near: env.VITE_CAD_CAMERA_NEAR,

    far: env.VITE_CAD_CAMERA_FAR,
  },

  orthographic: {
    near: env.VITE_CAD_CAMERA_NEAR,

    far: env.VITE_CAD_CAMERA_FAR,

    initialViewHeightMm: 50,
  },

  position: [
    env.VITE_CAD_CAMERA_POSITION_X,

    env.VITE_CAD_CAMERA_POSITION_Y,

    env.VITE_CAD_CAMERA_POSITION_Z,
  ],

  target: [
    env.VITE_CAD_CAMERA_TARGET_X,

    env.VITE_CAD_CAMERA_TARGET_Y,

    env.VITE_CAD_CAMERA_TARGET_Z,
  ],

  controls: {
    minimumDistance: env.VITE_CAD_CAMERA_MIN_DISTANCE,

    maximumDistance: env.VITE_CAD_CAMERA_MAX_DISTANCE,

    enableDamping: env.VITE_CAD_CAMERA_ENABLE_DAMPING,

    dampingFactor: env.VITE_CAD_CAMERA_DAMPING_FACTOR,

    enablePan: env.VITE_CAD_CAMERA_ENABLE_PAN,

    enableRotate: env.VITE_CAD_CAMERA_ENABLE_ROTATE,

    enableZoom: env.VITE_CAD_CAMERA_ENABLE_ZOOM,
  },

  coordinateSystem: {
    handedness: 'right',

    upAxis: 'Z',

    upVector: [0, 0, 1],

    // Three.js camera and controls must explicitly
    // apply this Z-up coordinate convention.
  },

  standardViews: {
    front: [0, -1, 0],

    back: [0, 1, 0],

    top: [0, 0, 1],

    bottom: [0, 0, -1],

    left: [-1, 0, 0],

    right: [1, 0, 0],

    isometric: [1, -1, 1],
  },
});

// ============================================================
// 15. GRID AND SNAPPING CONFIGURATION
// ============================================================

export const gridConfig = deepFreeze({
  visible: env.VITE_CAD_SHOW_GRID,

  showAxes: env.VITE_CAD_SHOW_AXES,

  showOrigin: env.VITE_CAD_SHOW_ORIGIN,

  showViewCube: env.VITE_CAD_SHOW_VIEW_CUBE,

  plane: 'XY',

  sizeMm: env.VITE_CAD_GRID_SIZE_MM,

  divisions: env.VITE_CAD_GRID_DIVISIONS,

  majorIntervalMm: env.VITE_CAD_GRID_MAJOR_INTERVAL_MM,

  minorIntervalMm: env.VITE_CAD_GRID_SIZE_MM / env.VITE_CAD_GRID_DIVISIONS,

  axisColors: {
    x: '#EF4444',

    y: '#22C55E',

    z: '#3B82F6',
  },

  snapping: {
    gridEnabled: env.VITE_CAD_ENABLE_GRID_SNAP,

    objectEnabled: env.VITE_CAD_ENABLE_OBJECT_SNAP,

    angleEnabled: env.VITE_CAD_ENABLE_ANGLE_SNAP,

    positionMm: env.VITE_CAD_POSITION_SNAP_MM,

    rotationDeg: env.VITE_CAD_ROTATION_SNAP_DEG,

    rotationRad: toRadians(env.VITE_CAD_ROTATION_SNAP_DEG),

    scale: env.VITE_CAD_SCALE_SNAP,

    tolerancePx: env.VITE_CAD_SNAP_TOLERANCE_PX,
  },
});

// ============================================================
// 16. CAD WORKSPACE CONFIGURATION
// ============================================================

export const workspaceConfig = deepFreeze({
  enabled: env.VITE_ENABLE_CAD_WORKSPACE,

  defaultTool: env.VITE_CAD_DEFAULT_TOOL,

  selection: {
    multiSelection: env.VITE_CAD_ENABLE_MULTI_SELECTION,

    highlight: env.VITE_CAD_ENABLE_OBJECT_HIGHLIGHT,

    outline: env.VITE_CAD_ENABLE_SELECTION_OUTLINE,
  },

  transform: {
    gizmoEnabled: env.VITE_CAD_ENABLE_TRANSFORM_GIZMO,

    defaultSpace: 'world',

    defaultMode: 'translate',

    minimumScale: 0.000001,
  },

  history: {
    enabled: env.VITE_CAD_ENABLE_UNDO_REDO,

    maximumEntries: env.VITE_CAD_HISTORY_LIMIT,
  },

  limits: {
    maximumObjects: env.VITE_CAD_MAX_PROJECT_OBJECTS,

    maximumFeatures: env.VITE_CAD_MAX_FEATURE_COUNT,
  },

  keyboardShortcuts: env.VITE_CAD_ENABLE_KEYBOARD_SHORTCUTS,

  confirmDelete: env.VITE_CAD_CONFIRM_DELETE,

  panels: {
    objectExplorer: env.VITE_CAD_ENABLE_OBJECT_EXPLORER,

    properties: env.VITE_CAD_ENABLE_PROPERTIES_PANEL,

    layers: env.VITE_CAD_ENABLE_LAYER_PANEL,

    statusBar: env.VITE_CAD_ENABLE_STATUS_BAR,
  },

  persistence: {
    layout: env.VITE_PERSIST_WORKSPACE_LAYOUT,

    camera: env.VITE_PERSIST_CAMERA_PREFERENCES,

    grid: env.VITE_PERSIST_GRID_PREFERENCES,
  },

  unsavedChangesWarning: env.VITE_ENABLE_UNSAVED_CHANGES_WARNING,
});

// ============================================================
// 17. GEOMETRY CACHE CONFIGURATION
// ============================================================

export const geometryCacheConfig = deepFreeze({
  enabled: env.VITE_ENABLE_GEOMETRY_CACHE,

  maximumEntries: env.VITE_GEOMETRY_CACHE_MAX_ENTRIES,

  maximumBytes: env.VITE_GEOMETRY_CACHE_MAX_BYTES,

  ttlMs: env.VITE_GEOMETRY_CACHE_TTL_MS,

  schemaVersion: env.VITE_GEOMETRY_CACHE_SCHEMA_VERSION,

  evictionPolicy: 'LRU',

  invalidateOn: {
    featureChange: true,

    parameterChange: true,

    toleranceChange: true,

    tessellationChange: true,

    kernelVersionChange: true,

    schemaVersionChange: true,

    projectClose: true,

    logout: true,
  },

  persistNativeKernelHandles: false,

  persistDerivedMesh: false,
});

// ============================================================
// 18. TANSTACK REACT QUERY CONFIGURATION
// ============================================================

export const queryConfig = deepFreeze({
  defaultOptions: {
    queries: {
      staleTime: env.VITE_QUERY_STALE_TIME_MS,

      gcTime: env.VITE_QUERY_GC_TIME_MS,

      retry: env.VITE_QUERY_RETRY_COUNT,

      retryDelay: env.VITE_QUERY_RETRY_DELAY_MS,

      refetchOnWindowFocus: env.VITE_QUERY_REFETCH_ON_WINDOW_FOCUS,

      refetchOnReconnect: env.VITE_QUERY_REFETCH_ON_RECONNECT,

      refetchOnMount: env.VITE_QUERY_REFETCH_ON_MOUNT,

      networkMode: 'online',

      structuralSharing: true,
    },

    mutations: {
      retry: env.VITE_QUERY_MUTATION_RETRY_COUNT,

      networkMode: 'online',
    },
  },

  devtools: {
    enabled:
      env.DEV &&
      env.VITE_ENABLE_DEVTOOLS &&
      env.VITE_QUERY_ENABLE_DEVTOOLS &&
      env.VITE_ENABLE_QUERY_DEVTOOLS,

    initialIsOpen: false,

    buttonPosition: 'bottom-right',
  },

  // Cache must be isolated between authenticated users.

  clearOnLogout: true,

  clearOnUserChange: true,

  persistSensitiveQueries: false,
});

// ============================================================
// 19. INDEXEDDB CONFIGURATION
// ============================================================

export const indexedDbConfig = deepFreeze({
  enabled: env.VITE_ENABLE_LOCAL_RECOVERY,

  name: env.VITE_INDEXEDDB_NAME,

  version: env.VITE_INDEXEDDB_VERSION,

  stores: {
    projects: env.VITE_INDEXEDDB_PROJECT_STORE,

    recovery: env.VITE_INDEXEDDB_RECOVERY_STORE,

    preferences: env.VITE_INDEXEDDB_PREFERENCES_STORE,
  },

  schemaVersion: env.VITE_RECOVERY_SCHEMA_VERSION,

  storage: {
    maximumMB: env.VITE_RECOVERY_MAX_STORAGE_MB,

    maximumBytes: toBytes(env.VITE_RECOVERY_MAX_STORAGE_MB),
  },

  namespaceByUser: true,

  persistAuthenticationTokens: false,

  persistNativeKernelHandles: false,

  persistRawWebAssemblyMemory: false,
});

// ============================================================
// 20. LOCAL RECOVERY CONFIGURATION
// ============================================================

export const recoveryConfig = deepFreeze({
  enabled: env.VITE_ENABLE_LOCAL_RECOVERY,

  schemaVersion: env.VITE_RECOVERY_SCHEMA_VERSION,

  maximumProjects: env.VITE_RECOVERY_MAX_PROJECTS,

  maximumRevisionsPerProject: env.VITE_RECOVERY_MAX_REVISIONS_PER_PROJECT,

  maximumStorageMB: env.VITE_RECOVERY_MAX_STORAGE_MB,

  maximumStorageBytes: toBytes(env.VITE_RECOVERY_MAX_STORAGE_MB),

  retentionDays: env.VITE_RECOVERY_RETENTION_DAYS,

  retentionMs: env.VITE_RECOVERY_RETENTION_DAYS * DAY_MS,

  promptOnStartup: env.VITE_RECOVERY_PROMPT_ON_STARTUP,

  clearOnLogout: env.VITE_RECOVERY_CLEAR_ON_LOGOUT,

  validateBeforeRestore: true,

  preserveLastValidRevision: true,

  restoreAsDraft: true,

  overwriteApprovedRevision: false,

  automaticRecoveryExport: false,

  storageType: 'indexeddb',

  authoritativeStorage: false,
});

// ============================================================
// 21. AUTOSAVE CONFIGURATION
// ============================================================

export const autosaveConfig = deepFreeze({
  enabled: env.VITE_ENABLE_AUTOSAVE,

  intervalMs: env.VITE_AUTOSAVE_INTERVAL_MS,

  debounceMs: env.VITE_AUTOSAVE_DEBOUNCE_MS,

  onlyWhenDirty: env.VITE_AUTOSAVE_ONLY_WHEN_DIRTY,

  destinations: {
    local: env.VITE_AUTOSAVE_LOCAL_ENABLED,

    remote: env.VITE_AUTOSAVE_REMOTE_ENABLED,
  },

  retry: {
    maximumAttempts: env.VITE_AUTOSAVE_MAX_RETRY_COUNT,

    delayMs: env.VITE_AUTOSAVE_RETRY_DELAY_MS,
  },

  warnOnUnsavedChanges: env.VITE_ENABLE_UNSAVED_CHANGES_WARNING,

  saveOnVisibilityChange: true,

  allowConcurrentSaves: false,

  discardStaleSaveResults: true,

  saveFeatureGraph: true,

  saveProjectMetadata: true,

  saveWorkspacePreferences: true,

  saveDerivedMesh: false,

  saveNativeKernelHandles: false,

  // Remote revision conflicts must be resolved
  // before replacing a newer revision.

  conflictStrategy: 'reject-and-reconcile',

  approvedRevisionWritable: false,
});

// ============================================================
// 22. JEWELLERY DESIGN CONFIGURATION
// ============================================================

export const jewelleryConfig = deepFreeze({
  defaultCategory: env.VITE_JEWELLERY_DEFAULT_CATEGORY,

  defaultMaterialId: env.VITE_JEWELLERY_DEFAULT_MATERIAL_ID || null,

  categories: ['ring', 'earring', 'pendant', 'necklace', 'bracelet', 'bangle'],

  ring: {
    enabled: env.VITE_ENABLE_RING_DESIGNER,

    defaults: {
      innerDiameterMm: env.VITE_RING_DEFAULT_INNER_DIAMETER_MM,

      innerRadiusMm: env.VITE_RING_DEFAULT_INNER_DIAMETER_MM / 2,

      bandWidthMm: env.VITE_RING_DEFAULT_BAND_WIDTH_MM,

      radialThicknessMm: env.VITE_RING_DEFAULT_RADIAL_THICKNESS_MM,

      outerDiameterMm:
        env.VITE_RING_DEFAULT_INNER_DIAMETER_MM + 2 * env.VITE_RING_DEFAULT_RADIAL_THICKNESS_MM,

      innerCircumferenceMm: Math.PI * env.VITE_RING_DEFAULT_INNER_DIAMETER_MM,
    },
  },

  gemstone: {
    enabled: env.VITE_ENABLE_GEMSTONE_LIBRARY,

    defaultShape: env.VITE_GEMSTONE_DEFAULT_SHAPE,

    defaultDiameterMm: env.VITE_GEMSTONE_DEFAULT_DIAMETER_MM,

    supportedShapes: [
      'round',

      'oval',

      'princess',

      'emerald',

      'cushion',

      'pear',

      'marquise',

      'heart',

      'radiant',

      'asscher',

      'baguette',
    ],

    // Actual gemstone weight requires verified
    // dimensions, shape and material properties.

    weightUnit: env.VITE_CAD_GEMSTONE_WEIGHT_UNIT,
  },

  setting: {
    enabled: env.VITE_ENABLE_SETTING_BUILDER,

    defaultType: env.VITE_SETTING_DEFAULT_TYPE,

    defaultProngCount: env.VITE_SETTING_DEFAULT_PRONG_COUNT,

    supportedTypes: ['prong', 'bezel', 'pave', 'channel', 'flush', 'tension', 'halo'],
  },
});

// ============================================================
// 23. MANUFACTURING CONFIGURATION
// ============================================================

export const manufacturingConfig = deepFreeze({
  enabled: env.VITE_ENABLE_MANUFACTURING_VALIDATION,

  requireProfile: env.VITE_MANUFACTURING_REQUIRE_PROFILE,

  defaultProfileId: env.VITE_MANUFACTURING_DEFAULT_PROFILE_ID || null,

  validation: {
    solid: env.VITE_MANUFACTURING_VALIDATE_SOLID,

    wallThickness: env.VITE_MANUFACTURING_VALIDATE_WALL_THICKNESS,

    prongDimensions: env.VITE_MANUFACTURING_VALIDATE_PRONG_DIMENSIONS,

    gemstoneClearance: env.VITE_MANUFACTURING_VALIDATE_GEMSTONE_CLEARANCE,

    meshManifold: env.VITE_MANUFACTURING_VALIDATE_MESH_MANIFOLD,
  },

  exportPolicy: {
    blockInvalidExport: env.VITE_MANUFACTURING_BLOCK_INVALID_EXPORT,

    requireApprovedRevision: env.VITE_MANUFACTURING_REQUIRE_APPROVED_REVISION,

    requireServerValidation: true,

    requireRevisionChecksum: true,

    allowUnverifiedProductionExport: false,
  },

  profilePolicy: {
    materialSpecific: true,

    processSpecific: true,

    manufacturerSpecific: true,

    versioned: true,

    requireVerifiedThresholds: true,
  },

  // Manufacturing limits must come from a verified
  // manufacturing profile, not generic defaults.

  defaultThresholds: {
    minimumWallThicknessMm: null,

    minimumProngDiameterMm: null,

    minimumGemstoneClearanceMm: null,

    minimumEngravingDepthMm: null,

    castingShrinkagePercent: null,
  },

  validationStatus: {
    pending: 'pending',

    running: 'running',

    passed: 'passed',

    warning: 'warning',

    failed: 'failed',

    unavailable: 'unavailable',
  },

  severity: {
    info: 'info',

    warning: 'warning',

    error: 'error',

    critical: 'critical',
  },

  certified: false,
});

// ============================================================
// 24. WEIGHT CALCULATION CONFIGURATION
// ============================================================

export const weightConfig = deepFreeze({
  enabled: env.VITE_ENABLE_WEIGHT_CALCULATOR,

  volumeUnit: env.VITE_CAD_VOLUME_UNIT,

  densityUnit: env.VITE_CAD_DENSITY_UNIT,

  weightUnit: env.VITE_CAD_MASS_UNIT,

  gemstoneWeightUnit: env.VITE_CAD_GEMSTONE_WEIGHT_UNIT,

  decimalPlaces: env.VITE_CAD_WEIGHT_DECIMAL_PLACES,

  cubicMillimetersPerCubicCentimeter: 1000,

  gramsPerCarat: 0.2,

  requireVerifiedMaterialDensity: true,

  requireValidSolidGeometry: true,

  allowEstimatedMeshVolume: true,

  labelEstimatedResults: true,

  roundIntermediateCalculations: false,
});

// ============================================================
// 25. COST CALCULATION CONFIGURATION
// ============================================================

export const costingConfig = deepFreeze({
  enabled: env.VITE_ENABLE_COST_CALCULATOR,

  currency: env.VITE_APP_CURRENCY,

  decimalPlaces: env.VITE_CAD_CURRENCY_DECIMAL_PLACES,

  components: {
    metalCost: true,

    gemstoneCost: true,

    makingCharges: true,

    wastageCharges: true,

    settingCharges: true,

    finishingCharges: true,

    additionalCharges: true,

    taxes: true,

    discounts: true,
  },

  defaultRates: {
    metalPricePerGram: null,

    gemstonePricePerCarat: null,

    makingCharge: null,

    wastagePercent: null,

    taxPercent: null,
  },

  requireVerifiedMaterialRates: true,

  requireExplicitCurrency: true,

  requireRateEffectiveDate: true,

  useDecimalArithmetic: true,

  labelEstimatedResults: true,
});

// ============================================================
// 26. CAD IMPORT CONFIGURATION
// ============================================================

export const importConfig = deepFreeze({
  enabled: env.VITE_ENABLE_CAD_IMPORT,

  maximumFileSizeMB: env.VITE_CAD_MAX_IMPORT_FILE_SIZE_MB,

  maximumFileSizeBytes: toBytes(env.VITE_CAD_MAX_IMPORT_FILE_SIZE_MB),

  allowedFormats: env.VITE_CAD_IMPORT_ALLOWED_FORMATS,

  allowedExtensions: env.VITE_CAD_IMPORT_ALLOWED_FORMATS.map((format) => `.${format}`),

  validation: {
    enabled: env.VITE_ENABLE_CLIENT_FILE_VALIDATION,

    validateExtension: true,

    validateFileSize: true,

    inspectFileContent: true,

    requireServerValidation: true,

    rejectEmptyFiles: true,

    rejectUnsupportedFormats: true,
  },

  unitHandling: {
    canonicalUnit: env.VITE_CAD_LENGTH_UNIT,

    requireExplicitUnitForUnitlessFormats: true,

    preserveSourceUnitMetadata: true,

    normalizeToCanonicalUnit: true,
  },

  formatAliases: {
    stp: 'step',

    igs: 'iges',
  },

  exactGeometryFormats: ['step', 'stp', 'brep', 'iges', 'igs'],

  meshFormats: ['stl', 'obj', 'glb', 'gltf'],

  // Format allowlisting does not establish that
  // the selected CAD kernel supports the format.

  requireVerifiedFormatCapability: true,

  preserveOriginalFile: true,

  allowAutomaticMeshToBrepConversion: false,
});

// ============================================================
// 27. CAD EXPORT CONFIGURATION
// ============================================================

export const exportConfig = deepFreeze({
  enabled: env.VITE_ENABLE_CAD_EXPORT,

  maximumFileSizeMB: env.VITE_CAD_MAX_EXPORT_FILE_SIZE_MB,

  maximumFileSizeBytes: toBytes(env.VITE_CAD_MAX_EXPORT_FILE_SIZE_MB),

  allowedFormats: env.VITE_CAD_EXPORT_ALLOWED_FORMATS,

  defaultFormat: env.VITE_CAD_DEFAULT_EXPORT_FORMAT,

  unit: env.VITE_CAD_EXPORT_UNIT,

  validation: {
    geometry: env.VITE_CAD_EXPORT_VALIDATE_GEOMETRY,

    mesh: env.VITE_CAD_EXPORT_VALIDATE_MESH,

    manufacturing: env.VITE_MANUFACTURING_BLOCK_INVALID_EXPORT,

    approvedRevision: env.VITE_MANUFACTURING_REQUIRE_APPROVED_REVISION,
  },

  includeMetadata: env.VITE_CAD_EXPORT_INCLUDE_METADATA,

  tessellation: tessellationConfig.presets.export,

  formatTypes: {
    step: 'exact-geometry',

    brep: 'exact-geometry',

    iges: 'surface-exchange',

    stl: 'triangle-mesh',

    obj: 'polygon-mesh',

    glb: 'scene',

    gltf: 'scene',

    dxf: 'drawing-exchange',
  },

  filename: {
    separator: '-',

    maximumLength: 180,

    includeProjectName: true,

    includeRevision: true,

    includeTimestamp: true,

    sanitize: true,
  },

  requireVerifiedFormatCapability: true,

  requireExplicitUnitsForMeshExchange: true,

  requireServerAuthorization: true,

  requireServerValidation: true,

  allowUnverifiedProductionExport: false,
});

// ============================================================
// 28. RENDERING CONFIGURATION
// ============================================================

export const renderingConfig = deepFreeze({
  defaultQuality: env.VITE_RENDER_DEFAULT_QUALITY,

  environment: env.VITE_RENDER_ENABLE_ENVIRONMENT,

  reflections: env.VITE_RENDER_ENABLE_REFLECTIONS,

  shadows: env.VITE_RENDER_ENABLE_SHADOWS,

  assets: {
    environmentPath: env.VITE_RENDER_ENVIRONMENT_PATH,

    texturePath: env.VITE_RENDER_TEXTURE_PATH,

    modelPath: env.VITE_RENDER_MODEL_PATH,

    environmentURL: resolvePublicAssetUrl(env.VITE_RENDER_ENVIRONMENT_PATH),

    textureURL: resolvePublicAssetUrl(env.VITE_RENDER_TEXTURE_PATH),

    modelURL: resolvePublicAssetUrl(env.VITE_RENDER_MODEL_PATH),
  },

  preview: {
    width: env.VITE_RENDER_PREVIEW_WIDTH,

    height: env.VITE_RENDER_PREVIEW_HEIGHT,
  },

  thumbnail: {
    width: env.VITE_RENDER_THUMBNAIL_WIDTH,

    height: env.VITE_RENDER_THUMBNAIL_HEIGHT,
  },

  textures: {
    maximumSize: env.VITE_RENDER_MAX_TEXTURE_SIZE,

    disposeUnused: env.VITE_ENABLE_TEXTURE_DISPOSAL,
  },

  image: {
    defaultFormat: env.VITE_RENDER_DEFAULT_IMAGE_FORMAT,

    jpegQuality: env.VITE_RENDER_JPEG_QUALITY,

    supportedFormats: ['png', 'jpeg', 'webp'],
  },

  colorManagement: {
    outputColorSpace: 'srgb',

    workingColorSpace: 'srgb-linear',

    toneMapping: 'ACESFilmic',

    exposure: env.VITE_WEBGL_EXPOSURE,
  },

  // These values are rendering preferences,
  // not measured optical material properties.

  presets: {
    preview: {
      shadows: false,

      reflections: false,

      maximumPixelRatio: 1,
    },

    low: {
      shadows: false,

      reflections: true,

      maximumPixelRatio: 1,
    },

    medium: {
      shadows: true,

      reflections: true,

      maximumPixelRatio: 1.5,
    },

    high: {
      shadows: true,

      reflections: true,

      maximumPixelRatio: 2,
    },
  },
});

// ============================================================
// 29. PERFORMANCE CONFIGURATION
// ============================================================

export const performanceConfig = deepFreeze({
  lazyLoading: env.VITE_ENABLE_LAZY_LOADING,

  monitoring: env.VITE_ENABLE_PERFORMANCE_MONITORING,

  debounce: {
    searchMs: env.VITE_SEARCH_DEBOUNCE_MS,

    inputMs: env.VITE_INPUT_DEBOUNCE_MS,

    resizeMs: env.VITE_RESIZE_DEBOUNCE_MS,
  },

  throttle: {
    cadInteractionMs: env.VITE_CAD_INTERACTION_THROTTLE_MS,
  },

  disposal: {
    geometry: env.VITE_ENABLE_GEOMETRY_DISPOSAL,

    textures: env.VITE_ENABLE_TEXTURE_DISPOSAL,

    materials: true,

    renderTargets: true,

    eventListeners: true,

    workers: true,

    nativeKernelObjects: true,
  },

  viewport: {
    instancing: env.VITE_ENABLE_VIEWPORT_INSTANCING,

    adaptiveQuality: env.VITE_ENABLE_ADAPTIVE_RENDER_QUALITY,

    renderMode: env.VITE_VIEWPORT_RENDER_MODE,

    targetFps: env.VITE_VIEWPORT_TARGET_FPS,
  },

  memory: {
    geometryCacheMaximumBytes: env.VITE_GEOMETRY_CACHE_MAX_BYTES,

    wasmMaximumBytes: toBytes(env.VITE_CAD_WASM_MAX_MEMORY_MB),

    recoveryMaximumBytes: toBytes(env.VITE_RECOVERY_MAX_STORAGE_MB),
  },
});

// ============================================================
// 30. LOGGING CONFIGURATION
// ============================================================

export const loggingConfig = deepFreeze({
  level: env.VITE_LOG_LEVEL,

  consoleEnabled: env.VITE_ENABLE_CONSOLE_LOGS,

  errorLogging: env.VITE_ENABLE_ERROR_LOGGING,

  diagnostics: {
    cad: env.VITE_ENABLE_CAD_DIAGNOSTICS,

    worker: env.VITE_ENABLE_WORKER_DIAGNOSTICS,
  },

  remote: {
    enabled: env.VITE_ENABLE_REMOTE_LOGGING,

    url: env.VITE_REMOTE_LOGGING_URL || null,
  },

  telemetry: env.VITE_ENABLE_TELEMETRY,

  redactSensitiveData: env.VITE_ENABLE_SENSITIVE_LOG_REDACTION,

  sensitiveFields: [
    'password',

    'passwd',

    'secret',

    'token',

    'accessToken',

    'refreshToken',

    'authorization',

    'cookie',

    'set-cookie',

    'apiKey',

    'privateKey',

    'credentials',

    'databaseUrl',

    'mongodbUri',

    'sessionId',
  ],

  includeRawEnvironment: false,

  includeAuthenticationHeaders: false,

  includeProjectGeometry: false,

  includeRawWebAssemblyMemory: false,

  includePersonalInformation: false,
});

// ============================================================
// 31. DEVELOPMENT TOOLS CONFIGURATION
// ============================================================

export const devtoolsConfig = deepFreeze({
  enabled: env.DEV && env.VITE_ENABLE_DEVTOOLS,

  redux: env.DEV && env.VITE_ENABLE_DEVTOOLS && env.VITE_ENABLE_REDUX_DEVTOOLS,

  reactQuery:
    env.DEV &&
    env.VITE_ENABLE_DEVTOOLS &&
    env.VITE_ENABLE_QUERY_DEVTOOLS &&
    env.VITE_QUERY_ENABLE_DEVTOOLS,

  cadDebugPanel: env.DEV && env.VITE_ENABLE_DEVTOOLS && env.VITE_ENABLE_CAD_DEBUG_PANEL,

  viewportStats: env.DEV && env.VITE_ENABLE_DEVTOOLS && env.VITE_ENABLE_VIEWPORT_STATS,

  geometryDebug: env.DEV && env.VITE_ENABLE_DEVTOOLS && env.VITE_ENABLE_GEOMETRY_DEBUG,

  boundingBoxDebug: env.DEV && env.VITE_ENABLE_DEVTOOLS && env.VITE_ENABLE_BOUNDING_BOX_DEBUG,

  normalsDebug: env.DEV && env.VITE_ENABLE_DEVTOOLS && env.VITE_ENABLE_NORMALS_DEBUG,

  msw: {
    enabled: !env.PROD && env.VITE_ENABLE_MSW,

    serviceWorkerURL: resolvePublicAssetUrl('/mockServiceWorker.js'),

    onUnhandledRequest: 'warn',
  },
});

// ============================================================
// 32. SECURITY CONFIGURATION
// ============================================================

export const securityConfig = deepFreeze({
  production: env.PROD,

  authentication: {
    enabled: env.VITE_ENABLE_AUTH,

    persistTokensInLocalStorage: false,

    persistTokensInSessionStorage: false,

    persistTokensInIndexedDB: false,

    preferredSessionTransport: 'http-only-cookie',

    requireServerAuthorization: true,
  },

  transport: {
    requireHTTPS: env.PROD,

    allowSameOriginRelativeAPI: true,

    withCredentials: env.VITE_API_WITH_CREDENTIALS,

    requireCsrfProtectionForCookieAuth: true,
  },

  externalAssets: {
    enabled: env.VITE_ENABLE_EXTERNAL_ASSETS,

    allowedOrigins: env.VITE_ALLOWED_EXTERNAL_ASSET_ORIGINS,

    requireHTTPS: env.PROD,

    allowArbitraryRemoteAssets: false,
  },

  files: {
    clientValidation: env.VITE_ENABLE_CLIENT_FILE_VALIDATION,

    requireServerValidation: true,

    rejectPathTraversal: true,

    rejectUnsupportedFormats: true,

    sanitizeFilenames: true,
  },

  logging: {
    redactSensitiveData: env.VITE_ENABLE_SENSITIVE_LOG_REDACTION,

    exposeProductionStackTrace: false,
  },

  projectSharing: {
    publicSharing: env.VITE_ENABLE_PUBLIC_PROJECT_SHARING,

    requireAuthorization: true,

    privateByDefault: true,
  },

  crossOriginIsolation: {
    required: env.VITE_ENABLE_CROSS_ORIGIN_ISOLATION,

    openerPolicy: 'same-origin',

    embedderPolicy: 'require-corp',
  },

  // Deployment requirements only. These values do
  // not automatically configure HTTP headers.

  headers: {
    contentTypeOptions: 'nosniff',

    frameOptions: 'DENY',

    referrerPolicy: 'strict-origin-when-cross-origin',
  },

  permissions: {
    camera: false,

    microphone: false,

    geolocation: false,
  },

  frontendIsSecurityBoundary: false,
});

// ============================================================
// 33. APPLICATION STORAGE CONFIGURATION
// ============================================================

export const storageConfig = deepFreeze({
  keyPrefix: env.VITE_STORAGE_KEY_PREFIX,

  schemaVersion: env.VITE_STORAGE_SCHEMA_VERSION,

  localPreferences: env.VITE_ENABLE_LOCAL_PREFERENCES,

  persistence: {
    theme: env.VITE_PERSIST_THEME,

    workspaceLayout: env.VITE_PERSIST_WORKSPACE_LAYOUT,

    cameraPreferences: env.VITE_PERSIST_CAMERA_PREFERENCES,

    gridPreferences: env.VITE_PERSIST_GRID_PREFERENCES,
  },

  indexedDB: indexedDbConfig,

  recovery: recoveryConfig,

  policy: {
    namespaceByUser: true,

    storeAuthenticationTokens: false,

    storePasswords: false,

    storePrivateKeys: false,

    storeNativeKernelHandles: false,

    clearUserDataOnLogout: env.VITE_RECOVERY_CLEAR_ON_LOGOUT,
  },
});

// ============================================================
// 34. DEVELOPMENT SERVER CONFIGURATION
// ============================================================

export const developmentConfig = deepFreeze({
  enabled: env.DEV,

  server: {
    host: env.VITE_DEV_HOST,

    port: env.VITE_DEV_PORT,

    strictPort: env.VITE_DEV_STRICT_PORT,

    open: env.VITE_DEV_OPEN_BROWSER,

    hmr: env.VITE_DEV_HMR,

    usePolling: env.VITE_DEV_USE_POLLING,
  },

  proxy: {
    enabled: env.DEV && env.VITE_DEV_ENABLE_API_PROXY,

    target: env.VITE_DEV_API_PROXY_TARGET,

    path: '/api',
  },

  crossOriginIsolation: env.VITE_ENABLE_CROSS_ORIGIN_ISOLATION,

  devtools: devtoolsConfig,
});

// ============================================================
// 35. PRODUCTION BUILD CONFIGURATION
// ============================================================

export const buildConfig = deepFreeze({
  sourceMap: env.VITE_BUILD_SOURCEMAP,

  minify: env.VITE_BUILD_MINIFY,

  manifest: env.VITE_BUILD_MANIFEST,

  manualChunks: env.VITE_BUILD_MANUAL_CHUNKS,

  chunkSizeWarningLimitKB: env.VITE_BUILD_CHUNK_WARNING_LIMIT_KB,

  preview: {
    port: env.VITE_PREVIEW_PORT,
  },

  assets: {
    basePath: env.VITE_APP_BASE_PATH,

    wasmPath: env.VITE_CAD_WASM_BASE_PATH,
  },

  // Runtime representation only.
  // Vite must enforce actual build configuration.

  runtimeOnly: true,
});

// ============================================================
// 36. PROJECT CONFIGURATION
// ============================================================

export const projectConfig = deepFreeze({
  enabled: env.VITE_ENABLE_PROJECT_MANAGEMENT,

  versioning: env.VITE_ENABLE_PROJECT_VERSIONING,

  collaboration: env.VITE_ENABLE_COLLABORATION,

  schemaVersion: env.VITE_CAD_FEATURE_SCHEMA_VERSION,

  defaultName: 'Untitled Project',

  defaultCategory: env.VITE_JEWELLERY_DEFAULT_CATEGORY,

  defaultUnit: env.VITE_CAD_LENGTH_UNIT,

  status: {
    draft: 'draft',

    inReview: 'in_review',

    approved: 'approved',

    rejected: 'rejected',

    productionExported: 'production_exported',

    archived: 'archived',
  },

  revision: {
    initialNumber: 1,

    approvedRevisionImmutable: true,

    createRevisionOnApprovedProjectEdit: true,

    requireOptimisticConcurrency: true,

    requireChecksum: true,
  },

  limits: {
    maximumObjects: env.VITE_CAD_MAX_PROJECT_OBJECTS,

    maximumFeatures: env.VITE_CAD_MAX_FEATURE_COUNT,

    maximumNameLength: 150,

    maximumDescriptionLength: 5000,
  },

  persistence: {
    autosave: autosaveConfig,

    recovery: recoveryConfig,

    serverAuthoritative: env.VITE_ENABLE_BACKEND_API,
  },
});

// ============================================================
// 37. CENTRALIZED CAD CONFIGURATION
// ============================================================

export const cadConfig = deepFreeze({
  enabled: env.VITE_ENABLE_CAD_WORKSPACE,

  kernel: kernelConfig,

  wasm: wasmConfig,

  worker: workerConfig,

  measurement: measurementConfig,

  tolerances: toleranceConfig,

  tessellation: tessellationConfig,

  webgl: webglConfig,

  camera: cameraConfig,

  grid: gridConfig,

  workspace: workspaceConfig,

  cache: geometryCacheConfig,

  jewellery: jewelleryConfig,

  manufacturing: manufacturingConfig,

  weight: weightConfig,

  costing: costingConfig,

  import: importConfig,

  export: exportConfig,

  rendering: renderingConfig,
});

// ============================================================
// 38. CENTRALIZED APPLICATION CONFIGURATION
// ============================================================

export const appConfig = deepFreeze({
  app: applicationConfig,

  features: featureConfig,

  api: apiConfig,

  routing: routingConfig,

  theme: themeConfig,

  project: projectConfig,

  cad: cadConfig,

  kernel: kernelConfig,

  wasm: wasmConfig,

  worker: workerConfig,

  measurement: measurementConfig,

  tolerances: toleranceConfig,

  tessellation: tessellationConfig,

  webgl: webglConfig,

  camera: cameraConfig,

  grid: gridConfig,

  workspace: workspaceConfig,

  jewellery: jewelleryConfig,

  manufacturing: manufacturingConfig,

  weight: weightConfig,

  costing: costingConfig,

  import: importConfig,

  export: exportConfig,

  rendering: renderingConfig,

  cache: {
    geometry: geometryCacheConfig,

    query: queryConfig,
  },

  query: queryConfig,

  indexedDB: indexedDbConfig,

  recovery: recoveryConfig,

  autosave: autosaveConfig,

  storage: storageConfig,

  performance: performanceConfig,

  logging: loggingConfig,

  devtools: devtoolsConfig,

  security: securityConfig,

  development: developmentConfig,

  build: buildConfig,
});

// ============================================================
// 39. CONFIGURATION ACCESSOR
// ============================================================

export function getConfig(path, fallback = undefined) {
  if (typeof path !== 'string' || path.trim() === '') {
    return fallback;
  }

  const segments = path.split('.');

  let currentValue = appConfig;

  for (const segment of segments) {
    if (
      !segment ||
      currentValue === null ||
      typeof currentValue !== 'object' ||
      !Object.hasOwn(currentValue, segment)
    ) {
      return fallback;
    }

    currentValue = currentValue[segment];
  }

  return currentValue === undefined ? fallback : currentValue;
}

// ============================================================
// 40. FEATURE FLAG ACCESSOR
// ============================================================

export function isFeatureEnabled(featureName) {
  if (typeof featureName !== 'string' || !Object.hasOwn(featureConfig, featureName)) {
    return false;
  }

  return featureConfig[featureName] === true;
}

// ============================================================
// 41. TESSELLATION PRESET ACCESSOR
// ============================================================

export function getTessellationPreset(quality = tessellationConfig.defaultQuality) {
  if (typeof quality !== 'string' || !Object.hasOwn(tessellationConfig.presets, quality)) {
    throw new RangeError('Unsupported tessellation quality preset.');
  }

  return tessellationConfig.presets[quality];
}

// ============================================================
// 42. RENDER QUALITY PRESET ACCESSOR
// ============================================================

export function getRenderQualityPreset(quality = renderingConfig.defaultQuality) {
  if (typeof quality !== 'string' || !Object.hasOwn(renderingConfig.presets, quality)) {
    throw new RangeError('Unsupported rendering quality preset.');
  }

  const preset = renderingConfig.presets[quality];

  return deepFreeze({
    shadows: renderingConfig.shadows && webglConfig.shadows.enabled && preset.shadows,

    reflections: renderingConfig.reflections && preset.reflections,

    maximumPixelRatio: Math.max(
      webglConfig.pixelRatio.minimum,

      Math.min(
        preset.maximumPixelRatio,

        webglConfig.pixelRatio.maximum,
      ),
    ),
  });
}

// ============================================================
// 43. PUBLIC ASSET CONFIGURATION ACCESSOR
// ============================================================

export function getAssetUrl(assetPath) {
  return resolvePublicAssetUrl(assetPath);
}

// ============================================================
// 44. CAD FORMAT CONFIGURATION HELPERS
// ============================================================

function normalizeFormat(format) {
  if (typeof format !== 'string') {
    return '';
  }

  return format.trim().toLowerCase().replace(/^\./, '');
}

export function isImportFormatAllowed(format) {
  const normalizedFormat = normalizeFormat(format);

  return importConfig.allowedFormats.includes(normalizedFormat);
}

export function isExportFormatAllowed(format) {
  const normalizedFormat = normalizeFormat(format);

  return exportConfig.allowedFormats.includes(normalizedFormat);
}

export function getCanonicalImportFormat(format) {
  const normalizedFormat = normalizeFormat(format);

  if (!importConfig.allowedFormats.includes(normalizedFormat)) {
    return null;
  }

  return Object.hasOwn(importConfig.formatAliases, normalizedFormat)
    ? importConfig.formatAliases[normalizedFormat]
    : normalizedFormat;
}

// ============================================================
// 45. STORAGE KEY ACCESSOR
// ============================================================

export function getStorageKey(key, namespace = 'app') {
  const validSegment = /^[A-Za-z0-9._-]+$/;

  if (typeof key !== 'string' || !validSegment.test(key)) {
    throw new TypeError('Invalid application storage key.');
  }

  if (typeof namespace !== 'string' || !validSegment.test(namespace)) {
    throw new TypeError('Invalid application storage namespace.');
  }

  return [storageConfig.keyPrefix, `v${storageConfig.schemaVersion}`, namespace, key].join(':');
}

// ============================================================
// 46. APPLICATION RUNTIME FLAGS
// ============================================================

export const isDevelopment = applicationConfig.runtime.isDevelopment;

export const isProduction = applicationConfig.runtime.isProduction;

export const isTest = applicationConfig.runtime.isTest;

export const isStaging = applicationConfig.runtime.isStaging;

export const isServerRendering = applicationConfig.runtime.isServerRendering;

// ============================================================
// 47. DEFAULT EXPORT
// ============================================================

export default appConfig;

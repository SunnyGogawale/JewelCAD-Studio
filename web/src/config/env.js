import { z } from 'zod';

// ============================================================
// JEWELCAD STUDIO
// Phase 1 - Step 1.2.6
// Centralized Environment Validation
// ============================================================

// ============================================================
// 01. VALIDATION UTILITIES
// ============================================================

const boolean = (fallback = false) =>
  z.preprocess((value) => {
    if (value === undefined || value === null || value === '') {
      return fallback;
    }

    if (typeof value === 'boolean') {
      return value;
    }

    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();

      if (normalized === 'true' || normalized === '1') {
        return true;
      }

      if (normalized === 'false' || normalized === '0') {
        return false;
      }
    }

    return value;
  }, z.boolean());

const numeric = (
  fallback,
  { min = -Number.MAX_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER, integer = false } = {},
) => {
  let schema = z.number().finite();

  if (integer) {
    schema = schema.int();
  }

  schema = schema.min(min).max(max);

  return z.preprocess((value) => {
    if (value === undefined || value === null || value === '') {
      return fallback;
    }

    if (typeof value === 'number') {
      return value;
    }

    if (typeof value === 'string') {
      const normalized = value.trim();

      if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)) {
        return Number(normalized);
      }
    }

    return value;
  }, schema);
};

const integer = (fallback, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  numeric(fallback, {
    min,
    max,
    integer: true,
  });

const positiveNumber = (fallback, min = 0.000000001, max = Number.MAX_SAFE_INTEGER) =>
  numeric(fallback, {
    min,
    max,
  });

const text = (fallback, min = 1, max = 500) =>
  z.preprocess(
    (value) => (value === undefined || value === null ? fallback : value),
    z.string().trim().min(min).max(max),
  );

const optionalText = (fallback = '') =>
  z.preprocess(
    (value) => (value === undefined || value === null ? fallback : value),
    z.string().trim().max(1000),
  );

const choice = (values, fallback) =>
  z.preprocess(
    (value) => (value === undefined || value === null || value === '' ? fallback : value),
    z.enum(values),
  );

const fixedValue = (value) => z.literal(value).default(value);

const milliseconds = (fallback, min = 0, max = 86400000) => integer(fallback, min, max);

const decimalPlaces = (fallback) => integer(fallback, 0, 12);

const schemaVersion = (fallback = 1) => integer(fallback, 1, 100000);

const port = (fallback) => integer(fallback, 1, 65535);

// ============================================================
// 02. URL AND PATH VALIDATION
// ============================================================

function isHttpUrl(value) {
  try {
    const url = new URL(value);

    return (
      ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash
    );
  } catch {
    return false;
  }
}

function isSafeRelativePath(value) {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    /[?#\\\s]/.test(value)
  ) {
    return false;
  }

  try {
    const decoded = decodeURIComponent(value);

    return (
      !decoded.startsWith('//') &&
      !/[?#\\\s]/.test(decoded) &&
      !decoded.split('/').some((segment) => segment === '.' || segment === '..')
    );
  } catch {
    return false;
  }
}

const apiUrl = (fallback) =>
  text(fallback, 1, 2048)
    .refine((value) => isHttpUrl(value) || isSafeRelativePath(value), {
      message: 'Expected an HTTP/HTTPS URL or a safe root-relative API path.',
    })
    .transform((value) => (value === '/' ? value : value.replace(/\/+$/, '')));

const optionalHttpUrl = () =>
  optionalText().refine((value) => value === '' || isHttpUrl(value), {
    message: 'Expected an empty value or an HTTP/HTTPS URL.',
  });

const routePath = (fallback) =>
  text(fallback).refine(isSafeRelativePath, {
    message: 'Expected a safe root-relative route.',
  });

const directoryPath = (fallback) =>
  routePath(fallback).transform((value) => (value.endsWith('/') ? value : `${value}/`));

const filename = (fallback) =>
  text(fallback, 1, 255).refine(
    (value) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value) && !value.includes('..'),
    {
      message: 'Expected a valid filename without directory traversal.',
    },
  );

const csv = (fallback = '', allowedValues = null) =>
  z
    .preprocess((value) => (value === undefined || value === null ? fallback : value), z.string())
    .transform((value) => [
      ...new Set(
        value
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    ])
    .refine((values) => !allowedValues || values.every((value) => allowedValues.includes(value)), {
      message: 'Contains an unsupported configuration value.',
    });

const externalOrigins = csv().refine(
  (values) =>
    values.every((value) => {
      if (!isHttpUrl(value)) {
        return false;
      }

      const url = new URL(value);

      return url.pathname === '/';
    }),
  {
    message: 'Expected a comma-separated list of HTTP/HTTPS origins.',
  },
);

const locale = (fallback) =>
  text(fallback).refine(
    (value) => {
      try {
        return Intl.getCanonicalLocales(value).length === 1;
      } catch {
        return false;
      }
    },
    {
      message: 'Invalid application locale.',
    },
  );

const timezone = (fallback) =>
  text(fallback).refine(
    (value) => {
      try {
        new Intl.DateTimeFormat('en', {
          timeZone: value,
        });

        return true;
      } catch {
        return false;
      }
    },
    {
      message: 'Invalid IANA timezone.',
    },
  );

const currency = (fallback) =>
  text(fallback, 3, 3).refine((value) => /^[A-Z]{3}$/.test(value), {
    message: 'Expected a three-letter uppercase currency code.',
  });

// ============================================================
// 03. SUPPORTED CONFIGURATION VALUES
// ============================================================

const THEMES = ['light', 'dark', 'system'];

const ENVIRONMENTS = ['development', 'test', 'staging', 'production'];

const CAD_ENGINES = ['none', 'opencascade'];

const QUALITY_PRESETS = ['preview', 'low', 'medium', 'high'];

const IMPORT_FORMATS = [
  'step',
  'stp',
  'stl',
  'brep',
  'iges',
  'igs',
  'obj',
  'glb',
  'gltf',
  'dxf',
  '3dm',
];

const EXPORT_FORMATS = ['step', 'stl', 'brep', 'iges', 'obj', 'glb', 'gltf', 'dxf'];

const JEWELLERY_CATEGORIES = ['ring', 'earring', 'pendant', 'necklace', 'bracelet', 'bangle'];

const GEMSTONE_SHAPES = [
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
];

const SETTING_TYPES = ['prong', 'bezel', 'pave', 'channel', 'flush', 'tension', 'halo'];

// ============================================================
// 04. CENTRALIZED ENVIRONMENT SCHEMA
// ============================================================

export const environmentSchema = z
  .object({
    // --------------------------------------------------------
    // 04.01. Application information
    // --------------------------------------------------------

    VITE_APP_NAME: text('JewelCAD Studio'),

    VITE_APP_SHORT_NAME: text('JewelCAD'),

    VITE_APP_VERSION: text('0.1.0').refine(
      (value) => /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(value),
      {
        message: 'Expected a semantic version.',
      },
    ),

    VITE_APP_ENV: choice(ENVIRONMENTS, 'development'),

    VITE_APP_DESCRIPTION: text('Professional Parametric 3D Jewellery CAD Studio'),

    VITE_APP_LOCALE: locale('en-IN'),

    VITE_APP_TIMEZONE: timezone('Asia/Kolkata'),

    VITE_APP_CURRENCY: currency('INR'),

    // --------------------------------------------------------
    // 04.02. Application feature flags
    // --------------------------------------------------------

    VITE_ENABLE_AUTH: boolean(false),

    VITE_ENABLE_BACKEND_API: boolean(false),

    VITE_ENABLE_MOCK_DATA: boolean(true),

    VITE_ENABLE_PROJECT_MANAGEMENT: boolean(false),

    VITE_ENABLE_CAD_WORKSPACE: boolean(false),

    VITE_ENABLE_RING_DESIGNER: boolean(false),

    VITE_ENABLE_GEMSTONE_LIBRARY: boolean(false),

    VITE_ENABLE_SETTING_BUILDER: boolean(false),

    VITE_ENABLE_MANUFACTURING_VALIDATION: boolean(false),

    VITE_ENABLE_WEIGHT_CALCULATOR: boolean(false),

    VITE_ENABLE_COST_CALCULATOR: boolean(false),

    VITE_ENABLE_CAD_IMPORT: boolean(false),

    VITE_ENABLE_CAD_EXPORT: boolean(false),

    VITE_ENABLE_PROJECT_VERSIONING: boolean(false),

    VITE_ENABLE_COLLABORATION: boolean(false),

    VITE_ENABLE_AI_ASSISTANT: boolean(false),

    VITE_ENABLE_DESKTOP_INTEGRATION: boolean(false),

    // --------------------------------------------------------
    // 04.03. API configuration
    // --------------------------------------------------------

    VITE_API_BASE_URL: apiUrl('http://localhost:5000/api/v1'),

    VITE_API_TIMEOUT_MS: milliseconds(30000, 1000, 300000),

    VITE_API_WITH_CREDENTIALS: boolean(false),

    VITE_API_RETRY_COUNT: integer(1, 0, 5),

    VITE_API_RETRY_DELAY_MS: milliseconds(1000, 0, 60000),

    VITE_API_DEFAULT_PAGE_SIZE: integer(25, 1, 1000),

    VITE_API_MAX_PAGE_SIZE: integer(100, 1, 1000),

    // --------------------------------------------------------
    // 04.04. Application routing
    // --------------------------------------------------------

    VITE_APP_BASE_PATH: directoryPath('/'),

    VITE_DEFAULT_ROUTE: routePath('/dashboard'),

    VITE_LOGIN_ROUTE: routePath('/login'),

    VITE_NOT_FOUND_ROUTE: routePath('/404'),

    // --------------------------------------------------------
    // 04.05. Material UI theme
    // --------------------------------------------------------

    VITE_DEFAULT_THEME: choice(THEMES, 'dark'),

    VITE_ENABLE_THEME_SWITCHER: boolean(true),

    VITE_PERSIST_THEME: boolean(true),

    VITE_ENABLE_RESPONSIVE_LAYOUT: boolean(true),

    VITE_ENABLE_UI_ANIMATIONS: boolean(true),

    VITE_RESPECT_REDUCED_MOTION: boolean(true),

    VITE_DEFAULT_BORDER_RADIUS: integer(8, 0, 64),

    VITE_DEFAULT_SIDEBAR_WIDTH: integer(260, 100, 600),

    VITE_COLLAPSED_SIDEBAR_WIDTH: integer(72, 40, 200),

    VITE_DEFAULT_FONT_FAMILY: text('Inter, Arial, sans-serif'),

    // --------------------------------------------------------
    // 04.06. CAD kernel
    // --------------------------------------------------------

    VITE_ENABLE_CAD_KERNEL: boolean(false),

    VITE_CAD_KERNEL_ENGINE: choice(CAD_ENGINES, 'opencascade'),

    VITE_CAD_KERNEL_VERSION: text('unselected'),

    VITE_CAD_PROTOCOL_VERSION: schemaVersion(),

    VITE_CAD_FEATURE_SCHEMA_VERSION: schemaVersion(),

    VITE_CAD_KERNEL_LAZY_LOAD: boolean(true),

    VITE_CAD_KERNEL_INIT_TIMEOUT_MS: milliseconds(60000, 1000, 600000),

    VITE_CAD_ENABLE_EXACT_GEOMETRY: boolean(false),

    VITE_CAD_ENABLE_BOOLEAN_OPERATIONS: boolean(false),

    VITE_CAD_ENABLE_PARAMETRIC_FEATURES: boolean(false),

    VITE_CAD_PRESERVE_LAST_VALID_GEOMETRY: boolean(true),

    VITE_CAD_VALIDATE_OPERATION_RESULTS: boolean(true),

    // --------------------------------------------------------
    // 04.07. OpenCascade WebAssembly
    // --------------------------------------------------------

    VITE_CAD_WASM_BASE_PATH: directoryPath('/wasm/'),

    VITE_CAD_WASM_FILE: filename('opencascade.wasm'),

    VITE_CAD_WASM_LOADER_FILE: filename('opencascade.js'),

    VITE_CAD_WASM_ENABLE_THREADS: boolean(false),

    VITE_CAD_WASM_ENABLE_SIMD: boolean(false),

    VITE_CAD_WASM_INITIAL_MEMORY_MB: integer(128, 16, 4096),

    VITE_CAD_WASM_MAX_MEMORY_MB: integer(1024, 16, 4096),

    // --------------------------------------------------------
    // 04.08. Geometry Web Workers
    // --------------------------------------------------------

    VITE_ENABLE_GEOMETRY_WORKER: boolean(true),

    VITE_GEOMETRY_WORKER_INIT_TIMEOUT_MS: milliseconds(60000, 1000, 600000),

    VITE_GEOMETRY_WORKER_OPERATION_TIMEOUT_MS: milliseconds(30000, 1000, 600000),

    VITE_GEOMETRY_WORKER_EXPORT_TIMEOUT_MS: milliseconds(120000, 1000, 1800000),

    VITE_GEOMETRY_WORKER_MAX_QUEUE_SIZE: integer(20, 1, 1000),

    // Single-worker execution is a Phase 1 invariant.

    VITE_GEOMETRY_WORKER_MAX_CONCURRENT_JOBS: integer(1, 1, 1),

    VITE_GEOMETRY_WORKER_AUTO_RESTART: boolean(true),

    VITE_GEOMETRY_WORKER_MAX_RESTARTS: integer(2, 0, 10),

    VITE_GEOMETRY_WORKER_RESTART_DELAY_MS: milliseconds(1000, 0, 60000),

    VITE_GEOMETRY_WORKER_ENABLE_CANCELLATION: boolean(true),

    VITE_GEOMETRY_WORKER_TRANSFER_BUFFERS: boolean(true),

    VITE_GEOMETRY_WORKER_DISCARD_STALE_RESULTS: boolean(true),

    // --------------------------------------------------------
    // 04.09. Canonical measurement units
    // --------------------------------------------------------

    VITE_CAD_LENGTH_UNIT: fixedValue('mm'),

    VITE_CAD_ANGLE_UNIT: fixedValue('rad'),

    VITE_CAD_AREA_UNIT: fixedValue('mm2'),

    VITE_CAD_VOLUME_UNIT: fixedValue('mm3'),

    VITE_CAD_MASS_UNIT: fixedValue('g'),

    VITE_CAD_DENSITY_UNIT: fixedValue('g/cm3'),

    VITE_CAD_GEMSTONE_WEIGHT_UNIT: fixedValue('ct'),

    VITE_CAD_DISPLAY_LENGTH_UNIT: choice(['mm', 'cm', 'in'], 'mm'),

    VITE_CAD_DISPLAY_ANGLE_UNIT: choice(['deg', 'rad'], 'deg'),

    VITE_CAD_LENGTH_DECIMAL_PLACES: decimalPlaces(3),

    VITE_CAD_ANGLE_DECIMAL_PLACES: decimalPlaces(2),

    VITE_CAD_AREA_DECIMAL_PLACES: decimalPlaces(3),

    VITE_CAD_VOLUME_DECIMAL_PLACES: decimalPlaces(3),

    VITE_CAD_WEIGHT_DECIMAL_PLACES: decimalPlaces(3),

    VITE_CAD_CURRENCY_DECIMAL_PLACES: decimalPlaces(2),

    // --------------------------------------------------------
    // 04.10. Geometry tolerances
    // --------------------------------------------------------

    VITE_CAD_GEOMETRY_TOLERANCE_MM: positiveNumber(0.0001, 0.000000001, 1),

    VITE_CAD_LINEAR_TOLERANCE_MM: positiveNumber(0.001, 0.000000001, 1),

    VITE_CAD_ANGULAR_TOLERANCE_RAD: positiveNumber(0.0001, 0.000000001, Math.PI),

    VITE_CAD_POINT_MERGE_TOLERANCE_MM: positiveNumber(0.001, 0.000000001, 1),

    VITE_CAD_CURVE_JOIN_TOLERANCE_MM: positiveNumber(0.001, 0.000000001, 1),

    VITE_CAD_REFERENCE_DIMENSION_TOLERANCE_MM: positiveNumber(0.01, 0.000000001, 10),

    VITE_CAD_REFERENCE_VOLUME_TOLERANCE_MM3: positiveNumber(0.01, 0.000000001, 100),

    VITE_CAD_MIN_FEATURE_SIZE_MM: positiveNumber(0.01, 0.000001, 100),

    VITE_CAD_MAX_MODEL_DIMENSION_MM: positiveNumber(1000, 1, 100000),

    // --------------------------------------------------------
    // 04.11. Mesh tessellation
    // --------------------------------------------------------

    VITE_CAD_TESSELLATION_QUALITY: choice(QUALITY_PRESETS, 'medium'),

    VITE_CAD_TESSELLATION_LINEAR_DEFLECTION_MM: positiveNumber(0.05, 0.000001, 100),

    VITE_CAD_TESSELLATION_ANGULAR_DEFLECTION_RAD: positiveNumber(0.3, 0.000001, Math.PI),

    VITE_CAD_PREVIEW_LINEAR_DEFLECTION_MM: positiveNumber(0.15, 0.000001, 100),

    VITE_CAD_PREVIEW_ANGULAR_DEFLECTION_RAD: positiveNumber(0.5, 0.000001, Math.PI),

    VITE_CAD_HIGH_QUALITY_LINEAR_DEFLECTION_MM: positiveNumber(0.01, 0.000001, 100),

    VITE_CAD_HIGH_QUALITY_ANGULAR_DEFLECTION_RAD: positiveNumber(0.1, 0.000001, Math.PI),

    VITE_CAD_EXPORT_LINEAR_DEFLECTION_MM: positiveNumber(0.01, 0.000001, 100),

    VITE_CAD_EXPORT_ANGULAR_DEFLECTION_RAD: positiveNumber(0.1, 0.000001, Math.PI),

    VITE_CAD_TESSELLATION_RELATIVE: boolean(false),

    VITE_CAD_TESSELLATION_COMPUTE_NORMALS: boolean(true),

    VITE_CAD_MAX_MESH_VERTICES: integer(1000000, 3, 20000000),

    VITE_CAD_MAX_MESH_TRIANGLES: integer(2000000, 1, 40000000),

    // --------------------------------------------------------
    // 04.12. Three.js and WebGL
    // --------------------------------------------------------

    VITE_ENABLE_3D_VIEWPORT: boolean(true),

    VITE_REQUIRE_WEBGL2: boolean(true),

    VITE_WEBGL_ANTIALIAS: boolean(true),

    VITE_WEBGL_ALPHA: boolean(false),

    VITE_WEBGL_PRESERVE_DRAWING_BUFFER: boolean(false),

    VITE_WEBGL_POWER_PREFERENCE: choice(
      ['default', 'high-performance', 'low-power'],
      'high-performance',
    ),

    VITE_WEBGL_MIN_DPR: positiveNumber(1, 0.25, 4),

    VITE_WEBGL_MAX_DPR: positiveNumber(2, 0.25, 4),

    VITE_WEBGL_ENABLE_SHADOWS: boolean(true),

    VITE_WEBGL_ENABLE_TONE_MAPPING: boolean(true),

    VITE_WEBGL_EXPOSURE: positiveNumber(1, 0.01, 20),

    VITE_WEBGL_ENABLE_CONTEXT_RECOVERY: boolean(true),

    VITE_VIEWPORT_RENDER_MODE: choice(['always', 'demand', 'never'], 'demand'),

    VITE_VIEWPORT_TARGET_FPS: integer(60, 15, 240),

    // --------------------------------------------------------
    // 04.13. CAD camera
    // --------------------------------------------------------

    VITE_CAD_DEFAULT_CAMERA: choice(['perspective', 'orthographic'], 'perspective'),

    VITE_CAD_CAMERA_FOV: positiveNumber(45, 1, 179),

    VITE_CAD_CAMERA_NEAR: positiveNumber(0.1, 0.000001, 10000),

    VITE_CAD_CAMERA_FAR: positiveNumber(10000, 1, 10000000),

    VITE_CAD_CAMERA_POSITION_X: numeric(35, {
      min: -100000,
      max: 100000,
    }),

    VITE_CAD_CAMERA_POSITION_Y: numeric(35, {
      min: -100000,
      max: 100000,
    }),

    VITE_CAD_CAMERA_POSITION_Z: numeric(35, {
      min: -100000,
      max: 100000,
    }),

    VITE_CAD_CAMERA_TARGET_X: numeric(0, {
      min: -100000,
      max: 100000,
    }),

    VITE_CAD_CAMERA_TARGET_Y: numeric(0, {
      min: -100000,
      max: 100000,
    }),

    VITE_CAD_CAMERA_TARGET_Z: numeric(0, {
      min: -100000,
      max: 100000,
    }),

    VITE_CAD_CAMERA_MIN_DISTANCE: positiveNumber(1, 0.000001, 100000),

    VITE_CAD_CAMERA_MAX_DISTANCE: positiveNumber(1000, 0.000001, 1000000),

    VITE_CAD_CAMERA_ENABLE_DAMPING: boolean(true),

    VITE_CAD_CAMERA_DAMPING_FACTOR: numeric(0.08, {
      min: 0,
      max: 1,
    }),

    VITE_CAD_CAMERA_ENABLE_PAN: boolean(true),

    VITE_CAD_CAMERA_ENABLE_ROTATE: boolean(true),

    VITE_CAD_CAMERA_ENABLE_ZOOM: boolean(true),

    // --------------------------------------------------------
    // 04.14. Grid and snapping
    // --------------------------------------------------------

    VITE_CAD_SHOW_GRID: boolean(true),

    VITE_CAD_SHOW_AXES: boolean(true),

    VITE_CAD_SHOW_ORIGIN: boolean(true),

    VITE_CAD_SHOW_VIEW_CUBE: boolean(true),

    VITE_CAD_GRID_SIZE_MM: positiveNumber(100, 0.001, 100000),

    VITE_CAD_GRID_DIVISIONS: integer(100, 1, 10000),

    VITE_CAD_GRID_MAJOR_INTERVAL_MM: positiveNumber(10, 0.001, 100000),

    VITE_CAD_ENABLE_GRID_SNAP: boolean(true),

    VITE_CAD_ENABLE_OBJECT_SNAP: boolean(true),

    VITE_CAD_ENABLE_ANGLE_SNAP: boolean(true),

    VITE_CAD_POSITION_SNAP_MM: positiveNumber(0.1, 0.000001, 1000),

    VITE_CAD_ROTATION_SNAP_DEG: positiveNumber(15, 0.000001, 360),

    VITE_CAD_SCALE_SNAP: positiveNumber(0.1, 0.000001, 100),

    VITE_CAD_SNAP_TOLERANCE_PX: integer(8, 1, 100),

    // --------------------------------------------------------
    // 04.15. CAD workspace
    // --------------------------------------------------------

    VITE_CAD_DEFAULT_TOOL: choice(['select', 'move', 'rotate', 'scale', 'measure'], 'select'),

    VITE_CAD_ENABLE_MULTI_SELECTION: boolean(true),

    VITE_CAD_ENABLE_OBJECT_HIGHLIGHT: boolean(true),

    VITE_CAD_ENABLE_SELECTION_OUTLINE: boolean(true),

    VITE_CAD_ENABLE_TRANSFORM_GIZMO: boolean(true),

    VITE_CAD_ENABLE_UNDO_REDO: boolean(true),

    VITE_CAD_HISTORY_LIMIT: integer(100, 1, 10000),

    VITE_CAD_MAX_PROJECT_OBJECTS: integer(1000, 1, 100000),

    VITE_CAD_MAX_FEATURE_COUNT: integer(5000, 1, 100000),

    VITE_CAD_ENABLE_KEYBOARD_SHORTCUTS: boolean(true),

    VITE_CAD_CONFIRM_DELETE: boolean(true),

    VITE_CAD_ENABLE_OBJECT_EXPLORER: boolean(true),

    VITE_CAD_ENABLE_PROPERTIES_PANEL: boolean(true),

    VITE_CAD_ENABLE_LAYER_PANEL: boolean(true),

    VITE_CAD_ENABLE_STATUS_BAR: boolean(true),

    // --------------------------------------------------------
    // 04.16. Geometry cache
    // --------------------------------------------------------

    VITE_ENABLE_GEOMETRY_CACHE: boolean(true),

    VITE_GEOMETRY_CACHE_MAX_ENTRIES: integer(50, 1, 10000),

    VITE_GEOMETRY_CACHE_MAX_BYTES: integer(134217728, 1024, 2147483648),

    VITE_GEOMETRY_CACHE_TTL_MS: milliseconds(600000, 1000),

    VITE_GEOMETRY_CACHE_SCHEMA_VERSION: schemaVersion(),

    // --------------------------------------------------------
    // 04.17. TanStack React Query
    // --------------------------------------------------------

    VITE_QUERY_STALE_TIME_MS: milliseconds(300000),

    VITE_QUERY_GC_TIME_MS: milliseconds(1800000),

    VITE_QUERY_RETRY_COUNT: integer(1, 0, 5),

    VITE_QUERY_RETRY_DELAY_MS: milliseconds(1000, 0, 60000),

    VITE_QUERY_REFETCH_ON_WINDOW_FOCUS: boolean(false),

    VITE_QUERY_REFETCH_ON_RECONNECT: boolean(true),

    VITE_QUERY_REFETCH_ON_MOUNT: boolean(true),

    VITE_QUERY_MUTATION_RETRY_COUNT: integer(0, 0, 0),

    VITE_QUERY_ENABLE_DEVTOOLS: boolean(true),

    // --------------------------------------------------------
    // 04.18. IndexedDB local recovery
    // --------------------------------------------------------

    VITE_ENABLE_LOCAL_RECOVERY: boolean(true),

    VITE_INDEXEDDB_NAME: text('jewelcad-studio'),

    VITE_INDEXEDDB_VERSION: schemaVersion(),

    VITE_INDEXEDDB_PROJECT_STORE: text('projects'),

    VITE_INDEXEDDB_RECOVERY_STORE: text('recovery'),

    VITE_INDEXEDDB_PREFERENCES_STORE: text('preferences'),

    VITE_RECOVERY_SCHEMA_VERSION: schemaVersion(),

    VITE_RECOVERY_MAX_PROJECTS: integer(10, 1, 1000),

    VITE_RECOVERY_MAX_REVISIONS_PER_PROJECT: integer(5, 1, 100),

    VITE_RECOVERY_MAX_STORAGE_MB: integer(250, 1, 4096),

    VITE_RECOVERY_RETENTION_DAYS: integer(7, 1, 365),

    VITE_RECOVERY_PROMPT_ON_STARTUP: boolean(true),

    VITE_RECOVERY_CLEAR_ON_LOGOUT: boolean(true),

    // --------------------------------------------------------
    // 04.19. Autosave
    // --------------------------------------------------------

    VITE_ENABLE_AUTOSAVE: boolean(true),

    VITE_AUTOSAVE_INTERVAL_MS: milliseconds(30000, 1000, 3600000),

    VITE_AUTOSAVE_DEBOUNCE_MS: milliseconds(1500, 0, 60000),

    VITE_AUTOSAVE_ONLY_WHEN_DIRTY: boolean(true),

    VITE_AUTOSAVE_LOCAL_ENABLED: boolean(true),

    VITE_AUTOSAVE_REMOTE_ENABLED: boolean(false),

    VITE_AUTOSAVE_MAX_RETRY_COUNT: integer(2, 0, 10),

    VITE_AUTOSAVE_RETRY_DELAY_MS: milliseconds(2000, 0, 60000),

    VITE_ENABLE_UNSAVED_CHANGES_WARNING: boolean(true),

    // --------------------------------------------------------
    // 04.20. Jewellery design defaults
    // --------------------------------------------------------

    VITE_JEWELLERY_DEFAULT_CATEGORY: choice(JEWELLERY_CATEGORIES, 'ring'),

    VITE_JEWELLERY_DEFAULT_MATERIAL_ID: optionalText(),

    VITE_RING_DEFAULT_INNER_DIAMETER_MM: positiveNumber(18, 1, 100),

    VITE_RING_DEFAULT_BAND_WIDTH_MM: positiveNumber(3, 0.01, 100),

    VITE_RING_DEFAULT_RADIAL_THICKNESS_MM: positiveNumber(1.8, 0.01, 100),

    VITE_GEMSTONE_DEFAULT_SHAPE: choice(GEMSTONE_SHAPES, 'round'),

    VITE_GEMSTONE_DEFAULT_DIAMETER_MM: positiveNumber(5, 0.01, 1000),

    VITE_SETTING_DEFAULT_TYPE: choice(SETTING_TYPES, 'prong'),

    VITE_SETTING_DEFAULT_PRONG_COUNT: integer(4, 2, 24),

    // --------------------------------------------------------
    // 04.21. Manufacturing validation
    // --------------------------------------------------------

    VITE_MANUFACTURING_REQUIRE_PROFILE: boolean(true),

    VITE_MANUFACTURING_VALIDATE_SOLID: boolean(true),

    VITE_MANUFACTURING_VALIDATE_WALL_THICKNESS: boolean(true),

    VITE_MANUFACTURING_VALIDATE_PRONG_DIMENSIONS: boolean(true),

    VITE_MANUFACTURING_VALIDATE_GEMSTONE_CLEARANCE: boolean(true),

    VITE_MANUFACTURING_VALIDATE_MESH_MANIFOLD: boolean(true),

    VITE_MANUFACTURING_BLOCK_INVALID_EXPORT: boolean(true),

    VITE_MANUFACTURING_REQUIRE_APPROVED_REVISION: boolean(true),

    VITE_MANUFACTURING_DEFAULT_PROFILE_ID: optionalText(),

    // --------------------------------------------------------
    // 04.22. CAD import and export
    // --------------------------------------------------------

    VITE_CAD_MAX_IMPORT_FILE_SIZE_MB: integer(50, 1, 2048),

    VITE_CAD_MAX_EXPORT_FILE_SIZE_MB: integer(100, 1, 2048),

    VITE_CAD_IMPORT_ALLOWED_FORMATS: csv('step,stp,stl,brep,obj,glb,gltf', IMPORT_FORMATS),

    VITE_CAD_EXPORT_ALLOWED_FORMATS: csv('step,stl,brep,obj,glb', EXPORT_FORMATS),

    VITE_CAD_DEFAULT_EXPORT_FORMAT: choice(EXPORT_FORMATS, 'stl'),

    VITE_CAD_EXPORT_UNIT: fixedValue('mm'),

    VITE_CAD_EXPORT_VALIDATE_GEOMETRY: boolean(true),

    VITE_CAD_EXPORT_VALIDATE_MESH: boolean(true),

    VITE_CAD_EXPORT_INCLUDE_METADATA: boolean(true),

    // --------------------------------------------------------
    // 04.23. Rendering and preview
    // --------------------------------------------------------

    VITE_RENDER_DEFAULT_QUALITY: choice(QUALITY_PRESETS, 'medium'),

    VITE_RENDER_ENABLE_ENVIRONMENT: boolean(true),

    VITE_RENDER_ENABLE_REFLECTIONS: boolean(true),

    VITE_RENDER_ENABLE_SHADOWS: boolean(true),

    VITE_RENDER_ENVIRONMENT_PATH: directoryPath('/assets/environments/'),

    VITE_RENDER_TEXTURE_PATH: directoryPath('/assets/textures/'),

    VITE_RENDER_MODEL_PATH: directoryPath('/assets/models/'),

    VITE_RENDER_PREVIEW_WIDTH: integer(1280, 64, 16384),

    VITE_RENDER_PREVIEW_HEIGHT: integer(720, 64, 16384),

    VITE_RENDER_THUMBNAIL_WIDTH: integer(320, 16, 4096),

    VITE_RENDER_THUMBNAIL_HEIGHT: integer(320, 16, 4096),

    VITE_RENDER_MAX_TEXTURE_SIZE: integer(4096, 128, 16384),

    VITE_RENDER_DEFAULT_IMAGE_FORMAT: choice(['png', 'jpeg', 'webp'], 'png'),

    VITE_RENDER_JPEG_QUALITY: numeric(0.9, {
      min: 0,
      max: 1,
    }),

    // --------------------------------------------------------
    // 04.24. Performance
    // --------------------------------------------------------

    VITE_ENABLE_LAZY_LOADING: boolean(true),

    VITE_ENABLE_PERFORMANCE_MONITORING: boolean(false),

    VITE_SEARCH_DEBOUNCE_MS: milliseconds(300, 0, 10000),

    VITE_INPUT_DEBOUNCE_MS: milliseconds(150, 0, 10000),

    VITE_RESIZE_DEBOUNCE_MS: milliseconds(150, 0, 10000),

    VITE_CAD_INTERACTION_THROTTLE_MS: milliseconds(16, 0, 1000),

    VITE_ENABLE_GEOMETRY_DISPOSAL: boolean(true),

    VITE_ENABLE_TEXTURE_DISPOSAL: boolean(true),

    VITE_ENABLE_VIEWPORT_INSTANCING: boolean(true),

    VITE_ENABLE_ADAPTIVE_RENDER_QUALITY: boolean(true),

    // --------------------------------------------------------
    // 04.25. Logging and diagnostics
    // --------------------------------------------------------

    VITE_LOG_LEVEL: choice(['debug', 'info', 'warn', 'error', 'silent'], 'debug'),

    VITE_ENABLE_CONSOLE_LOGS: boolean(true),

    VITE_ENABLE_ERROR_LOGGING: boolean(true),

    VITE_ENABLE_CAD_DIAGNOSTICS: boolean(true),

    VITE_ENABLE_WORKER_DIAGNOSTICS: boolean(true),

    VITE_ENABLE_REMOTE_LOGGING: boolean(false),

    VITE_REMOTE_LOGGING_URL: optionalHttpUrl(),

    VITE_ENABLE_TELEMETRY: boolean(false),

    // --------------------------------------------------------
    // 04.26. Development tools
    // --------------------------------------------------------

    VITE_ENABLE_DEVTOOLS: boolean(true),

    VITE_ENABLE_REDUX_DEVTOOLS: boolean(true),

    VITE_ENABLE_QUERY_DEVTOOLS: boolean(true),

    VITE_ENABLE_CAD_DEBUG_PANEL: boolean(true),

    VITE_ENABLE_VIEWPORT_STATS: boolean(false),

    VITE_ENABLE_GEOMETRY_DEBUG: boolean(false),

    VITE_ENABLE_BOUNDING_BOX_DEBUG: boolean(false),

    VITE_ENABLE_NORMALS_DEBUG: boolean(false),

    VITE_ENABLE_MSW: boolean(false),

    // --------------------------------------------------------
    // 04.27. Frontend security
    // --------------------------------------------------------

    VITE_ENABLE_EXTERNAL_ASSETS: boolean(false),

    VITE_ALLOWED_EXTERNAL_ASSET_ORIGINS: externalOrigins,

    VITE_ENABLE_CLIENT_FILE_VALIDATION: boolean(true),

    VITE_ENABLE_SENSITIVE_LOG_REDACTION: boolean(true),

    VITE_ENABLE_PUBLIC_PROJECT_SHARING: boolean(false),

    // --------------------------------------------------------
    // 04.28. Application storage
    // --------------------------------------------------------

    VITE_STORAGE_KEY_PREFIX: text('jewelcad-studio'),

    VITE_STORAGE_SCHEMA_VERSION: schemaVersion(),

    VITE_ENABLE_LOCAL_PREFERENCES: boolean(true),

    VITE_PERSIST_WORKSPACE_LAYOUT: boolean(true),

    VITE_PERSIST_CAMERA_PREFERENCES: boolean(true),

    VITE_PERSIST_GRID_PREFERENCES: boolean(true),

    // --------------------------------------------------------
    // 04.29. Vite development server
    // --------------------------------------------------------

    VITE_DEV_HOST: text('localhost'),

    VITE_DEV_PORT: port(5173),

    VITE_DEV_STRICT_PORT: boolean(true),

    VITE_DEV_OPEN_BROWSER: boolean(false),

    VITE_DEV_HMR: boolean(true),

    VITE_DEV_USE_POLLING: boolean(false),

    VITE_DEV_ENABLE_API_PROXY: boolean(false),

    VITE_DEV_API_PROXY_TARGET: text('http://localhost:5000').refine(
      (value) => isHttpUrl(value) && new URL(value).pathname === '/',
      {
        message: 'Expected an HTTP/HTTPS origin.',
      },
    ),

    VITE_ENABLE_CROSS_ORIGIN_ISOLATION: boolean(false),

    // --------------------------------------------------------
    // 04.30. Vite production build
    // --------------------------------------------------------

    VITE_BUILD_SOURCEMAP: boolean(false),

    VITE_BUILD_MINIFY: boolean(true),

    VITE_BUILD_MANIFEST: boolean(true),

    VITE_BUILD_MANUAL_CHUNKS: boolean(true),

    VITE_BUILD_CHUNK_WARNING_LIMIT_KB: integer(1000, 100, 10000),

    VITE_PREVIEW_PORT: port(4173),
  })

  // ==========================================================
  // 05. CROSS-FIELD VALIDATION
  // ==========================================================

  .superRefine((config, context) => {
    const issue = (field, message) => {
      context.addIssue({
        code: 'custom',
        path: [field],
        message,
      });
    };

    // --------------------------------------------------------
    // 05.01. API configuration
    // --------------------------------------------------------

    if (config.VITE_API_DEFAULT_PAGE_SIZE > config.VITE_API_MAX_PAGE_SIZE) {
      issue('VITE_API_DEFAULT_PAGE_SIZE', 'Default page size cannot exceed maximum page size.');
    }

    if (config.VITE_ENABLE_AUTH && !config.VITE_ENABLE_BACKEND_API) {
      issue('VITE_ENABLE_AUTH', 'Authentication requires backend API integration.');
    }

    // --------------------------------------------------------
    // 05.02. Theme configuration
    // --------------------------------------------------------

    if (config.VITE_COLLAPSED_SIDEBAR_WIDTH >= config.VITE_DEFAULT_SIDEBAR_WIDTH) {
      issue(
        'VITE_COLLAPSED_SIDEBAR_WIDTH',
        'Collapsed sidebar must be narrower than the expanded sidebar.',
      );
    }

    // --------------------------------------------------------
    // 05.03. CAD kernel dependencies
    // --------------------------------------------------------

    if (config.VITE_ENABLE_CAD_KERNEL && config.VITE_CAD_KERNEL_ENGINE === 'none') {
      issue('VITE_CAD_KERNEL_ENGINE', 'An enabled CAD kernel requires a valid engine.');
    }

    if (config.VITE_ENABLE_CAD_KERNEL && config.VITE_CAD_KERNEL_VERSION === 'unselected') {
      issue(
        'VITE_CAD_KERNEL_VERSION',
        'Select and verify a CAD kernel version before enabling it.',
      );
    }

    if (config.VITE_ENABLE_CAD_KERNEL && !config.VITE_ENABLE_GEOMETRY_WORKER) {
      issue('VITE_ENABLE_GEOMETRY_WORKER', 'The CAD kernel requires the geometry worker.');
    }

    if (config.VITE_CAD_ENABLE_EXACT_GEOMETRY && !config.VITE_ENABLE_CAD_KERNEL) {
      issue('VITE_CAD_ENABLE_EXACT_GEOMETRY', 'Exact geometry requires an enabled CAD kernel.');
    }

    if (config.VITE_CAD_ENABLE_BOOLEAN_OPERATIONS && !config.VITE_CAD_ENABLE_EXACT_GEOMETRY) {
      issue(
        'VITE_CAD_ENABLE_BOOLEAN_OPERATIONS',
        'Boolean operations require exact geometry support.',
      );
    }

    if (config.VITE_CAD_ENABLE_PARAMETRIC_FEATURES && !config.VITE_CAD_ENABLE_EXACT_GEOMETRY) {
      issue(
        'VITE_CAD_ENABLE_PARAMETRIC_FEATURES',
        'Parametric modelling requires exact geometry support.',
      );
    }

    // --------------------------------------------------------
    // 05.04. WASM configuration
    // --------------------------------------------------------

    if (config.VITE_CAD_WASM_INITIAL_MEMORY_MB > config.VITE_CAD_WASM_MAX_MEMORY_MB) {
      issue(
        'VITE_CAD_WASM_INITIAL_MEMORY_MB',
        'Initial WASM memory cannot exceed maximum WASM memory.',
      );
    }

    if (!config.VITE_CAD_WASM_FILE.toLowerCase().endsWith('.wasm')) {
      issue('VITE_CAD_WASM_FILE', 'WASM runtime filename must end with .wasm.');
    }

    if (!/\.(js|mjs)$/i.test(config.VITE_CAD_WASM_LOADER_FILE)) {
      issue('VITE_CAD_WASM_LOADER_FILE', 'WASM loader must be a JavaScript module.');
    }

    // --------------------------------------------------------
    // 05.05. Geometry worker configuration
    // --------------------------------------------------------

    if (
      config.VITE_GEOMETRY_WORKER_MAX_CONCURRENT_JOBS > config.VITE_GEOMETRY_WORKER_MAX_QUEUE_SIZE
    ) {
      issue(
        'VITE_GEOMETRY_WORKER_MAX_QUEUE_SIZE',
        'Queue capacity cannot be lower than concurrent jobs.',
      );
    }

    if (
      config.VITE_GEOMETRY_WORKER_EXPORT_TIMEOUT_MS <
      config.VITE_GEOMETRY_WORKER_OPERATION_TIMEOUT_MS
    ) {
      issue(
        'VITE_GEOMETRY_WORKER_EXPORT_TIMEOUT_MS',
        'Export timeout must not be shorter than operation timeout.',
      );
    }

    // --------------------------------------------------------
    // 05.06. Geometry tolerances
    // --------------------------------------------------------

    if (config.VITE_CAD_GEOMETRY_TOLERANCE_MM > config.VITE_CAD_LINEAR_TOLERANCE_MM) {
      issue('VITE_CAD_GEOMETRY_TOLERANCE_MM', 'Geometry tolerance cannot exceed linear tolerance.');
    }

    if (config.VITE_CAD_MIN_FEATURE_SIZE_MM <= config.VITE_CAD_GEOMETRY_TOLERANCE_MM) {
      issue('VITE_CAD_MIN_FEATURE_SIZE_MM', 'Minimum feature size must exceed geometry tolerance.');
    }

    if (config.VITE_CAD_MAX_MODEL_DIMENSION_MM <= config.VITE_CAD_MIN_FEATURE_SIZE_MM) {
      issue(
        'VITE_CAD_MAX_MODEL_DIMENSION_MM',
        'Maximum model dimension must exceed minimum feature size.',
      );
    }

    // --------------------------------------------------------
    // 05.07. Tessellation quality
    // --------------------------------------------------------

    const tessellationChecks = [
      ['VITE_CAD_HIGH_QUALITY_LINEAR_DEFLECTION_MM', 'VITE_CAD_TESSELLATION_LINEAR_DEFLECTION_MM'],
      ['VITE_CAD_TESSELLATION_LINEAR_DEFLECTION_MM', 'VITE_CAD_PREVIEW_LINEAR_DEFLECTION_MM'],
      [
        'VITE_CAD_HIGH_QUALITY_ANGULAR_DEFLECTION_RAD',
        'VITE_CAD_TESSELLATION_ANGULAR_DEFLECTION_RAD',
      ],
      ['VITE_CAD_TESSELLATION_ANGULAR_DEFLECTION_RAD', 'VITE_CAD_PREVIEW_ANGULAR_DEFLECTION_RAD'],
      ['VITE_CAD_EXPORT_LINEAR_DEFLECTION_MM', 'VITE_CAD_TESSELLATION_LINEAR_DEFLECTION_MM'],
      ['VITE_CAD_EXPORT_ANGULAR_DEFLECTION_RAD', 'VITE_CAD_TESSELLATION_ANGULAR_DEFLECTION_RAD'],
    ];

    for (const [finer, coarser] of tessellationChecks) {
      if (config[finer] > config[coarser]) {
        issue(finer, `Deflection must not exceed ${coarser}.`);
      }
    }

    // --------------------------------------------------------
    // 05.08. WebGL and camera
    // --------------------------------------------------------

    if (config.VITE_WEBGL_MIN_DPR > config.VITE_WEBGL_MAX_DPR) {
      issue('VITE_WEBGL_MIN_DPR', 'Minimum DPR cannot exceed maximum DPR.');
    }

    if (config.VITE_CAD_CAMERA_NEAR >= config.VITE_CAD_CAMERA_FAR) {
      issue('VITE_CAD_CAMERA_FAR', 'Far clipping plane must exceed the near clipping plane.');
    }

    if (config.VITE_CAD_CAMERA_MIN_DISTANCE >= config.VITE_CAD_CAMERA_MAX_DISTANCE) {
      issue(
        'VITE_CAD_CAMERA_MAX_DISTANCE',
        'Maximum camera distance must exceed minimum distance.',
      );
    }

    const cameraDistance = Math.hypot(
      config.VITE_CAD_CAMERA_POSITION_X - config.VITE_CAD_CAMERA_TARGET_X,

      config.VITE_CAD_CAMERA_POSITION_Y - config.VITE_CAD_CAMERA_TARGET_Y,

      config.VITE_CAD_CAMERA_POSITION_Z - config.VITE_CAD_CAMERA_TARGET_Z,
    );

    if (
      cameraDistance < config.VITE_CAD_CAMERA_MIN_DISTANCE ||
      cameraDistance > config.VITE_CAD_CAMERA_MAX_DISTANCE
    ) {
      issue(
        'VITE_CAD_CAMERA_POSITION_X',
        'Initial camera distance must be within configured camera limits.',
      );
    }

    // --------------------------------------------------------
    // 05.09. Grid configuration
    // --------------------------------------------------------

    if (config.VITE_CAD_GRID_MAJOR_INTERVAL_MM > config.VITE_CAD_GRID_SIZE_MM) {
      issue('VITE_CAD_GRID_MAJOR_INTERVAL_MM', 'Major grid interval cannot exceed grid size.');
    }

    // --------------------------------------------------------
    // 05.10. React Query cache
    // --------------------------------------------------------

    if (config.VITE_QUERY_GC_TIME_MS < config.VITE_QUERY_STALE_TIME_MS) {
      issue(
        'VITE_QUERY_GC_TIME_MS',
        'Cache garbage collection time must not be shorter than stale time.',
      );
    }

    // --------------------------------------------------------
    // 05.11. IndexedDB configuration
    // --------------------------------------------------------

    const storeNames = [
      config.VITE_INDEXEDDB_PROJECT_STORE,
      config.VITE_INDEXEDDB_RECOVERY_STORE,
      config.VITE_INDEXEDDB_PREFERENCES_STORE,
    ];

    if (new Set(storeNames).size !== storeNames.length) {
      issue('VITE_INDEXEDDB_RECOVERY_STORE', 'IndexedDB object store names must be unique.');
    }

    // --------------------------------------------------------
    // 05.12. Autosave configuration
    // --------------------------------------------------------

    if (config.VITE_AUTOSAVE_DEBOUNCE_MS >= config.VITE_AUTOSAVE_INTERVAL_MS) {
      issue(
        'VITE_AUTOSAVE_DEBOUNCE_MS',
        'Autosave debounce must be shorter than autosave interval.',
      );
    }

    if (
      config.VITE_ENABLE_AUTOSAVE &&
      config.VITE_AUTOSAVE_LOCAL_ENABLED &&
      !config.VITE_ENABLE_LOCAL_RECOVERY
    ) {
      issue('VITE_AUTOSAVE_LOCAL_ENABLED', 'Local autosave requires local recovery storage.');
    }

    if (
      config.VITE_ENABLE_AUTOSAVE &&
      config.VITE_AUTOSAVE_REMOTE_ENABLED &&
      !config.VITE_ENABLE_BACKEND_API
    ) {
      issue('VITE_AUTOSAVE_REMOTE_ENABLED', 'Remote autosave requires backend API integration.');
    }

    if (
      config.VITE_ENABLE_AUTOSAVE &&
      !config.VITE_AUTOSAVE_LOCAL_ENABLED &&
      !config.VITE_AUTOSAVE_REMOTE_ENABLED
    ) {
      issue('VITE_ENABLE_AUTOSAVE', 'Autosave requires at least one enabled storage destination.');
    }

    // --------------------------------------------------------
    // 05.13. Jewellery design dimensions
    // --------------------------------------------------------

    const ringOuterDiameter =
      config.VITE_RING_DEFAULT_INNER_DIAMETER_MM + config.VITE_RING_DEFAULT_RADIAL_THICKNESS_MM * 2;

    if (ringOuterDiameter > config.VITE_CAD_MAX_MODEL_DIMENSION_MM) {
      issue(
        'VITE_RING_DEFAULT_INNER_DIAMETER_MM',
        'Default ring exceeds maximum model dimensions.',
      );
    }

    if (config.VITE_RING_DEFAULT_BAND_WIDTH_MM > config.VITE_CAD_MAX_MODEL_DIMENSION_MM) {
      issue(
        'VITE_RING_DEFAULT_BAND_WIDTH_MM',
        'Default band width exceeds maximum model dimensions.',
      );
    }

    // --------------------------------------------------------
    // 05.14. Import and export
    // --------------------------------------------------------

    if (config.VITE_ENABLE_CAD_IMPORT && config.VITE_CAD_IMPORT_ALLOWED_FORMATS.length === 0) {
      issue('VITE_CAD_IMPORT_ALLOWED_FORMATS', 'At least one import format is required.');
    }

    if (
      config.VITE_ENABLE_CAD_EXPORT &&
      !config.VITE_CAD_EXPORT_ALLOWED_FORMATS.includes(config.VITE_CAD_DEFAULT_EXPORT_FORMAT)
    ) {
      issue(
        'VITE_CAD_DEFAULT_EXPORT_FORMAT',
        'Default export format must be included in allowed export formats.',
      );
    }

    // --------------------------------------------------------
    // 05.15. Remote logging
    // --------------------------------------------------------

    if (config.VITE_ENABLE_REMOTE_LOGGING && !config.VITE_REMOTE_LOGGING_URL) {
      issue('VITE_REMOTE_LOGGING_URL', 'Remote logging requires a valid destination URL.');
    }

    // --------------------------------------------------------
    // 05.16. External asset security
    // --------------------------------------------------------

    if (
      config.VITE_ENABLE_EXTERNAL_ASSETS &&
      config.VITE_ALLOWED_EXTERNAL_ASSET_ORIGINS.length === 0
    ) {
      issue(
        'VITE_ALLOWED_EXTERNAL_ASSET_ORIGINS',
        'External assets require an explicit origin allowlist.',
      );
    }
  });

// ============================================================
// 06. PRODUCTION SAFETY OVERRIDES
// ============================================================

const PRODUCTION_OVERRIDES = Object.freeze({
  VITE_ENABLE_MOCK_DATA: false,

  VITE_ENABLE_DEVTOOLS: false,

  VITE_ENABLE_REDUX_DEVTOOLS: false,

  VITE_ENABLE_QUERY_DEVTOOLS: false,

  VITE_QUERY_ENABLE_DEVTOOLS: false,

  VITE_ENABLE_CAD_DEBUG_PANEL: false,

  VITE_ENABLE_VIEWPORT_STATS: false,

  VITE_ENABLE_GEOMETRY_DEBUG: false,

  VITE_ENABLE_BOUNDING_BOX_DEBUG: false,

  VITE_ENABLE_NORMALS_DEBUG: false,

  VITE_ENABLE_MSW: false,

  VITE_ENABLE_CONSOLE_LOGS: false,

  VITE_ENABLE_CAD_DIAGNOSTICS: false,

  VITE_ENABLE_WORKER_DIAGNOSTICS: false,

  VITE_ENABLE_REMOTE_LOGGING: false,

  VITE_ENABLE_TELEMETRY: false,

  VITE_ENABLE_CLIENT_FILE_VALIDATION: true,

  VITE_ENABLE_SENSITIVE_LOG_REDACTION: true,

  VITE_ENABLE_PUBLIC_PROJECT_SHARING: false,

  VITE_CAD_VALIDATE_OPERATION_RESULTS: true,

  VITE_CAD_PRESERVE_LAST_VALID_GEOMETRY: true,

  VITE_CAD_EXPORT_VALIDATE_GEOMETRY: true,

  VITE_CAD_EXPORT_VALIDATE_MESH: true,

  VITE_MANUFACTURING_REQUIRE_PROFILE: true,

  VITE_MANUFACTURING_VALIDATE_SOLID: true,

  VITE_MANUFACTURING_VALIDATE_WALL_THICKNESS: true,

  VITE_MANUFACTURING_VALIDATE_PRONG_DIMENSIONS: true,

  VITE_MANUFACTURING_VALIDATE_GEMSTONE_CLEARANCE: true,

  VITE_MANUFACTURING_VALIDATE_MESH_MANIFOLD: true,

  VITE_MANUFACTURING_BLOCK_INVALID_EXPORT: true,

  VITE_MANUFACTURING_REQUIRE_APPROVED_REVISION: true,

  VITE_GEOMETRY_WORKER_DISCARD_STALE_RESULTS: true,

  VITE_ENABLE_GEOMETRY_DISPOSAL: true,

  VITE_ENABLE_TEXTURE_DISPOSAL: true,

  VITE_RECOVERY_CLEAR_ON_LOGOUT: true,

  VITE_RESPECT_REDUCED_MOTION: true,

  VITE_QUERY_MUTATION_RETRY_COUNT: 0,

  VITE_DEV_OPEN_BROWSER: false,

  VITE_DEV_ENABLE_API_PROXY: false,

  VITE_BUILD_SOURCEMAP: false,

  VITE_BUILD_MINIFY: true,
});

// ============================================================
// 07. ENVIRONMENT ERROR CLASS
// ============================================================

export class EnvironmentValidationError extends Error {
  constructor(issues) {
    const safeIssues = issues.map((issue) => ({
      field: issue.path?.join('.') || 'environment',

      code: issue.code || 'invalid_configuration',

      // Avoid including raw environment values in errors.

      message: issue.code === 'custom' ? issue.message : 'Invalid configuration value.',
    }));

    const formattedIssues = safeIssues
      .map((issue) => `- ${issue.field}: ${issue.message}`)
      .join('\n');

    super(`JewelCAD Studio environment validation failed:\n${formattedIssues}`);

    this.name = 'EnvironmentValidationError';

    this.issues = safeIssues;
  }
}

// ============================================================
// 08. PRODUCTION CONFIGURATION VALIDATION
// ============================================================

function validateProductionConfiguration(config) {
  const issues = [];

  const issue = (field, message) => {
    issues.push({
      code: 'custom',
      path: [field],
      message,
    });
  };

  if (
    config.VITE_ENABLE_BACKEND_API &&
    !config.VITE_API_BASE_URL.startsWith('/') &&
    !config.VITE_API_BASE_URL.startsWith('https://')
  ) {
    issue(
      'VITE_API_BASE_URL',
      'Production API requests require HTTPS or a same-origin relative URL.',
    );
  }

  if (
    config.VITE_ENABLE_EXTERNAL_ASSETS &&
    config.VITE_ALLOWED_EXTERNAL_ASSET_ORIGINS.some((origin) => !origin.startsWith('https://'))
  ) {
    issue(
      'VITE_ALLOWED_EXTERNAL_ASSET_ORIGINS',
      'Production external asset origins must use HTTPS.',
    );
  }

  if (config.VITE_ENABLE_CAD_EXPORT && !config.VITE_ENABLE_MANUFACTURING_VALIDATION) {
    issue('VITE_ENABLE_CAD_EXPORT', 'Production CAD export requires manufacturing validation.');
  }

  if (config.VITE_ENABLE_CAD_EXPORT && !config.VITE_CAD_ENABLE_EXACT_GEOMETRY) {
    issue('VITE_ENABLE_CAD_EXPORT', 'Production CAD export requires exact geometry support.');
  }

  if (
    config.VITE_ENABLE_CAD_EXPORT &&
    (!config.VITE_ENABLE_BACKEND_API ||
      !config.VITE_ENABLE_AUTH ||
      !config.VITE_ENABLE_PROJECT_VERSIONING)
  ) {
    issue(
      'VITE_ENABLE_CAD_EXPORT',
      'Production export requires authenticated backend revision management.',
    );
  }

  if (
    config.VITE_ENABLE_COLLABORATION &&
    (!config.VITE_ENABLE_AUTH || !config.VITE_ENABLE_BACKEND_API)
  ) {
    issue(
      'VITE_ENABLE_COLLABORATION',
      'Production collaboration requires authentication and backend integration.',
    );
  }

  if (issues.length > 0) {
    throw new EnvironmentValidationError(issues);
  }
}

// ============================================================
// 09. IMMUTABLE CONFIGURATION UTILITY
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

// ============================================================
// 10. SENSITIVE ENVIRONMENT KEY DETECTION
// ============================================================

const SENSITIVE_KEY_PATTERN =
  /(?:PASSWORD|PASSWD|SECRET|PRIVATE_KEY|ACCESS_KEY|API_KEY|AUTH_TOKEN|ACCESS_TOKEN|REFRESH_TOKEN|ENCRYPTION_KEY|DATABASE_URL|MONGODB_URI|MONGO_URI|CREDENTIALS)/i;

const PUBLIC_KEY_EXCEPTIONS = new Set(['VITE_API_WITH_CREDENTIALS']);

function validatePublicEnvironment(rawEnvironment) {
  const sensitiveKeys = Object.keys(rawEnvironment).filter(
    (key) =>
      key.startsWith('VITE_') && SENSITIVE_KEY_PATTERN.test(key) && !PUBLIC_KEY_EXCEPTIONS.has(key),
  );

  if (sensitiveKeys.length > 0) {
    throw new EnvironmentValidationError(
      sensitiveKeys.map((key) => ({
        code: 'custom',
        path: [key],
        message: 'Potentially sensitive configuration must not use the public VITE_ prefix.',
      })),
    );
  }
}

// ============================================================
// 11. RUNTIME ENVIRONMENT DETECTION
// ============================================================

function resolveRuntimeMode(rawEnvironment) {
  const mode =
    typeof rawEnvironment.MODE === 'string'
      ? rawEnvironment.MODE
      : rawEnvironment.VITE_APP_ENV || 'development';

  const isProduction =
    rawEnvironment.PROD === true ||
    rawEnvironment.PROD === 'true' ||
    mode === 'production' ||
    mode === 'staging' ||
    rawEnvironment.VITE_APP_ENV === 'production' ||
    rawEnvironment.VITE_APP_ENV === 'staging';

  const isTest = !isProduction && mode === 'test';

  const isDevelopment = !isProduction && !isTest && mode === 'development';

  return {
    mode,

    isDevelopment,

    isProduction,

    isTest,

    isStaging: mode === 'staging' || rawEnvironment.VITE_APP_ENV === 'staging',

    isServerRendering: rawEnvironment.SSR === true || rawEnvironment.SSR === 'true',
  };
}

// ============================================================
// 12. CENTRALIZED ENVIRONMENT PARSER
// ============================================================

export function parseEnvironment(rawEnvironment = {}) {
  if (
    rawEnvironment === null ||
    typeof rawEnvironment !== 'object' ||
    Array.isArray(rawEnvironment)
  ) {
    throw new EnvironmentValidationError([
      {
        code: 'custom',
        path: ['environment'],
        message: 'Environment configuration must be an object.',
      },
    ]);
  }

  validatePublicEnvironment(rawEnvironment);

  const runtime = resolveRuntimeMode(rawEnvironment);

  const effectiveEnvironment = {
    ...rawEnvironment,
  };

  // Keep runtime environment aligned with the actual build.

  if (runtime.isProduction) {
    effectiveEnvironment.VITE_APP_ENV = runtime.isStaging ? 'staging' : 'production';
  } else if (runtime.isTest) {
    effectiveEnvironment.VITE_APP_ENV = 'test';
  } else if (runtime.isDevelopment) {
    effectiveEnvironment.VITE_APP_ENV = 'development';
  }

  // Match the Vite API proxy fallback without modifying
  // the previously created environment template.

  if (
    effectiveEnvironment.VITE_DEV_ENABLE_API_PROXY === undefined ||
    effectiveEnvironment.VITE_DEV_ENABLE_API_PROXY === ''
  ) {
    effectiveEnvironment.VITE_DEV_ENABLE_API_PROXY =
      effectiveEnvironment.VITE_ENABLE_BACKEND_API ?? false;
  }

  // Derive the proxy target from an absolute API URL.

  if (
    !effectiveEnvironment.VITE_DEV_API_PROXY_TARGET &&
    typeof effectiveEnvironment.VITE_API_BASE_URL === 'string' &&
    isHttpUrl(effectiveEnvironment.VITE_API_BASE_URL)
  ) {
    effectiveEnvironment.VITE_DEV_API_PROXY_TARGET = new URL(
      effectiveEnvironment.VITE_API_BASE_URL,
    ).origin;
  }

  // Production safety overrides must be applied before
  // cross-field validation.

  if (runtime.isProduction) {
    Object.assign(effectiveEnvironment, PRODUCTION_OVERRIDES);

    effectiveEnvironment.VITE_LOG_LEVEL =
      rawEnvironment.VITE_LOG_LEVEL === 'silent' ? 'silent' : 'error';
  }

  const result = environmentSchema.safeParse(effectiveEnvironment);

  if (!result.success) {
    throw new EnvironmentValidationError(result.error.issues);
  }

  const config = {
    ...result.data,
  };

  // Normalize external origins.

  config.VITE_ALLOWED_EXTERNAL_ASSET_ORIGINS = [
    ...new Set(config.VITE_ALLOWED_EXTERNAL_ASSET_ORIGINS.map((origin) => new URL(origin).origin)),
  ];

  // Threaded WASM requires cross-origin isolation.
  // This flag expresses a requirement, not a verified
  // browser capability.

  config.VITE_ENABLE_CROSS_ORIGIN_ISOLATION =
    config.VITE_ENABLE_CROSS_ORIGIN_ISOLATION ||
    (config.VITE_ENABLE_CAD_KERNEL && config.VITE_CAD_WASM_ENABLE_THREADS);

  // Disable subordinate feature flags when their
  // parent capability is disabled.

  if (!config.VITE_ENABLE_DEVTOOLS) {
    config.VITE_ENABLE_REDUX_DEVTOOLS = false;

    config.VITE_ENABLE_QUERY_DEVTOOLS = false;

    config.VITE_QUERY_ENABLE_DEVTOOLS = false;

    config.VITE_ENABLE_CAD_DEBUG_PANEL = false;

    config.VITE_ENABLE_VIEWPORT_STATS = false;

    config.VITE_ENABLE_GEOMETRY_DEBUG = false;

    config.VITE_ENABLE_BOUNDING_BOX_DEBUG = false;

    config.VITE_ENABLE_NORMALS_DEBUG = false;
  }

  if (!config.VITE_ENABLE_GEOMETRY_WORKER) {
    config.VITE_GEOMETRY_WORKER_AUTO_RESTART = false;

    config.VITE_GEOMETRY_WORKER_ENABLE_CANCELLATION = false;

    config.VITE_GEOMETRY_WORKER_TRANSFER_BUFFERS = false;
  }

  if (!config.VITE_ENABLE_AUTOSAVE) {
    config.VITE_AUTOSAVE_LOCAL_ENABLED = false;

    config.VITE_AUTOSAVE_REMOTE_ENABLED = false;
  }

  if (!config.VITE_ENABLE_EXTERNAL_ASSETS) {
    config.VITE_ALLOWED_EXTERNAL_ASSET_ORIGINS = [];
  }

  if (!config.VITE_ENABLE_LOCAL_PREFERENCES) {
    config.VITE_PERSIST_THEME = false;

    config.VITE_PERSIST_WORKSPACE_LAYOUT = false;

    config.VITE_PERSIST_CAMERA_PREFERENCES = false;

    config.VITE_PERSIST_GRID_PREFERENCES = false;
  }

  if (runtime.isProduction) {
    validateProductionConfiguration(config);
  }

  return deepFreeze({
    ...config,

    MODE: runtime.mode,

    DEV: runtime.isDevelopment,

    PROD: runtime.isProduction,

    TEST: runtime.isTest,

    STAGING: runtime.isStaging,

    SSR: runtime.isServerRendering,

    BASE_URL: config.VITE_APP_BASE_PATH,
  });
}

// ============================================================
// 13. ENVIRONMENT VALIDATION HELPER
// ============================================================

export function validateEnvironment(rawEnvironment = {}) {
  try {
    return {
      success: true,

      data: parseEnvironment(rawEnvironment),

      errors: [],
    };
  } catch (error) {
    if (error instanceof EnvironmentValidationError) {
      return {
        success: false,

        data: null,

        errors: error.issues,
      };
    }

    throw error;
  }
}

// ============================================================
// 14. VITE RUNTIME ENVIRONMENT
// ============================================================

const rawEnvironment = import.meta.env ?? {};

export const env = parseEnvironment(rawEnvironment);

// ============================================================
// 15. RUNTIME FLAGS
// ============================================================

export const isDevelopment = env.DEV;

export const isProduction = env.PROD;

export const isTest = env.TEST;

export const isStaging = env.STAGING;

export const isServerRendering = env.SSR;

// ============================================================
// 16. FEATURE FLAG ACCESSOR
// ============================================================

export function isFeatureEnabled(featureName) {
  if (
    typeof featureName !== 'string' ||
    !Object.hasOwn(env, featureName) ||
    typeof env[featureName] !== 'boolean'
  ) {
    return false;
  }

  return env[featureName];
}

// ============================================================
// 17. ENVIRONMENT VALUE ACCESSOR
// ============================================================

export function getEnvValue(key, fallback = undefined) {
  if (typeof key !== 'string' || !Object.hasOwn(env, key)) {
    return fallback;
  }

  return env[key];
}

// ============================================================
// 18. PUBLIC ASSET URL RESOLUTION
// ============================================================

export function resolvePublicAssetUrl(assetPath) {
  if (typeof assetPath !== 'string') {
    throw new TypeError('Asset path must be a string.');
  }

  const normalizedPath = `/${assetPath.replace(/^\/+/, '')}`;

  if (
    assetPath.startsWith('//') ||
    /^[A-Za-z][A-Za-z0-9+.-]*:/.test(assetPath) ||
    !isSafeRelativePath(normalizedPath)
  ) {
    throw new Error('Invalid public asset path.');
  }

  return `${env.BASE_URL}${normalizedPath.slice(1)}`;
}

// ============================================================
// 19. DEFAULT EXPORT
// ============================================================

export default env;

// ============================================================
// NOTE:
// Client-side configuration is not a security boundary.
// Backend authorization and manufacturing validation remain
// mandatory. Build-time security settings must be enforced
// separately by Vite and the production hosting server.
// ============================================================

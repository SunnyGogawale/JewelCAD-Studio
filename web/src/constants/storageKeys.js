import * as appConfiguration from '../config/appConfig.js';
import * as cadConfiguration from './cadConstants.js';

/* =========================================================
   CENTRALIZED CONFIGURATION
========================================================= */

const appConfig =
  appConfiguration.default ??
  appConfiguration.appConfig ??
  appConfiguration.APP_CONFIG ??
  appConfiguration;

const cadConstants =
  cadConfiguration.default ??
  cadConfiguration.cadConstants ??
  cadConfiguration.CAD_CONSTANTS ??
  cadConfiguration;

const storageConfig =
  appConfig.storage ?? appConfig.storageConfig ?? appConfiguration.STORAGE_CONFIG ?? {};

const recoveryConfig = appConfig.recovery ?? appConfiguration.RECOVERY_CONFIG ?? {};

const cacheConfig =
  appConfig.geometryCache ??
  appConfig.cache?.geometry ??
  appConfiguration.GEOMETRY_CACHE_CONFIG ??
  {};

const autosaveConfig = appConfig.autosave ?? appConfiguration.AUTOSAVE_CONFIG ?? {};

const indexedDBConfig =
  appConfig.indexedDB ??
  storageConfig.indexedDB ??
  recoveryConfig.indexedDB ??
  appConfiguration.INDEXEDDB_CONFIG ??
  {};

const cadConfig = appConfig.cad ?? appConfiguration.CAD_CONFIG ?? {};

const environment = import.meta.env ?? {};

/* =========================================================
   INTERNAL HELPERS
========================================================= */

function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
}

function positiveInteger(value, fallback = 1) {
  const parsedValue = Number(value);

  return Number.isSafeInteger(parsedValue) && parsedValue > 0 ? parsedValue : fallback;
}

function nonEmptyString(value, fallback) {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback;
}

function resolveBoolean(value, fallback = false) {
  if (value === true || value === 'true' || value === '1') {
    return true;
  }

  if (value === false || value === 'false' || value === '0') {
    return false;
  }

  return fallback;
}

/* =========================================================
   STORAGE NAMESPACE
========================================================= */

export const STORAGE_NAMESPACE = nonEmptyString(
  storageConfig.keyPrefix ?? storageConfig.prefix ?? environment.VITE_STORAGE_KEY_PREFIX,
  'jewelcad-studio',
);

export const STORAGE_KEY_PREFIX = STORAGE_NAMESPACE;

export const STORAGE_KEY_SEPARATOR = ':';

export const STORAGE_SCHEMA_VERSION = positiveInteger(
  storageConfig.schemaVersion ?? environment.VITE_STORAGE_SCHEMA_VERSION,
  1,
);

export const STORAGE_SCHEMA_VERSIONS = deepFreeze({
  APPLICATION: STORAGE_SCHEMA_VERSION,

  PREFERENCES: positiveInteger(storageConfig.preferencesSchemaVersion, 1),

  THEME: positiveInteger(storageConfig.themeSchemaVersion, 1),

  WORKSPACE: positiveInteger(storageConfig.workspaceSchemaVersion, 1),

  CAMERA: positiveInteger(storageConfig.cameraSchemaVersion, 1),

  GRID: positiveInteger(storageConfig.gridSchemaVersion, 1),

  SNAPPING: positiveInteger(storageConfig.snappingSchemaVersion, 1),

  PROJECT: positiveInteger(storageConfig.projectSchemaVersion, 1),

  RECOVERY: positiveInteger(
    recoveryConfig.schemaVersion ?? environment.VITE_RECOVERY_SCHEMA_VERSION,
    1,
  ),

  AUTOSAVE: positiveInteger(autosaveConfig.schemaVersion, 1),

  GEOMETRY_CACHE: positiveInteger(
    cacheConfig.schemaVersion ?? environment.VITE_GEOMETRY_CACHE_SCHEMA_VERSION,
    1,
  ),

  CAD_PROTOCOL: positiveInteger(
    cadConfig.protocolVersion ?? environment.VITE_CAD_PROTOCOL_VERSION,
    1,
  ),

  FEATURE_GRAPH: positiveInteger(
    cadConfig.featureSchemaVersion ?? environment.VITE_CAD_FEATURE_SCHEMA_VERSION,
    1,
  ),

  MIGRATION: 1,
});

/* =========================================================
   STORAGE TYPES
========================================================= */

export const STORAGE_TYPES = deepFreeze({
  LOCAL: 'localStorage',
  SESSION: 'sessionStorage',
  INDEXED_DB: 'indexedDB',
  MEMORY: 'memory',
});

/* =========================================================
   STORAGE SCOPES
========================================================= */

export const STORAGE_SCOPES = deepFreeze({
  GLOBAL: 'global',
  USER: 'user',
  ORGANIZATION: 'organization',
  PROJECT: 'project',
  WORKSPACE: 'workspace',
  SESSION: 'session',
  CACHE: 'cache',
  SYSTEM: 'system',
});

export const STORAGE_SCOPE_VALUES = Object.freeze(Object.values(STORAGE_SCOPES));

/* =========================================================
   STORAGE CATEGORIES
========================================================= */

export const STORAGE_CATEGORIES = deepFreeze({
  APPLICATION: 'application',
  AUTHENTICATION: 'authentication',
  PREFERENCES: 'preferences',
  THEME: 'theme',
  UI: 'ui',
  WORKSPACE: 'workspace',
  CAMERA: 'camera',
  GRID: 'grid',
  SNAPPING: 'snapping',
  SELECTION: 'selection',
  PROJECT: 'project',
  RECOVERY: 'recovery',
  AUTOSAVE: 'autosave',
  GEOMETRY: 'geometry',
  CACHE: 'cache',
  IMPORT: 'import',
  EXPORT: 'export',
  RENDERING: 'rendering',
  MIGRATION: 'migration',
  DIAGNOSTICS: 'diagnostics',
  SYSTEM: 'system',
});

export const STORAGE_CATEGORY_VALUES = Object.freeze(Object.values(STORAGE_CATEGORIES));

/* =========================================================
   STORAGE KEY VALIDATION
========================================================= */

export const STORAGE_KEY_LIMITS = deepFreeze({
  MAX_KEY_LENGTH: 2048,
  MAX_SEGMENT_LENGTH: 256,
  MAX_SEGMENTS: 24,
  MAX_IDENTIFIER_LENGTH: 128,
  MAX_CACHE_HASH_LENGTH: 128,
});

export const STORAGE_VALIDATION_PATTERNS = Object.freeze({
  NAMESPACE: /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/,

  IDENTIFIER: /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/,

  KEY_SEGMENT: /^[a-zA-Z0-9][a-zA-Z0-9._~-]{0,255}$/,

  VERSION: /^v[1-9][0-9]*$/,

  CACHE_HASH: /^[a-fA-F0-9]{64}$/,

  UNSAFE_PROPERTY: /^(?:__proto__|prototype|constructor)$/i,
});

export function isValidStorageIdentifier(value) {
  return (
    typeof value === 'string' &&
    value.length <= STORAGE_KEY_LIMITS.MAX_IDENTIFIER_LENGTH &&
    STORAGE_VALIDATION_PATTERNS.IDENTIFIER.test(value) &&
    !STORAGE_VALIDATION_PATTERNS.UNSAFE_PROPERTY.test(value)
  );
}

export function isValidStorageNamespace(value) {
  return (
    typeof value === 'string' &&
    STORAGE_VALIDATION_PATTERNS.NAMESPACE.test(value) &&
    !STORAGE_VALIDATION_PATTERNS.UNSAFE_PROPERTY.test(value)
  );
}

export function isValidStorageSegment(value) {
  return (
    typeof value === 'string' &&
    value.length <= STORAGE_KEY_LIMITS.MAX_SEGMENT_LENGTH &&
    STORAGE_VALIDATION_PATTERNS.KEY_SEGMENT.test(value) &&
    !STORAGE_VALIDATION_PATTERNS.UNSAFE_PROPERTY.test(value)
  );
}

export function isValidStorageScope(scope) {
  return STORAGE_SCOPE_VALUES.includes(scope);
}

export function isValidStorageCategory(category) {
  return STORAGE_CATEGORY_VALUES.includes(category);
}

export function isValidSchemaVersion(version) {
  return Number.isSafeInteger(version) && version > 0;
}

export function isValidGeometryCacheHash(hash) {
  return typeof hash === 'string' && STORAGE_VALIDATION_PATTERNS.CACHE_HASH.test(hash);
}

export function validateStorageIdentifier(value, label = 'Identifier') {
  if (!isValidStorageIdentifier(value)) {
    throw new TypeError(`${label} is not a valid storage identifier.`);
  }

  return value;
}

export function validateStorageSegment(value) {
  if (!isValidStorageSegment(value)) {
    throw new TypeError('Invalid storage key segment.');
  }

  return value;
}

if (!isValidStorageNamespace(STORAGE_NAMESPACE)) {
  throw new Error('Invalid application storage namespace.');
}

/* =========================================================
   STORAGE KEY BUILDERS
========================================================= */

export function buildStorageKey(...segments) {
  if (segments.length === 0 || segments.length > STORAGE_KEY_LIMITS.MAX_SEGMENTS) {
    throw new RangeError('Invalid number of storage key segments.');
  }

  const normalizedSegments = segments.map((segment) => validateStorageSegment(segment));

  const key = [STORAGE_NAMESPACE, `v${STORAGE_SCHEMA_VERSION}`, ...normalizedSegments].join(
    STORAGE_KEY_SEPARATOR,
  );

  if (key.length > STORAGE_KEY_LIMITS.MAX_KEY_LENGTH) {
    throw new RangeError('Storage key exceeds the maximum length.');
  }

  return key;
}

export function buildGlobalStorageKey(...segments) {
  return buildStorageKey(STORAGE_SCOPES.GLOBAL, ...segments);
}

export function buildUserStorageKey(userId, ...segments) {
  return buildStorageKey(
    STORAGE_SCOPES.USER,
    validateStorageIdentifier(userId, 'User ID'),
    ...segments,
  );
}

export function buildOrganizationStorageKey(organizationId, ...segments) {
  return buildStorageKey(
    STORAGE_SCOPES.ORGANIZATION,
    validateStorageIdentifier(organizationId, 'Organization ID'),
    ...segments,
  );
}

export function buildProjectStorageKey(userId, projectId, ...segments) {
  return buildUserStorageKey(
    userId,
    STORAGE_SCOPES.PROJECT,
    validateStorageIdentifier(projectId, 'Project ID'),
    ...segments,
  );
}

export function buildWorkspaceStorageKey(userId, projectId, workspaceId, ...segments) {
  return buildProjectStorageKey(
    userId,
    projectId,
    STORAGE_SCOPES.WORKSPACE,
    validateStorageIdentifier(workspaceId, 'Workspace ID'),
    ...segments,
  );
}

export function buildSessionStorageKey(sessionId, ...segments) {
  return buildStorageKey(
    STORAGE_SCOPES.SESSION,
    validateStorageIdentifier(sessionId, 'Session ID'),
    ...segments,
  );
}

export function buildCacheStorageKey(...segments) {
  return buildStorageKey(STORAGE_SCOPES.CACHE, ...segments);
}

export function buildSystemStorageKey(...segments) {
  return buildStorageKey(STORAGE_SCOPES.SYSTEM, ...segments);
}

/* =========================================================
   STORAGE PREFIX BUILDERS
========================================================= */

export function buildStoragePrefix(...segments) {
  return `${buildStorageKey(...segments)}${STORAGE_KEY_SEPARATOR}`;
}

export function buildUserStoragePrefix(userId) {
  return `${buildUserStorageKey(userId)}${STORAGE_KEY_SEPARATOR}`;
}

export function buildProjectStoragePrefix(userId, projectId) {
  return `${buildProjectStorageKey(userId, projectId)}` + STORAGE_KEY_SEPARATOR;
}

export function buildWorkspaceStoragePrefix(userId, projectId, workspaceId) {
  return `${buildWorkspaceStorageKey(userId, projectId, workspaceId)}` + STORAGE_KEY_SEPARATOR;
}

export function buildOrganizationStoragePrefix(organizationId) {
  return `${buildOrganizationStorageKey(organizationId)}` + STORAGE_KEY_SEPARATOR;
}

export const STORAGE_PREFIXES = deepFreeze({
  APPLICATION: `${STORAGE_NAMESPACE}${STORAGE_KEY_SEPARATOR}`,

  CURRENT_VERSION: [STORAGE_NAMESPACE, `v${STORAGE_SCHEMA_VERSION}`, ''].join(
    STORAGE_KEY_SEPARATOR,
  ),

  GLOBAL: buildStoragePrefix(STORAGE_SCOPES.GLOBAL),

  USERS: buildStoragePrefix(STORAGE_SCOPES.USER),

  ORGANIZATIONS: buildStoragePrefix(STORAGE_SCOPES.ORGANIZATION),

  SESSIONS: buildStoragePrefix(STORAGE_SCOPES.SESSION),

  CACHE: buildStoragePrefix(STORAGE_SCOPES.CACHE),

  SYSTEM: buildStoragePrefix(STORAGE_SCOPES.SYSTEM),
});

/* =========================================================
   APPLICATION STORAGE KEYS
========================================================= */

export const APPLICATION_STORAGE_KEYS = deepFreeze({
  APP_VERSION: buildGlobalStorageKey(STORAGE_CATEGORIES.APPLICATION, 'version'),

  SCHEMA_VERSION: buildGlobalStorageKey(STORAGE_CATEGORIES.APPLICATION, 'schema-version'),

  FIRST_LAUNCH: buildGlobalStorageKey(STORAGE_CATEGORIES.APPLICATION, 'first-launch'),

  LAST_LAUNCH: buildGlobalStorageKey(STORAGE_CATEGORIES.APPLICATION, 'last-launch'),

  INSTALLATION_ID: buildGlobalStorageKey(STORAGE_CATEGORIES.APPLICATION, 'installation-id'),

  ONBOARDING_COMPLETED: buildGlobalStorageKey(
    STORAGE_CATEGORIES.APPLICATION,
    'onboarding-completed',
  ),

  RELEASE_NOTES_VERSION: buildGlobalStorageKey(
    STORAGE_CATEGORIES.APPLICATION,
    'release-notes-version',
  ),

  LOCALE: buildGlobalStorageKey(STORAGE_CATEGORIES.APPLICATION, 'locale'),

  TIMEZONE: buildGlobalStorageKey(STORAGE_CATEGORIES.APPLICATION, 'timezone'),

  CURRENCY: buildGlobalStorageKey(STORAGE_CATEGORIES.APPLICATION, 'currency'),

  LAST_ACTIVE_USER: buildGlobalStorageKey(STORAGE_CATEGORIES.APPLICATION, 'last-active-user'),
});

/* =========================================================
   THEME PREFERENCE CONSTANTS
========================================================= */

export const THEME_MODES = deepFreeze({
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
});

export const THEME_STORAGE_KEYS = deepFreeze({
  MODE: buildGlobalStorageKey(STORAGE_CATEGORIES.THEME, 'mode'),

  PREFERENCES: buildGlobalStorageKey(STORAGE_CATEGORIES.THEME, 'preferences'),

  ACCENT_COLOR: buildGlobalStorageKey(STORAGE_CATEGORIES.THEME, 'accent-color'),

  CONTRAST_MODE: buildGlobalStorageKey(STORAGE_CATEGORIES.THEME, 'contrast-mode'),

  FONT_SCALE: buildGlobalStorageKey(STORAGE_CATEGORIES.THEME, 'font-scale'),

  REDUCED_MOTION: buildGlobalStorageKey(STORAGE_CATEGORIES.THEME, 'reduced-motion'),
});

export function buildUserThemeStorageKey(userId) {
  return buildUserStorageKey(userId, STORAGE_CATEGORIES.THEME, 'preferences');
}

/* =========================================================
   UI STORAGE KEYS
========================================================= */

export const UI_STORAGE_KEYS = deepFreeze({
  SIDEBAR_COLLAPSED: buildGlobalStorageKey(STORAGE_CATEGORIES.UI, 'sidebar-collapsed'),

  SIDEBAR_WIDTH: buildGlobalStorageKey(STORAGE_CATEGORIES.UI, 'sidebar-width'),

  TABLE_DENSITY: buildGlobalStorageKey(STORAGE_CATEGORIES.UI, 'table-density'),

  DEFAULT_PAGE_SIZE: buildGlobalStorageKey(STORAGE_CATEGORIES.UI, 'default-page-size'),

  DISMISSED_NOTICES: buildGlobalStorageKey(STORAGE_CATEGORIES.UI, 'dismissed-notices'),

  KEYBOARD_SHORTCUTS: buildGlobalStorageKey(STORAGE_CATEGORIES.UI, 'keyboard-shortcuts'),

  ACCESSIBILITY: buildGlobalStorageKey(STORAGE_CATEGORIES.UI, 'accessibility'),

  TOOLTIP_PREFERENCES: buildGlobalStorageKey(STORAGE_CATEGORIES.UI, 'tooltip-preferences'),
});

/* =========================================================
   LOCAL STORAGE KEYS
========================================================= */

export const LOCAL_STORAGE_KEYS = deepFreeze({
  ...APPLICATION_STORAGE_KEYS,

  THEME_MODE: THEME_STORAGE_KEYS.MODE,

  THEME_PREFERENCES: THEME_STORAGE_KEYS.PREFERENCES,

  SIDEBAR_COLLAPSED: UI_STORAGE_KEYS.SIDEBAR_COLLAPSED,

  SIDEBAR_WIDTH: UI_STORAGE_KEYS.SIDEBAR_WIDTH,

  TABLE_DENSITY: UI_STORAGE_KEYS.TABLE_DENSITY,

  DEFAULT_PAGE_SIZE: UI_STORAGE_KEYS.DEFAULT_PAGE_SIZE,

  ACCESSIBILITY: UI_STORAGE_KEYS.ACCESSIBILITY,

  STORAGE_MIGRATION_VERSION: buildSystemStorageKey(STORAGE_CATEGORIES.MIGRATION, 'version'),

  STORAGE_MIGRATION_STATUS: buildSystemStorageKey(STORAGE_CATEGORIES.MIGRATION, 'status'),

  STORAGE_LAST_CLEANUP: buildSystemStorageKey(STORAGE_CATEGORIES.SYSTEM, 'last-cleanup'),
});

/* =========================================================
   SESSION STORAGE KEYS
========================================================= */

export const SESSION_STORAGE_KEYS = deepFreeze({
  SESSION_ID: buildStorageKey(STORAGE_SCOPES.SESSION, 'id'),

  ACTIVE_ROUTE: buildStorageKey(STORAGE_SCOPES.SESSION, 'active-route'),

  RETURN_ROUTE: buildStorageKey(STORAGE_SCOPES.SESSION, 'return-route'),

  ACTIVE_PROJECT_ID: buildStorageKey(STORAGE_SCOPES.SESSION, 'active-project-id'),

  ACTIVE_WORKSPACE_ID: buildStorageKey(STORAGE_SCOPES.SESSION, 'active-workspace-id'),

  RECOVERY_PROMPT_DISMISSED: buildStorageKey(STORAGE_SCOPES.SESSION, 'recovery-prompt-dismissed'),

  IMPORT_SESSION_ID: buildStorageKey(STORAGE_SCOPES.SESSION, 'import-session-id'),

  EXPORT_SESSION_ID: buildStorageKey(STORAGE_SCOPES.SESSION, 'export-session-id'),

  LAST_ACTIVITY: buildStorageKey(STORAGE_SCOPES.SESSION, 'last-activity'),
});

/* =========================================================
   USER PREFERENCE TYPES
========================================================= */

export const USER_PREFERENCE_TYPES = deepFreeze({
  GENERAL: 'general',
  THEME: 'theme',
  APPEARANCE: 'appearance',
  ACCESSIBILITY: 'accessibility',
  NOTIFICATIONS: 'notifications',
  KEYBOARD_SHORTCUTS: 'keyboard-shortcuts',
  UNITS: 'units',
  LANGUAGE: 'language',
  WORKSPACE: 'workspace',
  CAMERA: 'camera',
  GRID: 'grid',
  SNAPPING: 'snapping',
  RENDERING: 'rendering',
  AUTOSAVE: 'autosave',
  RECOVERY: 'recovery',
  IMPORT: 'import',
  EXPORT: 'export',
  PERFORMANCE: 'performance',
  MANUFACTURING: 'manufacturing',
});

export const USER_PREFERENCE_TYPE_VALUES = Object.freeze(Object.values(USER_PREFERENCE_TYPES));

export function isValidUserPreferenceType(type) {
  return USER_PREFERENCE_TYPE_VALUES.includes(type);
}

export function buildUserPreferenceKey(userId, preferenceType) {
  if (!isValidUserPreferenceType(preferenceType)) {
    throw new TypeError('Unsupported user preference type.');
  }

  return buildUserStorageKey(userId, STORAGE_CATEGORIES.PREFERENCES, preferenceType);
}

export function buildUserPreferenceKeys(userId) {
  return deepFreeze(
    Object.fromEntries(
      Object.entries(USER_PREFERENCE_TYPES).map(([name, type]) => [
        name,
        buildUserPreferenceKey(userId, type),
      ]),
    ),
  );
}

/* =========================================================
   WORKSPACE PREFERENCE TYPES
========================================================= */

export const WORKSPACE_PREFERENCE_TYPES = deepFreeze({
  LAYOUT: 'layout',
  ACTIVE_TOOL: 'active-tool',
  TOOLBAR: 'toolbar',
  LEFT_PANEL: 'left-panel',
  RIGHT_PANEL: 'right-panel',
  OBJECT_EXPLORER: 'object-explorer',
  PROPERTIES_PANEL: 'properties-panel',
  LAYER_PANEL: 'layer-panel',
  FEATURE_TREE: 'feature-tree',
  STATUS_BAR: 'status-bar',
  VIEWPORT: 'viewport',
  CAMERA: 'camera',
  GRID: 'grid',
  SNAPPING: 'snapping',
  SELECTION: 'selection',
  RENDERING: 'rendering',
  PANEL_SIZES: 'panel-sizes',
  PANEL_VISIBILITY: 'panel-visibility',
  DISPLAY_UNITS: 'display-units',
  TRANSFORM_MODE: 'transform-mode',
  COORDINATE_SYSTEM: 'coordinate-system',
});

export const WORKSPACE_PREFERENCE_TYPE_VALUES = Object.freeze(
  Object.values(WORKSPACE_PREFERENCE_TYPES),
);

export function buildWorkspacePreferenceKey(userId, projectId, workspaceId, preferenceType) {
  if (!WORKSPACE_PREFERENCE_TYPE_VALUES.includes(preferenceType)) {
    throw new TypeError('Unsupported workspace preference type.');
  }

  return buildWorkspaceStorageKey(
    userId,
    projectId,
    workspaceId,
    STORAGE_CATEGORIES.PREFERENCES,
    preferenceType,
  );
}

export function buildWorkspacePreferenceKeys(userId, projectId, workspaceId) {
  return deepFreeze(
    Object.fromEntries(
      Object.entries(WORKSPACE_PREFERENCE_TYPES).map(([name, type]) => [
        name,
        buildWorkspacePreferenceKey(userId, projectId, workspaceId, type),
      ]),
    ),
  );
}

/* =========================================================
   CAMERA PREFERENCE KEYS
========================================================= */

export const CAMERA_PREFERENCE_FIELDS = deepFreeze({
  TYPE: 'type',
  PRESET: 'preset',
  POSITION: 'position',
  TARGET: 'target',
  UP: 'up',
  ZOOM: 'zoom',
  FOV: 'fov',
  NEAR: 'near',
  FAR: 'far',
  ORTHOGRAPHIC_SCALE: 'orthographic-scale',
  DAMPING: 'damping',
  PAN_ENABLED: 'pan-enabled',
  ROTATE_ENABLED: 'rotate-enabled',
  ZOOM_ENABLED: 'zoom-enabled',
});

export function buildCameraPreferenceKey(userId, projectId, workspaceId) {
  return buildWorkspacePreferenceKey(
    userId,
    projectId,
    workspaceId,
    WORKSPACE_PREFERENCE_TYPES.CAMERA,
  );
}

/* =========================================================
   GRID PREFERENCE KEYS
========================================================= */

export const GRID_PREFERENCE_FIELDS = deepFreeze({
  VISIBLE: 'visible',
  SIZE: 'size',
  DIVISIONS: 'divisions',
  MAJOR_INTERVAL: 'major-interval',
  PLANE: 'plane',
  AXES_VISIBLE: 'axes-visible',
  ORIGIN_VISIBLE: 'origin-visible',
  VIEW_CUBE_VISIBLE: 'view-cube-visible',
  MAJOR_COLOR: 'major-color',
  MINOR_COLOR: 'minor-color',
  OPACITY: 'opacity',
});

export function buildGridPreferenceKey(userId, projectId, workspaceId) {
  return buildWorkspacePreferenceKey(
    userId,
    projectId,
    workspaceId,
    WORKSPACE_PREFERENCE_TYPES.GRID,
  );
}

/* =========================================================
   SNAPPING PREFERENCE KEYS
========================================================= */

export const SNAPPING_PREFERENCE_FIELDS = deepFreeze({
  ENABLED: 'enabled',
  GRID_ENABLED: 'grid-enabled',
  OBJECT_ENABLED: 'object-enabled',
  ANGLE_ENABLED: 'angle-enabled',
  ACTIVE_MODES: 'active-modes',
  POSITION_INCREMENT: 'position-increment',
  ROTATION_INCREMENT: 'rotation-increment',
  SCALE_INCREMENT: 'scale-increment',
  TOLERANCE: 'tolerance',
});

export function buildSnappingPreferenceKey(userId, projectId, workspaceId) {
  return buildWorkspacePreferenceKey(
    userId,
    projectId,
    workspaceId,
    WORKSPACE_PREFERENCE_TYPES.SNAPPING,
  );
}

/* =========================================================
   PROJECT STORAGE KEYS
========================================================= */

export const PROJECT_STORAGE_FIELDS = deepFreeze({
  METADATA: 'metadata',
  SETTINGS: 'settings',
  LAST_OPENED: 'last-opened',
  LAST_SAVED: 'last-saved',
  ACTIVE_REVISION: 'active-revision',
  WORKSPACE_STATE: 'workspace-state',
  THUMBNAIL_REFERENCE: 'thumbnail-reference',
  RECOVERY_METADATA: 'recovery-metadata',
  AUTOSAVE_METADATA: 'autosave-metadata',
  IMPORT_PREFERENCES: 'import-preferences',
  EXPORT_PREFERENCES: 'export-preferences',
  RENDER_PREFERENCES: 'render-preferences',
  MANUFACTURING_PROFILE: 'manufacturing-profile',
});

export function buildProjectStorageKeys(userId, projectId) {
  return deepFreeze(
    Object.fromEntries(
      Object.entries(PROJECT_STORAGE_FIELDS).map(([name, field]) => [
        name,
        buildProjectStorageKey(userId, projectId, STORAGE_CATEGORIES.PROJECT, field),
      ]),
    ),
  );
}

export function buildRecentProjectsKey(userId) {
  return buildUserStorageKey(userId, STORAGE_CATEGORIES.PROJECT, 'recent-projects');
}

export function buildFavoriteProjectsKey(userId) {
  return buildUserStorageKey(userId, STORAGE_CATEGORIES.PROJECT, 'favorite-projects');
}

/* =========================================================
   INDEXEDDB DATABASE CONFIGURATION
========================================================= */

export const INDEXED_DB_NAME = nonEmptyString(
  indexedDBConfig.name ?? recoveryConfig.databaseName ?? environment.VITE_INDEXEDDB_NAME,
  STORAGE_NAMESPACE,
);

export const INDEXED_DB_VERSION = positiveInteger(
  indexedDBConfig.version ?? environment.VITE_INDEXEDDB_VERSION,
  1,
);

export const INDEXED_DB_STORES = deepFreeze({
  PROJECTS: nonEmptyString(
    indexedDBConfig.stores?.projects ?? environment.VITE_INDEXEDDB_PROJECT_STORE,
    'projects',
  ),

  RECOVERY: nonEmptyString(
    indexedDBConfig.stores?.recovery ?? environment.VITE_INDEXEDDB_RECOVERY_STORE,
    'recovery',
  ),

  PREFERENCES: nonEmptyString(
    indexedDBConfig.stores?.preferences ?? environment.VITE_INDEXEDDB_PREFERENCES_STORE,
    'preferences',
  ),

  AUTOSAVE: 'autosave',

  GEOMETRY_CACHE: 'geometry-cache',

  PROJECT_THUMBNAILS: 'project-thumbnails',

  MIGRATIONS: 'migrations',
});

export const INDEXED_DB_STORE_NAMES = Object.freeze(Object.values(INDEXED_DB_STORES));

if (new Set(INDEXED_DB_STORE_NAMES).size !== INDEXED_DB_STORE_NAMES.length) {
  throw new Error('IndexedDB store names must be unique.');
}

if (!INDEXED_DB_STORE_NAMES.every(isValidStorageSegment)) {
  throw new Error('Invalid IndexedDB store name.');
}

export const INDEXED_DB_INDEXES = deepFreeze({
  USER_ID: 'by-user-id',
  ORGANIZATION_ID: 'by-organization-id',
  PROJECT_ID: 'by-project-id',
  WORKSPACE_ID: 'by-workspace-id',
  REVISION_ID: 'by-revision-id',
  USER_PROJECT: 'by-user-project',
  USER_PROJECT_REVISION: 'by-user-project-revision',
  CREATED_AT: 'by-created-at',
  UPDATED_AT: 'by-updated-at',
  EXPIRES_AT: 'by-expires-at',
  LAST_ACCESSED_AT: 'by-last-accessed-at',
  STATUS: 'by-status',
  CONTENT_HASH: 'by-content-hash',
  SCHEMA_VERSION: 'by-schema-version',
});

function createIndex(name, keyPath, unique = false) {
  return {
    name,
    keyPath,
    options: {
      unique,
    },
  };
}

export const INDEXED_DB_STORE_DEFINITIONS = deepFreeze([
  {
    name: INDEXED_DB_STORES.PROJECTS,

    options: {
      keyPath: 'id',
      autoIncrement: false,
    },

    indexes: [
      createIndex(INDEXED_DB_INDEXES.USER_ID, 'userId'),

      createIndex(INDEXED_DB_INDEXES.ORGANIZATION_ID, 'organizationId'),

      createIndex(INDEXED_DB_INDEXES.PROJECT_ID, 'projectId'),

      createIndex(INDEXED_DB_INDEXES.USER_PROJECT, ['userId', 'projectId'], true),

      createIndex(INDEXED_DB_INDEXES.UPDATED_AT, 'updatedAt'),
    ],
  },

  {
    name: INDEXED_DB_STORES.RECOVERY,

    options: {
      keyPath: 'id',
      autoIncrement: false,
    },

    indexes: [
      createIndex(INDEXED_DB_INDEXES.USER_ID, 'userId'),

      createIndex(INDEXED_DB_INDEXES.PROJECT_ID, 'projectId'),

      createIndex(INDEXED_DB_INDEXES.REVISION_ID, 'revisionId'),

      createIndex(INDEXED_DB_INDEXES.USER_PROJECT, ['userId', 'projectId']),

      createIndex(INDEXED_DB_INDEXES.USER_PROJECT_REVISION, ['userId', 'projectId', 'revisionId']),

      createIndex(INDEXED_DB_INDEXES.CREATED_AT, 'createdAt'),

      createIndex(INDEXED_DB_INDEXES.EXPIRES_AT, 'expiresAt'),

      createIndex(INDEXED_DB_INDEXES.STATUS, 'status'),
    ],
  },

  {
    name: INDEXED_DB_STORES.PREFERENCES,

    options: {
      keyPath: 'id',
      autoIncrement: false,
    },

    indexes: [
      createIndex(INDEXED_DB_INDEXES.USER_ID, 'userId'),

      createIndex(INDEXED_DB_INDEXES.UPDATED_AT, 'updatedAt'),

      createIndex(INDEXED_DB_INDEXES.SCHEMA_VERSION, 'schemaVersion'),
    ],
  },

  {
    name: INDEXED_DB_STORES.AUTOSAVE,

    options: {
      keyPath: 'id',
      autoIncrement: false,
    },

    indexes: [
      createIndex(INDEXED_DB_INDEXES.USER_ID, 'userId'),

      createIndex(INDEXED_DB_INDEXES.USER_PROJECT, ['userId', 'projectId'], true),

      createIndex(INDEXED_DB_INDEXES.UPDATED_AT, 'updatedAt'),

      createIndex(INDEXED_DB_INDEXES.STATUS, 'status'),
    ],
  },

  {
    name: INDEXED_DB_STORES.GEOMETRY_CACHE,

    options: {
      keyPath: 'id',
      autoIncrement: false,
    },

    indexes: [
      createIndex(INDEXED_DB_INDEXES.USER_ID, 'userId'),

      createIndex(INDEXED_DB_INDEXES.USER_PROJECT, ['userId', 'projectId']),

      createIndex(INDEXED_DB_INDEXES.CONTENT_HASH, 'contentHash'),

      createIndex(INDEXED_DB_INDEXES.LAST_ACCESSED_AT, 'lastAccessedAt'),

      createIndex(INDEXED_DB_INDEXES.EXPIRES_AT, 'expiresAt'),

      createIndex(INDEXED_DB_INDEXES.SCHEMA_VERSION, 'schemaVersion'),
    ],
  },

  {
    name: INDEXED_DB_STORES.PROJECT_THUMBNAILS,

    options: {
      keyPath: 'id',
      autoIncrement: false,
    },

    indexes: [
      createIndex(INDEXED_DB_INDEXES.USER_ID, 'userId'),

      createIndex(INDEXED_DB_INDEXES.USER_PROJECT, ['userId', 'projectId']),

      createIndex(INDEXED_DB_INDEXES.UPDATED_AT, 'updatedAt'),
    ],
  },

  {
    name: INDEXED_DB_STORES.MIGRATIONS,

    options: {
      keyPath: 'id',
      autoIncrement: false,
    },

    indexes: [
      createIndex(INDEXED_DB_INDEXES.STATUS, 'status'),

      createIndex(INDEXED_DB_INDEXES.CREATED_AT, 'createdAt'),
    ],
  },
]);

export const INDEXED_DB_CONFIG = deepFreeze({
  name: INDEXED_DB_NAME,

  version: INDEXED_DB_VERSION,

  stores: INDEXED_DB_STORES,

  indexes: INDEXED_DB_INDEXES,

  definitions: INDEXED_DB_STORE_DEFINITIONS,
});

export function isValidIndexedDBStoreName(storeName) {
  return INDEXED_DB_STORE_NAMES.includes(storeName);
}

export function getIndexedDBStoreDefinition(storeName) {
  if (!isValidIndexedDBStoreName(storeName)) {
    throw new TypeError('Unknown IndexedDB store.');
  }

  return INDEXED_DB_STORE_DEFINITIONS.find((definition) => definition.name === storeName);
}

/* =========================================================
   PROJECT RECOVERY CONSTANTS
========================================================= */

export const RECOVERY_STATUSES = deepFreeze({
  PENDING: 'pending',
  SAVING: 'saving',
  AVAILABLE: 'available',
  RESTORING: 'restoring',
  RESTORED: 'restored',
  DISCARDED: 'discarded',
  EXPIRED: 'expired',
  CORRUPTED: 'corrupted',
  FAILED: 'failed',
});

export const RECOVERY_TYPES = deepFreeze({
  AUTOSAVE: 'autosave',
  MANUAL_CHECKPOINT: 'manual-checkpoint',
  CRASH_RECOVERY: 'crash-recovery',
  WORKER_FAILURE: 'worker-failure',
  NETWORK_FAILURE: 'network-failure',
  UNSAVED_CHANGES: 'unsaved-changes',
  BEFORE_MIGRATION: 'before-migration',
});

export const RECOVERY_STORAGE_CONFIG = deepFreeze({
  ENABLED: resolveBoolean(recoveryConfig.enabled ?? environment.VITE_ENABLE_LOCAL_RECOVERY, true),

  SCHEMA_VERSION: STORAGE_SCHEMA_VERSIONS.RECOVERY,

  MAX_PROJECTS: positiveInteger(
    recoveryConfig.maxProjects ?? environment.VITE_RECOVERY_MAX_PROJECTS,
    10,
  ),

  MAX_REVISIONS_PER_PROJECT: positiveInteger(
    recoveryConfig.maxRevisionsPerProject ?? environment.VITE_RECOVERY_MAX_REVISIONS_PER_PROJECT,
    5,
  ),

  MAX_STORAGE_MB: positiveInteger(
    recoveryConfig.maxStorageMb ??
      recoveryConfig.maxStorageMB ??
      environment.VITE_RECOVERY_MAX_STORAGE_MB,
    250,
  ),

  RETENTION_DAYS: positiveInteger(
    recoveryConfig.retentionDays ?? environment.VITE_RECOVERY_RETENTION_DAYS,
    7,
  ),

  PROMPT_ON_STARTUP: resolveBoolean(
    recoveryConfig.promptOnStartup ?? environment.VITE_RECOVERY_PROMPT_ON_STARTUP,
    true,
  ),

  CLEAR_ON_LOGOUT: resolveBoolean(
    recoveryConfig.clearOnLogout ?? environment.VITE_RECOVERY_CLEAR_ON_LOGOUT,
    true,
  ),

  STORE_NAME: INDEXED_DB_STORES.RECOVERY,
});

export function buildRecoveryStorageKey(userId, projectId, revisionId) {
  return buildProjectStorageKey(
    userId,
    projectId,
    STORAGE_CATEGORIES.RECOVERY,
    validateStorageIdentifier(revisionId, 'Revision ID'),
  );
}

export function buildRecoveryMetadataKey(userId, projectId) {
  return buildProjectStorageKey(userId, projectId, STORAGE_CATEGORIES.RECOVERY, 'metadata');
}

export function buildRecoveryIndexKey(userId) {
  return buildUserStorageKey(userId, STORAGE_CATEGORIES.RECOVERY, 'index');
}

export function buildRecoveryCheckpointKey(userId, projectId, checkpointId) {
  return buildProjectStorageKey(
    userId,
    projectId,
    STORAGE_CATEGORIES.RECOVERY,
    'checkpoint',
    validateStorageIdentifier(checkpointId, 'Checkpoint ID'),
  );
}

/* =========================================================
   AUTOSAVE CONSTANTS
========================================================= */

export const AUTOSAVE_STATUSES = deepFreeze({
  IDLE: 'idle',
  DIRTY: 'dirty',
  PENDING: 'pending',
  SAVING: 'saving',
  SAVED: 'saved',
  RETRYING: 'retrying',
  PAUSED: 'paused',
  OFFLINE: 'offline',
  CONFLICT: 'conflict',
  FAILED: 'failed',
  DISABLED: 'disabled',
});

export const AUTOSAVE_TRIGGERS = deepFreeze({
  INTERVAL: 'interval',
  DEBOUNCED_CHANGE: 'debounced-change',
  MANUAL_SAVE: 'manual-save',
  FEATURE_CREATED: 'feature-created',
  FEATURE_UPDATED: 'feature-updated',
  FEATURE_DELETED: 'feature-deleted',
  PROJECT_SWITCH: 'project-switch',
  WORKSPACE_CLOSE: 'workspace-close',
  BEFORE_NAVIGATION: 'before-navigation',
  BEFORE_EXPORT: 'before-export',
  RECOVERY_CHECKPOINT: 'recovery-checkpoint',
});

export const AUTOSAVE_STORAGE_CONFIG = deepFreeze({
  ENABLED: resolveBoolean(autosaveConfig.enabled ?? environment.VITE_ENABLE_AUTOSAVE, true),

  SCHEMA_VERSION: STORAGE_SCHEMA_VERSIONS.AUTOSAVE,

  INTERVAL_MS: positiveInteger(
    autosaveConfig.intervalMs ?? environment.VITE_AUTOSAVE_INTERVAL_MS,
    30000,
  ),

  DEBOUNCE_MS: positiveInteger(
    autosaveConfig.debounceMs ?? environment.VITE_AUTOSAVE_DEBOUNCE_MS,
    1500,
  ),

  ONLY_WHEN_DIRTY: resolveBoolean(
    autosaveConfig.onlyWhenDirty ?? environment.VITE_AUTOSAVE_ONLY_WHEN_DIRTY,
    true,
  ),

  LOCAL_ENABLED: resolveBoolean(
    autosaveConfig.localEnabled ?? environment.VITE_AUTOSAVE_LOCAL_ENABLED,
    true,
  ),

  REMOTE_ENABLED: resolveBoolean(
    autosaveConfig.remoteEnabled ?? environment.VITE_AUTOSAVE_REMOTE_ENABLED,
    false,
  ),

  MAX_RETRY_COUNT: positiveInteger(
    autosaveConfig.maxRetryCount ?? environment.VITE_AUTOSAVE_MAX_RETRY_COUNT,
    2,
  ),

  RETRY_DELAY_MS: positiveInteger(
    autosaveConfig.retryDelayMs ?? environment.VITE_AUTOSAVE_RETRY_DELAY_MS,
    2000,
  ),

  STORE_NAME: INDEXED_DB_STORES.AUTOSAVE,
});

export const AUTOSAVE_METADATA_FIELDS = deepFreeze({
  ID: 'id',
  USER_ID: 'userId',
  PROJECT_ID: 'projectId',
  WORKSPACE_ID: 'workspaceId',
  REVISION_ID: 'revisionId',
  SCHEMA_VERSION: 'schemaVersion',
  FEATURE_SCHEMA_VERSION: 'featureSchemaVersion',
  STATUS: 'status',
  TRIGGER: 'trigger',
  IS_DIRTY: 'isDirty',
  LAST_SAVED_AT: 'lastSavedAt',
  LAST_ATTEMPT_AT: 'lastAttemptAt',
  NEXT_RETRY_AT: 'nextRetryAt',
  RETRY_COUNT: 'retryCount',
  CONTENT_HASH: 'contentHash',
  LAST_ERROR_CODE: 'lastErrorCode',
  UPDATED_AT: 'updatedAt',
});

export function buildAutosaveStorageKey(userId, projectId) {
  return buildProjectStorageKey(userId, projectId, STORAGE_CATEGORIES.AUTOSAVE, 'snapshot');
}

export function buildAutosaveMetadataKey(userId, projectId) {
  return buildProjectStorageKey(userId, projectId, STORAGE_CATEGORIES.AUTOSAVE, 'metadata');
}

export function buildAutosaveCheckpointKey(userId, projectId, checkpointId) {
  return buildProjectStorageKey(
    userId,
    projectId,
    STORAGE_CATEGORIES.AUTOSAVE,
    'checkpoint',
    validateStorageIdentifier(checkpointId, 'Checkpoint ID'),
  );
}

/* =========================================================
   GEOMETRY CACHE CONSTANTS
========================================================= */

export const GEOMETRY_CACHE_TYPES = deepFreeze({
  TESSELLATION: 'tessellation',
  PREVIEW_MESH: 'preview-mesh',
  RENDER_MESH: 'render-mesh',
  BOUNDING_BOX: 'bounding-box',
  MASS_PROPERTIES: 'mass-properties',
  MEASUREMENT: 'measurement',
  VALIDATION_RESULT: 'validation-result',
  THUMBNAIL: 'thumbnail',
});

export const GEOMETRY_CACHE_TYPE_VALUES = Object.freeze(Object.values(GEOMETRY_CACHE_TYPES));

export const GEOMETRY_CACHE_STATUSES = deepFreeze({
  HIT: 'hit',
  MISS: 'miss',
  STALE: 'stale',
  EXPIRED: 'expired',
  INVALIDATED: 'invalidated',
  EVICTED: 'evicted',
  CORRUPTED: 'corrupted',
});

export const CACHE_EVICTION_POLICIES = deepFreeze({
  LRU: 'least-recently-used',
  TTL: 'time-to-live',
  FIFO: 'first-in-first-out',
});

export const GEOMETRY_CACHE_STORAGE_CONFIG = deepFreeze({
  ENABLED: resolveBoolean(cacheConfig.enabled ?? environment.VITE_ENABLE_GEOMETRY_CACHE, true),

  SCHEMA_VERSION: STORAGE_SCHEMA_VERSIONS.GEOMETRY_CACHE,

  MAX_ENTRIES: positiveInteger(
    cacheConfig.maxEntries ?? environment.VITE_GEOMETRY_CACHE_MAX_ENTRIES,
    50,
  ),

  MAX_BYTES: positiveInteger(
    cacheConfig.maxBytes ?? environment.VITE_GEOMETRY_CACHE_MAX_BYTES,
    134217728,
  ),

  TTL_MS: positiveInteger(cacheConfig.ttlMs ?? environment.VITE_GEOMETRY_CACHE_TTL_MS, 600000),

  EVICTION_POLICY: CACHE_EVICTION_POLICIES.LRU,

  STORE_NAME: INDEXED_DB_STORES.GEOMETRY_CACHE,

  AUTHORITATIVE_GEOMETRY: false,
});

export const GEOMETRY_CACHE_KEY_FIELDS = deepFreeze({
  USER_ID: 'userId',
  PROJECT_ID: 'projectId',
  REVISION_ID: 'revisionId',
  FEATURE_ID: 'featureId',
  CACHE_TYPE: 'cacheType',
  CONTENT_HASH: 'contentHash',
  KERNEL_VERSION: 'kernelVersion',
  PROTOCOL_VERSION: 'protocolVersion',
  FEATURE_SCHEMA_VERSION: 'featureSchemaVersion',
  TESSELLATION_HASH: 'tessellationHash',
  VALIDATOR_VERSION: 'validatorVersion',
  MANUFACTURING_PROFILE_VERSION: 'manufacturingProfileVersion',
});

export function isValidGeometryCacheType(cacheType) {
  return GEOMETRY_CACHE_TYPE_VALUES.includes(cacheType);
}

export function buildGeometryCacheKey(options) {
  if (!options || typeof options !== 'object') {
    throw new TypeError('Geometry cache options are required.');
  }

  const {
    userId,
    projectId,
    revisionId,
    featureId,
    cacheType,
    contentHash,
    kernelVersion,
    tessellationHash,
    validatorVersion,
    manufacturingProfileVersion,
  } = options;

  if (!isValidGeometryCacheType(cacheType)) {
    throw new TypeError('Unsupported geometry cache type.');
  }

  if (!isValidGeometryCacheHash(contentHash)) {
    throw new TypeError('Content hash must be a SHA-256 hexadecimal hash.');
  }

  if (!isValidGeometryCacheHash(tessellationHash)) {
    throw new TypeError('Tessellation hash must be a SHA-256 hexadecimal hash.');
  }

  const validatedKernelVersion = validateStorageIdentifier(kernelVersion, 'Kernel version');

  if (['unknown', 'unselected'].includes(validatedKernelVersion.toLowerCase())) {
    throw new TypeError('A resolved CAD kernel version is required.');
  }

  const segments = [
    STORAGE_CATEGORIES.GEOMETRY,
    `schema-${STORAGE_SCHEMA_VERSIONS.GEOMETRY_CACHE}`,
    `protocol-${STORAGE_SCHEMA_VERSIONS.CAD_PROTOCOL}`,
    `feature-schema-${STORAGE_SCHEMA_VERSIONS.FEATURE_GRAPH}`,
    validateStorageIdentifier(revisionId, 'Revision ID'),
    validateStorageIdentifier(featureId, 'Feature ID'),
    cacheType,
    validatedKernelVersion,
    contentHash.toLowerCase(),
    tessellationHash.toLowerCase(),
  ];

  if (cacheType === GEOMETRY_CACHE_TYPES.VALIDATION_RESULT) {
    segments.push(
      validateStorageIdentifier(validatorVersion, 'Validator version'),
      validateStorageIdentifier(manufacturingProfileVersion, 'Manufacturing profile version'),
    );
  }

  return buildProjectStorageKey(userId, projectId, ...segments);
}

export function buildGeometryCacheProjectPrefix(userId, projectId) {
  return `${buildProjectStorageKey(
    userId,
    projectId,
    STORAGE_CATEGORIES.GEOMETRY,
  )}${STORAGE_KEY_SEPARATOR}`;
}

export function buildGeometryCacheRevisionPrefix(userId, projectId, revisionId) {
  return `${buildProjectStorageKey(
    userId,
    projectId,
    STORAGE_CATEGORIES.GEOMETRY,
    `schema-${STORAGE_SCHEMA_VERSIONS.GEOMETRY_CACHE}`,
    `protocol-${STORAGE_SCHEMA_VERSIONS.CAD_PROTOCOL}`,
    `feature-schema-${STORAGE_SCHEMA_VERSIONS.FEATURE_GRAPH}`,
    validateStorageIdentifier(revisionId, 'Revision ID'),
  )}${STORAGE_KEY_SEPARATOR}`;
}

/* =========================================================
   DEFAULT THEME PREFERENCES
========================================================= */

const themeConfig = appConfig.theme ?? appConfig.ui?.theme ?? appConfiguration.THEME_CONFIG ?? {};

const defaultThemeMode =
  themeConfig.defaultMode ??
  themeConfig.defaultTheme ??
  environment.VITE_DEFAULT_THEME ??
  THEME_MODES.DARK;

export const DEFAULT_THEME_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SCHEMA_VERSIONS.THEME,

  mode: Object.values(THEME_MODES).includes(defaultThemeMode) ? defaultThemeMode : THEME_MODES.DARK,

  accentColor: null,

  fontScale: 1,

  highContrast: false,

  reducedMotion: 'system',

  persist: resolveBoolean(themeConfig.persist ?? environment.VITE_PERSIST_THEME, true),
});

/* =========================================================
   DEFAULT CAMERA PREFERENCES
========================================================= */

const cameraDefaults =
  cadConstants.CAMERA_DEFAULTS ??
  cadConstants.DEFAULT_CAMERA_CONFIG ??
  cadConstants.cameraDefaults ??
  cadConstants.camera?.defaults ??
  cadConfiguration.CAMERA_DEFAULTS ??
  {};

const cameraTypes =
  cadConstants.CAMERA_TYPES ?? cadConstants.cameraTypes ?? cadConfiguration.CAMERA_TYPES ?? {};

const cameraPresets =
  cadConstants.CAMERA_PRESETS ??
  cadConstants.cameraPresets ??
  cadConfiguration.CAMERA_PRESETS ??
  {};

function resolveVector3(value, fallback) {
  if (Array.isArray(value) && value.length === 3 && value.every(Number.isFinite)) {
    return [...value];
  }

  if (value && typeof value === 'object' && [value.x, value.y, value.z].every(Number.isFinite)) {
    return [value.x, value.y, value.z];
  }

  return [...fallback];
}

export const DEFAULT_CAMERA_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SCHEMA_VERSIONS.CAMERA,

  type: cameraDefaults.type ?? cameraTypes.PERSPECTIVE ?? 'perspective',

  preset:
    cameraPresets.ISOMETRIC?.id ??
    (typeof cameraPresets.ISOMETRIC === 'string' ? cameraPresets.ISOMETRIC : 'isometric'),

  position: resolveVector3(cameraDefaults.position, [35, 35, 35]),

  target: resolveVector3(cameraDefaults.target, [0, 0, 0]),

  up: resolveVector3(cameraDefaults.up, [0, 1, 0]),

  zoom: 1,

  fov: cameraDefaults.fov ?? 45,

  near: cameraDefaults.near ?? 0.1,

  far: cameraDefaults.far ?? 10000,

  orthographicScale: 50,

  enableDamping: cameraDefaults.enableDamping ?? true,

  dampingFactor: cameraDefaults.dampingFactor ?? 0.08,

  enablePan: cameraDefaults.enablePan ?? true,

  enableRotate: cameraDefaults.enableRotate ?? true,

  enableZoom: cameraDefaults.enableZoom ?? true,
});

/* =========================================================
   DEFAULT GRID PREFERENCES
========================================================= */

const gridDefaults =
  cadConstants.GRID_DEFAULTS ??
  cadConstants.DEFAULT_GRID_CONFIG ??
  cadConstants.gridDefaults ??
  cadConstants.grid?.defaults ??
  cadConfiguration.GRID_DEFAULTS ??
  {};

export const DEFAULT_GRID_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SCHEMA_VERSIONS.GRID,

  visible: gridDefaults.visible ?? true,

  sizeMm: gridDefaults.sizeMm ?? 100,

  divisions: gridDefaults.divisions ?? 100,

  majorIntervalMm: gridDefaults.majorIntervalMm ?? 10,

  plane: gridDefaults.plane ?? 'xz',

  showAxes: gridDefaults.showAxes ?? true,

  showOrigin: gridDefaults.showOrigin ?? true,

  showViewCube: gridDefaults.showViewCube ?? true,

  opacity: 0.65,
});

/* =========================================================
   DEFAULT SNAPPING PREFERENCES
========================================================= */

const snappingDefaults =
  cadConstants.SNAP_DEFAULTS ??
  cadConstants.SNAPPING_DEFAULTS ??
  cadConstants.DEFAULT_SNAPPING_CONFIG ??
  cadConstants.snappingDefaults ??
  cadConfiguration.SNAP_DEFAULTS ??
  {};

const snappingModes =
  cadConstants.SNAP_MODES ?? cadConstants.SNAPPING_MODES ?? cadConfiguration.SNAP_MODES ?? {};

export const DEFAULT_SNAPPING_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SCHEMA_VERSIONS.SNAPPING,

  enabled: snappingDefaults.enabled ?? true,

  gridEnabled: snappingDefaults.gridEnabled ?? true,

  objectEnabled: snappingDefaults.objectEnabled ?? true,

  angleEnabled: snappingDefaults.angleEnabled ?? true,

  activeModes: [
    snappingModes.GRID ?? 'grid',
    snappingModes.ENDPOINT ?? 'endpoint',
    snappingModes.MIDPOINT ?? 'midpoint',
    snappingModes.CENTER ?? 'center',
  ],

  positionIncrementMm: snappingDefaults.positionIncrementMm ?? 0.1,

  rotationIncrementDeg: snappingDefaults.rotationIncrementDeg ?? 15,

  scaleIncrement: snappingDefaults.scaleIncrement ?? 0.1,

  tolerancePx: snappingDefaults.tolerancePx ?? 8,
});

/* =========================================================
   DEFAULT WORKSPACE PREFERENCES
========================================================= */

const modellingTools =
  cadConstants.MODELLING_TOOLS ?? cadConstants.CAD_TOOLS ?? cadConfiguration.MODELLING_TOOLS ?? {};

const coordinateSystems =
  cadConstants.COORDINATE_SYSTEMS ?? cadConfiguration.COORDINATE_SYSTEMS ?? {};

const viewportModes = cadConstants.VIEWPORT_MODES ?? cadConfiguration.VIEWPORT_MODES ?? {};

export const DEFAULT_WORKSPACE_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SCHEMA_VERSIONS.WORKSPACE,

  activeTool: modellingTools.SELECT ?? 'select',

  coordinateSystem: coordinateSystems.WORLD ?? 'world',

  viewportMode: viewportModes.SHADED ?? 'shaded',

  transformMode: 'translate',

  displayLengthUnit: 'mm',

  displayAngleUnit: 'deg',

  layout: {
    leftPanelWidth: 260,

    rightPanelWidth: 320,

    bottomPanelHeight: 180,

    leftPanelCollapsed: false,

    rightPanelCollapsed: false,

    bottomPanelCollapsed: true,
  },

  panelVisibility: {
    toolbar: true,

    objectExplorer: true,

    propertiesPanel: true,

    featureTree: true,

    layerPanel: true,

    statusBar: true,

    viewCube: true,

    commandHistory: false,
  },

  camera: DEFAULT_CAMERA_PREFERENCES,

  grid: DEFAULT_GRID_PREFERENCES,

  snapping: DEFAULT_SNAPPING_PREFERENCES,
});

/* =========================================================
   DEFAULT USER PREFERENCES
========================================================= */

export const DEFAULT_USER_PREFERENCES = deepFreeze({
  schemaVersion: STORAGE_SCHEMA_VERSIONS.PREFERENCES,

  locale: appConfig.app?.locale ?? appConfig.locale ?? environment.VITE_APP_LOCALE ?? 'en-IN',

  timezone:
    appConfig.app?.timezone ??
    appConfig.timezone ??
    environment.VITE_APP_TIMEZONE ??
    'Asia/Kolkata',

  currency: appConfig.app?.currency ?? appConfig.currency ?? environment.VITE_APP_CURRENCY ?? 'INR',

  theme: DEFAULT_THEME_PREFERENCES,

  workspace: DEFAULT_WORKSPACE_PREFERENCES,

  units: {
    length: 'mm',
    angle: 'deg',
    mass: 'g',
    gemstoneWeight: 'ct',
  },

  accessibility: {
    reducedMotion: 'system',
    highContrast: false,
    fontScale: 1,
    keyboardNavigation: true,
  },

  notifications: {
    enabled: true,
    autosave: true,
    recovery: true,
    validation: true,
    export: true,
  },

  autosave: {
    enabled: AUTOSAVE_STORAGE_CONFIG.ENABLED,
    intervalMs: AUTOSAVE_STORAGE_CONFIG.INTERVAL_MS,
  },

  recovery: {
    enabled: RECOVERY_STORAGE_CONFIG.ENABLED,
    promptOnStartup: RECOVERY_STORAGE_CONFIG.PROMPT_ON_STARTUP,
  },
});

/* =========================================================
   STORAGE PERSISTENCE POLICY
========================================================= */

export const STORAGE_PERSISTENCE_CONFIG = deepFreeze({
  ENABLE_LOCAL_PREFERENCES: resolveBoolean(
    storageConfig.enableLocalPreferences ?? environment.VITE_ENABLE_LOCAL_PREFERENCES,
    true,
  ),

  PERSIST_WORKSPACE_LAYOUT: resolveBoolean(
    storageConfig.persistWorkspaceLayout ?? environment.VITE_PERSIST_WORKSPACE_LAYOUT,
    true,
  ),

  PERSIST_CAMERA_PREFERENCES: resolveBoolean(
    storageConfig.persistCameraPreferences ?? environment.VITE_PERSIST_CAMERA_PREFERENCES,
    true,
  ),

  PERSIST_GRID_PREFERENCES: resolveBoolean(
    storageConfig.persistGridPreferences ?? environment.VITE_PERSIST_GRID_PREFERENCES,
    true,
  ),

  PERSIST_AUTH_TOKENS: false,

  PERSIST_PASSWORDS: false,

  PERSIST_API_SECRETS: false,

  PERSIST_KERNEL_HANDLES: false,

  PERSIST_TRANSIENT_SELECTION: false,

  PERSIST_GEOMETRY_IN_LOCAL_STORAGE: false,

  REQUIRE_USER_SCOPING: true,
});

export const STORAGE_SECURITY_POLICY = deepFreeze({
  ALLOW_AUTH_TOKENS: false,

  ALLOW_REFRESH_TOKENS: false,

  ALLOW_PASSWORDS: false,

  ALLOW_PRIVATE_KEYS: false,

  ALLOW_API_SECRETS: false,

  ALLOW_PAYMENT_DETAILS: false,

  REQUIRE_USER_SCOPE_FOR_PROJECT_DATA: true,

  CLEAR_SESSION_ON_LOGOUT: true,

  CLEAR_USER_CACHE_ON_LOGOUT: true,

  CLEAR_USER_RECOVERY_ON_LOGOUT: RECOVERY_STORAGE_CONFIG.CLEAR_ON_LOGOUT,

  CLEAR_GLOBAL_THEME_ON_LOGOUT: false,

  TRUST_CLIENT_STORAGE_FOR_AUTHORIZATION: false,

  TRUST_CLIENT_STORAGE_FOR_MANUFACTURING_APPROVAL: false,

  ENCRYPTION_PROVIDED_BY_BROWSER_STORAGE: false,
});

export const FORBIDDEN_STORAGE_FIELDS = Object.freeze([
  'password',
  'passwordHash',
  'accessToken',
  'refreshToken',
  'authToken',
  'authorization',
  'jwt',
  'apiKey',
  'apiSecret',
  'clientSecret',
  'privateKey',
  'secretKey',
  'sessionToken',
  'creditCardNumber',
  'cvv',
  'kernelHandle',
  'wasmPointer',
  'wasmMemory',
]);

const forbiddenFieldSet = new Set(FORBIDDEN_STORAGE_FIELDS.map((field) => field.toLowerCase()));

export function isForbiddenStorageField(field) {
  return (
    typeof field === 'string' &&
    (forbiddenFieldSet.has(field.toLowerCase()) ||
      STORAGE_VALIDATION_PATTERNS.UNSAFE_PROPERTY.test(field))
  );
}

/* =========================================================
   STORAGE MIGRATION CONSTANTS
========================================================= */

export const STORAGE_MIGRATION_STATUSES = deepFreeze({
  NOT_REQUIRED: 'not-required',
  PENDING: 'pending',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
  ROLLING_BACK: 'rolling-back',
  ROLLED_BACK: 'rolled-back',
  BLOCKED: 'blocked',
});

export const STORAGE_MIGRATION_TYPES = deepFreeze({
  APPLICATION_SCHEMA: 'application-schema',
  INDEXED_DB_SCHEMA: 'indexed-db-schema',
  USER_PREFERENCES: 'user-preferences',
  WORKSPACE_PREFERENCES: 'workspace-preferences',
  CAMERA_PREFERENCES: 'camera-preferences',
  GRID_PREFERENCES: 'grid-preferences',
  SNAPPING_PREFERENCES: 'snapping-preferences',
  PROJECT_SCHEMA: 'project-schema',
  RECOVERY_SCHEMA: 'recovery-schema',
  AUTOSAVE_SCHEMA: 'autosave-schema',
  GEOMETRY_CACHE_SCHEMA: 'geometry-cache-schema',
  FEATURE_GRAPH_SCHEMA: 'feature-graph-schema',
});

export const STORAGE_MIGRATION_ACTIONS = deepFreeze({
  CREATE: 'create',
  COPY: 'copy',
  TRANSFORM: 'transform',
  RENAME: 'rename',
  VALIDATE: 'validate',
  INVALIDATE: 'invalidate',
  DELETE: 'delete',
  BACKUP: 'backup',
  RESTORE: 'restore',
});

export const STORAGE_MIGRATION_CONFIG = deepFreeze({
  CURRENT_VERSION: STORAGE_SCHEMA_VERSION,

  MIN_SUPPORTED_VERSION: 1,

  MAX_RETRY_COUNT: 2,

  REQUIRE_BACKUP: true,

  REQUIRE_VALIDATION: true,

  ALLOW_DOWNGRADE: false,

  PRESERVE_SOURCE_ON_FAILURE: true,

  REMOVE_LEGACY_DATA_AFTER_VERIFICATION: true,

  INVALIDATE_DERIVED_GEOMETRY_CACHE: true,

  STORE_NAME: INDEXED_DB_STORES.MIGRATIONS,
});

export const STORAGE_MIGRATION_REGISTRY = Object.freeze([]);

export const STORAGE_MIGRATION_KEYS = deepFreeze({
  VERSION: buildSystemStorageKey(STORAGE_CATEGORIES.MIGRATION, 'version'),

  STATUS: buildSystemStorageKey(STORAGE_CATEGORIES.MIGRATION, 'status'),

  LAST_SUCCESS: buildSystemStorageKey(STORAGE_CATEGORIES.MIGRATION, 'last-success'),

  LAST_FAILURE: buildSystemStorageKey(STORAGE_CATEGORIES.MIGRATION, 'last-failure'),

  ACTIVE_MIGRATION: buildSystemStorageKey(STORAGE_CATEGORIES.MIGRATION, 'active-migration'),
});

export function buildMigrationStorageKey(migrationType, fromVersion, toVersion) {
  if (!Object.values(STORAGE_MIGRATION_TYPES).includes(migrationType)) {
    throw new TypeError('Unsupported storage migration type.');
  }

  if (!isValidSchemaVersion(fromVersion) || !isValidSchemaVersion(toVersion)) {
    throw new TypeError('Invalid migration schema version.');
  }

  if (toVersion <= fromVersion) {
    throw new RangeError('Migration target must exceed source version.');
  }

  return buildSystemStorageKey(
    STORAGE_CATEGORIES.MIGRATION,
    migrationType,
    `from-${fromVersion}`,
    `to-${toVersion}`,
  );
}

export function isStorageMigrationRequired(storedVersion, currentVersion = STORAGE_SCHEMA_VERSION) {
  return (
    isValidSchemaVersion(storedVersion) &&
    isValidSchemaVersion(currentVersion) &&
    storedVersion < currentVersion
  );
}

export function isStorageVersionSupported(version) {
  return (
    isValidSchemaVersion(version) &&
    version >= STORAGE_MIGRATION_CONFIG.MIN_SUPPORTED_VERSION &&
    version <= STORAGE_MIGRATION_CONFIG.CURRENT_VERSION
  );
}

/* =========================================================
   STORAGE KEY PARSING
========================================================= */

export function parseStorageKey(key) {
  if (typeof key !== 'string' || key.length > STORAGE_KEY_LIMITS.MAX_KEY_LENGTH) {
    return null;
  }

  const [namespace, version, scope, ...segments] = key.split(STORAGE_KEY_SEPARATOR);

  if (
    namespace !== STORAGE_NAMESPACE ||
    !STORAGE_VALIDATION_PATTERNS.VERSION.test(version ?? '') ||
    !isValidStorageScope(scope) ||
    segments.length + 1 > STORAGE_KEY_LIMITS.MAX_SEGMENTS ||
    !segments.every(isValidStorageSegment)
  ) {
    return null;
  }

  const schemaVersion = Number(version.slice(1));

  if (!isValidSchemaVersion(schemaVersion)) {
    return null;
  }

  const scopedIdentifiers = [
    STORAGE_SCOPES.USER,
    STORAGE_SCOPES.ORGANIZATION,
    STORAGE_SCOPES.SESSION,
  ];

  if (scopedIdentifiers.includes(scope) && !isValidStorageIdentifier(segments[0])) {
    return null;
  }

  return {
    namespace,
    schemaVersion,
    scope,
    segments,
    key,
  };
}

export function isValidStorageKey(key) {
  return parseStorageKey(key) !== null;
}

export function isApplicationStorageKey(key) {
  return isValidStorageKey(key);
}

export function isCurrentVersionStorageKey(key) {
  const parsedKey = parseStorageKey(key);

  return parsedKey !== null && parsedKey.schemaVersion === STORAGE_SCHEMA_VERSION;
}

export function isUserScopedStorageKey(key, userId) {
  if (!isValidStorageIdentifier(userId)) {
    return false;
  }

  const parsedKey = parseStorageKey(key);

  return (
    parsedKey !== null &&
    parsedKey.scope === STORAGE_SCOPES.USER &&
    parsedKey.segments[0] === userId
  );
}

export function isProjectScopedStorageKey(key, userId, projectId) {
  if (!isValidStorageIdentifier(userId) || !isValidStorageIdentifier(projectId)) {
    return false;
  }

  const parsedKey = parseStorageKey(key);

  return (
    parsedKey !== null &&
    parsedKey.scope === STORAGE_SCOPES.USER &&
    parsedKey.segments[0] === userId &&
    parsedKey.segments[1] === STORAGE_SCOPES.PROJECT &&
    parsedKey.segments[2] === projectId
  );
}

export function isWorkspaceScopedStorageKey(key, userId, projectId, workspaceId) {
  if (
    !isProjectScopedStorageKey(key, userId, projectId) ||
    !isValidStorageIdentifier(workspaceId)
  ) {
    return false;
  }

  const parsedKey = parseStorageKey(key);

  return (
    parsedKey.segments[3] === STORAGE_SCOPES.WORKSPACE && parsedKey.segments[4] === workspaceId
  );
}

/* =========================================================
   STORAGE RECORD VALIDATION
========================================================= */

export const STORAGE_RECORD_FIELDS = deepFreeze({
  ID: 'id',
  KEY: 'key',
  VALUE: 'value',
  SCHEMA_VERSION: 'schemaVersion',
  USER_ID: 'userId',
  PROJECT_ID: 'projectId',
  WORKSPACE_ID: 'workspaceId',
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  EXPIRES_AT: 'expiresAt',
});

export const STORAGE_VALIDATION_ERRORS = deepFreeze({
  INVALID_KEY: 'INVALID_STORAGE_KEY',

  INVALID_RECORD: 'INVALID_STORAGE_RECORD',

  INVALID_VALUE: 'INVALID_STORAGE_VALUE',

  INVALID_SCHEMA_VERSION: 'INVALID_SCHEMA_VERSION',

  UNSUPPORTED_SCHEMA_VERSION: 'UNSUPPORTED_SCHEMA_VERSION',

  INVALID_USER_SCOPE: 'INVALID_USER_SCOPE',

  INVALID_PROJECT_SCOPE: 'INVALID_PROJECT_SCOPE',

  INVALID_TIMESTAMP: 'INVALID_TIMESTAMP',

  FORBIDDEN_FIELD: 'FORBIDDEN_STORAGE_FIELD',

  EXPIRED_RECORD: 'EXPIRED_STORAGE_RECORD',

  CYCLIC_VALUE: 'CYCLIC_STORAGE_VALUE',

  STORAGE_UNAVAILABLE: 'STORAGE_UNAVAILABLE',

  QUOTA_EXCEEDED: 'STORAGE_QUOTA_EXCEEDED',
});

export const STORAGE_VALUE_LIMITS = deepFreeze({
  MAX_DEPTH: 32,

  MAX_NODES: 100000,

  MAX_LOCAL_RECORD_BYTES: 262144,

  MAX_SESSION_RECORD_BYTES: 262144,
});

export function isValidStorageTimestamp(timestamp) {
  return Number.isSafeInteger(timestamp) && timestamp >= 0 && timestamp <= 8640000000000000;
}

export function isStorageRecordExpired(record, now = Date.now()) {
  if (!record || record.expiresAt === null || record.expiresAt === undefined) {
    return false;
  }

  return !isValidStorageTimestamp(record.expiresAt) || record.expiresAt <= now;
}

/* =========================================================
   JSON STORAGE VALUE VALIDATION
========================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function validateObjectFields(value, context, depth) {
  const descriptors = Object.getOwnPropertyDescriptors(value);

  return Reflect.ownKeys(descriptors).every((key) => {
    if (typeof key !== 'string' || isForbiddenStorageField(key)) {
      return false;
    }

    const descriptor = descriptors[key];

    if (!Object.hasOwn(descriptor, 'value')) {
      return false;
    }

    return validateStorageValueInternal(descriptor.value, context, depth + 1);
  });
}

function validateStorageValueInternal(value, context, depth) {
  context.nodes += 1;

  if (depth > STORAGE_VALUE_LIMITS.MAX_DEPTH || context.nodes > STORAGE_VALUE_LIMITS.MAX_NODES) {
    return false;
  }

  if (value === null) {
    return true;
  }

  if (typeof value === 'string' || typeof value === 'boolean') {
    return true;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value);
  }

  if (typeof value !== 'object') {
    return false;
  }

  if (context.visited.has(value)) {
    return false;
  }

  if (!Array.isArray(value) && !isPlainObject(value)) {
    return false;
  }

  context.visited.add(value);

  const valid = validateObjectFields(value, context, depth);

  context.visited.delete(value);

  return valid;
}

export function isValidStorageValue(value) {
  try {
    return validateStorageValueInternal(
      value,
      {
        visited: new WeakSet(),
        nodes: 0,
      },
      0,
    );
  } catch {
    return false;
  }
}

/* =========================================================
   STORAGE RECORD CREATION
========================================================= */

export function createStorageRecord(options) {
  if (!options || typeof options !== 'object') {
    throw new TypeError('Storage record options are required.');
  }

  const {
    key,
    value,
    schemaVersion = STORAGE_SCHEMA_VERSION,
    userId = null,
    projectId = null,
    workspaceId = null,
    createdAt = Date.now(),
    expiresAt = null,
  } = options;

  const updatedAt = Date.now();

  const record = {
    id: key,
    key,
    value,
    schemaVersion,
    userId,
    projectId,
    workspaceId,
    createdAt,
    updatedAt,
    expiresAt,
  };

  const result = validateStorageRecord(record);

  if (!result.valid) {
    throw new TypeError(result.errors.join(', '));
  }

  return record;
}

/* =========================================================
   STORAGE RECORD VALIDATION HELPERS
========================================================= */

function validateRecordScope(record, errors) {
  const parsedKey = parseStorageKey(record.key);

  if (!parsedKey) {
    return;
  }

  if (
    parsedKey.scope === STORAGE_SCOPES.USER &&
    (!isValidStorageIdentifier(record.userId) || !isUserScopedStorageKey(record.key, record.userId))
  ) {
    errors.push(STORAGE_VALIDATION_ERRORS.INVALID_USER_SCOPE);
  }

  const projectScoped =
    parsedKey.scope === STORAGE_SCOPES.USER && parsedKey.segments[1] === STORAGE_SCOPES.PROJECT;

  if (
    projectScoped &&
    (!isValidStorageIdentifier(record.projectId) ||
      !isProjectScopedStorageKey(record.key, record.userId, record.projectId))
  ) {
    errors.push(STORAGE_VALIDATION_ERRORS.INVALID_PROJECT_SCOPE);
  }

  const workspaceScoped = projectScoped && parsedKey.segments[3] === STORAGE_SCOPES.WORKSPACE;

  if (
    workspaceScoped &&
    !isWorkspaceScopedStorageKey(record.key, record.userId, record.projectId, record.workspaceId)
  ) {
    errors.push(STORAGE_VALIDATION_ERRORS.INVALID_PROJECT_SCOPE);
  }
}

function validateRecordTimestamps(record, errors) {
  if (
    !isValidStorageTimestamp(record.createdAt) ||
    !isValidStorageTimestamp(record.updatedAt) ||
    record.updatedAt < record.createdAt
  ) {
    errors.push(STORAGE_VALIDATION_ERRORS.INVALID_TIMESTAMP);
  }

  if (
    record.expiresAt !== null &&
    record.expiresAt !== undefined &&
    (!isValidStorageTimestamp(record.expiresAt) || record.expiresAt <= record.createdAt)
  ) {
    errors.push(STORAGE_VALIDATION_ERRORS.INVALID_TIMESTAMP);
  }
}

export function validateStorageRecord(record, options = {}) {
  const errors = [];

  if (!isPlainObject(record)) {
    return {
      valid: false,
      errors: [STORAGE_VALIDATION_ERRORS.INVALID_RECORD],
    };
  }

  if (!isValidStorageKey(record.key) || record.id !== record.key) {
    errors.push(STORAGE_VALIDATION_ERRORS.INVALID_KEY);
  }

  if (!isValidSchemaVersion(record.schemaVersion)) {
    errors.push(STORAGE_VALIDATION_ERRORS.INVALID_SCHEMA_VERSION);
  }

  if (
    options.expectedSchemaVersion !== undefined &&
    record.schemaVersion !== options.expectedSchemaVersion
  ) {
    errors.push(STORAGE_VALIDATION_ERRORS.UNSUPPORTED_SCHEMA_VERSION);
  }

  if (!isValidStorageValue(record.value)) {
    errors.push(STORAGE_VALIDATION_ERRORS.INVALID_VALUE);
  }

  validateRecordScope(record, errors);

  validateRecordTimestamps(record, errors);

  if (options.allowExpired !== true && isStorageRecordExpired(record)) {
    errors.push(STORAGE_VALIDATION_ERRORS.EXPIRED_RECORD);
  }

  return {
    valid: errors.length === 0,
    errors: [...new Set(errors)],
  };
}

/* =========================================================
   STORAGE SERIALIZATION
========================================================= */

export function serializeStorageRecord(record) {
  const validation = validateStorageRecord(record);

  if (!validation.valid) {
    throw new TypeError(validation.errors.join(', '));
  }

  const serializedRecord = JSON.stringify(record);

  const sizeInBytes = new TextEncoder().encode(serializedRecord).byteLength;

  if (sizeInBytes > STORAGE_VALUE_LIMITS.MAX_LOCAL_RECORD_BYTES) {
    throw new RangeError(STORAGE_VALIDATION_ERRORS.QUOTA_EXCEEDED);
  }

  return serializedRecord;
}

export function deserializeStorageRecord(serializedRecord, options = {}) {
  if (
    typeof serializedRecord !== 'string' ||
    serializedRecord.length === 0 ||
    serializedRecord.length > STORAGE_VALUE_LIMITS.MAX_LOCAL_RECORD_BYTES
  ) {
    return {
      valid: false,
      record: null,
      errors: [STORAGE_VALIDATION_ERRORS.INVALID_RECORD],
    };
  }

  try {
    const record = JSON.parse(serializedRecord);

    const validation = validateStorageRecord(record, options);

    return {
      valid: validation.valid,
      record: validation.valid ? record : null,
      errors: validation.errors,
    };
  } catch {
    return {
      valid: false,
      record: null,
      errors: [STORAGE_VALIDATION_ERRORS.INVALID_RECORD],
    };
  }
}

/* =========================================================
   BROWSER STORAGE AVAILABILITY
========================================================= */

export function isStorageAvailable(storageType) {
  if (storageType !== STORAGE_TYPES.LOCAL && storageType !== STORAGE_TYPES.SESSION) {
    return false;
  }

  if (typeof window === 'undefined') {
    return false;
  }

  try {
    const storage = window[storageType];

    const testKey = buildSystemStorageKey('availability-test', crypto.randomUUID());

    storage.setItem(testKey, '1');

    const available = storage.getItem(testKey) === '1';

    storage.removeItem(testKey);

    return available;
  } catch {
    return false;
  }
}

export function isIndexedDBAvailable() {
  try {
    return (
      typeof globalThis.indexedDB !== 'undefined' && typeof globalThis.indexedDB.open === 'function'
    );
  } catch {
    return false;
  }
}

export function isStorageQuotaExceeded(error) {
  if (!error || typeof error !== 'object') {
    return false;
  }

  return (
    error.name === 'QuotaExceededError' ||
    error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    error.code === 22 ||
    error.code === 1014
  );
}

/* =========================================================
   CENTRALIZED STORAGE KEYS
========================================================= */

export const STORAGE_KEYS = deepFreeze({
  APPLICATION: APPLICATION_STORAGE_KEYS,

  LOCAL: LOCAL_STORAGE_KEYS,

  SESSION: SESSION_STORAGE_KEYS,

  THEME: THEME_STORAGE_KEYS,

  UI: UI_STORAGE_KEYS,

  MIGRATION: STORAGE_MIGRATION_KEYS,

  INDEXED_DB: INDEXED_DB_STORES,
});

/* =========================================================
   CENTRALIZED STORAGE CONFIGURATION
========================================================= */

export const STORAGE_CONFIG = deepFreeze({
  namespace: STORAGE_NAMESPACE,

  separator: STORAGE_KEY_SEPARATOR,

  schemaVersion: STORAGE_SCHEMA_VERSION,

  schemaVersions: STORAGE_SCHEMA_VERSIONS,

  types: STORAGE_TYPES,

  scopes: STORAGE_SCOPES,

  categories: STORAGE_CATEGORIES,

  prefixes: STORAGE_PREFIXES,

  keys: STORAGE_KEYS,

  indexedDB: INDEXED_DB_CONFIG,

  recovery: RECOVERY_STORAGE_CONFIG,

  autosave: AUTOSAVE_STORAGE_CONFIG,

  geometryCache: GEOMETRY_CACHE_STORAGE_CONFIG,

  migration: STORAGE_MIGRATION_CONFIG,

  persistence: STORAGE_PERSISTENCE_CONFIG,

  security: STORAGE_SECURITY_POLICY,

  defaults: {
    userPreferences: DEFAULT_USER_PREFERENCES,

    theme: DEFAULT_THEME_PREFERENCES,

    workspace: DEFAULT_WORKSPACE_PREFERENCES,

    camera: DEFAULT_CAMERA_PREFERENCES,

    grid: DEFAULT_GRID_PREFERENCES,

    snapping: DEFAULT_SNAPPING_PREFERENCES,
  },

  limits: {
    keys: STORAGE_KEY_LIMITS,

    values: STORAGE_VALUE_LIMITS,
  },
});

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default STORAGE_CONFIG;

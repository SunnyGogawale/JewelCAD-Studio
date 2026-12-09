import { createSlice, createSelector } from '@reduxjs/toolkit';

import appConfig from '../../config/appConfig.js';

import * as roleConstants from '../../constants/roles.js';
import * as unitConstants from '../../constants/units.js';
import * as cadConstants from '../../constants/cadConstants.js';
import * as storageConstants from '../../constants/storageKeys.js';

import {
  identifierSchema,
  projectRoleSchema,
  projectPermissionSchema,
  displayLengthUnitSchema,
  displayAngleUnitSchema,
} from '../../schemas/project.schema.js';

/* =========================================================
   APPLICATION CONSTANTS
========================================================= */

export const APP_STATUS = Object.freeze({
  IDLE: 'idle',
  INITIALIZING: 'initializing',
  READY: 'ready',
  DEGRADED: 'degraded',
  FAILED: 'failed',
});

export const THEME_MODES = Object.freeze({
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
});

export const NETWORK_STATUS = Object.freeze({
  UNKNOWN: 'unknown',
  ONLINE: 'online',
  OFFLINE: 'offline',
});

export const SESSION_STATUS = Object.freeze({
  UNKNOWN: 'unknown',
  CHECKING: 'checking',
  AUTHENTICATED: 'authenticated',
  UNAUTHENTICATED: 'unauthenticated',
  EXPIRED: 'expired',
});

export const LOADING_STATUS = Object.freeze({
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
});

export const NOTIFICATION_SEVERITY = Object.freeze({
  SUCCESS: 'success',
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
});

export const KERNEL_STATUS = Object.freeze({
  DISABLED: 'disabled',
  IDLE: 'idle',
  INITIALIZING: 'initializing',
  READY: 'ready',
  FAILED: 'failed',
  UNAVAILABLE: 'unavailable',
  DISPOSED: 'disposed',
});

export const WORKER_STATUS = Object.freeze({
  DISABLED: 'disabled',
  IDLE: 'idle',
  STARTING: 'starting',
  READY: 'ready',
  BUSY: 'busy',
  RESTARTING: 'restarting',
  FAILED: 'failed',
  TERMINATED: 'terminated',
});

export const DIALOG_TYPES = Object.freeze({
  CONFIRMATION: 'confirmation',
  DELETE_CONFIRMATION: 'delete-confirmation',
  UNSAVED_CHANGES: 'unsaved-changes',
  SESSION_EXPIRED: 'session-expired',
  NETWORK_ERROR: 'network-error',
  APPLICATION_ERROR: 'application-error',
  KERNEL_ERROR: 'kernel-error',
  RECOVERY_AVAILABLE: 'recovery-available',
  IMPORT_PROJECT: 'import-project',
  EXPORT_PROJECT: 'export-project',
  KEYBOARD_SHORTCUTS: 'keyboard-shortcuts',
  APPLICATION_SETTINGS: 'application-settings',
  ABOUT_APPLICATION: 'about-application',
});

export const LOADING_SCOPES = Object.freeze({
  APPLICATION: 'application',
  AUTHENTICATION: 'authentication',
  DASHBOARD: 'dashboard',
  PROJECTS: 'projects',
  WORKSPACE: 'workspace',
  MATERIALS: 'materials',
  GEMSTONES: 'gemstones',
  SETTINGS: 'settings',
  MANUFACTURING: 'manufacturing',
  IMPORT: 'import',
  EXPORT: 'export',
  RECOVERY: 'recovery',
  CAD_KERNEL: 'cad-kernel',
  GEOMETRY_WORKER: 'geometry-worker',
});

/* =========================================================
   APPLICATION LIMITS

   Selected frontend defaults. These are UI limits,
   not server-side authorization or security policies.
========================================================= */

export const APP_STATE_LIMITS = Object.freeze({
  MAX_NOTIFICATIONS: 100,
  MAX_SNACKBARS: 20,
  MAX_ERRORS: 50,
  MAX_LOADING_OPERATIONS: 100,
  MAX_DIALOGS: 10,
  MAX_MESSAGE_LENGTH: 2000,
  MAX_TITLE_LENGTH: 150,
  MAX_IDENTIFIER_LENGTH: 128,
  DEFAULT_SNACKBAR_DURATION_MS: 5000,
  MIN_SNACKBAR_DURATION_MS: 1000,
  MAX_SNACKBAR_DURATION_MS: 30000,
  MIN_SIDEBAR_WIDTH: 200,
  MAX_SIDEBAR_WIDTH: 480,
});

/* =========================================================
   EXISTING CONSTANTS INTEGRATION
========================================================= */

const configuredRoles = roleConstants.ROLES ?? roleConstants.USER_ROLES ?? {};

const configuredCanonicalUnits =
  unitConstants.CANONICAL_UNITS ?? unitConstants.CAD_UNITS ?? appConfig.measurement.canonical;

const configuredKernelStatuses =
  cadConstants.CAD_KERNEL_STATUSES ?? cadConstants.KERNEL_STATUSES ?? KERNEL_STATUS;

const configuredWorkerStatuses =
  cadConstants.WORKER_STATUSES ?? cadConstants.GEOMETRY_WORKER_STATUSES ?? WORKER_STATUS;

const storageSchemaVersions = storageConstants.STORAGE_SCHEMA_VERSIONS ?? {};

const configuredStorageKeys =
  storageConstants.STORAGE_KEYS ?? storageConstants.LOCAL_STORAGE_KEYS ?? {};

export const APP_INTEGRATION_CONFIG = Object.freeze({
  roles: Object.freeze({
    ...configuredRoles,
  }),

  canonicalUnits: Object.freeze({
    ...configuredCanonicalUnits,
  }),

  kernelStatuses: Object.freeze({
    ...configuredKernelStatuses,
  }),

  workerStatuses: Object.freeze({
    ...configuredWorkerStatuses,
  }),

  storageSchemaVersion:
    storageSchemaVersions.APP ??
    storageSchemaVersions.PREFERENCES ??
    appConfig.storage.schemaVersion,

  storageKeys: Object.freeze({
    ...configuredStorageKeys,
  }),
});

/* =========================================================
   VALIDATION UTILITIES
========================================================= */

function isEnumValue(value, enumeration) {
  return Object.values(enumeration).includes(value);
}

function isRecord(value) {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isSafeKey(value) {
  return (
    typeof value === 'string' &&
    /^[A-Za-z0-9._:-]{1,128}$/.test(value) &&
    !['__proto__', 'constructor', 'prototype'].includes(value)
  );
}

function isValidIdentifier(value) {
  return isSafeKey(value) && identifierSchema.safeParse(value).success;
}

function normalizeText(value, maximumLength) {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim().slice(0, maximumLength);
}

function normalizeMessage(value, fallback = '') {
  return normalizeText(value, APP_STATE_LIMITS.MAX_MESSAGE_LENGTH) || fallback;
}

function normalizeTitle(value, fallback = '') {
  return normalizeText(value, APP_STATE_LIMITS.MAX_TITLE_LENGTH) || fallback;
}

function normalizeTimestamp(value, fallback = null) {
  if (Number.isSafeInteger(value) && value >= 0 && value <= 8640000000000000) {
    return value;
  }

  return fallback;
}

function normalizeProgress(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return null;
  }

  return Math.min(100, Math.max(0, value));
}

function normalizeInteger(value, minimum, maximum) {
  if (!Number.isSafeInteger(value)) {
    return null;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeSeverity(value) {
  return isEnumValue(value, NOTIFICATION_SEVERITY) ? value : NOTIFICATION_SEVERITY.INFO;
}

function normalizeDuration(value) {
  return (
    normalizeInteger(
      value,
      APP_STATE_LIMITS.MIN_SNACKBAR_DURATION_MS,
      APP_STATE_LIMITS.MAX_SNACKBAR_DURATION_MS,
    ) ?? APP_STATE_LIMITS.DEFAULT_SNACKBAR_DURATION_MS
  );
}

function createIdentifier() {
  return globalThis.crypto.randomUUID();
}

function appendBounded(items, item, maximum) {
  items.push(item);

  if (items.length > maximum) {
    items.splice(0, items.length - maximum);
  }
}

/* =========================================================
   SAFE ERROR NORMALIZATION

   Raw Error instances, stack traces, HTTP headers,
   request bodies and credentials are never stored.
========================================================= */

function normalizeError(error, fallbackCode = 'APP_ERROR') {
  const source = isRecord(error) ? error : {};

  return {
    code: isSafeKey(source.code) ? source.code : fallbackCode,

    message: normalizeMessage(source.publicMessage, 'An unexpected application error occurred.'),

    scope: isSafeKey(source.scope) ? source.scope : LOADING_SCOPES.APPLICATION,

    recoverable: typeof source.recoverable === 'boolean' ? source.recoverable : true,

    statusCode:
      Number.isInteger(source.statusCode) && source.statusCode >= 100 && source.statusCode <= 599
        ? source.statusCode
        : null,
  };
}

/* =========================================================
   SAFE INTERNAL NAVIGATION
========================================================= */

function normalizeInternalPath(value) {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\') ||
    value.length > 2048
  ) {
    return null;
  }

  try {
    const parsed = new URL(value, 'https://jewelcad.invalid');

    if (parsed.origin !== 'https://jewelcad.invalid') {
      return null;
    }

    // Do not retain query strings or fragments that may
    // contain reset tokens or other sensitive values.

    return parsed.pathname;
  } catch {
    return null;
  }
}

/* =========================================================
   FEATURE FLAG DEFAULTS
========================================================= */

function createFeatureFlags() {
  return Object.fromEntries(
    Object.entries(appConfig.features).filter(
      ([key, value]) => isSafeKey(key) && typeof value === 'boolean',
    ),
  );
}

export const DEFAULT_FEATURE_FLAGS = Object.freeze(createFeatureFlags());

/*
 * Runtime overrides can disable configured features.
 * They cannot enable capabilities disabled by appConfig.
 * Feature flags must never grant access permissions.
 */

function createEffectiveFeatureFlags(overrides = {}) {
  return Object.fromEntries(
    Object.entries(DEFAULT_FEATURE_FLAGS).map(([key, enabled]) => [
      key,
      enabled && overrides[key] !== false,
    ]),
  );
}

/* =========================================================
   APPLICATION PREFERENCE DEFAULTS
========================================================= */

export function createDefaultPreferences() {
  return {
    schemaVersion: APP_INTEGRATION_CONFIG.storageSchemaVersion,

    theme: {
      mode: appConfig.theme.defaultMode,

      systemMode: THEME_MODES.LIGHT,

      resolvedMode:
        appConfig.theme.defaultMode === THEME_MODES.DARK ? THEME_MODES.DARK : THEME_MODES.LIGHT,

      reducedMotion: false,

      animationsEnabled: appConfig.theme.animations.enabled,
    },

    locale: appConfig.app.locale,

    timezone: appConfig.app.timezone,

    currency: appConfig.app.currency,

    measurement: {
      lengthUnit: appConfig.measurement.display.length,

      angleUnit: appConfig.measurement.display.angle,

      massUnit: 'g',

      gemstoneWeightUnit: 'ct',

      precision: {
        ...appConfig.measurement.precision,
      },
    },

    navigation: {
      sidebarCollapsed: false,

      sidebarWidth: appConfig.theme.layout.sidebarWidth,

      breadcrumbsVisible: true,
    },

    notifications: {
      enabled: true,

      soundEnabled: false,

      desktopEnabled: false,

      snackbarDurationMs: APP_STATE_LIMITS.DEFAULT_SNACKBAR_DURATION_MS,
    },

    accessibility: {
      highContrast: false,

      keyboardNavigation: true,

      screenReaderAnnouncements: true,
    },

    updatedAt: null,
  };
}

/* =========================================================
   INITIAL APPLICATION STATE
========================================================= */

function createInitializationState() {
  return {
    status: APP_STATUS.IDLE,

    attemptId: null,

    startedAt: null,

    completedAt: null,

    progress: 0,

    error: null,

    tasks: {},

    requiredTasks: [],
  };
}

/* =========================================================
   INITIAL NAVIGATION STATE
========================================================= */

function createNavigationState() {
  return {
    currentPath: appConfig.routing.defaultRoute,

    previousPath: null,

    mobileDrawerOpen: false,

    profileMenuOpen: false,

    notificationPanelOpen: false,

    globalSearchOpen: false,

    expandedGroups: [],

    breadcrumbs: [],

    pendingRedirect: null,
  };
}

/* =========================================================
   INITIAL LOADING STATE
========================================================= */

function createLoadingState() {
  return {
    operations: {},

    lastCompletedAt: null,

    lastFailedAt: null,
  };
}

/* =========================================================
   INITIAL NOTIFICATION STATE
========================================================= */

function createNotificationState() {
  return {
    items: [],

    snackbarQueue: [],

    activeSnackbarId: null,
  };
}

/* =========================================================
   INITIAL ERROR STATE
========================================================= */

function createErrorState() {
  return {
    current: null,

    history: [],

    fatal: null,
  };
}

/* =========================================================
   INITIAL NETWORK STATE
========================================================= */

function createNetworkState() {
  return {
    status: NETWORK_STATUS.UNKNOWN,

    isOnline: null,

    connectionType: null,

    effectiveType: null,

    downlinkMbps: null,

    roundTripTimeMs: null,

    saveData: false,

    lastChangedAt: null,

    lastOnlineAt: null,

    lastOfflineAt: null,

    apiReachable: null,

    lastApiCheckAt: null,
  };
}

/* =========================================================
   INITIAL SESSION STATE
========================================================= */

function createSessionState() {
  return {
    status: SESSION_STATUS.UNKNOWN,

    generation: 0,

    requestId: null,

    user: null,

    permissions: [],

    organizationId: null,

    authenticatedAt: null,

    expiresAt: null,

    lastActivityAt: null,

    expiredAt: null,

    logoutReason: null,

    error: null,
  };
}

/* =========================================================
   INITIAL CAD KERNEL STATE
========================================================= */

function createKernelState() {
  return {
    enabled: appConfig.kernel.enabled,

    status: appConfig.kernel.enabled ? KERNEL_STATUS.IDLE : KERNEL_STATUS.DISABLED,

    engine: appConfig.kernel.engine,

    version: appConfig.kernel.version,

    protocolVersion: appConfig.kernel.protocolVersion,

    requestId: null,

    progress: 0,

    initializedAt: null,

    initializationDurationMs: null,

    capabilities: {
      exactGeometry: false,

      booleanOperations: false,

      parametricFeatures: false,

      tessellation: false,

      stepImport: false,

      stepExport: false,

      stlExport: false,
    },

    wasm: {
      loaded: false,

      threadsEnabled: false,

      simdEnabled: false,

      memoryBytes: null,
    },

    error: null,
  };
}

/* =========================================================
   INITIAL GEOMETRY WORKER STATE
========================================================= */

function createWorkerState() {
  return {
    enabled: appConfig.worker.enabled,

    status: appConfig.worker.enabled ? WORKER_STATUS.IDLE : WORKER_STATUS.DISABLED,

    protocolVersion: appConfig.worker.protocolVersion,

    instanceId: null,

    activeJobCount: 0,

    queuedJobCount: 0,

    completedJobCount: 0,

    failedJobCount: 0,

    cancelledJobCount: 0,

    restartCount: 0,

    startedAt: null,

    lastHeartbeatAt: null,

    lastCompletedAt: null,

    error: null,
  };
}

/* =========================================================
   INITIAL DIALOG STATE
========================================================= */

function createDialogState() {
  return {
    items: [],

    activeDialogId: null,
  };
}

/* =========================================================
   COMPLETE INITIAL STATE

   CAD geometry, feature graphs, native kernel handles,
   object transformations, mesh buffers and undo/redo
   history belong in the Zustand workspace store.
========================================================= */

export function createInitialAppState() {
  return {
    application: {
      name: appConfig.app.name,

      version: appConfig.app.version,

      environment: appConfig.app.environment,

      initialized: false,

      ready: false,
    },

    initialization: createInitializationState(),

    preferences: createDefaultPreferences(),

    navigation: createNavigationState(),

    loading: createLoadingState(),

    notifications: createNotificationState(),

    errors: createErrorState(),

    network: createNetworkState(),

    features: {
      defaults: createFeatureFlags(),

      overrides: {},

      effective: createEffectiveFeatureFlags(),

      updatedAt: null,
    },

    session: createSessionState(),

    cad: {
      kernel: createKernelState(),

      worker: createWorkerState(),

      webgl: {
        supported: null,

        version: null,

        contextLost: false,

        checkedAt: null,
      },
    },

    dialogs: createDialogState(),
  };
}

export const initialAppState = createInitialAppState();

/* =========================================================
   INITIALIZATION HELPERS
========================================================= */

function updateInitializationProgress(state) {
  const tasks = Object.values(state.initialization.tasks);

  if (tasks.length === 0) {
    state.initialization.progress = 0;

    return;
  }

  const total = tasks.reduce((sum, task) => sum + task.progress, 0);

  state.initialization.progress = Math.round(total / tasks.length);
}

function isCurrentInitialization(state, requestId) {
  return (
    state.initialization.status === APP_STATUS.INITIALIZING &&
    state.initialization.attemptId === requestId
  );
}

/* =========================================================
   THEME HELPERS
========================================================= */

function resolveTheme(theme) {
  theme.resolvedMode = theme.mode === THEME_MODES.SYSTEM ? theme.systemMode : theme.mode;
}

function touchPreferences(state, timestamp) {
  state.preferences.updatedAt = normalizeTimestamp(timestamp, state.preferences.updatedAt);
}

/* =========================================================
   MEASUREMENT PREFERENCE HELPERS
========================================================= */

function applyMeasurementPreferences(target, source) {
  if (!isRecord(source)) {
    return;
  }

  const lengthUnit = source.lengthUnit;

  if (
    displayLengthUnitSchema.safeParse(lengthUnit).success &&
    appConfig.measurement.display.supportedLengthUnits.includes(lengthUnit)
  ) {
    target.lengthUnit = lengthUnit;
  }

  const angleUnit = source.angleUnit;

  if (
    displayAngleUnitSchema.safeParse(angleUnit).success &&
    appConfig.measurement.display.supportedAngleUnits.includes(angleUnit)
  ) {
    target.angleUnit = angleUnit;
  }

  if (['mg', 'g', 'kg', 'oz', 'ozt'].includes(source.massUnit)) {
    target.massUnit = source.massUnit;
  }

  if (isRecord(source.precision)) {
    Object.keys(target.precision).forEach((key) => {
      const value = normalizeInteger(source.precision[key], 0, 12);

      if (value !== null) {
        target.precision[key] = value;
      }
    });
  }

  target.gemstoneWeightUnit = 'ct';
}

/* =========================================================
   PREFERENCE HYDRATION HELPERS
========================================================= */

function applyBooleanFields(target, source, fields) {
  if (!isRecord(source)) {
    return;
  }

  fields.forEach((field) => {
    if (typeof source[field] === 'boolean') {
      target[field] = source[field];
    }
  });
}

function applyThemePreferences(target, source) {
  if (!isRecord(source)) {
    return;
  }

  if (appConfig.theme.supportedModes.includes(source.mode)) {
    target.mode = source.mode;
  }

  applyBooleanFields(target, source, ['animationsEnabled']);

  target.animationsEnabled = appConfig.theme.animations.enabled && target.animationsEnabled;

  resolveTheme(target);
}

function applyNavigationPreferences(target, source) {
  if (!isRecord(source)) {
    return;
  }

  applyBooleanFields(target, source, ['sidebarCollapsed', 'breadcrumbsVisible']);

  const width = normalizeInteger(
    source.sidebarWidth,
    APP_STATE_LIMITS.MIN_SIDEBAR_WIDTH,
    APP_STATE_LIMITS.MAX_SIDEBAR_WIDTH,
  );

  if (width !== null) {
    target.sidebarWidth = width;
  }
}

function applyNotificationPreferences(target, source) {
  if (!isRecord(source)) {
    return;
  }

  applyBooleanFields(target, source, ['enabled', 'soundEnabled', 'desktopEnabled']);

  if (source.snackbarDurationMs !== undefined) {
    target.snackbarDurationMs = normalizeDuration(source.snackbarDurationMs);
  }
}

function applyPersistedPreferences(target, source) {
  if (!isRecord(source) || source.schemaVersion !== target.schemaVersion) {
    return;
  }

  applyThemePreferences(target.theme, source.theme);

  applyMeasurementPreferences(target.measurement, source.measurement);

  applyNavigationPreferences(target.navigation, source.navigation);

  applyNotificationPreferences(target.notifications, source.notifications);

  applyBooleanFields(target.accessibility, source.accessibility, [
    'highContrast',
    'keyboardNavigation',
    'screenReaderAnnouncements',
  ]);

  target.updatedAt = normalizeTimestamp(source.updatedAt, target.updatedAt);
}

/* =========================================================
   LOADING OPERATION HELPERS
========================================================= */

function getLoadingOperation(state, operationId) {
  if (!isSafeKey(operationId) || !Object.hasOwn(state.loading.operations, operationId)) {
    return null;
  }

  return state.loading.operations[operationId];
}

function completeLoadingOperation(state, payload, status) {
  const operation = getLoadingOperation(state, payload.id);

  if (!operation || operation.requestId !== payload.requestId) {
    return;
  }

  if (status === LOADING_STATUS.FAILED) {
    state.loading.lastFailedAt = payload.completedAt;
  } else {
    state.loading.lastCompletedAt = payload.completedAt;
  }

  delete state.loading.operations[payload.id];
}

/* =========================================================
   NOTIFICATION HELPERS
========================================================= */

function createNotification(payload, id, timestamp) {
  const source = isRecord(payload) ? payload : {};

  return {
    id,

    title: normalizeTitle(source.title, 'Notification'),

    message: normalizeMessage(source.message),

    severity: normalizeSeverity(source.severity),

    scope: isSafeKey(source.scope) ? source.scope : LOADING_SCOPES.APPLICATION,

    read: false,

    createdAt: timestamp,

    readAt: null,
  };
}

function createSnackbar(payload, id, timestamp) {
  const source = isRecord(payload) ? payload : {};

  return {
    id,

    message: normalizeMessage(source.message),

    severity: normalizeSeverity(source.severity),

    durationMs: normalizeDuration(source.durationMs),

    persistent: source.persistent === true,

    createdAt: timestamp,
  };
}

function synchronizeSnackbar(state) {
  state.notifications.activeSnackbarId = state.notifications.snackbarQueue[0]?.id ?? null;
}

function enqueueSnackbar(state, snackbar) {
  if (!snackbar.message) {
    return;
  }

  const queue = state.notifications.snackbarQueue;

  const duplicate = queue.some(
    (item) => item.message === snackbar.message && item.severity === snackbar.severity,
  );

  if (duplicate) {
    return;
  }

  if (queue.length >= APP_STATE_LIMITS.MAX_SNACKBARS) {
    // Preserve the currently displayed snackbar.
    queue.splice(1, 1);
  }

  queue.push(snackbar);

  synchronizeSnackbar(state);
}

/* =========================================================
   SESSION METADATA HELPERS
========================================================= */

function normalizeSessionUser(value) {
  if (!isRecord(value) || !isValidIdentifier(value.id)) {
    return null;
  }

  const role = projectRoleSchema.safeParse(value.role);

  if (!role.success) {
    return null;
  }

  return {
    id: value.id,

    displayName: normalizeTitle(value.displayName ?? value.name, 'User'),

    role: role.data,

    status: value.status === 'active' ? 'active' : 'inactive',
  };
}

function normalizePermissions(values) {
  if (!Array.isArray(values)) {
    return [];
  }

  return [
    ...new Set(
      values.slice(0, 200).filter((value) => projectPermissionSchema.safeParse(value).success),
    ),
  ];
}

function isCurrentSessionRequest(state, payload) {
  return (
    state.session.status === SESSION_STATUS.CHECKING &&
    state.session.requestId === payload.requestId &&
    state.session.generation === payload.generation
  );
}

/* =========================================================
   USER STATE CLEANUP

   Actual API logout, Query cache clearing, IndexedDB
   cleanup, localStorage cleanup and worker disposal
   must be handled by middleware/services.
========================================================= */

function clearUserScopedState(state, reason) {
  const nextGeneration = state.session.generation + 1;

  const systemMode = state.preferences.theme.systemMode;

  const reducedMotion = state.preferences.theme.reducedMotion;

  state.session = {
    ...createSessionState(),

    status: SESSION_STATUS.UNAUTHENTICATED,

    generation: nextGeneration,

    logoutReason: reason,
  };

  state.preferences = createDefaultPreferences();

  state.preferences.theme.systemMode = systemMode;

  state.preferences.theme.reducedMotion = reducedMotion;

  resolveTheme(state.preferences.theme);

  state.navigation = createNavigationState();

  state.loading = createLoadingState();

  state.notifications = createNotificationState();

  state.errors = createErrorState();

  state.dialogs = createDialogState();

  state.cad.kernel = createKernelState();

  state.cad.worker = createWorkerState();

  state.features.overrides = {};

  state.features.effective = createEffectiveFeatureFlags();

  state.features.updatedAt = null;
}

/* =========================================================
   DIALOG HELPERS
========================================================= */

function synchronizeDialog(state) {
  state.dialogs.activeDialogId = state.dialogs.items[0]?.id ?? null;
}

function normalizeDialogContext(value) {
  const source = isRecord(value) ? value : {};

  const context = {};

  ['projectId', 'revisionId', 'objectId', 'workspaceId', 'recoveryId', 'jobId'].forEach((key) => {
    if (isValidIdentifier(source[key])) {
      context[key] = source[key];
    }
  });

  return context;
}

/* =========================================================
   CAD KERNEL CAPABILITY HELPERS
========================================================= */

function normalizeKernelCapabilities(value) {
  const source = isRecord(value) ? value : {};

  return {
    exactGeometry: source.exactGeometry === true && appConfig.kernel.features.exactGeometry,

    booleanOperations:
      source.booleanOperations === true && appConfig.kernel.features.booleanOperations,

    parametricFeatures:
      source.parametricFeatures === true && appConfig.kernel.features.parametricFeatures,

    tessellation: source.tessellation === true,

    stepImport: source.stepImport === true,

    stepExport: source.stepExport === true,

    stlExport: source.stlExport === true,
  };
}

function isCurrentKernelRequest(state, requestId) {
  return (
    state.cad.kernel.enabled &&
    state.cad.kernel.requestId === requestId &&
    state.cad.kernel.status === KERNEL_STATUS.INITIALIZING
  );
}

function isCurrentWorkerInstance(state, instanceId) {
  return (
    state.cad.worker.enabled &&
    state.cad.worker.instanceId !== null &&
    state.cad.worker.instanceId === instanceId
  );
}

/* =========================================================
   APPLICATION INITIALIZATION REDUCERS
========================================================= */

const initializationReducers = {
  startInitialization: {
    prepare(requiredTasks = []) {
      return {
        payload: {
          requestId: createIdentifier(),

          requiredTasks: Array.isArray(requiredTasks)
            ? requiredTasks.filter(isSafeKey).slice(0, 50)
            : [],

          startedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      state.initialization = createInitializationState();

      state.initialization.status = APP_STATUS.INITIALIZING;

      state.initialization.attemptId = payload.requestId;

      state.initialization.startedAt = payload.startedAt;

      state.initialization.requiredTasks = [...new Set(payload.requiredTasks)];

      state.initialization.requiredTasks.forEach((taskId) => {
        state.initialization.tasks[taskId] = {
          status: LOADING_STATUS.IDLE,

          progress: 0,

          error: null,
        };
      });

      state.application.initialized = false;

      state.application.ready = false;
    },
  },

  updateInitializationTask(state, { payload }) {
    if (
      !isCurrentInitialization(state, payload.requestId) ||
      !isSafeKey(payload.taskId) ||
      !isEnumValue(payload.status, LOADING_STATUS)
    ) {
      return;
    }

    const tasks = state.initialization.tasks;

    if (!Object.hasOwn(tasks, payload.taskId) && Object.keys(tasks).length >= 50) {
      return;
    }

    tasks[payload.taskId] = {
      status: payload.status,

      progress:
        payload.status === LOADING_STATUS.SUCCESS
          ? 100
          : (normalizeProgress(payload.progress) ?? 0),

      error: payload.status === LOADING_STATUS.FAILED ? normalizeError(payload.error) : null,
    };

    updateInitializationProgress(state);
  },

  completeInitialization: {
    prepare(requestId) {
      return {
        payload: {
          requestId,

          completedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (!isCurrentInitialization(state, payload.requestId)) {
        return;
      }

      const requiredTasks = state.initialization.requiredTasks;

      const allRequiredTasksReady = requiredTasks.every(
        (taskId) => state.initialization.tasks[taskId]?.status === LOADING_STATUS.SUCCESS,
      );

      if (!allRequiredTasksReady) {
        return;
      }

      const hasOptionalFailure = Object.values(state.initialization.tasks).some(
        (task) => task.status === LOADING_STATUS.FAILED,
      );

      state.initialization.status = hasOptionalFailure ? APP_STATUS.DEGRADED : APP_STATUS.READY;

      state.initialization.progress = 100;

      state.initialization.completedAt = payload.completedAt;

      state.initialization.error = null;

      state.application.initialized = true;

      state.application.ready = true;
    },
  },

  failInitialization: {
    prepare(requestId, error) {
      return {
        payload: {
          requestId,

          error: normalizeError(error, 'INITIALIZATION_FAILED'),

          completedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (!isCurrentInitialization(state, payload.requestId)) {
        return;
      }

      state.initialization.status = APP_STATUS.FAILED;

      state.initialization.error = payload.error;

      state.initialization.completedAt = payload.completedAt;

      state.application.initialized = false;

      state.application.ready = false;
    },
  },
};

/* =========================================================
   THEME AND PREFERENCE REDUCERS
========================================================= */

const preferenceReducers = {
  setThemeMode: {
    prepare(mode) {
      return {
        payload: {
          mode,

          updatedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (
        !appConfig.theme.enableThemeSwitcher ||
        !appConfig.theme.supportedModes.includes(payload.mode)
      ) {
        return;
      }

      state.preferences.theme.mode = payload.mode;

      resolveTheme(state.preferences.theme);

      touchPreferences(state, payload.updatedAt);
    },
  },

  setSystemTheme(state, { payload }) {
    if (![THEME_MODES.LIGHT, THEME_MODES.DARK].includes(payload)) {
      return;
    }

    state.preferences.theme.systemMode = payload;

    resolveTheme(state.preferences.theme);
  },

  setReducedMotion(state, { payload }) {
    if (typeof payload === 'boolean') {
      state.preferences.theme.reducedMotion = payload;
    }
  },

  setAnimationsEnabled: {
    prepare(enabled) {
      return {
        payload: {
          enabled,

          updatedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (typeof payload.enabled !== 'boolean') {
        return;
      }

      state.preferences.theme.animationsEnabled =
        appConfig.theme.animations.enabled && payload.enabled;

      touchPreferences(state, payload.updatedAt);
    },
  },

  setMeasurementPreferences: {
    prepare(preferences) {
      return {
        payload: {
          preferences,

          updatedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      applyMeasurementPreferences(state.preferences.measurement, payload.preferences);

      touchPreferences(state, payload.updatedAt);
    },
  },

  setNotificationPreferences: {
    prepare(preferences) {
      return {
        payload: {
          preferences,

          updatedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      applyNotificationPreferences(state.preferences.notifications, payload.preferences);

      touchPreferences(state, payload.updatedAt);
    },
  },

  setAccessibilityPreferences: {
    prepare(preferences) {
      return {
        payload: {
          preferences,

          updatedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      applyBooleanFields(state.preferences.accessibility, payload.preferences, [
        'highContrast',
        'keyboardNavigation',
        'screenReaderAnnouncements',
      ]);

      touchPreferences(state, payload.updatedAt);
    },
  },

  hydratePreferences(state, { payload }) {
    if (!appConfig.storage.localPreferences) {
      return;
    }

    applyPersistedPreferences(state.preferences, payload);
  },

  resetPreferences(state) {
    const { systemMode, reducedMotion } = state.preferences.theme;

    state.preferences = createDefaultPreferences();

    state.preferences.theme.systemMode = systemMode;

    state.preferences.theme.reducedMotion = reducedMotion;

    resolveTheme(state.preferences.theme);
  },
};

/* =========================================================
   NAVIGATION REDUCERS
========================================================= */

const navigationReducers = {
  setCurrentPath(state, { payload }) {
    const path = normalizeInternalPath(payload);

    if (!path || path === state.navigation.currentPath) {
      return;
    }

    state.navigation.previousPath = state.navigation.currentPath;

    state.navigation.currentPath = path;

    state.navigation.mobileDrawerOpen = false;

    state.navigation.profileMenuOpen = false;

    state.navigation.globalSearchOpen = false;
  },

  toggleSidebar: {
    prepare() {
      return {
        payload: {
          updatedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      state.preferences.navigation.sidebarCollapsed =
        !state.preferences.navigation.sidebarCollapsed;

      touchPreferences(state, payload.updatedAt);
    },
  },

  setSidebarCollapsed: {
    prepare(collapsed) {
      return {
        payload: {
          collapsed,

          updatedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (typeof payload.collapsed !== 'boolean') {
        return;
      }

      state.preferences.navigation.sidebarCollapsed = payload.collapsed;

      touchPreferences(state, payload.updatedAt);
    },
  },

  setSidebarWidth: {
    prepare(width) {
      return {
        payload: {
          width,

          updatedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      const width = normalizeInteger(
        payload.width,
        APP_STATE_LIMITS.MIN_SIDEBAR_WIDTH,
        APP_STATE_LIMITS.MAX_SIDEBAR_WIDTH,
      );

      if (width === null) {
        return;
      }

      state.preferences.navigation.sidebarWidth = width;

      touchPreferences(state, payload.updatedAt);
    },
  },

  setMobileDrawerOpen(state, { payload }) {
    if (typeof payload === 'boolean') {
      state.navigation.mobileDrawerOpen = payload;
    }
  },

  toggleMobileDrawer(state) {
    state.navigation.mobileDrawerOpen = !state.navigation.mobileDrawerOpen;
  },

  setProfileMenuOpen(state, { payload }) {
    if (typeof payload === 'boolean') {
      state.navigation.profileMenuOpen = payload;
    }
  },

  setNotificationPanelOpen(state, { payload }) {
    if (typeof payload === 'boolean') {
      state.navigation.notificationPanelOpen = payload;
    }
  },

  setGlobalSearchOpen(state, { payload }) {
    if (typeof payload === 'boolean') {
      state.navigation.globalSearchOpen = payload;
    }
  },

  toggleNavigationGroup(state, { payload }) {
    if (!isSafeKey(payload)) {
      return;
    }

    const groups = state.navigation.expandedGroups;

    if (groups.includes(payload)) {
      state.navigation.expandedGroups = groups.filter((group) => group !== payload);

      return;
    }

    if (groups.length < 50) {
      groups.push(payload);
    }
  },

  setExpandedNavigationGroups(state, { payload }) {
    if (!Array.isArray(payload)) {
      return;
    }

    state.navigation.expandedGroups = [...new Set(payload.filter(isSafeKey).slice(0, 50))];
  },

  setBreadcrumbs(state, { payload }) {
    if (!Array.isArray(payload)) {
      return;
    }

    state.navigation.breadcrumbs = payload
      .filter(isRecord)
      .slice(0, 20)
      .map((item) => ({
        label: normalizeTitle(item.label),

        path: normalizeInternalPath(item.path),
      }))
      .filter((item) => item.label.length > 0);
  },

  setPendingRedirect(state, { payload }) {
    state.navigation.pendingRedirect = normalizeInternalPath(payload);
  },

  clearPendingRedirect(state) {
    state.navigation.pendingRedirect = null;
  },

  closeNavigationOverlays(state) {
    state.navigation.mobileDrawerOpen = false;

    state.navigation.profileMenuOpen = false;

    state.navigation.notificationPanelOpen = false;

    state.navigation.globalSearchOpen = false;
  },
};

/* =========================================================
   GLOBAL LOADING REDUCERS
========================================================= */

const loadingReducers = {
  startLoading: {
    prepare(options = {}) {
      const source = isRecord(options) ? options : {};

      return {
        payload: {
          id: isSafeKey(source.id) ? source.id : createIdentifier(),

          requestId: createIdentifier(),

          scope: isSafeKey(source.scope) ? source.scope : LOADING_SCOPES.APPLICATION,

          message: normalizeMessage(source.message, 'Loading...'),

          blocking: source.blocking === true,

          cancellable: source.cancellable === true,

          progress: normalizeProgress(source.progress),

          startedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      const operations = state.loading.operations;

      if (
        !Object.hasOwn(operations, payload.id) &&
        Object.keys(operations).length >= APP_STATE_LIMITS.MAX_LOADING_OPERATIONS
      ) {
        return;
      }

      operations[payload.id] = {
        ...payload,

        status: LOADING_STATUS.LOADING,
      };
    },
  },

  updateLoadingProgress(state, { payload }) {
    const operation = getLoadingOperation(state, payload.id);

    if (!operation || operation.requestId !== payload.requestId) {
      return;
    }

    if (payload.progress !== undefined) {
      operation.progress = normalizeProgress(payload.progress);
    }

    if (typeof payload.message === 'string') {
      operation.message = normalizeMessage(payload.message);
    }
  },

  finishLoading: {
    prepare(id, requestId) {
      return {
        payload: {
          id,

          requestId,

          completedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      completeLoadingOperation(state, payload, LOADING_STATUS.SUCCESS);
    },
  },

  failLoading: {
    prepare(id, requestId) {
      return {
        payload: {
          id,

          requestId,

          completedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      completeLoadingOperation(state, payload, LOADING_STATUS.FAILED);
    },
  },

  cancelLoading: {
    prepare(id, requestId) {
      return {
        payload: {
          id,

          requestId,

          completedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      const operation = getLoadingOperation(state, payload.id);

      if (!operation?.cancellable) {
        return;
      }

      // This updates UI metadata only. The service
      // must cancel the actual asynchronous operation.

      completeLoadingOperation(state, payload, LOADING_STATUS.CANCELLED);
    },
  },

  clearLoadingScope(state, { payload }) {
    if (!isSafeKey(payload)) {
      return;
    }

    Object.entries(state.loading.operations).forEach(([id, operation]) => {
      if (operation.scope === payload) {
        delete state.loading.operations[id];
      }
    });
  },

  clearAllLoading(state) {
    state.loading = createLoadingState();
  },
};

/* =========================================================
   NOTIFICATION AND SNACKBAR REDUCERS
========================================================= */

const notificationReducers = {
  addNotification: {
    prepare(options = {}) {
      const id = createIdentifier();

      const timestamp = Date.now();

      return {
        payload: {
          notification: createNotification(options, id, timestamp),

          showSnackbar: options.showSnackbar !== false,

          snackbar: createSnackbar(options, id, timestamp),
        },
      };
    },

    reducer(state, { payload }) {
      if (!payload.notification.message) {
        return;
      }

      appendBounded(
        state.notifications.items,
        payload.notification,
        APP_STATE_LIMITS.MAX_NOTIFICATIONS,
      );

      if (payload.showSnackbar && state.preferences.notifications.enabled) {
        enqueueSnackbar(state, payload.snackbar);
      }
    },
  },

  showSnackbar: {
    prepare(options = {}) {
      return {
        payload: createSnackbar(options, createIdentifier(), Date.now()),
      };
    },

    reducer(state, { payload }) {
      enqueueSnackbar(state, payload);
    },
  },

  dismissSnackbar(state, { payload }) {
    state.notifications.snackbarQueue = state.notifications.snackbarQueue.filter(
      (item) => item.id !== payload,
    );

    synchronizeSnackbar(state);
  },

  dismissActiveSnackbar(state) {
    state.notifications.snackbarQueue.shift();

    synchronizeSnackbar(state);
  },

  clearSnackbars(state) {
    state.notifications.snackbarQueue = [];

    state.notifications.activeSnackbarId = null;
  },

  markNotificationRead: {
    prepare(id) {
      return {
        payload: {
          id,

          readAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      const notification = state.notifications.items.find((item) => item.id === payload.id);

      if (notification && !notification.read) {
        notification.read = true;

        notification.readAt = payload.readAt;
      }
    },
  },

  markAllNotificationsRead: {
    prepare() {
      return {
        payload: {
          readAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      state.notifications.items.forEach((item) => {
        if (!item.read) {
          item.read = true;

          item.readAt = payload.readAt;
        }
      });
    },
  },

  removeNotification(state, { payload }) {
    state.notifications.items = state.notifications.items.filter((item) => item.id !== payload);

    state.notifications.snackbarQueue = state.notifications.snackbarQueue.filter(
      (item) => item.id !== payload,
    );

    synchronizeSnackbar(state);
  },

  clearReadNotifications(state) {
    state.notifications.items = state.notifications.items.filter((item) => !item.read);
  },

  clearNotifications(state) {
    state.notifications = createNotificationState();
  },
};

/* =========================================================
   GLOBAL ERROR REDUCERS
========================================================= */

const errorReducers = {
  reportError: {
    prepare(error, options = {}) {
      return {
        payload: {
          id: createIdentifier(),

          ...normalizeError(error),

          fatal: options.fatal === true,

          occurredAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      state.errors.current = payload;

      appendBounded(state.errors.history, payload, APP_STATE_LIMITS.MAX_ERRORS);

      if (payload.fatal) {
        state.errors.fatal = payload;

        state.application.ready = false;
      }
    },
  },

  clearCurrentError(state) {
    state.errors.current = null;
  },

  clearFatalError(state) {
    state.errors.fatal = null;

    // Readiness must be restored through initialization,
    // not simply by dismissing a fatal error.
  },

  removeError(state, { payload }) {
    state.errors.history = state.errors.history.filter((error) => error.id !== payload);

    if (state.errors.current?.id === payload) {
      state.errors.current = null;
    }
  },

  clearErrorHistory(state) {
    state.errors.history = [];
  },

  clearAllErrors(state) {
    state.errors = createErrorState();
  },
};

/* =========================================================
   NETWORK REDUCERS
========================================================= */

const networkReducers = {
  setNetworkStatus: {
    prepare(isOnline) {
      return {
        payload: {
          isOnline,

          changedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (typeof payload.isOnline !== 'boolean' || state.network.isOnline === payload.isOnline) {
        return;
      }

      state.network.isOnline = payload.isOnline;

      state.network.status = payload.isOnline ? NETWORK_STATUS.ONLINE : NETWORK_STATUS.OFFLINE;

      state.network.lastChangedAt = payload.changedAt;

      if (payload.isOnline) {
        state.network.lastOnlineAt = payload.changedAt;

        state.network.apiReachable = null;
      } else {
        state.network.lastOfflineAt = payload.changedAt;

        state.network.apiReachable = false;
      }
    },
  },

  setConnectionInformation(state, { payload }) {
    if (!isRecord(payload)) {
      return;
    }

    state.network.connectionType = normalizeText(payload.type, 50) || null;

    state.network.effectiveType = normalizeText(payload.effectiveType, 20) || null;

    state.network.downlinkMbps =
      typeof payload.downlink === 'number' &&
      Number.isFinite(payload.downlink) &&
      payload.downlink >= 0
        ? payload.downlink
        : null;

    state.network.roundTripTimeMs =
      typeof payload.rtt === 'number' && Number.isFinite(payload.rtt) && payload.rtt >= 0
        ? payload.rtt
        : null;

    state.network.saveData = payload.saveData === true;
  },

  setApiReachability: {
    prepare(reachable) {
      return {
        payload: {
          reachable,

          checkedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (typeof payload.reachable !== 'boolean') {
        return;
      }

      state.network.apiReachable = state.network.isOnline !== false && payload.reachable;

      state.network.lastApiCheckAt = payload.checkedAt;
    },
  },

  resetNetworkStatus(state) {
    state.network = createNetworkState();
  },
};

/* =========================================================
   FEATURE FLAG REDUCERS
========================================================= */

const featureReducers = {
  setFeatureOverride: {
    prepare(feature, enabled) {
      return {
        payload: {
          feature,

          enabled,

          updatedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (
        !Object.hasOwn(DEFAULT_FEATURE_FLAGS, payload.feature) ||
        typeof payload.enabled !== 'boolean'
      ) {
        return;
      }

      state.features.overrides[payload.feature] = payload.enabled;

      state.features.effective = createEffectiveFeatureFlags(state.features.overrides);

      state.features.updatedAt = payload.updatedAt;
    },
  },

  setFeatureOverrides: {
    prepare(overrides) {
      return {
        payload: {
          overrides,

          updatedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (!isRecord(payload.overrides)) {
        return;
      }

      const overrides = {};

      Object.entries(payload.overrides).forEach(([feature, enabled]) => {
        if (Object.hasOwn(DEFAULT_FEATURE_FLAGS, feature) && typeof enabled === 'boolean') {
          overrides[feature] = enabled;
        }
      });

      state.features.overrides = overrides;

      state.features.effective = createEffectiveFeatureFlags(overrides);

      state.features.updatedAt = payload.updatedAt;
    },
  },

  resetFeatureOverrides(state) {
    state.features.overrides = {};

    state.features.effective = createEffectiveFeatureFlags();

    state.features.updatedAt = null;
  },
};

/* =========================================================
   SESSION REDUCERS
========================================================= */

const sessionReducers = {
  startSessionCheck: {
    prepare(generation) {
      return {
        payload: {
          generation,

          requestId: createIdentifier(),
        },
      };
    },

    reducer(state, { payload }) {
      if (state.session.generation !== payload.generation) {
        return;
      }

      state.session.status = SESSION_STATUS.CHECKING;

      state.session.requestId = payload.requestId;

      state.session.error = null;
    },
  },

  setAuthenticatedSession: {
    prepare(options = {}) {
      return {
        payload: {
          requestId: options.requestId,

          generation: options.generation,

          user: normalizeSessionUser(options.user),

          permissions: normalizePermissions(options.permissions),

          organizationId: isValidIdentifier(options.organizationId) ? options.organizationId : null,

          expiresAt: normalizeTimestamp(options.expiresAt),

          authenticatedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (!isCurrentSessionRequest(state, payload)) {
        return;
      }

      if (!payload.user || payload.user.status !== 'active') {
        clearUserScopedState(state, 'invalid-session-user');

        return;
      }

      if (payload.expiresAt !== null && payload.expiresAt <= payload.authenticatedAt) {
        clearUserScopedState(state, 'session-expired');

        state.session.status = SESSION_STATUS.EXPIRED;

        state.session.expiredAt = payload.authenticatedAt;

        return;
      }

      if (state.session.user && state.session.user.id !== payload.user.id) {
        clearUserScopedState(state, 'user-changed');
      }

      state.session.status = SESSION_STATUS.AUTHENTICATED;

      state.session.requestId = null;

      state.session.user = payload.user;

      state.session.permissions = payload.permissions;

      state.session.organizationId = payload.organizationId;

      state.session.authenticatedAt = payload.authenticatedAt;

      state.session.lastActivityAt = payload.authenticatedAt;

      state.session.expiresAt = payload.expiresAt;

      state.session.expiredAt = null;

      state.session.logoutReason = null;

      state.session.error = null;
    },
  },

  setUnauthenticatedSession(state, { payload }) {
    if (!isCurrentSessionRequest(state, payload)) {
      return;
    }

    clearUserScopedState(state, 'unauthenticated');
  },

  failSessionCheck: {
    prepare(requestId, generation, error) {
      return {
        payload: {
          requestId,

          generation,

          error: normalizeError(error, 'SESSION_CHECK_FAILED'),
        },
      };
    },

    reducer(state, { payload }) {
      if (!isCurrentSessionRequest(state, payload)) {
        return;
      }

      clearUserScopedState(state, 'session-check-failed');

      state.session.error = payload.error;
    },
  },

  updateSessionActivity: {
    prepare(generation) {
      return {
        payload: {
          generation,

          occurredAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (
        state.session.status !== SESSION_STATUS.AUTHENTICATED ||
        state.session.generation !== payload.generation
      ) {
        return;
      }

      state.session.lastActivityAt = payload.occurredAt;
    },
  },

  expireSession: {
    prepare(generation) {
      return {
        payload: {
          generation,

          expiredAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (state.session.generation !== payload.generation) {
        return;
      }

      clearUserScopedState(state, 'session-expired');

      state.session.status = SESSION_STATUS.EXPIRED;

      state.session.expiredAt = payload.expiredAt;
    },
  },

  logout: {
    prepare(reason = 'manual-logout') {
      return {
        payload: {
          reason: normalizeText(reason, 100),
        },
      };
    },

    reducer(state, { payload }) {
      clearUserScopedState(state, payload.reason || 'manual-logout');
    },
  },
};

/* =========================================================
   CAD KERNEL REDUCERS
========================================================= */

const kernelReducers = {
  startKernelInitialization: {
    prepare() {
      return {
        payload: {
          requestId: createIdentifier(),
        },
      };
    },

    reducer(state, { payload }) {
      if (!state.features.effective.cadKernel) {
        return;
      }

      state.cad.kernel = createKernelState();

      state.cad.kernel.status = KERNEL_STATUS.INITIALIZING;

      state.cad.kernel.requestId = payload.requestId;
    },
  },

  setKernelInitializationProgress(state, { payload }) {
    if (!isCurrentKernelRequest(state, payload.requestId)) {
      return;
    }

    const progress = normalizeProgress(payload.progress);

    if (progress !== null) {
      state.cad.kernel.progress = progress;
    }
  },

  setKernelReady: {
    prepare(options = {}) {
      return {
        payload: {
          requestId: options.requestId,

          version: normalizeText(options.version, 100),

          protocolVersion: options.protocolVersion,

          capabilities: normalizeKernelCapabilities(options.capabilities),

          durationMs: normalizeTimestamp(options.durationMs),

          wasm: {
            loaded: options.wasm?.loaded === true,

            threadsEnabled: options.wasm?.threadsEnabled === true,

            simdEnabled: options.wasm?.simdEnabled === true,

            memoryBytes: normalizeTimestamp(options.wasm?.memoryBytes),
          },

          initializedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (!isCurrentKernelRequest(state, payload.requestId)) {
        return;
      }

      const validVersion =
        payload.version.length > 0 &&
        !['unknown', 'unselected'].includes(payload.version.toLowerCase());

      const compatibleProtocol = payload.protocolVersion === appConfig.kernel.protocolVersion;

      if (!validVersion || !compatibleProtocol || !payload.wasm.loaded) {
        state.cad.kernel.status = KERNEL_STATUS.FAILED;

        state.cad.kernel.requestId = null;

        state.cad.kernel.error = normalizeError({
          code: 'KERNEL_HANDSHAKE_FAILED',

          publicMessage: 'CAD kernel compatibility verification failed.',
        });

        return;
      }

      state.cad.kernel.status = KERNEL_STATUS.READY;

      state.cad.kernel.version = payload.version;

      state.cad.kernel.progress = 100;

      state.cad.kernel.requestId = null;

      state.cad.kernel.initializedAt = payload.initializedAt;

      state.cad.kernel.initializationDurationMs = payload.durationMs;

      state.cad.kernel.capabilities = payload.capabilities;

      state.cad.kernel.wasm = payload.wasm;

      state.cad.kernel.error = null;
    },
  },

  setKernelError: {
    prepare(requestId, error) {
      return {
        payload: {
          requestId,

          error: normalizeError(error, 'CAD_KERNEL_ERROR'),
        },
      };
    },

    reducer(state, { payload }) {
      if (!isCurrentKernelRequest(state, payload.requestId)) {
        return;
      }

      state.cad.kernel.status = KERNEL_STATUS.FAILED;

      state.cad.kernel.requestId = null;

      state.cad.kernel.error = payload.error;
    },
  },

  setKernelUnavailable(state) {
    state.cad.kernel = createKernelState();

    if (state.cad.kernel.enabled) {
      state.cad.kernel.status = KERNEL_STATUS.UNAVAILABLE;
    }
  },

  disposeKernel(state) {
    state.cad.kernel = createKernelState();

    if (state.cad.kernel.enabled) {
      state.cad.kernel.status = KERNEL_STATUS.DISPOSED;
    }
  },

  resetKernelState(state) {
    state.cad.kernel = createKernelState();
  },
};

/* =========================================================
   GEOMETRY WORKER REDUCERS
========================================================= */

const workerReducers = {
  startGeometryWorker: {
    prepare() {
      return {
        payload: {
          instanceId: createIdentifier(),

          startedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (!state.features.effective.geometryWorker) {
        return;
      }

      const restartCount = state.cad.worker.restartCount;

      state.cad.worker = createWorkerState();

      state.cad.worker.restartCount = restartCount;

      state.cad.worker.status = WORKER_STATUS.STARTING;

      state.cad.worker.instanceId = payload.instanceId;

      state.cad.worker.startedAt = payload.startedAt;
    },
  },

  setGeometryWorkerReady(state, { payload }) {
    if (
      !isCurrentWorkerInstance(state, payload.instanceId) ||
      state.cad.worker.status !== WORKER_STATUS.STARTING
    ) {
      return;
    }

    if (payload.protocolVersion !== appConfig.worker.protocolVersion) {
      state.cad.worker.status = WORKER_STATUS.FAILED;

      state.cad.worker.error = normalizeError({
        code: 'WORKER_PROTOCOL_MISMATCH',

        publicMessage: 'Geometry worker protocol is incompatible.',
      });

      return;
    }

    state.cad.worker.status = WORKER_STATUS.READY;

    state.cad.worker.error = null;
  },

  updateWorkerQueue(state, { payload }) {
    if (
      !isCurrentWorkerInstance(state, payload.instanceId) ||
      ![WORKER_STATUS.READY, WORKER_STATUS.BUSY].includes(state.cad.worker.status)
    ) {
      return;
    }

    const activeCount = normalizeInteger(
      payload.activeJobCount,
      0,
      appConfig.worker.queue.maximumConcurrentJobs,
    );

    const queuedCount = normalizeInteger(
      payload.queuedJobCount,
      0,
      appConfig.worker.queue.maximumSize,
    );

    if (activeCount !== null) {
      state.cad.worker.activeJobCount = activeCount;
    }

    if (queuedCount !== null) {
      state.cad.worker.queuedJobCount = queuedCount;
    }

    state.cad.worker.status =
      state.cad.worker.activeJobCount > 0 || state.cad.worker.queuedJobCount > 0
        ? WORKER_STATUS.BUSY
        : WORKER_STATUS.READY;
  },

  updateWorkerHeartbeat: {
    prepare(instanceId) {
      return {
        payload: {
          instanceId,

          heartbeatAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (isCurrentWorkerInstance(state, payload.instanceId)) {
        state.cad.worker.lastHeartbeatAt = payload.heartbeatAt;
      }
    },
  },

  recordWorkerJobResult: {
    prepare(instanceId, status) {
      return {
        payload: {
          instanceId,

          status,

          completedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (
        !isCurrentWorkerInstance(state, payload.instanceId) ||
        ![WORKER_STATUS.READY, WORKER_STATUS.BUSY].includes(state.cad.worker.status)
      ) {
        return;
      }

      const counterByStatus = {
        success: 'completedJobCount',

        failed: 'failedJobCount',

        cancelled: 'cancelledJobCount',
      };

      if (!Object.hasOwn(counterByStatus, payload.status)) {
        return;
      }

      const counter = counterByStatus[payload.status];

      state.cad.worker[counter] = Math.min(Number.MAX_SAFE_INTEGER, state.cad.worker[counter] + 1);

      state.cad.worker.lastCompletedAt = payload.completedAt;
    },
  },

  setGeometryWorkerError: {
    prepare(instanceId, error) {
      return {
        payload: {
          instanceId,

          error: normalizeError(error, 'GEOMETRY_WORKER_ERROR'),
        },
      };
    },

    reducer(state, { payload }) {
      if (!isCurrentWorkerInstance(state, payload.instanceId)) {
        return;
      }

      state.cad.worker.status = WORKER_STATUS.FAILED;

      state.cad.worker.activeJobCount = 0;

      state.cad.worker.queuedJobCount = 0;

      state.cad.worker.error = payload.error;

      // A failed geometry worker invalidates the
      // kernel readiness metadata associated with it.

      state.cad.kernel = createKernelState();
    },
  },

  restartGeometryWorker(state) {
    if (
      !state.features.effective.geometryWorker ||
      !appConfig.worker.restart.enabled ||
      state.cad.worker.restartCount >= appConfig.worker.restart.maximumAttempts
    ) {
      return;
    }

    state.cad.worker.restartCount += 1;

    state.cad.worker.status = WORKER_STATUS.RESTARTING;

    state.cad.worker.instanceId = null;

    state.cad.worker.activeJobCount = 0;

    state.cad.worker.queuedJobCount = 0;

    state.cad.kernel = createKernelState();
  },

  terminateGeometryWorker(state) {
    state.cad.worker = createWorkerState();

    if (state.cad.worker.enabled) {
      state.cad.worker.status = WORKER_STATUS.TERMINATED;
    }

    state.cad.kernel = createKernelState();
  },

  resetGeometryWorkerState(state) {
    state.cad.worker = createWorkerState();

    state.cad.kernel = createKernelState();
  },
};

/* =========================================================
   WEBGL STATUS REDUCERS
========================================================= */

const webglReducers = {
  setWebGLSupport: {
    prepare(supported, version = null) {
      return {
        payload: {
          supported,

          version,

          checkedAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (typeof payload.supported !== 'boolean') {
        return;
      }

      state.cad.webgl.supported = payload.supported;

      state.cad.webgl.version =
        payload.supported && [1, 2].includes(payload.version) ? payload.version : null;

      state.cad.webgl.checkedAt = payload.checkedAt;
    },
  },

  setWebGLContextLost(state) {
    state.cad.webgl.contextLost = true;
  },

  setWebGLContextRestored(state) {
    state.cad.webgl.contextLost = false;
  },
};

/* =========================================================
   APPLICATION DIALOG REDUCERS

   Dialog state contains serializable identifiers only.
   Callbacks and React elements must remain outside Redux.
========================================================= */

const dialogReducers = {
  openDialog: {
    prepare(options = {}) {
      return {
        payload: {
          id: createIdentifier(),

          type: options.type,

          title: normalizeTitle(options.title, 'Confirmation'),

          message: normalizeMessage(options.message),

          confirmLabel: normalizeTitle(options.confirmLabel, 'Confirm'),

          cancelLabel: normalizeTitle(options.cancelLabel, 'Cancel'),

          severity: normalizeSeverity(options.severity),

          dismissible: options.dismissible !== false,

          actionId: isSafeKey(options.actionId) ? options.actionId : null,

          context: normalizeDialogContext(options.context),

          createdAt: Date.now(),
        },
      };
    },

    reducer(state, { payload }) {
      if (
        !isEnumValue(payload.type, DIALOG_TYPES) ||
        state.dialogs.items.length >= APP_STATE_LIMITS.MAX_DIALOGS
      ) {
        return;
      }

      state.dialogs.items.push(payload);

      synchronizeDialog(state);
    },
  },

  closeDialog(state, { payload }) {
    state.dialogs.items = state.dialogs.items.filter((dialog) => dialog.id !== payload);

    synchronizeDialog(state);
  },

  dismissActiveDialog(state) {
    const dialog = state.dialogs.items[0];

    if (dialog?.dismissible) {
      state.dialogs.items.shift();

      synchronizeDialog(state);
    }
  },

  closeAllDialogs(state) {
    state.dialogs = createDialogState();
  },
};

/* =========================================================
   REDUX APPLICATION SLICE
========================================================= */

export const appSlice = createSlice({
  name: 'app',

  initialState: initialAppState,

  reducers: {
    ...initializationReducers,

    ...preferenceReducers,

    ...navigationReducers,

    ...loadingReducers,

    ...notificationReducers,

    ...errorReducers,

    ...networkReducers,

    ...featureReducers,

    ...sessionReducers,

    ...kernelReducers,

    ...workerReducers,

    ...webglReducers,

    ...dialogReducers,

    resetAppState(state) {
      const nextState = createInitialAppState();

      nextState.session.generation = state.session.generation + 1;

      return nextState;
    },
  },
});

/* =========================================================
   EXPORTED REDUX ACTIONS
========================================================= */

export const {
  startInitialization,
  updateInitializationTask,
  completeInitialization,
  failInitialization,

  setThemeMode,
  setSystemTheme,
  setReducedMotion,
  setAnimationsEnabled,
  setMeasurementPreferences,
  setNotificationPreferences,
  setAccessibilityPreferences,
  hydratePreferences,
  resetPreferences,

  setCurrentPath,
  toggleSidebar,
  setSidebarCollapsed,
  setSidebarWidth,
  setMobileDrawerOpen,
  toggleMobileDrawer,
  setProfileMenuOpen,
  setNotificationPanelOpen,
  setGlobalSearchOpen,
  toggleNavigationGroup,
  setExpandedNavigationGroups,
  setBreadcrumbs,
  setPendingRedirect,
  clearPendingRedirect,
  closeNavigationOverlays,

  startLoading,
  updateLoadingProgress,
  finishLoading,
  failLoading,
  cancelLoading,
  clearLoadingScope,
  clearAllLoading,

  addNotification,
  showSnackbar,
  dismissSnackbar,
  dismissActiveSnackbar,
  clearSnackbars,
  markNotificationRead,
  markAllNotificationsRead,
  removeNotification,
  clearReadNotifications,
  clearNotifications,

  reportError,
  clearCurrentError,
  clearFatalError,
  removeError,
  clearErrorHistory,
  clearAllErrors,

  setNetworkStatus,
  setConnectionInformation,
  setApiReachability,
  resetNetworkStatus,

  setFeatureOverride,
  setFeatureOverrides,
  resetFeatureOverrides,

  startSessionCheck,
  setAuthenticatedSession,
  setUnauthenticatedSession,
  failSessionCheck,
  updateSessionActivity,
  expireSession,
  logout,

  startKernelInitialization,
  setKernelInitializationProgress,
  setKernelReady,
  setKernelError,
  setKernelUnavailable,
  disposeKernel,
  resetKernelState,

  startGeometryWorker,
  setGeometryWorkerReady,
  updateWorkerQueue,
  updateWorkerHeartbeat,
  recordWorkerJobResult,
  setGeometryWorkerError,
  restartGeometryWorker,
  terminateGeometryWorker,
  resetGeometryWorkerState,

  setWebGLSupport,
  setWebGLContextLost,
  setWebGLContextRestored,

  openDialog,
  closeDialog,
  dismissActiveDialog,
  closeAllDialogs,

  resetAppState,
} = appSlice.actions;

/* =========================================================
   BASE SELECTORS

   Register the reducer under the "app" key in
   the upcoming centralized Redux store.
========================================================= */

export const selectAppState = (state) => state.app;

export const selectApplication = (state) => selectAppState(state).application;

export const selectInitialization = (state) => selectAppState(state).initialization;

export const selectPreferences = (state) => selectAppState(state).preferences;

export const selectNavigation = (state) => selectAppState(state).navigation;

export const selectLoading = (state) => selectAppState(state).loading;

export const selectNotifications = (state) => selectAppState(state).notifications;

export const selectErrors = (state) => selectAppState(state).errors;

export const selectNetwork = (state) => selectAppState(state).network;

export const selectFeatures = (state) => selectAppState(state).features;

export const selectSession = (state) => selectAppState(state).session;

export const selectCadStatus = (state) => selectAppState(state).cad;

export const selectDialogs = (state) => selectAppState(state).dialogs;

/* =========================================================
   APPLICATION SELECTORS
========================================================= */

export const selectAppName = (state) => selectApplication(state).name;

export const selectAppVersion = (state) => selectApplication(state).version;

export const selectAppInitialized = (state) => selectApplication(state).initialized;

export const selectInitializationStatus = (state) => selectInitialization(state).status;

export const selectInitializationProgress = (state) => selectInitialization(state).progress;

export const selectInitializationError = (state) => selectInitialization(state).error;

export const selectInitializationRequestId = (state) => selectInitialization(state).attemptId;

export const selectIsInitializing = createSelector(
  [selectInitializationStatus],

  (status) => status === APP_STATUS.INITIALIZING,
);

export const selectIsAppReady = createSelector(
  [selectApplication, selectErrors],

  (application, errors) => application.ready && errors.fatal === null,
);

export const selectIsAppDegraded = createSelector(
  [selectInitializationStatus],

  (status) => status === APP_STATUS.DEGRADED,
);

export const selectInitializationTasks = createSelector(
  [selectInitialization],

  (initialization) =>
    Object.entries(initialization.tasks).map(([id, task]) => ({
      id,

      ...task,
    })),
);

/* =========================================================
   THEME SELECTORS
========================================================= */

export const selectThemePreferences = (state) => selectPreferences(state).theme;

export const selectThemeMode = (state) => selectThemePreferences(state).mode;

export const selectResolvedThemeMode = (state) => selectThemePreferences(state).resolvedMode;

export const selectSystemThemeMode = (state) => selectThemePreferences(state).systemMode;

export const selectIsDarkMode = createSelector(
  [selectResolvedThemeMode],

  (mode) => mode === THEME_MODES.DARK,
);

export const selectReducedMotion = (state) => selectThemePreferences(state).reducedMotion;

export const selectAnimationsEnabled = createSelector(
  [selectThemePreferences],

  (theme) =>
    theme.animationsEnabled &&
    (!appConfig.theme.animations.respectReducedMotion || !theme.reducedMotion),
);

/* =========================================================
   MEASUREMENT AND PREFERENCE SELECTORS
========================================================= */

export const selectMeasurementPreferences = (state) => selectPreferences(state).measurement;

export const selectDisplayLengthUnit = (state) => selectMeasurementPreferences(state).lengthUnit;

export const selectDisplayAngleUnit = (state) => selectMeasurementPreferences(state).angleUnit;

export const selectDisplayMassUnit = (state) => selectMeasurementPreferences(state).massUnit;

export const selectMeasurementPrecision = (state) => selectMeasurementPreferences(state).precision;

export const selectLocale = (state) => selectPreferences(state).locale;

export const selectTimezone = (state) => selectPreferences(state).timezone;

export const selectCurrency = (state) => selectPreferences(state).currency;

export const selectAccessibilityPreferences = (state) => selectPreferences(state).accessibility;

export const selectNotificationPreferences = (state) => selectPreferences(state).notifications;

export const selectPersistablePreferences = createSelector(
  [selectPreferences],

  (preferences) => ({
    schemaVersion: preferences.schemaVersion,

    theme: {
      mode: preferences.theme.mode,

      animationsEnabled: preferences.theme.animationsEnabled,
    },

    measurement: {
      ...preferences.measurement,

      precision: {
        ...preferences.measurement.precision,
      },
    },

    navigation: {
      ...preferences.navigation,
    },

    notifications: {
      ...preferences.notifications,
    },

    accessibility: {
      ...preferences.accessibility,
    },

    updatedAt: preferences.updatedAt,
  }),
);

/* =========================================================
   NAVIGATION SELECTORS
========================================================= */

export const selectCurrentPath = (state) => selectNavigation(state).currentPath;

export const selectPreviousPath = (state) => selectNavigation(state).previousPath;

export const selectSidebarCollapsed = (state) =>
  selectPreferences(state).navigation.sidebarCollapsed;

export const selectSidebarWidth = (state) => selectPreferences(state).navigation.sidebarWidth;

export const selectEffectiveSidebarWidth = createSelector(
  [selectSidebarCollapsed, selectSidebarWidth],

  (collapsed, width) => (collapsed ? appConfig.theme.layout.sidebarCollapsedWidth : width),
);

export const selectMobileDrawerOpen = (state) => selectNavigation(state).mobileDrawerOpen;

export const selectProfileMenuOpen = (state) => selectNavigation(state).profileMenuOpen;

export const selectNotificationPanelOpen = (state) => selectNavigation(state).notificationPanelOpen;

export const selectGlobalSearchOpen = (state) => selectNavigation(state).globalSearchOpen;

export const selectExpandedNavigationGroups = (state) => selectNavigation(state).expandedGroups;

export const selectBreadcrumbs = (state) => selectNavigation(state).breadcrumbs;

export const selectPendingRedirect = (state) => selectNavigation(state).pendingRedirect;

/* =========================================================
   GLOBAL LOADING SELECTORS
========================================================= */

export const selectLoadingOperationsMap = (state) => selectLoading(state).operations;

export const selectLoadingOperations = createSelector(
  [selectLoadingOperationsMap],

  (operations) => Object.values(operations),
);

export const selectLoadingCount = createSelector(
  [selectLoadingOperations],

  (operations) => operations.length,
);

export const selectIsLoading = createSelector(
  [selectLoadingCount],

  (count) => count > 0,
);

export const selectBlockingOperations = createSelector(
  [selectLoadingOperations],

  (operations) => operations.filter((operation) => operation.blocking),
);

export const selectIsGlobalLoading = createSelector(
  [selectBlockingOperations],

  (operations) => operations.length > 0,
);

export const selectGlobalLoadingMessage = createSelector(
  [selectBlockingOperations],

  (operations) => operations[0]?.message ?? '',
);

export const selectGlobalLoadingProgress = createSelector(
  [selectBlockingOperations],

  (operations) => {
    if (operations.length === 0 || operations.some((operation) => operation.progress === null)) {
      return null;
    }

    const total = operations.reduce((sum, operation) => sum + operation.progress, 0);

    return Math.round(total / operations.length);
  },
);

export const makeSelectLoadingOperation = (id) =>
  createSelector(
    [selectLoadingOperationsMap],

    (operations) => (Object.hasOwn(operations, id) ? operations[id] : null),
  );

export const makeSelectLoadingByScope = (scope) =>
  createSelector(
    [selectLoadingOperations],

    (operations) => operations.filter((operation) => operation.scope === scope),
  );

export const makeSelectIsScopeLoading = (scope) =>
  createSelector(
    [makeSelectLoadingByScope(scope)],

    (operations) => operations.length > 0,
  );

/* =========================================================
   NOTIFICATION SELECTORS
========================================================= */

export const selectNotificationItems = (state) => selectNotifications(state).items;

export const selectSnackbarQueue = (state) => selectNotifications(state).snackbarQueue;

export const selectActiveSnackbarId = (state) => selectNotifications(state).activeSnackbarId;

export const selectActiveSnackbar = createSelector(
  [selectSnackbarQueue, selectActiveSnackbarId],

  (queue, id) => queue.find((item) => item.id === id) ?? null,
);

export const selectUnreadNotifications = createSelector(
  [selectNotificationItems],

  (items) => items.filter((item) => !item.read),
);

export const selectUnreadNotificationCount = createSelector(
  [selectUnreadNotifications],

  (items) => items.length,
);

export const selectNotificationCount = createSelector(
  [selectNotificationItems],

  (items) => items.length,
);

export const selectLatestNotifications = createSelector(
  [selectNotificationItems],

  (items) => [...items].sort((first, second) => second.createdAt - first.createdAt),
);

export const makeSelectNotificationsBySeverity = (severity) =>
  createSelector(
    [selectLatestNotifications],

    (items) => items.filter((item) => item.severity === severity),
  );

/* =========================================================
   ERROR SELECTORS
========================================================= */

export const selectCurrentError = (state) => selectErrors(state).current;

export const selectFatalError = (state) => selectErrors(state).fatal;

export const selectErrorHistory = (state) => selectErrors(state).history;

export const selectHasFatalError = createSelector(
  [selectFatalError],

  (error) => error !== null,
);

export const selectErrorCount = createSelector(
  [selectErrorHistory],

  (errors) => errors.length,
);

export const makeSelectErrorsByScope = (scope) =>
  createSelector(
    [selectErrorHistory],

    (errors) => errors.filter((error) => error.scope === scope),
  );

/* =========================================================
   NETWORK SELECTORS
========================================================= */

export const selectNetworkStatus = (state) => selectNetwork(state).status;

export const selectIsOnline = (state) => selectNetwork(state).isOnline === true;

export const selectIsOffline = (state) => selectNetwork(state).isOnline === false;

export const selectApiReachability = (state) => selectNetwork(state).apiReachable;

export const selectConnectionType = (state) => selectNetwork(state).connectionType;

export const selectEffectiveConnectionType = (state) => selectNetwork(state).effectiveType;

export const selectCanAccessBackend = createSelector(
  [selectNetwork, selectFeatures],

  (network, features) =>
    features.effective.backendApi === true &&
    network.isOnline === true &&
    network.apiReachable !== false,
);

/* =========================================================
   FEATURE FLAG SELECTORS
========================================================= */

export const selectFeatureFlags = (state) => selectFeatures(state).effective;

export const selectFeatureOverrides = (state) => selectFeatures(state).overrides;

export const selectEnabledFeatures = createSelector(
  [selectFeatureFlags],

  (features) => Object.keys(features).filter((feature) => features[feature] === true),
);

export const makeSelectFeatureEnabled = (feature) =>
  createSelector(
    [selectFeatureFlags],

    (features) => Object.hasOwn(features, feature) && features[feature] === true,
  );

export const selectCadWorkspaceEnabled = makeSelectFeatureEnabled('cadWorkspace');

export const selectCadKernelEnabled = makeSelectFeatureEnabled('cadKernel');

export const selectGeometryWorkerEnabled = makeSelectFeatureEnabled('geometryWorker');

export const selectManufacturingEnabled = makeSelectFeatureEnabled('manufacturingValidation');

export const selectProjectManagementEnabled = makeSelectFeatureEnabled('projectManagement');

/* =========================================================
   SESSION SELECTORS

   These selectors support UI visibility only.
   Backend authorization remains mandatory.
========================================================= */

export const selectSessionStatus = (state) => selectSession(state).status;

export const selectSessionGeneration = (state) => selectSession(state).generation;

export const selectSessionRequestId = (state) => selectSession(state).requestId;

export const selectCurrentUser = (state) => selectSession(state).user;

export const selectCurrentUserId = (state) => selectCurrentUser(state)?.id ?? null;

export const selectCurrentUserRole = (state) => selectCurrentUser(state)?.role ?? null;

export const selectCurrentOrganizationId = (state) => selectSession(state).organizationId;

export const selectSessionPermissions = (state) => selectSession(state).permissions;

export const selectSessionExpiresAt = (state) => selectSession(state).expiresAt;

export const selectSessionError = (state) => selectSession(state).error;

export const selectIsAuthenticated = createSelector(
  [selectSessionStatus, selectCurrentUser],

  (status, user) => status === SESSION_STATUS.AUTHENTICATED && user?.status === 'active',
);

export const selectIsSessionChecking = createSelector(
  [selectSessionStatus],

  (status) => status === SESSION_STATUS.CHECKING,
);

export const selectIsSessionExpired = createSelector(
  [selectSessionStatus],

  (status) => status === SESSION_STATUS.EXPIRED,
);

export const makeSelectHasRole = (role) =>
  createSelector(
    [selectIsAuthenticated, selectCurrentUserRole],

    (authenticated, currentRole) =>
      authenticated && projectRoleSchema.safeParse(role).success && currentRole === role,
  );

export const makeSelectHasPermission = (permission) =>
  createSelector(
    [selectIsAuthenticated, selectSessionPermissions],

    (authenticated, permissions) =>
      authenticated &&
      projectPermissionSchema.safeParse(permission).success &&
      permissions.includes(permission),
  );

export const makeSelectHasAllPermissions = (requiredPermissions = []) => {
  const required = Array.isArray(requiredPermissions) ? [...requiredPermissions] : [];

  return createSelector(
    [selectIsAuthenticated, selectSessionPermissions],

    (authenticated, permissions) =>
      authenticated &&
      required.length > 0 &&
      required.every(
        (permission) =>
          projectPermissionSchema.safeParse(permission).success && permissions.includes(permission),
      ),
  );
};

export const makeSelectHasAnyPermission = (requiredPermissions = []) => {
  const required = Array.isArray(requiredPermissions) ? [...requiredPermissions] : [];

  return createSelector(
    [selectIsAuthenticated, selectSessionPermissions],

    (authenticated, permissions) =>
      authenticated &&
      required.some(
        (permission) =>
          projectPermissionSchema.safeParse(permission).success && permissions.includes(permission),
      ),
  );
};

/* =========================================================
   CAD KERNEL SELECTORS
========================================================= */

export const selectKernel = (state) => selectCadStatus(state).kernel;

export const selectKernelStatus = (state) => selectKernel(state).status;

export const selectKernelVersion = (state) => selectKernel(state).version;

export const selectKernelCapabilities = (state) => selectKernel(state).capabilities;

export const selectKernelError = (state) => selectKernel(state).error;

export const selectKernelProgress = (state) => selectKernel(state).progress;

export const selectKernelRequestId = (state) => selectKernel(state).requestId;

export const selectWasmStatus = (state) => selectKernel(state).wasm;

export const selectIsKernelReady = createSelector(
  [selectKernelStatus, selectCadKernelEnabled],

  (status, enabled) => enabled && status === KERNEL_STATUS.READY,
);

export const selectIsKernelInitializing = createSelector(
  [selectKernelStatus],

  (status) => status === KERNEL_STATUS.INITIALIZING,
);

export const selectExactGeometryAvailable = createSelector(
  [selectIsKernelReady, selectKernelCapabilities],

  (ready, capabilities) => ready && capabilities.exactGeometry,
);

export const selectBooleanOperationsAvailable = createSelector(
  [selectExactGeometryAvailable, selectKernelCapabilities],

  (available, capabilities) => available && capabilities.booleanOperations,
);

export const selectParametricFeaturesAvailable = createSelector(
  [selectExactGeometryAvailable, selectKernelCapabilities],

  (available, capabilities) => available && capabilities.parametricFeatures,
);

/* =========================================================
   GEOMETRY WORKER SELECTORS
========================================================= */

export const selectGeometryWorker = (state) => selectCadStatus(state).worker;

export const selectGeometryWorkerStatus = (state) => selectGeometryWorker(state).status;

export const selectGeometryWorkerInstanceId = (state) => selectGeometryWorker(state).instanceId;

export const selectGeometryWorkerError = (state) => selectGeometryWorker(state).error;

export const selectIsGeometryWorkerReady = createSelector(
  [selectGeometryWorkerStatus, selectGeometryWorkerEnabled],

  (status, enabled) => enabled && [WORKER_STATUS.READY, WORKER_STATUS.BUSY].includes(status),
);

export const selectIsGeometryWorkerBusy = createSelector(
  [selectGeometryWorkerStatus],

  (status) => status === WORKER_STATUS.BUSY,
);

export const selectWorkerQueueStatistics = createSelector(
  [selectGeometryWorker],

  (worker) => ({
    active: worker.activeJobCount,

    queued: worker.queuedJobCount,

    completed: worker.completedJobCount,

    failed: worker.failedJobCount,

    cancelled: worker.cancelledJobCount,

    restarts: worker.restartCount,

    maximumQueueSize: appConfig.worker.queue.maximumSize,

    availableQueueSlots: Math.max(0, appConfig.worker.queue.maximumSize - worker.queuedJobCount),
  }),
);

export const selectCanQueueGeometryOperation = createSelector(
  [selectIsGeometryWorkerReady, selectWorkerQueueStatistics],

  (ready, statistics) => ready && statistics.availableQueueSlots > 0,
);

/* =========================================================
   WEBGL AND WORKSPACE READINESS SELECTORS
========================================================= */

export const selectWebGL = (state) => selectCadStatus(state).webgl;

export const selectWebGLSupported = (state) => selectWebGL(state).supported;

export const selectWebGLContextLost = (state) => selectWebGL(state).contextLost;

export const selectViewportAvailable = createSelector(
  [selectWebGL, selectFeatureFlags],

  (webgl, features) =>
    features.viewport3D === true &&
    webgl.supported === true &&
    !webgl.contextLost &&
    (!appConfig.webgl.requireWebGL2 || webgl.version === 2),
);

export const selectCadWorkspaceReady = createSelector(
  [selectIsAppReady, selectCadWorkspaceEnabled, selectViewportAvailable],

  (appReady, enabled, viewportAvailable) => appReady && enabled && viewportAvailable,
);

export const selectExactModellingReady = createSelector(
  [selectCadWorkspaceReady, selectExactGeometryAvailable, selectIsGeometryWorkerReady],

  (workspaceReady, exactGeometry, workerReady) => workspaceReady && exactGeometry && workerReady,
);

/* =========================================================
   DIALOG SELECTORS
========================================================= */

export const selectDialogItems = (state) => selectDialogs(state).items;

export const selectActiveDialogId = (state) => selectDialogs(state).activeDialogId;

export const selectActiveDialog = createSelector(
  [selectDialogItems, selectActiveDialogId],

  (dialogs, activeId) => dialogs.find((dialog) => dialog.id === activeId) ?? null,
);

export const selectHasOpenDialog = createSelector(
  [selectDialogItems],

  (dialogs) => dialogs.length > 0,
);

export const makeSelectDialogByType = (type) =>
  createSelector(
    [selectDialogItems],

    (dialogs) => dialogs.find((dialog) => dialog.type === type) ?? null,
  );

/* =========================================================
   APPLICATION HEALTH SUMMARY SELECTOR
========================================================= */

export const selectApplicationHealth = createSelector(
  [
    selectInitialization,
    selectNetwork,
    selectKernel,
    selectGeometryWorker,
    selectWebGL,
    selectFatalError,
  ],

  (initialization, network, kernel, worker, webgl, fatalError) => ({
    applicationStatus: initialization.status,

    networkStatus: network.status,

    apiReachable: network.apiReachable,

    kernelStatus: kernel.status,

    kernelVersion: kernel.version,

    workerStatus: worker.status,

    webglSupported: webgl.supported,

    webglContextLost: webgl.contextLost,

    hasFatalError: fatalError !== null,

    hasKernelError: kernel.error !== null,

    hasWorkerError: worker.error !== null,
  }),
);

/* =========================================================
   CENTRALIZED SELECTOR REGISTRY
========================================================= */

export const appSelectors = Object.freeze({
  state: selectAppState,

  application: selectApplication,

  initialized: selectAppInitialized,

  ready: selectIsAppReady,

  initialization: selectInitialization,

  initializationProgress: selectInitializationProgress,

  preferences: selectPreferences,

  theme: selectThemePreferences,

  themeMode: selectThemeMode,

  resolvedThemeMode: selectResolvedThemeMode,

  darkMode: selectIsDarkMode,

  measurement: selectMeasurementPreferences,

  persistablePreferences: selectPersistablePreferences,

  navigation: selectNavigation,

  sidebarCollapsed: selectSidebarCollapsed,

  sidebarWidth: selectEffectiveSidebarWidth,

  loading: selectIsLoading,

  globalLoading: selectIsGlobalLoading,

  loadingProgress: selectGlobalLoadingProgress,

  notifications: selectNotificationItems,

  unreadNotificationCount: selectUnreadNotificationCount,

  activeSnackbar: selectActiveSnackbar,

  currentError: selectCurrentError,

  fatalError: selectFatalError,

  network: selectNetwork,

  online: selectIsOnline,

  offline: selectIsOffline,

  features: selectFeatureFlags,

  session: selectSession,

  authenticated: selectIsAuthenticated,

  user: selectCurrentUser,

  userRole: selectCurrentUserRole,

  permissions: selectSessionPermissions,

  kernel: selectKernel,

  kernelReady: selectIsKernelReady,

  worker: selectGeometryWorker,

  workerReady: selectIsGeometryWorkerReady,

  workerStatistics: selectWorkerQueueStatistics,

  viewportAvailable: selectViewportAvailable,

  workspaceReady: selectCadWorkspaceReady,

  exactModellingReady: selectExactModellingReady,

  activeDialog: selectActiveDialog,

  applicationHealth: selectApplicationHealth,
});

/* =========================================================
   DEFAULT REDUCER EXPORT
========================================================= */

export const appActions = appSlice.actions;

export const appReducer = appSlice.reducer;

export default appReducer;

/*
 * INTEGRATION AND VERIFICATION NOTES
 *
 * 1. Register appReducer under the "app" key in
 *    web/src/store/index.js during Step 1.4.2.
 *
 * 2. Do not persist the entire Redux store.
 *    Persist only selectPersistablePreferences output.
 *
 * 3. Authentication tokens, passwords, cookies, native
 *    CAD handles and geometry buffers are excluded.
 *
 * 4. Logout and cancellation reducers update metadata.
 *    External cleanup and cancellation require services
 *    or Redux listener middleware.
 *
 * 5. Session expiry timers, browser network listeners,
 *    system theme listeners, snackbar timers and worker
 *    lifecycle management must be implemented outside
 *    reducers.
 *
 * 6. Worker services must deduplicate job completion
 *    events before dispatching recordWorkerJobResult.
 *
 * 7. CAD capabilities remain unavailable until the
 *    OpenCascade.js feasibility and initialization
 *    workflows have been successfully implemented.
 *
 * 8. Frontend roles, permissions and feature flags are
 *    not authoritative security controls.
 *
 * 9. Existing repository exports and runtime integration
 *    have not been locally verified. Execute the required
 *    verification commands before proceeding.
 */

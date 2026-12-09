import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
  isAction,
  isPlain,
} from '@reduxjs/toolkit';

import { useDispatch, useSelector, useStore } from 'react-redux';

import appConfig, { getStorageKey } from '../config/appConfig.js';

import * as storageConstants from '../constants/storageKeys.js';

import appReducer, {
  APP_STATUS,
  APP_INTEGRATION_CONFIG,
  appActions,
  appSelectors,
  selectAppState,
  selectSession,
  selectSessionGeneration,
  selectCurrentUserId,
  selectCurrentOrganizationId,
  selectSessionExpiresAt,
  selectIsAuthenticated,
  selectPersistablePreferences,
  selectInitializationStatus,
  selectThemeMode,
  selectResolvedThemeMode,
  selectFeatureFlags,
  selectIsAppReady,
  selectIsGlobalLoading,
  selectActiveSnackbar,
  selectActiveDialog,
  selectApplicationHealth,
} from './slices/appSlice.js';

/* =========================================================
   STORE CONSTANTS
========================================================= */

export const STORE_NAME = 'JewelCAD Studio';

export const STORE_VERSION = 1;

export const STORE_REDUCER_KEYS = Object.freeze({
  APP: 'app',
});

export const STORE_EVENTS = Object.freeze({
  INITIALIZED: 'store:initialized',
  DISPOSED: 'store:disposed',
  SESSION_CHANGED: 'session:changed',
  SESSION_EXPIRED: 'session:expired',
  LOGOUT_STARTED: 'logout:started',
  LOGOUT_COMPLETED: 'logout:completed',
  CLEANUP_FAILED: 'cleanup:failed',
  PREFERENCES_HYDRATED: 'preferences:hydrated',
  PREFERENCES_SAVED: 'preferences:saved',
  PREFERENCES_FAILED: 'preferences:failed',
});

export const STORE_ERROR_CODES = Object.freeze({
  MIDDLEWARE_ERROR: 'STORE_MIDDLEWARE_ERROR',
  LISTENER_ERROR: 'STORE_LISTENER_ERROR',
  PREFERENCE_READ_FAILED: 'PREFERENCE_READ_FAILED',
  PREFERENCE_WRITE_FAILED: 'PREFERENCE_WRITE_FAILED',
  PREFERENCE_REMOVE_FAILED: 'PREFERENCE_REMOVE_FAILED',
  SESSION_CHECK_FAILED: 'SESSION_CHECK_FAILED',
  SESSION_CLEANUP_FAILED: 'SESSION_CLEANUP_FAILED',
  LOGOUT_FAILED: 'LOGOUT_FAILED',
  SERVICE_UNAVAILABLE: 'STORE_SERVICE_UNAVAILABLE',
  STORE_DISPOSED: 'STORE_DISPOSED',
});

export const STORE_LIMITS = Object.freeze({
  PREFERENCE_DEBOUNCE_MS: 300,
  MAX_PREFERENCE_BYTES: 64 * 1024,
  MAX_TIMEOUT_MS: 2147483647,
  MIDDLEWARE_WARNING_MS: 64,
  SESSION_ACTIVITY_THROTTLE_MS: 30000,
  SESSION_REQUEST_TIMEOUT_MS: 30000,
  CLEANUP_TIMEOUT_MS: 30000,
  MAX_EVENT_SUBSCRIBERS: 100,
});

export const STORE_SERVICE_NAMES = Object.freeze({
  AUTHENTICATION: 'authentication',
  QUERY_CACHE: 'queryCache',
  WORKSPACE: 'workspace',
  RECOVERY: 'recovery',
  GEOMETRY_CACHE: 'geometryCache',
  GEOMETRY_WORKER: 'geometryWorker',
  STORAGE: 'storage',
});

/* =========================================================
   STORE CONFIGURATION
========================================================= */

export const storeConfig = Object.freeze({
  name: STORE_NAME,

  version: STORE_VERSION,

  reducerKeys: STORE_REDUCER_KEYS,

  development: appConfig.app.runtime.isDevelopment,

  production: appConfig.app.runtime.isProduction,

  testing: appConfig.app.runtime.isTest,

  devtools: Object.freeze({
    enabled:
      appConfig.app.runtime.isDevelopment && appConfig.devtools.enabled && appConfig.devtools.redux,

    name: STORE_NAME,

    trace: false,

    maxAge: 50,
  }),

  middleware: Object.freeze({
    serializableCheck: true,

    immutableCheck: true,

    actionCreatorCheck: true,

    warningThresholdMs: STORE_LIMITS.MIDDLEWARE_WARNING_MS,
  }),

  persistence: Object.freeze({
    enabled: appConfig.storage.localPreferences,

    schemaVersion: APP_INTEGRATION_CONFIG.storageSchemaVersion,

    debounceMs: STORE_LIMITS.PREFERENCE_DEBOUNCE_MS,

    maximumBytes: STORE_LIMITS.MAX_PREFERENCE_BYTES,

    namespaceByUser: appConfig.storage.policy.namespaceByUser,

    clearUserDataOnLogout: appConfig.storage.policy.clearUserDataOnLogout,
  }),
});

/* =========================================================
   STORE ERROR CLASS
========================================================= */

export class StoreError extends Error {
  constructor(code, message, options = {}) {
    super(message, options);

    this.name = 'StoreError';

    this.code = code;
  }
}

/* =========================================================
   GENERAL UTILITIES
========================================================= */

function isRecord(value) {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isBrowserEnvironment() {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

function isSafeIdentifier(value) {
  return (
    typeof value === 'string' &&
    /^[A-Za-z0-9._:-]{1,128}$/.test(value) &&
    !['__proto__', 'constructor', 'prototype'].includes(value)
  );
}

function isValidServiceMethod(value) {
  return typeof value === 'function';
}

function getCurrentTimestamp() {
  return Date.now();
}

function getByteLength(value) {
  return new TextEncoder().encode(value).byteLength;
}

function createPublicError(code, publicMessage, scope = 'application') {
  return {
    code,

    publicMessage,

    scope,

    recoverable: true,
  };
}

function createAbortError() {
  return new DOMException('Operation aborted.', 'AbortError');
}

function isAbortError(error) {
  return error?.name === 'AbortError';
}

function assertNotAborted(signal) {
  if (signal?.aborted) {
    throw createAbortError();
  }
}

/* =========================================================
   ABORTABLE TIMEOUT UTILITY
========================================================= */

async function runWithTimeout(
  operation,
  { timeoutMs = STORE_LIMITS.CLEANUP_TIMEOUT_MS, signal } = {},
) {
  assertNotAborted(signal);

  const controller = new AbortController();

  let timeoutId = null;

  let abortHandler = null;

  try {
    const cancellation = new Promise((_, reject) => {
      abortHandler = () => {
        controller.abort();

        reject(createAbortError());
      };

      signal?.addEventListener('abort', abortHandler, { once: true });

      timeoutId = setTimeout(() => {
        controller.abort();

        reject(new StoreError('OPERATION_TIMEOUT', 'The operation exceeded its time limit.'));
      }, timeoutMs);
    });

    return await Promise.race([
      Promise.resolve().then(() => operation(controller.signal)),

      cancellation,
    ]);
  } finally {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    if (abortHandler) {
      signal?.removeEventListener('abort', abortHandler);
    }
  }
}

/* =========================================================
   STORAGE KEY INTEGRATION
========================================================= */

const configuredStorageKeys =
  storageConstants.LOCAL_STORAGE_KEYS ?? storageConstants.STORAGE_KEYS ?? {};

export const STORE_STORAGE_KEYS = Object.freeze({
  APP_PREFERENCES:
    configuredStorageKeys.APP_PREFERENCES ?? getStorageKey('app-preferences', 'preferences'),

  STORAGE_SCHEMA_VERSION: storeConfig.persistence.schemaVersion,
});

function encodeStorageIdentifier(value) {
  if (!isSafeIdentifier(value)) {
    throw new StoreError('INVALID_STORAGE_IDENTIFIER', 'Invalid storage identifier.');
  }

  return encodeURIComponent(value);
}

export function getPreferenceStorageKey(userId = null, organizationId = null) {
  const baseKey = STORE_STORAGE_KEYS.APP_PREFERENCES;

  if (!userId) {
    return `${baseKey}:guest`;
  }

  const user = encodeStorageIdentifier(userId);

  const organization = organizationId ? encodeStorageIdentifier(organizationId) : 'personal';

  return `${baseKey}:org:${organization}:user:${user}`;
}

export function getSessionStorageScope(state) {
  const userId = selectCurrentUserId(state);

  const organizationId = selectCurrentOrganizationId(state);

  return {
    userId,

    organizationId,

    generation: selectSessionGeneration(state),

    preferenceKey: getPreferenceStorageKey(userId, organizationId),
  };
}

/* =========================================================
   BROWSER STORAGE ADAPTER

   Temporary synchronous adapter for Phase 1.4.2.
   The centralized storage service will replace this
   adapter during Phase 1.4.6.
========================================================= */

export function createBrowserStorageAdapter() {
  function resolveStorage() {
    if (!isBrowserEnvironment()) {
      return null;
    }

    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  return {
    getItem(key) {
      return resolveStorage()?.getItem(key) ?? null;
    },

    setItem(key, value) {
      const storage = resolveStorage();

      if (!storage) {
        return false;
      }

      storage.setItem(key, value);

      return true;
    },

    removeItem(key) {
      const storage = resolveStorage();

      if (!storage) {
        return false;
      }

      storage.removeItem(key);

      return true;
    },
  };
}

/* =========================================================
   IN-MEMORY STORAGE ADAPTER

   Used by unit tests, SSR and isolated store instances.
========================================================= */

export function createMemoryStorageAdapter(initialEntries = []) {
  const entries = new Map(initialEntries);

  return {
    getItem(key) {
      return entries.get(key) ?? null;
    },

    setItem(key, value) {
      entries.set(key, String(value));

      return true;
    },

    removeItem(key) {
      entries.delete(key);

      return true;
    },

    clear() {
      entries.clear();
    },

    keys() {
      return [...entries.keys()];
    },

    snapshot() {
      return Object.fromEntries(entries);
    },
  };
}

/* =========================================================
   PREFERENCE SERIALIZATION
========================================================= */

export function serializePreferences(preferences) {
  if (!isRecord(preferences)) {
    throw new StoreError('INVALID_PREFERENCES', 'Application preferences must be an object.');
  }

  const envelope = {
    schemaVersion: storeConfig.persistence.schemaVersion,

    savedAt: getCurrentTimestamp(),

    preferences,
  };

  const serialized = JSON.stringify(envelope);

  if (getByteLength(serialized) > storeConfig.persistence.maximumBytes) {
    throw new StoreError(
      'PREFERENCES_TOO_LARGE',
      'Application preferences exceed the storage limit.',
    );
  }

  return serialized;
}

export function deserializePreferences(rawValue) {
  if (
    typeof rawValue !== 'string' ||
    rawValue.length === 0 ||
    getByteLength(rawValue) > storeConfig.persistence.maximumBytes
  ) {
    return null;
  }

  try {
    const envelope = JSON.parse(rawValue);

    if (
      !isRecord(envelope) ||
      !isRecord(envelope.preferences) ||
      envelope.schemaVersion !== storeConfig.persistence.schemaVersion ||
      envelope.preferences.schemaVersion !== storeConfig.persistence.schemaVersion
    ) {
      return null;
    }

    return envelope.preferences;
  } catch {
    return null;
  }
}

/* =========================================================
   SERVICE REGISTRY

   Services are injected rather than imported directly.
   This prevents circular dependencies with upcoming
   Query, Zustand, recovery and API modules.
========================================================= */

export function createStoreServiceRegistry(initialServices = {}) {
  const services = new Map();

  const allowedNames = new Set(Object.values(STORE_SERVICE_NAMES));

  function register(name, service) {
    if (!allowedNames.has(name) || !service || typeof service !== 'object') {
      throw new StoreError('INVALID_STORE_SERVICE', 'Invalid store service registration.');
    }

    services.set(name, service);

    return () => {
      if (services.get(name) === service) {
        services.delete(name);
      }
    };
  }

  Object.entries(initialServices).forEach(([name, service]) => {
    register(name, service);
  });

  return {
    register,

    get(name) {
      return services.get(name) ?? null;
    },

    has(name) {
      return services.has(name);
    },

    unregister(name) {
      return services.delete(name);
    },

    list() {
      return [...services.keys()];
    },

    clear() {
      services.clear();
    },
  };
}

/* =========================================================
   STORE EVENT EMITTER

   Event subscribers remain outside Redux state.
========================================================= */

function createStoreEventEmitter() {
  const subscribers = new Set();

  return {
    subscribe(listener) {
      if (typeof listener !== 'function') {
        throw new TypeError('Store event listener must be a function.');
      }

      if (subscribers.size >= STORE_LIMITS.MAX_EVENT_SUBSCRIBERS) {
        throw new StoreError('EVENT_SUBSCRIBER_LIMIT', 'Store event subscriber limit reached.');
      }

      subscribers.add(listener);

      return () => {
        subscribers.delete(listener);
      };
    },

    emit(type, details = {}) {
      const event = Object.freeze({
        type,

        timestamp: getCurrentTimestamp(),

        details: Object.freeze({
          ...details,
        }),
      });

      [...subscribers].forEach((listener) => {
        try {
          listener(event);
        } catch {
          // Subscriber failures must not interrupt Redux.
        }
      });
    },

    clear() {
      subscribers.clear();
    },
  };
}

/* =========================================================
   REDUX DEVTOOLS SANITIZATION
========================================================= */

function sanitizeSessionForDevTools(session) {
  if (!session) {
    return session;
  }

  return {
    status: session.status,

    generation: session.generation,

    requestId: '[REDACTED]',

    user: session.user
      ? {
          id: '[REDACTED]',

          displayName: '[REDACTED]',

          role: session.user.role,

          status: session.user.status,
        }
      : null,

    organizationId: session.organizationId ? '[REDACTED]' : null,

    permissions: '[REDACTED]',

    authenticatedAt: session.authenticatedAt,

    expiresAt: session.expiresAt,
  };
}

export function sanitizeDevToolsState(state) {
  if (!state?.app) {
    return state;
  }

  const app = state.app;

  return {
    app: {
      application: app.application,

      initialization: {
        status: app.initialization.status,

        progress: app.initialization.progress,
      },

      preferences: app.preferences,

      navigation: {
        mobileDrawerOpen: app.navigation.mobileDrawerOpen,

        profileMenuOpen: app.navigation.profileMenuOpen,

        globalSearchOpen: app.navigation.globalSearchOpen,
      },

      loading: {
        operationCount: Object.keys(app.loading.operations).length,
      },

      notifications: {
        count: app.notifications.items.length,

        snackbarCount: app.notifications.snackbarQueue.length,
      },

      errors: {
        count: app.errors.history.length,

        hasFatalError: app.errors.fatal !== null,
      },

      network: app.network,

      features: app.features,

      session: sanitizeSessionForDevTools(app.session),

      cad: {
        kernel: {
          status: app.cad.kernel.status,

          version: app.cad.kernel.version,

          progress: app.cad.kernel.progress,

          capabilities: app.cad.kernel.capabilities,
        },

        worker: {
          status: app.cad.worker.status,

          activeJobCount: app.cad.worker.activeJobCount,

          queuedJobCount: app.cad.worker.queuedJobCount,
        },

        webgl: app.cad.webgl,
      },

      dialogs: {
        count: app.dialogs.items.length,
      },
    },
  };
}

export function sanitizeDevToolsAction(action) {
  if (!isAction(action)) {
    return action;
  }

  return {
    type: action.type,

    ...(Object.hasOwn(action, 'payload')
      ? {
          payload: '[REDACTED]',
        }
      : {}),
  };
}

function createDevToolsConfiguration(enabled) {
  if (!enabled) {
    return false;
  }

  return {
    name: storeConfig.devtools.name,

    trace: storeConfig.devtools.trace,

    maxAge: storeConfig.devtools.maxAge,

    actionSanitizer: sanitizeDevToolsAction,

    stateSanitizer: sanitizeDevToolsState,

    features: {
      pause: true,

      lock: false,

      persist: false,

      export: false,

      import: false,

      jump: false,

      skip: false,

      reorder: false,

      dispatch: false,

      test: false,
    },
  };
}

/* =========================================================
   CENTRALIZED ERROR MIDDLEWARE
========================================================= */

export function createErrorMiddleware() {
  return ({ dispatch }) =>
    (next) =>
    (action) => {
      try {
        return next(action);
      } catch (error) {
        if (isAction(action) && action.type !== appActions.reportError.type) {
          try {
            dispatch(
              appActions.reportError(
                createPublicError(
                  STORE_ERROR_CODES.MIDDLEWARE_ERROR,
                  'An application state operation failed.',
                ),
              ),
            );
          } catch {
            // Avoid recursive error dispatch.
          }
        }

        throw error;
      }
    };
}

/* =========================================================
   REDUX MIDDLEWARE CONFIGURATION
========================================================= */

export function createMiddlewareConfiguration() {
  return {
    thunk: true,

    actionCreatorCheck: true,

    immutableCheck: {
      warnAfter: storeConfig.middleware.warningThresholdMs,

      ignoredPaths: [],
    },

    serializableCheck: {
      isSerializable: isPlain,

      warnAfter: storeConfig.middleware.warningThresholdMs,

      ignoredActions: [],

      ignoredActionPaths: [],

      ignoredPaths: [],
    },
  };
}

/* =========================================================
   STORE RUNTIME STATE

   Timers, AbortControllers, service instances and
   asynchronous tasks are deliberately outside Redux.
========================================================= */

function markRuntimeCleanupFailed(runtime) {
  runtime.cleanupFailed = true;
}

function clearRuntimeLogoutPromise(runtime, logoutPromise) {
  if (runtime.logoutPromise === logoutPromise) {
    runtime.logoutPromise = null;
  }
}

function createStoreRuntime() {
  return {
    disposed: false,

    started: false,

    hydratingPreferences: false,

    preferenceTimer: null,

    sessionTimer: null,

    snackbarTimer: null,

    snackbarId: null,

    sessionController: null,

    logoutController: null,

    logoutPromise: null,

    cleanupPromise: Promise.resolve(),

    cleanupPending: false,

    cleanupFailed: false,

    lastActivityAt: 0,

    browserDisposers: [],

    listenerDisposers: [],

    preferenceKey: null,
  };
}

/* =========================================================
   PREFERENCE PERSISTENCE CONTROLLER
========================================================= */

function createPreferenceController({ store, runtime, storage, events, enabled }) {
  function cancelPendingSave() {
    if (runtime.preferenceTimer !== null) {
      clearTimeout(runtime.preferenceTimer);

      runtime.preferenceTimer = null;
    }
  }

  function reportFailure(code, message) {
    if (runtime.disposed) {
      return;
    }

    events.emit(STORE_EVENTS.PREFERENCES_FAILED, { code });

    store.dispatch(appActions.reportError(createPublicError(code, message, 'preferences')));
  }

  function hydrate() {
    if (!enabled || runtime.disposed || runtime.cleanupPending || runtime.cleanupFailed) {
      return false;
    }

    cancelPendingSave();

    const scope = getSessionStorageScope(store.getState());

    runtime.preferenceKey = scope.preferenceKey;

    runtime.hydratingPreferences = true;

    try {
      const rawValue = storage.getItem(scope.preferenceKey);

      if (!rawValue) {
        return false;
      }

      const preferences = deserializePreferences(rawValue);

      if (!preferences) {
        return false;
      }

      store.dispatch(appActions.hydratePreferences(preferences));

      events.emit(STORE_EVENTS.PREFERENCES_HYDRATED);

      return true;
    } catch {
      reportFailure(
        STORE_ERROR_CODES.PREFERENCE_READ_FAILED,
        'Application preferences could not be restored.',
      );

      return false;
    } finally {
      runtime.hydratingPreferences = false;
    }
  }

  function save() {
    cancelPendingSave();

    if (
      !enabled ||
      runtime.disposed ||
      runtime.hydratingPreferences ||
      runtime.cleanupPending ||
      runtime.cleanupFailed
    ) {
      return false;
    }

    try {
      const state = store.getState();

      const scope = getSessionStorageScope(state);

      const preferences = selectPersistablePreferences(state);

      const serialized = serializePreferences(preferences);

      const result = storage.setItem(scope.preferenceKey, serialized);

      if (result === false) {
        return false;
      }

      runtime.preferenceKey = scope.preferenceKey;

      events.emit(STORE_EVENTS.PREFERENCES_SAVED);

      return true;
    } catch {
      reportFailure(
        STORE_ERROR_CODES.PREFERENCE_WRITE_FAILED,
        'Application preferences could not be saved.',
      );

      return false;
    }
  }

  function scheduleSave() {
    cancelPendingSave();

    if (
      !enabled ||
      runtime.disposed ||
      runtime.hydratingPreferences ||
      runtime.cleanupPending ||
      runtime.cleanupFailed
    ) {
      return;
    }

    const originalScope = getSessionStorageScope(store.getState());

    runtime.preferenceTimer = setTimeout(() => {
      runtime.preferenceTimer = null;

      const currentScope = getSessionStorageScope(store.getState());

      if (
        currentScope.generation !== originalScope.generation ||
        currentScope.preferenceKey !== originalScope.preferenceKey
      ) {
        return;
      }

      save();
    }, storeConfig.persistence.debounceMs);
  }

  function remove(scope) {
    cancelPendingSave();

    if (!scope?.preferenceKey) {
      return true;
    }

    try {
      return storage.removeItem(scope.preferenceKey) !== false;
    } catch {
      reportFailure(
        STORE_ERROR_CODES.PREFERENCE_REMOVE_FAILED,
        'Previous application preferences could not be removed.',
      );

      return false;
    }
  }

  return {
    hydrate,

    save,

    scheduleSave,

    cancelPendingSave,

    remove,
  };
}

/* =========================================================
   SERVICE CLEANUP CONTRACTS

   Registered services must provide the following methods:

   authentication:
     getSession({ signal })
     logout({ signal })

   queryCache:
     cancelAll(context)
     clear(context)

   workspace:
     reset(context)

   geometryWorker:
     dispose(context)

   geometryCache:
     clear(context)

   recovery:
     clearUserData(context)

   storage:
     clearUserData(context)

   All asynchronous cleanup methods must respect AbortSignal
   and must not modify a newer session after cancellation.
========================================================= */

async function invokeServiceMethod(registry, serviceName, methodName, context, signal) {
  const service = registry.get(serviceName);

  if (!service) {
    return {
      service: serviceName,

      method: methodName,

      status: 'not-registered',
    };
  }

  if (!isValidServiceMethod(service[methodName])) {
    return {
      service: serviceName,

      method: methodName,

      status: 'unsupported',
    };
  }

  try {
    await runWithTimeout(
      (operationSignal) =>
        service[methodName]({
          ...context,

          signal: operationSignal,
        }),

      { signal },
    );

    return {
      service: serviceName,

      method: methodName,

      status: 'fulfilled',
    };
  } catch {
    return {
      service: serviceName,

      method: methodName,

      status: 'rejected',
    };
  }
}

/* =========================================================
   USER-SCOPED CLEANUP ORCHESTRATION
========================================================= */

async function executeUserCleanup({ registry, scope, preferences, reason, signal }) {
  const context = {
    userId: scope.userId,

    organizationId: scope.organizationId,

    generation: scope.generation,

    reason,
  };

  const results = [];

  results.push(
    await invokeServiceMethod(
      registry,
      STORE_SERVICE_NAMES.QUERY_CACHE,
      'cancelAll',
      context,
      signal,
    ),
  );

  const runtimeCleanup = await Promise.all([
    invokeServiceMethod(registry, STORE_SERVICE_NAMES.GEOMETRY_WORKER, 'dispose', context, signal),

    invokeServiceMethod(registry, STORE_SERVICE_NAMES.WORKSPACE, 'reset', context, signal),
  ]);

  results.push(...runtimeCleanup);

  const cacheCleanup = await Promise.all([
    invokeServiceMethod(registry, STORE_SERVICE_NAMES.QUERY_CACHE, 'clear', context, signal),

    invokeServiceMethod(registry, STORE_SERVICE_NAMES.GEOMETRY_CACHE, 'clear', context, signal),
  ]);

  results.push(...cacheCleanup);

  if (scope.userId && storeConfig.persistence.clearUserDataOnLogout) {
    const storageCleanup = await Promise.all([
      invokeServiceMethod(registry, STORE_SERVICE_NAMES.RECOVERY, 'clearUserData', context, signal),

      invokeServiceMethod(registry, STORE_SERVICE_NAMES.STORAGE, 'clearUserData', context, signal),
    ]);

    results.push(...storageCleanup);

    const removed = preferences.remove(scope);

    results.push({
      service: 'preferences',

      method: 'remove',

      status: removed ? 'fulfilled' : 'rejected',
    });
  }

  return {
    results,

    failed: results.filter(
      (result) => result.status === 'rejected' || result.status === 'unsupported',
    ),
  };
}

/* =========================================================
   SESSION EXPIRATION TIMER
========================================================= */

function createSessionTimerController({ store, runtime, events }) {
  function cancel() {
    if (runtime.sessionTimer !== null) {
      clearTimeout(runtime.sessionTimer);

      runtime.sessionTimer = null;
    }
  }

  function schedule() {
    cancel();

    if (runtime.disposed) {
      return;
    }

    const state = store.getState();

    if (!selectIsAuthenticated(state)) {
      return;
    }

    const expiresAt = selectSessionExpiresAt(state);

    const generation = selectSessionGeneration(state);

    if (!Number.isSafeInteger(expiresAt)) {
      return;
    }

    function checkExpiration() {
      runtime.sessionTimer = null;

      if (runtime.disposed) {
        return;
      }

      const currentState = store.getState();

      if (
        selectSessionGeneration(currentState) !== generation ||
        !selectIsAuthenticated(currentState)
      ) {
        return;
      }

      const remainingMs = expiresAt - getCurrentTimestamp();

      if (remainingMs <= 0) {
        store.dispatch(appActions.expireSession(generation));

        events.emit(STORE_EVENTS.SESSION_EXPIRED, { generation });

        return;
      }

      runtime.sessionTimer = setTimeout(
        checkExpiration,

        Math.min(remainingMs, STORE_LIMITS.MAX_TIMEOUT_MS),
      );
    }

    checkExpiration();
  }

  return {
    cancel,

    schedule,
  };
}

/* =========================================================
   SNACKBAR TIMER CONTROLLER
========================================================= */

function createSnackbarTimerController({ store, runtime }) {
  function cancel() {
    if (runtime.snackbarTimer !== null) {
      clearTimeout(runtime.snackbarTimer);

      runtime.snackbarTimer = null;
    }

    runtime.snackbarId = null;
  }

  function schedule() {
    if (runtime.disposed) {
      return;
    }

    const snackbar = selectActiveSnackbar(store.getState());

    if (snackbar?.id && snackbar.id === runtime.snackbarId) {
      return;
    }

    cancel();

    if (!snackbar || snackbar.persistent) {
      return;
    }

    runtime.snackbarId = snackbar.id;

    runtime.snackbarTimer = setTimeout(() => {
      runtime.snackbarTimer = null;

      runtime.snackbarId = null;

      if (runtime.disposed) {
        return;
      }

      const currentSnackbar = selectActiveSnackbar(store.getState());

      if (currentSnackbar?.id === snackbar.id) {
        store.dispatch(appActions.dismissSnackbar(snackbar.id));
      }
    }, snackbar.durationMs);
  }

  return {
    cancel,

    schedule,
  };
}

/* =========================================================
   BROWSER LIFECYCLE INTEGRATION
========================================================= */

function registerBrowserListeners({ store, runtime, preferences, sessionTimer }) {
  if (!isBrowserEnvironment()) {
    return;
  }

  const disposers = runtime.browserDisposers;

  function addListener(target, eventName, listener, options) {
    target.addEventListener(eventName, listener, options);

    disposers.push(() => {
      target.removeEventListener(eventName, listener, options);
    });
  }

  function synchronizeNetwork() {
    store.dispatch(appActions.setNetworkStatus(navigator.onLine));
  }

  function synchronizeConnection() {
    const connection =
      navigator.connection ?? navigator.mozConnection ?? navigator.webkitConnection;

    if (!connection) {
      return;
    }

    store.dispatch(
      appActions.setConnectionInformation({
        type: connection.type ?? null,

        effectiveType: connection.effectiveType ?? null,

        downlink: connection.downlink ?? null,

        rtt: connection.rtt ?? null,

        saveData: connection.saveData === true,
      }),
    );
  }

  function registerMediaQuery(query, callback) {
    if (typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia(query);

    const listener = (event) => {
      callback(event.matches);
    };

    callback(mediaQuery.matches);

    if (typeof mediaQuery.addEventListener === 'function') {
      addListener(mediaQuery, 'change', listener);
    }
  }

  function recordActivity() {
    const state = store.getState();

    if (!selectIsAuthenticated(state)) {
      return;
    }

    const timestamp = getCurrentTimestamp();

    if (timestamp - runtime.lastActivityAt < STORE_LIMITS.SESSION_ACTIVITY_THROTTLE_MS) {
      return;
    }

    runtime.lastActivityAt = timestamp;

    store.dispatch(appActions.updateSessionActivity(selectSessionGeneration(state)));
  }

  function handleVisibilityChange() {
    if (document.visibilityState === 'hidden') {
      if (runtime.preferenceTimer !== null) {
        preferences.save();
      }

      return;
    }

    sessionTimer.schedule();

    synchronizeNetwork();
  }

  function handleStorageChange(event) {
    if (event.key !== runtime.preferenceKey || event.newValue === null) {
      return;
    }

    preferences.hydrate();
  }

  addListener(window, 'online', synchronizeNetwork);

  addListener(window, 'offline', synchronizeNetwork);

  addListener(window, 'storage', handleStorageChange);

  addListener(document, 'visibilitychange', handleVisibilityChange);

  addListener(window, 'pagehide', () => {
    if (runtime.preferenceTimer !== null) {
      preferences.save();
    }
  });

  addListener(window, 'pointerdown', recordActivity, { passive: true });

  addListener(window, 'keydown', recordActivity);

  const connection = navigator.connection ?? navigator.mozConnection ?? navigator.webkitConnection;

  if (connection && typeof connection.addEventListener === 'function') {
    addListener(connection, 'change', synchronizeConnection);
  }

  registerMediaQuery(
    '(prefers-color-scheme: dark)',

    (matches) => {
      store.dispatch(appActions.setSystemTheme(matches ? 'dark' : 'light'));
    },
  );

  registerMediaQuery(
    '(prefers-reduced-motion: reduce)',

    (matches) => {
      store.dispatch(appActions.setReducedMotion(matches));
    },
  );

  synchronizeNetwork();

  synchronizeConnection();
}

/* =========================================================
   LISTENER MIDDLEWARE REGISTRATION
========================================================= */

function registerApplicationListeners({
  listenerMiddleware,
  store,
  runtime,
  registry,
  events,
  preferences,
  sessionTimer,
  snackbarTimer,
}) {
  const startListening = listenerMiddleware.startListening;

  function register(options) {
    const unsubscribe = startListening(options);

    runtime.listenerDisposers.push(unsubscribe);
  }

  /* -------------------------------------------------------
     Preference persistence
  ------------------------------------------------------- */

  register({
    matcher: isAnyOf(
      appActions.setThemeMode,
      appActions.setAnimationsEnabled,
      appActions.setMeasurementPreferences,
      appActions.setNotificationPreferences,
      appActions.setAccessibilityPreferences,
      appActions.toggleSidebar,
      appActions.setSidebarCollapsed,
      appActions.setSidebarWidth,
      appActions.resetPreferences,
    ),

    effect() {
      preferences.scheduleSave();
    },
  });

  /* -------------------------------------------------------
     Session identity changes and logout cleanup
  ------------------------------------------------------- */

  register({
    predicate(_action, currentState, previousState) {
      const currentSession = selectSession(currentState);

      const previousSession = selectSession(previousState);

      return (
        currentSession.generation !== previousSession.generation ||
        currentSession.user?.id !== previousSession.user?.id ||
        currentSession.organizationId !== previousSession.organizationId
      );
    },

    async effect(action, listenerApi) {
      // getOriginalState must be called synchronously.
      const previousState = listenerApi.getOriginalState();

      const previousScope = getSessionStorageScope(previousState);

      const currentScope = getSessionStorageScope(listenerApi.getState());

      preferences.cancelPendingSave();

      sessionTimer.cancel();

      snackbarTimer.cancel();

      runtime.lastActivityAt = 0;

      runtime.cleanupPending = true;

      runtime.cleanupFailed = false;

      const previousCleanup = runtime.cleanupPromise;

      const cleanupTask = async () => {
        if (runtime.disposed) {
          return;
        }

        const reason = action.type === appActions.logout.type ? 'logout' : 'session-changed';

        if (previousScope.userId || previousScope.generation !== currentScope.generation) {
          events.emit(STORE_EVENTS.LOGOUT_STARTED, { reason });

          const result = await executeUserCleanup({
            registry,

            scope: previousScope,

            preferences,

            reason,

            signal: listenerApi.signal,
          });

          if (result.failed.length > 0) {
            markRuntimeCleanupFailed(runtime);

            events.emit(STORE_EVENTS.CLEANUP_FAILED, {
              failedCount: result.failed.length,
            });

            if (!runtime.disposed) {
              store.dispatch(
                appActions.reportError(
                  createPublicError(
                    STORE_ERROR_CODES.SESSION_CLEANUP_FAILED,
                    'Some previous session data could not be cleared.',
                    'authentication',
                  ),

                  { fatal: true },
                ),
              );
            }
          } else {
            events.emit(STORE_EVENTS.LOGOUT_COMPLETED, { reason });
          }
        }
      };

      const pendingCleanup = previousCleanup.catch(() => undefined).then(cleanupTask);

      runtime.cleanupPromise = pendingCleanup;

      try {
        await pendingCleanup;
      } finally {
        if (runtime.cleanupPromise === pendingCleanup) {
          runtime.cleanupPending = false;
        }
      }

      if (runtime.disposed || runtime.cleanupFailed || runtime.cleanupPending) {
        return;
      }

      const latestScope = getSessionStorageScope(listenerApi.getState());

      if (
        latestScope.generation !== currentScope.generation ||
        latestScope.preferenceKey !== currentScope.preferenceKey
      ) {
        return;
      }

      store.dispatch(appActions.resetPreferences());

      preferences.cancelPendingSave();

      preferences.hydrate();

      sessionTimer.schedule();

      snackbarTimer.schedule();

      events.emit(STORE_EVENTS.SESSION_CHANGED, {
        generation: latestScope.generation,
      });
    },
  });

  /* -------------------------------------------------------
     Session expiration synchronization
  ------------------------------------------------------- */

  register({
    predicate(_action, currentState, previousState) {
      return (
        selectSession(currentState).status !== selectSession(previousState).status ||
        selectSessionExpiresAt(currentState) !== selectSessionExpiresAt(previousState)
      );
    },

    effect() {
      sessionTimer.schedule();
    },
  });

  /* -------------------------------------------------------
     Snackbar queue synchronization
  ------------------------------------------------------- */

  register({
    predicate(_action, currentState, previousState) {
      return selectActiveSnackbar(currentState)?.id !== selectActiveSnackbar(previousState)?.id;
    },

    effect() {
      snackbarTimer.schedule();
    },
  });

  /* -------------------------------------------------------
     Feature flag lifecycle synchronization
  ------------------------------------------------------- */

  register({
    predicate(_action, currentState, previousState) {
      return selectFeatureFlags(currentState) !== selectFeatureFlags(previousState);
    },

    async effect(_action, listenerApi) {
      const previousFlags = selectFeatureFlags(listenerApi.getOriginalState());

      const currentFlags = selectFeatureFlags(listenerApi.getState());

      const scope = getSessionStorageScope(listenerApi.getState());

      if (previousFlags.geometryWorker && !currentFlags.geometryWorker) {
        listenerApi.dispatch(appActions.terminateGeometryWorker());

        const result = await invokeServiceMethod(
          registry,

          STORE_SERVICE_NAMES.GEOMETRY_WORKER,

          'dispose',

          {
            ...scope,

            reason: 'feature-disabled',
          },

          listenerApi.signal,
        );

        if (result.status === 'rejected' && !runtime.disposed) {
          listenerApi.dispatch(
            appActions.reportError(
              createPublicError(
                'WORKER_DISPOSAL_FAILED',
                'The geometry worker could not be disposed.',
                'geometry-worker',
              ),
            ),
          );
        }

        return;
      }

      if (previousFlags.cadKernel && !currentFlags.cadKernel) {
        listenerApi.dispatch(appActions.disposeKernel());
      }
    },
  });

  /* -------------------------------------------------------
     Application initialization events
  ------------------------------------------------------- */

  register({
    predicate(_action, currentState, previousState) {
      return selectInitializationStatus(currentState) !== selectInitializationStatus(previousState);
    },

    effect(_action, listenerApi) {
      const status = selectInitializationStatus(listenerApi.getState());

      if (status === APP_STATUS.READY || status === APP_STATUS.DEGRADED) {
        events.emit(STORE_EVENTS.INITIALIZED, { status });
      }
    },
  });
}

/* =========================================================
   SESSION LIFECYCLE CONTROLLER
========================================================= */

function createSessionController({ store, runtime, registry, sessionTimer, preferences }) {
  function cancelSessionCheck() {
    runtime.sessionController?.abort();

    runtime.sessionController = null;
  }

  async function checkSession() {
    if (runtime.disposed || runtime.logoutPromise) {
      return null;
    }

    await runtime.cleanupPromise.catch(() => undefined);

    if (runtime.disposed || runtime.cleanupFailed || runtime.logoutPromise) {
      return null;
    }

    cancelSessionCheck();

    const authenticationService = registry.get(STORE_SERVICE_NAMES.AUTHENTICATION);

    const generation = selectSessionGeneration(store.getState());

    const startAction = appActions.startSessionCheck(generation);

    store.dispatch(startAction);

    const requestId = startAction.payload.requestId;

    if (!selectFeatureFlags(store.getState()).authentication) {
      store.dispatch(
        appActions.setUnauthenticatedSession({
          requestId,

          generation,
        }),
      );

      return null;
    }

    if (!authenticationService || !isValidServiceMethod(authenticationService.getSession)) {
      store.dispatch(
        appActions.failSessionCheck(
          requestId,

          generation,

          createPublicError(
            STORE_ERROR_CODES.SERVICE_UNAVAILABLE,
            'Authentication service is not available.',
            'authentication',
          ),
        ),
      );

      return null;
    }

    const controller = new AbortController();

    runtime.sessionController = controller;

    try {
      const result = await runWithTimeout(
        (signal) =>
          authenticationService.getSession({
            signal,
          }),

        {
          timeoutMs: STORE_LIMITS.SESSION_REQUEST_TIMEOUT_MS,

          signal: controller.signal,
        },
      );

      assertNotAborted(controller.signal);

      if (runtime.disposed) {
        return null;
      }

      if (!result?.user) {
        store.dispatch(
          appActions.setUnauthenticatedSession({
            requestId,

            generation,
          }),
        );

        return null;
      }

      /*
       * Only approved session metadata is forwarded.
       * Access tokens, refresh tokens and raw responses
       * must not enter Redux actions or Redux state.
       */

      store.dispatch(
        appActions.setAuthenticatedSession({
          requestId,

          generation,

          user: {
            id: result.user.id,

            displayName: result.user.displayName ?? result.user.name,

            role: result.user.role,

            status: result.user.status,
          },

          organizationId: result.organizationId,

          permissions: result.permissions,

          expiresAt: result.expiresAt,
        }),
      );

      await runtime.cleanupPromise.catch(() => undefined);

      if (runtime.disposed || runtime.cleanupFailed || !selectIsAuthenticated(store.getState())) {
        return null;
      }

      sessionTimer.schedule();

      return selectSession(store.getState()).user;
    } catch (error) {
      if (isAbortError(error) || runtime.disposed) {
        return null;
      }

      store.dispatch(
        appActions.failSessionCheck(
          requestId,

          generation,

          createPublicError(
            STORE_ERROR_CODES.SESSION_CHECK_FAILED,
            'Unable to verify the current session.',
            'authentication',
          ),
        ),
      );

      return null;
    } finally {
      if (runtime.sessionController === controller) {
        runtime.sessionController = null;
      }
    }
  }

  async function logout({
    reason = 'manual-logout',

    revokeRemoteSession = true,
  } = {}) {
    if (runtime.disposed) {
      return {
        success: false,

        remoteRevoked: false,

        localCleanupCompleted: false,
      };
    }

    if (runtime.logoutPromise) {
      return runtime.logoutPromise;
    }

    const operation = async () => {
      cancelSessionCheck();

      sessionTimer.cancel();

      preferences.cancelPendingSave();

      const controller = new AbortController();

      runtime.logoutController = controller;

      const authenticationService = registry.get(STORE_SERVICE_NAMES.AUTHENTICATION);

      const authenticationEnabled = selectFeatureFlags(store.getState()).authentication;

      // Local access is revoked immediately.
      store.dispatch(appActions.logout(reason));

      let remoteRevoked = !authenticationEnabled;

      try {
        if (
          authenticationEnabled &&
          revokeRemoteSession &&
          isValidServiceMethod(authenticationService?.logout)
        ) {
          await runWithTimeout(
            (signal) =>
              authenticationService.logout({
                signal,
              }),

            {
              timeoutMs: STORE_LIMITS.SESSION_REQUEST_TIMEOUT_MS,

              signal: controller.signal,
            },
          );

          remoteRevoked = true;
        }
      } catch {
        remoteRevoked = false;
      } finally {
        if (runtime.logoutController === controller) {
          runtime.logoutController = null;
        }
      }

      await runtime.cleanupPromise.catch(() => undefined);

      const localCleanupCompleted = !runtime.cleanupFailed && !runtime.cleanupPending;

      if (!runtime.disposed && !remoteRevoked && authenticationEnabled) {
        store.dispatch(
          appActions.reportError(
            createPublicError(
              STORE_ERROR_CODES.LOGOUT_FAILED,
              'Local access was cleared, but server logout could not be confirmed.',
              'authentication',
            ),
          ),
        );
      }

      return {
        success: localCleanupCompleted && remoteRevoked,

        remoteRevoked,

        localCleanupCompleted,
      };
    };

    const logoutPromise = Promise.resolve().then(operation);

    runtime.logoutPromise = logoutPromise;

    try {
      return await logoutPromise;
    } finally {
      clearRuntimeLogoutPromise(runtime, logoutPromise);
    }
  }

  return {
    checkSession,

    cancelSessionCheck,

    logout,
  };
}

/* =========================================================
   APPLICATION STORE FACTORY

   @param {Object} options
   @param {Object} [options.preloadedState]
   @param {Object} [options.services]
   @param {Object} [options.storageAdapter]
   @param {boolean} [options.enablePersistence]
   @param {boolean} [options.enableBrowserListeners]
   @param {boolean} [options.enableDevTools]
   @param {boolean} [options.autoStart]
========================================================= */

export function createAppStore(options = {}) {
  const {
    preloadedState,

    services = {},

    storageAdapter = createBrowserStorageAdapter(),

    enablePersistence = storeConfig.persistence.enabled,

    enableBrowserListeners = isBrowserEnvironment(),

    enableDevTools = storeConfig.devtools.enabled,

    autoStart = false,
  } = options;

  const runtime = createStoreRuntime();

  const registry = createStoreServiceRegistry(services);

  const events = createStoreEventEmitter();

  let storeReference = null;

  const listenerMiddleware = createListenerMiddleware({
    extra: {
      services: registry,

      events,
    },

    onError(error) {
      if (runtime.disposed || isAbortError(error)) {
        return;
      }

      storeReference?.dispatch(
        appActions.reportError(
          createPublicError(
            STORE_ERROR_CODES.LISTENER_ERROR,
            'An application background operation failed.',
          ),
        ),
      );
    },
  });

  /* -------------------------------------------------------
     Configure Redux Toolkit
  ------------------------------------------------------- */

  const reduxStore = configureStore({
    reducer: {
      [STORE_REDUCER_KEYS.APP]: appReducer,
    },

    preloadedState,

    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware(createMiddlewareConfiguration()).prepend(
        listenerMiddleware.middleware,

        createErrorMiddleware(),
      ),

    devTools: createDevToolsConfiguration(enableDevTools && storeConfig.devtools.enabled),

    duplicateMiddlewareCheck: true,
  });

  storeReference = reduxStore;

  /* -------------------------------------------------------
     Runtime controllers
  ------------------------------------------------------- */

  const preferences = createPreferenceController({
    store: reduxStore,

    runtime,

    storage: storageAdapter,

    events,

    enabled: enablePersistence && storeConfig.persistence.enabled,
  });

  const sessionTimer = createSessionTimerController({
    store: reduxStore,

    runtime,

    events,
  });

  const snackbarTimer = createSnackbarTimerController({
    store: reduxStore,

    runtime,
  });

  const sessionController = createSessionController({
    store: reduxStore,

    runtime,

    registry,

    sessionTimer,

    preferences,
  });

  /* -------------------------------------------------------
     Register centralized listeners
  ------------------------------------------------------- */

  registerApplicationListeners({
    listenerMiddleware,

    store: reduxStore,

    runtime,

    registry,

    events,

    preferences,

    sessionTimer,

    snackbarTimer,
  });

  /* -------------------------------------------------------
     Store lifecycle initialization
  ------------------------------------------------------- */

  function start() {
    if (runtime.disposed) {
      throw new StoreError(STORE_ERROR_CODES.STORE_DISPOSED, 'Cannot start a disposed store.');
    }

    if (runtime.started) {
      return false;
    }

    runtime.started = true;

    preferences.hydrate();

    if (enableBrowserListeners) {
      registerBrowserListeners({
        store: reduxStore,

        runtime,

        preferences,

        sessionTimer,
      });
    }

    sessionTimer.schedule();

    snackbarTimer.schedule();

    return true;
  }

  /* -------------------------------------------------------
     Await session cleanup
  ------------------------------------------------------- */

  async function waitForCleanup() {
    let pendingCleanup;

    do {
      pendingCleanup = runtime.cleanupPromise;

      await pendingCleanup.catch(() => undefined);
    } while (pendingCleanup !== runtime.cleanupPromise);

    return {
      completed: !runtime.cleanupPending,

      failed: runtime.cleanupFailed,
    };
  }

  /* -------------------------------------------------------
     Store lifecycle disposal
  ------------------------------------------------------- */

  async function dispose({ flushPreferences = true } = {}) {
    if (runtime.disposed) {
      return;
    }

    if (flushPreferences && runtime.preferenceTimer !== null) {
      preferences.save();
    }

    runtime.disposed = true;

    runtime.started = false;

    preferences.cancelPendingSave();

    sessionTimer.cancel();

    snackbarTimer.cancel();

    sessionController.cancelSessionCheck();

    runtime.logoutController?.abort();

    runtime.logoutController = null;

    runtime.browserDisposers.forEach((unsubscribe) => {
      try {
        unsubscribe();
      } catch {
        // Continue disposing remaining listeners.
      }
    });

    runtime.browserDisposers = [];

    runtime.listenerDisposers.forEach((unsubscribe) => {
      unsubscribe({
        cancelActive: true,
      });
    });

    runtime.listenerDisposers = [];

    listenerMiddleware.clearListeners();

    await waitForCleanup();

    events.emit(STORE_EVENTS.DISPOSED);

    events.clear();

    registry.clear();
  }

  /* -------------------------------------------------------
     Public store runtime interface
  ------------------------------------------------------- */

  const lifecycle = Object.freeze({
    start,

    dispose,

    isStarted() {
      return runtime.started;
    },

    isDisposed() {
      return runtime.disposed;
    },

    isCleanupPending() {
      return runtime.cleanupPending;
    },

    hasCleanupFailure() {
      return runtime.cleanupFailed;
    },

    waitForCleanup,

    subscribeEvents: events.subscribe,

    registerService: registry.register,

    unregisterService: registry.unregister,

    getService: registry.get,

    getRegisteredServices: registry.list,

    hydratePreferences: preferences.hydrate,

    savePreferences: preferences.save,

    cancelPreferenceSave: preferences.cancelPendingSave,

    checkSession: sessionController.checkSession,

    cancelSessionCheck: sessionController.cancelSessionCheck,

    logout: sessionController.logout,
  });

  const applicationStore = Object.assign(
    reduxStore,

    {
      lifecycle,
    },
  );

  if (autoStart) {
    start();
  }

  return applicationStore;
}

/* =========================================================
   ISOLATED TEST STORE FACTORY
========================================================= */

export function createTestStore(options = {}) {
  const storageAdapter = options.storageAdapter ?? createMemoryStorageAdapter();

  const testStore = createAppStore({
    ...options,

    storageAdapter,

    enableDevTools: false,

    enableBrowserListeners: false,

    enablePersistence: options.enablePersistence ?? false,

    autoStart: options.autoStart ?? false,
  });

  return {
    store: testStore,

    storage: storageAdapter,

    dispose: () =>
      testStore.lifecycle.dispose({
        flushPreferences: false,
      }),
  };
}

/* =========================================================
   CENTRALIZED APPLICATION STORE

   Browser listeners and persistence are started explicitly
   by AppProviders or the application bootstrap.
========================================================= */

export const store = createAppStore({
  autoStart: false,
});

/* =========================================================
   JSDOC TYPE DEFINITIONS
========================================================= */

/**
 * @typedef {ReturnType<typeof store.getState>} RootState
 */

/**
 * @typedef {typeof store.dispatch} AppDispatch
 */

/**
 * @typedef {typeof store} AppStore
 */

/**
 * @typedef {ReturnType<typeof createAppStore>} StoreInstance
 */

/**
 * @typedef {ReturnType<typeof selectAppState>} ApplicationState
 */

/* =========================================================
   TYPED REACT REDUX HOOKS
========================================================= */

/**
 * @type {() => AppDispatch}
 */
export const useAppDispatch = useDispatch.withTypes();

/**
 * @type {import('react-redux').TypedUseSelectorHook<RootState>}
 */
export const useAppSelector = useSelector.withTypes();

/**
 * @type {() => AppStore}
 */
export const useAppStore = useStore.withTypes();

/* =========================================================
   STORE LIFECYCLE EXPORTS
========================================================= */

export function initializeStore() {
  return store.lifecycle.start();
}

export function disposeStore(options) {
  return store.lifecycle.dispose(options);
}

export function registerStoreService(name, service) {
  return store.lifecycle.registerService(name, service);
}

export function unregisterStoreService(name) {
  return store.lifecycle.unregisterService(name);
}

export function getStoreService(name) {
  return store.lifecycle.getService(name);
}

export function getRegisteredStoreServices() {
  return store.lifecycle.getRegisteredServices();
}

export function subscribeStoreEvents(listener) {
  return store.lifecycle.subscribeEvents(listener);
}

export function hydrateStorePreferences() {
  return store.lifecycle.hydratePreferences();
}

export function saveStorePreferences() {
  return store.lifecycle.savePreferences();
}

export function checkApplicationSession() {
  return store.lifecycle.checkSession();
}

export function cancelApplicationSessionCheck() {
  return store.lifecycle.cancelSessionCheck();
}

export function logoutApplication(options) {
  return store.lifecycle.logout(options);
}

export function waitForSessionCleanup() {
  return store.lifecycle.waitForCleanup();
}

/* =========================================================
   NON-REACT STORE UTILITIES
========================================================= */

/**
 * @returns {RootState}
 */
export function getRootState() {
  return store.getState();
}

/**
 * @returns {ApplicationState}
 */
export function getApplicationState() {
  return selectAppState(store.getState());
}

/**
 * @param {Parameters<AppDispatch>[0]} action
 */
export function dispatchAppAction(action) {
  return store.dispatch(action);
}

/**
 * @template T
 * @param {(state: RootState) => T} selector
 * @returns {T}
 */
export function selectFromStore(selector) {
  if (typeof selector !== 'function') {
    throw new TypeError('A valid Redux selector is required.');
  }

  return selector(store.getState());
}

/* =========================================================
   SELECTOR SUBSCRIPTION UTILITY
========================================================= */

/**
 * @template T
 * @param {(state: RootState) => T} selector
 * @param {(current: T, previous: T) => void} listener
 * @param {Object} [options]
 * @param {(first: T, second: T) => boolean} [options.equalityFn]
 * @param {boolean} [options.fireImmediately]
 * @returns {() => void}
 */
export function subscribeToSelector(selector, listener, options = {}) {
  if (typeof selector !== 'function' || typeof listener !== 'function') {
    throw new TypeError('Selector and listener must be functions.');
  }

  const {
    equalityFn = Object.is,

    fireImmediately = false,
  } = options;

  let previousValue = selector(store.getState());

  if (fireImmediately) {
    listener(previousValue, previousValue);
  }

  return store.subscribe(() => {
    const currentValue = selector(store.getState());

    if (equalityFn(currentValue, previousValue)) {
      return;
    }

    const oldValue = previousValue;

    previousValue = currentValue;

    listener(currentValue, oldValue);
  });
}

/* =========================================================
   CENTRALIZED APPLICATION HOOKS
========================================================= */

export function useApplicationState() {
  return useAppSelector(selectAppState);
}

export function useApplicationReady() {
  return useAppSelector(selectIsAppReady);
}

export function useApplicationTheme() {
  return useAppSelector(selectThemeMode);
}

export function useResolvedApplicationTheme() {
  return useAppSelector(selectResolvedThemeMode);
}

export function useApplicationSession() {
  return useAppSelector(selectSession);
}

export function useApplicationAuthenticated() {
  return useAppSelector(selectIsAuthenticated);
}

export function useApplicationLoading() {
  return useAppSelector(selectIsGlobalLoading);
}

export function useApplicationSnackbar() {
  return useAppSelector(selectActiveSnackbar);
}

export function useApplicationDialog() {
  return useAppSelector(selectActiveDialog);
}

export function useApplicationFeatures() {
  return useAppSelector(selectFeatureFlags);
}

export function useApplicationHealth() {
  return useAppSelector(selectApplicationHealth);
}

/* =========================================================
   APPLICATION STORE DIAGNOSTICS
========================================================= */

export function getStoreDiagnostics() {
  const state = store.getState();

  return {
    storeName: STORE_NAME,

    storeVersion: STORE_VERSION,

    started: store.lifecycle.isStarted(),

    disposed: store.lifecycle.isDisposed(),

    cleanupPending: store.lifecycle.isCleanupPending(),

    cleanupFailed: store.lifecycle.hasCleanupFailure(),

    registeredServices: getRegisteredStoreServices(),

    initializationStatus: selectInitializationStatus(state),

    sessionStatus: selectSession(state).status,

    devtoolsEnabled: storeConfig.devtools.enabled,

    persistenceEnabled: storeConfig.persistence.enabled,

    applicationHealth: selectApplicationHealth(state),
  };
}

/* =========================================================
   APPLICATION ACTIONS AND SELECTORS
========================================================= */

export { appActions, appSelectors };

/* =========================================================
   DEFAULT STORE EXPORT
========================================================= */

export default store;

/* =========================================================
   INTEGRATION AND VERIFICATION NOTES

   1. Redux contains application metadata only. CAD objects,
      feature graphs, mesh buffers, transformations, selection
      and undo/redo history remain in Zustand.

   2. The store is not automatically initialized on import.
      AppProviders must call initializeStore().

   3. Preference persistence uses a temporary synchronous
      storage adapter. Step 1.4.6 will supply the centralized
      storage implementation.

   4. The selected preference debounce is 300 milliseconds.
      Session activity is throttled to 30 seconds.

   5. Authentication, Query, workspace, recovery, storage
      and geometry services require registration when their
      corresponding modules are implemented.

   6. Unregistered services are skipped during foundation
      development. This is not proof that external data
      has been cleared. Production authentication must
      require all applicable cleanup services.

   7. Use logoutApplication() for complete logout orchestration.
      Dispatching appActions.logout() alone does not revoke
      the remote server session.

   8. Service implementations must honor cancellation and
      session-generation boundaries. A timeout cannot forcibly
      stop an asynchronous service that ignores AbortSignal.

   9. Authentication tokens, passwords, native CAD handles,
      functions and class instances must never be persisted
      in Redux state.

   10. DevTools sanitization reduces diagnostic exposure but
       does not establish a security boundary.

   11. Cross-tab preference synchronization is implemented.
       Cross-tab authentication revocation requires backend
       and authentication-service integration.

   12. Preloaded state is intended for trusted test fixtures.
       Do not hydrate the complete Redux store from localStorage.

   13. Existing source files have not been modified. Repository
       export compatibility, ESLint and runtime verification
       remain pending execution of the commands below.
========================================================= */

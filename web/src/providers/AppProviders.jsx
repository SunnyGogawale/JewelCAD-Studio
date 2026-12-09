/* eslint-disable react-refresh/only-export-components -- This module intentionally exports the provider API, runtime utilities, and React components. */

import {
  Component,
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';

import { Provider as ReduxProvider } from 'react-redux';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { Alert, Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';

import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';

import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';

import appConfig from '../config/appConfig.js';

import * as storeModule from '../store/index.js';

import * as appSlice from '../store/slices/appSlice.js';

import * as queryModule from '../config/queryClient.js';

import * as apiModule from '../services/api/apiClient.js';

import * as storageModule from '../services/storage/localStorageService.js';

import * as recoveryModule from '../services/recovery/recoveryStore.js';

import useWorkspaceStore from '../workspaceStore/useWorkspaceStore.js';

import JewelCadThemeProvider from '../contexts/ThemeContext.jsx';

/* =========================================================
   JEWELCAD STUDIO
   CENTRALIZED APPLICATION PROVIDERS
========================================================= */

export const APP_PROVIDER_VERSION = '1.0.0';

export const APP_PROVIDER_NAME = 'JewelCAD Studio Application Providers';

/* =========================================================
   APPLICATION INITIALIZATION STATUS
========================================================= */

export const APP_INITIALIZATION_STATUS = Object.freeze({
  IDLE: 'idle',
  INITIALIZING: 'initializing',
  READY: 'ready',
  FAILED: 'failed',
  DISPOSING: 'disposing',
  DISPOSED: 'disposed',
});

/* =========================================================
   APPLICATION LIFECYCLE EVENTS
========================================================= */

export const APP_LIFECYCLE_EVENTS = Object.freeze({
  INITIALIZATION_STARTED: 'initialization-started',
  INITIALIZATION_COMPLETED: 'initialization-completed',
  INITIALIZATION_FAILED: 'initialization-failed',

  SERVICE_REGISTERED: 'service-registered',
  SERVICE_UNREGISTERED: 'service-unregistered',

  SESSION_CHANGED: 'session-changed',
  SESSION_CLEANUP_STARTED: 'session-cleanup-started',
  SESSION_CLEANUP_COMPLETED: 'session-cleanup-completed',

  NETWORK_CHANGED: 'network-changed',
  VISIBILITY_CHANGED: 'visibility-changed',

  DISPOSAL_STARTED: 'disposal-started',
  DISPOSAL_COMPLETED: 'disposal-completed',

  ERROR: 'error',
});

/* =========================================================
   APPLICATION PROVIDER ERROR CODES
========================================================= */

export const APP_PROVIDER_ERROR_CODES = Object.freeze({
  INVALID_STORE: 'INVALID_STORE',
  INVALID_QUERY_CLIENT: 'INVALID_QUERY_CLIENT',
  INVALID_SERVICE: 'INVALID_SERVICE',
  SERVICE_CONFLICT: 'SERVICE_CONFLICT',
  SERVICE_REGISTRATION_FAILED: 'SERVICE_REGISTRATION_FAILED',
  MISSING_SERVICE_CONTRACT: 'MISSING_SERVICE_CONTRACT',
  INITIALIZATION_FAILED: 'INITIALIZATION_FAILED',
  INITIALIZATION_CANCELLED: 'INITIALIZATION_CANCELLED',
  SESSION_SYNCHRONIZATION_FAILED: 'SESSION_SYNCHRONIZATION_FAILED',
  DISPOSAL_FAILED: 'DISPOSAL_FAILED',
  RUNTIME_CONFLICT: 'RUNTIME_CONFLICT',
  RENDER_FAILED: 'RENDER_FAILED',
});

/* =========================================================
   APPLICATION SERVICE NAMES
========================================================= */

const existingServiceNames = storeModule.STORE_SERVICE_NAMES ?? {};

export const APP_SERVICE_NAMES = Object.freeze({
  AUTHENTICATION: existingServiceNames.AUTHENTICATION ?? 'authentication',

  QUERY_CACHE: existingServiceNames.QUERY_CACHE ?? 'queryCache',

  WORKSPACE: existingServiceNames.WORKSPACE ?? 'workspace',

  RECOVERY: existingServiceNames.RECOVERY ?? 'recovery',

  STORAGE: existingServiceNames.STORAGE ?? existingServiceNames.LOCAL_STORAGE ?? 'storage',

  GEOMETRY_CACHE: existingServiceNames.GEOMETRY_CACHE ?? 'geometryCache',

  GEOMETRY_WORKER: existingServiceNames.GEOMETRY_WORKER ?? 'geometryWorker',
});

/* =========================================================
   APPLICATION PROVIDER CONFIGURATION
========================================================= */

export const APP_PROVIDER_CONFIG = Object.freeze({
  version: APP_PROVIDER_VERSION,

  applicationName: appConfig.app.name,

  authenticationEnabled: appConfig.features.authentication === true,

  backendApiEnabled: appConfig.features.backendApi === true,

  localPreferencesEnabled: appConfig.features.localPreferences === true,

  localRecoveryEnabled: appConfig.features.localRecovery === true,

  autosaveEnabled: appConfig.features.autosave === true,

  reactQueryDevtoolsEnabled: appConfig.query.devtools.enabled === true,

  development: appConfig.app.runtime.isDevelopment === true,

  production: appConfig.app.runtime.isProduction === true,

  crossTabSynchronizationEnabled: true,

  synchronizeNetworkStatus: true,

  synchronizeVisibility: true,

  initializeSessionOnStartup: appConfig.features.authentication === true,

  clearQueryCacheOnLogout: appConfig.query.clearOnLogout !== false,

  clearRecoveryOnLogout: appConfig.recovery.clearOnLogout !== false,

  clearStorageOnLogout: appConfig.storage.policy.clearUserDataOnLogout !== false,

  strictServiceValidation: true,

  /*
   * Deferred disposal prevents the development-only
   * StrictMode effect cleanup/setup cycle from destroying
   * the shared runtime between consecutive mounts.
   */

  disposalDelayMs: 0,
});

/* =========================================================
   APPLICATION PROVIDER ERROR
========================================================= */

export class AppProviderError extends Error {
  constructor(code, message, options = {}) {
    super(message, {
      cause: options.cause,
    });

    this.name = 'AppProviderError';

    this.code = code;

    this.serviceName = options.serviceName ?? null;

    this.recoverable = options.recoverable !== false;
  }
}

/* =========================================================
   SAFE ERROR NORMALIZATION

   Never expose request headers, authentication tokens,
   geometry payloads or complete production stack traces.
========================================================= */

export function normalizeProviderError(
  error,
  fallbackCode = APP_PROVIDER_ERROR_CODES.INITIALIZATION_FAILED,
) {
  if (error instanceof AppProviderError) {
    return error;
  }

  return new AppProviderError(fallbackCode, 'An application lifecycle operation failed.', {
    cause: error,
  });
}

export function getPublicProviderError(error) {
  const normalized = normalizeProviderError(error);

  return Object.freeze({
    code: normalized.code,

    message: normalized.message,

    recoverable: normalized.recoverable,

    serviceName: normalized.serviceName,
  });
}

/* =========================================================
   GENERAL VALIDATION HELPERS
========================================================= */

function isFunction(value) {
  return typeof value === 'function';
}

function isObject(value) {
  return value !== null && typeof value === 'object';
}

export function isValidReduxStore(store) {
  return (
    isObject(store) &&
    isFunction(store.getState) &&
    isFunction(store.dispatch) &&
    isFunction(store.subscribe)
  );
}

export function isValidQueryClient(client) {
  return (
    isObject(client) &&
    isFunction(client.getQueryCache) &&
    isFunction(client.getMutationCache) &&
    isFunction(client.cancelQueries) &&
    isFunction(client.clear)
  );
}

function requireFunction(value, contractName) {
  if (!isFunction(value)) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.MISSING_SERVICE_CONTRACT,
      `Required application contract is missing: ${contractName}.`,
    );
  }

  return value;
}

function requireServiceMethod(service, methodName, serviceName) {
  if (!isFunction(service?.[methodName])) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.MISSING_SERVICE_CONTRACT,
      `Service "${serviceName}" must implement "${methodName}".`,
      {
        serviceName,
      },
    );
  }

  return service[methodName].bind(service);
}

/* =========================================================
   BROWSER ENVIRONMENT ADAPTER
========================================================= */

export function createBrowserEnvironment({
  browserWindow = typeof window !== 'undefined' ? window : null,

  browserDocument = typeof document !== 'undefined' ? document : null,

  browserNavigator = typeof navigator !== 'undefined' ? navigator : null,
} = {}) {
  return Object.freeze({
    window: browserWindow,

    document: browserDocument,

    navigator: browserNavigator,

    available: Boolean(browserWindow && browserDocument),

    getOnlineStatus() {
      return browserNavigator?.onLine !== false;
    },

    getVisibilityState() {
      return browserDocument?.visibilityState ?? 'visible';
    },

    getTimestamp() {
      return Date.now();
    },
  });
}

/* =========================================================
   APPLICATION EVENT BUS
========================================================= */

export function createApplicationEventBus() {
  const listeners = new Set();

  const subscribe = (listener) => {
    if (!isFunction(listener)) {
      throw new TypeError('Application event listener must be a function.');
    }

    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  };

  const emit = (type, payload = {}) => {
    const event = Object.freeze({
      type,

      timestamp: Date.now(),

      payload: Object.freeze({
        ...payload,
      }),
    });

    for (const listener of [...listeners]) {
      try {
        listener(event);
      } catch {
        /*
         * Observer failures must not interrupt
         * initialization or session cleanup.
         */
      }
    }

    return event;
  };

  return Object.freeze({
    subscribe,

    emit,

    clear() {
      listeners.clear();
    },

    getListenerCount() {
      return listeners.size;
    },
  });
}

/* =========================================================
   APPLICATION SNAPSHOT
========================================================= */

export function createInitialApplicationSnapshot(browser = createBrowserEnvironment()) {
  return Object.freeze({
    status: APP_INITIALIZATION_STATUS.IDLE,

    initialized: false,

    initializing: false,

    ready: false,

    error: null,

    initializationStep: null,

    progress: 0,

    online: browser.getOnlineStatus(),

    visibility: browser.getVisibilityState(),

    sessionSynchronizing: false,

    session: null,

    initializedAt: null,

    updatedAt: Date.now(),
  });
}

/* =========================================================
   EXTERNAL RUNTIME SNAPSHOT STORE
========================================================= */

export function createApplicationSnapshotStore(initialSnapshot) {
  let snapshot = initialSnapshot;

  const listeners = new Set();

  const getSnapshot = () => snapshot;

  const subscribe = (listener) => {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  };

  const update = (patch) => {
    const changed = Object.entries(patch).some(([key, value]) => !Object.is(snapshot[key], value));

    if (!changed) {
      return snapshot;
    }

    snapshot = Object.freeze({
      ...snapshot,
      ...patch,

      updatedAt: Date.now(),
    });

    for (const listener of [...listeners]) {
      listener();
    }

    return snapshot;
  };

  return Object.freeze({
    getSnapshot,

    subscribe,

    update,
  });
}

/* =========================================================
   SESSION IDENTITY

   No access token, refresh token, password or private
   user information is included in runtime snapshots.
========================================================= */

export function selectApplicationSession(state) {
  const authenticated = appSlice.selectIsAuthenticated(state);

  const userId = appSlice.selectCurrentUserId(state);

  const organizationId = appSlice.selectCurrentOrganizationId(state);

  const generation = appSlice.selectSessionGeneration(state);

  return Object.freeze({
    authenticated: authenticated === true && typeof userId === 'string' && userId.length > 0,

    userId: authenticated ? (userId ?? null) : null,

    organizationId: authenticated ? (organizationId ?? null) : null,

    generation: Number.isSafeInteger(generation) ? generation : 0,
  });
}

export function isSameApplicationSession(first, second) {
  return (
    first?.authenticated === second?.authenticated &&
    first?.userId === second?.userId &&
    first?.organizationId === second?.organizationId &&
    first?.generation === second?.generation
  );
}

export function createSessionIdentityKey(session) {
  return JSON.stringify([
    session?.authenticated === true,
    session?.userId ?? null,
    session?.organizationId ?? null,
    session?.generation ?? 0,
  ]);
}

/* =========================================================
   QUERY CLIENT RESOLUTION
========================================================= */

export function resolveApplicationQueryClient(providedClient) {
  const client = providedClient ?? queryModule.queryClient ?? queryModule.default;

  if (!isValidQueryClient(client)) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.INVALID_QUERY_CLIENT,
      'A valid centralized QueryClient is required.',
    );
  }

  return client;
}

/* =========================================================
   QUERY CACHE SERVICE

   The Redux session lifecycle owns cancellation and
   cache clearing. QueryClientProvider owns mount/unmount.
========================================================= */

export function createQueryCacheService(queryClient) {
  if (!isValidQueryClient(queryClient)) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.INVALID_QUERY_CLIENT,
      'Cannot create a query cache service.',
    );
  }

  return Object.freeze({
    async cancelAll() {
      await queryClient.cancelQueries();
    },

    clear() {
      queryClient.clear();
    },

    invalidateAll() {
      return queryClient.invalidateQueries();
    },

    removeInactive() {
      queryClient.removeQueries({
        type: 'inactive',
      });
    },

    getDiagnostics() {
      return {
        queryCount: queryClient.getQueryCache().getAll().length,

        mutationCount: queryClient.getMutationCache().getAll().length,

        fetchingCount: queryClient.isFetching(),

        mutatingCount: queryClient.isMutating(),
      };
    },
  });
}

/* =========================================================
   LOCAL STORAGE SERVICE ADAPTER
========================================================= */

export function resolveStorageService({
  service,
  factory = storageModule.createStorageStoreService,
} = {}) {
  if (service) {
    return service;
  }

  const createService = requireFunction(factory, 'createStorageStoreService');

  const storage = storageModule.localStorageService ?? storageModule.default;

  if (!storage) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.INVALID_SERVICE,
      'Centralized local storage service is unavailable.',
      {
        serviceName: APP_SERVICE_NAMES.STORAGE,
      },
    );
  }

  return createService({
    service: storage,
  });
}

/* =========================================================
   RECOVERY SERVICE ADAPTER

   Recovery adapter export names are resolved explicitly.
   An incompatible adapter must fail initialization rather
   than silently disable recovery or logout cleanup.
========================================================= */

export function resolveRecoveryService({ service, factory } = {}) {
  if (service) {
    return service;
  }

  const createService =
    factory ??
    recoveryModule.createRecoveryStoreService ??
    recoveryModule.createRecoveryServiceAdapter;

  const recovery =
    recoveryModule.recoveryStore ?? recoveryModule.recoveryService ?? recoveryModule.default;

  if (!recovery) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.INVALID_SERVICE,
      'Centralized recovery store is unavailable.',
      {
        serviceName: APP_SERVICE_NAMES.RECOVERY,
      },
    );
  }

  if (isFunction(createService)) {
    return createService({
      service: recovery,

      recoveryStore: recovery,
    });
  }

  /*
   * A direct service is accepted only when its required
   * lifecycle methods are validated before registration.
   */

  return recovery;
}

/* =========================================================
   WORKSPACE SERVICE ADAPTER
========================================================= */

export function createWorkspaceService({ workspaceStore = useWorkspaceStore } = {}) {
  if (!isFunction(workspaceStore?.getState) || !isFunction(workspaceStore?.subscribe)) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.INVALID_SERVICE,
      'A valid Zustand workspace store is required.',
      {
        serviceName: APP_SERVICE_NAMES.WORKSPACE,
      },
    );
  }

  const resolveResetAction = () => {
    const state = workspaceStore.getState();

    const actions = state.actions ?? state;

    const reset = actions.resetWorkspace ?? actions.resetWorkspaceState ?? actions.reset;

    return requireFunction(reset, 'workspace reset action');
  };

  /*
   * Validate the reset contract during initialization.
   * Never replace the entire Zustand state with an empty
   * object because doing so could remove its actions.
   */

  resolveResetAction();

  return Object.freeze({
    reset(context = {}) {
      if (context.signal?.aborted) {
        return;
      }

      return resolveResetAction()();
    },

    getState() {
      return workspaceStore.getState();
    },

    subscribe(listener) {
      return workspaceStore.subscribe(listener);
    },

    getDiagnostics() {
      const state = workspaceStore.getState();

      return {
        available: true,

        activeProjectId: state.projectId ?? state.project?.id ?? null,

        dirty: state.isDirty === true || state.history?.isDirty === true,
      };
    },
  });
}

/* =========================================================
   AUTHENTICATION SERVICE RESOLUTION

   Authentication remains disabled during the foundation
   phase unless explicitly enabled in appConfig.js.

   No undocumented authentication endpoints are created.
========================================================= */

export function resolveAuthenticationService({
  service,
  enabled = APP_PROVIDER_CONFIG.authenticationEnabled,
} = {}) {
  if (!enabled) {
    return null;
  }

  const authentication = service ?? apiModule.authenticationService ?? apiModule.authService;

  if (!authentication) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.MISSING_SERVICE_CONTRACT,
      'Authentication is enabled but no authentication service is registered.',
      {
        serviceName: APP_SERVICE_NAMES.AUTHENTICATION,
      },
    );
  }

  requireServiceMethod(authentication, 'getSession', APP_SERVICE_NAMES.AUTHENTICATION);

  requireServiceMethod(authentication, 'logout', APP_SERVICE_NAMES.AUTHENTICATION);

  return authentication;
}

/* =========================================================
   API CLIENT RESOLUTION
========================================================= */

export function resolveApplicationApiClient(providedClient) {
  return providedClient ?? apiModule.apiClient ?? apiModule.default ?? null;
}

/* =========================================================
   SERVICE CONTRACT VALIDATION
========================================================= */

export function validateApplicationServices(services) {
  for (const [name, service] of Object.entries(services)) {
    if (!service) {
      continue;
    }

    if (!isObject(service) && !isFunction(service)) {
      throw new AppProviderError(
        APP_PROVIDER_ERROR_CODES.INVALID_SERVICE,
        `Invalid application service: ${name}.`,
        {
          serviceName: name,
        },
      );
    }
  }

  const queryCache = services[APP_SERVICE_NAMES.QUERY_CACHE];

  if (queryCache) {
    requireServiceMethod(queryCache, 'cancelAll', APP_SERVICE_NAMES.QUERY_CACHE);

    requireServiceMethod(queryCache, 'clear', APP_SERVICE_NAMES.QUERY_CACHE);
  }

  const workspace = services[APP_SERVICE_NAMES.WORKSPACE];

  if (workspace) {
    requireServiceMethod(workspace, 'reset', APP_SERVICE_NAMES.WORKSPACE);
  }

  const storage = services[APP_SERVICE_NAMES.STORAGE];

  if (storage) {
    requireServiceMethod(storage, 'initialize', APP_SERVICE_NAMES.STORAGE);

    requireServiceMethod(storage, 'clearUserData', APP_SERVICE_NAMES.STORAGE);
  }

  const recovery = services[APP_SERVICE_NAMES.RECOVERY];

  if (recovery) {
    requireServiceMethod(recovery, 'clearUserData', APP_SERVICE_NAMES.RECOVERY);
  }

  return true;
}

/* =========================================================
   APPLICATION SERVICE COLLECTION
========================================================= */

export function createApplicationServices({
  queryClient,

  workspaceStore = useWorkspaceStore,

  overrides = {},

  config = APP_PROVIDER_CONFIG,
} = {}) {
  const services = {
    [APP_SERVICE_NAMES.QUERY_CACHE]:
      overrides[APP_SERVICE_NAMES.QUERY_CACHE] ?? createQueryCacheService(queryClient),

    [APP_SERVICE_NAMES.WORKSPACE]:
      overrides[APP_SERVICE_NAMES.WORKSPACE] ??
      createWorkspaceService({
        workspaceStore,
      }),
  };

  if (config.localPreferencesEnabled) {
    services[APP_SERVICE_NAMES.STORAGE] = resolveStorageService({
      service: overrides[APP_SERVICE_NAMES.STORAGE],
    });
  }

  if (config.localRecoveryEnabled) {
    services[APP_SERVICE_NAMES.RECOVERY] = resolveRecoveryService({
      service: overrides[APP_SERVICE_NAMES.RECOVERY],
    });
  }

  if (config.authenticationEnabled) {
    services[APP_SERVICE_NAMES.AUTHENTICATION] = resolveAuthenticationService({
      service: overrides[APP_SERVICE_NAMES.AUTHENTICATION],

      enabled: true,
    });
  }

  if (overrides[APP_SERVICE_NAMES.GEOMETRY_CACHE]) {
    services[APP_SERVICE_NAMES.GEOMETRY_CACHE] = overrides[APP_SERVICE_NAMES.GEOMETRY_CACHE];
  }

  if (overrides[APP_SERVICE_NAMES.GEOMETRY_WORKER]) {
    services[APP_SERVICE_NAMES.GEOMETRY_WORKER] = overrides[APP_SERVICE_NAMES.GEOMETRY_WORKER];
  }

  validateApplicationServices(services);

  return Object.freeze(services);
}

/* =========================================================
   REDUX STORE LIFECYCLE ADAPTER

   Store/index.js owns:
   - Preference hydration and persistence.
   - Cross-tab preference synchronization.
   - Browser network listeners.
   - Session checking and logout.
   - User-scoped service cleanup.

   AppProviders does not duplicate these responsibilities.
========================================================= */

export function createDefaultStoreLifecycle() {
  return Object.freeze({
    initialize: requireFunction(storeModule.initializeStore, 'initializeStore'),

    dispose: requireFunction(storeModule.disposeStore, 'disposeStore'),

    registerService: requireFunction(storeModule.registerStoreService, 'registerStoreService'),

    unregisterService: requireFunction(
      storeModule.unregisterStoreService,
      'unregisterStoreService',
    ),

    getService: requireFunction(storeModule.getStoreService, 'getStoreService'),

    checkSession: storeModule.checkApplicationSession,

    logout: storeModule.logoutApplication,

    waitForSessionCleanup: storeModule.waitForSessionCleanup,

    /*
     * These ownership flags prevent a second provider-level
     * hydration, session request or persistence listener.
     *
     * Confirm initializeStore performs the expected startup
     * work when integrating the local repository.
     */

    ownsPreferenceHydration: true,

    ownsPreferencePersistence: true,

    ownsCrossTabSynchronization: true,

    ownsNetworkSynchronization: true,

    ownsSessionInitialization: true,

    ownsSessionCleanup: true,
  });
}

/* =========================================================
   SERVICE REGISTRATION MANAGER
========================================================= */

export function createServiceRegistrationManager({ lifecycle, eventBus }) {
  const ownedRegistrations = new Map();

  const register = (name, service) => {
    if (!service) {
      return false;
    }

    const existing = lifecycle.getService(name);

    if (existing === service) {
      return false;
    }

    if (existing) {
      throw new AppProviderError(
        APP_PROVIDER_ERROR_CODES.SERVICE_CONFLICT,
        `Service "${name}" is already registered.`,
        {
          serviceName: name,
        },
      );
    }

    try {
      lifecycle.registerService(name, service);

      const registered = lifecycle.getService(name);

      if (registered !== service) {
        throw new Error('Service registration could not be verified.');
      }

      ownedRegistrations.set(name, service);

      eventBus.emit(APP_LIFECYCLE_EVENTS.SERVICE_REGISTERED, {
        name,
      });

      return true;
    } catch (error) {
      throw new AppProviderError(
        APP_PROVIDER_ERROR_CODES.SERVICE_REGISTRATION_FAILED,
        `Unable to register service "${name}".`,
        {
          cause: error,

          serviceName: name,
        },
      );
    }
  };

  const registerAll = (services) => {
    for (const [name, service] of Object.entries(services)) {
      register(name, service);
    }
  };

  const unregisterAll = () => {
    const registrations = [...ownedRegistrations.entries()].reverse();

    const errors = [];

    for (const [name, service] of registrations) {
      try {
        if (lifecycle.getService(name) === service) {
          lifecycle.unregisterService(name);

          eventBus.emit(APP_LIFECYCLE_EVENTS.SERVICE_UNREGISTERED, {
            name,
          });
        }

        ownedRegistrations.delete(name);
      } catch (error) {
        errors.push(error);
      }
    }

    if (errors.length > 0) {
      throw new AggregateError(errors, 'Application service unregistration failed.');
    }
  };

  return Object.freeze({
    register,

    registerAll,

    unregisterAll,

    getRegisteredNames() {
      return [...ownedRegistrations.keys()];
    },
  });
}

/* =========================================================
   DISPOSABLE RESOURCE COLLECTION
========================================================= */

export function createDisposableCollection() {
  const disposables = new Set();

  const add = (dispose) => {
    if (!isFunction(dispose)) {
      throw new TypeError('A disposable must be a function.');
    }

    disposables.add(dispose);

    return () => {
      disposables.delete(dispose);
    };
  };

  const disposeAll = async () => {
    const pending = [...disposables].reverse();

    disposables.clear();

    const errors = [];

    for (const dispose of pending) {
      try {
        await dispose();
      } catch (error) {
        errors.push(error);
      }
    }

    if (errors.length > 0) {
      throw new AggregateError(errors, 'One or more application resources failed to dispose.');
    }
  };

  return Object.freeze({
    add,

    disposeAll,

    get size() {
      return disposables.size;
    },
  });
}

/* =========================================================
   BROWSER LIFECYCLE OBSERVER

   These listeners maintain provider diagnostics only.

   Redux and TanStack Query retain ownership of their
   respective network and focus synchronization.
========================================================= */

export function createBrowserLifecycleObserver({ browser, snapshotStore, eventBus, config }) {
  let started = false;

  const handleNetworkChange = () => {
    const online = browser.getOnlineStatus();

    const previous = snapshotStore.getSnapshot().online;

    if (previous === online) {
      return;
    }

    snapshotStore.update({
      online,
    });

    eventBus.emit(APP_LIFECYCLE_EVENTS.NETWORK_CHANGED, {
      online,
    });
  };

  const handleVisibilityChange = () => {
    const visibility = browser.getVisibilityState();

    const previous = snapshotStore.getSnapshot().visibility;

    if (previous === visibility) {
      return;
    }

    snapshotStore.update({
      visibility,
    });

    eventBus.emit(APP_LIFECYCLE_EVENTS.VISIBILITY_CHANGED, {
      visibility,
    });

    /*
     * Recovery/autosave subscribers may observe this event.
     * No duplicate autosave operation is started here.
     */
  };

  const start = () => {
    if (started || !browser.available) {
      return;
    }

    started = true;

    if (config.synchronizeNetworkStatus) {
      browser.window.addEventListener('online', handleNetworkChange);

      browser.window.addEventListener('offline', handleNetworkChange);
    }

    if (config.synchronizeVisibility) {
      browser.document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    handleNetworkChange();

    handleVisibilityChange();
  };

  const dispose = () => {
    if (!started || !browser.available) {
      return;
    }

    started = false;

    browser.window.removeEventListener('online', handleNetworkChange);

    browser.window.removeEventListener('offline', handleNetworkChange);

    browser.document.removeEventListener('visibilitychange', handleVisibilityChange);
  };

  return Object.freeze({
    start,

    dispose,

    isStarted() {
      return started;
    },
  });
}

/* =========================================================
   SESSION LIFECYCLE OBSERVER

   This observer gates application rendering until the
   existing Redux session cleanup has completed.

   It does not perform a second logout, cache clear,
   workspace reset or preference hydration.
========================================================= */

export function createSessionLifecycleObserver({
  store,
  lifecycle,
  snapshotStore,
  eventBus,
  onError,
}) {
  let unsubscribe = null;

  let currentSession = null;

  let synchronizationVersion = 0;

  let synchronizationPromise = Promise.resolve();

  let disposed = false;

  const synchronize = (nextSession) => {
    if (isSameApplicationSession(currentSession, nextSession)) {
      return synchronizationPromise;
    }

    const previousSession = currentSession;

    currentSession = nextSession;

    synchronizationVersion += 1;

    const version = synchronizationVersion;

    snapshotStore.update({
      session: nextSession,

      sessionSynchronizing: true,
    });

    eventBus.emit(APP_LIFECYCLE_EVENTS.SESSION_CHANGED, {
      authenticated: nextSession.authenticated,

      generation: nextSession.generation,
    });

    synchronizationPromise = synchronizationPromise
      .catch(() => {})
      .then(async () => {
        if (disposed || version !== synchronizationVersion) {
          return;
        }

        /*
         * Redux listener middleware must establish its
         * cleanup barrier synchronously when the session
         * changes. Otherwise this observer cannot prove
         * that the previous session has been cleared.
         */

        if (previousSession && lifecycle.ownsSessionCleanup) {
          const waitForCleanup = requireFunction(
            lifecycle.waitForSessionCleanup,
            'waitForSessionCleanup',
          );

          eventBus.emit(APP_LIFECYCLE_EVENTS.SESSION_CLEANUP_STARTED, {
            generation: nextSession.generation,
          });

          await waitForCleanup();

          eventBus.emit(APP_LIFECYCLE_EVENTS.SESSION_CLEANUP_COMPLETED, {
            generation: nextSession.generation,
          });
        }

        if (disposed || version !== synchronizationVersion) {
          return;
        }

        const latestSession = selectApplicationSession(store.getState());

        if (!isSameApplicationSession(latestSession, nextSession)) {
          return;
        }

        snapshotStore.update({
          session: latestSession,

          sessionSynchronizing: false,
        });
      })
      .catch((error) => {
        if (disposed || version !== synchronizationVersion) {
          return;
        }

        const normalized = new AppProviderError(
          APP_PROVIDER_ERROR_CODES.SESSION_SYNCHRONIZATION_FAILED,
          'Unable to synchronize the application session.',
          {
            cause: error,
          },
        );

        snapshotStore.update({
          sessionSynchronizing: false,

          ready: false,

          status: APP_INITIALIZATION_STATUS.FAILED,

          error: getPublicProviderError(normalized),
        });

        onError?.(normalized);
      });

    return synchronizationPromise;
  };

  const start = () => {
    if (unsubscribe) {
      return;
    }

    disposed = false;

    currentSession = selectApplicationSession(store.getState());

    snapshotStore.update({
      session: currentSession,

      sessionSynchronizing: false,
    });

    unsubscribe = store.subscribe(() => {
      const nextSession = selectApplicationSession(store.getState());

      void synchronize(nextSession);
    });
  };

  const dispose = () => {
    disposed = true;

    synchronizationVersion += 1;

    unsubscribe?.();

    unsubscribe = null;

    currentSession = null;
  };

  return Object.freeze({
    start,

    dispose,

    synchronize,

    waitForSynchronization() {
      return synchronizationPromise;
    },

    getSession() {
      return currentSession;
    },
  });
}

/* =========================================================
   APPLICATION INITIALIZATION STEPS
========================================================= */

export const APP_INITIALIZATION_STEPS = Object.freeze({
  VALIDATE_RUNTIME: Object.freeze({
    id: 'validate-runtime',
    label: 'Validating application configuration',
    progress: 10,
  }),

  REGISTER_SERVICES: Object.freeze({
    id: 'register-services',
    label: 'Registering application services',
    progress: 25,
  }),

  INITIALIZE_STORE: Object.freeze({
    id: 'initialize-store',
    label: 'Initializing application preferences',
    progress: 45,
  }),

  INITIALIZE_RECOVERY: Object.freeze({
    id: 'initialize-recovery',
    label: 'Preparing project recovery storage',
    progress: 65,
  }),

  INITIALIZE_SESSION: Object.freeze({
    id: 'initialize-session',
    label: 'Synchronizing application session',
    progress: 80,
  }),

  START_OBSERVERS: Object.freeze({
    id: 'start-observers',
    label: 'Starting application lifecycle',
    progress: 95,
  }),

  COMPLETE: Object.freeze({
    id: 'complete',
    label: 'Application ready',
    progress: 100,
  }),
});

/* =========================================================
   CENTRALIZED APPLICATION RUNTIME
========================================================= */

// Runtime operations share lifecycle queues, services and observer closures.
// eslint-disable-next-line max-lines-per-function
export function createApplicationRuntime({
  store,

  queryClient,

  apiClient = null,

  services,

  lifecycle,

  browser = createBrowserEnvironment(),

  config = APP_PROVIDER_CONFIG,

  onError,
} = {}) {
  if (!isValidReduxStore(store)) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.INVALID_STORE,
      'Application runtime requires a valid Redux store.',
    );
  }

  if (!isValidQueryClient(queryClient)) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.INVALID_QUERY_CLIENT,
      'Application runtime requires a valid QueryClient.',
    );
  }

  validateApplicationServices(services);

  const eventBus = createApplicationEventBus();

  const snapshotStore = createApplicationSnapshotStore(createInitialApplicationSnapshot(browser));

  const resources = createDisposableCollection();

  const registrationManager = createServiceRegistrationManager({
    lifecycle,

    eventBus,
  });

  let initializationPromise = null;

  let disposalPromise = null;

  let initializationController = null;

  let disposalTimer = null;

  let activeConsumers = 0;

  let storeInitializationAttempted = false;

  function markStoreInitializationComplete() {
    storeInitializationAttempted = false;
  }

  let lifecycleQueue = Promise.resolve();

  const reportError = (error) => {
    const normalized = normalizeProviderError(error);

    eventBus.emit(APP_LIFECYCLE_EVENTS.ERROR, getPublicProviderError(normalized));

    try {
      onError?.(normalized);
    } catch {
      /*
       * External error observers cannot break
       * the application lifecycle.
       */
    }
  };

  const browserObserver = createBrowserLifecycleObserver({
    browser,

    snapshotStore,

    eventBus,

    config,
  });

  const sessionObserver = createSessionLifecycleObserver({
    store,

    lifecycle,

    snapshotStore,

    eventBus,

    onError: reportError,
  });

  /* -------------------------------------------------------
     SERIALIZED LIFECYCLE QUEUE
  ------------------------------------------------------- */

  const enqueueLifecycleOperation = (operation) => {
    const result = lifecycleQueue.catch(() => {}).then(operation);

    lifecycleQueue = result.catch(() => {});

    return result;
  };

  /* -------------------------------------------------------
     INITIALIZATION PROGRESS
  ------------------------------------------------------- */

  const updateInitializationStep = (step) => {
    snapshotStore.update({
      initializationStep: step,

      progress: step.progress,
    });
  };

  /* -------------------------------------------------------
     INITIALIZATION CANCELLATION
  ------------------------------------------------------- */

  const assertNotAborted = (signal) => {
    if (signal.aborted) {
      throw new AppProviderError(
        APP_PROVIDER_ERROR_CODES.INITIALIZATION_CANCELLED,
        'Application initialization was cancelled.',
      );
    }
  };

  /* -------------------------------------------------------
     INITIALIZATION RESOURCE CLEANUP
  ------------------------------------------------------- */

  const cleanupRuntime = async () => {
    const errors = [];

    try {
      await resources.disposeAll();
    } catch (error) {
      errors.push(error);
    }

    try {
      await sessionObserver.waitForSynchronization();
    } catch (error) {
      errors.push(error);
    }

    if (storeInitializationAttempted) {
      try {
        await lifecycle.dispose();

        markStoreInitializationComplete();
      } catch (error) {
        errors.push(error);
      }
    }

    try {
      registrationManager.unregisterAll();
    } catch (error) {
      errors.push(error);
    }

    if (errors.length > 0) {
      throw new AggregateError(errors, 'Application runtime cleanup failed.');
    }
  };

  /* -------------------------------------------------------
     INITIALIZATION IMPLEMENTATION
  ------------------------------------------------------- */

  const initializeInternal = async () => {
    const controller = new AbortController();

    initializationController = controller;

    const { signal } = controller;

    snapshotStore.update({
      status: APP_INITIALIZATION_STATUS.INITIALIZING,

      initializing: true,

      initialized: false,

      ready: false,

      error: null,

      progress: 0,
    });

    eventBus.emit(APP_LIFECYCLE_EVENTS.INITIALIZATION_STARTED);

    try {
      updateInitializationStep(APP_INITIALIZATION_STEPS.VALIDATE_RUNTIME);

      validateApplicationServices(services);

      assertNotAborted(signal);

      updateInitializationStep(APP_INITIALIZATION_STEPS.REGISTER_SERVICES);

      registrationManager.registerAll(services);

      assertNotAborted(signal);

      updateInitializationStep(APP_INITIALIZATION_STEPS.INITIALIZE_STORE);

      /*
       * Register services before initializing Redux so
       * preference hydration can access the storage adapter.
       */

      storeInitializationAttempted = true;

      await lifecycle.initialize();

      assertNotAborted(signal);

      updateInitializationStep(APP_INITIALIZATION_STEPS.INITIALIZE_RECOVERY);

      /*
       * Recovery initialization is delegated to the
       * registered store lifecycle. Calling open/initialize
       * again here could duplicate database connections.
       */

      const recovery = services[APP_SERVICE_NAMES.RECOVERY];

      if (config.localRecoveryEnabled && !recovery) {
        throw new AppProviderError(
          APP_PROVIDER_ERROR_CODES.INVALID_SERVICE,
          'Local recovery is enabled but unavailable.',
        );
      }

      assertNotAborted(signal);

      updateInitializationStep(APP_INITIALIZATION_STEPS.INITIALIZE_SESSION);

      if (
        config.authenticationEnabled &&
        config.initializeSessionOnStartup &&
        !lifecycle.ownsSessionInitialization
      ) {
        const checkSession = requireFunction(lifecycle.checkSession, 'checkApplicationSession');

        await checkSession();
      }

      if (isFunction(lifecycle.waitForSessionCleanup)) {
        await lifecycle.waitForSessionCleanup();
      }

      assertNotAborted(signal);

      updateInitializationStep(APP_INITIALIZATION_STEPS.START_OBSERVERS);

      sessionObserver.start();

      resources.add(sessionObserver.dispose);

      browserObserver.start();

      resources.add(browserObserver.dispose);

      assertNotAborted(signal);

      updateInitializationStep(APP_INITIALIZATION_STEPS.COMPLETE);

      snapshotStore.update({
        status: APP_INITIALIZATION_STATUS.READY,

        initialized: true,

        initializing: false,

        ready: true,

        error: null,

        initializedAt: Date.now(),
      });

      eventBus.emit(APP_LIFECYCLE_EVENTS.INITIALIZATION_COMPLETED);

      return snapshotStore.getSnapshot();
    } catch (error) {
      let normalized = normalizeProviderError(error);

      try {
        await cleanupRuntime();
      } catch (cleanupError) {
        normalized = new AppProviderError(
          APP_PROVIDER_ERROR_CODES.DISPOSAL_FAILED,
          'Application initialization failed and cleanup could not be completed.',
          {
            cause: new AggregateError([error, cleanupError]),

            recoverable: false,
          },
        );
      }

      snapshotStore.update({
        status: APP_INITIALIZATION_STATUS.FAILED,

        initialized: false,

        initializing: false,

        ready: false,

        error: getPublicProviderError(normalized),
      });

      eventBus.emit(APP_LIFECYCLE_EVENTS.INITIALIZATION_FAILED, getPublicProviderError(normalized));

      reportError(normalized);

      throw normalized;
    } finally {
      if (initializationController === controller) {
        initializationController = null;
      }
    }
  };

  /* -------------------------------------------------------
     PUBLIC INITIALIZATION
  ------------------------------------------------------- */

  const initialize = () => {
    if (initializationPromise) {
      return initializationPromise;
    }

    if (snapshotStore.getSnapshot().ready && !disposalPromise) {
      return Promise.resolve(snapshotStore.getSnapshot());
    }

    initializationPromise = enqueueLifecycleOperation(initializeInternal).finally(() => {
      initializationPromise = null;
    });

    return initializationPromise;
  };

  /* -------------------------------------------------------
     PUBLIC DISPOSAL
  ------------------------------------------------------- */

  const dispose = () => {
    if (disposalPromise) {
      return disposalPromise;
    }

    initializationController?.abort();

    disposalPromise = enqueueLifecycleOperation(async () => {
      if (snapshotStore.getSnapshot().status === APP_INITIALIZATION_STATUS.DISPOSED) {
        return;
      }

      snapshotStore.update({
        status: APP_INITIALIZATION_STATUS.DISPOSING,

        ready: false,

        initializing: false,
      });

      eventBus.emit(APP_LIFECYCLE_EVENTS.DISPOSAL_STARTED);

      try {
        await cleanupRuntime();

        snapshotStore.update({
          status: APP_INITIALIZATION_STATUS.DISPOSED,

          initialized: false,

          initializing: false,

          ready: false,

          session: null,

          sessionSynchronizing: false,

          initializationStep: null,

          initializedAt: null,

          progress: 0,

          error: null,
        });

        eventBus.emit(APP_LIFECYCLE_EVENTS.DISPOSAL_COMPLETED);
      } catch (error) {
        const normalized = new AppProviderError(
          APP_PROVIDER_ERROR_CODES.DISPOSAL_FAILED,
          'Application resources could not be completely released.',
          {
            cause: error,

            recoverable: false,
          },
        );

        snapshotStore.update({
          status: APP_INITIALIZATION_STATUS.FAILED,

          ready: false,

          error: getPublicProviderError(normalized),
        });

        reportError(normalized);

        throw normalized;
      }
    }).finally(() => {
      disposalPromise = null;
    });

    return disposalPromise;
  };

  /* -------------------------------------------------------
     STRICTMODE-SAFE CONSUMER ACQUISITION
  ------------------------------------------------------- */

  const acquire = () => {
    activeConsumers += 1;

    if (disposalTimer !== null) {
      clearTimeout(disposalTimer);

      disposalTimer = null;
    }

    void initialize().catch(() => {
      /*
       * Initialization failures are published through
       * the runtime snapshot and initialization gate.
       */
    });

    let released = false;

    return () => {
      if (released) {
        return;
      }

      released = true;

      activeConsumers = Math.max(0, activeConsumers - 1);

      if (activeConsumers !== 0) {
        return;
      }

      disposalTimer = setTimeout(() => {
        disposalTimer = null;

        if (activeConsumers === 0) {
          void dispose().catch(() => {});
        }
      }, config.disposalDelayMs);
    };
  };

  /* -------------------------------------------------------
     INITIALIZATION RETRY
  ------------------------------------------------------- */

  const retry = async () => {
    const snapshot = snapshotStore.getSnapshot();

    if (snapshot.error?.recoverable === false) {
      throw new AppProviderError(
        APP_PROVIDER_ERROR_CODES.DISPOSAL_FAILED,
        'Reload the application before retrying.',
        {
          recoverable: false,
        },
      );
    }

    if (initializationPromise) {
      return initializationPromise;
    }

    await dispose();

    return initialize();
  };

  /* -------------------------------------------------------
     SESSION CHECK
  ------------------------------------------------------- */

  const checkSession = async () => {
    if (!config.authenticationEnabled) {
      return null;
    }

    if (!snapshotStore.getSnapshot().ready) {
      throw new AppProviderError(
        APP_PROVIDER_ERROR_CODES.SESSION_SYNCHRONIZATION_FAILED,
        'Application initialization is incomplete.',
      );
    }

    const check = requireFunction(lifecycle.checkSession, 'checkApplicationSession');

    const result = await check();

    await sessionObserver.waitForSynchronization();

    return result;
  };

  /* -------------------------------------------------------
     CENTRALIZED LOGOUT

     All destructive cleanup remains owned by the existing
     Redux logout workflow. The provider only waits for it.
  ------------------------------------------------------- */

  let logoutPromise = null;

  const logout = (reason = 'manual') => {
    if (logoutPromise) {
      return logoutPromise;
    }

    const executeLogout = requireFunction(lifecycle.logout, 'logoutApplication');

    logoutPromise = Promise.resolve()
      .then(() => executeLogout(reason))
      .then(async (result) => {
        const waitForCleanup = requireFunction(
          lifecycle.waitForSessionCleanup,
          'waitForSessionCleanup',
        );

        await waitForCleanup();

        await sessionObserver.waitForSynchronization();

        return result;
      })
      .finally(() => {
        logoutPromise = null;
      });

    return logoutPromise;
  };

  /* -------------------------------------------------------
     APPLICATION DIAGNOSTICS
  ------------------------------------------------------- */

  const getDiagnostics = () => {
    const snapshot = snapshotStore.getSnapshot();

    return Object.freeze({
      version: APP_PROVIDER_VERSION,

      status: snapshot.status,

      initialized: snapshot.initialized,

      ready: snapshot.ready,

      progress: snapshot.progress,

      activeConsumers,

      online: snapshot.online,

      visibility: snapshot.visibility,

      sessionSynchronizing: snapshot.sessionSynchronizing,

      registeredServices: registrationManager.getRegisteredNames(),

      browserObserverActive: browserObserver.isStarted(),

      activeResourceCount: resources.size,

      eventListenerCount: eventBus.getListenerCount(),

      preferencePersistenceOwner: 'redux-store',

      queryLifecycleOwner: 'tanstack-query-provider',

      workspaceStateOwner: 'zustand',

      apiClientAvailable: Boolean(apiClient),

      queryCount: queryClient.getQueryCache().getAll().length,

      mutationCount: queryClient.getMutationCache().getAll().length,
    });
  };

  return Object.freeze({
    version: APP_PROVIDER_VERSION,

    store,

    queryClient,

    apiClient,

    services,

    config,

    initialize,

    dispose,

    acquire,

    retry,

    checkSession,

    logout,

    getSnapshot: snapshotStore.getSnapshot,

    subscribe: snapshotStore.subscribe,

    subscribeEvents: eventBus.subscribe,

    getDiagnostics,

    waitForSessionSynchronization: sessionObserver.waitForSynchronization,
  });
}

/* =========================================================
   DEFAULT APPLICATION RUNTIME SINGLETON

   Runtime creation is lazy. Importing AppProviders.jsx
   does not initialize storage or register browser events.
========================================================= */

let defaultApplicationRuntime = null;

export function getDefaultApplicationRuntime() {
  if (defaultApplicationRuntime) {
    return defaultApplicationRuntime;
  }

  const store = storeModule.store ?? storeModule.default;

  if (!isValidReduxStore(store)) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.INVALID_STORE,
      'Centralized application store is unavailable.',
    );
  }

  const queryClient = resolveApplicationQueryClient();

  const services = createApplicationServices({
    queryClient,
  });

  defaultApplicationRuntime = createApplicationRuntime({
    store,

    queryClient,

    services,

    lifecycle: createDefaultStoreLifecycle(),

    apiClient: resolveApplicationApiClient(),
  });

  return defaultApplicationRuntime;
}

/* =========================================================
   DEFAULT RUNTIME DISPOSAL
========================================================= */

export async function disposeDefaultApplicationRuntime() {
  const runtime = defaultApplicationRuntime;

  if (!runtime) {
    return;
  }

  await runtime.dispose();

  if (defaultApplicationRuntime === runtime) {
    defaultApplicationRuntime = null;
  }
}

/* =========================================================
   APPLICATION RUNTIME CONTEXT
========================================================= */

export const ApplicationRuntimeContext = createContext(undefined);

ApplicationRuntimeContext.displayName = 'JewelCADApplicationRuntimeContext';

/* =========================================================
   APPLICATION RUNTIME HOOK
========================================================= */

export function useApplicationRuntime() {
  const runtime = useContext(ApplicationRuntimeContext);

  if (!runtime) {
    throw new Error('useApplicationRuntime must be used inside AppProviders.');
  }

  return runtime;
}

/* =========================================================
   OPTIONAL RUNTIME HOOK
========================================================= */

export function useOptionalApplicationRuntime() {
  return useContext(ApplicationRuntimeContext) ?? null;
}

/* =========================================================
   APPLICATION SNAPSHOT HOOK
========================================================= */

export function useApplicationSnapshot() {
  const runtime = useApplicationRuntime();

  return useSyncExternalStore(
    runtime.subscribe,

    runtime.getSnapshot,

    runtime.getSnapshot,
  );
}

/* =========================================================
   APPLICATION INITIALIZATION HOOK
========================================================= */

export function useApplicationInitialization() {
  const runtime = useApplicationRuntime();

  const snapshot = useApplicationSnapshot();

  return useMemo(
    () => ({
      status: snapshot.status,

      initialized: snapshot.initialized,

      initializing: snapshot.initializing,

      ready: snapshot.ready,

      progress: snapshot.progress,

      step: snapshot.initializationStep,

      error: snapshot.error,

      initializedAt: snapshot.initializedAt,

      retry: runtime.retry,
    }),
    [runtime, snapshot],
  );
}

/* =========================================================
   APPLICATION NETWORK HOOK
========================================================= */

export function useApplicationNetwork() {
  const { online } = useApplicationSnapshot();

  return useMemo(
    () => ({
      online,

      offline: !online,
    }),
    [online],
  );
}

/* =========================================================
   APPLICATION VISIBILITY HOOK
========================================================= */

export function useApplicationVisibility() {
  const { visibility } = useApplicationSnapshot();

  return useMemo(
    () => ({
      visibility,

      visible: visibility === 'visible',

      hidden: visibility === 'hidden',
    }),
    [visibility],
  );
}

/* =========================================================
   APPLICATION SESSION HOOK
========================================================= */

export function useApplicationSession() {
  const runtime = useApplicationRuntime();

  const { session, sessionSynchronizing } = useApplicationSnapshot();

  return useMemo(
    () => ({
      session,

      authenticated: session?.authenticated === true,

      userId: session?.userId ?? null,

      organizationId: session?.organizationId ?? null,

      generation: session?.generation ?? 0,

      synchronizing: sessionSynchronizing,

      checkSession: runtime.checkSession,

      logout: runtime.logout,
    }),
    [runtime, session, sessionSynchronizing],
  );
}

/* =========================================================
   APPLICATION EVENT SUBSCRIPTION HOOK
========================================================= */

export function useApplicationEvent(eventType, listener) {
  const runtime = useApplicationRuntime();

  useEffect(() => {
    if (!isFunction(listener)) {
      return undefined;
    }

    return runtime.subscribeEvents((event) => {
      if (eventType === '*' || event.type === eventType) {
        listener(event);
      }
    });
  }, [runtime, eventType, listener]);
}

/* =========================================================
   APPLICATION SERVICES HOOK
========================================================= */

export function useApplicationServices() {
  return useApplicationRuntime().services;
}

export function useApplicationService(name) {
  const services = useApplicationServices();

  return services[name] ?? null;
}

export function useApplicationApiClient() {
  return useApplicationRuntime().apiClient;
}

/* =========================================================
   APPLICATION DIAGNOSTICS HOOK
========================================================= */

export function useApplicationDiagnostics() {
  const runtime = useApplicationRuntime();

  const snapshot = useApplicationSnapshot();

  return useMemo(
    () => ({
      ...runtime.getDiagnostics(),

      updatedAt: snapshot.updatedAt,
    }),
    [runtime, snapshot],
  );
}

/* =========================================================
   APPLICATION INITIALIZATION SCREEN
========================================================= */

export function ApplicationInitializationScreen({
  progress = 0,

  message = 'Initializing application',

  title = appConfig.app.name,
}) {
  const normalizedProgress = Math.min(100, Math.max(0, Number(progress) || 0));

  return (
    <Box
      role="status"
      aria-live="polite"
      aria-busy="true"
      sx={{
        minHeight: '100dvh',

        display: 'flex',

        alignItems: 'center',

        justifyContent: 'center',

        bgcolor: 'background.default',

        color: 'text.primary',

        p: {
          xs: 3,
          sm: 4,
        },
      }}
    >
      <Stack
        spacing={3}
        alignItems="center"
        sx={{
          width: '100%',

          maxWidth: 420,

          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            position: 'relative',

            display: 'inline-flex',
          }}
        >
          <CircularProgress
            variant="determinate"
            value={normalizedProgress}
            size={76}
            thickness={3}
            aria-label="Application initialization progress"
          />

          <Box
            sx={{
              position: 'absolute',

              inset: 0,

              display: 'flex',

              alignItems: 'center',

              justifyContent: 'center',
            }}
          >
            <Typography variant="caption" fontWeight={700} color="text.primary">
              {Math.round(normalizedProgress)}%
            </Typography>
          </Box>
        </Box>

        <Stack spacing={1}>
          <Typography component="h1" variant="h5" fontWeight={700}>
            {title}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {message}
          </Typography>
        </Stack>
      </Stack>
    </Box>
  );
}

/* =========================================================
   SESSION SYNCHRONIZATION SCREEN
========================================================= */

export function SessionSynchronizationScreen() {
  return (
    <Box
      role="status"
      aria-live="polite"
      aria-busy="true"
      sx={{
        minHeight: '100dvh',

        display: 'grid',

        placeItems: 'center',

        bgcolor: 'background.default',

        p: 3,
      }}
    >
      <Stack spacing={2} alignItems="center">
        <CircularProgress size={36} aria-label="Synchronizing session" />

        <Typography variant="body2" color="text.secondary">
          Synchronizing your workspace...
        </Typography>
      </Stack>
    </Box>
  );
}

/* =========================================================
   APPLICATION INITIALIZATION ERROR SCREEN
========================================================= */

export function ApplicationInitializationError({
  error,

  onRetry,
}) {
  const [retrying, setRetrying] = useState(false);

  const handleRetry = useCallback(async () => {
    if (retrying || !isFunction(onRetry)) {
      return;
    }

    setRetrying(true);

    try {
      await onRetry();
    } catch {
      /*
       * The runtime publishes the updated error.
       */
    } finally {
      setRetrying(false);
    }
  }, [retrying, onRetry]);

  const reloadApplication = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return (
    <Box
      role="alert"
      sx={{
        minHeight: '100dvh',

        display: 'grid',

        placeItems: 'center',

        bgcolor: 'background.default',

        p: {
          xs: 2,
          sm: 4,
        },
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          width: '100%',

          maxWidth: 480,

          p: {
            xs: 3,
            sm: 4,
          },
        }}
      >
        <Stack spacing={3}>
          <ErrorOutlineRoundedIcon
            color="error"
            sx={{
              fontSize: 48,
            }}
          />

          <Stack spacing={1}>
            <Typography component="h1" variant="h5" fontWeight={700}>
              Unable to start JewelCAD Studio
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {error?.message ?? 'Application initialization could not be completed.'}
            </Typography>
          </Stack>

          <Alert severity="error">
            {error?.code ?? APP_PROVIDER_ERROR_CODES.INITIALIZATION_FAILED}
          </Alert>

          <Stack
            direction={{
              xs: 'column',
              sm: 'row',
            }}
            spacing={1.5}
          >
            {error?.recoverable !== false && (
              <Button
                variant="contained"
                disabled={retrying || !isFunction(onRetry)}
                onClick={handleRetry}
                startIcon={
                  retrying ? <CircularProgress size={16} color="inherit" /> : <RefreshRoundedIcon />
                }
              >
                {retrying ? 'Retrying...' : 'Try Again'}
              </Button>
            )}

            <Button variant="outlined" onClick={reloadApplication}>
              Reload Application
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}

/* =========================================================
   APPLICATION PROVIDER ERROR BOUNDARY

   Protects against errors in provider composition itself.
   The dedicated reusable application ErrorBoundary will
   be implemented separately in Phase 1, Step 1.7.1.
========================================================= */

export class AppProviderErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      error: new AppProviderError(
        APP_PROVIDER_ERROR_CODES.RENDER_FAILED,
        'Application provider rendering failed.',
        {
          cause: error,
        },
      ),
    };
  }

  componentDidCatch(error) {
    try {
      this.props.onError?.(normalizeProviderError(error, APP_PROVIDER_ERROR_CODES.RENDER_FAILED));
    } catch {
      /*
       * Error reporting must not throw from the boundary.
       */
    }
  }

  render() {
    if (this.state.error) {
      const fallback = this.props.fallback;

      if (isFunction(fallback)) {
        return fallback(getPublicProviderError(this.state.error));
      }

      if (fallback) {
        return fallback;
      }

      return (
        <div
          role="alert"
          style={{
            minHeight: '100dvh',

            display: 'grid',

            placeItems: 'center',

            padding: 24,

            fontFamily: 'Arial, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: 440,
            }}
          >
            <h1>JewelCAD Studio could not start</h1>

            <p>Reload the application to try again.</p>

            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.location.reload();
                }
              }}
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/* =========================================================
   LAZY REACT QUERY DEVTOOLS
========================================================= */

const LazyReactQueryDevtools = lazy(() =>
  import('@tanstack/react-query-devtools').then((module) => ({
    default: module.ReactQueryDevtools,
  })),
);

/* =========================================================
   OPTIONAL DEVELOPMENT TOOLS
========================================================= */

export function ApplicationDevtools({ enabled = APP_PROVIDER_CONFIG.reactQueryDevtoolsEnabled }) {
  if (!enabled || !APP_PROVIDER_CONFIG.development || APP_PROVIDER_CONFIG.production) {
    return null;
  }

  return (
    <AppProviderErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <LazyReactQueryDevtools
          initialIsOpen={appConfig.query.devtools.initialIsOpen}
          buttonPosition={appConfig.query.devtools.buttonPosition}
        />
      </Suspense>
    </AppProviderErrorBoundary>
  );
}

/* =========================================================
   APPLICATION RUNTIME MOUNT

   The runtime owns initialization and deferred disposal.
   This component owns only its consumer reference.
========================================================= */

export function ApplicationRuntimeMount({ children }) {
  const runtime = useApplicationRuntime();

  useEffect(() => runtime.acquire(), [runtime]);

  return children;
}

/* =========================================================
   APPLICATION INITIALIZATION GATE
========================================================= */

export function ApplicationInitializationGate({
  children,

  loadingFallback,

  sessionFallback,

  errorFallback,
}) {
  const runtime = useApplicationRuntime();

  const snapshot = useApplicationSnapshot();

  if (snapshot.status === APP_INITIALIZATION_STATUS.FAILED) {
    if (isFunction(errorFallback)) {
      return errorFallback({
        error: snapshot.error,

        retry: runtime.retry,
      });
    }

    if (errorFallback) {
      return errorFallback;
    }

    return <ApplicationInitializationError error={snapshot.error} onRetry={runtime.retry} />;
  }

  if (!snapshot.ready) {
    if (isFunction(loadingFallback)) {
      return loadingFallback(snapshot);
    }

    if (loadingFallback) {
      return loadingFallback;
    }

    return (
      <ApplicationInitializationScreen
        progress={snapshot.progress}
        message={snapshot.initializationStep?.label ?? 'Preparing JewelCAD Studio'}
      />
    );
  }

  if (snapshot.sessionSynchronizing) {
    return sessionFallback ?? <SessionSynchronizationScreen />;
  }

  /*
   * Remount user-specific application components when
   * user identity, organization or session generation
   * changes. Shared providers remain mounted.
   */

  const sessionKey = createSessionIdentityKey(snapshot.session);

  return <SessionScopedContent key={sessionKey}>{children}</SessionScopedContent>;
}

/* =========================================================
   SESSION-SCOPED APPLICATION CONTENT
========================================================= */

function SessionScopedContent({ children }) {
  return children;
}

/* =========================================================
   APPLICATION PROVIDER COMPOSITION

   Provider hierarchy:

   AppProviderErrorBoundary
     ReduxProvider
       QueryClientProvider
         ApplicationRuntimeContext
           JewelCadThemeProvider
             ApplicationRuntimeMount
               ApplicationInitializationGate
                 Application routes
               ApplicationDevtools
========================================================= */

function AppProvidersContent({
  children,

  runtime: providedRuntime,

  enableDevtools = APP_PROVIDER_CONFIG.reactQueryDevtoolsEnabled,

  enableCssBaseline = true,

  synchronizeDocument = true,

  synchronizeSystemPreferences = true,

  synchronizeThemeColor = true,

  responsiveTypography = appConfig.theme.responsive !== false,

  systemOverrides,

  direction = 'ltr',

  loadingFallback,

  sessionFallback,

  errorFallback,
}) {
  const runtime = providedRuntime ?? getDefaultApplicationRuntime();

  const parentRuntime = useOptionalApplicationRuntime();

  if (parentRuntime) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.RUNTIME_CONFLICT,
      'AppProviders must not be nested inside another AppProviders instance.',
    );
  }

  return (
    <ReduxProvider store={runtime.store}>
      <QueryClientProvider client={runtime.queryClient}>
        <ApplicationRuntimeContext.Provider value={runtime}>
          <JewelCadThemeProvider
            enableCssBaseline={enableCssBaseline}
            synchronizeDocument={synchronizeDocument}
            synchronizeSystemPreferences={synchronizeSystemPreferences}
            synchronizeThemeColor={synchronizeThemeColor}
            responsiveTypography={responsiveTypography}
            systemOverrides={systemOverrides}
            direction={direction}
          >
            <ApplicationRuntimeMount>
              <ApplicationInitializationGate
                loadingFallback={loadingFallback}
                sessionFallback={sessionFallback}
                errorFallback={errorFallback}
              >
                {children}
              </ApplicationInitializationGate>

              <ApplicationDevtools enabled={enableDevtools} />
            </ApplicationRuntimeMount>
          </JewelCadThemeProvider>
        </ApplicationRuntimeContext.Provider>
      </QueryClientProvider>
    </ReduxProvider>
  );
}

/* =========================================================
   PUBLIC APPLICATION PROVIDER
========================================================= */

export function AppProviders({
  children,

  onError,

  providerErrorFallback,

  ...props
}) {
  return (
    <AppProviderErrorBoundary onError={onError} fallback={providerErrorFallback}>
      <AppProvidersContent {...props}>{children}</AppProvidersContent>
    </AppProviderErrorBoundary>
  );
}

/* =========================================================
   ISOLATED TEST SERVICE REGISTRY

   Tests must not register services in the production
   Redux singleton or use production browser storage.
========================================================= */

export function createTestServiceRegistry() {
  const services = new Map();

  return Object.freeze({
    registerService(name, service) {
      if (services.has(name) && services.get(name) !== service) {
        throw new Error(`Test service conflict: ${name}.`);
      }

      services.set(name, service);
    },

    unregisterService(name) {
      services.delete(name);
    },

    getService(name) {
      return services.get(name);
    },

    clear() {
      services.clear();
    },

    getNames() {
      return [...services.keys()];
    },
  });
}

/* =========================================================
   ISOLATED TEST QUERY CLIENT
========================================================= */

export function createTestApplicationQueryClient(options = {}) {
  return new QueryClient({
    ...options,

    defaultOptions: {
      ...options.defaultOptions,

      queries: {
        ...options.defaultOptions?.queries,

        retry: false,

        gcTime: Infinity,

        staleTime: Infinity,

        refetchOnWindowFocus: false,

        refetchOnReconnect: false,
      },

      mutations: {
        ...options.defaultOptions?.mutations,

        retry: false,
      },
    },
  });
}

/* =========================================================
   TEST APPLICATION LIFECYCLE
========================================================= */

export function createTestApplicationLifecycle({
  initialize = async () => {},

  dispose = async () => {},

  checkSession = async () => null,

  logout = async () => null,

  waitForSessionCleanup = async () => {},
} = {}) {
  const registry = createTestServiceRegistry();

  const counters = {
    initialize: 0,

    dispose: 0,

    checkSession: 0,

    logout: 0,

    sessionCleanup: 0,
  };

  return Object.freeze({
    ...registry,

    ownsPreferenceHydration: true,

    ownsPreferencePersistence: true,

    ownsCrossTabSynchronization: true,

    ownsNetworkSynchronization: true,

    ownsSessionInitialization: true,

    ownsSessionCleanup: true,

    async initialize() {
      counters.initialize += 1;

      return initialize();
    },

    async dispose() {
      counters.dispose += 1;

      try {
        return await dispose();
      } finally {
        registry.clear();
      }
    },

    async checkSession() {
      counters.checkSession += 1;

      return checkSession();
    },

    async logout(reason) {
      counters.logout += 1;

      return logout(reason);
    },

    async waitForSessionCleanup() {
      counters.sessionCleanup += 1;

      return waitForSessionCleanup();
    },

    getCounters() {
      return {
        ...counters,
      };
    },
  });
}

/* =========================================================
   TEST APPLICATION RUNTIME FACTORY
========================================================= */

export function createTestApplicationRuntime({
  store,

  queryClient = createTestApplicationQueryClient(),

  lifecycle = createTestApplicationLifecycle(),

  services = {},

  config = {},

  browser = createBrowserEnvironment({
    browserWindow: null,

    browserDocument: null,

    browserNavigator: null,
  }),

  onError,
} = {}) {
  if (!isValidReduxStore(store)) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.INVALID_STORE,
      'Provide an isolated Redux store for application tests.',
    );
  }

  const testConfig = Object.freeze({
    ...APP_PROVIDER_CONFIG,

    authenticationEnabled: false,

    backendApiEnabled: false,

    localPreferencesEnabled: false,

    localRecoveryEnabled: false,

    autosaveEnabled: false,

    reactQueryDevtoolsEnabled: false,

    synchronizeNetworkStatus: false,

    synchronizeVisibility: false,

    initializeSessionOnStartup: false,

    ...config,
  });

  const testServices = Object.freeze({
    [APP_SERVICE_NAMES.QUERY_CACHE]: createQueryCacheService(queryClient),

    ...services,
  });

  const runtime = createApplicationRuntime({
    store,

    queryClient,

    lifecycle,

    services: testServices,

    config: testConfig,

    browser,

    onError,
  });

  return Object.freeze({
    runtime,

    store,

    queryClient,

    lifecycle,

    async dispose() {
      await runtime.dispose();

      await queryClient.cancelQueries();

      queryClient.clear();
    },
  });
}

/* =========================================================
   TEST APPLICATION PROVIDERS
========================================================= */

export function TestAppProviders({
  children,

  runtime,

  systemOverrides = {
    mode: 'light',

    reducedMotion: true,

    highContrast: false,

    forcedColors: false,
  },

  loadingFallback = null,

  sessionFallback = null,

  errorFallback,

  onError,
}) {
  if (!runtime) {
    throw new AppProviderError(
      APP_PROVIDER_ERROR_CODES.INVALID_STORE,
      'TestAppProviders requires an isolated application runtime.',
    );
  }

  return (
    <AppProviders
      runtime={runtime}
      enableDevtools={false}
      enableCssBaseline={false}
      synchronizeDocument={false}
      synchronizeSystemPreferences={false}
      synchronizeThemeColor={false}
      responsiveTypography={false}
      systemOverrides={systemOverrides}
      loadingFallback={loadingFallback}
      sessionFallback={sessionFallback}
      errorFallback={errorFallback}
      onError={onError}
    >
      {children}
    </AppProviders>
  );
}

/* =========================================================
   APPLICATION PROVIDER SERVICE EXPORT
========================================================= */

export const applicationProviderService = Object.freeze({
  version: APP_PROVIDER_VERSION,

  config: APP_PROVIDER_CONFIG,

  initializationStatus: APP_INITIALIZATION_STATUS,

  lifecycleEvents: APP_LIFECYCLE_EVENTS,

  serviceNames: APP_SERVICE_NAMES,

  errorCodes: APP_PROVIDER_ERROR_CODES,

  initializationSteps: APP_INITIALIZATION_STEPS,

  createApplicationRuntime,

  getDefaultApplicationRuntime,

  disposeDefaultApplicationRuntime,

  createApplicationServices,

  createDefaultStoreLifecycle,

  createQueryCacheService,

  createWorkspaceService,

  resolveStorageService,

  resolveRecoveryService,

  resolveAuthenticationService,

  resolveApplicationApiClient,

  resolveApplicationQueryClient,

  createBrowserEnvironment,

  createApplicationEventBus,

  createApplicationSnapshotStore,

  createServiceRegistrationManager,

  createDisposableCollection,

  createBrowserLifecycleObserver,

  createSessionLifecycleObserver,

  selectApplicationSession,

  isSameApplicationSession,

  createSessionIdentityKey,

  createTestApplicationRuntime,

  createTestApplicationLifecycle,

  createTestApplicationQueryClient,

  createTestServiceRegistry,
});

/* =========================================================
   PUBLIC PROVIDER ALIASES
========================================================= */

export { AppProviders as ApplicationProviders, AppProviders as RootProviders };

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default AppProviders;

/* =========================================================
   INTEGRATION CONTRACTS AND VERIFICATION LIMITATIONS

   1. Redux is the sole owner of persisted application
      preferences, hydration, cross-tab synchronization
      and logout cleanup.

   2. The provider does not directly write localStorage,
      sessionStorage or IndexedDB.

   3. Service registration uses the existing Redux
      registry. Existing registrations are never silently
      overwritten.

   4. React Query owns its network/focus subscriptions.
      Provider browser listeners maintain diagnostics
      without issuing duplicate Redux or query actions.

   5. React StrictMode remains the responsibility of
      main.jsx. Deferred disposal and reference counting
      support its repeated effect setup/cleanup cycle.

   6. Existing recovery/autosave services retain ownership
      of recovery scheduling and database transactions.
      Browser visibility events are exposed for integration;
      this file does not independently schedule autosaves.

   7. Authentication service endpoints are not invented.
      Authentication remains disabled until an existing
      compatible service is available and enabled.

   8. The default runtime assumes initializeStore handles
      registered-service initialization, preference
      hydration and initial session checking. Confirm
      these contracts in the existing store/index.js.

   9. Exact recovery adapter exports, workspace reset
      action signatures and API authentication exports
      could not be independently verified against the
      local repository. Adapter resolution and explicit
      contract validation are provided.

   10. API client access is exposed through the runtime.
       Authentication is registered under the existing
       authentication service name, not an undocumented
       additional Redux registry key.

   11. Session isolation depends on the existing Redux
       lifecycle correctly detecting organization changes,
       cancelling previous-session requests and exposing
       a reliable cleanup completion barrier.

   12. Query cancellation alone cannot cancel every
       in-flight mutation. Existing API request generation
       checks and server authorization remain required.

   13. The application runtime does not provide a security
       boundary. Server-side authorization is mandatory.

   14. No authentication tokens, native OpenCascade
       handles, raw WASM memory or derived mesh buffers
       are persisted by this provider.

   15. Isolated testing factories are included. Automated
       integration tests and browser verification have not
       been executed against the user's repository.

   16. No previous source files have been modified.
========================================================= */

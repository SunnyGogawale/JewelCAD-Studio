/**
 * JewelCAD Studio
 * Phase 2 — Step 48
 *
 * File: web/src/providers/AppProviders.jsx
 *
 * Centralized Application Provider Architecture
 *
 * Provider hierarchy:
 *
 * AppProviders
 *   └── Redux Provider
 *       └── QueryClientProvider
 *           └── JewelCadThemeProvider
 *               └── NotificationProvider
 *                   └── Application
 *
 * IMPORTANT:
 *
 * The original local AppProviders.jsx, store and QueryClient
 * export declarations were unavailable for independent
 * inspection.
 *
 * The store, QueryClient and NotificationProvider default
 * imports below require confirmation using the supplied
 * verification commands.
 *
 * Preserve any additional providers or configuration found
 * in the original local AppProviders.jsx.
 *
 * Do not replace a verified existing import contract with
 * an incompatible import.
 *
 * No additional npm dependencies are required.
 */

import { createContext, memo, useContext, useMemo } from "react";

import { Provider as ReduxProvider } from "react-redux";

import { QueryClientProvider } from "@tanstack/react-query";

import { useTheme } from "@mui/material/styles";

import useMediaQuery from "@mui/material/useMediaQuery";

import appConfig from "../config/appConfig.js";

import store from "../store/index.js";

import queryClient from "../config/queryClient.js";

import { JewelCadThemeProvider } from "../contexts/ThemeContext.jsx";

import NotificationProvider from "../components/common/NotificationProvider.jsx";

/* =========================================================
 * 1. Provider metadata
 * ======================================================= */

export const APP_PROVIDERS_VERSION = "2.0.0";

export const APP_PROVIDER_NAMES = Object.freeze({
  REDUX: "redux",

  QUERY: "query",

  THEME: "theme",

  NOTIFICATION: "notification",

  APPLICATION: "application",
});

export const APP_PROVIDER_ORDER = Object.freeze([
  APP_PROVIDER_NAMES.REDUX,

  APP_PROVIDER_NAMES.QUERY,

  APP_PROVIDER_NAMES.THEME,

  APP_PROVIDER_NAMES.NOTIFICATION,

  APP_PROVIDER_NAMES.APPLICATION,
]);

export const APP_PROVIDER_DEFAULTS = Object.freeze({
  direction: "ltr",

  enableCssBaseline: true,

  synchronizeDocument: true,

  synchronizeSystemPreferences: true,

  synchronizeThemeColor: true,

  responsiveTypography: true,
});

export const APP_PROVIDER_DIRECTIONS = Object.freeze({
  LTR: "ltr",

  RTL: "rtl",
});

/* =========================================================
 * 2. Application provider context
 * ======================================================= */

export const AppProvidersContext = createContext(null);

AppProvidersContext.displayName = "JewelCADAppProvidersContext";

/* =========================================================
 * 3. Configuration utilities
 * ======================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function normalizeProviderProps(value) {
  return isPlainObject(value) ? value : {};
}

function normalizeBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

export function normalizeAppProviderDirection(direction) {
  return direction === APP_PROVIDER_DIRECTIONS.RTL
    ? APP_PROVIDER_DIRECTIONS.RTL
    : APP_PROVIDER_DIRECTIONS.LTR;
}

/* =========================================================
 * 4. Redux store validation
 * ======================================================= */

export function isValidAppReduxStore(value) {
  return Boolean(
    value &&
    typeof value.getState === "function" &&
    typeof value.dispatch === "function" &&
    typeof value.subscribe === "function",
  );
}

export function resolveAppReduxStore(customStore) {
  const resolvedStore = customStore ?? store;

  if (!isValidAppReduxStore(resolvedStore)) {
    throw new TypeError(
      "[JewelCAD] Invalid Redux store. Verify store/index.js exports.",
    );
  }

  return resolvedStore;
}

/* =========================================================
 * 5. QueryClient validation
 * ======================================================= */

export function isValidAppQueryClient(value) {
  return Boolean(
    value &&
    typeof value.mount === "function" &&
    typeof value.unmount === "function" &&
    typeof value.getQueryCache === "function" &&
    typeof value.getMutationCache === "function" &&
    typeof value.getDefaultOptions === "function" &&
    typeof value.invalidateQueries === "function",
  );
}

export function resolveAppQueryClient(customQueryClient) {
  const resolvedQueryClient = customQueryClient ?? queryClient;

  if (!isValidAppQueryClient(resolvedQueryClient)) {
    throw new TypeError(
      "[JewelCAD] Invalid QueryClient. Verify config/queryClient.js exports.",
    );
  }

  return resolvedQueryClient;
}

/* =========================================================
 * 6. Theme provider configuration
 * ======================================================= */

export function resolveAppThemeProviderProps({
  direction,

  themeProviderProps,
} = {}) {
  const suppliedProps = normalizeProviderProps(themeProviderProps);

  return {
    enableCssBaseline: normalizeBoolean(
      suppliedProps.enableCssBaseline,
      APP_PROVIDER_DEFAULTS.enableCssBaseline,
    ),

    synchronizeDocument: normalizeBoolean(
      suppliedProps.synchronizeDocument,
      APP_PROVIDER_DEFAULTS.synchronizeDocument,
    ),

    synchronizeSystemPreferences: normalizeBoolean(
      suppliedProps.synchronizeSystemPreferences,
      APP_PROVIDER_DEFAULTS.synchronizeSystemPreferences,
    ),

    synchronizeThemeColor: normalizeBoolean(
      suppliedProps.synchronizeThemeColor,
      APP_PROVIDER_DEFAULTS.synchronizeThemeColor,
    ),

    responsiveTypography: normalizeBoolean(
      suppliedProps.responsiveTypography,
      APP_PROVIDER_DEFAULTS.responsiveTypography,
    ),

    direction: normalizeAppProviderDirection(
      direction ?? suppliedProps.direction ?? APP_PROVIDER_DEFAULTS.direction,
    ),

    systemOverrides: suppliedProps.systemOverrides,
  };
}

/* =========================================================
 * 7. Notification provider configuration
 *
 * NotificationProvider owns its notification defaults.
 *
 * Do not invent duration, placement, queue, animation,
 * permission or accessibility prop names.
 *
 * Optional props supplied by the application are forwarded
 * unchanged, except children and React identity props.
 * ======================================================= */

export function resolveAppNotificationProviderProps(notificationProviderProps) {
  const resolvedProps = {
    ...normalizeProviderProps(notificationProviderProps),
  };

  delete resolvedProps.children;

  delete resolvedProps.key;

  delete resolvedProps.ref;

  return resolvedProps;
}

/* =========================================================
 * 8. Application configuration metadata
 * ======================================================= */

export function resolveAppProviderMetadata({ direction } = {}) {
  return Object.freeze({
    version: APP_PROVIDERS_VERSION,

    direction: normalizeAppProviderDirection(direction),

    providerOrder: APP_PROVIDER_ORDER,

    applicationConfig: appConfig,

    capabilities: Object.freeze({
      redux: true,

      tanStackQuery: true,

      materialUiTheme: true,

      centralizedTheme: true,

      notifications: true,

      systemThemeSupport: true,

      reducedMotionSupport: true,

      rtlDirectionSupport: true,

      customStoreSupport: true,

      customQueryClientSupport: true,

      nestedProviderProtection: true,
    }),
  });
}

/* =========================================================
 * 9. Configuration validation
 * ======================================================= */

export function validateAppProvidersConfiguration({
  reduxStore = store,

  client = queryClient,

  direction = APP_PROVIDER_DEFAULTS.direction,
} = {}) {
  const errors = [];

  if (!isValidAppReduxStore(reduxStore)) {
    errors.push({
      code: "INVALID_REDUX_STORE",

      message: "A valid Redux store is required.",
    });
  }

  if (!isValidAppQueryClient(client)) {
    errors.push({
      code: "INVALID_QUERY_CLIENT",

      message: "A valid TanStack QueryClient is required.",
    });
  }

  if (
    direction !== APP_PROVIDER_DIRECTIONS.LTR &&
    direction !== APP_PROVIDER_DIRECTIONS.RTL
  ) {
    errors.push({
      code: "INVALID_DIRECTION",

      message: "Direction must be ltr or rtl.",
    });
  }

  return {
    valid: errors.length === 0,

    errors,
  };
}

/* =========================================================
 * 10. Application provider context hook
 * ======================================================= */

export function useOptionalAppProviders() {
  return useContext(AppProvidersContext);
}

export function useAppProviders() {
  const context = useOptionalAppProviders();

  if (!context) {
    throw new Error(
      "[JewelCAD] useAppProviders must be used inside AppProviders.",
    );
  }

  return context;
}

export function useAppProviderMetadata() {
  const context = useAppProviders();

  return context.metadata;
}

export function useAppProviderConfiguration() {
  const context = useAppProviders();

  return context.configuration;
}

export function useAppProviderOrder() {
  const context = useAppProviders();

  return context.metadata.providerOrder;
}

export function useAppProviderDirection() {
  const context = useAppProviders();

  return context.configuration.direction;
}

export function useAppProviderCapabilities() {
  const context = useAppProviders();

  return context.metadata.capabilities;
}

/* =========================================================
 * 11. Theme environment hook
 *
 * Must be consumed beneath JewelCadThemeProvider.
 *
 * Does not create another Material UI theme.
 * Does not create another ThemeContext.
 * Does not modify theme preferences.
 * ======================================================= */

export function useAppProviderThemeEnvironment() {
  const theme = useTheme();

  const systemReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    {
      noSsr: true,
    },
  );

  const systemHighContrast = useMediaQuery("(prefers-contrast: more)", {
    noSsr: true,
  });

  const forcedColors = useMediaQuery("(forced-colors: active)", {
    noSsr: true,
  });

  const mode = theme.palette.mode;

  const direction = normalizeAppProviderDirection(theme.direction);

  const reducedMotion = Boolean(
    systemReducedMotion || theme.jewelcad?.reducedMotion,
  );

  const highContrast = Boolean(
    systemHighContrast || forcedColors || theme.jewelcad?.highContrast,
  );

  return useMemo(
    () => ({
      mode,

      direction,

      isDark: mode === "dark",

      isLight: mode === "light",

      isRtl: direction === "rtl",

      reducedMotion,

      highContrast,

      forcedColors,
    }),

    [mode, direction, reducedMotion, highContrast, forcedColors],
  );
}

/* =========================================================
 * 12. Redux provider layer
 *
 * Uses the existing centralized Redux store.
 * No store is created during component rendering.
 * ======================================================= */

const AppReduxProvider = memo(function AppReduxProvider({
  children,

  reduxStore,
}) {
  return <ReduxProvider store={reduxStore}>{children}</ReduxProvider>;
});

AppReduxProvider.displayName = "AppReduxProvider";

/* =========================================================
 * 13. Query provider layer
 *
 * Uses the existing centralized QueryClient.
 *
 * Existing query defaults, cache configuration, retry
 * policies and mutation configuration remain unchanged.
 * ======================================================= */

const AppQueryProvider = memo(function AppQueryProvider({
  children,

  client,
}) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
});

AppQueryProvider.displayName = "AppQueryProvider";

/* =========================================================
 * 14. Theme provider layer
 *
 * The existing ThemeContext remains responsible for:
 *
 * - Light mode
 * - Dark mode
 * - System mode
 * - Theme persistence
 * - Centralized design tokens
 * - workspaceTokens.js integration
 * - Responsive typography
 * - CSS baseline
 * - Document theme synchronization
 * - Accessibility preferences
 *
 * Do not add another Material UI ThemeProvider here.
 * ======================================================= */

const AppThemeProviderLayer = memo(function AppThemeProviderLayer({
  children,

  providerProps,
}) {
  return (
    <JewelCadThemeProvider {...providerProps}>{children}</JewelCadThemeProvider>
  );
});

AppThemeProviderLayer.displayName = "AppThemeProviderLayer";

/* =========================================================
 * 15. Notification provider layer
 *
 * NotificationProvider is mounted beneath the centralized
 * theme provider so notification components can consume
 * the active Material UI theme.
 *
 * Existing notification context and hooks are reused.
 *
 * No separate notification context, queue, Snackbar,
 * notification service or event listener is created here.
 *
 * NotificationProvider remains responsible for:
 *
 * - Success notifications
 * - Error notifications
 * - Warning notifications
 * - Information notifications
 * - Loading notifications
 * - Asynchronous operation notifications
 * - Queue management
 * - Duplicate notification prevention
 * - Notification accessibility
 * - Responsive notification presentation
 *
 * Existing feature components continue using their
 * original notification hooks directly.
 * ======================================================= */

const AppNotificationProviderLayer = memo(
  function AppNotificationProviderLayer({
    children,

    providerProps,
  }) {
    return (
      <NotificationProvider {...providerProps}>{children}</NotificationProvider>
    );
  },
);

AppNotificationProviderLayer.displayName = "AppNotificationProviderLayer";

/* =========================================================
 * 16. Root provider composition
 *
 * Provider instances remain stable across normal
 * application re-renders.
 *
 * The imported store and QueryClient are reused rather
 * than recreated with useMemo or useState.
 *
 * React StrictMode may intentionally mount and unmount
 * providers during development. That behavior is not
 * treated as a duplicate provider error.
 * ======================================================= */

const AppProviderRoot = memo(function AppProviderRoot({
  children,

  reduxStore,

  client,

  direction,

  themeProviderProps,

  notificationProviderProps,
}) {
  const resolvedReduxStore = resolveAppReduxStore(reduxStore);

  const resolvedQueryClient = resolveAppQueryClient(client);

  const resolvedThemeProviderProps = useMemo(
    () =>
      resolveAppThemeProviderProps({
        direction,

        themeProviderProps,
      }),

    [direction, themeProviderProps],
  );

  const resolvedNotificationProviderProps = useMemo(
    () => resolveAppNotificationProviderProps(notificationProviderProps),

    [notificationProviderProps],
  );

  const resolvedDirection = resolvedThemeProviderProps.direction;

  const metadata = useMemo(
    () =>
      resolveAppProviderMetadata({
        direction: resolvedDirection,
      }),

    [resolvedDirection],
  );

  const configuration = useMemo(
    () =>
      Object.freeze({
        direction: resolvedDirection,

        reduxEnabled: true,

        queryEnabled: true,

        themeEnabled: true,

        notificationsEnabled: true,

        cssBaselineEnabled: resolvedThemeProviderProps.enableCssBaseline,

        responsiveTypographyEnabled:
          resolvedThemeProviderProps.responsiveTypography,

        documentSynchronizationEnabled:
          resolvedThemeProviderProps.synchronizeDocument,

        systemPreferencesSynchronizationEnabled:
          resolvedThemeProviderProps.synchronizeSystemPreferences,

        themeColorSynchronizationEnabled:
          resolvedThemeProviderProps.synchronizeThemeColor,
      }),

    [resolvedDirection, resolvedThemeProviderProps],
  );

  const contextValue = useMemo(
    () =>
      Object.freeze({
        metadata,

        configuration,
      }),

    [metadata, configuration],
  );

  return (
    <AppProvidersContext.Provider value={contextValue}>
      <AppReduxProvider reduxStore={resolvedReduxStore}>
        <AppQueryProvider client={resolvedQueryClient}>
          <AppThemeProviderLayer providerProps={resolvedThemeProviderProps}>
            <AppNotificationProviderLayer
              providerProps={resolvedNotificationProviderProps}
            >
              {children}
            </AppNotificationProviderLayer>
          </AppThemeProviderLayer>
        </AppQueryProvider>
      </AppReduxProvider>
    </AppProvidersContext.Provider>
  );
});

AppProviderRoot.displayName = "AppProviderRoot";

/* =========================================================
 * 17. Main application provider
 *
 * Supported configuration:
 *
 * children
 * reduxStore
 * client
 * direction
 * themeProviderProps
 * notificationProviderProps
 *
 * Nested AppProviders reuse the parent provider tree.
 *
 * Nested instances do not create duplicate Redux,
 * QueryClient, theme or notification providers.
 *
 * Custom provider overrides must be supplied to the
 * outermost AppProviders instance.
 * ======================================================= */

export const AppProviders = memo(function AppProviders({
  children,

  reduxStore,

  client,

  direction,

  themeProviderProps,

  notificationProviderProps,
}) {
  const parentProviders = useOptionalAppProviders();

  if (parentProviders) {
    return <>{children}</>;
  }

  return (
    <AppProviderRoot
      reduxStore={reduxStore}
      client={client}
      direction={direction}
      themeProviderProps={themeProviderProps}
      notificationProviderProps={notificationProviderProps}
    >
      {children}
    </AppProviderRoot>
  );
});

AppProviders.displayName = "AppProviders";

/* =========================================================
 * 18. Provider diagnostics
 *
 * Diagnostics describe the source configuration.
 * They do not claim that the provider tree has been
 * successfully mounted or verified at runtime.
 * ======================================================= */

export function getAppProvidersDiagnostics({
  reduxStore = store,

  client = queryClient,

  direction = APP_PROVIDER_DEFAULTS.direction,
} = {}) {
  const validation = validateAppProvidersConfiguration({
    reduxStore,

    client,

    direction,
  });

  return {
    version: APP_PROVIDERS_VERSION,

    valid: validation.valid,

    errors: validation.errors,

    providerOrder: [...APP_PROVIDER_ORDER],

    configuration: {
      direction: normalizeAppProviderDirection(direction),

      reduxStoreValid: isValidAppReduxStore(reduxStore),

      queryClientValid: isValidAppQueryClient(client),

      centralizedTheme: true,

      notificationProviderIncluded: true,

      additionalDependencies: false,
    },

    architecture: {
      createsReduxStore: false,

      createsQueryClient: false,

      createsMaterialUiTheme: false,

      createsNotificationContext: false,

      createsNotificationQueue: false,

      nestedAppProvidersProtected: true,

      directModuleImports: true,

      commonBarrelDependency: false,

      automaticApiNotifications: false,
    },

    verification: {
      localSourceContractsVerified: false,

      notificationExportsVerified: false,

      productionBuildVerified: false,

      runtimeMountVerified: false,

      rtlRenderingVerified: false,

      accessibilityVerified: false,

      automatedTestingDeferred: true,
    },
  };
}

/* =========================================================
 * 19. Centralized provider service
 * ======================================================= */

export const appProvidersService = Object.freeze({
  version: APP_PROVIDERS_VERSION,

  names: APP_PROVIDER_NAMES,

  order: APP_PROVIDER_ORDER,

  defaults: APP_PROVIDER_DEFAULTS,

  directions: APP_PROVIDER_DIRECTIONS,

  normalizeDirection: normalizeAppProviderDirection,

  validateReduxStore: isValidAppReduxStore,

  validateQueryClient: isValidAppQueryClient,

  resolveReduxStore: resolveAppReduxStore,

  resolveQueryClient: resolveAppQueryClient,

  resolveThemeProviderProps: resolveAppThemeProviderProps,

  resolveNotificationProviderProps: resolveAppNotificationProviderProps,

  resolveMetadata: resolveAppProviderMetadata,

  validateConfiguration: validateAppProvidersConfiguration,

  getDiagnostics: getAppProvidersDiagnostics,
});

/* =========================================================
 * 20. Application provider aliases
 * ======================================================= */

export const ApplicationProviders = AppProviders;

export const RootProviders = AppProviders;

export const JewelCadProviders = AppProviders;

export const useApplicationProviders = useAppProviders;

/* =========================================================
 * 21. Default export
 * ======================================================= */

export default AppProviders;

/* =========================================================
 * 22. Integration decisions and limitations
 *
 * 1. Redux and QueryClient instances are imported from
 *    existing centralized configuration modules.
 *
 * 2. Their default export contracts must be confirmed
 *    against the actual local files.
 *
 * 3. NotificationProvider is mounted inside the existing
 *    centralized Material UI theme provider.
 *
 * 4. NotificationProvider's existing hooks, queue,
 *    services and configuration remain unchanged.
 *
 * 5. No notification hooks are imported or recreated
 *    because their complete local export declarations
 *    were unavailable for independent verification.
 *
 * 6. Existing consumers must use the actual exported
 *    notification hooks from NotificationProvider.jsx.
 *
 * 7. Automatic API error notifications are intentionally
 *    not registered to avoid duplicate notifications
 *    and changes to existing business logic.
 *
 * 8. React Router remains owned by the existing
 *    application routing architecture.
 *
 * 9. Nested AppProviders are protected within the same
 *    React context tree. Separate React roots are not
 *    globally deduplicated.
 *
 * 10. Nested provider configuration overrides are ignored.
 *     Configure the outermost AppProviders instance.
 *
 * 11. RTL direction is delegated to ThemeContext.
 *     Full RTL style transformation depends on the
 *     existing Material UI styling configuration.
 *
 * 12. Reduced motion preferences are read from the
 *     existing theme and system media preferences.
 *     Notification animations remain the responsibility
 *     of NotificationProvider.jsx.
 *
 * 13. Complete preservation of original provider behavior
 *     requires comparing this file against the original
 *     local AppProviders.jsx before replacement.
 *
 * 14. No existing source files other than AppProviders.jsx
 *     need modification for this proposed integration.
 *
 * 15. No additional npm dependencies.
 *
 * 16. No test or spec files.
 *
 * 17. Local build and runtime verification remain pending.
 * ======================================================= */

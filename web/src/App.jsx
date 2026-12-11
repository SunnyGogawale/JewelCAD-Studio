/**
 * JewelCAD Studio
 * Phase 2 — Step 50
 *
 * File: web/src/App.jsx
 *
 * Final Application Integration
 *
 * Application architecture:
 *
 * main.jsx
 *   └── React.StrictMode
 *       └── App
 *           └── ErrorBoundary
 *               └── AppProviders
 *                   └── ApplicationRoot
 *                       └── Suspense
 *                           └── AppRoutes
 *
 * Provider ownership:
 * - Redux: AppProviders.jsx
 * - TanStack Query: AppProviders.jsx
 * - Material UI theme: ThemeContext.jsx
 * - NotificationProvider: AppProviders.jsx
 * - Routing: Existing AppRoutes architecture
 * - Application layout: AppRoutes / AppLayout
 * - React root and StrictMode: main.jsx
 *
 * IMPORTANT:
 *
 * The original complete App.jsx source and the exact
 * ErrorBoundary, PageLoader and AppRoutes public contracts
 * could not be retrieved for independent verification.
 *
 * The default imports below require local verification.
 * Compare this proposed replacement with the existing
 * App.jsx before overwriting it.
 *
 * Preserve any original application initialization,
 * recovery, lifecycle and named export contracts.
 *
 * No additional dependencies.
 * No test or spec files.
 */

import { Suspense, memo, useEffect, useMemo } from "react";

import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import useMediaQuery from "@mui/material/useMediaQuery";

import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";

import appConfig from "./config/appConfig.js";

import AppProviders from "./providers/AppProviders.jsx";

import AppRoutes from "./routes/AppRoutes.jsx";

import ErrorBoundary from "./components/common/ErrorBoundary.jsx";

import PageLoader from "./components/common/PageLoader.jsx";

/* =========================================================
 * 1. Application metadata
 * ======================================================= */

export const APP_VERSION = "2.0.0";

export const APP_ROOT_IDS = Object.freeze({
  APPLICATION: "jewelcad-application",

  MAIN_CONTENT: "jewelcad-main-content",

  LOADING: "jewelcad-application-loading",

  ERROR: "jewelcad-application-error",
});

export const APP_TEST_IDS = Object.freeze({
  APPLICATION: "jewelcad-application-root",

  MAIN_CONTENT: "jewelcad-main-content",

  LOADING: "jewelcad-application-loading",

  ERROR: "jewelcad-application-error",
});

export const APP_LIFECYCLE_STATES = Object.freeze({
  INITIALIZING: "initializing",

  MOUNTED: "mounted",

  UNMOUNTED: "unmounted",

  ERROR: "error",
});

export const APP_DEFAULTS = Object.freeze({
  name: "JewelCAD Studio",

  shortName: "JewelCAD",

  direction: "ltr",

  locale: "en-IN",

  minimumTouchTarget: 44,

  loadingMessage: "Loading JewelCAD Studio...",

  errorTitle: "Unable to load JewelCAD Studio",

  errorMessage:
    "An unexpected application error occurred. Reload the application to try again.",
});

/* =========================================================
 * 2. Application configuration utilities
 * ======================================================= */

export function resolveApplicationName() {
  const name = appConfig.name ?? appConfig.app?.name;

  return typeof name === "string" && name.trim()
    ? name.trim()
    : APP_DEFAULTS.name;
}

export function resolveApplicationVersion() {
  const version = appConfig.version ?? appConfig.app?.version;

  return typeof version === "string" && version.trim()
    ? version.trim()
    : APP_VERSION;
}

export function resolveApplicationLocale() {
  const locale = appConfig.locale ?? appConfig.app?.locale;

  return typeof locale === "string" && locale.trim()
    ? locale.trim()
    : APP_DEFAULTS.locale;
}

export function resolveApplicationDirection(direction) {
  return direction === "rtl" ? "rtl" : "ltr";
}

export function isApplicationFeatureEnabled(feature) {
  if (typeof feature !== "string" || !feature) {
    return false;
  }

  return appConfig.features?.[feature] === true;
}

/* =========================================================
 * 3. Application feature metadata
 *
 * Configuration flags are read-only.
 *
 * No feature flags are modified by App.jsx.
 *
 * No CAD kernel, geometry worker, API connection,
 * background job or storage service is initialized here.
 *
 * Existing feature modules retain their ownership.
 * ======================================================= */

export function getApplicationFeatureFlags() {
  const features = appConfig.features ?? {};

  return Object.freeze(
    Object.fromEntries(
      Object.entries(features).filter(
        ([, value]) => typeof value === "boolean",
      ),
    ),
  );
}

export function getApplicationCadConfiguration() {
  return Object.freeze({
    workspaceEnabled: isApplicationFeatureEnabled("cadWorkspace"),

    kernelEnabled: isApplicationFeatureEnabled("cadKernel"),

    viewportEnabled: isApplicationFeatureEnabled("viewport3D"),

    geometryWorkerEnabled: isApplicationFeatureEnabled("geometryWorker"),

    geometryCacheEnabled: isApplicationFeatureEnabled("geometryCache"),

    recoveryEnabled: isApplicationFeatureEnabled("localRecovery"),

    autosaveEnabled: isApplicationFeatureEnabled("autosave"),

    kernelInitializedByApp: false,

    workerInitializedByApp: false,

    exactGeometryVerified: false,
  });
}

export function getApplicationMetadata() {
  return Object.freeze({
    name: resolveApplicationName(),

    version: resolveApplicationVersion(),

    integrationVersion: APP_VERSION,

    locale: resolveApplicationLocale(),

    features: getApplicationFeatureFlags(),

    cad: getApplicationCadConfiguration(),
  });
}

/* =========================================================
 * 4. Document lifecycle management
 *
 * Preserve the existing application mount marker:
 *
 * document.documentElement.dataset.jewelcadMounted
 *
 * ThemeContext retains ownership of:
 *
 * - data-theme
 * - data-theme-mode
 * - data-color-scheme
 * - data-high-contrast
 * - data-reduced-motion
 * - data-forced-colors
 * - data-font-scale
 * - data-theme-version
 *
 * App.jsx does not overwrite these attributes.
 *
 * AppRoutes retains ownership of route-specific
 * document titles.
 * ======================================================= */

export function useApplicationLifecycle() {
  useEffect(() => {
    if (typeof document === "undefined") {
      return undefined;
    }

    const root = document.documentElement;

    const previousMountedValue = root.getAttribute("data-jewelcad-mounted");

    const previousVersionValue = root.getAttribute("data-jewelcad-app-version");

    root.setAttribute("data-jewelcad-mounted", "true");

    root.setAttribute("data-jewelcad-app-version", resolveApplicationVersion());

    return () => {
      if (previousMountedValue === null) {
        root.removeAttribute("data-jewelcad-mounted");
      } else {
        root.setAttribute("data-jewelcad-mounted", previousMountedValue);
      }

      if (previousVersionValue === null) {
        root.removeAttribute("data-jewelcad-app-version");
      } else {
        root.setAttribute("data-jewelcad-app-version", previousVersionValue);
      }
    };
  }, []);
}

/* =========================================================
 * 5. Centralized application theme
 *
 * Consume the existing Material UI theme.
 *
 * Do not create a new theme instance.
 *
 * Workspace tokens remain owned by theme/index.js
 * and theme/workspaceTokens.js.
 * ======================================================= */

export function resolveApplicationThemeTokens(theme) {
  const metadata = theme.jewelcad ?? {};

  const accessibility = metadata.accessibility ?? {};

  const touchTarget = Number(
    accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
  );

  return {
    mode: theme.palette.mode,

    direction: resolveApplicationDirection(theme.direction),

    background: theme.palette.background.default,

    surface: theme.palette.background.paper,

    primary: theme.palette.primary.main,

    error: theme.palette.error.main,

    textPrimary: theme.palette.text.primary,

    textSecondary: theme.palette.text.secondary,

    divider: theme.palette.divider,

    radius: theme.shape.borderRadius,

    minimumTouchTarget: Number.isFinite(touchTarget)
      ? Math.max(44, touchTarget)
      : APP_DEFAULTS.minimumTouchTarget,

    reducedMotion: Boolean(metadata.reducedMotion),

    highContrast: Boolean(metadata.highContrast),

    workspace: metadata.workspace ?? {},
  };
}

export function useApplicationTheme() {
  const theme = useTheme();

  const systemReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    {
      noSsr: true,
    },
  );

  const tokens = useMemo(
    () => resolveApplicationThemeTokens(theme),

    [theme],
  );

  return useMemo(
    () => ({
      theme,

      tokens,

      direction: tokens.direction,

      reducedMotion: tokens.reducedMotion || systemReducedMotion,
    }),

    [theme, tokens, systemReducedMotion],
  );
}

/* =========================================================
 * 6. Application styles
 * ======================================================= */

export function createApplicationStyles(theme, tokens, reducedMotion) {
  return {
    root: {
      width: "100%",

      minWidth: 0,

      minHeight: "100vh",

      "@supports (min-height: 100dvh)": {
        minHeight: "100dvh",
      },

      display: "flex",

      flexDirection: "column",

      backgroundColor: "background.default",

      color: "text.primary",

      colorScheme: tokens.mode,
    },

    content: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      minWidth: 0,

      minHeight: 0,

      width: "100%",

      "&:focus-visible": {
        outline: `2px solid ${tokens.primary}`,

        outlineOffset: -2,
      },
    },

    skipLink: {
      position: "fixed",

      insetBlockStart: 12,

      insetInlineStart: 12,

      zIndex: theme.zIndex.tooltip + 10,

      transform: "translateY(-200%)",

      minHeight: tokens.minimumTouchTarget,

      px: 2,

      py: 1,

      borderRadius: 1,

      display: "inline-flex",

      alignItems: "center",

      textDecoration: "none",

      fontWeight: 600,

      color: theme.palette.primary.contrastText,

      backgroundColor: "primary.main",

      transition: reducedMotion
        ? "none"
        : theme.transitions.create("transform", {
            duration: theme.transitions.duration.shortest,
          }),

      "&:focus": {
        transform: "translateY(0)",

        outline: `2px solid ${tokens.textPrimary}`,

        outlineOffset: 3,
      },
    },

    loading: {
      flex: "1 1 auto",

      width: "100%",

      minHeight: 240,

      display: "grid",

      placeItems: "center",

      p: {
        xs: 2,
        sm: 3,
      },
    },

    loadingIcon: {
      width: 64,

      height: 64,

      borderRadius: 3,

      display: "grid",

      placeItems: "center",

      color: "primary.main",

      backgroundColor: alpha(tokens.primary, 0.12),
    },

    error: {
      minHeight: "100vh",

      "@supports (min-height: 100dvh)": {
        minHeight: "100dvh",
      },

      width: "100%",

      display: "grid",

      placeItems: "center",

      p: {
        xs: 2,
        sm: 3,
      },

      backgroundColor: "background.default",

      color: "text.primary",
    },

    errorCard: {
      width: "100%",

      maxWidth: 480,

      p: {
        xs: 3,
        sm: 4,
      },

      borderRadius: 3,

      border: "1px solid",

      borderColor: "divider",

      backgroundColor: "background.paper",
    },

    errorIcon: {
      width: 64,

      height: 64,

      borderRadius: 3,

      display: "grid",

      placeItems: "center",

      color: "error.main",

      backgroundColor: alpha(tokens.error, 0.1),
    },
  };
}

/* =========================================================
 * 7. Application reload utility
 *
 * Reload is explicitly initiated by the user.
 *
 * No automatic reload loops.
 * No localStorage or IndexedDB deletion.
 * No QueryClient cache clearing.
 * No Redux reset.
 * ======================================================= */

export function reloadApplication() {
  if (typeof window === "undefined") {
    return false;
  }

  window.location.reload();

  return true;
}

/* =========================================================
 * 8. Accessible skip navigation
 *
 * The existing application main-content ID is preserved.
 *
 * The destination is a focusable application content
 * container rather than an additional main landmark.
 *
 * AppLayout may already own the semantic main element.
 * ======================================================= */

export const ApplicationSkipLink = memo(function ApplicationSkipLink({ sx }) {
  function handleSkipNavigation(event) {
    if (typeof document === "undefined") {
      return;
    }

    const target = document.getElementById(APP_ROOT_IDS.MAIN_CONTENT);

    if (!target) {
      return;
    }

    event.preventDefault();

    target.focus({
      preventScroll: true,
    });

    target.scrollIntoView({
      behavior: "auto",

      block: "start",
    });
  }

  return (
    <Box
      component="a"
      href={`#${APP_ROOT_IDS.MAIN_CONTENT}`}
      onClick={handleSkipNavigation}
      sx={sx}
    >
      Skip to main content
    </Box>
  );
});

ApplicationSkipLink.displayName = "ApplicationSkipLink";

/* =========================================================
 * 9. Minimal loading fallback
 *
 * This fallback is independent of PageLoader's optional
 * configuration props.
 *
 * Reduced-motion users receive a static progress icon.
 * ======================================================= */

export const ApplicationLoadingFallback = memo(
  function ApplicationLoadingFallback({
    message = APP_DEFAULTS.loadingMessage,
  }) {
    const {
      theme,

      tokens,

      reducedMotion,
    } = useApplicationTheme();

    const styles = useMemo(
      () => createApplicationStyles(theme, tokens, reducedMotion),

      [theme, tokens, reducedMotion],
    );

    return (
      <Box
        role="status"
        aria-live="polite"
        aria-busy="true"
        sx={styles.loading}
      >
        <Stack spacing={2} alignItems="center" textAlign="center">
          <Box aria-hidden="true" sx={styles.loadingIcon}>
            {reducedMotion ? (
              <DiamondOutlinedIcon
                sx={{
                  fontSize: 34,
                }}
              />
            ) : (
              <CircularProgress size={32} thickness={3.5} aria-hidden="true" />
            )}
          </Box>

          <Typography variant="h6" fontWeight={700}>
            {resolveApplicationName()}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {message}
          </Typography>
        </Stack>
      </Box>
    );
  },
);

ApplicationLoadingFallback.displayName = "ApplicationLoadingFallback";

/* =========================================================
 * 10. Application loading screen
 *
 * Reuse the existing PageLoader default component.
 *
 * No optional PageLoader props are assumed.
 *
 * Reduced-motion fallback avoids depending on
 * unverified PageLoader animation configuration.
 * ======================================================= */

export const ApplicationLoadingScreen = memo(
  function ApplicationLoadingScreen() {
    const { reducedMotion } = useApplicationTheme();

    return (
      <Box
        id={APP_ROOT_IDS.LOADING}
        data-testid={APP_TEST_IDS.LOADING}
        aria-busy="true"
        sx={{
          flex: "1 1 auto",

          minWidth: 0,

          width: "100%",
        }}
      >
        {reducedMotion ? <ApplicationLoadingFallback /> : <PageLoader />}
      </Box>
    );
  },
);

ApplicationLoadingScreen.displayName = "ApplicationLoadingScreen";

/* =========================================================
 * 11. Application error screen
 *
 * Safe, generic error information.
 *
 * Raw error messages, stack traces, environment
 * variables and credentials are not rendered.
 *
 * This component can render outside AppProviders
 * using Material UI's default theme.
 *
 * Existing ErrorBoundary fallback configuration
 * must be verified before connecting custom
 * fallback props.
 * ======================================================= */

export const ApplicationErrorScreen = memo(function ApplicationErrorScreen() {
  const {
    theme,

    tokens,

    reducedMotion,
  } = useApplicationTheme();

  const styles = useMemo(
    () => createApplicationStyles(theme, tokens, reducedMotion),

    [theme, tokens, reducedMotion],
  );

  return (
    <Box
      id={APP_ROOT_IDS.ERROR}
      data-testid={APP_TEST_IDS.ERROR}
      sx={styles.error}
    >
      <Paper
        elevation={0}
        role="alert"
        aria-labelledby="jewelcad-error-title"
        sx={styles.errorCard}
      >
        <Stack spacing={2.5} alignItems="center" textAlign="center">
          <Box aria-hidden="true" sx={styles.errorIcon}>
            <ErrorOutlineRoundedIcon
              sx={{
                fontSize: 34,
              }}
            />
          </Box>

          <Typography
            id="jewelcad-error-title"
            component="h1"
            variant="h5"
            fontWeight={700}
          >
            {APP_DEFAULTS.errorTitle}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {APP_DEFAULTS.errorMessage}
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Reloading may discard unsaved in-memory changes.
          </Typography>

          <Button
            variant="contained"
            startIcon={<RefreshRoundedIcon />}
            onClick={reloadApplication}
            fullWidth
            sx={{
              minHeight: tokens.minimumTouchTarget,
            }}
          >
            Reload application
          </Button>

          <Typography variant="caption" color="text.secondary">
            {resolveApplicationName()}
            {" · "}v{resolveApplicationVersion()}
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
});

ApplicationErrorScreen.displayName = "ApplicationErrorScreen";

/* =========================================================
 * 12. Application routing composition
 *
 * AppRoutes retains existing routing ownership.
 *
 * Do not mount another BrowserRouter, HashRouter
 * or RouterProvider here.
 *
 * Do not register duplicate routes.
 *
 * AppRoutes retains ownership of:
 *
 * - Registered application routes
 * - Authentication and authorization checks
 * - Feature flag restrictions
 * - Route redirects
 * - Not-found handling
 * - Route-level Suspense
 * - Route-specific error boundaries
 * - AppLayout selection
 * - Route-specific document titles
 *
 * Root Suspense handles suspended descendants not
 * already handled by a closer Suspense boundary.
 * ======================================================= */

export const ApplicationRoutes = memo(function ApplicationRoutes() {
  return (
    <Suspense fallback={<ApplicationLoadingScreen />}>
      <AppRoutes />
    </Suspense>
  );
});

ApplicationRoutes.displayName = "ApplicationRoutes";

/* =========================================================
 * 13. Application content
 *
 * Do not introduce a second main landmark.
 *
 * Preserve the existing application content ID.
 *
 * AppLayout remains responsible for the actual
 * page layout, sidebar, header, footer and
 * semantic main landmark.
 * ======================================================= */

export const ApplicationContent = memo(function ApplicationContent({ sx }) {
  return (
    <Box
      id={APP_ROOT_IDS.MAIN_CONTENT}
      data-testid={APP_TEST_IDS.MAIN_CONTENT}
      tabIndex={-1}
      sx={sx}
    >
      <ApplicationRoutes />
    </Box>
  );
});

ApplicationContent.displayName = "ApplicationContent";

/* =========================================================
 * 14. Application root
 *
 * Must be mounted beneath AppProviders.
 *
 * Consumes centralized Material UI theme and
 * workspace metadata without creating additional
 * provider instances.
 *
 * NotificationProvider remains available through
 * the existing AppProviders architecture.
 * ======================================================= */

export const ApplicationRoot = memo(function ApplicationRoot() {
  useApplicationLifecycle();

  const {
    theme,

    tokens,

    direction,

    reducedMotion,
  } = useApplicationTheme();

  const styles = useMemo(
    () => createApplicationStyles(theme, tokens, reducedMotion),

    [theme, tokens, reducedMotion],
  );

  return (
    <Box
      id={APP_ROOT_IDS.APPLICATION}
      data-testid={APP_TEST_IDS.APPLICATION}
      data-app-version={resolveApplicationVersion()}
      data-app-integration-version={APP_VERSION}
      dir={direction}
      sx={styles.root}
    >
      <ApplicationSkipLink sx={styles.skipLink} />

      <ApplicationContent sx={styles.content} />
    </Box>
  );
});

ApplicationRoot.displayName = "JewelCADApplicationRoot";

/* =========================================================
 * 15. Application provider composition
 *
 * AppProviders owns all application providers.
 *
 * No additional Redux Provider.
 * No additional QueryClientProvider.
 * No additional Material UI ThemeProvider.
 * No additional NotificationProvider.
 * No additional CssBaseline.
 *
 * Default provider configuration is preserved.
 * ======================================================= */

export const ApplicationProvidersRoot = memo(
  function ApplicationProvidersRoot() {
    return (
      <AppProviders>
        <ApplicationRoot />
      </AppProviders>
    );
  },
);

ApplicationProvidersRoot.displayName = "ApplicationProvidersRoot";

/* =========================================================
 * 16. Global error boundary
 *
 * The boundary is placed outside AppProviders so
 * rendering and lifecycle errors within providers
 * can be caught.
 *
 * Reuse the existing ErrorBoundary default export.
 *
 * Its built-in fallback remains responsible for
 * displaying errors.
 *
 * Do not assume optional fallback, resetKeys,
 * onError or recovery callback contracts.
 *
 * ApplicationErrorScreen is exported for later
 * connection once the exact fallback interface
 * has been verified.
 *
 * React error boundaries do not automatically
 * catch asynchronous callbacks, event-handler
 * errors or errors thrown by the boundary itself.
 * ======================================================= */

export const ApplicationErrorBoundary = memo(function ApplicationErrorBoundary({
  children,
}) {
  return <ErrorBoundary>{children}</ErrorBoundary>;
});

ApplicationErrorBoundary.displayName = "ApplicationErrorBoundary";

/* =========================================================
 * 17. Main application
 *
 * main.jsx owns:
 *
 * - createRoot
 * - React.StrictMode
 * - global.css
 * - bootstrap lifecycle
 * - startup loader removal
 * - HMR disposal
 *
 * App.jsx owns:
 *
 * - Global error boundary
 * - Application provider composition
 * - Application root
 * - Accessible skip navigation
 * - Root Suspense fallback
 * - Application routing composition
 *
 * No CAD engine or geometry worker is initialized
 * automatically by this component.
 * ======================================================= */

export const App = memo(function App() {
  return (
    <ApplicationErrorBoundary>
      <ApplicationProvidersRoot />
    </ApplicationErrorBoundary>
  );
});

App.displayName = "JewelCADStudioApp";

/* =========================================================
 * 18. Application configuration validation
 * ======================================================= */

export function validateApplicationConfiguration() {
  const errors = [];

  if (!appConfig || typeof appConfig !== "object") {
    errors.push({
      code: "INVALID_APPLICATION_CONFIG",

      message: "Application configuration is unavailable.",
    });
  }

  const rootIds = Object.values(APP_ROOT_IDS);

  if (new Set(rootIds).size !== rootIds.length) {
    errors.push({
      code: "DUPLICATE_ROOT_IDS",

      message: "Application root IDs must be unique.",
    });
  }

  if (!resolveApplicationName()) {
    errors.push({
      code: "INVALID_APPLICATION_NAME",

      message: "Application name is required.",
    });
  }

  if (!resolveApplicationVersion()) {
    errors.push({
      code: "INVALID_APPLICATION_VERSION",

      message: "Application version is required.",
    });
  }

  return {
    valid: errors.length === 0,

    errors,
  };
}

/* =========================================================
 * 19. Application diagnostics
 *
 * Diagnostics describe the proposed source composition.
 *
 * They do not claim successful local execution,
 * accessibility certification, CAD kernel verification
 * or manufacturing readiness.
 * ======================================================= */

export function getApplicationDiagnostics() {
  const validation = validateApplicationConfiguration();

  return {
    version: APP_VERSION,

    metadata: getApplicationMetadata(),

    configuration: validation,

    rootIds: {
      ...APP_ROOT_IDS,
    },

    testIds: {
      ...APP_TEST_IDS,
    },

    architecture: {
      reactRootOwner: "main.jsx",

      providerOwner: "AppProviders.jsx",

      themeOwner: "ThemeContext.jsx",

      workspaceTokenOwner: "theme/workspaceTokens.js",

      routingOwner: "AppRoutes.jsx",

      layoutOwner: "AppLayout.jsx",

      notificationOwner: "AppProviders.jsx",

      applicationRootOwner: "App.jsx",

      createsReactRoot: false,

      createsReduxStore: false,

      createsQueryClient: false,

      createsMaterialUiTheme: false,

      createsNotificationProvider: false,

      createsRouter: false,

      createsGeometryWorker: false,

      initializesCadKernel: false,

      registersGlobalErrorListeners: false,

      modifiesFeatureFlags: false,
    },

    capabilities: {
      centralizedProviderComposition: true,

      centralizedThemeConsumption: true,

      globalErrorBoundaryIncluded: true,

      rootSuspenseIncluded: true,

      reusablePageLoaderIncluded: true,

      accessibleSkipNavigationIncluded: true,

      applicationMountMarkerIncluded: true,

      reducedMotionFallbackIncluded: true,

      rtlDirectionIncluded: true,

      customErrorScreenExported: true,

      customErrorScreenConnected: false,

      additionalDependencies: false,
    },

    verification: {
      originalAppSourceVerified: false,

      originalNamedExportsVerified: false,

      providerContractsVerified: false,

      routerOwnershipVerifiedLocally: false,

      errorBoundaryContractVerified: false,

      pageLoaderContractVerified: false,

      workspaceTokensVerifiedLocally: false,

      notificationHooksVerified: false,

      dashboardIntegrationVerified: false,

      productionBuildVerified: false,

      runtimeMountVerified: false,

      accessibilityVerified: false,

      rtlRenderingVerified: false,

      nativeCadVerified: false,

      manufacturingCertified: false,

      automatedTestingDeferred: true,
    },
  };
}

/* =========================================================
 * 20. Application service
 * ======================================================= */

export const applicationService = Object.freeze({
  version: APP_VERSION,

  rootIds: APP_ROOT_IDS,

  testIds: APP_TEST_IDS,

  defaults: APP_DEFAULTS,

  lifecycleStates: APP_LIFECYCLE_STATES,

  getName: resolveApplicationName,

  getVersion: resolveApplicationVersion,

  getLocale: resolveApplicationLocale,

  normalizeDirection: resolveApplicationDirection,

  isFeatureEnabled: isApplicationFeatureEnabled,

  getFeatureFlags: getApplicationFeatureFlags,

  getCadConfiguration: getApplicationCadConfiguration,

  getMetadata: getApplicationMetadata,

  resolveThemeTokens: resolveApplicationThemeTokens,

  createStyles: createApplicationStyles,

  validateConfiguration: validateApplicationConfiguration,

  getDiagnostics: getApplicationDiagnostics,

  reload: reloadApplication,
});

/* =========================================================
 * 21. Application aliases
 * ======================================================= */

export const JewelCadApp = App;

export const AppRoot = ApplicationRoot;

export const AppContent = ApplicationContent;

export const AppLoadingScreen = ApplicationLoadingScreen;

export const AppErrorScreen = ApplicationErrorScreen;

export const appService = applicationService;

/* =========================================================
 * 22. Default export
 * ======================================================= */

export default App;

/* =========================================================
 * 23. Phase 2 integration limitations
 *
 * 1. Original App.jsx source and complete named exports
 *    were unavailable for independent inspection.
 *
 * 2. Exact preservation of original application lifecycle,
 *    recovery behavior and named exports is unverified.
 *
 * 3. AppProviders, AppRoutes, ErrorBoundary and PageLoader
 *    default export contracts require local confirmation.
 *
 * 4. Router ownership is delegated to the existing
 *    routing architecture. No router is created here.
 *    Verify that exactly one router exists.
 *
 * 5. ErrorBoundary uses its existing built-in fallback.
 *    ApplicationErrorScreen is not connected because the
 *    custom fallback contract remains unverified.
 *
 * 6. The global boundary must support rendering its
 *    fallback without AppProviders. Verify this locally.
 *
 * 7. PageLoader is reused without optional props.
 *    Verify that its default configuration is suitable.
 *
 * 8. NotificationProvider is inherited through AppProviders.
 *    Notification hook contracts remain unverified.
 *
 * 9. Dashboard ActionMenu and FilterBar integrations
 *    still use temporary Material UI adapters.
 *
 * 10. Dashboard destructive confirmation is deferred
 *     until project mutation functionality is implemented.
 *
 * 11. The common/index.js barrel may contain unverified
 *     named re-exports. Resolve all export mismatches.
 *
 * 12. Existing feature flags are read but never modified.
 *
 * 13. Workspace tokens are inherited through theme metadata.
 *     No second workspace theme is created.
 *
 * 14. Full RTL styling depends on the existing Material UI
 *     direction and styling-engine configuration.
 *
 * 15. Reduced motion is respected by application-level
 *     styling and the alternative loading fallback.
 *     Descendant animation behavior requires verification.
 *
 * 16. Existing AppLayout landmark and skip-link behavior
 *     must be checked to avoid duplicate navigation links
 *     or duplicate main-content IDs.
 *
 * 17. No additional dependencies are required.
 *
 * 18. All test and spec files remain deferred.
 *
 * 19. Local implementation, production build, runtime
 *     verification and accessibility checks are pending.
 *
 * 20. Phase 2 source delivery does not establish
 *     production readiness or completed implementation.
 * ======================================================= */

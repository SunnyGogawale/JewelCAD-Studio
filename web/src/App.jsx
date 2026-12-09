// web/src/App.jsx

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useSelector } from 'react-redux';

import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';

import { alpha, useTheme } from '@mui/material/styles';

import DiamondOutlinedIcon from '@mui/icons-material/DiamondOutlined';
import WifiOffRoundedIcon from '@mui/icons-material/WifiOffRounded';
import WifiRoundedIcon from '@mui/icons-material/WifiRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import ArchitectureOutlinedIcon from '@mui/icons-material/ArchitectureOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import appConfig from './config/appConfig.js';

import AppProviders from './providers/AppProviders.jsx';

import AppRoutes, {
  APP_ROUTES_VERSION,
  ROUTER_BASENAME,
  ROUTE_CONFIGURATION_VALIDATION,
} from './routes/AppRoutes.jsx';

/**
 * JewelCAD Studio
 * Phase 1 — Step 1.7.6
 *
 * Application composition:
 *
 * App
 *   AppProviders
 *     ApplicationRoot
 *       ApplicationNetworkStatus
 *       ApplicationMainContent
 *         AppRoutes
 *       ApplicationDevelopmentDiagnostics
 *
 * AppProviders remains responsible for:
 *
 * - Redux store initialization.
 * - TanStack Query initialization.
 * - ThemeContext and Material UI ThemeProvider.
 * - CssBaseline.
 * - Application runtime initialization.
 * - Session synchronization.
 * - Provider-level error handling.
 * - Bootstrap loading and initialization failures.
 * - Runtime service disposal.
 *
 * AppRoutes remains responsible for:
 *
 * - BrowserRouter ownership.
 * - Route registration.
 * - Route-level ErrorBoundary.
 * - Suspense and PageLoader.
 * - Route access protection.
 * - Safe navigation.
 * - Route accessibility and scroll restoration.
 *
 * Implementation decisions:
 *
 * - Do not create duplicate providers or runtime services.
 * - Do not initialize the CAD kernel at application root.
 * - Do not add a second bootstrap loader.
 * - Do not introduce another global ErrorBoundary.
 * - Do not implement the Phase 2 navigation shell prematurely.
 * - Do not initiate authentication or logout requests here.
 * - Do not display fabricated native CAD readiness.
 * - Network availability is a browser connectivity hint,
 *   not proof that the backend is reachable.
 *
 * Verification limitations:
 *
 * - Existing AppProviders runtime and Redux state contracts
 *   require verification against the local project.
 * - Browser integration, linting, production builds and
 *   automated tests have not been executed.
 * - Native OpenCascade operations remain unverified.
 */

/* =========================================================
 * Application version
 * ======================================================= */

export const APP_ROOT_VERSION = '1.0.0';

/* =========================================================
 * Centralized application configuration
 * ======================================================= */

const APPLICATION_NAME = appConfig.app?.name ?? 'JewelCAD Studio';

const APPLICATION_SHORT_NAME = appConfig.app?.shortName ?? 'JewelCAD';

const APPLICATION_VERSION = appConfig.app?.version ?? '0.1.0';

const APPLICATION_ENVIRONMENT = appConfig.app?.environment ?? 'development';

const IS_DEVELOPMENT = appConfig.app?.runtime?.isDevelopment === true;

const IS_PRODUCTION = appConfig.app?.runtime?.isProduction === true;

const CONFIGURED_FEATURES = appConfig.features ?? {};

const APPLICATION_MINIMUM_WIDTH = appConfig.theme?.layout?.minimumViewportWidth ?? 320;

/* =========================================================
 * Application root configuration
 * ======================================================= */

export const APP_ROOT_CONFIG = Object.freeze({
  version: APP_ROOT_VERSION,

  applicationName: APPLICATION_NAME,

  applicationShortName: APPLICATION_SHORT_NAME,

  applicationVersion: APPLICATION_VERSION,

  environment: APPLICATION_ENVIRONMENT,

  minimumViewportWidth: APPLICATION_MINIMUM_WIDTH,

  mainContentId: 'jewelcad-main-content',

  rootElementId: 'jewelcad-application',

  enableNetworkStatus: true,

  enableOfflineNotification: true,

  enableReconnectNotification: true,

  reconnectNotificationDurationMs: 4000,

  enableDevelopmentDiagnostics: IS_DEVELOPMENT && !IS_PRODUCTION,

  developmentDiagnosticsInitiallyExpanded: false,

  enableDocumentLifecycle: true,

  enableRouteLifecycle: true,

  enableSkipLink: true,

  enableGlobalErrorBoundary: false,

  enableAdditionalBootstrapLoader: false,

  initializeCadKernelOnMount: false,

  createAdditionalReduxStore: false,

  createAdditionalThemeProvider: false,

  createAdditionalRouter: false,

  exposeSensitiveDiagnostics: false,
});

/* =========================================================
 * Application network states
 * ======================================================= */

export const APPLICATION_NETWORK_STATUS = Object.freeze({
  UNKNOWN: 'unknown',

  ONLINE: 'online',

  OFFLINE: 'offline',
});

/* =========================================================
 * Application lifecycle states
 * ======================================================= */

export const APPLICATION_LIFECYCLE_STATUS = Object.freeze({
  MOUNTED: 'mounted',

  VISIBLE: 'visible',

  HIDDEN: 'hidden',

  UNKNOWN: 'unknown',
});

/* =========================================================
 * Safe session status values
 * ======================================================= */

const SAFE_SESSION_STATUSES = Object.freeze([
  'idle',

  'unknown',

  'initializing',

  'checking',

  'loading',

  'authenticating',

  'authenticated',

  'unauthenticated',

  'anonymous',

  'synchronizing',

  'expired',

  'failed',

  'error',

  'logging_out',
]);

/* =========================================================
 * Safe CAD runtime status values
 * ======================================================= */

const SAFE_RUNTIME_STATUSES = Object.freeze([
  'idle',

  'unknown',

  'disabled',

  'pending',

  'initializing',

  'loading',

  'checking',

  'ready',

  'available',

  'unavailable',

  'unsupported',

  'busy',

  'running',

  'recovering',

  'failed',

  'error',

  'disposed',

  'terminated',

  'lost',

  'restored',
]);

/* =========================================================
 * Redux selectors
 *
 * The Redux store is provided by AppProviders.
 * No new store is created in this file.
 * ======================================================= */

export function selectApplicationInitialization(state) {
  return state?.app?.initialization ?? null;
}

export function selectApplicationNetwork(state) {
  return state?.app?.network ?? null;
}

export function selectApplicationSession(state) {
  return state?.app?.session ?? null;
}

export function selectApplicationFeatures(state) {
  return state?.app?.features ?? null;
}

export function selectApplicationCadState(state) {
  return state?.app?.cad ?? null;
}

export function selectApplicationThemePreferences(state) {
  return state?.app?.preferences?.theme ?? null;
}

export function selectApplicationAccessibility(state) {
  return state?.app?.preferences?.accessibility ?? null;
}

/* =========================================================
 * Safe status normalization
 * ======================================================= */

function normalizeKnownStatus(
  value,

  allowedStatuses,

  fallback = 'unknown',
) {
  if (typeof value !== 'string') {
    return fallback;
  }

  const normalized = value.trim().toLowerCase();

  return allowedStatuses.includes(normalized) ? normalized : fallback;
}

/* =========================================================
 * Feature flag normalization
 *
 * Runtime flags may disable configured features.
 * They cannot enable functionality disabled by
 * the centralized application configuration.
 * ======================================================= */

export function resolveApplicationFeatures(
  runtimeFeatures,

  configuredFeatures = CONFIGURED_FEATURES,
) {
  const runtimeFlags = runtimeFeatures?.flags ?? runtimeFeatures;

  const resolved = {};

  for (const [name, enabled] of Object.entries(configuredFeatures)) {
    if (typeof enabled !== 'boolean') {
      continue;
    }

    resolved[name] = enabled === true && runtimeFlags?.[name] !== false;
  }

  return Object.freeze(resolved);
}

/* =========================================================
 * Feature flag statistics
 * ======================================================= */

export function getApplicationFeatureStatistics(features) {
  const flags = Object.values(features ?? {}).filter((value) => typeof value === 'boolean');

  const enabled = flags.filter((value) => value === true).length;

  return {
    total: flags.length,

    enabled,

    disabled: flags.length - enabled,
  };
}

/* =========================================================
 * Network state normalization
 *
 * Redux is the primary application network state.
 * navigator.onLine is used only as a fallback.
 * ======================================================= */

export function resolveApplicationNetworkStatus(
  network,

  browserOnline,
) {
  if (network?.online === false || network?.isOnline === false || network?.status === 'offline') {
    return APPLICATION_NETWORK_STATUS.OFFLINE;
  }

  if (network?.online === true || network?.isOnline === true || network?.status === 'online') {
    return APPLICATION_NETWORK_STATUS.ONLINE;
  }

  if (browserOnline === false) {
    return APPLICATION_NETWORK_STATUS.OFFLINE;
  }

  if (browserOnline === true) {
    return APPLICATION_NETWORK_STATUS.ONLINE;
  }

  return APPLICATION_NETWORK_STATUS.UNKNOWN;
}

/* =========================================================
 * Browser connectivity fallback
 *
 * Does not register duplicate online/offline listeners.
 * AppProviders owns the network event lifecycle.
 * ======================================================= */

export function getBrowserConnectivityHint() {
  if (typeof navigator === 'undefined' || typeof navigator.onLine !== 'boolean') {
    return undefined;
  }

  return navigator.onLine;
}

/* =========================================================
 * Safe session normalization
 *
 * Never exposes:
 *
 * - User identifiers.
 * - Organization identifiers.
 * - Email addresses.
 * - Authentication credentials.
 * - Session tokens.
 * - Permission payloads.
 * ======================================================= */

export function normalizeApplicationSession(session) {
  const status = normalizeKnownStatus(
    session?.status,

    SAFE_SESSION_STATUSES,
  );

  const authenticated =
    status === 'authenticated' && Boolean(session?.user?.id) && session?.user?.status === 'active';

  const synchronizing = [
    'initializing',

    'checking',

    'loading',

    'authenticating',

    'synchronizing',
  ].includes(status);

  const generation =
    Number.isSafeInteger(session?.generation) && session.generation >= 0 ? session.generation : 0;

  return {
    status,

    authenticated,

    synchronizing,

    expired: status === 'expired',

    generation,
  };
}

/* =========================================================
 * Initialization status
 *
 * Presentation only.
 * Initialization remains owned by AppProviders.
 * ======================================================= */

export function normalizeInitializationStatus(initialization) {
  const status = normalizeKnownStatus(
    initialization?.status,

    [
      'idle',

      'pending',

      'initializing',

      'loading',

      'ready',

      'initialized',

      'completed',

      'failed',

      'error',
    ],
  );

  const initialized =
    initialization?.initialized === true ||
    initialization?.isInitialized === true ||
    initialization?.ready === true ||
    ['ready', 'initialized', 'completed'].includes(status);

  return {
    status,

    initialized,

    failed: status === 'failed' || status === 'error',
  };
}

/* =========================================================
 * CAD diagnostics normalization
 *
 * Transport readiness is not native kernel readiness.
 * Native readiness is not manufacturing certification.
 * ======================================================= */

export function normalizeApplicationCadStatus(cadState) {
  const kernel = cadState?.kernel ?? {};

  const worker = cadState?.worker ?? {};

  const webgl = cadState?.webgl ?? {};

  const kernelStatus = normalizeKnownStatus(
    kernel.status,

    SAFE_RUNTIME_STATUSES,
  );

  const workerStatus = normalizeKnownStatus(
    worker.status,

    SAFE_RUNTIME_STATUSES,
  );

  const webglStatus = normalizeKnownStatus(
    webgl.status,

    SAFE_RUNTIME_STATUSES,
  );

  const workerTransportReady =
    worker.transportReady === true || worker.ready === true || workerStatus === 'ready';

  const nativeKernelReady =
    kernel.nativeReady === true &&
    (kernel.verified === true || kernel.nativeKernel?.verified === true) &&
    ['ready', 'busy', 'running'].includes(kernelStatus);

  const webgl2Supported =
    typeof webgl.webgl2Supported === 'boolean'
      ? webgl.webgl2Supported
      : typeof webgl.supported === 'boolean' && webgl.version === 2
        ? webgl.supported
        : null;

  return {
    kernelStatus,

    workerStatus,

    webglStatus,

    workerTransportReady,

    nativeKernelReady,

    webgl2Supported,

    // Phase 1 does not establish manufacturing certification.
    manufacturingCertified: false,

    productionExportVerified: false,
  };
}

/* =========================================================
 * Application theme normalization
 * ======================================================= */

export function resolveApplicationAppearance({
  theme,

  themePreferences,

  accessibility,

  systemReducedMotion = false,
}) {
  const mode = theme?.palette?.mode === 'dark' ? 'dark' : 'light';

  const preference = accessibility?.reducedMotion;

  const reducedMotion =
    systemReducedMotion ||
    preference === true ||
    preference === 'always' ||
    preference === 'reduce' ||
    theme?.jewelcad?.metadata?.reducedMotion === true ||
    themePreferences?.animationsEnabled === false;

  const highContrast =
    accessibility?.highContrast === true || theme?.jewelcad?.metadata?.highContrast === true;

  return {
    mode,

    reducedMotion,

    highContrast,

    animationsEnabled: !reducedMotion && themePreferences?.animationsEnabled !== false,
  };
}

/* =========================================================
 * Safe application diagnostics
 *
 * Contains only non-sensitive application metadata.
 * ======================================================= */

export function createApplicationDiagnostics({
  initialization = null,

  network = null,

  session = null,

  features = CONFIGURED_FEATURES,

  cadState = null,

  appearance = {
    mode: 'light',

    reducedMotion: false,

    highContrast: false,
  },

  browserOnline,
} = {}) {
  const featureStatistics = getApplicationFeatureStatistics(features);

  const normalizedSession = normalizeApplicationSession(session);

  const initializationStatus = normalizeInitializationStatus(initialization);

  const cadStatus = normalizeApplicationCadStatus(cadState);

  return {
    application: {
      name: APPLICATION_NAME,

      version: APPLICATION_VERSION,

      rootVersion: APP_ROOT_VERSION,

      environment: APPLICATION_ENVIRONMENT,
    },

    initialization: initializationStatus,

    network: {
      status: resolveApplicationNetworkStatus(
        network,

        browserOnline,
      ),

      backendReachabilityVerified: false,
    },

    session: {
      status: normalizedSession.status,

      authenticated: normalizedSession.authenticated,

      synchronizing: normalizedSession.synchronizing,

      expired: normalizedSession.expired,
    },

    features: featureStatistics,

    routing: {
      version: APP_ROUTES_VERSION,

      configurationValid: ROUTE_CONFIGURATION_VALIDATION.valid === true,
    },

    appearance: {
      mode: appearance.mode === 'dark' ? 'dark' : 'light',

      reducedMotion: appearance.reducedMotion === true,

      highContrast: appearance.highContrast === true,
    },

    cad: cadStatus,

    verification: {
      browserIntegrationVerified: false,

      manufacturingCertified: false,

      productionExportVerified: false,
    },
  };
}

/* =========================================================
 * Application snapshot hook
 *
 * Reads centralized Redux state and inherited theme.
 * Does not initialize or mutate runtime services.
 * ======================================================= */

export function useApplicationRootSnapshot() {
  const theme = useTheme();

  const initialization = useSelector(selectApplicationInitialization);

  const network = useSelector(selectApplicationNetwork);

  const session = useSelector(selectApplicationSession);

  const runtimeFeatures = useSelector(selectApplicationFeatures);

  const cadState = useSelector(selectApplicationCadState);

  const themePreferences = useSelector(selectApplicationThemePreferences);

  const accessibility = useSelector(selectApplicationAccessibility);

  const systemReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)', {
    noSsr: true,
  });

  const features = useMemo(() => resolveApplicationFeatures(runtimeFeatures), [runtimeFeatures]);

  const appearance = useMemo(
    () =>
      resolveApplicationAppearance({
        theme,

        themePreferences,

        accessibility,

        systemReducedMotion,
      }),
    [theme, themePreferences, accessibility, systemReducedMotion],
  );

  const browserOnline = getBrowserConnectivityHint();

  const diagnostics = useMemo(
    () =>
      createApplicationDiagnostics({
        initialization,

        network,

        session,

        features,

        cadState,

        appearance,

        browserOnline,
      }),
    [initialization, network, session, features, cadState, appearance, browserOnline],
  );

  return {
    features,

    appearance,

    diagnostics,

    networkStatus: diagnostics.network.status,

    session: normalizeApplicationSession(session),

    initialization: diagnostics.initialization,
  };
}

/* =========================================================
 * Document lifecycle
 *
 * AppProviders manages document theme and color scheme.
 * AppRoutes manages route-specific document titles.
 *
 * This hook manages only the application-mounted marker.
 * ======================================================= */

export function useApplicationDocumentLifecycle({ enabled = true } = {}) {
  useEffect(() => {
    if (!enabled || typeof document === 'undefined') {
      return undefined;
    }

    const root = document.documentElement;

    const attributeName = 'data-jewelcad-mounted';

    const previousValue = root.getAttribute(attributeName);

    root.setAttribute(
      attributeName,

      'true',
    );

    return () => {
      if (root.getAttribute(attributeName) !== 'true') {
        return;
      }

      if (previousValue === null) {
        root.removeAttribute(attributeName);
      } else {
        root.setAttribute(
          attributeName,

          previousValue,
        );
      }
    };
  }, [enabled]);
}

/* =========================================================
 * Network notification controller
 *
 * Offline notification:
 * - Remains visible while offline.
 * - Can be dismissed.
 * - Reappears after a new offline transition.
 *
 * Reconnection notification:
 * - Appears only after offline -> online.
 * - Automatically disappears.
 * - Does not claim backend connectivity.
 * ======================================================= */

export function useApplicationNetworkNotification({
  networkStatus,

  enabled = true,

  reconnectDurationMs = APP_ROOT_CONFIG.reconnectNotificationDurationMs,
}) {
  const previousStatusRef = useRef(APPLICATION_NETWORK_STATUS.UNKNOWN);

  const timerRef = useRef(null);

  const [notification, setNotification] = useState(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);

      timerRef.current = null;
    }
  }, []);

  const dismiss = useCallback(() => {
    clearTimer();

    setNotification(null);
  }, [clearTimer]);

  useEffect(() => {
    clearTimer();

    const previousStatus = previousStatusRef.current;

    previousStatusRef.current = networkStatus;

    if (!enabled) {
      setNotification(null);

      return undefined;
    }

    if (networkStatus === APPLICATION_NETWORK_STATUS.OFFLINE) {
      setNotification('offline');

      return undefined;
    }

    if (
      networkStatus === APPLICATION_NETWORK_STATUS.ONLINE &&
      previousStatus === APPLICATION_NETWORK_STATUS.OFFLINE
    ) {
      setNotification('reconnected');

      const duration = Number.isFinite(reconnectDurationMs)
        ? Math.max(
            0,

            reconnectDurationMs,
          )
        : 4000;

      timerRef.current = setTimeout(() => {
        setNotification(null);

        timerRef.current = null;
      }, duration);

      return clearTimer;
    }

    setNotification(null);

    return undefined;
  }, [enabled, networkStatus, reconnectDurationMs, clearTimer]);

  useEffect(
    () => clearTimer,

    [clearTimer],
  );

  return {
    notification,

    visible: notification !== null,

    dismiss,
  };
}

/* =========================================================
 * Network notification presentation
 *
 * Reusable without Redux.
 * ======================================================= */

export function ApplicationNetworkStatusView({
  notification = null,

  onDismiss,

  reducedMotion = false,
}) {
  const offline = notification === 'offline';

  const reconnected = notification === 'reconnected';

  if (!offline && !reconnected) {
    return null;
  }

  const title = offline ? 'You appear to be offline' : 'Network connection restored';

  const message = offline
    ? 'Some network-dependent features may be unavailable. Avoid closing unsaved work.'
    : 'Your browser reports an active network connection. Server availability has not been verified.';

  return (
    <Box
      data-testid="jewelcad-network-status"
      sx={{
        width: '100%',

        flexShrink: 0,

        px: {
          xs: 1.5,

          sm: 2,

          md: 3,
        },

        pt: 1.5,

        boxSizing: 'border-box',
      }}
    >
      <Alert
        severity={offline ? 'warning' : 'success'}
        variant="outlined"
        role={offline ? 'alert' : 'status'}
        aria-live={offline ? 'assertive' : 'polite'}
        icon={offline ? <WifiOffRoundedIcon /> : <WifiRoundedIcon />}
        action={
          typeof onDismiss === 'function' ? (
            <IconButton
              size="small"
              color="inherit"
              aria-label="Dismiss network notification"
              onClick={onDismiss}
              sx={{
                minWidth: 40,

                minHeight: 40,
              }}
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          ) : undefined
        }
        sx={{
          borderRadius: 2,

          alignItems: 'center',

          backgroundColor: 'background.paper',

          transition: reducedMotion ? 'none' : undefined,

          '& .MuiAlert-message': {
            minWidth: 0,

            width: '100%',
          },

          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
          },
        }}
      >
        <Stack spacing={0.25}>
          <Typography variant="subtitle2" fontWeight={700}>
            {title}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              overflowWrap: 'anywhere',
            }}
          >
            {message}
          </Typography>
        </Stack>
      </Alert>
    </Box>
  );
}

/* =========================================================
 * Connected network status
 * ======================================================= */

export function ApplicationNetworkStatus({
  networkStatus,

  enabled = APP_ROOT_CONFIG.enableNetworkStatus,

  reducedMotion = false,
}) {
  const {
    notification,

    dismiss,
  } = useApplicationNetworkNotification({
    networkStatus,

    enabled,
  });

  const visibleNotification =
    notification === 'offline' && !APP_ROOT_CONFIG.enableOfflineNotification
      ? null
      : notification === 'reconnected' && !APP_ROOT_CONFIG.enableReconnectNotification
        ? null
        : notification;

  return (
    <ApplicationNetworkStatusView
      notification={visibleNotification}
      onDismiss={dismiss}
      reducedMotion={reducedMotion}
    />
  );
}

/* =========================================================
 * Diagnostic status formatting
 * ======================================================= */

export function formatDiagnosticStatus(value) {
  if (typeof value !== 'string') {
    return 'Unknown';
  }

  return value.replace(/[_-]+/g, ' ').replace(
    /\b\w/g,

    (character) => character.toUpperCase(),
  );
}

/* =========================================================
 * Diagnostic rows
 *
 * Only fixed labels and normalized values are rendered.
 * ======================================================= */

export function getApplicationDiagnosticRows(diagnostics) {
  const {
    application,

    initialization,

    network,

    session,

    features,

    routing,

    appearance,

    cad,
  } = diagnostics;

  return [
    {
      id: 'application-version',

      label: 'Application version',

      value: application.version,

      status: 'neutral',
    },

    {
      id: 'environment',

      label: 'Environment',

      value: formatDiagnosticStatus(application.environment),

      status: 'neutral',
    },

    {
      id: 'initialization',

      label: 'Application initialization',

      value: formatDiagnosticStatus(initialization.status),

      status: initialization.failed ? 'error' : initialization.initialized ? 'success' : 'neutral',
    },

    {
      id: 'network',

      label: 'Browser connectivity',

      value: formatDiagnosticStatus(network.status),

      status:
        network.status === 'offline'
          ? 'warning'
          : network.status === 'online'
            ? 'success'
            : 'neutral',
    },

    {
      id: 'session',

      label: 'Session status',

      value: formatDiagnosticStatus(session.status),

      status: session.expired ? 'warning' : 'neutral',
    },

    {
      id: 'features',

      label: 'Enabled configuration flags',

      value: `${features.enabled} / ${features.total}`,

      status: 'neutral',
    },

    {
      id: 'routing',

      label: 'Route configuration',

      value: routing.configurationValid ? 'Valid' : 'Invalid',

      status: routing.configurationValid ? 'success' : 'error',
    },

    {
      id: 'theme',

      label: 'Theme mode',

      value: formatDiagnosticStatus(appearance.mode),

      status: 'neutral',
    },

    {
      id: 'motion',

      label: 'Reduced motion',

      value: appearance.reducedMotion ? 'Enabled' : 'Disabled',

      status: 'neutral',
    },

    {
      id: 'webgl',

      label: 'WebGL2 support',

      value:
        cad.webgl2Supported === true
          ? 'Reported supported'
          : cad.webgl2Supported === false
            ? 'Reported unsupported'
            : 'Not verified',

      status: cad.webgl2Supported === false ? 'warning' : 'neutral',
    },

    {
      id: 'worker',

      label: 'Geometry worker transport',

      value: cad.workerTransportReady ? 'Reported ready' : formatDiagnosticStatus(cad.workerStatus),

      status: cad.workerTransportReady ? 'success' : 'neutral',
    },

    {
      id: 'kernel',

      label: 'CAD kernel status',

      value: formatDiagnosticStatus(cad.kernelStatus),

      status: cad.kernelStatus === 'failed' || cad.kernelStatus === 'error' ? 'error' : 'neutral',
    },

    {
      id: 'native-geometry',

      label: 'Native CAD readiness',

      value: cad.nativeKernelReady ? 'Runtime reports verified' : 'Not verified',

      status: cad.nativeKernelReady ? 'success' : 'neutral',
    },

    {
      id: 'manufacturing',

      label: 'Manufacturing certification',

      value: 'Not established',

      status: 'neutral',
    },

    {
      id: 'production-export',

      label: 'Production export verification',

      value: 'Pending',

      status: 'neutral',
    },
  ];
}

/* =========================================================
 * Diagnostic status indicator
 * ======================================================= */

function DiagnosticStatusIndicator({ status = 'neutral' }) {
  const theme = useTheme();

  const colors = {
    success: theme.palette.success.main,

    warning: theme.palette.warning.main,

    error: theme.palette.error.main,

    neutral: theme.palette.text.disabled,
  };

  return (
    <Box
      aria-hidden="true"
      sx={{
        width: 8,

        height: 8,

        flexShrink: 0,

        borderRadius: '50%',

        backgroundColor: colors[status] ?? colors.neutral,

        '@media (forced-colors: active)': {
          backgroundColor: 'CanvasText',
        },
      }}
    />
  );
}

/* =========================================================
 * Development diagnostics panel
 *
 * Disabled in production.
 * No raw errors, environment variables, credentials,
 * user information or project geometry are displayed.
 * ======================================================= */

export function ApplicationDevelopmentDiagnostics({
  diagnostics,

  enabled = APP_ROOT_CONFIG.enableDevelopmentDiagnostics,

  initiallyExpanded = APP_ROOT_CONFIG.developmentDiagnosticsInitiallyExpanded,

  reducedMotion = false,
}) {
  const theme = useTheme();

  const [expanded, setExpanded] = useState(initiallyExpanded);

  const toggleExpanded = useCallback(() => {
    setExpanded((previous) => !previous);
  }, []);

  if (!enabled || !IS_DEVELOPMENT || IS_PRODUCTION || !diagnostics) {
    return null;
  }

  const rows = getApplicationDiagnosticRows(diagnostics);

  return (
    <Box
      component="aside"
      aria-label="Application development diagnostics"
      data-testid="jewelcad-development-diagnostics"
      sx={{
        width: '100%',

        px: {
          xs: 1.5,

          sm: 2,

          md: 3,
        },

        pb: 2,

        boxSizing: 'border-box',
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 2.5,

          overflow: 'hidden',

          backgroundImage: 'none',
        }}
      >
        <Button
          fullWidth
          color="inherit"
          onClick={toggleExpanded}
          aria-expanded={expanded}
          aria-controls="jewelcad-diagnostic-content"
          sx={{
            display: 'flex',

            justifyContent: 'space-between',

            alignItems: 'center',

            minHeight: 52,

            px: 2,

            py: 1,

            borderRadius: 0,

            textTransform: 'none',

            textAlign: 'left',

            backgroundColor: alpha(
              theme.palette.primary.main,

              0.025,
            ),

            '&:focus-visible': {
              outline: `2px solid ${theme.palette.primary.main}`,

              outlineOffset: -3,
            },
          }}
        >
          <Stack
            direction="row"
            spacing={1.25}
            alignItems="center"
            sx={{
              minWidth: 0,
            }}
          >
            <BugReportOutlinedIcon color="primary" fontSize="small" aria-hidden="true" />

            <Box
              sx={{
                minWidth: 0,
              }}
            >
              <Typography variant="subtitle2" fontWeight={700}>
                Development Diagnostics
              </Typography>

              <Typography variant="caption" color="text.secondary">
                Phase 1 · Foundation
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label="Development"
              size="small"
              variant="outlined"
              sx={{
                display: {
                  xs: 'none',

                  sm: 'inline-flex',
                },
              }}
            />

            {expanded ? <ExpandLessRoundedIcon /> : <ExpandMoreRoundedIcon />}
          </Stack>
        </Button>

        <Collapse in={expanded} timeout={reducedMotion ? 0 : 'auto'} unmountOnExit>
          <Box
            id="jewelcad-diagnostic-content"
            sx={{
              p: {
                xs: 2,

                md: 2.5,
              },
            }}
          >
            <Box
              component="dl"
              sx={{
                display: 'grid',

                gridTemplateColumns: {
                  xs: 'minmax(0, 1fr)',

                  sm: 'repeat(2, minmax(0, 1fr))',

                  lg: 'repeat(3, minmax(0, 1fr))',
                },

                gap: 1.5,

                m: 0,
              }}
            >
              {rows.map((row) => (
                <Paper
                  key={row.id}
                  variant="outlined"
                  sx={{
                    p: 1.5,

                    minWidth: 0,

                    borderRadius: 2,

                    backgroundColor: 'background.default',

                    backgroundImage: 'none',
                  }}
                >
                  <Typography component="dt" variant="caption" color="text.secondary">
                    {row.label}
                  </Typography>

                  <Stack
                    component="dd"
                    direction="row"
                    alignItems="center"
                    spacing={0.75}
                    sx={{
                      m: 0,

                      mt: 0.75,

                      minWidth: 0,
                    }}
                  >
                    <DiagnosticStatusIndicator status={row.status} />

                    <Typography
                      variant="body2"
                      fontWeight={600}
                      sx={{
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {row.value}
                    </Typography>
                  </Stack>
                </Paper>
              ))}
            </Box>

            <Alert
              severity="info"
              variant="outlined"
              icon={<InfoOutlinedIcon />}
              sx={{
                mt: 2,

                borderRadius: 2,
              }}
            >
              Configuration flags and runtime status do not establish that CAD modelling, exact
              B-rep geometry, manufacturing validation or production export are operational.
            </Alert>
          </Box>
        </Collapse>
      </Paper>
    </Box>
  );
}

/* =========================================================
 * Optional application footer
 *
 * Disabled by default to avoid duplicating existing
 * page branding or the future Phase 2 application shell.
 * ======================================================= */

export function ApplicationFoundationFooter({
  diagnostics,

  enabled = false,
}) {
  if (!enabled) {
    return null;
  }

  const networkStatus = diagnostics?.network?.status ?? APPLICATION_NETWORK_STATUS.UNKNOWN;

  const online = networkStatus === APPLICATION_NETWORK_STATUS.ONLINE;

  const offline = networkStatus === APPLICATION_NETWORK_STATUS.OFFLINE;

  const networkLabel = online
    ? 'Browser online'
    : offline
      ? 'Browser offline'
      : 'Connectivity unknown';

  return (
    <Box
      component="footer"
      sx={{
        width: '100%',

        flexShrink: 0,

        borderTop: 1,

        borderColor: 'divider',

        backgroundColor: 'background.paper',

        px: {
          xs: 2,

          md: 3,
        },

        py: 1.5,
      }}
    >
      <Stack
        direction={{
          xs: 'column',

          sm: 'row',
        }}
        alignItems="center"
        justifyContent="space-between"
        spacing={1.5}
      >
        <Stack direction="row" spacing={0.75} alignItems="center">
          <DiamondOutlinedIcon
            color="primary"
            aria-hidden="true"
            sx={{
              fontSize: 18,
            }}
          />

          <Typography variant="caption" color="text.secondary">
            {APPLICATION_NAME}
            {' · v'}
            {APPLICATION_VERSION}
          </Typography>
        </Stack>

        <Stack
          direction="row"
          alignItems="center"
          spacing={1.5}
          flexWrap="wrap"
          justifyContent="center"
        >
          <Stack direction="row" spacing={0.5} alignItems="center">
            <ArchitectureOutlinedIcon
              aria-hidden="true"
              sx={{
                fontSize: 15,

                color: 'text.secondary',
              }}
            />

            <Typography variant="caption" color="text.secondary">
              Foundation Release
            </Typography>
          </Stack>

          <Divider orientation="vertical" flexItem />

          <Tooltip title="Browser connectivity is not a backend health check.">
            <Stack direction="row" alignItems="center" spacing={0.5}>
              {online ? (
                <CheckCircleOutlineRoundedIcon
                  color="success"
                  sx={{
                    fontSize: 15,
                  }}
                />
              ) : offline ? (
                <WifiOffRoundedIcon
                  color="warning"
                  sx={{
                    fontSize: 15,
                  }}
                />
              ) : (
                <InfoOutlinedIcon
                  sx={{
                    fontSize: 15,

                    color: 'text.secondary',
                  }}
                />
              )}

              <Typography variant="caption" color="text.secondary">
                {networkLabel}
              </Typography>
            </Stack>
          </Tooltip>
        </Stack>
      </Stack>
    </Box>
  );
}

/* =========================================================
 * Application root styles
 *
 * All colors are inherited from the centralized
 * Material UI theme.
 * ======================================================= */

export function getApplicationRootStyles({ appearance } = {}) {
  return {
    root: {
      width: '100%',

      minWidth: 0,

      minHeight: '100vh',

      display: 'flex',

      flexDirection: 'column',

      position: 'relative',

      isolation: 'isolate',

      backgroundColor: 'background.default',

      color: 'text.primary',

      boxSizing: 'border-box',

      overflowWrap: 'break-word',

      '@supports (min-height: 100dvh)': {
        minHeight: '100dvh',
      },

      ...(appearance?.reducedMotion
        ? {
            scrollBehavior: 'auto',
          }
        : {}),

      '@media (prefers-reduced-motion: reduce)': {
        scrollBehavior: 'auto',
      },

      '@media (forced-colors: active)': {
        forcedColorAdjust: 'auto',
      },
    },

    main: {
      width: '100%',

      minWidth: 0,

      flex: '1 0 auto',

      display: 'flex',

      flexDirection: 'column',

      position: 'relative',

      outline: 'none',

      boxSizing: 'border-box',
    },

    routeContainer: {
      width: '100%',

      minWidth: 0,

      flex: 1,

      display: 'flex',

      flexDirection: 'column',
    },
  };
}

/* =========================================================
 * Accessible main content
 *
 * AppRoutes provides the skip navigation link and
 * route-specific heading focus management.
 * ======================================================= */

export function ApplicationMainContent({
  children,

  styles,
}) {
  return (
    <Box
      component="main"
      id={APP_ROOT_CONFIG.mainContentId}
      tabIndex={-1}
      aria-label="Application content"
      data-testid="jewelcad-main-content"
      sx={styles}
    >
      {children}
    </Box>
  );
}

/* =========================================================
 * Reusable application root presentation
 *
 * This component does not require Redux or Router.
 * It can be rendered independently with a test theme.
 * ======================================================= */

export function ApplicationRootView({
  children,

  snapshot,

  enableNetworkStatus = APP_ROOT_CONFIG.enableNetworkStatus,

  enableDevelopmentDiagnostics = APP_ROOT_CONFIG.enableDevelopmentDiagnostics,

  enableFooter = false,
}) {
  const styles = getApplicationRootStyles({
    appearance: snapshot.appearance,
  });

  return (
    <Box
      id={APP_ROOT_CONFIG.rootElementId}
      className="jc-application-root"
      data-testid="jewelcad-application-root"
      data-app-version={APPLICATION_VERSION}
      data-app-environment={APPLICATION_ENVIRONMENT}
      data-network-status={snapshot.networkStatus}
      data-reduced-motion={snapshot.appearance.reducedMotion ? 'true' : 'false'}
      sx={styles.root}
    >
      {enableNetworkStatus && (
        <ApplicationNetworkStatus
          networkStatus={snapshot.networkStatus}
          reducedMotion={snapshot.appearance.reducedMotion}
        />
      )}

      <ApplicationMainContent styles={styles.main}>
        <Box sx={styles.routeContainer}>{children}</Box>
      </ApplicationMainContent>

      <ApplicationDevelopmentDiagnostics
        diagnostics={snapshot.diagnostics}
        enabled={enableDevelopmentDiagnostics && snapshot.features.devtools !== false}
        reducedMotion={snapshot.appearance.reducedMotion}
      />

      <ApplicationFoundationFooter diagnostics={snapshot.diagnostics} enabled={enableFooter} />
    </Box>
  );
}

/* =========================================================
 * Connected application root
 *
 * Rendered only after AppProviders permits application
 * content to mount.
 *
 * No additional initialization gate is introduced.
 * ======================================================= */

export function ApplicationRoot({
  routeProps = {},

  enableNetworkStatus = APP_ROOT_CONFIG.enableNetworkStatus,

  enableDevelopmentDiagnostics = APP_ROOT_CONFIG.enableDevelopmentDiagnostics,

  enableDocumentLifecycle = APP_ROOT_CONFIG.enableDocumentLifecycle,

  enableFooter = false,

  children,
}) {
  const snapshot = useApplicationRootSnapshot();

  useApplicationDocumentLifecycle({
    enabled: enableDocumentLifecycle,
  });

  const resolvedRouteProps = {
    ...routeProps,

    basename: routeProps.basename ?? ROUTER_BASENAME,

    enableSkipLink: routeProps.enableSkipLink ?? APP_ROOT_CONFIG.enableSkipLink,

    enableRouteLifecycle: routeProps.enableRouteLifecycle ?? APP_ROOT_CONFIG.enableRouteLifecycle,
  };

  return (
    <ApplicationRootView
      snapshot={snapshot}
      enableNetworkStatus={enableNetworkStatus}
      enableDevelopmentDiagnostics={enableDevelopmentDiagnostics}
      enableFooter={enableFooter}
    >
      {children ?? <AppRoutes {...resolvedRouteProps} />}
    </ApplicationRootView>
  );
}

/* =========================================================
 * Application provider configuration
 *
 * The existing AppProviders component owns the
 * provider hierarchy and runtime lifecycle.
 * ======================================================= */

export function resolveApplicationProviderProps(providerProps = {}) {
  return {
    ...providerProps,

    enableCssBaseline: providerProps.enableCssBaseline !== false,

    synchronizeDocument: providerProps.synchronizeDocument !== false,

    synchronizeSystemPreferences: providerProps.synchronizeSystemPreferences !== false,

    synchronizeThemeColor: providerProps.synchronizeThemeColor !== false,

    responsiveTypography: providerProps.responsiveTypography !== false,

    enableDevtools:
      IS_DEVELOPMENT &&
      !IS_PRODUCTION &&
      CONFIGURED_FEATURES.devtools === true &&
      providerProps.enableDevtools !== false,

    direction: providerProps.direction === 'rtl' ? 'rtl' : 'ltr',
  };
}

/* =========================================================
 * Application root component
 *
 * main.jsx must render App directly.
 *
 * Do not wrap App in another:
 *
 * - Redux Provider.
 * - QueryClientProvider.
 * - Material UI ThemeProvider.
 * - AppProviders.
 * - BrowserRouter.
 * - Global ErrorBoundary.
 *
 * React.StrictMode may be applied by main.jsx.
 * ======================================================= */

export function App({
  runtime,

  providerProps = {},

  routeProps = {},

  enableNetworkStatus = APP_ROOT_CONFIG.enableNetworkStatus,

  enableDevelopmentDiagnostics = APP_ROOT_CONFIG.enableDevelopmentDiagnostics,

  enableDocumentLifecycle = APP_ROOT_CONFIG.enableDocumentLifecycle,

  enableFooter = false,
} = {}) {
  const resolvedProviderProps = resolveApplicationProviderProps(providerProps);

  return (
    <AppProviders {...resolvedProviderProps} runtime={runtime ?? resolvedProviderProps.runtime}>
      <ApplicationRoot
        routeProps={routeProps}
        enableNetworkStatus={enableNetworkStatus}
        enableDevelopmentDiagnostics={enableDevelopmentDiagnostics}
        enableDocumentLifecycle={enableDocumentLifecycle}
        enableFooter={enableFooter}
      />
    </AppProviders>
  );
}

/* =========================================================
 * Isolated application test snapshot
 *
 * Synthetic test data only.
 * Never used as live runtime diagnostics.
 * ======================================================= */

export function createApplicationTestSnapshot({
  networkStatus = APPLICATION_NETWORK_STATUS.UNKNOWN,

  sessionStatus = 'unknown',

  mode = 'light',

  reducedMotion = false,

  highContrast = false,

  features = {},

  initialization = {
    status: 'unknown',
  },

  cadState = {},
} = {}) {
  const resolvedFeatures = resolveApplicationFeatures(features);

  const appearance = {
    mode: mode === 'dark' ? 'dark' : 'light',

    reducedMotion: reducedMotion === true,

    highContrast: highContrast === true,

    animationsEnabled: reducedMotion !== true,
  };

  const session = {
    status: sessionStatus,

    generation: 0,
  };

  const diagnostics = createApplicationDiagnostics({
    initialization,

    network: {
      status: networkStatus,
    },

    session,

    features: resolvedFeatures,

    cadState,

    appearance,
  });

  return {
    features: resolvedFeatures,

    appearance,

    diagnostics,

    networkStatus: diagnostics.network.status,

    session: normalizeApplicationSession(session),

    initialization: diagnostics.initialization,
  };
}

/* =========================================================
 * Isolated application presentation test component
 *
 * Requires only a Material UI test theme.
 * Does not initialize the real application runtime.
 * ======================================================= */

export function TestApplicationRootView({
  snapshot = createApplicationTestSnapshot(),

  children,

  enableNetworkStatus = true,

  enableDevelopmentDiagnostics = false,

  enableFooter = false,
}) {
  return (
    <ApplicationRootView
      snapshot={snapshot}
      enableNetworkStatus={enableNetworkStatus}
      enableDevelopmentDiagnostics={enableDevelopmentDiagnostics}
      enableFooter={enableFooter}
    >
      {children ?? (
        <Box
          data-testid="jewelcad-test-content"
          sx={{
            p: 2,
          }}
        >
          <Typography component="h1" variant="h5">
            Application Test Content
          </Typography>
        </Box>
      )}
    </ApplicationRootView>
  );
}

/* =========================================================
 * Isolated connected application test component
 *
 * An isolated runtime must be supplied by the test harness.
 * Does not silently create or use the production singleton.
 * ======================================================= */

export function TestApp({
  runtime,

  providerProps = {},

  routeProps = {},

  children,
}) {
  if (!runtime) {
    throw new Error('TestApp requires an isolated application runtime.');
  }

  return (
    <AppProviders
      {...providerProps}
      runtime={runtime}
      enableDevtools={false}
      synchronizeDocument={false}
      synchronizeThemeColor={false}
      synchronizeSystemPreferences={false}
    >
      <ApplicationRoot
        routeProps={{
          ...routeProps,

          enableRouteLifecycle: false,

          enableSkipLink: false,
        }}
        enableNetworkStatus={false}
        enableDevelopmentDiagnostics={false}
        enableDocumentLifecycle={false}
        enableFooter={false}
      >
        {children}
      </ApplicationRoot>
    </AppProviders>
  );
}

/* =========================================================
 * Application configuration validation
 *
 * Local configuration checks only.
 * Does not execute browser or CAD integration tests.
 * ======================================================= */

export function validateApplicationRootConfiguration() {
  const errors = [];

  if (typeof APPLICATION_NAME !== 'string' || APPLICATION_NAME.trim().length === 0) {
    errors.push('Application name is missing.');
  }

  if (typeof APPLICATION_VERSION !== 'string' || APPLICATION_VERSION.trim().length === 0) {
    errors.push('Application version is missing.');
  }

  if (!Number.isFinite(APPLICATION_MINIMUM_WIDTH) || APPLICATION_MINIMUM_WIDTH <= 0) {
    errors.push('Minimum viewport width is invalid.');
  }

  if (APP_ROOT_CONFIG.createAdditionalReduxStore) {
    errors.push('Duplicate Redux stores are prohibited.');
  }

  if (APP_ROOT_CONFIG.createAdditionalThemeProvider) {
    errors.push('Duplicate theme providers are prohibited.');
  }

  if (APP_ROOT_CONFIG.createAdditionalRouter) {
    errors.push('Duplicate routers are prohibited.');
  }

  if (APP_ROOT_CONFIG.enableGlobalErrorBoundary) {
    errors.push('Global error handling must remain owned by AppProviders.');
  }

  if (APP_ROOT_CONFIG.enableAdditionalBootstrapLoader) {
    errors.push('Duplicate bootstrap loaders are prohibited.');
  }

  if (APP_ROOT_CONFIG.initializeCadKernelOnMount) {
    errors.push('CAD kernel initialization must remain lazy.');
  }

  if (APP_ROOT_CONFIG.exposeSensitiveDiagnostics) {
    errors.push('Sensitive diagnostics must not be exposed.');
  }

  if (IS_PRODUCTION && APP_ROOT_CONFIG.enableDevelopmentDiagnostics) {
    errors.push('Development diagnostics must be disabled in production.');
  }

  if (!ROUTE_CONFIGURATION_VALIDATION.valid) {
    errors.push('Application routing configuration is invalid.');
  }

  return {
    valid: errors.length === 0,

    errors,

    version: APP_ROOT_VERSION,

    browserIntegrationVerified: false,

    nativeCadVerificationCompleted: false,
  };
}

/* =========================================================
 * Isolated application self-checks
 *
 * Executed explicitly by tests.
 * Not executed automatically during application startup.
 * ======================================================= */

export function runApplicationRootSelfChecks() {
  const results = [];

  function record(
    name,

    passed,
  ) {
    results.push({
      name,

      passed: passed === true,
    });
  }

  record(
    'Application root configuration is valid',

    validateApplicationRootConfiguration().valid,
  );

  record(
    'Explicit offline state is preserved',

    resolveApplicationNetworkStatus(
      {
        online: false,
      },

      true,
    ) === APPLICATION_NETWORK_STATUS.OFFLINE,
  );

  record(
    'Browser connectivity fallback is supported',

    resolveApplicationNetworkStatus(
      null,

      true,
    ) === APPLICATION_NETWORK_STATUS.ONLINE,
  );

  record(
    'Missing connectivity data remains unknown',

    resolveApplicationNetworkStatus(
      null,

      undefined,
    ) === APPLICATION_NETWORK_STATUS.UNKNOWN,
  );

  const features = resolveApplicationFeatures(
    {
      cadKernel: true,

      viewport3D: false,
    },

    {
      cadKernel: false,

      viewport3D: true,
    },
  );

  record(
    'Runtime flags cannot enable disabled features',

    features.cadKernel === false,
  );

  record(
    'Runtime flags can disable configured features',

    features.viewport3D === false,
  );

  const missingSession = normalizeApplicationSession(null);

  record(
    'Missing session is not authenticated',

    missingSession.authenticated === false,
  );

  const incompleteSession = normalizeApplicationSession({
    status: 'authenticated',

    user: null,
  });

  record(
    'Incomplete session is not authenticated',

    incompleteSession.authenticated === false,
  );

  const expiredSession = normalizeApplicationSession({
    status: 'expired',
  });

  record(
    'Expired session is identified',

    expiredSession.expired === true,
  );

  const transportOnly = normalizeApplicationCadStatus({
    worker: {
      status: 'ready',

      transportReady: true,
    },

    kernel: {
      status: 'ready',

      nativeReady: false,
    },
  });

  record(
    'Worker readiness does not imply native CAD readiness',

    transportOnly.workerTransportReady === true && transportOnly.nativeKernelReady === false,
  );

  const unverifiedNativeKernel = normalizeApplicationCadStatus({
    kernel: {
      status: 'ready',

      nativeReady: true,

      verified: false,
    },
  });

  record(
    'Unverified native kernel is not reported as verified',

    unverifiedNativeKernel.nativeKernelReady === false,
  );

  record(
    'Manufacturing certification is not assumed',

    transportOnly.manufacturingCertified === false,
  );

  const reducedMotion = resolveApplicationAppearance({
    theme: {
      palette: {
        mode: 'dark',
      },
    },

    themePreferences: {
      animationsEnabled: true,
    },

    accessibility: {},

    systemReducedMotion: true,
  });

  record(
    'System reduced-motion preference is respected',

    reducedMotion.reducedMotion === true && reducedMotion.animationsEnabled === false,
  );

  const safeDiagnostics = createApplicationDiagnostics({
    session: {
      status: 'authenticated',

      user: {
        id: 'private-user-identifier',

        status: 'active',

        email: 'private@example.invalid',
      },

      token: 'private-session-token',
    },
  });

  const serializedDiagnostics = JSON.stringify(safeDiagnostics);

  record(
    'Diagnostics exclude sensitive session data',

    !serializedDiagnostics.includes('private-user-identifier') &&
      !serializedDiagnostics.includes('private@example.invalid') &&
      !serializedDiagnostics.includes('private-session-token'),
  );

  const passed = results.filter((result) => result.passed).length;

  return {
    success: passed === results.length,

    total: results.length,

    passed,

    failed: results.length - passed,

    results,

    browserIntegrationVerified: false,
  };
}

/* =========================================================
 * Public application root utilities
 * ======================================================= */

export const applicationRootService = Object.freeze({
  version: APP_ROOT_VERSION,

  config: APP_ROOT_CONFIG,

  networkStatus: APPLICATION_NETWORK_STATUS,

  lifecycleStatus: APPLICATION_LIFECYCLE_STATUS,

  resolveFeatures: resolveApplicationFeatures,

  getFeatureStatistics: getApplicationFeatureStatistics,

  resolveNetworkStatus: resolveApplicationNetworkStatus,

  normalizeSession: normalizeApplicationSession,

  normalizeInitialization: normalizeInitializationStatus,

  normalizeCadStatus: normalizeApplicationCadStatus,

  resolveAppearance: resolveApplicationAppearance,

  createDiagnostics: createApplicationDiagnostics,

  getDiagnosticRows: getApplicationDiagnosticRows,

  resolveProviderProps: resolveApplicationProviderProps,

  createTestSnapshot: createApplicationTestSnapshot,

  validateConfiguration: validateApplicationRootConfiguration,

  runSelfChecks: runApplicationRootSelfChecks,
});

/* =========================================================
 * Default export
 * ======================================================= */

export default App;

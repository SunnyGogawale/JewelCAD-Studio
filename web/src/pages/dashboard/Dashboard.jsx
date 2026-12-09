// web/src/pages/dashboard/Dashboard.jsx

/* eslint-disable react-refresh/only-export-components -- This module intentionally exports dashboard constants, selectors, helpers, hooks, and components. */

import { useCallback, useEffect, useMemo, useState } from 'react';

import { useSelector } from 'react-redux';

import { useNavigate } from 'react-router-dom';

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';

import { alpha, useTheme } from '@mui/material/styles';

import DiamondOutlinedIcon from '@mui/icons-material/DiamondOutlined';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import ArchitectureOutlinedIcon from '@mui/icons-material/ArchitectureOutlined';
import ViewInArOutlinedIcon from '@mui/icons-material/ViewInArOutlined';
import MemoryOutlinedIcon from '@mui/icons-material/MemoryOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import MonitorOutlinedIcon from '@mui/icons-material/MonitorOutlined';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import PendingOutlinedIcon from '@mui/icons-material/PendingOutlined';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined';

import appConfig from '../../config/appConfig.js';

import * as routeConstants from '../../constants/routes.js';

import ErrorBoundary from '../../components/common/ErrorBoundary.jsx';

import { ModuleLoader } from '../../components/common/PageLoader.jsx';

/**
 * JewelCAD Studio — Dashboard Foundation
 *
 * Phase 1, Step 1.7.3
 *
 * Implementation policies:
 *
 * - No fabricated project statistics.
 * - No mock project records.
 * - No premature project-management business logic.
 * - No automatic CAD kernel initialization.
 * - No additional Redux store.
 * - No direct database or API requests.
 * - Browser support does not establish native CAD readiness.
 * - WebAssembly support does not verify OpenCascade.js.
 * - Worker API support does not verify worker initialization.
 * - Feature flags are not authorization controls.
 * - Unavailable routes remain disabled.
 * - Material UI inherits the existing application theme.
 *
 * Integration notes:
 *
 * - Route registration remains the responsibility of AppRoutes.jsx.
 * - Project statistics and recent projects will be connected
 *   to the project repository during Phase 3.
 * - Native CAD verification remains a Phase 4 implementation gate.
 * - Browser diagnostics run only when explicitly requested.
 * - Redux field compatibility and route registration require
 *   local verification against the existing source files.
 * - This source file has not been executed or browser-tested.
 */

/* =========================================================
 * Dashboard version
 * ======================================================= */

export const DASHBOARD_VERSION = '1.0.0';

/* =========================================================
 * Application configuration
 * ======================================================= */

const APPLICATION_NAME = appConfig.app?.name ?? 'JewelCAD Studio';

const APPLICATION_SHORT_NAME = appConfig.app?.shortName ?? 'JewelCAD';

const APPLICATION_VERSION = appConfig.app?.version ?? '0.1.0';

const APPLICATION_ENVIRONMENT = appConfig.app?.environment ?? 'development';

const FEATURE_CONFIG = appConfig.features ?? {};

const KERNEL_CONFIG = appConfig.kernel ?? {};

const WASM_CONFIG = appConfig.wasm ?? {};

const WORKER_CONFIG = appConfig.worker ?? {};

const MEASUREMENT_CONFIG = appConfig.measurement ?? {};

const CAMERA_CONFIG = appConfig.camera ?? {};

const GRID_CONFIG = appConfig.grid ?? {};

/* =========================================================
 * Dashboard configuration
 * ======================================================= */

export const DASHBOARD_CONFIG = Object.freeze({
  version: DASHBOARD_VERSION,

  applicationName: APPLICATION_NAME,

  applicationShortName: APPLICATION_SHORT_NAME,

  applicationVersion: APPLICATION_VERSION,

  developmentPhase: 1,

  projectManagementPhase: 3,

  nativeCadVerificationPhase: 4,

  showDevelopmentInformation: appConfig.app?.runtime?.isDevelopment === true,

  showBrowserDiagnostics: true,

  automaticallyRunBrowserDiagnostics: false,

  automaticallyInitializeKernel: false,

  automaticallyInitializeWorker: false,

  allowMockProjectStatistics: false,

  allowMockProjectRecords: false,

  maximumRecentProjects: 5,

  unavailableValue: '—',

  maximumDisplayNameLength: 60,

  projectRepositoryConnected: false,
});

/* =========================================================
 * Readiness statuses
 * ======================================================= */

export const DASHBOARD_STATUS = Object.freeze({
  READY: 'ready',

  SUPPORTED: 'supported',

  AVAILABLE: 'available',

  PENDING: 'pending',

  NOT_CHECKED: 'not-checked',

  NOT_VERIFIED: 'not-verified',

  NOT_INITIALIZED: 'not-initialized',

  INITIALIZING: 'initializing',

  DISABLED: 'disabled',

  UNSUPPORTED: 'unsupported',

  UNAVAILABLE: 'unavailable',

  FAILED: 'failed',

  UNKNOWN: 'unknown',
});

/* =========================================================
 * Status presentation
 * ======================================================= */

export const DASHBOARD_STATUS_DEFINITIONS = Object.freeze({
  [DASHBOARD_STATUS.READY]: Object.freeze({
    label: 'Ready',
    color: 'success',
  }),

  [DASHBOARD_STATUS.SUPPORTED]: Object.freeze({
    label: 'Supported',
    color: 'success',
  }),

  [DASHBOARD_STATUS.AVAILABLE]: Object.freeze({
    label: 'Available',
    color: 'success',
  }),

  [DASHBOARD_STATUS.PENDING]: Object.freeze({
    label: 'Pending',
    color: 'warning',
  }),

  [DASHBOARD_STATUS.NOT_CHECKED]: Object.freeze({
    label: 'Not checked',
    color: 'default',
  }),

  [DASHBOARD_STATUS.NOT_VERIFIED]: Object.freeze({
    label: 'Not verified',
    color: 'warning',
  }),

  [DASHBOARD_STATUS.NOT_INITIALIZED]: Object.freeze({
    label: 'Not initialized',
    color: 'default',
  }),

  [DASHBOARD_STATUS.INITIALIZING]: Object.freeze({
    label: 'Initializing',
    color: 'info',
  }),

  [DASHBOARD_STATUS.DISABLED]: Object.freeze({
    label: 'Disabled',
    color: 'default',
  }),

  [DASHBOARD_STATUS.UNSUPPORTED]: Object.freeze({
    label: 'Unsupported',
    color: 'error',
  }),

  [DASHBOARD_STATUS.UNAVAILABLE]: Object.freeze({
    label: 'Unavailable',
    color: 'default',
  }),

  [DASHBOARD_STATUS.FAILED]: Object.freeze({
    label: 'Failed',
    color: 'error',
  }),

  [DASHBOARD_STATUS.UNKNOWN]: Object.freeze({
    label: 'Unknown',
    color: 'default',
  }),
});

/* =========================================================
 * Responsive layout
 * ======================================================= */

const DASHBOARD_LAYOUT = Object.freeze({
  maximumWidth: 1800,

  sectionSpacing: {
    xs: 3,
    md: 4,
  },

  cardSpacing: {
    xs: 1.5,
    sm: 2,
    lg: 2.5,
  },

  statisticsColumns: {
    xs: 'minmax(0, 1fr)',

    sm: 'repeat(2, minmax(0, 1fr))',

    lg: 'repeat(4, minmax(0, 1fr))',
  },

  categoryColumns: {
    xs: 'minmax(0, 1fr)',

    sm: 'repeat(2, minmax(0, 1fr))',

    md: 'repeat(3, minmax(0, 1fr))',

    xl: 'repeat(6, minmax(0, 1fr))',
  },

  actionColumns: {
    xs: 'minmax(0, 1fr)',

    sm: 'repeat(2, minmax(0, 1fr))',

    lg: 'repeat(4, minmax(0, 1fr))',
  },

  overviewColumns: {
    xs: 'minmax(0, 1fr)',

    lg: 'minmax(0, 1.35fr) minmax(0, 1fr)',
  },
});

/* =========================================================
 * Project statistics definitions
 *
 * Null means unavailable, not zero.
 * ======================================================= */

export const PROJECT_STATISTIC_DEFINITIONS = Object.freeze([
  Object.freeze({
    id: 'totalProjects',

    title: 'Total Projects',

    description: 'All accessible jewellery projects',

    icon: 'folder',

    color: 'primary',
  }),

  Object.freeze({
    id: 'draftProjects',

    title: 'Draft Projects',

    description: 'Designs currently in development',

    icon: 'architecture',

    color: 'info',
  }),

  Object.freeze({
    id: 'reviewProjects',

    title: 'In Review',

    description: 'Projects awaiting design review',

    icon: 'pending',

    color: 'warning',
  }),

  Object.freeze({
    id: 'approvedProjects',

    title: 'Approved Designs',

    description: 'Projects with approved revisions',

    icon: 'verified',

    color: 'success',
  }),
]);

export const UNAVAILABLE_PROJECT_STATISTICS = Object.freeze({
  totalProjects: null,

  draftProjects: null,

  reviewProjects: null,

  approvedProjects: null,
});

/* =========================================================
 * Jewellery category definitions
 * ======================================================= */

export const JEWELLERY_CATEGORIES = Object.freeze([
  Object.freeze({
    id: 'ring',

    title: 'Rings',

    description: 'Bands, solitaire and gemstone rings.',

    feature: 'ringDesigner',

    color: 'primary',

    icon: 'ring',

    plannedPhase: 7,
  }),

  Object.freeze({
    id: 'earring',

    title: 'Earrings',

    description: 'Studs, hoops and drop earrings.',

    feature: 'earringDesigner',

    color: 'secondary',

    icon: 'earring',

    plannedPhase: 10,
  }),

  Object.freeze({
    id: 'pendant',

    title: 'Pendants',

    description: 'Gemstone and decorative pendants.',

    feature: 'pendantDesigner',

    color: 'info',

    icon: 'pendant',

    plannedPhase: 10,
  }),

  Object.freeze({
    id: 'necklace',

    title: 'Necklaces',

    description: 'Chains and necklace assemblies.',

    feature: 'necklaceDesigner',

    color: 'warning',

    icon: 'necklace',

    plannedPhase: 11,
  }),

  Object.freeze({
    id: 'bracelet',

    title: 'Bracelets',

    description: 'Linked and gemstone bracelets.',

    feature: 'braceletDesigner',

    color: 'success',

    icon: 'bracelet',

    plannedPhase: 11,
  }),

  Object.freeze({
    id: 'bangle',

    title: 'Bangles',

    description: 'Rigid and decorative bangle designs.',

    feature: 'bangleDesigner',

    color: 'primary',

    icon: 'bangle',

    plannedPhase: 11,
  }),
]);

/* =========================================================
 * Quick action definitions
 * ======================================================= */

export const DASHBOARD_ACTIONS = Object.freeze([
  Object.freeze({
    id: 'create-project',

    title: 'New Project',

    description: 'Start a jewellery design project.',

    icon: 'add',

    color: 'primary',

    feature: 'projectManagement',

    plannedPhase: 3,
  }),

  Object.freeze({
    id: 'open-projects',

    title: 'Open Projects',

    description: 'Browse your saved design projects.',

    icon: 'folder-open',

    color: 'info',

    feature: 'projectManagement',

    plannedPhase: 3,
  }),

  Object.freeze({
    id: 'cad-workspace',

    title: 'CAD Workspace',

    description: 'Access the 3D modelling environment.',

    icon: 'geometry',

    color: 'secondary',

    feature: 'cadWorkspace',

    plannedPhase: 4,
  }),

  Object.freeze({
    id: 'import-cad',

    title: 'Import CAD',

    description: 'Import supported CAD geometry files.',

    icon: 'upload',

    color: 'success',

    feature: 'cadImport',

    plannedPhase: 16,
  }),
]);

/* =========================================================
 * Route resolution
 *
 * Resolve only known static routes.
 * Never navigate to an unresolved dynamic route.
 * ======================================================= */

function getNestedValue(source, path) {
  return path.reduce(
    (current, key) => (current && typeof current === 'object' ? current[key] : undefined),
    source,
  );
}

export function isSafeDashboardRoute(value) {
  return (
    typeof value === 'string' &&
    value.startsWith('/') &&
    !value.startsWith('//') &&
    !/[:*?#\\\s]/.test(value) &&
    !value.includes('..') &&
    !value.includes('%')
  );
}

function resolveStaticRoute(candidates) {
  const routes = routeConstants.ROUTES ?? {};

  for (const candidate of candidates) {
    const value = getNestedValue(routes, candidate);

    if (isSafeDashboardRoute(value)) {
      return value;
    }
  }

  return null;
}

export const DASHBOARD_ROUTES = Object.freeze({
  projects: resolveStaticRoute([
    ['PROJECTS', 'LIST'],
    ['PROJECTS', 'ROOT'],
    ['PROJECTS', 'INDEX'],
    ['PROJECTS'],
  ]),

  createProject: resolveStaticRoute([
    ['PROJECTS', 'CREATE'],
    ['PROJECTS', 'NEW'],
    ['PROJECTS', 'ADD'],
  ]),

  workspace: resolveStaticRoute([['WORKSPACE', 'ROOT'], ['WORKSPACE', 'INDEX'], ['WORKSPACE']]),

  importCad: resolveStaticRoute([['IMPORT', 'ROOT'], ['IMPORT', 'CAD'], ['IMPORT']]),

  settings: resolveStaticRoute([['SETTINGS', 'ROOT'], ['SETTINGS', 'GENERAL'], ['SETTINGS']]),

  help: resolveStaticRoute([['HELP', 'ROOT'], ['HELP', 'INDEX'], ['HELP']]),
});

const ACTION_ROUTE_KEYS = Object.freeze({
  'create-project': 'createProject',

  'open-projects': 'projects',

  'cad-workspace': 'workspace',

  'import-cad': 'importCad',
});

/* =========================================================
 * Feature flag helpers
 * ======================================================= */

export function isDashboardFeatureEnabled(featureName, features = FEATURE_CONFIG) {
  return (
    typeof featureName === 'string' &&
    Object.hasOwn(features, featureName) &&
    features[featureName] === true
  );
}

export function resolveDashboardAction({
  action,
  features = FEATURE_CONFIG,
  registeredRoutes = [],
  routes = DASHBOARD_ROUTES,
}) {
  const routeKey = ACTION_ROUTE_KEYS[action.id];

  const route = routes[routeKey] ?? null;

  const featureEnabled = isDashboardFeatureEnabled(action.feature, features);

  const routeRegistered = isSafeDashboardRoute(route) && registeredRoutes.includes(route);

  const enabled = featureEnabled && routeRegistered;

  let disabledReason = null;

  if (!featureEnabled) {
    disabledReason = `Planned for Phase ${action.plannedPhase}.`;
  } else if (!routeRegistered) {
    disabledReason = 'The destination route is not available yet.';
  }

  return Object.freeze({
    ...action,

    route,

    featureEnabled,

    routeRegistered,

    enabled,

    disabledReason,
  });
}

/* =========================================================
 * Redux selectors
 *
 * Read-only integration with the existing appSlice.
 * ======================================================= */

export function selectDashboardUser(state) {
  return state?.app?.session?.user ?? null;
}

export function selectDashboardSessionStatus(state) {
  return state?.app?.session?.status ?? 'unknown';
}

export function selectDashboardKernelState(state) {
  return state?.app?.cad?.kernel ?? null;
}

export function selectDashboardWorkerState(state) {
  return state?.app?.cad?.worker ?? null;
}

export function selectDashboardWebGLState(state) {
  return state?.app?.cad?.webgl ?? null;
}

export function selectDashboardFeatureOverrides(state) {
  return state?.app?.features ?? null;
}

export function selectDashboardNetworkState(state) {
  return state?.app?.network ?? null;
}

/* =========================================================
 * Display name normalization
 * ======================================================= */

export function getDashboardDisplayName(user) {
  const name = user?.displayName ?? user?.name ?? user?.firstName;

  if (typeof name !== 'string') {
    return null;
  }

  return (
    replaceDashboardControlCharacters(name)
      .trim()
      .slice(0, DASHBOARD_CONFIG.maximumDisplayNameLength) || null
  );
}

function replaceDashboardControlCharacters(value) {
  let result = '';

  for (const character of value) {
    const codePoint = character.codePointAt(0);
    result += codePoint <= 0x1f || codePoint === 0x7f ? ' ' : character;
  }

  return result;
}

/* =========================================================
 * Feature configuration resolution
 *
 * Runtime flags may disable configured features.
 * They cannot activate an unimplemented feature.
 * ======================================================= */

export function resolveDashboardFeatures(configuredFeatures = FEATURE_CONFIG, runtimeFeatures) {
  const overrides = runtimeFeatures?.flags ?? runtimeFeatures;

  const resolved = {};

  for (const [key, value] of Object.entries(configuredFeatures)) {
    if (typeof value !== 'boolean') {
      continue;
    }

    resolved[key] = value === true && overrides?.[key] !== false;
  }

  return Object.freeze(resolved);
}

/* =========================================================
 * Project statistics normalization
 *
 * Future repository integration can provide actual counts.
 * Missing or invalid values remain unavailable.
 * ======================================================= */

export function normalizeProjectCount(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

export function normalizeProjectStatistics(statistics) {
  return Object.freeze({
    totalProjects: normalizeProjectCount(statistics?.totalProjects),

    draftProjects: normalizeProjectCount(statistics?.draftProjects),

    reviewProjects: normalizeProjectCount(statistics?.reviewProjects),

    approvedProjects: normalizeProjectCount(statistics?.approvedProjects),
  });
}

export function formatProjectStatistic(value) {
  const count = normalizeProjectCount(value);

  if (count === null) {
    return DASHBOARD_CONFIG.unavailableValue;
  }

  return new Intl.NumberFormat(appConfig.app?.locale ?? 'en-IN').format(count);
}

/* =========================================================
 * Browser diagnostics
 *
 * No WASM download or native CAD operation is performed.
 * ======================================================= */

export const INITIAL_BROWSER_DIAGNOSTICS = Object.freeze({
  checked: false,

  checkedAt: null,

  webgl2: null,

  webAssembly: null,

  worker: null,

  sharedArrayBuffer: null,

  crossOriginIsolated: null,

  secureContext: null,
});

export function detectWebGL2Support(documentObject) {
  if (!documentObject || typeof documentObject.createElement !== 'function') {
    return null;
  }

  let canvas = null;

  let context = null;

  try {
    canvas = documentObject.createElement('canvas');

    context = canvas.getContext('webgl2', {
      alpha: false,

      antialias: false,

      depth: true,

      stencil: false,

      preserveDrawingBuffer: false,

      failIfMajorPerformanceCaveat: false,
    });

    return Boolean(context);
  } catch {
    return false;
  } finally {
    if (context) {
      try {
        const extension = context.getExtension('WEBGL_lose_context');

        extension?.loseContext();
      } catch {
        // Diagnostic context cleanup is best effort.
      }
    }

    if (canvas) {
      canvas.width = 0;

      canvas.height = 0;

      canvas.remove?.();
    }
  }
}

export function detectWebAssemblySupport(environment = globalThis) {
  const wasm = environment.WebAssembly;

  if (
    typeof wasm !== 'object' ||
    typeof wasm.validate !== 'function' ||
    typeof wasm.instantiate !== 'function'
  ) {
    return false;
  }

  try {
    // Minimal empty WASM module header.
    // This is not an OpenCascade.js test.
    const moduleBytes = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);

    return wasm.validate(moduleBytes);
  } catch {
    return false;
  }
}

export function runDashboardBrowserDiagnostics(environment = globalThis) {
  return Object.freeze({
    checked: true,

    checkedAt: new Date().toISOString(),

    webgl2: detectWebGL2Support(environment.document),

    webAssembly: detectWebAssemblySupport(environment),

    worker: typeof environment.Worker === 'function',

    sharedArrayBuffer: typeof environment.SharedArrayBuffer === 'function',

    crossOriginIsolated: environment.crossOriginIsolated === true,

    secureContext: environment.isSecureContext === true,
  });
}

/* =========================================================
 * Browser diagnostic hook
 * ======================================================= */

export function useDashboardDiagnostics({ runDiagnostics = runDashboardBrowserDiagnostics } = {}) {
  const [diagnostics, setDiagnostics] = useState(INITIAL_BROWSER_DIAGNOSTICS);

  const [running, setRunning] = useState(false);

  const [error, setError] = useState(false);

  useEffect(() => {
    if (!running) {
      return undefined;
    }

    // Defer the diagnostic until the loading UI can render.
    const timer = globalThis.setTimeout(() => {
      try {
        const result = runDiagnostics();

        setDiagnostics(result);

        setError(false);
      } catch {
        setError(true);
      } finally {
        setRunning(false);
      }
    }, 0);

    return () => {
      globalThis.clearTimeout(timer);
    };
  }, [running, runDiagnostics]);

  const refresh = useCallback(() => {
    setError(false);

    setRunning(true);
  }, []);

  return {
    diagnostics,

    running,

    error,

    refresh,
  };
}

/* =========================================================
 * Browser capability status
 * ======================================================= */

export function getBrowserCapabilityStatus(value, checked) {
  if (!checked) {
    return DASHBOARD_STATUS.NOT_CHECKED;
  }

  if (value === true) {
    return DASHBOARD_STATUS.SUPPORTED;
  }

  if (value === false) {
    return DASHBOARD_STATUS.UNSUPPORTED;
  }

  return DASHBOARD_STATUS.UNAVAILABLE;
}

/* =========================================================
 * Runtime status normalization
 *
 * A ready runtime is not a verified CAD implementation.
 * ======================================================= */

const RUNTIME_READINESS_BY_STATUS = new Map([
  ['initializing', DASHBOARD_STATUS.INITIALIZING],
  ['loading', DASHBOARD_STATUS.INITIALIZING],
  ['starting', DASHBOARD_STATUS.INITIALIZING],
  ['connecting', DASHBOARD_STATUS.INITIALIZING],
  ['recovering', DASHBOARD_STATUS.INITIALIZING],
  ['ready', DASHBOARD_STATUS.READY],
  ['initialized', DASHBOARD_STATUS.READY],
  ['running', DASHBOARD_STATUS.READY],
  ['failed', DASHBOARD_STATUS.FAILED],
  ['error', DASHBOARD_STATUS.FAILED],
  ['crashed', DASHBOARD_STATUS.FAILED],
  ['unsupported', DASHBOARD_STATUS.UNSUPPORTED],
  ['disabled', DASHBOARD_STATUS.DISABLED],
  ['unavailable', DASHBOARD_STATUS.UNAVAILABLE],
  ['idle', DASHBOARD_STATUS.NOT_INITIALIZED],
  ['stopped', DASHBOARD_STATUS.NOT_INITIALIZED],
  ['terminated', DASHBOARD_STATUS.NOT_INITIALIZED],
  ['uninitialized', DASHBOARD_STATUS.NOT_INITIALIZED],
  ['not_initialized', DASHBOARD_STATUS.NOT_INITIALIZED],
]);

export function normalizeRuntimeReadiness(runtimeState, enabled) {
  if (!enabled) {
    return DASHBOARD_STATUS.DISABLED;
  }

  const status = runtimeState?.status;

  if (status === undefined || status === null) {
    return DASHBOARD_STATUS.NOT_INITIALIZED;
  }

  return RUNTIME_READINESS_BY_STATUS.get(status) ?? DASHBOARD_STATUS.UNKNOWN;
}

/* =========================================================
 * Native CAD verification
 *
 * Phase 1 intentionally does not establish exact geometry
 * or manufacturing capability from runtime status.
 * ======================================================= */

export function getNativeCadVerificationStatus() {
  return DASHBOARD_STATUS.NOT_VERIFIED;
}

/* =========================================================
 * Network status
 * ======================================================= */

export function getDashboardNetworkStatus(networkState) {
  if (
    networkState?.online === true ||
    networkState?.isOnline === true ||
    networkState?.status === 'online'
  ) {
    return 'online';
  }

  if (
    networkState?.online === false ||
    networkState?.isOnline === false ||
    networkState?.status === 'offline'
  ) {
    return 'offline';
  }

  return 'unknown';
}

/* =========================================================
 * Dashboard icon resolver
 * ======================================================= */

const DASHBOARD_ICONS = Object.freeze({
  brand: DiamondOutlinedIcon,

  add: AddRoundedIcon,

  folder: FolderOutlinedIcon,

  'folder-open': FolderOpenOutlinedIcon,

  architecture: ArchitectureOutlinedIcon,

  geometry: ViewInArOutlinedIcon,

  memory: MemoryOutlinedIcon,

  pending: PendingOutlinedIcon,

  verified: VerifiedOutlinedIcon,

  upload: CloudUploadOutlinedIcon,

  monitor: MonitorOutlinedIcon,

  code: CodeRoundedIcon,

  layers: LayersOutlinedIcon,

  history: HistoryOutlinedIcon,

  settings: SettingsOutlinedIcon,

  category: CategoryOutlinedIcon,

  document: DescriptionOutlinedIcon,

  storage: StorageOutlinedIcon,

  speed: SpeedOutlinedIcon,

  security: SecurityOutlinedIcon,

  engineering: EngineeringOutlinedIcon,

  info: InfoOutlinedIcon,
});

function DashboardIcon({ name, sx }) {
  const Icon = DASHBOARD_ICONS[name] ?? CategoryOutlinedIcon;

  return <Icon aria-hidden="true" sx={sx} />;
}

/* =========================================================
 * Theme helpers
 * ======================================================= */

function getThemeColor(theme, color = 'primary') {
  return theme.palette[color]?.main ?? theme.palette.primary.main;
}

function getDashboardCardStyles(theme) {
  return {
    height: '100%',

    minWidth: 0,

    borderRadius: 2,

    borderColor: 'divider',

    backgroundColor: 'background.paper',

    boxShadow: 'none',

    backgroundImage: 'none',

    transition: theme.transitions.create(['border-color', 'box-shadow'], {
      duration: theme.transitions.duration.shorter,
    }),

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },

    '@media (forced-colors: active)': {
      borderColor: 'CanvasText',

      boxShadow: 'none',
    },
  };
}

/* =========================================================
 * Dashboard icon tile
 * ======================================================= */

function DashboardIconTile({
  icon,

  color = 'primary',

  size = 44,
}) {
  const theme = useTheme();

  const accent = getThemeColor(theme, color);

  return (
    <Box
      aria-hidden="true"
      sx={{
        width: size,

        height: size,

        flexShrink: 0,

        display: 'grid',

        placeItems: 'center',

        borderRadius: 2,

        color: accent,

        backgroundColor: alpha(accent, theme.palette.mode === 'dark' ? 0.14 : 0.09),

        border: `1px solid ${alpha(accent, 0.16)}`,

        '@media (forced-colors: active)': {
          color: 'CanvasText',

          backgroundColor: 'Canvas',

          borderColor: 'CanvasText',
        },
      }}
    >
      <DashboardIcon
        name={icon}
        sx={{
          fontSize: size * 0.5,
        }}
      />
    </Box>
  );
}

/* =========================================================
 * Status chip
 * ======================================================= */

export function DashboardStatusChip({
  status = DASHBOARD_STATUS.UNKNOWN,

  size = 'small',
}) {
  const definition =
    DASHBOARD_STATUS_DEFINITIONS[status] ?? DASHBOARD_STATUS_DEFINITIONS[DASHBOARD_STATUS.UNKNOWN];

  let StatusIcon = RadioButtonUncheckedRoundedIcon;

  if (
    status === DASHBOARD_STATUS.READY ||
    status === DASHBOARD_STATUS.SUPPORTED ||
    status === DASHBOARD_STATUS.AVAILABLE
  ) {
    StatusIcon = CheckCircleOutlineRoundedIcon;
  } else if (status === DASHBOARD_STATUS.FAILED || status === DASHBOARD_STATUS.UNSUPPORTED) {
    StatusIcon = ErrorOutlineRoundedIcon;
  } else if (status === DASHBOARD_STATUS.PENDING || status === DASHBOARD_STATUS.NOT_VERIFIED) {
    StatusIcon = WarningAmberRoundedIcon;
  }

  return (
    <Chip
      size={size}
      variant="outlined"
      color={definition.color}
      label={definition.label}
      icon={<StatusIcon aria-hidden="true" />}
      sx={{
        fontWeight: 500,

        maxWidth: '100%',

        flexShrink: 0,

        '& .MuiChip-icon': {
          fontSize: 15,
        },
      }}
    />
  );
}

/* =========================================================
 * Section heading
 * ======================================================= */

function DashboardSectionHeading({
  id,

  title,

  description,

  action,
}) {
  return (
    <Stack
      direction={{
        xs: 'column',
        sm: 'row',
      }}
      alignItems={{
        xs: 'flex-start',
        sm: 'center',
      }}
      justifyContent="space-between"
      spacing={1.5}
      sx={{
        mb: 2,
      }}
    >
      <Box
        sx={{
          minWidth: 0,
        }}
      >
        <Typography
          id={id}
          component="h2"
          variant="h6"
          fontWeight={700}
          sx={{
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </Typography>

        {description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 0.5,

              lineHeight: 1.65,
            }}
          >
            {description}
          </Typography>
        )}
      </Box>

      {action}
    </Stack>
  );
}

/* =========================================================
 * Decorative jewellery illustrations
 *
 * Static SVG icons only.
 * These are not CAD models or native geometry previews.
 * ======================================================= */

function JewelleryIllustration({ category, color }) {
  const sharedProps = {
    fill: 'none',

    stroke: color,

    strokeWidth: 1.65,

    strokeLinecap: 'round',

    strokeLinejoin: 'round',
  };

  let illustration;

  switch (category) {
    case 'ring':
      illustration = (
        <g {...sharedProps}>
          <ellipse cx="32" cy="39" rx="20" ry="17" />

          <ellipse cx="32" cy="39" rx="15" ry="12" />

          <path d="M20 20 26 10 38 10 44 20 32 31Z" />

          <path d="M20 20H44M26 10 32 31 38 10" />
        </g>
      );

      break;

    case 'earring':
      illustration = (
        <g {...sharedProps}>
          <path d="M21 8C10 8 10 24 21 24C30 24 30 12 23 12" />

          <path d="M43 8C32 8 32 24 43 24C52 24 52 12 45 12" />

          <path d="M21 24 11 41 21 55 31 41Z" />

          <path d="M43 24 33 41 43 55 53 41Z" />

          <path d="M11 41H31M33 41H53" />
        </g>
      );

      break;

    case 'pendant':
      illustration = (
        <g {...sharedProps}>
          <ellipse cx="32" cy="11" rx="5" ry="7" />

          <path d="M32 18 15 34 32 56 49 34Z" />

          <path d="M15 34H49M32 18V56" />

          <path d="M23 27 32 44 41 27" />
        </g>
      );

      break;

    case 'necklace':
      illustration = (
        <g {...sharedProps}>
          <path d="M8 9C8 36 20 43 32 47C44 43 56 36 56 9" />

          <path d="M13 9C13 32 23 39 32 42C41 39 51 32 51 9" />

          <path d="M32 43 25 51 32 60 39 51Z" />

          <circle cx="18" cy="31" r="2.5" />

          <circle cx="46" cy="31" r="2.5" />
        </g>
      );

      break;

    case 'bracelet':
      illustration = (
        <g {...sharedProps}>
          <ellipse cx="32" cy="32" rx="24" ry="19" />

          {Array.from({ length: 10 }, (_, index) => {
            const angle = (index / 10) * Math.PI * 2;

            return (
              <circle
                key={index}
                cx={32 + Math.cos(angle) * 24}
                cy={32 + Math.sin(angle) * 19}
                r="4.2"
              />
            );
          })}
        </g>
      );

      break;

    case 'bangle':
    default:
      illustration = (
        <g {...sharedProps}>
          <ellipse cx="32" cy="26" rx="24" ry="15" />

          <ellipse cx="32" cy="26" rx="19" ry="10" />

          <path d="M8 26V37C8 45 19 52 32 52C45 52 56 45 56 37V26" />

          <path d="M12 35C21 46 43 46 52 35" />

          <path d="M20 42V48M32 45V52M44 42V48" />
        </g>
      );

      break;
  }

  return (
    <Box
      component="svg"
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      sx={{
        width: 72,

        height: 72,

        display: 'block',
      }}
    >
      {illustration}
    </Box>
  );
}

/* =========================================================
 * Welcome banner artwork
 * ======================================================= */

function DashboardHeroArtwork() {
  const theme = useTheme();

  const accent = theme.palette.primary.main;

  return (
    <Box
      component="svg"
      viewBox="0 0 320 220"
      aria-hidden="true"
      focusable="false"
      sx={{
        display: {
          xs: 'none',
          md: 'block',
        },

        width: '100%',

        maxWidth: 320,

        height: 'auto',

        flexShrink: 0,

        color: accent,
      }}
    >
      <g stroke="currentColor" fill="none" opacity="0.12" strokeWidth="1">
        {Array.from({ length: 9 }, (_, index) => (
          <path key={`horizontal-${index}`} d={`M0 ${index * 28}H320`} />
        ))}

        {Array.from({ length: 12 }, (_, index) => (
          <path key={`vertical-${index}`} d={`M${index * 28} 0V220`} />
        ))}
      </g>

      <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35">
        <circle cx="160" cy="110" r="92" strokeDasharray="4 7" />

        <circle cx="160" cy="110" r="76" />

        <path d="M160 8V212M55 110H265" />

        <path d="M72 22 248 198M72 198 248 22" />
      </g>

      <g fill={alpha(accent, 0.07)} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M84 76 119 38 201 38 236 76 160 170Z" />

        <path d="M84 76H236" />

        <path d="M119 38 160 170 201 38" />

        <path d="M119 38 137 76 160 38 183 76 201 38" />

        <path d="M84 76 137 76 160 170 183 76 236 76" />
      </g>

      <g stroke="currentColor" fill="none" strokeWidth="1" opacity="0.6">
        <path d="M84 184V196M236 184V196M84 190H236" />

        <path d="M84 190 91 186M84 190 91 194" />

        <path d="M236 190 229 186M236 190 229 194" />

        <path d="M252 38H264M252 170H264M258 38V170" />
      </g>

      <g fill="currentColor" fontSize="9" fontFamily="monospace" opacity="0.8">
        <text x="160" y="205" textAnchor="middle">
          DESIGN CONCEPT
        </text>

        <text x="16" y="16">
          JEWELCAD / STUDIO
        </text>

        <text x="280" y="16">
          Z+
        </text>
      </g>
    </Box>
  );
}

/* =========================================================
 * Welcome section
 * ======================================================= */

export function DashboardWelcome({
  displayName,

  createAction,

  workspaceAction,

  onAction,
}) {
  const theme = useTheme();

  const darkMode = theme.palette.mode === 'dark';

  const primary = theme.palette.primary.main;

  return (
    <Paper
      component="section"
      aria-labelledby="dashboard-welcome-title"
      variant="outlined"
      sx={{
        position: 'relative',

        overflow: 'hidden',

        borderRadius: 3,

        p: {
          xs: 2.5,
          sm: 3.5,
          lg: 4,
        },

        backgroundColor: 'background.paper',

        backgroundImage: `linear-gradient(
          120deg,
          ${alpha(primary, darkMode ? 0.13 : 0.07)},
          ${theme.palette.background.paper} 65%
        )`,

        '@media (forced-colors: active)': {
          backgroundImage: 'none',

          borderColor: 'CanvasText',
        },
      }}
    >
      <Stack
        direction={{
          xs: 'column',
          md: 'row',
        }}
        alignItems="center"
        justifyContent="space-between"
        spacing={3}
      >
        <Stack
          spacing={2}
          sx={{
            flex: 1,

            minWidth: 0,

            maxWidth: 720,

            width: '100%',
          }}
        >
          <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
            <DashboardIconTile icon="brand" size={38} />

            <Typography variant="subtitle2" fontWeight={700}>
              {APPLICATION_NAME}
            </Typography>

            <Chip label="Foundation" size="small" color="primary" variant="outlined" />
          </Stack>

          <Typography
            id="dashboard-welcome-title"
            component="h2"
            variant="h3"
            fontWeight={700}
            sx={{
              fontSize: {
                xs: '1.75rem',
                sm: '2.25rem',
                lg: '2.6rem',
              },

              lineHeight: 1.2,

              letterSpacing: '-0.04em',

              overflowWrap: 'anywhere',
            }}
          >
            {displayName ? `Welcome, ${displayName}` : 'Welcome to JewelCAD Studio'}
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              maxWidth: 590,

              lineHeight: 1.8,
            }}
          >
            Your centralized workspace for jewellery design, parametric modelling, gemstone settings
            and manufacturing preparation.
          </Typography>

          <Typography variant="body2" color="text.secondary">
            The application foundation is under development. Project management and native CAD tools
            will be enabled in subsequent phases.
          </Typography>

          <Stack
            direction={{
              xs: 'column',
              sm: 'row',
            }}
            spacing={1.5}
            sx={{
              pt: 0.5,
            }}
          >
            <DashboardActionButton
              action={createAction}
              variant="contained"
              onAction={onAction}
              startIcon={<AddRoundedIcon />}
            />

            <DashboardActionButton
              action={workspaceAction}
              variant="outlined"
              onAction={onAction}
              startIcon={<ArchitectureOutlinedIcon />}
            />
          </Stack>
        </Stack>

        <DashboardHeroArtwork />
      </Stack>
    </Paper>
  );
}

/* =========================================================
 * Action button
 * ======================================================= */

function DashboardActionButton({
  action,

  onAction,

  variant = 'outlined',

  startIcon,

  fullWidth = false,

  size = 'medium',
}) {
  if (!action) {
    return null;
  }

  return (
    <Stack
      spacing={0.5}
      sx={{
        minWidth: 0,

        width: fullWidth ? '100%' : 'auto',
      }}
    >
      <Tooltip title={action.enabled ? '' : (action.disabledReason ?? 'Not available yet.')}>
        <Box
          component="span"
          sx={{
            display: 'block',
          }}
        >
          <Button
            fullWidth
            size={size}
            variant={variant}
            disabled={!action.enabled}
            startIcon={startIcon}
            onClick={() => {
              onAction?.(action);
            }}
            sx={{
              minHeight: 42,

              textTransform: 'none',

              whiteSpace: 'normal',
            }}
          >
            {action.title}
          </Button>
        </Box>
      </Tooltip>

      {!action.enabled && (
        <Typography variant="caption" color="text.secondary" textAlign="center">
          {action.disabledReason}
        </Typography>
      )}
    </Stack>
  );
}

/* =========================================================
 * Project statistics card
 * ======================================================= */

export function ProjectStatisticCard({
  definition,

  value = null,
}) {
  const theme = useTheme();

  const available = normalizeProjectCount(value) !== null;

  return (
    <Card variant="outlined" sx={getDashboardCardStyles(theme)}>
      <CardContent
        sx={{
          p: 2.25,

          '&:last-child': {
            pb: 2.25,
          },
        }}
      >
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
            <DashboardIconTile icon={definition.icon} color={definition.color} />

            {!available && <Chip label="Pending" size="small" variant="outlined" />}
          </Stack>

          <Box>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              {definition.title}
            </Typography>

            <Typography
              component="div"
              variant="h3"
              aria-label={
                available ? `${value} ${definition.title}` : `${definition.title}: data unavailable`
              }
              fontWeight={700}
              sx={{
                mt: 0.75,

                fontSize: '2rem',

                lineHeight: 1.2,

                letterSpacing: '-0.04em',

                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatProjectStatistic(value)}
            </Typography>
          </Box>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              lineHeight: 1.6,
            }}
          >
            {available ? definition.description : 'Project repository not connected.'}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}

/* =========================================================
 * Project overview section
 * ======================================================= */

export function ProjectStatisticsSection() {
  const statistics = UNAVAILABLE_PROJECT_STATISTICS;

  return (
    <Box component="section" aria-labelledby="dashboard-project-overview">
      <DashboardSectionHeading
        id="dashboard-project-overview"
        title="Project Overview"
        description="Monitor your jewellery design projects and revision lifecycle."
      />

      <Box
        sx={{
          display: 'grid',

          gridTemplateColumns: DASHBOARD_LAYOUT.statisticsColumns,

          gap: DASHBOARD_LAYOUT.cardSpacing,
        }}
      >
        {PROJECT_STATISTIC_DEFINITIONS.map((definition) => (
          <ProjectStatisticCard
            key={definition.id}
            definition={definition}
            value={statistics[definition.id]}
          />
        ))}
      </Box>

      <Stack
        direction="row"
        alignItems="flex-start"
        spacing={0.75}
        sx={{
          mt: 1.5,

          color: 'text.secondary',
        }}
      >
        <InfoOutlinedIcon
          aria-hidden="true"
          sx={{
            fontSize: 16,

            mt: 0.2,
          }}
        />

        <Typography variant="caption">
          Project counts will become available after Phase 3 repository integration. Missing values
          are not represented as zero.
        </Typography>
      </Stack>
    </Box>
  );
}

/* =========================================================
 * Quick action card
 * ======================================================= */

export function QuickActionCard({
  action,

  onAction,
}) {
  const theme = useTheme();

  const accent = getThemeColor(theme, action.color);

  return (
    <Card
      variant="outlined"
      sx={{
        ...getDashboardCardStyles(theme),

        ...(action.enabled && {
          '&:hover': {
            borderColor: alpha(accent, 0.6),
          },
        }),
      }}
    >
      <CardContent
        sx={{
          height: '100%',

          display: 'flex',

          flexDirection: 'column',

          gap: 1.75,

          p: 2.25,

          '&:last-child': {
            pb: 2.25,
          },
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <DashboardIconTile icon={action.icon} color={action.color} />

          <Chip
            size="small"
            variant="outlined"
            label={action.enabled ? 'Available' : `Phase ${action.plannedPhase}`}
            color={action.enabled ? 'success' : 'default'}
          />
        </Stack>

        <Box
          sx={{
            flex: 1,
          }}
        >
          <Typography component="h3" variant="subtitle1" fontWeight={700}>
            {action.title}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 0.75,

              lineHeight: 1.65,
            }}
          >
            {action.description}
          </Typography>
        </Box>

        <Button
          fullWidth
          variant="outlined"
          size="small"
          disabled={!action.enabled}
          endIcon={<ArrowForwardRoundedIcon />}
          onClick={() => {
            onAction(action);
          }}
          sx={{
            justifyContent: 'space-between',

            textTransform: 'none',
          }}
        >
          {action.enabled ? 'Open' : 'Coming later'}
        </Button>

        {!action.enabled && (
          <Typography variant="caption" color="text.secondary">
            {action.disabledReason}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

/* =========================================================
 * Quick actions section
 * ======================================================= */

export function QuickActionsSection({
  actions,

  onAction,
}) {
  return (
    <Box component="section" aria-labelledby="dashboard-quick-actions">
      <DashboardSectionHeading
        id="dashboard-quick-actions"
        title="Quick Actions"
        description="Access the core jewellery design workflows."
      />

      <Box
        sx={{
          display: 'grid',

          gridTemplateColumns: DASHBOARD_LAYOUT.actionColumns,

          gap: DASHBOARD_LAYOUT.cardSpacing,
        }}
      >
        {actions.map((action) => (
          <QuickActionCard key={action.id} action={action} onAction={onAction} />
        ))}
      </Box>
    </Box>
  );
}

/* =========================================================
 * Jewellery category card
 * ======================================================= */

export function JewelleryCategoryCard({ category }) {
  const theme = useTheme();

  const accent = getThemeColor(theme, category.color);

  return (
    <Card variant="outlined" sx={getDashboardCardStyles(theme)}>
      <CardContent
        sx={{
          height: '100%',

          display: 'flex',

          flexDirection: 'column',

          alignItems: 'center',

          textAlign: 'center',

          p: 2,

          '&:last-child': {
            pb: 2,
          },
        }}
      >
        <Box
          sx={{
            width: '100%',

            minHeight: 108,

            display: 'grid',

            placeItems: 'center',

            borderRadius: 2,

            backgroundColor: alpha(accent, theme.palette.mode === 'dark' ? 0.08 : 0.04),

            mb: 2,

            '@media (forced-colors: active)': {
              backgroundColor: 'Canvas',

              border: '1px solid CanvasText',
            },
          }}
        >
          <JewelleryIllustration category={category.icon} color={accent} />
        </Box>

        <Typography component="h3" variant="subtitle1" fontWeight={700}>
          {category.title}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            mt: 0.75,

            mb: 2,

            lineHeight: 1.65,

            flex: 1,
          }}
        >
          {category.description}
        </Typography>

        <Chip
          label={`Planned · Phase ${category.plannedPhase}`}
          size="small"
          variant="outlined"
          sx={{
            maxWidth: '100%',

            '& .MuiChip-label': {
              px: 1,
            },
          }}
        />
      </CardContent>
    </Card>
  );
}

/* =========================================================
 * Jewellery categories section
 * ======================================================= */

export function JewelleryCategoriesSection() {
  return (
    <Box component="section" aria-labelledby="dashboard-jewellery-categories">
      <DashboardSectionHeading
        id="dashboard-jewellery-categories"
        title="Jewellery Design Categories"
        description="Explore the planned parametric jewellery modelling modules."
      />

      <Box
        sx={{
          display: 'grid',

          gridTemplateColumns: DASHBOARD_LAYOUT.categoryColumns,

          gap: DASHBOARD_LAYOUT.cardSpacing,
        }}
      >
        {JEWELLERY_CATEGORIES.map((category) => (
          <JewelleryCategoryCard key={category.id} category={category} />
        ))}
      </Box>
    </Box>
  );
}

/* =========================================================
 * Reusable empty state
 * ======================================================= */

export function DashboardEmptyState({
  icon = 'folder',

  title,

  description,

  action,
}) {
  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={1.5}
      sx={{
        py: {
          xs: 4,
          md: 5,
        },

        px: 2,

        minHeight: 240,

        textAlign: 'center',
      }}
    >
      <DashboardIconTile icon={icon} size={64} />

      <Typography component="h3" variant="subtitle1" fontWeight={700}>
        {title}
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          maxWidth: 360,

          lineHeight: 1.75,
        }}
      >
        {description}
      </Typography>

      {action}
    </Stack>
  );
}

/* =========================================================
 * Recent projects placeholder
 *
 * An unavailable repository is not an empty project list.
 * ======================================================= */

export function RecentProjectsSection({
  projectsAction,

  onAction,
}) {
  const theme = useTheme();

  return (
    <Card
      component="section"
      aria-labelledby="dashboard-recent-projects"
      variant="outlined"
      sx={getDashboardCardStyles(theme)}
    >
      <CardContent
        sx={{
          p: {
            xs: 2,
            sm: 2.5,
          },

          '&:last-child': {
            pb: 2.5,
          },
        }}
      >
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <DashboardIconTile icon="history" size={40} />

            <Box>
              <Typography
                id="dashboard-recent-projects"
                component="h2"
                variant="h6"
                fontWeight={700}
              >
                Recent Projects
              </Typography>

              <Typography variant="caption" color="text.secondary">
                Recently accessed design projects
              </Typography>
            </Box>
          </Stack>

          <Chip label="Phase 3" size="small" variant="outlined" />
        </Stack>

        <Divider
          sx={{
            my: 2,
          }}
        />

        <DashboardEmptyState
          icon="folder-open"
          title="Project history is not available yet"
          description="Your recently opened projects will appear here once the project repository and project management module are implemented."
          action={
            <DashboardActionButton
              action={projectsAction}
              onAction={onAction}
              startIcon={<FolderOpenOutlinedIcon />}
            />
          }
        />
      </CardContent>
    </Card>
  );
}

/* =========================================================
 * Readiness row
 * ======================================================= */

function ReadinessRow({
  icon,

  title,

  description,

  status,
}) {
  return (
    <Stack
      direction={{
        xs: 'column',
        sm: 'row',
      }}
      alignItems={{
        xs: 'flex-start',
        sm: 'center',
      }}
      justifyContent="space-between"
      spacing={1.25}
      sx={{
        py: 1.5,
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.25}
        sx={{
          minWidth: 0,
        }}
      >
        <DashboardIconTile icon={icon} size={38} />

        <Box
          sx={{
            minWidth: 0,
          }}
        >
          <Typography variant="body2" fontWeight={600}>
            {title}
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: 'block',

              mt: 0.25,

              lineHeight: 1.5,
            }}
          >
            {description}
          </Typography>
        </Box>
      </Stack>

      <DashboardStatusChip status={status} />
    </Stack>
  );
}

/* =========================================================
 * CAD readiness section
 * ======================================================= */

export function CadReadinessSection({
  kernelState,

  workerState,

  webglState,

  features,

  diagnostics,
}) {
  const theme = useTheme();

  const kernelEnabled = KERNEL_CONFIG.enabled === true && features.cadKernel === true;

  const workerEnabled = WORKER_CONFIG.enabled === true && features.geometryWorker === true;

  const kernelStatus = normalizeRuntimeReadiness(kernelState, kernelEnabled);

  const workerStatus = normalizeRuntimeReadiness(workerState, workerEnabled);

  const webglStatus = getBrowserCapabilityStatus(diagnostics.webgl2, diagnostics.checked);

  const viewportStatus = normalizeRuntimeReadiness(webglState, features.viewport3D === true);

  const rows = [
    {
      id: 'webgl2',

      icon: 'monitor',

      title: 'WebGL2 Support',

      description: 'Browser graphics context availability.',

      status: webglStatus,
    },

    {
      id: 'viewport',

      icon: 'geometry',

      title: '3D Viewport Runtime',

      description: 'Reported viewport initialization state.',

      status: viewportStatus,
    },

    {
      id: 'worker',

      icon: 'memory',

      title: 'Geometry Worker',

      description: 'Reported worker lifecycle state.',

      status: workerStatus,
    },

    {
      id: 'kernel',

      icon: 'architecture',

      title: 'OpenCascade.js Kernel',

      description: 'Reported native engine initialization state.',

      status: kernelStatus,
    },

    {
      id: 'exact-geometry',

      icon: 'verified',

      title: 'Exact B-rep Geometry',

      description: 'Requires native geometry feasibility tests.',

      status: getNativeCadVerificationStatus(),
    },
  ];

  const initializing =
    kernelStatus === DASHBOARD_STATUS.INITIALIZING ||
    workerStatus === DASHBOARD_STATUS.INITIALIZING;

  const failed =
    kernelStatus === DASHBOARD_STATUS.FAILED || workerStatus === DASHBOARD_STATUS.FAILED;

  return (
    <Card
      component="section"
      aria-labelledby="dashboard-cad-readiness"
      variant="outlined"
      sx={getDashboardCardStyles(theme)}
    >
      <CardContent
        sx={{
          p: {
            xs: 2,
            sm: 2.5,
          },

          '&:last-child': {
            pb: 2.5,
          },
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <DashboardIconTile icon="architecture" size={40} />

          <Box>
            <Typography id="dashboard-cad-readiness" component="h2" variant="h6" fontWeight={700}>
              CAD Engine Readiness
            </Typography>

            <Typography variant="caption" color="text.secondary">
              Runtime and feasibility status
            </Typography>
          </Box>
        </Stack>

        <Divider
          sx={{
            mt: 2,
          }}
        />

        {initializing && (
          <ModuleLoader
            type="cad-kernel"
            title="CAD runtime initializing"
            message="Waiting for the reported runtime state."
            minHeight={120}
            showBranding={false}
            delayMs={150}
            minimumDurationMs={0}
          />
        )}

        {failed && (
          <Alert
            severity="error"
            sx={{
              mt: 2,
            }}
          >
            A CAD runtime component has reported a failure. Native modelling availability cannot be
            established.
          </Alert>
        )}

        <Stack divider={<Divider flexItem />}>
          {rows.map((row) => (
            <ReadinessRow key={row.id} {...row} />
          ))}
        </Stack>

        <Alert
          severity="info"
          variant="outlined"
          sx={{
            mt: 1.5,
          }}
        >
          Runtime readiness does not establish exact geometry accuracy, Boolean correctness or
          manufacturing suitability.
        </Alert>
      </CardContent>
    </Card>
  );
}

/* =========================================================
 * Browser capability definitions
 * ======================================================= */

const BROWSER_CAPABILITY_DEFINITIONS = Object.freeze([
  Object.freeze({
    id: 'webgl2',

    title: 'WebGL2',

    description: 'Temporary graphics context creation',

    icon: 'monitor',
  }),

  Object.freeze({
    id: 'webAssembly',

    title: 'WebAssembly',

    description: 'Minimal WASM module validation',

    icon: 'code',
  }),

  Object.freeze({
    id: 'worker',

    title: 'Web Worker API',

    description: 'Worker constructor availability',

    icon: 'memory',
  }),

  Object.freeze({
    id: 'sharedArrayBuffer',

    title: 'SharedArrayBuffer',

    description: 'Shared-memory API availability',

    icon: 'storage',
  }),

  Object.freeze({
    id: 'crossOriginIsolated',

    title: 'Cross-Origin Isolation',

    description: 'Current document isolation state',

    icon: 'security',
  }),

  Object.freeze({
    id: 'secureContext',

    title: 'Secure Context',

    description: 'Browser secure-context state',

    icon: 'security',
  }),
]);

/* =========================================================
 * Browser diagnostics section
 * ======================================================= */

export function BrowserDiagnosticsSection({ diagnosticState }) {
  const theme = useTheme();

  const { diagnostics, running, error, refresh } = diagnosticState;

  let diagnosticsActionLabel = 'Run diagnostics';

  if (running) {
    diagnosticsActionLabel = 'Checking...';
  } else if (diagnostics.checked) {
    diagnosticsActionLabel = 'Run again';
  }

  return (
    <Card
      component="section"
      aria-labelledby="dashboard-browser-diagnostics"
      variant="outlined"
      sx={getDashboardCardStyles(theme)}
    >
      <CardContent
        sx={{
          p: {
            xs: 2,
            sm: 2.5,
          },

          '&:last-child': {
            pb: 2.5,
          },
        }}
      >
        <DashboardSectionHeading
          id="dashboard-browser-diagnostics"
          title="Browser Diagnostics"
          description="Check browser prerequisites without initializing the CAD engine."
          action={
            <Button
              variant="outlined"
              size="small"
              disabled={running}
              startIcon={<RefreshRoundedIcon />}
              onClick={refresh}
              sx={{
                textTransform: 'none',

                flexShrink: 0,
              }}
            >
              {diagnosticsActionLabel}
            </Button>
          }
        />

        {running && (
          <Box
            role="status"
            aria-live="polite"
            sx={{
              mb: 2,
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Checking browser capabilities...
            </Typography>

            <LinearProgress
              aria-label="Browser diagnostic progress"
              sx={{
                mt: 1,

                borderRadius: 2,

                '@media (prefers-reduced-motion: reduce)': {
                  '& .MuiLinearProgress-bar': {
                    animation: 'none !important',
                  },
                },
              }}
            />
          </Box>
        )}

        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
            }}
          >
            Browser diagnostics could not be completed. You can run the checks again.
          </Alert>
        )}

        <Box
          aria-busy={running}
          sx={{
            display: 'grid',

            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',

              sm: 'repeat(2, minmax(0, 1fr))',

              xl: 'repeat(3, minmax(0, 1fr))',
            },

            gap: 1.5,
          }}
        >
          {BROWSER_CAPABILITY_DEFINITIONS.map((definition) => (
            <Paper
              key={definition.id}
              variant="outlined"
              sx={{
                p: 1.75,

                minWidth: 0,

                borderRadius: 2,
              }}
            >
              <Stack spacing={1.5}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <DashboardIconTile icon={definition.icon} size={36} />

                  <Typography variant="body2" fontWeight={600}>
                    {definition.title}
                  </Typography>
                </Stack>

                <Typography variant="caption" color="text.secondary">
                  {definition.description}
                </Typography>

                <Box>
                  <DashboardStatusChip
                    status={getBrowserCapabilityStatus(
                      diagnostics[definition.id],
                      diagnostics.checked,
                    )}
                  />
                </Box>
              </Stack>
            </Paper>
          ))}
        </Box>

        <Typography
          role="status"
          aria-live="polite"
          variant="caption"
          color="text.secondary"
          sx={{
            display: 'block',

            mt: 2,
          }}
        >
          {diagnostics.checkedAt
            ? `Last checked: ${new Date(diagnostics.checkedAt).toLocaleString(
                appConfig.app?.locale ?? 'en-IN',
              )}`
            : 'Browser diagnostics have not been executed.'}
        </Typography>

        <Alert
          severity="info"
          variant="outlined"
          sx={{
            mt: 2,
          }}
        >
          These checks do not verify OpenCascade.js bindings, worker script loading, multithreaded
          WASM execution or native CAD performance. Cross-origin isolation is optional for a
          single-threaded kernel build.
        </Alert>
      </CardContent>
    </Card>
  );
}

/* =========================================================
 * Native feasibility gates
 * ======================================================= */

export const NATIVE_CAD_FEASIBILITY_GATES = Object.freeze([
  Object.freeze({
    id: 'wasm-initialization',

    title: 'OpenCascade.js WASM initialization',

    description: 'Load a pinned and compatible native kernel build.',
  }),

  Object.freeze({
    id: 'native-primitives',

    title: 'Exact primitive creation',

    description: 'Create and inspect native B-rep solids.',
  }),

  Object.freeze({
    id: 'ring-fixture',

    title: 'Analytical ring geometry fixture',

    description: 'Compare exact dimensions and volume with the analytical reference.',
  }),

  Object.freeze({
    id: 'boolean-operations',

    title: 'Native Boolean operations',

    description: 'Verify union, subtraction and intersection.',
  }),

  Object.freeze({
    id: 'tessellation',

    title: 'B-rep tessellation',

    description: 'Generate valid rendering buffers from exact geometry.',
  }),

  Object.freeze({
    id: 'step-round-trip',

    title: 'STEP round-trip',

    description: 'Verify exact geometry import and export.',
  }),

  Object.freeze({
    id: 'stl-export',

    title: 'STL mesh validation',

    description: 'Check tessellation integrity and watertightness.',
  }),

  Object.freeze({
    id: 'native-memory',

    title: 'Native memory and disposal',

    description: 'Measure repeated operations and native resource cleanup.',
  }),

  Object.freeze({
    id: 'performance',

    title: 'Performance benchmarks',

    description: 'Record initialization, modelling and tessellation timings.',
  }),
]);

/* =========================================================
 * Feasibility section
 *
 * No test results are fabricated.
 * ======================================================= */

export function CadFeasibilitySection() {
  const theme = useTheme();

  return (
    <Card
      component="section"
      aria-labelledby="dashboard-feasibility"
      variant="outlined"
      sx={getDashboardCardStyles(theme)}
    >
      <CardContent
        sx={{
          p: {
            xs: 2,
            sm: 2.5,
          },

          '&:last-child': {
            pb: 2.5,
          },
        }}
      >
        <DashboardSectionHeading
          id="dashboard-feasibility"
          title="CAD Feasibility Gates"
          description="Required native geometry verification before enabling production modelling."
          action={
            <Chip label="Phase 4 verification" size="small" color="warning" variant="outlined" />
          }
        />

        <Stack divider={<Divider flexItem />}>
          {NATIVE_CAD_FEASIBILITY_GATES.map((gate) => (
            <ReadinessRow
              key={gate.id}
              icon="engineering"
              title={gate.title}
              description={gate.description}
              status={DASHBOARD_STATUS.NOT_VERIFIED}
            />
          ))}
        </Stack>

        <Alert
          severity="warning"
          variant="outlined"
          sx={{
            mt: 2,
          }}
        >
          No verified native CAD feasibility results are connected to this dashboard. Preview meshes
          must not be treated as exact B-rep geometry or manufacturing-approved models.
        </Alert>
      </CardContent>
    </Card>
  );
}

/* =========================================================
 * Architecture configuration
 * ======================================================= */

function getArchitectureConfiguration() {
  return [
    {
      id: 'kernel',

      label: 'CAD kernel',

      value: 'OpenCascade.js — planned',
    },

    {
      id: 'rendering',

      label: 'Rendering engine',

      value: 'Three.js / React Three Fiber',
    },

    {
      id: 'geometry',

      label: 'Geometry authority',

      value:
        KERNEL_CONFIG.geometryAuthority?.exactGeometry === 'brep'
          ? 'Exact B-rep — intended'
          : 'Exact B-rep — planned',
    },

    {
      id: 'length',

      label: 'Canonical length',

      value: MEASUREMENT_CONFIG.canonical?.length ?? 'mm',
    },

    {
      id: 'angle',

      label: 'Canonical angle',

      value: MEASUREMENT_CONFIG.canonical?.angle ?? 'rad',
    },

    {
      id: 'coordinate',

      label: 'Coordinate system',

      value: `${CAMERA_CONFIG.coordinateSystem?.upAxis ?? 'Z'}-up`,
    },

    {
      id: 'sketch',

      label: 'Default sketch plane',

      value: GRID_CONFIG.plane ?? 'XY',
    },

    {
      id: 'worker',

      label: 'Worker configuration',

      value:
        WORKER_CONFIG.enabled === true ? 'Enabled in configuration' : 'Disabled in configuration',
    },

    {
      id: 'wasm',

      label: 'WASM configuration',

      value:
        WASM_CONFIG.enabled === true ? 'Enabled in configuration' : 'Disabled in configuration',
    },

    {
      id: 'threading',

      label: 'WASM threading',

      value:
        WASM_CONFIG.threads?.enabled === true
          ? 'Configured — not verified'
          : 'Single-threaded configuration',
    },

    {
      id: 'manufacturing',

      label: 'Manufacturing certification',

      value: 'Not established',
    },
  ];
}

/* =========================================================
 * Architecture configuration section
 * ======================================================= */

export function ArchitectureConfigurationSection() {
  const theme = useTheme();

  const configuration = getArchitectureConfiguration();

  return (
    <Card
      component="section"
      aria-labelledby="dashboard-architecture"
      variant="outlined"
      sx={getDashboardCardStyles(theme)}
    >
      <CardContent
        sx={{
          p: {
            xs: 2,
            sm: 2.5,
          },

          '&:last-child': {
            pb: 2.5,
          },
        }}
      >
        <DashboardSectionHeading
          id="dashboard-architecture"
          title="Architecture Configuration"
          description="Centralized application and CAD configuration values."
        />

        <Box
          component="dl"
          sx={{
            m: 0,
          }}
        >
          {configuration.map((item, index) => (
            <Box key={item.id}>
              <Stack
                direction={{
                  xs: 'column',
                  sm: 'row',
                }}
                alignItems={{
                  xs: 'flex-start',
                  sm: 'center',
                }}
                justifyContent="space-between"
                spacing={0.75}
                sx={{
                  py: 1.5,
                }}
              >
                <Typography component="dt" variant="body2" color="text.secondary">
                  {item.label}
                </Typography>

                <Typography
                  component="dd"
                  variant="body2"
                  fontWeight={600}
                  sx={{
                    m: 0,

                    textAlign: {
                      xs: 'left',
                      sm: 'right',
                    },

                    overflowWrap: 'anywhere',
                  }}
                >
                  {item.value}
                </Typography>
              </Stack>

              {index < configuration.length - 1 && <Divider />}
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}

/* =========================================================
 * Development feature definitions
 * ======================================================= */

const DEVELOPMENT_FEATURES = Object.freeze([
  {
    key: 'projectManagement',

    label: 'Project Management',
  },

  {
    key: 'cadWorkspace',

    label: 'CAD Workspace',
  },

  {
    key: 'viewport3D',

    label: '3D Viewport',
  },

  {
    key: 'geometryWorker',

    label: 'Geometry Worker',
  },

  {
    key: 'cadKernel',

    label: 'Native CAD Kernel',
  },

  {
    key: 'ringDesigner',

    label: 'Ring Designer',
  },

  {
    key: 'gemstoneLibrary',

    label: 'Gemstone Library',
  },

  {
    key: 'settingBuilder',

    label: 'Setting Builder',
  },

  {
    key: 'manufacturingValidation',

    label: 'Manufacturing Validation',
  },

  {
    key: 'cadImport',

    label: 'CAD Import',
  },

  {
    key: 'cadExport',

    label: 'CAD Export',
  },

  {
    key: 'backendApi',

    label: 'Backend API',
  },

  {
    key: 'localRecovery',

    label: 'Local Recovery',
  },

  {
    key: 'autosave',

    label: 'Autosave',
  },
]);

/* =========================================================
 * Feature configuration section
 *
 * Configuration flags do not establish implementation
 * completeness or service health.
 * ======================================================= */

export function FeatureConfigurationSection({ features }) {
  const theme = useTheme();

  return (
    <Card
      component="section"
      aria-labelledby="dashboard-feature-configuration"
      variant="outlined"
      sx={getDashboardCardStyles(theme)}
    >
      <CardContent
        sx={{
          p: {
            xs: 2,
            sm: 2.5,
          },

          '&:last-child': {
            pb: 2.5,
          },
        }}
      >
        <DashboardSectionHeading
          id="dashboard-feature-configuration"
          title="Feature Configuration"
          description="Read-only development feature flags."
        />

        <Box
          sx={{
            display: 'grid',

            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',

              sm: 'repeat(2, minmax(0, 1fr))',

              xl: 'repeat(3, minmax(0, 1fr))',
            },

            gap: 1.25,
          }}
        >
          {DEVELOPMENT_FEATURES.map((feature) => {
            const enabled = features[feature.key] === true;

            return (
              <Paper
                key={feature.key}
                variant="outlined"
                sx={{
                  p: 1.5,

                  borderRadius: 1.5,

                  minWidth: 0,
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1}
                >
                  <Typography
                    variant="body2"
                    fontWeight={500}
                    sx={{
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {feature.label}
                  </Typography>

                  <Chip
                    size="small"
                    variant="outlined"
                    color={enabled ? 'primary' : 'default'}
                    label={enabled ? 'Enabled' : 'Disabled'}
                  />
                </Stack>
              </Paper>
            );
          })}
        </Box>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: 'block',

            mt: 2,

            lineHeight: 1.7,
          }}
        >
          Enabled flags represent configuration intent only. They do not confirm that a module,
          backend service or native CAD operation has been implemented or verified.
        </Typography>
      </CardContent>
    </Card>
  );
}

/* =========================================================
 * Dashboard header
 * ======================================================= */

function DashboardHeader({
  displayName,

  networkStatus,
}) {
  const initials = displayName
    ? displayName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
    : 'JC';

  return (
    <Stack
      direction={{
        xs: 'column',
        sm: 'row',
      }}
      alignItems={{
        xs: 'flex-start',
        sm: 'center',
      }}
      justifyContent="space-between"
      spacing={2}
    >
      <Box>
        <Typography
          component="h1"
          variant="h4"
          fontWeight={700}
          sx={{
            fontSize: {
              xs: '1.65rem',
              md: '2rem',
            },

            letterSpacing: '-0.035em',
          }}
        >
          Dashboard
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mt: 0.5,
          }}
        >
          Jewellery design and CAD workspace overview
        </Typography>
      </Box>

      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1.25}>
        {networkStatus !== 'unknown' && (
          <Chip
            size="small"
            variant="outlined"
            color={networkStatus === 'online' ? 'success' : 'warning'}
            label={networkStatus === 'online' ? 'Browser online' : 'Browser offline'}
          />
        )}

        <Chip label={`v${APPLICATION_VERSION}`} size="small" variant="outlined" />

        <Avatar
          aria-hidden="true"
          sx={{
            width: 38,

            height: 38,

            bgcolor: 'primary.main',

            color: 'primary.contrastText',

            fontSize: '0.85rem',

            fontWeight: 700,
          }}
        >
          {initials}
        </Avatar>
      </Stack>
    </Stack>
  );
}

/* =========================================================
 * Dashboard footer
 * ======================================================= */

function DashboardFooter() {
  return (
    <Box
      component="footer"
      sx={{
        pt: 2,

        borderTop: 1,

        borderColor: 'divider',
      }}
    >
      <Stack
        direction={{
          xs: 'column',
          sm: 'row',
        }}
        alignItems={{
          xs: 'flex-start',
          sm: 'center',
        }}
        justifyContent="space-between"
        spacing={1}
      >
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <DiamondOutlinedIcon
            aria-hidden="true"
            sx={{
              color: 'primary.main',

              fontSize: 18,
            }}
          />

          <Typography variant="caption" color="text.secondary">
            {APPLICATION_NAME}
            {' · '}v{APPLICATION_VERSION}
          </Typography>
        </Stack>

        <Typography variant="caption" color="text.secondary">
          Foundation release
          {' · '}
          {APPLICATION_ENVIRONMENT}
        </Typography>
      </Stack>
    </Box>
  );
}

/* =========================================================
 * Dashboard section error fallback
 * ======================================================= */

function DashboardSectionError({ title }) {
  return (
    <Alert
      severity="error"
      variant="outlined"
      sx={{
        borderRadius: 2,
      }}
    >
      {title} could not be displayed. Other dashboard sections remain available.
    </Alert>
  );
}

/* =========================================================
 * Dashboard section boundary
 *
 * Isolates independent dashboard sections without
 * replacing AppProviders-level error handling.
 *
 * Verify the fallback prop contract against the existing
 * ErrorBoundary.jsx implementation.
 * ======================================================= */

function DashboardSectionBoundary({
  name,

  children,
}) {
  return (
    <ErrorBoundary
      name={`Dashboard: ${name}`}
      scope="module"
      fallback={<DashboardSectionError title={name} />}
    >
      {children}
    </ErrorBoundary>
  );
}

/* =========================================================
 * Main dashboard presentation
 *
 * This component can be rendered independently in tests.
 * No Redux or Router provider is required by this view.
 * ======================================================= */

export function DashboardView({
  user = null,

  networkState = null,

  kernelState = null,

  workerState = null,

  webglState = null,

  features = FEATURE_CONFIG,

  registeredRoutes = [],

  onNavigate,

  showDevelopmentInformation = DASHBOARD_CONFIG.showDevelopmentInformation,

  runDiagnostics = runDashboardBrowserDiagnostics,
}) {
  const displayName = getDashboardDisplayName(user);

  const networkStatus = getDashboardNetworkStatus(networkState);

  const diagnosticState = useDashboardDiagnostics({
    runDiagnostics,
  });

  const actions = useMemo(
    () =>
      DASHBOARD_ACTIONS.map((action) =>
        resolveDashboardAction({
          action,

          features,

          registeredRoutes,
        }),
      ),
    [features, registeredRoutes],
  );

  const actionMap = useMemo(
    () => Object.fromEntries(actions.map((action) => [action.id, action])),
    [actions],
  );

  const handleAction = useCallback(
    (action) => {
      const currentAction = actionMap[action?.id];

      if (
        !currentAction?.enabled ||
        !isSafeDashboardRoute(currentAction.route) ||
        typeof onNavigate !== 'function'
      ) {
        return;
      }

      onNavigate(currentAction.route);
    },
    [actionMap, onNavigate],
  );

  return (
    <Box
      data-testid="jewelcad-dashboard"
      className="jc-dashboard"
      sx={{
        width: '100%',

        minWidth: 0,

        maxWidth: DASHBOARD_LAYOUT.maximumWidth,

        mx: 'auto',

        px: {
          xs: 1.5,
          sm: 2.5,
          lg: 3,
        },

        py: {
          xs: 2,
          md: 3,
        },

        boxSizing: 'border-box',
      }}
    >
      <Stack spacing={DASHBOARD_LAYOUT.sectionSpacing}>
        <DashboardHeader displayName={displayName} networkStatus={networkStatus} />

        {networkStatus === 'offline' && (
          <Alert severity="warning" variant="outlined">
            Your browser reports that it is offline. Remote services may be unavailable.
          </Alert>
        )}

        <DashboardWelcome
          displayName={displayName}
          createAction={actionMap['create-project']}
          workspaceAction={actionMap['cad-workspace']}
          onAction={handleAction}
        />

        <DashboardSectionBoundary name="Project Overview">
          <ProjectStatisticsSection />
        </DashboardSectionBoundary>

        <DashboardSectionBoundary name="Quick Actions">
          <QuickActionsSection actions={actions} onAction={handleAction} />
        </DashboardSectionBoundary>

        <DashboardSectionBoundary name="Jewellery Categories">
          <JewelleryCategoriesSection />
        </DashboardSectionBoundary>

        <Box
          sx={{
            display: 'grid',

            gridTemplateColumns: DASHBOARD_LAYOUT.overviewColumns,

            gap: DASHBOARD_LAYOUT.cardSpacing,

            alignItems: 'stretch',
          }}
        >
          <DashboardSectionBoundary name="Recent Projects">
            <RecentProjectsSection
              projectsAction={actionMap['open-projects']}
              onAction={handleAction}
            />
          </DashboardSectionBoundary>

          <DashboardSectionBoundary name="CAD Engine Readiness">
            <CadReadinessSection
              kernelState={kernelState}
              workerState={workerState}
              webglState={webglState}
              features={features}
              diagnostics={diagnosticState.diagnostics}
            />
          </DashboardSectionBoundary>
        </Box>

        {DASHBOARD_CONFIG.showBrowserDiagnostics && (
          <DashboardSectionBoundary name="Browser Diagnostics">
            <BrowserDiagnosticsSection diagnosticState={diagnosticState} />
          </DashboardSectionBoundary>
        )}

        {showDevelopmentInformation && (
          <>
            <Box
              sx={{
                display: 'grid',

                gridTemplateColumns: DASHBOARD_LAYOUT.overviewColumns,

                gap: DASHBOARD_LAYOUT.cardSpacing,

                alignItems: 'start',
              }}
            >
              <DashboardSectionBoundary name="CAD Feasibility">
                <CadFeasibilitySection />
              </DashboardSectionBoundary>

              <DashboardSectionBoundary name="Architecture Configuration">
                <ArchitectureConfigurationSection />
              </DashboardSectionBoundary>
            </Box>

            <DashboardSectionBoundary name="Feature Configuration">
              <FeatureConfigurationSection features={features} />
            </DashboardSectionBoundary>
          </>
        )}

        <DashboardFooter />
      </Stack>
    </Box>
  );
}

/* =========================================================
 * Redux-connected dashboard
 *
 * AppProviders supplies Redux and Material UI.
 * AppRoutes supplies React Router.
 *
 * registeredRoutes remains empty until destination
 * routes are explicitly implemented and registered.
 * ======================================================= */

const INITIAL_REGISTERED_ROUTES = Object.freeze([]);

export function Dashboard({ registeredRoutes = INITIAL_REGISTERED_ROUTES }) {
  const navigate = useNavigate();

  const user = useSelector(selectDashboardUser);

  const networkState = useSelector(selectDashboardNetworkState);

  const kernelState = useSelector(selectDashboardKernelState);

  const workerState = useSelector(selectDashboardWorkerState);

  const webglState = useSelector(selectDashboardWebGLState);

  const runtimeFeatures = useSelector(selectDashboardFeatureOverrides);

  const features = useMemo(
    () => resolveDashboardFeatures(FEATURE_CONFIG, runtimeFeatures),
    [runtimeFeatures],
  );

  const handleNavigate = useCallback(
    (route) => {
      if (!isSafeDashboardRoute(route) || !registeredRoutes.includes(route)) {
        return;
      }

      navigate(route);
    },
    [navigate, registeredRoutes],
  );

  return (
    <DashboardView
      user={user}
      networkState={networkState}
      kernelState={kernelState}
      workerState={workerState}
      webglState={webglState}
      features={features}
      registeredRoutes={registeredRoutes}
      onNavigate={handleNavigate}
    />
  );
}

/* =========================================================
 * Isolated testing utilities
 *
 * Explicitly injected browser fixtures are test-only.
 * No successful native CAD result is simulated.
 * ======================================================= */

export function createDashboardTestEnvironment({
  webgl2 = false,

  webAssembly = false,

  worker = false,

  sharedArrayBuffer = false,

  crossOriginIsolated = false,

  secureContext = false,
} = {}) {
  let contextReleaseCount = 0;

  let canvasRemovalCount = 0;

  const environment = {
    document: {
      createElement(tagName) {
        if (tagName !== 'canvas') {
          throw new Error('Unexpected test element.');
        }

        return {
          width: 300,

          height: 150,

          getContext(contextType) {
            if (contextType !== 'webgl2' || !webgl2) {
              return null;
            }

            return {
              getExtension(name) {
                if (name !== 'WEBGL_lose_context') {
                  return null;
                }

                return {
                  loseContext() {
                    contextReleaseCount += 1;
                  },
                };
              },
            };
          },

          remove() {
            canvasRemovalCount += 1;
          },
        };
      },
    },

    WebAssembly: webAssembly
      ? {
          validate() {
            return true;
          },

          instantiate() {
            throw new Error('Native execution is not part of this test fixture.');
          },
        }
      : undefined,

    Worker: worker
      ? function TestWorker() {
          throw new Error('Worker execution is not part of this test fixture.');
        }
      : undefined,

    SharedArrayBuffer: sharedArrayBuffer ? function TestSharedArrayBuffer() {} : undefined,

    crossOriginIsolated,

    isSecureContext: secureContext,
  };

  return {
    environment,

    getContextReleaseCount() {
      return contextReleaseCount;
    },

    getCanvasRemovalCount() {
      return canvasRemovalCount;
    },

    runDiagnostics() {
      return runDashboardBrowserDiagnostics(environment);
    },
  };
}

/* =========================================================
 * Dashboard configuration validation
 * ======================================================= */

export function validateDashboardConfiguration() {
  const errors = [];

  const categoryIds = JEWELLERY_CATEGORIES.map((category) => category.id);

  const actionIds = DASHBOARD_ACTIONS.map((action) => action.id);

  if (new Set(categoryIds).size !== categoryIds.length) {
    errors.push('Duplicate jewellery category identifiers.');
  }

  if (new Set(actionIds).size !== actionIds.length) {
    errors.push('Duplicate dashboard action identifiers.');
  }

  if (DASHBOARD_CONFIG.allowMockProjectStatistics) {
    errors.push('Fabricated project statistics are prohibited.');
  }

  if (DASHBOARD_CONFIG.allowMockProjectRecords) {
    errors.push('Fabricated project records are prohibited.');
  }

  if (DASHBOARD_CONFIG.automaticallyInitializeKernel) {
    errors.push('Dashboard must not initialize the native CAD kernel.');
  }

  if (DASHBOARD_CONFIG.automaticallyInitializeWorker) {
    errors.push('Dashboard must not initialize geometry workers.');
  }

  for (const value of Object.values(UNAVAILABLE_PROJECT_STATISTICS)) {
    if (value !== null) {
      errors.push('Unavailable project counts must remain null.');

      break;
    }
  }

  return {
    valid: errors.length === 0,

    errors,

    version: DASHBOARD_VERSION,

    projectRepositoryConnected: false,

    nativeCadVerified: false,

    integrationTestsExecuted: false,
  };
}

/* =========================================================
 * Public dashboard utilities
 * ======================================================= */

export const dashboardService = Object.freeze({
  version: DASHBOARD_VERSION,

  config: DASHBOARD_CONFIG,

  statuses: DASHBOARD_STATUS,

  routes: DASHBOARD_ROUTES,

  actions: DASHBOARD_ACTIONS,

  categories: JEWELLERY_CATEGORIES,

  feasibilityGates: NATIVE_CAD_FEASIBILITY_GATES,

  normalizeProjectCount,

  normalizeProjectStatistics,

  formatProjectStatistic,

  getDisplayName: getDashboardDisplayName,

  resolveFeatures: resolveDashboardFeatures,

  resolveAction: resolveDashboardAction,

  isFeatureEnabled: isDashboardFeatureEnabled,

  isSafeRoute: isSafeDashboardRoute,

  detectWebGL2Support,

  detectWebAssemblySupport,

  runBrowserDiagnostics: runDashboardBrowserDiagnostics,

  normalizeRuntimeReadiness,

  getNativeCadVerificationStatus,

  validateConfiguration: validateDashboardConfiguration,

  createTestEnvironment: createDashboardTestEnvironment,
});

/* =========================================================
 * Default export
 * ======================================================= */

export default Dashboard;

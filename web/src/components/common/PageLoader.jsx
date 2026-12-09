// web/src/components/common/PageLoader.jsx

/* eslint-disable react-refresh/only-export-components -- This module intentionally exports loader APIs, contexts, hooks, and components. */

import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useSelector } from 'react-redux';

import {
  Box,
  Button,
  Chip,
  CircularProgress,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import { alpha, useTheme } from '@mui/material/styles';

import DiamondOutlinedIcon from '@mui/icons-material/DiamondOutlined';
import MemoryOutlinedIcon from '@mui/icons-material/MemoryOutlined';
import ViewInArOutlinedIcon from '@mui/icons-material/ViewInArOutlined';
import ArchitectureOutlinedIcon from '@mui/icons-material/ArchitectureOutlined';
import CloudDownloadOutlinedIcon from '@mui/icons-material/CloudDownloadOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';

import appConfig from '../../config/appConfig.js';

import ErrorBoundary from './ErrorBoundary.jsx';

/**
 * JewelCAD Studio — Centralized Loading System
 *
 * Integration policies:
 *
 * - AppProviders owns application bootstrap loading.
 * - PageLoader handles route, module and workspace loading.
 * - Material UI inherits the existing JewelCAD theme.
 * - Redux remains the source of application loading state.
 * - Worker progress must originate from actual worker events.
 * - No artificial CAD initialization progress is generated.
 * - Reduced-motion mode disables decorative animations.
 * - Cancellation is delegated to the operation owner.
 * - Existing Redux loading and CAD state contracts require
 *   local verification before production integration.
 * - This source file has not been executed or browser-tested.
 */

/* =========================================================
 * Version
 * ======================================================= */

export const PAGE_LOADER_VERSION = '1.0.0';

/* =========================================================
 * Application configuration
 * ======================================================= */

const APPLICATION_NAME = appConfig.app?.name ?? 'JewelCAD Studio';

const APPLICATION_SHORT_NAME = appConfig.app?.shortName ?? 'JewelCAD';

const APPLICATION_VERSION = appConfig.app?.version ?? '0.1.0';

/* =========================================================
 * Loader variants
 * ======================================================= */

export const LOADER_VARIANTS = Object.freeze({
  FULL_PAGE: 'full-page',

  PAGE: 'page',

  MODULE: 'module',

  PANEL: 'panel',

  INLINE: 'inline',

  OVERLAY: 'overlay',

  WORKSPACE: 'workspace',

  VIEWPORT: 'viewport',

  BUTTON: 'button',
});

/* =========================================================
 * Loader types
 * ======================================================= */

export const LOADER_TYPES = Object.freeze({
  APPLICATION: 'application',

  PAGE: 'page',

  MODULE: 'module',

  ROUTE: 'route',

  DATA: 'data',

  AUTHENTICATION: 'authentication',

  PROJECT: 'project',

  WORKSPACE: 'workspace',

  CAD_KERNEL: 'cad-kernel',

  GEOMETRY_WORKER: 'geometry-worker',

  GEOMETRY_OPERATION: 'geometry-operation',

  WASM: 'wasm',

  TESSELLATION: 'tessellation',

  VIEWPORT: 'viewport',

  IMPORT: 'import',

  EXPORT: 'export',

  SAVE: 'save',

  AUTOSAVE: 'autosave',

  RECOVERY: 'recovery',

  VALIDATION: 'validation',

  RENDERING: 'rendering',

  GENERIC: 'generic',
});

/* =========================================================
 * Loader statuses
 * ======================================================= */

export const LOADER_STATUSES = Object.freeze({
  IDLE: 'idle',

  PENDING: 'pending',

  LOADING: 'loading',

  INITIALIZING: 'initializing',

  PROCESSING: 'processing',

  RUNNING: 'running',

  RECOVERING: 'recovering',

  CANCELLING: 'cancelling',

  SUCCESS: 'success',

  COMPLETED: 'completed',

  FAILED: 'failed',

  CANCELLED: 'cancelled',
});

/* =========================================================
 * Progress modes
 * ======================================================= */

export const LOADER_PROGRESS_MODES = Object.freeze({
  DETERMINATE: 'determinate',

  INDETERMINATE: 'indeterminate',
});

export const LOADER_INDICATORS = Object.freeze({
  CIRCULAR: 'circular',

  LINEAR: 'linear',

  BRAND: 'brand',
});

/* =========================================================
 * Centralized loader configuration
 * ======================================================= */

export const PAGE_LOADER_CONFIG = Object.freeze({
  version: PAGE_LOADER_VERSION,

  applicationName: APPLICATION_NAME,

  applicationShortName: APPLICATION_SHORT_NAME,

  applicationVersion: APPLICATION_VERSION,

  defaultVariant: LOADER_VARIANTS.PAGE,

  defaultType: LOADER_TYPES.GENERIC,

  defaultIndicator: LOADER_INDICATORS.CIRCULAR,

  defaultDelayMs: 150,

  defaultMinimumDurationMs: 300,

  maximumDelayMs: 10_000,

  maximumMinimumDurationMs: 10_000,

  defaultSize: 44,

  minimumSize: 12,

  maximumSize: 120,

  defaultThickness: 3.5,

  maximumTitleLength: 120,

  maximumMessageLength: 300,

  maximumStageLength: 120,

  progressAnnouncementInterval: 10,

  longRunningThresholdMs: 15_000,

  showBranding: true,

  showProgressPercentage: true,

  showApplicationVersion: false,

  showElapsedTime: false,

  respectReducedMotion: true,

  simulateProgress: false,

  automaticallyCompleteProgress: false,

  automaticallyCancelOperations: false,

  automaticallyInitializeCadKernel: false,

  automaticallyInitializeWorker: false,

  manageApplicationBootstrap: false,

  animationsEnabled: appConfig.theme?.animations?.enabled !== false,
});

/* =========================================================
 * Loader messages
 * ======================================================= */

function defineLoader(title, message, icon) {
  return Object.freeze({
    title,
    message,
    icon,
  });
}

export const LOADER_DEFINITIONS = Object.freeze({
  [LOADER_TYPES.APPLICATION]: defineLoader(
    'Starting JewelCAD Studio',
    'Preparing the application environment.',
    'brand',
  ),

  [LOADER_TYPES.PAGE]: defineLoader('Loading page', 'Preparing the requested page.', 'brand'),

  [LOADER_TYPES.MODULE]: defineLoader('Loading module', 'Preparing module resources.', 'settings'),

  [LOADER_TYPES.ROUTE]: defineLoader(
    'Opening page',
    'Loading the requested application resources.',
    'brand',
  ),

  [LOADER_TYPES.DATA]: defineLoader(
    'Loading data',
    'Retrieving the requested information.',
    'generic',
  ),

  [LOADER_TYPES.AUTHENTICATION]: defineLoader(
    'Checking session',
    'Verifying your application session.',
    'settings',
  ),

  [LOADER_TYPES.PROJECT]: defineLoader(
    'Opening project',
    'Preparing project information and resources.',
    'geometry',
  ),

  [LOADER_TYPES.WORKSPACE]: defineLoader(
    'Preparing CAD workspace',
    'Loading workspace resources and preferences.',
    'architecture',
  ),

  [LOADER_TYPES.CAD_KERNEL]: defineLoader(
    'Initializing CAD kernel',
    'Waiting for the native geometry engine to initialize.',
    'memory',
  ),

  [LOADER_TYPES.GEOMETRY_WORKER]: defineLoader(
    'Preparing geometry worker',
    'Establishing communication with the geometry worker.',
    'memory',
  ),

  [LOADER_TYPES.GEOMETRY_OPERATION]: defineLoader(
    'Processing geometry',
    'Waiting for the requested geometry operation.',
    'geometry',
  ),

  [LOADER_TYPES.WASM]: defineLoader(
    'Loading WebAssembly',
    'Preparing the WebAssembly geometry engine.',
    'memory',
  ),

  [LOADER_TYPES.TESSELLATION]: defineLoader(
    'Generating preview mesh',
    'Preparing tessellated geometry for the viewport.',
    'geometry',
  ),

  [LOADER_TYPES.VIEWPORT]: defineLoader(
    'Preparing 3D viewport',
    'Initializing graphics resources.',
    'geometry',
  ),

  [LOADER_TYPES.IMPORT]: defineLoader(
    'Importing CAD file',
    'Reading and processing the selected file.',
    'download',
  ),

  [LOADER_TYPES.EXPORT]: defineLoader(
    'Preparing export',
    'Generating the requested export resources.',
    'download',
  ),

  [LOADER_TYPES.SAVE]: defineLoader(
    'Saving project',
    'Waiting for the project save operation.',
    'save',
  ),

  [LOADER_TYPES.AUTOSAVE]: defineLoader(
    'Autosaving',
    'Saving the current project changes.',
    'save',
  ),

  [LOADER_TYPES.RECOVERY]: defineLoader(
    'Recovering workspace',
    'Waiting for workspace recovery and validation.',
    'settings',
  ),

  [LOADER_TYPES.VALIDATION]: defineLoader(
    'Validating geometry',
    'Checking the model against the requested validation rules.',
    'architecture',
  ),

  [LOADER_TYPES.RENDERING]: defineLoader(
    'Preparing render',
    'Processing rendering resources.',
    'geometry',
  ),

  [LOADER_TYPES.GENERIC]: defineLoader(
    'Loading',
    'Please wait while the operation is in progress.',
    'generic',
  ),
});

/* =========================================================
 * Status classification
 * ======================================================= */

const ACTIVE_STATUSES = new Set([
  LOADER_STATUSES.PENDING,
  LOADER_STATUSES.LOADING,
  LOADER_STATUSES.INITIALIZING,
  LOADER_STATUSES.PROCESSING,
  LOADER_STATUSES.RUNNING,
  LOADER_STATUSES.RECOVERING,
  LOADER_STATUSES.CANCELLING,
]);

const TERMINAL_STATUSES = new Set([
  LOADER_STATUSES.SUCCESS,
  LOADER_STATUSES.COMPLETED,
  LOADER_STATUSES.FAILED,
  LOADER_STATUSES.CANCELLED,
]);

export function isLoadingStatus(status) {
  return ACTIVE_STATUSES.has(status);
}

export function isTerminalLoadingStatus(status) {
  return TERMINAL_STATUSES.has(status);
}

/* =========================================================
 * Normalization utilities
 * ======================================================= */

function normalizeText(value, fallback, maximumLength) {
  if (typeof value !== 'string') {
    return fallback;
  }

  const normalized = replaceLoaderControlCharacters(value, ' ').trim().slice(0, maximumLength);

  return normalized || fallback;
}

function replaceLoaderControlCharacters(value, replacement) {
  let result = '';

  for (const character of value) {
    const codePoint = character.codePointAt(0);

    result += codePoint <= 0x1f || codePoint === 0x7f ? replacement : character;
  }

  return result;
}

export function normalizeLoaderType(type) {
  return Object.values(LOADER_TYPES).includes(type) ? type : PAGE_LOADER_CONFIG.defaultType;
}

export function normalizeLoaderVariant(variant) {
  return Object.values(LOADER_VARIANTS).includes(variant)
    ? variant
    : PAGE_LOADER_CONFIG.defaultVariant;
}

export function normalizeLoaderIndicator(indicator) {
  return Object.values(LOADER_INDICATORS).includes(indicator)
    ? indicator
    : PAGE_LOADER_CONFIG.defaultIndicator;
}

export function normalizeLoaderStatus(status) {
  return Object.values(LOADER_STATUSES).includes(status) ? status : LOADER_STATUSES.IDLE;
}

export function normalizeLoaderProgress(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return null;
  }

  return Math.min(100, Math.max(0, value));
}

export function normalizeLoaderDelay(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return PAGE_LOADER_CONFIG.defaultDelayMs;
  }

  return Math.min(PAGE_LOADER_CONFIG.maximumDelayMs, Math.max(0, value));
}

export function normalizeMinimumDuration(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return PAGE_LOADER_CONFIG.defaultMinimumDurationMs;
  }

  return Math.min(PAGE_LOADER_CONFIG.maximumMinimumDurationMs, Math.max(0, value));
}

export function normalizeLoaderSize(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return PAGE_LOADER_CONFIG.defaultSize;
  }

  return Math.min(PAGE_LOADER_CONFIG.maximumSize, Math.max(PAGE_LOADER_CONFIG.minimumSize, value));
}

export function getLoaderDefinition(type) {
  return LOADER_DEFINITIONS[normalizeLoaderType(type)];
}

export function getLoaderProgressMode(progress) {
  return normalizeLoaderProgress(progress) === null
    ? LOADER_PROGRESS_MODES.INDETERMINATE
    : LOADER_PROGRESS_MODES.DETERMINATE;
}

export function formatLoaderProgress(progress) {
  const normalized = normalizeLoaderProgress(progress);

  if (normalized === null) {
    return null;
  }

  return `${Math.floor(normalized)}%`;
}

export function formatElapsedTime(milliseconds) {
  if (typeof milliseconds !== 'number' || !Number.isFinite(milliseconds) || milliseconds < 0) {
    return '0s';
  }

  const totalSeconds = Math.floor(milliseconds / 1_000);

  const minutes = Math.floor(totalSeconds / 60);

  const seconds = totalSeconds % 60;

  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
}

/* =========================================================
 * Loader state factory
 * ======================================================= */

export function createLoaderState({
  loading,
  status,
  type = LOADER_TYPES.GENERIC,
  progress = null,
  stage = null,
  title,
  message,
  cancellable = false,
  requestId = null,
} = {}) {
  const normalizedType = normalizeLoaderType(type);

  const definition = getLoaderDefinition(normalizedType);

  const normalizedStatus = normalizeLoaderStatus(
    status ?? (loading === true ? LOADER_STATUSES.LOADING : LOADER_STATUSES.IDLE),
  );

  const normalizedProgress = normalizeLoaderProgress(progress);

  const active =
    !isTerminalLoadingStatus(normalizedStatus) &&
    (typeof loading === 'boolean' ? loading : isLoadingStatus(normalizedStatus));

  return Object.freeze({
    loading: active,

    status: normalizedStatus,

    type: normalizedType,

    progress: normalizedProgress,

    progressMode: getLoaderProgressMode(normalizedProgress),

    title: normalizeText(title, definition.title, PAGE_LOADER_CONFIG.maximumTitleLength),

    message: normalizeText(message, definition.message, PAGE_LOADER_CONFIG.maximumMessageLength),

    stage: normalizeText(stage, null, PAGE_LOADER_CONFIG.maximumStageLength),

    cancellable: cancellable === true,

    requestId: typeof requestId === 'string' ? requestId : null,
  });
}

export const INITIAL_LOADER_STATE = createLoaderState();

/* =========================================================
 * Clock utilities
 * ======================================================= */

function getCurrentTime() {
  if (typeof globalThis.performance?.now === 'function') {
    return globalThis.performance.now();
  }

  return Date.now();
}

export const DEFAULT_LOADER_CLOCK = Object.freeze({
  now: getCurrentTime,

  setTimeout(callback, delay) {
    return globalThis.setTimeout(callback, delay);
  },

  clearTimeout(timer) {
    globalThis.clearTimeout(timer);
  },
});

/* =========================================================
 * Delayed visibility controller
 *
 * Prevents loader flickering during short operations.
 * Minimum duration applies only after becoming visible.
 * ======================================================= */

export function createLoaderVisibilityController({
  delayMs = PAGE_LOADER_CONFIG.defaultDelayMs,

  minimumDurationMs = PAGE_LOADER_CONFIG.defaultMinimumDurationMs,

  clock = DEFAULT_LOADER_CLOCK,

  onChange = () => {},
} = {}) {
  const delay = normalizeLoaderDelay(delayMs);

  const minimumDuration = normalizeMinimumDuration(minimumDurationMs);

  let loading = false;

  let visible = false;

  let visibleSince = null;

  let timer = null;

  let disposed = false;

  let generation = 0;

  function clearTimer() {
    if (timer !== null) {
      clock.clearTimeout(timer);

      timer = null;
    }
  }

  function setVisible(nextVisible) {
    if (disposed || visible === nextVisible) {
      return;
    }

    visible = nextVisible;

    visibleSince = visible ? clock.now() : null;

    onChange(visible);
  }

  function schedule(callback, timeout) {
    const currentGeneration = generation;

    timer = clock.setTimeout(() => {
      timer = null;

      if (disposed || currentGeneration !== generation) {
        return;
      }

      callback();
    }, timeout);
  }

  function update(nextLoading) {
    if (disposed) {
      return;
    }

    const normalized = nextLoading === true;

    if (loading === normalized) {
      return;
    }

    loading = normalized;

    generation += 1;

    clearTimer();

    if (loading) {
      if (visible) {
        return;
      }

      if (delay === 0) {
        setVisible(true);

        return;
      }

      schedule(() => {
        if (loading) {
          setVisible(true);
        }
      }, delay);

      return;
    }

    if (!visible) {
      return;
    }

    const elapsed = clock.now() - (visibleSince ?? clock.now());

    const remaining = Math.max(0, minimumDuration - elapsed);

    if (remaining === 0) {
      setVisible(false);

      return;
    }

    schedule(() => {
      if (!loading) {
        setVisible(false);
      }
    }, remaining);
  }

  return {
    update,

    getSnapshot() {
      return {
        loading,
        visible,
        visibleSince,
        disposed,
      };
    },

    dispose() {
      disposed = true;

      generation += 1;

      clearTimer();
    },
  };
}

/* =========================================================
 * React delayed visibility hook
 * ======================================================= */

export function useDelayedLoader({
  loading = true,

  delayMs = PAGE_LOADER_CONFIG.defaultDelayMs,

  minimumDurationMs = PAGE_LOADER_CONFIG.defaultMinimumDurationMs,

  clock = DEFAULT_LOADER_CLOCK,
} = {}) {
  const [visible, setVisible] = useState(false);

  const controllerRef = useRef(null);

  const delay = normalizeLoaderDelay(delayMs);

  const minimumDuration = normalizeMinimumDuration(minimumDurationMs);

  useEffect(() => {
    const controller = createLoaderVisibilityController({
      delayMs: delay,

      minimumDurationMs: minimumDuration,

      clock,

      onChange: setVisible,
    });

    controllerRef.current = controller;

    setVisible(false);

    return () => {
      controller.dispose();

      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    };
  }, [delay, minimumDuration, clock]);

  useEffect(() => {
    controllerRef.current?.update(loading === true);
  }, [loading, delay, minimumDuration, clock]);

  return visible;
}

/* =========================================================
 * Elapsed-time hook
 *
 * Disabled unless explicitly requested.
 * Does not estimate completion time.
 * ======================================================= */

export function useLoaderElapsedTime({
  loading = false,

  enabled = false,

  requestId = null,
} = {}) {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    setElapsedMs(0);

    if (!loading || !enabled) {
      return undefined;
    }

    const startedAt = getCurrentTime();

    const timer = globalThis.setInterval(() => {
      setElapsedMs(Math.max(0, getCurrentTime() - startedAt));
    }, 1_000);

    return () => {
      globalThis.clearInterval(timer);
    };
  }, [loading, enabled, requestId]);

  return elapsedMs;
}

/* =========================================================
 * Reduced-motion integration
 *
 * Uses the theme supplied by ThemeContext.jsx.
 * CSS media queries additionally cover OS preferences.
 * ======================================================= */

export function useLoaderReducedMotion() {
  const theme = useTheme();

  return (
    PAGE_LOADER_CONFIG.animationsEnabled === false ||
    theme.jewelcad?.accessibility?.reducedMotion === true ||
    theme.jewelcad?.metadata?.reducedMotion === true
  );
}

/* =========================================================
 * Accessibility announcements
 *
 * Determinate progress is announced in increments
 * instead of announcing every worker progress event.
 * ======================================================= */

export function getProgressAnnouncement({
  loading = true,

  title = 'Loading',

  progress = null,

  stage = null,

  status = LOADER_STATUSES.LOADING,
} = {}) {
  if (!loading) {
    return '';
  }

  if (status === LOADER_STATUSES.CANCELLING) {
    return 'Cancellation requested. Waiting for the operation to stop.';
  }

  const normalizedProgress = normalizeLoaderProgress(progress);

  const segments = [normalizeText(title, 'Loading', PAGE_LOADER_CONFIG.maximumTitleLength)];

  if (stage) {
    segments.push(normalizeText(stage, '', PAGE_LOADER_CONFIG.maximumStageLength));
  }

  if (normalizedProgress !== null) {
    const interval = PAGE_LOADER_CONFIG.progressAnnouncementInterval;

    const announcedProgress =
      normalizedProgress === 100 ? 100 : Math.floor(normalizedProgress / interval) * interval;

    segments.push(`${announcedProgress} percent reported progress`);
  }

  return `${segments.filter(Boolean).join('. ')}.`;
}

/* =========================================================
 * Loader context
 *
 * Prevents nested loaders from displaying duplicate
 * indicators when an ancestor loader owns the surface.
 * ======================================================= */

export const LoaderContext = createContext({
  ancestorLoading: false,
  ancestorVisible: false,
  ancestorType: null,
});

export function useLoaderContext() {
  return useContext(LoaderContext);
}

export function LoaderScope({
  loading = false,

  visible = false,

  type = LOADER_TYPES.GENERIC,

  children,
}) {
  const parent = useLoaderContext();

  const value = useMemo(
    () => ({
      ancestorLoading: parent.ancestorLoading || loading,

      ancestorVisible: parent.ancestorVisible || visible,

      ancestorType: loading || visible ? normalizeLoaderType(type) : parent.ancestorType,
    }),
    [parent.ancestorLoading, parent.ancestorVisible, parent.ancestorType, loading, visible, type],
  );

  return <LoaderContext.Provider value={value}>{children}</LoaderContext.Provider>;
}

/* =========================================================
 * Responsive layout configuration
 * ======================================================= */

export function getLoaderLayout(variant) {
  switch (normalizeLoaderVariant(variant)) {
    case LOADER_VARIANTS.FULL_PAGE:
      return {
        minHeight: '100dvh',

        width: '100%',

        padding: {
          xs: 2,
          sm: 4,
        },

        contentWidth: 420,

        branded: true,

        compact: false,

        paper: false,
      };

    case LOADER_VARIANTS.WORKSPACE:
      return {
        minHeight: {
          xs: 280,
          sm: 420,
        },

        width: '100%',

        padding: 2,

        contentWidth: 420,

        branded: true,

        compact: false,

        paper: false,
      };

    case LOADER_VARIANTS.VIEWPORT:
      return {
        minHeight: 240,

        width: '100%',

        padding: 2,

        contentWidth: 360,

        branded: false,

        compact: false,

        paper: false,
      };

    case LOADER_VARIANTS.MODULE:
      return {
        minHeight: 220,

        width: '100%',

        padding: 2,

        contentWidth: 340,

        branded: false,

        compact: false,

        paper: false,
      };

    case LOADER_VARIANTS.PANEL:
      return {
        minHeight: 140,

        width: '100%',

        padding: 2,

        contentWidth: 300,

        branded: false,

        compact: false,

        paper: false,
      };

    case LOADER_VARIANTS.INLINE:
    case LOADER_VARIANTS.BUTTON:
      return {
        minHeight: 0,

        width: 'auto',

        padding: 0,

        contentWidth: '100%',

        branded: false,

        compact: true,

        paper: false,
      };

    case LOADER_VARIANTS.OVERLAY:
      return {
        minHeight: 0,

        width: '100%',

        padding: 2,

        contentWidth: 340,

        branded: false,

        compact: false,

        paper: true,
      };

    case LOADER_VARIANTS.PAGE:
    default:
      return {
        minHeight: {
          xs: 280,
          sm: 400,
        },

        width: '100%',

        padding: {
          xs: 2,
          sm: 3,
        },

        contentWidth: 380,

        branded: true,

        compact: false,

        paper: false,
      };
  }
}

/* =========================================================
 * Theme-aware animation styles
 * ======================================================= */

function getReducedMotionStyles(reducedMotion) {
  const staticStyles = {
    animation: 'none !important',

    transition: 'none !important',

    '& *': {
      animation: 'none !important',

      transition: 'none !important',
    },
  };

  return {
    ...(reducedMotion ? staticStyles : {}),

    '@media (prefers-reduced-motion: reduce)': {
      ...staticStyles,
    },
  };
}

/* =========================================================
 * Loader icons
 * ======================================================= */

function LoaderTypeIcon({ type, sx }) {
  const definition = getLoaderDefinition(type);

  switch (definition.icon) {
    case 'brand':
      return <DiamondOutlinedIcon sx={sx} />;

    case 'memory':
      return <MemoryOutlinedIcon sx={sx} />;

    case 'geometry':
      return <ViewInArOutlinedIcon sx={sx} />;

    case 'architecture':
      return <ArchitectureOutlinedIcon sx={sx} />;

    case 'download':
      return <CloudDownloadOutlinedIcon sx={sx} />;

    case 'save':
      return <SaveOutlinedIcon sx={sx} />;

    case 'settings':
      return <SettingsOutlinedIcon sx={sx} />;

    default:
      return <HourglassEmptyOutlinedIcon sx={sx} />;
  }
}

/* =========================================================
 * JewelCAD branding
 *
 * Uses vector Material UI icons.
 * No external image or logo dependency is introduced.
 * ======================================================= */

export function JewelCadLoaderBrand({
  size = 72,

  showName = true,

  showVersion = false,

  sx,
}) {
  const theme = useTheme();

  const brandSize = normalizeLoaderSize(size);

  return (
    <Stack spacing={1.25} alignItems="center" sx={sx}>
      <Box
        aria-hidden="true"
        sx={{
          width: brandSize,

          height: brandSize,

          display: 'grid',

          placeItems: 'center',

          borderRadius: 3,

          color: 'primary.main',

          border: `1px solid ${alpha(theme.palette.primary.main, 0.35)}`,

          background: `linear-gradient(
            145deg,
            ${alpha(theme.palette.primary.main, 0.15)},
            ${alpha(theme.palette.primary.main, 0.03)}
          )`,

          boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.08)}`,

          '@media (forced-colors: active)': {
            color: 'CanvasText',

            borderColor: 'CanvasText',

            background: 'Canvas',

            boxShadow: 'none',
          },
        }}
      >
        <DiamondOutlinedIcon
          sx={{
            fontSize: brandSize * 0.55,
          }}
        />
      </Box>

      {showName && (
        <Stack spacing={0.25} alignItems="center">
          <Typography
            component="div"
            variant="h6"
            fontWeight={700}
            sx={{
              letterSpacing: '-0.025em',
            }}
          >
            {APPLICATION_NAME}
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Jewellery Design Workspace
          </Typography>
        </Stack>
      )}

      {showVersion && (
        <Typography variant="caption" color="text.secondary">
          Version {APPLICATION_VERSION}
        </Typography>
      )}
    </Stack>
  );
}

/* =========================================================
 * Progress indicator
 * ======================================================= */

// Keep determinate, indeterminate, linear, and circular modes explicit.
// eslint-disable-next-line complexity
export function LoaderProgressIndicator({
  progress = null,

  indicator = LOADER_INDICATORS.CIRCULAR,

  size = PAGE_LOADER_CONFIG.defaultSize,

  thickness = PAGE_LOADER_CONFIG.defaultThickness,

  color = 'primary',

  label = 'Operation progress',

  showPercentage = true,

  sx,
}) {
  const reducedMotion = useLoaderReducedMotion();

  const normalizedProgress = normalizeLoaderProgress(progress);

  const determinate = normalizedProgress !== null;

  const normalizedSize = normalizeLoaderSize(size);

  const normalizedThickness =
    typeof thickness === 'number' && Number.isFinite(thickness)
      ? Math.min(8, Math.max(1, thickness))
      : PAGE_LOADER_CONFIG.defaultThickness;

  const normalizedIndicator = normalizeLoaderIndicator(indicator);

  const progressProps = {
    variant: determinate ? LOADER_PROGRESS_MODES.DETERMINATE : LOADER_PROGRESS_MODES.INDETERMINATE,

    value: determinate ? normalizedProgress : undefined,

    color,

    'aria-label': label,

    'aria-valuetext': determinate
      ? `${Math.floor(normalizedProgress)} percent reported progress`
      : undefined,
  };

  if (normalizedIndicator === LOADER_INDICATORS.LINEAR) {
    return (
      <Stack
        spacing={0.75}
        sx={{
          width: '100%',
          ...sx,
        }}
      >
        {determinate && showPercentage && (
          <Typography
            aria-hidden="true"
            variant="caption"
            fontWeight={600}
            color="text.secondary"
            textAlign="right"
            sx={{
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatLoaderProgress(normalizedProgress)}
          </Typography>
        )}

        <LinearProgress
          {...progressProps}
          sx={{
            height: 5,

            borderRadius: 8,

            overflow: 'hidden',

            ...getReducedMotionStyles(reducedMotion),

            ...(!determinate && {
              '@media (prefers-reduced-motion: reduce)': {
                '& .MuiLinearProgress-bar1': {
                  transform: 'none',
                  left: 0,
                  width: '35%',
                  animation: 'none !important',
                },

                '& .MuiLinearProgress-bar2': {
                  display: 'none',
                },
              },
            }),

            ...(!determinate &&
              reducedMotion && {
                '& .MuiLinearProgress-bar1': {
                  transform: 'none',
                  left: 0,
                  width: '35%',
                },

                '& .MuiLinearProgress-bar2': {
                  display: 'none',
                },
              }),
          }}
        />
      </Stack>
    );
  }

  return (
    <Box
      sx={{
        position: 'relative',

        width: normalizedSize,

        height: normalizedSize,

        flexShrink: 0,

        display: 'inline-flex',

        alignItems: 'center',

        justifyContent: 'center',

        ...sx,
      }}
    >
      <CircularProgress
        {...progressProps}
        size={normalizedSize}
        thickness={normalizedThickness}
        disableShrink={reducedMotion}
        sx={{
          ...getReducedMotionStyles(reducedMotion),

          ...(!determinate &&
            reducedMotion && {
              '& .MuiCircularProgress-circle': {
                strokeDasharray: '70px, 200px',
                strokeDashoffset: 0,
              },
            }),

          ...(!determinate && {
            '@media (prefers-reduced-motion: reduce)': {
              animation: 'none !important',

              '& .MuiCircularProgress-circle': {
                animation: 'none !important',
                strokeDasharray: '70px, 200px',
                strokeDashoffset: 0,
              },
            },
          }),
        }}
      />

      {determinate && showPercentage && normalizedSize >= 40 && (
        <Typography
          aria-hidden="true"
          variant="caption"
          fontWeight={700}
          sx={{
            position: 'absolute',

            inset: 0,

            display: 'grid',

            placeItems: 'center',

            fontSize: normalizedSize < 56 ? '0.625rem' : '0.75rem',

            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatLoaderProgress(normalizedProgress)}
        </Typography>
      )}
    </Box>
  );
}

/* =========================================================
 * Screen-reader status
 * ======================================================= */

function LoaderLiveStatus({ announcement }) {
  return (
    <Box
      component="span"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      sx={{
        position: 'absolute',

        width: 1,

        height: 1,

        padding: 0,

        margin: '-1px',

        overflow: 'hidden',

        clip: 'rect(0, 0, 0, 0)',

        clipPath: 'inset(50%)',

        whiteSpace: 'nowrap',

        border: 0,
      }}
    >
      {announcement}
    </Box>
  );
}

/* =========================================================
 * Loader cancellation
 *
 * A successful callback acknowledges the cancellation
 * request, not necessarily completion of cancellation.
 * ======================================================= */

export function useLoaderCancellation({
  onCancel,

  onCancelError,

  requestId = null,

  loading = true,
} = {}) {
  const [cancelling, setCancelling] = useState(false);

  const [cancelRequested, setCancelRequested] = useState(false);

  const [cancelFailed, setCancelFailed] = useState(false);

  const activeRef = useRef(false);

  const lockedRef = useRef(false);

  const generationRef = useRef(0);

  function unlockCancellation(generation) {
    if (activeRef.current && generation === generationRef.current) {
      lockedRef.current = false;
    }
  }

  useEffect(() => {
    activeRef.current = true;

    generationRef.current += 1;

    lockedRef.current = false;

    setCancelling(false);

    setCancelRequested(false);

    setCancelFailed(false);

    return () => {
      activeRef.current = false;

      generationRef.current += 1;

      lockedRef.current = false;
    };
  }, [requestId, loading]);

  const cancel = useCallback(async () => {
    if (!activeRef.current || !loading || lockedRef.current || typeof onCancel !== 'function') {
      return false;
    }

    lockedRef.current = true;

    const generation = generationRef.current;

    setCancelling(true);

    setCancelFailed(false);

    try {
      const result = await onCancel({
        requestId,
      });

      if (!activeRef.current || generation !== generationRef.current) {
        return false;
      }

      if (result === false || result?.success === false) {
        throw new Error('Cancellation request was rejected.');
      }

      setCancelRequested(true);

      return true;
    } catch {
      if (activeRef.current && generation === generationRef.current) {
        setCancelFailed(true);

        unlockCancellation(generation);

        try {
          await onCancelError?.({
            code: 'LOADER_CANCEL_FAILED',

            message: 'The cancellation request could not be completed.',
          });
        } catch {
          // Secondary reporting failures are isolated.
        }
      }

      return false;
    } finally {
      if (activeRef.current && generation === generationRef.current) {
        setCancelling(false);
      }
    }
  }, [onCancel, onCancelError, requestId, loading]);

  return {
    cancel,

    cancelling,

    cancelRequested,

    cancelFailed,
  };
}

/* =========================================================
 * Main PageLoader component
 * ======================================================= */

// PageLoader composes the loader's independent layout and lifecycle states.
// eslint-disable-next-line max-lines-per-function, complexity
export function PageLoader({
  loading = true,

  status,

  type = PAGE_LOADER_CONFIG.defaultType,

  variant = PAGE_LOADER_CONFIG.defaultVariant,

  indicator,

  title,

  message,

  stage,

  progress = null,

  requestId = null,

  size,

  color = 'primary',

  thickness,

  delayMs = PAGE_LOADER_CONFIG.defaultDelayMs,

  minimumDurationMs = PAGE_LOADER_CONFIG.defaultMinimumDurationMs,

  showBranding,

  showVersion = PAGE_LOADER_CONFIG.showApplicationVersion,

  showPercentage = PAGE_LOADER_CONFIG.showProgressPercentage,

  showElapsedTime = PAGE_LOADER_CONFIG.showElapsedTime,

  showLongRunningMessage = false,

  showMessage = true,

  showTitle = true,

  cancellable = false,

  onCancel,

  onCancelError,

  suppressWhenAncestorLoading = true,

  reserveSpace = false,

  minHeight,

  background = 'transparent',

  className,

  sx,

  testId = 'jewelcad-page-loader',

  clock = DEFAULT_LOADER_CLOCK,
}) {
  const theme = useTheme();

  const titleId = useId();

  const messageId = useId();

  const parentLoader = useLoaderContext();

  const normalizedVariant = normalizeLoaderVariant(variant);

  const layout = getLoaderLayout(normalizedVariant);

  const loaderState = createLoaderState({
    loading,
    status,
    type,
    progress,
    stage,
    title,
    message,
    cancellable,
    requestId,
  });

  const suppressed = suppressWhenAncestorLoading && parentLoader.ancestorLoading;

  const active = loaderState.loading && !suppressed;

  const visible = useDelayedLoader({
    loading: active,

    delayMs,

    minimumDurationMs,

    clock,
  });

  const elapsedMs = useLoaderElapsedTime({
    loading: active,

    enabled: showElapsedTime || showLongRunningMessage,

    requestId,
  });

  const cancellation = useLoaderCancellation({
    onCancel,

    onCancelError,

    requestId,

    loading: active,
  });

  const branded =
    typeof showBranding === 'boolean'
      ? showBranding
      : layout.branded && PAGE_LOADER_CONFIG.showBranding;

  const compact = layout.compact;

  const normalizedIndicator = normalizeLoaderIndicator(
    indicator ?? (branded ? LOADER_INDICATORS.BRAND : LOADER_INDICATORS.CIRCULAR),
  );

  const normalizedSize = normalizeLoaderSize(
    size ?? (compact ? 20 : PAGE_LOADER_CONFIG.defaultSize),
  );

  const cancelling =
    cancellation.cancelling ||
    cancellation.cancelRequested ||
    loaderState.status === LOADER_STATUSES.CANCELLING;

  const announcement = getProgressAnnouncement({
    loading: active && visible,

    title: loaderState.title,

    stage: loaderState.stage,

    progress: loaderState.progress,

    status: cancelling ? LOADER_STATUSES.CANCELLING : loaderState.status,
  });

  const resolvedMinHeight = minHeight ?? layout.minHeight;

  if (suppressed) {
    return null;
  }

  if (!visible) {
    if (!reserveSpace || !active) {
      return null;
    }

    return (
      <Box
        aria-hidden="true"
        sx={{
          width: layout.width,

          minHeight: resolvedMinHeight,

          ...sx,
        }}
      />
    );
  }

  const canCancel = active && loaderState.cancellable && typeof onCancel === 'function';

  const isOverlay = normalizedVariant === LOADER_VARIANTS.OVERLAY;

  const longRunning =
    active && showLongRunningMessage && elapsedMs >= PAGE_LOADER_CONFIG.longRunningThresholdMs;

  const progressIndicator = (
    <LoaderProgressIndicator
      progress={loaderState.progress}
      indicator={
        normalizedIndicator === LOADER_INDICATORS.BRAND
          ? LOADER_INDICATORS.LINEAR
          : normalizedIndicator
      }
      size={normalizedSize}
      thickness={thickness}
      color={color}
      label={`${loaderState.title} progress`}
      showPercentage={showPercentage}
    />
  );

  const content = (
    <Stack
      spacing={compact ? 1 : 2}
      direction={compact ? 'row' : 'column'}
      alignItems="center"
      justifyContent="center"
      sx={{
        width: compact ? 'auto' : '100%',

        minWidth: 0,

        maxWidth: layout.contentWidth,

        textAlign: compact ? 'left' : 'center',
      }}
    >
      {branded && !compact && <JewelCadLoaderBrand showVersion={showVersion} />}

      {!branded && !compact && loaderState.type !== LOADER_TYPES.GENERIC && (
        <Box
          aria-hidden="true"
          sx={{
            width: 48,

            height: 48,

            display: 'grid',

            placeItems: 'center',

            borderRadius: 2,

            color: 'primary.main',

            backgroundColor: alpha(theme.palette.primary.main, 0.08),

            '@media (forced-colors: active)': {
              border: '1px solid CanvasText',

              color: 'CanvasText',
            },
          }}
        >
          <LoaderTypeIcon
            type={loaderState.type}
            sx={{
              fontSize: 25,
            }}
          />
        </Box>
      )}

      {progressIndicator}

      {(showTitle || (showMessage && !compact)) && (
        <Stack
          spacing={0.5}
          sx={{
            minWidth: 0,

            width: compact ? 'auto' : '100%',
          }}
        >
          {showTitle && (
            <Typography
              id={titleId}
              component="div"
              variant={compact ? 'body2' : 'subtitle1'}
              fontWeight={600}
              sx={{
                overflowWrap: 'anywhere',
              }}
            >
              {cancelling ? 'Cancellation requested' : loaderState.title}
            </Typography>
          )}

          {showMessage && !compact && (
            <Typography
              id={messageId}
              variant="body2"
              color="text.secondary"
              sx={{
                lineHeight: 1.7,

                overflowWrap: 'anywhere',
              }}
            >
              {cancelling ? 'Waiting for the operation to stop.' : loaderState.message}
            </Typography>
          )}
        </Stack>
      )}

      {loaderState.stage && !compact && (
        <Chip
          size="small"
          variant="outlined"
          label={loaderState.stage}
          sx={{
            maxWidth: '100%',

            height: 'auto',

            '& .MuiChip-label': {
              py: 0.5,

              whiteSpace: 'normal',

              overflowWrap: 'anywhere',
            },
          }}
        />
      )}

      {showElapsedTime && active && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          Elapsed: {formatElapsedTime(elapsedMs)}
        </Typography>
      )}

      {longRunning && !compact && (
        <Typography variant="caption" color="text.secondary">
          This operation is taking longer than usual. Completion time is not yet known.
        </Typography>
      )}

      {canCancel && (
        <Button
          size="small"
          variant="outlined"
          color="inherit"
          disabled={cancelling}
          onClick={cancellation.cancel}
          sx={{
            textTransform: 'none',
          }}
        >
          {cancelling ? 'Cancellation requested' : 'Cancel operation'}
        </Button>
      )}

      {cancellation.cancelFailed && (
        <Typography role="alert" variant="caption" color="error.main">
          Unable to request cancellation. The operation may still be running.
        </Typography>
      )}
    </Stack>
  );

  return (
    <LoaderScope loading={active} visible={visible} type={loaderState.type}>
      <Box
        component="div"
        role="group"
        aria-busy={active}
        aria-labelledby={showTitle ? titleId : undefined}
        aria-label={showTitle ? undefined : loaderState.title}
        aria-describedby={showMessage && !compact ? messageId : undefined}
        data-testid={testId}
        data-loader-type={loaderState.type}
        data-loader-variant={normalizedVariant}
        data-loader-status={loaderState.status}
        className={className}
        sx={{
          position: isOverlay ? 'absolute' : 'relative',

          ...(isOverlay && {
            inset: 0,

            zIndex: 2,

            backgroundColor: alpha(theme.palette.background.default, 0.92),
          }),

          ...(!isOverlay && {
            backgroundColor: background,
          }),

          width: layout.width,

          minWidth: 0,

          minHeight: resolvedMinHeight,

          boxSizing: 'border-box',

          display: compact ? 'inline-flex' : 'flex',

          alignItems: 'center',

          justifyContent: 'center',

          p: layout.padding,

          '@media print': {
            display: 'none',
          },

          ...sx,
        }}
      >
        <LoaderLiveStatus announcement={announcement} />

        {layout.paper ? (
          <Paper
            variant="outlined"
            sx={{
              p: {
                xs: 2,
                sm: 3,
              },

              width: '100%',

              maxWidth: layout.contentWidth,

              borderRadius: 2,
            }}
          >
            {content}
          </Paper>
        ) : (
          content
        )}
      </Box>
    </LoaderScope>
  );
}

/* =========================================================
 * Specialized loaders
 * ======================================================= */

export function FullPageLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.APPLICATION}
      showBranding
      {...props}
      variant={LOADER_VARIANTS.FULL_PAGE}
    />
  );
}

export function ModuleLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.MODULE}
      showBranding={false}
      {...props}
      variant={LOADER_VARIANTS.MODULE}
    />
  );
}

export function PanelLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.DATA}
      showBranding={false}
      {...props}
      variant={LOADER_VARIANTS.PANEL}
    />
  );
}

export function InlineLoader(props) {
  return (
    <PageLoader
      showBranding={false}
      showMessage={false}
      showPercentage={false}
      size={18}
      delayMs={100}
      minimumDurationMs={200}
      {...props}
      variant={LOADER_VARIANTS.INLINE}
    />
  );
}

export function ButtonLoader(props) {
  return (
    <PageLoader
      size={16}
      showBranding={false}
      showTitle={false}
      showMessage={false}
      showPercentage={false}
      delayMs={0}
      minimumDurationMs={0}
      color="inherit"
      {...props}
      variant={LOADER_VARIANTS.BUTTON}
    />
  );
}

export function WorkspaceLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.WORKSPACE}
      indicator={LOADER_INDICATORS.LINEAR}
      showLongRunningMessage
      {...props}
      variant={LOADER_VARIANTS.WORKSPACE}
    />
  );
}

export function ViewportLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.VIEWPORT}
      showBranding={false}
      {...props}
      variant={LOADER_VARIANTS.VIEWPORT}
    />
  );
}

export function OverlayLoader(props) {
  return <PageLoader showBranding={false} {...props} variant={LOADER_VARIANTS.OVERLAY} />;
}

export function RouteLoader(props) {
  return <PageLoader type={LOADER_TYPES.ROUTE} variant={LOADER_VARIANTS.PAGE} {...props} />;
}

/* =========================================================
 * CAD-specific loaders
 *
 * These components display state only.
 * They never initialize or restart the native engine.
 * ======================================================= */

export function CadKernelLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.CAD_KERNEL}
      variant={LOADER_VARIANTS.WORKSPACE}
      indicator={LOADER_INDICATORS.LINEAR}
      showBranding={false}
      showElapsedTime
      showLongRunningMessage
      {...props}
    />
  );
}

export function GeometryWorkerLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.GEOMETRY_WORKER}
      variant={LOADER_VARIANTS.PANEL}
      indicator={LOADER_INDICATORS.LINEAR}
      showElapsedTime
      showLongRunningMessage
      {...props}
    />
  );
}

export function GeometryOperationLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.GEOMETRY_OPERATION}
      variant={LOADER_VARIANTS.PANEL}
      indicator={LOADER_INDICATORS.LINEAR}
      showElapsedTime
      showLongRunningMessage
      {...props}
    />
  );
}

export function WasmLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.WASM}
      variant={LOADER_VARIANTS.PANEL}
      indicator={LOADER_INDICATORS.LINEAR}
      showLongRunningMessage
      {...props}
    />
  );
}

export function TessellationLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.TESSELLATION}
      variant={LOADER_VARIANTS.VIEWPORT}
      indicator={LOADER_INDICATORS.LINEAR}
      {...props}
    />
  );
}

export function ProjectSaveLoader(props) {
  return <InlineLoader type={LOADER_TYPES.SAVE} {...props} />;
}

export function AutosaveLoader(props) {
  return <InlineLoader type={LOADER_TYPES.AUTOSAVE} delayMs={250} {...props} />;
}

export function CadImportLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.IMPORT}
      variant={LOADER_VARIANTS.PANEL}
      indicator={LOADER_INDICATORS.LINEAR}
      showElapsedTime
      {...props}
    />
  );
}

export function CadExportLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.EXPORT}
      variant={LOADER_VARIANTS.PANEL}
      indicator={LOADER_INDICATORS.LINEAR}
      showElapsedTime
      {...props}
    />
  );
}

export function GeometryValidationLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.VALIDATION}
      variant={LOADER_VARIANTS.PANEL}
      indicator={LOADER_INDICATORS.LINEAR}
      {...props}
    />
  );
}

export function WorkspaceRecoveryLoader(props) {
  return (
    <PageLoader
      type={LOADER_TYPES.RECOVERY}
      variant={LOADER_VARIANTS.WORKSPACE}
      indicator={LOADER_INDICATORS.LINEAR}
      showElapsedTime
      showLongRunningMessage
      {...props}
    />
  );
}

/* =========================================================
 * Redux loading integration
 *
 * Read-only selectors.
 *
 * Existing appSlice loading state may use a different
 * structure. Supply the appropriate selector adapter
 * rather than introducing a second loading store.
 * ======================================================= */

export function selectApplicationLoadingState(state) {
  return state?.app?.loading ?? null;
}

export function selectApplicationInitializationState(state) {
  return state?.app?.initialization ?? null;
}

export function selectCadKernelLoadingState(state) {
  return state?.app?.cad?.kernel ?? null;
}

export function selectGeometryWorkerLoadingState(state) {
  return state?.app?.cad?.worker ?? null;
}

export function selectApplicationSessionState(state) {
  return state?.app?.session ?? null;
}

function getExplicitReduxLoading(source) {
  if (typeof source.loading === 'boolean') {
    return source.loading;
  }

  if (typeof source.isLoading === 'boolean') {
    return source.isLoading;
  }

  if (typeof source.isInitializing === 'boolean') {
    return source.isInitializing;
  }

  return undefined;
}

function getReduxLoadingStatus(source, explicitLoading) {
  if (typeof source.status === 'string') {
    return source.status;
  }

  return explicitLoading === true ? LOADER_STATUSES.LOADING : LOADER_STATUSES.IDLE;
}

/* =========================================================
 * Redux state adapter
 *
 * Only explicitly active flags and statuses are treated
 * as loading. Unknown states remain inactive.
 *
 * Redux messages are not displayed by default because
 * they may contain backend or native diagnostic data.
 * ======================================================= */

export function adaptReduxLoadingState(
  rawState,
  {
    type = LOADER_TYPES.GENERIC,

    loadingKey,

    trustedDisplayText = false,
  } = {},
) {
  let source = rawState;

  if (loadingKey && source && typeof source === 'object') {
    source = Object.hasOwn(source, loadingKey) ? source[loadingKey] : undefined;
  }

  if (typeof source === 'boolean') {
    return createLoaderState({
      loading: source,
      type,
    });
  }

  if (!source || typeof source !== 'object') {
    return createLoaderState({
      loading: false,
      type,
    });
  }

  const explicitLoading = getExplicitReduxLoading(source);

  const status = getReduxLoadingStatus(source, explicitLoading);

  return createLoaderState({
    loading: explicitLoading,

    status,

    type,

    progress: typeof source.progress === 'number' ? source.progress : null,

    title: trustedDisplayText ? source.title : undefined,

    message: trustedDisplayText ? source.message : undefined,

    stage: trustedDisplayText ? source.stage : undefined,

    requestId: source.requestId ?? null,

    cancellable: source.cancellable === true,
  });
}

/* =========================================================
 * Redux selector factory
 * ======================================================= */

export function createReduxLoaderSelector({
  selectState = selectApplicationLoadingState,

  loadingKey,

  type = LOADER_TYPES.GENERIC,

  trustedDisplayText = false,
} = {}) {
  if (typeof selectState !== 'function') {
    throw new TypeError('A Redux loading selector is required.');
  }

  let previousSource;

  let previousResult;

  let initialized = false;

  return function selectLoader(state) {
    const source = selectState(state);

    if (initialized && Object.is(source, previousSource)) {
      return previousResult;
    }

    initialized = true;

    previousSource = source;

    previousResult = adaptReduxLoadingState(source, {
      type,
      loadingKey,
      trustedDisplayText,
    });

    return previousResult;
  };
}

/* =========================================================
 * Redux loading hook
 * ======================================================= */

export function useReduxLoader({
  selector = selectApplicationLoadingState,

  loadingKey,

  type = LOADER_TYPES.GENERIC,

  trustedDisplayText = false,
} = {}) {
  const loaderSelector = useMemo(
    () =>
      createReduxLoaderSelector({
        selectState: selector,

        loadingKey,

        type,

        trustedDisplayText,
      }),
    [selector, loadingKey, type, trustedDisplayText],
  );

  return useSelector(loaderSelector);
}

/* =========================================================
 * Redux-connected loader
 *
 * Must be mounted inside the Redux provider supplied
 * by AppProviders.jsx.
 * ======================================================= */

export function ReduxPageLoader({
  selector = selectApplicationLoadingState,

  loadingKey,

  type = LOADER_TYPES.GENERIC,

  trustedDisplayText = false,

  ...props
}) {
  const state = useReduxLoader({
    selector,

    loadingKey,

    type,

    trustedDisplayText,
  });

  return <PageLoader {...state} {...props} />;
}

export function ReduxCadKernelLoader(props) {
  return (
    <ReduxPageLoader
      selector={selectCadKernelLoadingState}
      type={LOADER_TYPES.CAD_KERNEL}
      variant={LOADER_VARIANTS.WORKSPACE}
      indicator={LOADER_INDICATORS.LINEAR}
      showBranding={false}
      showElapsedTime
      showLongRunningMessage
      {...props}
    />
  );
}

export function ReduxGeometryWorkerLoader(props) {
  return (
    <ReduxPageLoader
      selector={selectGeometryWorkerLoadingState}
      type={LOADER_TYPES.GEOMETRY_WORKER}
      variant={LOADER_VARIANTS.PANEL}
      indicator={LOADER_INDICATORS.LINEAR}
      showElapsedTime
      {...props}
    />
  );
}

/* =========================================================
 * Worker progress integration
 *
 * UI adapter contract, not a replacement for
 * kernelProtocol.js.
 *
 * The kernel client must validate native protocol
 * messages before forwarding them to this adapter.
 * ======================================================= */

export const WORKER_PROGRESS_EVENT_TYPES = Object.freeze({
  STARTED: 'started',

  PROGRESS: 'progress',

  COMPLETED: 'completed',

  FAILED: 'failed',

  CANCELLED: 'cancelled',
});

export const WORKER_PROGRESS_STAGES = Object.freeze({
  INITIALIZATION: 'initialization',

  WASM_LOADING: 'wasm-loading',

  KERNEL_INITIALIZATION: 'kernel-initialization',

  CAPABILITY_VERIFICATION: 'capability-verification',

  GEOMETRY_PROCESSING: 'geometry-processing',

  TESSELLATION: 'tessellation',

  VALIDATION: 'validation',

  IMPORT: 'import',

  EXPORT: 'export',

  DISPOSAL: 'disposal',
});

const WORKER_STAGE_LABELS = Object.freeze({
  [WORKER_PROGRESS_STAGES.INITIALIZATION]: 'Preparing geometry resources',

  [WORKER_PROGRESS_STAGES.WASM_LOADING]: 'Loading WebAssembly',

  [WORKER_PROGRESS_STAGES.KERNEL_INITIALIZATION]: 'Initializing native kernel',

  [WORKER_PROGRESS_STAGES.CAPABILITY_VERIFICATION]: 'Verifying native capabilities',

  [WORKER_PROGRESS_STAGES.GEOMETRY_PROCESSING]: 'Processing geometry',

  [WORKER_PROGRESS_STAGES.TESSELLATION]: 'Generating preview mesh',

  [WORKER_PROGRESS_STAGES.VALIDATION]: 'Validating geometry',

  [WORKER_PROGRESS_STAGES.IMPORT]: 'Processing imported geometry',

  [WORKER_PROGRESS_STAGES.EXPORT]: 'Preparing export',

  [WORKER_PROGRESS_STAGES.DISPOSAL]: 'Releasing geometry resources',
});

/* =========================================================
 * Worker progress scope validation
 * ======================================================= */

function isValidGeneration(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isValidRequestId(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 200;
}

export function normalizeWorkerProgressEvent(event) {
  if (!event || typeof event !== 'object') {
    return null;
  }

  if (!Object.values(WORKER_PROGRESS_EVENT_TYPES).includes(event.type)) {
    return null;
  }

  if (
    !isValidRequestId(event.requestId) ||
    !isValidGeneration(event.workerGeneration) ||
    !isValidGeneration(event.workspaceGeneration)
  ) {
    return null;
  }

  if (event.sequence !== undefined && !isValidGeneration(event.sequence)) {
    return null;
  }

  const stage =
    typeof event.stage === 'string' && Object.hasOwn(WORKER_STAGE_LABELS, event.stage)
      ? event.stage
      : null;

  return Object.freeze({
    type: event.type,

    requestId: event.requestId,

    workerGeneration: event.workerGeneration,

    workspaceGeneration: event.workspaceGeneration,

    sequence: event.sequence ?? null,

    progress: normalizeLoaderProgress(event.progress),

    stage,

    stageLabel: stage ? WORKER_STAGE_LABELS[stage] : null,
  });
}

export function matchesWorkerProgressScope(event, scope) {
  if (!event || !scope) {
    return false;
  }

  return (
    event.requestId === scope.requestId &&
    event.workerGeneration === scope.workerGeneration &&
    event.workspaceGeneration === scope.workspaceGeneration
  );
}

/* =========================================================
 * Worker progress reducer
 *
 * A terminal event cannot be reopened by stale progress.
 * Completion is accepted only from a terminal event,
 * never inferred from progress reaching 100%.
 * ======================================================= */

export function reduceWorkerProgress(previousState, rawEvent, scope) {
  const event = normalizeWorkerProgressEvent(rawEvent);

  if (!event || !matchesWorkerProgressScope(event, scope)) {
    return previousState;
  }

  if (previousState?.terminal === true) {
    return previousState;
  }

  if (
    event.sequence !== null &&
    previousState?.sequence !== null &&
    previousState?.sequence !== undefined &&
    event.sequence <= previousState.sequence
  ) {
    return previousState;
  }

  const statusMap = {
    [WORKER_PROGRESS_EVENT_TYPES.STARTED]: LOADER_STATUSES.RUNNING,

    [WORKER_PROGRESS_EVENT_TYPES.PROGRESS]: LOADER_STATUSES.PROCESSING,

    [WORKER_PROGRESS_EVENT_TYPES.COMPLETED]: LOADER_STATUSES.COMPLETED,

    [WORKER_PROGRESS_EVENT_TYPES.FAILED]: LOADER_STATUSES.FAILED,

    [WORKER_PROGRESS_EVENT_TYPES.CANCELLED]: LOADER_STATUSES.CANCELLED,
  };

  const status = statusMap[event.type];

  const terminal = isTerminalLoadingStatus(status);

  return Object.freeze({
    requestId: event.requestId,

    workerGeneration: event.workerGeneration,

    workspaceGeneration: event.workspaceGeneration,

    sequence: event.sequence ?? previousState?.sequence ?? null,

    status,

    loading: !terminal,

    terminal,

    progress: event.progress,

    stage: event.stageLabel ?? previousState?.stage ?? null,
  });
}

/* =========================================================
 * Worker progress subscription hook
 *
 * subscribe(listener) must return unsubscribe().
 *
 * The owner should supply stable subscribe and
 * getSnapshot functions. getSnapshot is optional
 * but prevents missing an event emitted before mount.
 * ======================================================= */

export function useGeometryWorkerProgress({
  subscribe,

  getSnapshot,

  requestId,

  workerGeneration,

  workspaceGeneration,

  enabled = true,

  initiallyLoading = false,
} = {}) {
  const [record, setRecord] = useState(null);

  const validScope =
    enabled &&
    isValidRequestId(requestId) &&
    isValidGeneration(workerGeneration) &&
    isValidGeneration(workspaceGeneration);

  const scopeKey = validScope
    ? JSON.stringify([requestId, workerGeneration, workspaceGeneration])
    : null;

  const initialState = useMemo(
    () => ({
      requestId,

      workerGeneration,

      workspaceGeneration,

      sequence: null,

      status: initiallyLoading ? LOADER_STATUSES.PENDING : LOADER_STATUSES.IDLE,

      loading: initiallyLoading,

      terminal: false,

      progress: null,

      stage: null,
    }),
    [requestId, workerGeneration, workspaceGeneration, initiallyLoading],
  );

  useEffect(() => {
    if (!validScope || typeof subscribe !== 'function') {
      return undefined;
    }

    let active = true;

    const scope = {
      requestId,

      workerGeneration,

      workspaceGeneration,
    };

    function handleProgress(event) {
      if (!active) {
        return;
      }

      setRecord((previous) => {
        const currentState = previous?.scopeKey === scopeKey ? previous.state : initialState;

        const nextState = reduceWorkerProgress(currentState, event, scope);

        if (nextState === currentState) {
          return previous;
        }

        return {
          scopeKey,
          state: nextState,
        };
      });
    }

    let unsubscribe;

    try {
      unsubscribe = subscribe(handleProgress);

      if (typeof unsubscribe !== 'function') {
        throw new TypeError('Worker progress subscription requires an unsubscribe function.');
      }

      const snapshot = getSnapshot?.();

      if (snapshot) {
        handleProgress(snapshot);
      }
    } catch {
      active = false;

      if (typeof unsubscribe === 'function') {
        try {
          unsubscribe();
        } catch {
          // Adapter-owned cleanup.
        }
      }

      setRecord({
        scopeKey,

        state: {
          ...initialState,

          status: LOADER_STATUSES.FAILED,

          loading: false,

          terminal: true,

          progress: null,

          subscriptionFailed: true,
        },
      });

      return undefined;
    }

    return () => {
      active = false;

      try {
        unsubscribe();
      } catch {
        // Do not crash the application during cleanup.
      }
    };
  }, [
    subscribe,
    getSnapshot,
    requestId,
    workerGeneration,
    workspaceGeneration,
    validScope,
    scopeKey,
    initialState,
  ]);

  if (!validScope) {
    return {
      ...initialState,

      loading: false,

      status: LOADER_STATUSES.IDLE,
    };
  }

  return record?.scopeKey === scopeKey ? record.state : initialState;
}

/* =========================================================
 * Worker-connected loader
 *
 * Native failures remain the responsibility of the
 * kernel client and ErrorBoundary.jsx.
 * ======================================================= */

export function WorkerProgressLoader({
  subscribe,

  getSnapshot,

  requestId,

  workerGeneration,

  workspaceGeneration,

  enabled = true,

  initiallyLoading = false,

  type = LOADER_TYPES.GEOMETRY_OPERATION,

  ...props
}) {
  const state = useGeometryWorkerProgress({
    subscribe,

    getSnapshot,

    requestId,

    workerGeneration,

    workspaceGeneration,

    enabled,

    initiallyLoading,
  });

  return (
    <PageLoader
      type={type}
      variant={LOADER_VARIANTS.PANEL}
      indicator={LOADER_INDICATORS.LINEAR}
      showElapsedTime
      showLongRunningMessage
      {...props}
      loading={state.loading}
      status={state.status}
      progress={state.progress}
      stage={state.stage}
      requestId={requestId}
    />
  );
}

/* =========================================================
 * Loading region
 *
 * Overlay mode preserves mounted children.
 * Native disabled fieldset and inert prevent interaction
 * with the underlying content while blocking is enabled.
 *
 * Portal-based controls require their own disabled state.
 * ======================================================= */

export function LoadingRegion({
  children,

  loading = false,

  blocking = true,

  type = LOADER_TYPES.DATA,

  loaderProps = {},

  sx,

  contentSx,

  testId = 'jewelcad-loading-region',
}) {
  const parent = useLoaderContext();

  const active = loading === true;

  const blocked = active && blocking;

  return (
    <Box
      aria-busy={active}
      data-testid={testId}
      sx={{
        position: 'relative',

        minWidth: 0,

        width: '100%',

        ...sx,
      }}
    >
      <Box
        component="fieldset"
        disabled={blocked}
        sx={{
          border: 0,

          m: 0,

          p: 0,

          minWidth: 0,

          width: '100%',

          ...contentSx,
        }}
      >
        <Box inert={blocked}>
          <LoaderScope loading={active} type={type}>
            {children}
          </LoaderScope>
        </Box>
      </Box>

      {!parent.ancestorLoading && (
        <OverlayLoader type={type} {...loaderProps} loading={active} minimumDurationMs={0} />
      )}
    </Box>
  );
}

/* =========================================================
 * Loading gate
 *
 * Does not initialize services or modify Redux.
 * ======================================================= */

export function LoadingGate({
  children,

  loading = false,

  type = LOADER_TYPES.PAGE,

  fallback,

  loaderProps = {},

  preserveChildren = false,
}) {
  if (preserveChildren) {
    return (
      <LoadingRegion loading={loading} type={type} loaderProps={loaderProps}>
        {children}
      </LoadingRegion>
    );
  }

  if (!loading) {
    return children;
  }

  if (fallback !== undefined) {
    return fallback;
  }

  return <PageLoader type={type} delayMs={0} minimumDurationMs={0} {...loaderProps} loading />;
}

/* =========================================================
 * React Suspense fallback
 *
 * Suspense owns the fallback lifetime. A minimum display
 * duration cannot be guaranteed after Suspense unmounts
 * the fallback component.
 * ======================================================= */

export function SuspenseLoader({
  type = LOADER_TYPES.ROUTE,

  variant = LOADER_VARIANTS.PAGE,

  ...props
}) {
  return (
    <PageLoader
      type={type}
      variant={variant}
      delayMs={120}
      minimumDurationMs={0}
      reserveSpace
      {...props}
      loading
    />
  );
}

export function LoadingSuspense({
  children,

  fallback,

  loaderProps = {},
}) {
  return (
    <Suspense fallback={fallback !== undefined ? fallback : <SuspenseLoader {...loaderProps} />}>
      {children}
    </Suspense>
  );
}

/* =========================================================
 * ErrorBoundary integration
 *
 * Optional combined boundary for isolated lazy modules.
 * Do not wrap an existing route error boundary again
 * solely to add a loading indicator.
 * ======================================================= */

export function LoadableBoundary({
  children,

  fallback,

  loaderProps = {},

  errorBoundaryProps = {},
}) {
  return (
    <ErrorBoundary name="Lazy Module Boundary" scope="module" {...errorBoundaryProps}>
      <LoadingSuspense fallback={fallback} loaderProps={loaderProps}>
        {children}
      </LoadingSuspense>
    </ErrorBoundary>
  );
}

/* =========================================================
 * Higher-order loading component
 * ======================================================= */

export function withPageLoader(WrappedComponent, defaultLoaderProps = {}) {
  function LoadingProtectedComponent({
    loading = false,

    loaderProps = {},

    ...componentProps
  }) {
    return (
      <LoadingGate
        loading={loading}
        loaderProps={{
          ...defaultLoaderProps,
          ...loaderProps,
        }}
      >
        <WrappedComponent {...componentProps} />
      </LoadingGate>
    );
  }

  LoadingProtectedComponent.displayName = `withPageLoader(${
    WrappedComponent.displayName ?? WrappedComponent.name ?? 'Component'
  })`;

  return LoadingProtectedComponent;
}

/* =========================================================
 * Isolated testing utilities
 *
 * These fixtures test UI loading behavior only.
 * They do not execute native CAD operations.
 * ======================================================= */

export function createTestLoaderClock({ initialTime = 0 } = {}) {
  let currentTime = Number.isFinite(initialTime) ? initialTime : 0;

  let nextTimerId = 0;

  const timers = new Map();

  function setTimeout(callback, delay = 0) {
    const id = ++nextTimerId;

    const normalizedDelay = Number.isFinite(delay) ? Math.max(0, delay) : 0;

    timers.set(id, {
      id,

      callback,

      executeAt: currentTime + normalizedDelay,
    });

    return id;
  }

  function clearTimeout(id) {
    timers.delete(id);
  }

  function advanceTime(milliseconds) {
    if (!Number.isFinite(milliseconds) || milliseconds < 0) {
      throw new TypeError('Time advancement must be a non-negative finite number.');
    }

    const targetTime = currentTime + milliseconds;

    let executions = 0;

    while (timers.size > 0) {
      const next = [...timers.values()]
        .filter((timer) => timer.executeAt <= targetTime)
        .sort((first, second) => first.executeAt - second.executeAt || first.id - second.id)[0];

      if (!next) {
        break;
      }

      executions += 1;

      if (executions > 10_000) {
        throw new Error('Test clock execution limit reached.');
      }

      timers.delete(next.id);

      currentTime = next.executeAt;

      next.callback();
    }

    currentTime = targetTime;
  }

  return {
    now() {
      return currentTime;
    },

    setTimeout,

    clearTimeout,

    advanceTime,

    getPendingTimerCount() {
      return timers.size;
    },

    dispose() {
      timers.clear();
    },
  };
}

/* =========================================================
 * Loader visibility test fixture
 * ======================================================= */

export function createLoaderVisibilityTestFixture({
  delayMs = 150,

  minimumDurationMs = 300,
} = {}) {
  const clock = createTestLoaderClock();

  const events = [];

  const controller = createLoaderVisibilityController({
    delayMs,

    minimumDurationMs,

    clock,

    onChange(visible) {
      events.push({
        visible,

        timestamp: clock.now(),
      });
    },
  });

  return {
    clock,

    controller,

    start() {
      controller.update(true);
    },

    stop() {
      controller.update(false);
    },

    advanceTime(milliseconds) {
      clock.advanceTime(milliseconds);
    },

    getSnapshot() {
      return controller.getSnapshot();
    },

    getEvents() {
      return events.map((event) => ({ ...event }));
    },

    dispose() {
      controller.dispose();

      clock.dispose();

      events.length = 0;
    },
  };
}

/* =========================================================
 * Worker progress test source
 *
 * Emits explicitly supplied test events.
 * Never creates synthetic successful CAD results.
 * ======================================================= */

export function createTestWorkerProgressSource() {
  const listeners = new Set();

  let latestEvent = null;

  let disposed = false;

  return {
    subscribe(listener) {
      if (disposed) {
        throw new Error('Test worker progress source is disposed.');
      }

      if (typeof listener !== 'function') {
        throw new TypeError('A progress listener is required.');
      }

      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },

    emit(event) {
      if (disposed) {
        return false;
      }

      const normalized = normalizeWorkerProgressEvent(event);

      if (!normalized) {
        return false;
      }

      latestEvent = {
        ...event,
      };

      for (const listener of [...listeners]) {
        listener(latestEvent);
      }

      return true;
    },

    getSnapshot() {
      return latestEvent ? { ...latestEvent } : null;
    },

    getListenerCount() {
      return listeners.size;
    },

    dispose() {
      disposed = true;

      latestEvent = null;

      listeners.clear();
    },
  };
}

/* =========================================================
 * Loader test harness
 * ======================================================= */

export function LoaderTestHarness({
  initialLoading = false,

  initialProgress = null,

  loaderProps = {},
}) {
  const [loading, setLoading] = useState(initialLoading);

  const [progress, setProgress] = useState(normalizeLoaderProgress(initialProgress));

  return (
    <Stack spacing={2}>
      <Stack direction="row" flexWrap="wrap" gap={1}>
        <Button
          data-testid="start-loader"
          onClick={() => {
            setLoading(true);
          }}
        >
          Start
        </Button>

        <Button
          data-testid="stop-loader"
          onClick={() => {
            setLoading(false);
          }}
        >
          Stop
        </Button>

        <Button
          data-testid="advance-loader-progress"
          onClick={() => {
            setProgress((previous) => Math.min(100, (previous ?? 0) + 10));
          }}
        >
          Advance test progress
        </Button>

        <Button
          data-testid="reset-loader-progress"
          onClick={() => {
            setProgress(null);
          }}
        >
          Indeterminate
        </Button>
      </Stack>

      <PageLoader {...loaderProps} loading={loading} progress={progress} />
    </Stack>
  );
}

/* =========================================================
 * Configuration validation
 * ======================================================= */

export function validatePageLoaderConfiguration() {
  const errors = [];

  if (PAGE_LOADER_CONFIG.defaultDelayMs < 0) {
    errors.push('Default loader delay must not be negative.');
  }

  if (PAGE_LOADER_CONFIG.defaultMinimumDurationMs < 0) {
    errors.push('Minimum loader duration must not be negative.');
  }

  if (PAGE_LOADER_CONFIG.simulateProgress) {
    errors.push('Artificial operation progress is prohibited.');
  }

  if (PAGE_LOADER_CONFIG.automaticallyCompleteProgress) {
    errors.push('Progress must not automatically mark an operation as completed.');
  }

  if (PAGE_LOADER_CONFIG.automaticallyInitializeCadKernel) {
    errors.push('CAD kernel initialization must remain service-owned.');
  }

  if (PAGE_LOADER_CONFIG.automaticallyInitializeWorker) {
    errors.push('Worker initialization must remain kernel-client-owned.');
  }

  if (PAGE_LOADER_CONFIG.manageApplicationBootstrap) {
    errors.push('Application bootstrap must remain AppProviders-owned.');
  }

  return {
    valid: errors.length === 0,

    errors,

    version: PAGE_LOADER_VERSION,

    applicationName: APPLICATION_NAME,

    simulatedProgress: false,

    nativeCadVerificationPerformed: false,

    integrationTestsExecuted: false,
  };
}

/* =========================================================
 * Public loading service
 * ======================================================= */

export const pageLoaderService = Object.freeze({
  version: PAGE_LOADER_VERSION,

  config: PAGE_LOADER_CONFIG,

  variants: LOADER_VARIANTS,

  types: LOADER_TYPES,

  statuses: LOADER_STATUSES,

  indicators: LOADER_INDICATORS,

  progressModes: LOADER_PROGRESS_MODES,

  definitions: LOADER_DEFINITIONS,

  createState: createLoaderState,

  normalizeType: normalizeLoaderType,

  normalizeVariant: normalizeLoaderVariant,

  normalizeStatus: normalizeLoaderStatus,

  normalizeProgress: normalizeLoaderProgress,

  normalizeDelay: normalizeLoaderDelay,

  normalizeMinimumDuration,

  normalizeSize: normalizeLoaderSize,

  getDefinition: getLoaderDefinition,

  getProgressMode: getLoaderProgressMode,

  getLayout: getLoaderLayout,

  formatProgress: formatLoaderProgress,

  formatElapsedTime,

  isLoadingStatus,

  isTerminalLoadingStatus,

  getProgressAnnouncement,

  createVisibilityController: createLoaderVisibilityController,

  createReduxSelector: createReduxLoaderSelector,

  adaptReduxState: adaptReduxLoadingState,

  normalizeWorkerProgressEvent,

  matchesWorkerProgressScope,

  reduceWorkerProgress,

  validateConfiguration: validatePageLoaderConfiguration,

  createTestClock: createTestLoaderClock,

  createVisibilityTestFixture: createLoaderVisibilityTestFixture,

  createTestWorkerProgressSource,
});

/* =========================================================
 * Compatibility aliases
 * ======================================================= */

export const ApplicationLoader = FullPageLoader;

export const LoadingSpinner = InlineLoader;

export const LoadingOverlay = OverlayLoader;

export const SuspenseFallback = SuspenseLoader;

export const CadWorkspaceLoader = WorkspaceLoader;

export const KernelInitializationLoader = CadKernelLoader;

export const WorkerLoader = GeometryWorkerLoader;

/* =========================================================
 * Default export
 * ======================================================= */

export default PageLoader;

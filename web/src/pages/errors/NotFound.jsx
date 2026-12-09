// web/src/pages/errors/NotFound.jsx
/* eslint-disable react-refresh/only-export-components -- This module intentionally exports Not Found utilities, hooks, and components. */

import { useCallback, useEffect, useRef, useState } from 'react';

import { useSelector } from 'react-redux';

import { useLocation, useNavigate } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Paper,
  Stack,
  Typography,
  useMediaQuery,
} from '@mui/material';

import { alpha, useTheme } from '@mui/material/styles';

import DiamondOutlinedIcon from '@mui/icons-material/DiamondOutlined';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ExploreOffOutlinedIcon from '@mui/icons-material/ExploreOffOutlined';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import ArchitectureOutlinedIcon from '@mui/icons-material/ArchitectureOutlined';
import KeyboardArrowRightRoundedIcon from '@mui/icons-material/KeyboardArrowRightRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import appConfig from '../../config/appConfig.js';

import * as routeConstants from '../../constants/routes.js';

import ErrorBoundary from '../../components/common/ErrorBoundary.jsx';

import { ModuleLoader } from '../../components/common/PageLoader.jsx';

/**
 * JewelCAD Studio — Not Found Page
 *
 * Phase 1, Step 1.7.4
 *
 * Implementation decisions:
 *
 * - The existing Material UI theme and AppProviders are inherited.
 * - No additional Redux, Router or Theme provider is created.
 * - Unknown paths are never displayed verbatim.
 * - Query strings, fragments, identifiers and navigation state
 *   are excluded from visible diagnostics.
 * - Browser history length and React Router history indexes
 *   are not treated as proof of a safe previous destination.
 * - Back navigation requires an explicitly trusted internal route.
 * - When no trusted previous route exists, the back button
 *   remains disabled.
 * - No automatic redirects are performed.
 * - Navigation uses replace to avoid retaining the invalid route.
 * - No project, authentication or CAD business logic is added.
 *
 * Integration limitations:
 *
 * - AppRoutes.jsx must register the dashboard and wildcard routes.
 * - Trusted previous-route tracking must be supplied by AppRoutes
 *   or a future centralized navigation service.
 * - Existing ErrorBoundary and ModuleLoader prop contracts
 *   require local integration verification.
 * - This source has not been executed or browser-tested.
 */

/* =========================================================
 * Version
 * ======================================================= */

export const NOT_FOUND_VERSION = '1.0.0';

/* =========================================================
 * Application configuration
 * ======================================================= */

const APPLICATION_NAME = appConfig.app?.name ?? 'JewelCAD Studio';

const APPLICATION_SHORT_NAME = appConfig.app?.shortName ?? 'JewelCAD';

const APPLICATION_VERSION = appConfig.app?.version ?? '0.1.0';

const APPLICATION_ROUTES = routeConstants.ROUTES ?? {};

const DEVELOPMENT_MODE = appConfig.app?.runtime?.isDevelopment === true;

/* =========================================================
 * Page configuration
 * ======================================================= */

export const NOT_FOUND_CONFIG = Object.freeze({
  version: NOT_FOUND_VERSION,

  errorCode: 404,

  errorName: 'Page Not Found',

  applicationName: APPLICATION_NAME,

  applicationVersion: APPLICATION_VERSION,

  maximumPathLength: 2048,

  maximumContentWidth: 960,

  maximumVisiblePathLength: 120,

  dashboardFallback: '/dashboard',

  showRequestedPath: true,

  showDevelopmentInformation: DEVELOPMENT_MODE,

  replaceInvalidHistoryEntry: true,

  allowExternalNavigation: false,

  allowAutomaticRedirect: false,

  allowUnverifiedHistoryNavigation: false,

  exposeQueryParameters: false,

  exposeHashFragments: false,

  exposeUnknownPathSegments: false,

  focusHeadingOnMount: true,
});

/* =========================================================
 * Navigation statuses
 * ======================================================= */

export const NOT_FOUND_NAVIGATION_STATUS = Object.freeze({
  IDLE: 'idle',

  NAVIGATING: 'navigating',

  FAILED: 'failed',
});

/* =========================================================
 * Navigation error codes
 * ======================================================= */

export const NOT_FOUND_ERROR_CODES = Object.freeze({
  INVALID_DESTINATION: 'INVALID_DESTINATION',

  UNREGISTERED_DESTINATION: 'UNREGISTERED_DESTINATION',

  CURRENT_ROUTE: 'CURRENT_ROUTE',

  ERROR_ROUTE: 'ERROR_ROUTE',

  NAVIGATION_UNAVAILABLE: 'NAVIGATION_UNAVAILABLE',

  NAVIGATION_FAILED: 'NAVIGATION_FAILED',
});

/* =========================================================
 * Safe pathname validation
 *
 * Reject ambiguous paths instead of decoding them.
 * ======================================================= */

function containsNotFoundControlCharacter(value) {
  for (const character of value) {
    const codePoint = character.codePointAt(0);

    if (codePoint <= 0x1f || codePoint === 0x7f) {
      return true;
    }
  }

  return false;
}

export function isSafeInternalPathname(value) {
  if (typeof value !== 'string') {
    return false;
  }

  if (value.length === 0 || value.length > NOT_FOUND_CONFIG.maximumPathLength) {
    return false;
  }

  if (!value.startsWith('/') || value.startsWith('//')) {
    return false;
  }

  if (containsNotFoundControlCharacter(value) || /[\s\\?#%:*]/.test(value)) {
    return false;
  }

  if (value.includes('//')) {
    return false;
  }

  const segments = value.split('/');

  if (segments.some((segment) => segment === '.' || segment === '..')) {
    return false;
  }

  return /^\/[A-Za-z0-9._~/-]*$/.test(value);
}

/* =========================================================
 * Pathname normalization
 * ======================================================= */

export function normalizeInternalPathname(value) {
  if (!isSafeInternalPathname(value)) {
    return null;
  }

  if (value === '/') {
    return '/';
  }

  return value.replace(/\/+$/, '');
}

/* =========================================================
 * Path comparison
 *
 * React Router routes are normally case-insensitive.
 * Conservative comparison prevents equivalent-path loops.
 * ======================================================= */

export function areEquivalentPathnames(first, second) {
  const normalizedFirst = normalizeInternalPathname(first);

  const normalizedSecond = normalizeInternalPathname(second);

  if (normalizedFirst === null || normalizedSecond === null) {
    return false;
  }

  return normalizedFirst.toLowerCase() === normalizedSecond.toLowerCase();
}

/* =========================================================
 * Centralized route lookup
 * ======================================================= */

function getNestedRoute(source, keys) {
  return keys.reduce(
    (current, key) => (current && typeof current === 'object' ? current[key] : undefined),
    source,
  );
}

export function resolveDashboardPath(routes = APPLICATION_ROUTES, configuration = appConfig) {
  const candidates = [
    getNestedRoute(routes, ['DASHBOARD', 'ROOT']),

    getNestedRoute(routes, ['DASHBOARD', 'INDEX']),

    getNestedRoute(routes, ['DASHBOARD', 'HOME']),

    routes.DASHBOARD,

    configuration.routing?.defaultRoute,

    NOT_FOUND_CONFIG.dashboardFallback,
  ];

  for (const candidate of candidates) {
    const normalized = normalizeInternalPathname(candidate);

    if (normalized && normalized !== '/' && !isErrorPathname(normalized)) {
      return normalized;
    }
  }

  return null;
}

/* =========================================================
 * Error route detection
 * ======================================================= */

export function isErrorPathname(pathname) {
  const normalized = normalizeInternalPathname(pathname);

  if (!normalized) {
    return true;
  }

  const value = normalized.toLowerCase();

  const configuredErrorRoutes = [
    APPLICATION_ROUTES.NOT_FOUND,

    getNestedRoute(APPLICATION_ROUTES, ['ERRORS', 'NOT_FOUND']),

    getNestedRoute(APPLICATION_ROUTES, ['ERRORS', 'FORBIDDEN']),

    getNestedRoute(APPLICATION_ROUTES, ['ERRORS', 'SERVER_ERROR']),

    appConfig.routing?.notFoundRoute,
  ];

  const reservedErrorRoutes = [
    '/404',

    '/403',

    '/500',

    '/error',

    '/errors',

    '/not-found',

    '/forbidden',

    '/unauthorized',
  ];

  const errorRoutes = [...configuredErrorRoutes, ...reservedErrorRoutes];

  const matchesErrorRoute = errorRoutes.some((route) => areEquivalentPathnames(normalized, route));

  return matchesErrorRoute || value.startsWith('/errors/') || value.startsWith('/error/');
}

/* =========================================================
 * Dashboard route
 * ======================================================= */

export const NOT_FOUND_DASHBOARD_PATH = resolveDashboardPath();

/* =========================================================
 * Registered recovery destinations
 *
 * Phase 1 assumes only the dashboard is a recovery
 * destination. AppRoutes may explicitly supply others.
 * ======================================================= */

export const DEFAULT_RECOVERY_ROUTES = Object.freeze(
  NOT_FOUND_DASHBOARD_PATH ? [NOT_FOUND_DASHBOARD_PATH] : [],
);

/* =========================================================
 * Registered route normalization
 * ======================================================= */

export function normalizeRecoveryRoutes(routes) {
  if (!Array.isArray(routes)) {
    return [];
  }

  const normalizedRoutes = routes
    .map(normalizeInternalPathname)
    .filter((route) => route !== null && route !== '/' && !isErrorPathname(route));

  return [...new Set(normalizedRoutes)];
}

/* =========================================================
 * Registered route verification
 * ======================================================= */

export function isRegisteredRecoveryRoute(pathname, registeredRoutes = DEFAULT_RECOVERY_ROUTES) {
  const normalized = normalizeInternalPathname(pathname);

  if (!normalized) {
    return false;
  }

  return normalizeRecoveryRoutes(registeredRoutes).some((route) =>
    areEquivalentPathnames(route, normalized),
  );
}

/* =========================================================
 * Safe requested-path presentation
 *
 * Only allowlisted static routes may be displayed.
 * Arbitrary unknown URL segments are always redacted.
 * ======================================================= */

export function sanitizeRequestedPathname(pathname, publicDisplayRoutes = DEFAULT_RECOVERY_ROUTES) {
  const normalized = normalizeInternalPathname(pathname);

  if (!normalized) {
    return '/[redacted]';
  }

  const knownRoute = normalizeRecoveryRoutes(publicDisplayRoutes).find((route) =>
    areEquivalentPathnames(route, normalized),
  );

  if (!knownRoute) {
    return '/[redacted]';
  }

  if (knownRoute.length > NOT_FOUND_CONFIG.maximumVisiblePathLength) {
    return '/[redacted]';
  }

  return knownRoute;
}

/* =========================================================
 * Safe destination validation
 * ======================================================= */

export function validateRecoveryDestination({
  destination,

  currentPathname,

  registeredRoutes = DEFAULT_RECOVERY_ROUTES,
}) {
  const normalized = normalizeInternalPathname(destination);

  if (!normalized || normalized === '/') {
    return {
      valid: false,

      destination: null,

      code: NOT_FOUND_ERROR_CODES.INVALID_DESTINATION,
    };
  }

  if (isErrorPathname(normalized)) {
    return {
      valid: false,

      destination: null,

      code: NOT_FOUND_ERROR_CODES.ERROR_ROUTE,
    };
  }

  if (areEquivalentPathnames(normalized, currentPathname)) {
    return {
      valid: false,

      destination: null,

      code: NOT_FOUND_ERROR_CODES.CURRENT_ROUTE,
    };
  }

  const registeredRoute = normalizeRecoveryRoutes(registeredRoutes).find((route) =>
    areEquivalentPathnames(route, normalized),
  );

  if (!registeredRoute) {
    return {
      valid: false,

      destination: null,

      code: NOT_FOUND_ERROR_CODES.UNREGISTERED_DESTINATION,
    };
  }

  return {
    valid: true,

    destination: registeredRoute,

    code: null,
  };
}

/* =========================================================
 * Trusted previous-route resolution
 *
 * Never derive trust from:
 *
 * - document.referrer
 * - window.history.length
 * - window.history.state.idx
 * - location.state.from
 * - redirect query parameters
 * - user-controlled URL parameters
 *
 * The caller must provide a previously verified,
 * registered internal destination.
 * ======================================================= */

export function resolveSafeBackDestination({
  trustedPreviousPathname = null,

  currentPathname,

  registeredRoutes = DEFAULT_RECOVERY_ROUTES,
}) {
  return validateRecoveryDestination({
    destination: trustedPreviousPathname,

    currentPathname,

    registeredRoutes,
  });
}

/* =========================================================
 * Feature configuration
 * ======================================================= */

export function resolveNotFoundFeatures(
  runtimeFeatures,
  configuredFeatures = appConfig.features ?? {},
) {
  const overrides = runtimeFeatures?.flags ?? runtimeFeatures;

  const resolved = {};

  for (const [key, enabled] of Object.entries(configuredFeatures)) {
    if (typeof enabled !== 'boolean') {
      continue;
    }

    resolved[key] = enabled === true && overrides?.[key] !== false;
  }

  return Object.freeze(resolved);
}

/* =========================================================
 * Redux selectors
 * ======================================================= */

export function selectNotFoundRuntimeFeatures(state) {
  return state?.app?.features ?? null;
}

export function selectNotFoundReducedMotion(state) {
  const accessibility = state?.app?.preferences?.accessibility;

  const preference = accessibility?.reducedMotion;

  return preference === true || preference === 'always' || preference === 'reduce';
}

/* =========================================================
 * Safe navigation error messages
 *
 * Never display raw exception messages or stack traces.
 * ======================================================= */

export function getSafeNavigationErrorMessage(code) {
  switch (code) {
    case NOT_FOUND_ERROR_CODES.INVALID_DESTINATION:
      return 'A safe recovery destination is unavailable.';

    case NOT_FOUND_ERROR_CODES.UNREGISTERED_DESTINATION:
      return 'The requested recovery page is not registered.';

    case NOT_FOUND_ERROR_CODES.CURRENT_ROUTE:
      return 'The recovery destination is the current page.';

    case NOT_FOUND_ERROR_CODES.ERROR_ROUTE:
      return 'The requested destination is another error page.';

    case NOT_FOUND_ERROR_CODES.NAVIGATION_UNAVAILABLE:
      return 'Navigation is currently unavailable.';

    case NOT_FOUND_ERROR_CODES.NAVIGATION_FAILED:
    default:
      return 'Unable to open the requested page. Please try again.';
  }
}

/* =========================================================
 * Recovery navigation controller
 *
 * Uses a known internal destination instead of blindly
 * calling navigate(-1).
 * ======================================================= */

export function createRecoveryNavigation({
  navigate,

  currentPathname,

  registeredRoutes = DEFAULT_RECOVERY_ROUTES,
}) {
  return async function recover(destination) {
    const validation = validateRecoveryDestination({
      destination,

      currentPathname,

      registeredRoutes,
    });

    if (!validation.valid) {
      return {
        success: false,

        code: validation.code,

        destination: null,
      };
    }

    if (typeof navigate !== 'function') {
      return {
        success: false,

        code: NOT_FOUND_ERROR_CODES.NAVIGATION_UNAVAILABLE,

        destination: null,
      };
    }

    try {
      await navigate(validation.destination, {
        replace: NOT_FOUND_CONFIG.replaceInvalidHistoryEntry,

        state: null,
      });

      return {
        success: true,

        code: null,

        destination: validation.destination,
      };
    } catch {
      return {
        success: false,

        code: NOT_FOUND_ERROR_CODES.NAVIGATION_FAILED,

        destination: null,
      };
    }
  };
}

/* =========================================================
 * Navigation hook
 * ======================================================= */

export function useNotFoundNavigation({
  navigate,

  currentPathname,

  registeredRoutes = DEFAULT_RECOVERY_ROUTES,
}) {
  const mountedRef = useRef(false);

  const navigatingRef = useRef(false);

  const requestGenerationRef = useRef(0);

  const [status, setStatus] = useState(NOT_FOUND_NAVIGATION_STATUS.IDLE);
  const [errorCode, setErrorCode] = useState(null);
  function releaseNavigationLock(generation) {
    if (mountedRef.current && generation === requestGenerationRef.current) {
      navigatingRef.current = false;
    }
  }

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      requestGenerationRef.current += 1;

      navigatingRef.current = false;
    };
  }, []);

  useEffect(() => {
    requestGenerationRef.current += 1;

    navigatingRef.current = false;

    setStatus(NOT_FOUND_NAVIGATION_STATUS.IDLE);

    setErrorCode(null);
  }, [currentPathname]);

  const recover = useCallback(
    async (destination) => {
      if (navigatingRef.current) {
        return false;
      }

      navigatingRef.current = true;

      const generation = ++requestGenerationRef.current;

      setErrorCode(null);

      setStatus(NOT_FOUND_NAVIGATION_STATUS.NAVIGATING);

      const execute = createRecoveryNavigation({
        navigate,

        currentPathname,

        registeredRoutes,
      });

      const result = await execute(destination);

      const requestIsCurrent = mountedRef.current && generation === requestGenerationRef.current;

      if (!requestIsCurrent) {
        return result.success;
      }

      releaseNavigationLock(generation);

      if (result.success) {
        setStatus(NOT_FOUND_NAVIGATION_STATUS.IDLE);

        return true;
      }

      setErrorCode(result.code);

      setStatus(NOT_FOUND_NAVIGATION_STATUS.FAILED);

      return false;
    },
    [navigate, currentPathname, registeredRoutes],
  );

  const clearError = useCallback(() => {
    if (navigatingRef.current) {
      return;
    }

    setErrorCode(null);

    setStatus(NOT_FOUND_NAVIGATION_STATUS.IDLE);
  }, []);

  return {
    status,

    errorCode,

    errorMessage: errorCode ? getSafeNavigationErrorMessage(errorCode) : null,

    navigating: status === NOT_FOUND_NAVIGATION_STATUS.NAVIGATING,

    recover,

    clearError,
  };
}

/* =========================================================
 * Theme-aware page styles
 * ======================================================= */

function getNotFoundStyles(theme, reducedMotion) {
  const primary = theme.palette.primary.main;

  const darkMode = theme.palette.mode === 'dark';

  return {
    root: {
      width: '100%',

      minWidth: 0,

      minHeight: {
        xs: 'calc(100dvh - 32px)',

        md: 'calc(100dvh - 64px)',
      },

      display: 'flex',

      alignItems: 'center',

      justifyContent: 'center',

      backgroundColor: 'background.default',

      backgroundImage: `
        radial-gradient(
          ellipse at 50% 15%,
          ${alpha(primary, darkMode ? 0.08 : 0.045)},
          transparent 60%
        )
      `,

      py: {
        xs: 3,

        md: 6,
      },

      boxSizing: 'border-box',

      '@media (forced-colors: active)': {
        backgroundImage: 'none',
      },
    },

    card: {
      position: 'relative',

      overflow: 'hidden',

      borderRadius: {
        xs: 3,

        md: 4,
      },

      backgroundColor: 'background.paper',

      backgroundImage: 'none',

      borderColor: 'divider',

      boxShadow: darkMode
        ? `0 24px 70px ${alpha(theme.palette.common.black, 0.22)}`
        : `0 24px 70px ${alpha(theme.palette.common.black, 0.055)}`,

      '@media (forced-colors: active)': {
        boxShadow: 'none',

        borderColor: 'CanvasText',
      },
    },

    illustration: {
      minWidth: 0,

      minHeight: {
        xs: 210,

        sm: 260,

        md: 380,
      },

      display: 'grid',

      placeItems: 'center',

      overflow: 'hidden',

      position: 'relative',

      backgroundColor: alpha(primary, darkMode ? 0.06 : 0.035),

      backgroundImage: `
        linear-gradient(
          ${alpha(primary, 0.045)} 1px,
          transparent 1px
        ),
        linear-gradient(
          90deg,
          ${alpha(primary, 0.045)} 1px,
          transparent 1px
        )
      `,

      backgroundSize: '24px 24px',

      borderRight: {
        xs: 0,

        md: 1,
      },

      borderBottom: {
        xs: 1,

        md: 0,
      },

      borderColor: 'divider',

      '@media (forced-colors: active)': {
        backgroundImage: 'none',

        backgroundColor: 'Canvas',
      },
    },

    button: {
      minHeight: 46,

      textTransform: 'none',

      fontWeight: 600,

      borderRadius: 2,

      whiteSpace: 'normal',

      transition: reducedMotion
        ? 'none'
        : theme.transitions.create(['background-color', 'border-color', 'box-shadow'], {
            duration: theme.transitions.duration.shorter,
          }),

      '&:focus-visible': {
        outline: `2px solid ${primary}`,

        outlineOffset: 4,
      },

      '@media (prefers-reduced-motion: reduce)': {
        transition: 'none',
      },

      '@media (forced-colors: active)': {
        '&:focus-visible': {
          outlineColor: 'Highlight',
        },
      },
    },
  };
}

/* =========================================================
 * JewelCAD branding
 * ======================================================= */

export function NotFoundBrand() {
  const theme = useTheme();

  const primary = theme.palette.primary.main;

  return (
    <Stack direction="row" alignItems="center" spacing={1.25}>
      <Box
        aria-hidden="true"
        sx={{
          width: 44,

          height: 44,

          flexShrink: 0,

          display: 'grid',

          placeItems: 'center',

          borderRadius: 2,

          color: 'primary.main',

          backgroundColor: alpha(primary, 0.1),

          border: `1px solid ${alpha(primary, 0.2)}`,
        }}
      >
        <DiamondOutlinedIcon
          sx={{
            fontSize: 26,
          }}
        />
      </Box>

      <Box
        sx={{
          minWidth: 0,
        }}
      >
        <Typography
          variant="subtitle1"
          fontWeight={700}
          sx={{
            lineHeight: 1.3,

            letterSpacing: '-0.025em',
          }}
        >
          {APPLICATION_NAME}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          Jewellery CAD Workspace
        </Typography>
      </Box>
    </Stack>
  );
}

/* =========================================================
 * Static CAD-inspired error illustration
 *
 * Decorative SVG only.
 * No native CAD engine or WebGL context is required.
 * ======================================================= */

export function NotFoundIllustration({ errorCode = 404 }) {
  const theme = useTheme();

  const primary = theme.palette.primary.main;

  const secondary = theme.palette.text.secondary;

  const outline = alpha(primary, 0.45);

  const faintOutline = alpha(primary, 0.18);

  return (
    <Box
      component="svg"
      viewBox="0 0 360 330"
      aria-hidden="true"
      focusable="false"
      sx={{
        width: '100%',

        maxWidth: {
          xs: 250,

          sm: 300,

          md: 360,
        },

        height: 'auto',

        display: 'block',

        overflow: 'visible',
      }}
    >
      <g fill="none" stroke={faintOutline} strokeWidth="1">
        <circle cx="180" cy="145" r="116" strokeDasharray="4 7" />

        <circle cx="180" cy="145" r="96" />

        <path d="M180 14V276" />

        <path d="M45 145H315" />

        <path d="M88 53 272 237" />

        <path d="M88 237 272 53" />
      </g>

      <g fill="none" stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
        <path d="M60 100 110 62 180 98 250 62 300 100" />

        <path d="M60 100 180 232 300 100" />

        <path d="M110 62 180 98 250 62" />

        <path d="M110 62 140 100 180 232" />

        <path d="M250 62 220 100 180 232" />

        <path d="M60 100H300" />
      </g>

      <g fill={alpha(primary, 0.07)} stroke={primary} strokeWidth="2" strokeLinejoin="round">
        <path d="M112 116 145 80 215 80 248 116 180 202Z" />

        <path d="M112 116H248" />

        <path d="M145 80 180 202 215 80" />

        <path d="M145 80 160 116 180 80 200 116 215 80" />

        <path d="M160 116 180 202 200 116" />
      </g>

      <g fill={primary} opacity="0.8">
        <circle cx="112" cy="116" r="3" />

        <circle cx="145" cy="80" r="3" />

        <circle cx="215" cy="80" r="3" />

        <circle cx="248" cy="116" r="3" />

        <circle cx="180" cy="202" r="3" />
      </g>

      <g fill="none" stroke={outline} strokeWidth="1">
        <path d="M112 218V236M248 218V236" />

        <path d="M112 230H248" />

        <path d="M112 230 120 226M112 230 120 234" />

        <path d="M248 230 240 226M248 230 240 234" />

        <path d="M266 80H282M266 202H282" />

        <path d="M276 80V202" />
      </g>

      <g fill={secondary} fontFamily="monospace" fontSize="9">
        <text x="180" y="244" textAnchor="middle">
          ROUTE NOT RESOLVED
        </text>

        <text x="35" y="30">
          JC / CAD
        </text>

        <text x="294" y="30">
          Z+
        </text>
      </g>

      <g transform="translate(38 250)" strokeWidth="1.8" strokeLinecap="round">
        <path d="M0 30H30" stroke={appConfig.grid?.axisColors?.x ?? '#EF4444'} />

        <path d="M0 30 20 10" stroke={appConfig.grid?.axisColors?.y ?? '#22C55E'} />

        <path d="M0 30V0" stroke={appConfig.grid?.axisColors?.z ?? '#3B82F6'} />
      </g>

      <text
        x="180"
        y="300"
        textAnchor="middle"
        fill={primary}
        fontSize="52"
        fontWeight="700"
        fontFamily="Arial, sans-serif"
        letterSpacing="8"
      >
        {errorCode}
      </text>
    </Box>
  );
}

/* =========================================================
 * Error status indicator
 * ======================================================= */

function NotFoundStatusIndicator({ errorCode }) {
  return (
    <Chip
      icon={<ExploreOffOutlinedIcon aria-hidden="true" />}
      label={`Error ${errorCode}`}
      color="warning"
      variant="outlined"
      size="small"
      sx={{
        alignSelf: 'flex-start',

        fontWeight: 600,

        borderRadius: 1.5,
      }}
    />
  );
}

/* =========================================================
 * Sanitized route information
 * ======================================================= */

export function RequestedPathInformation({
  pathname,

  publicDisplayRoutes = DEFAULT_RECOVERY_ROUTES,
}) {
  const safePath = sanitizeRequestedPathname(pathname, publicDisplayRoutes);

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,

        borderRadius: 2,

        backgroundColor: 'background.default',

        backgroundImage: 'none',

        minWidth: 0,
      }}
    >
      <Stack spacing={0.75}>
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <InfoOutlinedIcon
            aria-hidden="true"
            sx={{
              fontSize: 16,

              color: 'text.secondary',
            }}
          />

          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            Requested route
          </Typography>
        </Stack>

        <Typography
          component="code"
          variant="body2"
          sx={{
            fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',

            color: 'text.primary',

            overflowWrap: 'anywhere',

            wordBreak: 'break-word',

            userSelect: 'text',
          }}
        >
          {safePath}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            lineHeight: 1.6,
          }}
        >
          Sensitive URL information is hidden.
        </Typography>
      </Stack>
    </Paper>
  );
}

/* =========================================================
 * Recovery actions
 * ======================================================= */

export function NotFoundRecoveryActions({
  dashboardDestination,

  backDestination,

  navigating = false,

  onRecover,

  buttonStyles,
}) {
  const dashboardAvailable = dashboardDestination?.valid === true;

  const backAvailable = backDestination?.valid === true;

  const canNavigate = typeof onRecover === 'function';

  return (
    <Stack spacing={1.25}>
      <Stack
        direction={{
          xs: 'column',

          sm: 'row',
        }}
        spacing={1.25}
      >
        <Button
          fullWidth
          variant="contained"
          color="primary"
          disableElevation
          startIcon={<HomeRoundedIcon />}
          disabled={navigating || !dashboardAvailable || !canNavigate}
          onClick={() => {
            if (dashboardAvailable && canNavigate && !navigating) {
              onRecover(dashboardDestination.destination);
            }
          }}
          sx={buttonStyles}
        >
          Back to Dashboard
        </Button>

        <Button
          fullWidth
          variant="outlined"
          color="inherit"
          startIcon={<ArrowBackRoundedIcon />}
          disabled={navigating || !backAvailable || !canNavigate}
          aria-describedby={!backAvailable ? 'not-found-back-description' : undefined}
          onClick={() => {
            if (backAvailable && canNavigate && !navigating) {
              onRecover(backDestination.destination);
            }
          }}
          sx={buttonStyles}
        >
          Go Back
        </Button>
      </Stack>

      {!backAvailable && (
        <Typography
          id="not-found-back-description"
          variant="caption"
          color="text.secondary"
          sx={{
            lineHeight: 1.6,
          }}
        >
          No verified previous application page is available.
        </Typography>
      )}

      {!dashboardAvailable && (
        <Alert severity="warning" variant="outlined">
          The dashboard recovery route is currently unavailable. No automatic redirect will be
          attempted.
        </Alert>
      )}
    </Stack>
  );
}

/* =========================================================
 * Development information
 *
 * Only non-sensitive configuration information is shown.
 * ======================================================= */

function NotFoundDevelopmentInformation({ features }) {
  const rows = [
    {
      id: 'environment',

      label: 'Environment',

      value: appConfig.app?.environment ?? 'development',
    },

    {
      id: 'version',

      label: 'Application version',

      value: APPLICATION_VERSION,
    },

    {
      id: 'routing',

      label: 'Recovery policy',

      value: 'Registered internal routes only',
    },

    {
      id: 'project-management',

      label: 'Project management',

      value:
        features.projectManagement === true
          ? 'Enabled in configuration'
          : 'Disabled in configuration',
    },

    {
      id: 'cad-workspace',

      label: 'CAD workspace',

      value:
        features.cadWorkspace === true ? 'Enabled in configuration' : 'Disabled in configuration',
    },
  ];

  return (
    <Paper
      component="section"
      aria-labelledby="not-found-development-title"
      variant="outlined"
      sx={{
        p: 2,

        borderRadius: 2,

        backgroundImage: 'none',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          mb: 1.5,
        }}
      >
        <ArchitectureOutlinedIcon
          aria-hidden="true"
          sx={{
            fontSize: 18,

            color: 'primary.main',
          }}
        />

        <Typography
          id="not-found-development-title"
          component="h2"
          variant="subtitle2"
          fontWeight={700}
        >
          Development Information
        </Typography>
      </Stack>

      <Stack
        component="dl"
        spacing={1.25}
        divider={<Divider flexItem />}
        sx={{
          m: 0,
        }}
      >
        {rows.map((row) => (
          <Stack
            key={row.id}
            direction={{
              xs: 'column',

              sm: 'row',
            }}
            justifyContent="space-between"
            spacing={0.5}
          >
            <Typography component="dt" variant="caption" color="text.secondary">
              {row.label}
            </Typography>

            <Typography
              component="dd"
              variant="caption"
              fontWeight={600}
              sx={{
                m: 0,

                overflowWrap: 'anywhere',

                textAlign: {
                  xs: 'left',

                  sm: 'right',
                },
              }}
            >
              {row.value}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}

/* =========================================================
 * Page footer
 * ======================================================= */

function NotFoundFooter() {
  return (
    <Stack
      direction={{
        xs: 'column',

        sm: 'row',
      }}
      alignItems="center"
      justifyContent="space-between"
      spacing={1}
      sx={{
        px: {
          xs: 0.5,

          sm: 1,
        },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={0.75}>
        <DiamondOutlinedIcon
          aria-hidden="true"
          sx={{
            fontSize: 17,

            color: 'primary.main',
          }}
        />

        <Typography variant="caption" color="text.secondary">
          {APPLICATION_SHORT_NAME}
          {' Studio · '}v{APPLICATION_VERSION}
        </Typography>
      </Stack>

      <Typography variant="caption" color="text.secondary" textAlign="center">
        Jewellery Design & CAD Platform
      </Typography>
    </Stack>
  );
}

/* =========================================================
 * Document title and accessible heading focus
 * ======================================================= */

function useNotFoundAccessibility({
  headingRef,

  pathname,

  manageDocumentTitle,

  focusHeading,
}) {
  useEffect(() => {
    if (!manageDocumentTitle || typeof document === 'undefined') {
      return undefined;
    }

    const previousTitle = document.title;

    const errorTitle = `404 — Page Not Found | ${APPLICATION_NAME}`;

    document.title = errorTitle;

    return () => {
      if (document.title === errorTitle) {
        document.title = previousTitle;
      }
    };
  }, [manageDocumentTitle]);

  useEffect(() => {
    if (!focusHeading) {
      return;
    }

    headingRef.current?.focus({
      preventScroll: true,
    });
  }, [headingRef, pathname, focusHeading]);
}

/* =========================================================
 * Reusable Not Found presentation
 *
 * Can be rendered without Redux or React Router.
 * Requires the existing Material UI theme or a test theme.
 * ======================================================= */

// Keep the accessible error states and recovery actions together in one view.
// eslint-disable-next-line max-lines-per-function, complexity
export function NotFoundView({
  pathname = '/',

  dashboardDestination = {
    valid: false,

    destination: null,
  },

  backDestination = {
    valid: false,

    destination: null,
  },

  publicDisplayRoutes = DEFAULT_RECOVERY_ROUTES,

  features = appConfig.features ?? {},

  navigating = false,

  navigationError = null,

  onRecover,

  onDismissError,

  reducedMotion = false,

  showRequestedPath = NOT_FOUND_CONFIG.showRequestedPath,

  showDevelopmentInformation = NOT_FOUND_CONFIG.showDevelopmentInformation,

  manageDocumentTitle = true,

  focusHeading = NOT_FOUND_CONFIG.focusHeadingOnMount,
}) {
  const theme = useTheme();

  const headingRef = useRef(null);

  const systemReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)', {
    noSsr: true,
  });

  const shouldReduceMotion =
    reducedMotion || systemReducedMotion || theme.jewelcad?.metadata?.reducedMotion === true;

  const styles = getNotFoundStyles(theme, shouldReduceMotion);

  useNotFoundAccessibility({
    headingRef,

    pathname,

    manageDocumentTitle,

    focusHeading,
  });

  return (
    <Box
      data-testid="jewelcad-not-found"
      className="jc-not-found"
      aria-labelledby="not-found-title"
      sx={styles.root}
    >
      <Container
        maxWidth={false}
        sx={{
          maxWidth: NOT_FOUND_CONFIG.maximumContentWidth,

          px: {
            xs: 2,

            sm: 3,
          },
        }}
      >
        <Stack spacing={2.5}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={1.5}
          >
            <NotFoundBrand />

            <Chip
              label="Error Recovery"
              size="small"
              variant="outlined"
              sx={{
                fontWeight: 500,
              }}
            />
          </Stack>

          <Paper variant="outlined" sx={styles.card}>
            <Box
              sx={{
                display: 'grid',

                gridTemplateColumns: {
                  xs: 'minmax(0, 1fr)',

                  md: 'minmax(0, 0.9fr) minmax(0, 1.1fr)',
                },
              }}
            >
              <Box sx={styles.illustration}>
                <NotFoundIllustration errorCode={NOT_FOUND_CONFIG.errorCode} />
              </Box>

              <Stack
                spacing={2.5}
                sx={{
                  minWidth: 0,

                  p: {
                    xs: 2.5,

                    sm: 3.5,

                    md: 4.5,
                  },
                }}
              >
                <NotFoundStatusIndicator errorCode={NOT_FOUND_CONFIG.errorCode} />

                <Box>
                  <Typography
                    id="not-found-title"
                    ref={headingRef}
                    component="h1"
                    variant="h3"
                    tabIndex={-1}
                    fontWeight={700}
                    sx={{
                      fontSize: {
                        xs: '1.8rem',

                        sm: '2.2rem',

                        md: '2.5rem',
                      },

                      lineHeight: 1.2,

                      letterSpacing: '-0.045em',

                      overflowWrap: 'anywhere',

                      '&:focus': {
                        outline: 'none',
                      },
                    }}
                  >
                    Page not found
                  </Typography>

                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{
                      mt: 1.5,

                      lineHeight: 1.8,
                    }}
                  >
                    The page you are looking for may have been moved, removed, or is not available
                    in the current JewelCAD Studio release.
                  </Typography>
                </Box>

                {showRequestedPath && (
                  <RequestedPathInformation
                    pathname={pathname}
                    publicDisplayRoutes={publicDisplayRoutes}
                  />
                )}

                <Stack spacing={1}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    What you can do
                  </Typography>

                  <Stack
                    component="ul"
                    spacing={0.75}
                    sx={{
                      listStyle: 'none',

                      p: 0,

                      m: 0,
                    }}
                  >
                    {[
                      'Return to the application dashboard.',

                      'Check whether the page address is correct.',

                      'Return to a verified previous application page.',
                    ].map((message) => (
                      <Stack
                        component="li"
                        key={message}
                        direction="row"
                        alignItems="flex-start"
                        spacing={0.75}
                      >
                        <KeyboardArrowRightRoundedIcon
                          aria-hidden="true"
                          sx={{
                            color: 'primary.main',

                            fontSize: 18,

                            mt: 0.15,

                            flexShrink: 0,
                          }}
                        />

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            lineHeight: 1.65,
                          }}
                        >
                          {message}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>

                {navigationError && (
                  <Alert
                    severity="error"
                    variant="outlined"
                    onClose={typeof onDismissError === 'function' ? onDismissError : undefined}
                  >
                    {navigationError}
                  </Alert>
                )}

                <Box aria-busy={navigating}>
                  <NotFoundRecoveryActions
                    dashboardDestination={dashboardDestination}
                    backDestination={backDestination}
                    navigating={navigating}
                    onRecover={onRecover}
                    buttonStyles={styles.button}
                  />

                  {navigating && (
                    <Box
                      sx={{
                        mt: 1.5,
                      }}
                    >
                      <ModuleLoader
                        title="Opening page"
                        message="Please wait."
                        minHeight={80}
                        showBranding={false}
                        delayMs={200}
                        minimumDurationMs={0}
                      />
                    </Box>
                  )}

                  <Typography
                    role="status"
                    aria-live="polite"
                    aria-atomic="true"
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      display: navigating ? 'block' : 'none',

                      mt: 1,
                    }}
                  >
                    {navigating ? 'Opening the selected application page.' : ''}
                  </Typography>
                </Box>

                <Divider />

                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    lineHeight: 1.7,
                  }}
                >
                  Some jewellery design modules may remain unavailable until their corresponding
                  development phases are completed.
                </Typography>
              </Stack>
            </Box>
          </Paper>

          {showDevelopmentInformation && <NotFoundDevelopmentInformation features={features} />}

          <NotFoundFooter />
        </Stack>
      </Container>
    </Box>
  );
}

/* =========================================================
 * Minimal error-page fallback
 *
 * Used only if rendering the Not Found page itself fails.
 * Does not render another ErrorBoundary or PageLoader.
 * ======================================================= */

export function NotFoundRenderFallback({ onDashboard }) {
  const canRecover = typeof onDashboard === 'function';

  return (
    <Box
      sx={{
        minHeight: 320,

        display: 'grid',

        placeItems: 'center',

        p: 3,
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          width: '100%',

          maxWidth: 480,

          p: 3,

          borderRadius: 3,
        }}
      >
        <Stack spacing={2} alignItems="center" textAlign="center">
          <ErrorOutlineRoundedIcon
            aria-hidden="true"
            color="error"
            sx={{
              fontSize: 44,
            }}
          />

          <Typography component="h1" variant="h5" fontWeight={700}>
            Page unavailable
          </Typography>

          <Typography variant="body2" color="text.secondary">
            The error recovery page could not be displayed. You may return to the dashboard if it is
            available.
          </Typography>

          <Button
            variant="contained"
            startIcon={<HomeRoundedIcon />}
            disabled={!canRecover}
            onClick={onDashboard}
            sx={{
              textTransform: 'none',

              minHeight: 44,
            }}
          >
            Back to Dashboard
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}

/* =========================================================
 * Connected Not Found page
 *
 * Redux, Router and Theme providers are supplied by
 * the existing application architecture.
 * ======================================================= */

export function NotFound({
  registeredRoutes = DEFAULT_RECOVERY_ROUTES,

  trustedPreviousPathname = null,

  showRequestedPath = NOT_FOUND_CONFIG.showRequestedPath,

  showDevelopmentInformation = NOT_FOUND_CONFIG.showDevelopmentInformation,
}) {
  const location = useLocation();

  const navigate = useNavigate();

  const runtimeFeatures = useSelector(selectNotFoundRuntimeFeatures);

  const reducedMotion = useSelector(selectNotFoundReducedMotion);

  const features = resolveNotFoundFeatures(runtimeFeatures);

  const currentPathname = location.pathname;

  const dashboardDestination = validateRecoveryDestination({
    destination: NOT_FOUND_DASHBOARD_PATH,

    currentPathname,

    registeredRoutes,
  });

  const backDestination = resolveSafeBackDestination({
    trustedPreviousPathname,

    currentPathname,

    registeredRoutes,
  });

  const navigation = useNotFoundNavigation({
    navigate,

    currentPathname,

    registeredRoutes,
  });

  const { recover, clearError, navigating, errorMessage: navigationError } = navigation;

  const handleDashboardRecovery = useCallback(() => {
    if (!dashboardDestination.valid) {
      return;
    }

    recover(dashboardDestination.destination);
  }, [dashboardDestination.valid, dashboardDestination.destination, recover]);

  return (
    <ErrorBoundary
      name="Not Found Page"
      scope="page"
      resetKeys={[location.key]}
      fallback={
        <NotFoundRenderFallback
          onDashboard={dashboardDestination.valid ? handleDashboardRecovery : undefined}
        />
      }
    >
      <NotFoundView
        pathname={currentPathname}
        dashboardDestination={dashboardDestination}
        backDestination={backDestination}
        publicDisplayRoutes={DEFAULT_RECOVERY_ROUTES}
        features={features}
        navigating={navigating}
        navigationError={navigationError}
        onRecover={recover}
        onDismissError={clearError}
        reducedMotion={reducedMotion}
        showRequestedPath={showRequestedPath}
        showDevelopmentInformation={DEVELOPMENT_MODE && showDevelopmentInformation}
      />
    </ErrorBoundary>
  );
}

/* =========================================================
 * Isolated navigation test controller
 *
 * No real browser navigation is performed.
 * ======================================================= */

export function createNotFoundTestController({
  currentPathname = '/unknown-page',

  dashboardPath = NOT_FOUND_DASHBOARD_PATH,

  registeredRoutes = DEFAULT_RECOVERY_ROUTES,

  trustedPreviousPathname = null,

  navigationShouldFail = false,
} = {}) {
  const navigationCalls = [];

  async function testNavigate(destination, options) {
    navigationCalls.push({
      destination,

      options: {
        ...options,
      },
    });

    if (navigationShouldFail) {
      throw new Error('Injected navigation failure.');
    }
  }

  const recover = createRecoveryNavigation({
    navigate: testNavigate,

    currentPathname,

    registeredRoutes,
  });

  const dashboardDestination = validateRecoveryDestination({
    destination: dashboardPath,

    currentPathname,

    registeredRoutes,
  });

  const backDestination = resolveSafeBackDestination({
    trustedPreviousPathname,

    currentPathname,

    registeredRoutes,
  });

  return {
    dashboardDestination,

    backDestination,

    recover,

    recoverDashboard() {
      return recover(dashboardDestination.destination);
    },

    recoverPreviousPage() {
      return recover(backDestination.destination);
    },

    getNavigationCalls() {
      return navigationCalls.map((call) => ({
        destination: call.destination,

        options: {
          ...call.options,
        },
      }));
    },

    reset() {
      navigationCalls.length = 0;
    },
  };
}

/* =========================================================
 * Path safety test fixtures
 * ======================================================= */

export const NOT_FOUND_PATH_TEST_FIXTURES = Object.freeze([
  Object.freeze({
    input: '/dashboard',

    expected: true,
  }),

  Object.freeze({
    input: '/projects',

    expected: true,
  }),

  Object.freeze({
    input: '/dashboard/',

    expected: true,
  }),

  Object.freeze({
    input: 'https://example.com',

    expected: false,
  }),

  Object.freeze({
    input: '//example.com',

    expected: false,
  }),

  Object.freeze({
    input: ['java', 'script:alert(1)'].join(''),

    expected: false,
  }),

  Object.freeze({
    input: '/dashboard?token=secret',

    expected: false,
  }),

  Object.freeze({
    input: '/dashboard#secret',

    expected: false,
  }),

  Object.freeze({
    input: '/%2F%2Fexample.com',

    expected: false,
  }),

  Object.freeze({
    input: '/projects/../dashboard',

    expected: false,
  }),

  Object.freeze({
    input: '/projects/./dashboard',

    expected: false,
  }),

  Object.freeze({
    input: '/projects//dashboard',

    expected: false,
  }),

  Object.freeze({
    input: '/\\example.com',

    expected: false,
  }),

  Object.freeze({
    input: '/projects/:projectId',

    expected: false,
  }),

  Object.freeze({
    input: '/*',

    expected: false,
  }),

  Object.freeze({
    input: '',

    expected: false,
  }),

  Object.freeze({
    input: null,

    expected: false,
  }),

  Object.freeze({
    input: undefined,

    expected: false,
  }),
]);

/* =========================================================
 * Configuration validation
 *
 * Validates local policies only.
 * Does not verify actual application route registration.
 * ======================================================= */

export function validateNotFoundConfiguration() {
  const errors = [];

  if (NOT_FOUND_CONFIG.allowExternalNavigation) {
    errors.push('External recovery navigation must remain disabled.');
  }

  if (NOT_FOUND_CONFIG.allowAutomaticRedirect) {
    errors.push('Automatic error-page redirects must remain disabled.');
  }

  if (NOT_FOUND_CONFIG.allowUnverifiedHistoryNavigation) {
    errors.push('Unverified browser history navigation is prohibited.');
  }

  if (
    NOT_FOUND_CONFIG.exposeQueryParameters ||
    NOT_FOUND_CONFIG.exposeHashFragments ||
    NOT_FOUND_CONFIG.exposeUnknownPathSegments
  ) {
    errors.push('Sensitive URL information must remain hidden.');
  }

  if (
    !NOT_FOUND_DASHBOARD_PATH ||
    !isSafeInternalPathname(NOT_FOUND_DASHBOARD_PATH) ||
    isErrorPathname(NOT_FOUND_DASHBOARD_PATH)
  ) {
    errors.push('The configured dashboard recovery route is invalid.');
  }

  for (const fixture of NOT_FOUND_PATH_TEST_FIXTURES) {
    const actual = isSafeInternalPathname(fixture.input);

    if (actual !== fixture.expected) {
      errors.push('A pathname safety fixture failed.');
    }
  }

  const redactedPath = sanitizeRequestedPathname('/unknown/private-identifier');

  if (redactedPath !== '/[redacted]') {
    errors.push('Unknown path segments must be redacted.');
  }

  const loopValidation = validateRecoveryDestination({
    destination: '/dashboard',

    currentPathname: '/dashboard/',

    registeredRoutes: ['/dashboard'],
  });

  if (loopValidation.valid) {
    errors.push('Equivalent-path navigation must be rejected.');
  }

  return {
    valid: errors.length === 0,

    errors,

    version: NOT_FOUND_VERSION,

    dashboardPath: NOT_FOUND_DASHBOARD_PATH,

    routeRegistrationVerified: false,

    browserIntegrationVerified: false,
  };
}

/* =========================================================
 * Public Not Found utilities
 * ======================================================= */

export const notFoundService = Object.freeze({
  version: NOT_FOUND_VERSION,

  config: NOT_FOUND_CONFIG,

  navigationStatus: NOT_FOUND_NAVIGATION_STATUS,

  errorCodes: NOT_FOUND_ERROR_CODES,

  dashboardPath: NOT_FOUND_DASHBOARD_PATH,

  recoveryRoutes: DEFAULT_RECOVERY_ROUTES,

  isSafeInternalPathname,

  normalizeInternalPathname,

  areEquivalentPathnames,

  resolveDashboardPath,

  isErrorPathname,

  normalizeRecoveryRoutes,

  isRegisteredRecoveryRoute,

  sanitizeRequestedPathname,

  validateRecoveryDestination,

  resolveSafeBackDestination,

  resolveNotFoundFeatures,

  getSafeNavigationErrorMessage,

  createRecoveryNavigation,

  createTestController: createNotFoundTestController,

  validateConfiguration: validateNotFoundConfiguration,
});

/* =========================================================
 * Default export
 * ======================================================= */

export default NotFound;

// web/src/routes/AppRoutes.jsx

/* eslint-disable react-refresh/only-export-components -- This module intentionally exports route utilities, hooks, contexts, and components. */

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  createContext,
  useContext,
} from 'react';

import { useSelector } from 'react-redux';

import {
  BrowserRouter,
  MemoryRouter,
  Navigate,
  Route,
  Routes,
  matchPath,
  useLocation,
  useNavigate,
  useNavigationType,
  useInRouterContext,
} from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Typography,
  useMediaQuery,
} from '@mui/material';

import { useTheme } from '@mui/material/styles';

import DiamondOutlinedIcon from '@mui/icons-material/DiamondOutlined';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import ConstructionOutlinedIcon from '@mui/icons-material/ConstructionOutlined';

import appConfig from '../config/appConfig.js';

import * as routeConstants from '../constants/routes.js';
import * as roleConstants from '../constants/roles.js';

import ErrorBoundary from '../components/common/ErrorBoundary.jsx';

import { ModuleLoader } from '../components/common/PageLoader.jsx';

/**
 * JewelCAD Studio — Application Routing
 * Phase 1, Step 1.7.5
 *
 * Integration decisions:
 *
 * 1. Register only implemented pages.
 * 2. Dashboard and NotFound are lazy-loaded.
 * 3. AppRoutes does not create Redux, theme or application providers.
 * 4. BrowserRouter is created only when no router already exists.
 * 5. Authentication and RBAC are extension points.
 * 6. No unimplemented authentication page is imported.
 * 7. Previous-route recovery uses verified internal destinations.
 * 8. Unknown URLs, query parameters and fragments are never logged.
 * 9. Feature flags cannot enable unavailable application modules.
 * 10. Client-side route protection is not server authorization.
 *
 * Verification limitations:
 *
 * Existing ErrorBoundary and ModuleLoader component contracts
 * require local integration verification.
 *
 * App.jsx and main.jsx remain pending.
 *
 * Browser execution, production builds and integration tests
 * have not yet been performed.
 */

/* =========================================================
 * Version and application configuration
 * ======================================================= */

export const APP_ROUTES_VERSION = '1.0.0';

const APPLICATION_NAME = appConfig.app?.name ?? 'JewelCAD Studio';

const APPLICATION_ROUTES = routeConstants.ROUTES ?? {};

const APPLICATION_ROLES = roleConstants.ROLES ?? {};

const CONFIGURED_FEATURES = appConfig.features ?? {};

const IS_DEVELOPMENT = appConfig.app?.runtime?.isDevelopment === true;

/* =========================================================
 * Routing constants
 * ======================================================= */

export const ROUTE_IDS = Object.freeze({
  ROOT: 'root',

  DASHBOARD: 'dashboard',

  NOT_FOUND: 'not-found',
});

export const ROUTE_ACCESS_LEVELS = Object.freeze({
  PUBLIC: 'public',

  AUTHENTICATED: 'authenticated',

  RESTRICTED: 'restricted',
});

export const ROUTE_GUARD_STATUS = Object.freeze({
  ALLOWED: 'allowed',

  LOADING: 'loading',

  FEATURE_DISABLED: 'feature-disabled',

  AUTHENTICATION_REQUIRED: 'authentication-required',

  ACCESS_DENIED: 'access-denied',

  CONFIGURATION_ERROR: 'configuration-error',
});

export const ROUTE_NAVIGATION_ERROR_CODES = Object.freeze({
  INVALID_PATH: 'INVALID_PATH',

  UNREGISTERED_ROUTE: 'UNREGISTERED_ROUTE',

  CURRENT_ROUTE: 'CURRENT_ROUTE',

  ACCESS_DENIED: 'ACCESS_DENIED',

  NAVIGATION_FAILED: 'NAVIGATION_FAILED',

  NAVIGATION_UNAVAILABLE: 'NAVIGATION_UNAVAILABLE',
});

/* =========================================================
 * Safe internal pathname utilities
 * ======================================================= */

function containsRouteControlCharacter(value) {
  for (const character of value) {
    const codePoint = character.codePointAt(0);

    if (codePoint <= 0x1f || codePoint === 0x7f) {
      return true;
    }
  }

  return false;
}

export function isSafeInternalPathname(pathname) {
  if (typeof pathname !== 'string') {
    return false;
  }

  if (pathname.length === 0 || pathname.length > 2048) {
    return false;
  }

  if (!pathname.startsWith('/') || pathname.startsWith('//')) {
    return false;
  }

  if (
    containsRouteControlCharacter(pathname) ||
    /[\s\\?#%:*]/.test(pathname) ||
    pathname.includes('//')
  ) {
    return false;
  }

  if (pathname.split('/').some((segment) => segment === '.' || segment === '..')) {
    return false;
  }

  return /^\/[A-Za-z0-9._~/-]*$/.test(pathname);
}

export function normalizeRoutePath(pathname) {
  if (!isSafeInternalPathname(pathname)) {
    return null;
  }

  return pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
}

export function areEquivalentRoutes(first, second) {
  const firstPath = normalizeRoutePath(first);

  const secondPath = normalizeRoutePath(second);

  return Boolean(firstPath && secondPath && firstPath.toLowerCase() === secondPath.toLowerCase());
}

/* =========================================================
 * Centralized route resolution
 * ======================================================= */

function resolveFirstSafeRoute(candidates, fallback) {
  for (const candidate of candidates) {
    const normalized = normalizeRoutePath(candidate);

    if (normalized) {
      return normalized;
    }
  }

  return fallback;
}

export const DASHBOARD_PATH = resolveFirstSafeRoute(
  [
    APPLICATION_ROUTES.DASHBOARD?.ROOT,

    APPLICATION_ROUTES.DASHBOARD?.INDEX,

    APPLICATION_ROUTES.DASHBOARD?.HOME,

    APPLICATION_ROUTES.DASHBOARD,

    appConfig.routing?.defaultRoute,
  ],
  '/dashboard',
);

export const NOT_FOUND_PATH = resolveFirstSafeRoute(
  [
    APPLICATION_ROUTES.NOT_FOUND,

    APPLICATION_ROUTES.ERRORS?.NOT_FOUND,

    appConfig.routing?.notFoundRoute,
  ],
  '/404',
);

export const ROOT_PATH = '/';

/* =========================================================
 * BrowserRouter basename
 * ======================================================= */

export function normalizeRouterBasename(value) {
  if (value === undefined || value === null || value === '' || value === '/') {
    return '/';
  }

  const normalized = normalizeRoutePath(value);

  if (!normalized) {
    throw new Error('Invalid application router basename.');
  }

  return normalized;
}

export const ROUTER_BASENAME = normalizeRouterBasename(
  appConfig.routing?.basename ?? appConfig.routing?.basePath ?? '/',
);

/* =========================================================
 * Application routing configuration
 * ======================================================= */

export const APP_ROUTING_CONFIG = Object.freeze({
  version: APP_ROUTES_VERSION,

  basename: ROUTER_BASENAME,

  rootPath: ROOT_PATH,

  dashboardPath: DASHBOARD_PATH,

  notFoundPath: NOT_FOUND_PATH,

  authenticationEnabled: appConfig.routing?.authenticationEnabled === true,

  lazyLoadingEnabled: CONFIGURED_FEATURES.lazyLoading !== false,

  replaceRootRedirect: true,

  allowExternalNavigation: false,

  allowUnregisteredNavigation: false,

  trackPreviousRoutes: true,

  restoreScrollOnPop: true,

  resetScrollOnPush: true,

  focusRouteHeading: true,

  manageDocumentTitle: true,

  maximumHistoryEntries: 50,

  maximumScrollEntries: 50,

  exposeRawPathname: false,

  exposeQueryParameters: false,

  exposeHashFragments: false,

  developmentDiagnostics: IS_DEVELOPMENT,
});

/* =========================================================
 * Page loaders
 *
 * Only existing Phase 1 pages are imported.
 * ======================================================= */

const loadDashboardPage = () => import('../pages/dashboard/Dashboard.jsx');

const loadNotFoundPage = () => import('../pages/errors/NotFound.jsx');

const LazyDashboard = lazy(loadDashboardPage);

const LazyNotFound = lazy(loadNotFoundPage);

/* =========================================================
 * Registered route definitions
 * ======================================================= */

export const ROUTE_DEFINITIONS = Object.freeze([
  Object.freeze({
    id: ROUTE_IDS.DASHBOARD,

    path: DASHBOARD_PATH,

    title: 'Dashboard',

    description: 'JewelCAD Studio application dashboard',

    access: ROUTE_ACCESS_LEVELS.PUBLIC,

    feature: null,

    requiredRoles: Object.freeze([]),

    requiredPermissions: Object.freeze([]),

    component: LazyDashboard,

    loadComponent: loadDashboardPage,

    implemented: true,

    navigable: true,

    recoveryAllowed: true,

    trackHistory: true,

    resetScroll: true,

    focusHeading: true,
  }),

  Object.freeze({
    id: ROUTE_IDS.NOT_FOUND,

    path: NOT_FOUND_PATH,

    title: 'Page Not Found',

    description: 'Application route recovery',

    access: ROUTE_ACCESS_LEVELS.PUBLIC,

    feature: null,

    requiredRoles: Object.freeze([]),

    requiredPermissions: Object.freeze([]),

    component: LazyNotFound,

    loadComponent: loadNotFoundPage,

    implemented: true,

    navigable: false,

    recoveryAllowed: false,

    trackHistory: false,

    resetScroll: true,

    focusHeading: true,
  }),
]);

export const WILDCARD_ROUTE = Object.freeze({
  id: ROUTE_IDS.NOT_FOUND,

  path: '*',

  title: 'Page Not Found',

  description: 'Application route recovery',

  access: ROUTE_ACCESS_LEVELS.PUBLIC,

  feature: null,

  requiredRoles: Object.freeze([]),

  requiredPermissions: Object.freeze([]),

  component: LazyNotFound,

  implemented: true,

  navigable: false,

  recoveryAllowed: false,

  trackHistory: false,

  resetScroll: true,

  focusHeading: true,
});

/* =========================================================
 * Planned modules
 *
 * Metadata only.
 * No route registration or component imports.
 * ======================================================= */

export const PLANNED_ROUTE_FEATURES = Object.freeze([
  'authentication',

  'projectManagement',

  'cadWorkspace',

  'ringDesigner',

  'gemstoneLibrary',

  'settingBuilder',

  'manufacturingValidation',

  'weightCalculator',

  'costCalculator',

  'cadImport',

  'cadExport',

  'projectVersioning',

  'collaboration',

  'aiAssistant',

  'desktopIntegration',
]);

/* =========================================================
 * Route lookup
 * ======================================================= */

export function getRouteById(routeId, definitions = ROUTE_DEFINITIONS) {
  return definitions.find((definition) => definition.id === routeId) ?? null;
}

export function getRegisteredRoute(pathname, definitions = ROUTE_DEFINITIONS) {
  const normalized = normalizeRoutePath(pathname);

  if (!normalized) {
    return null;
  }

  return (
    definitions.find(
      (definition) =>
        definition.implemented === true &&
        Boolean(
          matchPath(
            {
              path: definition.path,

              end: true,

              caseSensitive: false,
            },
            normalized,
          ),
        ),
    ) ?? null
  );
}

export function getRouteMetadata(pathname, definitions = ROUTE_DEFINITIONS) {
  if (areEquivalentRoutes(pathname, ROOT_PATH)) {
    return getRouteById(ROUTE_IDS.DASHBOARD, definitions) ?? WILDCARD_ROUTE;
  }

  return getRegisteredRoute(pathname, definitions) ?? WILDCARD_ROUTE;
}

export function getSafeRouteIdentifier(pathname) {
  if (areEquivalentRoutes(pathname, ROOT_PATH)) {
    return ROUTE_IDS.ROOT;
  }

  return getRegisteredRoute(pathname)?.id ?? ROUTE_IDS.NOT_FOUND;
}

/* =========================================================
 * Route configuration validation
 * ======================================================= */

function validateCoreRouteRelationships(dashboard, notFound, errors) {
  if (!dashboard || dashboard.implemented !== true || dashboard.navigable !== true) {
    errors.push('The dashboard recovery route is unavailable.');
  }

  if (!notFound || notFound.implemented !== true) {
    errors.push('The Not Found route is unavailable.');
  }

  if (dashboard && areEquivalentRoutes(dashboard.path, ROOT_PATH)) {
    errors.push('The root redirect would target itself.');
  }

  if (dashboard && notFound && areEquivalentRoutes(dashboard.path, notFound.path)) {
    errors.push('Dashboard and error routes must be different.');
  }

  if (notFound && areEquivalentRoutes(notFound.path, ROOT_PATH)) {
    errors.push('The error route cannot replace the root route.');
  }
}

export function validateRouteConfiguration(definitions = ROUTE_DEFINITIONS) {
  const errors = [];

  const routeIds = new Set();

  const routePaths = new Set();

  for (const definition of definitions) {
    const normalized = normalizeRoutePath(definition.path);

    if (!normalized) {
      errors.push('A registered route has an invalid pathname.');

      continue;
    }

    const comparisonPath = normalized.toLowerCase();

    if (routePaths.has(comparisonPath)) {
      errors.push('Duplicate route pathname detected.');
    }

    if (routeIds.has(definition.id)) {
      errors.push('Duplicate route identifier detected.');
    }

    if (definition.implemented === true && !definition.component) {
      errors.push('An implemented route has no component.');
    }

    if (!Object.values(ROUTE_ACCESS_LEVELS).includes(definition.access)) {
      errors.push('An unsupported route access level was configured.');
    }

    if (definition.feature && typeof CONFIGURED_FEATURES[definition.feature] !== 'boolean') {
      errors.push('A route references an unknown feature flag.');
    }

    routeIds.add(definition.id);

    routePaths.add(comparisonPath);
  }

  const dashboard = getRouteById(ROUTE_IDS.DASHBOARD, definitions);

  const notFound = getRouteById(ROUTE_IDS.NOT_FOUND, definitions);

  validateCoreRouteRelationships(dashboard, notFound, errors);

  return {
    valid: errors.length === 0,

    errors,

    registeredRouteCount: definitions.length,

    version: APP_ROUTES_VERSION,
  };
}

export const ROUTE_CONFIGURATION_VALIDATION = validateRouteConfiguration();

/* =========================================================
 * Redux selectors
 * ======================================================= */

export function selectRoutingFeatures(state) {
  return state?.app?.features ?? null;
}

export function selectRoutingSession(state) {
  return state?.app?.session ?? null;
}

export function selectRoutingReducedMotion(state) {
  const preference = state?.app?.preferences?.accessibility?.reducedMotion;

  return preference === true || preference === 'always' || preference === 'reduce';
}

export function selectRoutingAnimationsEnabled(state) {
  return state?.app?.preferences?.theme?.animationsEnabled !== false;
}

/* =========================================================
 * Feature flag resolution
 *
 * Runtime flags may disable configured functionality.
 * They cannot enable features disabled in appConfig.
 * ======================================================= */

export function resolveRouteFeatures(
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

export function isRouteFeatureEnabled(
  featureName,

  features = CONFIGURED_FEATURES,
) {
  if (!featureName) {
    return true;
  }

  return features[featureName] === true;
}

/* =========================================================
 * Session normalization
 *
 * Session data is used for presentation-level guards.
 * No authentication tokens are read or persisted.
 * ======================================================= */

export function normalizeRoutingSession(session) {
  const status = typeof session?.status === 'string' ? session.status.toLowerCase() : 'unknown';

  const user = session?.user && typeof session.user === 'object' ? session.user : null;

  const activeUser = user?.status === 'active';

  const authenticated = status === 'authenticated' && Boolean(user?.id) && activeUser;

  const loading = [
    'initializing',

    'checking',

    'loading',

    'authenticating',

    'synchronizing',
  ].includes(status);

  const knownRoles = Object.values(APPLICATION_ROLES).filter((role) => typeof role === 'string');

  const role = knownRoles.includes(user?.role) ? user.role : null;

  const permissions = Array.isArray(session?.permissions)
    ? session.permissions.filter((permission) => typeof permission === 'string')
    : [];

  return {
    status,

    loading,

    authenticated,

    role,

    permissions,

    generation: Number.isSafeInteger(session?.generation) ? session.generation : 0,
  };
}

/* =========================================================
 * Route access evaluation
 *
 * Protected routes fail closed when authentication
 * is unavailable or permissions are missing.
 * ======================================================= */

export function evaluateRouteAccess(
  definition,

  {
    features = CONFIGURED_FEATURES,

    session = null,

    authenticationEnabled = APP_ROUTING_CONFIG.authenticationEnabled,
  } = {},
) {
  if (!definition || definition.implemented !== true) {
    return {
      allowed: false,

      status: ROUTE_GUARD_STATUS.CONFIGURATION_ERROR,
    };
  }

  if (!isRouteFeatureEnabled(definition.feature, features)) {
    return {
      allowed: false,

      status: ROUTE_GUARD_STATUS.FEATURE_DISABLED,
    };
  }

  const requiredRoles = definition.requiredRoles ?? [];

  const requiredPermissions = definition.requiredPermissions ?? [];

  const requiresAuthentication =
    definition.access !== ROUTE_ACCESS_LEVELS.PUBLIC ||
    requiredRoles.length > 0 ||
    requiredPermissions.length > 0;

  if (!requiresAuthentication) {
    return {
      allowed: true,

      status: ROUTE_GUARD_STATUS.ALLOWED,
    };
  }

  if (!authenticationEnabled) {
    return {
      allowed: false,

      status: ROUTE_GUARD_STATUS.CONFIGURATION_ERROR,
    };
  }

  const normalizedSession = normalizeRoutingSession(session);

  if (normalizedSession.loading) {
    return {
      allowed: false,

      status: ROUTE_GUARD_STATUS.LOADING,
    };
  }

  if (!normalizedSession.authenticated) {
    return {
      allowed: false,

      status: ROUTE_GUARD_STATUS.AUTHENTICATION_REQUIRED,
    };
  }

  if (requiredRoles.length > 0 && !requiredRoles.includes(normalizedSession.role)) {
    return {
      allowed: false,

      status: ROUTE_GUARD_STATUS.ACCESS_DENIED,
    };
  }

  const permissionSet = new Set(normalizedSession.permissions);

  if (!requiredPermissions.every((permission) => permissionSet.has(permission))) {
    return {
      allowed: false,

      status: ROUTE_GUARD_STATUS.ACCESS_DENIED,
    };
  }

  return {
    allowed: true,

    status: ROUTE_GUARD_STATUS.ALLOWED,
  };
}

/* =========================================================
 * Available navigation routes
 * ======================================================= */

export function getAvailableRoutes({
  features = CONFIGURED_FEATURES,

  session = null,

  authenticationEnabled = APP_ROUTING_CONFIG.authenticationEnabled,

  definitions = ROUTE_DEFINITIONS,
} = {}) {
  return definitions.filter(
    (definition) =>
      definition.implemented === true &&
      definition.navigable === true &&
      evaluateRouteAccess(definition, {
        features,

        session,

        authenticationEnabled,
      }).allowed,
  );
}

export function getRecoveryRoutes(options = {}) {
  return getAvailableRoutes(options)
    .filter((definition) => definition.recoveryAllowed === true)
    .map((definition) => definition.path);
}

/* =========================================================
 * Safe navigation destination validation
 * ======================================================= */

export function validateNavigationDestination(
  destination,

  {
    currentPathname = null,

    availableRoutes = getAvailableRoutes(),

    allowCurrentRoute = false,
  } = {},
) {
  const normalized = normalizeRoutePath(destination);

  if (!normalized) {
    return {
      valid: false,

      destination: null,

      code: ROUTE_NAVIGATION_ERROR_CODES.INVALID_PATH,
    };
  }

  if (!allowCurrentRoute && areEquivalentRoutes(normalized, currentPathname)) {
    return {
      valid: false,

      destination: null,

      code: ROUTE_NAVIGATION_ERROR_CODES.CURRENT_ROUTE,
    };
  }

  const registered = availableRoutes.find(
    (definition) =>
      definition.implemented === true &&
      definition.navigable === true &&
      areEquivalentRoutes(definition.path, normalized),
  );

  if (!registered) {
    return {
      valid: false,

      destination: null,

      code: ROUTE_NAVIGATION_ERROR_CODES.UNREGISTERED_ROUTE,
    };
  }

  return {
    valid: true,

    destination: registered.path,

    routeId: registered.id,

    code: null,
  };
}

/* =========================================================
 * Safe navigation controller
 * ======================================================= */

export function createSafeNavigation({
  navigate,

  getCurrentPathname,

  getAvailableRouteDefinitions,
}) {
  return async function navigateSafely(
    destination,

    options = {},
  ) {
    if (
      typeof navigate !== 'function' ||
      typeof getCurrentPathname !== 'function' ||
      typeof getAvailableRouteDefinitions !== 'function'
    ) {
      return {
        success: false,

        code: ROUTE_NAVIGATION_ERROR_CODES.NAVIGATION_UNAVAILABLE,
      };
    }

    const validation = validateNavigationDestination(destination, {
      currentPathname: getCurrentPathname(),

      availableRoutes: getAvailableRouteDefinitions(),

      allowCurrentRoute: options.allowCurrentRoute === true,
    });

    if (!validation.valid) {
      return {
        success: false,

        code: validation.code,
      };
    }

    try {
      await navigate(validation.destination, {
        replace: options.replace === true,

        state: null,
      });

      return {
        success: true,

        destination: validation.destination,

        routeId: validation.routeId,

        code: null,
      };
    } catch {
      return {
        success: false,

        code: ROUTE_NAVIGATION_ERROR_CODES.NAVIGATION_FAILED,
      };
    }
  };
}

/* =========================================================
 * Trusted route history
 *
 * Stores registered canonical routes only.
 *
 * Does not use:
 * - document.referrer
 * - history.length
 * - history.state.idx
 * - location.state.from
 * - redirect query parameters
 *
 * This is an internal visit history, not a copy
 * of the browser's complete history stack.
 * ======================================================= */

export function createTrustedRouteHistory({
  maximumEntries = APP_ROUTING_CONFIG.maximumHistoryEntries,
} = {}) {
  const limit =
    Number.isSafeInteger(maximumEntries) && maximumEntries > 0 ? Math.min(maximumEntries, 100) : 50;

  let entries = [];

  function record({
    pathname,

    locationKey,

    navigationType = 'PUSH',

    availableRoutes = getAvailableRoutes(),
  }) {
    const validation = validateNavigationDestination(pathname, {
      availableRoutes,

      allowCurrentRoute: true,
    });

    if (!validation.valid) {
      return false;
    }

    const definition = availableRoutes.find((route) => route.id === validation.routeId);

    if (definition?.trackHistory !== true || definition?.recoveryAllowed !== true) {
      return false;
    }

    const entry = {
      pathname: validation.destination,

      routeId: validation.routeId,

      locationKey: typeof locationKey === 'string' ? locationKey : null,
    };

    const lastEntry = entries.at(-1);

    if (
      lastEntry &&
      lastEntry.locationKey === entry.locationKey &&
      areEquivalentRoutes(lastEntry.pathname, entry.pathname)
    ) {
      return false;
    }

    if (navigationType === 'POP') {
      const existingIndex = entries.findLastIndex(
        (item) => item.locationKey !== null && item.locationKey === entry.locationKey,
      );

      if (existingIndex >= 0) {
        entries = entries.slice(0, existingIndex + 1);

        return true;
      }

      // Unknown POP entries cannot establish
      // a trustworthy earlier navigation sequence.

      entries = [entry];

      return true;
    }

    if (navigationType === 'REPLACE' && entries.length > 0) {
      entries[entries.length - 1] = entry;
    } else {
      entries.push(entry);
    }

    if (entries.length > limit) {
      entries = entries.slice(-limit);
    }

    return true;
  }

  function getPreviousPathname(
    currentPathname,

    availableRoutes = getAvailableRoutes(),
  ) {
    for (let index = entries.length - 1; index >= 0; index -= 1) {
      const entry = entries[index];

      const validation = validateNavigationDestination(entry.pathname, {
        currentPathname,

        availableRoutes,
      });

      if (validation.valid) {
        const definition = availableRoutes.find((route) => route.id === validation.routeId);

        if (definition?.recoveryAllowed === true) {
          return validation.destination;
        }
      }
    }

    return null;
  }

  function prune(availableRoutes) {
    entries = entries.filter(
      (entry) =>
        validateNavigationDestination(entry.pathname, {
          availableRoutes,

          allowCurrentRoute: true,
        }).valid,
    );
  }

  return {
    record,

    prune,

    getPreviousPathname,

    getEntries() {
      return entries.map((entry) => ({
        ...entry,
      }));
    },

    clear() {
      entries = [];
    },

    getSize() {
      return entries.length;
    },
  };
}

/* =========================================================
 * Scroll position storage
 *
 * In-memory only.
 * No URL parameters or browser storage are used.
 * ======================================================= */

export function createRouteScrollStore({
  maximumEntries = APP_ROUTING_CONFIG.maximumScrollEntries,
} = {}) {
  const limit =
    Number.isSafeInteger(maximumEntries) && maximumEntries > 0 ? Math.min(maximumEntries, 100) : 50;

  const positions = new Map();

  return {
    save(key, position) {
      if (
        typeof key !== 'string' ||
        !Number.isFinite(position?.x) ||
        !Number.isFinite(position?.y)
      ) {
        return false;
      }

      positions.delete(key);

      positions.set(key, {
        x: Math.max(0, position.x),

        y: Math.max(0, position.y),
      });

      while (positions.size > limit) {
        const oldestKey = positions.keys().next().value;

        positions.delete(oldestKey);
      }

      return true;
    },

    get(key) {
      const position = positions.get(key);

      return position ? { ...position } : null;
    },

    delete(key) {
      positions.delete(key);
    },

    clear() {
      positions.clear();
    },

    getSize() {
      return positions.size;
    },
  };
}

/* =========================================================
 * Routing context
 * ======================================================= */

export const ApplicationRoutingContext = createContext(null);

export function useApplicationRouting() {
  const context = useContext(ApplicationRoutingContext);

  if (!context) {
    throw new Error('useApplicationRouting must be used inside AppRoutes.');
  }

  return context;
}

export function useOptionalApplicationRouting() {
  return useContext(ApplicationRoutingContext);
}

export function useSafeNavigation() {
  return useApplicationRouting().navigateSafely;
}

export function useCurrentRouteMetadata() {
  return useApplicationRouting().metadata;
}

export function useTrustedPreviousRoute() {
  return useApplicationRouting().trustedPreviousPathname;
}

/* =========================================================
 * Routing provider
 *
 * Internal context only.
 * Existing AppProviders remains the root provider.
 * ======================================================= */

export function ApplicationRoutingProvider({
  children,

  authenticationEnabled = APP_ROUTING_CONFIG.authenticationEnabled,

  historyFactory = createTrustedRouteHistory,

  scrollStoreFactory = createRouteScrollStore,
}) {
  const location = useLocation();

  const navigate = useNavigate();

  const navigationType = useNavigationType();

  const runtimeFeatures = useSelector(selectRoutingFeatures);

  const session = useSelector(selectRoutingSession);

  const reducedMotion = useSelector(selectRoutingReducedMotion);

  const animationsEnabled = useSelector(selectRoutingAnimationsEnabled);

  const features = useMemo(() => resolveRouteFeatures(runtimeFeatures), [runtimeFeatures]);

  const availableRoutes = useMemo(
    () =>
      getAvailableRoutes({
        features,

        session,

        authenticationEnabled,
      }),
    [features, session, authenticationEnabled],
  );

  const recoveryRoutes = useMemo(
    () =>
      availableRoutes.filter((route) => route.recoveryAllowed === true).map((route) => route.path),
    [availableRoutes],
  );

  const metadata = getRouteMetadata(location.pathname);

  const [history] = useState(() => historyFactory());

  const [scrollStore] = useState(() => scrollStoreFactory());

  const normalizedSession = normalizeRoutingSession(session);

  const sessionGeneration = normalizedSession.generation;

  const sessionIdentity = normalizedSession.authenticated ? session?.user?.id : null;

  const scopeRef = useRef({
    generation: sessionGeneration,

    userId: sessionIdentity,
  });

  const [historySnapshot, setHistorySnapshot] = useState({
    generation: sessionGeneration,

    userId: sessionIdentity,

    locationKey: null,

    previousPathname: null,
  });

  const currentNavigationRef = useRef({
    pathname: location.pathname,

    availableRoutes,

    navigate,
  });

  useLayoutEffect(() => {
    currentNavigationRef.current = {
      pathname: location.pathname,

      availableRoutes,

      navigate,
    };
  }, [location.pathname, availableRoutes, navigate]);

  useLayoutEffect(() => {
    const scopeChanged =
      scopeRef.current.generation !== sessionGeneration ||
      scopeRef.current.userId !== sessionIdentity;

    if (scopeChanged) {
      history.clear();

      scrollStore.clear();

      scopeRef.current = {
        generation: sessionGeneration,

        userId: sessionIdentity,
      };
    }

    history.prune(availableRoutes);

    const previousPathname = history.getPreviousPathname(
      location.pathname,

      availableRoutes,
    );

    history.record({
      pathname: location.pathname,

      locationKey: location.key,

      navigationType,

      availableRoutes,
    });

    setHistorySnapshot((previous) => {
      if (
        previous.generation === sessionGeneration &&
        previous.userId === sessionIdentity &&
        previous.locationKey === location.key &&
        previous.previousPathname === previousPathname
      ) {
        return previous;
      }

      return {
        generation: sessionGeneration,

        userId: sessionIdentity,

        locationKey: location.key,

        previousPathname,
      };
    });
  }, [
    history,

    scrollStore,

    sessionGeneration,

    sessionIdentity,

    availableRoutes,

    location.pathname,

    location.key,

    navigationType,
  ]);

  const historyScopeMatches =
    historySnapshot.generation === sessionGeneration &&
    historySnapshot.userId === sessionIdentity &&
    historySnapshot.locationKey === location.key;

  const trustedPreviousPathname = historyScopeMatches ? historySnapshot.previousPathname : null;

  const navigateSafely = useMemo(
    () =>
      createSafeNavigation({
        navigate: (...args) => currentNavigationRef.current.navigate(...args),

        getCurrentPathname: () => currentNavigationRef.current.pathname,

        getAvailableRouteDefinitions: () => currentNavigationRef.current.availableRoutes,
      }),
    [],
  );

  const navigateToDashboard = useCallback(
    () =>
      navigateSafely(DASHBOARD_PATH, {
        replace: true,
      }),
    [navigateSafely],
  );

  const navigateToPreviousRoute = useCallback(
    () =>
      navigateSafely(trustedPreviousPathname, {
        replace: true,
      }),
    [navigateSafely, trustedPreviousPathname],
  );

  const contextValue = useMemo(
    () => ({
      version: APP_ROUTES_VERSION,

      metadata,

      routeId: metadata.id,

      features,

      session,

      authenticationEnabled,

      availableRoutes,

      recoveryRoutes,

      trustedPreviousPathname,

      navigateSafely,

      navigateToDashboard,

      navigateToPreviousRoute,

      navigationType,

      reducedMotion,

      animationsEnabled,

      scrollStore,

      sessionGeneration,
    }),
    [
      metadata,

      features,

      session,

      authenticationEnabled,

      availableRoutes,

      recoveryRoutes,

      trustedPreviousPathname,

      navigateSafely,

      navigateToDashboard,

      navigateToPreviousRoute,

      navigationType,

      reducedMotion,

      animationsEnabled,

      scrollStore,

      sessionGeneration,
    ],
  );

  return (
    <ApplicationRoutingContext.Provider value={contextValue}>
      {children}
    </ApplicationRoutingContext.Provider>
  );
}

/* =========================================================
 * Safe document title
 * ======================================================= */

export function getRouteDocumentTitle(metadata) {
  const title = metadata?.title ?? 'Application';

  return `${title} | ${APPLICATION_NAME}`;
}

export function RouteDocumentTitle() {
  const { metadata } = useApplicationRouting();

  useEffect(() => {
    if (!APP_ROUTING_CONFIG.manageDocumentTitle || typeof document === 'undefined') {
      return undefined;
    }

    const previousTitle = document.title;

    const nextTitle = getRouteDocumentTitle(metadata);

    document.title = nextTitle;

    return () => {
      if (document.title === nextTitle) {
        document.title = previousTitle;
      }
    };
  }, [metadata]);

  return null;
}

/* =========================================================
 * Accessible route announcements
 *
 * Announces known route titles only.
 * Never announces arbitrary URL segments.
 * ======================================================= */

export function RouteAnnouncer() {
  const location = useLocation();

  const { metadata } = useApplicationRouting();

  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    setAnnouncement('');

    const timer = setTimeout(() => {
      setAnnouncement(`${metadata.title} page`);
    }, 100);

    return () => {
      clearTimeout(timer);
    };
  }, [location.key, metadata.title]);

  return (
    <Box
      role="status"
      aria-live="polite"
      aria-atomic="true"
      sx={{
        position: 'absolute',

        width: 1,

        height: 1,

        p: 0,

        m: '-1px',

        overflow: 'hidden',

        clip: 'rect(0, 0, 0, 0)',

        whiteSpace: 'nowrap',

        border: 0,
      }}
    >
      {announcement}
    </Box>
  );
}

/* =========================================================
 * Browser scroll restoration
 *
 * App shell may supply a dedicated scroll container.
 * Defaults to window scrolling.
 * ======================================================= */

export function RouteScrollRestoration({ scrollContainerRef = null }) {
  const location = useLocation();

  const {
    metadata,

    navigationType,

    scrollStore,

    sessionGeneration,
  } = useApplicationRouting();

  const previousKeyRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('scrollRestoration' in window.history)) {
      return undefined;
    }

    const previousMode = window.history.scrollRestoration;

    window.history.scrollRestoration = 'manual';

    return () => {
      window.history.scrollRestoration = previousMode;
    };
  }, []);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const container = scrollContainerRef?.current ?? null;

    const key = `${sessionGeneration}:${location.key}`;

    const readPosition = () => ({
      x: container ? container.scrollLeft : window.scrollX,

      y: container ? container.scrollTop : window.scrollY,
    });

    const writePosition = (position) => {
      const target = container ?? window;

      target.scrollTo({
        left: position.x,

        top: position.y,

        behavior: 'instant',
      });
    };

    const keyChanged = previousKeyRef.current !== key;

    previousKeyRef.current = key;

    if (keyChanged) {
      const savedPosition =
        navigationType === 'POP' && APP_ROUTING_CONFIG.restoreScrollOnPop
          ? scrollStore.get(key)
          : null;

      if (savedPosition) {
        writePosition(savedPosition);
      } else if (metadata.resetScroll && APP_ROUTING_CONFIG.resetScrollOnPush) {
        writePosition({
          x: 0,

          y: 0,
        });
      }
    }

    const target = container ?? window;

    const handleScroll = () => {
      scrollStore.save(key, readPosition());
    };

    target.addEventListener('scroll', handleScroll, {
      passive: true,
    });

    return () => {
      target.removeEventListener('scroll', handleScroll);
    };
  }, [
    location.key,

    navigationType,

    metadata.resetScroll,

    scrollStore,

    scrollContainerRef,

    sessionGeneration,
  ]);

  return null;
}

/* =========================================================
 * Route content and heading focus
 *
 * Mounted after lazy page loading finishes.
 * No animated page transition is introduced.
 * ======================================================= */

export function RouteContent({
  children,

  focusHeading = true,

  routeId,
}) {
  const location = useLocation();

  const theme = useTheme();

  const {
    reducedMotion,

    animationsEnabled,
  } = useApplicationRouting();

  const systemReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)', {
    noSsr: true,
  });

  const contentRef = useRef(null);

  const shouldReduceMotion =
    reducedMotion ||
    systemReducedMotion ||
    !animationsEnabled ||
    theme.jewelcad?.metadata?.reducedMotion === true;

  useEffect(() => {
    if (!focusHeading || !APP_ROUTING_CONFIG.focusRouteHeading) {
      return undefined;
    }

    const content = contentRef.current;

    if (!content) {
      return undefined;
    }

    const heading = content.querySelector('h1, [role="heading"][aria-level="1"]');

    const focusTarget = heading ?? content;

    const previousTabIndex = focusTarget.getAttribute('tabindex');

    if (previousTabIndex === null) {
      focusTarget.setAttribute('tabindex', '-1');
    }

    if (!content.contains(document.activeElement)) {
      focusTarget.focus({
        preventScroll: true,
      });
    }

    return () => {
      if (previousTabIndex === null && focusTarget.getAttribute('tabindex') === '-1') {
        focusTarget.removeAttribute('tabindex');
      }
    };
  }, [location.key, focusHeading]);

  return (
    <Box
      ref={contentRef}
      id="jewelcad-route-content"
      tabIndex={-1}
      data-route-id={routeId}
      data-testid="jewelcad-route-content"
      sx={{
        width: '100%',

        minWidth: 0,

        flex: 1,

        outline: 'none',

        scrollBehavior: shouldReduceMotion ? 'auto' : undefined,

        '@media (prefers-reduced-motion: reduce)': {
          scrollBehavior: 'auto',
        },
      }}
    >
      {children}
    </Box>
  );
}

/* =========================================================
 * Route loading fallback
 *
 * Uses existing PageLoader component.
 * No separate application bootstrap loader.
 * ======================================================= */

export function RouteLoadingFallback({ title = 'Loading page' }) {
  return (
    <Box
      data-testid="jewelcad-route-loader"
      aria-busy="true"
      sx={{
        width: '100%',

        minWidth: 0,

        minHeight: 320,

        display: 'grid',

        placeItems: 'center',
      }}
    >
      <ModuleLoader
        title={title}
        message="Preparing your JewelCAD workspace."
        minHeight={280}
        showBranding={false}
        delayMs={180}
        minimumDurationMs={250}
      />
    </Box>
  );
}

/* =========================================================
 * Reusable route availability screen
 * ======================================================= */

export function RouteAvailabilityView({
  title,

  message,

  severity = 'warning',

  icon: StatusIcon = ConstructionOutlinedIcon,

  onDashboard,

  dashboardAvailable = false,

  testId = 'jewelcad-route-unavailable',
}) {
  return (
    <Container
      maxWidth="sm"
      data-testid={testId}
      sx={{
        minHeight: {
          xs: 360,

          md: 480,
        },

        display: 'flex',

        alignItems: 'center',

        justifyContent: 'center',

        py: 4,
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          width: '100%',

          p: {
            xs: 3,

            sm: 4,
          },

          borderRadius: 3,

          backgroundImage: 'none',
        }}
      >
        <Stack spacing={2.5} alignItems="center" textAlign="center">
          <Box
            aria-hidden="true"
            sx={{
              width: 64,

              height: 64,

              display: 'grid',

              placeItems: 'center',

              border: 1,

              borderColor: 'divider',

              borderRadius: 3,

              color: 'primary.main',
            }}
          >
            <StatusIcon
              sx={{
                fontSize: 34,
              }}
            />
          </Box>

          <Typography component="h1" variant="h5" fontWeight={700}>
            {title}
          </Typography>

          <Alert
            severity={severity}
            variant="outlined"
            sx={{
              width: '100%',

              textAlign: 'left',
            }}
          >
            {message}
          </Alert>

          <Button
            variant="contained"
            disableElevation
            startIcon={<HomeRoundedIcon />}
            disabled={!dashboardAvailable || typeof onDashboard !== 'function'}
            onClick={onDashboard}
            sx={{
              minHeight: 44,

              textTransform: 'none',
            }}
          >
            Back to Dashboard
          </Button>

          <Stack direction="row" spacing={0.75} alignItems="center">
            <DiamondOutlinedIcon
              aria-hidden="true"
              color="primary"
              sx={{
                fontSize: 17,
              }}
            />

            <Typography variant="caption" color="text.secondary">
              {APPLICATION_NAME}
            </Typography>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}

/* =========================================================
 * Route guard presentation
 * ======================================================= */

export function getRouteGuardPresentation(status) {
  switch (status) {
    case ROUTE_GUARD_STATUS.FEATURE_DISABLED:
      return {
        title: 'Module unavailable',

        message: 'This module is disabled in the current application configuration.',

        severity: 'info',

        icon: ConstructionOutlinedIcon,
      };

    case ROUTE_GUARD_STATUS.AUTHENTICATION_REQUIRED:
      return {
        title: 'Authentication required',

        message:
          'You must sign in before accessing this page. The authentication interface is not available in this foundation release.',

        severity: 'warning',

        icon: LockOutlinedIcon,
      };

    case ROUTE_GUARD_STATUS.ACCESS_DENIED:
      return {
        title: 'Access denied',

        message: 'Your current role or permissions do not allow access to this page.',

        severity: 'error',

        icon: LockOutlinedIcon,
      };

    case ROUTE_GUARD_STATUS.CONFIGURATION_ERROR:
    default:
      return {
        title: 'Route unavailable',

        message: 'This page cannot be opened with the current application configuration.',

        severity: 'error',

        icon: ErrorOutlineRoundedIcon,
      };
  }
}

/* =========================================================
 * Route access guard
 *
 * No automatic redirect to an unimplemented login page.
 * ======================================================= */

export function RouteAccessGuard({
  definition,

  children,
}) {
  const location = useLocation();

  const {
    features,

    session,

    authenticationEnabled,

    availableRoutes,

    navigateToDashboard,
  } = useApplicationRouting();

  const result = evaluateRouteAccess(definition, {
    features,

    session,

    authenticationEnabled,
  });

  if (result.allowed) {
    return children;
  }

  if (result.status === ROUTE_GUARD_STATUS.LOADING) {
    return <RouteLoadingFallback title="Checking page access" />;
  }

  const presentation = getRouteGuardPresentation(result.status);

  const dashboardAvailable = validateNavigationDestination(DASHBOARD_PATH, {
    currentPathname: location.pathname,

    availableRoutes,
  }).valid;

  return (
    <RouteContent routeId="route-guard">
      <RouteAvailabilityView
        {...presentation}
        dashboardAvailable={dashboardAvailable}
        onDashboard={navigateToDashboard}
        testId="jewelcad-route-guard"
      />
    </RouteContent>
  );
}

/* =========================================================
 * Route rendering error fallback
 *
 * Uses existing ErrorBoundary.
 * Does not create another global error handler.
 * ======================================================= */

export function RouteRenderFallback({ routeId }) {
  const location = useLocation();

  const {
    availableRoutes,

    navigateToDashboard,
  } = useApplicationRouting();

  const dashboardAvailable = validateNavigationDestination(DASHBOARD_PATH, {
    currentPathname: location.pathname,

    availableRoutes,
  }).valid;

  return (
    <RouteAvailabilityView
      title="Unable to display this page"
      message={
        routeId === ROUTE_IDS.DASHBOARD
          ? 'The dashboard could not be loaded. Use the application error recovery controls or reload the application.'
          : 'An unexpected page error occurred. You may return to the dashboard if it is available.'
      }
      severity="error"
      icon={ErrorOutlineRoundedIcon}
      dashboardAvailable={dashboardAvailable}
      onDashboard={navigateToDashboard}
      testId="jewelcad-route-error"
    />
  );
}

/* =========================================================
 * Lazy route page rendering
 * ======================================================= */

export function RoutePage({ definition }) {
  const location = useLocation();

  const {
    recoveryRoutes,

    trustedPreviousPathname,

    sessionGeneration,
  } = useApplicationRouting();

  const Page = definition.component;

  const isNotFoundPage = definition.id === ROUTE_IDS.NOT_FOUND;

  const pageProps = isNotFoundPage
    ? {
        registeredRoutes: recoveryRoutes,

        trustedPreviousPathname,

        showDevelopmentInformation: IS_DEVELOPMENT,
      }
    : {};

  return (
    <ErrorBoundary
      name={`Route: ${definition.title}`}
      scope="route"
      resetKeys={[definition.id, location.key, sessionGeneration]}
      fallback={<RouteRenderFallback routeId={definition.id} />}
    >
      <RouteAccessGuard definition={definition}>
        <Suspense fallback={<RouteLoadingFallback title={`Loading ${definition.title}`} />}>
          <RouteContent
            routeId={definition.id}
            focusHeading={definition.focusHeading !== false && !isNotFoundPage}
          >
            <Page {...pageProps} />
          </RouteContent>
        </Suspense>
      </RouteAccessGuard>
    </ErrorBoundary>
  );
}

/* =========================================================
 * Safe root redirect
 *
 * Redirects only to an implemented and accessible route.
 * Never forwards query strings, fragments or route state.
 * ======================================================= */

export function RootRouteRedirect() {
  const location = useLocation();

  const { availableRoutes } = useApplicationRouting();

  const validation = validateNavigationDestination(DASHBOARD_PATH, {
    currentPathname: location.pathname,

    availableRoutes,
  });

  if (!validation.valid) {
    return (
      <RouteAvailabilityView
        title="Application unavailable"
        message="A safe dashboard destination could not be resolved."
        severity="error"
        icon={ErrorOutlineRoundedIcon}
        dashboardAvailable={false}
        testId="jewelcad-root-redirect-error"
      />
    );
  }

  return (
    <Navigate
      to={validation.destination}
      replace={APP_ROUTING_CONFIG.replaceRootRedirect}
      state={null}
    />
  );
}

/* =========================================================
 * Configuration error screen
 *
 * Does not depend on a registered recovery destination.
 * ======================================================= */

export function RoutingConfigurationError() {
  return (
    <Container
      maxWidth="sm"
      sx={{
        py: 6,
      }}
    >
      <Stack spacing={2}>
        <RouteAvailabilityView
          title="Routing configuration error"
          message="The application routing configuration is invalid. Navigation has been stopped to prevent redirect loops."
          severity="error"
          icon={ErrorOutlineRoundedIcon}
          dashboardAvailable={false}
          testId="jewelcad-routing-configuration-error"
        />

        {IS_DEVELOPMENT && (
          <Alert severity="info" variant="outlined">
            {ROUTE_CONFIGURATION_VALIDATION.errors.map((error) => (
              <Typography key={error} variant="body2">
                {error}
              </Typography>
            ))}
          </Alert>
        )}
      </Stack>
    </Container>
  );
}

/* =========================================================
 * Application route tree
 *
 * Implemented routes:
 *
 * /           -> Dashboard redirect
 * /dashboard  -> Dashboard
 * /404        -> Not Found
 * *           -> Not Found
 *
 * Future routes are added only after their page
 * components and access policies are implemented.
 * ======================================================= */

export function ApplicationRouteTree() {
  if (!ROUTE_CONFIGURATION_VALIDATION.valid) {
    return <RoutingConfigurationError />;
  }

  return (
    <Routes>
      <Route path={ROOT_PATH} element={<RootRouteRedirect />} />

      {ROUTE_DEFINITIONS.map((definition) => (
        <Route
          key={definition.id}
          path={definition.path}
          element={<RoutePage definition={definition} />}
        />
      ))}

      <Route path="*" element={<RoutePage definition={WILDCARD_ROUTE} />} />
    </Routes>
  );
}

/* =========================================================
 * Route lifecycle components
 * ======================================================= */

export function ApplicationRouteLifecycle({ scrollContainerRef = null }) {
  return (
    <>
      <RouteDocumentTitle />

      <RouteAnnouncer />

      <RouteScrollRestoration scrollContainerRef={scrollContainerRef} />
    </>
  );
}

/* =========================================================
 * Accessible skip navigation link
 * ======================================================= */

export function RouteSkipLink() {
  const handleSkip = useCallback((event) => {
    event.preventDefault();

    const target = document.getElementById('jewelcad-route-content');

    if (!target) {
      return;
    }

    target.focus({
      preventScroll: true,
    });

    target.scrollIntoView({
      block: 'start',

      behavior: 'instant',
    });
  }, []);

  return (
    <Box
      component="a"
      href="#jewelcad-route-content"
      onClick={handleSkip}
      sx={{
        position: 'fixed',

        top: 8,

        left: 8,

        zIndex: (theme) => theme.zIndex.modal + 1,

        transform: 'translateY(-200%)',

        px: 2,

        py: 1.5,

        borderRadius: 1,

        backgroundColor: 'primary.main',

        color: 'primary.contrastText',

        textDecoration: 'none',

        fontWeight: 600,

        '&:focus': {
          transform: 'translateY(0)',

          outline: '2px solid currentColor',

          outlineOffset: 3,
        },
      }}
    >
      Skip to page content
    </Box>
  );
}

/* =========================================================
 * Connected route application
 * ======================================================= */

export function ConnectedAppRoutes({
  authenticationEnabled = APP_ROUTING_CONFIG.authenticationEnabled,

  scrollContainerRef = null,

  enableSkipLink = true,

  enableRouteLifecycle = true,

  historyFactory = createTrustedRouteHistory,

  scrollStoreFactory = createRouteScrollStore,
}) {
  return (
    <ApplicationRoutingProvider
      authenticationEnabled={authenticationEnabled}
      historyFactory={historyFactory}
      scrollStoreFactory={scrollStoreFactory}
    >
      {enableSkipLink && <RouteSkipLink />}

      {enableRouteLifecycle && (
        <ApplicationRouteLifecycle scrollContainerRef={scrollContainerRef} />
      )}

      <ApplicationRouteTree />
    </ApplicationRoutingProvider>
  );
}

/* =========================================================
 * BrowserRouter integration
 *
 * AppRoutes automatically reuses an existing router.
 *
 * Future App.jsx may either:
 *
 * 1. Render AppRoutes directly.
 * 2. Supply BrowserRouter externally.
 *
 * Never mount nested BrowserRouter instances.
 * ======================================================= */

export function AppRoutes({
  basename = ROUTER_BASENAME,

  ...props
}) {
  const hasRouter = useInRouterContext();

  if (hasRouter) {
    return <ConnectedAppRoutes {...props} />;
  }

  const normalizedBasename = normalizeRouterBasename(basename);

  return (
    <BrowserRouter basename={normalizedBasename}>
      <ConnectedAppRoutes {...props} />
    </BrowserRouter>
  );
}

/* =========================================================
 * Route preloading
 *
 * Explicitly preload only registered, accessible pages.
 * Does not initialize the CAD kernel.
 * ======================================================= */

const routePreloadPromises = new Map();

export function preloadApplicationRoute(
  routeId,

  options = {},
) {
  const definition = getRouteById(routeId);

  if (
    !definition ||
    definition.implemented !== true ||
    typeof definition.loadComponent !== 'function'
  ) {
    return Promise.resolve({
      success: false,

      code: 'ROUTE_NOT_AVAILABLE',
    });
  }

  const access = evaluateRouteAccess(definition, options);

  if (!access.allowed) {
    return Promise.resolve({
      success: false,

      code: access.status,
    });
  }

  if (routePreloadPromises.has(routeId)) {
    return routePreloadPromises.get(routeId);
  }

  const preloadPromise = Promise.resolve()
    .then(() => definition.loadComponent())
    .then((module) => {
      if (!module?.default) {
        throw new Error('Route module has no default export.');
      }

      return {
        success: true,

        routeId,
      };
    })
    .catch(() => {
      routePreloadPromises.delete(routeId);

      return {
        success: false,

        code: 'ROUTE_PRELOAD_FAILED',
      };
    });

  routePreloadPromises.set(
    routeId,

    preloadPromise,
  );

  return preloadPromise;
}

/* =========================================================
 * Safe route diagnostics
 *
 * No user identity, URL parameters, navigation state
 * or authentication credentials are included.
 * ======================================================= */

export function getRoutingDiagnostics({
  pathname = ROOT_PATH,

  features = CONFIGURED_FEATURES,

  session = null,

  authenticationEnabled = APP_ROUTING_CONFIG.authenticationEnabled,
} = {}) {
  const availableRoutes = getAvailableRoutes({
    features,

    session,

    authenticationEnabled,
  });

  return {
    version: APP_ROUTES_VERSION,

    configurationValid: ROUTE_CONFIGURATION_VALIDATION.valid,

    currentRouteId: getSafeRouteIdentifier(pathname),

    registeredRouteCount: ROUTE_DEFINITIONS.length,

    availableRouteCount: availableRoutes.length,

    availableRouteIds: availableRoutes.map((route) => route.id),

    authenticationEnabled,

    plannedModuleCount: PLANNED_ROUTE_FEATURES.length,

    externalNavigationAllowed: false,

    unregisteredNavigationAllowed: false,

    nativeCadOperationsVerified: false,

    browserIntegrationVerified: false,
  };
}

/* =========================================================
 * Isolated navigation test controller
 *
 * Does not require browser navigation or a real server.
 * ======================================================= */

export function createRoutingTestController({
  initialPathname = DASHBOARD_PATH,

  availableRoutes = getAvailableRoutes(),

  navigationShouldFail = false,
} = {}) {
  let pathname = initialPathname;

  let routeDefinitions = availableRoutes;

  let shouldFail = navigationShouldFail;

  const calls = [];

  const history = createTrustedRouteHistory();

  const scrollStore = createRouteScrollStore();

  const navigateSafely = createSafeNavigation({
    navigate: async (
      destination,

      options,
    ) => {
      calls.push({
        destination,

        options: {
          ...options,
        },
      });

      if (shouldFail) {
        throw new Error('Injected navigation failure.');
      }

      pathname = destination;
    },

    getCurrentPathname: () => pathname,

    getAvailableRouteDefinitions: () => routeDefinitions,
  });

  return {
    history,

    scrollStore,

    navigateSafely,

    getPathname() {
      return pathname;
    },

    setPathname(value) {
      pathname = value;
    },

    setAvailableRoutes(value) {
      routeDefinitions = value;

      history.prune(value);
    },

    setNavigationFailure(value) {
      shouldFail = value === true;
    },

    getNavigationCalls() {
      return calls.map((call) => ({
        destination: call.destination,

        options: {
          ...call.options,
        },
      }));
    },

    reset() {
      calls.length = 0;

      pathname = initialPathname;

      routeDefinitions = availableRoutes;

      shouldFail = navigationShouldFail;

      history.clear();

      scrollStore.clear();
    },
  };
}

/* =========================================================
 * Isolated MemoryRouter integration
 *
 * Existing Redux and Material UI test providers
 * must be supplied by the test harness.
 * ======================================================= */

export function TestAppRoutes({
  initialEntries = [DASHBOARD_PATH],

  initialIndex,

  basename = '/',

  enableRouteLifecycle = false,

  enableSkipLink = false,

  ...props
}) {
  return (
    <MemoryRouter
      initialEntries={initialEntries}
      initialIndex={initialIndex}
      basename={normalizeRouterBasename(basename)}
    >
      <ConnectedAppRoutes
        {...props}
        enableRouteLifecycle={enableRouteLifecycle}
        enableSkipLink={enableSkipLink}
      />
    </MemoryRouter>
  );
}

/* =========================================================
 * Path validation fixtures
 * ======================================================= */

export const ROUTE_PATH_TEST_FIXTURES = Object.freeze(
  [
    {
      input: '/',

      expected: true,
    },

    {
      input: '/dashboard',

      expected: true,
    },

    {
      input: '/dashboard/',

      expected: true,
    },

    {
      input: '/404',

      expected: true,
    },

    {
      input: 'https://example.com',

      expected: false,
    },

    {
      input: '//example.com',

      expected: false,
    },

    {
      input: ['java', 'script:alert(1)'].join(''),

      expected: false,
    },

    {
      input: '/dashboard?token=secret',

      expected: false,
    },

    {
      input: '/dashboard#secret',

      expected: false,
    },

    {
      input: '/%2F%2Fexample.com',

      expected: false,
    },

    {
      input: '/projects/../dashboard',

      expected: false,
    },

    {
      input: '/projects/./dashboard',

      expected: false,
    },

    {
      input: '/projects//dashboard',

      expected: false,
    },

    {
      input: '/\\example.com',

      expected: false,
    },

    {
      input: '/projects/:projectId',

      expected: false,
    },

    {
      input: '/*',

      expected: false,
    },

    {
      input: '',

      expected: false,
    },

    {
      input: null,

      expected: false,
    },
  ].map((fixture) => Object.freeze(fixture)),
);

/* =========================================================
 * Isolated routing checks
 *
 * Executed explicitly by tests.
 * Not automatically executed during application startup.
 * ======================================================= */

export async function runRoutingSelfChecks() {
  const results = [];

  function record(name, passed) {
    results.push({
      name,

      passed: passed === true,
    });
  }

  record(
    'Route configuration is valid',

    validateRouteConfiguration().valid,
  );

  record(
    'All pathname safety fixtures pass',

    ROUTE_PATH_TEST_FIXTURES.every(
      (fixture) => isSafeInternalPathname(fixture.input) === fixture.expected,
    ),
  );

  record(
    'Dashboard route is registered',

    getRegisteredRoute(DASHBOARD_PATH)?.id === ROUTE_IDS.DASHBOARD,
  );

  record(
    'Unknown route resolves to Not Found metadata',

    getRouteMetadata('/unimplemented-private-route').id === ROUTE_IDS.NOT_FOUND,
  );

  record(
    'Unknown routes are not registered',

    getRegisteredRoute('/unimplemented-private-route') === null,
  );

  record(
    'Equivalent routes are recognized',

    areEquivalentRoutes(
      '/dashboard',

      '/DASHBOARD/',
    ),
  );

  record(
    'Current-route navigation is rejected',

    !validateNavigationDestination(DASHBOARD_PATH, {
      currentPathname: `${DASHBOARD_PATH}/`,
    }).valid,
  );

  record(
    'External navigation is rejected',

    !validateNavigationDestination('https://example.com').valid,
  );

  record(
    'Unregistered module navigation is rejected',

    !validateNavigationDestination('/projects').valid,
  );

  record(
    'Error pages are excluded from recovery routes',

    !getRecoveryRoutes().includes(NOT_FOUND_PATH),
  );

  const disabledFeatures = resolveRouteFeatures(
    {
      cadWorkspace: true,
    },
    {
      cadWorkspace: false,
    },
  );

  record(
    'Runtime flags cannot enable disabled features',

    disabledFeatures.cadWorkspace === false,
  );

  const protectedRoute = {
    implemented: true,

    access: ROUTE_ACCESS_LEVELS.AUTHENTICATED,

    requiredRoles: [],

    requiredPermissions: [],
  };

  record(
    'Protected routes fail closed when authentication is disabled',

    !evaluateRouteAccess(protectedRoute, {
      authenticationEnabled: false,
    }).allowed,
  );

  record(
    'Unauthenticated sessions cannot access protected routes',

    !evaluateRouteAccess(protectedRoute, {
      authenticationEnabled: true,

      session: {
        status: 'unauthenticated',
      },
    }).allowed,
  );

  const history = createTrustedRouteHistory();

  record(
    'Direct unknown-page visits have no trusted previous route',

    history.getPreviousPathname('/unknown-page') === null,
  );

  history.record({
    pathname: DASHBOARD_PATH,

    locationKey: 'dashboard-test-entry',

    navigationType: 'PUSH',
  });

  record(
    'Registered previous route is available for recovery',

    history.getPreviousPathname('/unknown-page') === DASHBOARD_PATH,
  );

  history.clear();

  record(
    'Session history reset removes previous routes',

    history.getSize() === 0,
  );

  const controller = createRoutingTestController({
    initialPathname: '/unknown-page',
  });

  const recoveryResult = await controller.navigateSafely(DASHBOARD_PATH, {
    replace: true,
  });

  record(
    'Safe dashboard recovery succeeds in isolated controller',

    recoveryResult.success && controller.getPathname() === DASHBOARD_PATH,
  );

  controller.reset();

  controller.setNavigationFailure(true);

  const failureResult = await controller.navigateSafely(DASHBOARD_PATH);

  record(
    'Navigation failures return structured errors',

    failureResult.success === false &&
      failureResult.code === ROUTE_NAVIGATION_ERROR_CODES.NAVIGATION_FAILED,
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
 * Public routing service
 * ======================================================= */

export const applicationRoutingService = Object.freeze({
  version: APP_ROUTES_VERSION,

  config: APP_ROUTING_CONFIG,

  routeIds: ROUTE_IDS,

  accessLevels: ROUTE_ACCESS_LEVELS,

  guardStatus: ROUTE_GUARD_STATUS,

  navigationErrorCodes: ROUTE_NAVIGATION_ERROR_CODES,

  definitions: ROUTE_DEFINITIONS,

  plannedFeatures: PLANNED_ROUTE_FEATURES,

  isSafeInternalPathname,

  normalizeRoutePath,

  normalizeRouterBasename,

  areEquivalentRoutes,

  getRouteById,

  getRegisteredRoute,

  getRouteMetadata,

  getSafeRouteIdentifier,

  validateRouteConfiguration,

  resolveRouteFeatures,

  isRouteFeatureEnabled,

  normalizeRoutingSession,

  evaluateRouteAccess,

  getAvailableRoutes,

  getRecoveryRoutes,

  validateNavigationDestination,

  createSafeNavigation,

  createTrustedRouteHistory,

  createRouteScrollStore,

  getRouteDocumentTitle,

  preloadApplicationRoute,

  getDiagnostics: getRoutingDiagnostics,

  createTestController: createRoutingTestController,

  runSelfChecks: runRoutingSelfChecks,
});

/* =========================================================
 * Default export
 * ======================================================= */

export default AppRoutes;

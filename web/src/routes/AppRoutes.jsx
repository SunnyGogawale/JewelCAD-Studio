/**
 * JewelCAD Studio
 * File: web/src/routes/AppRoutes.jsx
 *
 * Phase 4.3.1 — CAD Workspace Routing Integration
 *
 * Existing functional routes:
 * - /
 * - /dashboard
 * - /projects
 * - /workspace
 * - /404
 * - *
 *
 * Unimplemented modules use explicit, read-only preview routes.
 * Authentication is not simulated.
 * Client-side route protection does not replace backend authorization.
 */

import {
  createContext,
  lazy,
  memo,
  Suspense,
  useContext,
  useEffect,
  useMemo,
} from "react";

import {
  BrowserRouter,
  MemoryRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  Link as RouteNavigationLink,
  useInRouterContext,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { Box, Button, Paper, Stack, Typography } from "@mui/material";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

import AppLayout, { APP_LAYOUT_VARIANTS } from "../layouts/AppLayout.jsx";

import ErrorBoundary from "../components/common/ErrorBoundary.jsx";

import PageLoader from "../components/common/PageLoader.jsx";

import { appConfig } from "../config/appConfig.js";

import * as routeConstants from "../constants/routes.js";

import {
  APP_NAVIGATION_GROUPS,
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
  normalizeLocationPath,
  createRegisteredPathSet,
  isRegisteredNavigationPath,
  hasNavigationFeatureAccess,
  hasNavigationRoleAccess,
  getNavigationFeatureFlags,
  normalizeNavigationRoles,
} from "../config/navigationConfig.js";

/* =========================================================
 * 1. Public constants
 * ======================================================= */

export const APP_ROUTES_VERSION = "2.1.0";

export const APP_ROUTE_LAYOUTS = Object.freeze({
  STANDARD: APP_LAYOUT_VARIANTS.STANDARD,

  WORKSPACE: APP_LAYOUT_VARIANTS.WORKSPACE,

  FULL_WIDTH: APP_LAYOUT_VARIANTS.FULL_WIDTH,

  NONE: "none",
});

export const APP_ROUTE_ACCESS = Object.freeze({
  PUBLIC: "public",

  AUTHENTICATED: "authenticated",

  ROLE_BASED: "role-based",
});

export const APP_ROUTE_STATUS = Object.freeze({
  AVAILABLE: "available",

  FEATURE_DISABLED: "feature-disabled",

  AUTHENTICATION_REQUIRED: "authentication-required",

  AUTHENTICATION_UNAVAILABLE: "authentication-unavailable",

  AUTHENTICATION_LOADING: "authentication-loading",

  ACCESS_DENIED: "access-denied",

  UNAVAILABLE: "unavailable",

  NOT_FOUND: "not-found",
});

export const APP_ROUTE_AUTH_STATUS = Object.freeze({
  UNKNOWN: "unknown",

  LOADING: "loading",

  AUTHENTICATED: "authenticated",

  UNAUTHENTICATED: "unauthenticated",
});

export const APP_ROUTE_TEST_IDS = Object.freeze({
  root: "app-routes",

  loader: "app-route-loader",

  errorBoundary: "app-route-error-boundary",

  accessDenied: "app-route-access-denied",

  authenticationRequired: "app-route-authentication-required",

  authenticationUnavailable: "app-route-authentication-unavailable",

  featureDisabled: "app-route-feature-disabled",

  unavailable: "app-route-unavailable",

  returnToDashboard: "app-route-return-dashboard",
});

const EMPTY_OBJECT = Object.freeze({});

const EMPTY_ARRAY = Object.freeze([]);

/* =========================================================
 * 2. Route constants compatibility
 * ======================================================= */

function getRouteConstant(names, fallback) {
  const sources = [
    routeConstants.ROUTES,

    routeConstants.APP_ROUTES,

    routeConstants.ROUTE_PATHS,

    routeConstants.PATHS,

    routeConstants.default,

    routeConstants,
  ];

  for (const source of sources) {
    if (!source || typeof source !== "object") {
      continue;
    }

    for (const name of names) {
      const value = normalizeNavigationPath(source[name]);

      if (value) {
        return value;
      }
    }
  }

  return fallback;
}

/*
 * Preserve existing Phase 1 route URLs.
 * Route constants are reused when they match the existing
 * registered application paths.
 */

function resolveExistingRoute(names, expectedPath) {
  const value = getRouteConstant(names, expectedPath);

  return value === expectedPath ? value : expectedPath;
}

export const APP_ROUTE_PATHS = Object.freeze({
  ROOT: resolveExistingRoute(["ROOT", "HOME", "ROOT_PATH"], "/"),

  DASHBOARD: resolveExistingRoute(
    ["DASHBOARD", "DASHBOARD_PATH", "DASHBOARD_ROUTE"],
    "/dashboard",
  ),

  PROJECTS: resolveExistingRoute(
    ["PROJECTS", "PROJECTS_PATH", "PROJECTS_ROUTE"],
    "/projects",
  ),

  WORKSPACE: resolveExistingRoute(
    ["WORKSPACE", "WORKSPACE_PATH", "WORKSPACE_ROUTE"],
    "/workspace",
  ),

  NOT_FOUND: resolveExistingRoute(
    ["NOT_FOUND", "NOTFOUND", "NOT_FOUND_PATH"],
    "/404",
  ),

  WILDCARD: "*",
});

export const APP_ROUTE_DEFAULTS = Object.freeze({
  defaultPath: APP_ROUTE_PATHS.DASHBOARD,

  notFoundPath: APP_ROUTE_PATHS.NOT_FOUND,

  defaultLayout: APP_ROUTE_LAYOUTS.STANDARD,

  lazyLoading: appConfig.features?.lazyLoading !== false,

  authenticationEnabled: appConfig.routing?.authenticationEnabled === true,

  enforceFeatureFlags: true,

  enforceRoles: false,

  showUnavailableModules: true,

  showRestrictedModules: false,

  showFooter: false,

  updateDocumentTitle: true,

  scrollToTop: true,
});

/* =========================================================
 * 3. Page imports
 *
 * Only existing implemented pages are imported.
 * ======================================================= */

const loadDashboardPage = () => import("../pages/dashboard/Dashboard.jsx");

const loadProjectsPage = () => import("../pages/projects/Projects.jsx");

const loadWorkspacePage = () => import("../features/cad/pages/WorkspacePage.jsx");

const loadModulePlaceholderPage = () =>
  import("../pages/modules/ModulePlaceholder.jsx");

const loadNotFoundPage = () => import("../pages/errors/NotFound.jsx");

export const LazyDashboard = lazy(loadDashboardPage);

export const LazyProjects = lazy(loadProjectsPage);

export const LazyWorkspace = lazy(loadWorkspacePage);

export const LazyModulePlaceholder = lazy(loadModulePlaceholderPage);

export const LazyNotFound = lazy(loadNotFoundPage);

const MODULE_PLACEHOLDER_ROUTES = Object.freeze(
  [
    ["new-project", "/projects/new", "New project"],
    ["templates", "/templates", "Templates"],
    ["gemstones", "/gemstones", "Gemstones"],
    ["settings-builder", "/settings-builder", "Settings Builder"],
    ["materials", "/materials", "Materials"],
    ["measurement", "/measurement", "Measurement"],
    ["calculators", "/calculators", "Calculators"],
    ["manufacturing", "/manufacturing", "Manufacturing"],
    ["exchange", "/exchange", "Import / Export"],
    ["settings", "/settings", "Settings"],
    ["help", "/help", "Help"],
  ].map(([id, path, title]) =>
    Object.freeze({
      id: `module-${id}`,
      path,
      title,
      component: LazyModulePlaceholder,
      load: loadModulePlaceholderPage,
      layout: APP_ROUTE_LAYOUTS.STANDARD,
      access: APP_ROUTE_ACCESS.PUBLIC,
      enabled: true,
      navigation: id !== "new-project",
      feature: null,
      requiredFeatures: EMPTY_ARRAY,
      allowedRoles: EMPTY_ARRAY,
    }),
  ),
);

/* =========================================================
 * 4. Centralized registered route definitions
 *
 * Register future pages only after their implementation.
 *
 * Navigation definitions alone must never create routes.
 * ======================================================= */

export const APP_ROUTE_DEFINITIONS = Object.freeze([
  Object.freeze({
    id: "dashboard",

    path: APP_ROUTE_PATHS.DASHBOARD,

    title: "Dashboard",

    component: LazyDashboard,

    load: loadDashboardPage,

    layout: APP_ROUTE_LAYOUTS.STANDARD,

    access: APP_ROUTE_ACCESS.PUBLIC,

    enabled: true,

    navigation: true,

    feature: null,

    requiredFeatures: EMPTY_ARRAY,

    allowedRoles: EMPTY_ARRAY,
  }),

  Object.freeze({
    id: "projects",

    path: APP_ROUTE_PATHS.PROJECTS,

    title: "Projects",

    component: LazyProjects,

    load: loadProjectsPage,

    layout: APP_ROUTE_LAYOUTS.STANDARD,

    access: APP_ROUTE_ACCESS.PUBLIC,

    enabled: true,

    navigation: true,

    feature: "projectManagement",

    requiredFeatures: EMPTY_ARRAY,

    allowedRoles: EMPTY_ARRAY,
  }),

  Object.freeze({
    id: "workspace",

    path: APP_ROUTE_PATHS.WORKSPACE,

    title: "CAD Workspace",

    component: LazyWorkspace,

    load: loadWorkspacePage,

    layout: APP_ROUTE_LAYOUTS.WORKSPACE,

    access: APP_ROUTE_ACCESS.PUBLIC,

    enabled: true,

    navigation: true,

    feature: "cadWorkspace",

    requiredFeatures: EMPTY_ARRAY,

    allowedRoles: EMPTY_ARRAY,
  }),

  ...MODULE_PLACEHOLDER_ROUTES,

  Object.freeze({
    id: "not-found",

    path: APP_ROUTE_PATHS.NOT_FOUND,

    title: "Page Not Found",

    component: LazyNotFound,

    load: loadNotFoundPage,

    layout: APP_ROUTE_LAYOUTS.NONE,

    access: APP_ROUTE_ACCESS.PUBLIC,

    enabled: true,

    navigation: false,

    feature: null,

    requiredFeatures: EMPTY_ARRAY,

    allowedRoles: EMPTY_ARRAY,
  }),
]);

export const APP_ROUTE_REDIRECTS = Object.freeze([
  Object.freeze({
    id: "root-redirect",

    from: APP_ROUTE_PATHS.ROOT,

    to: APP_ROUTE_PATHS.DASHBOARD,

    replace: true,
  }),
]);

/* =========================================================
 * 5. General utilities
 * ======================================================= */

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeText(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function isComponent(value) {
  return (
    typeof value === "function" || (isObject(value) && "$$typeof" in value)
  );
}

function normalizeStringArray(value) {
  if (!Array.isArray(value)) {
    return EMPTY_ARRAY;
  }

  return Object.freeze([
    ...new Set(
      value
        .filter((entry) => typeof entry === "string")
        .map((entry) => entry.trim())
        .filter(Boolean),
    ),
  ]);
}

function getApplicationName() {
  return normalizeText(
    appConfig.app?.name ?? appConfig.application?.name,

    "JewelCAD Studio",
  );
}

/* =========================================================
 * 6. Route normalization
 * ======================================================= */

export function normalizeAppRouteLayout(value) {
  return Object.values(APP_ROUTE_LAYOUTS).includes(value)
    ? value
    : APP_ROUTE_DEFAULTS.defaultLayout;
}

export function normalizeAppRouteAccess(value) {
  if (value === undefined) {
    return APP_ROUTE_ACCESS.PUBLIC;
  }

  return Object.values(APP_ROUTE_ACCESS).includes(value) ? value : null;
}

export function normalizeAppRouteDefinition(definition) {
  if (!isObject(definition)) {
    return null;
  }

  const id = normalizeText(definition.id);

  const path = normalizeNavigationPath(definition.path);

  const access = normalizeAppRouteAccess(definition.access);

  if (
    !id ||
    !path ||
    path === APP_ROUTE_PATHS.ROOT ||
    !access ||
    !isComponent(definition.component)
  ) {
    return null;
  }

  const allowedRoles = Object.freeze([
    ...normalizeNavigationRoles(definition.allowedRoles),
  ]);

  return Object.freeze({
    ...definition,

    id,

    path,

    title: normalizeText(definition.title, id),

    component: definition.component,

    load: typeof definition.load === "function" ? definition.load : null,

    layout: normalizeAppRouteLayout(definition.layout),

    access,

    enabled: definition.enabled !== false,

    navigation: definition.navigation !== false,

    feature: normalizeText(definition.feature) || null,

    requiredFeatures: normalizeStringArray(definition.requiredFeatures),

    allowedRoles,

    layoutProps: isObject(definition.layoutProps)
      ? Object.freeze({
          ...definition.layoutProps,
        })
      : EMPTY_OBJECT,
  });
}

export function normalizeAppRouteDefinitions(
  definitions = APP_ROUTE_DEFINITIONS,
) {
  if (!Array.isArray(definitions)) {
    return EMPTY_ARRAY;
  }

  const ids = new Set();

  const paths = new Set();

  const result = [];

  for (const definition of definitions) {
    const route = normalizeAppRouteDefinition(definition);

    if (!route || ids.has(route.id) || paths.has(route.path)) {
      continue;
    }

    ids.add(route.id);

    paths.add(route.path);

    result.push(route);
  }

  return Object.freeze(result);
}

/* =========================================================
 * 7. Registered route helpers
 * ======================================================= */

export function getRegisteredAppRoutes(definitions = APP_ROUTE_DEFINITIONS) {
  return Object.freeze(
    normalizeAppRouteDefinitions(definitions).filter((route) => route.enabled),
  );
}

export function getRegisteredAppRoutePaths(
  definitions = APP_ROUTE_DEFINITIONS,

  { navigationOnly = false } = EMPTY_OBJECT,
) {
  const routes = getRegisteredAppRoutes(definitions);

  return Object.freeze(
    routes
      .filter((route) => !navigationOnly || route.navigation)
      .map((route) => route.path),
  );
}

export const APP_REGISTERED_ROUTE_PATHS = getRegisteredAppRoutePaths();

export const APP_REGISTERED_NAVIGATION_PATHS = getRegisteredAppRoutePaths(
  APP_ROUTE_DEFINITIONS,
  {
    navigationOnly: true,
  },
);

export const REGISTERED_ROUTE_PATHS = APP_REGISTERED_ROUTE_PATHS;

export const REGISTERED_NAVIGATION_PATHS = APP_REGISTERED_NAVIGATION_PATHS;

export function createAppRegisteredPathSet(
  definitions = APP_ROUTE_DEFINITIONS,

  options = EMPTY_OBJECT,
) {
  return createRegisteredPathSet(
    getRegisteredAppRoutePaths(definitions, options),
  );
}

export function findAppRouteById(
  id,

  definitions = APP_ROUTE_DEFINITIONS,
) {
  return (
    normalizeAppRouteDefinitions(definitions).find(
      (route) => route.id === id,
    ) ?? null
  );
}

export function findAppRouteByPath(
  path,

  definitions = APP_ROUTE_DEFINITIONS,
) {
  const normalizedPath = normalizeLocationPath(path);

  if (!normalizedPath) {
    return null;
  }

  return (
    normalizeAppRouteDefinitions(definitions).find(
      (route) => route.path === normalizedPath,
    ) ?? null
  );
}

export function isRegisteredAppRoute(
  path,

  definitions = APP_ROUTE_DEFINITIONS,
) {
  return isRegisteredNavigationPath(
    path,

    getRegisteredAppRoutePaths(definitions),
  );
}

export function isRegisteredAppNavigationRoute(
  path,

  definitions = APP_ROUTE_DEFINITIONS,
) {
  return isRegisteredNavigationPath(
    path,

    getRegisteredAppRoutePaths(definitions, {
      navigationOnly: true,
    }),
  );
}

/* =========================================================
 * 8. Authentication state normalization
 *
 * No mock user, fake token or automatic login.
 *
 * Future authentication providers must supply verified
 * authentication state from the actual application session.
 * ======================================================= */

export function normalizeAppRouteAuthState(authentication) {
  if (!isObject(authentication)) {
    return Object.freeze({
      available: false,

      status: APP_ROUTE_AUTH_STATUS.UNKNOWN,

      authenticated: false,

      verified: false,

      user: null,

      roles: EMPTY_ARRAY,
    });
  }

  const status = Object.values(APP_ROUTE_AUTH_STATUS).includes(
    authentication.status,
  )
    ? authentication.status
    : APP_ROUTE_AUTH_STATUS.UNKNOWN;

  const verified = authentication.verified === true;

  const authenticated =
    authentication.available === true &&
    verified &&
    status === APP_ROUTE_AUTH_STATUS.AUTHENTICATED;

  return Object.freeze({
    available: authentication.available === true,

    status,

    authenticated,

    verified,

    user:
      authenticated && isObject(authentication.user)
        ? authentication.user
        : null,

    roles: authenticated
      ? Object.freeze([
          ...normalizeNavigationRoles(
            authentication.roles ?? authentication.user?.roles,
          ),
        ])
      : EMPTY_ARRAY,
  });
}

/* =========================================================
 * 9. Route access resolution
 * ======================================================= */

function createRouteAccessResult(
  status,

  {
    allowed = false,

    reason = null,

    route = null,
  } = EMPTY_OBJECT,
) {
  return Object.freeze({
    allowed,

    status,

    reason,

    route,
  });
}

export function resolveAppRouteAccess(
  definition,

  {
    authentication,

    authenticationEnabled = APP_ROUTE_DEFAULTS.authenticationEnabled,

    featureFlags,

    enforceFeatureFlags = APP_ROUTE_DEFAULTS.enforceFeatureFlags,

    enforceRoles = APP_ROUTE_DEFAULTS.enforceRoles,
  } = EMPTY_OBJECT,
) {
  const route = normalizeAppRouteDefinition(definition);

  if (!route) {
    return createRouteAccessResult(APP_ROUTE_STATUS.NOT_FOUND, {
      reason: "Invalid or missing route definition.",
    });
  }

  if (!route.enabled) {
    return createRouteAccessResult(APP_ROUTE_STATUS.UNAVAILABLE, {
      route,

      reason: "This application module is unavailable.",
    });
  }

  const resolvedFlags = getNavigationFeatureFlags(featureFlags);

  if (
    enforceFeatureFlags &&
    !hasNavigationFeatureAccess(route, resolvedFlags)
  ) {
    return createRouteAccessResult(APP_ROUTE_STATUS.FEATURE_DISABLED, {
      route,

      reason: "This feature is currently disabled.",
    });
  }

  const roleProtectionRequired =
    route.access === APP_ROUTE_ACCESS.ROLE_BASED ||
    (enforceRoles && route.allowedRoles.length > 0);

  const authenticationRequired =
    route.access !== APP_ROUTE_ACCESS.PUBLIC || roleProtectionRequired;

  if (!authenticationRequired) {
    return createRouteAccessResult(APP_ROUTE_STATUS.AVAILABLE, {
      allowed: true,

      route,
    });
  }

  const auth = normalizeAppRouteAuthState(authentication);

  if (!authenticationEnabled || !auth.available) {
    return createRouteAccessResult(
      APP_ROUTE_STATUS.AUTHENTICATION_UNAVAILABLE,
      {
        route,

        reason: "Authentication is not available.",
      },
    );
  }

  if (auth.status === APP_ROUTE_AUTH_STATUS.LOADING) {
    return createRouteAccessResult(APP_ROUTE_STATUS.AUTHENTICATION_LOADING, {
      route,

      reason: "Checking your session.",
    });
  }

  if (!auth.authenticated) {
    return createRouteAccessResult(APP_ROUTE_STATUS.AUTHENTICATION_REQUIRED, {
      route,

      reason: "A verified authenticated session is required.",
    });
  }

  if (
    roleProtectionRequired &&
    (route.allowedRoles.length === 0 ||
      !hasNavigationRoleAccess(route.allowedRoles, auth.roles, true))
  ) {
    return createRouteAccessResult(APP_ROUTE_STATUS.ACCESS_DENIED, {
      route,

      reason: "Your account does not have access to this module.",
    });
  }

  return createRouteAccessResult(APP_ROUTE_STATUS.AVAILABLE, {
    allowed: true,

    route,
  });
}

/* =========================================================
 * 10. Available route helpers
 * ======================================================= */

export function getAvailableAppRoutes(
  definitions = APP_ROUTE_DEFINITIONS,

  options = EMPTY_OBJECT,
) {
  return Object.freeze(
    getRegisteredAppRoutes(definitions).filter(
      (route) => resolveAppRouteAccess(route, options).allowed,
    ),
  );
}

export function getAvailableAppRoutePaths(
  definitions = APP_ROUTE_DEFINITIONS,

  options = EMPTY_OBJECT,
) {
  return Object.freeze(
    getAvailableAppRoutes(definitions, options).map((route) => route.path),
  );
}

export function getAvailableAppNavigationPaths(
  definitions = APP_ROUTE_DEFINITIONS,

  options = EMPTY_OBJECT,
) {
  return Object.freeze(
    getAvailableAppRoutes(definitions, options)
      .filter((route) => route.navigation)
      .map((route) => route.path),
  );
}

/* =========================================================
 * 11. Route redirects
 * ======================================================= */

export function resolveAppDefaultRoute(
  definitions = APP_ROUTE_DEFINITIONS,

  options = EMPTY_OBJECT,
) {
  const availableRoutes = getAvailableAppRoutes(definitions, options);

  const configuredPath = normalizeNavigationPath(
    options.defaultPath ??
      appConfig.routing?.defaultRoute ??
      APP_ROUTE_DEFAULTS.defaultPath,
  );

  const configuredRoute = availableRoutes.find(
    (route) => route.path === configuredPath && route.navigation,
  );

  if (configuredRoute) {
    return configuredRoute.path;
  }

  const dashboard = availableRoutes.find(
    (route) => route.path === APP_ROUTE_PATHS.DASHBOARD && route.navigation,
  );

  if (dashboard) {
    return dashboard.path;
  }

  const firstAvailable = availableRoutes.find((route) => route.navigation);

  return firstAvailable?.path ?? APP_ROUTE_PATHS.NOT_FOUND;
}

export function normalizeAppRouteRedirects(
  redirects = APP_ROUTE_REDIRECTS,

  definitions = APP_ROUTE_DEFINITIONS,
) {
  if (!Array.isArray(redirects)) {
    return EMPTY_ARRAY;
  }

  const registered = createAppRegisteredPathSet(definitions);

  const sources = new Set();

  const result = [];

  for (const redirect of redirects) {
    if (!isObject(redirect)) {
      continue;
    }

    const from = normalizeNavigationPath(redirect.from);

    const to = normalizeNavigationPath(redirect.to);

    if (
      !from ||
      !to ||
      from === to ||
      sources.has(from) ||
      registered.has(from) ||
      !registered.has(to)
    ) {
      continue;
    }

    sources.add(from);

    result.push(
      Object.freeze({
        id: normalizeText(redirect.id, `redirect-${result.length + 1}`),

        from,

        to,

        replace: redirect.replace !== false,
      }),
    );
  }

  return Object.freeze(result);
}

/* =========================================================
 * 12. Route layout grouping
 *
 * Routes sharing a layout use the same parent Outlet.
 * This prevents unnecessary application shell remounting.
 * ======================================================= */

export function groupAppRoutesByLayout(definitions = APP_ROUTE_DEFINITIONS) {
  const groups = {
    [APP_ROUTE_LAYOUTS.STANDARD]: [],

    [APP_ROUTE_LAYOUTS.WORKSPACE]: [],

    [APP_ROUTE_LAYOUTS.FULL_WIDTH]: [],

    [APP_ROUTE_LAYOUTS.NONE]: [],
  };

  for (const route of getRegisteredAppRoutes(definitions)) {
    groups[route.layout].push(route);
  }

  return Object.freeze(
    Object.fromEntries(
      Object.entries(groups).map(([layout, routes]) => [
        layout,

        Object.freeze(routes),
      ]),
    ),
  );
}

/* =========================================================
 * 13. Route metadata
 * ======================================================= */

export function resolveAppRouteTitle(
  pathname,

  definitions = APP_ROUTE_DEFINITIONS,

  fallback = "Page Not Found",
) {
  return findAppRouteByPath(pathname, definitions)?.title ?? fallback;
}

export function createAppRouteDocumentTitle(
  pageTitle,

  applicationName = getApplicationName(),
) {
  const title = normalizeText(pageTitle);

  const name = normalizeText(
    applicationName,

    "JewelCAD Studio",
  );

  if (!title || title === name) {
    return name;
  }

  return `${title} | ${name}`;
}

export function resolveAppRouterBasename(
  value = appConfig.app?.basePath ?? appConfig.application?.basePath ?? "/",
) {
  return normalizeNavigationPath(value) ?? "/";
}

/* =========================================================
 * 14. Page loader adapter
 * ======================================================= */

export const AppRouteLoader = memo(function AppRouteLoader({
  message = "Loading application...",
}) {
  return (
    <Box
      data-testid={APP_ROUTE_TEST_IDS.loader}
      aria-busy="true"
      aria-label={message}
      sx={{
        display: "flex",

        flex: "1 1 auto",

        minWidth: 0,

        minHeight: 240,

        alignItems: "center",

        justifyContent: "center",

        backgroundColor: "background.default",
      }}
    >
      <PageLoader message={message} />
    </Box>
  );
});

/* =========================================================
 * 15. Route error boundary
 *
 * Reset page errors when the location changes.
 * The application shell remains mounted.
 * ======================================================= */

export const AppRouteErrorBoundary = memo(function AppRouteErrorBoundary({
  children,

  fallback,

  onError,
}) {
  const location = useLocation();

  return (
    <ErrorBoundary key={location.key} fallback={fallback} onError={onError}>
      {children}
    </ErrorBoundary>
  );
});

/* =========================================================
 * 16. Lazy page rendering
 * ======================================================= */

export const LazyPage = memo(function LazyPage({
  component: Component,

  componentProps = EMPTY_OBJECT,

  loadingMessage = "Loading page...",

  errorFallback,

  onError,
}) {
  return (
    <AppRouteErrorBoundary fallback={errorFallback} onError={onError}>
      <Suspense fallback={<AppRouteLoader message={loadingMessage} />}>
        <Component {...componentProps} />
      </Suspense>
    </AppRouteErrorBoundary>
  );
});

/* =========================================================
 * 17. Access-state presentation
 * ======================================================= */

export const APP_ROUTE_ACCESS_MESSAGES = Object.freeze({
  [APP_ROUTE_STATUS.FEATURE_DISABLED]: Object.freeze({
    title: "Feature unavailable",

    description: "This feature is currently disabled.",

    testId: APP_ROUTE_TEST_IDS.featureDisabled,
  }),

  [APP_ROUTE_STATUS.AUTHENTICATION_REQUIRED]: Object.freeze({
    title: "Authentication required",

    description:
      "A verified authenticated session is required to access this page.",

    testId: APP_ROUTE_TEST_IDS.authenticationRequired,
  }),

  [APP_ROUTE_STATUS.AUTHENTICATION_UNAVAILABLE]: Object.freeze({
    title: "Authentication unavailable",

    description: "Authentication has not been configured for this application.",

    testId: APP_ROUTE_TEST_IDS.authenticationUnavailable,
  }),

  [APP_ROUTE_STATUS.ACCESS_DENIED]: Object.freeze({
    title: "Access denied",

    description: "Your account does not have permission to access this page.",

    testId: APP_ROUTE_TEST_IDS.accessDenied,
  }),

  [APP_ROUTE_STATUS.UNAVAILABLE]: Object.freeze({
    title: "Module unavailable",

    description: "This application module is not available.",

    testId: APP_ROUTE_TEST_IDS.unavailable,
  }),
});

export const AppRouteAccessState = memo(function AppRouteAccessState({
  status,

  defaultPath = APP_ROUTE_DEFAULTS.defaultPath,

  onAuthenticationRequired,
}) {
  const location = useLocation();

  const message =
    APP_ROUTE_ACCESS_MESSAGES[status] ??
    APP_ROUTE_ACCESS_MESSAGES[APP_ROUTE_STATUS.UNAVAILABLE];

  const authenticationRequired =
    status === APP_ROUTE_STATUS.AUTHENTICATION_REQUIRED;

  const featureUnavailable =
    status === APP_ROUTE_STATUS.FEATURE_DISABLED ||
    status === APP_ROUTE_STATUS.UNAVAILABLE;

  const Icon = featureUnavailable ? ErrorOutlineIcon : LockOutlinedIcon;

  const safeDefaultPath =
    normalizeNavigationPath(defaultPath) ?? APP_ROUTE_PATHS.NOT_FOUND;

  const currentPath = normalizeLocationPath(location.pathname);

  return (
    <Box
      data-testid={message.testId}
      sx={{
        display: "flex",

        flex: "1 1 auto",

        alignItems: "center",

        justifyContent: "center",

        width: "100%",

        minWidth: 0,

        minHeight: 320,

        padding: {
          xs: 2,
          sm: 3,
          md: 4,
        },
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          width: "100%",

          maxWidth: 480,

          padding: {
            xs: 3,
            sm: 4,
          },

          borderRadius: 3,

          textAlign: "center",

          backgroundColor: "background.paper",
        }}
      >
        <Stack spacing={2} alignItems="center">
          <Box
            aria-hidden="true"
            sx={{
              display: "grid",

              placeItems: "center",

              width: 64,

              height: 64,

              borderRadius: "50%",

              backgroundColor: "action.hover",

              color: featureUnavailable ? "warning.main" : "text.secondary",
            }}
          >
            <Icon
              sx={{
                fontSize: 32,
              }}
            />
          </Box>

          <Typography component="h1" variant="h5" fontWeight={700}>
            {message.title}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {message.description}
          </Typography>

          {authenticationRequired &&
            typeof onAuthenticationRequired === "function" && (
              <Button
                variant="contained"
                onClick={() =>
                  onAuthenticationRequired({
                    pathname: location.pathname,

                    search: location.search,

                    hash: location.hash,
                  })
                }
                sx={{
                  minHeight: 44,
                }}
              >
                Continue to sign in
              </Button>
            )}

          {safeDefaultPath !== currentPath && (
            <AppRouteReturnButton path={safeDefaultPath} />
          )}
        </Stack>
      </Paper>
    </Box>
  );
});

/* =========================================================
 * 18. Return navigation
 * ======================================================= */

export const AppRouteReturnButton = memo(function AppRouteReturnButton({
  path = APP_ROUTE_PATHS.DASHBOARD,
}) {
  const [target] = useMemo(
    () => [normalizeNavigationPath(path) ?? APP_ROUTE_PATHS.NOT_FOUND],
    [path],
  );

  return (
    <Button
      component={RouteNavigationLink}
      to={target}
      replace
      variant="outlined"
      data-testid={APP_ROUTE_TEST_IDS.returnToDashboard}
      sx={{
        minHeight: 44,

        marginTop: 1,
      }}
    >
      {target === APP_ROUTE_PATHS.DASHBOARD
        ? "Return to Dashboard"
        : "Return to available page"}
    </Button>
  );
});

/* =========================================================
 * 19. Protected route adapter
 *
 * Protected routes fail closed when authentication
 * is unavailable or unverified.
 * ======================================================= */

export const ProtectedRoute = memo(function ProtectedRoute({
  children,

  route,

  authentication,

  authenticationEnabled = APP_ROUTE_DEFAULTS.authenticationEnabled,

  featureFlags,

  enforceFeatureFlags = APP_ROUTE_DEFAULTS.enforceFeatureFlags,

  enforceRoles = APP_ROUTE_DEFAULTS.enforceRoles,

  defaultPath = APP_ROUTE_DEFAULTS.defaultPath,

  onAuthenticationRequired,
}) {
  const result = resolveAppRouteAccess(route, {
    authentication,

    authenticationEnabled,

    featureFlags,

    enforceFeatureFlags,

    enforceRoles,
  });

  if (result.status === APP_ROUTE_STATUS.AUTHENTICATION_LOADING) {
    return <AppRouteLoader message="Checking your session..." />;
  }

  if (result.status === APP_ROUTE_STATUS.NOT_FOUND) {
    return <Navigate to={APP_ROUTE_PATHS.NOT_FOUND} replace />;
  }

  if (!result.allowed) {
    return (
      <AppRouteAccessState
        status={result.status}
        defaultPath={defaultPath}
        onAuthenticationRequired={onAuthenticationRequired}
      />
    );
  }

  return children === undefined ? <Outlet /> : children;
});

/* =========================================================
 * 20. Route page renderer
 * ======================================================= */

export const AppRoutePage = memo(function AppRoutePage({
  route,

  authentication,

  authenticationEnabled,

  featureFlags,

  enforceFeatureFlags,

  enforceRoles,

  defaultPath,

  onAuthenticationRequired,

  onRouteError,

  errorFallback,

  pageProps = EMPTY_OBJECT,
}) {
  return (
    <ProtectedRoute
      route={route}
      authentication={authentication}
      authenticationEnabled={authenticationEnabled}
      featureFlags={featureFlags}
      enforceFeatureFlags={enforceFeatureFlags}
      enforceRoles={enforceRoles}
      defaultPath={defaultPath}
      onAuthenticationRequired={onAuthenticationRequired}
    >
      <LazyPage
        component={route.component}
        componentProps={pageProps[route.id] ?? EMPTY_OBJECT}
        loadingMessage={`Loading ${route.title}...`}
        errorFallback={errorFallback}
        onError={onRouteError}
      />
    </ProtectedRoute>
  );
});

/* =========================================================
 * 21. Document title and route-change effects
 * ======================================================= */

export function useAppRouteEffects({
  definitions = APP_ROUTE_DEFINITIONS,

  applicationName = getApplicationName(),

  updateDocumentTitle = APP_ROUTE_DEFAULTS.updateDocumentTitle,

  scrollToTop = APP_ROUTE_DEFAULTS.scrollToTop,

  onRouteChange,
} = EMPTY_OBJECT) {
  const location = useLocation();

  const pathname = normalizeLocationPath(location.pathname) ?? "/";

  const route = useMemo(
    () => findAppRouteByPath(pathname, definitions),
    [pathname, definitions],
  );

  useEffect(() => {
    if (!updateDocumentTitle || typeof document === "undefined") {
      return;
    }

    const title =
      pathname === APP_ROUTE_PATHS.ROOT
        ? applicationName
        : createAppRouteDocumentTitle(
            route?.title ?? "Page Not Found",

            applicationName,
          );

    document.title = title;
  }, [pathname, route, applicationName, updateDocumentTitle]);

  useEffect(() => {
    if (!scrollToTop || typeof window === "undefined" || location.hash) {
      return;
    }

    window.scrollTo({
      top: 0,

      left: 0,

      behavior: "instant",
    });
  }, [pathname, location.hash, scrollToTop]);

  useEffect(() => {
    if (typeof onRouteChange !== "function") {
      return;
    }

    onRouteChange({
      pathname,

      search: location.search,

      hash: location.hash,

      key: location.key,

      route,
    });
  }, [
    pathname,
    location.search,
    location.hash,
    location.key,
    route,
    onRouteChange,
  ]);

  return {
    pathname,

    location,

    route,
  };
}

export const AppRouteEffects = memo(function AppRouteEffects(props) {
  useAppRouteEffects(props);

  return null;
});

/* =========================================================
 * 22. Centralized application layout route
 *
 * Exactly one AppLayout instance is rendered for the
 * currently matched layout group.
 * ======================================================= */

export const AppLayoutRoute = memo(function AppLayoutRoute({
  variant = APP_ROUTE_LAYOUTS.STANDARD,

  definitions = APP_ROUTE_DEFINITIONS,

  navigationGroups = APP_NAVIGATION_GROUPS,

  registeredPaths = APP_REGISTERED_NAVIGATION_PATHS,

  featureFlags,

  authentication,

  currentRoles,

  enforceRoles = APP_ROUTE_DEFAULTS.enforceRoles,

  enforceFeatureFlags = APP_ROUTE_DEFAULTS.enforceFeatureFlags,

  showUnavailableModules = APP_ROUTE_DEFAULTS.showUnavailableModules,

  showRestrictedModules = APP_ROUTE_DEFAULTS.showRestrictedModules,

  applicationName = getApplicationName(),

  layoutProps = EMPTY_OBJECT,

  variantLayoutProps = EMPTY_OBJECT,
}) {
  const location = useLocation();

  const auth = normalizeAppRouteAuthState(authentication);

  const route = useMemo(
    () => findAppRouteByPath(location.pathname, definitions),
    [location.pathname, definitions],
  );

  const roles = auth.authenticated ? auth.roles : (currentRoles ?? EMPTY_ARRAY);

  const workspace = variant === APP_ROUTE_LAYOUTS.WORKSPACE;

  const fullWidth = variant === APP_ROUTE_LAYOUTS.FULL_WIDTH;

  const resolvedLayoutProps = {
    ...layoutProps,

    ...variantLayoutProps,

    ...route?.layoutProps,
  };

  return (
    <AppLayout
      {...resolvedLayoutProps}
      variant={variant}
      applicationName={applicationName}
      pageTitle={route?.title ?? applicationName}
      navigationGroups={navigationGroups}
      registeredPaths={registeredPaths}
      featureFlags={featureFlags}
      currentRoles={roles}
      enforceRoles={enforceRoles}
      enforceFeatureFlags={enforceFeatureFlags}
      showUnavailableModules={showUnavailableModules}
      showRestrictedModules={showRestrictedModules}
      showSidebar={!fullWidth && resolvedLayoutProps.showSidebar !== false}
      showFooter={
        resolvedLayoutProps.showFooter ??
        (workspace || APP_ROUTE_DEFAULTS.showFooter)
      }
      contentPadding={
        resolvedLayoutProps.contentPadding ?? (workspace ? 0 : undefined)
      }
      currentUser={auth.authenticated ? auth.user : null}
    >
      <Outlet />
    </AppLayout>
  );
});

/* =========================================================
 * 23. Layout-free route container
 * ======================================================= */

export const AppStandaloneRoute = memo(function AppStandaloneRoute() {
  return (
    <Box
      sx={{
        display: "flex",

        flexDirection: "column",

        width: "100%",

        minWidth: 0,

        minHeight: "100vh",

        backgroundColor: "background.default",

        color: "text.primary",

        "@supports (height: 100dvh)": {
          minHeight: "100dvh",
        },
      }}
    >
      <Outlet />
    </Box>
  );
});

/* =========================================================
 * 24. Route configuration factory
 * ======================================================= */

export function createAppRoutesConfiguration({
  definitions = APP_ROUTE_DEFINITIONS,

  redirects = APP_ROUTE_REDIRECTS,

  navigationGroups = APP_NAVIGATION_GROUPS,

  authentication,

  authenticationEnabled = APP_ROUTE_DEFAULTS.authenticationEnabled,

  featureFlags,

  enforceFeatureFlags = APP_ROUTE_DEFAULTS.enforceFeatureFlags,

  enforceRoles = APP_ROUTE_DEFAULTS.enforceRoles,

  defaultPath,
} = EMPTY_OBJECT) {
  const routes = normalizeAppRouteDefinitions(definitions);

  const resolvedFeatureFlags = getNavigationFeatureFlags(featureFlags);

  const accessOptions = {
    authentication,

    authenticationEnabled,

    featureFlags: resolvedFeatureFlags,

    enforceFeatureFlags,

    enforceRoles,
  };

  const registeredRoutes = getRegisteredAppRoutes(routes);

  const availableRoutes = getAvailableAppRoutes(routes, accessOptions);

  const registeredPaths = getRegisteredAppRoutePaths(routes);

  const registeredNavigationPaths = getRegisteredAppRoutePaths(routes, {
    navigationOnly: true,
  });

  const availableNavigationPaths = getAvailableAppNavigationPaths(
    routes,
    accessOptions,
  );

  const resolvedDefaultPath = resolveAppDefaultRoute(routes, {
    ...accessOptions,

    defaultPath,
  });

  const normalizedRedirects = normalizeAppRouteRedirects(redirects, routes);

  const groups = groupAppRoutesByLayout(routes);

  return Object.freeze({
    version: APP_ROUTES_VERSION,

    definitions: routes,

    routes: registeredRoutes,

    availableRoutes,

    registeredPaths,

    registeredNavigationPaths,

    availableNavigationPaths,

    redirects: normalizedRedirects,

    layoutGroups: groups,

    navigationGroups,

    featureFlags: resolvedFeatureFlags,

    authentication: normalizeAppRouteAuthState(authentication),

    authenticationEnabled,

    enforceFeatureFlags,

    enforceRoles,

    defaultPath: resolvedDefaultPath,

    notFoundPath: APP_ROUTE_PATHS.NOT_FOUND,

    statistics: Object.freeze({
      total: routes.length,

      registered: registeredRoutes.length,

      available: availableRoutes.length,

      unavailable: routes.length - availableRoutes.length,

      navigation: registeredNavigationPaths.length,

      availableNavigation: availableNavigationPaths.length,

      redirects: normalizedRedirects.length,
    }),
  });
}

/* =========================================================
 * 25. Route rendering utilities
 * ======================================================= */

function renderRouteElement(
  route,

  options,
) {
  return (
    <Route
      key={route.id}
      path={route.path}
      element={
        <AppRoutePage
          route={route}
          authentication={options.authentication}
          authenticationEnabled={options.authenticationEnabled}
          featureFlags={options.featureFlags}
          enforceFeatureFlags={options.enforceFeatureFlags}
          enforceRoles={options.enforceRoles}
          defaultPath={options.defaultPath}
          onAuthenticationRequired={options.onAuthenticationRequired}
          onRouteError={options.onRouteError}
          errorFallback={options.errorFallback}
          pageProps={options.pageProps}
        />
      }
    />
  );
}

/* =========================================================
 * 26. Centralized route tree
 * ======================================================= */

export const AppRoutesContent = memo(function AppRoutesContent({
  definitions = APP_ROUTE_DEFINITIONS,

  redirects = APP_ROUTE_REDIRECTS,

  navigationGroups = APP_NAVIGATION_GROUPS,

  authentication,

  authenticationEnabled = APP_ROUTE_DEFAULTS.authenticationEnabled,

  currentRoles,

  featureFlags,

  enforceFeatureFlags = APP_ROUTE_DEFAULTS.enforceFeatureFlags,

  enforceRoles = APP_ROUTE_DEFAULTS.enforceRoles,

  showUnavailableModules = APP_ROUTE_DEFAULTS.showUnavailableModules,

  showRestrictedModules = APP_ROUTE_DEFAULTS.showRestrictedModules,

  defaultPath,

  applicationName = getApplicationName(),

  layoutProps = EMPTY_OBJECT,

  standardLayoutProps = EMPTY_OBJECT,

  workspaceLayoutProps = EMPTY_OBJECT,

  fullWidthLayoutProps = EMPTY_OBJECT,

  pageProps = EMPTY_OBJECT,

  errorFallback,

  onRouteError,

  onRouteChange,

  onAuthenticationRequired,

  updateDocumentTitle = APP_ROUTE_DEFAULTS.updateDocumentTitle,

  scrollToTop = APP_ROUTE_DEFAULTS.scrollToTop,
}) {
  const configuration = useMemo(
    () =>
      createAppRoutesConfiguration({
        definitions,

        redirects,

        navigationGroups,

        authentication,

        authenticationEnabled,

        featureFlags,

        enforceFeatureFlags,

        enforceRoles,

        defaultPath,
      }),
    [
      definitions,
      redirects,
      navigationGroups,
      authentication,
      authenticationEnabled,
      featureFlags,
      enforceFeatureFlags,
      enforceRoles,
      defaultPath,
    ],
  );

  const routeOptions = {
    authentication,

    authenticationEnabled,

    featureFlags: configuration.featureFlags,

    enforceFeatureFlags,

    enforceRoles,

    defaultPath: configuration.defaultPath,

    onAuthenticationRequired,

    onRouteError,

    errorFallback,

    pageProps,
  };

  const layoutOptions = {
    definitions: configuration.definitions,

    navigationGroups: configuration.navigationGroups,

    /*
     * Only accessible navigation routes are passed
     * to the shell. Registered but protected routes
     * remain guarded inside the router.
     */

    registeredPaths: configuration.availableNavigationPaths,

    authentication,

    currentRoles,

    featureFlags: configuration.featureFlags,

    enforceFeatureFlags,

    enforceRoles,

    showUnavailableModules,

    showRestrictedModules,

    applicationName,

    layoutProps,
  };

  const standardRoutes = configuration.layoutGroups[APP_ROUTE_LAYOUTS.STANDARD];

  const workspaceRoutes =
    configuration.layoutGroups[APP_ROUTE_LAYOUTS.WORKSPACE];

  const fullWidthRoutes =
    configuration.layoutGroups[APP_ROUTE_LAYOUTS.FULL_WIDTH];

  const standaloneRoutes = configuration.layoutGroups[APP_ROUTE_LAYOUTS.NONE];

  const rootRedirect = configuration.redirects.find(
    (redirect) => redirect.from === APP_ROUTE_PATHS.ROOT,
  );

  const additionalRedirects = configuration.redirects.filter(
    (redirect) => redirect.from !== APP_ROUTE_PATHS.ROOT,
  );

  return (
    <Box
      data-testid={APP_ROUTE_TEST_IDS.root}
      data-app-routes-version={APP_ROUTES_VERSION}
      sx={{
        display: "flex",

        flexDirection: "column",

        flex: "1 1 auto",

        width: "100%",

        minWidth: 0,

        minHeight: 0,
      }}
    >
      <AppRouteEffects
        definitions={configuration.definitions}
        applicationName={applicationName}
        updateDocumentTitle={updateDocumentTitle}
        scrollToTop={scrollToTop}
        onRouteChange={onRouteChange}
      />

      <Routes>
        {/* Default application redirect */}

        <Route
          path={APP_ROUTE_PATHS.ROOT}
          element={
            <Navigate
              to={configuration.defaultPath}
              replace={rootRedirect?.replace ?? true}
            />
          }
        />

        {/* Standard application layout */}

        {standardRoutes.length > 0 && (
          <Route
            element={
              <AppLayoutRoute
                {...layoutOptions}
                variant={APP_ROUTE_LAYOUTS.STANDARD}
                variantLayoutProps={standardLayoutProps}
              />
            }
          >
            {standardRoutes.map((route) =>
              renderRouteElement(route, routeOptions),
            )}
          </Route>
        )}

        {/* CAD workspace layout */}

        {workspaceRoutes.length > 0 && (
          <Route
            element={
              <AppLayoutRoute
                {...layoutOptions}
                variant={APP_ROUTE_LAYOUTS.WORKSPACE}
                variantLayoutProps={workspaceLayoutProps}
              />
            }
          >
            {workspaceRoutes.map((route) =>
              renderRouteElement(route, routeOptions),
            )}
          </Route>
        )}

        {/* Full-width application layout */}

        {fullWidthRoutes.length > 0 && (
          <Route
            element={
              <AppLayoutRoute
                {...layoutOptions}
                variant={APP_ROUTE_LAYOUTS.FULL_WIDTH}
                variantLayoutProps={fullWidthLayoutProps}
              />
            }
          >
            {fullWidthRoutes.map((route) =>
              renderRouteElement(route, routeOptions),
            )}
          </Route>
        )}

        {/* Standalone routes */}

        {standaloneRoutes.length > 0 && (
          <Route element={<AppStandaloneRoute />}>
            {standaloneRoutes.map((route) =>
              renderRouteElement(route, routeOptions),
            )}
          </Route>
        )}

        {/* Registered internal redirects */}

        {additionalRedirects.map((redirect) => (
          <Route
            key={redirect.id}
            path={redirect.from}
            element={<Navigate to={redirect.to} replace={redirect.replace} />}
          />
        ))}

        {/* Unknown routes */}

        <Route
          path={APP_ROUTE_PATHS.WILDCARD}
          element={
            <LazyPage
              component={LazyNotFound}
              loadingMessage="Loading page..."
              errorFallback={errorFallback}
              onError={onRouteError}
            />
          }
        />
      </Routes>
    </Box>
  );
});

/* =========================================================
 * 27. Router ownership
 *
 * If an ancestor already provides a router,
 * reuse it instead of creating another BrowserRouter.
 * ======================================================= */

export const AppRouterProvider = memo(function AppRouterProvider({
  children,

  basename,
}) {
  const insideRouter = useInRouterContext();

  if (insideRouter) {
    return children;
  }

  return (
    <BrowserRouter basename={resolveAppRouterBasename(basename)}>
      {children}
    </BrowserRouter>
  );
});

/* =========================================================
 * 28. Main application routes
 * ======================================================= */

export const AppRoutes = memo(function AppRoutes({
  basename,

  errorFallback,

  onRouteError,

  ...props
}) {
  return (
    <ErrorBoundary fallback={errorFallback} onError={onRouteError}>
      <AppRouterProvider basename={basename}>
        <AppRoutesContent
          {...props}
          errorFallback={errorFallback}
          onRouteError={onRouteError}
        />
      </AppRouterProvider>
    </ErrorBoundary>
  );
});

/* =========================================================
 * 29. Route preloading
 *
 * Only explicitly requested registered and accessible
 * routes may be preloaded.
 * ======================================================= */

const routePreloadCache = new WeakMap();

export function preloadAppRoute(
  path,

  {
    definitions = APP_ROUTE_DEFINITIONS,

    ...accessOptions
  } = EMPTY_OBJECT,
) {
  const route = findAppRouteByPath(path, definitions);

  if (
    !route ||
    typeof route.load !== "function" ||
    !resolveAppRouteAccess(route, accessOptions).allowed
  ) {
    return Promise.resolve(false);
  }

  const existing = routePreloadCache.get(route.load);

  if (existing) {
    return existing;
  }

  const promise = Promise.resolve()
    .then(() => route.load())
    .then(() => true)
    .catch(() => {
      routePreloadCache.delete(route.load);

      return false;
    });

  routePreloadCache.set(route.load, promise);

  return promise;
}

export function preloadDashboardRoute(options = EMPTY_OBJECT) {
  return preloadAppRoute(APP_ROUTE_PATHS.DASHBOARD, options);
}

export function preloadWorkspaceRoute(options = EMPTY_OBJECT) {
  return preloadAppRoute(APP_ROUTE_PATHS.WORKSPACE, options);
}

/* =========================================================
 * 30. Route configuration validation
 * ======================================================= */

export function validateAppRoutesConfiguration(options = EMPTY_OBJECT) {
  const errors = [];

  const warnings = [];

  if (!isObject(options)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Route configuration must be an object."]),

      warnings: EMPTY_ARRAY,
    });
  }

  const definitions = options.definitions ?? APP_ROUTE_DEFINITIONS;

  if (!Array.isArray(definitions)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Route definitions must be an array."]),

      warnings: EMPTY_ARRAY,
    });
  }

  const ids = new Set();

  const paths = new Set();

  for (const definition of definitions) {
    const route = normalizeAppRouteDefinition(definition);

    if (!route) {
      errors.push(`Invalid route definition: ${definition?.id ?? "unknown"}`);

      continue;
    }

    if (ids.has(route.id)) {
      errors.push(`Duplicate route ID: ${route.id}`);
    }

    if (paths.has(route.path)) {
      errors.push(`Duplicate route path: ${route.path}`);
    }

    ids.add(route.id);

    paths.add(route.path);

    if (
      definition.layout !== undefined &&
      !Object.values(APP_ROUTE_LAYOUTS).includes(definition.layout)
    ) {
      errors.push(`Unsupported layout: ${route.id}`);
    }

    if (
      route.access === APP_ROUTE_ACCESS.ROLE_BASED &&
      route.allowedRoles.length === 0
    ) {
      errors.push(`Role-based route has no allowed roles: ${route.id}`);
    }

    if (
      route.access !== APP_ROUTE_ACCESS.PUBLIC &&
      !(
        options.authenticationEnabled ??
        APP_ROUTE_DEFAULTS.authenticationEnabled
      )
    ) {
      warnings.push(
        `Protected route is unavailable until authentication is enabled: ${route.id}`,
      );
    }
  }

  const registered = getRegisteredAppRoutePaths(definitions);

  if (!registered.includes(APP_ROUTE_PATHS.DASHBOARD)) {
    errors.push("The existing Dashboard route must remain registered.");
  }

  if (!registered.includes(APP_ROUTE_PATHS.NOT_FOUND)) {
    errors.push("The existing NotFound route must remain registered.");
  }

  const notFoundRoute = findAppRouteByPath(
    APP_ROUTE_PATHS.NOT_FOUND,
    definitions,
  );

  if (
    notFoundRoute &&
    (notFoundRoute.access !== APP_ROUTE_ACCESS.PUBLIC ||
      notFoundRoute.feature ||
      notFoundRoute.requiredFeatures.length > 0 ||
      notFoundRoute.allowedRoles.length > 0)
  ) {
    errors.push("NotFound must remain publicly accessible.");
  }

  const dashboardRoute = findAppRouteByPath(
    APP_ROUTE_PATHS.DASHBOARD,
    definitions,
  );

  if (dashboardRoute && dashboardRoute.access !== APP_ROUTE_ACCESS.PUBLIC) {
    warnings.push(
      "Dashboard access differs from the existing Phase 1 public route.",
    );
  }

  if (
    options.navigationGroups !== undefined &&
    !Array.isArray(options.navigationGroups)
  ) {
    errors.push("Navigation groups must be an array.");
  }

  if (options.redirects !== undefined && !Array.isArray(options.redirects)) {
    errors.push("Route redirects must be an array.");
  }

  if (Array.isArray(options.redirects)) {
    const validRedirects = normalizeAppRouteRedirects(
      options.redirects,
      definitions,
    );

    if (validRedirects.length !== options.redirects.length) {
      errors.push("Invalid, duplicate or conflicting route redirects.");
    }
  }

  const booleanProperties = [
    "authenticationEnabled",

    "enforceFeatureFlags",

    "enforceRoles",

    "showUnavailableModules",

    "showRestrictedModules",

    "updateDocumentTitle",

    "scrollToTop",
  ];

  for (const property of booleanProperties) {
    if (
      options[property] !== undefined &&
      typeof options[property] !== "boolean"
    ) {
      errors.push(`${property} must be a boolean.`);
    }
  }

  const callbackProperties = [
    "onRouteError",

    "onRouteChange",

    "onAuthenticationRequired",
  ];

  for (const property of callbackProperties) {
    if (
      options[property] !== undefined &&
      typeof options[property] !== "function"
    ) {
      errors.push(`${property} must be a function.`);
    }
  }

  if (
    options.defaultPath !== undefined &&
    !isRegisteredAppRoute(options.defaultPath, definitions)
  ) {
    warnings.push(
      "Configured default path is not registered. A safe fallback will be used.",
    );
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 31. Diagnostics
 * ======================================================= */

export function getAppRoutesDiagnostics() {
  const configuration = createAppRoutesConfiguration();

  return Object.freeze({
    version: APP_ROUTES_VERSION,

    paths: APP_ROUTE_PATHS,

    layouts: APP_ROUTE_LAYOUTS,

    registeredPaths: configuration.registeredPaths,

    registeredNavigationPaths: configuration.registeredNavigationPaths,

    availableNavigationPaths: configuration.availableNavigationPaths,

    statistics: configuration.statistics,

    features: Object.freeze({
      centralizedRouteDefinitions: true,

      centralizedNavigation: true,

      registeredRouteValidation: true,

      nestedRoutes: true,

      outletIntegration: true,

      appLayoutIntegration: true,

      standardLayout: true,

      workspaceLayoutPrepared: true,

      fullWidthLayoutPrepared: true,

      standaloneRoutes: true,

      lazyPageLoading: true,

      suspense: true,

      errorBoundary: true,

      centralizedPageLoader: true,

      defaultRedirect: true,

      wildcardNotFound: true,

      explicitNotFoundRoute: true,

      featureBasedRouteProtection: true,

      authenticationAdapter: true,

      roleBasedRouteProtection: true,

      authenticationImplemented: false,

      simulatedAuthentication: false,

      serverAuthorizationImplemented: false,

      routerContextDetection: true,

      documentTitleManagement: true,

      routePreloading: true,

      unfinishedModulesRegistered: false,

      duplicateRouterRuntimeVerified: false,

      layoutRuntimeVerified: false,

      previousExportCompatibilityVerified: false,

      browserVerified: false,

      runtimeVerified: false,

      fullDependencyGraphVerified: false,
    }),
  });
}

/* =========================================================
 * 32. Deterministic self-checks
 * ======================================================= */

export function runAppRoutesSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      checks.push(
        Object.freeze({
          name,

          passed: callback() === true,
        }),
      );
    } catch (error) {
      checks.push(
        Object.freeze({
          name,

          passed: false,

          error: error instanceof Error ? error.message : String(error),
        }),
      );
    }
  }

  /*
   * Test fixtures are never included in the live route tree.
   */

  const fixtureComponent = () => null;

  const publicRoute = {
    id: "test-public",

    path: "/test-public",

    title: "Test Public",

    component: fixtureComponent,

    access: APP_ROUTE_ACCESS.PUBLIC,
  };

  const featureRoute = {
    ...publicRoute,

    id: "test-feature",

    path: "/test-feature",

    feature: "cadWorkspace",
  };

  const protectedRoute = {
    ...publicRoute,

    id: "test-protected",

    path: "/test-protected",

    access: APP_ROUTE_ACCESS.AUTHENTICATED,
  };

  const roleRoute = {
    ...publicRoute,

    id: "test-role",

    path: "/test-role",

    access: APP_ROUTE_ACCESS.ROLE_BASED,

    allowedRoles: ["admin"],
  };

  const verifiedAuthentication = {
    available: true,

    verified: true,

    status: APP_ROUTE_AUTH_STATUS.AUTHENTICATED,

    user: {
      id: "test-fixture-user",
    },

    roles: ["admin"],
  };

  check("Dashboard route remains registered", () =>
    isRegisteredAppRoute("/dashboard"),
  );

  check("NotFound route remains registered", () =>
    isRegisteredAppRoute("/404"),
  );

  check(
    "Root is a redirect, not a page definition",
    () => !isRegisteredAppRoute("/"),
  );

  check("Dashboard is registered for navigation", () =>
    isRegisteredAppNavigationRoute("/dashboard"),
  );

  check(
    "NotFound is excluded from navigation",
    () => !isRegisteredAppNavigationRoute("/404"),
  );

  check(
    "Workspace route remains registered",
    () => isRegisteredAppRoute("/workspace"),
  );

  check(
    "Projects route remains registered",
    () => isRegisteredAppRoute("/projects"),
  );

  check(
    "Unfinished login route is not registered",
    () => !isRegisteredAppRoute("/login"),
  );

  check(
    "Unfinished users route is not registered",
    () => !isRegisteredAppRoute("/users"),
  );

  check(
    "Dashboard is the default destination",
    () => resolveAppDefaultRoute() === "/dashboard",
  );

  check(
    "Unknown default route falls back to Dashboard",
    () =>
      resolveAppDefaultRoute(APP_ROUTE_DEFINITIONS, {
        defaultPath: "/unknown",
      }) === "/dashboard",
  );

  check(
    "Public route is available without authentication",
    () => resolveAppRouteAccess(publicRoute).allowed,
  );

  check(
    "Disabled route is rejected",
    () =>
      !resolveAppRouteAccess({
        ...publicRoute,

        enabled: false,
      }).allowed,
  );

  check(
    "Feature-disabled route is rejected",
    () =>
      resolveAppRouteAccess(featureRoute, {
        featureFlags: {
          cadWorkspace: false,
        },
      }).status === APP_ROUTE_STATUS.FEATURE_DISABLED,
  );

  check(
    "Feature-enabled route is accepted",
    () =>
      resolveAppRouteAccess(featureRoute, {
        featureFlags: {
          cadWorkspace: true,
        },
      }).allowed,
  );

  check(
    "Protected route fails closed without authentication",
    () =>
      resolveAppRouteAccess(protectedRoute).status ===
      APP_ROUTE_STATUS.AUTHENTICATION_UNAVAILABLE,
  );

  check(
    "Unverified authenticated state is rejected",
    () =>
      !resolveAppRouteAccess(protectedRoute, {
        authenticationEnabled: true,

        authentication: {
          ...verifiedAuthentication,

          verified: false,
        },
      }).allowed,
  );

  check(
    "Verified authentication fixture is accepted",
    () =>
      resolveAppRouteAccess(protectedRoute, {
        authenticationEnabled: true,

        authentication: verifiedAuthentication,
      }).allowed,
  );

  check(
    "Authentication loading state is preserved",
    () =>
      resolveAppRouteAccess(protectedRoute, {
        authenticationEnabled: true,

        authentication: {
          available: true,

          status: APP_ROUTE_AUTH_STATUS.LOADING,
        },
      }).status === APP_ROUTE_STATUS.AUTHENTICATION_LOADING,
  );

  check(
    "Authorized role fixture is accepted",
    () =>
      resolveAppRouteAccess(roleRoute, {
        authenticationEnabled: true,

        authentication: verifiedAuthentication,
      }).allowed,
  );

  check(
    "Unauthorized role fixture is rejected",
    () =>
      resolveAppRouteAccess(roleRoute, {
        authenticationEnabled: true,

        authentication: {
          ...verifiedAuthentication,

          roles: ["viewer"],
        },
      }).status === APP_ROUTE_STATUS.ACCESS_DENIED,
  );

  check(
    "Role-based routes remain protected without global role enforcement",
    () =>
      !resolveAppRouteAccess(roleRoute, {
        authenticationEnabled: true,

        enforceRoles: false,

        authentication: {
          ...verifiedAuthentication,

          roles: ["viewer"],
        },
      }).allowed,
  );

  check(
    "Role-based route without allowed roles is rejected",
    () =>
      !resolveAppRouteAccess(
        {
          ...roleRoute,

          allowedRoles: [],
        },
        {
          authenticationEnabled: true,

          authentication: verifiedAuthentication,
        },
      ).allowed,
  );

  check(
    "Unknown access configuration is rejected",
    () =>
      normalizeAppRouteDefinition({
        ...publicRoute,

        access: "invalid",
      }) === null,
  );

  check(
    "External route paths are rejected",
    () =>
      normalizeAppRouteDefinition({
        ...publicRoute,

        path: "https://example.com",
      }) === null,
  );

  check(
    "Protocol-relative paths are rejected",
    () =>
      normalizeAppRouteDefinition({
        ...publicRoute,

        path: "//example.com",
      }) === null,
  );

  check(
    "Duplicate route definitions are removed",
    () => normalizeAppRouteDefinitions([publicRoute, publicRoute]).length === 1,
  );

  check(
    "Dashboard uses standard layout",
    () =>
      findAppRouteByPath("/dashboard").layout === APP_ROUTE_LAYOUTS.STANDARD,
  );

  check(
    "NotFound uses standalone layout",
    () => findAppRouteByPath("/404").layout === APP_ROUTE_LAYOUTS.NONE,
  );

  check(
    "Workspace route uses the dedicated workspace layout",
    () => groupAppRoutesByLayout()[APP_ROUTE_LAYOUTS.WORKSPACE].some(
      (route) => route.id === "workspace" && route.path === APP_ROUTE_PATHS.WORKSPACE,
    ),
  );

  check(
    "Full-width layout is supported",
    () =>
      normalizeAppRouteLayout("full-width") === APP_ROUTE_LAYOUTS.FULL_WIDTH,
  );

  check(
    "Invalid layout falls back to standard",
    () => normalizeAppRouteLayout("invalid") === APP_ROUTE_LAYOUTS.STANDARD,
  );

  check(
    "External redirects are rejected",
    () =>
      normalizeAppRouteRedirects([
        {
          from: "/old",

          to: "https://example.com",
        },
      ]).length === 0,
  );

  check(
    "Self-redirects are rejected",
    () =>
      normalizeAppRouteRedirects([
        {
          from: "/dashboard",

          to: "/dashboard",
        },
      ]).length === 0,
  );

  check(
    "Root redirect remains valid",
    () => normalizeAppRouteRedirects().length === 1,
  );

  check(
    "Document title includes application name",
    () =>
      createAppRouteDocumentTitle(
        "Dashboard",

        "JewelCAD Studio",
      ) === "Dashboard | JewelCAD Studio",
  );

  check(
    "Default route configuration is valid",
    () => validateAppRoutesConfiguration().valid,
  );

  check(
    "Duplicate route configuration is rejected",
    () =>
      !validateAppRoutesConfiguration({
        definitions: [...APP_ROUTE_DEFINITIONS, APP_ROUTE_DEFINITIONS[0]],
      }).valid,
  );

  check("Registered navigation paths match centralized defaults", () =>
    DEFAULT_REGISTERED_PATHS.every((path) =>
      APP_REGISTERED_NAVIGATION_PATHS.includes(path),
    ),
  );

  check("Route definitions are immutable", () =>
    Object.isFrozen(APP_ROUTE_DEFINITIONS),
  );

  const passedCount = checks.filter((entry) => entry.passed).length;

  return Object.freeze({
    passed: passedCount === checks.length,

    total: checks.length,

    passedCount,

    failedCount: checks.length - passedCount,

    checks: Object.freeze(checks),
  });
}

/* =========================================================
 * 33. Compatibility exports
 * ======================================================= */

export const ApplicationRoutes = AppRoutes;

export const AppRouter = AppRoutes;

export const ApplicationRouter = AppRoutes;

export const RouteErrorBoundary = AppRouteErrorBoundary;

export const RouteLoader = AppRouteLoader;

export const RouteGuard = ProtectedRoute;

export const RouteLayout = AppLayoutRoute;

export const RouteDefinitions = APP_ROUTE_DEFINITIONS;

export const getRegisteredRoutes = getRegisteredAppRoutes;

export const getRegisteredPaths = getRegisteredAppRoutePaths;

export const getRegisteredNavigationPaths = APP_REGISTERED_NAVIGATION_PATHS;

export const validateRoutes = validateAppRoutesConfiguration;

export const normalizeRoutePath = normalizeNavigationPath;

export const ROUTE_IDS = Object.freeze({
  ROOT: "root",
  DASHBOARD: "dashboard",
  PROJECTS: "projects",
  WORKSPACE: "workspace",
  NOT_FOUND: "not-found",
});

export const ROUTE_ACCESS_LEVELS = Object.freeze({
  PUBLIC: "public",
  AUTHENTICATED: "authenticated",
  RESTRICTED: "restricted",
});

export const ROUTE_GUARD_STATUS = Object.freeze({
  ALLOWED: "allowed",
  LOADING: "loading",
  FEATURE_DISABLED: "feature-disabled",
  AUTHENTICATION_REQUIRED: "authentication-required",
  ACCESS_DENIED: "access-denied",
  CONFIGURATION_ERROR: "configuration-error",
});

export const ROUTE_NAVIGATION_ERROR_CODES = Object.freeze({
  INVALID_PATH: "INVALID_PATH",
  UNREGISTERED_ROUTE: "UNREGISTERED_ROUTE",
  CURRENT_ROUTE: "CURRENT_ROUTE",
  ACCESS_DENIED: "ACCESS_DENIED",
  NAVIGATION_FAILED: "NAVIGATION_FAILED",
  NAVIGATION_UNAVAILABLE: "NAVIGATION_UNAVAILABLE",
});

export function isSafeInternalPathname(pathname) {
  return (
    typeof pathname === "string" &&
    pathname.length <= 2048 &&
    normalizeRoutePath(pathname) !== null &&
    /^\/[A-Za-z0-9._~/-]*$/u.test(pathname)
  );
}

export function areEquivalentRoutes(first, second) {
  const firstPath = normalizeRoutePath(first);
  const secondPath = normalizeRoutePath(second);

  return Boolean(
    firstPath && secondPath && firstPath.toLowerCase() === secondPath.toLowerCase(),
  );
}

export const DASHBOARD_PATH = APP_ROUTE_PATHS.DASHBOARD;
export const WORKSPACE_PATH = APP_ROUTE_PATHS.WORKSPACE;
export const PROJECTS_PATH = APP_ROUTE_PATHS.PROJECTS;
export const NOT_FOUND_PATH = APP_ROUTE_PATHS.NOT_FOUND;
export const ROOT_PATH = APP_ROUTE_PATHS.ROOT;

export function normalizeRouterBasename(value = "/") {
  if (value === undefined || value === null || value === "" || value === "/") {
    return "/";
  }

  const normalized = normalizeRoutePath(value);

  if (!normalized) {
    throw new Error("Invalid application router basename.");
  }

  return normalized;
}

export const ROUTER_BASENAME = normalizeRouterBasename(
  appConfig.routing?.basename ?? appConfig.routing?.basePath ?? "/",
);

export const APP_ROUTING_CONFIG = Object.freeze({
  version: APP_ROUTES_VERSION,
  basename: ROUTER_BASENAME,
  rootPath: ROOT_PATH,
  dashboardPath: DASHBOARD_PATH,
  notFoundPath: NOT_FOUND_PATH,
  authenticationEnabled: appConfig.routing?.authenticationEnabled === true,
  allowExternalNavigation: false,
  allowUnregisteredNavigation: false,
  trackPreviousRoutes: true,
  restoreScrollOnPop: true,
  resetScrollOnPush: true,
  manageDocumentTitle: true,
  maximumHistoryEntries: 50,
  maximumScrollEntries: 50,
});

export const ROUTE_DEFINITIONS = APP_ROUTE_DEFINITIONS;

export const WILDCARD_ROUTE = Object.freeze({
  id: ROUTE_IDS.NOT_FOUND,
  path: APP_ROUTE_PATHS.WILDCARD,
  title: "Page Not Found",
  component: LazyNotFound,
  implemented: true,
  enabled: true,
  navigation: false,
  layout: APP_ROUTE_LAYOUTS.NONE,
  access: APP_ROUTE_ACCESS.PUBLIC,
});

export const PLANNED_ROUTE_FEATURES = Object.freeze(
  APP_ROUTE_DEFINITIONS.filter((route) => route.implemented === false).map(
    (route) => route.feature ?? route.id,
  ),
);

export const getRouteById = findAppRouteById;

export function getRegisteredRoute(pathname, definitions = ROUTE_DEFINITIONS) {
  const route = findAppRouteByPath(pathname, definitions);

  return route?.enabled !== false && route?.implemented !== false ? route : null;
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

export function validateRouteConfiguration(definitions = ROUTE_DEFINITIONS) {
  return validateAppRoutesConfiguration({
    definitions: Array.isArray(definitions) ? definitions : ROUTE_DEFINITIONS,
  });
}

export const ROUTE_CONFIGURATION_VALIDATION = validateRouteConfiguration();

export function selectRoutingFeatures(state) {
  return state?.app?.features ?? null;
}

export function selectRoutingSession(state) {
  return state?.app?.session ?? null;
}

export function selectRoutingReducedMotion(state) {
  const preference = state?.app?.preferences?.accessibility?.reducedMotion;

  return preference === true || preference === "always" || preference === "reduce";
}

export function selectRoutingAnimationsEnabled(state) {
  return state?.app?.preferences?.theme?.animationsEnabled !== false;
}

export function resolveRouteFeatures(runtimeFeatures, configuredFeatures = appConfig.features ?? {}) {
  const runtimeFlags = runtimeFeatures?.flags ?? runtimeFeatures ?? EMPTY_OBJECT;
  const resolved = {};

  for (const [name, enabled] of Object.entries(configuredFeatures)) {
    if (typeof enabled === "boolean") {
      resolved[name] = enabled && runtimeFlags[name] !== false;
    }
  }

  return Object.freeze(resolved);
}

export function isRouteFeatureEnabled(featureName, features = appConfig.features ?? {}) {
  return !featureName || features[featureName] === true;
}

export function normalizeRoutingSession(session) {
  const authentication = normalizeAppRouteAuthState(session);

  return Object.freeze({
    status: String(authentication.status).toLowerCase(),
    loading: authentication.status === APP_ROUTE_AUTH_STATUS.LOADING,
    authenticated: authentication.authenticated,
    role: authentication.roles[0] ?? null,
    permissions: Object.freeze(
      Array.isArray(session?.permissions)
        ? session.permissions.filter((permission) => typeof permission === "string")
        : [],
    ),
    generation: Number.isSafeInteger(session?.generation) ? session.generation : 0,
  });
}

export function evaluateRouteAccess(
  definition,
  {
    features = appConfig.features ?? {},
    session = null,
    authenticationEnabled = APP_ROUTING_CONFIG.authenticationEnabled,
  } = {},
) {
  const result = resolveAppRouteAccess(definition, {
    authentication: session,
    authenticationEnabled,
    featureFlags: resolveRouteFeatures(features),
    enforceRoles: true,
  });

  const status = result.allowed
    ? ROUTE_GUARD_STATUS.ALLOWED
    : result.status === APP_ROUTE_STATUS.AUTHENTICATION_LOADING
      ? ROUTE_GUARD_STATUS.LOADING
      : result.status === APP_ROUTE_STATUS.FEATURE_DISABLED
        ? ROUTE_GUARD_STATUS.FEATURE_DISABLED
        : result.status === APP_ROUTE_STATUS.AUTHENTICATION_REQUIRED ||
            result.status === APP_ROUTE_STATUS.AUTHENTICATION_UNAVAILABLE
          ? ROUTE_GUARD_STATUS.AUTHENTICATION_REQUIRED
          : result.status === APP_ROUTE_STATUS.ACCESS_DENIED
            ? ROUTE_GUARD_STATUS.ACCESS_DENIED
            : ROUTE_GUARD_STATUS.CONFIGURATION_ERROR;

  return Object.freeze({ ...result, status });
}

export function getAvailableRoutes(options = EMPTY_OBJECT) {
  if (Array.isArray(options)) {
    return getAvailableAppRoutes(options);
  }

  const {
    definitions = ROUTE_DEFINITIONS,
    features,
    session,
    authenticationEnabled = APP_ROUTING_CONFIG.authenticationEnabled,
    ...accessOptions
  } = options;

  return getAvailableAppRoutes(definitions, {
    ...accessOptions,
    authentication: session,
    authenticationEnabled,
    featureFlags: resolveRouteFeatures(features),
  });
}

export function getRecoveryRoutes(options = EMPTY_OBJECT) {
  return getAvailableRoutes(options)
    .filter((route) => route.recoveryAllowed === true)
    .map((route) => route.path);
}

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
    return { valid: false, destination: null, code: ROUTE_NAVIGATION_ERROR_CODES.INVALID_PATH };
  }

  if (!allowCurrentRoute && areEquivalentRoutes(normalized, currentPathname)) {
    return { valid: false, destination: null, code: ROUTE_NAVIGATION_ERROR_CODES.CURRENT_ROUTE };
  }

  const route = availableRoutes.find(
    (entry) =>
      entry.enabled !== false &&
      entry.navigation !== false &&
      areEquivalentRoutes(entry.path, normalized),
  );

  if (!route) {
    return {
      valid: false,
      destination: null,
      code: ROUTE_NAVIGATION_ERROR_CODES.UNREGISTERED_ROUTE,
    };
  }

  return { valid: true, destination: route.path, routeId: route.id, code: null };
}

export function createSafeNavigation({ navigate, getCurrentPathname, getAvailableRouteDefinitions }) {
  return async function navigateSafely(destination, options = EMPTY_OBJECT) {
    if (
      typeof navigate !== "function" ||
      typeof getCurrentPathname !== "function" ||
      typeof getAvailableRouteDefinitions !== "function"
    ) {
      return { success: false, code: ROUTE_NAVIGATION_ERROR_CODES.NAVIGATION_UNAVAILABLE };
    }

    const validation = validateNavigationDestination(destination, {
      currentPathname: getCurrentPathname(),
      availableRoutes: getAvailableRouteDefinitions(),
      allowCurrentRoute: options.allowCurrentRoute === true,
    });

    if (!validation.valid) {
      return { success: false, code: validation.code };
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
      return { success: false, code: ROUTE_NAVIGATION_ERROR_CODES.NAVIGATION_FAILED };
    }
  };
}

export function createTrustedRouteHistory({
  maximumEntries = APP_ROUTING_CONFIG.maximumHistoryEntries,
} = {}) {
  const limit = Number.isSafeInteger(maximumEntries) && maximumEntries > 0
    ? Math.min(maximumEntries, 100)
    : 50;
  let entries = [];

  return {
    record({ pathname, locationKey = null, navigationType = "PUSH", availableRoutes = getAvailableRoutes() } = {}) {
      const validation = validateNavigationDestination(pathname, {
        availableRoutes,
        allowCurrentRoute: true,
      });
      if (!validation.valid) return false;

      const entry = { pathname: validation.destination, routeId: validation.routeId, locationKey };
      const previousIndex = entries.findIndex((item) => item.locationKey === locationKey);
      if (navigationType === "POP" && previousIndex >= 0) {
        entries = entries.slice(0, previousIndex + 1);
      } else if (navigationType === "REPLACE" && entries.length) {
        entries[entries.length - 1] = entry;
      } else if (entries.at(-1)?.locationKey !== locationKey) {
        entries.push(entry);
      }
      if (entries.length > limit) entries = entries.slice(-limit);
      return true;
    },
    prune(availableRoutes = getAvailableRoutes()) {
      entries = entries.filter((entry) =>
        validateNavigationDestination(entry.pathname, {
          availableRoutes,
          allowCurrentRoute: true,
        }).valid,
      );
    },
    getPreviousPathname(currentPathname, availableRoutes = getAvailableRoutes()) {
      for (let index = entries.length - 1; index >= 0; index -= 1) {
        const entry = entries[index];
        if (
          validateNavigationDestination(entry.pathname, { currentPathname, availableRoutes }).valid
        ) {
          return entry.pathname;
        }
      }
      return null;
    },
    getEntries: () => entries.map((entry) => ({ ...entry })),
    clear: () => {
      entries = [];
    },
    getSize: () => entries.length,
  };
}

export function createRouteScrollStore({ maximumEntries = APP_ROUTING_CONFIG.maximumScrollEntries } = {}) {
  const limit = Number.isSafeInteger(maximumEntries) && maximumEntries > 0
    ? Math.min(maximumEntries, 100)
    : 50;
  const positions = new Map();

  return {
    save(key, position) {
      if (typeof key !== "string" || !Number.isFinite(position?.x) || !Number.isFinite(position?.y)) {
        return false;
      }
      positions.delete(key);
      positions.set(key, { x: position.x, y: position.y });
      if (positions.size > limit) positions.delete(positions.keys().next().value);
      return true;
    },
    get: (key) => positions.get(key) ?? null,
    delete: (key) => positions.delete(key),
    clear: () => positions.clear(),
    getSize: () => positions.size,
  };
}

export function getRouteDocumentTitle(metadata, applicationName = getApplicationName()) {
  return createAppRouteDocumentTitle(
    typeof metadata === "string" ? metadata : metadata?.title,
    applicationName,
  );
}

export function preloadApplicationRoute(routeId, options = EMPTY_OBJECT) {
  const route = getRouteById(routeId);

  if (!route) {
    return Promise.resolve({ success: false, code: "ROUTE_NOT_AVAILABLE" });
  }

  return preloadAppRoute(route.path, options).then((success) =>
    success
      ? { success: true, routeId }
      : { success: false, code: "ROUTE_NOT_AVAILABLE" },
  );
}

export const getRoutingDiagnostics = getAppRoutesDiagnostics;

export const ApplicationRoutingContext = createContext(null);

export function useApplicationRouting() {
  const context = useContext(ApplicationRoutingContext);

  if (!context) {
    throw new Error("useApplicationRouting must be used within ApplicationRoutingProvider.");
  }

  return context;
}

export function useOptionalApplicationRouting() {
  return useContext(ApplicationRoutingContext);
}

export function useSafeNavigation() {
  const context = useOptionalApplicationRouting();
  const location = useLocation();
  const navigate = useNavigate();

  return createSafeNavigation({
    navigate,
    getCurrentPathname: () => location.pathname,
    getAvailableRouteDefinitions: () => context?.availableRoutes ?? getAvailableRoutes(),
  });
}

export function useCurrentRouteMetadata() {
  const location = useLocation();
  return getRouteMetadata(location.pathname);
}

export function useTrustedPreviousRoute() {
  return useOptionalApplicationRouting()?.previousPathname ?? null;
}

export function ApplicationRoutingProvider({ children, authenticationEnabled = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const availableRoutes = useMemo(
    () => getAvailableRoutes({ authenticationEnabled }),
    [authenticationEnabled],
  );
  const value = useMemo(
    () => ({
      pathname: location.pathname,
      location,
      route: getRouteMetadata(location.pathname),
      availableRoutes,
      navigate,
      authenticationEnabled,
    }),
    [location, navigate, availableRoutes, authenticationEnabled],
  );

  return (
    <ApplicationRoutingContext.Provider value={value}>
      {children}
    </ApplicationRoutingContext.Provider>
  );
}

export function RouteDocumentTitle({ title, applicationName = getApplicationName() }) {
  const location = useLocation();
  const routeTitle = title ?? getRouteMetadata(location.pathname)?.title;

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = getRouteDocumentTitle(routeTitle, applicationName);
    }
  }, [routeTitle, applicationName]);

  return null;
}

export function RouteAnnouncer() {
  const location = useLocation();

  return (
    <Box
      component="span"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      sx={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}
    >
      {getRouteMetadata(location.pathname)?.title ?? ""}
    </Box>
  );
}

export function RouteScrollRestoration() {
  const location = useLocation();

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  }, [location.key]);

  return null;
}

export function RouteContent({ children, ...props }) {
  return (
    <Box component="main" id="main-content" {...props}>
      {children ?? <Outlet />}
    </Box>
  );
}

export function RouteLoadingFallback({ title = "Loading page", ...props }) {
  return <AppRouteLoader message={title} {...props} />;
}

export const RouteAvailabilityView = AppRouteAccessState;

export function getRouteGuardPresentation(status) {
  return (
    APP_ROUTE_ACCESS_MESSAGES[status] ?? {
      title: "Page unavailable",
      description: "This route is not currently available.",
    }
  );
}

export const RouteAccessGuard = ProtectedRoute;
export const RouteRenderFallback = AppRouteErrorBoundary;
export const RoutePage = AppRoutePage;

export function RootRouteRedirect() {
  return <Navigate to={resolveAppDefaultRoute()} replace />;
}

export function RoutingConfigurationError({ message = "Routing configuration is invalid." }) {
  return <Box role="alert">{message}</Box>;
}

export const ApplicationRouteTree = AppRoutesContent;
export const ApplicationRouteLifecycle = AppRouteEffects;

export function RouteSkipLink({ targetId = "main-content", label = "Skip to page content" }) {
  return (
    <Box component="a" href={`#${targetId}`} sx={{ position: "absolute", left: 8, top: 8 }}>
      {label}
    </Box>
  );
}

export const ConnectedAppRoutes = AppRoutes;

export function TestAppRoutes({
  initialEntries = [DASHBOARD_PATH],
  initialIndex,
  basename = "/",
  ...props
}) {
  return (
    <MemoryRouter initialEntries={initialEntries} initialIndex={initialIndex} basename={basename}>
      <AppRoutesContent {...props} />
    </MemoryRouter>
  );
}

export const ROUTE_PATH_TEST_FIXTURES = Object.freeze([
  Object.freeze({ input: "/", expected: true }),
  Object.freeze({ input: "/dashboard", expected: true }),
  Object.freeze({ input: "/dashboard/", expected: true }),
  Object.freeze({ input: "https://example.com", expected: false }),
  Object.freeze({ input: "//example.com", expected: false }),
  Object.freeze({ input: "/../dashboard", expected: false }),
]);

export function createRoutingTestController({
  initialPathname = DASHBOARD_PATH,
  availableRoutes = getAvailableRoutes(),
  navigationShouldFail = false,
} = {}) {
  let pathname = initialPathname;
  let routes = availableRoutes;
  let shouldFail = navigationShouldFail;
  const calls = [];
  const history = createTrustedRouteHistory();
  const scrollStore = createRouteScrollStore();
  const navigateSafely = createSafeNavigation({
    navigate: async (destination, options) => {
      calls.push({ destination, options: { ...options } });
      if (shouldFail) throw new Error("Injected navigation failure.");
      pathname = destination;
    },
    getCurrentPathname: () => pathname,
    getAvailableRouteDefinitions: () => routes,
  });

  return {
    history,
    scrollStore,
    navigateSafely,
    getPathname: () => pathname,
    setPathname: (value) => { pathname = value; },
    setAvailableRoutes: (value) => { routes = value; history.prune(value); },
    setNavigationFailure: (value) => { shouldFail = value === true; },
    getNavigationCalls: () => calls.map((call) => ({ ...call, options: { ...call.options } })),
    reset() {
      calls.length = 0;
      pathname = initialPathname;
      routes = availableRoutes;
      shouldFail = navigationShouldFail;
      history.clear();
      scrollStore.clear();
    },
  };
}

export function runRoutingSelfChecks() {
  const result = runAppRoutesSelfChecks();

  return Object.freeze({
    success: result.passed,
    total: result.total,
    passed: result.passedCount,
    failed: result.failedCount,
    results: result.checks,
    browserIntegrationVerified: false,
  });
}

/* =========================================================
 * 34. Public route service
 * ======================================================= */

export const appRoutesService = Object.freeze({
  version: APP_ROUTES_VERSION,

  paths: APP_ROUTE_PATHS,

  layouts: APP_ROUTE_LAYOUTS,

  access: APP_ROUTE_ACCESS,

  statuses: APP_ROUTE_STATUS,

  authStatuses: APP_ROUTE_AUTH_STATUS,

  defaults: APP_ROUTE_DEFAULTS,

  definitions: APP_ROUTE_DEFINITIONS,

  redirects: APP_ROUTE_REDIRECTS,

  registeredPaths: APP_REGISTERED_ROUTE_PATHS,

  registeredNavigationPaths: APP_REGISTERED_NAVIGATION_PATHS,

  normalizePath: normalizeNavigationPath,

  normalizeLayout: normalizeAppRouteLayout,

  normalizeAccess: normalizeAppRouteAccess,

  normalizeDefinition: normalizeAppRouteDefinition,

  normalizeDefinitions: normalizeAppRouteDefinitions,

  normalizeAuthentication: normalizeAppRouteAuthState,

  normalizeRedirects: normalizeAppRouteRedirects,

  getRegisteredRoutes: getRegisteredAppRoutes,

  getRegisteredPaths: getRegisteredAppRoutePaths,

  getAvailableRoutes: getAvailableAppRoutes,

  getAvailablePaths: getAvailableAppRoutePaths,

  getAvailableNavigationPaths: getAvailableAppNavigationPaths,

  createRegisteredPathSet: createAppRegisteredPathSet,

  findById: findAppRouteById,

  findByPath: findAppRouteByPath,

  isRegistered: isRegisteredAppRoute,

  isRegisteredNavigationRoute: isRegisteredAppNavigationRoute,

  resolveAccess: resolveAppRouteAccess,

  resolveDefaultRoute: resolveAppDefaultRoute,

  resolveTitle: resolveAppRouteTitle,

  createDocumentTitle: createAppRouteDocumentTitle,

  resolveBasename: resolveAppRouterBasename,

  groupByLayout: groupAppRoutesByLayout,

  createConfiguration: createAppRoutesConfiguration,

  validateConfiguration: validateAppRoutesConfiguration,

  preload: preloadAppRoute,

  preloadDashboard: preloadDashboardRoute,

  preloadWorkspace: preloadWorkspaceRoute,

  diagnostics: getAppRoutesDiagnostics,

  runSelfChecks: runAppRoutesSelfChecks,
});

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

export default AppRoutes;

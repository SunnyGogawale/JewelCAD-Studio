/**
 * JewelCAD Studio
 * Phase 2 — Application Routing Integration Tests
 *
 * File: web/src/routes/AppRoutes.test.jsx
 *
 * Testing framework:
 * - Vitest
 * - React Testing Library
 * - React Router
 * - Centralized Material UI Theme
 *
 * Production routing and layout components are not mocked.
 *
 * Verification status:
 * Based on the previously delivered AppRoutes v2.0.0 API.
 * Actual local source files and runtime results are unavailable.
 */

import { StrictMode, lazy, useEffect } from "react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import "@testing-library/jest-dom/vitest";

import { Provider as ReduxProvider } from "react-redux";

import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { JewelCadThemeProvider } from "../contexts/ThemeContext.jsx";

import AppRoutes, {
  APP_ROUTES_VERSION,
  APP_ROUTE_LAYOUTS,
  APP_ROUTE_ACCESS,
  APP_ROUTE_STATUS,
  APP_ROUTE_AUTH_STATUS,
  APP_ROUTE_TEST_IDS,
  APP_ROUTE_PATHS,
  APP_ROUTE_DEFAULTS,
  APP_ROUTE_DEFINITIONS,
  APP_ROUTE_REDIRECTS,
  APP_REGISTERED_ROUTE_PATHS,
  APP_REGISTERED_NAVIGATION_PATHS,
  ProtectedRoute,
  AppRouteLoader,
  AppRouteErrorBoundary,
  AppRouterProvider,
  normalizeAppRouteLayout,
  normalizeAppRouteAccess,
  normalizeAppRouteDefinition,
  normalizeAppRouteDefinitions,
  normalizeAppRouteAuthState,
  normalizeAppRouteRedirects,
  getRegisteredAppRoutes,
  getRegisteredAppRoutePaths,
  createAppRegisteredPathSet,
  findAppRouteById,
  findAppRouteByPath,
  isRegisteredAppRoute,
  isRegisteredAppNavigationRoute,
  resolveAppRouteAccess,
  getAvailableAppRoutes,
  getAvailableAppRoutePaths,
  getAvailableAppNavigationPaths,
  resolveAppDefaultRoute,
  groupAppRoutesByLayout,
  resolveAppRouteTitle,
  createAppRouteDocumentTitle,
  resolveAppRouterBasename,
  createAppRoutesConfiguration,
  preloadAppRoute,
  validateAppRoutesConfiguration,
} from "./AppRoutes.jsx";

import { APP_LAYOUT_TEST_IDS } from "../layouts/AppLayout.jsx";

import { HEADER_TEST_IDS } from "../components/layout/Header.jsx";

import { FOOTER_TEST_IDS } from "../components/layout/Footer.jsx";

import { normalizeNavigationPath } from "../config/navigationConfig.js";

import { createTestStore } from "../store/index.js";

/* =========================================================
 * 1. Test constants
 * ======================================================= */

const PATHS = Object.freeze({
  root: "/",
  dashboard: "/dashboard",
  projects: "/projects",
  workspace: "/workspace",
  rings: "/workspace/rings",
  gemstones: "/gemstones",
  settings: "/settings",
  users: "/users",
  reports: "/reports",
  standalone: "/standalone",
  protected: "/protected",
  restricted: "/restricted",
  lazy: "/lazy-page",
  error: "/error-page",
  disabled: "/disabled-page",
  notFound: "/404",
});

const FEATURE_FLAGS = Object.freeze({
  projectManagement: true,
  cadWorkspace: true,
  ringDesigner: true,
  gemstoneLibrary: true,
  manufacturingValidation: false,
  authentication: true,
  lazyLoading: true,
});

const USERS = Object.freeze({
  designer: Object.freeze({
    id: "designer-001",
    name: "Test Designer",
    email: "designer@example.com",
    roles: Object.freeze(["designer"]),
  }),

  admin: Object.freeze({
    id: "admin-001",
    name: "Test Administrator",
    email: "admin@example.com",
    roles: Object.freeze(["admin"]),
  }),

  owner: Object.freeze({
    id: "owner-001",
    name: "Test Owner",
    email: "owner@example.com",
    roles: Object.freeze(["owner"]),
  }),
});

const AUTHENTICATION = Object.freeze({
  unavailable: Object.freeze({
    available: false,
    verified: false,
    status: "unknown",
    user: null,
    roles: [],
  }),

  loading: Object.freeze({
    available: true,
    verified: false,
    status: "loading",
    user: null,
    roles: [],
  }),

  unauthenticated: Object.freeze({
    available: true,
    verified: true,
    status: "unauthenticated",
    user: null,
    roles: [],
  }),

  designer: Object.freeze({
    available: true,
    verified: true,
    status: "authenticated",
    user: USERS.designer,
    roles: ["designer"],
  }),

  admin: Object.freeze({
    available: true,
    verified: true,
    status: "authenticated",
    user: USERS.admin,
    roles: ["admin"],
  }),

  owner: Object.freeze({
    available: true,
    verified: true,
    status: "authenticated",
    user: USERS.owner,
    roles: ["owner"],
  }),
});

const TEST_IDS = Object.freeze({
  pathname: "routes-test-pathname",
  search: "routes-test-search",
  hash: "routes-test-hash",
  locationKey: "routes-test-location-key",
  historyAction: "routes-test-history-action",
  page: "routes-test-page",
  protectedContent: "routes-test-protected-content",
  errorFallback: "routes-test-error-fallback",
  lazyContent: "routes-test-lazy-content",
});

/* =========================================================
 * 2. Browser environment
 * ======================================================= */

let viewportWidth = 1440;

let darkMode = false;

let reducedMotion = false;

const mediaQueries = new Set();

function evaluateMediaQuery(query) {
  const value = String(query).toLowerCase();

  if (value.includes("prefers-color-scheme: dark")) {
    return darkMode;
  }

  if (value.includes("prefers-color-scheme: light")) {
    return !darkMode;
  }

  if (value.includes("prefers-reduced-motion: reduce")) {
    return reducedMotion;
  }

  if (value.includes("prefers-reduced-motion: no-preference")) {
    return !reducedMotion;
  }

  const minimumWidths = [...value.matchAll(/min-width:\s*(\d+(?:\.\d+)?)px/g)];

  const maximumWidths = [...value.matchAll(/max-width:\s*(\d+(?:\.\d+)?)px/g)];

  if (minimumWidths.length === 0 && maximumWidths.length === 0) {
    return false;
  }

  return (
    minimumWidths.every((match) => viewportWidth >= Number(match[1])) &&
    maximumWidths.every((match) => viewportWidth <= Number(match[1]))
  );
}

function createMediaQueryList(query) {
  const listeners = new Set();

  let previousMatches = evaluateMediaQuery(query);

  const mediaQueryList = {
    media: query,

    onchange: null,

    get matches() {
      return evaluateMediaQuery(query);
    },

    addListener(listener) {
      listeners.add(listener);
    },

    removeListener(listener) {
      listeners.delete(listener);
    },

    addEventListener(type, listener) {
      if (type === "change") {
        listeners.add(listener);
      }
    },

    removeEventListener(type, listener) {
      if (type === "change") {
        listeners.delete(listener);
      }
    },

    dispatchEvent(event) {
      for (const listener of listeners) {
        if (typeof listener === "function") {
          listener.call(mediaQueryList, event);
        } else {
          listener?.handleEvent?.(event);
        }
      }

      mediaQueryList.onchange?.(event);

      return true;
    },

    notify() {
      const matches = evaluateMediaQuery(query);

      if (matches === previousMatches) {
        return;
      }

      previousMatches = matches;

      mediaQueryList.dispatchEvent({
        type: "change",
        media: query,
        matches,
      });
    },

    listenerCount() {
      return listeners.size;
    },
  };

  mediaQueries.add(mediaQueryList);

  return mediaQueryList;
}

function setViewportWidth(width) {
  act(() => {
    viewportWidth = width;

    window.innerWidth = width;

    for (const query of mediaQueries) {
      query.notify();
    }

    window.dispatchEvent(new Event("resize"));
  });
}

function getMediaListenerCount() {
  return [...mediaQueries].reduce(
    (total, query) => total + query.listenerCount(),
    0,
  );
}

class ResizeObserverFixture {
  observe() {}

  unobserve() {}

  disconnect() {}
}

/* =========================================================
 * 3. Test lifecycle
 * ======================================================= */

let originalDocumentTitle;

let originalBrowserUrl;

const testStores = [];

beforeEach(() => {
  originalDocumentTitle = document.title;

  originalBrowserUrl =
    window.location.pathname + window.location.search + window.location.hash;

  viewportWidth = 1440;

  darkMode = false;

  reducedMotion = true;

  mediaQueries.clear();

  window.localStorage.clear();

  window.sessionStorage.clear();

  vi.stubGlobal("innerWidth", viewportWidth);

  vi.stubGlobal("matchMedia", vi.fn(createMediaQueryList));

  vi.stubGlobal("ResizeObserver", ResizeObserverFixture);

  vi.spyOn(window, "scrollTo").mockImplementation(() => {});

  window.history.replaceState({}, "", "/");
});

afterEach(async () => {
  cleanup();

  await Promise.all(testStores.splice(0).map(({ dispose }) => dispose()));

  if (vi.isFakeTimers()) {
    vi.clearAllTimers();

    vi.useRealTimers();
  }

  vi.restoreAllMocks();

  vi.unstubAllGlobals();

  mediaQueries.clear();

  document.title = originalDocumentTitle;

  window.history.replaceState({}, "", originalBrowserUrl);

  window.localStorage.clear();

  window.sessionStorage.clear();
});

/* =========================================================
 * 4. Page fixtures
 * ======================================================= */

function TestPage({ title, children }) {
  return (
    <section data-testid={TEST_IDS.page}>
      <h1>{title}</h1>

      {children}
    </section>
  );
}

function DashboardPage() {
  return <TestPage title="Test Dashboard" />;
}

function ProjectsPage() {
  return <TestPage title="Test Projects" />;
}

function WorkspacePage() {
  return <TestPage title="Test CAD Workspace" />;
}

function RingDesignerPage() {
  return <TestPage title="Test Ring Designer" />;
}

function GemstonesPage() {
  return <TestPage title="Test Gemstone Library" />;
}

function SettingsPage() {
  return <TestPage title="Test Settings" />;
}

function UsersPage() {
  return <TestPage title="Test User Management" />;
}

function ReportsPage() {
  return <TestPage title="Test Reports" />;
}

function StandalonePage() {
  return <TestPage title="Test Standalone Page" />;
}

function ProtectedPage() {
  return (
    <TestPage title="Test Protected Page">
      <div data-testid={TEST_IDS.protectedContent}>
        Protected application content
      </div>
    </TestPage>
  );
}

function RestrictedPage() {
  return (
    <TestPage title="Test Restricted Page">
      <div data-testid={TEST_IDS.protectedContent}>
        Restricted administration content
      </div>
    </TestPage>
  );
}

function NotFoundPage() {
  return <TestPage title="Test Page Not Found" />;
}

function DisabledPage() {
  return <TestPage title="Test Disabled Page" />;
}

function LazyPageFixture() {
  return (
    <TestPage title="Test Lazy Page">
      <div data-testid={TEST_IDS.lazyContent}>Lazy page content</div>
    </TestPage>
  );
}

function ThrowingPage() {
  throw new Error("Intentional route rendering failure");
}

/* =========================================================
 * 5. Route definitions
 * ======================================================= */

function createRouteDefinition(id, path, Component, overrides = {}) {
  return {
    id,

    path,

    title: id,

    component: Component,

    layout: "standard",

    access: "public",

    enabled: true,

    navigation: true,

    allowedRoles: [],

    requiredFeatures: [],

    ...overrides,
  };
}

function createRouteDefinitions() {
  return [
    createRouteDefinition("dashboard", PATHS.dashboard, DashboardPage, {
      title: "Dashboard",
    }),

    createRouteDefinition("projects", PATHS.projects, ProjectsPage, {
      title: "Projects",
      feature: "projectManagement",
    }),

    createRouteDefinition("workspace", PATHS.workspace, WorkspacePage, {
      title: "CAD Workspace",
      layout: "workspace",
      feature: "cadWorkspace",
    }),

    createRouteDefinition("ring-designer", PATHS.rings, RingDesignerPage, {
      title: "Ring Designer",
      layout: "workspace",
      feature: "ringDesigner",
    }),

    createRouteDefinition("gemstones", PATHS.gemstones, GemstonesPage, {
      title: "Gemstone Library",
      feature: "gemstoneLibrary",
    }),

    createRouteDefinition("settings", PATHS.settings, SettingsPage, {
      title: "Settings",
    }),

    createRouteDefinition("users", PATHS.users, UsersPage, {
      title: "User Management",
      access: "role-based",
      allowedRoles: ["admin", "owner"],
    }),

    createRouteDefinition("reports", PATHS.reports, ReportsPage, {
      title: "Reports",
      layout: "full-width",
    }),

    createRouteDefinition("standalone", PATHS.standalone, StandalonePage, {
      title: "Standalone Page",
      layout: "none",
      navigation: false,
    }),

    createRouteDefinition("protected", PATHS.protected, ProtectedPage, {
      title: "Protected Page",
      access: "authenticated",
      navigation: false,
    }),

    createRouteDefinition("restricted", PATHS.restricted, RestrictedPage, {
      title: "Restricted Page",
      access: "role-based",
      allowedRoles: ["admin", "owner"],
      navigation: false,
    }),

    createRouteDefinition("disabled", PATHS.disabled, DisabledPage, {
      title: "Disabled Page",
      enabled: false,
    }),

    createRouteDefinition("not-found", PATHS.notFound, NotFoundPage, {
      title: "Page Not Found",
      layout: "none",
      navigation: false,
    }),
  ];
}

function createNavigationGroups() {
  return [
    {
      id: "overview",

      label: "Overview",

      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          path: PATHS.dashboard,
          iconKey: "dashboard",
          exact: true,
        },

        {
          id: "projects",
          label: "Projects",
          path: PATHS.projects,
          iconKey: "projects",
          feature: "projectManagement",
        },
      ],
    },

    {
      id: "design",

      label: "Design Studio",

      items: [
        {
          id: "workspace",
          label: "CAD Workspace",
          path: PATHS.workspace,
          iconKey: "workspace",
          feature: "cadWorkspace",
        },

        {
          id: "ring-designer",
          label: "Ring Designer",
          path: PATHS.rings,
          iconKey: "ring",
          feature: "ringDesigner",
          exact: true,
        },

        {
          id: "gemstones",
          label: "Gemstone Library",
          path: PATHS.gemstones,
          iconKey: "gemstone",
          feature: "gemstoneLibrary",
        },

        {
          id: "manufacturing",
          label: "Manufacturing",
          path: "/manufacturing",
          feature: "manufacturingValidation",
        },
      ],
    },

    {
      id: "application",

      label: "Application",

      items: [
        {
          id: "settings",
          label: "Settings",
          path: PATHS.settings,
          iconKey: "settings",
        },

        {
          id: "users",
          label: "User Management",
          path: PATHS.users,
          iconKey: "users",
          allowedRoles: ["admin", "owner"],
        },

        {
          id: "reports",
          label: "Reports",
          path: PATHS.reports,
          iconKey: "reports",
        },
      ],
    },
  ];
}

/* =========================================================
 * 6. Router fixtures
 * ======================================================= */

function LocationProbe({ onLocation }) {
  const location = useLocation();

  useEffect(() => {
    onLocation?.({
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      key: location.key,
    });
  }, [location, onLocation]);

  return (
    <>
      <output data-testid={TEST_IDS.pathname}>{location.pathname}</output>

      <output data-testid={TEST_IDS.search}>{location.search}</output>

      <output data-testid={TEST_IDS.hash}>{location.hash}</output>

      <output data-testid={TEST_IDS.locationKey}>{location.key}</output>
    </>
  );
}

function RouterControls() {
  const navigate = useNavigate();

  return (
    <div>
      <button type="button" onClick={() => navigate(-1)}>
        Test Go Back
      </button>

      <button type="button" onClick={() => navigate(1)}>
        Test Go Forward
      </button>

      <button type="button" onClick={() => navigate(PATHS.projects)}>
        Test Navigate Projects
      </button>

      <button
        type="button"
        onClick={() => navigate("/projects?filter=active#recent")}
      >
        Test Navigate With Query
      </button>

      <button
        type="button"
        onClick={() =>
          navigate(PATHS.settings, {
            replace: true,
          })
        }
      >
        Test Replace Settings
      </button>

      <button type="button" onClick={() => navigate("/unknown-route")}>
        Test Navigate Unknown
      </button>
    </div>
  );
}

/* =========================================================
 * 7. Rendering utilities
 * ======================================================= */

function createRouteProps(overrides = {}) {
  return {
    definitions: createRouteDefinitions(),

    redirects: [
      {
        from: "/",
        to: "/dashboard",
        replace: true,
      },
    ],

    navigationGroups: createNavigationGroups(),

    defaultPath: PATHS.dashboard,

    notFoundPath: PATHS.notFound,

    featureFlags: FEATURE_FLAGS,

    authentication: AUTHENTICATION.designer,

    authenticationEnabled: true,

    enforceFeatureFlags: true,

    enforceRoles: true,

    updateDocumentTitle: true,

    scrollToTop: true,

    layoutProps: {
      showHeader: true,
      showSidebar: true,
      showFooter: true,
      showSearch: true,
      showBreadcrumbs: true,
      reducedMotion: true,
      persistSidebarPreference: false,
    },

    ...overrides,
  };
}

function renderRoutes(overrides = {}, options = {}) {
  const {
    initialPath = PATHS.dashboard,

    initialEntries,

    initialIndex,

    strict = false,

    direction = "ltr",

    width = 1440,

    onLocation,

    withRouter = true,

    withControls = true,

    basename,
  } = options;

  const testStore = createTestStore();

  testStores.push(testStore);

  viewportWidth = width;

  window.innerWidth = width;

  let currentProps = createRouteProps(overrides);

  function createTree(props) {
    const application = (
      <>
        <AppRoutes {...props} />

        {withRouter && (
          <>
            <LocationProbe onLocation={onLocation} />

            {withControls && <RouterControls />}
          </>
        )}
      </>
    );

    const router = withRouter ? (
      <MemoryRouter
        basename={basename}
        initialEntries={initialEntries ?? [initialPath]}
        initialIndex={initialIndex}
      >
        {application}
      </MemoryRouter>
    ) : (
      application
    );

    const tree = (
      <ReduxProvider store={testStore.store}>
        <JewelCadThemeProvider
          direction={direction}
          synchronizeDocument={false}
          synchronizeThemeColor={false}
        >
          {router}
        </JewelCadThemeProvider>
      </ReduxProvider>
    );

    return strict ? <StrictMode>{tree}</StrictMode> : tree;
  }

  const result = render(createTree(currentProps));

  return {
    ...result,

    user: userEvent.setup(),

    rerenderRoutes(nextProps = {}) {
      currentProps = {
        ...currentProps,
        ...nextProps,
      };

      result.rerender(createTree(currentProps));
    },
  };
}

function renderProtectedRoute(props = {}, options = {}) {
  const { useOutlet = false, strict = false } = options;

  const testStore = createTestStore();

  testStores.push(testStore);

  const definition = createRouteDefinition(
    "protected",
    PATHS.protected,
    ProtectedPage,
    {
      access: "authenticated",
    },
  );

  const guardProps = {
    route: definition,
    authentication: AUTHENTICATION.designer,
    authenticationEnabled: true,
    enforceRoles: true,
    featureFlags: FEATURE_FLAGS,
    ...props,
  };

  const content = useOutlet ? (
    <Routes>
      <Route element={<ProtectedRoute {...guardProps} />}>
        <Route path={PATHS.protected} element={<ProtectedPage />} />
      </Route>
    </Routes>
  ) : (
    <ProtectedRoute {...guardProps}>
      <ProtectedPage />
    </ProtectedRoute>
  );

  const tree = (
    <ReduxProvider store={testStore.store}>
      <JewelCadThemeProvider synchronizeDocument={false}>
        <MemoryRouter initialEntries={[PATHS.protected]}>
          {content}
        </MemoryRouter>
      </JewelCadThemeProvider>
    </ReduxProvider>
  );

  return render(strict ? <StrictMode>{tree}</StrictMode> : tree);
}

/* =========================================================
 * 8. Assertion utilities
 * ======================================================= */

function getCurrentPath() {
  return screen.getByTestId(TEST_IDS.pathname).textContent;
}

function getLocationKey() {
  return screen.getByTestId(TEST_IDS.locationKey).textContent;
}

function expectCurrentPath(path) {
  expect(getCurrentPath()).toBe(path);
}

async function expectPage(title) {
  expect(
    await screen.findByRole("heading", {
      name: title,
      exact: true,
    }),
  ).toBeInTheDocument();
}

function getApplicationLayout() {
  return screen.getByTestId(APP_LAYOUT_TEST_IDS.root);
}

function getDesktopSidebar() {
  return screen.getByTestId(APP_LAYOUT_TEST_IDS.sidebar);
}

function getNavigationLink(name) {
  return within(getDesktopSidebar()).getByRole("link", {
    name,
  });
}

function expectNoNavigationPath(path) {
  const sidebar = screen.queryByTestId(APP_LAYOUT_TEST_IDS.sidebar);

  if (!sidebar) {
    return;
  }

  const links = within(sidebar).queryAllByRole("link");

  expect(links.some((link) => link.getAttribute("href") === path)).toBe(false);
}

function expectProtectedContentHidden() {
  expect(
    screen.queryByTestId(TEST_IDS.protectedContent),
  ).not.toBeInTheDocument();
}

function createDeferredPromise() {
  let resolve;

  let reject;

  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });

  return {
    promise,
    resolve,
    reject,
  };
}

/* =========================================================
 * 9. Public API
 * ======================================================= */

describe("AppRoutes — public API", () => {
  it("exports the application router", () => {
    expect(AppRoutes).toBeDefined();
  });

  it("exports a semantic version", () => {
    expect(APP_ROUTES_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("exports all supported route layouts", () => {
    expect(Object.values(APP_ROUTE_LAYOUTS)).toEqual(
      expect.arrayContaining(["standard", "workspace", "full-width", "none"]),
    );
  });

  it("exports all supported access types", () => {
    expect(Object.values(APP_ROUTE_ACCESS)).toEqual(
      expect.arrayContaining(["public", "authenticated", "role-based"]),
    );
  });

  it("exports authentication states", () => {
    expect(Object.values(APP_ROUTE_AUTH_STATUS)).toEqual(
      expect.arrayContaining([
        "unknown",
        "loading",
        "authenticated",
        "unauthenticated",
      ]),
    );
  });

  it("exports route access states", () => {
    expect(Object.values(APP_ROUTE_STATUS)).toEqual(
      expect.arrayContaining([
        "available",
        "feature-disabled",
        "authentication-required",
        "authentication-unavailable",
        "authentication-loading",
        "access-denied",
        "unavailable",
        "not-found",
      ]),
    );
  });

  it("exports default routing configuration", () => {
    expect(APP_ROUTE_DEFAULTS.defaultPath).toBe("/dashboard");

    expect(APP_ROUTE_PATHS.ROOT).toBe("/");

    expect(APP_ROUTE_PATHS.NOT_FOUND).toBe("/404");
  });

  it("exports routing components", () => {
    for (const component of [
      ProtectedRoute,
      AppRouteLoader,
      AppRouteErrorBoundary,
      AppRouterProvider,
    ]) {
      expect(component).toBeDefined();
    }
  });
});

/* =========================================================
 * 10. Route layout normalization
 * ======================================================= */

describe("AppRoutes — layout normalization", () => {
  it.each(["standard", "workspace", "full-width", "none"])(
    "preserves supported layout %s",
    (layout) => {
      expect(normalizeAppRouteLayout(layout)).toBe(layout);
    },
  );

  it.each([undefined, null, "", "invalid", 123, {}, []])(
    "normalizes invalid layout %s",
    (layout) => {
      expect(normalizeAppRouteLayout(layout)).toBe("standard");
    },
  );
});

/* =========================================================
 * 11. Route access normalization
 * ======================================================= */

describe("AppRoutes — access normalization", () => {
  it.each(["public", "authenticated", "role-based"])(
    "preserves supported access type %s",
    (access) => {
      expect(normalizeAppRouteAccess(access)).toBe(access);
    },
  );

  it.each([undefined, null, "", "invalid", {}, []])(
    "handles invalid access configuration %s",
    (access) => {
      const result = normalizeAppRouteAccess(access);

      expect(result).toBe(
        access === undefined ? APP_ROUTE_ACCESS.PUBLIC : null,
      );
    },
  );
});

/* =========================================================
 * 12. Route definition normalization
 * ======================================================= */

describe("AppRoutes — route definitions", () => {
  it("normalizes a valid route definition", () => {
    const definition = createRouteDefinition(
      "projects",
      "/projects",
      ProjectsPage,
    );

    const result = normalizeAppRouteDefinition(definition);

    expect(result).toEqual(
      expect.objectContaining({
        id: "projects",
        path: "/projects",
        layout: "standard",
        access: "public",
      }),
    );
  });

  it("preserves the route component", () => {
    const result = normalizeAppRouteDefinition(
      createRouteDefinition("dashboard", "/dashboard", DashboardPage),
    );

    expect(result.component).toBe(DashboardPage);
  });

  it("preserves feature requirements", () => {
    const result = normalizeAppRouteDefinition(
      createRouteDefinition("projects", "/projects", ProjectsPage, {
        feature: "projectManagement",

        requiredFeatures: ["projectManagement"],
      }),
    );

    expect(result.requiredFeatures).toContain("projectManagement");
  });

  it("preserves role restrictions", () => {
    const result = normalizeAppRouteDefinition(
      createRouteDefinition("users", "/users", UsersPage, {
        access: "role-based",

        allowedRoles: ["admin", "owner"],
      }),
    );

    expect(result.allowedRoles).toEqual(
      expect.arrayContaining(["admin", "owner"]),
    );
  });

  it("rejects missing route identifiers", () => {
    const result = normalizeAppRouteDefinition({
      path: "/projects",
      component: ProjectsPage,
    });

    expect(result).toBeNull();
  });

  it("rejects missing route components", () => {
    const result = normalizeAppRouteDefinition({
      id: "projects",
      path: "/projects",
    });

    expect(result).toBeNull();
  });

  it("rejects the root as a page definition", () => {
    const result = normalizeAppRouteDefinition(
      createRouteDefinition("root", "/", DashboardPage),
    );

    expect(result).toBeNull();
  });

  it("rejects malformed route definitions", () => {
    for (const value of [null, false, 123, "", {}]) {
      expect(normalizeAppRouteDefinition(value)).toBeNull();
    }
  });

  it("does not mutate the supplied definition", () => {
    const definition = Object.freeze(
      createRouteDefinition("projects", "/projects", ProjectsPage, {
        allowedRoles: Object.freeze(["designer"]),
      }),
    );

    normalizeAppRouteDefinition(definition);

    expect(definition.path).toBe("/projects");

    expect(definition.allowedRoles).toEqual(["designer"]);
  });

  it("removes duplicate route identifiers", () => {
    const definitions = normalizeAppRouteDefinitions([
      createRouteDefinition("dashboard", "/dashboard", DashboardPage),

      createRouteDefinition("dashboard", "/dashboard-copy", DashboardPage),
    ]);

    expect(definitions).toHaveLength(1);
  });

  it("removes duplicate route paths", () => {
    const definitions = normalizeAppRouteDefinitions([
      createRouteDefinition("dashboard", "/dashboard", DashboardPage),

      createRouteDefinition("dashboard-copy", "/dashboard", DashboardPage),
    ]);

    expect(definitions).toHaveLength(1);
  });
});

/* =========================================================
 * 13. Registered routes
 * ======================================================= */

describe("AppRoutes — registered routes", () => {
  it("registers the production dashboard", () => {
    expect(APP_REGISTERED_ROUTE_PATHS).toContain("/dashboard");
  });

  it("registers the production 404 page", () => {
    expect(APP_REGISTERED_ROUTE_PATHS).toContain("/404");
  });

  it("does not register the root redirect as a page", () => {
    expect(APP_REGISTERED_ROUTE_PATHS).not.toContain("/");
  });

  it("does not expose the 404 page in navigation", () => {
    expect(APP_REGISTERED_NAVIGATION_PATHS).not.toContain("/404");
  });

  it("registers the workspace and unlocked module preview routes", () => {
    expect(APP_REGISTERED_ROUTE_PATHS).toContain("/workspace");
    expect(APP_REGISTERED_ROUTE_PATHS).toEqual(
      expect.arrayContaining([
        "/projects/new",
        "/templates",
        "/gemstones",
        "/settings-builder",
        "/materials",
        "/measurement",
        "/calculators",
        "/manufacturing",
        "/exchange",
        "/settings",
        "/help",
      ]),
    );
  });

  it("returns enabled registered definitions", () => {
    const routes = getRegisteredAppRoutes(createRouteDefinitions());

    expect(routes.some((route) => route.path === PATHS.dashboard)).toBe(true);

    expect(routes.some((route) => route.path === PATHS.disabled)).toBe(false);
  });

  it("returns registered paths", () => {
    const paths = getRegisteredAppRoutePaths(createRouteDefinitions());

    expect(paths).toContain(PATHS.projects);

    expect(paths).not.toContain(PATHS.disabled);
  });

  it("returns navigation-only paths", () => {
    const paths = getRegisteredAppRoutePaths(createRouteDefinitions(), {
      navigationOnly: true,
    });

    expect(paths).toContain(PATHS.dashboard);

    expect(paths).not.toContain(PATHS.standalone);

    expect(paths).not.toContain(PATHS.notFound);
  });

  it("creates a registered route Set", () => {
    const paths = createAppRegisteredPathSet(createRouteDefinitions());

    expect(paths).toBeInstanceOf(Set);

    expect(paths.has(PATHS.dashboard)).toBe(true);
  });

  it("recognizes the production dashboard route", () => {
    expect(isRegisteredAppRoute("/dashboard")).toBe(true);
  });

  it("rejects unknown production routes", () => {
    expect(isRegisteredAppRoute("/unregistered-route")).toBe(false);
  });

  it("recognizes navigation destinations", () => {
    expect(isRegisteredAppNavigationRoute("/dashboard")).toBe(true);
  });

  it("rejects standalone navigation destinations", () => {
    expect(isRegisteredAppNavigationRoute("/404")).toBe(false);
  });

  it("finds a production route by identifier", () => {
    const route = findAppRouteById("dashboard");

    expect(route?.path).toBe("/dashboard");
  });

  it("finds a production route by path", () => {
    const route = findAppRouteByPath("/dashboard");

    expect(route?.id).toBe("dashboard");
  });

  it("does not resolve unknown route identifiers", () => {
    expect(findAppRouteById("unknown-route")).toBeFalsy();
  });

  it("does not resolve unknown route paths", () => {
    expect(findAppRouteByPath("/unknown-route")).toBeFalsy();
  });
});

/* =========================================================
 * 14. Authentication normalization
 * ======================================================= */

describe("AppRoutes — authentication normalization", () => {
  it("recognizes verified authenticated users", () => {
    const authentication = normalizeAppRouteAuthState(AUTHENTICATION.designer);

    expect(authentication.status).toBe("authenticated");

    expect(authentication.authenticated).toBe(true);
  });

  it("recognizes verified unauthenticated users", () => {
    const authentication = normalizeAppRouteAuthState(
      AUTHENTICATION.unauthenticated,
    );

    expect(authentication.authenticated).toBe(false);
  });

  it("preserves the authentication loading state", () => {
    const authentication = normalizeAppRouteAuthState(AUTHENTICATION.loading);

    expect(authentication.status).toBe("loading");

    expect(authentication.authenticated).toBe(false);
  });

  it("does not trust an unverified authenticated status", () => {
    const authentication = normalizeAppRouteAuthState({
      available: true,

      status: "authenticated",

      verified: false,

      user: USERS.admin,

      roles: ["admin"],
    });

    expect(authentication.authenticated).toBe(false);
  });

  it("does not trust authentication when the provider is unavailable", () => {
    const authentication = normalizeAppRouteAuthState({
      available: false,

      status: "authenticated",

      verified: true,

      user: USERS.admin,

      roles: ["admin"],
    });

    expect(authentication.authenticated).toBe(false);
  });

  it("does not retain trusted roles for unauthenticated users", () => {
    const authentication = normalizeAppRouteAuthState({
      available: true,

      verified: true,

      status: "unauthenticated",

      roles: ["admin"],
    });

    expect([...authentication.roles]).toHaveLength(0);
  });

  it.each([undefined, null, false, 123, "", {}])(
    "handles invalid authentication input %s",
    (value) => {
      const authentication = normalizeAppRouteAuthState(value);

      expect(authentication.authenticated).toBe(false);
    },
  );
});

/* =========================================================
 * 15. Public route access
 * ======================================================= */

describe("AppRoutes — public route access", () => {
  const definition = createRouteDefinition(
    "dashboard",
    "/dashboard",
    DashboardPage,
  );

  it("allows unauthenticated access to public routes", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: AUTHENTICATION.unauthenticated,

      authenticationEnabled: true,
    });

    expect(access.status).toBe("available");
  });

  it("allows public routes without an authentication provider", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: AUTHENTICATION.unavailable,

      authenticationEnabled: false,
    });

    expect(access.status).toBe("available");
  });

  it("allows public routes while authentication is loading", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: AUTHENTICATION.loading,

      authenticationEnabled: true,
    });

    expect(access.status).toBe("available");
  });
});

/* =========================================================
 * 16. Authenticated route access
 * ======================================================= */

describe("AppRoutes — authenticated route access", () => {
  const definition = createRouteDefinition(
    "protected",
    "/protected",
    ProtectedPage,
    {
      access: "authenticated",
    },
  );

  it("allows verified authenticated users", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: AUTHENTICATION.designer,

      authenticationEnabled: true,
    });

    expect(access.status).toBe("available");
  });

  it("rejects unauthenticated users", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: AUTHENTICATION.unauthenticated,

      authenticationEnabled: true,
    });

    expect(access.status).toBe("authentication-required");
  });

  it("preserves authentication loading", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: AUTHENTICATION.loading,

      authenticationEnabled: true,
    });

    expect(access.status).toBe("authentication-loading");
  });

  it("rejects protected routes when authentication is unavailable", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: AUTHENTICATION.unavailable,

      authenticationEnabled: false,
    });

    expect(access.status).toBe("authentication-unavailable");
  });

  it("does not treat disabled authentication as public access", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: AUTHENTICATION.designer,

      authenticationEnabled: false,
    });

    expect(access.status).not.toBe("available");
  });
});

/* =========================================================
 * 17. Role-based access
 * ======================================================= */

describe("AppRoutes — role-based access", () => {
  const definition = createRouteDefinition("users", "/users", UsersPage, {
    access: "role-based",

    allowedRoles: ["admin", "owner"],
  });

  it.each([AUTHENTICATION.admin, AUTHENTICATION.owner])(
    "allows verified permitted roles",
    (authentication) => {
      const access = resolveAppRouteAccess(definition, {
        authentication,

        authenticationEnabled: true,

        enforceRoles: true,
      });

      expect(access.status).toBe("available");
    },
  );

  it("rejects unauthorized designer roles", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: AUTHENTICATION.designer,

      authenticationEnabled: true,

      enforceRoles: true,
    });

    expect(access.status).toBe("access-denied");
  });

  it("enforces explicit role-based routes even when global role enforcement is disabled", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: AUTHENTICATION.designer,

      authenticationEnabled: true,

      enforceRoles: false,
    });

    expect(access.status).toBe("access-denied");
  });

  it("rejects unverified administrator roles", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: {
        ...AUTHENTICATION.admin,

        verified: false,
      },

      authenticationEnabled: true,
    });

    expect(access.status).not.toBe("available");
  });

  it("does not authorize users from display names", () => {
    const access = resolveAppRouteAccess(definition, {
      authentication: {
        ...AUTHENTICATION.designer,

        user: {
          ...USERS.designer,

          name: "Administrator",
        },
      },

      authenticationEnabled: true,
    });

    expect(access.status).toBe("access-denied");
  });
});

/* =========================================================
 * 18. Feature flag access
 * ======================================================= */

describe("AppRoutes — feature access", () => {
  const definition = createRouteDefinition(
    "workspace",
    "/workspace",
    WorkspacePage,
    {
      feature: "cadWorkspace",
    },
  );

  it("allows enabled route features", () => {
    const access = resolveAppRouteAccess(definition, {
      featureFlags: FEATURE_FLAGS,

      enforceFeatureFlags: true,
    });

    expect(access.status).toBe("available");
  });

  it("rejects disabled route features", () => {
    const access = resolveAppRouteAccess(definition, {
      featureFlags: {
        ...FEATURE_FLAGS,

        cadWorkspace: false,
      },

      enforceFeatureFlags: true,
    });

    expect(access.status).toBe("feature-disabled");
  });

  it("rejects unknown feature flags", () => {
    const access = resolveAppRouteAccess(
      {
        ...definition,

        feature: "unknownProductionFeature",
      },
      {
        featureFlags: FEATURE_FLAGS,

        enforceFeatureFlags: true,
      },
    );

    expect(access.status).toBe("feature-disabled");
  });

  it("requires every mandatory feature", () => {
    const access = resolveAppRouteAccess(
      {
        ...definition,

        requiredFeatures: ["cadWorkspace", "manufacturingValidation"],
      },
      {
        featureFlags: FEATURE_FLAGS,

        enforceFeatureFlags: true,
      },
    );

    expect(access.status).toBe("feature-disabled");
  });

  it("supports explicitly disabled feature enforcement", () => {
    const access = resolveAppRouteAccess(definition, {
      featureFlags: {
        ...FEATURE_FLAGS,

        cadWorkspace: false,
      },

      enforceFeatureFlags: false,
    });

    expect(access.status).toBe("available");
  });

  it("does not enable disabled route definitions through feature flags", () => {
    const access = resolveAppRouteAccess(
      {
        ...definition,

        enabled: false,
      },
      {
        featureFlags: FEATURE_FLAGS,
      },
    );

    expect(access.status).not.toBe("available");
  });
});

/* =========================================================
 * 19. Available route collections
 * ======================================================= */

describe("AppRoutes — available routes", () => {
  function createAccessOptions(overrides = {}) {
    return {
      authentication: AUTHENTICATION.designer,

      authenticationEnabled: true,

      featureFlags: FEATURE_FLAGS,

      enforceRoles: true,

      enforceFeatureFlags: true,

      ...overrides,
    };
  }

  it("returns only accessible routes", () => {
    const routes = getAvailableAppRoutes(
      createRouteDefinitions(),
      createAccessOptions(),
    );

    const paths = routes.map((route) => route.path);

    expect(paths).toContain(PATHS.dashboard);

    expect(paths).not.toContain(PATHS.users);

    expect(paths).not.toContain(PATHS.disabled);
  });

  it("returns available route paths", () => {
    const paths = getAvailableAppRoutePaths(
      createRouteDefinitions(),
      createAccessOptions(),
    );

    expect(paths).toContain(PATHS.projects);

    expect(paths).not.toContain(PATHS.users);
  });

  it("excludes non-navigation pages from navigation paths", () => {
    const paths = getAvailableAppNavigationPaths(
      createRouteDefinitions(),
      createAccessOptions(),
    );

    expect(paths).not.toContain(PATHS.notFound);

    expect(paths).not.toContain(PATHS.standalone);

    expect(paths).not.toContain(PATHS.protected);
  });

  it("includes administration routes for administrators", () => {
    const paths = getAvailableAppNavigationPaths(
      createRouteDefinitions(),
      createAccessOptions({
        authentication: AUTHENTICATION.admin,
      }),
    );

    expect(paths).toContain(PATHS.users);
  });

  it("excludes disabled features from available navigation", () => {
    const paths = getAvailableAppNavigationPaths(
      createRouteDefinitions(),
      createAccessOptions({
        featureFlags: {
          ...FEATURE_FLAGS,

          cadWorkspace: false,
        },
      }),
    );

    expect(paths).not.toContain(PATHS.workspace);
  });
});

/* =========================================================
 * 20. Default route resolution
 * ======================================================= */

describe("AppRoutes — default route resolution", () => {
  it("resolves the dashboard as the default production route", () => {
    expect(resolveAppDefaultRoute()).toBe("/dashboard");
  });

  it("does not select an external default destination", () => {
    const configuration = createAppRoutesConfiguration({
      definitions: createRouteDefinitions(),

      defaultPath: "https://example.com",

      featureFlags: FEATURE_FLAGS,
    });

    expect(configuration.defaultPath).toBe("/dashboard");
  });

  it("falls back when the requested default route is unregistered", () => {
    const configuration = createAppRoutesConfiguration({
      definitions: createRouteDefinitions(),

      defaultPath: "/missing-default",

      featureFlags: FEATURE_FLAGS,
    });

    expect(configuration.defaultPath).toBe("/dashboard");
  });

  it("does not select an inaccessible default route", () => {
    const configuration = createAppRoutesConfiguration({
      definitions: createRouteDefinitions(),

      defaultPath: PATHS.users,

      authentication: AUTHENTICATION.designer,

      authenticationEnabled: true,

      enforceRoles: true,

      featureFlags: FEATURE_FLAGS,
    });

    expect(configuration.defaultPath).not.toBe(PATHS.users);
  });
});

/* =========================================================
 * 21. Redirect normalization
 * ======================================================= */

describe("AppRoutes — redirect normalization", () => {
  it("defines the production root redirect", () => {
    expect(APP_ROUTE_REDIRECTS).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          from: "/",
          to: "/dashboard",
          replace: true,
        }),
      ]),
    );
  });

  it("preserves registered internal redirect destinations", () => {
    const redirects = normalizeAppRouteRedirects(
      [
        {
          from: "/old-dashboard",

          to: "/dashboard",

          replace: true,
        },
      ],

      createRouteDefinitions(),
    );

    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          from: "/old-dashboard",

          to: "/dashboard",
        }),
      ]),
    );
  });

  it("rejects external redirect destinations", () => {
    const redirects = normalizeAppRouteRedirects(
      [
        {
          from: "/old-dashboard",

          to: "https://example.com",
        },
      ],

      createRouteDefinitions(),
    );

    expect(redirects).toHaveLength(0);
  });

  it("rejects self-referencing redirects", () => {
    const redirects = normalizeAppRouteRedirects(
      [
        {
          from: "/dashboard",

          to: "/dashboard",
        },
      ],

      createRouteDefinitions(),
    );

    expect(redirects).toHaveLength(0);
  });

  it("rejects unregistered redirect destinations", () => {
    const redirects = normalizeAppRouteRedirects(
      [
        {
          from: "/legacy",

          to: "/unknown",
        },
      ],

      createRouteDefinitions(),
    );

    expect(redirects).toHaveLength(0);
  });

  it("removes duplicate redirect sources", () => {
    const redirects = normalizeAppRouteRedirects(
      [
        {
          from: "/legacy",

          to: "/dashboard",
        },

        {
          from: "/legacy",

          to: "/404",
        },
      ],

      createRouteDefinitions(),
    );

    expect(redirects).toHaveLength(1);
  });
});

/* =========================================================
 * 22. Layout grouping
 * ======================================================= */

describe("AppRoutes — layout grouping", () => {
  it("groups registered route definitions by layout", () => {
    const groups = groupAppRoutesByLayout(createRouteDefinitions());

    expect(groups).toEqual(expect.any(Object));

    expect(groups.standard).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: PATHS.dashboard,
        }),
      ]),
    );

    expect(groups.workspace).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: PATHS.workspace,
        }),
      ]),
    );
  });

  it("groups standalone pages separately", () => {
    const groups = groupAppRoutesByLayout(createRouteDefinitions());

    expect(groups.none).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: PATHS.notFound,
        }),
      ]),
    );
  });

  it("does not group disabled routes as available pages", () => {
    const groups = groupAppRoutesByLayout(createRouteDefinitions());

    const paths = Object.values(groups)
      .filter(Array.isArray)
      .flat()
      .map((route) => route.path);

    expect(paths).not.toContain(PATHS.disabled);
  });
});

/* =========================================================
 * 23. Router configuration
 * ======================================================= */

describe("AppRoutes — router configuration", () => {
  it("creates a complete routing configuration", () => {
    const configuration = createAppRoutesConfiguration({
      definitions: createRouteDefinitions(),

      navigationGroups: createNavigationGroups(),

      featureFlags: FEATURE_FLAGS,

      authentication: AUTHENTICATION.designer,

      authenticationEnabled: true,

      enforceRoles: true,
    });

    expect(configuration).toEqual(
      expect.objectContaining({
        definitions: expect.any(Array),

        routes: expect.any(Array),

        registeredPaths: expect.any(Array),

        availableNavigationPaths: expect.any(Array),

        defaultPath: "/dashboard",

        notFoundPath: "/404",
      }),
    );
  });

  it("preserves the original route catalog", () => {
    const definitions = createRouteDefinitions();

    const originalPaths = definitions.map((route) => route.path);

    createAppRoutesConfiguration({
      definitions,

      featureFlags: FEATURE_FLAGS,
    });

    expect(definitions.map((route) => route.path)).toEqual(originalPaths);
  });

  it("preserves the production route catalog", () => {
    expect(APP_ROUTE_DEFINITIONS).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: "/dashboard",
        }),

        expect.objectContaining({
          path: "/404",
        }),
      ]),
    );
  });

  it("keeps inaccessible routes out of navigation paths", () => {
    const configuration = createAppRoutesConfiguration({
      definitions: createRouteDefinitions(),

      authentication: AUTHENTICATION.designer,

      authenticationEnabled: true,

      enforceRoles: true,

      featureFlags: FEATURE_FLAGS,
    });

    expect(configuration.availableNavigationPaths).not.toContain(PATHS.users);
  });
});

/* =========================================================
 * 24. Application rendering
 * ======================================================= */

describe("AppRoutes — application rendering", () => {
  it("renders the dashboard route", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");
  });

  it("renders a single application layout", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");

    expect(screen.getAllByTestId(APP_LAYOUT_TEST_IDS.root)).toHaveLength(1);
  });

  it("renders a single Header", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");

    expect(screen.getAllByTestId(HEADER_TEST_IDS.root)).toHaveLength(1);
  });

  it("renders the production dashboard without fixture route definitions", async () => {
    renderRoutes({
      definitions: APP_ROUTE_DEFINITIONS,

      authenticationEnabled: false,

      navigationGroups: undefined,
    });

    await waitFor(() => {
      expect(getApplicationLayout()).toBeInTheDocument();
    });

    expectCurrentPath("/dashboard");
  });

  it("renders inside an existing router without creating a nested BrowserRouter", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 25. Root route and redirects
 * ======================================================= */

describe("AppRoutes — root and redirects", () => {
  it("redirects the root to the dashboard", async () => {
    renderRoutes(
      {},
      {
        initialPath: "/",
      },
    );

    await expectPage("Test Dashboard");

    expectCurrentPath("/dashboard");
  });

  it("uses an available configured default route", async () => {
    renderRoutes(
      {
        defaultPath: PATHS.projects,
      },
      {
        initialPath: "/",
      },
    );

    await expectPage("Test Projects");

    expectCurrentPath(PATHS.projects);
  });

  it("redirects a legacy internal route", async () => {
    renderRoutes(
      {
        redirects: [
          {
            from: "/",

            to: "/dashboard",

            replace: true,
          },

          {
            from: "/legacy-projects",

            to: "/projects",

            replace: true,
          },
        ],
      },
      {
        initialPath: "/legacy-projects",
      },
    );

    await expectPage("Test Projects");

    expectCurrentPath(PATHS.projects);
  });

  it("replaces the root history entry", async () => {
    const { user } = renderRoutes(
      {},
      {
        initialEntries: ["/settings", "/"],

        initialIndex: 1,
      },
    );

    await expectPage("Test Dashboard");

    await user.click(
      screen.getByRole("button", {
        name: "Test Go Back",
      }),
    );

    await expectPage("Test Settings");

    expectCurrentPath(PATHS.settings);
  });

  it("does not redirect the root to an inaccessible role-based route", async () => {
    renderRoutes(
      {
        defaultPath: PATHS.users,

        authentication: AUTHENTICATION.designer,
      },
      {
        initialPath: "/",
      },
    );

    await expectPage("Test Dashboard");

    expectCurrentPath(PATHS.dashboard);
  });
});

/* =========================================================
 * 26. Not-found handling
 * ======================================================= */

describe("AppRoutes — not-found handling", () => {
  it("renders the explicit 404 route", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.notFound,
      },
    );

    await expectPage("Test Page Not Found");
  });

  it("renders a not-found page for unknown routes", async () => {
    renderRoutes(
      {},
      {
        initialPath: "/unknown-route",
      },
    );

    await expectPage("Page not found");
  });

  it("preserves the unknown URL for wildcard handling", async () => {
    renderRoutes(
      {},
      {
        initialPath: "/unknown-route",
      },
    );

    await expectPage("Page not found");

    expectCurrentPath("/unknown-route");
  });

  it("does not render an unregistered nested route", async () => {
    renderRoutes(
      {},
      {
        initialPath: "/workspace/unregistered-tool",
      },
    );

    await expectPage("Page not found");
  });

  it("renders the not-found page without the standard layout", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.notFound,
      },
    );

    await expectPage("Test Page Not Found");

    expect(
      screen.queryByTestId(APP_LAYOUT_TEST_IDS.root),
    ).not.toBeInTheDocument();
  });

  it("does not render disabled route content", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.disabled,
      },
    );

    await expectPage("Page not found");

    expect(
      screen.queryByRole("heading", {
        name: "Test Disabled Page",
      }),
    ).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 27. Standard layout integration
 * ======================================================= */

describe("AppRoutes — standard layout", () => {
  it("renders the standard application shell", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");

    expect(getApplicationLayout()).toBeInTheDocument();

    expect(screen.getByTestId(HEADER_TEST_IDS.root)).toBeInTheDocument();

    expect(getDesktopSidebar()).toBeInTheDocument();
  });

  it("renders route content inside the layout content container", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");

    const content = screen.getByTestId(APP_LAYOUT_TEST_IDS.content);

    expect(
      within(content).getByRole("heading", {
        name: "Test Dashboard",
      }),
    ).toBeInTheDocument();
  });

  it("preserves the standard shell during standard route navigation", async () => {
    const { user } = renderRoutes();

    await expectPage("Test Dashboard");

    const layout = getApplicationLayout();

    await user.click(getNavigationLink(/^Projects$/i));

    await expectPage("Test Projects");

    expect(getApplicationLayout()).toBe(layout);
  });
});

/* =========================================================
 * 28. Workspace layout integration
 * ======================================================= */

describe("AppRoutes — workspace layout", () => {
  it("renders the CAD workspace route", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.workspace,
      },
    );

    await expectPage("Test CAD Workspace");

    expect(getApplicationLayout()).toBeInTheDocument();
  });

  it("renders the workspace Footer", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.workspace,
      },
    );

    await expectPage("Test CAD Workspace");

    expect(screen.getByTestId(FOOTER_TEST_IDS.root)).toBeInTheDocument();
  });

  it("renders nested workspace routes", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.rings,
      },
    );

    await expectPage("Test Ring Designer");
  });

  it("navigates between workspace routes", async () => {
    const { user } = renderRoutes(
      {},
      {
        initialPath: PATHS.workspace,
      },
    );

    await expectPage("Test CAD Workspace");

    await user.click(getNavigationLink(/^Ring Designer$/i));

    await expectPage("Test Ring Designer");

    expectCurrentPath(PATHS.rings);
  });
});

/* =========================================================
 * 29. Full-width and standalone layouts
 * ======================================================= */

describe("AppRoutes — full-width and standalone layouts", () => {
  it("renders the full-width route", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.reports,
      },
    );

    await expectPage("Test Reports");

    expect(getApplicationLayout()).toBeInTheDocument();
  });

  it("does not render the desktop Sidebar in full-width mode", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.reports,
      },
    );

    await expectPage("Test Reports");

    expect(
      screen.queryByTestId(APP_LAYOUT_TEST_IDS.sidebar),
    ).not.toBeInTheDocument();
  });

  it("renders standalone pages without AppLayout", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.standalone,
      },
    );

    await expectPage("Test Standalone Page");

    expect(
      screen.queryByTestId(APP_LAYOUT_TEST_IDS.root),
    ).not.toBeInTheDocument();
  });

  it("does not render Header on standalone routes", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.standalone,
      },
    );

    await expectPage("Test Standalone Page");

    expect(screen.queryByTestId(HEADER_TEST_IDS.root)).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 30. Centralized navigation integration
 * ======================================================= */

describe("AppRoutes — centralized navigation", () => {
  it("renders registered available navigation links", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");

    expect(getNavigationLink(/^Projects$/i)).toHaveAttribute(
      "href",
      PATHS.projects,
    );
  });

  it("does not expose unregistered manufacturing routes", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");

    expectNoNavigationPath("/manufacturing");
  });

  it("does not expose restricted administration routes", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");

    expectNoNavigationPath(PATHS.users);
  });

  it("exposes administration routes for authorized users", async () => {
    renderRoutes({
      authentication: AUTHENTICATION.admin,
    });

    await expectPage("Test Dashboard");

    expect(getNavigationLink(/^User Management$/i)).toHaveAttribute(
      "href",
      PATHS.users,
    );
  });

  it("removes administration navigation when permissions change", async () => {
    const { rerenderRoutes } = renderRoutes({
      authentication: AUTHENTICATION.admin,
    });

    await expectPage("Test Dashboard");

    expect(getNavigationLink(/^User Management$/i)).toBeInTheDocument();

    rerenderRoutes({
      authentication: AUTHENTICATION.designer,
    });

    await waitFor(() => {
      expectNoNavigationPath(PATHS.users);
    });
  });

  it("does not expose disabled feature routes", async () => {
    renderRoutes({
      featureFlags: {
        ...FEATURE_FLAGS,

        gemstoneLibrary: false,
      },
    });

    await expectPage("Test Dashboard");

    expectNoNavigationPath(PATHS.gemstones);
  });

  it("does not expose standalone routes as navigation destinations", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");

    expectNoNavigationPath(PATHS.standalone);

    expectNoNavigationPath(PATHS.notFound);
  });
});

/* =========================================================
 * 31. ProtectedRoute integration
 * ======================================================= */

describe("AppRoutes — ProtectedRoute", () => {
  it("renders protected children for authenticated users", async () => {
    renderProtectedRoute();

    await expectPage("Test Protected Page");

    expect(screen.getByTestId(TEST_IDS.protectedContent)).toBeInTheDocument();
  });

  it("renders protected Outlet content", async () => {
    renderProtectedRoute(
      {},
      {
        useOutlet: true,
      },
    );

    await expectPage("Test Protected Page");
  });

  it("blocks unauthenticated children", async () => {
    renderProtectedRoute({
      authentication: AUTHENTICATION.unauthenticated,
    });

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.authenticationRequired),
    ).toBeInTheDocument();

    expectProtectedContentHidden();
  });

  it("blocks children while authentication is loading", async () => {
    renderProtectedRoute({
      authentication: AUTHENTICATION.loading,
    });

    expectProtectedContentHidden();

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.loader),
    ).toBeInTheDocument();
  });

  it("blocks children when authentication is unavailable", async () => {
    renderProtectedRoute({
      authentication: AUTHENTICATION.unavailable,

      authenticationEnabled: false,
    });

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.authenticationUnavailable),
    ).toBeInTheDocument();

    expectProtectedContentHidden();
  });

  it("blocks unauthorized role-based children", async () => {
    renderProtectedRoute({
      route: createRouteDefinition(
        "restricted",
        PATHS.restricted,
        RestrictedPage,
        {
          access: "role-based",

          allowedRoles: ["admin", "owner"],
        },
      ),

      authentication: AUTHENTICATION.designer,
    });

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.accessDenied),
    ).toBeInTheDocument();

    expectProtectedContentHidden();
  });
});

/* =========================================================
 * 32. Authentication route transitions
 * ======================================================= */

describe("AppRoutes — authentication transitions", () => {
  it("renders protected routes for authenticated users", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.protected,
      },
    );

    await expectPage("Test Protected Page");
  });

  it("blocks direct access to protected routes for unauthenticated users", async () => {
    renderRoutes(
      {
        authentication: AUTHENTICATION.unauthenticated,
      },
      {
        initialPath: PATHS.protected,
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.authenticationRequired),
    ).toBeInTheDocument();

    expectProtectedContentHidden();
  });

  it("does not mount protected content during authentication loading", async () => {
    const onMount = vi.fn();

    function MountTrackedPage() {
      useEffect(() => {
        onMount();
      }, []);

      return <ProtectedPage />;
    }

    const definitions = createRouteDefinitions().map((definition) =>
      definition.path === PATHS.protected
        ? {
            ...definition,

            component: MountTrackedPage,
          }
        : definition,
    );

    renderRoutes(
      {
        definitions,

        authentication: AUTHENTICATION.loading,
      },
      {
        initialPath: PATHS.protected,
      },
    );

    expectProtectedContentHidden();

    expect(onMount).not.toHaveBeenCalled();
  });

  it("renders protected content after authentication completes", async () => {
    const { rerenderRoutes } = renderRoutes(
      {
        authentication: AUTHENTICATION.loading,
      },
      {
        initialPath: PATHS.protected,
      },
    );

    expectProtectedContentHidden();

    rerenderRoutes({
      authentication: AUTHENTICATION.designer,
    });

    await expectPage("Test Protected Page");
  });

  it("removes protected content when authentication is revoked", async () => {
    const { rerenderRoutes } = renderRoutes(
      {},
      {
        initialPath: PATHS.protected,
      },
    );

    await expectPage("Test Protected Page");

    rerenderRoutes({
      authentication: AUTHENTICATION.unauthenticated,
    });

    await waitFor(() => {
      expectProtectedContentHidden();
    });

    expect(
      screen.getByTestId(APP_ROUTE_TEST_IDS.authenticationRequired),
    ).toBeInTheDocument();
  });

  it("keeps public routes available during authentication changes", async () => {
    const { rerenderRoutes } = renderRoutes();

    await expectPage("Test Dashboard");

    rerenderRoutes({
      authentication: AUTHENTICATION.unauthenticated,
    });

    await expectPage("Test Dashboard");
  });
});

/* =========================================================
 * 33. Role-based route integration
 * ======================================================= */

describe("AppRoutes — role-based route integration", () => {
  it("allows direct administration access for administrators", async () => {
    renderRoutes(
      {
        authentication: AUTHENTICATION.admin,
      },
      {
        initialPath: PATHS.users,
      },
    );

    await expectPage("Test User Management");
  });

  it("allows direct administration access for owners", async () => {
    renderRoutes(
      {
        authentication: AUTHENTICATION.owner,
      },
      {
        initialPath: PATHS.users,
      },
    );

    await expectPage("Test User Management");
  });

  it("blocks direct administration access for designers", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.users,
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.accessDenied),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Test User Management",
      }),
    ).not.toBeInTheDocument();
  });

  it("revokes administration content after role changes", async () => {
    const { rerenderRoutes } = renderRoutes(
      {
        authentication: AUTHENTICATION.admin,
      },
      {
        initialPath: PATHS.users,
      },
    );

    await expectPage("Test User Management");

    rerenderRoutes({
      authentication: AUTHENTICATION.designer,
    });

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.accessDenied),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Test User Management",
      }),
    ).not.toBeInTheDocument();
  });

  it("does not bypass explicit role-based access when global enforcement is disabled", async () => {
    renderRoutes(
      {
        enforceRoles: false,
      },
      {
        initialPath: PATHS.users,
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.accessDenied),
    ).toBeInTheDocument();
  });
});

/* =========================================================
 * 34. Feature flag route integration
 * ======================================================= */

describe("AppRoutes — feature flag integration", () => {
  it("renders enabled feature routes", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.gemstones,
      },
    );

    await expectPage("Test Gemstone Library");
  });

  it("blocks direct navigation to disabled features", async () => {
    renderRoutes(
      {
        featureFlags: {
          ...FEATURE_FLAGS,

          gemstoneLibrary: false,
        },
      },
      {
        initialPath: PATHS.gemstones,
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.featureDisabled),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Test Gemstone Library",
      }),
    ).not.toBeInTheDocument();
  });

  it("renders a feature route after it becomes enabled", async () => {
    const { rerenderRoutes } = renderRoutes(
      {
        featureFlags: {
          ...FEATURE_FLAGS,

          gemstoneLibrary: false,
        },
      },
      {
        initialPath: PATHS.gemstones,
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.featureDisabled),
    ).toBeInTheDocument();

    rerenderRoutes({
      featureFlags: FEATURE_FLAGS,
    });

    await expectPage("Test Gemstone Library");
  });

  it("removes route content when its feature is disabled", async () => {
    const { rerenderRoutes } = renderRoutes(
      {},
      {
        initialPath: PATHS.gemstones,
      },
    );

    await expectPage("Test Gemstone Library");

    rerenderRoutes({
      featureFlags: {
        ...FEATURE_FLAGS,

        gemstoneLibrary: false,
      },
    });

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.featureDisabled),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Test Gemstone Library",
      }),
    ).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 35. Lazy loading and Suspense
 * ======================================================= */

describe("AppRoutes — lazy loading and Suspense", () => {
  it("renders the route loader while a lazy page is pending", async () => {
    const deferred = createDeferredPromise();

    const LazyComponent = lazy(() => deferred.promise);

    const definitions = [
      ...createRouteDefinitions(),

      createRouteDefinition("lazy-page", PATHS.lazy, LazyComponent, {
        title: "Lazy Page",
      }),
    ];

    renderRoutes(
      {
        definitions,
      },
      {
        initialPath: PATHS.lazy,
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.loader),
    ).toBeInTheDocument();

    expect(screen.queryByTestId(TEST_IDS.lazyContent)).not.toBeInTheDocument();

    await act(async () => {
      deferred.resolve({
        default: LazyPageFixture,
      });
    });

    await expectPage("Test Lazy Page");

    expect(
      screen.queryByTestId(APP_ROUTE_TEST_IDS.loader),
    ).not.toBeInTheDocument();
  });

  it("renders resolved lazy page content", async () => {
    const LazyComponent = lazy(async () => ({
      default: LazyPageFixture,
    }));

    renderRoutes(
      {
        definitions: [
          ...createRouteDefinitions(),

          createRouteDefinition("lazy-page", PATHS.lazy, LazyComponent),
        ],
      },
      {
        initialPath: PATHS.lazy,
      },
    );

    await expectPage("Test Lazy Page");
  });

  it("does not load a protected lazy page before authorization", async () => {
    const loader = vi.fn(async () => ({
      default: LazyPageFixture,
    }));

    const LazyComponent = lazy(loader);

    renderRoutes(
      {
        authentication: AUTHENTICATION.unauthenticated,

        definitions: [
          ...createRouteDefinitions(),

          createRouteDefinition("protected-lazy", PATHS.lazy, LazyComponent, {
            access: "authenticated",

            load: loader,
          }),
        ],
      },
      {
        initialPath: PATHS.lazy,
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.authenticationRequired),
    ).toBeInTheDocument();

    expect(loader).not.toHaveBeenCalled();
  });

  it("does not replace the current page when an abandoned lazy route resolves", async () => {
    const deferred = createDeferredPromise();

    const LazyComponent = lazy(() => deferred.promise);

    const { user } = renderRoutes(
      {
        definitions: [
          ...createRouteDefinitions(),

          createRouteDefinition("lazy-page", PATHS.lazy, LazyComponent),
        ],
      },
      {
        initialPath: PATHS.lazy,
      },
    );

    await screen.findByTestId(APP_ROUTE_TEST_IDS.loader);

    await user.click(
      screen.getByRole("button", {
        name: "Test Navigate Projects",
      }),
    );

    await expectPage("Test Projects");

    await act(async () => {
      deferred.resolve({
        default: LazyPageFixture,
      });
    });

    expectCurrentPath(PATHS.projects);

    expect(screen.queryByTestId(TEST_IDS.lazyContent)).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 36. ErrorBoundary integration
 * ======================================================= */

describe("AppRoutes — error boundaries", () => {
  it("renders a route error fallback when a page throws", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    renderRoutes(
      {
        definitions: [
          ...createRouteDefinitions(),

          createRouteDefinition("error-page", PATHS.error, ThrowingPage),
        ],
      },
      {
        initialPath: PATHS.error,
      },
    );

    expect(await screen.findByRole("alert")).toBeInTheDocument();

    expect(consoleError).toHaveBeenCalled();
  });

  it("handles a rejected lazy page import", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const LazyComponent = lazy(async () => {
      throw new Error("Intentional lazy import failure");
    });

    renderRoutes(
      {
        definitions: [
          ...createRouteDefinitions(),

          createRouteDefinition("failed-lazy-page", PATHS.lazy, LazyComponent),
        ],
      },
      {
        initialPath: PATHS.lazy,
      },
    );

    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("recovers after navigating away from a failed route", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const { user } = renderRoutes(
      {
        definitions: [
          ...createRouteDefinitions(),

          createRouteDefinition("error-page", PATHS.error, ThrowingPage),
        ],
      },
      {
        initialPath: PATHS.error,
      },
    );

    await screen.findByRole("alert");

    await user.click(
      screen.getByRole("button", {
        name: "Test Navigate Projects",
      }),
    );

    await expectPage("Test Projects");

    expectCurrentPath(PATHS.projects);
  });
});

/* =========================================================
 * 37. Route preloading
 * ======================================================= */

describe("AppRoutes — route preloading", () => {
  it("preloads an accessible route module", async () => {
    const load = vi.fn(async () => ({
      default: ProjectsPage,
    }));

    const definition = createRouteDefinition(
      "projects",
      PATHS.projects,
      ProjectsPage,
      {
        load,
      },
    );

    await preloadAppRoute(definition.path, {
      definitions: [definition],
      featureFlags: FEATURE_FLAGS,
    });

    expect(load).toHaveBeenCalledTimes(1);
  });

  it("deduplicates concurrent preloading requests", async () => {
    const deferred = createDeferredPromise();

    const load = vi.fn(() => deferred.promise);

    const definition = createRouteDefinition(
      "projects",
      PATHS.projects,
      ProjectsPage,
      {
        load,
      },
    );

    const first = preloadAppRoute(definition.path, {
      definitions: [definition],
    });

    const second = preloadAppRoute(definition.path, {
      definitions: [definition],
    });

    deferred.resolve({
      default: ProjectsPage,
    });

    await Promise.all([first, second]);

    expect(load).toHaveBeenCalledTimes(1);
  });

  it("does not preload unauthorized protected routes", async () => {
    const load = vi.fn(async () => ({
      default: ProtectedPage,
    }));

    const definition = createRouteDefinition(
      "protected",
      PATHS.protected,
      ProtectedPage,
      {
        access: "authenticated",

        load,
      },
    );

    await preloadAppRoute(definition.path, {
      definitions: [definition],
      authentication: AUTHENTICATION.unauthenticated,

      authenticationEnabled: true,
    });

    expect(load).not.toHaveBeenCalled();
  });

  it("does not preload disabled features", async () => {
    const load = vi.fn(async () => ({
      default: WorkspacePage,
    }));

    const definition = createRouteDefinition(
      "workspace",
      PATHS.workspace,
      WorkspacePage,
      {
        feature: "cadWorkspace",

        load,
      },
    );

    await preloadAppRoute(definition.path, {
      definitions: [definition],
      featureFlags: {
        ...FEATURE_FLAGS,

        cadWorkspace: false,
      },

      enforceFeatureFlags: true,
    });

    expect(load).not.toHaveBeenCalled();
  });

  it("does not preload disabled route definitions", async () => {
    const load = vi.fn(async () => ({
      default: DisabledPage,
    }));

    const definition = createRouteDefinition(
      "disabled",
      PATHS.disabled,
      DisabledPage,
      {
        enabled: false,

        load,
      },
    );

    await preloadAppRoute(definition.path, {
      definitions: [definition],
    });

    expect(load).not.toHaveBeenCalled();
  });

  it("rechecks authorization before reusing a previously preloaded route", async () => {
    const load = vi.fn(async () => ({
      default: RestrictedPage,
    }));

    const definition = createRouteDefinition(
      "restricted",
      PATHS.restricted,
      RestrictedPage,
      {
        access: "role-based",

        allowedRoles: ["admin"],

        load,
      },
    );

    await preloadAppRoute(definition.path, {
      definitions: [definition],
      authentication: AUTHENTICATION.admin,

      authenticationEnabled: true,
    });

    expect(load).toHaveBeenCalledTimes(1);

    const access = resolveAppRouteAccess(definition, {
      authentication: AUTHENTICATION.designer,

      authenticationEnabled: true,
    });

    expect(access.status).toBe("access-denied");

    await preloadAppRoute(definition.path, {
      definitions: [definition],
      authentication: AUTHENTICATION.designer,

      authenticationEnabled: true,
    });

    expect(load).toHaveBeenCalledTimes(1);
  });
});

/* =========================================================
 * 38. Document title management
 * ======================================================= */

describe("AppRoutes — document titles", () => {
  it("resolves a route title", () => {
    const definition = createRouteDefinition(
      "projects",
      PATHS.projects,
      ProjectsPage,
      {
        title: "Projects",
      },
    );

    expect(
      resolveAppRouteTitle(definition.path, [definition]),
    ).toContain("Projects");
  });

  it("creates an application document title", () => {
    const title = createAppRouteDocumentTitle("Projects", "JewelCAD Studio");

    expect(title).toContain("Projects");

    expect(title).toContain("JewelCAD Studio");
  });

  it("updates the document title on initial navigation", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");

    await waitFor(() => {
      expect(document.title).toContain("Dashboard");
    });
  });

  it("updates the document title after route changes", async () => {
    const { user } = renderRoutes();

    await expectPage("Test Dashboard");

    await user.click(getNavigationLink(/^Projects$/i));

    await expectPage("Test Projects");

    await waitFor(() => {
      expect(document.title).toContain("Projects");
    });
  });

  it("preserves the existing document title when updates are disabled", async () => {
    document.title = "Existing Application Title";

    renderRoutes({
      updateDocumentTitle: false,
    });

    await expectPage("Test Dashboard");

    expect(document.title).toBe("Existing Application Title");
  });
});

/* =========================================================
 * 39. Scroll management
 * ======================================================= */

describe("AppRoutes — scroll management", () => {
  it("requests scroll reset during route navigation", async () => {
    const { user } = renderRoutes();

    await expectPage("Test Dashboard");

    window.scrollTo.mockClear();

    await user.click(getNavigationLink(/^Projects$/i));

    await expectPage("Test Projects");

    expect(window.scrollTo).toHaveBeenCalled();
  });

  it("does not reset scrolling when disabled", async () => {
    const { user } = renderRoutes({
      scrollToTop: false,
    });

    await expectPage("Test Dashboard");

    window.scrollTo.mockClear();

    await user.click(getNavigationLink(/^Projects$/i));

    await expectPage("Test Projects");

    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("does not require a scroll reset for search-only changes", async () => {
    const { user } = renderRoutes(
      {},
      {
        initialPath: "/projects#recent",
      },
    );

    await expectPage("Test Projects");

    window.scrollTo.mockClear();

    await user.click(
      screen.getByRole("button", {
        name: "Test Navigate With Query",
      }),
    );

    expect(screen.getByTestId(TEST_IDS.search)).toHaveTextContent(
      "?filter=active",
    );

    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 40. Router basename
 * ======================================================= */

describe("AppRoutes — router basename", () => {
  it("supports the default router basename", () => {
    const basename = resolveAppRouterBasename("/");

    expect(basename === "/" || basename === "").toBe(true);
  });

  it("supports an internal application basename", () => {
    expect(resolveAppRouterBasename("/jewelcad")).toBe("/jewelcad");
  });

  it("does not use an external URL as the router basename", () => {
    const basename = resolveAppRouterBasename("https://example.com");

    expect(basename).not.toBe("https://example.com");
  });

  it("renders under an existing router basename", async () => {
    renderRoutes(
      {},
      {
        basename: "/jewelcad",

        initialPath: "/jewelcad/dashboard",
      },
    );

    await expectPage("Test Dashboard");

    expectCurrentPath("/dashboard");
  });

  it("preserves the basename in navigation links", async () => {
    renderRoutes(
      {},
      {
        basename: "/jewelcad",

        initialPath: "/jewelcad/dashboard",
      },
    );

    await expectPage("Test Dashboard");

    expect(getNavigationLink(/^Projects$/i)).toHaveAttribute(
      "href",
      "/jewelcad/projects",
    );
  });

  it("creates a BrowserRouter when no router provider exists", async () => {
    window.history.replaceState({}, "", "/dashboard");

    renderRoutes(
      {},
      {
        withRouter: false,
      },
    );

    await expectPage("Test Dashboard");
  });
});

/* =========================================================
 * 41. Nested routes and location state
 * ======================================================= */

describe("AppRoutes — nested routes and location state", () => {
  it("renders registered nested routes directly", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.rings,
      },
    );

    await expectPage("Test Ring Designer");

    expectCurrentPath(PATHS.rings);
  });

  it("preserves query parameters", async () => {
    renderRoutes(
      {},
      {
        initialPath: "/projects?filter=active",
      },
    );

    await expectPage("Test Projects");

    expect(screen.getByTestId(TEST_IDS.search)).toHaveTextContent(
      "?filter=active",
    );
  });

  it("preserves hash fragments", async () => {
    renderRoutes(
      {},
      {
        initialPath: "/projects#recent",
      },
    );

    await expectPage("Test Projects");

    expect(screen.getByTestId(TEST_IDS.hash)).toHaveTextContent("#recent");
  });

  it("preserves both query parameters and hash fragments", async () => {
    const { user } = renderRoutes();

    await expectPage("Test Dashboard");

    await user.click(
      screen.getByRole("button", {
        name: "Test Navigate With Query",
      }),
    );

    await expectPage("Test Projects");

    expectCurrentPath(PATHS.projects);

    expect(screen.getByTestId(TEST_IDS.search)).toHaveTextContent(
      "?filter=active",
    );

    expect(screen.getByTestId(TEST_IDS.hash)).toHaveTextContent("#recent");
  });
});

/* =========================================================
 * 42. Navigation history
 * ======================================================= */

describe("AppRoutes — navigation history", () => {
  it("supports backward navigation", async () => {
    const { user } = renderRoutes();

    await expectPage("Test Dashboard");

    await user.click(getNavigationLink(/^Projects$/i));

    await expectPage("Test Projects");

    await user.click(
      screen.getByRole("button", {
        name: "Test Go Back",
      }),
    );

    await expectPage("Test Dashboard");
  });

  it("supports forward navigation", async () => {
    const { user } = renderRoutes();

    await expectPage("Test Dashboard");

    await user.click(getNavigationLink(/^Projects$/i));

    await expectPage("Test Projects");

    await user.click(
      screen.getByRole("button", {
        name: "Test Go Back",
      }),
    );

    await expectPage("Test Dashboard");

    await user.click(
      screen.getByRole("button", {
        name: "Test Go Forward",
      }),
    );

    await expectPage("Test Projects");
  });

  it("supports replacement navigation", async () => {
    const { user } = renderRoutes(
      {},
      {
        initialEntries: ["/dashboard", "/projects"],

        initialIndex: 1,
      },
    );

    await expectPage("Test Projects");

    await user.click(
      screen.getByRole("button", {
        name: "Test Replace Settings",
      }),
    );

    await expectPage("Test Settings");

    await user.click(
      screen.getByRole("button", {
        name: "Test Go Back",
      }),
    );

    await expectPage("Test Dashboard");
  });
});

/* =========================================================
 * 43. Duplicate navigation prevention
 * ======================================================= */

describe("AppRoutes — duplicate navigation prevention", () => {
  it("creates only one history entry per sidebar navigation", async () => {
    const { user } = renderRoutes();

    await expectPage("Test Dashboard");

    await user.click(getNavigationLink(/^Projects$/i));

    await expectPage("Test Projects");

    await user.click(
      screen.getByRole("button", {
        name: "Test Go Back",
      }),
    );

    await expectPage("Test Dashboard");

    expectCurrentPath(PATHS.dashboard);
  });

  it("does not change the location key during ordinary rerenders", async () => {
    const { rerenderRoutes } = renderRoutes();

    await expectPage("Test Dashboard");

    const originalKey = getLocationKey();

    rerenderRoutes({
      featureFlags: {
        ...FEATURE_FLAGS,
      },
    });

    expect(getLocationKey()).toBe(originalKey);
  });

  it("does not create navigation entries during responsive changes", async () => {
    renderRoutes();

    await expectPage("Test Dashboard");

    const originalKey = getLocationKey();

    setViewportWidth(390);

    setViewportWidth(1440);

    expect(getLocationKey()).toBe(originalKey);
  });

  it("does not create additional history entries when permissions change on public routes", async () => {
    const { rerenderRoutes } = renderRoutes();

    await expectPage("Test Dashboard");

    const originalKey = getLocationKey();

    rerenderRoutes({
      authentication: AUTHENTICATION.admin,
    });

    expect(getLocationKey()).toBe(originalKey);
  });
});

/* =========================================================
 * 44. Responsive routing integration
 * ======================================================= */

describe("AppRoutes — responsive integration", () => {
  it.each([320, 390, 600, 768, 900, 1280, 1920])(
    "renders route content at %ipx",
    async (width) => {
      renderRoutes(
        {},
        {
          width,
        },
      );

      await expectPage("Test Dashboard");

      expectCurrentPath(PATHS.dashboard);
    },
  );

  it("preserves route content during viewport resizing", async () => {
    renderRoutes(
      {},
      {
        initialPath: PATHS.workspace,
      },
    );

    await expectPage("Test CAD Workspace");

    setViewportWidth(390);

    await expectPage("Test CAD Workspace");

    setViewportWidth(1440);

    await expectPage("Test CAD Workspace");

    expectCurrentPath(PATHS.workspace);
  });

  it("supports routing under an RTL theme", async () => {
    const { user } = renderRoutes(
      {},
      {
        direction: "rtl",
      },
    );

    await expectPage("Test Dashboard");

    await user.click(getNavigationLink(/^Projects$/i));

    await expectPage("Test Projects");
  });
});

/* =========================================================
 * 45. Invalid route configuration
 * ======================================================= */

describe("AppRoutes — invalid configuration", () => {
  it.each([null, false, 123, "", {}])(
    "handles malformed route catalogs %s",
    (definitions) => {
      expect(() => {
        normalizeAppRouteDefinitions(definitions);
      }).not.toThrow();
    },
  );

  it("filters invalid route definitions", () => {
    const definitions = normalizeAppRouteDefinitions([
      null,

      false,

      {},

      createRouteDefinition("dashboard", "/dashboard", DashboardPage),
    ]);

    expect(definitions).toHaveLength(1);

    expect(definitions[0].path).toBe("/dashboard");
  });

  it("validates the production route configuration", () => {
    const result = validateAppRoutesConfiguration({
      definitions: APP_ROUTE_DEFINITIONS,

      redirects: APP_ROUTE_REDIRECTS,
    });

    expect(result).toEqual(expect.any(Object));

    expect(result.valid).toBe(true);
  });

  it("detects duplicate route identifiers", () => {
    const result = validateAppRoutesConfiguration({
      definitions: [
        ...createRouteDefinitions(),

        createRouteDefinition(
          "dashboard",
          "/duplicate-dashboard",
          DashboardPage,
        ),
      ],
    });

    expect(result.valid).toBe(false);
  });

  it("detects duplicate route paths", () => {
    const result = validateAppRoutesConfiguration({
      definitions: [
        ...createRouteDefinitions(),

        createRouteDefinition(
          "duplicate-projects",
          PATHS.projects,
          ProjectsPage,
        ),
      ],
    });

    expect(result.valid).toBe(false);
  });

  it("detects missing dashboard definitions", () => {
    const result = validateAppRoutesConfiguration({
      definitions: createRouteDefinitions().filter(
        (definition) => definition.path !== PATHS.dashboard,
      ),
    });

    expect(result.valid).toBe(false);
  });

  it("detects missing 404 definitions", () => {
    const result = validateAppRoutesConfiguration({
      definitions: createRouteDefinitions().filter(
        (definition) => definition.path !== PATHS.notFound,
      ),
    });

    expect(result.valid).toBe(false);
  });

  it("detects a protected 404 route", () => {
    const result = validateAppRoutesConfiguration({
      definitions: createRouteDefinitions().map((definition) =>
        definition.path === PATHS.notFound
          ? {
              ...definition,

              access: "authenticated",
            }
          : definition,
      ),
    });

    expect(result.valid).toBe(false);
  });

  it("detects role-based routes without allowed roles", () => {
    const result = validateAppRoutesConfiguration({
      definitions: createRouteDefinitions().map((definition) =>
        definition.path === PATHS.users
          ? {
              ...definition,

              allowedRoles: [],
            }
          : definition,
      ),
    });

    expect(result.valid).toBe(false);
  });
});

/* =========================================================
 * 46. Security regression
 *
 * Frontend route guards do not replace backend
 * authentication, authorization or resource validation.
 * ======================================================= */

describe("AppRoutes — security regression", () => {
  const unsafePaths = [
    "https://example.com",

    "http://example.com",

    "//example.com",

    "java" + "script:alert(1)",

    "data:text/html,test",

    "/workspace/../settings",

    "/workspace/./settings",

    "/%2e%2e/settings",

    "/%2F%2Fexample.com",

    "/dashboard\\settings",

    "/dashboard//settings",

    "/dashboard settings",

    "/dashboard\nsettings",

    "/dashboard?redirect=external",

    "/dashboard#external",
  ];

  it.each(unsafePaths)("rejects unsafe route definition %s", (path) => {
    expect(normalizeNavigationPath(path)).toBeNull();

    expect(
      normalizeAppRouteDefinition(
        createRouteDefinition("unsafe", path, DashboardPage),
      ),
    ).toBeNull();
  });

  it("rejects external redirect configuration", () => {
    const redirects = normalizeAppRouteRedirects(
      [
        {
          from: "/redirect",

          to: "//example.com",
        },
      ],

      ["/dashboard", "/404"],
    );

    expect(redirects).toHaveLength(0);
  });

  it("does not authorize users using unverified role metadata", async () => {
    renderRoutes(
      {
        authentication: {
          available: true,

          verified: false,

          status: "authenticated",

          user: USERS.admin,

          roles: ["admin"],
        },
      },
      {
        initialPath: PATHS.users,
      },
    );

    expect(
      screen.queryByRole("heading", {
        name: "Test User Management",
      }),
    ).not.toBeInTheDocument();

    expectNoNavigationPath(PATHS.users);
  });

  it("does not allow a query parameter to grant administrator access", async () => {
    renderRoutes(
      {},
      {
        initialPath: "/users?role=admin&verified=true",
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.accessDenied),
    ).toBeInTheDocument();
  });

  it("does not allow a hash fragment to grant administrator access", async () => {
    renderRoutes(
      {},
      {
        initialPath: "/users#admin",
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.accessDenied),
    ).toBeInTheDocument();
  });

  it("does not trust localStorage as route authorization", async () => {
    window.localStorage.setItem("role", "admin");

    window.localStorage.setItem("authenticated", "true");

    renderRoutes(
      {
        authentication: AUTHENTICATION.unauthenticated,
      },
      {
        initialPath: PATHS.users,
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.authenticationRequired),
    ).toBeInTheDocument();
  });

  it("does not allow navigation metadata to register missing routes", async () => {
    renderRoutes({
      navigationGroups: [
        {
          id: "forged-group",

          label: "Forged Group",

          items: [
            {
              id: "forged-route",

              label: "Forged Route",

              path: "/unregistered",

              registered: true,

              available: true,
            },
          ],
        },
      ],
    });

    await expectPage("Test Dashboard");

    expectNoNavigationPath("/unregistered");
  });

  it("does not allow navigation metadata to bypass route permissions", async () => {
    renderRoutes({
      navigationGroups: [
        {
          id: "forged-group",

          label: "Forged Group",

          items: [
            {
              id: "users",

              label: "User Management",

              path: PATHS.users,

              registered: true,

              available: true,

              allowedRoles: [],
            },
          ],
        },
      ],
    });

    await expectPage("Test Dashboard");

    expectNoNavigationPath(PATHS.users);
  });

  it("does not mount protected content before access checks complete", async () => {
    const onMount = vi.fn();

    function RestrictedMountProbe() {
      useEffect(() => {
        onMount();
      }, []);

      return <RestrictedPage />;
    }

    const definitions = createRouteDefinitions().map((definition) =>
      definition.path === PATHS.restricted
        ? {
            ...definition,

            component: RestrictedMountProbe,
          }
        : definition,
    );

    renderRoutes(
      {
        definitions,

        authentication: AUTHENTICATION.designer,
      },
      {
        initialPath: PATHS.restricted,
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.accessDenied),
    ).toBeInTheDocument();

    expect(onMount).not.toHaveBeenCalled();
  });

  it("renders HTML-like document titles without creating executable elements", async () => {
    const title = "<script>unsafe-title</script>";

    const definitions = createRouteDefinitions().map((definition) =>
      definition.path === PATHS.dashboard
        ? {
            ...definition,
            title,
          }
        : definition,
    );

    renderRoutes({
      definitions,
    });

    await expectPage("Test Dashboard");

    expect(document.querySelector("script")).toBeNull();
  });
});

/* =========================================================
 * 47. Lifecycle cleanup
 * ======================================================= */

describe("AppRoutes — lifecycle cleanup", () => {
  it("removes responsive media subscriptions after unmounting", async () => {
    const initialListeners = getMediaListenerCount();

    const { unmount } = renderRoutes();

    await expectPage("Test Dashboard");

    unmount();

    expect(getMediaListenerCount()).toBe(initialListeners);
  });

  it("does not accumulate subscriptions after repeated mounting", async () => {
    const initialListeners = getMediaListenerCount();

    for (let index = 0; index < 3; index += 1) {
      const { unmount } = renderRoutes();

      await expectPage("Test Dashboard");

      unmount();
    }

    expect(getMediaListenerCount()).toBe(initialListeners);
  });

  it("unmounts the previous route component after navigation", async () => {
    const onUnmount = vi.fn();

    function TrackedDashboard() {
      useEffect(
        () => () => {
          onUnmount();
        },
        [],
      );

      return <DashboardPage />;
    }

    const definitions = createRouteDefinitions().map((definition) =>
      definition.path === PATHS.dashboard
        ? {
            ...definition,

            component: TrackedDashboard,
          }
        : definition,
    );

    const { user } = renderRoutes({
      definitions,
    });

    await expectPage("Test Dashboard");

    await user.click(getNavigationLink(/^Projects$/i));

    await expectPage("Test Projects");

    expect(onUnmount).toHaveBeenCalledTimes(1);
  });

  it("does not mount lazy route content after the router unmounts", async () => {
    const deferred = createDeferredPromise();

    const onMount = vi.fn();

    function TrackedLazyPage() {
      useEffect(() => {
        onMount();
      }, []);

      return <LazyPageFixture />;
    }

    const LazyComponent = lazy(() => deferred.promise);

    const { unmount } = renderRoutes(
      {
        definitions: [
          ...createRouteDefinitions(),

          createRouteDefinition("lazy-page", PATHS.lazy, LazyComponent),
        ],
      },
      {
        initialPath: PATHS.lazy,
      },
    );

    await screen.findByTestId(APP_ROUTE_TEST_IDS.loader);

    unmount();

    await act(async () => {
      deferred.resolve({
        default: TrackedLazyPage,
      });
    });

    expect(onMount).not.toHaveBeenCalled();
  });

  it("removes the application shell after unmounting", async () => {
    const { unmount } = renderRoutes();

    await expectPage("Test Dashboard");

    unmount();

    expect(
      screen.queryByTestId(APP_LAYOUT_TEST_IDS.root),
    ).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 48. React StrictMode
 * ======================================================= */

describe("AppRoutes — React StrictMode", () => {
  it("renders a single dashboard page", async () => {
    renderRoutes(
      {},
      {
        strict: true,
      },
    );

    await expectPage("Test Dashboard");

    expect(
      screen.getAllByRole("heading", {
        name: "Test Dashboard",
      }),
    ).toHaveLength(1);
  });

  it("renders a single application shell", async () => {
    renderRoutes(
      {},
      {
        strict: true,
      },
    );

    await expectPage("Test Dashboard");

    expect(screen.getAllByTestId(APP_LAYOUT_TEST_IDS.root)).toHaveLength(1);
  });

  it("redirects the root correctly", async () => {
    renderRoutes(
      {},
      {
        initialPath: "/",

        strict: true,
      },
    );

    await expectPage("Test Dashboard");

    expectCurrentPath(PATHS.dashboard);
  });

  it("does not create duplicate history entries during user navigation", async () => {
    const { user } = renderRoutes(
      {},
      {
        strict: true,
      },
    );

    await expectPage("Test Dashboard");

    await user.click(getNavigationLink(/^Projects$/i));

    await expectPage("Test Projects");

    await user.click(
      screen.getByRole("button", {
        name: "Test Go Back",
      }),
    );

    await expectPage("Test Dashboard");
  });

  it("preserves role restrictions", async () => {
    renderRoutes(
      {},
      {
        strict: true,

        initialPath: PATHS.users,
      },
    );

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.accessDenied),
    ).toBeInTheDocument();
  });

  it("does not duplicate lazy module loading", async () => {
    const loader = vi.fn(async () => ({
      default: LazyPageFixture,
    }));

    const LazyComponent = lazy(loader);

    renderRoutes(
      {
        definitions: [
          ...createRouteDefinitions(),

          createRouteDefinition("lazy-page", PATHS.lazy, LazyComponent),
        ],
      },
      {
        strict: true,

        initialPath: PATHS.lazy,
      },
    );

    await expectPage("Test Lazy Page");

    expect(loader).toHaveBeenCalledTimes(1);
  });

  it("cleans up media subscriptions after StrictMode unmounting", async () => {
    const initialListeners = getMediaListenerCount();

    const { unmount } = renderRoutes(
      {},
      {
        strict: true,
      },
    );

    await expectPage("Test Dashboard");

    unmount();

    expect(getMediaListenerCount()).toBe(initialListeners);
  });
});

/* =========================================================
 * 49. Final routing regression
 * ======================================================= */

describe("AppRoutes — final integration regression", () => {
  it("navigates across all supported application layouts", async () => {
    const { user } = renderRoutes();

    await expectPage("Test Dashboard");

    await user.click(getNavigationLink(/^Projects$/i));

    await expectPage("Test Projects");

    await user.click(getNavigationLink(/^CAD Workspace$/i));

    await expectPage("Test CAD Workspace");

    await user.click(getNavigationLink(/^Ring Designer$/i));

    await expectPage("Test Ring Designer");

    await user.click(getNavigationLink(/^Reports$/i));

    await expectPage("Test Reports");

    expect(
      screen.queryByTestId(APP_LAYOUT_TEST_IDS.sidebar),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Test Navigate Projects",
      }),
    );

    await expectPage("Test Projects");

    expect(getDesktopSidebar()).toBeInTheDocument();
  });

  it("preserves route permissions across navigation and viewport changes", async () => {
    const {
      user,

      rerenderRoutes,
    } = renderRoutes({
      authentication: AUTHENTICATION.admin,
    });

    await expectPage("Test Dashboard");

    await user.click(getNavigationLink(/^User Management$/i));

    await expectPage("Test User Management");

    setViewportWidth(390);

    rerenderRoutes({
      authentication: AUTHENTICATION.designer,
    });

    expect(
      await screen.findByTestId(APP_ROUTE_TEST_IDS.accessDenied),
    ).toBeInTheDocument();

    setViewportWidth(1440);

    expectNoNavigationPath(PATHS.users);
  });

  it("recovers from unknown routes through valid navigation", async () => {
    const { user } = renderRoutes();

    await expectPage("Test Dashboard");

    await user.click(
      screen.getByRole("button", {
        name: "Test Navigate Unknown",
      }),
    );

    await expectPage("Page not found");

    await user.click(
      screen.getByRole("button", {
        name: "Test Navigate Projects",
      }),
    );

    await expectPage("Test Projects");
  });

  it("preserves the production route registration boundary", () => {
    expect(APP_REGISTERED_ROUTE_PATHS).toEqual(
      expect.arrayContaining(["/dashboard", "/404"]),
    );

    expect(APP_REGISTERED_NAVIGATION_PATHS).not.toContain("/404");

    expect(APP_REGISTERED_ROUTE_PATHS).not.toContain("/users");

    expect(APP_REGISTERED_ROUTE_PATHS).toContain("/workspace");
    expect(APP_REGISTERED_ROUTE_PATHS).toContain("/templates");
    expect(APP_REGISTERED_ROUTE_PATHS).toContain("/exchange");
  });
});

/* =========================================================
 * 50. Pending browser verification
 *
 * These are explicit pending tests, not completed checks.
 * Implement browser-level verification separately.
 * ======================================================= */

describe("AppRoutes — browser verification backlog", () => {
  it.todo(
    "verifies direct URL loading on a production server with SPA fallback",
  );

  it.todo("verifies browser refresh on registered nested routes");

  it.todo("verifies deployment under a non-root application basename");

  it.todo("verifies production lazy-loaded JavaScript chunks");

  it.todo("verifies recovery from a failed production chunk request");

  it.todo("verifies browser-native back and forward history");

  it.todo("verifies real-browser scroll restoration");

  it.todo("verifies keyboard focus management after route transitions");

  it.todo("verifies screen-reader route-change announcements");

  it.todo(
    "verifies server-side authentication and authorization after backend integration",
  );
});

/* =========================================================
 * End of AppRoutes.test.jsx
 * ======================================================= */

/**
 * JewelCAD Studio
 * Phase 2 — Application Layout Integration Testing
 *
 * File: web/src/layouts/AppLayout.test.jsx
 *
 * Testing stack:
 * - Vitest
 * - React Testing Library
 * - React Router
 * - Material UI
 * - Centralized JewelCAD Theme
 *
 * Production components are not mocked.
 * Existing source files and business logic remain unchanged.
 *
 * Verification limitation:
 * Tests are based on the previously delivered AppLayout v3 API.
 * Actual local source files and runtime results are unavailable.
 */

import { StrictMode, useState } from "react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import "@testing-library/jest-dom/vitest";

import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useTheme } from "@mui/material/styles";

import { Provider as ReduxProvider } from "react-redux";

import AppLayout, {
  APP_LAYOUT_VERSION,
  APP_LAYOUT_VARIANTS,
  APP_LAYOUT_DEFAULTS,
  APP_LAYOUT_TEST_IDS,
  APP_LAYOUT_STORAGE_KEYS,
  StandardAppLayout,
  WorkspaceAppLayout,
  FullWidthAppLayout,
  useAppLayout,
  useOptionalAppLayout,
  normalizeLayoutVariant,
  normalizeLayoutThemeMode,
  createAppLayoutNavigation,
  resolveLayoutDimensions,
  readLayoutSidebarPreference,
  writeLayoutSidebarPreference,
  clearLayoutSidebarPreference,
} from "./AppLayout.jsx";

import {
  JewelCadThemeProvider,
  useThemeContext,
} from "../contexts/ThemeContext.jsx";

import {
  APP_NAVIGATION_GROUPS,
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
} from "../config/navigationConfig.js";

import { HEADER_TEST_IDS } from "../components/layout/Header.jsx";

import { SIDEBAR_TEST_IDS } from "../components/layout/Sidebar.jsx";

import { MOBILE_DRAWER_TEST_IDS } from "../components/layout/MobileDrawer.jsx";

import { FOOTER_TEST_IDS } from "../components/layout/Footer.jsx";

import { createTestStore } from "../store/index.js";

/* =========================================================
 * 1. Test constants
 * ======================================================= */

const REGISTERED_PATHS = Object.freeze([
  "/dashboard",
  "/projects",
  "/workspace",
  "/workspace/rings",
  "/gemstones",
  "/settings",
  "/users",
  "/administration",
  "/help",
]);

const FEATURE_FLAGS = Object.freeze({
  projectManagement: true,

  cadWorkspace: true,

  ringDesigner: true,

  gemstoneLibrary: true,

  authentication: true,

  manufacturingValidation: false,
});

const DESIGNER_ROLES = Object.freeze(["designer"]);

const ADMIN_ROLES = Object.freeze(["admin"]);

const OWNER_ROLES = Object.freeze(["owner"]);

const TEST_USER = Object.freeze({
  id: "designer-001",

  name: "Sunny Gogawale",

  email: "designer@example.com",

  role: "designer",

  roles: DESIGNER_ROLES,
});

const NAVIGATION_GROUPS = Object.freeze([
  Object.freeze({
    id: "overview",

    label: "Overview",

    items: Object.freeze([
      Object.freeze({
        id: "dashboard",

        label: "Dashboard",

        path: "/dashboard",

        iconKey: "dashboard",

        exact: true,
      }),

      Object.freeze({
        id: "projects",

        label: "Projects",

        path: "/projects",

        iconKey: "projects",

        feature: "projectManagement",

        keywords: ["design projects", "saved jewellery"],
      }),
    ]),
  }),

  Object.freeze({
    id: "design",

    label: "Design Studio",

    items: Object.freeze([
      Object.freeze({
        id: "workspace",

        label: "CAD Workspace",

        path: "/workspace",

        iconKey: "workspace",

        feature: "cadWorkspace",

        exact: false,
      }),

      Object.freeze({
        id: "ring-designer",

        label: "Ring Designer",

        path: "/workspace/rings",

        iconKey: "ring",

        feature: "ringDesigner",

        exact: true,
      }),

      Object.freeze({
        id: "gemstones",

        label: "Gemstone Library",

        path: "/gemstones",

        iconKey: "gemstone",

        feature: "gemstoneLibrary",
      }),

      Object.freeze({
        id: "manufacturing",

        label: "Manufacturing",

        path: "/manufacturing",

        iconKey: "manufacturing",

        feature: "manufacturingValidation",
      }),

      Object.freeze({
        id: "hidden-module",

        label: "Hidden Module",

        path: "/hidden-module",

        hidden: true,
      }),

      Object.freeze({
        id: "disabled-module",

        label: "Disabled Module",

        path: "/disabled-module",

        disabled: true,
      }),
    ]),
  }),

  Object.freeze({
    id: "application",

    label: "Application",

    items: Object.freeze([
      Object.freeze({
        id: "settings",

        label: "Settings",

        path: "/settings",

        iconKey: "settings",
      }),

      Object.freeze({
        id: "users",

        label: "User Management",

        path: "/users",

        iconKey: "users",

        allowedRoles: ["owner", "admin"],
      }),

      Object.freeze({
        id: "help",

        label: "Help",

        path: "/help",

        iconKey: "help",
      }),
    ]),
  }),

  Object.freeze({
    id: "administration",

    label: "Administration",

    allowedRoles: ["owner", "admin"],

    items: Object.freeze([
      Object.freeze({
        id: "administration-console",

        label: "Administration Console",

        path: "/administration",

        iconKey: "settings",
      }),
    ]),
  }),
]);

const FOOTER_LINKS = Object.freeze([
  Object.freeze({
    id: "footer-help",

    label: "Help Center",

    path: "/help",
  }),

  Object.freeze({
    id: "footer-settings",

    label: "Application Settings",

    path: "/settings",
  }),
]);

const NOTIFICATIONS = Object.freeze([
  Object.freeze({
    id: "notification-001",

    title: "Project saved",

    message: "Your jewellery project was saved.",

    type: "success",

    read: false,
  }),

  Object.freeze({
    id: "notification-002",

    title: "CAD workspace",

    message: "Workspace preferences updated.",

    type: "info",

    read: true,
  }),
]);

const TEST_IDS = Object.freeze({
  location: "layout-test-location",

  locationKey: "layout-test-location-key",

  content: "layout-test-content",

  context: "layout-test-context",

  contextNavigate: "layout-test-context-navigate",

  externalNavigate: "layout-test-external-navigate",

  themeMode: "layout-test-theme-mode",

  resolvedTheme: "layout-test-resolved-theme",

  themeDirection: "layout-test-theme-direction",

  themeIntegration: "layout-test-theme-integration",

  controlledSidebar: "layout-test-controlled-sidebar",

  controlledDrawer: "layout-test-controlled-drawer",

  optionalContext: "layout-test-optional-context",
});

const SIDEBAR_STORAGE_KEY = APP_LAYOUT_STORAGE_KEYS.sidebarCollapsed;

/* =========================================================
 * 2. Browser environment
 * ======================================================= */

let viewportWidth = 1440;

let viewportHeight = 900;

let systemDarkMode = false;

let systemReducedMotion = false;

let browserOnline = true;

const mediaQueryLists = new Set();

const testStores = [];

function evaluateMediaQuery(query) {
  const normalized = String(query).toLowerCase();

  if (normalized.includes("prefers-color-scheme: dark")) {
    return systemDarkMode;
  }

  if (normalized.includes("prefers-color-scheme: light")) {
    return !systemDarkMode;
  }

  if (normalized.includes("prefers-reduced-motion: reduce")) {
    return systemReducedMotion;
  }

  if (normalized.includes("prefers-reduced-motion: no-preference")) {
    return !systemReducedMotion;
  }

  if (
    normalized.includes("forced-colors: active") ||
    normalized.includes("prefers-contrast: more")
  ) {
    return false;
  }

  const minimumWidths = [
    ...normalized.matchAll(/min-width:\s*(\d+(?:\.\d+)?)px/g),
  ];

  const maximumWidths = [
    ...normalized.matchAll(/max-width:\s*(\d+(?:\.\d+)?)px/g),
  ];

  const minimumHeights = [
    ...normalized.matchAll(/min-height:\s*(\d+(?:\.\d+)?)px/g),
  ];

  const maximumHeights = [
    ...normalized.matchAll(/max-height:\s*(\d+(?:\.\d+)?)px/g),
  ];

  if (
    minimumWidths.length === 0 &&
    maximumWidths.length === 0 &&
    minimumHeights.length === 0 &&
    maximumHeights.length === 0
  ) {
    return false;
  }

  return (
    minimumWidths.every((match) => viewportWidth >= Number(match[1])) &&
    maximumWidths.every((match) => viewportWidth <= Number(match[1])) &&
    minimumHeights.every((match) => viewportHeight >= Number(match[1])) &&
    maximumHeights.every((match) => viewportHeight <= Number(match[1]))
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
      const nextMatches = evaluateMediaQuery(query);

      if (nextMatches === previousMatches) {
        return;
      }

      previousMatches = nextMatches;

      mediaQueryList.dispatchEvent({
        type: "change",

        media: query,

        matches: nextMatches,
      });
    },

    getListenerCount() {
      return listeners.size;
    },
  };

  mediaQueryLists.add(mediaQueryList);

  return mediaQueryList;
}

function notifyMediaQueries() {
  for (const mediaQueryList of mediaQueryLists) {
    mediaQueryList.notify();
  }
}

function setViewport(width, height = 900) {
  act(() => {
    viewportWidth = width;

    viewportHeight = height;

    window.innerWidth = width;

    window.innerHeight = height;

    notifyMediaQueries();

    window.dispatchEvent(new Event("resize"));
  });
}

function setSystemDarkMode(value) {
  act(() => {
    systemDarkMode = Boolean(value);

    notifyMediaQueries();
  });
}

function setSystemReducedMotion(value) {
  act(() => {
    systemReducedMotion = Boolean(value);

    notifyMediaQueries();
  });
}

function setBrowserOnline(value) {
  act(() => {
    browserOnline = Boolean(value);

    window.dispatchEvent(new Event(browserOnline ? "online" : "offline"));
  });
}

function getMediaListenerCount() {
  return [...mediaQueryLists].reduce(
    (total, mediaQueryList) => total + mediaQueryList.getListenerCount(),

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

beforeEach(() => {
  viewportWidth = 1440;

  viewportHeight = 900;

  systemDarkMode = false;

  systemReducedMotion = false;

  browserOnline = true;

  mediaQueryLists.clear();

  window.localStorage.clear();

  window.sessionStorage.clear();

  vi.stubGlobal("innerWidth", viewportWidth);

  vi.stubGlobal("innerHeight", viewportHeight);

  vi.stubGlobal("matchMedia", vi.fn(createMediaQueryList));

  vi.stubGlobal("ResizeObserver", ResizeObserverFixture);

  vi.spyOn(window.navigator, "onLine", "get").mockImplementation(
    () => browserOnline,
  );

  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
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

  mediaQueryLists.clear();

  window.localStorage.clear();

  window.sessionStorage.clear();
});

/* =========================================================
 * 4. Router fixtures
 * ======================================================= */

function LocationProbe() {
  const location = useLocation();

  return (
    <>
      <output data-testid={TEST_IDS.location}>
        {location.pathname}
        {location.search}
        {location.hash}
      </output>

      <output data-testid={TEST_IDS.locationKey}>{location.key}</output>
    </>
  );
}

function ExternalNavigationProbe() {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      data-testid={TEST_IDS.externalNavigate}
      onClick={() => {
        navigate("/settings");
      }}
    >
      Navigate externally
    </button>
  );
}

function DashboardPage() {
  return (
    <section data-testid={TEST_IDS.content}>
      <h1>Dashboard Page</h1>
    </section>
  );
}

function ProjectsPage() {
  return (
    <section data-testid={TEST_IDS.content}>
      <h1>Projects Page</h1>
    </section>
  );
}

function WorkspacePage() {
  return (
    <section data-testid={TEST_IDS.content}>
      <h1>CAD Workspace Page</h1>
    </section>
  );
}

function RingDesignerPage() {
  return (
    <section data-testid={TEST_IDS.content}>
      <h1>Ring Designer Page</h1>
    </section>
  );
}

function SettingsPage() {
  return (
    <section data-testid={TEST_IDS.content}>
      <h1>Settings Page</h1>
    </section>
  );
}

/* =========================================================
 * 5. Context and theme probes
 * ======================================================= */

function LayoutContextProbe() {
  const context = useAppLayout();

  const navigateTo = context.navigateTo ?? context.navigate;

  return (
    <>
      <output data-testid={TEST_IDS.context}>
        {JSON.stringify({
          variant: context.variant,

          pathname: context.pathname ?? context.location?.pathname,

          hasNavigation: typeof navigateTo === "function",
        })}
      </output>

      <button
        type="button"
        data-testid={TEST_IDS.contextNavigate}
        onClick={() => {
          navigateTo("/projects");
        }}
      >
        Navigate using layout context
      </button>
    </>
  );
}

function OptionalContextProbe() {
  const context = useOptionalAppLayout();

  return (
    <output data-testid={TEST_IDS.optionalContext}>
      {context ? "available" : "unavailable"}
    </output>
  );
}

function ThemeProbe() {
  const theme = useTheme();

  const themeContext = useThemeContext();

  return (
    <>
      <output data-testid={TEST_IDS.themeMode}>
        {themeContext.mode ??
          themeContext.themeMode ??
          themeContext.requestedMode}
      </output>

      <output data-testid={TEST_IDS.resolvedTheme}>{theme.palette.mode}</output>

      <output data-testid={TEST_IDS.themeDirection}>{theme.direction}</output>

      <output data-testid={TEST_IDS.themeIntegration}>
        {JSON.stringify({
          hasJewelCad: Boolean(theme.jewelcad),

          hasLayout: Boolean(theme.jewelcad?.layout),

          hasWorkspace: Boolean(theme.jewelcad?.workspace),
        })}
      </output>
    </>
  );
}

function ThemePreferenceControls() {
  const themeContext = useThemeContext();

  const setMode = themeContext.setMode ?? themeContext.setThemeMode;

  return (
    <div>
      {["light", "dark", "system"].map((mode) => (
        <button
          key={mode}
          type="button"
          onClick={() => {
            setMode(mode);
          }}
        >
          {`Test theme ${mode}`}
        </button>
      ))}
    </div>
  );
}

function DefaultLayoutContent() {
  return (
    <>
      <section data-testid={TEST_IDS.content}>
        <h1>Application Content</h1>
      </section>

      <LayoutContextProbe />

      <OptionalContextProbe />

      <ThemeProbe />

      <ThemePreferenceControls />

      <ExternalNavigationProbe />
    </>
  );
}

/* =========================================================
 * 6. Layout fixtures
 * ======================================================= */

function createLayoutProps(overrides = {}) {
  return {
    applicationName: "JewelCAD Studio",

    variant: "standard",

    navigationGroups: NAVIGATION_GROUPS,

    registeredPaths: REGISTERED_PATHS,

    featureFlags: FEATURE_FLAGS,

    currentRoles: DESIGNER_ROLES,

    enforceRoles: true,

    enforceFeatureFlags: true,

    showUnavailableModules: true,

    showRestrictedModules: false,

    showHeader: true,

    showSidebar: true,

    showFooter: true,

    showThemeSwitcher: true,

    showSearch: true,

    showBreadcrumbs: true,

    showNotifications: true,

    showProfile: true,

    showSkipLink: true,

    persistSidebarPreference: true,

    defaultSidebarCollapsed: false,

    defaultMobileDrawerOpen: false,

    closeDrawerOnNavigation: true,

    closeDrawerOnRouteChange: true,

    closeDrawerOnDesktop: true,

    user: TEST_USER,

    notifications: NOTIFICATIONS,

    footerLinks: FOOTER_LINKS,

    reducedMotion: true,

    ...overrides,
  };
}

function renderLayout(overrides = {}, options = {}) {
  const {
    initialPath = "/dashboard",

    width = 1440,

    height = 900,

    direction = "ltr",

    strict = false,

    Component = AppLayout,

    useOutlet = false,
  } = options;

  const testStore = createTestStore();

  testStores.push(testStore);

  viewportWidth = width;

  viewportHeight = height;

  window.innerWidth = width;

  window.innerHeight = height;

  let currentProps = createLayoutProps(overrides);

  function createTree(props) {
    const layout = useOutlet ? (
      <Routes>
        <Route element={<Component {...props} />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/projects" element={<ProjectsPage />} />

          <Route path="/workspace" element={<WorkspacePage />} />

          <Route path="/workspace/rings" element={<RingDesignerPage />} />

          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    ) : (
      <Component {...props}>
        {props.children === undefined ? (
          <DefaultLayoutContent />
        ) : (
          props.children
        )}
      </Component>
    );

    const tree = (
      <ReduxProvider store={testStore.store}>
        <JewelCadThemeProvider
          direction={direction}
          synchronizeDocument={false}
          synchronizeThemeColor={false}
          synchronizeSystemPreferences
        >
          <MemoryRouter initialEntries={[initialPath]}>
            {layout}

            <LocationProbe />
          </MemoryRouter>
        </JewelCadThemeProvider>
      </ReduxProvider>
    );

    return strict ? <StrictMode>{tree}</StrictMode> : tree;
  }

  const result = render(createTree(currentProps));

  const user = userEvent.setup(
    vi.isFakeTimers()
      ? {
          advanceTimers: vi.advanceTimersByTime,
        }
      : {},
  );

  return {
    ...result,

    user,

    rerenderLayout(nextProps = {}) {
      currentProps = {
        ...currentProps,

        ...nextProps,
      };

      result.rerender(createTree(currentProps));
    },
  };
}

/* =========================================================
 * 7. Controlled state fixtures
 * ======================================================= */

function ControlledSidebarLayout({ onSidebarCollapsedChange, ...props }) {
  const [collapsed, setCollapsed] = useState(false);

  function handleCollapsedChange(nextCollapsed) {
    const result = onSidebarCollapsedChange?.(nextCollapsed);

    if (result === false) {
      return false;
    }

    setCollapsed(nextCollapsed);

    return true;
  }

  return (
    <AppLayout
      {...props}
      sidebarCollapsed={collapsed}
      onSidebarCollapsedChange={handleCollapsedChange}
    >
      {props.children}

      <output data-testid={TEST_IDS.controlledSidebar}>
        {String(collapsed)}
      </output>
    </AppLayout>
  );
}

function ControlledDrawerLayout({ onMobileDrawerOpenChange, ...props }) {
  const [open, setOpen] = useState(false);

  function handleDrawerChange(nextOpen) {
    const result = onMobileDrawerOpenChange?.(nextOpen);

    if (result === false) {
      return false;
    }

    setOpen(nextOpen);

    return true;
  }

  return (
    <AppLayout
      {...props}
      mobileDrawerOpen={open}
      onMobileDrawerOpenChange={handleDrawerChange}
    >
      {props.children}

      <output data-testid={TEST_IDS.controlledDrawer}>{String(open)}</output>
    </AppLayout>
  );
}

/* =========================================================
 * 8. Query utilities
 * ======================================================= */

function getLayout() {
  return screen.getByTestId(APP_LAYOUT_TEST_IDS.root);
}

function getLayoutContent() {
  return screen.getByTestId(APP_LAYOUT_TEST_IDS.content);
}

function getHeader() {
  return screen.getByTestId(HEADER_TEST_IDS.root);
}

function getDesktopSidebar() {
  const container = screen.getByTestId(APP_LAYOUT_TEST_IDS.sidebar);

  if (container.getAttribute("data-testid") === SIDEBAR_TEST_IDS.root) {
    return container;
  }

  return within(container).getByTestId(SIDEBAR_TEST_IDS.root);
}

function getFooter() {
  return screen.getByTestId(FOOTER_TEST_IDS.root);
}

function getSidebarToggle() {
  return within(getHeader()).getByTestId(HEADER_TEST_IDS.sidebarToggle);
}

function getMobileMenuToggle() {
  return within(getHeader()).getByTestId(HEADER_TEST_IDS.mobileMenuToggle);
}

function getDrawerPaper() {
  return screen.getByTestId(MOBILE_DRAWER_TEST_IDS.paper);
}

function queryDrawerPaper() {
  return screen.queryByTestId(MOBILE_DRAWER_TEST_IDS.paper);
}

function getSidebarLink(name) {
  return within(getDesktopSidebar()).getByRole("link", {
    name,
  });
}

function getDrawerLink(name) {
  return within(getDrawerPaper()).getByRole("link", {
    name,
  });
}

function getFooterLink(name) {
  return within(getFooter()).getByRole("link", {
    name,
  });
}

function getCurrentPath() {
  return screen.getByTestId(TEST_IDS.location).textContent;
}

function getCurrentLocationKey() {
  return screen.getByTestId(TEST_IDS.locationKey).textContent;
}

function expectCurrentPath(path) {
  expect(getCurrentPath()).toBe(path);
}

function expectSidebarCollapsed(collapsed) {
  expect(getSidebarToggle()).toHaveAttribute(
    "aria-expanded",
    String(!collapsed),
  );
}

function expectDrawerOpen() {
  expect(getDrawerPaper()).toBeVisible();
}

async function expectDrawerClosed() {
  await waitFor(() => {
    const drawer = queryDrawerPaper();

    if (drawer) {
      expect(drawer).not.toBeVisible();
    } else {
      expect(drawer).not.toBeInTheDocument();
    }
  });
}

function expectNoNavigableDestination(container, path) {
  const matchingLinks = within(container)
    .queryAllByRole("link")
    .filter((link) => link.getAttribute("href") === path);

  expect(matchingLinks).toHaveLength(0);
}

async function openMobileDrawer(user) {
  await user.click(getMobileMenuToggle());

  await waitFor(() => {
    expectDrawerOpen();
  });
}

/* =========================================================
 * 9. Public API
 * ======================================================= */

describe("AppLayout — public API", () => {
  it("exports the application layout", () => {
    expect(AppLayout).toBeDefined();
  });

  it("exports a semantic version", () => {
    expect(APP_LAYOUT_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("exports all supported variants", () => {
    expect(Object.values(APP_LAYOUT_VARIANTS)).toEqual(
      expect.arrayContaining(["standard", "workspace", "full-width"]),
    );
  });

  it("exports layout-specific components", () => {
    expect(StandardAppLayout).toBeDefined();

    expect(WorkspaceAppLayout).toBeDefined();

    expect(FullWidthAppLayout).toBeDefined();
  });

  it("exports context hooks", () => {
    expect(useAppLayout).toBeTypeOf("function");

    expect(useOptionalAppLayout).toBeTypeOf("function");
  });

  it("exports configuration helpers", () => {
    for (const helper of [
      normalizeLayoutVariant,

      normalizeLayoutThemeMode,

      createAppLayoutNavigation,

      resolveLayoutDimensions,

      readLayoutSidebarPreference,

      writeLayoutSidebarPreference,

      clearLayoutSidebarPreference,
    ]) {
      expect(helper).toBeTypeOf("function");
    }
  });

  it("provides valid default layout dimensions", () => {
    expect(APP_LAYOUT_DEFAULTS.expandedSidebarWidth).toBeGreaterThan(0);

    expect(APP_LAYOUT_DEFAULTS.headerHeight).toBeGreaterThan(0);
  });
});

/* =========================================================
 * 10. Variant normalization
 * ======================================================= */

describe("AppLayout — variant normalization", () => {
  it.each(["standard", "workspace", "full-width"])(
    "preserves variant %s",
    (variant) => {
      expect(normalizeLayoutVariant(variant)).toBe(variant);
    },
  );

  it.each([undefined, null, "", "invalid", 123, {}, []])(
    "normalizes invalid variant %s",
    (variant) => {
      expect(normalizeLayoutVariant(variant)).toBe("standard");
    },
  );

  it.each(["light", "dark", "system"])("preserves theme mode %s", (mode) => {
    expect(normalizeLayoutThemeMode(mode)).toBe(mode);
  });
});

/* =========================================================
 * 11. Application layout rendering
 * ======================================================= */

describe("AppLayout — rendering", () => {
  it("renders the application layout root", () => {
    renderLayout();

    expect(getLayout()).toBeInTheDocument();
  });

  it("renders the application content container", () => {
    renderLayout();

    expect(getLayoutContent()).toBeInTheDocument();
  });

  it("renders the provided children", () => {
    renderLayout({
      children: <h1>Custom Jewellery Designer</h1>,
    });

    expect(
      within(getLayoutContent()).getByRole("heading", {
        name: "Custom Jewellery Designer",
      }),
    ).toBeInTheDocument();
  });

  it("renders the Header component", () => {
    renderLayout();

    expect(getHeader()).toBeInTheDocument();
  });

  it("renders the desktop Sidebar component", () => {
    renderLayout();

    expect(getDesktopSidebar()).toBeInTheDocument();
  });

  it("renders the Footer component", () => {
    renderLayout();

    expect(getFooter()).toBeInTheDocument();
  });

  it("renders the application name", () => {
    renderLayout();

    expect(getHeader()).toHaveTextContent("JewelCAD Studio");
  });

  it("does not open the mobile drawer by default", async () => {
    renderLayout(
      {},
      {
        width: 390,
      },
    );

    await expectDrawerClosed();
  });

  it("does not navigate during initial rendering", () => {
    const onNavigate = vi.fn();

    renderLayout({
      onNavigate,
    });

    expectCurrentPath("/dashboard");

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 12. Layout variants
 * ======================================================= */

describe("AppLayout — layout variants", () => {
  it.each(["standard", "workspace", "full-width"])(
    "renders the %s layout",
    (variant) => {
      renderLayout({
        variant,
      });

      expect(getLayout()).toBeInTheDocument();

      expect(getLayoutContent()).toBeInTheDocument();
    },
  );

  it("renders the standard layout with navigation", () => {
    renderLayout(
      {},
      {
        Component: StandardAppLayout,
      },
    );

    expect(getHeader()).toBeInTheDocument();

    expect(getDesktopSidebar()).toBeInTheDocument();
  });

  it("renders workspace content and footer", () => {
    renderLayout(
      {
        variant: undefined,

        showFooter: undefined,
      },
      {
        Component: WorkspaceAppLayout,
      },
    );

    expect(getLayoutContent()).toBeInTheDocument();

    expect(getFooter()).toBeInTheDocument();
  });

  it("hides desktop navigation in full-width mode", () => {
    renderLayout(
      {
        variant: undefined,

        showSidebar: undefined,
      },
      {
        Component: FullWidthAppLayout,
      },
    );

    expect(
      screen.queryByTestId(APP_LAYOUT_TEST_IDS.sidebar),
    ).not.toBeInTheDocument();

    expect(getLayoutContent()).toBeInTheDocument();
  });

  it("preserves content when the variant changes", () => {
    const { rerenderLayout } = renderLayout();

    rerenderLayout({
      variant: "workspace",
    });

    expect(
      screen.getByRole("heading", {
        name: "Application Content",
      }),
    ).toBeInTheDocument();
  });

  it("preserves the current route after variant changes", () => {
    const { rerenderLayout } = renderLayout(
      {},
      {
        initialPath: "/workspace",
      },
    );

    rerenderLayout({
      variant: "workspace",
    });

    expectCurrentPath("/workspace");
  });
});

/* =========================================================
 * 13. Layout visibility
 * ======================================================= */

describe("AppLayout — visibility configuration", () => {
  it("supports hiding the Header", () => {
    renderLayout({
      showHeader: false,
    });

    expect(screen.queryByTestId(HEADER_TEST_IDS.root)).not.toBeInTheDocument();
  });

  it("supports hiding the Sidebar", () => {
    renderLayout({
      showSidebar: false,
    });

    expect(
      screen.queryByTestId(APP_LAYOUT_TEST_IDS.sidebar),
    ).not.toBeInTheDocument();
  });

  it("supports hiding the Footer", () => {
    renderLayout({
      showFooter: false,
    });

    expect(screen.queryByTestId(FOOTER_TEST_IDS.root)).not.toBeInTheDocument();
  });

  it("supports a content-only layout", () => {
    renderLayout({
      showHeader: false,

      showSidebar: false,

      showFooter: false,
    });

    expect(getLayoutContent()).toBeInTheDocument();

    expect(screen.queryByTestId(HEADER_TEST_IDS.root)).not.toBeInTheDocument();

    expect(screen.queryByTestId(SIDEBAR_TEST_IDS.root)).not.toBeInTheDocument();

    expect(screen.queryByTestId(FOOTER_TEST_IDS.root)).not.toBeInTheDocument();
  });

  it("updates visibility after property changes", () => {
    const { rerenderLayout } = renderLayout({
      showFooter: false,
    });

    rerenderLayout({
      showFooter: true,
    });

    expect(getFooter()).toBeInTheDocument();
  });

  it("hides the theme switcher when disabled", () => {
    renderLayout({
      showThemeSwitcher: false,
    });

    expect(
      within(getHeader()).queryByTestId(HEADER_TEST_IDS.themeSwitcher),
    ).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 14. Header integration
 * ======================================================= */

describe("AppLayout — Header integration", () => {
  it("passes the application name to Header", () => {
    renderLayout({
      applicationName: "JewelCAD Enterprise",
    });

    expect(getHeader()).toHaveTextContent("JewelCAD Enterprise");
  });

  it("passes the current page title", () => {
    renderLayout({
      pageTitle: "Jewellery Design Projects",
    });

    expect(getHeader()).toHaveTextContent("Jewellery Design Projects");
  });

  it("renders custom header actions", () => {
    renderLayout({
      headerActions: <button type="button">Create Jewellery</button>,
    });

    expect(
      within(getHeader()).getByRole("button", {
        name: "Create Jewellery",
      }),
    ).toBeInTheDocument();
  });

  it("passes the current user to Header", () => {
    renderLayout();

    expect(getHeader()).toHaveTextContent(TEST_USER.name);
  });

  it("updates the Header when navigation changes", async () => {
    const { user } = renderLayout();

    await user.click(getSidebarLink(/^Projects$/i));

    expectCurrentPath("/projects");

    expect(getHeader()).toHaveTextContent(/Projects/i);
  });

  it("exposes the desktop sidebar toggle", () => {
    renderLayout();

    expect(getSidebarToggle()).toHaveAccessibleName();
  });

  it("exposes the mobile menu toggle", () => {
    renderLayout(
      {},
      {
        width: 390,
      },
    );

    expect(getMobileMenuToggle()).toHaveAccessibleName();
  });
});

/* =========================================================
 * 15. Sidebar and SidebarItem integration
 * ======================================================= */

describe("AppLayout — Sidebar integration", () => {
  it("renders centralized navigation items", () => {
    renderLayout();

    expect(getSidebarLink(/^Dashboard$/i)).toHaveAttribute(
      "href",
      "/dashboard",
    );

    expect(getSidebarLink(/^Projects$/i)).toHaveAttribute("href", "/projects");

    expect(getSidebarLink(/^CAD Workspace$/i)).toHaveAttribute(
      "href",
      "/workspace",
    );
  });

  it("renders navigation group labels", () => {
    renderLayout();

    const sidebar = getDesktopSidebar();

    expect(
      within(sidebar).getByRole("heading", {
        name: "Overview",
      }),
    ).toBeInTheDocument();

    expect(
      within(sidebar).getByRole("heading", {
        name: "Design Studio",
      }),
    ).toBeInTheDocument();
  });

  it("renders navigation icons", () => {
    renderLayout();

    const dashboard = getSidebarLink(/^Dashboard$/i);

    expect(dashboard.querySelector("svg")).not.toBeNull();
  });

  it("renders custom sidebar footer content", () => {
    renderLayout({
      sidebarFooterContent: <span>Designer Workspace</span>,
    });

    expect(
      within(getDesktopSidebar()).getByText("Designer Workspace"),
    ).toBeInTheDocument();
  });

  it("excludes hidden navigation items", () => {
    renderLayout();

    expect(
      within(getDesktopSidebar()).queryByText("Hidden Module"),
    ).not.toBeInTheDocument();
  });

  it("does not make unavailable modules navigable", () => {
    renderLayout();

    expectNoNavigableDestination(getDesktopSidebar(), "/manufacturing");
  });

  it("does not make disabled modules navigable", () => {
    renderLayout();

    expectNoNavigableDestination(getDesktopSidebar(), "/disabled-module");
  });
});

/* =========================================================
 * 16. Centralized navigation configuration
 * ======================================================= */

describe("AppLayout — centralized navigation", () => {
  it("accepts the application navigation catalog", () => {
    renderLayout({
      navigationGroups: APP_NAVIGATION_GROUPS,

      registeredPaths: DEFAULT_REGISTERED_PATHS,
    });

    expect(getSidebarLink(/^Dashboard$/i)).toHaveAttribute(
      "href",
      "/dashboard",
    );
  });

  it("creates centralized navigation configuration", () => {
    const configuration = createAppLayoutNavigation({
      groups: NAVIGATION_GROUPS,

      registeredPaths: REGISTERED_PATHS,

      featureFlags: FEATURE_FLAGS,

      currentRoles: DESIGNER_ROLES,

      enforceRoles: true,

      enforceFeatureFlags: true,
    });

    expect(configuration).toEqual(expect.any(Object));

    expect(configuration.groups).toEqual(expect.any(Array));
  });

  it("preserves the original navigation catalog", () => {
    const original = JSON.stringify(NAVIGATION_GROUPS);

    renderLayout();

    expect(JSON.stringify(NAVIGATION_GROUPS)).toBe(original);
  });

  it("updates navigation after configuration changes", () => {
    const { rerenderLayout } = renderLayout();

    rerenderLayout({
      navigationGroups: [NAVIGATION_GROUPS[0]],
    });

    expect(getSidebarLink(/^Dashboard$/i)).toBeInTheDocument();

    expect(
      within(getDesktopSidebar()).queryByRole("link", {
        name: /^CAD Workspace$/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("does not duplicate navigation destinations", () => {
    renderLayout({
      navigationGroups: [
        ...NAVIGATION_GROUPS,

        {
          id: "duplicate-group",

          label: "Duplicate Group",

          items: [
            {
              id: "duplicate-dashboard",

              label: "Dashboard Copy",

              path: "/dashboard",
            },
          ],
        },
      ],
    });

    const dashboardLinks = within(getDesktopSidebar())
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href") === "/dashboard");

    expect(dashboardLinks).toHaveLength(1);
  });
});

/* =========================================================
 * 17. Registered route validation
 * ======================================================= */

describe("AppLayout — registered routes", () => {
  it("allows registered destinations", async () => {
    const { user } = renderLayout();

    await user.click(getSidebarLink(/^Projects$/i));

    expectCurrentPath("/projects");
  });

  it("rejects unregistered destinations", () => {
    renderLayout({
      registeredPaths: ["/dashboard"],
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/projects");
  });

  it("requires explicit nested route registration", () => {
    renderLayout({
      registeredPaths: ["/dashboard", "/workspace"],
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/workspace/rings");
  });

  it("allows explicitly registered nested routes", () => {
    renderLayout();

    expect(getSidebarLink(/^Ring Designer$/i)).toHaveAttribute(
      "href",
      "/workspace/rings",
    );
  });

  it("updates navigation after route registration is removed", () => {
    const { rerenderLayout } = renderLayout();

    rerenderLayout({
      registeredPaths: ["/dashboard"],
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/projects");
  });

  it("supports registered routes supplied as a Set", () => {
    renderLayout({
      registeredPaths: new Set(REGISTERED_PATHS),
    });

    expect(getSidebarLink(/^Projects$/i)).toBeInTheDocument();
  });

  it("does not create destinations for an empty route catalog", () => {
    renderLayout({
      registeredPaths: [],
    });

    expect(within(getDesktopSidebar()).queryAllByRole("link")).toHaveLength(0);
  });
});

/* =========================================================
 * 18. Active route handling
 * ======================================================= */

describe("AppLayout — active routes", () => {
  it("marks the dashboard as the active destination", () => {
    renderLayout();

    expect(getSidebarLink(/^Dashboard$/i)).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("updates active navigation after route changes", async () => {
    const { user } = renderLayout();

    await user.click(getSidebarLink(/^Projects$/i));

    expect(getSidebarLink(/^Projects$/i)).toHaveAttribute(
      "aria-current",
      "page",
    );

    expect(getSidebarLink(/^Dashboard$/i)).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("supports active nested routes", () => {
    renderLayout(
      {},
      {
        initialPath: "/workspace/rings",
      },
    );

    expect(getSidebarLink(/^Ring Designer$/i)).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("ignores query parameters for active route matching", () => {
    renderLayout(
      {},
      {
        initialPath: "/projects?filter=active",
      },
    );

    expect(getSidebarLink(/^Projects$/i)).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("ignores hash fragments for active route matching", () => {
    renderLayout(
      {},
      {
        initialPath: "/projects#recent",
      },
    );

    expect(getSidebarLink(/^Projects$/i)).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("does not activate a partial route name", () => {
    renderLayout(
      {},
      {
        initialPath: "/projects-archive",
      },
    );

    expect(getSidebarLink(/^Projects$/i)).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});

/* =========================================================
 * 19. Feature flags
 * ======================================================= */

describe("AppLayout — feature flags", () => {
  it("allows enabled features", () => {
    renderLayout();

    expect(getSidebarLink(/^Gemstone Library$/i)).toBeInTheDocument();
  });

  it("prevents navigation to disabled features", () => {
    renderLayout({
      featureFlags: {
        ...FEATURE_FLAGS,

        gemstoneLibrary: false,
      },
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/gemstones");
  });

  it("updates feature availability dynamically", () => {
    const { rerenderLayout } = renderLayout();

    rerenderLayout({
      featureFlags: {
        ...FEATURE_FLAGS,

        projectManagement: false,
      },
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/projects");

    rerenderLayout({
      featureFlags: FEATURE_FLAGS,
    });

    expect(getSidebarLink(/^Projects$/i)).toBeInTheDocument();
  });

  it("supports explicitly disabled feature enforcement", () => {
    renderLayout({
      enforceFeatureFlags: false,

      featureFlags: {
        ...FEATURE_FLAGS,

        gemstoneLibrary: false,
      },
    });

    expect(getSidebarLink(/^Gemstone Library$/i)).toBeInTheDocument();
  });

  it("does not allow a feature flag to bypass route registration", () => {
    renderLayout({
      registeredPaths: ["/dashboard"],

      featureFlags: {
        ...FEATURE_FLAGS,

        manufacturingValidation: true,
      },
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/manufacturing");
  });

  it("enforces group-level feature restrictions", () => {
    renderLayout({
      navigationGroups: [
        ...NAVIGATION_GROUPS,

        {
          id: "restricted-feature-group",

          label: "Restricted Feature",

          feature: "manufacturingValidation",

          items: [
            {
              id: "restricted-feature-item",

              label: "Manufacturing Settings",

              path: "/manufacturing-settings",
            },
          ],
        },
      ],

      registeredPaths: [...REGISTERED_PATHS, "/manufacturing-settings"],
    });

    expectNoNavigableDestination(
      getDesktopSidebar(),
      "/manufacturing-settings",
    );
  });
});

/* =========================================================
 * 20. Item-level role restrictions
 * ======================================================= */

describe("AppLayout — item-level role restrictions", () => {
  it("prevents designer access to administration items", () => {
    renderLayout({
      currentRoles: DESIGNER_ROLES,
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/users");
  });

  it("allows administrators to access registered administration items", () => {
    renderLayout({
      currentRoles: ADMIN_ROLES,
    });

    expect(getSidebarLink(/^User Management$/i)).toHaveAttribute(
      "href",
      "/users",
    );
  });

  it("allows owners to access registered administration items", () => {
    renderLayout({
      currentRoles: OWNER_ROLES,
    });

    expect(getSidebarLink(/^User Management$/i)).toBeInTheDocument();
  });

  it("does not grant restricted access to an empty role list", () => {
    renderLayout({
      currentRoles: [],
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/users");
  });

  it("updates navigation when the current role changes", () => {
    const { rerenderLayout } = renderLayout({
      currentRoles: ADMIN_ROLES,
    });

    expect(getSidebarLink(/^User Management$/i)).toBeInTheDocument();

    rerenderLayout({
      currentRoles: DESIGNER_ROLES,
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/users");
  });

  it("does not infer administrator permissions from a display name", () => {
    renderLayout({
      currentRoles: DESIGNER_ROLES,

      user: {
        ...TEST_USER,

        name: "Administrator",
      },
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/users");
  });
});

/* =========================================================
 * 21. Group-level role restrictions
 *
 * These assertions intentionally expose integration defects
 * if raw navigation groups bypass centralized restrictions.
 * ======================================================= */

describe("AppLayout — group-level role restrictions", () => {
  it("prevents access to children of a restricted group", () => {
    renderLayout({
      currentRoles: DESIGNER_ROLES,
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/administration");
  });

  it("hides restricted groups when configured to hide them", () => {
    renderLayout({
      currentRoles: DESIGNER_ROLES,

      showRestrictedModules: false,
    });

    expect(
      within(getDesktopSidebar()).queryByText("Administration Console"),
    ).not.toBeInTheDocument();
  });

  it("allows administrators to access permitted groups", () => {
    renderLayout({
      currentRoles: ADMIN_ROLES,
    });

    expect(getSidebarLink(/^Administration Console$/i)).toHaveAttribute(
      "href",
      "/administration",
    );
  });

  it("revokes group navigation when the user role changes", () => {
    const { rerenderLayout } = renderLayout({
      currentRoles: ADMIN_ROLES,
    });

    expect(getSidebarLink(/^Administration Console$/i)).toBeInTheDocument();

    rerenderLayout({
      currentRoles: DESIGNER_ROLES,
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/administration");
  });

  it("enforces group restrictions inside the mobile drawer", async () => {
    const { user } = renderLayout(
      {
        currentRoles: DESIGNER_ROLES,
      },
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    expectNoNavigableDestination(getDrawerPaper(), "/administration");
  });
});

/* =========================================================
 * 22. Unavailable and upcoming modules
 * ======================================================= */

describe("AppLayout — unavailable modules", () => {
  it("renders unavailable modules when enabled", () => {
    renderLayout({
      showUnavailableModules: true,
    });

    expect(
      within(getDesktopSidebar()).getByText("Manufacturing"),
    ).toBeInTheDocument();

    expectNoNavigableDestination(getDesktopSidebar(), "/manufacturing");
  });

  it("hides unavailable modules when disabled", () => {
    renderLayout({
      showUnavailableModules: false,
    });

    expect(
      within(getDesktopSidebar()).queryByText("Manufacturing"),
    ).not.toBeInTheDocument();
  });

  it("does not navigate after activating an unavailable item", async () => {
    const onNavigate = vi.fn();

    const { user } = renderLayout({
      onNavigate,
    });

    await user.click(within(getDesktopSidebar()).getByText("Manufacturing"));

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 23. Uncontrolled sidebar state
 * ======================================================= */

describe("AppLayout — uncontrolled sidebar state", () => {
  it("renders an expanded sidebar by default", () => {
    renderLayout();

    expectSidebarCollapsed(false);
  });

  it("supports an initially collapsed sidebar", () => {
    renderLayout({
      defaultSidebarCollapsed: true,
    });

    expectSidebarCollapsed(true);
  });

  it("collapses the sidebar through Header", async () => {
    const { user } = renderLayout();

    await user.click(getSidebarToggle());

    expectSidebarCollapsed(true);
  });

  it("expands a collapsed sidebar through Header", async () => {
    const { user } = renderLayout({
      defaultSidebarCollapsed: true,
    });

    await user.click(getSidebarToggle());

    expectSidebarCollapsed(false);
  });

  it("preserves navigation when collapsed", async () => {
    const { user } = renderLayout({
      defaultSidebarCollapsed: true,
    });

    await user.click(getSidebarLink(/Projects/i));

    expectCurrentPath("/projects");
  });

  it("preserves collapse state after navigation", async () => {
    const { user } = renderLayout();

    await user.click(getSidebarToggle());

    await user.click(getSidebarLink(/Projects/i));

    expectSidebarCollapsed(true);

    expectCurrentPath("/projects");
  });

  it("reports each sidebar state change once", async () => {
    const onSidebarCollapsedChange = vi.fn();

    const { user } = renderLayout({
      onSidebarCollapsedChange,
    });

    await user.click(getSidebarToggle());

    expect(onSidebarCollapsedChange).toHaveBeenCalledTimes(1);

    expect(onSidebarCollapsedChange.mock.calls[0][0]).toBe(true);
  });
});

/* =========================================================
 * 24. Controlled sidebar state
 * ======================================================= */

describe("AppLayout — controlled sidebar state", () => {
  it("respects the controlled collapsed property", () => {
    renderLayout({
      sidebarCollapsed: true,
    });

    expectSidebarCollapsed(true);
  });

  it("updates after controlled property changes", () => {
    const { rerenderLayout } = renderLayout({
      sidebarCollapsed: false,
    });

    rerenderLayout({
      sidebarCollapsed: true,
    });

    expectSidebarCollapsed(true);
  });

  it("requests a controlled state change without mutating the property", async () => {
    const onSidebarCollapsedChange = vi.fn();

    const { user } = renderLayout({
      sidebarCollapsed: false,

      onSidebarCollapsedChange,
    });

    await user.click(getSidebarToggle());

    expect(onSidebarCollapsedChange).toHaveBeenCalledTimes(1);

    expectSidebarCollapsed(false);
  });

  it("supports controlled parent state updates", async () => {
    const { user } = renderLayout(
      {},
      {
        Component: ControlledSidebarLayout,
      },
    );

    await user.click(getSidebarToggle());

    expect(screen.getByTestId(TEST_IDS.controlledSidebar)).toHaveTextContent(
      "true",
    );

    expectSidebarCollapsed(true);
  });

  it("honors a sidebar state callback veto", async () => {
    const onSidebarCollapsedChange = vi.fn(() => false);

    const { user } = renderLayout({
      onSidebarCollapsedChange,
    });

    await user.click(getSidebarToggle());

    expect(onSidebarCollapsedChange).toHaveBeenCalledTimes(1);

    expectSidebarCollapsed(false);
  });

  it("does not report a state change during mounting", () => {
    const onSidebarCollapsedChange = vi.fn();

    renderLayout({
      sidebarCollapsed: true,

      onSidebarCollapsedChange,
    });

    expect(onSidebarCollapsedChange).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 25. Sidebar persistence
 * ======================================================= */

describe("AppLayout — sidebar persistence", () => {
  it("uses a namespaced storage key", () => {
    expect(SIDEBAR_STORAGE_KEY).toMatch(/^jewelcad-studio:/);
  });

  it("writes and reads the collapsed preference", () => {
    writeLayoutSidebarPreference(true);

    expect(readLayoutSidebarPreference()).toBe(true);
  });

  it("writes and reads the expanded preference", () => {
    writeLayoutSidebarPreference(false);

    expect(readLayoutSidebarPreference()).toBe(false);
  });

  it("clears the saved preference", () => {
    writeLayoutSidebarPreference(true);

    clearLayoutSidebarPreference();

    expect(window.localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBeNull();
  });

  it("restores the saved preference during mounting", () => {
    writeLayoutSidebarPreference(true);

    renderLayout();

    expectSidebarCollapsed(true);
  });

  it("persists changes made through Header", async () => {
    const { user } = renderLayout();

    await user.click(getSidebarToggle());

    expect(readLayoutSidebarPreference()).toBe(true);
  });

  it("restores the preference after remounting", async () => {
    const { user, unmount } = renderLayout();

    await user.click(getSidebarToggle());

    unmount();

    renderLayout();

    expectSidebarCollapsed(true);
  });

  it("does not persist changes when persistence is disabled", async () => {
    const { user } = renderLayout({
      persistSidebarPreference: false,
    });

    await user.click(getSidebarToggle());

    expect(window.localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBeNull();
  });

  it("does not override controlled state with saved preferences", () => {
    writeLayoutSidebarPreference(true);

    renderLayout({
      sidebarCollapsed: false,
    });

    expectSidebarCollapsed(false);
  });

  it("handles malformed saved preferences", () => {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, "{invalid-json");

    renderLayout();

    expectSidebarCollapsed(false);
  });

  it("handles unavailable storage reads", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation((key) => {
      if (key === SIDEBAR_STORAGE_KEY) {
        throw new Error("Storage unavailable");
      }

      return null;
    });

    renderLayout();

    expect(getLayout()).toBeInTheDocument();
  });

  it("handles unavailable storage writes", async () => {
    const { user } = renderLayout();

    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Storage quota exceeded");
    });

    await user.click(getSidebarToggle());

    expectSidebarCollapsed(true);
  });

  it("preserves unrelated browser storage", async () => {
    window.localStorage.setItem("unrelated-application", "preserved");

    const { user } = renderLayout();

    await user.click(getSidebarToggle());

    expect(window.localStorage.getItem("unrelated-application")).toBe(
      "preserved",
    );
  });
});

/* =========================================================
 * 26. Mobile drawer integration
 * ======================================================= */

describe("AppLayout — mobile drawer integration", () => {
  it("opens the drawer through the mobile Header", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    expectDrawerOpen();
  });

  it("supports an initially open mobile drawer", async () => {
    renderLayout(
      {
        defaultMobileDrawerOpen: true,
      },
      {
        width: 390,
      },
    );

    await waitFor(() => {
      expectDrawerOpen();
    });
  });

  it("renders centralized navigation inside the drawer", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    expect(getDrawerLink(/^Projects$/i)).toHaveAttribute("href", "/projects");
  });

  it("closes the drawer using Escape", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.keyboard("{Escape}");

    await expectDrawerClosed();
  });

  it("closes the drawer using its close button", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.click(
      within(getDrawerPaper()).getByTestId(SIDEBAR_TEST_IDS.mobileClose),
    );

    await expectDrawerClosed();
  });

  it("closes the drawer after successful navigation", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.click(getDrawerLink(/^Projects$/i));

    expectCurrentPath("/projects");

    await expectDrawerClosed();
  });

  it("preserves the drawer after unavailable item activation", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.click(within(getDrawerPaper()).getByText("Manufacturing"));

    expectCurrentPath("/dashboard");

    expectDrawerOpen();
  });

  it("does not display an open drawer on desktop", async () => {
    renderLayout(
      {
        defaultMobileDrawerOpen: true,
      },
      {
        width: 1440,
      },
    );

    await expectDrawerClosed();
  });
});

/* =========================================================
 * 27. Controlled mobile drawer state
 * ======================================================= */

describe("AppLayout — controlled mobile drawer state", () => {
  it("respects an explicitly open drawer", async () => {
    renderLayout(
      {
        mobileDrawerOpen: true,
      },
      {
        width: 390,
      },
    );

    await waitFor(() => {
      expectDrawerOpen();
    });
  });

  it("respects an explicitly closed drawer", async () => {
    renderLayout(
      {
        mobileDrawerOpen: false,
      },
      {
        width: 390,
      },
    );

    await expectDrawerClosed();
  });

  it("requests controlled opening without changing the supplied state", async () => {
    const onMobileDrawerOpenChange = vi.fn();

    const { user } = renderLayout(
      {
        mobileDrawerOpen: false,

        onMobileDrawerOpenChange,
      },
      {
        width: 390,
      },
    );

    await user.click(getMobileMenuToggle());

    expect(onMobileDrawerOpenChange).toHaveBeenCalledTimes(1);

    expect(onMobileDrawerOpenChange.mock.calls[0][0]).toBe(true);

    await expectDrawerClosed();
  });

  it("supports parent-controlled drawer opening and closing", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,

        Component: ControlledDrawerLayout,
      },
    );

    await openMobileDrawer(user);

    expect(screen.getByTestId(TEST_IDS.controlledDrawer)).toHaveTextContent(
      "true",
    );

    await user.keyboard("{Escape}");

    await expectDrawerClosed();

    expect(screen.getByTestId(TEST_IDS.controlledDrawer)).toHaveTextContent(
      "false",
    );
  });

  it("responds to controlled property updates", async () => {
    const { rerenderLayout } = renderLayout(
      {
        mobileDrawerOpen: false,
      },
      {
        width: 390,
      },
    );

    rerenderLayout({
      mobileDrawerOpen: true,
    });

    await waitFor(() => {
      expectDrawerOpen();
    });

    rerenderLayout({
      mobileDrawerOpen: false,
    });

    await expectDrawerClosed();
  });

  it("honors an opening callback veto", async () => {
    const onMobileDrawerOpenChange = vi.fn(() => false);

    const { user } = renderLayout(
      {
        onMobileDrawerOpenChange,
      },
      {
        width: 390,
      },
    );

    await user.click(getMobileMenuToggle());

    expect(onMobileDrawerOpenChange).toHaveBeenCalledTimes(1);

    await expectDrawerClosed();
  });

  it("honors a closing callback veto", async () => {
    const onMobileDrawerOpenChange = vi.fn((nextOpen) => nextOpen !== false);

    const { user } = renderLayout(
      {
        onMobileDrawerOpenChange,
      },
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.keyboard("{Escape}");

    expectDrawerOpen();
  });
});

/* =========================================================
 * 28. Mobile drawer close policies
 * ======================================================= */

describe("AppLayout — mobile drawer close policies", () => {
  it("supports disabling automatic closing on navigation", async () => {
    const { user } = renderLayout(
      {
        closeDrawerOnNavigation: false,

        closeDrawerOnRouteChange: false,
      },
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.click(getDrawerLink(/^Projects$/i));

    expectCurrentPath("/projects");

    expectDrawerOpen();
  });

  it("closes the drawer after an external route change", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    fireEvent.click(screen.getByTestId(TEST_IDS.externalNavigate));

    expectCurrentPath("/settings");

    await expectDrawerClosed();
  });

  it("preserves the drawer when route-change closing is disabled", async () => {
    const { user } = renderLayout(
      {
        closeDrawerOnRouteChange: false,
      },
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    fireEvent.click(screen.getByTestId(TEST_IDS.externalNavigate));

    expectCurrentPath("/settings");

    expectDrawerOpen();
  });

  it("closes after a route change even when immediate navigation closing is disabled", async () => {
    const { user } = renderLayout(
      {
        closeDrawerOnNavigation: false,

        closeDrawerOnRouteChange: true,
      },
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.click(getDrawerLink(/^Projects$/i));

    expectCurrentPath("/projects");

    await expectDrawerClosed();
  });

  it("reports successful closing once", async () => {
    const onMobileDrawerOpenChange = vi.fn();

    const { user } = renderLayout(
      {
        onMobileDrawerOpenChange,
      },
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    onMobileDrawerOpenChange.mockClear();

    await user.click(getDrawerLink(/^Projects$/i));

    await expectDrawerClosed();

    expect(onMobileDrawerOpenChange).toHaveBeenCalledTimes(1);

    expect(onMobileDrawerOpenChange.mock.calls[0][0]).toBe(false);
  });
});

/* =========================================================
 * 29. Responsive breakpoints
 * ======================================================= */

describe("AppLayout — responsive breakpoints", () => {
  it.each([320, 375, 390, 414, 600, 768, 899])(
    "renders mobile navigation at %ipx",
    (width) => {
      renderLayout(
        {},
        {
          width,
        },
      );

      expect(getMobileMenuToggle()).toBeVisible();

      expect(getLayoutContent()).toBeInTheDocument();
    },
  );

  it.each([900, 1024, 1280, 1440, 1920, 2560])(
    "renders desktop navigation at %ipx",
    (width) => {
      renderLayout(
        {},
        {
          width,
        },
      );

      expect(getSidebarToggle()).toBeVisible();

      expect(getDesktopSidebar()).toBeVisible();
    },
  );

  it("switches from desktop to mobile navigation", async () => {
    renderLayout();

    setViewport(390);

    await waitFor(() => {
      expect(getMobileMenuToggle()).toBeVisible();
    });
  });

  it("switches from mobile to desktop navigation", async () => {
    renderLayout(
      {},
      {
        width: 390,
      },
    );

    setViewport(1440);

    await waitFor(() => {
      expect(getSidebarToggle()).toBeVisible();
    });
  });

  it("closes an open mobile drawer when entering desktop mode", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    setViewport(1440);

    await expectDrawerClosed();
  });

  it("preserves the desktop sidebar preference across breakpoints", async () => {
    const { user } = renderLayout();

    await user.click(getSidebarToggle());

    expectSidebarCollapsed(true);

    setViewport(390);

    setViewport(1440);

    await waitFor(() => {
      expectSidebarCollapsed(true);
    });
  });

  it("supports a custom desktop breakpoint", async () => {
    renderLayout(
      {
        desktopBreakpoint: "lg",
      },
      {
        width: 1024,
      },
    );

    expect(getMobileMenuToggle()).toBeVisible();

    setViewport(1280);

    await waitFor(() => {
      expect(getSidebarToggle()).toBeVisible();
    });
  });

  it("preserves application content during resizing", () => {
    renderLayout();

    for (const width of [390, 768, 900, 1440]) {
      setViewport(width);

      expect(
        screen.getByRole("heading", {
          name: "Application Content",
        }),
      ).toBeInTheDocument();
    }
  });
});

/* =========================================================
 * 30. Navigation ownership
 * ======================================================= */

describe("AppLayout — navigation ownership", () => {
  it("uses React Router when no external navigation owner exists", async () => {
    const { user } = renderLayout();

    await user.click(getSidebarLink(/^Projects$/i));

    expectCurrentPath("/projects");
  });

  it("delegates navigation to an external callback", async () => {
    const onNavigate = vi.fn();

    const { user } = renderLayout({
      onNavigate,
    });

    await user.click(getSidebarLink(/^Projects$/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expect(onNavigate.mock.calls[0][0]).toBe("/projects");

    expectCurrentPath("/dashboard");
  });

  it("delegates mobile navigation to the same owner", async () => {
    const onNavigate = vi.fn();

    const { user } = renderLayout(
      {
        onNavigate,
      },
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.click(getDrawerLink(/^Projects$/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expect(onNavigate.mock.calls[0][0]).toBe("/projects");

    expectCurrentPath("/dashboard");
  });

  it("uses the latest navigation callback after rerendering", async () => {
    const firstCallback = vi.fn();

    const secondCallback = vi.fn();

    const { user, rerenderLayout } = renderLayout({
      onNavigate: firstCallback,
    });

    rerenderLayout({
      onNavigate: secondCallback,
    });

    await user.click(getSidebarLink(/^Projects$/i));

    expect(firstCallback).not.toHaveBeenCalled();

    expect(secondCallback).toHaveBeenCalledTimes(1);
  });

  it("does not call the navigation owner during sidebar collapse", async () => {
    const onNavigate = vi.fn();

    const { user } = renderLayout({
      onNavigate,
    });

    await user.click(getSidebarToggle());

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 31. Navigation callback vetoes
 * ======================================================= */

describe("AppLayout — navigation callback vetoes", () => {
  it("prevents navigation when the external callback returns false", async () => {
    const onNavigate = vi.fn(() => false);

    const { user } = renderLayout({
      onNavigate,
    });

    const previousKey = getCurrentLocationKey();

    await user.click(getSidebarLink(/^Projects$/i));

    expectCurrentPath("/dashboard");

    expect(getCurrentLocationKey()).toBe(previousKey);
  });

  it("preserves the mobile drawer after a navigation veto", async () => {
    const onNavigate = vi.fn(() => false);

    const { user } = renderLayout(
      {
        onNavigate,
      },
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.click(getDrawerLink(/^Projects$/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expectCurrentPath("/dashboard");

    expectDrawerOpen();
  });

  it("supports a subsequent navigation request after a veto", async () => {
    const onNavigate = vi
      .fn()
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);

    const { user } = renderLayout({
      onNavigate,
    });

    await user.click(getSidebarLink(/^Projects$/i));

    await user.click(getSidebarLink(/^Projects$/i));

    expect(onNavigate).toHaveBeenCalledTimes(2);
  });
});

/* =========================================================
 * 32. Duplicate navigation prevention
 * ======================================================= */

describe("AppLayout — duplicate navigation prevention", () => {
  it("reports a single callback for a desktop navigation event", async () => {
    const onNavigate = vi.fn();

    const { user } = renderLayout({
      onNavigate,
    });

    await user.click(getSidebarLink(/^Projects$/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("reports a single callback for a mobile navigation event", async () => {
    const onNavigate = vi.fn();

    const { user } = renderLayout(
      {
        onNavigate,
      },
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.click(getDrawerLink(/^Projects$/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("does not navigate when an item receives focus", () => {
    const onNavigate = vi.fn();

    renderLayout({
      onNavigate,
    });

    act(() => {
      getSidebarLink(/^Projects$/i).focus();
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not navigate when an item is hovered", async () => {
    const onNavigate = vi.fn();

    const { user } = renderLayout({
      onNavigate,
    });

    await user.hover(getSidebarLink(/^Projects$/i));

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("preserves native modified-click behavior", () => {
    const onNavigate = vi.fn();

    renderLayout({
      onNavigate,
    });

    let preventedByComponent;

    function suppressNativeNavigation(event) {
      preventedByComponent = event.defaultPrevented;

      event.preventDefault();
    }

    document.addEventListener(
      "click",

      suppressNativeNavigation,
    );

    try {
      fireEvent.click(getSidebarLink(/^Projects$/i), {
        button: 0,

        ctrlKey: true,
      });
    } finally {
      document.removeEventListener(
        "click",

        suppressNativeNavigation,
      );
    }

    expect(preventedByComponent).toBe(false);

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 33. Footer integration
 * ======================================================= */

describe("AppLayout — Footer integration", () => {
  it("passes application metadata to Footer", () => {
    renderLayout({
      version: "2.0.0",

      build: "20261210",

      environment: "development",

      showEnvironment: true,
    });

    expect(getFooter()).toHaveTextContent("2.0.0");

    expect(getFooter()).toHaveTextContent("20261210");
  });

  it("passes verified backend and CAD statuses", () => {
    const checkedAt = Date.now();

    renderLayout({
      backendStatus: {
        status: "operational",

        verified: true,

        checkedAt,
      },

      cadStatus: {
        status: "degraded",

        verified: true,

        checkedAt,
      },
    });

    expect(screen.getByTestId(FOOTER_TEST_IDS.backend)).toHaveTextContent(
      /operational/i,
    );

    expect(screen.getByTestId(FOOTER_TEST_IDS.cadEngine)).toHaveTextContent(
      /degraded/i,
    );
  });

  it("does not claim native CAD availability without verification", () => {
    renderLayout({
      cadStatus: undefined,
    });

    expect(screen.getByTestId(FOOTER_TEST_IDS.cadEngine)).toHaveTextContent(
      /unknown/i,
    );
  });

  it("passes registered footer links", () => {
    renderLayout();

    expect(getFooterLink(/^Help Center$/i)).toHaveAttribute("href", "/help");
  });

  it("supports Footer navigation", async () => {
    const { user } = renderLayout();

    await user.click(getFooterLink(/^Help Center$/i));

    expectCurrentPath("/help");
  });

  it("rejects unregistered footer links", () => {
    renderLayout({
      registeredPaths: ["/dashboard"],
    });

    expect(
      within(getFooter()).queryByRole("link", {
        name: /^Help Center$/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("honors footer navigation callback vetoes", async () => {
    const onNavigate = vi.fn(() => false);

    const { user } = renderLayout({
      onNavigate,
    });

    await user.click(getFooterLink(/^Help Center$/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expectCurrentPath("/dashboard");
  });

  it("renders custom Footer content", () => {
    renderLayout({
      footerContent: <span>Jewellery Manufacturing Workspace</span>,
    });

    expect(getFooter()).toHaveTextContent("Jewellery Manufacturing Workspace");
  });

  it("updates browser connectivity through Footer", () => {
    renderLayout();

    setBrowserOnline(false);

    expect(screen.getByTestId(FOOTER_TEST_IDS.connectivity)).toHaveTextContent(
      /offline/i,
    );

    setBrowserOnline(true);

    expect(screen.getByTestId(FOOTER_TEST_IDS.connectivity)).toHaveTextContent(
      /online/i,
    );
  });
});

/* =========================================================
 * 34. AppLayoutContext
 * ======================================================= */

describe("AppLayout — context integration", () => {
  it("provides the layout context to descendants", () => {
    renderLayout();

    const context = JSON.parse(
      screen.getByTestId(TEST_IDS.context).textContent,
    );

    expect(context.variant).toBe("standard");

    expect(context.hasNavigation).toBe(true);
  });

  it("provides the optional layout context", () => {
    renderLayout();

    expect(screen.getByTestId(TEST_IDS.optionalContext)).toHaveTextContent(
      "available",
    );
  });

  it("returns an empty optional context outside the provider", () => {
    render(<OptionalContextProbe />);

    expect(screen.getByTestId(TEST_IDS.optionalContext)).toHaveTextContent(
      "unavailable",
    );
  });

  it("rejects required context usage outside the provider", () => {
    function InvalidContextConsumer() {
      useAppLayout();

      return null;
    }

    expect(() => {
      render(<InvalidContextConsumer />);
    }).toThrow();
  });

  it("updates the context when the layout variant changes", () => {
    const { rerenderLayout } = renderLayout();

    rerenderLayout({
      variant: "workspace",
    });

    const context = JSON.parse(
      screen.getByTestId(TEST_IDS.context).textContent,
    );

    expect(context.variant).toBe("workspace");
  });

  it("supports navigation through the context", async () => {
    const { user } = renderLayout();

    await user.click(screen.getByTestId(TEST_IDS.contextNavigate));

    expectCurrentPath("/projects");
  });

  it("updates the context after route changes", async () => {
    const { user } = renderLayout();

    await user.click(getSidebarLink(/^Projects$/i));

    const context = JSON.parse(
      screen.getByTestId(TEST_IDS.context).textContent,
    );

    expect(context.pathname).toBe("/projects");
  });

  it("applies registered route validation to context navigation", async () => {
    const { user } = renderLayout({
      registeredPaths: ["/dashboard"],
    });

    await user.click(screen.getByTestId(TEST_IDS.contextNavigate));

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 35. React Router Outlet
 * ======================================================= */

describe("AppLayout — React Router Outlet", () => {
  it("renders the dashboard through Outlet", () => {
    renderLayout(
      {},
      {
        useOutlet: true,
      },
    );

    expect(
      within(getLayoutContent()).getByRole("heading", {
        name: "Dashboard Page",
      }),
    ).toBeInTheDocument();
  });

  it("updates Outlet content after navigation", async () => {
    const { user } = renderLayout(
      {},
      {
        useOutlet: true,
      },
    );

    await user.click(getSidebarLink(/^Projects$/i));

    expect(
      within(getLayoutContent()).getByRole("heading", {
        name: "Projects Page",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Dashboard Page",
      }),
    ).not.toBeInTheDocument();
  });

  it("renders a nested CAD workspace route", () => {
    renderLayout(
      {},
      {
        useOutlet: true,

        initialPath: "/workspace/rings",
      },
    );

    expect(
      within(getLayoutContent()).getByRole("heading", {
        name: "Ring Designer Page",
      }),
    ).toBeInTheDocument();
  });

  it("preserves the application shell during route transitions", async () => {
    const { user } = renderLayout(
      {},
      {
        useOutlet: true,
      },
    );

    const originalHeader = getHeader();

    const originalLayout = getLayout();

    await user.click(getSidebarLink(/^Projects$/i));

    expect(getHeader()).toBe(originalHeader);

    expect(getLayout()).toBe(originalLayout);
  });

  it("preserves sidebar collapse state during Outlet navigation", async () => {
    const { user } = renderLayout(
      {},
      {
        useOutlet: true,
      },
    );

    await user.click(getSidebarToggle());

    await user.click(getSidebarLink(/Projects/i));

    expectSidebarCollapsed(true);

    expect(
      screen.getByRole("heading", {
        name: "Projects Page",
      }),
    ).toBeInTheDocument();
  });

  it("prioritizes explicit children over Outlet content", () => {
    renderLayout(
      {
        children: <h1>Explicit Layout Content</h1>,
      },
      {
        useOutlet: true,
      },
    );

    expect(
      screen.getByRole("heading", {
        name: "Explicit Layout Content",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Dashboard Page",
      }),
    ).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 36. Centralized Material UI theme integration
 * ======================================================= */

describe("AppLayout — centralized theme integration", () => {
  it("renders using the production JewelCAD theme provider", () => {
    renderLayout();

    const integration = JSON.parse(
      screen.getByTestId(TEST_IDS.themeIntegration).textContent,
    );

    expect(integration).toEqual({
      hasJewelCad: true,

      hasLayout: true,

      hasWorkspace: true,
    });
  });

  it("supports the centralized light theme", async () => {
    const { user } = renderLayout();

    await user.click(
      screen.getByRole("button", {
        name: "Test theme light",
      }),
    );

    expect(screen.getByTestId(TEST_IDS.resolvedTheme)).toHaveTextContent(
      "light",
    );
  });

  it("supports the centralized dark theme", async () => {
    const { user } = renderLayout();

    await user.click(
      screen.getByRole("button", {
        name: "Test theme dark",
      }),
    );

    expect(screen.getByTestId(TEST_IDS.resolvedTheme)).toHaveTextContent(
      "dark",
    );
  });

  it("supports system theme mode", async () => {
    const { user } = renderLayout();

    await user.click(
      screen.getByRole("button", {
        name: "Test theme system",
      }),
    );

    expect(screen.getByTestId(TEST_IDS.themeMode)).toHaveTextContent("system");
  });

  it("responds to system dark-mode changes", async () => {
    const { user } = renderLayout();

    await user.click(
      screen.getByRole("button", {
        name: "Test theme system",
      }),
    );

    setSystemDarkMode(true);

    await waitFor(() => {
      expect(screen.getByTestId(TEST_IDS.resolvedTheme)).toHaveTextContent(
        "dark",
      );
    });

    setSystemDarkMode(false);

    await waitFor(() => {
      expect(screen.getByTestId(TEST_IDS.resolvedTheme)).toHaveTextContent(
        "light",
      );
    });
  });

  it("preserves navigation after theme switching", async () => {
    const { user } = renderLayout();

    await user.click(
      screen.getByRole("button", {
        name: "Test theme light",
      }),
    );

    await user.click(getSidebarLink(/^Projects$/i));

    expectCurrentPath("/projects");

    await user.click(
      screen.getByRole("button", {
        name: "Test theme dark",
      }),
    );

    expectCurrentPath("/projects");
  });

  it("preserves collapsed sidebar state after theme switching", async () => {
    const { user } = renderLayout();

    await user.click(getSidebarToggle());

    await user.click(
      screen.getByRole("button", {
        name: "Test theme light",
      }),
    );

    expectSidebarCollapsed(true);

    await user.click(
      screen.getByRole("button", {
        name: "Test theme dark",
      }),
    );

    expectSidebarCollapsed(true);
  });

  it("preserves the centralized theme metadata after mode changes", async () => {
    const { user } = renderLayout();

    for (const mode of ["light", "dark", "system"]) {
      await user.click(
        screen.getByRole("button", {
          name: `Test theme ${mode}`,
        }),
      );

      const integration = JSON.parse(
        screen.getByTestId(TEST_IDS.themeIntegration).textContent,
      );

      expect(integration.hasJewelCad).toBe(true);

      expect(integration.hasWorkspace).toBe(true);
    }
  });
});

/* =========================================================
 * 37. Layout dimensions
 * ======================================================= */

describe("AppLayout — layout dimensions", () => {
  it("renders using centralized default dimensions", () => {
    renderLayout();

    expect(getLayout()).toBeInTheDocument();

    expect(getDesktopSidebar()).toBeInTheDocument();
  });

  it("accepts custom layout dimensions", () => {
    renderLayout({
      dimensions: {
        sidebarWidth: 280,

        collapsedSidebarWidth: 80,

        headerHeight: 72,

        mobileHeaderHeight: 64,
      },
    });

    expect(getLayout()).toBeInTheDocument();
  });

  it("accepts custom content padding", () => {
    renderLayout({
      contentPadding: {
        xs: 1,

        sm: 2,

        lg: 4,
      },
    });

    expect(getLayoutContent()).toBeInTheDocument();
  });

  it("supports zero-padding workspace content", () => {
    renderLayout({
      variant: "workspace",

      contentPadding: 0,
    });

    expect(getLayoutContent()).toBeInTheDocument();
  });

  it("supports custom content styling", () => {
    renderLayout({
      contentSx: {
        minWidth: 0,
      },

      contentInnerSx: {
        maxWidth: "100%",
      },
    });

    expect(getLayoutContent()).toBeInTheDocument();
  });

  it.todo(
    "verifies computed expanded and collapsed sidebar widths in Playwright",
  );

  it.todo(
    "verifies centralized header and footer dimensions in a real browser",
  );

  it.todo("verifies CAD workspace viewport sizing and overflow");

  it.todo("verifies content padding across production breakpoints");
});

/* =========================================================
 * 38. Keyboard accessibility
 * ======================================================= */

describe("AppLayout — keyboard accessibility", () => {
  it("provides accessible sidebar navigation links", () => {
    renderLayout();

    const links = within(getDesktopSidebar()).getAllByRole("link");

    for (const link of links) {
      expect(link).toHaveAccessibleName();
    }
  });

  it("provides an accessible sidebar toggle", () => {
    renderLayout();

    expect(getSidebarToggle()).toHaveAccessibleName();
  });

  it("supports keyboard sidebar collapse", async () => {
    const { user } = renderLayout();

    act(() => {
      getSidebarToggle().focus();
    });

    await user.keyboard("{Enter}");

    expectSidebarCollapsed(true);
  });

  it("supports keyboard navigation using Enter", async () => {
    const { user } = renderLayout();

    act(() => {
      getSidebarLink(/^Projects$/i).focus();
    });

    await user.keyboard("{Enter}");

    expectCurrentPath("/projects");
  });

  it("supports keyboard opening of the mobile drawer", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    act(() => {
      getMobileMenuToggle().focus();
    });

    await user.keyboard("{Enter}");

    await waitFor(() => {
      expectDrawerOpen();
    });
  });

  it("supports keyboard closing of the mobile drawer", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.keyboard("{Escape}");

    await expectDrawerClosed();
  });

  it("does not introduce positive tabindex values", () => {
    renderLayout();

    const elements = getLayout().querySelectorAll("[tabindex]");

    for (const element of elements) {
      expect(Number(element.getAttribute("tabindex"))).toBeLessThanOrEqual(0);
    }
  });

  it("provides unique DOM identifiers within the layout", () => {
    renderLayout();

    const identifiers = [...getLayout().querySelectorAll("[id]")].map(
      (element) => element.id,
    );

    expect(new Set(identifiers).size).toBe(identifiers.length);
  });
});

/* =========================================================
 * 39. Skip navigation
 * ======================================================= */

describe("AppLayout — skip navigation", () => {
  it("renders a skip navigation link", () => {
    renderLayout();

    expect(
      screen.getByRole("link", {
        name: /skip.*content/i,
      }),
    ).toBeInTheDocument();
  });

  it("supports disabling the skip navigation link", () => {
    renderLayout({
      showSkipLink: false,
    });

    expect(
      screen.queryByRole("link", {
        name: /skip.*content/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("focuses the application content after skip-link activation", async () => {
    const { user } = renderLayout();

    const skipLink = screen.getByRole("link", {
      name: /skip.*content/i,
    });

    act(() => {
      skipLink.focus();
    });

    await user.keyboard("{Enter}");

    expect(getLayoutContent()).toHaveFocus();
  });

  it("provides a programmatically focusable content container", () => {
    renderLayout();

    expect(getLayoutContent()).toHaveAttribute("tabindex", "-1");
  });

  it("provides a valid skip-link target", () => {
    renderLayout();

    const skipLink = screen.getByRole("link", {
      name: /skip.*content/i,
    });

    const href = skipLink.getAttribute("href");

    expect(href).toMatch(/^#/);

    expect(document.getElementById(href.slice(1))).toBe(getLayoutContent());
  });
});

/* =========================================================
 * 40. Focus management
 * ======================================================= */

describe("AppLayout — focus management", () => {
  it("moves focus into an opened mobile drawer", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await waitFor(() => {
      expect(getDrawerPaper()).toContainElement(document.activeElement);
    });
  });

  it("restores focus to the mobile menu trigger after closing", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    const trigger = getMobileMenuToggle();

    await openMobileDrawer(user);

    await user.keyboard("{Escape}");

    await expectDrawerClosed();

    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });

  it("keeps keyboard focus within an open modal drawer", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    for (let index = 0; index < 15; index += 1) {
      await user.tab();

      expect(getDrawerPaper()).toContainElement(document.activeElement);
    }
  });

  it("preserves focus after sidebar collapse", async () => {
    const { user } = renderLayout();

    const toggle = getSidebarToggle();

    await user.click(toggle);

    expect(toggle).toHaveFocus();
  });

  it("preserves navigation focus after theme changes initiated externally", () => {
    const { rerenderLayout } = renderLayout();

    const link = getSidebarLink(/^Projects$/i);

    act(() => {
      link.focus();
    });

    rerenderLayout({
      themeMode: "light",
    });

    expect(link).toHaveFocus();
  });
});

/* =========================================================
 * 41. RTL compatibility
 * ======================================================= */

describe("AppLayout — RTL compatibility", () => {
  it("uses the centralized RTL theme", () => {
    renderLayout(
      {},
      {
        direction: "rtl",
      },
    );

    expect(screen.getByTestId(TEST_IDS.themeDirection)).toHaveTextContent(
      "rtl",
    );
  });

  it("preserves desktop navigation in RTL", async () => {
    const { user } = renderLayout(
      {},
      {
        direction: "rtl",
      },
    );

    await user.click(getSidebarLink(/^Projects$/i));

    expectCurrentPath("/projects");
  });

  it("preserves sidebar collapse behavior in RTL", async () => {
    const { user } = renderLayout(
      {},
      {
        direction: "rtl",
      },
    );

    await user.click(getSidebarToggle());

    expectSidebarCollapsed(true);
  });

  it("preserves mobile drawer navigation in RTL", async () => {
    const { user } = renderLayout(
      {},
      {
        width: 390,

        direction: "rtl",
      },
    );

    await openMobileDrawer(user);

    await user.click(getDrawerLink(/^Projects$/i));

    expectCurrentPath("/projects");

    await expectDrawerClosed();
  });

  it("preserves skip navigation in RTL", async () => {
    const { user } = renderLayout(
      {},
      {
        direction: "rtl",
      },
    );

    const skipLink = screen.getByRole("link", {
      name: /skip.*content/i,
    });

    act(() => {
      skipLink.focus();
    });

    await user.keyboard("{Enter}");

    expect(getLayoutContent()).toHaveFocus();
  });

  it.todo(
    "verifies physical sidebar and drawer positioning with the production RTL styling engine",
  );
});

/* =========================================================
 * 42. Reduced motion
 * ======================================================= */

describe("AppLayout — reduced motion", () => {
  it("supports explicit reduced-motion configuration", () => {
    renderLayout({
      reducedMotion: true,
    });

    expect(getLayout()).toBeInTheDocument();
  });

  it("supports the system reduced-motion preference", () => {
    systemReducedMotion = true;

    renderLayout({
      reducedMotion: undefined,
    });

    expect(getLayout()).toBeInTheDocument();
  });

  it("preserves sidebar interactions with reduced motion", async () => {
    const { user } = renderLayout({
      reducedMotion: true,
    });

    await user.click(getSidebarToggle());

    expectSidebarCollapsed(true);
  });

  it("preserves drawer interactions with reduced motion", async () => {
    const { user } = renderLayout(
      {
        reducedMotion: true,
      },
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.keyboard("{Escape}");

    await expectDrawerClosed();
  });

  it("preserves navigation after system motion preference changes", async () => {
    const { user } = renderLayout({
      reducedMotion: undefined,
    });

    setSystemReducedMotion(true);

    await user.click(getSidebarLink(/^Projects$/i));

    expectCurrentPath("/projects");

    setSystemReducedMotion(false);

    expect(getLayout()).toBeInTheDocument();
  });

  it.todo(
    "verifies computed production transition durations with reduced-motion browser emulation",
  );
});

/* =========================================================
 * 43. Defensive input handling
 * ======================================================= */

describe("AppLayout — defensive input handling", () => {
  it.each([null, "", "invalid", 123, {}, []])(
    "handles invalid layout variant %s",
    (variant) => {
      renderLayout({
        variant,
      });

      expect(getLayout()).toBeInTheDocument();
    },
  );

  it.each([null, false, "", 123, {}])(
    "handles invalid navigation configuration %s",
    (navigationGroups) => {
      renderLayout({
        navigationGroups,
      });

      expect(getLayoutContent()).toBeInTheDocument();
    },
  );

  it("handles malformed navigation groups", () => {
    renderLayout({
      navigationGroups: [null, false, {}, NAVIGATION_GROUPS[0]],
    });

    expect(getLayout()).toBeInTheDocument();
  });

  it("handles malformed navigation items", () => {
    renderLayout({
      navigationGroups: [
        {
          id: "malformed-group",

          label: "Malformed Group",

          items: [null, false, {}, NAVIGATION_GROUPS[0].items[0]],
        },
      ],
    });

    expect(getSidebarLink(/^Dashboard$/i)).toBeInTheDocument();
  });

  it("handles malformed registered paths", () => {
    renderLayout({
      registeredPaths: [null, false, {}, 123, "/dashboard"],
    });

    expect(getSidebarLink(/^Dashboard$/i)).toBeInTheDocument();
  });

  it("handles missing optional user information", () => {
    renderLayout({
      user: undefined,

      currentUser: undefined,
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles missing notification data", () => {
    renderLayout({
      notifications: undefined,
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles invalid layout dimensions without crashing", () => {
    renderLayout({
      dimensions: {
        sidebarWidth: -1,

        collapsedSidebarWidth: Number.NaN,

        headerHeight: Number.POSITIVE_INFINITY,
      },
    });

    expect(getLayout()).toBeInTheDocument();
  });

  it("handles missing navigation callbacks", async () => {
    const { user } = renderLayout({
      onNavigate: undefined,

      onSidebarCollapsedChange: undefined,

      onMobileDrawerOpenChange: undefined,
    });

    await user.click(getSidebarLink(/^Projects$/i));

    expectCurrentPath("/projects");
  });
});

/* =========================================================
 * 44. Security regression
 *
 * These tests validate client-side navigation restrictions.
 * They do not replace backend authorization.
 * ======================================================= */

describe("AppLayout — security regression", () => {
  const unsafePaths = [
    "https://example.com",

    "http://example.com",

    "//example.com",

    ["java", "script:alert(1)"].join(""),

    "data:text/html,test",

    "/workspace/../settings",

    "/workspace/./settings",

    "/%2e%2e/settings",

    "/%2F%2Fexample.com",

    "/dashboard?redirect=external",

    "/dashboard#external",

    "/dashboard\\settings",

    "/dashboard//settings",

    "/dashboard settings",

    "/dashboard\nsettings",
  ];

  it.each(unsafePaths)("rejects unsafe navigation destination %s", (path) => {
    expect(normalizeNavigationPath(path)).toBeNull();

    renderLayout({
      navigationGroups: [
        {
          id: "unsafe-group",

          label: "Unsafe Group",

          items: [
            {
              id: "unsafe-item",

              label: "Unsafe Destination",

              path,

              available: true,

              registered: true,
            },
          ],
        },
      ],

      registeredPaths: [path],
    });

    expectNoNavigableDestination(getDesktopSidebar(), path);
  });

  it("does not allow item metadata to bypass route registration", () => {
    renderLayout({
      navigationGroups: [
        {
          id: "forged-group",

          label: "Forged Group",

          items: [
            {
              id: "forged-item",

              label: "Forged Module",

              path: "/unregistered",

              available: true,

              registered: true,

              registeredRoute: true,

              disabled: false,
            },
          ],
        },
      ],

      registeredPaths: ["/dashboard"],
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/unregistered");
  });

  it("does not allow item metadata to bypass role restrictions", () => {
    renderLayout({
      navigationGroups: [
        {
          id: "restricted-group",

          label: "Restricted Group",

          items: [
            {
              id: "restricted-item",

              label: "Restricted Administration",

              path: "/users",

              allowedRoles: ["admin"],

              available: true,

              roleAllowed: true,
            },
          ],
        },
      ],

      currentRoles: DESIGNER_ROLES,
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/users");
  });

  it("does not allow item metadata to bypass feature restrictions", () => {
    renderLayout({
      navigationGroups: [
        {
          id: "feature-group",

          label: "Feature Group",

          items: [
            {
              id: "feature-item",

              label: "Restricted Feature",

              path: "/gemstones",

              feature: "gemstoneLibrary",

              available: true,

              featureEnabled: true,
            },
          ],
        },
      ],

      featureFlags: {
        ...FEATURE_FLAGS,

        gemstoneLibrary: false,
      },
    });

    expectNoNavigableDestination(getDesktopSidebar(), "/gemstones");
  });

  it("renders HTML-like application names as plain text", () => {
    const applicationName = "<img src=x onerror=alert(1)>";

    renderLayout({
      applicationName,
    });

    expect(getHeader()).toHaveTextContent(applicationName);

    expect(getLayout().querySelector("img[onerror]")).toBeNull();
  });

  it("renders HTML-like navigation labels as plain text", () => {
    const label = "<script>test</script>";

    renderLayout({
      navigationGroups: [
        {
          id: "escaped-group",

          label: "Escaped Group",

          items: [
            {
              id: "escaped-item",

              label,

              path: "/dashboard",
            },
          ],
        },
      ],
    });

    expect(getSidebarLink(label)).toHaveTextContent(label);

    expect(getLayout().querySelector("script")).toBeNull();
  });

  it("rejects unsafe footer destinations", () => {
    renderLayout({
      footerLinks: [
        {
          id: "unsafe-footer",

          label: "Unsafe Footer Link",

          path: ["java", "script:alert(1)"].join(""),
        },
      ],
    });

    expect(
      within(getFooter()).queryByRole("link", {
        name: "Unsafe Footer Link",
      }),
    ).not.toBeInTheDocument();
  });

  it("does not advertise verified CAD availability from browser connectivity", () => {
    renderLayout({
      cadStatus: undefined,
    });

    setBrowserOnline(true);

    expect(screen.getByTestId(FOOTER_TEST_IDS.cadEngine)).toHaveTextContent(
      /unknown/i,
    );
  });

  it("does not mutate feature configuration", () => {
    const original = {
      ...FEATURE_FLAGS,
    };

    renderLayout();

    expect(FEATURE_FLAGS).toEqual(original);
  });

  it("does not mutate role configuration", () => {
    renderLayout();

    expect(DESIGNER_ROLES).toEqual(["designer"]);
  });
});

/* =========================================================
 * 45. Lifecycle cleanup
 * ======================================================= */

describe("AppLayout — lifecycle cleanup", () => {
  it("removes media-query subscriptions after unmounting", () => {
    const initialListenerCount = getMediaListenerCount();

    const { unmount } = renderLayout();

    expect(getMediaListenerCount()).toBeGreaterThan(initialListenerCount);

    unmount();

    expect(getMediaListenerCount()).toBe(initialListenerCount);
  });

  it("does not accumulate media listeners after remounting", () => {
    const initialListenerCount = getMediaListenerCount();

    for (let index = 0; index < 3; index += 1) {
      const { unmount } = renderLayout();

      unmount();
    }

    expect(getMediaListenerCount()).toBe(initialListenerCount);
  });

  it("removes browser connectivity listeners after unmounting", () => {
    const addListenerSpy = vi.spyOn(window, "addEventListener");

    const removeListenerSpy = vi.spyOn(window, "removeEventListener");

    const { unmount } = renderLayout();

    const subscriptions = addListenerSpy.mock.calls.filter(
      ([eventName]) => eventName === "online" || eventName === "offline",
    );

    expect(subscriptions.length).toBeGreaterThanOrEqual(2);

    unmount();

    for (const [eventName, listener] of subscriptions) {
      expect(
        removeListenerSpy.mock.calls.some(
          ([removedEvent, removedListener]) =>
            removedEvent === eventName && removedListener === listener,
        ),
      ).toBe(true);
    }
  });

  it("removes the mobile drawer portal after unmounting", async () => {
    const { user, unmount } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    unmount();

    expect(queryDrawerPaper()).not.toBeInTheDocument();
  });

  it("restores body overflow after an open drawer unmounts", async () => {
    const originalOverflow = document.body.style.overflow;

    const { user, unmount } = renderLayout(
      {},
      {
        width: 390,
      },
    );

    await openMobileDrawer(user);

    unmount();

    expect(document.body.style.overflow).toBe(originalOverflow);
  });

  it("does not invoke navigation callbacks after unmounting", () => {
    const onNavigate = vi.fn();

    const { unmount } = renderLayout({
      onNavigate,
    });

    unmount();

    setViewport(390);

    setSystemDarkMode(true);

    setBrowserOnline(false);

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 46. React StrictMode
 * ======================================================= */

describe("AppLayout — React StrictMode", () => {
  it("renders a single application layout", () => {
    renderLayout(
      {},
      {
        strict: true,
      },
    );

    expect(screen.getAllByTestId(APP_LAYOUT_TEST_IDS.root)).toHaveLength(1);
  });

  it("renders a single Header", () => {
    renderLayout(
      {},
      {
        strict: true,
      },
    );

    expect(screen.getAllByTestId(HEADER_TEST_IDS.root)).toHaveLength(1);
  });

  it("renders a single Footer", () => {
    renderLayout(
      {},
      {
        strict: true,
      },
    );

    expect(screen.getAllByTestId(FOOTER_TEST_IDS.root)).toHaveLength(1);
  });

  it("does not duplicate navigation items", () => {
    renderLayout(
      {},
      {
        strict: true,
      },
    );

    expect(
      within(getDesktopSidebar()).getAllByRole("link", {
        name: /^Dashboard$/i,
      }),
    ).toHaveLength(1);
  });

  it("reports navigation callbacks once per interaction", async () => {
    const onNavigate = vi.fn();

    const { user } = renderLayout(
      {
        onNavigate,
      },
      {
        strict: true,
      },
    );

    await user.click(getSidebarLink(/^Projects$/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("reports sidebar state changes once per interaction", async () => {
    const onSidebarCollapsedChange = vi.fn();

    const { user } = renderLayout(
      {
        onSidebarCollapsedChange,
      },
      {
        strict: true,
      },
    );

    await user.click(getSidebarToggle());

    expect(onSidebarCollapsedChange).toHaveBeenCalledTimes(1);

    expectSidebarCollapsed(true);
  });

  it("reports mobile drawer opening once per interaction", async () => {
    const onMobileDrawerOpenChange = vi.fn();

    const { user } = renderLayout(
      {
        onMobileDrawerOpenChange,
      },
      {
        strict: true,

        width: 390,
      },
    );

    await openMobileDrawer(user);

    expect(onMobileDrawerOpenChange).toHaveBeenCalledTimes(1);
  });

  it("does not duplicate mobile navigation callbacks", async () => {
    const onNavigate = vi.fn();

    const { user } = renderLayout(
      {
        onNavigate,
      },
      {
        strict: true,

        width: 390,
      },
    );

    await openMobileDrawer(user);

    await user.click(getDrawerLink(/^Projects$/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("preserves centralized theme switching", async () => {
    const { user } = renderLayout(
      {},
      {
        strict: true,
      },
    );

    await user.click(
      screen.getByRole("button", {
        name: "Test theme light",
      }),
    );

    expect(screen.getByTestId(TEST_IDS.resolvedTheme)).toHaveTextContent(
      "light",
    );
  });

  it("cleans up media subscriptions after StrictMode unmounting", () => {
    const initialListenerCount = getMediaListenerCount();

    const { unmount } = renderLayout(
      {},
      {
        strict: true,
      },
    );

    unmount();

    expect(getMediaListenerCount()).toBe(initialListenerCount);
  });
});

/* =========================================================
 * 47. Final integration regression
 * ======================================================= */

describe("AppLayout — final integration regression", () => {
  it.each([
    {
      variant: "standard",

      width: 1440,

      direction: "ltr",

      mode: "light",
    },

    {
      variant: "standard",

      width: 1920,

      direction: "rtl",

      mode: "dark",
    },

    {
      variant: "workspace",

      width: 1280,

      direction: "ltr",

      mode: "dark",
    },

    {
      variant: "workspace",

      width: 390,

      direction: "rtl",

      mode: "light",
    },

    {
      variant: "standard",

      width: 375,

      direction: "ltr",

      mode: "system",
    },
  ])(
    "preserves layout integration for $variant at $width px using $direction/$mode",
    async ({
      variant,

      width,

      direction,

      mode,
    }) => {
      const { user } = renderLayout(
        {
          variant,
        },
        {
          width,

          direction,
        },
      );

      await user.click(
        screen.getByRole("button", {
          name: `Test theme ${mode}`,
        }),
      );

      expect(getLayout()).toBeInTheDocument();

      expect(getHeader()).toBeInTheDocument();

      expect(getFooter()).toBeInTheDocument();

      if (width < 900) {
        await openMobileDrawer(user);

        await user.click(getDrawerLink(/^Projects$/i));

        await expectDrawerClosed();
      } else {
        await user.click(getSidebarLink(/^Projects$/i));
      }

      expectCurrentPath("/projects");
    },
  );

  it("preserves role restrictions after theme and viewport changes", async () => {
    const { user } = renderLayout();

    await user.click(
      screen.getByRole("button", {
        name: "Test theme dark",
      }),
    );

    expectNoNavigableDestination(getDesktopSidebar(), "/users");

    setViewport(390);

    await openMobileDrawer(user);

    expectNoNavigableDestination(getDrawerPaper(), "/users");

    expectNoNavigableDestination(getDrawerPaper(), "/administration");
  });

  it("preserves the application shell after repeated route changes", async () => {
    const { user } = renderLayout(
      {},
      {
        useOutlet: true,
      },
    );

    const originalLayout = getLayout();

    for (const [name, path] of [
      [/^Projects$/i, "/projects"],

      [/^CAD Workspace$/i, "/workspace"],

      [/^Ring Designer$/i, "/workspace/rings"],

      [/^Settings$/i, "/settings"],

      [/^Dashboard$/i, "/dashboard"],
    ]) {
      await user.click(getSidebarLink(name));

      expectCurrentPath(path);

      expect(getLayout()).toBe(originalLayout);
    }
  });

  it("preserves sidebar persistence and registered navigation after remounting", async () => {
    const { user, unmount } = renderLayout();

    await user.click(getSidebarToggle());

    unmount();

    const nextRender = renderLayout();

    expectSidebarCollapsed(true);

    await nextRender.user.click(getSidebarLink(/Projects/i));

    expectCurrentPath("/projects");
  });

  it("preserves application content when optional shell components are disabled", () => {
    renderLayout({
      showHeader: false,

      showSidebar: false,

      showFooter: false,
    });

    expect(
      screen.getByRole("heading", {
        name: "Application Content",
      }),
    ).toBeInTheDocument();
  });
});

/* =========================================================
 * 48. Real-browser verification backlog
 *
 * JSDOM does not provide a production layout engine.
 * These tests belong to the later Playwright verification
 * phase and must not be reported as completed.
 * ======================================================= */

describe("AppLayout — browser verification backlog", () => {
  it.todo("verifies actual layout geometry at 320px through 2560px");

  it.todo(
    "verifies that the workspace never produces unintended horizontal overflow",
  );

  it.todo("verifies native mobile swipe gestures and drawer transitions");

  it.todo("verifies production light and dark theme contrast ratios");

  it.todo("verifies minimum interactive touch-target dimensions");

  it.todo("verifies keyboard focus visibility across all layout variants");

  it.todo(
    "verifies physical RTL placement of Header, Sidebar, Drawer and Footer",
  );

  it.todo("verifies CAD workspace resizing without losing viewport content");

  it.todo(
    "verifies screen-reader announcements and complete accessibility compliance",
  );

  it.todo(
    "verifies browser history navigation without duplicate history entries",
  );
});

/* =========================================================
 * End of AppLayout.test.jsx
 * ======================================================= */

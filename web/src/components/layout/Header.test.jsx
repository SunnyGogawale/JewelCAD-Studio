/**
 * JewelCAD Studio
 * File: web/src/components/layout/Header.test.jsx
 *
 * Phase 2 — Header Component Testing
 *
 * Frameworks:
 * - Vitest
 * - React Testing Library
 * - React Router
 * - Material UI
 *
 * Navigation, Header and theme implementations remain real.
 * Only browser capabilities and external callback boundaries
 * are controlled by test fixtures.
 */

import React from "react";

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

import { MemoryRouter, useLocation } from "react-router-dom";

import { Provider as ReduxProvider } from "react-redux";

import { createTheme, ThemeProvider } from "@mui/material/styles";

import Header, {
  HEADER_VERSION,
  HEADER_VARIANTS,
  HEADER_TEST_IDS,
  HEADER_DEFAULTS,
  normalizeHeaderPath,
  isRegisteredHeaderPath,
  isHeaderRouteActive,
  createHeaderNavigationConfig,
} from "./Header.jsx";

import {
  DEFAULT_REGISTERED_PATHS,
  APP_NAVIGATION_GROUPS,
  normalizeNavigationPath,
  isRegisteredNavigationPath,
  isNavigationPathActive,
} from "../../config/navigationConfig.js";

import {
  JewelCadThemeProvider,
  useThemeContext,
} from "../../contexts/ThemeContext.jsx";

import appReducer from "../../store/slices/appSlice.js";

import { createIsolatedReduxStore } from "../../test/setup.js";

/* =========================================================
 * 1. Test constants
 * ======================================================= */

const TEST_PATHS = Object.freeze([
  "/dashboard",
  "/projects",
  "/workspace",
  "/workspace/rings",
  "/gemstones",
  "/settings",
  "/users",
]);

const SCRIPT_URL = ["java", "script:alert(1)"].join("");

const TEST_FEATURE_FLAGS = Object.freeze({
  projectManagement: true,
  cadWorkspace: true,
  gemstoneLibrary: true,
  ringDesigner: true,
  authentication: true,
});

const TEST_USER = Object.freeze({
  id: "user-test-001",
  name: "Sunny Designer",
  email: "designer@example.test",
  role: "designer",
  roles: ["designer"],
});

const TEST_NOTIFICATIONS = Object.freeze([
  {
    id: "notification-001",
    title: "Project updated",
    message: "Ring design revision saved.",
    type: "success",
    read: false,
    createdAt: "2026-12-10T05:00:00.000Z",
  },
  {
    id: "notification-002",
    title: "Geometry warning",
    message: "Review the gemstone clearance.",
    type: "warning",
    read: false,
    createdAt: "2026-12-10T04:00:00.000Z",
  },
  {
    id: "notification-003",
    title: "Design reviewed",
    message: "Your design review is complete.",
    type: "info",
    read: true,
    createdAt: "2026-12-10T03:00:00.000Z",
  },
]);

const IDS = Object.freeze({
  root: HEADER_TEST_IDS.root ?? "app-layout-header",

  sidebarToggle: HEADER_TEST_IDS.sidebarToggle ?? "app-layout-sidebar-toggle",

  mobileMenuToggle:
    HEADER_TEST_IDS.mobileMenuToggle ?? "app-layout-mobile-menu-toggle",

  themeSwitcher: HEADER_TEST_IDS.themeSwitcher ?? "app-layout-theme-switcher",

  location: "header-test-current-location",

  theme: "header-test-current-theme",
});

/* =========================================================
 * 2. Navigation fixtures
 *
 * Fixture paths are not registered in the real AppRoutes.
 * ======================================================= */

function createNavigationGroups() {
  return [
    {
      id: "overview",
      label: "Overview",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          path: "/dashboard",
          iconKey: "dashboard",
          exact: true,
          keywords: ["home", "overview"],
        },
        {
          id: "projects",
          label: "Projects",
          path: "/projects",
          iconKey: "projects",
          feature: "projectManagement",
          keywords: ["files", "design"],
          description: "Manage jewellery projects",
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
          path: "/workspace",
          iconKey: "workspace",
          feature: "cadWorkspace",
          keywords: ["cad", "3d", "model"],
          description: "Create jewellery models",
        },
        {
          id: "ring-designer",
          label: "Ring Designer",
          path: "/workspace/rings",
          iconKey: "ring",
          feature: "ringDesigner",
          keywords: ["ring", "shank"],
        },
        {
          id: "gemstones",
          label: "Gemstone Library",
          path: "/gemstones",
          iconKey: "gemstone",
          feature: "gemstoneLibrary",
          keywords: ["diamond", "stone"],
        },
        {
          id: "future-module",
          label: "Future Manufacturing",
          path: "/future-manufacturing",
          iconKey: "manufacturing",
          keywords: ["futuremanufacturing"],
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
          path: "/settings",
          iconKey: "settings",
          keywords: ["preferences"],
        },
        {
          id: "users",
          label: "Users",
          path: "/users",
          iconKey: "users",
          feature: "authentication",
          allowedRoles: ["admin", "owner"],
          keywords: ["accounts", "administration"],
        },
      ],
    },
  ];
}

/* =========================================================
 * 3. Browser capability fixtures
 * ======================================================= */

let viewportWidth = 1440;
let prefersReducedMotion = false;
let prefersDarkMode = false;

const mediaQueryLists = new Set();

function evaluateMediaQuery(query) {
  const expression = String(query).toLowerCase();

  const minimumWidths = [
    ...expression.matchAll(/min-width:\s*(\d+(?:\.\d+)?)px/g),
  ];

  const maximumWidths = [
    ...expression.matchAll(/max-width:\s*(\d+(?:\.\d+)?)px/g),
  ];

  if (minimumWidths.some((match) => viewportWidth < Number(match[1]))) {
    return false;
  }

  if (maximumWidths.some((match) => viewportWidth > Number(match[1]))) {
    return false;
  }

  if (expression.includes("prefers-reduced-motion: reduce")) {
    return prefersReducedMotion;
  }

  if (expression.includes("prefers-reduced-motion: no-preference")) {
    return !prefersReducedMotion;
  }

  if (expression.includes("prefers-color-scheme: dark")) {
    return prefersDarkMode;
  }

  if (expression.includes("prefers-color-scheme: light")) {
    return !prefersDarkMode;
  }

  if (
    expression.includes("forced-colors: active") ||
    expression.includes("prefers-contrast: more")
  ) {
    return false;
  }

  return minimumWidths.length > 0 || maximumWidths.length > 0;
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
          listener(event);
        } else {
          listener.handleEvent?.(event);
        }
      }

      mediaQueryList.onchange?.(event);

      return true;
    },

    refresh() {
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
  };

  mediaQueryLists.add(mediaQueryList);

  return mediaQueryList;
}

function refreshMediaQueries() {
  for (const mediaQueryList of mediaQueryLists) {
    mediaQueryList.refresh();
  }
}

function setViewportWidth(width) {
  act(() => {
    viewportWidth = width;

    window.innerWidth = width;

    refreshMediaQueries();

    window.dispatchEvent(new Event("resize"));
  });
}

function setReducedMotionPreference(value) {
  act(() => {
    prefersReducedMotion = Boolean(value);

    refreshMediaQueries();
  });
}

function setSystemThemePreference(mode) {
  act(() => {
    prefersDarkMode = mode === "dark";

    refreshMediaQueries();
  });
}

class ResizeObserverFixture {
  observe() {}

  unobserve() {}

  disconnect() {}
}

/* =========================================================
 * 4. Test lifecycle
 * ======================================================= */

beforeEach(() => {
  viewportWidth = 1440;

  prefersReducedMotion = false;

  prefersDarkMode = false;

  mediaQueryLists.clear();

  vi.stubGlobal("matchMedia", vi.fn(createMediaQueryList));

  vi.stubGlobal("ResizeObserver", ResizeObserverFixture);

  vi.stubGlobal("innerWidth", viewportWidth);

  window.localStorage.clear();

  window.sessionStorage.clear();
});

afterEach(() => {
  cleanup();

  mediaQueryLists.clear();

  window.localStorage.clear();

  window.sessionStorage.clear();

  vi.restoreAllMocks();

  vi.unstubAllGlobals();
});

/* =========================================================
 * 5. Test providers and render helpers
 * ======================================================= */

function LocationProbe() {
  const location = useLocation();

  return (
    <output data-testid={IDS.location}>
      {location.pathname}
      {location.search}
      {location.hash}
    </output>
  );
}

function ThemeProbe() {
  const context = useThemeContext();

  const mode =
    context.mode ?? context.themeMode ?? context.preferences?.mode ?? "";

  return <output data-testid={IDS.theme}>{mode}</output>;
}

function createHeaderProps(overrides = {}) {
  return {
    applicationName: "JewelCAD Studio",

    navigationGroups: createNavigationGroups(),

    registeredPaths: TEST_PATHS,

    featureFlags: TEST_FEATURE_FLAGS,

    currentRoles: ["designer"],

    enforceRoles: false,

    enforceFeatureFlags: true,

    showUnavailableModules: true,

    sidebarCollapsed: false,

    mobileDrawerOpen: false,

    user: TEST_USER,

    notifications: TEST_NOTIFICATIONS,

    showBrand: true,

    showSidebarToggle: true,

    showSearch: true,

    showBreadcrumbs: true,

    showThemeSwitcher: true,

    showNotifications: true,

    showProfile: true,

    ...overrides,
  };
}

function renderHeader(overrides = {}, options = {}) {
  const {
    initialPath = "/dashboard",
    width = 1440,
    mode = "light",
    direction = "ltr",
  } = options;

  viewportWidth = width;

  window.innerWidth = width;

  const theme = createTheme({
    direction,

    palette: {
      mode,
    },

    transitions: {
      duration: {
        shortest: 0,
        shorter: 0,
        short: 0,
        standard: 0,
        complex: 0,
        enteringScreen: 0,
        leavingScreen: 0,
      },
    },
  });

  const initialProps = createHeaderProps(overrides);

  const store = createIsolatedReduxStore({
    reducer: {
      app: appReducer,
    },
  });

  function createTree(props) {
    return (
      <ReduxProvider store={store}>
        <JewelCadThemeProvider
          direction={direction}
          synchronizeDocument={false}
          synchronizeThemeColor={false}
          enableCssBaseline={false}
        >
          <ThemeProvider theme={theme}>
            <MemoryRouter initialEntries={[initialPath]}>
              <Header {...props} />

              <LocationProbe />

              <ThemeProbe />
            </MemoryRouter>
          </ThemeProvider>
        </JewelCadThemeProvider>
      </ReduxProvider>
    );
  }

  const result = render(createTree(initialProps));

  let currentProps = initialProps;

  return {
    ...result,

    user: userEvent.setup(),

    props: initialProps,

    rerenderHeader(nextProps = {}) {
      currentProps = {
        ...currentProps,
        ...nextProps,
      };

      result.rerender(createTree(currentProps));
    },
  };
}

function getHeader() {
  return screen.getByTestId(IDS.root);
}

function getSidebarToggle() {
  return screen.getByTestId(IDS.sidebarToggle);
}

function getMobileMenuToggle() {
  return screen.getByTestId(IDS.mobileMenuToggle);
}

function getThemeSwitcher() {
  return screen.getByTestId(IDS.themeSwitcher);
}

function getSearchTrigger() {
  return within(getHeader()).getByRole("button", {
    name: /search/i,
  });
}

function getNotificationTrigger() {
  return within(getHeader()).getByRole("button", {
    name: /notification/i,
  });
}

function getProfileTrigger() {
  return within(getHeader()).getByRole("button", {
    name: /profile|account|sunny designer/i,
  });
}

async function openSearch(user) {
  await user.click(getSearchTrigger());

  return screen.findByRole("dialog");
}

function getSearchInput(dialog) {
  return (
    within(dialog).queryByRole("searchbox") ??
    within(dialog).queryByRole("combobox") ??
    within(dialog).getByRole("textbox")
  );
}

async function searchFor(user, query) {
  const dialog = await openSearch(user);

  const input = getSearchInput(dialog);

  await user.clear(input);

  await user.type(input, query);

  return {
    dialog,
    input,
  };
}

function getSearchResult(dialog, label) {
  return within(dialog).getByText(label, {
    exact: true,
  });
}

async function openNotifications(user) {
  await user.click(getNotificationTrigger());

  return screen.findByText(TEST_NOTIFICATIONS[0].title, {
    exact: true,
  });
}

async function openProfile(user) {
  await user.click(getProfileTrigger());

  return screen.findByRole("menu");
}

function expectCurrentPath(path) {
  expect(screen.getByTestId(IDS.location)).toHaveTextContent(path);
}

/* =========================================================
 * 6. Public API compatibility
 * ======================================================= */

describe("Header — public API", () => {
  it("exports the Header component", () => {
    expect(Header).toBeDefined();
  });

  it("exports a semantic version", () => {
    expect(HEADER_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("preserves supported Header variants", () => {
    expect(Object.values(HEADER_VARIANTS)).toEqual(
      expect.arrayContaining(["standard", "compact", "workspace"]),
    );
  });

  it("preserves centralized Header defaults", () => {
    expect(HEADER_DEFAULTS).toBeDefined();
  });

  it("reuses centralized path normalization", () => {
    expect(normalizeHeaderPath).toBe(normalizeNavigationPath);
  });

  it("reuses centralized route registration checks", () => {
    expect(isRegisteredHeaderPath).toBe(isRegisteredNavigationPath);
  });

  it("reuses centralized active route matching", () => {
    expect(isHeaderRouteActive).toBe(isNavigationPathActive);
  });
});

/* =========================================================
 * 7. Header rendering
 * ======================================================= */

describe("Header — rendering", () => {
  it("renders the application Header", () => {
    renderHeader();

    expect(getHeader()).toBeInTheDocument();
  });

  it("renders an accessible banner landmark", () => {
    renderHeader();

    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

  it("renders the application brand", () => {
    renderHeader();

    expect(
      within(getHeader()).getByText("JewelCAD Studio"),
    ).toBeInTheDocument();
  });

  it("renders a custom application name", () => {
    renderHeader({
      applicationName: "JewelCAD Test Studio",
    });

    expect(
      within(getHeader()).getByText("JewelCAD Test Studio"),
    ).toBeInTheDocument();
  });

  it("renders the default Dashboard title", () => {
    renderHeader();

    expect(
      within(getHeader()).getAllByText("Dashboard").length,
    ).toBeGreaterThan(0);
  });

  it("renders an explicit page title", () => {
    renderHeader({
      pageTitle: "Custom CAD Page",
    });

    expect(
      within(getHeader()).getByText("Custom CAD Page"),
    ).toBeInTheDocument();
  });

  it.each(["standard", "compact", "workspace"])(
    "renders the %s Header variant",
    (variant) => {
      renderHeader({
        variant,
      });

      expect(getHeader()).toBeInTheDocument();
    },
  );

  it("handles an invalid variant without crashing", () => {
    renderHeader({
      variant: "invalid-variant",
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("renders additional Header actions", () => {
    renderHeader({
      actions: <button type="button">Custom CAD Action</button>,
    });

    expect(
      screen.getByRole("button", {
        name: "Custom CAD Action",
      }),
    ).toBeInTheDocument();
  });

  it("hides the brand when disabled", () => {
    renderHeader({
      showBrand: false,
    });

    expect(
      within(getHeader()).queryByText("JewelCAD Studio"),
    ).not.toBeInTheDocument();
  });

  it("hides the global search control when disabled", () => {
    renderHeader({
      showSearch: false,
    });

    expect(
      within(getHeader()).queryByRole("button", {
        name: /search/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("hides the theme switcher when disabled", () => {
    renderHeader({
      showThemeSwitcher: false,
    });

    expect(screen.queryByTestId(IDS.themeSwitcher)).not.toBeInTheDocument();
  });

  it("hides notifications when disabled", () => {
    renderHeader({
      showNotifications: false,
    });

    expect(
      within(getHeader()).queryByRole("button", {
        name: /notification/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("hides the profile control when disabled", () => {
    renderHeader({
      showProfile: false,
    });

    expect(
      within(getHeader()).queryByRole("button", {
        name: /profile|account|sunny designer/i,
      }),
    ).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 8. Desktop sidebar controls
 * ======================================================= */

describe("Header — desktop sidebar", () => {
  it("renders the desktop sidebar toggle", () => {
    renderHeader(
      {},
      {
        width: 1440,
      },
    );

    expect(getSidebarToggle()).toBeVisible();
  });

  it("invokes the sidebar toggle callback once", async () => {
    const onSidebarToggle = vi.fn();

    const { user } = renderHeader({
      onSidebarToggle,
    });

    await user.click(getSidebarToggle());

    expect(onSidebarToggle).toHaveBeenCalledTimes(1);
  });

  it("supports the legacy sidebar toggle callback", async () => {
    const onToggleSidebar = vi.fn();

    const { user } = renderHeader({
      onToggleSidebar,
    });

    await user.click(getSidebarToggle());

    expect(onToggleSidebar).toHaveBeenCalledTimes(1);
  });

  it("does not invoke both sidebar callback aliases", async () => {
    const onSidebarToggle = vi.fn();

    const onToggleSidebar = vi.fn();

    const { user } = renderHeader({
      onSidebarToggle,
      onToggleSidebar,
    });

    await user.click(getSidebarToggle());

    expect(
      onSidebarToggle.mock.calls.length + onToggleSidebar.mock.calls.length,
    ).toBe(1);
  });

  it("reflects expanded sidebar state", () => {
    renderHeader({
      sidebarCollapsed: false,
    });

    expect(getSidebarToggle()).toHaveAttribute("aria-expanded", "true");
  });

  it("reflects collapsed sidebar state", () => {
    renderHeader({
      sidebarCollapsed: true,
    });

    expect(getSidebarToggle()).toHaveAttribute("aria-expanded", "false");
  });

  it("updates when the parent changes sidebar state", () => {
    const { rerenderHeader } = renderHeader({
      sidebarCollapsed: false,
    });

    rerenderHeader({
      sidebarCollapsed: true,
    });

    expect(getSidebarToggle()).toHaveAttribute("aria-expanded", "false");
  });

  it("references the supplied navigation element", () => {
    renderHeader({
      navigationId: "test-desktop-navigation",
    });

    expect(getSidebarToggle()).toHaveAttribute(
      "aria-controls",
      "test-desktop-navigation",
    );
  });

  it("does not change the route when toggling the sidebar", async () => {
    const { user } = renderHeader({
      onSidebarToggle: vi.fn(),
    });

    await user.click(getSidebarToggle());

    expectCurrentPath("/dashboard");
  });

  it("hides the sidebar toggle when disabled", () => {
    renderHeader({
      showSidebarToggle: false,
    });

    expect(screen.queryByTestId(IDS.sidebarToggle)).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 9. Mobile drawer controls
 * ======================================================= */

describe("Header — mobile drawer", () => {
  it.each([320, 375, 390, 600, 768])(
    "renders mobile navigation at %ipx",
    (width) => {
      renderHeader(
        {},
        {
          width,
        },
      );

      expect(getMobileMenuToggle()).toBeVisible();
    },
  );

  it("invokes the mobile menu callback once", async () => {
    const onMobileMenuToggle = vi.fn();

    const { user } = renderHeader(
      {
        onMobileMenuToggle,
      },
      {
        width: 390,
      },
    );

    await user.click(getMobileMenuToggle());

    expect(onMobileMenuToggle).toHaveBeenCalledTimes(1);
  });

  it("supports the legacy mobile drawer callback", async () => {
    const onOpenMobileDrawer = vi.fn();

    const { user } = renderHeader(
      {
        onOpenMobileDrawer,
      },
      {
        width: 390,
      },
    );

    await user.click(getMobileMenuToggle());

    expect(onOpenMobileDrawer).toHaveBeenCalledTimes(1);
  });

  it("does not invoke duplicate mobile callbacks", async () => {
    const onMobileMenuToggle = vi.fn();

    const onOpenMobileDrawer = vi.fn();

    const { user } = renderHeader(
      {
        onMobileMenuToggle,
        onOpenMobileDrawer,
      },
      {
        width: 390,
      },
    );

    await user.click(getMobileMenuToggle());

    expect(
      onMobileMenuToggle.mock.calls.length +
        onOpenMobileDrawer.mock.calls.length,
    ).toBe(1);
  });

  it("does not invoke the desktop sidebar callback on mobile", async () => {
    const onSidebarToggle = vi.fn();

    const onMobileMenuToggle = vi.fn();

    const { user } = renderHeader(
      {
        onSidebarToggle,
        onMobileMenuToggle,
      },
      {
        width: 390,
      },
    );

    await user.click(getMobileMenuToggle());

    expect(onSidebarToggle).not.toHaveBeenCalled();

    expect(onMobileMenuToggle).toHaveBeenCalledTimes(1);
  });

  it("reflects a closed mobile drawer", () => {
    renderHeader(
      {
        mobileDrawerOpen: false,
      },
      {
        width: 390,
      },
    );

    expect(getMobileMenuToggle()).toHaveAttribute("aria-expanded", "false");
  });

  it("reflects an open mobile drawer", () => {
    renderHeader(
      {
        mobileDrawerOpen: true,
      },
      {
        width: 390,
      },
    );

    expect(getMobileMenuToggle()).toHaveAttribute("aria-expanded", "true");
  });

  it("references the supplied mobile navigation ID", () => {
    renderHeader(
      {
        mobileNavigationId: "test-mobile-navigation",
      },
      {
        width: 390,
      },
    );

    expect(getMobileMenuToggle()).toHaveAttribute(
      "aria-controls",
      "test-mobile-navigation",
    );
  });

  it("responds to desktop-to-mobile breakpoint changes", async () => {
    renderHeader();

    expect(getSidebarToggle()).toBeVisible();

    setViewportWidth(390);

    await waitFor(() => {
      expect(getMobileMenuToggle()).toBeVisible();
    });
  });

  it("responds to mobile-to-desktop breakpoint changes", async () => {
    renderHeader(
      {},
      {
        width: 390,
      },
    );

    setViewportWidth(1440);

    await waitFor(() => {
      expect(getSidebarToggle()).toBeVisible();
    });
  });
});

/* =========================================================
 * 10. Centralized navigation configuration
 * ======================================================= */

describe("Header — centralized navigation", () => {
  it("uses the existing registered Dashboard route by default", () => {
    const configuration = createHeaderNavigationConfig({
      navigationGroups: APP_NAVIGATION_GROUPS,

      registeredPaths: DEFAULT_REGISTERED_PATHS,
    });

    expect(configuration.availableItems.map((item) => item.path)).toEqual([
      "/dashboard",
    ]);
  });

  it("does not register future modules automatically", () => {
    const configuration = createHeaderNavigationConfig({
      navigationGroups: createNavigationGroups(),

      registeredPaths: TEST_PATHS,

      featureFlags: TEST_FEATURE_FLAGS,
    });

    expect(
      configuration.availableItems.some(
        (item) => item.path === "/future-manufacturing",
      ),
    ).toBe(false);
  });

  it("excludes feature-disabled navigation destinations", () => {
    const configuration = createHeaderNavigationConfig({
      navigationGroups: createNavigationGroups(),

      registeredPaths: TEST_PATHS,

      featureFlags: {
        ...TEST_FEATURE_FLAGS,
        cadWorkspace: false,
      },

      enforceFeatureFlags: true,
    });

    expect(
      configuration.availableItems.some((item) => item.path === "/workspace"),
    ).toBe(false);
  });

  it("excludes restricted destinations", () => {
    const configuration = createHeaderNavigationConfig({
      navigationGroups: createNavigationGroups(),

      registeredPaths: TEST_PATHS,

      featureFlags: TEST_FEATURE_FLAGS,

      currentRoles: ["viewer"],

      enforceRoles: true,
    });

    expect(
      configuration.availableItems.some((item) => item.path === "/users"),
    ).toBe(false);
  });

  it("allows authorized registered destinations", () => {
    const configuration = createHeaderNavigationConfig({
      navigationGroups: createNavigationGroups(),

      registeredPaths: TEST_PATHS,

      featureFlags: TEST_FEATURE_FLAGS,

      currentRoles: ["admin"],

      enforceRoles: true,
    });

    expect(
      configuration.availableItems.some((item) => item.path === "/users"),
    ).toBe(true);
  });

  it("does not mutate raw navigation groups", () => {
    const groups = createNavigationGroups();

    const original = JSON.stringify(groups);

    createHeaderNavigationConfig({
      navigationGroups: groups,

      registeredPaths: TEST_PATHS,

      featureFlags: TEST_FEATURE_FLAGS,
    });

    expect(JSON.stringify(groups)).toBe(original);
  });
});

/* =========================================================
 * 11. Global search rendering and interaction
 * ======================================================= */

describe("Header — global search", () => {
  it("renders the global search trigger", () => {
    renderHeader();

    expect(getSearchTrigger()).toBeInTheDocument();
  });

  it("opens an accessible search dialog", async () => {
    const { user } = renderHeader();

    const dialog = await openSearch(user);

    expect(dialog).toBeVisible();

    expect(getSearchInput(dialog)).toBeInTheDocument();
  });

  it("focuses the search input when opened", async () => {
    const { user } = renderHeader();

    const dialog = await openSearch(user);

    await waitFor(() => {
      expect(getSearchInput(dialog)).toHaveFocus();
    });
  });

  it("invokes the search-open callback once", async () => {
    const onSearchOpen = vi.fn();

    const { user } = renderHeader({
      onSearchOpen,
    });

    await openSearch(user);

    expect(onSearchOpen).toHaveBeenCalledTimes(1);
  });

  it("finds an exact navigation label", async () => {
    const { user } = renderHeader();

    const { dialog } = await searchFor(user, "Dashboard");

    expect(getSearchResult(dialog, "Dashboard")).toBeInTheDocument();
  });

  it("supports case-insensitive search", async () => {
    const { user } = renderHeader();

    const { dialog } = await searchFor(user, "GEMSTONE");

    expect(getSearchResult(dialog, "Gemstone Library")).toBeInTheDocument();
  });

  it("supports keyword search", async () => {
    const { user } = renderHeader();

    const { dialog } = await searchFor(user, "diamond");

    expect(getSearchResult(dialog, "Gemstone Library")).toBeInTheDocument();
  });

  it("supports multiple search tokens", async () => {
    const { user } = renderHeader();

    const { dialog } = await searchFor(user, "cad model");

    expect(getSearchResult(dialog, "CAD Workspace")).toBeInTheDocument();
  });

  it("does not return unrelated navigation destinations", async () => {
    const { user } = renderHeader();

    const { dialog } = await searchFor(user, "nonexistentmodule123");

    expect(
      within(dialog).queryByText("Dashboard", {
        exact: true,
      }),
    ).not.toBeInTheDocument();

    expect(
      within(dialog).queryByText("CAD Workspace", {
        exact: true,
      }),
    ).not.toBeInTheDocument();
  });

  it("excludes unregistered modules from search", async () => {
    const { user } = renderHeader();

    const { dialog } = await searchFor(user, "futuremanufacturing");

    expect(
      within(dialog).queryByText("Future Manufacturing", {
        exact: true,
      }),
    ).not.toBeInTheDocument();
  });

  it("excludes disabled features from search", async () => {
    const { user } = renderHeader({
      featureFlags: {
        ...TEST_FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    const { dialog } = await searchFor(user, "CAD Workspace");

    expect(
      within(dialog).queryByText("CAD Workspace", {
        exact: true,
      }),
    ).not.toBeInTheDocument();
  });

  it("excludes restricted modules from search", async () => {
    const { user } = renderHeader({
      currentRoles: ["viewer"],

      enforceRoles: true,
    });

    const { dialog } = await searchFor(user, "accounts");

    expect(
      within(dialog).queryByText("Users", {
        exact: true,
      }),
    ).not.toBeInTheDocument();
  });

  it("includes authorized modules in search", async () => {
    const { user } = renderHeader({
      currentRoles: ["admin"],

      enforceRoles: true,
    });

    const { dialog } = await searchFor(user, "accounts");

    expect(getSearchResult(dialog, "Users")).toBeInTheDocument();
  });

  it("rejects custom search items with unregistered paths", async () => {
    const { user } = renderHeader({
      searchItems: [
        {
          id: "unsafe-search",
          label: "Unsafe Destination",
          title: "Unsafe Destination",
          path: "//example.com",
          available: true,
          keywords: ["unsafe"],
        },
      ],
    });

    const { dialog } = await searchFor(user, "unsafe");

    expect(
      within(dialog).queryByText("Unsafe Destination", {
        exact: true,
      }),
    ).not.toBeInTheDocument();
  });

  it("honors the maximum search result count", async () => {
    const { user } = renderHeader({
      maximumSearchResults: 1,
    });

    const { dialog } = await searchFor(user, "design");

    const matchingLabels = ["Projects", "Ring Designer", "CAD Workspace"];

    const visibleResults = matchingLabels.filter((label) =>
      within(dialog).queryByText(label, {
        exact: true,
      }),
    );

    expect(visibleResults).toHaveLength(1);
  });

  it("refreshes search results after feature flag changes", async () => {
    const { user, rerenderHeader } = renderHeader();

    const { dialog } = await searchFor(user, "CAD Workspace");

    expect(getSearchResult(dialog, "CAD Workspace")).toBeInTheDocument();

    rerenderHeader({
      featureFlags: {
        ...TEST_FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    await waitFor(() => {
      expect(
        within(dialog).queryByText("CAD Workspace", {
          exact: true,
        }),
      ).not.toBeInTheDocument();
    });
  });
});

/* =========================================================
 * 12. Search keyboard shortcuts and focus
 * ======================================================= */

describe("Header — search keyboard accessibility", () => {
  it("opens global search with Ctrl+K", async () => {
    const { user } = renderHeader();

    await user.keyboard("{Control>}k{/Control}");

    expect(await screen.findByRole("dialog")).toBeVisible();
  });

  it("opens global search with Meta+K", async () => {
    const { user } = renderHeader();

    await user.keyboard("{Meta>}k{/Meta}");

    expect(await screen.findByRole("dialog")).toBeVisible();
  });

  it("prevents the default browser action for Ctrl+K", () => {
    renderHeader();

    const event = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });

    act(() => {
      window.dispatchEvent(event);
    });

    expect(event.defaultPrevented).toBe(true);
  });

  it("does not open search when the feature is hidden", async () => {
    const { user } = renderHeader({
      showSearch: false,
    });

    await user.keyboard("{Control>}k{/Control}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not intercept shortcuts inside editable inputs", async () => {
    const { user } = renderHeader({
      actions: <input aria-label="CAD dimension input" />,
    });

    const input = screen.getByRole("textbox", {
      name: "CAD dimension input",
    });

    await user.click(input);

    await user.keyboard("{Control>}k{/Control}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes global search with Escape", async () => {
    const { user } = renderHeader();

    await openSearch(user);

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("invokes the search-close callback once", async () => {
    const onSearchClose = vi.fn();

    const { user } = renderHeader({
      onSearchClose,
    });

    await openSearch(user);

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(onSearchClose).toHaveBeenCalledTimes(1);
    });
  });

  it("restores focus to the search trigger after closing", async () => {
    const { user } = renderHeader();

    const trigger = getSearchTrigger();

    await user.click(trigger);

    await screen.findByRole("dialog");

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });

  it("keeps keyboard focus inside the open search dialog", async () => {
    const { user } = renderHeader();

    const dialog = await openSearch(user);

    for (let index = 0; index < 6; index += 1) {
      await user.tab();

      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });
});

/* =========================================================
 * 13. Navigation ownership and callbacks
 * ======================================================= */

describe("Header — navigation ownership", () => {
  it("navigates through React Router without an external owner", async () => {
    const { user } = renderHeader();

    const { dialog } = await searchFor(user, "CAD Workspace");

    await user.click(getSearchResult(dialog, "CAD Workspace"));

    await waitFor(() => {
      expectCurrentPath("/workspace");
    });
  });

  it("delegates navigation to an external owner exactly once", async () => {
    const onNavigate = vi.fn();

    const { user } = renderHeader({
      onNavigate,
    });

    const { dialog } = await searchFor(user, "CAD Workspace");

    await user.click(getSearchResult(dialog, "CAD Workspace"));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expect(onNavigate.mock.calls[0][0]).toBe("/workspace");

    expectCurrentPath("/dashboard");
  });

  it("honors a navigation veto from the external owner", async () => {
    const onNavigate = vi.fn(() => false);

    const { user } = renderHeader({
      onNavigate,
    });

    const { dialog } = await searchFor(user, "Projects");

    await user.click(getSearchResult(dialog, "Projects"));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expectCurrentPath("/dashboard");
  });

  it("closes search after successful navigation", async () => {
    const { user } = renderHeader();

    const { dialog } = await searchFor(user, "Projects");

    await user.click(getSearchResult(dialog, "Projects"));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    expectCurrentPath("/projects");
  });

  it("does not invoke mobile drawer callbacks during search navigation", async () => {
    const onMobileMenuToggle = vi.fn();

    const onOpenMobileDrawer = vi.fn();

    const onNavigate = vi.fn();

    const { user } = renderHeader({
      onMobileMenuToggle,

      onOpenMobileDrawer,

      onNavigate,
    });

    const { dialog } = await searchFor(user, "Projects");

    await user.click(getSearchResult(dialog, "Projects"));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expect(onMobileMenuToggle).not.toHaveBeenCalled();

    expect(onOpenMobileDrawer).not.toHaveBeenCalled();
  });

  it("does not navigate while typing a search query", async () => {
    const onNavigate = vi.fn();

    const { user } = renderHeader({
      onNavigate,
    });

    await searchFor(user, "Projects");

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("does not navigate for an empty search result", async () => {
    const onNavigate = vi.fn();

    const { user } = renderHeader({
      onNavigate,
    });

    await searchFor(user, "nonexistentmodule123");

    await user.keyboard("{Enter}");

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 14. Breadcrumbs and active routes
 * ======================================================= */

describe("Header — breadcrumbs", () => {
  it("renders the current Dashboard breadcrumb", () => {
    renderHeader();

    expect(
      within(getHeader()).getAllByText("Dashboard").length,
    ).toBeGreaterThan(0);
  });

  it("renders the active workspace route", () => {
    renderHeader(
      {},
      {
        initialPath: "/workspace",
      },
    );

    expect(
      within(getHeader()).getAllByText("CAD Workspace").length,
    ).toBeGreaterThan(0);
  });

  it("selects the most specific nested navigation item", () => {
    renderHeader(
      {},
      {
        initialPath: "/workspace/rings",
      },
    );

    expect(
      within(getHeader()).getAllByText("Ring Designer").length,
    ).toBeGreaterThan(0);
  });

  it("renders the navigation group breadcrumb", () => {
    renderHeader(
      {},
      {
        initialPath: "/workspace/rings",
      },
    );

    expect(within(getHeader()).getByText("Design Studio")).toBeInTheDocument();
  });

  it("updates breadcrumbs after navigation", async () => {
    const { user } = renderHeader();

    const { dialog } = await searchFor(user, "Projects");

    await user.click(getSearchResult(dialog, "Projects"));

    await waitFor(() => {
      expect(
        within(getHeader()).getAllByText("Projects").length,
      ).toBeGreaterThan(0);
    });
  });

  it("supports explicit breadcrumb definitions", () => {
    renderHeader({
      breadcrumbs: [
        {
          id: "dashboard",
          label: "Dashboard",
          path: "/dashboard",
          clickable: true,
        },
        {
          id: "custom-page",
          label: "Custom CAD Breadcrumb",
          current: true,
        },
      ],
    });

    expect(
      within(getHeader()).getByText("Custom CAD Breadcrumb"),
    ).toBeInTheDocument();
  });

  it("does not mark a similar route prefix as active", () => {
    expect(isHeaderRouteActive("/workspace", "/workspace-other", false)).toBe(
      false,
    );
  });

  it("does not expose a restricted route as an active destination", () => {
    renderHeader(
      {
        enforceRoles: true,

        currentRoles: ["viewer"],
      },
      {
        initialPath: "/users",
      },
    );

    expect(
      within(getHeader()).queryByRole("link", {
        name: "Users",
      }),
    ).not.toBeInTheDocument();
  });

  it("hides the breadcrumb navigation when disabled", () => {
    renderHeader({
      showBreadcrumbs: false,
    });

    expect(
      within(getHeader()).queryByRole("navigation", {
        name: /breadcrumb/i,
      }),
    ).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 15. Theme switching
 * ======================================================= */

describe("Header — theme switching", () => {
  it.each(["light", "dark", "system"])(
    "renders the theme switcher in %s mode",
    (themeMode) => {
      renderHeader({
        themeMode,
      });

      expect(getThemeSwitcher()).toBeVisible();
    },
  );

  it.each(["light", "dark"])("renders under a %s Material UI theme", (mode) => {
    renderHeader(
      {
        themeMode: mode,
      },
      {
        mode,
      },
    );

    expect(getHeader()).toBeInTheDocument();
  });

  it("opens the theme selection menu", async () => {
    const { user } = renderHeader();

    await user.click(getThemeSwitcher());

    const menu = await screen.findByRole("menu");

    expect(within(menu).getByText(/^light(?: mode)?$/i)).toBeInTheDocument();

    expect(within(menu).getByText(/^dark(?: mode)?$/i)).toBeInTheDocument();

    expect(
      within(menu).getByText(/^system preference$/i),
    ).toBeInTheDocument();
  });

  it.each([
    ["light", /^light(?: mode)?$/i],
    ["dark", /^dark(?: mode)?$/i],
    ["system", /^system preference$/i],
  ])("delegates %s theme selection to the parent", async (mode, label) => {
    const onThemeModeChange = vi.fn();

    const { user } = renderHeader({
      themeMode: mode === "dark" ? "light" : "dark",

      onThemeModeChange,
    });

    await user.click(getThemeSwitcher());

    const menu = await screen.findByRole("menu");

    await user.click(within(menu).getByText(label));

    expect(onThemeModeChange).toHaveBeenCalledTimes(1);

    expect(onThemeModeChange.mock.calls[0][0]).toBe(mode);
  });

  it("supports the legacy theme-change callback", async () => {
    const onThemeChange = vi.fn();

    const { user } = renderHeader({
      themeMode: "light",

      onThemeChange,
    });

    await user.click(getThemeSwitcher());

    const menu = await screen.findByRole("menu");

    await user.click(within(menu).getByText(/^dark(?: mode)?$/i));

    expect(onThemeChange).toHaveBeenCalledTimes(1);

    expect(onThemeChange.mock.calls[0][0]).toBe("dark");
  });

  it("does not invoke both theme callback aliases", async () => {
    const onThemeModeChange = vi.fn();

    const onThemeChange = vi.fn();

    const { user } = renderHeader({
      themeMode: "light",

      onThemeModeChange,

      onThemeChange,
    });

    await user.click(getThemeSwitcher());

    const menu = await screen.findByRole("menu");

    await user.click(within(menu).getByText(/^dark(?: mode)?$/i));

    expect(
      onThemeModeChange.mock.calls.length + onThemeChange.mock.calls.length,
    ).toBe(1);
  });

  it("updates the real theme context without an external callback", async () => {
    const { user } = renderHeader();

    await user.click(getThemeSwitcher());

    const menu = await screen.findByRole("menu");

    await user.click(within(menu).getByText(/^light(?: mode)?$/i));

    await waitFor(() => {
      expect(screen.getByTestId(IDS.theme)).toHaveTextContent("light");
    });
  });

  it("retains system mode when the operating-system preference changes", async () => {
    const { user } = renderHeader();

    await user.click(getThemeSwitcher());

    const menu = await screen.findByRole("menu");

    await user.click(within(menu).getByText(/^system preference$/i));

    setSystemThemePreference("dark");

    await waitFor(() => {
      expect(screen.getByTestId(IDS.theme)).toHaveTextContent("system");
    });

    setSystemThemePreference("light");

    expect(screen.getByTestId(IDS.theme)).toHaveTextContent("system");
  });

  it("does not navigate when switching themes", async () => {
    const { user } = renderHeader({
      themeMode: "light",

      onThemeModeChange: vi.fn(),
    });

    await user.click(getThemeSwitcher());

    const menu = await screen.findByRole("menu");

    await user.click(within(menu).getByText(/^dark(?: mode)?$/i));

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 16. Notification rendering
 * ======================================================= */

describe("Header — notifications", () => {
  it("renders the notification trigger", () => {
    renderHeader();

    expect(getNotificationTrigger()).toBeInTheDocument();
  });

  it("opens the notification menu", async () => {
    const { user } = renderHeader();

    await openNotifications(user);

    expect(screen.getByText("Project updated")).toBeInTheDocument();

    expect(screen.getByText("Geometry warning")).toBeInTheDocument();

    expect(screen.getByText("Design reviewed")).toBeInTheDocument();
  });

  it("renders notification messages", async () => {
    const { user } = renderHeader();

    await openNotifications(user);

    expect(screen.getByText("Ring design revision saved.")).toBeInTheDocument();
  });

  it("calculates the unread notification count", () => {
    renderHeader();

    expect(getNotificationTrigger()).toHaveTextContent("2");
  });

  it("supports an explicit unread notification count", () => {
    renderHeader({
      unreadNotificationCount: 7,
    });

    expect(getNotificationTrigger()).toHaveTextContent("7");
  });

  it("updates the unread count after parent changes", () => {
    const { rerenderHeader } = renderHeader({
      unreadNotificationCount: 2,
    });

    rerenderHeader({
      unreadNotificationCount: 5,
    });

    expect(getNotificationTrigger()).toHaveTextContent("5");
  });

  it("limits large unread notification counts", () => {
    renderHeader({
      unreadNotificationCount: 150,
    });

    expect(getNotificationTrigger()).toHaveTextContent("99+");
  });

  it("does not display a negative unread count", () => {
    renderHeader({
      unreadNotificationCount: -10,
    });

    expect(getNotificationTrigger()).not.toHaveTextContent("-10");
  });

  it("handles an empty notification array", async () => {
    const { user } = renderHeader({
      notifications: [],
    });

    await user.click(getNotificationTrigger());

    expect(
      await screen.findByText(
        /no notifications|no new notifications|all caught up/i,
      ),
    ).toBeInTheDocument();
  });

  it("handles missing notifications safely", () => {
    renderHeader({
      notifications: undefined,
    });

    expect(getNotificationTrigger()).toBeInTheDocument();
  });

  it("handles null notifications safely", () => {
    renderHeader({
      notifications: null,
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles invalid notification entries", () => {
    renderHeader({
      notifications: [null, undefined, false, 123, {}, ...TEST_NOTIFICATIONS],
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("does not mutate the original notification array", async () => {
    const notifications = TEST_NOTIFICATIONS.map((notification) =>
      Object.freeze({
        ...notification,
      }),
    );

    Object.freeze(notifications);

    const original = JSON.stringify(notifications);

    const { user } = renderHeader({
      notifications,
    });

    await openNotifications(user);

    expect(JSON.stringify(notifications)).toBe(original);
  });
});

/* =========================================================
 * 17. Notification callbacks
 * ======================================================= */

describe("Header — notification callbacks", () => {
  it("invokes the notification selection callback once", async () => {
    const onNotificationClick = vi.fn();

    const { user } = renderHeader({
      onNotificationClick,
    });

    await openNotifications(user);

    await user.click(screen.getByText("Project updated"));

    expect(onNotificationClick).toHaveBeenCalledTimes(1);
  });

  it("passes the selected notification to its callback", async () => {
    const onNotificationClick = vi.fn();

    const { user } = renderHeader({
      onNotificationClick,
    });

    await openNotifications(user);

    await user.click(screen.getByText("Geometry warning"));

    const payload = onNotificationClick.mock.calls[0][0];

    expect(typeof payload === "string" ? payload : payload.id).toBe(
      "notification-002",
    );
  });

  it("supports marking an individual notification as read", async () => {
    const onMarkNotificationRead = vi.fn();

    const { user } = renderHeader({
      onMarkNotificationRead,
    });

    await openNotifications(user);

    await user.click(screen.getByText("Project updated"));

    expect(onMarkNotificationRead).toHaveBeenCalledWith("notification-001");
  });

  it("supports marking all notifications as read", async () => {
    const onMarkAllNotificationsRead = vi.fn();

    const { user } = renderHeader({
      onMarkAllNotificationsRead,
    });

    await openNotifications(user);

    const menu = await screen.findByRole("menu");

    await user.click(
      within(menu).getByRole("menuitem", {
        name: /mark all as read/i,
      }),
    );

    expect(onMarkAllNotificationsRead).toHaveBeenCalledTimes(1);
  });

  it("does not invoke notification callbacks when opening the menu", async () => {
    const onNotificationClick = vi.fn();

    const onMarkNotificationRead = vi.fn();

    const onMarkAllNotificationsRead = vi.fn();

    const { user } = renderHeader({
      onNotificationClick,

      onMarkNotificationRead,

      onMarkAllNotificationsRead,
    });

    await openNotifications(user);

    expect(onNotificationClick).not.toHaveBeenCalled();

    expect(onMarkNotificationRead).not.toHaveBeenCalled();

    expect(onMarkAllNotificationsRead).not.toHaveBeenCalled();
  });

  it("does not navigate when opening notifications", async () => {
    const onNavigate = vi.fn();

    const { user } = renderHeader({
      onNavigate,
    });

    await openNotifications(user);

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("does not mutate notification read state internally", async () => {
    const notifications = TEST_NOTIFICATIONS.map((notification) => ({
      ...notification,
    }));

    const onNotificationClick = vi.fn();

    const { user } = renderHeader({
      notifications,

      onNotificationClick,
    });

    await openNotifications(user);

    await user.click(screen.getByText("Project updated"));

    expect(notifications[0].read).toBe(false);
  });
});

/* =========================================================
 * 18. User profile
 * ======================================================= */

describe("Header — user profile", () => {
  it("renders the profile trigger", () => {
    renderHeader();

    expect(getProfileTrigger()).toBeInTheDocument();
  });

  it("opens the user profile menu", async () => {
    const { user } = renderHeader();

    const menu = await openProfile(user);

    expect(menu).toBeVisible();
  });

  it("displays the current user name", async () => {
    const { user } = renderHeader();

    await openProfile(user);

    expect(screen.getAllByText(TEST_USER.name).length).toBeGreaterThan(0);
  });

  it("displays the current user email", async () => {
    const { user } = renderHeader();

    await openProfile(user);

    expect(screen.getByText(TEST_USER.email)).toBeInTheDocument();
  });

  it("supports the currentUser compatibility property", async () => {
    const { user } = renderHeader({
      user: undefined,

      currentUser: {
        ...TEST_USER,

        name: "CAD Reviewer",
      },
    });

    await openProfile(user);

    expect(screen.getAllByText("CAD Reviewer").length).toBeGreaterThan(0);
  });

  it("handles a missing user safely", () => {
    renderHeader({
      user: undefined,

      currentUser: undefined,
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles a null user safely", () => {
    renderHeader({
      user: null,
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles incomplete user information", () => {
    renderHeader({
      user: {
        id: "incomplete-user",
      },
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("does not modify the original user object", async () => {
    const userFixture = Object.freeze({
      ...TEST_USER,
    });

    const original = JSON.stringify(userFixture);

    const { user } = renderHeader({
      user: userFixture,
    });

    await openProfile(user);

    expect(JSON.stringify(userFixture)).toBe(original);
  });
});

/* =========================================================
 * 19. Profile callback contracts
 * ======================================================= */

describe("Header — profile callbacks", () => {
  it("invokes the profile action callback once", async () => {
    const onProfileClick = vi.fn();

    const { user } = renderHeader({
      onProfileClick,
    });

    const menu = await openProfile(user);

    await user.click(
      within(menu).getByRole("menuitem", {
        name: /profile/i,
      }),
    );

    expect(onProfileClick).toHaveBeenCalledTimes(1);
  });

  it("invokes the settings callback once", async () => {
    const onSettingsClick = vi.fn();

    const { user } = renderHeader({
      onSettingsClick,
    });

    const menu = await openProfile(user);

    await user.click(
      within(menu).getByRole("menuitem", {
        name: /settings/i,
      }),
    );

    expect(onSettingsClick).toHaveBeenCalledTimes(1);
  });

  it("invokes the logout callback once", async () => {
    const onLogout = vi.fn();

    const { user } = renderHeader({
      onLogout,
    });

    const menu = await openProfile(user);

    await user.click(
      within(menu).getByRole("menuitem", {
        name: /logout|log out|sign out/i,
      }),
    );

    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it("does not invoke logout when opening the profile menu", async () => {
    const onLogout = vi.fn();

    const { user } = renderHeader({
      onLogout,
    });

    await openProfile(user);

    expect(onLogout).not.toHaveBeenCalled();
  });

  it("does not simulate logout navigation", async () => {
    const onLogout = vi.fn();

    const onNavigate = vi.fn();

    const { user } = renderHeader({
      onLogout,

      onNavigate,
    });

    const menu = await openProfile(user);

    await user.click(
      within(menu).getByRole("menuitem", {
        name: /logout|log out|sign out/i,
      }),
    );

    expect(onLogout).toHaveBeenCalledTimes(1);

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("does not duplicate navigation when a settings owner is supplied", async () => {
    const onSettingsClick = vi.fn();

    const onNavigate = vi.fn();

    const { user } = renderHeader({
      onSettingsClick,

      onNavigate,
    });

    const menu = await openProfile(user);

    await user.click(
      within(menu).getByRole("menuitem", {
        name: /settings/i,
      }),
    );

    expect(onSettingsClick).toHaveBeenCalledTimes(1);

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not register Settings through the profile menu", async () => {
    const onNavigate = vi.fn();

    const { user } = renderHeader({
      registeredPaths: ["/dashboard"],

      onNavigate,
    });

    const menu = await openProfile(user);

    const settingsAction = within(menu).queryByRole("menuitem", {
      name: /settings/i,
    });

    expect(settingsAction).toHaveAttribute("aria-disabled", "true");

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 20. Keyboard accessibility
 * ======================================================= */

describe("Header — keyboard accessibility", () => {
  it("provides an accessible sidebar toggle name", () => {
    renderHeader();

    expect(getSidebarToggle()).toHaveAccessibleName();
  });

  it("provides an accessible mobile menu name", () => {
    renderHeader(
      {},
      {
        width: 390,
      },
    );

    expect(getMobileMenuToggle()).toHaveAccessibleName();
  });

  it("provides an accessible global search name", () => {
    renderHeader();

    expect(getSearchTrigger()).toHaveAccessibleName();
  });

  it("provides an accessible theme switcher name", () => {
    renderHeader();

    expect(getThemeSwitcher()).toHaveAccessibleName();
  });

  it("provides an accessible notification name", () => {
    renderHeader();

    expect(getNotificationTrigger()).toHaveAccessibleName();
  });

  it("provides an accessible profile name", () => {
    renderHeader();

    expect(getProfileTrigger()).toHaveAccessibleName();
  });

  it("supports Enter activation of the sidebar toggle", async () => {
    const onSidebarToggle = vi.fn();

    const { user } = renderHeader({
      onSidebarToggle,
    });

    getSidebarToggle().focus();

    await user.keyboard("{Enter}");

    expect(onSidebarToggle).toHaveBeenCalledTimes(1);
  });

  it("supports Space activation of the sidebar toggle", async () => {
    const onSidebarToggle = vi.fn();

    const { user } = renderHeader({
      onSidebarToggle,
    });

    getSidebarToggle().focus();

    await user.keyboard(" ");

    expect(onSidebarToggle).toHaveBeenCalledTimes(1);
  });

  it("supports keyboard activation of mobile navigation", async () => {
    const onMobileMenuToggle = vi.fn();

    const { user } = renderHeader(
      {
        onMobileMenuToggle,
      },
      {
        width: 390,
      },
    );

    getMobileMenuToggle().focus();

    await user.keyboard("{Enter}");

    expect(onMobileMenuToggle).toHaveBeenCalledTimes(1);
  });

  it("opens search using keyboard activation", async () => {
    const { user } = renderHeader();

    getSearchTrigger().focus();

    await user.keyboard("{Enter}");

    expect(await screen.findByRole("dialog")).toBeVisible();
  });

  it("provides an accessible name for the search dialog", async () => {
    const { user } = renderHeader();

    const dialog = await openSearch(user);

    expect(dialog).toHaveAccessibleName();
  });

  it("provides an accessible search input name", async () => {
    const { user } = renderHeader();

    const dialog = await openSearch(user);

    expect(getSearchInput(dialog)).toHaveAccessibleName();
  });

  it("allows keyboard focus to reach the Header controls", async () => {
    const { user } = renderHeader();

    const focusedElements = new Set();

    for (let index = 0; index < 20; index += 1) {
      await user.tab();

      focusedElements.add(document.activeElement);
    }

    expect(focusedElements.has(getSidebarToggle())).toBe(true);

    expect(focusedElements.has(getSearchTrigger())).toBe(true);

    expect(focusedElements.has(getThemeSwitcher())).toBe(true);
  });

  it("closes the theme menu using Escape", async () => {
    const { user } = renderHeader();

    await user.click(getThemeSwitcher());

    await screen.findByRole("menu");

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });

  it("restores focus after closing the theme menu", async () => {
    const { user } = renderHeader();

    const trigger = getThemeSwitcher();

    await user.click(trigger);

    await screen.findByRole("menu");

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });

  it("restores focus after closing the profile menu", async () => {
    const { user } = renderHeader();

    const trigger = getProfileTrigger();

    await openProfile(user);

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });

  it("does not introduce positive tabindex values", () => {
    renderHeader();

    const elements = getHeader().querySelectorAll("[tabindex]");

    for (const element of elements) {
      expect(Number(element.getAttribute("tabindex"))).toBeLessThanOrEqual(0);
    }
  });
});

/* =========================================================
 * 21. RTL compatibility
 *
 * These tests cover rendering and interaction.
 * Physical positioning and RTL CSS transformation require
 * real-browser verification.
 * ======================================================= */

describe("Header — RTL compatibility", () => {
  it("renders under a right-to-left theme", () => {
    renderHeader(
      {},
      {
        direction: "rtl",
      },
    );

    expect(getHeader()).toBeInTheDocument();
  });

  it("preserves desktop sidebar callbacks in RTL", async () => {
    const onSidebarToggle = vi.fn();

    const { user } = renderHeader(
      {
        onSidebarToggle,
      },
      {
        direction: "rtl",
      },
    );

    await user.click(getSidebarToggle());

    expect(onSidebarToggle).toHaveBeenCalledTimes(1);
  });

  it("preserves mobile navigation callbacks in RTL", async () => {
    const onMobileMenuToggle = vi.fn();

    const { user } = renderHeader(
      {
        onMobileMenuToggle,
      },
      {
        direction: "rtl",

        width: 390,
      },
    );

    await user.click(getMobileMenuToggle());

    expect(onMobileMenuToggle).toHaveBeenCalledTimes(1);
  });

  it("preserves global search in RTL", async () => {
    const { user } = renderHeader(
      {},
      {
        direction: "rtl",
      },
    );

    const { dialog } = await searchFor(user, "diamond");

    expect(getSearchResult(dialog, "Gemstone Library")).toBeInTheDocument();
  });

  it("preserves route navigation in RTL", async () => {
    const { user } = renderHeader(
      {},
      {
        direction: "rtl",
      },
    );

    const { dialog } = await searchFor(user, "Projects");

    await user.click(getSearchResult(dialog, "Projects"));

    await waitFor(() => {
      expectCurrentPath("/projects");
    });
  });

  it("preserves accessible control names in RTL", () => {
    renderHeader(
      {},
      {
        direction: "rtl",
      },
    );

    expect(getSidebarToggle()).toHaveAccessibleName();

    expect(getSearchTrigger()).toHaveAccessibleName();

    expect(getThemeSwitcher()).toHaveAccessibleName();
  });
});

/* =========================================================
 * 22. Reduced motion
 * ======================================================= */

describe("Header — reduced motion", () => {
  it("renders with an explicit reduced-motion preference", () => {
    renderHeader({
      reducedMotion: true,
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("renders when the browser requests reduced motion", () => {
    setReducedMotionPreference(true);

    renderHeader();

    expect(getHeader()).toBeInTheDocument();
  });

  it("continues responding after reduced-motion changes", async () => {
    const onSidebarToggle = vi.fn();

    const { user } = renderHeader({
      onSidebarToggle,
    });

    setReducedMotionPreference(true);

    await user.click(getSidebarToggle());

    expect(onSidebarToggle).toHaveBeenCalledTimes(1);

    setReducedMotionPreference(false);

    await user.click(getSidebarToggle());

    expect(onSidebarToggle).toHaveBeenCalledTimes(2);
  });

  it("preserves search interaction with reduced motion", async () => {
    const { user } = renderHeader({
      reducedMotion: true,
    });

    const dialog = await openSearch(user);

    expect(dialog).toBeVisible();

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("preserves focus restoration with reduced motion", async () => {
    const { user } = renderHeader({
      reducedMotion: true,
    });

    const trigger = getSearchTrigger();

    await user.click(trigger);

    await screen.findByRole("dialog");

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });
});

/* =========================================================
 * 23. Invalid inputs
 * ======================================================= */

describe("Header — defensive input handling", () => {
  it("renders with an empty navigation catalog", () => {
    renderHeader({
      navigationGroups: [],
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles null navigation groups", () => {
    renderHeader({
      navigationGroups: null,
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles an empty registered route list", () => {
    renderHeader({
      registeredPaths: [],
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles invalid registered route entries", () => {
    renderHeader({
      registeredPaths: [
        "/dashboard",
        null,
        undefined,
        false,
        "//example.com",
        SCRIPT_URL,
      ],
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles missing feature flags", () => {
    renderHeader({
      featureFlags: undefined,
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles null feature flags", () => {
    renderHeader({
      featureFlags: null,
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles missing current roles", () => {
    renderHeader({
      currentRoles: undefined,

      enforceRoles: true,
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles an unknown theme mode", () => {
    renderHeader({
      themeMode: "invalid-theme",
    });

    expect(getThemeSwitcher()).toBeInTheDocument();
  });

  it("handles an invalid notification type", () => {
    renderHeader({
      notifications: [
        {
          id: "invalid-type",

          title: "Test Notification",

          message: "Test message",

          type: "unknown-type",

          read: false,
        },
      ],
    });

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles invalid notification dates", async () => {
    const { user } = renderHeader({
      notifications: [
        {
          id: "invalid-date",

          title: "Invalid Date Notification",

          message: "Test notification",

          createdAt: "invalid-date",

          read: false,
        },
      ],
    });

    await user.click(getNotificationTrigger());

    expect(
      await screen.findByText("Invalid Date Notification"),
    ).toBeInTheDocument();

    expect(screen.queryByText(/^Invalid Date$/)).not.toBeInTheDocument();
  });

  it("handles absent optional callbacks", async () => {
    const { user } = renderHeader({
      onSidebarToggle: undefined,

      onToggleSidebar: undefined,

      onNavigate: undefined,

      onThemeModeChange: undefined,
    });

    await user.click(getSidebarToggle());

    expect(getHeader()).toBeInTheDocument();
  });

  it("handles an empty custom search catalog", async () => {
    const { user } = renderHeader({
      searchItems: [],
    });

    const dialog = await openSearch(user);

    expect(getSearchInput(dialog)).toBeInTheDocument();
  });

  it("handles an unknown pathname", () => {
    renderHeader(
      {},
      {
        initialPath: "/unknown-test-page",
      },
    );

    expect(getHeader()).toBeInTheDocument();
  });
});

/* =========================================================
 * 24. Security regression
 *
 * Client-side navigation tests do not replace
 * backend authorization or security testing.
 * ======================================================= */

describe("Header — security regression", () => {
  it.each([
    "https://example.com",
    "//example.com",
    SCRIPT_URL,
    "/workspace/../settings",
    "/%2e%2e/settings",
    "/dashboard?redirect=external",
    "/dashboard\\settings",
  ])("rejects unsafe navigation paths: %s", (path) => {
    expect(normalizeHeaderPath(path)).toBeNull();

    expect(
      isRegisteredHeaderPath(
        path,

        TEST_PATHS,
      ),
    ).toBe(false);
  });

  it("does not expose unregistered custom search destinations", async () => {
    const { user } = renderHeader({
      registeredPaths: ["/dashboard"],

      searchItems: [
        {
          id: "future-search",

          label: "Future CAD Tool",

          title: "Future CAD Tool",

          path: "/future-cad-tool",

          available: true,

          keywords: ["futurecadtool"],
        },
      ],
    });

    const { dialog } = await searchFor(user, "futurecadtool");

    expect(
      within(dialog).queryByText("Future CAD Tool", {
        exact: true,
      }),
    ).not.toBeInTheDocument();
  });

  it("does not allow custom search items to bypass role restrictions", async () => {
    const { user } = renderHeader({
      enforceRoles: true,

      currentRoles: ["viewer"],

      searchItems: [
        {
          id: "users",

          label: "Users",

          title: "Users",

          path: "/users",

          available: true,

          keywords: ["accounts"],
        },
      ],
    });

    const { dialog } = await searchFor(user, "accounts");

    expect(
      within(dialog).queryByText("Users", {
        exact: true,
      }),
    ).not.toBeInTheDocument();
  });

  it("does not allow custom search items to bypass feature restrictions", async () => {
    const { user } = renderHeader({
      featureFlags: {
        ...TEST_FEATURE_FLAGS,

        cadWorkspace: false,
      },

      searchItems: [
        {
          id: "workspace",

          label: "CAD Workspace",

          title: "CAD Workspace",

          path: "/workspace",

          available: true,

          keywords: ["cad"],
        },
      ],
    });

    const { dialog } = await searchFor(user, "cad");

    expect(
      within(dialog).queryByText("CAD Workspace", {
        exact: true,
      }),
    ).not.toBeInTheDocument();
  });

  it("renders notification HTML-like content as plain text", async () => {
    const unsafeTitle = "<img src=x onerror=alert(1)>";

    const { user } = renderHeader({
      notifications: [
        {
          id: "html-notification",

          title: unsafeTitle,

          message: "Plain text only",

          read: false,
        },
      ],
    });

    await user.click(getNotificationTrigger());

    expect(await screen.findByText(unsafeTitle)).toBeInTheDocument();

    expect(document.querySelector("img[onerror]")).toBeNull();
  });

  it("renders user-supplied names as plain text", async () => {
    const unsafeName = "<script>test</script>";

    const { user } = renderHeader({
      user: {
        ...TEST_USER,

        name: unsafeName,
      },
    });

    await openProfile(user);

    expect(screen.getAllByText(unsafeName).length).toBeGreaterThan(0);

    const scripts = [...document.querySelectorAll("script")];

    expect(scripts.some((script) => script.textContent === "test")).toBe(false);
  });

  it("does not execute HTML-like search queries", async () => {
    const onNavigate = vi.fn();

    const { user } = renderHeader({
      onNavigate,
    });

    const { input } = await openSearch(user).then((dialog) => ({
      input: getSearchInput(dialog),
    }));

    fireEvent.change(input, {
      target: {
        value: "<script>alert(1)</script>",
      },
    });

    await user.keyboard("{Enter}");

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 25. Component lifecycle and cleanup
 * ======================================================= */

describe("Header — lifecycle management", () => {
  it("does not invoke navigation callbacks during mounting", () => {
    const onNavigate = vi.fn();

    renderHeader({
      onNavigate,
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not invoke sidebar callbacks during mounting", () => {
    const onSidebarToggle = vi.fn();

    const onMobileMenuToggle = vi.fn();

    renderHeader({
      onSidebarToggle,

      onMobileMenuToggle,
    });

    expect(onSidebarToggle).not.toHaveBeenCalled();

    expect(onMobileMenuToggle).not.toHaveBeenCalled();
  });

  it("does not invoke theme callbacks during mounting", () => {
    const onThemeModeChange = vi.fn();

    renderHeader({
      themeMode: "dark",

      onThemeModeChange,
    });

    expect(onThemeModeChange).not.toHaveBeenCalled();
  });

  it("does not duplicate keyboard shortcuts after rerendering", async () => {
    const onSearchOpen = vi.fn();

    const { user, rerenderHeader } = renderHeader({
      onSearchOpen,
    });

    rerenderHeader({
      pageTitle: "Updated Page",
    });

    rerenderHeader({
      sidebarCollapsed: true,
    });

    rerenderHeader({
      sidebarCollapsed: false,
    });

    await user.keyboard("{Control>}k{/Control}");

    await screen.findByRole("dialog");

    expect(onSearchOpen).toHaveBeenCalledTimes(1);
  });

  it("removes global keyboard behavior after unmounting", () => {
    const onSearchOpen = vi.fn();

    const { unmount } = renderHeader({
      onSearchOpen,
    });

    unmount();

    fireEvent.keyDown(window, {
      key: "k",

      ctrlKey: true,
    });

    expect(onSearchOpen).not.toHaveBeenCalled();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("removes open search dialog content on unmount", async () => {
    const { user, unmount } = renderHeader();

    await openSearch(user);

    unmount();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("removes open profile menu content on unmount", async () => {
    const { user, unmount } = renderHeader();

    await openProfile(user);

    unmount();

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("uses the latest callback after rerendering", async () => {
    const previousCallback = vi.fn();

    const currentCallback = vi.fn();

    const { user, rerenderHeader } = renderHeader({
      onSidebarToggle: previousCallback,
    });

    rerenderHeader({
      onSidebarToggle: currentCallback,
    });

    await user.click(getSidebarToggle());

    expect(previousCallback).not.toHaveBeenCalled();

    expect(currentCallback).toHaveBeenCalledTimes(1);
  });
});

/* =========================================================
 * 26. React StrictMode regression
 * ======================================================= */

describe("Header — React StrictMode", () => {
  function renderStrictHeader(props = {}) {
    const store = createIsolatedReduxStore({
      reducer: {
        app: appReducer,
      },
    });

    return render(
      <React.StrictMode>
        <ReduxProvider store={store}>
          <JewelCadThemeProvider
            synchronizeDocument={false}
            synchronizeThemeColor={false}
            enableCssBaseline={false}
          >
            <MemoryRouter initialEntries={["/dashboard"]}>
              <Header {...createHeaderProps(props)} />

              <LocationProbe />
            </MemoryRouter>
          </JewelCadThemeProvider>
        </ReduxProvider>
      </React.StrictMode>,
    );
  }

  it("renders without duplicate Header landmarks", () => {
    renderStrictHeader();

    expect(screen.getAllByTestId(IDS.root)).toHaveLength(1);
  });

  it("invokes sidebar callbacks only once per click", async () => {
    const onSidebarToggle = vi.fn();

    renderStrictHeader({
      onSidebarToggle,
    });

    const user = userEvent.setup();

    await user.click(getSidebarToggle());

    expect(onSidebarToggle).toHaveBeenCalledTimes(1);
  });

  it("does not duplicate search shortcut listeners", async () => {
    const onSearchOpen = vi.fn();

    renderStrictHeader({
      onSearchOpen,
    });

    const user = userEvent.setup();

    await user.keyboard("{Control>}k{/Control}");

    await screen.findByRole("dialog");

    expect(onSearchOpen).toHaveBeenCalledTimes(1);
  });

  it("does not duplicate navigation callbacks", async () => {
    const onNavigate = vi.fn();

    renderStrictHeader({
      onNavigate,
    });

    const user = userEvent.setup();

    const { dialog } = await searchFor(user, "Projects");

    await user.click(getSearchResult(dialog, "Projects"));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expect(onNavigate.mock.calls[0][0]).toBe("/projects");
  });
});

/* =========================================================
 * 27. Final Header regression
 * ======================================================= */

describe("Header — final integration regression", () => {
  it.each([
    {
      width: 1440,
      mode: "light",
      direction: "ltr",
    },
    {
      width: 1440,
      mode: "dark",
      direction: "ltr",
    },
    {
      width: 390,
      mode: "light",
      direction: "ltr",
    },
    {
      width: 390,
      mode: "dark",
      direction: "ltr",
    },
    {
      width: 1440,
      mode: "dark",
      direction: "rtl",
    },
    {
      width: 390,
      mode: "light",
      direction: "rtl",
    },
  ])(
    "renders with width=$width, theme=$mode, direction=$direction",
    (options) => {
      renderHeader({}, options);

      expect(getHeader()).toBeInTheDocument();

      expect(getThemeSwitcher()).toHaveAccessibleName();

      expectCurrentPath("/dashboard");
    },
  );

  it("preserves registered navigation restrictions with all features enabled", async () => {
    const { user } = renderHeader({
      registeredPaths: ["/dashboard"],

      featureFlags: TEST_FEATURE_FLAGS,
    });

    const { dialog } = await searchFor(user, "CAD Workspace");

    expect(
      within(dialog).queryByText("CAD Workspace", {
        exact: true,
      }),
    ).not.toBeInTheDocument();
  });

  it("preserves independent Header callback ownership", async () => {
    const onSidebarToggle = vi.fn();

    const onNavigate = vi.fn();

    const onThemeModeChange = vi.fn();

    const onNotificationClick = vi.fn();

    const onLogout = vi.fn();

    const { user } = renderHeader({
      onSidebarToggle,

      onNavigate,

      onThemeModeChange,

      onNotificationClick,

      onLogout,
    });

    await user.click(getSidebarToggle());

    expect(onSidebarToggle).toHaveBeenCalledTimes(1);

    expect(onNavigate).not.toHaveBeenCalled();

    expect(onThemeModeChange).not.toHaveBeenCalled();

    expect(onNotificationClick).not.toHaveBeenCalled();

    expect(onLogout).not.toHaveBeenCalled();
  });

  it("does not modify centralized registered route defaults", () => {
    renderHeader({
      registeredPaths: TEST_PATHS,
    });

    expect(DEFAULT_REGISTERED_PATHS).toEqual(["/dashboard"]);
  });

  it("keeps the Header functional without future authentication", () => {
    renderHeader({
      user: null,

      currentRoles: [],

      enforceRoles: true,

      featureFlags: {
        authentication: false,

        cadWorkspace: false,

        projectManagement: false,
      },
    });

    expect(getHeader()).toBeInTheDocument();

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * End of Header.test.jsx
 * ======================================================= */

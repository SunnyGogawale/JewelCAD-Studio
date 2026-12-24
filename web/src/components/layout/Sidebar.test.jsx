/**
 * JewelCAD Studio
 * File: web/src/components/layout/Sidebar.test.jsx
 *
 * Phase 2 — Sidebar Component Testing
 *
 * Frameworks:
 * - Vitest
 * - React Testing Library
 * - React Router
 * - Material UI
 *
 * Production navigation logic is not mocked.
 *
 * Verification status:
 * Tests are based on the previously established Sidebar API.
 * Actual local implementation and test execution remain unverified.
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

import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";

import { createTheme, ThemeProvider } from "@mui/material/styles";

import Sidebar, {
  SIDEBAR_VERSION,
  SIDEBAR_VARIANTS,
  SIDEBAR_DEFAULTS,
  SIDEBAR_TEST_IDS,
  SIDEBAR_STORAGE_KEY,
  SIDEBAR_DEFAULT_REGISTERED_PATHS,
  SIDEBAR_NAVIGATION_GROUPS,
  DesktopSidebar,
  MobileSidebar,
  EmbeddedSidebar,
  normalizeSidebarVariant,
  normalizeSidebarNavigation,
  flattenSidebarNavigation,
  getAvailableSidebarItems,
  getActiveSidebarItem,
  createSidebarSearchItems,
  resolveSidebarIcon,
  resolveSidebarNavigationOwnership,
  readSidebarCollapsedPreference,
  writeSidebarCollapsedPreference,
  clearSidebarCollapsedPreference,
  normalizeHeaderPath,
  isSidebarRouteActive,
  createRegisteredPathSet,
} from "./Sidebar.jsx";

import {
  APP_NAVIGATION_GROUPS,
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
  isNavigationPathActive,
  createRegisteredPathSet as createCentralRegisteredPathSet,
  resolveNavigationGroups,
} from "../../config/navigationConfig.js";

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
]);

const SCRIPT_URL = ["java", "script:alert(1)"].join("");

const FEATURE_FLAGS = Object.freeze({
  projectManagement: true,
  cadWorkspace: true,
  ringDesigner: true,
  gemstoneLibrary: true,
  authentication: true,
  manufacturingValidation: false,
});

const DASHBOARD_ITEM = Object.freeze({
  id: "dashboard",
  label: "Dashboard",
  path: "/dashboard",
  iconKey: "dashboard",
  exact: true,
});

const PROJECTS_ITEM = Object.freeze({
  id: "projects",
  label: "Projects",
  path: "/projects",
  iconKey: "projects",
  feature: "projectManagement",
});

const WORKSPACE_ITEM = Object.freeze({
  id: "workspace",
  label: "CAD Workspace",
  path: "/workspace",
  iconKey: "workspace",
  exact: false,
  feature: "cadWorkspace",
});

const RING_ITEM = Object.freeze({
  id: "ring-designer",
  label: "Ring Designer",
  path: "/workspace/rings",
  iconKey: "ring",
  exact: true,
  feature: "ringDesigner",
});

const GEMSTONE_ITEM = Object.freeze({
  id: "gemstones",
  label: "Gemstones",
  path: "/gemstones",
  iconKey: "gemstones",
  feature: "gemstoneLibrary",
});

const SETTINGS_ITEM = Object.freeze({
  id: "settings",
  label: "Settings",
  path: "/settings",
  iconKey: "settings",
});

const USERS_ITEM = Object.freeze({
  id: "users",
  label: "Users",
  path: "/users",
  iconKey: "users",
  feature: "authentication",
  allowedRoles: Object.freeze(["admin", "owner"]),
});

const UPCOMING_ITEM = Object.freeze({
  id: "manufacturing",
  label: "Manufacturing",
  path: "/manufacturing",
  iconKey: "manufacturing",
  badge: "Soon",
});

const NAVIGATION_GROUPS = Object.freeze([
  Object.freeze({
    id: "overview",
    label: "Overview",
    items: Object.freeze([DASHBOARD_ITEM, PROJECTS_ITEM]),
  }),

  Object.freeze({
    id: "design",
    label: "Design Studio",
    items: Object.freeze([WORKSPACE_ITEM, RING_ITEM, GEMSTONE_ITEM]),
  }),

  Object.freeze({
    id: "manufacturing",
    label: "Manufacturing",
    items: Object.freeze([UPCOMING_ITEM]),
  }),

  Object.freeze({
    id: "administration",
    label: "Administration",
    items: Object.freeze([USERS_ITEM, SETTINGS_ITEM]),
  }),
]);

const IDS = Object.freeze({
  ...SIDEBAR_TEST_IDS,
  location: "sidebar-test-location",
  locationKey: "sidebar-test-location-key",
  controlledState: "sidebar-test-controlled-state",
  externalNavigate: "sidebar-test-external-navigate",
});

/* =========================================================
 * 2. Browser media-query fixtures
 * ======================================================= */

let viewportWidth = 1440;

let prefersReducedMotion = false;

const mediaQuerySubscriptions = new Set();

function matchesMediaQuery(query) {
  const value = String(query).toLowerCase();

  if (value.includes("prefers-reduced-motion: reduce")) {
    return prefersReducedMotion;
  }

  if (value.includes("prefers-reduced-motion: no-preference")) {
    return !prefersReducedMotion;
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

  let previousMatches = matchesMediaQuery(query);

  const mediaQueryList = {
    media: query,

    get matches() {
      return matchesMediaQuery(query);
    },

    onchange: null,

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
  };

  mediaQuerySubscriptions.add(() => {
    const nextMatches = matchesMediaQuery(query);

    if (nextMatches === previousMatches) {
      return;
    }

    previousMatches = nextMatches;

    mediaQueryList.dispatchEvent({
      type: "change",
      matches: nextMatches,
      media: query,
    });
  });

  return mediaQueryList;
}

function setViewportWidth(width) {
  act(() => {
    viewportWidth = width;

    window.innerWidth = width;

    for (const notify of mediaQuerySubscriptions) {
      notify();
    }

    window.dispatchEvent(new Event("resize"));
  });
}

function setReducedMotion(value) {
  act(() => {
    prefersReducedMotion = Boolean(value);

    for (const notify of mediaQuerySubscriptions) {
      notify();
    }
  });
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

  prefersReducedMotion = false;

  mediaQuerySubscriptions.clear();

  vi.stubGlobal("innerWidth", viewportWidth);

  vi.stubGlobal("matchMedia", vi.fn(createMediaQueryList));

  vi.stubGlobal("ResizeObserver", ResizeObserverFixture);

  window.localStorage.clear();
});

afterEach(() => {
  cleanup();

  vi.restoreAllMocks();

  window.localStorage.clear();

  mediaQuerySubscriptions.clear();

  vi.unstubAllGlobals();
});

/* =========================================================
 * 4. Router probes
 * ======================================================= */

function LocationProbe() {
  const location = useLocation();

  const navigate = useNavigate();

  return (
    <>
      <output data-testid={IDS.location}>
        {location.pathname}
        {location.search}
        {location.hash}
      </output>

      <output data-testid={IDS.locationKey}>{location.key}</output>

      <button
        type="button"
        data-testid={IDS.externalNavigate}
        onClick={() => navigate("/projects")}
      >
        External navigation
      </button>
    </>
  );
}

/* =========================================================
 * 5. Test rendering utilities
 * ======================================================= */

function createSidebarProps(overrides = {}) {
  return {
    navigationGroups: NAVIGATION_GROUPS,

    registeredPaths: REGISTERED_PATHS,

    featureFlags: FEATURE_FLAGS,

    currentRoles: ["admin"],

    enforceFeatureFlags: true,

    enforceRoles: true,

    showUnavailableModules: true,

    showBrand: true,

    showFooter: true,

    showVersion: true,

    showCollapseButton: true,

    showGroupLabels: true,

    defaultCollapsed: false,

    persistPreference: false,

    responsive: true,

    ...overrides,
  };
}

function createNavigationOptions(overrides = {}) {
  return {
    featureFlags: FEATURE_FLAGS,

    currentRoles: ["admin"],

    enforceFeatureFlags: true,

    enforceRoles: true,

    ...overrides,
  };
}

function normalizeGroups(groups = NAVIGATION_GROUPS, options = {}) {
  const {
    registeredPaths = REGISTERED_PATHS,
    showUnavailableModules = true,
    ...remainingOptions
  } = options;

  return normalizeSidebarNavigation(
    groups,
    registeredPaths,
    showUnavailableModules,
    createNavigationOptions(remainingOptions),
  );
}

function renderSidebar(overrides = {}, options = {}) {
  const {
    initialPath = "/dashboard",
    mode = "light",
    direction = "ltr",
    width = 1440,
    strict = false,
    Component = Sidebar,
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

  let currentProps = createSidebarProps(overrides);

  function createTree(props) {
    const tree = (
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={[initialPath]}>
          <div dir={direction}>
            <Component {...props} />

            <LocationProbe />
          </div>
        </MemoryRouter>
      </ThemeProvider>
    );

    return strict ? <StrictMode>{tree}</StrictMode> : tree;
  }

  const result = render(createTree(currentProps));

  return {
    ...result,

    theme,

    user: userEvent.setup(),

    rerenderSidebar(nextProps = {}) {
      currentProps = {
        ...currentProps,
        ...nextProps,
      };

      result.rerender(createTree(currentProps));
    },
  };
}

function getSidebar() {
  return screen.getByTestId(IDS.root);
}

function getNavigation() {
  return screen.getByTestId(IDS.navigation);
}

function getCollapseToggle() {
  return screen.getByTestId(IDS.collapseToggle);
}

function getNavigationLink(name) {
  return within(getNavigation()).getByRole("link", {
    name,
  });
}

function queryNavigationLink(name) {
  return within(getNavigation()).queryByRole("link", {
    name,
  });
}

function getNavigationControl(name) {
  const navigation = within(getNavigation());

  return (
    navigation.queryByRole("link", {
      name,
    }) ??
    navigation.getByRole("button", {
      name,
    })
  );
}

function expectUnavailable(name) {
  const control = getNavigationControl(name);

  expect(control).toHaveAttribute("aria-disabled", "true");

  expect(control).not.toHaveAttribute("href");
}

function expectCurrentPath(path) {
  expect(screen.getByTestId(IDS.location).textContent).toBe(path);
}

function getCurrentLocationKey() {
  return screen.getByTestId(IDS.locationKey).textContent;
}

function expectActive(name) {
  expect(getNavigationLink(name)).toHaveAttribute("aria-current", "page");
}

function expectInactive(name) {
  expect(getNavigationLink(name)).not.toHaveAttribute("aria-current", "page");
}

function createSingleGroup(items, overrides = {}) {
  return [
    {
      id: "test-group",

      label: "Test Group",

      items,

      ...overrides,
    },
  ];
}

/* =========================================================
 * 6. Controlled Sidebar fixture
 * ======================================================= */

function ControlledSidebar({ onChange, ...props }) {
  const [collapsed, setCollapsed] = useState(false);

  function handleCollapsedChange(value) {
    onChange?.(value);

    setCollapsed(value);
  }

  return (
    <>
      <Sidebar
        {...props}
        collapsed={collapsed}
        onCollapsedChange={handleCollapsedChange}
      />

      <output data-testid={IDS.controlledState}>{String(collapsed)}</output>
    </>
  );
}

/* =========================================================
 * 7. Parent-owned navigation fixture
 * ======================================================= */

function ParentOwnedSidebar({ onParentNavigate, onParentClose, ...props }) {
  const navigate = useNavigate();

  function handleNavigate(path, metadata) {
    onParentNavigate?.(path, metadata);

    navigate(path);

    onParentClose?.();
  }

  return (
    <Sidebar
      {...props}
      navigationOwner="parent"
      onNavigate={handleNavigate}
      onClose={onParentClose}
    />
  );
}

/* =========================================================
 * 8. Public API compatibility
 * ======================================================= */

describe("Sidebar — public API", () => {
  it("exports the Sidebar component", () => {
    expect(Sidebar).toBeDefined();
  });

  it("exports a semantic version", () => {
    expect(SIDEBAR_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("preserves supported variants", () => {
    expect(Object.values(SIDEBAR_VARIANTS)).toEqual(
      expect.arrayContaining(["desktop", "mobile", "embedded"]),
    );
  });

  it("exports default configuration", () => {
    expect(SIDEBAR_DEFAULTS).toBeDefined();
  });

  it("exports a namespaced storage key", () => {
    expect(SIDEBAR_STORAGE_KEY).toBe(
      "jewelcad-studio:layout:sidebar-collapsed",
    );
  });

  it("uses centralized registered route defaults", () => {
    expect(SIDEBAR_DEFAULT_REGISTERED_PATHS).toEqual(DEFAULT_REGISTERED_PATHS);
  });

  it("uses the centralized navigation catalog", () => {
    expect(SIDEBAR_NAVIGATION_GROUPS).toEqual(APP_NAVIGATION_GROUPS);
  });

  it("reuses centralized path normalization", () => {
    expect(normalizeHeaderPath).toBe(normalizeNavigationPath);
  });

  it("reuses centralized route matching", () => {
    expect(isSidebarRouteActive).toBe(isNavigationPathActive);
  });

  it("reuses centralized registered path sets", () => {
    expect(createRegisteredPathSet).toBe(createCentralRegisteredPathSet);
  });

  it("exports navigation ownership resolution", () => {
    expect(resolveSidebarNavigationOwnership).toBeTypeOf("function");
  });
});

/* =========================================================
 * 9. Variant normalization
 * ======================================================= */

describe("Sidebar — variant normalization", () => {
  it.each(["desktop", "mobile", "embedded"])(
    "preserves the %s variant",
    (variant) => {
      expect(normalizeSidebarVariant(variant)).toBe(variant);
    },
  );

  it.each([undefined, null, "", "invalid", 123, {}])(
    "uses the default for invalid variant %s",
    (variant) => {
      expect(normalizeSidebarVariant(variant)).toBe("desktop");
    },
  );
});

/* =========================================================
 * 10. Navigation normalization
 * ======================================================= */

describe("Sidebar — navigation normalization", () => {
  it("normalizes valid navigation groups", () => {
    const groups = normalizeGroups();

    expect(groups.map((group) => group.id)).toEqual([
      "overview",
      "design",
      "manufacturing",
      "administration",
    ]);
  });

  it("normalizes registered items", () => {
    const items = flattenSidebarNavigation(normalizeGroups());

    expect(items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "dashboard",
          path: "/dashboard",
          available: true,
        }),
      ]),
    );
  });

  it("marks unregistered modules as unavailable", () => {
    const items = flattenSidebarNavigation(normalizeGroups());

    const item = items.find((entry) => entry.id === "manufacturing");

    expect(item).toMatchObject({
      available: false,
      disabled: true,
      registered: false,
    });
  });

  it("returns only available items from the available-items helper", () => {
    const items = getAvailableSidebarItems(normalizeGroups());

    expect(items.length).toBeGreaterThan(0);

    expect(items.every((item) => item.available)).toBe(true);

    expect(items.some((item) => item.id === "manufacturing")).toBe(false);
  });

  it("removes duplicate item IDs", () => {
    const groups = normalizeGroups(
      createSingleGroup([
        DASHBOARD_ITEM,
        {
          ...PROJECTS_ITEM,
          id: "dashboard",
        },
      ]),
    );

    const items = flattenSidebarNavigation(groups);

    expect(items).toHaveLength(1);

    expect(items[0].path).toBe("/dashboard");
  });

  it("removes duplicate navigation paths", () => {
    const groups = normalizeGroups(
      createSingleGroup([
        DASHBOARD_ITEM,
        {
          ...DASHBOARD_ITEM,
          id: "dashboard-copy",
        },
      ]),
    );

    expect(flattenSidebarNavigation(groups)).toHaveLength(1);
  });

  it("deduplicates normalized trailing-slash paths", () => {
    const groups = normalizeGroups(
      createSingleGroup([
        DASHBOARD_ITEM,
        {
          ...DASHBOARD_ITEM,
          id: "dashboard-copy",
          path: "/dashboard/",
        },
      ]),
    );

    expect(flattenSidebarNavigation(groups)).toHaveLength(1);
  });

  it("removes duplicate items across groups", () => {
    const groups = normalizeGroups([
      {
        id: "first",
        label: "First",
        items: [DASHBOARD_ITEM],
      },
      {
        id: "second",
        label: "Second",
        items: [DASHBOARD_ITEM],
      },
    ]);

    expect(flattenSidebarNavigation(groups)).toHaveLength(1);
  });

  it("removes hidden items", () => {
    const groups = normalizeGroups(
      createSingleGroup([
        DASHBOARD_ITEM,
        {
          ...PROJECTS_ITEM,
          hidden: true,
        },
      ]),
    );

    expect(flattenSidebarNavigation(groups).map((item) => item.id)).toEqual([
      "dashboard",
    ]);
  });

  it("filters unavailable modules when requested", () => {
    const groups = normalizeGroups(NAVIGATION_GROUPS, {
      showUnavailableModules: false,
    });

    expect(
      flattenSidebarNavigation(groups).some(
        (item) => item.id === "manufacturing",
      ),
    ).toBe(false);
  });

  it("does not mutate the source navigation catalog", () => {
    const original = JSON.stringify(NAVIGATION_GROUPS);

    normalizeGroups();

    expect(JSON.stringify(NAVIGATION_GROUPS)).toBe(original);
  });
});

/* =========================================================
 * 11. Rendering and shell structure
 * ======================================================= */

describe("Sidebar — rendering", () => {
  it("renders the Sidebar root", () => {
    renderSidebar();

    expect(getSidebar()).toBeInTheDocument();
  });

  it("renders the navigation region", () => {
    renderSidebar();

    expect(getNavigation()).toBeInTheDocument();
  });

  it("renders the brand", () => {
    renderSidebar();

    expect(screen.getByTestId(IDS.brand)).toBeInTheDocument();
  });

  it("renders the footer", () => {
    renderSidebar();

    expect(screen.getByTestId(IDS.footer)).toBeInTheDocument();
  });

  it("renders the collapse toggle", () => {
    renderSidebar();

    expect(getCollapseToggle()).toBeInTheDocument();
  });

  it("renders the Dashboard link", () => {
    renderSidebar();

    expect(getNavigationLink(/dashboard/i)).toHaveAttribute(
      "href",
      "/dashboard",
    );
  });

  it("renders all registered fixture destinations", () => {
    renderSidebar();

    for (const path of REGISTERED_PATHS) {
      expect(getNavigation().querySelector(`a[href="${path}"]`)).not.toBeNull();
    }
  });

  it("renders custom brand information", () => {
    renderSidebar({
      brandName: "JewelCAD Test Studio",
      brandSubtitle: "CAD Design System",
    });

    expect(screen.getByTestId(IDS.brand)).toHaveTextContent(
      "JewelCAD Test Studio",
    );
  });

  it("renders custom footer content", () => {
    renderSidebar({
      footerContent: <span>Custom sidebar footer</span>,
    });

    expect(screen.getByText("Custom sidebar footer")).toBeInTheDocument();
  });

  it("supports hiding the brand", () => {
    renderSidebar({
      showBrand: false,
    });

    expect(screen.queryByTestId(IDS.brand)).not.toBeInTheDocument();
  });

  it("supports hiding the footer", () => {
    renderSidebar({
      showFooter: false,
    });

    expect(screen.queryByTestId(IDS.footer)).not.toBeInTheDocument();
  });

  it("supports hiding the collapse toggle", () => {
    renderSidebar({
      showCollapseButton: false,
    });

    expect(screen.queryByTestId(IDS.collapseToggle)).not.toBeInTheDocument();
  });

  it("supports a custom navigation accessible label", () => {
    renderSidebar({
      ariaLabel: "Jewellery design navigation",
    });

    expect(
      screen.getByRole("navigation", {
        name: "Jewellery design navigation",
      }),
    ).toBeInTheDocument();
  });

  it("does not display the Sidebar when visibility is disabled", () => {
    renderSidebar({
      visible: false,
    });

    const sidebar = screen.queryByTestId(IDS.root);

    if (sidebar) {
      expect(sidebar).not.toBeVisible();
    } else {
      expect(sidebar).toBeNull();
    }
  });
});

/* =========================================================
 * 12. Navigation group rendering
 * ======================================================= */

describe("Sidebar — navigation groups", () => {
  it("renders the configured navigation groups", () => {
    renderSidebar();

    expect(screen.getAllByTestId(IDS.group)).toHaveLength(
      NAVIGATION_GROUPS.length,
    );
  });

  it("renders group labels", () => {
    renderSidebar();

    expect(within(getNavigation()).getByText("Overview")).toBeInTheDocument();

    expect(
      within(getNavigation()).getByText("Design Studio"),
    ).toBeInTheDocument();
  });

  it("supports hiding group labels", () => {
    renderSidebar({
      showGroupLabels: false,
    });

    expect(
      within(getNavigation()).queryByText("Overview"),
    ).not.toBeInTheDocument();

    expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();
  });

  it("renders custom navigation groups", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([DASHBOARD_ITEM]),
    });

    expect(screen.getAllByTestId(IDS.group)).toHaveLength(1);
  });

  it("updates groups when navigation configuration changes", () => {
    const { rerenderSidebar } = renderSidebar();

    rerenderSidebar({
      navigationGroups: createSingleGroup([DASHBOARD_ITEM]),
    });

    expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();

    expect(queryNavigationLink(/projects/i)).not.toBeInTheDocument();
  });

  it("does not render duplicate navigation links", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        DASHBOARD_ITEM,
        {
          ...DASHBOARD_ITEM,
          id: "dashboard-copy",
        },
      ]),
    });

    expect(
      within(getNavigation()).getAllByRole("link", {
        name: /dashboard/i,
      }),
    ).toHaveLength(1);
  });

  it("handles an empty navigation catalog", () => {
    renderSidebar({
      navigationGroups: [],
    });

    expect(within(getNavigation()).queryAllByRole("link")).toHaveLength(0);
  });
});

/* =========================================================
 * 13. Desktop, mobile and embedded variants
 * ======================================================= */

describe("Sidebar — component variants", () => {
  it.each(["desktop", "mobile", "embedded"])(
    "renders the %s variant",
    (variant) => {
      renderSidebar({
        variant,
        responsive: false,
      });

      expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();
    },
  );

  it.each([DesktopSidebar, MobileSidebar, EmbeddedSidebar])(
    "renders a variant-specific component",
    (Component) => {
      renderSidebar(
        {
          responsive: false,
        },
        {
          Component,
        },
      );

      expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();
    },
  );

  it("does not expose the desktop collapse toggle in MobileSidebar", () => {
    renderSidebar(
      {},
      {
        Component: MobileSidebar,
        width: 390,
      },
    );

    expect(screen.queryByTestId(IDS.collapseToggle)).not.toBeInTheDocument();
  });

  it("renders mobile navigation at a narrow viewport", () => {
    renderSidebar(
      {},
      {
        Component: MobileSidebar,
        width: 320,
      },
    );

    expect(getNavigationLink(/dashboard/i)).toBeVisible();
  });

  it("renders embedded navigation without desktop breakpoint enforcement", () => {
    renderSidebar(
      {
        responsive: false,
      },
      {
        Component: EmbeddedSidebar,
        width: 390,
      },
    );

    expect(getNavigationLink(/dashboard/i)).toBeVisible();
  });
});

/* =========================================================
 * 14. Expanded and collapsed states
 * ======================================================= */

describe("Sidebar — expanded and collapsed states", () => {
  it("renders expanded navigation by default", () => {
    renderSidebar({
      defaultCollapsed: false,
    });

    expect(within(getNavigation()).getByText("Dashboard")).toBeVisible();
  });

  it("preserves accessible navigation in collapsed mode", () => {
    renderSidebar({
      collapsed: true,
    });

    expect(getNavigationLink(/dashboard/i)).toHaveAccessibleName(/dashboard/i);
  });

  it("preserves destinations when collapsed", () => {
    renderSidebar({
      collapsed: true,
    });

    expect(getNavigationLink(/projects/i)).toHaveAttribute("href", "/projects");
  });

  it("updates collapsed state through the controlled fixture", async () => {
    const onChange = vi.fn();

    const { user } = renderSidebar(
      {
        onChange,
      },
      {
        Component: ControlledSidebar,
      },
    );

    expect(screen.getByTestId(IDS.controlledState)).toHaveTextContent("false");

    await user.click(getCollapseToggle());

    expect(screen.getByTestId(IDS.controlledState)).toHaveTextContent("true");

    expect(onChange).toHaveBeenCalledTimes(1);

    expect(onChange).toHaveBeenLastCalledWith(true);
  });

  it("supports controlled expansion", async () => {
    const { user } = renderSidebar(
      {},
      {
        Component: ControlledSidebar,
      },
    );

    await user.click(getCollapseToggle());

    await user.click(getCollapseToggle());

    expect(screen.getByTestId(IDS.controlledState)).toHaveTextContent("false");
  });

  it("does not navigate when collapse state changes", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebar({
      onNavigate,
    });

    await user.click(getCollapseToggle());

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("preserves navigation after collapse", async () => {
    const { user } = renderSidebar();

    await user.click(getCollapseToggle());

    await user.click(getNavigationLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("does not invoke state callbacks during rendering", () => {
    const onCollapsedChange = vi.fn();

    renderSidebar({
      onCollapsedChange,
    });

    expect(onCollapsedChange).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 15. Controlled and uncontrolled state
 * ======================================================= */

describe("Sidebar — state ownership", () => {
  it("reports a controlled collapse request once", async () => {
    const onCollapsedChange = vi.fn();

    const { user } = renderSidebar({
      collapsed: false,

      onCollapsedChange,
    });

    await user.click(getCollapseToggle());

    expect(onCollapsedChange).toHaveBeenCalledTimes(1);

    expect(onCollapsedChange).toHaveBeenCalledWith(true);
  });

  it("does not change a controlled value without a parent update", async () => {
    const onCollapsedChange = vi.fn();

    const { user } = renderSidebar({
      collapsed: false,

      onCollapsedChange,
    });

    await user.click(getCollapseToggle());

    await user.click(getCollapseToggle());

    expect(onCollapsedChange.mock.calls).toEqual([[true], [true]]);
  });

  it("supports parent-controlled property updates", async () => {
    const onCollapsedChange = vi.fn();

    const { user, rerenderSidebar } = renderSidebar({
      collapsed: false,

      onCollapsedChange,
    });

    rerenderSidebar({
      collapsed: true,
    });

    await user.click(getCollapseToggle());

    expect(onCollapsedChange).toHaveBeenCalledWith(false);
  });

  it("supports uncontrolled collapse and expansion", async () => {
    const onCollapsedChange = vi.fn();

    const { user } = renderSidebar({
      defaultCollapsed: false,

      onCollapsedChange,
    });

    await user.click(getCollapseToggle());

    await user.click(getCollapseToggle());

    expect(onCollapsedChange.mock.calls).toEqual([[true], [false]]);
  });

  it("honors the default collapsed preference", async () => {
    const onCollapsedChange = vi.fn();

    const { user } = renderSidebar({
      defaultCollapsed: true,

      onCollapsedChange,
    });

    await user.click(getCollapseToggle());

    expect(onCollapsedChange).toHaveBeenCalledWith(false);
  });

  it("does not call the legacy toggle callback more than once", async () => {
    const onToggle = vi.fn();

    const { user } = renderSidebar({
      onToggle,
    });

    await user.click(getCollapseToggle());

    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});

/* =========================================================
 * 16. Local storage preference helpers
 * ======================================================= */

describe("Sidebar — storage helpers", () => {
  it("exports storage preference helpers", () => {
    expect(readSidebarCollapsedPreference).toBeTypeOf("function");

    expect(writeSidebarCollapsedPreference).toBeTypeOf("function");

    expect(clearSidebarCollapsedPreference).toBeTypeOf("function");
  });

  it.each([true, false])(
    "round-trips the %s collapsed preference",
    (collapsed) => {
      writeSidebarCollapsedPreference(collapsed);

      expect(readSidebarCollapsedPreference()).toBe(collapsed);
    },
  );

  it("uses the namespaced storage key", () => {
    writeSidebarCollapsedPreference(true);

    expect(window.localStorage.getItem(SIDEBAR_STORAGE_KEY)).not.toBeNull();
  });

  it("clears the saved preference", () => {
    writeSidebarCollapsedPreference(true);

    clearSidebarCollapsedPreference();

    expect(window.localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBeNull();
  });

  it("does not throw for malformed storage data", () => {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, "invalid-preference");

    expect(() => readSidebarCollapsedPreference()).not.toThrow();
  });

  it("does not throw when storage reads are blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Storage unavailable", "SecurityError");
    });

    expect(() => readSidebarCollapsedPreference()).not.toThrow();
  });

  it("does not throw when storage writes fail", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage quota exceeded", "QuotaExceededError");
    });

    expect(() => writeSidebarCollapsedPreference(true)).not.toThrow();
  });

  it("does not throw when storage removal fails", () => {
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new DOMException("Storage unavailable", "SecurityError");
    });

    expect(() => clearSidebarCollapsedPreference()).not.toThrow();
  });
});

/* =========================================================
 * 17. Sidebar preference persistence
 * ======================================================= */

describe("Sidebar — preference persistence", () => {
  it("persists uncontrolled collapse state", async () => {
    const { user } = renderSidebar({
      persistPreference: true,
    });

    await user.click(getCollapseToggle());

    expect(readSidebarCollapsedPreference()).toBe(true);
  });

  it("persists uncontrolled expansion state", async () => {
    const { user } = renderSidebar({
      persistPreference: true,
    });

    await user.click(getCollapseToggle());

    await user.click(getCollapseToggle());

    expect(readSidebarCollapsedPreference()).toBe(false);
  });

  it("restores a previously saved preference", async () => {
    writeSidebarCollapsedPreference(true);

    const onCollapsedChange = vi.fn();

    const { user } = renderSidebar({
      persistPreference: true,

      onCollapsedChange,
    });

    await user.click(getCollapseToggle());

    expect(onCollapsedChange).toHaveBeenCalledWith(false);
  });

  it("restores the preference after remounting", async () => {
    const first = renderSidebar({
      persistPreference: true,
    });

    await first.user.click(getCollapseToggle());

    first.unmount();

    const onCollapsedChange = vi.fn();

    const second = renderSidebar({
      persistPreference: true,

      onCollapsedChange,
    });

    await second.user.click(getCollapseToggle());

    expect(onCollapsedChange).toHaveBeenCalledWith(false);
  });

  it("does not persist when persistence is disabled", async () => {
    const { user } = renderSidebar({
      persistPreference: false,
    });

    await user.click(getCollapseToggle());

    expect(window.localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBeNull();
  });

  it("does not override controlled state with stored preferences", async () => {
    writeSidebarCollapsedPreference(true);

    const onCollapsedChange = vi.fn();

    const { user } = renderSidebar({
      collapsed: false,

      persistPreference: true,

      onCollapsedChange,
    });

    await user.click(getCollapseToggle());

    expect(onCollapsedChange).toHaveBeenCalledWith(true);
  });

  it("does not overwrite desktop preferences from MobileSidebar", async () => {
    writeSidebarCollapsedPreference(true);

    const { user } = renderSidebar(
      {
        persistPreference: true,
      },
      {
        Component: MobileSidebar,
        width: 390,
      },
    );

    await user.click(getNavigationLink(/projects/i));

    expect(readSidebarCollapsedPreference()).toBe(true);
  });
});

/* =========================================================
 * 18. Active route matching
 * ======================================================= */

describe("Sidebar — active navigation", () => {
  it("marks Dashboard as the current page", () => {
    renderSidebar();

    expectActive(/dashboard/i);

    expectInactive(/projects/i);
  });

  it("marks Projects as the current page", () => {
    renderSidebar(
      {},
      {
        initialPath: "/projects",
      },
    );

    expectActive(/projects/i);

    expectInactive(/dashboard/i);
  });

  it("matches nested CAD workspace routes", () => {
    renderSidebar(
      {},
      {
        initialPath: "/workspace/rings",
      },
    );

    expectActive(/cad workspace/i);

    expectActive(/ring designer/i);
  });

  it("does not match unrelated route prefixes", () => {
    renderSidebar(
      {},
      {
        initialPath: "/workspace-other",
      },
    );

    expectInactive(/cad workspace/i);
  });

  it("does not match nested paths in exact mode", () => {
    renderSidebar(
      {},
      {
        initialPath: "/dashboard/statistics",
      },
    );

    expectInactive(/dashboard/i);
  });

  it("ignores current-location query parameters", () => {
    renderSidebar(
      {},
      {
        initialPath: "/dashboard?tab=overview",
      },
    );

    expectActive(/dashboard/i);
  });

  it("ignores current-location hash fragments", () => {
    renderSidebar(
      {},
      {
        initialPath: "/dashboard#statistics",
      },
    );

    expectActive(/dashboard/i);
  });

  it("supports a trailing slash in the current location", () => {
    renderSidebar(
      {},
      {
        initialPath: "/dashboard/",
      },
    );

    expectActive(/dashboard/i);
  });

  it("supports an explicit pathname override", () => {
    renderSidebar({
      pathname: "/projects",
    });

    expectActive(/projects/i);
  });

  it("updates active routes after navigation", async () => {
    const { user } = renderSidebar();

    await user.click(getNavigationLink(/projects/i));

    expectActive(/projects/i);

    expectInactive(/dashboard/i);
  });

  it("updates active routes after external navigation", async () => {
    const { user } = renderSidebar();

    await user.click(screen.getByTestId(IDS.externalNavigate));

    expectActive(/projects/i);
  });

  it("does not mark an unavailable module as current", () => {
    renderSidebar(
      {},
      {
        initialPath: "/manufacturing",
      },
    );

    expect(getNavigationControl(/manufacturing/i)).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});

/* =========================================================
 * 19. Active-item helper
 * ======================================================= */

describe("Sidebar — active-item resolution", () => {
  it("resolves the most specific matching route", () => {
    const groups = normalizeGroups();

    const item = getActiveSidebarItem("/workspace/rings", groups);

    expect(item).toMatchObject({
      id: "ring-designer",
      path: "/workspace/rings",
    });
  });

  it("returns no active item for an unrelated route", () => {
    const item = getActiveSidebarItem("/unknown", normalizeGroups());

    expect(item).toBeNull();
  });
});

/* =========================================================
 * 20. Registered route validation
 * ======================================================= */

describe("Sidebar — registered routes", () => {
  it("uses the unlocked preview destinations by default", () => {
    renderSidebar({
      registeredPaths: DEFAULT_REGISTERED_PATHS,
    });

    expect(getNavigationLink(/dashboard/i)).toHaveAttribute(
      "href",
      "/dashboard",
    );

    expect(getNavigationLink(/cad workspace/i)).toHaveAttribute(
      "href",
      "/workspace",
    );
  });

  it("supports registered paths supplied as a Set", () => {
    renderSidebar({
      registeredPaths: new Set(REGISTERED_PATHS),
    });

    expect(getNavigationLink(/projects/i)).toHaveAttribute("href", "/projects");
  });

  it("does not automatically register nested paths", () => {
    renderSidebar({
      registeredPaths: ["/dashboard", "/workspace"],
    });

    expectUnavailable(/ring designer/i);
  });

  it("updates available routes when the catalog changes", () => {
    const { rerenderSidebar } = renderSidebar({
      registeredPaths: ["/dashboard"],
    });

    expectUnavailable(/projects/i);

    rerenderSidebar({
      registeredPaths: REGISTERED_PATHS,
    });

    expect(getNavigationLink(/projects/i)).toHaveAttribute("href", "/projects");
  });

  it("does not allow explicit metadata to register an unknown route", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...UPCOMING_ITEM,
          registered: true,
          registeredRoute: true,
          available: true,
        },
      ]),
    });

    expectUnavailable(/manufacturing/i);
  });

  it("does not mutate centralized registered routes", () => {
    const registeredPaths = [...DEFAULT_REGISTERED_PATHS];

    renderSidebar();

    expect(DEFAULT_REGISTERED_PATHS).toEqual(registeredPaths);
  });
});

/* =========================================================
 * 21. Item-level feature restrictions
 * ======================================================= */

describe("Sidebar — feature flags", () => {
  it("allows enabled registered features", () => {
    renderSidebar();

    expect(getNavigationLink(/cad workspace/i)).toBeInTheDocument();
  });

  it("disables a feature when its flag is false", () => {
    renderSidebar({
      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    expectUnavailable(/cad workspace/i);
  });

  it("rejects unknown feature flags", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...PROJECTS_ITEM,
          feature: "unknownFeature",
        },
      ]),
    });

    expectUnavailable(/projects/i);
  });

  it("requires all mandatory feature flags", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...WORKSPACE_ITEM,

          requiredFeatures: ["cadWorkspace", "ringDesigner"],
        },
      ]),

      featureFlags: {
        ...FEATURE_FLAGS,
        ringDesigner: false,
      },
    });

    expectUnavailable(/cad workspace/i);
  });

  it("allows an item when all required features are enabled", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...WORKSPACE_ITEM,

          requiredFeatures: ["cadWorkspace", "ringDesigner"],
        },
      ]),
    });

    expect(getNavigationLink(/cad workspace/i)).toBeInTheDocument();
  });

  it("supports explicitly disabled feature enforcement", () => {
    renderSidebar({
      enforceFeatureFlags: false,

      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    expect(getNavigationLink(/cad workspace/i)).toBeInTheDocument();
  });

  it("updates feature availability after rerendering", () => {
    const { rerenderSidebar } = renderSidebar();

    rerenderSidebar({
      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    expectUnavailable(/cad workspace/i);
  });

  it("does not navigate to a disabled feature", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebar({
      onNavigate,

      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    await user.click(getNavigationControl(/cad workspace/i));

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 22. Item-level role restrictions
 * ======================================================= */

describe("Sidebar — role restrictions", () => {
  it.each(["admin", "owner"])("allows the authorized %s role", (role) => {
    renderSidebar({
      currentRoles: [role],
    });

    expect(getNavigationLink(/users/i)).toBeInTheDocument();
  });

  it.each(["designer", "viewer", "reviewer", "manufacturer"])(
    "prevents Users navigation for the %s role",
    (role) => {
      renderSidebar({
        currentRoles: [role],
      });

      expect(queryNavigationLink(/users/i)).not.toBeInTheDocument();
    },
  );

  it("prevents protected navigation without roles", () => {
    renderSidebar({
      currentRoles: [],
    });

    expect(queryNavigationLink(/users/i)).not.toBeInTheDocument();
  });

  it("preserves unrestricted navigation without roles", () => {
    renderSidebar({
      currentRoles: [],
    });

    expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();
  });

  it("supports multiple roles", () => {
    renderSidebar({
      currentRoles: ["designer", "admin"],
    });

    expect(getNavigationLink(/users/i)).toBeInTheDocument();
  });

  it("supports explicitly disabled role enforcement", () => {
    renderSidebar({
      currentRoles: ["viewer"],

      enforceRoles: false,
    });

    expect(getNavigationLink(/users/i)).toBeInTheDocument();
  });

  it("updates availability after role changes", () => {
    const { rerenderSidebar } = renderSidebar({
      currentRoles: ["admin"],
    });

    rerenderSidebar({
      currentRoles: ["viewer"],
    });

    expect(queryNavigationLink(/users/i)).not.toBeInTheDocument();
  });

  it("does not let authorized roles bypass feature restrictions", () => {
    renderSidebar({
      currentRoles: ["admin"],

      featureFlags: {
        ...FEATURE_FLAGS,
        authentication: false,
      },
    });

    expect(queryNavigationLink(/users/i)).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 23. Group-level access regression
 *
 * These are mandatory regression tests.
 *
 * A failure indicates that Sidebar group normalization
 * does not enforce the centralized group-level policy.
 *
 * Do not skip or weaken these assertions to obtain a
 * passing test suite.
 * ======================================================= */

describe("Sidebar — group-level restrictions", () => {
  const restrictedGroup = {
    id: "restricted-administration",

    label: "Restricted Administration",

    allowedRoles: ["admin", "owner"],

    items: [SETTINGS_ITEM],
  };

  const featureRestrictedGroup = {
    id: "restricted-design",

    label: "Restricted Design",

    feature: "cadWorkspace",

    items: [GEMSTONE_ITEM],
  };

  it("central navigation excludes an unauthorized group", () => {
    const groups = resolveNavigationGroups({
      groups: [restrictedGroup],

      registeredPaths: REGISTERED_PATHS,

      featureFlags: FEATURE_FLAGS,

      currentRoles: ["viewer"],

      enforceRoles: true,

      enforceFeatureFlags: true,

      showUnavailableModules: true,

      showRestrictedModules: false,
    });

    expect(groups).toHaveLength(0);
  });

  it("Sidebar normalization excludes an unauthorized group", () => {
    const groups = normalizeGroups([restrictedGroup], {
      currentRoles: ["viewer"],

      enforceRoles: true,
    });

    expect(flattenSidebarNavigation(groups)).toHaveLength(0);
  });

  it("does not expose children of unauthorized groups as links", () => {
    renderSidebar({
      navigationGroups: [restrictedGroup],

      currentRoles: ["viewer"],

      enforceRoles: true,
    });

    expect(queryNavigationLink(/settings/i)).not.toBeInTheDocument();
  });

  it("allows children of authorized groups", () => {
    renderSidebar({
      navigationGroups: [restrictedGroup],

      currentRoles: ["admin"],
    });

    expect(getNavigationLink(/settings/i)).toBeInTheDocument();
  });

  it("excludes groups with disabled feature flags", () => {
    const groups = normalizeGroups([featureRestrictedGroup], {
      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    expect(flattenSidebarNavigation(groups)).toHaveLength(0);
  });

  it("does not expose enabled child items under disabled feature groups", () => {
    renderSidebar({
      navigationGroups: [featureRestrictedGroup],

      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
        gemstoneLibrary: true,
      },
    });

    expect(queryNavigationLink(/gemstones/i)).not.toBeInTheDocument();
  });

  it("allows children of enabled feature groups", () => {
    renderSidebar({
      navigationGroups: [featureRestrictedGroup],
    });

    expect(getNavigationLink(/gemstones/i)).toBeInTheDocument();
  });

  it("does not expose children of hidden groups", () => {
    renderSidebar({
      navigationGroups: [
        {
          ...restrictedGroup,
          hidden: true,
        },
      ],
    });

    expect(queryNavigationLink(/settings/i)).not.toBeInTheDocument();
  });

  it("does not expose group-restricted items through Sidebar search", () => {
    const groups = normalizeGroups([restrictedGroup], {
      currentRoles: ["viewer"],
    });

    const searchItems = createSidebarSearchItems(groups);

    expect(searchItems.some((item) => item.path === "/settings")).toBe(false);
  });

  it("does not expose group-restricted destinations in MobileSidebar", () => {
    renderSidebar(
      {
        navigationGroups: [restrictedGroup],

        currentRoles: ["viewer"],
      },
      {
        Component: MobileSidebar,
        width: 390,
      },
    );

    expect(queryNavigationLink(/settings/i)).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 24. Unavailable and upcoming modules
 * ======================================================= */

describe("Sidebar — unavailable modules", () => {
  it("renders upcoming modules without navigation links", () => {
    renderSidebar();

    expectUnavailable(/manufacturing/i);
  });

  it("renders an upcoming badge", () => {
    renderSidebar();

    expect(
      within(getNavigationControl(/manufacturing/i)).getByTestId(
        "sidebar-item-badge",
      ),
    ).toBeInTheDocument();
  });

  it("hides unavailable modules when requested", () => {
    renderSidebar({
      showUnavailableModules: false,
    });

    expect(
      within(getNavigation()).queryByRole("button", {
        name: /manufacturing/i,
      }),
    ).not.toBeInTheDocument();

    expect(queryNavigationLink(/manufacturing/i)).not.toBeInTheDocument();
  });

  it("does not navigate to upcoming modules", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebar({
      onNavigate,
    });

    await user.click(getNavigationControl(/manufacturing/i));

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("does not render hidden navigation items", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        DASHBOARD_ITEM,
        {
          ...PROJECTS_ITEM,
          hidden: true,
        },
      ]),
    });

    expect(queryNavigationLink(/projects/i)).not.toBeInTheDocument();
  });

  it("honors explicitly disabled navigation items", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...PROJECTS_ITEM,
          disabled: true,
        },
      ]),
    });

    expectUnavailable(/projects/i);
  });
});

/* =========================================================
 * 25. SidebarItem integration
 * ======================================================= */

describe("Sidebar — SidebarItem integration", () => {
  it("renders accessible SidebarItem links", () => {
    renderSidebar();

    expect(getNavigationLink(/dashboard/i)).toHaveAccessibleName(/dashboard/i);
  });

  it("renders registered navigation destinations", () => {
    renderSidebar();

    expect(getNavigationLink(/ring designer/i)).toHaveAttribute(
      "href",
      "/workspace/rings",
    );
  });

  it("propagates item-level disabled states", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...PROJECTS_ITEM,
          disabled: true,
        },
      ]),
    });

    expectUnavailable(/projects/i);
  });

  it("propagates item badge metadata", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...PROJECTS_ITEM,
          badge: "New",
        },
      ]),
    });

    expect(
      within(getNavigationLink(/projects/i)).getByText("New"),
    ).toBeInTheDocument();
  });

  it.each(["standard", "compact", "workspace"])(
    "supports the %s SidebarItem variant",
    (itemVariant) => {
      renderSidebar({
        itemVariant,
      });

      expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();
    },
  );

  it("preserves accessible names for collapsed items", () => {
    renderSidebar({
      collapsed: true,
    });

    expect(getNavigationLink(/projects/i)).toHaveAccessibleName(/projects/i);
  });
});

/* =========================================================
 * 26. Icon registry integration
 * ======================================================= */

describe("Sidebar — icon registry", () => {
  it("exports the Sidebar icon resolver", () => {
    expect(resolveSidebarIcon).toBeTypeOf("function");
  });

  it("renders a registered icon", () => {
    renderSidebar();

    expect(getNavigationLink(/dashboard/i).querySelector("svg")).not.toBeNull();
  });

  it("renders a fallback icon for an unknown icon key", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...DASHBOARD_ITEM,
          iconKey: "unknown-sidebar-icon",
        },
      ]),
    });

    expect(getNavigationLink(/dashboard/i).querySelector("svg")).not.toBeNull();
  });

  it("handles a missing icon key", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...DASHBOARD_ITEM,
          iconKey: undefined,
        },
      ]),
    });

    expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();
  });

  it("preserves icons in collapsed mode", () => {
    renderSidebar({
      collapsed: true,
    });

    expect(getNavigationLink(/dashboard/i).querySelector("svg")).not.toBeNull();
  });
});

/* =========================================================
 * 27. Sidebar search integration
 * ======================================================= */

describe("Sidebar — navigation search", () => {
  it("includes registered available navigation items", () => {
    const items = createSidebarSearchItems(normalizeGroups());

    expect(items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: "/dashboard",
        }),
        expect.objectContaining({
          path: "/projects",
        }),
      ]),
    );
  });

  it("excludes upcoming modules", () => {
    const items = createSidebarSearchItems(normalizeGroups());

    expect(items.some((item) => item.path === "/manufacturing")).toBe(false);
  });

  it("excludes disabled features", () => {
    const items = createSidebarSearchItems(
      normalizeGroups(NAVIGATION_GROUPS, {
        featureFlags: {
          ...FEATURE_FLAGS,
          cadWorkspace: false,
        },
      }),
    );

    expect(items.some((item) => item.path === "/workspace")).toBe(false);
  });

  it("excludes unauthorized items", () => {
    const items = createSidebarSearchItems(
      normalizeGroups(NAVIGATION_GROUPS, {
        currentRoles: ["viewer"],
      }),
    );

    expect(items.some((item) => item.path === "/users")).toBe(false);
  });

  it("does not return duplicate search destinations", () => {
    const items = createSidebarSearchItems(normalizeGroups());

    const paths = items.map((item) => item.path);

    expect(new Set(paths).size).toBe(paths.length);
  });
});

/* =========================================================
 * 28. Router navigation
 * ======================================================= */

describe("Sidebar — router navigation", () => {
  it("navigates through React Router by default", async () => {
    const { user } = renderSidebar();

    await user.click(getNavigationLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("navigates to a registered nested route", async () => {
    const { user } = renderSidebar();

    await user.click(getNavigationLink(/ring designer/i));

    expectCurrentPath("/workspace/rings");
  });

  it("does not navigate during rendering", () => {
    renderSidebar();

    expectCurrentPath("/dashboard");
  });

  it("does not navigate on pointer hover", async () => {
    const { user } = renderSidebar();

    await user.hover(getNavigationLink(/projects/i));

    expectCurrentPath("/dashboard");
  });

  it("does not navigate on focus alone", () => {
    renderSidebar();

    getNavigationLink(/projects/i).focus();

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 29. External navigation ownership
 * ======================================================= */

describe("Sidebar — navigation ownership", () => {
  it("delegates navigation to the external owner once", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebar({
      onNavigate,
    });

    await user.click(getNavigationLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expect(onNavigate.mock.calls[0][0]).toBe("/projects");
  });

  it("does not perform internal router navigation when an external owner exists", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebar({
      onNavigate,
    });

    const previousKey = getCurrentLocationKey();

    await user.click(getNavigationLink(/projects/i));

    expectCurrentPath("/dashboard");

    expect(getCurrentLocationKey()).toBe(previousKey);
  });

  it("honors an external navigation veto", async () => {
    const onNavigate = vi.fn(() => false);

    const { user } = renderSidebar({
      onNavigate,
    });

    await user.click(getNavigationLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expectCurrentPath("/dashboard");
  });

  it("uses the latest navigation callback after rerendering", async () => {
    const first = vi.fn();

    const second = vi.fn();

    const { user, rerenderSidebar } = renderSidebar({
      onNavigate: first,
    });

    rerenderSidebar({
      onNavigate: second,
    });

    await user.click(getNavigationLink(/projects/i));

    expect(first).not.toHaveBeenCalled();

    expect(second).toHaveBeenCalledTimes(1);
  });

  it("does not invoke callbacks during mounting or configuration updates", () => {
    const onNavigate = vi.fn();

    const { rerenderSidebar } = renderSidebar({
      onNavigate,
    });

    rerenderSidebar({
      collapsed: true,
    });

    rerenderSidebar({
      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 30. Mobile drawer navigation ownership
 *
 * Tests the Sidebar contract used by MobileDrawer.
 * Actual Drawer mounting and swipe behavior belong
 * in MobileDrawer.test.jsx.
 * ======================================================= */

describe("Sidebar — mobile navigation ownership", () => {
  it("closes Sidebar-owned mobile navigation after a successful click", async () => {
    const onClose = vi.fn();

    const { user } = renderSidebar(
      {
        variant: "mobile",

        responsive: false,

        navigationOwner: "sidebar",

        closeOnNavigation: true,

        onClose,
      },
      {
        width: 390,
      },
    );

    await user.click(getNavigationLink(/projects/i));

    expectCurrentPath("/projects");

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not close when closeOnNavigation is false", async () => {
    const onClose = vi.fn();

    const { user } = renderSidebar(
      {
        variant: "mobile",

        responsive: false,

        navigationOwner: "sidebar",

        closeOnNavigation: false,

        onClose,
      },
      {
        width: 390,
      },
    );

    await user.click(getNavigationLink(/projects/i));

    expectCurrentPath("/projects");

    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not close after rejected navigation", async () => {
    const onClose = vi.fn();

    const onNavigate = vi.fn(() => false);

    const { user } = renderSidebar(
      {
        variant: "mobile",

        responsive: false,

        navigationOwner: "sidebar",

        closeOnNavigation: true,

        onNavigate,

        onClose,
      },
      {
        width: 390,
      },
    );

    await user.click(getNavigationLink(/projects/i));

    expect(onClose).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("does not close after clicking an unavailable item", async () => {
    const onClose = vi.fn();

    const { user } = renderSidebar(
      {
        variant: "mobile",

        responsive: false,

        navigationOwner: "sidebar",

        closeOnNavigation: true,

        onClose,
      },
      {
        width: 390,
      },
    );

    await user.click(getNavigationControl(/manufacturing/i));

    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not duplicate parent-owned drawer closing", async () => {
    const onParentNavigate = vi.fn();

    const onParentClose = vi.fn();

    const { user } = renderSidebar(
      {
        variant: "mobile",

        responsive: false,

        closeOnNavigation: true,

        onParentNavigate,

        onParentClose,
      },
      {
        Component: ParentOwnedSidebar,
        width: 390,
      },
    );

    await user.click(getNavigationLink(/projects/i));

    expectCurrentPath("/projects");

    expect(onParentNavigate).toHaveBeenCalledTimes(1);

    expect(onParentClose).toHaveBeenCalledTimes(1);
  });

  it("does not close desktop navigation after a route change", async () => {
    const onClose = vi.fn();

    const { user } = renderSidebar({
      variant: "desktop",

      onClose,

      closeOnNavigation: true,
    });

    await user.click(getNavigationLink(/projects/i));

    expect(onClose).not.toHaveBeenCalled();
  });

  it("supports the mobile close button", async () => {
    const onClose = vi.fn();

    const { user } = renderSidebar(
      {
        onClose,
      },
      {
        Component: MobileSidebar,
        width: 390,
      },
    );

    await user.click(screen.getByTestId(IDS.mobileClose));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

/* =========================================================
 * 31. Modified navigation events
 * ======================================================= */

describe("Sidebar — modified clicks", () => {
  it.each(["ctrlKey", "metaKey", "shiftKey", "altKey"])(
    "preserves native navigation for %s",
    (modifier) => {
      const onNavigate = vi.fn();

      const onClose = vi.fn();

      renderSidebar({
        onNavigate,
        onClose,
      });

      const link = getNavigationLink(/projects/i);

      let preventedByComponent;

      function suppressNativeNavigation(event) {
        preventedByComponent = event.defaultPrevented;

        event.preventDefault();
      }

      document.addEventListener("click", suppressNativeNavigation);

      try {
        fireEvent.click(link, {
          button: 0,

          [modifier]: true,
        });
      } finally {
        document.removeEventListener("click", suppressNativeNavigation);
      }

      expect(onNavigate).not.toHaveBeenCalled();

      expect(onClose).not.toHaveBeenCalled();

      expect(preventedByComponent).toBe(false);

      expectCurrentPath("/dashboard");
    },
  );

  it("does not navigate internally on a middle click", () => {
    const onNavigate = vi.fn();

    renderSidebar({
      onNavigate,
    });

    fireEvent(
      getNavigationLink(/projects/i),
      new MouseEvent("auxclick", {
        bubbles: true,
        cancelable: true,
        button: 1,
      }),
    );

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 32. Responsive breakpoints
 * ======================================================= */

describe("Sidebar — responsive behavior", () => {
  it.each([900, 1024, 1280, 1440, 1920])(
    "renders desktop navigation at %ipx",
    (width) => {
      renderSidebar(
        {
          desktopBreakpoint: "md",
        },
        {
          width,
        },
      );

      expect(getSidebar()).toBeVisible();
    },
  );

  it.each([320, 375, 390, 600, 768, 899])(
    "hides responsive desktop navigation at %ipx",
    (width) => {
      renderSidebar(
        {
          desktopBreakpoint: "md",

          responsive: true,
        },
        {
          width,
        },
      );

      const sidebar = screen.queryByTestId(IDS.root);

      if (sidebar) {
        expect(sidebar).not.toBeVisible();
      } else {
        expect(sidebar).toBeNull();
      }
    },
  );

  it("responds to desktop-to-mobile viewport changes", async () => {
    renderSidebar();

    expect(getSidebar()).toBeVisible();

    setViewportWidth(390);

    await waitFor(() => {
      const sidebar = screen.queryByTestId(IDS.root);

      if (sidebar) {
        expect(sidebar).not.toBeVisible();
      } else {
        expect(sidebar).toBeNull();
      }
    });
  });

  it("responds to mobile-to-desktop viewport changes", async () => {
    renderSidebar(
      {},
      {
        width: 390,
      },
    );

    setViewportWidth(1440);

    await waitFor(() => {
      expect(getSidebar()).toBeVisible();
    });
  });

  it("supports disabling responsive breakpoint enforcement", () => {
    renderSidebar(
      {
        responsive: false,
      },
      {
        width: 390,
      },
    );

    expect(getSidebar()).toBeVisible();
  });

  it("supports a custom desktop breakpoint", () => {
    renderSidebar(
      {
        desktopBreakpoint: "sm",
      },
      {
        width: 768,
      },
    );

    expect(getSidebar()).toBeVisible();
  });

  it("does not trigger navigation during viewport changes", () => {
    const onNavigate = vi.fn();

    renderSidebar({
      onNavigate,
    });

    setViewportWidth(390);

    setViewportWidth(1440);

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 33. Keyboard accessibility
 * ======================================================= */

describe("Sidebar — keyboard accessibility", () => {
  it("exposes a named navigation landmark", () => {
    renderSidebar({
      ariaLabel: "Application navigation",
    });

    expect(
      screen.getByRole("navigation", {
        name: "Application navigation",
      }),
    ).toBeInTheDocument();
  });

  it("exposes accessible names for every registered link", () => {
    renderSidebar();

    const links = within(getNavigation()).getAllByRole("link");

    for (const link of links) {
      expect(link).toHaveAccessibleName();
    }
  });

  it("supports Enter navigation", async () => {
    const { user } = renderSidebar();

    const link = getNavigationLink(/projects/i);

    act(() => {
      link.focus();
    });

    expect(link).toHaveFocus();

    await user.keyboard("{Enter}");

    expectCurrentPath("/projects");
  });

  it("does not treat Space as native link activation", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebar({
      onNavigate,
    });

    act(() => {
      getNavigationLink(/projects/i).focus();
    });

    await user.keyboard(" ");

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not navigate when keyboard focus enters a link", () => {
    const onNavigate = vi.fn();

    renderSidebar({
      onNavigate,
    });

    act(() => {
      getNavigationLink(/projects/i).focus();
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("supports keyboard activation of the collapse toggle", async () => {
    const onCollapsedChange = vi.fn();

    const { user } = renderSidebar({
      onCollapsedChange,
    });

    act(() => {
      getCollapseToggle().focus();
    });

    await user.keyboard("{Enter}");

    expect(onCollapsedChange).toHaveBeenCalledTimes(1);
  });

  it("provides an accessible collapse-toggle name", () => {
    renderSidebar();

    expect(getCollapseToggle()).toHaveAccessibleName();
  });

  it("prevents keyboard activation of unavailable modules", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebar({
      onNavigate,
    });

    act(() => {
      getNavigationControl(/manufacturing/i).focus();
    });

    await user.keyboard("{Enter}");

    await user.keyboard(" ");

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("does not introduce positive tabindex values", () => {
    renderSidebar();

    const elements = getSidebar().querySelectorAll("[tabindex]");

    for (const element of elements) {
      expect(Number(element.getAttribute("tabindex"))).toBeLessThanOrEqual(0);
    }
  });

  it("preserves keyboard navigation in collapsed mode", async () => {
    const { user } = renderSidebar({
      collapsed: true,
    });

    act(() => {
      getNavigationLink(/projects/i).focus();
    });

    await user.keyboard("{Enter}");

    expectCurrentPath("/projects");
  });
});

/* =========================================================
 * 34. Light and dark theme compatibility
 * ======================================================= */

describe("Sidebar — theme compatibility", () => {
  it.each(["light", "dark"])(
    "renders under the %s Material UI theme",
    (mode) => {
      renderSidebar(
        {},
        {
          mode,
        },
      );

      expect(getSidebar()).toBeInTheDocument();

      expectActive(/dashboard/i);
    },
  );

  it.each(["light", "dark"])(
    "preserves unavailable item semantics in %s mode",
    (mode) => {
      renderSidebar(
        {},
        {
          mode,
        },
      );

      expectUnavailable(/manufacturing/i);
    },
  );

  it.each(["light", "dark"])(
    "preserves navigation in %s mode",
    async (mode) => {
      const { user } = renderSidebar(
        {},
        {
          mode,
        },
      );

      await user.click(getNavigationLink(/projects/i));

      expectCurrentPath("/projects");
    },
  );

  it.each(["light", "dark"])(
    "preserves collapsed navigation in %s mode",
    (mode) => {
      renderSidebar(
        {
          collapsed: true,
        },
        {
          mode,
        },
      );

      expect(getNavigationLink(/dashboard/i)).toHaveAccessibleName(
        /dashboard/i,
      );
    },
  );
});

/* =========================================================
 * 35. RTL compatibility
 * ======================================================= */

describe("Sidebar — RTL compatibility", () => {
  it("renders under a right-to-left theme", () => {
    renderSidebar(
      {},
      {
        direction: "rtl",
      },
    );

    expect(getSidebar()).toBeInTheDocument();
  });

  it("preserves active routes in RTL", () => {
    renderSidebar(
      {},
      {
        direction: "rtl",
      },
    );

    expectActive(/dashboard/i);
  });

  it("preserves unavailable module semantics in RTL", () => {
    renderSidebar(
      {},
      {
        direction: "rtl",
      },
    );

    expectUnavailable(/manufacturing/i);
  });

  it("preserves navigation in RTL", async () => {
    const { user } = renderSidebar(
      {},
      {
        direction: "rtl",
      },
    );

    await user.click(getNavigationLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("preserves collapse callbacks in RTL", async () => {
    const onCollapsedChange = vi.fn();

    const { user } = renderSidebar(
      {
        onCollapsedChange,
      },
      {
        direction: "rtl",
      },
    );

    await user.click(getCollapseToggle());

    expect(onCollapsedChange).toHaveBeenCalledWith(true);
  });

  it("renders mobile navigation in RTL", () => {
    renderSidebar(
      {},
      {
        Component: MobileSidebar,

        direction: "rtl",

        width: 390,
      },
    );

    expect(getNavigationLink(/dashboard/i)).toBeVisible();
  });
});

/* =========================================================
 * 36. Reduced motion
 * ======================================================= */

describe("Sidebar — reduced motion", () => {
  it("renders with explicit reduced motion", () => {
    renderSidebar({
      reducedMotion: true,
    });

    expect(getSidebar()).toBeInTheDocument();
  });

  it("renders with the system reduced-motion preference", () => {
    prefersReducedMotion = true;

    renderSidebar();

    expect(getSidebar()).toBeInTheDocument();
  });

  it("handles system reduced-motion preference changes", () => {
    renderSidebar();

    setReducedMotion(true);

    expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();
  });

  it("preserves collapse behavior with reduced motion", async () => {
    const onCollapsedChange = vi.fn();

    const { user } = renderSidebar({
      reducedMotion: true,

      onCollapsedChange,
    });

    await user.click(getCollapseToggle());

    expect(onCollapsedChange).toHaveBeenCalledTimes(1);
  });

  it("preserves navigation with reduced motion", async () => {
    const { user } = renderSidebar({
      reducedMotion: true,
    });

    await user.click(getNavigationLink(/projects/i));

    expectCurrentPath("/projects");
  });
});

/* =========================================================
 * 37. Invalid input handling
 * ======================================================= */

describe("Sidebar — defensive input handling", () => {
  it.each([null, false, 123, "", {}])(
    "handles invalid navigation groups: %s",
    (navigationGroups) => {
      expect(() =>
        renderSidebar({
          navigationGroups,
        }),
      ).not.toThrow();
    },
  );

  it("handles invalid navigation group entries", () => {
    renderSidebar({
      navigationGroups: [null, false, 123, {}, ...NAVIGATION_GROUPS],
    });

    expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();
  });

  it("handles invalid item entries", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        null,
        false,
        123,
        {},
        DASHBOARD_ITEM,
      ]),
    });

    expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();
  });

  it("handles groups without item arrays", () => {
    expect(() =>
      renderSidebar({
        navigationGroups: [
          {
            id: "invalid-group",
            label: "Invalid Group",
            items: null,
          },
        ],
      }),
    ).not.toThrow();
  });

  it("handles missing feature flags", () => {
    renderSidebar({
      featureFlags: undefined,
    });

    expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();
  });

  it("handles null feature flags", () => {
    renderSidebar({
      featureFlags: null,
    });

    expect(getNavigationLink(/dashboard/i)).toBeInTheDocument();
  });

  it("handles missing user roles", () => {
    renderSidebar({
      currentRoles: undefined,
    });

    expect(queryNavigationLink(/users/i)).not.toBeInTheDocument();
  });

  it("handles an empty registered path catalog", () => {
    renderSidebar({
      registeredPaths: [],
    });

    expect(within(getNavigation()).queryAllByRole("link")).toHaveLength(0);
  });

  it("handles invalid registered path entries", () => {
    renderSidebar({
      registeredPaths: ["/dashboard", null, false, 123, "//example.com"],
    });

    expect(getNavigationLink(/dashboard/i)).toHaveAttribute(
      "href",
      "/dashboard",
    );
  });

  it("handles invalid persisted preference data", () => {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, "invalid");

    expect(() =>
      renderSidebar({
        persistPreference: true,
      }),
    ).not.toThrow();
  });

  it("handles a missing navigation callback", async () => {
    const { user } = renderSidebar({
      onNavigate: undefined,
    });

    await user.click(getNavigationLink(/projects/i));

    expectCurrentPath("/projects");
  });
});

/* =========================================================
 * 38. Security regression
 *
 * Client-side navigation restrictions are not a
 * substitute for backend authorization.
 * ======================================================= */

describe("Sidebar — security regression", () => {
  const unsafePaths = [
    "https://example.com",
    "http://example.com",
    "//example.com",
    SCRIPT_URL,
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
    expect(normalizeHeaderPath(path)).toBeNull();

    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...DASHBOARD_ITEM,

          path,
        },
      ]),

      registeredPaths: [path],
    });

    expect(within(getNavigation()).queryAllByRole("link")).toHaveLength(0);
  });

  it("does not allow item metadata to bypass registered routes", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...UPCOMING_ITEM,

          available: true,

          registered: true,

          registeredRoute: true,

          disabled: false,
        },
      ]),
    });

    expectUnavailable(/manufacturing/i);
  });

  it("does not allow available=true to bypass role restrictions", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...USERS_ITEM,

          available: true,

          disabled: false,
        },
      ]),

      currentRoles: ["viewer"],
    });

    expect(queryNavigationLink(/users/i)).not.toBeInTheDocument();
  });

  it("does not allow available=true to bypass feature restrictions", () => {
    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...WORKSPACE_ITEM,

          available: true,

          disabled: false,
        },
      ]),

      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    expectUnavailable(/cad workspace/i);
  });

  it("renders HTML-like navigation labels as plain text", () => {
    const label = "<img src=x onerror=alert(1)>";

    renderSidebar({
      navigationGroups: createSingleGroup([
        {
          ...DASHBOARD_ITEM,

          label,
        },
      ]),
    });

    expect(getNavigationLink(label)).toHaveTextContent(label);

    expect(getSidebar().querySelector("img[onerror]")).toBeNull();
  });

  it("renders HTML-like group labels as plain text", () => {
    const label = "<script>test</script>";

    renderSidebar({
      navigationGroups: createSingleGroup([DASHBOARD_ITEM], {
        label,
      }),
    });

    expect(within(getNavigation()).getByText(label)).toBeInTheDocument();

    expect(getSidebar().querySelector("script")).toBeNull();
  });

  it("does not overwrite unrelated localStorage entries", async () => {
    window.localStorage.setItem("unrelated-preference", "preserve-this-value");

    const { user } = renderSidebar({
      persistPreference: true,
    });

    await user.click(getCollapseToggle());

    expect(window.localStorage.getItem("unrelated-preference")).toBe(
      "preserve-this-value",
    );
  });

  it("does not mutate navigation or feature configuration", () => {
    const originalGroups = JSON.stringify(NAVIGATION_GROUPS);

    const originalFeatures = JSON.stringify(FEATURE_FLAGS);

    renderSidebar();

    expect(JSON.stringify(NAVIGATION_GROUPS)).toBe(originalGroups);

    expect(JSON.stringify(FEATURE_FLAGS)).toBe(originalFeatures);
  });
});

/* =========================================================
 * 39. React StrictMode
 * ======================================================= */

describe("Sidebar — React StrictMode", () => {
  it("renders a single Sidebar instance", () => {
    renderSidebar(
      {},
      {
        strict: true,
      },
    );

    expect(screen.getAllByTestId(IDS.root)).toHaveLength(1);
  });

  it("does not duplicate navigation links", () => {
    renderSidebar(
      {},
      {
        strict: true,
      },
    );

    expect(
      within(getNavigation()).getAllByRole("link", {
        name: /dashboard/i,
      }),
    ).toHaveLength(1);
  });

  it("does not invoke navigation callbacks during mounting", () => {
    const onNavigate = vi.fn();

    renderSidebar(
      {
        onNavigate,
      },
      {
        strict: true,
      },
    );

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("invokes navigation callbacks only once per click", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebar(
      {
        onNavigate,
      },
      {
        strict: true,
      },
    );

    await user.click(getNavigationLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("invokes collapse callbacks only once per click", async () => {
    const onCollapsedChange = vi.fn();

    const { user } = renderSidebar(
      {
        onCollapsedChange,
      },
      {
        strict: true,
      },
    );

    await user.click(getCollapseToggle());

    expect(onCollapsedChange).toHaveBeenCalledTimes(1);
  });

  it("does not duplicate mobile drawer close callbacks", async () => {
    const onClose = vi.fn();

    const { user } = renderSidebar(
      {
        variant: "mobile",

        responsive: false,

        navigationOwner: "sidebar",

        onClose,
      },
      {
        strict: true,

        width: 390,
      },
    );

    await user.click(getNavigationLink(/projects/i));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("preserves preference persistence in StrictMode", async () => {
    const { user } = renderSidebar(
      {
        persistPreference: true,
      },
      {
        strict: true,
      },
    );

    await user.click(getCollapseToggle());

    expect(readSidebarCollapsedPreference()).toBe(true);
  });

  it("preserves navigation restrictions in StrictMode", () => {
    renderSidebar(
      {
        currentRoles: ["viewer"],
      },
      {
        strict: true,
      },
    );

    expect(queryNavigationLink(/users/i)).not.toBeInTheDocument();

    expectUnavailable(/manufacturing/i);
  });
});

/* =========================================================
 * 40. Lifecycle management
 * ======================================================= */

describe("Sidebar — lifecycle management", () => {
  it("removes Sidebar content after unmounting", () => {
    const { unmount } = renderSidebar();

    unmount();

    expect(screen.queryByTestId(IDS.root)).not.toBeInTheDocument();
  });

  it("does not invoke navigation callbacks during unmounting", () => {
    const onNavigate = vi.fn();

    const { unmount } = renderSidebar({
      onNavigate,
    });

    unmount();

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not invoke drawer close callbacks during unmounting", () => {
    const onClose = vi.fn();

    const { unmount } = renderSidebar(
      {
        onClose,
      },
      {
        Component: MobileSidebar,

        width: 390,
      },
    );

    unmount();

    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not invoke state callbacks after unmounting and resizing", () => {
    const onCollapsedChange = vi.fn();

    const { unmount } = renderSidebar({
      onCollapsedChange,
    });

    unmount();

    setViewportWidth(390);

    expect(onCollapsedChange).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 41. Final integration regression
 * ======================================================= */

describe("Sidebar — final integration regression", () => {
  it.each([
    {
      mode: "light",
      direction: "ltr",
      width: 1440,
      collapsed: false,
    },
    {
      mode: "dark",
      direction: "ltr",
      width: 1440,
      collapsed: true,
    },
    {
      mode: "light",
      direction: "rtl",
      width: 1440,
      collapsed: false,
    },
    {
      mode: "dark",
      direction: "rtl",
      width: 1440,
      collapsed: true,
    },
    {
      mode: "light",
      direction: "ltr",
      width: 390,
      collapsed: false,
    },
    {
      mode: "dark",
      direction: "rtl",
      width: 390,
      collapsed: true,
    },
  ])(
    "preserves navigation in $mode/$direction at $width px, collapsed=$collapsed",
    async ({ collapsed, ...options }) => {
      const onNavigate = vi.fn();

      const { user } = renderSidebar(
        {
          collapsed,

          responsive: false,

          onNavigate,
        },
        options,
      );

      expect(getNavigationLink(/dashboard/i)).toHaveAccessibleName(
        /dashboard/i,
      );

      await user.click(getNavigationLink(/projects/i));

      expect(onNavigate).toHaveBeenCalledTimes(1);

      expect(onNavigate.mock.calls[0][0]).toBe("/projects");

      expectCurrentPath("/dashboard");
    },
  );

  it("keeps Dashboard available without authentication", () => {
    renderSidebar({
      currentRoles: [],

      featureFlags: {
        authentication: false,
        cadWorkspace: false,
        projectManagement: false,
      },
    });

    expect(getNavigationLink(/dashboard/i)).toHaveAttribute(
      "href",
      "/dashboard",
    );
  });

  it("preserves route registration even when feature and role enforcement are disabled", () => {
    renderSidebar({
      enforceRoles: false,

      enforceFeatureFlags: false,

      registeredPaths: DEFAULT_REGISTERED_PATHS,
    });

    expect(getNavigationLink(/cad workspace/i)).toHaveAttribute(
      "href",
      "/workspace",
    );

    expect(getNavigationLink(/manufacturing/i)).toHaveAttribute(
      "href",
      "/manufacturing",
    );
  });

  it("uses the central navigation catalog for unlocked modules", () => {
    renderSidebar({
      navigationGroups: APP_NAVIGATION_GROUPS,

      registeredPaths: DEFAULT_REGISTERED_PATHS,
    });

    const links = within(getNavigation()).getAllByRole("link");

    const paths = links.map((link) => link.getAttribute("href"));

    expect(paths).toContain("/dashboard");

    for (const path of [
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
    ]) {
      expect(paths).toContain(path);
    }
  });
});

/* =========================================================
 * End of Sidebar.test.jsx
 * ======================================================= */

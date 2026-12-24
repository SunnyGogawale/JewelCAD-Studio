/**
 * JewelCAD Studio
 * File: web/src/components/layout/SidebarItem.test.jsx
 *
 * Phase 2 — Sidebar Item Component Testing
 *
 * Test frameworks:
 * - Vitest
 * - React Testing Library
 * - React Router
 * - Material UI
 *
 * Production components and navigation configuration
 * are imported directly without mocking business logic.
 */

import { StrictMode, createRef } from "react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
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

import { createTheme, ThemeProvider } from "@mui/material/styles";

import { DashboardOutlined, HelpOutline } from "@mui/icons-material";

import SidebarItem, {
  SIDEBAR_ITEM_VERSION,
  SIDEBAR_ITEM_VARIANTS,
  SIDEBAR_ITEM_STATES,
  SIDEBAR_ITEM_DEFAULTS,
  SIDEBAR_ITEM_TEST_IDS,
  SIDEBAR_ITEM_DEFAULT_REGISTERED_PATHS,
  StandardSidebarItem,
  CompactSidebarItem,
  WorkspaceSidebarItem,
  normalizeSidebarItem,
  normalizeSidebarItemVariant,
  normalizeSidebarItemBadge,
  normalizeSidebarItemBadgeColor,
  normalizeSidebarItemBadgeVariant,
  resolveSidebarItemIcon,
  resolveSidebarItemActiveState,
  resolveSidebarItemState,
  resolveSidebarItemAccessibleLabel,
  resolveSidebarItemTooltip,
  resolveSidebarItemDimensions,
  createSidebarItemStyles,
  validateSidebarItemRoute,
  isSidebarItemRouteRegistered,
  isModifiedSidebarNavigationEvent,
  canNavigateSidebarItem,
  flattenSidebarItemSx,
  mergeSidebarItemSx,
  normalizeHeaderPath,
  isSidebarRouteActive,
  createRegisteredPathSet,
} from "./SidebarItem.jsx";

import {
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
  isNavigationPathActive,
  createRegisteredPathSet as createCentralRegisteredPathSet,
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
});

const DASHBOARD_ITEM = Object.freeze({
  id: "dashboard",
  label: "Dashboard",
  path: "/dashboard",
  iconKey: "dashboard",
  exact: true,
  description: "Application overview",
});

const PROJECTS_ITEM = Object.freeze({
  id: "projects",
  label: "Projects",
  path: "/projects",
  iconKey: "projects",
  feature: "projectManagement",
  description: "Manage jewellery projects",
});

const WORKSPACE_ITEM = Object.freeze({
  id: "workspace",
  label: "CAD Workspace",
  path: "/workspace",
  iconKey: "workspace",
  exact: false,
  feature: "cadWorkspace",
  description: "Create and edit jewellery models",
});

const RING_ITEM = Object.freeze({
  id: "ring-designer",
  label: "Ring Designer",
  path: "/workspace/rings",
  iconKey: "ring",
  feature: "ringDesigner",
  exact: true,
});

const USERS_ITEM = Object.freeze({
  id: "users",
  label: "Users",
  path: "/users",
  iconKey: "users",
  feature: "authentication",
  allowedRoles: ["admin", "owner"],
});

const UPCOMING_ITEM = Object.freeze({
  id: "manufacturing",
  label: "Manufacturing",
  path: "/manufacturing",
  iconKey: "manufacturing",
  description: "Future manufacturing tools",
});

const IDS = Object.freeze({
  ...SIDEBAR_ITEM_TEST_IDS,
  location: "sidebar-item-test-location",
});

/* =========================================================
 * 2. Browser fixtures
 * ======================================================= */

let viewportWidth = 1440;
let reducedMotionPreference = false;

function evaluateMediaQuery(query) {
  const value = String(query).toLowerCase();

  if (value.includes("prefers-reduced-motion: reduce")) {
    return reducedMotionPreference;
  }

  if (value.includes("prefers-reduced-motion: no-preference")) {
    return !reducedMotionPreference;
  }

  const minimumWidths = [...value.matchAll(/min-width:\s*(\d+(?:\.\d+)?)px/g)];

  const maximumWidths = [...value.matchAll(/max-width:\s*(\d+(?:\.\d+)?)px/g)];

  if (minimumWidths.some((match) => viewportWidth < Number(match[1]))) {
    return false;
  }

  if (maximumWidths.some((match) => viewportWidth > Number(match[1]))) {
    return false;
  }

  return minimumWidths.length > 0 || maximumWidths.length > 0;
}

function createMediaQueryList(query) {
  return {
    media: query,

    get matches() {
      return evaluateMediaQuery(query);
    },

    onchange: null,

    addListener: vi.fn(),

    removeListener: vi.fn(),

    addEventListener: vi.fn(),

    removeEventListener: vi.fn(),

    dispatchEvent: vi.fn(() => true),
  };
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

  reducedMotionPreference = false;

  vi.stubGlobal("matchMedia", vi.fn(createMediaQueryList));

  vi.stubGlobal("ResizeObserver", ResizeObserverFixture);

  vi.stubGlobal("innerWidth", viewportWidth);
});

afterEach(() => {
  cleanup();

  vi.restoreAllMocks();

  vi.unstubAllGlobals();
});

/* =========================================================
 * 4. Test providers and helpers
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

function createItem(overrides = {}) {
  return {
    ...DASHBOARD_ITEM,
    ...overrides,
  };
}

function createNormalizationOptions(overrides = {}) {
  return {
    registeredPaths: REGISTERED_PATHS,

    featureFlags: FEATURE_FLAGS,

    currentRoles: ["designer"],

    enforceFeatureFlags: true,

    enforceRoles: false,

    ...overrides,
  };
}

function createSidebarItemProps(overrides = {}) {
  return {
    item: createItem(),

    registeredPaths: REGISTERED_PATHS,

    featureFlags: FEATURE_FLAGS,

    currentRoles: ["designer"],

    enforceFeatureFlags: true,

    enforceRoles: false,

    collapsed: false,

    variant: "standard",

    showBadge: true,

    showTooltip: true,

    showDisabledIndicator: true,

    ...overrides,
  };
}

function renderSidebarItem(overrides = {}, options = {}) {
  const {
    initialPath = "/dashboard",
    mode = "light",
    direction = "ltr",
    width = 1440,
    strict = false,
    Component = SidebarItem,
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

  let currentProps = createSidebarItemProps(overrides);

  function createTree(props) {
    const tree = (
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={[initialPath]}>
          <nav aria-label="Test sidebar navigation" dir={direction}>
            <ul>
              <Component {...props} />
            </ul>
          </nav>

          <LocationProbe />
        </MemoryRouter>
      </ThemeProvider>
    );

    return strict ? <StrictMode>{tree}</StrictMode> : tree;
  }

  const result = render(createTree(currentProps));

  return {
    ...result,

    user: userEvent.setup(),

    theme,

    rerenderItem(nextProps = {}) {
      currentProps = {
        ...currentProps,
        ...nextProps,
      };

      result.rerender(createTree(currentProps));
    },
  };
}

function getItemButton() {
  return screen.getByTestId(IDS.button);
}

function getItemRoot() {
  return screen.getByTestId(IDS.root);
}

function getItemIcon() {
  return screen.getByTestId(IDS.icon);
}

function getItemLabel() {
  return screen.getByTestId(IDS.label);
}

function getItemBadge() {
  return screen.getByTestId(IDS.badge);
}

function expectCurrentPath(path) {
  expect(screen.getByTestId(IDS.location).textContent).toBe(path);
}

function expectUnavailableItem() {
  const button = getItemButton();

  expect(button).toHaveAttribute("aria-disabled", "true");

  expect(button).not.toHaveAttribute("href");
}

function expectActiveItem() {
  const button = getItemButton();

  expect(button).toHaveAttribute("aria-current", "page");
}

function expectInactiveItem() {
  expect(getItemButton()).not.toHaveAttribute("aria-current", "page");
}

/* =========================================================
 * 5. Public API compatibility
 * ======================================================= */

describe("SidebarItem — public API", () => {
  it("exports the SidebarItem component", () => {
    expect(SidebarItem).toBeDefined();
  });

  it("exports a semantic version", () => {
    expect(SIDEBAR_ITEM_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("preserves supported variants", () => {
    expect(Object.values(SIDEBAR_ITEM_VARIANTS)).toEqual(
      expect.arrayContaining(["standard", "compact", "workspace"]),
    );
  });

  it("preserves supported item states", () => {
    expect(Object.values(SIDEBAR_ITEM_STATES)).toEqual(
      expect.arrayContaining(["default", "active", "disabled"]),
    );
  });

  it("exports default configuration", () => {
    expect(SIDEBAR_ITEM_DEFAULTS).toBeDefined();
  });

  it("preserves centralized registered routes", () => {
    expect(SIDEBAR_ITEM_DEFAULT_REGISTERED_PATHS).toEqual(
      DEFAULT_REGISTERED_PATHS,
    );
  });

  it("reuses centralized path normalization", () => {
    expect(normalizeHeaderPath).toBe(normalizeNavigationPath);
  });

  it("reuses centralized active route matching", () => {
    expect(isSidebarRouteActive).toBe(isNavigationPathActive);
  });

  it("reuses centralized registered path sets", () => {
    expect(createRegisteredPathSet).toBe(createCentralRegisteredPathSet);
  });

  it("exports variant-specific components", () => {
    expect(StandardSidebarItem).toBeDefined();

    expect(CompactSidebarItem).toBeDefined();

    expect(WorkspaceSidebarItem).toBeDefined();
  });
});

/* =========================================================
 * 6. Variant normalization
 * ======================================================= */

describe("SidebarItem — variant normalization", () => {
  it.each(["standard", "compact", "workspace"])(
    "preserves the %s variant",
    (variant) => {
      expect(normalizeSidebarItemVariant(variant)).toBe(variant);
    },
  );

  it.each([undefined, null, "", "unknown", 123, {}])(
    "uses the default variant for invalid input: %s",
    (value) => {
      expect(normalizeSidebarItemVariant(value)).toBe("standard");
    },
  );
});

/* =========================================================
 * 7. Navigation item normalization
 * ======================================================= */

describe("SidebarItem — item normalization", () => {
  it("normalizes a valid navigation item", () => {
    const item = normalizeSidebarItem(
      DASHBOARD_ITEM,

      createNormalizationOptions(),
    );

    expect(item).toMatchObject({
      id: "dashboard",
      label: "Dashboard",
      path: "/dashboard",
      valid: true,
      registered: true,
      available: true,
      disabled: false,
    });
  });

  it("normalizes a trailing slash", () => {
    const item = normalizeSidebarItem(
      createItem({
        path: "/dashboard/",
      }),

      createNormalizationOptions(),
    );

    expect(item.path).toBe("/dashboard");
  });

  it("preserves the exact route matching property", () => {
    const item = normalizeSidebarItem(
      DASHBOARD_ITEM,

      createNormalizationOptions(),
    );

    expect(item.exact).toBe(true);
  });

  it("preserves navigation descriptions", () => {
    const item = normalizeSidebarItem(
      WORKSPACE_ITEM,

      createNormalizationOptions(),
    );

    expect(item.description).toBe(WORKSPACE_ITEM.description);
  });

  it("does not mutate the original item", () => {
    const original = JSON.stringify(DASHBOARD_ITEM);

    normalizeSidebarItem(
      DASHBOARD_ITEM,

      createNormalizationOptions(),
    );

    expect(JSON.stringify(DASHBOARD_ITEM)).toBe(original);
  });

  it("returns an immutable normalized item", () => {
    const item = normalizeSidebarItem(
      DASHBOARD_ITEM,

      createNormalizationOptions(),
    );

    expect(Object.isFrozen(item)).toBe(true);
  });

  it("marks an unregistered item as unavailable", () => {
    const item = normalizeSidebarItem(
      UPCOMING_ITEM,

      createNormalizationOptions(),
    );

    expect(item).toMatchObject({
      registered: false,
      available: false,
      disabled: true,
    });
  });

  it("honors an explicitly disabled item", () => {
    const item = normalizeSidebarItem(
      createItem({
        disabled: true,
      }),

      createNormalizationOptions(),
    );

    expect(item.available).toBe(false);

    expect(item.disabled).toBe(true);
  });

  it("honors an explicitly hidden item", () => {
    const item = normalizeSidebarItem(
      createItem({
        hidden: true,
      }),

      createNormalizationOptions(),
    );

    expect(item.hidden).toBe(true);

    expect(item.available).toBe(false);
  });

  it("does not mutate registered path fixtures", () => {
    const original = [...REGISTERED_PATHS];

    normalizeSidebarItem(
      DASHBOARD_ITEM,

      createNormalizationOptions(),
    );

    expect(REGISTERED_PATHS).toEqual(original);
  });
});

/* =========================================================
 * 8. Registered route validation
 * ======================================================= */

describe("SidebarItem — route validation", () => {
  it.each(REGISTERED_PATHS)("recognizes registered route %s", (path) => {
    expect(isSidebarItemRouteRegistered(path, REGISTERED_PATHS)).toBe(true);
  });

  it.each(["/unknown", "/manufacturing", "/future-tool", "/dashboard-other"])(
    "rejects unregistered route %s",
    (path) => {
      expect(isSidebarItemRouteRegistered(path, REGISTERED_PATHS)).toBe(false);
    },
  );

  it("supports a registered route Set", () => {
    expect(
      isSidebarItemRouteRegistered(
        "/dashboard",

        new Set(REGISTERED_PATHS),
      ),
    ).toBe(true);
  });

  it("does not treat nested routes as automatically registered", () => {
    expect(
      isSidebarItemRouteRegistered(
        "/workspace/unknown-tool",

        REGISTERED_PATHS,
      ),
    ).toBe(false);
  });

  it("exports the route validation helper", () => {
    expect(validateSidebarItemRoute).toBeTypeOf("function");
  });

  it("uses Dashboard as the default registered destination", () => {
    expect(isSidebarItemRouteRegistered("/dashboard")).toBe(true);
  });

  it("registers the workspace and preview modules by default", () => {
    expect(isSidebarItemRouteRegistered("/workspace")).toBe(true);

    expect(isSidebarItemRouteRegistered("/templates")).toBe(true);

    expect(isSidebarItemRouteRegistered("/gemstones")).toBe(true);

    expect(isSidebarItemRouteRegistered("/ring-designer")).toBe(false);
  });

  it("does not allow a registered flag to override an explicit route catalog", () => {
    const item = normalizeSidebarItem(
      {
        ...UPCOMING_ITEM,
        registered: true,
        registeredRoute: true,
      },

      createNormalizationOptions({
        registeredPaths: ["/dashboard"],
      }),
    );

    expect(item.available).toBe(false);
  });
});

/* =========================================================
 * 9. Rendering
 * ======================================================= */

describe("SidebarItem — rendering", () => {
  it("renders the item root", () => {
    renderSidebarItem();

    expect(getItemRoot()).toBeInTheDocument();
  });

  it("renders the navigation button", () => {
    renderSidebarItem();

    expect(getItemButton()).toBeInTheDocument();
  });

  it("renders the navigation label", () => {
    renderSidebarItem();

    expect(getItemLabel()).toHaveTextContent("Dashboard");
  });

  it("renders the navigation icon", () => {
    renderSidebarItem();

    expect(getItemIcon()).toBeInTheDocument();
  });

  it("renders an available item as a navigation link", () => {
    renderSidebarItem();

    expect(getItemButton()).toHaveAttribute("href", "/dashboard");
  });

  it("preserves the accessible navigation name", () => {
    renderSidebarItem();

    expect(getItemButton()).toHaveAccessibleName(/dashboard/i);
  });

  it("renders a custom navigation item", () => {
    renderSidebarItem({
      item: PROJECTS_ITEM,
    });

    expect(getItemButton()).toHaveAccessibleName(/projects/i);

    expect(getItemButton()).toHaveAttribute("href", "/projects");
  });

  it("supports a custom test ID", () => {
    renderSidebarItem({
      testId: "custom-navigation-item",
    });

    expect(screen.getByTestId("custom-navigation-item")).toBeInTheDocument();
  });

  it("forwards a React ref to a DOM element", () => {
    const ref = createRef();

    renderSidebarItem({
      ref,
    });

    expect(ref.current).toBeInstanceOf(HTMLElement);

    expect(getItemRoot().contains(ref.current)).toBe(true);
  });

  it("renders the navigation item inside a list", () => {
    renderSidebarItem();

    const list = screen.getByRole("list");

    expect(
      within(list).getByRole("link", {
        name: /dashboard/i,
      }),
    ).toBeInTheDocument();
  });
});

/* =========================================================
 * 10. Supported component variants
 * ======================================================= */

describe("SidebarItem — component variants", () => {
  it.each(["standard", "compact", "workspace"])(
    "renders the %s variant",
    (variant) => {
      renderSidebarItem({
        variant,
      });

      expect(getItemButton()).toBeInTheDocument();

      expect(getItemButton()).toHaveAccessibleName(/dashboard/i);
    },
  );

  it.each([StandardSidebarItem, CompactSidebarItem, WorkspaceSidebarItem])(
    "renders a variant-specific component",
    (Component) => {
      renderSidebarItem(
        {},
        {
          Component,
        },
      );

      expect(getItemButton()).toBeInTheDocument();
    },
  );

  it("handles an unsupported variant safely", () => {
    renderSidebarItem({
      variant: "unsupported",
    });

    expect(getItemButton()).toBeInTheDocument();
  });

  it("preserves navigation across variant changes", async () => {
    const { user, rerenderItem } = renderSidebarItem({
      item: PROJECTS_ITEM,
      variant: "standard",
    });

    rerenderItem({
      variant: "workspace",
    });

    await user.click(getItemButton());

    expectCurrentPath("/projects");
  });
});

/* =========================================================
 * 11. Expanded and collapsed states
 * ======================================================= */

describe("SidebarItem — collapsed state", () => {
  it("displays the label in expanded mode", () => {
    renderSidebarItem({
      collapsed: false,
    });

    expect(getItemLabel()).toBeVisible();
  });

  it("preserves the icon in collapsed mode", () => {
    renderSidebarItem({
      collapsed: true,
    });

    expect(getItemIcon()).toBeInTheDocument();
  });

  it("preserves the accessible name in collapsed mode", () => {
    renderSidebarItem({
      collapsed: true,
    });

    expect(getItemButton()).toHaveAccessibleName(/dashboard/i);
  });

  it("preserves the destination in collapsed mode", () => {
    renderSidebarItem({
      collapsed: true,
    });

    expect(getItemButton()).toHaveAttribute("href", "/dashboard");
  });

  it("updates when collapsed state changes", () => {
    const { rerenderItem } = renderSidebarItem({
      collapsed: false,
    });

    rerenderItem({
      collapsed: true,
    });

    expect(getItemIcon()).toBeInTheDocument();

    expect(getItemButton()).toHaveAccessibleName(/dashboard/i);

    rerenderItem({
      collapsed: false,
    });

    expect(getItemLabel()).toBeVisible();
  });

  it("supports navigation in collapsed mode", async () => {
    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,
      collapsed: true,
    });

    await user.click(getItemButton());

    expectCurrentPath("/projects");
  });

  it("does not activate navigation when collapsed state changes", () => {
    const onNavigate = vi.fn();

    const { rerenderItem } = renderSidebarItem({
      onNavigate,
    });

    rerenderItem({
      collapsed: true,
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 12. Active route matching
 * ======================================================= */

describe("SidebarItem — active routes", () => {
  it("marks the current Dashboard route as active", () => {
    renderSidebarItem(
      {},
      {
        initialPath: "/dashboard",
      },
    );

    expectActiveItem();
  });

  it("marks a different route as inactive", () => {
    renderSidebarItem(
      {},
      {
        initialPath: "/projects",
      },
    );

    expectInactiveItem();
  });

  it("matches nested routes when exact matching is disabled", () => {
    renderSidebarItem(
      {
        item: WORKSPACE_ITEM,
      },
      {
        initialPath: "/workspace/rings",
      },
    );

    expectActiveItem();
  });

  it("does not match nested routes in exact mode", () => {
    renderSidebarItem(
      {
        item: {
          ...WORKSPACE_ITEM,
          exact: true,
        },
      },
      {
        initialPath: "/workspace/rings",
      },
    );

    expectInactiveItem();
  });

  it("matches the exact nested destination", () => {
    renderSidebarItem(
      {
        item: RING_ITEM,
      },
      {
        initialPath: "/workspace/rings",
      },
    );

    expectActiveItem();
  });

  it("does not match an unrelated route prefix", () => {
    renderSidebarItem(
      {
        item: WORKSPACE_ITEM,
      },
      {
        initialPath: "/workspace-other",
      },
    );

    expectInactiveItem();
  });

  it("ignores query strings for current route matching", () => {
    renderSidebarItem(
      {},
      {
        initialPath: "/dashboard?tab=overview",
      },
    );

    expectActiveItem();
  });

  it("ignores hash fragments for current route matching", () => {
    renderSidebarItem(
      {},
      {
        initialPath: "/dashboard#statistics",
      },
    );

    expectActiveItem();
  });

  it("handles trailing slashes in the current location", () => {
    renderSidebarItem(
      {},
      {
        initialPath: "/dashboard/",
      },
    );

    expectActiveItem();
  });

  it("supports an explicit pathname override", () => {
    renderSidebarItem(
      {
        pathname: "/dashboard",
      },
      {
        initialPath: "/projects",
      },
    );

    expectActiveItem();
  });

  it("supports explicit selected state", () => {
    renderSidebarItem(
      {
        selected: true,
      },
      {
        initialPath: "/projects",
      },
    );

    expectActiveItem();
  });

  it("does not mark an unavailable item as active", () => {
    renderSidebarItem(
      {
        item: UPCOMING_ITEM,
      },
      {
        initialPath: "/manufacturing",
      },
    );

    expectInactiveItem();
  });

  it("updates active state after successful navigation", async () => {
    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,
    });

    expectInactiveItem();

    await user.click(getItemButton());

    await waitFor(() => {
      expectActiveItem();
    });
  });

  it("exports active-state resolution helpers", () => {
    expect(resolveSidebarItemActiveState).toBeTypeOf("function");

    expect(resolveSidebarItemState).toBeTypeOf("function");
  });
});

/* =========================================================
 * 13. Centralized navigation configuration
 * ======================================================= */

describe("SidebarItem — centralized navigation", () => {
  it("uses centralized registered route defaults", () => {
    renderSidebarItem({
      registeredPaths: undefined,
    });

    expect(getItemButton()).toHaveAttribute("href", "/dashboard");
  });

  it("does not automatically register a future module", () => {
    renderSidebarItem({
      item: RING_ITEM,

      registeredPaths: DEFAULT_REGISTERED_PATHS,
    });

    expectUnavailableItem();
  });

  it("supports a Set of registered paths", () => {
    renderSidebarItem({
      registeredPaths: new Set(REGISTERED_PATHS),
    });

    expect(getItemButton()).toHaveAttribute("href", "/dashboard");
  });

  it("updates availability when registered routes change", () => {
    const { rerenderItem } = renderSidebarItem({
      item: PROJECTS_ITEM,

      registeredPaths: ["/dashboard"],
    });

    expectUnavailableItem();

    rerenderItem({
      registeredPaths: REGISTERED_PATHS,
    });

    expect(getItemButton()).toHaveAttribute("href", "/projects");
  });

  it("does not mutate the central registered route catalog", () => {
    const registeredPaths = [...DEFAULT_REGISTERED_PATHS];

    renderSidebarItem({
      registeredPaths: REGISTERED_PATHS,
    });

    expect(DEFAULT_REGISTERED_PATHS).toEqual(registeredPaths);
  });
});

/* =========================================================
 * 14. Feature flag restrictions
 * ======================================================= */

describe("SidebarItem — feature flags", () => {
  it("allows an enabled registered feature", () => {
    renderSidebarItem({
      item: WORKSPACE_ITEM,
    });

    expect(getItemButton()).toHaveAttribute("href", "/workspace");
  });

  it("disables a feature when its flag is false", () => {
    renderSidebarItem({
      item: WORKSPACE_ITEM,

      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    expectUnavailableItem();
  });

  it("rejects an unknown feature flag", () => {
    renderSidebarItem({
      item: {
        ...PROJECTS_ITEM,
        feature: "unknownFeature",
      },
    });

    expectUnavailableItem();
  });

  it("requires all mandatory feature flags", () => {
    renderSidebarItem({
      item: {
        ...WORKSPACE_ITEM,

        requiredFeatures: ["cadWorkspace", "ringDesigner"],
      },

      featureFlags: {
        ...FEATURE_FLAGS,
        ringDesigner: false,
      },
    });

    expectUnavailableItem();
  });

  it("allows an item when all required features are enabled", () => {
    renderSidebarItem({
      item: {
        ...WORKSPACE_ITEM,

        requiredFeatures: ["cadWorkspace", "ringDesigner"],
      },
    });

    expect(getItemButton()).toHaveAttribute("href", "/workspace");
  });

  it("supports explicitly disabled feature enforcement", () => {
    renderSidebarItem({
      item: WORKSPACE_ITEM,

      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },

      enforceFeatureFlags: false,
    });

    expect(getItemButton()).toHaveAttribute("href", "/workspace");
  });

  it("does not register a route when feature enforcement is disabled", () => {
    renderSidebarItem({
      item: UPCOMING_ITEM,

      enforceFeatureFlags: false,
    });

    expectUnavailableItem();
  });

  it("updates availability when a feature is disabled", () => {
    const { rerenderItem } = renderSidebarItem({
      item: WORKSPACE_ITEM,
    });

    rerenderItem({
      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    expectUnavailableItem();
  });

  it("restores availability when a feature is enabled", () => {
    const { rerenderItem } = renderSidebarItem({
      item: WORKSPACE_ITEM,

      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },
    });

    expectUnavailableItem();

    rerenderItem({
      featureFlags: FEATURE_FLAGS,
    });

    expect(getItemButton()).toHaveAttribute("href", "/workspace");
  });

  it("prevents navigation to a disabled feature", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: WORKSPACE_ITEM,

      featureFlags: {
        ...FEATURE_FLAGS,
        cadWorkspace: false,
      },

      onNavigate,
    });

    await user.click(getItemButton());

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 15. Role-based restrictions
 * ======================================================= */

describe("SidebarItem — role restrictions", () => {
  it.each(["admin", "owner"])("allows the authorized %s role", (role) => {
    renderSidebarItem({
      item: USERS_ITEM,

      enforceRoles: true,

      currentRoles: [role],
    });

    expect(getItemButton()).toHaveAttribute("href", "/users");
  });

  it.each(["designer", "viewer", "reviewer", "manufacturer"])(
    "restricts the unauthorized %s role",
    (role) => {
      renderSidebarItem({
        item: USERS_ITEM,

        enforceRoles: true,

        currentRoles: [role],
      });

      expectUnavailableItem();
    },
  );

  it("supports multiple user roles", () => {
    renderSidebarItem({
      item: USERS_ITEM,

      enforceRoles: true,

      currentRoles: ["designer", "admin"],
    });

    expect(getItemButton()).toHaveAttribute("href", "/users");
  });

  it("restricts protected items when no roles are supplied", () => {
    renderSidebarItem({
      item: USERS_ITEM,

      enforceRoles: true,

      currentRoles: [],
    });

    expectUnavailableItem();
  });

  it("allows unrestricted items without roles", () => {
    renderSidebarItem({
      enforceRoles: true,

      currentRoles: [],
    });

    expect(getItemButton()).toHaveAttribute("href", "/dashboard");
  });

  it("supports explicitly disabled role enforcement", () => {
    renderSidebarItem({
      item: USERS_ITEM,

      enforceRoles: false,

      currentRoles: ["viewer"],
    });

    expect(getItemButton()).toHaveAttribute("href", "/users");
  });

  it("updates availability after role changes", () => {
    const { rerenderItem } = renderSidebarItem({
      item: USERS_ITEM,

      enforceRoles: true,

      currentRoles: ["admin"],
    });

    rerenderItem({
      currentRoles: ["viewer"],
    });

    expectUnavailableItem();
  });

  it("prevents unauthorized navigation callbacks", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: USERS_ITEM,

      enforceRoles: true,

      currentRoles: ["viewer"],

      onNavigate,
    });

    await user.click(getItemButton());

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("does not allow an authorized role to bypass feature restrictions", () => {
    renderSidebarItem({
      item: USERS_ITEM,

      enforceRoles: true,

      currentRoles: ["admin"],

      featureFlags: {
        ...FEATURE_FLAGS,
        authentication: false,
      },
    });

    expectUnavailableItem();
  });
});

/* =========================================================
 * 16. Disabled navigation items
 * ======================================================= */

describe("SidebarItem — disabled items", () => {
  it("renders explicitly disabled items", () => {
    renderSidebarItem({
      disabled: true,
    });

    expectUnavailableItem();
  });

  it("honors the disabled property on item data", () => {
    renderSidebarItem({
      item: createItem({
        disabled: true,
      }),
    });

    expectUnavailableItem();
  });

  it("renders a disabled indicator", () => {
    renderSidebarItem({
      disabled: true,

      showDisabledIndicator: true,
    });

    expect(screen.getByTestId(IDS.disabledIndicator)).toBeInTheDocument();
  });

  it("supports hiding the disabled indicator", () => {
    renderSidebarItem({
      disabled: true,

      showDisabledIndicator: false,
    });

    expect(screen.queryByTestId(IDS.disabledIndicator)).not.toBeInTheDocument();
  });

  it("does not navigate when clicked", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      disabled: true,

      onNavigate,
    });

    await user.click(getItemButton());

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("does not invoke custom click callbacks while disabled", async () => {
    const onClick = vi.fn();

    const { user } = renderSidebarItem({
      disabled: true,

      onClick,
    });

    await user.click(getItemButton());

    expect(onClick).not.toHaveBeenCalled();
  });

  it("does not navigate using Enter while disabled", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      disabled: true,

      onNavigate,
    });

    getItemButton().focus();

    await user.keyboard("{Enter}");

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not navigate using Space while disabled", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      disabled: true,

      onNavigate,
    });

    getItemButton().focus();

    await user.keyboard(" ");

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("preserves an accessible name while disabled", () => {
    renderSidebarItem({
      disabled: true,
    });

    expect(getItemButton()).toHaveAccessibleName(/dashboard/i);
  });

  it("removes the link when an available item becomes disabled", () => {
    const { rerenderItem } = renderSidebarItem();

    rerenderItem({
      disabled: true,
    });

    expectUnavailableItem();
  });
});

/* =========================================================
 * 17. Hidden navigation items
 * ======================================================= */

describe("SidebarItem — hidden items", () => {
  it("does not render an explicitly hidden item", () => {
    renderSidebarItem({
      hidden: true,
    });

    expect(screen.queryByTestId(IDS.root)).not.toBeInTheDocument();
  });

  it("honors hidden item metadata", () => {
    renderSidebarItem({
      item: createItem({
        hidden: true,
      }),
    });

    expect(screen.queryByTestId(IDS.button)).not.toBeInTheDocument();
  });

  it("removes an item when hidden state changes", () => {
    const { rerenderItem } = renderSidebarItem();

    rerenderItem({
      hidden: true,
    });

    expect(screen.queryByTestId(IDS.button)).not.toBeInTheDocument();
  });

  it("restores an item when hidden state is removed", () => {
    const { rerenderItem } = renderSidebarItem({
      hidden: true,
    });

    rerenderItem({
      hidden: false,
    });

    expect(getItemButton()).toBeInTheDocument();
  });

  it("does not expose hidden items to keyboard navigation", async () => {
    const { user } = renderSidebarItem({
      hidden: true,
    });

    await user.tab();

    expect(
      screen.queryByRole("link", {
        name: /dashboard/i,
      }),
    ).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 18. Upcoming modules
 * ======================================================= */

describe("SidebarItem — upcoming modules", () => {
  it("renders an upcoming module without registering it", () => {
    renderSidebarItem({
      item: UPCOMING_ITEM,
    });

    expect(getItemButton()).toHaveAccessibleName(/manufacturing/i);

    expectUnavailableItem();
  });

  it("does not navigate to an upcoming module", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: UPCOMING_ITEM,

      onNavigate,
    });

    await user.click(getItemButton());

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("supports an explicit upcoming badge", () => {
    renderSidebarItem({
      item: {
        ...UPCOMING_ITEM,

        badge: "Soon",
      },
    });

    expect(getItemBadge()).toHaveTextContent("Soon");
  });

  it("supports an unavailable status label", () => {
    renderSidebarItem({
      item: UPCOMING_ITEM,

      showUnavailableLabel: true,

      unavailableLabel: "Coming soon",
    });

    expect(screen.getByTestId(IDS.unavailableLabel)).toHaveTextContent(
      /coming soon/i,
    );
  });

  it("does not expose a navigation href in collapsed mode", () => {
    renderSidebarItem({
      item: UPCOMING_ITEM,

      collapsed: true,
    });

    expectUnavailableItem();
  });
});

/* =========================================================
 * 19. Icon registry and fallback icons
 * ======================================================= */

describe("SidebarItem — icon resolution", () => {
  it("exports the icon resolver", () => {
    expect(resolveSidebarItemIcon).toBeTypeOf("function");
  });

  it("renders the registered Dashboard icon", () => {
    renderSidebarItem();

    expect(getItemIcon().querySelector("svg")).not.toBeNull();
  });

  it("renders a custom icon component", () => {
    renderSidebarItem({
      item: createItem({
        icon: DashboardOutlined,
      }),
    });

    expect(getItemIcon().querySelector("svg")).not.toBeNull();
  });

  it("renders a fallback icon for an unknown icon key", () => {
    renderSidebarItem({
      item: createItem({
        iconKey: "unknown-icon-key",
      }),
    });

    expect(getItemIcon().querySelector("svg")).not.toBeNull();
  });

  it("handles a missing icon key", () => {
    renderSidebarItem({
      item: createItem({
        iconKey: undefined,
      }),
    });

    expect(getItemIcon()).toBeInTheDocument();
  });

  it("handles a null icon value", () => {
    renderSidebarItem({
      item: createItem({
        icon: null,
      }),
    });

    expect(getItemIcon()).toBeInTheDocument();
  });

  it("updates the icon when item metadata changes", () => {
    const { rerenderItem } = renderSidebarItem();

    rerenderItem({
      item: createItem({
        icon: HelpOutline,
      }),
    });

    expect(getItemIcon().querySelector("svg")).not.toBeNull();
  });

  it("does not use an icon as the only accessible name", () => {
    renderSidebarItem({
      collapsed: true,
    });

    expect(getItemButton()).toHaveAccessibleName(/dashboard/i);
  });
});

/* =========================================================
 * 20. Badge normalization
 * ======================================================= */

describe("SidebarItem — badge normalization", () => {
  it("normalizes a text badge", () => {
    const badge = normalizeSidebarItemBadge("Soon");

    expect(badge).toBeTruthy();

    expect(JSON.stringify(badge)).toContain("Soon");
  });

  it("normalizes a numeric badge", () => {
    const badge = normalizeSidebarItemBadge(5);

    expect(badge).toBeTruthy();

    expect(JSON.stringify(badge)).toContain("5");
  });

  it("normalizes a badge configuration object", () => {
    const badge = normalizeSidebarItemBadge({
      label: "New",

      color: "success",

      variant: "outlined",
    });

    expect(badge).toMatchObject({
      label: "New",
      color: "success",
      variant: "outlined",
    });
  });

  it.each([
    "default",
    "primary",
    "secondary",
    "success",
    "error",
    "info",
    "warning",
  ])("preserves supported badge color %s", (color) => {
    expect(normalizeSidebarItemBadgeColor(color)).toBe(color);
  });

  it.each(["filled", "outlined"])(
    "preserves supported badge variant %s",
    (variant) => {
      expect(normalizeSidebarItemBadgeVariant(variant)).toBe(variant);
    },
  );

  it("normalizes unsupported badge colors", () => {
    expect([
      "default",
      "primary",
      "secondary",
      "success",
      "error",
      "info",
      "warning",
    ]).toContain(normalizeSidebarItemBadgeColor("invalid-color"));
  });

  it("normalizes unsupported badge variants", () => {
    expect(["filled", "outlined"]).toContain(
      normalizeSidebarItemBadgeVariant("invalid-variant"),
    );
  });

  it("does not mutate the badge configuration", () => {
    const input = Object.freeze({
      label: "New",

      color: "success",

      variant: "outlined",
    });

    normalizeSidebarItemBadge(input);

    expect(input).toEqual({
      label: "New",

      color: "success",

      variant: "outlined",
    });
  });
});

/* =========================================================
 * 21. Badge rendering
 * ======================================================= */

describe("SidebarItem — badge rendering", () => {
  it("renders a text badge", () => {
    renderSidebarItem({
      badge: "New",
    });

    expect(getItemBadge()).toHaveTextContent("New");
  });

  it("renders a numeric badge", () => {
    renderSidebarItem({
      badge: 8,
    });

    expect(getItemBadge()).toHaveTextContent("8");
  });

  it("renders a badge from item metadata", () => {
    renderSidebarItem({
      item: createItem({
        badge: "Beta",
      }),
    });

    expect(getItemBadge()).toHaveTextContent("Beta");
  });

  it("renders a badge configuration object", () => {
    renderSidebarItem({
      badge: {
        label: "New",

        color: "success",

        variant: "outlined",
      },
    });

    expect(getItemBadge()).toHaveTextContent("New");
  });

  it("caps large numeric badges", () => {
    renderSidebarItem({
      badge: 150,

      maximumBadgeCount: 99,
    });

    expect(getItemBadge()).toHaveTextContent("99+");
  });

  it("supports a custom maximum badge count", () => {
    renderSidebarItem({
      badge: 25,

      maximumBadgeCount: 9,
    });

    expect(getItemBadge()).toHaveTextContent("9+");
  });

  it("hides the badge when showBadge is false", () => {
    renderSidebarItem({
      badge: "New",

      showBadge: false,
    });

    expect(screen.queryByTestId(IDS.badge)).not.toBeInTheDocument();
  });

  it("does not render an empty badge", () => {
    renderSidebarItem({
      badge: "",
    });

    expect(screen.queryByTestId(IDS.badge)).not.toBeInTheDocument();
  });

  it("does not render a null badge", () => {
    renderSidebarItem({
      badge: null,
    });

    expect(screen.queryByTestId(IDS.badge)).not.toBeInTheDocument();
  });

  it("updates the badge when its value changes", () => {
    const { rerenderItem } = renderSidebarItem({
      badge: 3,
    });

    expect(getItemBadge()).toHaveTextContent("3");

    rerenderItem({
      badge: 12,
    });

    expect(getItemBadge()).toHaveTextContent("12");
  });

  it("does not remove the accessible item name when a badge is present", () => {
    renderSidebarItem({
      badge: "New",
    });

    expect(getItemButton()).toHaveAccessibleName(/dashboard/i);
  });
});

/* =========================================================
 * 22. Tooltips
 * ======================================================= */

describe("SidebarItem — tooltips", () => {
  it("displays the item tooltip in collapsed mode", async () => {
    const { user } = renderSidebarItem({
      collapsed: true,

      tooltipEnterDelay: 0,
    });

    await user.hover(getItemButton());

    expect(await screen.findByRole("tooltip")).toHaveTextContent(/dashboard/i);
  });

  it("displays the unavailable reason in a disabled tooltip", async () => {
    const { user } = renderSidebarItem({
      collapsed: true,

      disabled: true,

      disabledReason: "Feature unavailable",

      tooltipEnterDelay: 0,
    });

    await user.hover(getItemButton());

    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      /feature unavailable/i,
    );
  });

  it("supports a description tooltip", async () => {
    const { user } = renderSidebarItem({
      item: WORKSPACE_ITEM,

      showDescriptionTooltip: true,

      tooltipEnterDelay: 0,
    });

    await user.hover(getItemButton());

    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      /create and edit jewellery models/i,
    );
  });

  it("does not display a tooltip when disabled through configuration", async () => {
    const { user } = renderSidebarItem({
      collapsed: true,

      showTooltip: false,

      tooltipEnterDelay: 0,
    });

    await user.hover(getItemButton());

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("removes the tooltip after pointer exit", async () => {
    const { user } = renderSidebarItem({
      collapsed: true,

      tooltipEnterDelay: 0,

      tooltipLeaveDelay: 0,
    });

    await user.hover(getItemButton());

    await screen.findByRole("tooltip");

    await user.unhover(getItemButton());

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
  });

  it("exports accessible-label and tooltip resolvers", () => {
    expect(resolveSidebarItemAccessibleLabel).toBeTypeOf("function");

    expect(resolveSidebarItemTooltip).toBeTypeOf("function");
  });
});

/* =========================================================
 * 23. Router navigation
 * ======================================================= */

describe("SidebarItem — router navigation", () => {
  it("navigates through React Router by default", async () => {
    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,
    });

    await user.click(getItemButton());

    expectCurrentPath("/projects");
  });

  it("navigates to a registered nested route", async () => {
    const { user } = renderSidebarItem({
      item: RING_ITEM,
    });

    await user.click(getItemButton());

    expectCurrentPath("/workspace/rings");
  });

  it("does not navigate during rendering", () => {
    renderSidebarItem({
      item: PROJECTS_ITEM,
    });

    expectCurrentPath("/dashboard");
  });

  it("does not navigate on pointer hover", async () => {
    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,
    });

    await user.hover(getItemButton());

    expectCurrentPath("/dashboard");
  });

  it("does not navigate when receiving focus", () => {
    renderSidebarItem({
      item: PROJECTS_ITEM,
    });

    getItemButton().focus();

    expectCurrentPath("/dashboard");
  });

  it("does not navigate to an unregistered destination", async () => {
    const { user } = renderSidebarItem({
      item: UPCOMING_ITEM,
    });

    await user.click(getItemButton());

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 24. Navigation callback ownership
 * ======================================================= */

describe("SidebarItem — navigation callbacks", () => {
  it("delegates navigation to the external owner once", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      onNavigate,
    });

    await user.click(getItemButton());

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("passes the correct destination to the external owner", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: WORKSPACE_ITEM,

      onNavigate,
    });

    await user.click(getItemButton());

    expect(onNavigate.mock.calls[0][0]).toBe("/workspace");
  });

  it("does not perform duplicate internal router navigation", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      onNavigate,
    });

    await user.click(getItemButton());

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expectCurrentPath("/dashboard");
  });

  it("honors a navigation veto", async () => {
    const onNavigate = vi.fn(() => false);

    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      onNavigate,
    });

    await user.click(getItemButton());

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expectCurrentPath("/dashboard");
  });

  it("invokes the custom click callback once", async () => {
    const onClick = vi.fn();

    const { user } = renderSidebarItem({
      onClick,
    });

    await user.click(getItemButton());

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("invokes the click callback before navigation ownership", async () => {
    const calls = [];

    const onClick = vi.fn(() => {
      calls.push("click");
    });

    const onNavigate = vi.fn(() => {
      calls.push("navigate");
    });

    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      onClick,

      onNavigate,
    });

    await user.click(getItemButton());

    expect(calls).toEqual(["click", "navigate"]);
  });

  it("honors a false result from the custom click callback", async () => {
    const onClick = vi.fn(() => false);

    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      onClick,

      onNavigate,
    });

    await user.click(getItemButton());

    expect(onClick).toHaveBeenCalledTimes(1);

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("honors event.preventDefault from the click callback", async () => {
    const onClick = vi.fn((event) => {
      event.preventDefault();
    });

    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      onClick,

      onNavigate,
    });

    await user.click(getItemButton());

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("uses the latest callback after rerendering", async () => {
    const previousCallback = vi.fn();

    const currentCallback = vi.fn();

    const { user, rerenderItem } = renderSidebarItem({
      onNavigate: previousCallback,
    });

    rerenderItem({
      onNavigate: currentCallback,
    });

    await user.click(getItemButton());

    expect(previousCallback).not.toHaveBeenCalled();

    expect(currentCallback).toHaveBeenCalledTimes(1);
  });

  it("does not invoke navigation callbacks when mounting", () => {
    const onNavigate = vi.fn();

    renderSidebarItem({
      onNavigate,
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not invoke navigation callbacks when item data changes", () => {
    const onNavigate = vi.fn();

    const { rerenderItem } = renderSidebarItem({
      onNavigate,
    });

    rerenderItem({
      item: PROJECTS_ITEM,
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 25. Modified navigation events
 * ======================================================= */

describe("SidebarItem — modified navigation events", () => {
  it("recognizes an ordinary primary click", () => {
    expect(
      isModifiedSidebarNavigationEvent({
        button: 0,

        ctrlKey: false,

        metaKey: false,

        shiftKey: false,

        altKey: false,
      }),
    ).toBe(false);
  });

  it.each(["ctrlKey", "metaKey", "shiftKey", "altKey"])(
    "recognizes the %s modifier",
    (modifier) => {
      expect(
        isModifiedSidebarNavigationEvent({
          button: 0,

          [modifier]: true,
        }),
      ).toBe(true);
    },
  );

  it("recognizes a middle-button click", () => {
    expect(
      isModifiedSidebarNavigationEvent({
        button: 1,
      }),
    ).toBe(true);
  });

  it("recognizes a secondary-button click", () => {
    expect(
      isModifiedSidebarNavigationEvent({
        button: 2,
      }),
    ).toBe(true);
  });

  it.each(["ctrlKey", "metaKey", "shiftKey", "altKey"])(
    "preserves native link handling for %s clicks",
    (modifier) => {
      const onNavigate = vi.fn();

      renderSidebarItem({
        item: PROJECTS_ITEM,

        onNavigate,
      });

      const link = getItemButton();

      /*
       * Observe whether the component prevented the
       * event, then suppress JSDOM's unsupported
       * browser navigation at the document boundary.
       */
      let preventedByComponent;

      const preventBrowserNavigation = (event) => {
        preventedByComponent = event.defaultPrevented;

        event.preventDefault();
      };

      document.addEventListener("click", preventBrowserNavigation);

      try {
        fireEvent.click(link, {
          button: 0,

          [modifier]: true,
        });
      } finally {
        document.removeEventListener("click", preventBrowserNavigation);
      }

      expect(onNavigate).not.toHaveBeenCalled();

      expect(preventedByComponent).toBe(false);

      expect(link).toHaveAttribute("href", "/projects");

      expectCurrentPath("/dashboard");
    },
  );

  it("does not invoke the navigation owner for middle clicks", () => {
    const onNavigate = vi.fn();

    renderSidebarItem({
      item: PROJECTS_ITEM,

      onNavigate,
    });

    fireEvent(
      getItemButton(),
      new MouseEvent("auxclick", {
        bubbles: true,
        cancelable: true,
        button: 1,
      }),
    );

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("does not expose disabled destinations through modified clicks", () => {
    const onNavigate = vi.fn();

    renderSidebarItem({
      item: PROJECTS_ITEM,

      disabled: true,

      onNavigate,
    });

    fireEvent.click(getItemButton(), {
      button: 0,

      ctrlKey: true,
    });

    expectUnavailableItem();

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 26. Navigation permission helper
 * ======================================================= */

describe("SidebarItem — navigation permission", () => {
  it("exports the navigation permission helper", () => {
    expect(canNavigateSidebarItem).toBeTypeOf("function");
  });

  it("does not expose a disabled item as an available link", () => {
    renderSidebarItem({
      disabled: true,
    });

    expect(
      screen.queryByRole("link", {
        name: /dashboard/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("does not expose an upcoming item as an available link", () => {
    renderSidebarItem({
      item: UPCOMING_ITEM,
    });

    expect(
      screen.queryByRole("link", {
        name: /manufacturing/i,
      }),
    ).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 27. Keyboard accessibility
 * ======================================================= */

describe("SidebarItem — keyboard accessibility", () => {
  it("provides a meaningful accessible link name", () => {
    renderSidebarItem();

    expect(
      screen.getByRole("link", {
        name: /dashboard/i,
      }),
    ).toBeInTheDocument();
  });

  it("supports keyboard focus", async () => {
    const { user } = renderSidebarItem();

    await user.tab();

    expect(getItemButton()).toHaveFocus();
  });

  it("supports Enter navigation", async () => {
    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,
    });

    await user.tab();

    await user.keyboard("{Enter}");

    expectCurrentPath("/projects");
  });

  it("invokes the navigation callback once for Enter activation", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      onNavigate,
    });

    await user.tab();

    await user.keyboard("{Enter}");

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("does not treat Space as native anchor activation", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      onNavigate,
    });

    await user.tab();

    await user.keyboard(" ");

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("supports keyboard navigation in collapsed mode", async () => {
    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      collapsed: true,
    });

    await user.tab();

    expect(getItemButton()).toHaveFocus();

    await user.keyboard("{Enter}");

    expectCurrentPath("/projects");
  });

  it("exposes current-page semantics for active items", () => {
    renderSidebarItem();

    expectActiveItem();
  });

  it("exposes disabled semantics for unavailable items", () => {
    renderSidebarItem({
      item: UPCOMING_ITEM,
    });

    expect(getItemButton()).toHaveAttribute("aria-disabled", "true");
  });

  it("does not introduce a positive tabindex", () => {
    renderSidebarItem();

    const elements = getItemRoot().querySelectorAll("[tabindex]");

    for (const element of elements) {
      expect(Number(element.getAttribute("tabindex"))).toBeLessThanOrEqual(0);
    }
  });

  it("does not invoke navigation when focus is lost", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      onNavigate,
    });

    await user.tab();

    await user.tab();

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 28. Theme compatibility
 * ======================================================= */

describe("SidebarItem — theme compatibility", () => {
  it.each(["light", "dark"])(
    "renders under the %s Material UI theme",
    (mode) => {
      renderSidebarItem(
        {},
        {
          mode,
        },
      );

      expect(getItemButton()).toBeInTheDocument();
    },
  );

  it.each(["light", "dark"])("preserves active state in %s mode", (mode) => {
    renderSidebarItem(
      {},
      {
        mode,
      },
    );

    expectActiveItem();
  });

  it.each(["light", "dark"])("preserves disabled state in %s mode", (mode) => {
    renderSidebarItem(
      {
        disabled: true,
      },
      {
        mode,
      },
    );

    expectUnavailableItem();
  });

  it.each(["light", "dark"])("preserves badge rendering in %s mode", (mode) => {
    renderSidebarItem(
      {
        badge: "New",
      },
      {
        mode,
      },
    );

    expect(getItemBadge()).toHaveTextContent("New");
  });

  it.each(["light", "dark"])(
    "preserves navigation behavior in %s mode",
    async (mode) => {
      const { user } = renderSidebarItem(
        {
          item: PROJECTS_ITEM,
        },
        {
          mode,
        },
      );

      await user.click(getItemButton());

      expectCurrentPath("/projects");
    },
  );
});

/* =========================================================
 * 29. Dimensions and style helpers
 * ======================================================= */

describe("SidebarItem — dimensions and styles", () => {
  it("exports the dimension resolver", () => {
    expect(resolveSidebarItemDimensions).toBeTypeOf("function");
  });

  it("exports the style factory", () => {
    expect(createSidebarItemStyles).toBeTypeOf("function");
  });

  it("defines a minimum touch target of at least 44px", () => {
    expect(SIDEBAR_ITEM_DEFAULTS.minimumTouchTarget).toBeGreaterThanOrEqual(44);
  });

  it("supports custom item height", () => {
    renderSidebarItem({
      height: 56,
    });

    expect(getItemButton()).toBeInTheDocument();
  });

  it("supports custom icon size", () => {
    renderSidebarItem({
      iconSize: 24,
    });

    expect(getItemIcon()).toBeInTheDocument();
  });

  it("flattens nested style arrays", () => {
    const first = {
      color: "primary.main",
    };

    const second = {
      borderRadius: 2,
    };

    const result = flattenSidebarItemSx([first, [second]]);

    expect(result).toEqual([first, second]);
  });

  it("preserves style callback functions", () => {
    const callback = (theme) => ({
      color: theme.palette.primary.main,
    });

    const result = flattenSidebarItemSx([callback]);

    expect(result).toContain(callback);
  });

  it("merges styles in their original precedence order", () => {
    const base = {
      color: "text.primary",
    };

    const override = {
      color: "primary.main",
    };

    const result = mergeSidebarItemSx(base, override);

    expect(result).toEqual([base, override]);
  });

  it("does not mutate style inputs", () => {
    const base = Object.freeze({
      color: "text.primary",
    });

    const override = Object.freeze({
      color: "primary.main",
    });

    mergeSidebarItemSx(base, override);

    expect(base).toEqual({
      color: "text.primary",
    });

    expect(override).toEqual({
      color: "primary.main",
    });
  });

  it("accepts root and button style overrides", () => {
    renderSidebarItem({
      sx: {
        marginBottom: 1,
      },

      buttonSx: {
        borderRadius: 2,
      },
    });

    expect(getItemButton()).toBeInTheDocument();
  });
});

/* =========================================================
 * 30. RTL compatibility
 * ======================================================= */

describe("SidebarItem — RTL compatibility", () => {
  it("renders under a right-to-left theme", () => {
    renderSidebarItem(
      {},
      {
        direction: "rtl",
      },
    );

    expect(getItemButton()).toBeInTheDocument();
  });

  it("preserves the accessible name in RTL", () => {
    renderSidebarItem(
      {
        collapsed: true,
      },
      {
        direction: "rtl",
      },
    );

    expect(getItemButton()).toHaveAccessibleName(/dashboard/i);
  });

  it("preserves active state in RTL", () => {
    renderSidebarItem(
      {},
      {
        direction: "rtl",
      },
    );

    expectActiveItem();
  });

  it("preserves disabled state in RTL", () => {
    renderSidebarItem(
      {
        disabled: true,
      },
      {
        direction: "rtl",
      },
    );

    expectUnavailableItem();
  });

  it("preserves router navigation in RTL", async () => {
    const { user } = renderSidebarItem(
      {
        item: PROJECTS_ITEM,
      },
      {
        direction: "rtl",
      },
    );

    await user.click(getItemButton());

    expectCurrentPath("/projects");
  });

  it("preserves keyboard navigation in RTL", async () => {
    const { user } = renderSidebarItem(
      {
        item: PROJECTS_ITEM,
      },
      {
        direction: "rtl",
      },
    );

    await user.tab();

    await user.keyboard("{Enter}");

    expectCurrentPath("/projects");
  });
});

/* =========================================================
 * 31. Reduced motion
 * ======================================================= */

describe("SidebarItem — reduced motion", () => {
  it("renders with explicit reduced motion", () => {
    renderSidebarItem({
      reducedMotion: true,
    });

    expect(getItemButton()).toBeInTheDocument();
  });

  it("renders when the browser requests reduced motion", () => {
    reducedMotionPreference = true;

    renderSidebarItem();

    expect(getItemButton()).toBeInTheDocument();
  });

  it("preserves navigation with reduced motion", async () => {
    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      reducedMotion: true,
    });

    await user.click(getItemButton());

    expectCurrentPath("/projects");
  });

  it("preserves keyboard activation with reduced motion", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      reducedMotion: true,

      onNavigate,
    });

    await user.tab();

    await user.keyboard("{Enter}");

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("preserves collapsed rendering with reduced motion", () => {
    renderSidebarItem({
      collapsed: true,

      reducedMotion: true,
    });

    expect(getItemIcon()).toBeInTheDocument();

    expect(getItemButton()).toHaveAccessibleName(/dashboard/i);
  });

  it("handles reduced-motion property changes", () => {
    const { rerenderItem } = renderSidebarItem({
      reducedMotion: false,
    });

    rerenderItem({
      reducedMotion: true,
    });

    expect(getItemButton()).toBeInTheDocument();
  });
});

/* =========================================================
 * 32. Responsive rendering
 * ======================================================= */

describe("SidebarItem — responsive rendering", () => {
  it.each([320, 375, 390, 600, 768, 900, 1024, 1440, 1920])(
    "renders at a viewport width of %ipx",
    (width) => {
      renderSidebarItem(
        {},
        {
          width,
        },
      );

      expect(getItemButton()).toBeInTheDocument();
    },
  );

  it("preserves navigation on mobile", async () => {
    const { user } = renderSidebarItem(
      {
        item: PROJECTS_ITEM,
      },
      {
        width: 390,
      },
    );

    await user.click(getItemButton());

    expectCurrentPath("/projects");
  });

  it("preserves accessible labels on narrow screens", () => {
    renderSidebarItem(
      {
        collapsed: true,
      },
      {
        width: 320,
      },
    );

    expect(getItemButton()).toHaveAccessibleName(/dashboard/i);
  });
});

/* =========================================================
 * 33. Invalid inputs
 * ======================================================= */

describe("SidebarItem — defensive input handling", () => {
  it.each([undefined, null, false, 123, "", {}])(
    "does not render invalid item data: %s",
    (item) => {
      renderSidebarItem({
        item,
      });

      expect(screen.queryByTestId(IDS.button)).not.toBeInTheDocument();
    },
  );

  it("does not render an item without a label", () => {
    renderSidebarItem({
      item: createItem({
        label: "",
      }),
    });

    expect(screen.queryByTestId(IDS.button)).not.toBeInTheDocument();
  });

  it("does not render an item without a destination", () => {
    renderSidebarItem({
      item: createItem({
        path: undefined,
      }),
    });

    expect(screen.queryByTestId(IDS.button)).not.toBeInTheDocument();
  });

  it("handles an empty registered route list", () => {
    renderSidebarItem({
      registeredPaths: [],
    });

    expectUnavailableItem();
  });

  it("handles invalid registered route entries", () => {
    renderSidebarItem({
      registeredPaths: ["/dashboard", null, false, 123, "//example.com"],
    });

    expect(getItemButton()).toHaveAttribute("href", "/dashboard");
  });

  it("handles missing feature flags", () => {
    renderSidebarItem({
      featureFlags: undefined,
    });

    expect(getItemButton()).toBeInTheDocument();
  });

  it("handles null feature flags", () => {
    renderSidebarItem({
      featureFlags: null,
    });

    expect(getItemButton()).toBeInTheDocument();
  });

  it("handles missing current roles", () => {
    renderSidebarItem({
      currentRoles: undefined,
    });

    expect(getItemButton()).toBeInTheDocument();
  });

  it("handles an invalid badge object", () => {
    renderSidebarItem({
      badge: {
        label: "Test",

        color: "invalid",

        variant: "invalid",
      },
    });

    expect(getItemButton()).toBeInTheDocument();
  });

  it("handles an unknown current pathname", () => {
    renderSidebarItem(
      {},
      {
        initialPath: "/unknown-route",
      },
    );

    expectInactiveItem();
  });

  it("handles a missing navigation callback", async () => {
    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      onNavigate: undefined,
    });

    await user.click(getItemButton());

    expectCurrentPath("/projects");
  });

  it("handles a missing custom click callback", async () => {
    const { user } = renderSidebarItem({
      item: PROJECTS_ITEM,

      onClick: undefined,
    });

    await user.click(getItemButton());

    expectCurrentPath("/projects");
  });
});

/* =========================================================
 * 34. Security regression
 *
 * These tests validate client-side navigation behavior.
 * They do not replace route guards or server authorization.
 * ======================================================= */

describe("SidebarItem — security regression", () => {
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

  it.each(unsafePaths)("rejects unsafe destination %s", (path) => {
    expect(normalizeHeaderPath(path)).toBeNull();

    expect(
      isSidebarItemRouteRegistered(
        path,

        REGISTERED_PATHS,
      ),
    ).toBe(false);
  });

  it.each(unsafePaths)(
    "does not expose an unsafe destination as a link: %s",
    (path) => {
      renderSidebarItem({
        item: createItem({
          path,
        }),

        registeredPaths: [...REGISTERED_PATHS, path],
      });

      expect(screen.queryByRole("link")).not.toBeInTheDocument();
    },
  );

  it("does not allow availability metadata to bypass route registration", () => {
    renderSidebarItem({
      item: {
        ...UPCOMING_ITEM,

        available: true,

        registered: true,

        registeredRoute: true,

        disabled: false,
      },

      registeredPaths: ["/dashboard"],
    });

    expectUnavailableItem();
  });

  it("does not allow selected state to bypass feature restrictions", () => {
    renderSidebarItem({
      item: WORKSPACE_ITEM,

      selected: true,

      featureFlags: {
        ...FEATURE_FLAGS,

        cadWorkspace: false,
      },
    });

    expectUnavailableItem();
  });

  it("does not allow disabled=false to bypass role restrictions", () => {
    renderSidebarItem({
      item: USERS_ITEM,

      disabled: false,

      enforceRoles: true,

      currentRoles: ["viewer"],
    });

    expectUnavailableItem();
  });

  it("does not allow an unavailable item to bypass restrictions through a custom callback", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem({
      item: UPCOMING_ITEM,

      onNavigate,
    });

    await user.click(getItemButton());

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("renders HTML-like labels as plain text", () => {
    const unsafeLabel = "<img src=x onerror=alert(1)>";

    renderSidebarItem({
      item: createItem({
        label: unsafeLabel,
      }),
    });

    expect(getItemButton()).toHaveTextContent(unsafeLabel);

    expect(getItemRoot().querySelector("img[onerror]")).toBeNull();
  });

  it("renders HTML-like badge labels as plain text", () => {
    const unsafeBadge = "<script>test</script>";

    renderSidebarItem({
      badge: unsafeBadge,
    });

    expect(getItemBadge()).toHaveTextContent(unsafeBadge);

    expect(getItemRoot().querySelector("script")).toBeNull();
  });

  it("does not modify the supplied item metadata", () => {
    const item = Object.freeze({
      ...PROJECTS_ITEM,
    });

    const original = JSON.stringify(item);

    renderSidebarItem({
      item,
    });

    expect(JSON.stringify(item)).toBe(original);
  });
});

/* =========================================================
 * 35. React StrictMode
 * ======================================================= */

describe("SidebarItem — React StrictMode", () => {
  it("renders only one navigation item", () => {
    renderSidebarItem(
      {},
      {
        strict: true,
      },
    );

    expect(screen.getAllByTestId(IDS.button)).toHaveLength(1);
  });

  it("does not invoke navigation callbacks during mounting", () => {
    const onNavigate = vi.fn();

    renderSidebarItem(
      {
        onNavigate,
      },
      {
        strict: true,
      },
    );

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("invokes the navigation owner only once per click", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem(
      {
        item: PROJECTS_ITEM,

        onNavigate,
      },
      {
        strict: true,
      },
    );

    await user.click(getItemButton());

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("invokes the custom click callback only once", async () => {
    const onClick = vi.fn();

    const { user } = renderSidebarItem(
      {
        onClick,
      },
      {
        strict: true,
      },
    );

    await user.click(getItemButton());

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("preserves keyboard navigation", async () => {
    const { user } = renderSidebarItem(
      {
        item: PROJECTS_ITEM,
      },
      {
        strict: true,
      },
    );

    await user.tab();

    await user.keyboard("{Enter}");

    expectCurrentPath("/projects");
  });

  it("preserves disabled navigation restrictions", async () => {
    const onNavigate = vi.fn();

    const { user } = renderSidebarItem(
      {
        disabled: true,

        onNavigate,
      },
      {
        strict: true,
      },
    );

    await user.click(getItemButton());

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("preserves callback ownership after rerendering", async () => {
    const onNavigate = vi.fn();

    const { user, rerenderItem } = renderSidebarItem(
      {
        onNavigate,
      },
      {
        strict: true,
      },
    );

    rerenderItem({
      collapsed: true,
    });

    rerenderItem({
      collapsed: false,
    });

    await user.click(getItemButton());

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });
});

/* =========================================================
 * 36. Component lifecycle
 * ======================================================= */

describe("SidebarItem — lifecycle management", () => {
  it("removes the item after unmounting", () => {
    const { unmount } = renderSidebarItem();

    unmount();

    expect(screen.queryByTestId(IDS.root)).not.toBeInTheDocument();
  });

  it("removes tooltip content after unmounting", async () => {
    const { user, unmount } = renderSidebarItem({
      collapsed: true,

      tooltipEnterDelay: 0,
    });

    await user.hover(getItemButton());

    await screen.findByRole("tooltip");

    unmount();

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
  });

  it("does not invoke navigation callbacks during unmounting", () => {
    const onNavigate = vi.fn();

    const { unmount } = renderSidebarItem({
      onNavigate,
    });

    unmount();

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("updates the forwarded ref after unmounting", () => {
    const ref = createRef();

    const { unmount } = renderSidebarItem({
      ref,
    });

    expect(ref.current).not.toBeNull();

    unmount();

    expect(ref.current).toBeNull();
  });
});

/* =========================================================
 * 37. Final integration regression
 * ======================================================= */

describe("SidebarItem — final integration regression", () => {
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
    "renders $mode/$direction at $width px, collapsed=$collapsed",
    async ({ collapsed, ...options }) => {
      const onNavigate = vi.fn();

      const { user } = renderSidebarItem(
        {
          item: PROJECTS_ITEM,

          collapsed,

          badge: "New",

          onNavigate,
        },

        options,
      );

      expect(getItemButton()).toHaveAccessibleName(/projects/i);

      expect(getItemIcon()).toBeInTheDocument();

      await user.click(getItemButton());

      expect(onNavigate).toHaveBeenCalledTimes(1);

      expect(onNavigate.mock.calls[0][0]).toBe("/projects");

      expectCurrentPath("/dashboard");
    },
  );

  it("preserves the restriction for a route that remains unregistered", () => {
    renderSidebarItem({
      item: RING_ITEM,

      registeredPaths: DEFAULT_REGISTERED_PATHS,

      featureFlags: FEATURE_FLAGS,
    });

    expectUnavailableItem();
  });

  it("preserves role restrictions with a registered route", () => {
    renderSidebarItem({
      item: USERS_ITEM,

      registeredPaths: REGISTERED_PATHS,

      enforceRoles: true,

      currentRoles: ["viewer"],
    });

    expectUnavailableItem();
  });

  it("keeps Dashboard available without authentication", () => {
    renderSidebarItem({
      featureFlags: {
        authentication: false,

        cadWorkspace: false,

        projectManagement: false,
      },

      currentRoles: [],

      enforceRoles: true,
    });

    expect(getItemButton()).toHaveAttribute("href", "/dashboard");
  });

  it("preserves centralized navigation defaults after rendering", () => {
    const registeredPaths = [...DEFAULT_REGISTERED_PATHS];

    renderSidebarItem({
      registeredPaths: REGISTERED_PATHS,
    });

    expect(DEFAULT_REGISTERED_PATHS).toEqual(registeredPaths);
  });
});

/* =========================================================
 * End of SidebarItem.test.jsx
 * ======================================================= */

/**
 * JewelCAD Studio
 * File: web/src/components/layout/MobileDrawer.test.jsx
 *
 * Phase 2 — Mobile Drawer Component Testing
 *
 * Testing stack:
 * - Vitest
 * - React Testing Library
 * - React Router
 * - Material UI
 *
 * Production components and navigation logic remain unmodified.
 *
 * Verification limitations:
 * - Local production source was unavailable for inspection.
 * - Tests use the previously established MobileDrawer API.
 * - Export signatures and DOM contracts require local verification.
 * - Native swipe behavior requires real-browser verification.
 * - Group-level navigation regression tests may expose existing
 *   Sidebar authorization defects.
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

import MobileDrawer, {
  MOBILE_DRAWER_VERSION,
  MOBILE_DRAWER_VARIANTS,
  MOBILE_DRAWER_ANCHORS,
  MOBILE_DRAWER_CLOSE_REASONS,
  MOBILE_DRAWER_OPEN_REASONS,
  MOBILE_DRAWER_DEFAULTS,
  MOBILE_DRAWER_TEST_IDS,
  StandardMobileDrawer,
  SwipeableMobileDrawer,
  TabletNavigationDrawer,
  normalizeMobileDrawerVariant,
  normalizeMobileDrawerBreakpoint,
  resolveMobileDrawerAnchor,
  resolveMobileDrawerMuiAnchor,
  normalizeMobileDrawerOptions,
  resolveMobileDrawerDimensions,
  resolveMobileDrawerTransition,
  resolveMobileDrawerSwipeConfiguration,
  resolveMobileDrawerVisibility,
  canCloseMobileDrawer,
  createMobileDrawerRegisteredPaths,
  validateMobileDrawerNavigation,
} from "./MobileDrawer.jsx";

import {
  APP_NAVIGATION_GROUPS,
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
  resolveNavigationGroups,
} from "../../config/navigationConfig.js";

/* =========================================================
 * 1. Test constants
 * ======================================================= */

const MOBILE_WIDTH = 390;

const DESKTOP_WIDTH = 1440;

const REGISTERED_PATHS = Object.freeze([
  "/dashboard",
  "/projects",
  "/workspace",
  "/workspace/rings",
  "/gemstones",
  "/settings",
  "/users",
]);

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
  feature: "cadWorkspace",
  exact: false,
});

const RING_ITEM = Object.freeze({
  id: "ring-designer",
  label: "Ring Designer",
  path: "/workspace/rings",
  iconKey: "ring",
  feature: "ringDesigner",
  exact: true,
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
    items: Object.freeze([SETTINGS_ITEM, USERS_ITEM]),
  }),
]);

const IDS = Object.freeze({
  ...MOBILE_DRAWER_TEST_IDS,

  trigger: "mobile-drawer-test-trigger",

  location: "mobile-drawer-test-location",

  locationKey: "mobile-drawer-test-location-key",

  historyAction: "mobile-drawer-test-history-action",

  externalNavigate: "mobile-drawer-test-external-navigation",

  openState: "mobile-drawer-test-open-state",

  closeRequest: "mobile-drawer-test-close-request",

  focusTarget: "mobile-drawer-test-focus-target",

  customContent: "mobile-drawer-test-custom-content",

  sidebarClose: "sidebar-mobile-close",
});

/* =========================================================
 * 2. Browser environment fixtures
 * ======================================================= */

let viewportWidth = MOBILE_WIDTH;

let viewportHeight = 844;

let reducedMotionPreference = false;

const mediaQuerySubscriptions = new Set();

function matchesMediaQuery(query) {
  const value = String(query).toLowerCase();

  if (value.includes("prefers-reduced-motion: reduce")) {
    return reducedMotionPreference;
  }

  if (value.includes("prefers-reduced-motion: no-preference")) {
    return !reducedMotionPreference;
  }

  const minimumWidths = [...value.matchAll(/min-width:\s*(\d+(?:\.\d+)?)px/g)];

  const maximumWidths = [...value.matchAll(/max-width:\s*(\d+(?:\.\d+)?)px/g)];

  const minimumHeights = [
    ...value.matchAll(/min-height:\s*(\d+(?:\.\d+)?)px/g),
  ];

  const maximumHeights = [
    ...value.matchAll(/max-height:\s*(\d+(?:\.\d+)?)px/g),
  ];

  const hasDimensions =
    minimumWidths.length > 0 ||
    maximumWidths.length > 0 ||
    minimumHeights.length > 0 ||
    maximumHeights.length > 0;

  if (!hasDimensions) {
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

    if (previousMatches === nextMatches) {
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

function setViewport(width, height = 844) {
  act(() => {
    viewportWidth = width;

    viewportHeight = height;

    window.innerWidth = width;

    window.innerHeight = height;

    for (const notify of mediaQuerySubscriptions) {
      notify();
    }

    window.dispatchEvent(new Event("resize"));
  });
}

function setReducedMotion(value) {
  act(() => {
    reducedMotionPreference = Boolean(value);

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
  viewportWidth = MOBILE_WIDTH;

  viewportHeight = 844;

  reducedMotionPreference = false;

  mediaQuerySubscriptions.clear();

  vi.stubGlobal("innerWidth", viewportWidth);

  vi.stubGlobal("innerHeight", viewportHeight);

  vi.stubGlobal("matchMedia", vi.fn(createMediaQueryList));

  vi.stubGlobal("ResizeObserver", ResizeObserverFixture);

  window.localStorage.clear();
});

afterEach(() => {
  cleanup();

  vi.restoreAllMocks();

  vi.unstubAllGlobals();

  mediaQuerySubscriptions.clear();

  window.localStorage.clear();
});

/* =========================================================
 * 4. Router location probe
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
 * 5. Controlled drawer fixture
 * ======================================================= */

function ControlledDrawer({
  initialOpen = false,

  onOpen,

  onClose,

  onNavigate,

  parentOwnsNavigation = false,

  Component = MobileDrawer,

  ...props
}) {
  const [open, setOpen] = useState(initialOpen);

  const navigate = useNavigate();

  function handleOpen(event, reason) {
    const result = onOpen?.(event, reason);

    if (result === false) {
      return false;
    }

    setOpen(true);

    return result;
  }

  function handleClose(event, reason) {
    const result = onClose?.(event, reason);

    if (result === false) {
      return false;
    }

    setOpen(false);

    return result;
  }

  function handleNavigate(path, metadata) {
    const result = onNavigate?.(path, metadata);

    if (result === false) {
      return false;
    }

    navigate(path);

    if (parentOwnsNavigation) {
      setOpen(false);
    }

    return result;
  }

  return (
    <>
      <button
        type="button"
        data-testid={IDS.trigger}
        onClick={() => setOpen(true)}
      >
        Open mobile navigation
      </button>

      <button
        type="button"
        data-testid={IDS.closeRequest}
        onClick={() => setOpen(false)}
      >
        Close mobile navigation
      </button>

      <output data-testid={IDS.openState}>{String(open)}</output>

      <Component
        {...props}
        open={open}
        onOpen={handleOpen}
        onClose={handleClose}
        onNavigate={
          onNavigate || parentOwnsNavigation ? handleNavigate : undefined
        }
      />
    </>
  );
}

/* =========================================================
 * 6. Rendering utilities
 * ======================================================= */

function createDrawerProps(overrides = {}) {
  return {
    open: true,

    variant: "standard",

    navigationGroups: NAVIGATION_GROUPS,

    registeredPaths: REGISTERED_PATHS,

    featureFlags: FEATURE_FLAGS,

    currentRoles: ["admin"],

    enforceRoles: true,

    enforceFeatureFlags: true,

    desktopBreakpoint: "md",

    closeOnNavigation: true,

    closeOnRouteChange: true,

    closeOnDesktop: true,

    closeOnBackdropClick: true,

    closeOnEscapeKeyDown: true,

    keepMounted: false,

    restoreFocus: true,

    autoFocus: true,

    enforceFocus: true,

    lockScroll: true,

    showUnavailableModules: true,

    showBrand: true,

    showFooter: true,

    showVersion: true,

    showGroupLabels: true,

    reducedMotion: true,

    enterDuration: 0,

    exitDuration: 0,

    ariaLabel: "Mobile application navigation",

    ...overrides,
  };
}

function renderDrawer(overrides = {}, options = {}) {
  const {
    initialPath = "/dashboard",

    mode = "light",

    direction = "ltr",

    width = MOBILE_WIDTH,

    height = 844,

    strict = false,

    controlled = false,

    Component = MobileDrawer,
  } = options;

  viewportWidth = width;

  viewportHeight = height;

  window.innerWidth = width;

  window.innerHeight = height;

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

  let currentProps = createDrawerProps(overrides);

  function createTree(props) {
    const tree = (
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={[initialPath]}>
          <div dir={direction}>
            {controlled ? (
              <ControlledDrawer {...props} Component={Component} />
            ) : (
              <Component {...props} />
            )}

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

    rerenderDrawer(nextProps = {}) {
      currentProps = {
        ...currentProps,
        ...nextProps,
      };

      result.rerender(createTree(currentProps));
    },
  };
}

function getDrawerPaper() {
  return screen.getByTestId(IDS.paper);
}

function queryDrawerPaper() {
  return screen.queryByTestId(IDS.paper);
}

function getDrawerLink(name) {
  return within(getDrawerPaper()).getByRole("link", {
    name,
  });
}

function queryDrawerLink(name) {
  const paper = queryDrawerPaper();

  if (!paper) {
    return null;
  }

  return within(paper).queryByRole("link", {
    name,
  });
}

function getDrawerControl(name) {
  const paper = within(getDrawerPaper());

  return (
    paper.queryByRole("link", {
      name,
    }) ??
    paper.getByRole("button", {
      name,
    })
  );
}

function getBackdrop() {
  const root = screen.getByTestId(IDS.root);

  const backdrop = root.querySelector(".MuiBackdrop-root");

  expect(backdrop).not.toBeNull();

  return backdrop;
}

function getCloseButton() {
  return within(getDrawerPaper()).getByTestId(IDS.sidebarClose);
}

function expectCurrentPath(path) {
  expect(screen.getByTestId(IDS.location).textContent).toBe(path);
}

function getCurrentLocationKey() {
  return screen.getByTestId(IDS.locationKey).textContent;
}

function expectUnavailable(name) {
  const control = getDrawerControl(name);

  expect(control).toHaveAttribute("aria-disabled", "true");

  expect(control).not.toHaveAttribute("href");
}

async function expectDrawerClosed() {
  await waitFor(() => {
    const paper = queryDrawerPaper();

    if (paper) {
      expect(paper).not.toBeVisible();
    } else {
      expect(paper).toBeNull();
    }
  });
}

async function expectDrawerOpen() {
  await waitFor(() => {
    expect(getDrawerPaper()).toBeVisible();
  });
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

function getLastCloseReason(callback) {
  const calls = callback.mock.calls;

  return calls[calls.length - 1]?.[1];
}

function dispatchEscape() {
  const target = document.activeElement ?? getDrawerPaper();

  fireEvent.keyDown(target, {
    key: "Escape",

    code: "Escape",

    keyCode: 27,
  });
}

/* =========================================================
 * 7. Touch gesture fixtures
 *
 * JSDOM does not implement native browser layout or
 * complete touch gesture recognition.
 *
 * These fixtures simulate MUI touch event sequences.
 * Real-device swipe acceptance must be verified with
 * Playwright or physical mobile devices.
 * ======================================================= */

function createTouchPoint({
  target,

  x,

  y = 200,

  identifier = 1,
}) {
  return {
    identifier,

    target,

    clientX: x,

    clientY: y,

    pageX: x,

    pageY: y,

    screenX: x,

    screenY: y,

    radiusX: 1,

    radiusY: 1,

    rotationAngle: 0,

    force: 1,
  };
}

function dispatchTouchGesture(
  target,
  {
    startX,

    endX,

    startY = 200,

    endY = startY,

    steps = 8,
  },
) {
  const startTouch = createTouchPoint({
    target,

    x: startX,

    y: startY,
  });

  fireEvent.touchStart(target, {
    touches: [startTouch],

    targetTouches: [startTouch],

    changedTouches: [startTouch],

    cancelable: true,
  });

  for (let step = 1; step <= steps; step += 1) {
    const progress = step / steps;

    const touch = createTouchPoint({
      target,

      x: startX + (endX - startX) * progress,

      y: startY + (endY - startY) * progress,
    });

    fireEvent.touchMove(target, {
      touches: [touch],

      targetTouches: [touch],

      changedTouches: [touch],

      cancelable: true,
    });
  }

  const finalTouch = createTouchPoint({
    target,

    x: endX,

    y: endY,
  });

  fireEvent.touchEnd(target, {
    touches: [],

    targetTouches: [],

    changedTouches: [finalTouch],

    cancelable: true,
  });
}

/* =========================================================
 * 8. Public API compatibility
 * ======================================================= */

describe("MobileDrawer — public API", () => {
  it("exports the MobileDrawer component", () => {
    expect(MobileDrawer).toBeDefined();
  });

  it("exports a semantic version", () => {
    expect(MOBILE_DRAWER_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("exports supported drawer variants", () => {
    expect(Object.values(MOBILE_DRAWER_VARIANTS)).toEqual(
      expect.arrayContaining(["standard", "swipeable"]),
    );
  });

  it("exports supported drawer anchors", () => {
    expect(Object.values(MOBILE_DRAWER_ANCHORS)).toEqual(
      expect.arrayContaining(["left", "right", "auto"]),
    );
  });

  it("exports supported close reasons", () => {
    expect(Object.values(MOBILE_DRAWER_CLOSE_REASONS)).toEqual(
      expect.arrayContaining([
        "backdropClick",
        "escapeKeyDown",
        "navigation",
        "routeChange",
        "breakpointChange",
        "closeButton",
        "swipe",
        "programmatic",
      ]),
    );
  });

  it("exports supported open reasons", () => {
    expect(Object.values(MOBILE_DRAWER_OPEN_REASONS)).toEqual(
      expect.arrayContaining(["swipe", "programmatic"]),
    );
  });

  it("preserves closed-by-default configuration", () => {
    expect(MOBILE_DRAWER_DEFAULTS.open).toBe(false);
  });

  it("normalizes legacy close-option aliases", () => {
    expect(
      normalizeMobileDrawerOptions({
        closeOnBackdropClick: false,
        closeOnEscapeKeyDown: false,
      }),
    ).toMatchObject({
      closeOnBackdrop: false,
      closeOnEscape: false,
    });
  });

  it("exports configuration helpers", () => {
    const helpers = [
      normalizeMobileDrawerVariant,
      normalizeMobileDrawerBreakpoint,
      resolveMobileDrawerAnchor,
      resolveMobileDrawerMuiAnchor,
      normalizeMobileDrawerOptions,
      resolveMobileDrawerDimensions,
      resolveMobileDrawerTransition,
      resolveMobileDrawerSwipeConfiguration,
      resolveMobileDrawerVisibility,
      canCloseMobileDrawer,
      createMobileDrawerRegisteredPaths,
      validateMobileDrawerNavigation,
    ];

    for (const helper of helpers) {
      expect(helper).toBeTypeOf("function");
    }
  });
});

/* =========================================================
 * 9. Variant normalization
 * ======================================================= */

describe("MobileDrawer — variant normalization", () => {
  it.each(["standard", "swipeable"])("preserves the %s variant", (variant) => {
    expect(normalizeMobileDrawerVariant(variant)).toBe(variant);
  });

  it.each([null, undefined, "", "invalid", 123, {}])(
    "normalizes invalid variant %s",
    (variant) => {
      expect(normalizeMobileDrawerVariant(variant)).toBe(
        MOBILE_DRAWER_DEFAULTS.variant,
      );
    },
  );
});

/* =========================================================
 * 10. Rendering and drawer structure
 * ======================================================= */

describe("MobileDrawer — rendering", () => {
  it("renders an open drawer", async () => {
    renderDrawer();

    await expectDrawerOpen();
  });

  it("renders the drawer root", () => {
    renderDrawer();

    expect(screen.getByTestId(IDS.root)).toBeInTheDocument();
  });

  it("renders drawer content", () => {
    renderDrawer();

    expect(screen.getByTestId(IDS.content)).toBeInTheDocument();
  });

  it("renders the integrated Sidebar", () => {
    renderDrawer();

    expect(screen.getByTestId(IDS.sidebar)).toBeInTheDocument();
  });

  it("renders a registered Dashboard link", () => {
    renderDrawer();

    expect(getDrawerLink(/dashboard/i)).toHaveAttribute("href", "/dashboard");
  });

  it("renders a close button", () => {
    renderDrawer({
      onClose: vi.fn(),
    });

    expect(getCloseButton()).toBeInTheDocument();
  });

  it("renders a modal backdrop", () => {
    renderDrawer();

    expect(getBackdrop()).toBeInTheDocument();
  });

  it("renders custom drawer content", () => {
    renderDrawer({
      children: <div data-testid={IDS.customContent}>Custom CAD tools</div>,
    });

    expect(screen.getByTestId(IDS.customContent)).toBeInTheDocument();
  });

  it("renders custom brand information", () => {
    renderDrawer({
      brandName: "JewelCAD Test Studio",
    });

    expect(
      within(getDrawerPaper()).getByText("JewelCAD Test Studio"),
    ).toBeInTheDocument();
  });

  it("renders custom footer content", () => {
    renderDrawer({
      footerContent: <span>Mobile CAD footer</span>,
    });

    expect(
      within(getDrawerPaper()).getByText("Mobile CAD footer"),
    ).toBeInTheDocument();
  });
});

/* =========================================================
 * 11. Component variants
 * ======================================================= */

describe("MobileDrawer — component variants", () => {
  it.each(["standard", "swipeable"])(
    "renders the %s variant",
    async (variant) => {
      renderDrawer({
        variant,
      });

      await expectDrawerOpen();

      expect(getDrawerLink(/dashboard/i)).toBeInTheDocument();
    },
  );

  it.each([
    StandardMobileDrawer,
    SwipeableMobileDrawer,
    TabletNavigationDrawer,
  ])("renders a variant-specific component", async (Component) => {
    renderDrawer(
      {},
      {
        Component,
      },
    );

    await expectDrawerOpen();
  });

  it("renders the standard drawer without swipe activation", () => {
    const onOpen = vi.fn();

    renderDrawer({
      variant: "standard",

      open: false,

      enableSwipe: true,

      enableSwipeToOpen: true,

      onOpen,
    });

    dispatchTouchGesture(document.body, {
      startX: 1,

      endX: 280,
    });

    expect(onOpen).not.toHaveBeenCalled();
  });

  it("preserves registered navigation in swipeable mode", () => {
    renderDrawer({
      variant: "swipeable",
    });

    expect(getDrawerLink(/projects/i)).toHaveAttribute("href", "/projects");
  });
});

/* =========================================================
 * 12. Controlled open and close states
 * ======================================================= */

describe("MobileDrawer — controlled state", () => {
  it("does not expose navigation when closed", async () => {
    renderDrawer({
      open: false,
    });

    await expectDrawerClosed();
  });

  it("opens after a controlled property update", async () => {
    const { rerenderDrawer } = renderDrawer({
      open: false,
    });

    rerenderDrawer({
      open: true,
    });

    await expectDrawerOpen();
  });

  it("closes after a controlled property update", async () => {
    const { rerenderDrawer } = renderDrawer();

    rerenderDrawer({
      open: false,
    });

    await expectDrawerClosed();
  });

  it("opens through the parent trigger", async () => {
    const { user } = renderDrawer(
      {
        initialOpen: false,
      },
      {
        controlled: true,
      },
    );

    await user.click(screen.getByTestId(IDS.trigger));

    await expectDrawerOpen();

    expect(screen.getByTestId(IDS.openState)).toHaveTextContent("true");
  });

  it("closes through the parent-controlled callback", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getCloseButton());

    await expectDrawerClosed();

    expect(onClose).toHaveBeenCalledTimes(1);

    expect(screen.getByTestId(IDS.openState)).toHaveTextContent("false");
  });

  it("does not change controlled open state without a parent update", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer({
      open: true,

      onClose,
    });

    await user.click(getCloseButton());

    expect(onClose).toHaveBeenCalledTimes(1);

    await expectDrawerOpen();
  });

  it("does not invoke open callbacks during normal mounting", () => {
    const onOpen = vi.fn();

    renderDrawer({
      onOpen,
    });

    expect(onOpen).not.toHaveBeenCalled();
  });

  it("does not invoke close callbacks during normal mobile mounting", () => {
    const onClose = vi.fn();

    renderDrawer({
      onClose,
    });

    expect(onClose).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 13. Backdrop interaction
 * ======================================================= */

describe("MobileDrawer — backdrop interaction", () => {
  it("requests closing after a backdrop click", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getBackdrop());

    expect(onClose).toHaveBeenCalledTimes(1);

    expect(getLastCloseReason(onClose)).toBe("backdropClick");

    await expectDrawerClosed();
  });

  it("does not close when backdrop closing is disabled", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer({
      closeOnBackdropClick: false,

      onClose,
    });

    await user.click(getBackdrop());

    expect(onClose).not.toHaveBeenCalled();

    await expectDrawerOpen();
  });

  it("does not treat clicks inside drawer content as backdrop clicks", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer({
      onClose,
    });

    await user.click(getDrawerPaper());

    expect(onClose).not.toHaveBeenCalled();
  });

  it("honors a backdrop close veto", async () => {
    const onClose = vi.fn(() => false);

    const { user } = renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getBackdrop());

    expect(onClose).toHaveBeenCalledTimes(1);

    await expectDrawerOpen();
  });
});

/* =========================================================
 * 14. Escape key behavior
 * ======================================================= */

describe("MobileDrawer — Escape key", () => {
  it("closes the drawer on Escape", async () => {
    const onClose = vi.fn();

    renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    getDrawerLink(/dashboard/i).focus();

    dispatchEscape();

    expect(onClose).toHaveBeenCalledTimes(1);

    expect(getLastCloseReason(onClose)).toBe("escapeKeyDown");

    await expectDrawerClosed();
  });

  it("ignores Escape when Escape closing is disabled", async () => {
    const onClose = vi.fn();

    renderDrawer({
      closeOnEscapeKeyDown: false,

      onClose,
    });

    getDrawerLink(/dashboard/i).focus();

    dispatchEscape();

    expect(onClose).not.toHaveBeenCalled();

    await expectDrawerOpen();
  });

  it("does not close for unrelated keyboard keys", () => {
    const onClose = vi.fn();

    renderDrawer({
      onClose,
    });

    fireEvent.keyDown(getDrawerPaper(), {
      key: "ArrowDown",
    });

    expect(onClose).not.toHaveBeenCalled();
  });

  it("honors an Escape close veto", async () => {
    const onClose = vi.fn(() => false);

    renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    getDrawerLink(/dashboard/i).focus();

    dispatchEscape();

    expect(onClose).toHaveBeenCalledTimes(1);

    await expectDrawerOpen();
  });
});

/* =========================================================
 * 15. Close button behavior
 * ======================================================= */

describe("MobileDrawer — close button", () => {
  it("provides an accessible close button", () => {
    renderDrawer({
      onClose: vi.fn(),
    });

    expect(getCloseButton()).toHaveAccessibleName();
  });

  it("requests closing with the closeButton reason", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer({
      onClose,
    });

    await user.click(getCloseButton());

    expect(onClose).toHaveBeenCalledTimes(1);

    expect(getLastCloseReason(onClose)).toBe("closeButton");
  });

  it("supports keyboard activation of the close button", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    act(() => {
      getCloseButton().focus();
    });

    await user.keyboard("{Enter}");

    expect(onClose).toHaveBeenCalledTimes(1);

    await expectDrawerClosed();
  });

  it("does not navigate when closing the drawer", async () => {
    const onNavigate = vi.fn();

    const { user } = renderDrawer({
      onClose: vi.fn(),

      onNavigate,
    });

    await user.click(getCloseButton());

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 16. Swipe configuration
 * ======================================================= */

describe("MobileDrawer — swipe configuration", () => {
  it("provides swipe configuration defaults", () => {
    expect(MOBILE_DRAWER_DEFAULTS.enableSwipe).toBe(true);

    expect(MOBILE_DRAWER_DEFAULTS.enableSwipeToOpen).toBe(false);
  });

  it("provides valid swipe-area dimensions", () => {
    expect(MOBILE_DRAWER_DEFAULTS.swipeAreaWidth).toBeGreaterThan(0);
  });

  it("provides a valid swipe hysteresis", () => {
    expect(MOBILE_DRAWER_DEFAULTS.hysteresis).toBeGreaterThan(0);

    expect(MOBILE_DRAWER_DEFAULTS.hysteresis).toBeLessThanOrEqual(1);
  });

  it("provides a positive minimum fling velocity", () => {
    expect(MOBILE_DRAWER_DEFAULTS.minFlingVelocity).toBeGreaterThan(0);
  });

  it("accepts custom swipe configuration", () => {
    expect(() =>
      renderDrawer({
        variant: "swipeable",

        enableSwipe: true,

        enableSwipeToOpen: true,

        enableDiscovery: true,

        swipeAreaWidth: 24,

        hysteresis: 0.6,

        minFlingVelocity: 500,
      }),
    ).not.toThrow();
  });

  it("supports disabling swipe behavior", async () => {
    renderDrawer({
      variant: "swipeable",

      enableSwipe: false,
    });

    await expectDrawerOpen();
  });

  it("supports disabling edge discovery", () => {
    expect(() =>
      renderDrawer({
        variant: "swipeable",

        enableDiscovery: false,
      }),
    ).not.toThrow();
  });
});

/* =========================================================
 * 17. Simulated touch gestures
 * ======================================================= */

describe("MobileDrawer — simulated swipe gestures", () => {
  it("does not open when swipe-to-open is disabled", () => {
    const onOpen = vi.fn();

    renderDrawer({
      variant: "swipeable",

      open: false,

      enableSwipe: true,

      enableSwipeToOpen: false,

      onOpen,
    });

    dispatchTouchGesture(document.body, {
      startX: 1,

      endX: 290,
    });

    expect(onOpen).not.toHaveBeenCalled();
  });

  it("does not open when all swipe behavior is disabled", () => {
    const onOpen = vi.fn();

    renderDrawer({
      variant: "swipeable",

      open: false,

      enableSwipe: false,

      enableSwipeToOpen: true,

      onOpen,
    });

    dispatchTouchGesture(document.body, {
      startX: 1,

      endX: 290,
    });

    expect(onOpen).not.toHaveBeenCalled();
  });

  it("does not interpret a vertical gesture as drawer closing", () => {
    const onClose = vi.fn();

    renderDrawer({
      variant: "swipeable",

      onClose,
    });

    dispatchTouchGesture(getDrawerPaper(), {
      startX: 150,

      endX: 150,

      startY: 100,

      endY: 500,
    });

    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not navigate when a touch gesture occurs", () => {
    const onNavigate = vi.fn();

    renderDrawer({
      variant: "swipeable",

      onNavigate,
    });

    dispatchTouchGesture(getDrawerPaper(), {
      startX: 200,

      endX: 150,
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not request closing for a standard drawer swipe", () => {
    const onClose = vi.fn();

    renderDrawer({
      variant: "standard",

      onClose,
    });

    dispatchTouchGesture(getDrawerPaper(), {
      startX: 250,

      endX: 5,
    });

    expect(onClose).not.toHaveBeenCalled();
  });

  it.todo("opens from an enabled edge swipe on a real touch-enabled browser");

  it.todo(
    "closes after a swipe exceeding the configured hysteresis on a real browser",
  );

  it.todo("restores the drawer after a swipe below the closing threshold");

  it.todo(
    "honors fling velocity and physical RTL swipe direction on a real browser",
  );
});

/* =========================================================
 * 18. Sidebar integration
 * ======================================================= */

describe("MobileDrawer — Sidebar integration", () => {
  it("renders all registered fixture destinations", () => {
    renderDrawer();

    for (const path of REGISTERED_PATHS) {
      expect(
        getDrawerPaper().querySelector(`a[href="${path}"]`),
      ).not.toBeNull();
    }
  });

  it("renders configured navigation groups", () => {
    renderDrawer();

    expect(
      within(getDrawerPaper()).getByRole("heading", {
        name: "Design Studio",
      }),
    ).toBeInTheDocument();
  });

  it("renders registered icons", () => {
    renderDrawer();

    expect(getDrawerLink(/dashboard/i).querySelector("svg")).not.toBeNull();
  });

  it("renders fallback icons for unknown keys", () => {
    renderDrawer({
      navigationGroups: createSingleGroup([
        {
          ...DASHBOARD_ITEM,

          iconKey: "unknown-mobile-icon",
        },
      ]),
    });

    expect(getDrawerLink(/dashboard/i).querySelector("svg")).not.toBeNull();
  });

  it("does not expose the desktop collapse toggle", () => {
    renderDrawer();

    expect(
      within(getDrawerPaper()).queryByTestId("sidebar-collapse-toggle"),
    ).not.toBeInTheDocument();
  });

  it("preserves desktop Sidebar preferences", async () => {
    const storageKey = "jewelcad-studio:layout:sidebar-collapsed";

    window.localStorage.setItem(storageKey, "true");

    const { user } = renderDrawer();

    await user.click(getDrawerLink(/projects/i));

    expect(window.localStorage.getItem(storageKey)).toBe("true");
  });

  it("does not mutate navigation source objects", () => {
    const original = JSON.stringify(NAVIGATION_GROUPS);

    renderDrawer();

    expect(JSON.stringify(NAVIGATION_GROUPS)).toBe(original);
  });
});

/* =========================================================
 * 19. Centralized navigation configuration
 * ======================================================= */

describe("MobileDrawer — centralized navigation", () => {
  it("supports the original central navigation catalog", () => {
    renderDrawer({
      navigationGroups: APP_NAVIGATION_GROUPS,

      registeredPaths: DEFAULT_REGISTERED_PATHS,
    });

    const links = within(getDrawerPaper()).getAllByRole("link");

    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/dashboard",
    ]);
  });

  it("does not duplicate navigation item IDs", () => {
    renderDrawer({
      navigationGroups: createSingleGroup([
        DASHBOARD_ITEM,
        {
          ...PROJECTS_ITEM,

          id: "dashboard",
        },
      ]),
    });

    expect(within(getDrawerPaper()).getAllByRole("link")).toHaveLength(1);
  });

  it("does not duplicate navigation paths", () => {
    renderDrawer({
      navigationGroups: createSingleGroup([
        DASHBOARD_ITEM,
        {
          ...DASHBOARD_ITEM,

          id: "dashboard-copy",
        },
      ]),
    });

    expect(
      within(getDrawerPaper()).getAllByRole("link", {
        name: /dashboard/i,
      }),
    ).toHaveLength(1);
  });

  it("updates navigation when groups change", () => {
    const { rerenderDrawer } = renderDrawer();

    rerenderDrawer({
      navigationGroups: createSingleGroup([DASHBOARD_ITEM]),
    });

    expect(queryDrawerLink(/projects/i)).not.toBeInTheDocument();
  });

  it("handles an empty navigation catalog", () => {
    renderDrawer({
      navigationGroups: [],
    });

    expect(within(getDrawerPaper()).queryAllByRole("link")).toHaveLength(0);
  });
});

/* =========================================================
 * 20. Registered route validation
 * ======================================================= */

describe("MobileDrawer — registered routes", () => {
  it("accepts registered internal routes", () => {
    const result = validateMobileDrawerNavigation(
      "/dashboard",
      REGISTERED_PATHS,
    );

    expect(result).toMatchObject({
      valid: true,

      path: "/dashboard",

      registered: true,
    });
  });

  it("rejects unregistered internal routes", () => {
    const result = validateMobileDrawerNavigation("/unknown", REGISTERED_PATHS);

    expect(result).toMatchObject({
      valid: false,

      registered: false,
    });
  });

  it("creates a registered route collection", () => {
    const paths = createMobileDrawerRegisteredPaths(REGISTERED_PATHS);

    expect(Array.from(paths)).toEqual(
      expect.arrayContaining(["/dashboard", "/projects"]),
    );
  });

  it("does not expose unregistered modules as links", () => {
    renderDrawer({
      registeredPaths: ["/dashboard"],
    });

    expectUnavailable(/projects/i);
  });

  it("does not automatically register nested destinations", () => {
    renderDrawer({
      registeredPaths: ["/dashboard", "/workspace"],
    });

    expectUnavailable(/ring designer/i);
  });

  it("supports registered paths supplied as a Set", () => {
    renderDrawer({
      registeredPaths: new Set(REGISTERED_PATHS),
    });

    expect(getDrawerLink(/projects/i)).toHaveAttribute("href", "/projects");
  });

  it("updates availability when registered paths change", () => {
    const { rerenderDrawer } = renderDrawer({
      registeredPaths: ["/dashboard"],
    });

    expectUnavailable(/projects/i);

    rerenderDrawer({
      registeredPaths: REGISTERED_PATHS,
    });

    expect(getDrawerLink(/projects/i)).toBeInTheDocument();
  });
});

/* =========================================================
 * 21. Active and nested routes
 * ======================================================= */

describe("MobileDrawer — active routes", () => {
  it("marks Dashboard as the current page", () => {
    renderDrawer();

    expect(getDrawerLink(/dashboard/i)).toHaveAttribute("aria-current", "page");
  });

  it("marks Projects as the current page", () => {
    renderDrawer(
      {},
      {
        initialPath: "/projects",
      },
    );

    expect(getDrawerLink(/projects/i)).toHaveAttribute("aria-current", "page");
  });

  it("matches nested workspace routes", () => {
    renderDrawer(
      {},
      {
        initialPath: "/workspace/rings",
      },
    );

    expect(getDrawerLink(/ring designer/i)).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("does not match unrelated route prefixes", () => {
    renderDrawer(
      {},
      {
        initialPath: "/workspace-other",
      },
    );

    expect(getDrawerLink(/cad workspace/i)).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("ignores query parameters when resolving active routes", () => {
    renderDrawer(
      {},
      {
        initialPath: "/dashboard?tab=overview",
      },
    );

    expect(getDrawerLink(/dashboard/i)).toHaveAttribute("aria-current", "page");
  });
});

/* =========================================================
 * 22. Feature flag restrictions
 * ======================================================= */

describe("MobileDrawer — feature flags", () => {
  it("allows enabled registered features", () => {
    renderDrawer();

    expect(getDrawerLink(/cad workspace/i)).toBeInTheDocument();
  });

  it("disables navigation for disabled features", () => {
    renderDrawer({
      featureFlags: {
        ...FEATURE_FLAGS,

        cadWorkspace: false,
      },
    });

    expectUnavailable(/cad workspace/i);
  });

  it("rejects unknown feature flags", () => {
    renderDrawer({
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
    renderDrawer({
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

  it("updates availability after feature flag changes", () => {
    const { rerenderDrawer } = renderDrawer();

    rerenderDrawer({
      featureFlags: {
        ...FEATURE_FLAGS,

        gemstoneLibrary: false,
      },
    });

    expectUnavailable(/gemstones/i);
  });

  it("supports explicitly disabled feature enforcement", () => {
    renderDrawer({
      enforceFeatureFlags: false,

      featureFlags: {
        ...FEATURE_FLAGS,

        cadWorkspace: false,
      },
    });

    expect(getDrawerLink(/cad workspace/i)).toBeInTheDocument();
  });

  it("does not navigate or close after selecting a disabled feature", async () => {
    const onNavigate = vi.fn();

    const onClose = vi.fn();

    const { user } = renderDrawer({
      onNavigate,

      onClose,

      featureFlags: {
        ...FEATURE_FLAGS,

        cadWorkspace: false,
      },
    });

    await user.click(getDrawerControl(/cad workspace/i));

    expect(onNavigate).not.toHaveBeenCalled();

    expect(onClose).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 23. Item-level role restrictions
 * ======================================================= */

describe("MobileDrawer — item-level role restrictions", () => {
  it.each(["admin", "owner"])("allows authorized %s navigation", (role) => {
    renderDrawer({
      currentRoles: [role],
    });

    expect(getDrawerLink(/users/i)).toBeInTheDocument();
  });

  it.each(["designer", "viewer", "reviewer", "manufacturer"])(
    "blocks unauthorized %s navigation",
    (role) => {
      renderDrawer({
        currentRoles: [role],
      });

      expect(queryDrawerLink(/users/i)).not.toBeInTheDocument();
    },
  );

  it("blocks protected navigation without roles", () => {
    renderDrawer({
      currentRoles: [],
    });

    expect(queryDrawerLink(/users/i)).not.toBeInTheDocument();
  });

  it("preserves public navigation without roles", () => {
    renderDrawer({
      currentRoles: [],
    });

    expect(getDrawerLink(/dashboard/i)).toBeInTheDocument();
  });

  it("supports multiple authorized roles", () => {
    renderDrawer({
      currentRoles: ["designer", "admin"],
    });

    expect(getDrawerLink(/users/i)).toBeInTheDocument();
  });

  it("updates protected navigation after role changes", () => {
    const { rerenderDrawer } = renderDrawer();

    rerenderDrawer({
      currentRoles: ["viewer"],
    });

    expect(queryDrawerLink(/users/i)).not.toBeInTheDocument();
  });

  it("supports explicitly disabled role enforcement", () => {
    renderDrawer({
      enforceRoles: false,

      currentRoles: ["viewer"],
    });

    expect(getDrawerLink(/users/i)).toBeInTheDocument();
  });
});

/* =========================================================
 * 24. Group-level restrictions
 *
 * Mandatory regression tests.
 *
 * Existing Sidebar group normalization may not enforce
 * all centralized group-level restrictions.
 *
 * Do not skip these tests to conceal a production defect.
 * ======================================================= */

describe("MobileDrawer — group-level restrictions", () => {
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

  it("central navigation excludes unauthorized groups", () => {
    const groups = resolveNavigationGroups({
      groups: [restrictedGroup],

      registeredPaths: REGISTERED_PATHS,

      featureFlags: FEATURE_FLAGS,

      currentRoles: ["viewer"],

      enforceRoles: true,

      enforceFeatureFlags: true,

      showRestrictedModules: false,
    });

    expect(groups).toHaveLength(0);
  });

  it("does not expose unauthorized group children", () => {
    renderDrawer({
      navigationGroups: [restrictedGroup],

      currentRoles: ["viewer"],
    });

    expect(queryDrawerLink(/settings/i)).not.toBeInTheDocument();
  });

  it("allows authorized group children", () => {
    renderDrawer({
      navigationGroups: [restrictedGroup],

      currentRoles: ["admin"],
    });

    expect(getDrawerLink(/settings/i)).toBeInTheDocument();
  });

  it("does not expose children of disabled feature groups", () => {
    renderDrawer({
      navigationGroups: [featureRestrictedGroup],

      featureFlags: {
        ...FEATURE_FLAGS,

        cadWorkspace: false,

        gemstoneLibrary: true,
      },
    });

    expect(queryDrawerLink(/gemstones/i)).not.toBeInTheDocument();
  });

  it("allows children of enabled feature groups", () => {
    renderDrawer({
      navigationGroups: [featureRestrictedGroup],
    });

    expect(getDrawerLink(/gemstones/i)).toBeInTheDocument();
  });

  it("does not expose hidden group children", () => {
    renderDrawer({
      navigationGroups: [
        {
          ...restrictedGroup,

          hidden: true,
        },
      ],
    });

    expect(queryDrawerLink(/settings/i)).not.toBeInTheDocument();
  });

  it("updates group access when roles change", () => {
    const { rerenderDrawer } = renderDrawer({
      navigationGroups: [restrictedGroup],
    });

    rerenderDrawer({
      currentRoles: ["viewer"],
    });

    expect(queryDrawerLink(/settings/i)).not.toBeInTheDocument();
  });

  it("does not expose unauthorized groups in swipeable mode", () => {
    renderDrawer({
      variant: "swipeable",

      navigationGroups: [restrictedGroup],

      currentRoles: ["viewer"],
    });

    expect(queryDrawerLink(/settings/i)).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 25. Unavailable and upcoming modules
 * ======================================================= */

describe("MobileDrawer — unavailable modules", () => {
  it("renders upcoming modules as unavailable controls", () => {
    renderDrawer();

    expectUnavailable(/manufacturing/i);
  });

  it("renders upcoming module badges", () => {
    renderDrawer();

    expect(
      within(getDrawerControl(/manufacturing/i)).getByTestId(
        "sidebar-item-badge",
      ),
    ).toBeInTheDocument();
  });

  it("hides unavailable modules when requested", () => {
    renderDrawer({
      showUnavailableModules: false,
    });

    expect(
      within(getDrawerPaper()).queryByRole("button", {
        name: /manufacturing/i,
      }),
    ).not.toBeInTheDocument();

    expect(queryDrawerLink(/manufacturing/i)).not.toBeInTheDocument();
  });

  it("does not render hidden items", () => {
    renderDrawer({
      navigationGroups: createSingleGroup([
        DASHBOARD_ITEM,
        {
          ...PROJECTS_ITEM,

          hidden: true,
        },
      ]),
    });

    expect(queryDrawerLink(/projects/i)).not.toBeInTheDocument();
  });

  it("does not navigate or close after selecting an upcoming module", async () => {
    const onNavigate = vi.fn();

    const onClose = vi.fn();

    const { user } = renderDrawer({
      onNavigate,

      onClose,
    });

    await user.click(getDrawerControl(/manufacturing/i));

    expect(onNavigate).not.toHaveBeenCalled();

    expect(onClose).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 26. Navigation ownership
 * ======================================================= */

describe("MobileDrawer — navigation ownership", () => {
  it("navigates through React Router by default", async () => {
    const { user } = renderDrawer({
      closeOnNavigation: false,

      closeOnRouteChange: false,
    });

    await user.click(getDrawerLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("navigates to registered nested routes", async () => {
    const { user } = renderDrawer({
      closeOnNavigation: false,

      closeOnRouteChange: false,
    });

    await user.click(getDrawerLink(/ring designer/i));

    expectCurrentPath("/workspace/rings");
  });

  it("delegates navigation to the external owner", async () => {
    const onNavigate = vi.fn();

    const { user } = renderDrawer({
      onNavigate,

      closeOnNavigation: false,
    });

    await user.click(getDrawerLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expect(onNavigate.mock.calls[0][0]).toBe("/projects");
  });

  it("does not duplicate router navigation when an external owner exists", async () => {
    const onNavigate = vi.fn();

    const { user } = renderDrawer({
      onNavigate,

      closeOnNavigation: false,
    });

    const previousKey = getCurrentLocationKey();

    await user.click(getDrawerLink(/projects/i));

    expectCurrentPath("/dashboard");

    expect(getCurrentLocationKey()).toBe(previousKey);
  });

  it("honors an external navigation veto", async () => {
    const onNavigate = vi.fn(() => false);

    const onClose = vi.fn();

    const { user } = renderDrawer({
      onNavigate,

      onClose,
    });

    await user.click(getDrawerLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expect(onClose).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });

  it("uses the latest navigation callback", async () => {
    const first = vi.fn();

    const second = vi.fn();

    const { user, rerenderDrawer } = renderDrawer({
      onNavigate: first,
    });

    rerenderDrawer({
      onNavigate: second,
    });

    await user.click(getDrawerLink(/projects/i));

    expect(first).not.toHaveBeenCalled();

    expect(second).toHaveBeenCalledTimes(1);
  });
});

/* =========================================================
 * 27. Automatic closing on navigation
 * ======================================================= */

describe("MobileDrawer — close on navigation", () => {
  it("closes after successful navigation", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        initialOpen: true,

        closeOnNavigation: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getDrawerLink(/projects/i));

    expectCurrentPath("/projects");

    expect(onClose).toHaveBeenCalledTimes(1);

    expect(getLastCloseReason(onClose)).toBe("navigation");

    await expectDrawerClosed();
  });

  it("does not close when both navigation closing policies are disabled", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        initialOpen: true,

        closeOnNavigation: false,

        closeOnRouteChange: false,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getDrawerLink(/projects/i));

    expectCurrentPath("/projects");

    expect(onClose).not.toHaveBeenCalled();

    await expectDrawerOpen();
  });

  it("does not close after rejected navigation", async () => {
    const onNavigate = vi.fn(() => false);

    const onClose = vi.fn();

    const { user } = renderDrawer({
      onNavigate,

      onClose,
    });

    await user.click(getDrawerLink(/projects/i));

    expect(onClose).not.toHaveBeenCalled();

    await expectDrawerOpen();
  });

  it("does not close after pointer hover", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer({
      onClose,
    });

    await user.hover(getDrawerLink(/projects/i));

    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not close after keyboard focus alone", () => {
    const onClose = vi.fn();

    renderDrawer({
      onClose,
    });

    getDrawerLink(/projects/i).focus();

    expect(onClose).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 28. Automatic closing on route changes
 * ======================================================= */

describe("MobileDrawer — close on route change", () => {
  it("closes after external route navigation", async () => {
    const onClose = vi.fn();

    renderDrawer(
      {
        initialOpen: true,

        closeOnRouteChange: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    fireEvent.click(screen.getByTestId(IDS.externalNavigate));

    expectCurrentPath("/projects");

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    expect(getLastCloseReason(onClose)).toBe("routeChange");

    await expectDrawerClosed();
  });

  it("does not close after external navigation when disabled", async () => {
    const onClose = vi.fn();

    renderDrawer({
      closeOnRouteChange: false,

      onClose,
    });

    fireEvent.click(screen.getByTestId(IDS.externalNavigate));

    expectCurrentPath("/projects");

    expect(onClose).not.toHaveBeenCalled();

    await expectDrawerOpen();
  });

  it("does not interpret initial mounting as a route change", () => {
    const onClose = vi.fn();

    renderDrawer(
      {
        onClose,

        closeOnRouteChange: true,
      },
      {
        initialPath: "/projects",
      },
    );

    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not issue duplicate close requests for navigation and route changes", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        initialOpen: true,

        closeOnNavigation: true,

        closeOnRouteChange: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getDrawerLink(/projects/i));

    await expectDrawerClosed();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("honors route-change closing even when direct navigation closing is disabled", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        initialOpen: true,

        closeOnNavigation: false,

        closeOnRouteChange: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getDrawerLink(/projects/i));

    expectCurrentPath("/projects");

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    await expectDrawerClosed();
  });
});

/* =========================================================
 * 29. Desktop breakpoint changes
 * ======================================================= */

describe("MobileDrawer — desktop breakpoint changes", () => {
  it("requests closing when switching to desktop", async () => {
    const onClose = vi.fn();

    renderDrawer(
      {
        initialOpen: true,

        closeOnDesktop: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    setViewport(DESKTOP_WIDTH);

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    expect(getLastCloseReason(onClose)).toBe("breakpointChange");

    await expectDrawerClosed();
  });

  it("does not request closing when desktop closing is disabled", () => {
    const onClose = vi.fn();

    renderDrawer({
      closeOnDesktop: false,

      onClose,
    });

    setViewport(DESKTOP_WIDTH);

    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not close when resizing within the mobile breakpoint", () => {
    const onClose = vi.fn();

    renderDrawer({
      onClose,
    });

    setViewport(375);

    setViewport(768);

    setViewport(899);

    expect(onClose).not.toHaveBeenCalled();
  });

  it("supports a custom desktop breakpoint", async () => {
    const onClose = vi.fn();

    renderDrawer({
      desktopBreakpoint: "sm",

      closeOnDesktop: true,

      onClose,
    });

    setViewport(600);

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  it("does not automatically reopen after returning to mobile", async () => {
    const onOpen = vi.fn();

    renderDrawer(
      {
        initialOpen: true,

        onOpen,
      },
      {
        controlled: true,
      },
    );

    setViewport(DESKTOP_WIDTH);

    await expectDrawerClosed();

    setViewport(MOBILE_WIDTH);

    await expectDrawerClosed();

    expect(onOpen).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 30. Callback veto handling
 * ======================================================= */

describe("MobileDrawer — callback veto handling", () => {
  it("preserves open state after a rejected close request", async () => {
    const onClose = vi.fn(() => false);

    const { user } = renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getCloseButton());

    expect(onClose).toHaveBeenCalledTimes(1);

    await expectDrawerOpen();
  });

  it("allows another close attempt after a veto", async () => {
    const onClose = vi
      .fn()
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);

    const { user } = renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getCloseButton());

    await expectDrawerOpen();

    await user.click(getCloseButton());

    expect(onClose).toHaveBeenCalledTimes(2);

    await expectDrawerClosed();
  });

  it("does not close after navigation callback veto", async () => {
    const onNavigate = vi.fn(() => false);

    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        initialOpen: true,

        onNavigate,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getDrawerLink(/projects/i));

    expectCurrentPath("/dashboard");

    expect(onClose).not.toHaveBeenCalled();

    await expectDrawerOpen();
  });
});

/* =========================================================
 * 31. Duplicate callback prevention
 * ======================================================= */

describe("MobileDrawer — duplicate callback prevention", () => {
  it("invokes navigation once per selection", async () => {
    const onNavigate = vi.fn();

    const { user } = renderDrawer({
      onNavigate,
    });

    await user.click(getDrawerLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("invokes close once after a successful navigation", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getDrawerLink(/projects/i));

    await expectDrawerClosed();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("suppresses repeated accepted close requests while awaiting the parent update", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer({
      open: true,

      onClose,
    });

    await user.click(getCloseButton());

    await user.click(getCloseButton());

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("resets close-request protection after reopening", async () => {
    const onClose = vi.fn();

    const { user, rerenderDrawer } = renderDrawer({
      onClose,
    });

    await user.click(getCloseButton());

    rerenderDrawer({
      open: false,
    });

    await expectDrawerClosed();

    rerenderDrawer({
      open: true,
    });

    await expectDrawerOpen();

    await user.click(getCloseButton());

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("does not duplicate callbacks after breakpoint rerenders", async () => {
    const onClose = vi.fn();

    renderDrawer({
      onClose,
    });

    setViewport(1024);

    setViewport(1280);

    setViewport(1440);

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});

/* =========================================================
 * 32. Modified navigation events
 * ======================================================= */

describe("MobileDrawer — modified navigation events", () => {
  it.each(["ctrlKey", "metaKey", "shiftKey", "altKey"])(
    "preserves modified link behavior for %s",
    (modifier) => {
      const onNavigate = vi.fn();

      const onClose = vi.fn();

      renderDrawer({
        onNavigate,

        onClose,
      });

      const link = getDrawerLink(/projects/i);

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

      expect(preventedByComponent).toBe(false);

      expect(onNavigate).not.toHaveBeenCalled();

      expect(onClose).not.toHaveBeenCalled();

      expectCurrentPath("/dashboard");
    },
  );

  it("does not close on middle-click navigation", () => {
    const onClose = vi.fn();

    const onNavigate = vi.fn();

    renderDrawer({
      onClose,

      onNavigate,
    });

    fireEvent(
      getDrawerLink(/projects/i),
      new MouseEvent("auxclick", {
        bubbles: true,
        button: 1,
      }),
    );

    expect(onClose).not.toHaveBeenCalled();

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 33. Focus management
 * ======================================================= */

describe("MobileDrawer — focus management", () => {
  it("moves focus into the drawer when opened", async () => {
    const { user } = renderDrawer(
      {
        initialOpen: false,

        autoFocus: true,
      },
      {
        controlled: true,
      },
    );

    await user.click(screen.getByTestId(IDS.trigger));

    await waitFor(() => {
      expect(getDrawerPaper().contains(document.activeElement)).toBe(true);
    });
  });

  it("supports focusing registered navigation links", () => {
    renderDrawer();

    const link = getDrawerLink(/projects/i);

    act(() => {
      link.focus();
    });

    expect(link).toHaveFocus();
  });

  it("supports focusing the close button", () => {
    renderDrawer({
      onClose: vi.fn(),
    });

    act(() => {
      getCloseButton().focus();
    });

    expect(getCloseButton()).toHaveFocus();
  });

  it("keeps focus within the modal when focus enforcement is enabled", async () => {
    renderDrawer(
      {
        initialOpen: true,

        enforceFocus: true,
      },
      {
        controlled: true,
      },
    );

    act(() => {
      screen.getByTestId(IDS.trigger).focus();
    });

    await waitFor(() => {
      expect(getDrawerPaper().contains(document.activeElement)).toBe(true);
    });
  });

  it("supports disabling focus enforcement", async () => {
    renderDrawer(
      {
        initialOpen: true,

        enforceFocus: false,
      },
      {
        controlled: true,
      },
    );

    const trigger = screen.getByTestId(IDS.trigger);

    act(() => {
      trigger.focus();
    });

    expect(trigger).toHaveFocus();
  });

  it("does not navigate when focus changes", () => {
    const onNavigate = vi.fn();

    renderDrawer({
      onNavigate,
    });

    act(() => {
      getDrawerLink(/projects/i).focus();
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 34. Focus restoration
 * ======================================================= */

describe("MobileDrawer — focus restoration", () => {
  it("restores focus to the opening trigger after closing", async () => {
    const { user } = renderDrawer(
      {
        initialOpen: false,

        restoreFocus: true,
      },
      {
        controlled: true,
      },
    );

    const trigger = screen.getByTestId(IDS.trigger);

    await user.click(trigger);

    await expectDrawerOpen();

    await user.click(getCloseButton());

    await expectDrawerClosed();

    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });

  it("restores focus after Escape closing", async () => {
    const { user } = renderDrawer(
      {
        initialOpen: false,

        restoreFocus: true,
      },
      {
        controlled: true,
      },
    );

    const trigger = screen.getByTestId(IDS.trigger);

    await user.click(trigger);

    await expectDrawerOpen();

    await user.keyboard("{Escape}");

    await expectDrawerClosed();

    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });

  it("supports disabling focus restoration", async () => {
    const { user } = renderDrawer(
      {
        initialOpen: false,

        restoreFocus: false,
      },
      {
        controlled: true,
      },
    );

    const trigger = screen.getByTestId(IDS.trigger);

    await user.click(trigger);

    await expectDrawerOpen();

    await user.click(getCloseButton());

    await expectDrawerClosed();

    expect(trigger).not.toHaveFocus();
  });
});

/* =========================================================
 * 35. Keyboard accessibility
 * ======================================================= */

describe("MobileDrawer — keyboard accessibility", () => {
  it("provides accessible names for all navigation links", () => {
    renderDrawer();

    const links = within(getDrawerPaper()).getAllByRole("link");

    for (const link of links) {
      expect(link).toHaveAccessibleName();
    }
  });

  it("exposes an accessible navigation landmark", () => {
    renderDrawer();

    expect(
      within(getDrawerPaper()).getByRole("navigation"),
    ).toBeInTheDocument();
  });

  it("provides a named drawer surface", () => {
    renderDrawer({
      ariaLabel: "Jewellery design navigation",
    });

    expect(getDrawerPaper()).toHaveAttribute(
      "aria-label",
      "Jewellery design navigation",
    );
  });

  it("supports keyboard navigation using Enter", async () => {
    const { user } = renderDrawer({
      closeOnNavigation: false,

      closeOnRouteChange: false,
    });

    act(() => {
      getDrawerLink(/projects/i).focus();
    });

    await user.keyboard("{Enter}");

    expectCurrentPath("/projects");
  });

  it("prevents keyboard activation of unavailable modules", async () => {
    const onNavigate = vi.fn();

    const onClose = vi.fn();

    const { user } = renderDrawer({
      onNavigate,

      onClose,
    });

    act(() => {
      getDrawerControl(/manufacturing/i).focus();
    });

    await user.keyboard("{Enter}");

    await user.keyboard(" ");

    expect(onNavigate).not.toHaveBeenCalled();

    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not introduce positive tabindex values", () => {
    renderDrawer();

    const elements = getDrawerPaper().querySelectorAll("[tabindex]");

    for (const element of elements) {
      expect(Number(element.getAttribute("tabindex"))).toBeLessThanOrEqual(0);
    }
  });

  it("supports sequential keyboard focus", async () => {
    const { user } = renderDrawer({
      onClose: vi.fn(),
    });

    const closeButton = getCloseButton();

    act(() => {
      closeButton.focus();
    });

    await user.tab();

    expect(getDrawerPaper().contains(document.activeElement)).toBe(true);
  });
});

/* =========================================================
 * 36. Modal mounting and scroll locking
 * ======================================================= */

describe("MobileDrawer — modal behavior", () => {
  it("locks background scrolling when enabled", async () => {
    renderDrawer({
      lockScroll: true,
    });

    await waitFor(() => {
      expect(document.body.style.overflow).toBe("hidden");
    });
  });

  it("does not lock background scrolling when disabled", () => {
    renderDrawer({
      lockScroll: false,
    });

    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("restores background scrolling after unmounting", async () => {
    const previousOverflow = document.body.style.overflow;

    const { unmount } = renderDrawer({
      lockScroll: true,
    });

    unmount();

    await waitFor(() => {
      expect(document.body.style.overflow).toBe(previousOverflow);
    });
  });

  it("supports keepMounted configuration", async () => {
    const { rerenderDrawer } = renderDrawer({
      variant: "standard",

      keepMounted: true,
    });

    rerenderDrawer({
      open: false,
    });

    await expectDrawerClosed();

    expect(queryDrawerPaper()).toBeInTheDocument();
  });

  it("removes closed standard drawer content when keepMounted is disabled", async () => {
    const { rerenderDrawer } = renderDrawer({
      variant: "standard",

      keepMounted: false,
    });

    rerenderDrawer({
      open: false,
    });

    await waitFor(() => {
      expect(queryDrawerPaper()).not.toBeInTheDocument();
    });
  });
});

/* =========================================================
 * 37. Responsive dimensions
 * ======================================================= */

describe("MobileDrawer — responsive dimensions", () => {
  it.each([320, 375, 390, 414, 600, 768, 899])(
    "renders at a viewport width of %ipx",
    async (width) => {
      renderDrawer(
        {},
        {
          width,
        },
      );

      await expectDrawerOpen();
    },
  );

  it("supports custom drawer width", () => {
    expect(() =>
      renderDrawer({
        width: 320,
      }),
    ).not.toThrow();
  });

  it("supports minimum and maximum drawer widths", () => {
    expect(() =>
      renderDrawer({
        width: 300,

        minWidth: 240,

        maxWidth: 420,
      }),
    ).not.toThrow();
  });

  it("supports a configurable viewport margin", () => {
    expect(() =>
      renderDrawer({
        viewportMargin: 16,
      }),
    ).not.toThrow();
  });

  it("provides a positive default drawer width", () => {
    expect(MOBILE_DRAWER_DEFAULTS.width).toBeGreaterThan(0);
  });

  it("provides valid minimum and maximum width defaults", () => {
    expect(MOBILE_DRAWER_DEFAULTS.minimumWidth).toBeGreaterThan(0);

    expect(MOBILE_DRAWER_DEFAULTS.maximumWidth).toBeGreaterThanOrEqual(
      MOBILE_DRAWER_DEFAULTS.minimumWidth,
    );
  });

  it("preserves navigation after mobile viewport resizing", () => {
    renderDrawer();

    setViewport(320);

    expect(getDrawerLink(/dashboard/i)).toBeInTheDocument();

    setViewport(768);

    expect(getDrawerLink(/dashboard/i)).toBeInTheDocument();
  });

  it.todo(
    "verifies actual drawer bounding-box width and viewport overflow in Playwright",
  );
});

/* =========================================================
 * 38. Drawer positioning
 * ======================================================= */

describe("MobileDrawer — drawer positioning", () => {
  it.each(["left", "right", "auto"])(
    "supports the %s anchor",
    async (anchor) => {
      renderDrawer({
        anchor,
      });

      await expectDrawerOpen();
    },
  );

  it("renders a left-anchored drawer in LTR", () => {
    renderDrawer(
      {
        anchor: "left",
      },
      {
        direction: "ltr",
      },
    );

    expect(getDrawerPaper()).toHaveClass("MuiDrawer-paperAnchorLeft");
  });

  it("renders a right-anchored drawer in LTR", () => {
    renderDrawer(
      {
        anchor: "right",
      },
      {
        direction: "ltr",
      },
    );

    expect(getDrawerPaper()).toHaveClass("MuiDrawer-paperAnchorRight");
  });

  it("uses the left anchor automatically in LTR", () => {
    renderDrawer(
      {
        anchor: "auto",
      },
      {
        direction: "ltr",
      },
    );

    expect(getDrawerPaper()).toHaveClass("MuiDrawer-paperAnchorLeft");
  });

  it("preserves navigation after changing the anchor", () => {
    const { rerenderDrawer } = renderDrawer({
      anchor: "left",
    });

    rerenderDrawer({
      anchor: "right",
    });

    expect(getDrawerLink(/dashboard/i)).toBeInTheDocument();
  });

  it.todo(
    "verifies physical left and right positioning with the production RTL styling engine",
  );
});

/* =========================================================
 * 39. Light and dark themes
 * ======================================================= */

describe("MobileDrawer — theme compatibility", () => {
  it.each(["light", "dark"])("renders under the %s theme", async (mode) => {
    renderDrawer(
      {},
      {
        mode,
      },
    );

    await expectDrawerOpen();
  });

  it.each(["light", "dark"])(
    "preserves unavailable item semantics in %s mode",
    (mode) => {
      renderDrawer(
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
      const { user } = renderDrawer(
        {
          closeOnNavigation: false,

          closeOnRouteChange: false,
        },
        {
          mode,
        },
      );

      await user.click(getDrawerLink(/projects/i));

      expectCurrentPath("/projects");
    },
  );

  it.each(["light", "dark"])(
    "preserves closing behavior in %s mode",
    async (mode) => {
      const onClose = vi.fn();

      const { user } = renderDrawer(
        {
          initialOpen: true,

          onClose,
        },
        {
          mode,

          controlled: true,
        },
      );

      await user.click(getCloseButton());

      expect(onClose).toHaveBeenCalledTimes(1);

      await expectDrawerClosed();
    },
  );
});

/* =========================================================
 * 40. RTL compatibility
 * ======================================================= */

describe("MobileDrawer — RTL compatibility", () => {
  it("renders under an RTL Material UI theme", async () => {
    renderDrawer(
      {},
      {
        direction: "rtl",
      },
    );

    await expectDrawerOpen();
  });

  it("preserves registered navigation in RTL", () => {
    renderDrawer(
      {},
      {
        direction: "rtl",
      },
    );

    expect(getDrawerLink(/dashboard/i)).toHaveAttribute("href", "/dashboard");
  });

  it("preserves unavailable navigation in RTL", () => {
    renderDrawer(
      {},
      {
        direction: "rtl",
      },
    );

    expectUnavailable(/manufacturing/i);
  });

  it("preserves navigation callbacks in RTL", async () => {
    const onNavigate = vi.fn();

    const { user } = renderDrawer(
      {
        onNavigate,

        closeOnNavigation: false,
      },
      {
        direction: "rtl",
      },
    );

    await user.click(getDrawerLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("preserves close callbacks in RTL", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        onClose,
      },
      {
        direction: "rtl",
      },
    );

    await user.click(getCloseButton());

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("supports swipeable RTL rendering", async () => {
    renderDrawer(
      {
        variant: "swipeable",

        anchor: "auto",
      },
      {
        direction: "rtl",
      },
    );

    await expectDrawerOpen();
  });
});

/* =========================================================
 * 41. Reduced motion
 * ======================================================= */

describe("MobileDrawer — reduced motion", () => {
  it("renders with explicit reduced motion", async () => {
    renderDrawer({
      reducedMotion: true,
    });

    await expectDrawerOpen();
  });

  it("renders with system reduced-motion preference", async () => {
    reducedMotionPreference = true;

    renderDrawer({
      reducedMotion: undefined,
    });

    await expectDrawerOpen();
  });

  it("handles reduced-motion preference changes", () => {
    renderDrawer({
      reducedMotion: undefined,
    });

    setReducedMotion(true);

    expect(getDrawerLink(/dashboard/i)).toBeInTheDocument();
  });

  it("preserves navigation with reduced motion", async () => {
    const { user } = renderDrawer({
      reducedMotion: true,

      closeOnNavigation: false,

      closeOnRouteChange: false,
    });

    await user.click(getDrawerLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("preserves close callbacks with reduced motion", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        initialOpen: true,

        reducedMotion: true,

        onClose,
      },
      {
        controlled: true,
      },
    );

    await user.click(getCloseButton());

    expect(onClose).toHaveBeenCalledTimes(1);

    await expectDrawerClosed();
  });

  it.todo(
    "verifies production transition durations under reduced-motion media emulation",
  );
});

/* =========================================================
 * 42. Disabled drawer behavior
 * ======================================================= */

describe("MobileDrawer — disabled behavior", () => {
  it("does not expose active navigation when disabled", async () => {
    renderDrawer({
      disabled: true,
    });

    await expectDrawerClosed();
  });

  it("requests closing when disabled while open", async () => {
    const onClose = vi.fn();

    const { rerenderDrawer } = renderDrawer({
      onClose,
    });

    rerenderDrawer({
      disabled: true,
    });

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  it("does not request swipe opening when disabled", () => {
    const onOpen = vi.fn();

    renderDrawer({
      disabled: true,

      open: false,

      variant: "swipeable",

      enableSwipe: true,

      enableSwipeToOpen: true,

      onOpen,
    });

    dispatchTouchGesture(document.body, {
      startX: 1,

      endX: 280,
    });

    expect(onOpen).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 43. Invalid input handling
 * ======================================================= */

describe("MobileDrawer — defensive input handling", () => {
  it.each([null, false, 123, "", {}])(
    "handles invalid navigation groups: %s",
    (navigationGroups) => {
      expect(() =>
        renderDrawer({
          navigationGroups,
        }),
      ).not.toThrow();
    },
  );

  it("handles malformed navigation entries", () => {
    renderDrawer({
      navigationGroups: createSingleGroup([
        null,
        false,
        123,
        {},
        DASHBOARD_ITEM,
      ]),
    });

    expect(getDrawerLink(/dashboard/i)).toBeInTheDocument();
  });

  it("handles malformed group entries", () => {
    renderDrawer({
      navigationGroups: [null, false, 123, {}, ...NAVIGATION_GROUPS],
    });

    expect(getDrawerLink(/dashboard/i)).toBeInTheDocument();
  });

  it("handles missing feature flags", () => {
    renderDrawer({
      featureFlags: undefined,
    });

    expect(getDrawerLink(/dashboard/i)).toBeInTheDocument();
  });

  it("handles missing roles without exposing protected links", () => {
    renderDrawer({
      currentRoles: undefined,
    });

    expect(queryDrawerLink(/users/i)).not.toBeInTheDocument();
  });

  it("handles an empty registered route catalog", () => {
    renderDrawer({
      registeredPaths: [],
    });

    expect(within(getDrawerPaper()).queryAllByRole("link")).toHaveLength(0);
  });

  it.each([-1, 0, Number.NaN, Number.POSITIVE_INFINITY, null, "invalid-width"])(
    "handles invalid drawer width %s",
    (width) => {
      expect(() =>
        renderDrawer({
          width,
        }),
      ).not.toThrow();
    },
  );

  it.each([null, "", "top", "bottom", "invalid-anchor"])(
    "handles invalid drawer anchor %s",
    (anchor) => {
      expect(() =>
        renderDrawer({
          anchor,
        }),
      ).not.toThrow();
    },
  );

  it("handles invalid swipe configuration", () => {
    expect(() =>
      renderDrawer({
        variant: "swipeable",

        swipeAreaWidth: -10,

        hysteresis: 5,

        minFlingVelocity: -100,
      }),
    ).not.toThrow();
  });

  it("handles missing optional callbacks", () => {
    expect(() =>
      renderDrawer({
        onOpen: undefined,

        onClose: undefined,

        onNavigate: undefined,
      }),
    ).not.toThrow();
  });
});

/* =========================================================
 * 44. Security regression
 *
 * Client-side route restrictions are not a replacement
 * for backend authorization and access control.
 * ======================================================= */

describe("MobileDrawer — security regression", () => {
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

    renderDrawer({
      navigationGroups: createSingleGroup([
        {
          ...DASHBOARD_ITEM,

          path,
        },
      ]),

      registeredPaths: [path],
    });

    expect(within(getDrawerPaper()).queryAllByRole("link")).toHaveLength(0);
  });

  it("does not allow metadata to bypass route registration", () => {
    renderDrawer({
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

  it("does not allow metadata to bypass role restrictions", () => {
    renderDrawer({
      navigationGroups: createSingleGroup([
        {
          ...USERS_ITEM,

          available: true,

          disabled: false,
        },
      ]),

      currentRoles: ["viewer"],
    });

    expect(queryDrawerLink(/users/i)).not.toBeInTheDocument();
  });

  it("does not allow metadata to bypass feature restrictions", () => {
    renderDrawer({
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

    renderDrawer({
      navigationGroups: createSingleGroup([
        {
          ...DASHBOARD_ITEM,

          label,
        },
      ]),
    });

    expect(getDrawerLink(label)).toHaveTextContent(label);

    expect(getDrawerPaper().querySelector("img[onerror]")).toBeNull();
  });

  it("renders HTML-like group labels as plain text", () => {
    const label = "<script>test</script>";

    renderDrawer({
      navigationGroups: createSingleGroup([DASHBOARD_ITEM], {
        label,
      }),
    });

    expect(within(getDrawerPaper()).getByText(label)).toBeInTheDocument();

    expect(getDrawerPaper().querySelector("script")).toBeNull();
  });

  it("preserves unrelated localStorage entries", async () => {
    window.localStorage.setItem("unrelated-preference", "preserve-value");

    const { user } = renderDrawer({
      onClose: vi.fn(),
    });

    await user.click(getCloseButton());

    expect(window.localStorage.getItem("unrelated-preference")).toBe(
      "preserve-value",
    );
  });

  it("preserves the original navigation and feature configuration", () => {
    const originalGroups = JSON.stringify(NAVIGATION_GROUPS);

    const originalFeatures = JSON.stringify(FEATURE_FLAGS);

    renderDrawer();

    expect(JSON.stringify(NAVIGATION_GROUPS)).toBe(originalGroups);

    expect(JSON.stringify(FEATURE_FLAGS)).toBe(originalFeatures);
  });
});

/* =========================================================
 * 45. React StrictMode
 * ======================================================= */

describe("MobileDrawer — React StrictMode", () => {
  it("renders a single drawer paper", () => {
    renderDrawer(
      {},
      {
        strict: true,
      },
    );

    expect(screen.getAllByTestId(IDS.paper)).toHaveLength(1);
  });

  it("does not duplicate navigation links", () => {
    renderDrawer(
      {},
      {
        strict: true,
      },
    );

    expect(
      within(getDrawerPaper()).getAllByRole("link", {
        name: /dashboard/i,
      }),
    ).toHaveLength(1);
  });

  it("does not invoke open or close callbacks during normal mounting", () => {
    const onOpen = vi.fn();

    const onClose = vi.fn();

    renderDrawer(
      {
        onOpen,

        onClose,
      },
      {
        strict: true,
      },
    );

    expect(onOpen).not.toHaveBeenCalled();

    expect(onClose).not.toHaveBeenCalled();
  });

  it("invokes navigation callbacks once per click", async () => {
    const onNavigate = vi.fn();

    const { user } = renderDrawer(
      {
        onNavigate,
      },
      {
        strict: true,
      },
    );

    await user.click(getDrawerLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("invokes close callbacks once per accepted close request", async () => {
    const onClose = vi.fn();

    const { user } = renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        strict: true,

        controlled: true,
      },
    );

    await user.click(getCloseButton());

    await expectDrawerClosed();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not duplicate route-change closing", async () => {
    const onClose = vi.fn();

    renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        strict: true,

        controlled: true,
      },
    );

    fireEvent.click(screen.getByTestId(IDS.externalNavigate));

    await expectDrawerClosed();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not duplicate desktop breakpoint closing", async () => {
    const onClose = vi.fn();

    renderDrawer(
      {
        initialOpen: true,

        onClose,
      },
      {
        strict: true,

        controlled: true,
      },
    );

    setViewport(DESKTOP_WIDTH);

    await expectDrawerClosed();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("preserves feature and role restrictions", () => {
    renderDrawer(
      {
        currentRoles: ["viewer"],

        featureFlags: {
          ...FEATURE_FLAGS,

          cadWorkspace: false,
        },
      },
      {
        strict: true,
      },
    );

    expect(queryDrawerLink(/users/i)).not.toBeInTheDocument();

    expectUnavailable(/cad workspace/i);
  });
});

/* =========================================================
 * 46. Lifecycle management
 * ======================================================= */

describe("MobileDrawer — lifecycle management", () => {
  it("removes drawer content after unmounting", () => {
    const { unmount } = renderDrawer();

    unmount();

    expect(queryDrawerPaper()).not.toBeInTheDocument();
  });

  it("does not invoke close callbacks during unmounting", () => {
    const onClose = vi.fn();

    const { unmount } = renderDrawer({
      onClose,
    });

    unmount();

    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not invoke navigation callbacks during unmounting", () => {
    const onNavigate = vi.fn();

    const { unmount } = renderDrawer({
      onNavigate,
    });

    unmount();

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not invoke callbacks after unmounting and resizing", () => {
    const onClose = vi.fn();

    const { unmount } = renderDrawer({
      onClose,
    });

    unmount();

    setViewport(DESKTOP_WIDTH);

    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not invoke callbacks after unmounting and touch gestures", () => {
    const onOpen = vi.fn();

    const onClose = vi.fn();

    const { unmount } = renderDrawer({
      variant: "swipeable",

      onOpen,

      onClose,
    });

    unmount();

    dispatchTouchGesture(document.body, {
      startX: 1,

      endX: 280,
    });

    expect(onOpen).not.toHaveBeenCalled();

    expect(onClose).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 47. Final integration regression
 * ======================================================= */

describe("MobileDrawer — final integration regression", () => {
  it.each([
    {
      mode: "light",

      direction: "ltr",

      width: 390,

      variant: "standard",
    },
    {
      mode: "dark",

      direction: "ltr",

      width: 390,

      variant: "swipeable",
    },
    {
      mode: "light",

      direction: "rtl",

      width: 375,

      variant: "standard",
    },
    {
      mode: "dark",

      direction: "rtl",

      width: 414,

      variant: "swipeable",
    },
    {
      mode: "light",

      direction: "ltr",

      width: 768,

      variant: "standard",
    },
    {
      mode: "dark",

      direction: "rtl",

      width: 899,

      variant: "swipeable",
    },
  ])(
    "preserves navigation in $mode/$direction at $width px using $variant",
    async ({
      variant,

      ...options
    }) => {
      const onNavigate = vi.fn();

      const onClose = vi.fn();

      const { user } = renderDrawer(
        {
          variant,

          initialOpen: true,

          onNavigate,

          onClose,
        },
        {
          ...options,

          controlled: true,
        },
      );

      expect(getDrawerLink(/dashboard/i)).toHaveAccessibleName(/dashboard/i);

      await user.click(getDrawerLink(/projects/i));

      expect(onNavigate).toHaveBeenCalledTimes(1);

      expect(onNavigate.mock.calls[0][0]).toBe("/projects");

      expectCurrentPath("/projects");

      await expectDrawerClosed();

      expect(onClose).toHaveBeenCalledTimes(1);
    },
  );

  it("preserves Dashboard navigation without authentication", () => {
    renderDrawer({
      currentRoles: [],

      featureFlags: {
        authentication: false,

        cadWorkspace: false,

        projectManagement: false,
      },
    });

    expect(getDrawerLink(/dashboard/i)).toHaveAttribute("href", "/dashboard");
  });

  it("preserves route registration when feature and role enforcement are disabled", () => {
    renderDrawer({
      enforceRoles: false,

      enforceFeatureFlags: false,

      registeredPaths: DEFAULT_REGISTERED_PATHS,
    });

    expectUnavailable(/cad workspace/i);

    expectUnavailable(/manufacturing/i);
  });

  it("does not register unfinished production modules", () => {
    renderDrawer({
      navigationGroups: APP_NAVIGATION_GROUPS,

      registeredPaths: DEFAULT_REGISTERED_PATHS,
    });

    const links = within(getDrawerPaper()).getAllByRole("link");

    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/dashboard",
    ]);
  });
});

/* =========================================================
 * End of MobileDrawer.test.jsx
 * ======================================================= */

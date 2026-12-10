/**
 * JewelCAD Studio
 * File: web/src/components/layout/Footer.test.jsx
 *
 * Phase 2 — Footer Component Testing
 *
 * Testing stack:
 * - Vitest
 * - React Testing Library
 * - React Router
 * - Material UI
 *
 * Production source files remain unchanged.
 *
 * Verification:
 * The local Footer.jsx implementation was unavailable.
 * These tests follow the previously established Footer API.
 * Helper signatures and DOM contracts require local verification.
 */

import { StrictMode, useState } from "react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import "@testing-library/jest-dom/vitest";

import { MemoryRouter, useLocation } from "react-router-dom";

import { createTheme, ThemeProvider } from "@mui/material/styles";

import Footer, {
  FOOTER_VERSION,
  FOOTER_VARIANTS,
  FOOTER_STATUS,
  FOOTER_SERVICE_TYPES,
  FOOTER_DEFAULTS,
  FOOTER_TEST_IDS,
  StandardFooter,
  CompactFooter,
  WorkspaceFooter,
  normalizeFooterVariant,
  normalizeFooterStatus,
  normalizeFooterPath,
  isRegisteredFooterPath,
  resolveFooterLinks,
  resolveFooterApplicationInfo,
  getBrowserConnectivitySnapshot,
  normalizeFooterServiceStatus,
  getNextFooterStatusExpiration,
  createFooterStatuses,
  resolveFooterDimensions,
  isModifiedFooterNavigationEvent,
} from "./Footer.jsx";

import {
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
} from "../../config/navigationConfig.js";

/* =========================================================
 * 1. Test constants
 * ======================================================= */

const FIXED_NOW = new Date("2026-12-10T10:00:00.000Z").getTime();

const MAXIMUM_STATUS_AGE = 60_000;

const REGISTERED_PATHS = Object.freeze([
  "/dashboard",
  "/projects",
  "/workspace",
  "/settings",
  "/help",
]);

const APPLICATION_INFO = Object.freeze({
  applicationName: "JewelCAD Studio",

  version: "0.1.0",

  build: "20261210",

  environment: "development",

  copyrightOwner: "JewelCAD Studio",

  year: 2026,
});

const FOOTER_LINKS = Object.freeze([
  Object.freeze({
    id: "dashboard",

    label: "Dashboard",

    path: "/dashboard",
  }),

  Object.freeze({
    id: "projects",

    label: "Projects",

    path: "/projects",
  }),

  Object.freeze({
    id: "settings",

    label: "Settings",

    path: "/settings",
  }),

  Object.freeze({
    id: "help",

    label: "Help",

    path: "/help",
  }),
]);

const IDS = Object.freeze({
  ...FOOTER_TEST_IDS,

  location: "footer-test-location",

  locationKey: "footer-test-location-key",

  customContent: "footer-test-custom-content",

  themeToggle: "footer-test-theme-toggle",
});

/* =========================================================
 * 2. Service status fixtures
 * ======================================================= */

function createVerifiedStatus(status = "operational", overrides = {}) {
  return {
    status,

    verified: true,

    checkedAt: Date.now(),

    message: "Verified service response",

    ...overrides,
  };
}

function createUnverifiedStatus(status = "operational", overrides = {}) {
  return {
    status,

    verified: false,

    checkedAt: Date.now(),

    ...overrides,
  };
}

function createStaleStatus(status = "operational", overrides = {}) {
  return createVerifiedStatus(status, {
    checkedAt: Date.now() - MAXIMUM_STATUS_AGE - 1_000,

    ...overrides,
  });
}

function createStatusOptions(overrides = {}) {
  return {
    now: Date.now(),

    maximumStatusAgeMs: MAXIMUM_STATUS_AGE,

    ...overrides,
  };
}

/* =========================================================
 * 3. Browser environment fixtures
 * ======================================================= */

let browserOnline = true;

let viewportWidth = 1440;

let viewportHeight = 900;

let prefersReducedMotion = false;

const mediaSubscriptions = new Set();

function matchesMediaQuery(query) {
  const normalized = String(query).toLowerCase();

  if (normalized.includes("prefers-reduced-motion: reduce")) {
    return prefersReducedMotion;
  }

  if (normalized.includes("prefers-reduced-motion: no-preference")) {
    return !prefersReducedMotion;
  }

  const minimumWidths = [
    ...normalized.matchAll(/min-width:\s*(\d+(?:\.\d+)?)px/g),
  ];

  const maximumWidths = [
    ...normalized.matchAll(/max-width:\s*(\d+(?:\.\d+)?)px/g),
  ];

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

    onchange: null,

    get matches() {
      return matchesMediaQuery(query);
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
  };

  mediaSubscriptions.add(() => {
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

function setViewport(width, height = 900) {
  act(() => {
    viewportWidth = width;

    viewportHeight = height;

    window.innerWidth = width;

    window.innerHeight = height;

    for (const notify of mediaSubscriptions) {
      notify();
    }

    window.dispatchEvent(new Event("resize"));
  });
}

function setBrowserConnectivity(online) {
  act(() => {
    browserOnline = Boolean(online);

    window.dispatchEvent(new Event(browserOnline ? "online" : "offline"));
  });
}

function setReducedMotion(value) {
  act(() => {
    prefersReducedMotion = Boolean(value);

    for (const notify of mediaSubscriptions) {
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
 * 4. Test lifecycle
 * ======================================================= */

beforeEach(() => {
  browserOnline = true;

  viewportWidth = 1440;

  viewportHeight = 900;

  prefersReducedMotion = false;

  mediaSubscriptions.clear();

  vi.spyOn(window.navigator, "onLine", "get").mockImplementation(
    () => browserOnline,
  );

  vi.stubGlobal("innerWidth", viewportWidth);

  vi.stubGlobal("innerHeight", viewportHeight);

  vi.stubGlobal("matchMedia", vi.fn(createMediaQueryList));

  vi.stubGlobal("ResizeObserver", ResizeObserverFixture);

  window.localStorage.clear();
});

afterEach(() => {
  cleanup();

  if (vi.isFakeTimers()) {
    vi.clearAllTimers();

    vi.useRealTimers();
  }

  vi.restoreAllMocks();

  vi.unstubAllGlobals();

  mediaSubscriptions.clear();

  window.localStorage.clear();
});

/* =========================================================
 * 5. Router location probe
 * ======================================================= */

function LocationProbe() {
  const location = useLocation();

  return (
    <>
      <output data-testid={IDS.location}>
        {location.pathname}
        {location.search}
        {location.hash}
      </output>

      <output data-testid={IDS.locationKey}>{location.key}</output>
    </>
  );
}

/* =========================================================
 * 6. Theme fixtures
 * ======================================================= */

function createFooterTheme(mode = "light", direction = "ltr") {
  return createTheme({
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
}

function ThemeSwitchingFooter(props) {
  const [mode, setMode] = useState("light");

  return (
    <ThemeProvider theme={createFooterTheme(mode)}>
      <button
        type="button"
        data-testid={IDS.themeToggle}
        onClick={() => {
          setMode((previousMode) =>
            previousMode === "light" ? "dark" : "light",
          );
        }}
      >
        Toggle theme
      </button>

      <Footer {...props} />
    </ThemeProvider>
  );
}

/* =========================================================
 * 7. Rendering utilities
 * ======================================================= */

function createFooterProps(overrides = {}) {
  return {
    ...APPLICATION_INFO,

    variant: "standard",

    registeredPaths: REGISTERED_PATHS,

    links: FOOTER_LINKS,

    backendStatus: createVerifiedStatus(),

    cadStatus: createVerifiedStatus(),

    systemStatus: createVerifiedStatus(),

    maximumStatusAgeMs: MAXIMUM_STATUS_AGE,

    showBrand: true,

    showVersion: true,

    showBuild: true,

    showCopyright: true,

    showConnectivity: true,

    showBackendStatus: true,

    showCadStatus: true,

    showSystemStatus: true,

    showStatusLabels: true,

    showLinks: true,

    showDivider: true,

    showEnvironment: true,

    sticky: false,

    reducedMotion: true,

    ...overrides,
  };
}

function renderFooter(overrides = {}, options = {}) {
  const {
    initialPath = "/dashboard",

    mode = "light",

    direction = "ltr",

    width = 1440,

    height = 900,

    strict = false,

    withRouter = true,

    Component = Footer,
  } = options;

  viewportWidth = width;

  viewportHeight = height;

  window.innerWidth = width;

  window.innerHeight = height;

  const theme = createFooterTheme(mode, direction);

  let currentProps = createFooterProps(overrides);

  function createTree(props) {
    const content = (
      <ThemeProvider theme={theme}>
        <div dir={direction}>
          <Component {...props} />

          {withRouter && <LocationProbe />}
        </div>
      </ThemeProvider>
    );

    const tree = withRouter ? (
      <MemoryRouter initialEntries={[initialPath]}>{content}</MemoryRouter>
    ) : (
      content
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

    theme,

    user,

    rerenderFooter(nextProps = {}) {
      currentProps = {
        ...currentProps,

        ...nextProps,
      };

      result.rerender(createTree(currentProps));
    },
  };
}

function getFooter() {
  return screen.getByTestId(IDS.root);
}

function getFooterLink(name) {
  return within(getFooter()).getByRole("link", {
    name,
  });
}

function queryFooterLink(name) {
  return within(getFooter()).queryByRole("link", {
    name,
  });
}

function getConnectivityStatus() {
  return screen.getByTestId(IDS.connectivity);
}

function getBackendStatus() {
  return screen.getByTestId(IDS.backend);
}

function getCadStatus() {
  return screen.getByTestId(IDS.cadEngine);
}

function getSystemStatus() {
  return screen.getByTestId(IDS.system);
}

function expectStatus(element, status) {
  expect(element).toBeInTheDocument();

  const declaredStatus = element.getAttribute("data-status");

  if (declaredStatus !== null) {
    expect(declaredStatus).toBe(status);

    return;
  }

  const accessibleText = [
    element.textContent,

    element.getAttribute("aria-label"),

    element.getAttribute("title"),
  ]
    .filter(Boolean)
    .join(" ");

  const escapedStatus = status.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  expect(accessibleText).toMatch(new RegExp(`\\b${escapedStatus}\\b`, "i"));
}

function expectCurrentPath(path) {
  expect(screen.getByTestId(IDS.location).textContent).toBe(path);
}

function getCurrentLocationKey() {
  return screen.getByTestId(IDS.locationKey).textContent;
}

function startFakeClock() {
  vi.useFakeTimers();

  vi.setSystemTime(FIXED_NOW);
}

function advanceClock(milliseconds) {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

/* =========================================================
 * 8. Public API compatibility
 * ======================================================= */

describe("Footer — public API", () => {
  it("exports the Footer component", () => {
    expect(Footer).toBeDefined();
  });

  it("exports a semantic version", () => {
    expect(FOOTER_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("exports supported variants", () => {
    expect(Object.values(FOOTER_VARIANTS)).toEqual(
      expect.arrayContaining(["standard", "compact", "workspace"]),
    );
  });

  it("exports supported service statuses", () => {
    expect(Object.values(FOOTER_STATUS)).toEqual(
      expect.arrayContaining([
        "online",
        "offline",
        "operational",
        "degraded",
        "error",
        "checking",
        "unknown",
        "disabled",
      ]),
    );
  });

  it("exports supported service types", () => {
    expect(Object.values(FOOTER_SERVICE_TYPES)).toEqual(
      expect.arrayContaining([
        "connectivity",
        "backend",
        "cad-engine",
        "system",
      ]),
    );
  });

  it("exports configuration and status helpers", () => {
    const helpers = [
      normalizeFooterVariant,

      normalizeFooterStatus,

      normalizeFooterPath,

      isRegisteredFooterPath,

      resolveFooterLinks,

      resolveFooterApplicationInfo,

      getBrowserConnectivitySnapshot,

      normalizeFooterServiceStatus,

      getNextFooterStatusExpiration,

      createFooterStatuses,

      resolveFooterDimensions,

      isModifiedFooterNavigationEvent,
    ];

    for (const helper of helpers) {
      expect(helper).toBeTypeOf("function");
    }
  });

  it("provides a positive maximum status age", () => {
    expect(FOOTER_DEFAULTS.maximumStatusAgeMs).toBeGreaterThan(0);
  });
});

/* =========================================================
 * 9. Variant normalization
 * ======================================================= */

describe("Footer — variant normalization", () => {
  it.each(["standard", "compact", "workspace"])(
    "preserves the %s variant",
    (variant) => {
      expect(normalizeFooterVariant(variant)).toBe(variant);
    },
  );

  it.each([undefined, null, "", "unsupported", 123, {}, []])(
    "normalizes invalid variant %s",
    (variant) => {
      expect(normalizeFooterVariant(variant)).toBe("standard");
    },
  );
});

/* =========================================================
 * 10. Rendering and structure
 * ======================================================= */

describe("Footer — rendering", () => {
  it("renders the footer root", () => {
    renderFooter();

    expect(getFooter()).toBeInTheDocument();
  });

  it("renders a content information landmark", () => {
    renderFooter();

    expect(screen.getByRole("contentinfo")).toBe(getFooter());
  });

  it("renders the brand section", () => {
    renderFooter();

    expect(screen.getByTestId(IDS.brand)).toBeInTheDocument();
  });

  it("renders the status section", () => {
    renderFooter();

    expect(screen.getByTestId(IDS.statuses)).toBeInTheDocument();
  });

  it("renders the footer links section", () => {
    renderFooter();

    expect(screen.getByTestId(IDS.links)).toBeInTheDocument();
  });

  it("renders custom additional content", () => {
    renderFooter({
      additionalContent: (
        <span data-testid={IDS.customContent}>
          Custom workspace information
        </span>
      ),
    });

    expect(screen.getByTestId(IDS.customContent)).toHaveTextContent(
      "Custom workspace information",
    );
  });

  it("renders custom children", () => {
    renderFooter({
      children: <span>CAD workspace ready</span>,
    });

    expect(
      within(getFooter()).getByText("CAD workspace ready"),
    ).toBeInTheDocument();
  });

  it("renders without optional service data", () => {
    renderFooter({
      backendStatus: undefined,

      cadStatus: undefined,

      systemStatus: undefined,
    });

    expect(getFooter()).toBeInTheDocument();

    expectStatus(getBackendStatus(), "unknown");

    expectStatus(getCadStatus(), "unknown");
  });
});

/* =========================================================
 * 11. Component variants
 * ======================================================= */

describe("Footer — component variants", () => {
  it.each(["standard", "compact", "workspace"])(
    "renders the %s variant",
    (variant) => {
      renderFooter({
        variant,
      });

      expect(getFooter()).toBeInTheDocument();
    },
  );

  it.each([StandardFooter, CompactFooter, WorkspaceFooter])(
    "renders a variant-specific component",
    (Component) => {
      renderFooter(
        {
          variant: undefined,
        },
        {
          Component,
        },
      );

      expect(getFooter()).toBeInTheDocument();
    },
  );

  it("renders the standard footer with full metadata", () => {
    renderFooter(
      {},
      {
        Component: StandardFooter,
      },
    );

    expect(screen.getByTestId(IDS.version)).toBeInTheDocument();

    expect(screen.getByTestId(IDS.copyright)).toBeInTheDocument();
  });

  it("hides compact copyright and build information by default", () => {
    renderFooter(
      {
        variant: undefined,

        showCopyright: undefined,

        showBuild: undefined,
      },
      {
        Component: CompactFooter,
      },
    );

    expect(screen.queryByTestId(IDS.copyright)).not.toBeInTheDocument();

    expect(screen.queryByTestId(IDS.build)).not.toBeInTheDocument();
  });

  it("hides nonessential workspace information by default", () => {
    renderFooter(
      {
        variant: undefined,

        showBrand: undefined,

        showCopyright: undefined,

        showBuild: undefined,

        showLinks: undefined,
      },
      {
        Component: WorkspaceFooter,
      },
    );

    expect(screen.queryByTestId(IDS.copyright)).not.toBeInTheDocument();

    expect(screen.queryByTestId(IDS.build)).not.toBeInTheDocument();

    expect(within(getFooter()).queryAllByRole("link")).toHaveLength(0);
  });

  it("preserves CAD status in workspace mode", () => {
    renderFooter(
      {
        variant: undefined,
      },
      {
        Component: WorkspaceFooter,
      },
    );

    expectStatus(getCadStatus(), "operational");
  });
});

/* =========================================================
 * 12. Application metadata
 * ======================================================= */

describe("Footer — application metadata", () => {
  it("renders the application name", () => {
    renderFooter();

    expect(screen.getByTestId(IDS.brand)).toHaveTextContent("JewelCAD Studio");
  });

  it("renders a custom application name", () => {
    renderFooter({
      applicationName: "JewelCAD Enterprise",
    });

    expect(screen.getByTestId(IDS.brand)).toHaveTextContent(
      "JewelCAD Enterprise",
    );
  });

  it("renders the configured application version", () => {
    renderFooter({
      version: "2.5.1",
    });

    expect(screen.getByTestId(IDS.version)).toHaveTextContent("2.5.1");
  });

  it("renders the configured build number", () => {
    renderFooter({
      build: "20261210.001",
    });

    expect(screen.getByTestId(IDS.build)).toHaveTextContent("20261210.001");
  });

  it.each(["development", "production", "staging", "test"])(
    "renders the %s environment",
    (environment) => {
      renderFooter({
        environment,
      });

      expect(screen.getByTestId(IDS.environment)).toHaveTextContent(
        new RegExp(environment, "i"),
      );
    },
  );

  it("renders copyright ownership and year", () => {
    renderFooter({
      copyrightOwner: "JewelCAD Technologies",

      year: 2026,
    });

    const copyright = screen.getByTestId(IDS.copyright);

    expect(copyright).toHaveTextContent("JewelCAD Technologies");

    expect(copyright).toHaveTextContent("2026");
  });

  it("updates metadata after property changes", () => {
    const { rerenderFooter } = renderFooter();

    rerenderFooter({
      version: "3.0.0",

      build: "20261211",

      environment: "production",
    });

    expect(screen.getByTestId(IDS.version)).toHaveTextContent("3.0.0");

    expect(screen.getByTestId(IDS.build)).toHaveTextContent("20261211");

    expect(screen.getByTestId(IDS.environment)).toHaveTextContent(
      /production/i,
    );
  });

  it("resolves application information from explicit overrides", () => {
    const result = resolveFooterApplicationInfo({
      ...APPLICATION_INFO,

      version: "4.0.0",
    });

    expect(result).toMatchObject({
      version: "4.0.0",

      build: APPLICATION_INFO.build,

      environment: APPLICATION_INFO.environment,
    });
  });

  it("resolves application information without overrides", () => {
    const result = resolveFooterApplicationInfo();

    expect(result).toEqual(expect.any(Object));

    expect(result.version).toBeDefined();
  });
});

/* =========================================================
 * 13. Metadata visibility
 * ======================================================= */

describe("Footer — metadata visibility", () => {
  it("hides the brand when disabled", () => {
    renderFooter({
      showBrand: false,
    });

    expect(screen.queryByText(APPLICATION_INFO.applicationName)).not.toBeInTheDocument();

    expect(screen.queryByTestId("DiamondOutlinedIcon")).not.toBeInTheDocument();
  });

  it("hides version information when disabled", () => {
    renderFooter({
      showVersion: false,
    });

    expect(screen.queryByTestId(IDS.version)).not.toBeInTheDocument();
  });

  it("hides build information when disabled", () => {
    renderFooter({
      showBuild: false,
    });

    expect(screen.queryByTestId(IDS.build)).not.toBeInTheDocument();
  });

  it("hides environment information when disabled", () => {
    renderFooter({
      showEnvironment: false,
    });

    expect(screen.queryByTestId(IDS.environment)).not.toBeInTheDocument();
  });

  it("hides copyright information when disabled", () => {
    renderFooter({
      showCopyright: false,
    });

    expect(screen.queryByTestId(IDS.copyright)).not.toBeInTheDocument();
  });

  it("updates metadata visibility after rerendering", () => {
    const { rerenderFooter } = renderFooter({
      showVersion: false,
    });

    expect(screen.queryByTestId(IDS.version)).not.toBeInTheDocument();

    rerenderFooter({
      showVersion: true,
    });

    expect(screen.getByTestId(IDS.version)).toBeInTheDocument();
  });
});

/* =========================================================
 * 14. Status normalization
 * ======================================================= */

describe("Footer — status normalization", () => {
  it.each([
    "online",
    "offline",
    "operational",
    "degraded",
    "error",
    "checking",
    "unknown",
    "disabled",
  ])("preserves the supported %s status", (status) => {
    expect(normalizeFooterStatus(status)).toBe(status);
  });

  it.each([undefined, null, "", "invalid", 123, true, {}, []])(
    "normalizes invalid status %s to unknown",
    (status) => {
      expect(normalizeFooterStatus(status)).toBe("unknown");
    },
  );
});

/* =========================================================
 * 15. Browser connectivity
 * ======================================================= */

describe("Footer — browser connectivity", () => {
  it("renders online connectivity", () => {
    browserOnline = true;

    renderFooter();

    expectStatus(getConnectivityStatus(), "online");
  });

  it("renders offline connectivity", () => {
    browserOnline = false;

    renderFooter();

    expectStatus(getConnectivityStatus(), "offline");
  });

  it("updates after an offline event", () => {
    renderFooter();

    setBrowserConnectivity(false);

    expectStatus(getConnectivityStatus(), "offline");
  });

  it("updates after an online event", () => {
    browserOnline = false;

    renderFooter();

    setBrowserConnectivity(true);

    expectStatus(getConnectivityStatus(), "online");
  });

  it("handles repeated connectivity changes", () => {
    renderFooter();

    for (const online of [false, true, false, true]) {
      setBrowserConnectivity(online);

      expectStatus(
        getConnectivityStatus(),

        online ? "online" : "offline",
      );
    }
  });

  it("hides connectivity when disabled", () => {
    renderFooter({
      showConnectivity: false,
    });

    expect(screen.queryByTestId(IDS.connectivity)).not.toBeInTheDocument();
  });

  it("does not infer backend availability from browser connectivity", () => {
    browserOnline = true;

    renderFooter({
      backendStatus: undefined,
    });

    expectStatus(getConnectivityStatus(), "online");

    expectStatus(getBackendStatus(), "unknown");
  });

  it("does not infer CAD engine availability from browser connectivity", () => {
    browserOnline = true;

    renderFooter({
      cadStatus: undefined,
    });

    expectStatus(getCadStatus(), "unknown");
  });

  it("does not promote unknown services after reconnecting", () => {
    browserOnline = false;

    renderFooter({
      backendStatus: undefined,

      cadStatus: undefined,
    });

    setBrowserConnectivity(true);

    expectStatus(getBackendStatus(), "unknown");

    expectStatus(getCadStatus(), "unknown");
  });

  it("updates the browser connectivity snapshot", () => {
    browserOnline = true;

    const onlineSnapshot = getBrowserConnectivitySnapshot();

    browserOnline = false;

    const offlineSnapshot = getBrowserConnectivitySnapshot();

    expect(onlineSnapshot).not.toEqual(offlineSnapshot);
  });
});

/* =========================================================
 * 16. Backend service status
 * ======================================================= */

describe("Footer — backend status", () => {
  it.each(["operational", "online", "offline", "degraded", "error"])(
    "renders verified backend status %s",
    (status) => {
      renderFooter({
        backendStatus: createVerifiedStatus(status),
      });

      expectStatus(getBackendStatus(), status);
    },
  );

  it("renders unknown when backend status is absent", () => {
    renderFooter({
      backendStatus: undefined,
    });

    expectStatus(getBackendStatus(), "unknown");
  });

  it("renders checking status", () => {
    renderFooter({
      backendStatus: {
        status: "checking",
      },
    });

    expectStatus(getBackendStatus(), "checking");
  });

  it("renders disabled status", () => {
    renderFooter({
      backendStatus: {
        status: "disabled",
      },
    });

    expectStatus(getBackendStatus(), "disabled");
  });

  it("updates backend status after new service data", () => {
    const { rerenderFooter } = renderFooter({
      backendStatus: createVerifiedStatus("operational"),
    });

    rerenderFooter({
      backendStatus: createVerifiedStatus("degraded"),
    });

    expectStatus(getBackendStatus(), "degraded");
  });

  it("hides backend status when disabled", () => {
    renderFooter({
      showBackendStatus: false,
    });

    expect(screen.queryByTestId(IDS.backend)).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 17. CAD engine status
 * ======================================================= */

describe("Footer — CAD engine status", () => {
  it.each(["operational", "online", "offline", "degraded", "error"])(
    "renders verified CAD engine status %s",
    (status) => {
      renderFooter({
        cadStatus: createVerifiedStatus(status),
      });

      expectStatus(getCadStatus(), status);
    },
  );

  it("renders unknown without verified CAD engine data", () => {
    renderFooter({
      cadStatus: undefined,
    });

    expectStatus(getCadStatus(), "unknown");
  });

  it("renders CAD engine initialization status", () => {
    renderFooter({
      cadStatus: {
        status: "checking",
      },
    });

    expectStatus(getCadStatus(), "checking");
  });

  it("renders a disabled CAD engine", () => {
    renderFooter({
      cadStatus: {
        status: "disabled",
      },
    });

    expectStatus(getCadStatus(), "disabled");
  });

  it("does not infer CAD availability from backend availability", () => {
    renderFooter({
      backendStatus: createVerifiedStatus("operational"),

      cadStatus: undefined,
    });

    expectStatus(getBackendStatus(), "operational");

    expectStatus(getCadStatus(), "unknown");
  });

  it("updates CAD engine status independently", () => {
    const { rerenderFooter } = renderFooter();

    rerenderFooter({
      cadStatus: createVerifiedStatus("error"),
    });

    expectStatus(getCadStatus(), "error");

    expectStatus(getBackendStatus(), "operational");
  });

  it("hides CAD engine status when disabled", () => {
    renderFooter({
      showCadStatus: false,
    });

    expect(screen.queryByTestId(IDS.cadEngine)).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 18. System status
 * ======================================================= */

describe("Footer — system status", () => {
  it("renders verified system status", () => {
    renderFooter({
      showSystemStatus: true,

      systemStatus: createVerifiedStatus("operational"),
    });

    expectStatus(getSystemStatus(), "operational");
  });

  it("renders unknown without system verification", () => {
    renderFooter({
      showSystemStatus: true,

      systemStatus: undefined,
    });

    expectStatus(getSystemStatus(), "unknown");
  });

  it("renders degraded system status", () => {
    renderFooter({
      systemStatus: createVerifiedStatus("degraded"),
    });

    expectStatus(getSystemStatus(), "degraded");
  });

  it("hides system status when disabled", () => {
    renderFooter({
      showSystemStatus: false,
    });

    expect(screen.queryByTestId(IDS.system)).not.toBeInTheDocument();
  });

  it("updates system status independently", () => {
    const { rerenderFooter } = renderFooter();

    rerenderFooter({
      systemStatus: createVerifiedStatus("error"),
    });

    expectStatus(getSystemStatus(), "error");

    expectStatus(getBackendStatus(), "operational");

    expectStatus(getCadStatus(), "operational");
  });
});

/* =========================================================
 * 19. Verified service status
 * ======================================================= */

describe("Footer — verified service status", () => {
  it.each(["operational", "online", "offline", "degraded", "error"])(
    "accepts fresh verified status %s",
    (status) => {
      const result = normalizeFooterServiceStatus(
        createVerifiedStatus(status),

        createStatusOptions(),
      );

      expect(result).toMatchObject({
        status,

        verified: true,

        stale: false,
      });
    },
  );

  it("preserves the verification timestamp", () => {
    const checkedAt = Date.now() - 1_000;

    const result = normalizeFooterServiceStatus(
      createVerifiedStatus("operational", {
        checkedAt,
      }),

      createStatusOptions(),
    );

    expect(result.checkedAt).toBe(checkedAt);
  });

  it("calculates the status expiration timestamp", () => {
    const checkedAt = Date.now() - 5_000;

    const result = normalizeFooterServiceStatus(
      createVerifiedStatus("operational", {
        checkedAt,
      }),

      createStatusOptions(),
    );

    expect(result.expiresAt).toBe(checkedAt + MAXIMUM_STATUS_AGE);
  });

  it("preserves the requested service status", () => {
    const result = normalizeFooterServiceStatus(
      createVerifiedStatus("degraded"),

      createStatusOptions(),
    );

    expect(result.requestedStatus).toBe("degraded");
  });

  it("does not mutate verified status input", () => {
    const status = Object.freeze(createVerifiedStatus());

    const original = {
      ...status,
    };

    normalizeFooterServiceStatus(
      status,

      createStatusOptions(),
    );

    expect(status).toEqual(original);
  });
});

/* =========================================================
 * 20. Unverified service status
 * ======================================================= */

describe("Footer — unverified service status", () => {
  it.each(["operational", "online", "offline", "degraded", "error"])(
    "does not accept unverified status %s",
    (status) => {
      const result = normalizeFooterServiceStatus(
        createUnverifiedStatus(status),

        createStatusOptions(),
      );

      expect(result).toMatchObject({
        status: "unknown",

        verified: false,
      });
    },
  );

  it("does not accept a plain operational status string", () => {
    const result = normalizeFooterServiceStatus(
      "operational",

      createStatusOptions(),
    );

    expect(result.status).toBe("unknown");
  });

  it("requires explicit verification", () => {
    const result = normalizeFooterServiceStatus(
      {
        status: "operational",

        checkedAt: Date.now(),
      },

      createStatusOptions(),
    );

    expect(result.status).toBe("unknown");
  });

  it.each(["true", 1, {}, []])(
    "rejects nonboolean verification value %s",
    (verified) => {
      const result = normalizeFooterServiceStatus(
        {
          status: "operational",

          verified,

          checkedAt: Date.now(),
        },

        createStatusOptions(),
      );

      expect(result.status).toBe("unknown");
    },
  );

  it("renders unverified backend status as unknown", () => {
    renderFooter({
      backendStatus: createUnverifiedStatus(),
    });

    expectStatus(getBackendStatus(), "unknown");
  });

  it("renders unverified CAD status as unknown", () => {
    renderFooter({
      cadStatus: createUnverifiedStatus(),
    });

    expectStatus(getCadStatus(), "unknown");
  });

  it("renders unverified system status as unknown", () => {
    renderFooter({
      systemStatus: createUnverifiedStatus(),
    });

    expectStatus(getSystemStatus(), "unknown");
  });

  it("accepts newly verified service information", () => {
    const { rerenderFooter } = renderFooter({
      backendStatus: createUnverifiedStatus(),
    });

    expectStatus(getBackendStatus(), "unknown");

    rerenderFooter({
      backendStatus: createVerifiedStatus(),
    });

    expectStatus(getBackendStatus(), "operational");
  });
});

/* =========================================================
 * 21. Timestamp validation
 * ======================================================= */

describe("Footer — timestamp validation", () => {
  it("rejects missing verification timestamps", () => {
    const result = normalizeFooterServiceStatus(
      {
        status: "operational",

        verified: true,
      },

      createStatusOptions(),
    );

    expect(result.status).toBe("unknown");
  });

  it.each([
    null,
    "",
    "invalid-date",
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    -1,
    {},
    [],
  ])("rejects invalid timestamp %s", (checkedAt) => {
    const result = normalizeFooterServiceStatus(
      createVerifiedStatus("operational", {
        checkedAt,
      }),

      createStatusOptions(),
    );

    expect(result.status).toBe("unknown");
  });

  it("rejects future verification timestamps", () => {
    const result = normalizeFooterServiceStatus(
      createVerifiedStatus("operational", {
        checkedAt: Date.now() + 60_000,
      }),

      createStatusOptions(),
    );

    expect(result.status).toBe("unknown");
  });

  it("accepts a timestamp equal to the current time", () => {
    const now = Date.now();

    const result = normalizeFooterServiceStatus(
      createVerifiedStatus("operational", {
        checkedAt: now,
      }),

      createStatusOptions({
        now,
      }),
    );

    expect(result.status).toBe("operational");
  });

  it("accepts a fresh timestamp immediately before expiration", () => {
    const now = Date.now();

    const result = normalizeFooterServiceStatus(
      createVerifiedStatus("operational", {
        checkedAt: now - MAXIMUM_STATUS_AGE + 1,
      }),

      createStatusOptions({
        now,
      }),
    );

    expect(result.status).toBe("operational");
  });
});

/* =========================================================
 * 22. Stale and expired service statuses
 * ======================================================= */

describe("Footer — stale and expired statuses", () => {
  it.each(["operational", "online", "offline", "degraded", "error"])(
    "downgrades stale %s status to unknown",
    (status) => {
      const result = normalizeFooterServiceStatus(
        createStaleStatus(status),

        createStatusOptions(),
      );

      expect(result).toMatchObject({
        status: "unknown",

        stale: true,
      });
    },
  );

  it("expires status exactly at the maximum age boundary", () => {
    const now = Date.now();

    const result = normalizeFooterServiceStatus(
      createVerifiedStatus("operational", {
        checkedAt: now - MAXIMUM_STATUS_AGE,
      }),

      createStatusOptions({
        now,
      }),
    );

    expect(result).toMatchObject({
      status: "unknown",

      stale: true,
    });
  });

  it("preserves the originally requested stale status", () => {
    const result = normalizeFooterServiceStatus(
      createStaleStatus("operational"),

      createStatusOptions(),
    );

    expect(result.requestedStatus).toBe("operational");

    expect(result.status).toBe("unknown");
  });

  it("renders stale backend status as unknown", () => {
    renderFooter({
      backendStatus: createStaleStatus(),
    });

    expectStatus(getBackendStatus(), "unknown");
  });

  it("renders stale CAD status as unknown", () => {
    renderFooter({
      cadStatus: createStaleStatus(),
    });

    expectStatus(getCadStatus(), "unknown");
  });

  it("renders stale system status as unknown", () => {
    renderFooter({
      systemStatus: createStaleStatus(),
    });

    expectStatus(getSystemStatus(), "unknown");
  });

  it("accepts a fresh replacement for stale data", () => {
    const { rerenderFooter } = renderFooter({
      backendStatus: createStaleStatus(),
    });

    expectStatus(getBackendStatus(), "unknown");

    rerenderFooter({
      backendStatus: createVerifiedStatus(),
    });

    expectStatus(getBackendStatus(), "operational");
  });

  it("honors a shorter maximum status age", () => {
    renderFooter({
      maximumStatusAgeMs: 5_000,

      backendStatus: createVerifiedStatus("operational", {
        checkedAt: Date.now() - 10_000,
      }),
    });

    expectStatus(getBackendStatus(), "unknown");
  });
});

/* =========================================================
 * 23. Informational service statuses
 * ======================================================= */

describe("Footer — informational statuses", () => {
  it.each(["checking", "unknown", "disabled"])(
    "preserves informational status %s without claiming verification",
    (status) => {
      const result = normalizeFooterServiceStatus(
        {
          status,
        },

        createStatusOptions(),
      );

      expect(result.status).toBe(status);

      expect(result.verified).toBe(false);
    },
  );

  it("does not convert checking into operational automatically", () => {
    startFakeClock();

    renderFooter({
      backendStatus: {
        status: "checking",
      },
    });

    advanceClock(MAXIMUM_STATUS_AGE * 2);

    expectStatus(getBackendStatus(), "checking");
  });

  it("does not convert disabled CAD status into operational", () => {
    startFakeClock();

    renderFooter({
      cadStatus: {
        status: "disabled",
      },
    });

    advanceClock(MAXIMUM_STATUS_AGE * 2);

    expectStatus(getCadStatus(), "disabled");
  });
});

/* =========================================================
 * 24. Status expiration scheduling
 * ======================================================= */

describe("Footer — expiration scheduling", () => {
  it("finds the earliest pending service expiration", () => {
    const now = FIXED_NOW;

    const statuses = [
      {
        status: "operational",

        verified: true,

        stale: false,

        expiresAt: now + 30_000,
      },

      {
        status: "operational",

        verified: true,

        stale: false,

        expiresAt: now + 10_000,
      },
    ];

    const expiration = getNextFooterStatusExpiration(statuses, now);

    expect(expiration).toBe(now + 10_000);
  });

  it("ignores already expired status entries", () => {
    const now = FIXED_NOW;

    const statuses = [
      {
        status: "unknown",

        verified: false,

        stale: true,

        expiresAt: now - 1_000,
      },

      {
        status: "operational",

        verified: true,

        stale: false,

        expiresAt: now + 15_000,
      },
    ];

    expect(getNextFooterStatusExpiration(statuses, now)).toBe(now + 15_000);
  });
});

/* =========================================================
 * 25. Automatic status refresh timers
 * ======================================================= */

describe("Footer — status refresh timers", () => {
  it("keeps verified status fresh before expiration", () => {
    startFakeClock();

    renderFooter();

    advanceClock(MAXIMUM_STATUS_AGE - 1);

    expectStatus(getBackendStatus(), "operational");
  });

  it("automatically expires backend status at its deadline", () => {
    startFakeClock();

    renderFooter();

    expectStatus(getBackendStatus(), "operational");

    advanceClock(MAXIMUM_STATUS_AGE);

    expectStatus(getBackendStatus(), "unknown");
  });

  it("automatically expires CAD engine status", () => {
    startFakeClock();

    renderFooter();

    advanceClock(MAXIMUM_STATUS_AGE);

    expectStatus(getCadStatus(), "unknown");
  });

  it("automatically expires system status", () => {
    startFakeClock();

    renderFooter();

    advanceClock(MAXIMUM_STATUS_AGE);

    expectStatus(getSystemStatus(), "unknown");
  });

  it("expires services independently", () => {
    startFakeClock();

    renderFooter({
      backendStatus: createVerifiedStatus("operational", {
        checkedAt: FIXED_NOW - 30_000,
      }),

      cadStatus: createVerifiedStatus("operational", {
        checkedAt: FIXED_NOW,
      }),
    });

    advanceClock(30_000);

    expectStatus(getBackendStatus(), "unknown");

    expectStatus(getCadStatus(), "operational");

    advanceClock(30_000);

    expectStatus(getCadStatus(), "unknown");
  });

  it("reschedules expiration after receiving fresh service data", () => {
    startFakeClock();

    const { rerenderFooter } = renderFooter();

    advanceClock(30_000);

    rerenderFooter({
      backendStatus: createVerifiedStatus(),
    });

    advanceClock(30_000);

    expectStatus(getBackendStatus(), "operational");

    advanceClock(30_000);

    expectStatus(getBackendStatus(), "unknown");
  });

  it("does not promote an expired status without fresh verification", () => {
    startFakeClock();

    renderFooter();

    advanceClock(MAXIMUM_STATUS_AGE * 3);

    expectStatus(getBackendStatus(), "unknown");

    expectStatus(getCadStatus(), "unknown");
  });

  it("recalculates expiration after changing the maximum age", () => {
    startFakeClock();

    const { rerenderFooter } = renderFooter();

    advanceClock(10_000);

    rerenderFooter({
      maximumStatusAgeMs: 5_000,
    });

    expectStatus(getBackendStatus(), "unknown");
  });

  it("does not perform network polling to manufacture fresh statuses", () => {
    startFakeClock();

    const fetchMock = vi.fn();

    vi.stubGlobal("fetch", fetchMock);

    renderFooter();

    advanceClock(MAXIMUM_STATUS_AGE * 2);

    expect(fetchMock).not.toHaveBeenCalled();

    expectStatus(getBackendStatus(), "unknown");
  });
});

/* =========================================================
 * 26. Background tab and clock recovery
 * ======================================================= */

describe("Footer — status clock recovery", () => {
  it.each(["focus", "pageshow"])(
    "rechecks expired statuses after a %s event",
    (eventName) => {
      startFakeClock();

      renderFooter();

      vi.setSystemTime(FIXED_NOW + MAXIMUM_STATUS_AGE + 5_000);

      act(() => {
        window.dispatchEvent(new Event(eventName));
      });

      expectStatus(getBackendStatus(), "unknown");
    },
  );

  it("rechecks expired statuses when the document becomes visible", () => {
    startFakeClock();

    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");

    renderFooter();

    vi.setSystemTime(FIXED_NOW + MAXIMUM_STATUS_AGE + 5_000);

    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expectStatus(getBackendStatus(), "unknown");
  });

  it("does not treat browser reconnecting as service reverification", () => {
    startFakeClock();

    renderFooter();

    advanceClock(MAXIMUM_STATUS_AGE);

    setBrowserConnectivity(false);

    setBrowserConnectivity(true);

    expectStatus(getConnectivityStatus(), "online");

    expectStatus(getBackendStatus(), "unknown");

    expectStatus(getCadStatus(), "unknown");
  });
});

/* =========================================================
 * 27. Status visibility
 * ======================================================= */

describe("Footer — status visibility", () => {
  it("supports hiding all service indicators", () => {
    renderFooter({
      showConnectivity: false,

      showBackendStatus: false,

      showCadStatus: false,

      showSystemStatus: false,
    });

    for (const id of [
      IDS.connectivity,

      IDS.backend,

      IDS.cadEngine,

      IDS.system,
    ]) {
      expect(screen.queryByTestId(id)).not.toBeInTheDocument();
    }
  });

  it("supports status indicators without visible text labels", () => {
    renderFooter({
      showStatusLabels: false,
    });

    expect(getBackendStatus()).toBeInTheDocument();

    expect(getCadStatus()).toBeInTheDocument();
  });

  it("preserves accessible status information when labels are hidden", () => {
    renderFooter({
      showStatusLabels: false,
    });

    expect(getBackendStatus()).toHaveAccessibleName();

    expect(getCadStatus()).toHaveAccessibleName();
  });

  it("updates status visibility after rerendering", () => {
    const { rerenderFooter } = renderFooter({
      showSystemStatus: false,
    });

    expect(screen.queryByTestId(IDS.system)).not.toBeInTheDocument();

    rerenderFooter({
      showSystemStatus: true,
    });

    expect(getSystemStatus()).toBeInTheDocument();
  });
});

/* =========================================================
 * 28. Centralized navigation configuration
 * ======================================================= */

describe("Footer — centralized navigation", () => {
  it("uses centralized route normalization", () => {
    const paths = [
      "/dashboard",

      " /dashboard ",

      "/dashboard/",

      "/workspace/rings",

      "//example.com",

      ["java", "script:alert(1)"].join(""),
    ];

    for (const path of paths) {
      expect(normalizeFooterPath(path)).toBe(normalizeNavigationPath(path));
    }
  });

  it("renders registered footer links", () => {
    renderFooter();

    for (const link of FOOTER_LINKS) {
      expect(getFooterLink(link.label)).toHaveAttribute("href", link.path);
    }
  });

  it("supports the default registered route catalog", () => {
    renderFooter({
      registeredPaths: DEFAULT_REGISTERED_PATHS,
    });

    const links = within(getFooter()).getAllByRole("link");

    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/dashboard",
    ]);
  });

  it("does not create links for unfinished modules", () => {
    renderFooter({
      registeredPaths: ["/dashboard"],

      links: [
        ...FOOTER_LINKS,

        {
          id: "manufacturing",

          label: "Manufacturing",

          path: "/manufacturing",
        },
      ],
    });

    expect(queryFooterLink(/manufacturing/i)).not.toBeInTheDocument();
  });

  it("preserves the original link configuration", () => {
    const original = JSON.stringify(FOOTER_LINKS);

    renderFooter();

    expect(JSON.stringify(FOOTER_LINKS)).toBe(original);
  });

  it("updates footer links when configuration changes", () => {
    const { rerenderFooter } = renderFooter();

    rerenderFooter({
      links: [FOOTER_LINKS[0]],
    });

    expect(getFooterLink(/dashboard/i)).toBeInTheDocument();

    expect(queryFooterLink(/projects/i)).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 29. Registered route validation
 * ======================================================= */

describe("Footer — registered routes", () => {
  it("recognizes registered routes", () => {
    expect(
      isRegisteredFooterPath(
        "/dashboard",

        REGISTERED_PATHS,
      ),
    ).toBe(true);
  });

  it("rejects unregistered routes", () => {
    expect(
      isRegisteredFooterPath(
        "/unregistered",

        REGISTERED_PATHS,
      ),
    ).toBe(false);
  });

  it("does not register nested routes implicitly", () => {
    expect(
      isRegisteredFooterPath(
        "/workspace/rings",

        REGISTERED_PATHS,
      ),
    ).toBe(false);
  });

  it("supports explicitly registered nested routes", () => {
    expect(
      isRegisteredFooterPath(
        "/workspace/rings",

        [...REGISTERED_PATHS, "/workspace/rings"],
      ),
    ).toBe(true);
  });

  it("supports registered paths supplied as a Set", () => {
    renderFooter({
      registeredPaths: new Set(REGISTERED_PATHS),
    });

    expect(getFooterLink(/settings/i)).toHaveAttribute("href", "/settings");
  });

  it("filters links through the registered route catalog", () => {
    const result = resolveFooterLinks(
      FOOTER_LINKS,

      ["/dashboard"],
    );

    expect(result.map((link) => link.path)).toEqual(["/dashboard"]);
  });

  it("removes links after route registration is revoked", () => {
    const { rerenderFooter } = renderFooter();

    rerenderFooter({
      registeredPaths: ["/dashboard"],
    });

    expect(queryFooterLink(/projects/i)).not.toBeInTheDocument();
  });

  it("renders no links for an empty route catalog", () => {
    renderFooter({
      registeredPaths: [],
    });

    expect(within(getFooter()).queryAllByRole("link")).toHaveLength(0);
  });
});

/* =========================================================
 * 30. Footer link normalization
 * ======================================================= */

describe("Footer — link normalization", () => {
  it("removes duplicate link IDs", () => {
    renderFooter({
      links: [
        FOOTER_LINKS[0],

        {
          ...FOOTER_LINKS[1],

          id: "dashboard",
        },
      ],
    });

    expect(within(getFooter()).getAllByRole("link")).toHaveLength(1);
  });

  it("removes duplicate link paths", () => {
    renderFooter({
      links: [
        FOOTER_LINKS[0],

        {
          ...FOOTER_LINKS[0],

          id: "dashboard-copy",
        },
      ],
    });

    expect(within(getFooter()).getAllByRole("link")).toHaveLength(1);
  });

  it("excludes disabled links", () => {
    renderFooter({
      links: [
        FOOTER_LINKS[0],

        {
          ...FOOTER_LINKS[1],

          disabled: true,
        },
      ],
    });

    expect(queryFooterLink(/projects/i)).not.toBeInTheDocument();
  });

  it("excludes hidden links", () => {
    renderFooter({
      links: [
        FOOTER_LINKS[0],

        {
          ...FOOTER_LINKS[1],

          hidden: true,
        },
      ],
    });

    expect(queryFooterLink(/projects/i)).not.toBeInTheDocument();
  });

  it("excludes links with missing labels", () => {
    renderFooter({
      links: [
        FOOTER_LINKS[0],

        {
          ...FOOTER_LINKS[1],

          label: "",
        },
      ],
    });

    expect(within(getFooter()).getAllByRole("link")).toHaveLength(1);
  });

  it("excludes malformed links", () => {
    renderFooter({
      links: [null, false, 123, {}, FOOTER_LINKS[0]],
    });

    expect(within(getFooter()).getAllByRole("link")).toHaveLength(1);
  });

  it("supports hiding the complete link section", () => {
    renderFooter({
      showLinks: false,
    });

    expect(within(getFooter()).queryAllByRole("link")).toHaveLength(0);
  });
});

/* =========================================================
 * 31. Router navigation
 * ======================================================= */

describe("Footer — router navigation", () => {
  it("navigates to a registered destination", async () => {
    const { user } = renderFooter();

    await user.click(getFooterLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("navigates between registered footer destinations", async () => {
    const { user } = renderFooter();

    await user.click(getFooterLink(/settings/i));

    expectCurrentPath("/settings");

    await user.click(getFooterLink(/help/i));

    expectCurrentPath("/help");
  });

  it("supports rendering outside a router", () => {
    renderFooter(
      {},
      {
        withRouter: false,
      },
    );

    expect(getFooterLink(/dashboard/i)).toHaveAttribute("href", "/dashboard");
  });

  it("does not navigate during mounting", () => {
    renderFooter(
      {},
      {
        initialPath: "/workspace",
      },
    );

    expectCurrentPath("/workspace");
  });

  it("does not navigate on focus alone", () => {
    renderFooter();

    act(() => {
      getFooterLink(/projects/i).focus();
    });

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 32. Navigation callback contracts
 *
 * Footer callbacks are observers or guards.
 * Returning false prevents normal link navigation.
 * This differs from the Header and Sidebar ownership
 * contracts.
 * ======================================================= */

describe("Footer — navigation callbacks", () => {
  it("invokes the callback with the selected path", async () => {
    const onNavigate = vi.fn();

    const { user } = renderFooter({
      onNavigate,
    });

    await user.click(getFooterLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expect(onNavigate.mock.calls[0][0]).toBe("/projects");
  });

  it("provides the navigation event to the callback", async () => {
    const onNavigate = vi.fn();

    const { user } = renderFooter({
      onNavigate,
    });

    await user.click(getFooterLink(/projects/i));

    expect(onNavigate.mock.calls[0][1]).toEqual(
      expect.objectContaining({
        preventDefault: expect.any(Function),
      }),
    );
  });

  it("preserves normal router navigation after an observer callback", async () => {
    const onNavigate = vi.fn();

    const { user } = renderFooter({
      onNavigate,
    });

    await user.click(getFooterLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expectCurrentPath("/projects");
  });

  it("uses the latest callback after rerendering", async () => {
    const firstCallback = vi.fn();

    const secondCallback = vi.fn();

    const { user, rerenderFooter } = renderFooter({
      onNavigate: firstCallback,
    });

    rerenderFooter({
      onNavigate: secondCallback,
    });

    await user.click(getFooterLink(/projects/i));

    expect(firstCallback).not.toHaveBeenCalled();

    expect(secondCallback).toHaveBeenCalledTimes(1);
  });

  it("does not invoke navigation callbacks during mounting", () => {
    const onNavigate = vi.fn();

    renderFooter({
      onNavigate,
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not invoke navigation callbacks after hovering", async () => {
    const onNavigate = vi.fn();

    const { user } = renderFooter({
      onNavigate,
    });

    await user.hover(getFooterLink(/projects/i));

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("does not invoke navigation callbacks after service updates", () => {
    const onNavigate = vi.fn();

    const { rerenderFooter } = renderFooter({
      onNavigate,
    });

    rerenderFooter({
      backendStatus: createVerifiedStatus("degraded"),
    });

    setBrowserConnectivity(false);

    expect(onNavigate).not.toHaveBeenCalled();
  });
});

/* =========================================================
 * 33. Callback veto handling
 * ======================================================= */

describe("Footer — callback veto handling", () => {
  it("prevents navigation when the callback returns false", async () => {
    const onNavigate = vi.fn(() => false);

    const { user } = renderFooter({
      onNavigate,
    });

    const previousKey = getCurrentLocationKey();

    await user.click(getFooterLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expectCurrentPath("/dashboard");

    expect(getCurrentLocationKey()).toBe(previousKey);
  });

  it("allows navigation when the callback returns true", async () => {
    const onNavigate = vi.fn(() => true);

    const { user } = renderFooter({
      onNavigate,
    });

    await user.click(getFooterLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("allows navigation when the callback returns undefined", async () => {
    const onNavigate = vi.fn();

    const { user } = renderFooter({
      onNavigate,
    });

    await user.click(getFooterLink(/settings/i));

    expectCurrentPath("/settings");
  });

  it("honors event.preventDefault from the callback", async () => {
    const onNavigate = vi.fn((path, event) => {
      expect(path).toBe("/projects");

      event.preventDefault();
    });

    const { user } = renderFooter({
      onNavigate,
    });

    await user.click(getFooterLink(/projects/i));

    expectCurrentPath("/dashboard");
  });

  it("allows a subsequent navigation after an earlier veto", async () => {
    const onNavigate = vi
      .fn()
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);

    const { user } = renderFooter({
      onNavigate,
    });

    await user.click(getFooterLink(/projects/i));

    expectCurrentPath("/dashboard");

    await user.click(getFooterLink(/projects/i));

    expectCurrentPath("/projects");

    expect(onNavigate).toHaveBeenCalledTimes(2);
  });
});

/* =========================================================
 * 34. Modified navigation events
 * ======================================================= */

describe("Footer — modified navigation events", () => {
  it.each(["ctrlKey", "metaKey", "shiftKey", "altKey"])(
    "recognizes the %s modifier",
    (modifier) => {
      expect(
        isModifiedFooterNavigationEvent({
          button: 0,

          [modifier]: true,
        }),
      ).toBe(true);
    },
  );

  it("recognizes a middle-button click", () => {
    expect(
      isModifiedFooterNavigationEvent({
        button: 1,
      }),
    ).toBe(true);
  });

  it("recognizes a normal primary-button click", () => {
    expect(
      isModifiedFooterNavigationEvent({
        button: 0,

        ctrlKey: false,

        metaKey: false,

        shiftKey: false,

        altKey: false,
      }),
    ).toBe(false);
  });

  it.each(["ctrlKey", "metaKey", "shiftKey", "altKey"])(
    "preserves native link behavior for %s",
    (modifier) => {
      const onNavigate = vi.fn();

      renderFooter({
        onNavigate,
      });

      const link = getFooterLink(/projects/i);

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
        fireEvent.click(link, {
          button: 0,

          [modifier]: true,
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
    },
  );

  it("does not intercept middle-click navigation", () => {
    const onNavigate = vi.fn();

    renderFooter({
      onNavigate,
    });

    fireEvent(
      getFooterLink(/projects/i),
      new MouseEvent("auxclick", {
        bubbles: true,
        button: 1,
      }),
    );

    expect(onNavigate).not.toHaveBeenCalled();

    expectCurrentPath("/dashboard");
  });
});

/* =========================================================
 * 35. Responsive layout
 * ======================================================= */

describe("Footer — responsive layout", () => {
  it.each([320, 375, 390, 414, 600, 768, 900, 1024, 1440, 1920])(
    "renders at viewport width %ipx",
    (width) => {
      renderFooter(
        {},
        {
          width,
        },
      );

      expect(getFooter()).toBeInTheDocument();

      expect(getBackendStatus()).toBeInTheDocument();
    },
  );

  it("preserves service indicators after resizing", () => {
    renderFooter();

    setViewport(320);

    expectStatus(getBackendStatus(), "operational");

    setViewport(768);

    expectStatus(getCadStatus(), "operational");

    setViewport(1920);

    expect(getFooter()).toBeInTheDocument();
  });

  it("preserves navigation after viewport changes", async () => {
    const { user } = renderFooter();

    setViewport(390);

    await user.click(getFooterLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("supports sticky footer configuration", () => {
    renderFooter({
      sticky: true,
    });

    expect(getFooter()).toBeInTheDocument();
  });

  it("supports custom footer height", () => {
    renderFooter({
      height: 64,
    });

    expect(getFooter()).toBeInTheDocument();
  });

  it("provides positive default footer dimensions", () => {
    expect(FOOTER_DEFAULTS.standardHeight).toBeGreaterThan(0);

    expect(FOOTER_DEFAULTS.compactHeight).toBeGreaterThan(0);

    expect(FOOTER_DEFAULTS.workspaceHeight).toBeGreaterThan(0);
  });

  it.todo(
    "verifies actual footer dimensions and overflow at 320px using Playwright",
  );

  it.todo("verifies workspace footer positioning within the CAD viewport");

  it.todo("verifies sticky positioning during real-browser scrolling");
});

/* =========================================================
 * 36. Keyboard accessibility
 * ======================================================= */

describe("Footer — keyboard accessibility", () => {
  it("provides accessible names for footer links", () => {
    renderFooter();

    const links = within(getFooter()).getAllByRole("link");

    for (const link of links) {
      expect(link).toHaveAccessibleName();
    }
  });

  it("supports keyboard focus on footer links", () => {
    renderFooter();

    const link = getFooterLink(/projects/i);

    act(() => {
      link.focus();
    });

    expect(link).toHaveFocus();
  });

  it("supports keyboard navigation using Enter", async () => {
    const { user } = renderFooter();

    act(() => {
      getFooterLink(/projects/i).focus();
    });

    await user.keyboard("{Enter}");

    expectCurrentPath("/projects");
  });

  it("honors navigation vetoes during keyboard activation", async () => {
    const onNavigate = vi.fn(() => false);

    const { user } = renderFooter({
      onNavigate,
    });

    act(() => {
      getFooterLink(/projects/i).focus();
    });

    await user.keyboard("{Enter}");

    expectCurrentPath("/dashboard");

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("supports keyboard focus on service indicators", () => {
    renderFooter();

    const indicator = getBackendStatus();

    act(() => {
      indicator.focus();
    });

    expect(indicator).toHaveFocus();
  });

  it("provides accessible service indicator names", () => {
    renderFooter();

    expect(getConnectivityStatus()).toHaveAccessibleName();

    expect(getBackendStatus()).toHaveAccessibleName();

    expect(getCadStatus()).toHaveAccessibleName();

    expect(getSystemStatus()).toHaveAccessibleName();
  });

  it("does not introduce positive tabindex values", () => {
    renderFooter();

    const elements = getFooter().querySelectorAll("[tabindex]");

    for (const element of elements) {
      expect(Number(element.getAttribute("tabindex"))).toBeLessThanOrEqual(0);
    }
  });

  it("provides a live region for service updates", () => {
    renderFooter();

    const statuses = screen.getByTestId(IDS.statuses);

    const liveRegion = statuses.matches('[aria-live], [role="status"]')
      ? statuses
      : statuses.querySelector('[aria-live], [role="status"]');

    expect(liveRegion).not.toBeNull();
  });

  it("preserves focus after service status updates", () => {
    const { rerenderFooter } = renderFooter();

    const link = getFooterLink(/projects/i);

    act(() => {
      link.focus();
    });

    rerenderFooter({
      backendStatus: createVerifiedStatus("degraded"),
    });

    expect(link).toHaveFocus();
  });
});

/* =========================================================
 * 37. Light and dark themes
 * ======================================================= */

describe("Footer — theme compatibility", () => {
  it.each(["light", "dark"])("renders under the %s theme", (mode) => {
    renderFooter(
      {},
      {
        mode,
      },
    );

    expect(getFooter()).toBeInTheDocument();
  });

  it.each(["light", "dark"])(
    "preserves service status semantics in %s mode",
    (mode) => {
      renderFooter(
        {
          backendStatus: createVerifiedStatus("degraded"),

          cadStatus: createUnverifiedStatus(),
        },
        {
          mode,
        },
      );

      expectStatus(getBackendStatus(), "degraded");

      expectStatus(getCadStatus(), "unknown");
    },
  );

  it.each(["light", "dark"])(
    "preserves navigation in %s mode",
    async (mode) => {
      const { user } = renderFooter(
        {},
        {
          mode,
        },
      );

      await user.click(getFooterLink(/projects/i));

      expectCurrentPath("/projects");
    },
  );

  it("preserves footer content after theme switching", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <ThemeSwitchingFooter {...createFooterProps()} />
      </MemoryRouter>,
    );

    await user.click(screen.getByTestId(IDS.themeToggle));

    expect(getFooter()).toBeInTheDocument();

    expectStatus(getBackendStatus(), "operational");

    await user.click(screen.getByTestId(IDS.themeToggle));

    expect(getFooterLink(/dashboard/i)).toBeInTheDocument();
  });

  it.todo(
    "verifies centralized JewelCAD theme colors and contrast in a real browser",
  );
});

/* =========================================================
 * 38. RTL compatibility
 * ======================================================= */

describe("Footer — RTL compatibility", () => {
  it("renders under an RTL theme", () => {
    renderFooter(
      {},
      {
        direction: "rtl",
      },
    );

    expect(getFooter()).toBeInTheDocument();

    expect(getFooter().closest('[dir="rtl"]')).not.toBeNull();
  });

  it("preserves application metadata in RTL", () => {
    renderFooter(
      {},
      {
        direction: "rtl",
      },
    );

    expect(screen.getByTestId(IDS.version)).toHaveTextContent(
      APPLICATION_INFO.version,
    );
  });

  it("preserves service status semantics in RTL", () => {
    renderFooter(
      {
        backendStatus: createVerifiedStatus("degraded"),
      },
      {
        direction: "rtl",
      },
    );

    expectStatus(getBackendStatus(), "degraded");
  });

  it("preserves navigation in RTL", async () => {
    const { user } = renderFooter(
      {},
      {
        direction: "rtl",
      },
    );

    await user.click(getFooterLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("preserves navigation callback contracts in RTL", async () => {
    const onNavigate = vi.fn();

    const { user } = renderFooter(
      {
        onNavigate,
      },
      {
        direction: "rtl",
      },
    );

    await user.click(getFooterLink(/settings/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expectCurrentPath("/settings");
  });

  it.todo("verifies physical RTL layout using the production styling engine");
});

/* =========================================================
 * 39. Reduced motion
 * ======================================================= */

describe("Footer — reduced motion", () => {
  it("renders with explicit reduced motion", () => {
    renderFooter({
      reducedMotion: true,
    });

    expect(getFooter()).toBeInTheDocument();
  });

  it("renders with the system reduced-motion preference", () => {
    prefersReducedMotion = true;

    renderFooter({
      reducedMotion: undefined,
    });

    expect(getFooter()).toBeInTheDocument();
  });

  it("handles reduced-motion preference changes", () => {
    renderFooter({
      reducedMotion: undefined,
    });

    setReducedMotion(true);

    expectStatus(getBackendStatus(), "operational");

    setReducedMotion(false);

    expect(getFooter()).toBeInTheDocument();
  });

  it("preserves navigation with reduced motion", async () => {
    const { user } = renderFooter({
      reducedMotion: true,
    });

    await user.click(getFooterLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("preserves status expiration with reduced motion", () => {
    startFakeClock();

    renderFooter({
      reducedMotion: true,
    });

    advanceClock(MAXIMUM_STATUS_AGE);

    expectStatus(getBackendStatus(), "unknown");
  });

  it.todo(
    "verifies actual production animation durations under reduced-motion emulation",
  );
});

/* =========================================================
 * 40. Defensive input handling
 * ======================================================= */

describe("Footer — defensive input handling", () => {
  it.each([null, undefined, false, 123, "", {}])(
    "handles invalid links configuration %s",
    (links) => {
      renderFooter({
        links,
      });

      expect(getFooter()).toBeInTheDocument();

      expect(within(getFooter()).queryAllByRole("link")).toHaveLength(0);
    },
  );

  it.each([null, false, 123, "", {}, [], "unsupported"])(
    "handles invalid service status input %s",
    (status) => {
      renderFooter({
        backendStatus: status,

        cadStatus: status,

        systemStatus: status,
      });

      expectStatus(getBackendStatus(), "unknown");

      expectStatus(getCadStatus(), "unknown");

      expectStatus(getSystemStatus(), "unknown");
    },
  );

  it.each([
    -1,
    0,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    null,
    "invalid-height",
  ])("handles invalid footer height %s", (height) => {
    renderFooter({
      height,
    });

    expect(getFooter()).toBeInTheDocument();
  });

  it.each([-1, 0, Number.NaN, Number.POSITIVE_INFINITY, "invalid-age"])(
    "handles invalid maximum status age %s",
    (maximumStatusAgeMs) => {
      renderFooter({
        maximumStatusAgeMs,

        backendStatus: createStaleStatus(),
      });

      expectStatus(getBackendStatus(), "unknown");
    },
  );

  it("handles missing application metadata", () => {
    renderFooter({
      applicationName: undefined,

      version: undefined,

      build: undefined,

      environment: undefined,

      copyrightOwner: undefined,

      year: undefined,
    });

    expect(getFooter()).toBeInTheDocument();
  });

  it("handles missing optional callbacks", async () => {
    const { user } = renderFooter({
      onNavigate: undefined,
    });

    await user.click(getFooterLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("handles malformed route entries", () => {
    renderFooter({
      registeredPaths: [null, false, {}, 123, "/dashboard"],
    });

    expect(getFooterLink(/dashboard/i)).toBeInTheDocument();

    expect(queryFooterLink(/projects/i)).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 41. Security regression
 *
 * Status verification is a display contract.
 * It does not authenticate service responses.
 *
 * Route registration is not backend authorization.
 * ======================================================= */

describe("Footer — security regression", () => {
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

  it.each(unsafePaths)("rejects unsafe footer destination %s", (path) => {
    expect(normalizeFooterPath(path)).toBeNull();

    renderFooter({
      links: [
        {
          id: "unsafe-link",

          label: "Unsafe link",

          path,
        },
      ],

      registeredPaths: [path],
    });

    expect(within(getFooter()).queryAllByRole("link")).toHaveLength(0);
  });

  it("does not allow metadata to bypass route registration", () => {
    renderFooter({
      links: [
        {
          id: "unregistered",

          label: "Unregistered module",

          path: "/unregistered",

          available: true,

          registered: true,

          registeredRoute: true,

          disabled: false,
        },
      ],

      registeredPaths: ["/dashboard"],
    });

    expect(queryFooterLink(/unregistered module/i)).not.toBeInTheDocument();
  });

  it("renders HTML-like application names as plain text", () => {
    const applicationName = "<img src=x onerror=alert(1)>";

    renderFooter({
      applicationName,
    });

    expect(screen.getByTestId(IDS.brand)).toHaveTextContent(applicationName);

    expect(getFooter().querySelector("img[onerror]")).toBeNull();
  });

  it("renders HTML-like link labels as plain text", () => {
    const label = "<script>test</script>";

    renderFooter({
      links: [
        {
          ...FOOTER_LINKS[0],

          label,
        },
      ],
    });

    expect(getFooterLink(label)).toHaveTextContent(label);

    expect(getFooter().querySelector("script")).toBeNull();
  });

  it("renders HTML-like build metadata without executable markup", () => {
    const build = "<img src=x onerror=alert(1)>";

    renderFooter({
      build,
    });

    expect(screen.getByTestId(IDS.build)).toHaveTextContent(build);

    expect(getFooter().querySelector("img[onerror]")).toBeNull();
  });

  it("does not accept forged stale verification metadata", () => {
    renderFooter({
      backendStatus: {
        status: "operational",

        verified: true,

        stale: false,

        checkedAt: Date.now() - MAXIMUM_STATUS_AGE * 2,

        expiresAt: Date.now() + MAXIMUM_STATUS_AGE,
      },
    });

    expectStatus(getBackendStatus(), "unknown");
  });

  it("does not accept forged verification through status metadata", () => {
    renderFooter({
      cadStatus: {
        status: "operational",

        requestedStatus: "operational",

        verified: false,

        checkedAt: Date.now(),

        expiresAt: Date.now() + MAXIMUM_STATUS_AGE,
      },
    });

    expectStatus(getCadStatus(), "unknown");
  });

  it("does not accept a future timestamp as fresh verification", () => {
    renderFooter({
      systemStatus: {
        status: "operational",

        verified: true,

        checkedAt: Date.now() + MAXIMUM_STATUS_AGE,
      },
    });

    expectStatus(getSystemStatus(), "unknown");
  });

  it("does not display native CAD verification merely because the browser is online", () => {
    browserOnline = true;

    renderFooter({
      cadStatus: undefined,
    });

    expectStatus(getConnectivityStatus(), "online");

    expectStatus(getCadStatus(), "unknown");
  });

  it("does not modify unrelated browser storage", () => {
    window.localStorage.setItem(
      "unrelated-preference",

      "preserve-value",
    );

    renderFooter();

    setBrowserConnectivity(false);

    expect(window.localStorage.getItem("unrelated-preference")).toBe(
      "preserve-value",
    );
  });

  it("does not mutate service status objects", () => {
    const backendStatus = Object.freeze(createVerifiedStatus());

    const original = {
      ...backendStatus,
    };

    renderFooter({
      backendStatus,
    });

    expect(backendStatus).toEqual(original);
  });
});

/* =========================================================
 * 42. Event listener lifecycle
 * ======================================================= */

describe("Footer — event listener lifecycle", () => {
  it("removes connectivity listeners after unmounting", () => {
    const addListenerSpy = vi.spyOn(window, "addEventListener");

    const removeListenerSpy = vi.spyOn(window, "removeEventListener");

    const { unmount } = renderFooter();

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

  it("removes status clock window listeners after unmounting", () => {
    const addListenerSpy = vi.spyOn(window, "addEventListener");

    const removeListenerSpy = vi.spyOn(window, "removeEventListener");

    const { unmount } = renderFooter();

    const subscriptions = addListenerSpy.mock.calls.filter(
      ([eventName]) => eventName === "focus" || eventName === "pageshow",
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

  it("removes visibility listeners after unmounting", () => {
    const addListenerSpy = vi.spyOn(document, "addEventListener");

    const removeListenerSpy = vi.spyOn(document, "removeEventListener");

    const { unmount } = renderFooter();

    const subscriptions = addListenerSpy.mock.calls.filter(
      ([eventName]) => eventName === "visibilitychange",
    );

    expect(subscriptions.length).toBeGreaterThan(0);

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
});

/* =========================================================
 * 43. Timer lifecycle
 * ======================================================= */

describe("Footer — timer lifecycle", () => {
  it("clears pending status expiration timers after unmounting", () => {
    startFakeClock();

    const initialTimerCount = vi.getTimerCount();

    const { unmount } = renderFooter();

    expect(vi.getTimerCount()).toBeGreaterThan(initialTimerCount);

    unmount();

    expect(vi.getTimerCount()).toBe(initialTimerCount);
  });

  it("does not retain expired service timers indefinitely", () => {
    startFakeClock();

    renderFooter();

    advanceClock(MAXIMUM_STATUS_AGE);

    expectStatus(getBackendStatus(), "unknown");

    const timerCount = vi.getTimerCount();

    advanceClock(MAXIMUM_STATUS_AGE * 5);

    expect(vi.getTimerCount()).toBeLessThanOrEqual(timerCount);
  });

  it("does not accumulate timers after repeated service refreshes", () => {
    startFakeClock();

    const { rerenderFooter } = renderFooter();

    const initialTimerCount = vi.getTimerCount();

    for (let index = 0; index < 10; index += 1) {
      advanceClock(100);

      rerenderFooter({
        backendStatus: createVerifiedStatus(),
      });
    }

    expect(vi.getTimerCount()).toBeLessThanOrEqual(initialTimerCount);
  });

  it("does not update an unmounted footer after timer expiration", () => {
    startFakeClock();

    const { unmount } = renderFooter();

    unmount();

    advanceClock(MAXIMUM_STATUS_AGE * 2);

    expect(screen.queryByTestId(IDS.root)).not.toBeInTheDocument();
  });
});

/* =========================================================
 * 44. React StrictMode
 * ======================================================= */

describe("Footer — React StrictMode", () => {
  it("renders a single footer root", () => {
    renderFooter(
      {},
      {
        strict: true,
      },
    );

    expect(screen.getAllByTestId(IDS.root)).toHaveLength(1);
  });

  it("does not duplicate service indicators", () => {
    renderFooter(
      {},
      {
        strict: true,
      },
    );

    expect(screen.getAllByTestId(IDS.backend)).toHaveLength(1);

    expect(screen.getAllByTestId(IDS.cadEngine)).toHaveLength(1);
  });

  it("does not duplicate navigation links", () => {
    renderFooter(
      {},
      {
        strict: true,
      },
    );

    expect(
      within(getFooter()).getAllByRole("link", {
        name: /dashboard/i,
      }),
    ).toHaveLength(1);
  });

  it("invokes navigation callbacks once per click", async () => {
    const onNavigate = vi.fn();

    const { user } = renderFooter(
      {
        onNavigate,
      },
      {
        strict: true,
      },
    );

    await user.click(getFooterLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expectCurrentPath("/projects");
  });

  it("preserves navigation vetoes", async () => {
    const onNavigate = vi.fn(() => false);

    const { user } = renderFooter(
      {
        onNavigate,
      },
      {
        strict: true,
      },
    );

    await user.click(getFooterLink(/projects/i));

    expect(onNavigate).toHaveBeenCalledTimes(1);

    expectCurrentPath("/dashboard");
  });

  it("preserves browser connectivity updates", () => {
    renderFooter(
      {},
      {
        strict: true,
      },
    );

    setBrowserConnectivity(false);

    expectStatus(getConnectivityStatus(), "offline");

    setBrowserConnectivity(true);

    expectStatus(getConnectivityStatus(), "online");
  });

  it("preserves automatic status expiration", () => {
    startFakeClock();

    renderFooter(
      {},
      {
        strict: true,
      },
    );

    advanceClock(MAXIMUM_STATUS_AGE);

    expectStatus(getBackendStatus(), "unknown");

    expectStatus(getCadStatus(), "unknown");
  });

  it("cleans up timers after StrictMode unmounting", () => {
    startFakeClock();

    const initialTimerCount = vi.getTimerCount();

    const { unmount } = renderFooter(
      {},
      {
        strict: true,
      },
    );

    unmount();

    expect(vi.getTimerCount()).toBe(initialTimerCount);
  });
});

/* =========================================================
 * 45. Final integration regression
 * ======================================================= */

describe("Footer — final integration regression", () => {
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

      width: 1440,

      variant: "standard",
    },

    {
      mode: "light",

      direction: "rtl",

      width: 375,

      variant: "compact",
    },

    {
      mode: "dark",

      direction: "rtl",

      width: 768,

      variant: "workspace",
    },

    {
      mode: "dark",

      direction: "ltr",

      width: 1920,

      variant: "workspace",
    },
  ])(
    "preserves status and navigation in $mode/$direction at $width px using $variant",
    async ({
      variant,

      ...options
    }) => {
      const onNavigate = vi.fn();

      const { user } = renderFooter(
        {
          variant,

          onNavigate,

          showLinks: true,

          backendStatus: createVerifiedStatus("operational"),

          cadStatus: createUnverifiedStatus(),
        },

        options,
      );

      expect(getFooter()).toBeInTheDocument();

      expectStatus(getBackendStatus(), "operational");

      expectStatus(getCadStatus(), "unknown");

      await user.click(getFooterLink(/projects/i));

      expect(onNavigate).toHaveBeenCalledTimes(1);

      expectCurrentPath("/projects");
    },
  );

  it("preserves independent connectivity and service status information", () => {
    renderFooter({
      backendStatus: createVerifiedStatus("degraded"),

      cadStatus: createUnverifiedStatus(),

      systemStatus: createVerifiedStatus("error"),
    });

    expectStatus(getConnectivityStatus(), "online");

    expectStatus(getBackendStatus(), "degraded");

    expectStatus(getCadStatus(), "unknown");

    expectStatus(getSystemStatus(), "error");
  });

  it("preserves registered navigation after service expiration", async () => {
    startFakeClock();

    renderFooter();

    advanceClock(MAXIMUM_STATUS_AGE);

    expectStatus(getBackendStatus(), "unknown");

    fireEvent.click(getFooterLink(/projects/i));

    expectCurrentPath("/projects");
  });

  it("preserves verified service data without changing application metadata", () => {
    const { rerenderFooter } = renderFooter();

    rerenderFooter({
      backendStatus: createVerifiedStatus("error"),

      cadStatus: createVerifiedStatus("checking"),
    });

    expect(screen.getByTestId(IDS.version)).toHaveTextContent(
      APPLICATION_INFO.version,
    );

    expect(screen.getByTestId(IDS.build)).toHaveTextContent(
      APPLICATION_INFO.build,
    );
  });

  it("does not advertise unverified backend or CAD availability by default", () => {
    renderFooter({
      backendStatus: undefined,

      cadStatus: undefined,

      systemStatus: undefined,

      registeredPaths: DEFAULT_REGISTERED_PATHS,
    });

    expectStatus(getBackendStatus(), "unknown");

    expectStatus(getCadStatus(), "unknown");

    expectStatus(getSystemStatus(), "unknown");

    expect(
      within(getFooter())
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/dashboard"]);
  });
});

/* =========================================================
 * End of Footer.test.jsx
 * ======================================================= */

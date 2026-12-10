/**
 * JewelCAD Studio
 * Phase 2 — Application Shell End-to-End Testing
 *
 * File: web/tests/e2e/application-shell.spec.js
 *
 * Framework: Playwright
 *
 * Production routes:
 * - /
 * - /dashboard
 * - /404
 *
 * Unknown URLs are tested only for 404 handling.
 * Upcoming CAD modules must not be treated as implemented routes.
 *
 * Verification status:
 * Local production source files and Playwright configuration
 * were unavailable for inspection. Selectors and accessible
 * names must be verified against the existing implementation.
 */

import { test, expect } from "@playwright/test";

/* =========================================================
 * 1. Application constants
 * ======================================================= */

const APPLICATION = Object.freeze({
  name: "JewelCAD Studio",

  shortName: "JewelCAD",

  defaultRoute: "/dashboard",

  rootRoute: "/",

  notFoundRoute: "/404",

  desktopBreakpoint: 900,

  minimumViewportWidth: 320,

  sidebarExpandedWidth: 260,

  sidebarCollapsedWidth: 72,

  storageKey: "jewelcad-studio:layout:sidebar-collapsed",
});

const ROUTES = Object.freeze({
  root: "/",

  dashboard: "/dashboard",

  notFound: "/404",

  unknown: "/e2e-unknown-route",

  dashboardWithQuery: "/dashboard?source=e2e",

  dashboardWithHash: "/dashboard#overview",
});

const TEST_IDS = Object.freeze({
  application: "jewelcad-application-root",

  layout: "app-layout",

  header: "app-layout-header",

  sidebar: "app-layout-sidebar",

  navigation: "app-layout-navigation",

  content: "app-layout-content",

  sidebarToggle: "app-layout-sidebar-toggle",

  mobileMenuToggle: "app-layout-mobile-menu-toggle",

  mobileDrawer: "app-layout-mobile-drawer",

  mobileDrawerPaper: "mobile-drawer-paper",

  mobileDrawerContent: "mobile-drawer-content",

  mobileDrawerSidebar: "mobile-drawer-sidebar",

  sidebarNavigation: "sidebar-navigation",

  sidebarItem: "sidebar-navigation-item",

  sidebarItemLabel: "sidebar-item-label",

  sidebarCollapseToggle: "sidebar-collapse-toggle",

  sidebarMobileClose: "sidebar-mobile-close",

  themeSwitcher: "app-layout-theme-switcher",

  footer: "app-layout-footer",

  footerBrand: "footer-brand",

  footerVersion: "footer-version",

  footerConnectivity: "footer-connectivity-status",

  footerBackend: "footer-backend-status",

  footerCadEngine: "footer-cad-engine-status",

  routes: "app-routes",

  routeLoader: "app-route-loader",

  routeErrorBoundary: "app-route-error-boundary",
});

const VIEWPORTS = Object.freeze({
  smallMobile: Object.freeze({
    width: 320,
    height: 568,
  }),

  mobile: Object.freeze({
    width: 390,
    height: 844,
  }),

  largeMobile: Object.freeze({
    width: 430,
    height: 932,
  }),

  tablet: Object.freeze({
    width: 768,
    height: 1024,
  }),

  desktop: Object.freeze({
    width: 1440,
    height: 900,
  }),

  largeDesktop: Object.freeze({
    width: 1920,
    height: 1080,
  }),
});

const THEME_MODES = Object.freeze({
  light: "light",

  dark: "dark",

  system: "system",
});

const UPCOMING_ROUTES = Object.freeze([
  "/projects",

  "/workspace",

  "/templates",

  "/ring-designer",

  "/gemstones",

  "/settings-builder",

  "/stone-settings",

  "/jewellery-library",

  "/materials",

  "/measurement",

  "/measurements",

  "/calculators",

  "/manufacturing",

  "/exchange",

  "/import-export",

  "/users",

  "/settings",

  "/help",
]);

const TIMEOUTS = Object.freeze({
  application: 20000,

  interaction: 10000,

  transition: 5000,

  navigation: 15000,
});

const ACCESSIBLE_NAMES = Object.freeze({
  dashboard: /^dashboard$/i,

  search: /search|find command/i,

  searchDialog: /search|command palette/i,

  close: /close|dismiss/i,

  skipNavigation: /skip to (main )?content/i,

  lightTheme: /^light(?: mode| theme)?$/i,

  darkTheme: /^dark(?: mode| theme)?$/i,

  systemTheme:
    /^(system|system default|system mode|system theme|follow system)$/i,

  notFound: /404|page not found|not found/i,

  returnToDashboard: /dashboard|go home|back to home/i,
});

/* =========================================================
 * 2. Application locators
 * ======================================================= */

function getApplication(page) {
  return page.getByTestId(TEST_IDS.application);
}

function getLayout(page) {
  return page.getByTestId(TEST_IDS.layout);
}

function getHeader(page) {
  return page.getByTestId(TEST_IDS.header);
}

function getSidebar(page) {
  return page.getByTestId(TEST_IDS.sidebar);
}

function getContent(page) {
  return page.getByTestId(TEST_IDS.content);
}

function getFooter(page) {
  return page.getByTestId(TEST_IDS.footer);
}

function getSidebarToggle(page) {
  return getHeader(page).getByTestId(TEST_IDS.sidebarToggle);
}

function getMobileMenuToggle(page) {
  return getHeader(page).getByTestId(TEST_IDS.mobileMenuToggle);
}

function getThemeSwitcher(page) {
  return getHeader(page).getByTestId(TEST_IDS.themeSwitcher);
}

function getDesktopNavigation(page) {
  return getSidebar(page).getByRole("navigation").first();
}

function getDashboardLink(page) {
  return getDesktopNavigation(page).getByRole("link", {
    name: ACCESSIBLE_NAMES.dashboard,
  });
}

function getMobileDrawer(page) {
  return page.getByTestId(TEST_IDS.mobileDrawerPaper);
}

function getMobileNavigation(page) {
  return getMobileDrawer(page).getByRole("navigation").first();
}

function getSearchTrigger(page) {
  return getHeader(page)
    .getByRole("button", {
      name: ACCESSIBLE_NAMES.search,
    })
    .first();
}

function getSearchDialog(page) {
  return page.getByRole("dialog", {
    name: ACCESSIBLE_NAMES.searchDialog,
  });
}

function getSearchInput(page) {
  return getSearchDialog(page)
    .getByRole("textbox")
    .or(getSearchDialog(page).getByRole("searchbox"))
    .or(getSearchDialog(page).getByRole("combobox"))
    .first();
}

function getSkipNavigationLink(page) {
  return page
    .getByRole("link", {
      name: ACCESSIBLE_NAMES.skipNavigation,
    })
    .first();
}

/* =========================================================
 * 3. Navigation helpers
 * ======================================================= */

function createPathPattern(path) {
  const escapedPath = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return new RegExp(`${escapedPath}/?(?:\\?[^#]*)?(?:#.*)?$`);
}

async function getCurrentPath(page) {
  return new URL(page.url()).pathname;
}

async function expectCurrentPath(page, path) {
  await expect
    .poll(() => getCurrentPath(page), {
      timeout: TIMEOUTS.navigation,
    })
    .toBe(path);
}

async function waitForApplication(page) {
  await expect(getApplication(page)).toBeAttached({
    timeout: TIMEOUTS.application,
  });

  await expect(page.locator("html")).toHaveAttribute(
    "data-jewelcad-mounted",
    "true",
    {
      timeout: TIMEOUTS.application,
    },
  );
}

async function waitForDashboard(page) {
  await waitForApplication(page);

  await expectCurrentPath(page, ROUTES.dashboard);

  await expect(getLayout(page)).toBeVisible({
    timeout: TIMEOUTS.application,
  });

  await expect(getHeader(page)).toBeVisible();

  await expect(getContent(page)).toBeVisible();

  await expect(
    getContent(page)
      .getByRole("heading", {
        name: /dashboard/i,
      })
      .first(),
  ).toBeVisible({
    timeout: TIMEOUTS.application,
  });

  await expect(page.getByTestId(TEST_IDS.routeLoader)).toHaveCount(0);
}

async function openDashboard(page, options = {}) {
  const { viewport, colorScheme, reducedMotion = "reduce" } = options;

  if (viewport) {
    await page.setViewportSize(viewport);
  }

  await page.emulateMedia({
    reducedMotion,

    ...(colorScheme ? { colorScheme } : {}),
  });

  const response = await page.goto(ROUTES.dashboard, {
    waitUntil: "domcontentloaded",
  });

  expect(response, "Dashboard document response must exist").not.toBeNull();

  expect(
    response.status(),
    "Dashboard document must load successfully",
  ).toBeLessThan(400);

  await waitForDashboard(page);
}

async function openRoot(page) {
  await page.goto(ROUTES.root, {
    waitUntil: "domcontentloaded",
  });

  await waitForDashboard(page);
}

async function reloadDashboard(page) {
  await page.reload({
    waitUntil: "domcontentloaded",
  });

  await waitForDashboard(page);
}

async function openUnknownRoute(page) {
  await page.goto(ROUTES.unknown, {
    waitUntil: "domcontentloaded",
  });

  await waitForApplication(page);

  await expect(
    page
      .getByRole("heading", {
        name: ACCESSIBLE_NAMES.notFound,
      })
      .first(),
  ).toBeVisible({
    timeout: TIMEOUTS.application,
  });
}

async function returnToDashboard(page) {
  const returnLink = page
    .getByRole("link", {
      name: ACCESSIBLE_NAMES.returnToDashboard,
    })
    .first();

  const returnButton = page
    .getByRole("button", {
      name: ACCESSIBLE_NAMES.returnToDashboard,
    })
    .first();

  await returnLink.or(returnButton).first().click();

  await waitForDashboard(page);
}

/* =========================================================
 * 4. Theme helpers
 * ======================================================= */

async function getThemeState(page) {
  return page.locator("html").evaluate((element) => ({
    mode: element.getAttribute("data-theme-mode"),

    resolvedMode: element.getAttribute("data-theme"),

    colorScheme: element.getAttribute("data-color-scheme"),

    reducedMotion: element.getAttribute("data-reduced-motion"),

    themeVersion: element.getAttribute("data-theme-version"),

    highContrast: element.getAttribute("data-high-contrast"),

    fontScale: element.getAttribute("data-font-scale"),

    direction: element.getAttribute("dir"),

    computedColorScheme: getComputedStyle(element).colorScheme,
  }));
}

function getThemeOptionName(mode) {
  switch (mode) {
    case THEME_MODES.light:
      return ACCESSIBLE_NAMES.lightTheme;

    case THEME_MODES.dark:
      return ACCESSIBLE_NAMES.darkTheme;

    case THEME_MODES.system:
      return ACCESSIBLE_NAMES.systemTheme;

    default:
      throw new Error(`Unsupported theme mode: ${mode}`);
  }
}

async function openThemeMenu(page) {
  await expect(getThemeSwitcher(page)).toBeVisible();

  await getThemeSwitcher(page).click();

  await expect(page.getByRole("menu")).toBeVisible();
}

async function selectTheme(page, mode) {
  await openThemeMenu(page);

  const name = getThemeOptionName(mode);

  const menu = page.getByRole("menu");

  const option = menu
    .getByRole("menuitem", { name })
    .or(menu.getByRole("menuitemradio", { name }))
    .or(menu.getByRole("menuitemcheckbox", { name }))
    .first();

  await expect(option).toBeVisible();

  await option.click();

  await expect(page.locator("html")).toHaveAttribute("data-theme-mode", mode, {
    timeout: TIMEOUTS.interaction,
  });
}

async function expectTheme(page, requestedMode, resolvedMode = requestedMode) {
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme-mode",
    requestedMode,
  );

  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    resolvedMode,
  );
}

async function getSurfaceColors(page) {
  return page.evaluate(
    ({ headerId, sidebarId, contentId }) => {
      function readColor(testId) {
        const element = document.querySelector(`[data-testid="${testId}"]`);

        if (!element) {
          return null;
        }

        const style = getComputedStyle(element);

        return {
          background: style.backgroundColor,

          foreground: style.color,

          border: style.borderColor,
        };
      }

      const bodyStyle = getComputedStyle(document.body);

      return {
        body: {
          background: bodyStyle.backgroundColor,

          foreground: bodyStyle.color,
        },

        header: readColor(headerId),

        sidebar: readColor(sidebarId),

        content: readColor(contentId),
      };
    },
    {
      headerId: TEST_IDS.header,

      sidebarId: TEST_IDS.sidebar,

      contentId: TEST_IDS.content,
    },
  );
}

/* =========================================================
 * 5. Sidebar helpers
 * ======================================================= */

async function getSidebarWidth(page) {
  const box = await getSidebar(page).boundingBox();

  if (!box) {
    throw new Error("Desktop Sidebar has no bounding box");
  }

  return box.width;
}

async function expectSidebarWidth(page, expectedWidth, tolerance = 4) {
  await expect
    .poll(
      async () => {
        const width = await getSidebarWidth(page);

        return Math.abs(width - expectedWidth);
      },
      {
        timeout: TIMEOUTS.transition,
      },
    )
    .toBeLessThanOrEqual(tolerance);
}

async function ensureSidebarExpanded(page) {
  await expect(getSidebar(page)).toBeVisible();

  const width = await getSidebarWidth(page);

  if (width < APPLICATION.sidebarExpandedWidth - 4) {
    await getSidebarToggle(page).click();
  }

  await expectSidebarWidth(page, APPLICATION.sidebarExpandedWidth);
}

async function collapseSidebar(page) {
  await ensureSidebarExpanded(page);

  await getSidebarToggle(page).click();

  await expectSidebarWidth(page, APPLICATION.sidebarCollapsedWidth);
}

async function expandSidebar(page) {
  const width = await getSidebarWidth(page);

  if (width < APPLICATION.sidebarExpandedWidth - 4) {
    await getSidebarToggle(page).click();
  }

  await expectSidebarWidth(page, APPLICATION.sidebarExpandedWidth);
}

async function getSidebarPreference(page) {
  return page.evaluate(
    (key) => window.localStorage.getItem(key),

    APPLICATION.storageKey,
  );
}

/* =========================================================
 * 6. Mobile drawer helpers
 * ======================================================= */

async function openMobileDrawer(page) {
  await expect(getMobileMenuToggle(page)).toBeVisible();

  await getMobileMenuToggle(page).click();

  await expect(getMobileDrawer(page)).toBeVisible({
    timeout: TIMEOUTS.transition,
  });
}

async function expectMobileDrawerClosed(page) {
  await expect(getMobileDrawer(page)).toBeHidden({
    timeout: TIMEOUTS.transition,
  });
}

async function closeMobileDrawerWithEscape(page) {
  await page.keyboard.press("Escape");

  await expectMobileDrawerClosed(page);
}

async function getDrawerBackdrop(page) {
  return page.locator(".MuiBackdrop-root:visible").last();
}

async function closeMobileDrawerWithBackdrop(page) {
  const backdrop = await getDrawerBackdrop(page);

  await expect(backdrop).toBeVisible();

  const drawerBox = await getMobileDrawer(page).boundingBox();

  const viewport = page.viewportSize();

  if (!drawerBox || !viewport) {
    throw new Error("Unable to determine drawer geometry");
  }

  const drawerRight = drawerBox.x + drawerBox.width;

  const availableRight = viewport.width - drawerRight;

  const availableLeft = drawerBox.x;

  const clickX =
    availableRight >= availableLeft
      ? drawerRight + availableRight / 2
      : availableLeft / 2;

  const clickY = viewport.height / 2;

  expect(
    Math.max(availableLeft, availableRight),
    "Drawer must leave a clickable backdrop",
  ).toBeGreaterThan(0);

  await page.mouse.click(clickX, clickY);

  await expectMobileDrawerClosed(page);
}

async function expectDrawerInsideViewport(page) {
  const drawer = getMobileDrawer(page);

  await expect(drawer).toBeVisible();

  const box = await drawer.boundingBox();

  const viewport = page.viewportSize();

  expect(box).not.toBeNull();

  expect(viewport).not.toBeNull();

  expect(box.x).toBeGreaterThanOrEqual(-1);

  expect(box.y).toBeGreaterThanOrEqual(-1);

  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);

  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1);

  expect(box.width).toBeLessThanOrEqual(viewport.width);
}

/* =========================================================
 * 7. Global search helpers
 * ======================================================= */

async function openGlobalSearch(page) {
  await getSearchTrigger(page).click();

  await expect(getSearchDialog(page)).toBeVisible({
    timeout: TIMEOUTS.interaction,
  });

  await expect(getSearchInput(page)).toBeFocused();
}

async function openGlobalSearchWithShortcut(page, shortcut = "Control+k") {
  await page.keyboard.press(shortcut);

  await expect(getSearchDialog(page)).toBeVisible();

  await expect(getSearchInput(page)).toBeFocused();
}

async function searchApplication(page, query) {
  await getSearchInput(page).fill(query);
}

async function getDashboardSearchResult(page) {
  const dialog = getSearchDialog(page);

  return dialog
    .getByRole("option", {
      name: /dashboard/i,
    })
    .or(
      dialog.getByRole("button", {
        name: /dashboard/i,
      }),
    )
    .or(
      dialog.getByRole("link", {
        name: /dashboard/i,
      }),
    )
    .first();
}

async function closeGlobalSearch(page) {
  await page.keyboard.press("Escape");

  await expect(getSearchDialog(page)).toBeHidden();
}

/* =========================================================
 * 8. Responsive layout helpers
 * ======================================================= */

async function getOverflowMetrics(page) {
  return page.evaluate(() => {
    const root = document.documentElement;

    const body = document.body;

    return {
      viewportWidth: window.innerWidth,

      documentClientWidth: root.clientWidth,

      documentScrollWidth: root.scrollWidth,

      bodyClientWidth: body.clientWidth,

      bodyScrollWidth: body.scrollWidth,
    };
  });
}

async function expectNoHorizontalOverflow(page) {
  await expect
    .poll(
      async () => {
        const metrics = await getOverflowMetrics(page);

        return Math.max(
          metrics.documentScrollWidth - metrics.documentClientWidth,

          metrics.bodyScrollWidth - metrics.bodyClientWidth,
        );
      },
      {
        timeout: TIMEOUTS.transition,
        message:
          "Application must not introduce document-level horizontal overflow",
      },
    )
    .toBeLessThanOrEqual(1);
}

async function expectElementInsideViewport(page, locator) {
  await expect(locator).toBeVisible();

  const box = await locator.boundingBox();

  const viewport = page.viewportSize();

  expect(box).not.toBeNull();

  expect(viewport).not.toBeNull();

  expect(box.x).toBeGreaterThanOrEqual(-1);

  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
}

async function expectDesktopLayout(page) {
  await expect(getSidebar(page)).toBeVisible();

  await expect(getSidebarToggle(page)).toBeVisible();

  await expect(getMobileMenuToggle(page)).toBeHidden();

  await expect(getMobileDrawer(page)).toBeHidden();
}

async function expectMobileLayout(page) {
  await expect(getSidebar(page)).toBeHidden();

  await expect(getMobileMenuToggle(page)).toBeVisible();

  await expect(getSidebarToggle(page)).toBeHidden();
}

/* =========================================================
 * 9. Keyboard and accessibility helpers
 * ======================================================= */

async function getFocusedElementDetails(page) {
  return page.evaluate(() => {
    const element = document.activeElement;

    if (!element) {
      return null;
    }

    return {
      tagName: element.tagName,

      id: element.id,

      role: element.getAttribute("role"),

      label: element.getAttribute("aria-label"),

      testId: element.getAttribute("data-testid"),

      text: element.textContent?.trim(),

      tabIndex: element.tabIndex,
    };
  });
}

async function expectFocusInside(locator) {
  await expect
    .poll(
      () =>
        locator.evaluate((element) => element.contains(document.activeElement)),
      {
        timeout: TIMEOUTS.interaction,
      },
    )
    .toBe(true);
}

async function expectAccessibleControl(locator) {
  await expect(locator).toBeVisible();

  await expect(locator).toBeEnabled();

  await expect(locator).toHaveAccessibleName(/\S/);
}

async function expectMinimumTouchTarget(locator, minimumSize = 44) {
  await expect(locator).toBeVisible();

  const box = await locator.boundingBox();

  expect(box).not.toBeNull();

  expect(box.width).toBeGreaterThanOrEqual(minimumSize - 1);

  expect(box.height).toBeGreaterThanOrEqual(minimumSize - 1);
}

async function focusWithTab(page, locator, maximumAttempts = 50) {
  for (let index = 0; index < maximumAttempts; index += 1) {
    const focused = await locator.evaluate(
      (element) => element === document.activeElement,
    );

    if (focused) {
      return;
    }

    await page.keyboard.press("Tab");
  }

  throw new Error("Target could not be reached through keyboard navigation");
}

/* =========================================================
 * 10. Navigation security helpers
 * ======================================================= */

async function getNavigationLinks(navigation) {
  return navigation.getByRole("link").evaluateAll((elements) =>
    elements.map((element) => ({
      href: element.getAttribute("href"),

      label: element.getAttribute("aria-label") ?? element.textContent?.trim(),

      current: element.getAttribute("aria-current"),
    })),
  );
}

async function expectOnlyRegisteredNavigation(page, navigation) {
  const links = await getNavigationLinks(navigation);

  const currentOrigin = new URL(page.url()).origin;

  const registeredPaths = new Set([ROUTES.dashboard]);

  expect(
    links.length,
    "Navigation must contain the Dashboard link",
  ).toBeGreaterThan(0);

  for (const link of links) {
    expect(link.href).toBeTruthy();

    const target = new URL(link.href, page.url());

    expect(target.origin, `External navigation detected: ${link.href}`).toBe(
      currentOrigin,
    );

    expect(
      registeredPaths.has(target.pathname),
      `Unregistered navigation detected: ${target.pathname}`,
    ).toBe(true);
  }
}

async function expectUpcomingRoutesUnavailable(page, navigation) {
  const links = await getNavigationLinks(navigation);

  const paths = links.map((link) => new URL(link.href, page.url()).pathname);

  for (const route of UPCOMING_ROUTES) {
    expect(
      paths,
      `Upcoming route must not be an active link: ${route}`,
    ).not.toContain(route);
  }
}

/* =========================================================
 * 11. Runtime error monitoring
 * ======================================================= */

const runtimeMonitors = new WeakMap();

function createRuntimeMonitor(page) {
  const errors = [];

  const consoleErrors = [];

  const failedScripts = [];

  const onPageError = (error) => {
    errors.push({
      message: error.message,

      stack: error.stack,
    });
  };

  const onConsole = (message) => {
    if (message.type() === "error") {
      consoleErrors.push({
        message: message.text(),

        location: message.location(),
      });
    }
  };

  const onRequestFailed = (request) => {
    if (request.resourceType() === "script") {
      failedScripts.push({
        url: request.url(),

        failure: request.failure()?.errorText,
      });
    }
  };

  const onResponse = (response) => {
    if (
      response.request().resourceType() === "script" &&
      response.status() >= 400
    ) {
      failedScripts.push({
        url: response.url(),

        status: response.status(),
      });
    }
  };

  page.on("pageerror", onPageError);

  page.on("console", onConsole);

  page.on("requestfailed", onRequestFailed);

  page.on("response", onResponse);

  return {
    errors,

    consoleErrors,

    failedScripts,

    dispose() {
      page.off("pageerror", onPageError);

      page.off("console", onConsole);

      page.off("requestfailed", onRequestFailed);

      page.off("response", onResponse);
    },
  };
}

/* =========================================================
 * 12. Test lifecycle
 * ======================================================= */

test.describe.configure({
  mode: "parallel",
});

test.beforeEach(async ({ page }) => {
  const monitor = createRuntimeMonitor(page);

  runtimeMonitors.set(page, monitor);

  await page.emulateMedia({
    reducedMotion: "reduce",
  });
});

test.afterEach(async ({ page }, testInfo) => {
  const monitor = runtimeMonitors.get(page);

  if (!monitor) {
    return;
  }

  try {
    const diagnostics = {
      project: testInfo.project.name,

      browser: page.context().browser()?.browserType().name(),

      url: page.url(),

      errors: monitor.errors,

      consoleErrors: monitor.consoleErrors,

      failedScripts: monitor.failedScripts,
    };

    await testInfo.attach("application-runtime-diagnostics", {
      body: JSON.stringify(diagnostics, null, 2),

      contentType: "application/json",
    });

    if (testInfo.status !== testInfo.expectedStatus) {
      if (!page.isClosed()) {
        await testInfo.attach("application-shell-failure", {
          body: await page.screenshot({
            fullPage: true,
          }),

          contentType: "image/png",
        });
      }
    }

    expect
      .soft(monitor.errors, "Uncaught application runtime errors")
      .toEqual([]);

    expect.soft(monitor.consoleErrors, "Browser console errors").toEqual([]);

    expect
      .soft(monitor.failedScripts, "Failed JavaScript resource requests")
      .toEqual([]);
  } finally {
    monitor.dispose();

    runtimeMonitors.delete(page);
  }
});

/* =========================================================
 * 13. Application initialization
 * ======================================================= */

test.describe("Application shell — initialization", () => {
  test("loads the root route and redirects to Dashboard", async ({ page }) => {
    await openRoot(page);

    await expect(page).toHaveURL(createPathPattern(ROUTES.dashboard));
  });

  test("loads Dashboard directly", async ({ page }) => {
    await openDashboard(page);

    await expect(getApplication(page)).toHaveCount(1);

    await expect(getLayout(page)).toHaveCount(1);
  });

  test("mounts the application successfully", async ({ page }) => {
    await openDashboard(page);

    await expect(page.locator("html")).toHaveAttribute(
      "data-jewelcad-mounted",
      "true",
    );
  });

  test("renders a single Header and content container", async ({ page }) => {
    await openDashboard(page);

    await expect(getHeader(page)).toHaveCount(1);

    await expect(getContent(page)).toHaveCount(1);
  });

  test("sets the application document title", async ({ page }) => {
    await openDashboard(page);

    await expect(page).toHaveTitle(/JewelCAD/i);

    await expect(page).toHaveTitle(/Dashboard/i);
  });

  test("removes the route loading indicator after initialization", async ({
    page,
  }) => {
    await openDashboard(page);

    await expect(page.getByTestId(TEST_IDS.routeLoader)).toHaveCount(0);
  });

  test("renders the application brand", async ({ page }) => {
    await openDashboard(page);

    await expect(getHeader(page)).toContainText(/JewelCAD/i);
  });
});

/* =========================================================
 * 14. Desktop application shell
 * ======================================================= */

test.describe("Application shell — desktop layout", () => {
  test.beforeEach(async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });
  });

  test("renders desktop navigation", async ({ page }) => {
    await expectDesktopLayout(page);
  });

  test("renders the active Dashboard navigation item", async ({ page }) => {
    const link = getDashboardLink(page);

    await expect(link).toBeVisible();

    await expect(link).toHaveAttribute("href", ROUTES.dashboard);

    await expect(link).toHaveAttribute("aria-current", "page");
  });

  test("keeps the Header within the viewport", async ({ page }) => {
    await expectElementInsideViewport(page, getHeader(page));
  });

  test("keeps the Sidebar within the viewport", async ({ page }) => {
    await expectElementInsideViewport(page, getSidebar(page));
  });

  test("keeps content within the viewport", async ({ page }) => {
    await expectElementInsideViewport(page, getContent(page));
  });

  test("does not introduce horizontal overflow", async ({ page }) => {
    await expectNoHorizontalOverflow(page);
  });

  test("renders Sidebar and content without horizontal overlap", async ({
    page,
  }) => {
    const sidebar = await getSidebar(page).boundingBox();

    const content = await getContent(page).boundingBox();

    expect(sidebar).not.toBeNull();

    expect(content).not.toBeNull();

    expect(content.x).toBeGreaterThanOrEqual(sidebar.x + sidebar.width - 1);
  });
});

/* =========================================================
 * 15. Sidebar collapse and expansion
 * ======================================================= */

test.describe("Application shell — Sidebar state", () => {
  test.beforeEach(async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await ensureSidebarExpanded(page);
  });

  test("uses the centralized expanded Sidebar width", async ({ page }) => {
    await expectSidebarWidth(page, APPLICATION.sidebarExpandedWidth);
  });

  test("collapses the Sidebar through Header controls", async ({ page }) => {
    await collapseSidebar(page);
  });

  test("expands a collapsed Sidebar", async ({ page }) => {
    await collapseSidebar(page);

    await expandSidebar(page);
  });

  test("preserves Dashboard navigation when collapsed", async ({ page }) => {
    await collapseSidebar(page);

    await expect(getDashboardLink(page)).toBeVisible();

    await expect(getDashboardLink(page)).toHaveAccessibleName(
      ACCESSIBLE_NAMES.dashboard,
    );
  });

  test("preserves the current route when collapsing", async ({ page }) => {
    const initialUrl = page.url();

    await collapseSidebar(page);

    expect(page.url()).toBe(initialUrl);
  });

  test("preserves the current route when expanding", async ({ page }) => {
    await collapseSidebar(page);

    const initialUrl = page.url();

    await expandSidebar(page);

    expect(page.url()).toBe(initialUrl);
  });

  test("increases available content width when collapsed", async ({ page }) => {
    const expandedContent = await getContent(page).boundingBox();

    expect(expandedContent).not.toBeNull();

    await collapseSidebar(page);

    await expect
      .poll(async () => {
        const collapsedContent = await getContent(page).boundingBox();

        return collapsedContent?.width ?? 0;
      })
      .toBeGreaterThan(expandedContent.width);
  });

  test("does not introduce overflow after repeated toggling", async ({
    page,
  }) => {
    for (let index = 0; index < 3; index += 1) {
      await collapseSidebar(page);

      await expectNoHorizontalOverflow(page);

      await expandSidebar(page);

      await expectNoHorizontalOverflow(page);
    }
  });

  test("supports keyboard activation of the Sidebar toggle", async ({
    page,
  }) => {
    await getSidebarToggle(page).focus();

    await page.keyboard.press("Enter");

    await expectSidebarWidth(page, APPLICATION.sidebarCollapsedWidth);

    await page.keyboard.press("Space");

    await expectSidebarWidth(page, APPLICATION.sidebarExpandedWidth);
  });
});

/* =========================================================
 * 16. Sidebar preference persistence
 * ======================================================= */

test.describe("Application shell — Sidebar persistence", () => {
  test("stores the collapsed preference", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await collapseSidebar(page);

    await expect.poll(() => getSidebarPreference(page)).not.toBeNull();
  });

  test("restores collapsed Sidebar after page reload", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await collapseSidebar(page);

    const preference = await getSidebarPreference(page);

    expect(preference).not.toBeNull();

    await reloadDashboard(page);

    await expectSidebarWidth(page, APPLICATION.sidebarCollapsedWidth);

    expect(await getSidebarPreference(page)).toBe(preference);
  });

  test("restores expanded Sidebar after page reload", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await collapseSidebar(page);

    await expandSidebar(page);

    await reloadDashboard(page);

    await expectSidebarWidth(page, APPLICATION.sidebarExpandedWidth);
  });

  test("handles corrupted Sidebar preference safely", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await page.evaluate(
      (key) => {
        localStorage.setItem(key, "{invalid-json");
      },

      APPLICATION.storageKey,
    );

    await reloadDashboard(page);

    await expectSidebarWidth(page, APPLICATION.sidebarExpandedWidth);
  });

  test("preserves desktop preference across mobile viewport changes", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await collapseSidebar(page);

    await page.setViewportSize(VIEWPORTS.mobile);

    await expectMobileLayout(page);

    await page.setViewportSize(VIEWPORTS.desktop);

    await expectDesktopLayout(page);

    await expectSidebarWidth(page, APPLICATION.sidebarCollapsedWidth);
  });
});

/* =========================================================
 * 17. Responsive viewport matrix
 * ======================================================= */

test.describe("Application shell — responsive viewport matrix", () => {
  const viewports = [
    {
      name: "small mobile",
      ...VIEWPORTS.smallMobile,
    },

    {
      name: "mobile",
      ...VIEWPORTS.mobile,
    },

    {
      name: "large mobile",
      ...VIEWPORTS.largeMobile,
    },

    {
      name: "tablet",
      ...VIEWPORTS.tablet,
    },

    {
      name: "desktop breakpoint below",
      width: 899,
      height: 900,
    },

    {
      name: "desktop breakpoint",
      width: 900,
      height: 900,
    },

    {
      name: "desktop",
      ...VIEWPORTS.desktop,
    },

    {
      name: "large desktop",
      ...VIEWPORTS.largeDesktop,
    },
  ];

  for (const viewport of viewports) {
    test(`renders correctly at ${viewport.name} — ${viewport.width}px`, async ({
      page,
    }) => {
      await openDashboard(page, {
        viewport: {
          width: viewport.width,

          height: viewport.height,
        },
      });

      if (viewport.width >= APPLICATION.desktopBreakpoint) {
        await expectDesktopLayout(page);
      } else {
        await expectMobileLayout(page);
      }

      await expectElementInsideViewport(page, getHeader(page));

      await expectElementInsideViewport(page, getContent(page));

      await expectNoHorizontalOverflow(page);

      await expectCurrentPath(page, ROUTES.dashboard);
    });
  }

  test("preserves application state during desktop-to-mobile resizing", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    const initialUrl = page.url();

    await page.setViewportSize(VIEWPORTS.mobile);

    await expectMobileLayout(page);

    await expectNoHorizontalOverflow(page);

    expect(page.url()).toBe(initialUrl);

    await page.setViewportSize(VIEWPORTS.desktop);

    await expectDesktopLayout(page);

    expect(page.url()).toBe(initialUrl);
  });
});

/* =========================================================
 * 18. Mobile drawer rendering
 * ======================================================= */

test.describe("Application shell — MobileDrawer", () => {
  test.beforeEach(async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });
  });

  test("does not display the desktop Sidebar", async ({ page }) => {
    await expectMobileLayout(page);
  });

  test("starts with the mobile drawer closed", async ({ page }) => {
    await expectMobileDrawerClosed(page);
  });

  test("opens through the Header menu button", async ({ page }) => {
    await openMobileDrawer(page);

    await expect(getMobileNavigation(page)).toBeVisible();
  });

  test("renders Dashboard inside the mobile navigation", async ({ page }) => {
    await openMobileDrawer(page);

    await expect(
      getMobileNavigation(page).getByRole("link", {
        name: ACCESSIBLE_NAMES.dashboard,
      }),
    ).toBeVisible();
  });

  test("renders a single visible drawer", async ({ page }) => {
    await openMobileDrawer(page);

    await expect(getMobileDrawer(page)).toHaveCount(1);
  });

  test("keeps drawer geometry within the viewport", async ({ page }) => {
    await openMobileDrawer(page);

    await expectDrawerInsideViewport(page);
  });

  test("closes through Escape", async ({ page }) => {
    await openMobileDrawer(page);

    await closeMobileDrawerWithEscape(page);
  });

  test("closes through a backdrop click", async ({ page }) => {
    await openMobileDrawer(page);

    await closeMobileDrawerWithBackdrop(page);
  });

  test("closes after selecting the registered Dashboard route", async ({
    page,
  }) => {
    await openMobileDrawer(page);

    await getMobileNavigation(page)
      .getByRole("link", {
        name: ACCESSIBLE_NAMES.dashboard,
      })
      .click();

    await expectMobileDrawerClosed(page);

    await expectCurrentPath(page, ROUTES.dashboard);
  });

  test("closes when switching to desktop mode", async ({ page }) => {
    await openMobileDrawer(page);

    await page.setViewportSize(VIEWPORTS.desktop);

    await expectMobileDrawerClosed(page);

    await expectDesktopLayout(page);
  });

  test("does not reopen automatically after returning to mobile", async ({
    page,
  }) => {
    await openMobileDrawer(page);

    await page.setViewportSize(VIEWPORTS.desktop);

    await expectMobileDrawerClosed(page);

    await page.setViewportSize(VIEWPORTS.mobile);

    await expectMobileLayout(page);

    await expectMobileDrawerClosed(page);
  });

  test("does not persist the open drawer after reload", async ({ page }) => {
    await openMobileDrawer(page);

    await reloadDashboard(page);

    await expectMobileDrawerClosed(page);
  });

  test("does not introduce horizontal overflow when open", async ({ page }) => {
    await openMobileDrawer(page);

    await expectNoHorizontalOverflow(page);
  });

  test("supports repeated opening and closing", async ({ page }) => {
    for (let index = 0; index < 3; index += 1) {
      await openMobileDrawer(page);

      await closeMobileDrawerWithEscape(page);
    }
  });
});

/* =========================================================
 * 19. Mobile drawer responsive geometry
 * ======================================================= */

test.describe("Application shell — MobileDrawer dimensions", () => {
  const widths = [320, 360, 390, 430, 600, 768, 899];

  for (const width of widths) {
    test(`keeps the drawer within a ${width}px viewport`, async ({ page }) => {
      await openDashboard(page, {
        viewport: {
          width,
          height: 844,
        },
      });

      await openMobileDrawer(page);

      await expectDrawerInsideViewport(page);

      await expectNoHorizontalOverflow(page);

      await closeMobileDrawerWithEscape(page);
    });
  }
});

/* =========================================================
 * 20. Centralized Material UI theme
 * ======================================================= */

test.describe("Application shell — centralized theme", () => {
  test.beforeEach(async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });
  });

  test("publishes centralized theme metadata", async ({ page }) => {
    const state = await getThemeState(page);

    expect(["light", "dark", "system"]).toContain(state.mode);

    expect(["light", "dark"]).toContain(state.resolvedMode);

    expect(state.themeVersion).toBeTruthy();
  });

  test("provides an accessible theme switcher", async ({ page }) => {
    await expectAccessibleControl(getThemeSwitcher(page));
  });

  test("switches to light mode", async ({ page }) => {
    await selectTheme(page, THEME_MODES.light);

    await expectTheme(page, "light");
  });

  test("switches to dark mode", async ({ page }) => {
    await selectTheme(page, THEME_MODES.dark);

    await expectTheme(page, "dark");
  });

  test("updates actual application surface colors", async ({ page }) => {
    await selectTheme(page, THEME_MODES.light);

    const lightColors = await getSurfaceColors(page);

    await selectTheme(page, THEME_MODES.dark);

    await expect.poll(() => getSurfaceColors(page)).not.toEqual(lightColors);

    const darkColors = await getSurfaceColors(page);

    expect(darkColors.body.background).not.toBe(lightColors.body.background);
  });

  test("preserves the current route during theme changes", async ({ page }) => {
    const initialUrl = page.url();

    await selectTheme(page, "light");

    await selectTheme(page, "dark");

    expect(page.url()).toBe(initialUrl);
  });

  test("preserves collapsed Sidebar during theme changes", async ({ page }) => {
    await collapseSidebar(page);

    await selectTheme(page, "light");

    await expectSidebarWidth(page, APPLICATION.sidebarCollapsedWidth);

    await selectTheme(page, "dark");

    await expectSidebarWidth(page, APPLICATION.sidebarCollapsedWidth);
  });

  test("does not introduce horizontal overflow in either theme", async ({
    page,
  }) => {
    await selectTheme(page, "light");

    await expectNoHorizontalOverflow(page);

    await selectTheme(page, "dark");

    await expectNoHorizontalOverflow(page);
  });
});

/* =========================================================
 * 21. System theme integration
 * ======================================================= */

test.describe("Application shell — system theme", () => {
  test("resolves system mode to light", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,

      colorScheme: "light",
    });

    await selectTheme(page, "system");

    await expectTheme(page, "system", "light");
  });

  test("resolves system mode to dark", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,

      colorScheme: "dark",
    });

    await selectTheme(page, "system");

    await expectTheme(page, "system", "dark");
  });

  test("reacts to operating system color scheme changes", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,

      colorScheme: "light",
    });

    await selectTheme(page, "system");

    await expectTheme(page, "system", "light");

    await page.emulateMedia({
      colorScheme: "dark",
    });

    await expectTheme(page, "system", "dark");

    await page.emulateMedia({
      colorScheme: "light",
    });

    await expectTheme(page, "system", "light");
  });

  test("does not override explicit light mode when system becomes dark", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,

      colorScheme: "light",
    });

    await selectTheme(page, "light");

    await page.emulateMedia({
      colorScheme: "dark",
    });

    await expectTheme(page, "light", "light");
  });

  test("does not override explicit dark mode when system becomes light", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,

      colorScheme: "dark",
    });

    await selectTheme(page, "dark");

    await page.emulateMedia({
      colorScheme: "light",
    });

    await expectTheme(page, "dark", "dark");
  });
});

/* =========================================================
 * 22. Theme persistence
 * ======================================================= */

test.describe("Application shell — theme persistence", () => {
  for (const mode of ["light", "dark"]) {
    test(`restores ${mode} mode after reload`, async ({ page }) => {
      await openDashboard(page, {
        viewport: VIEWPORTS.desktop,
      });

      await selectTheme(page, mode);

      await reloadDashboard(page);

      await expectTheme(page, mode);
    });
  }

  test("restores system mode after reload", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,

      colorScheme: "dark",
    });

    await selectTheme(page, "system");

    await reloadDashboard(page);

    await expectTheme(page, "system", "dark");
  });

  test("preserves theme preference during responsive layout changes", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await selectTheme(page, "light");

    await page.setViewportSize(VIEWPORTS.mobile);

    await expectTheme(page, "light");

    await page.setViewportSize(VIEWPORTS.desktop);

    await expectTheme(page, "light");
  });

  test("preserves theme and Sidebar preferences together", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await selectTheme(page, "light");

    await collapseSidebar(page);

    await reloadDashboard(page);

    await expectTheme(page, "light");

    await expectSidebarWidth(page, APPLICATION.sidebarCollapsedWidth);
  });
});

/* =========================================================
 * 23. Reduced motion
 * ======================================================= */

test.describe("Application shell — reduced motion", () => {
  test("recognizes reduced-motion system preference", async ({ page }) => {
    await openDashboard(page, {
      reducedMotion: "reduce",
    });

    await expect(page.locator("html")).toHaveAttribute(
      "data-reduced-motion",
      "true",
    );
  });

  test("supports ordinary motion preference", async ({ page }) => {
    await openDashboard(page, {
      reducedMotion: "no-preference",
    });

    await expect(page.locator("html")).toHaveAttribute(
      "data-reduced-motion",
      "false",
    );
  });

  test("reacts to runtime reduced-motion preference changes", async ({
    page,
  }) => {
    await openDashboard(page, {
      reducedMotion: "no-preference",
    });

    await page.emulateMedia({
      reducedMotion: "reduce",
    });

    await expect(page.locator("html")).toHaveAttribute(
      "data-reduced-motion",
      "true",
    );
  });

  test("keeps Sidebar controls functional with reduced motion", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,

      reducedMotion: "reduce",
    });

    await collapseSidebar(page);

    await expandSidebar(page);
  });

  test("keeps MobileDrawer functional with reduced motion", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,

      reducedMotion: "reduce",
    });

    await openMobileDrawer(page);

    await closeMobileDrawerWithEscape(page);
  });
});

/* =========================================================
 * 24. Global search
 * ======================================================= */

test.describe("Application shell — global search", () => {
  test.beforeEach(async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });
  });

  test("renders an accessible search trigger", async ({ page }) => {
    await expectAccessibleControl(getSearchTrigger(page));
  });

  test("opens the global search dialog", async ({ page }) => {
    await openGlobalSearch(page);
  });

  test("focuses the search input automatically", async ({ page }) => {
    await openGlobalSearch(page);

    await expect(getSearchInput(page)).toBeFocused();
  });

  test("finds the registered Dashboard route", async ({ page }) => {
    await openGlobalSearch(page);

    await searchApplication(page, "Dashboard");

    const result = await getDashboardSearchResult(page);

    await expect(result).toBeVisible();
  });

  test("supports case-insensitive searching", async ({ page }) => {
    await openGlobalSearch(page);

    await searchApplication(page, "dAsHbOaRd");

    await expect(await getDashboardSearchResult(page)).toBeVisible();
  });

  test("supports partial Dashboard search terms", async ({ page }) => {
    await openGlobalSearch(page);

    await searchApplication(page, "dash");

    await expect(await getDashboardSearchResult(page)).toBeVisible();
  });

  test("does not return Dashboard for an unrelated query", async ({ page }) => {
    await openGlobalSearch(page);

    await searchApplication(page, "zzzz-no-matching-route-9999");

    await expect(await getDashboardSearchResult(page)).toBeHidden();
  });

  test("does not expose unavailable CAD workspace as a selectable result", async ({
    page,
  }) => {
    await openGlobalSearch(page);

    await searchApplication(page, "CAD Workspace");

    const dialog = getSearchDialog(page);

    const result = dialog
      .getByRole("option", {
        name: /CAD Workspace/i,
      })
      .or(
        dialog.getByRole("button", {
          name: /CAD Workspace/i,
        }),
      )
      .or(
        dialog.getByRole("link", {
          name: /CAD Workspace/i,
        }),
      );

    await expect(result).toHaveCount(0);
  });

  test("navigates using a registered search result", async ({ page }) => {
    await openGlobalSearch(page);

    await searchApplication(page, "Dashboard");

    const result = await getDashboardSearchResult(page);

    await result.click();

    await expect(getSearchDialog(page)).toBeHidden();

    await expectCurrentPath(page, ROUTES.dashboard);
  });

  test("closes search using Escape", async ({ page }) => {
    await openGlobalSearch(page);

    await closeGlobalSearch(page);
  });

  test("restores focus to the search trigger", async ({ page }) => {
    const trigger = getSearchTrigger(page);

    await trigger.focus();

    await openGlobalSearch(page);

    await closeGlobalSearch(page);

    await expect(trigger).toBeFocused();
  });

  test("does not change the current route when search is dismissed", async ({
    page,
  }) => {
    const initialUrl = page.url();

    await openGlobalSearch(page);

    await searchApplication(page, "Dashboard");

    await closeGlobalSearch(page);

    expect(page.url()).toBe(initialUrl);
  });
});

/* =========================================================
 * 25. Global keyboard shortcuts
 * ======================================================= */

test.describe("Application shell — keyboard shortcuts", () => {
  test.beforeEach(async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });
  });

  test("opens global search using Control+K", async ({ page }) => {
    await openGlobalSearchWithShortcut(page, "Control+k");
  });

  test("opens global search using Meta+K", async ({ page }) => {
    await openGlobalSearchWithShortcut(page, "Meta+k");
  });

  test("does not open duplicate search dialogs", async ({ page }) => {
    await openGlobalSearchWithShortcut(page);

    await page.keyboard.press("Control+k");

    await expect(getSearchDialog(page)).toHaveCount(1);
  });

  test("supports keyboard-only search dismissal", async ({ page }) => {
    await openGlobalSearchWithShortcut(page);

    await page.keyboard.press("Escape");

    await expect(getSearchDialog(page)).toBeHidden();
  });

  test("supports keyboard selection of Dashboard search result", async ({
    page,
  }) => {
    await openGlobalSearchWithShortcut(page);

    await searchApplication(page, "Dashboard");

    const result = await getDashboardSearchResult(page);

    await expect(result).toBeVisible();

    await page.keyboard.press("ArrowDown");

    await page.keyboard.press("Enter");

    await expect(getSearchDialog(page)).toBeHidden();

    await expectCurrentPath(page, ROUTES.dashboard);
  });
});

/* =========================================================
 * 26. Registered navigation
 * ======================================================= */

test.describe("Application shell — registered navigation", () => {
  test("exposes only implemented desktop navigation routes", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await expectOnlyRegisteredNavigation(page, getDesktopNavigation(page));
  });

  test("exposes only implemented mobile navigation routes", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    await openMobileDrawer(page);

    await expectOnlyRegisteredNavigation(page, getMobileNavigation(page));
  });

  test("does not expose the 404 page as a Sidebar link", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    const links = await getNavigationLinks(getDesktopNavigation(page));

    expect(links.map((link) => link.href)).not.toContain(ROUTES.notFound);
  });

  test("does not navigate to external URLs through Sidebar items", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    const origin = new URL(page.url()).origin;

    await getDashboardLink(page).click();

    await expectCurrentPath(page, ROUTES.dashboard);

    expect(new URL(page.url()).origin).toBe(origin);
  });

  test("maintains Dashboard active state after reload", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await reloadDashboard(page);

    await expect(getDashboardLink(page)).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});

/* =========================================================
 * 27. Upcoming and unavailable modules
 * ======================================================= */

test.describe("Application shell — unavailable modules", () => {
  test("does not expose upcoming desktop modules as active links", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await expectUpcomingRoutesUnavailable(page, getDesktopNavigation(page));
  });

  test("does not expose upcoming mobile modules as active links", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    await openMobileDrawer(page);

    await expectUpcomingRoutesUnavailable(page, getMobileNavigation(page));
  });

  test("prevents navigation through disabled Sidebar items", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    const disabledItems = getDesktopNavigation(page).locator(
      '[aria-disabled="true"]',
    );

    await expect.poll(() => disabledItems.count()).toBeGreaterThan(0);

    const item = disabledItems.first();

    await expect(item).toBeVisible();

    await expect(item).not.toHaveAttribute("href", /.+/);

    const initialUrl = page.url();

    await item.evaluate((element) => {
      element.click();
    });

    expect(page.url()).toBe(initialUrl);
  });

  test("does not treat unavailable modules as implemented search results", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await openGlobalSearch(page);

    await searchApplication(page, "Manufacturing");

    const result = getSearchDialog(page).getByRole("option", {
      name: /Manufacturing/i,
    });

    await expect(result).toHaveCount(0);
  });
});

/* =========================================================
 * 28. Route query and hash handling
 * ======================================================= */

test.describe("Application shell — URL state", () => {
  test("preserves Dashboard query parameters", async ({ page }) => {
    await page.goto(ROUTES.dashboardWithQuery);

    await waitForDashboard(page);

    expect(new URL(page.url()).searchParams.get("source")).toBe("e2e");
  });

  test("preserves Dashboard hash fragments", async ({ page }) => {
    await page.goto(ROUTES.dashboardWithHash);

    await waitForDashboard(page);

    expect(new URL(page.url()).hash).toBe("#overview");
  });

  test("preserves query parameters after reload", async ({ page }) => {
    await page.goto(ROUTES.dashboardWithQuery);

    await waitForDashboard(page);

    await reloadDashboard(page);

    expect(new URL(page.url()).searchParams.get("source")).toBe("e2e");
  });

  test("keeps Dashboard active when query parameters are present", async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);

    await page.goto(ROUTES.dashboardWithQuery);

    await waitForDashboard(page);

    await expect(getDashboardLink(page)).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});

/* =========================================================
 * 29. Browser history
 * ======================================================= */

test.describe("Application shell — browser history", () => {
  test("supports browser back navigation from the 404 route", async ({
    page,
  }) => {
    await openDashboard(page);

    await openUnknownRoute(page);

    await page.goBack({
      waitUntil: "domcontentloaded",
    });

    await waitForDashboard(page);
  });

  test("supports browser forward navigation", async ({ page }) => {
    await openDashboard(page);

    await openUnknownRoute(page);

    await page.goBack({
      waitUntil: "domcontentloaded",
    });

    await waitForDashboard(page);

    await page.goForward({
      waitUntil: "domcontentloaded",
    });

    await expect(
      page
        .getByRole("heading", {
          name: ACCESSIBLE_NAMES.notFound,
        })
        .first(),
    ).toBeVisible();
  });

  test("preserves browser history during Sidebar toggles", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    const initialLength = await page.evaluate(() => history.length);

    await collapseSidebar(page);

    await expandSidebar(page);

    expect(await page.evaluate(() => history.length)).toBe(initialLength);
  });

  test("preserves browser history during theme changes", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    const initialLength = await page.evaluate(() => history.length);

    await selectTheme(page, "light");

    await selectTheme(page, "dark");

    expect(await page.evaluate(() => history.length)).toBe(initialLength);
  });

  test("does not create history entries when opening or closing search", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    const initialLength = await page.evaluate(() => history.length);

    await openGlobalSearch(page);

    await closeGlobalSearch(page);

    expect(await page.evaluate(() => history.length)).toBe(initialLength);
  });

  test("does not create history entries when opening or closing the mobile drawer", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    const initialLength = await page.evaluate(() => history.length);

    await openMobileDrawer(page);

    await closeMobileDrawerWithEscape(page);

    expect(await page.evaluate(() => history.length)).toBe(initialLength);
  });
});

/* =========================================================
 * 30. Not-found handling
 * ======================================================= */

test.describe("Application shell — 404 handling", () => {
  test("renders the explicit 404 page", async ({ page }) => {
    await page.goto(ROUTES.notFound);

    await waitForApplication(page);

    await expect(
      page
        .getByRole("heading", {
          name: ACCESSIBLE_NAMES.notFound,
        })
        .first(),
    ).toBeVisible();
  });

  test("renders the wildcard 404 page", async ({ page }) => {
    await openUnknownRoute(page);
  });

  test("preserves the unknown URL", async ({ page }) => {
    await openUnknownRoute(page);

    await expectCurrentPath(page, ROUTES.unknown);
  });

  test("does not render the standard AppLayout on the 404 page", async ({
    page,
  }) => {
    await openUnknownRoute(page);

    await expect(getLayout(page)).toHaveCount(0);
  });

  test("returns to Dashboard from the 404 page", async ({ page }) => {
    await openUnknownRoute(page);

    await returnToDashboard(page);
  });

  test("renders the 404 page after direct browser refresh", async ({
    page,
  }) => {
    await openUnknownRoute(page);

    await page.reload({
      waitUntil: "domcontentloaded",
    });

    await expect(
      page
        .getByRole("heading", {
          name: ACCESSIBLE_NAMES.notFound,
        })
        .first(),
    ).toBeVisible();
  });

  test("renders the 404 page on mobile", async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.mobile);

    await openUnknownRoute(page);

    await expectNoHorizontalOverflow(page);
  });

  test("preserves theme preference when returning from 404", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await selectTheme(page, "light");

    await openUnknownRoute(page);

    await returnToDashboard(page);

    await expectTheme(page, "light");
  });
});

/* =========================================================
 * 31. Footer integration
 *
 * Standard Dashboard currently uses showFooter=false.
 * These tests respect the existing production configuration.
 * They do not enable a Footer through test-only application
 * changes or register a fake workspace route.
 * ======================================================= */

test.describe("Application shell — Footer integration", () => {
  test("preserves the standard Dashboard Footer visibility policy", async ({
    page,
  }) => {
    await openDashboard(page);

    await expect(getFooter(page)).toBeHidden();
  });

  test("does not introduce a duplicate Footer", async ({ page }) => {
    await openDashboard(page);

    expect(await getFooter(page).count()).toBeLessThanOrEqual(1);
  });

  test("does not introduce a Footer on the standalone 404 page", async ({
    page,
  }) => {
    await openUnknownRoute(page);

    await expect(getFooter(page)).toHaveCount(0);
  });

  test("preserves Footer visibility during responsive resizing", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await expect(getFooter(page)).toBeHidden();

    await page.setViewportSize(VIEWPORTS.mobile);

    await expect(getFooter(page)).toBeHidden();
  });
});

/* =========================================================
 * 32. Keyboard accessibility
 * ======================================================= */

test.describe("Application shell — keyboard accessibility", () => {
  test("provides an accessible desktop Sidebar toggle", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await expectAccessibleControl(getSidebarToggle(page));
  });

  test("provides an accessible mobile navigation toggle", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    await expectAccessibleControl(getMobileMenuToggle(page));
  });

  test("provides an accessible Dashboard navigation link", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await expect(getDashboardLink(page)).toHaveAccessibleName(
      ACCESSIBLE_NAMES.dashboard,
    );
  });

  test("reaches the Sidebar toggle through Tab navigation", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await focusWithTab(page, getSidebarToggle(page));

    await expect(getSidebarToggle(page)).toBeFocused();
  });

  test("reaches Dashboard navigation through Tab", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await focusWithTab(page, getDashboardLink(page));

    await expect(getDashboardLink(page)).toBeFocused();
  });

  test("activates Dashboard navigation through Enter", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await getDashboardLink(page).focus();

    await page.keyboard.press("Enter");

    await expectCurrentPath(page, ROUTES.dashboard);
  });

  test("opens the mobile drawer through keyboard activation", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    await getMobileMenuToggle(page).focus();

    await page.keyboard.press("Enter");

    await expect(getMobileDrawer(page)).toBeVisible();

    await closeMobileDrawerWithEscape(page);
  });

  test("provides the minimum mobile menu touch target", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    await expectMinimumTouchTarget(getMobileMenuToggle(page), 44);
  });

  test("provides the minimum mobile Dashboard navigation touch target", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    await openMobileDrawer(page);

    await expectMinimumTouchTarget(
      getMobileNavigation(page).getByRole("link", {
        name: ACCESSIBLE_NAMES.dashboard,
      }),
      44,
    );
  });
});

/* =========================================================
 * 33. Skip navigation
 * ======================================================= */

test.describe("Application shell — skip navigation", () => {
  test("provides a skip-to-content link", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await expect(getSkipNavigationLink(page)).toBeAttached();
  });

  test("makes skip navigation reachable through the keyboard", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await focusWithTab(page, getSkipNavigationLink(page), 10);

    await expect(getSkipNavigationLink(page)).toBeFocused();
  });

  test("moves focus to application content", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    const skipLink = getSkipNavigationLink(page);

    await skipLink.focus();

    await page.keyboard.press("Enter");

    await expectFocusInside(getContent(page));
  });

  test("preserves the registered route when skipping navigation", async ({
    page,
  }) => {
    await openDashboard(page);

    await getSkipNavigationLink(page).focus();

    await page.keyboard.press("Enter");

    await expectCurrentPath(page, ROUTES.dashboard);
  });
});

/* =========================================================
 * 34. Mobile drawer focus management
 * ======================================================= */

test.describe("Application shell — drawer focus management", () => {
  test.beforeEach(async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });
  });

  test("moves focus into the opened drawer", async ({ page }) => {
    await openMobileDrawer(page);

    await expectFocusInside(getMobileDrawer(page));
  });

  test("keeps Tab focus within the open drawer", async ({ page }) => {
    await openMobileDrawer(page);

    for (let index = 0; index < 12; index += 1) {
      await page.keyboard.press("Tab");

      await expectFocusInside(getMobileDrawer(page));
    }
  });

  test("keeps reverse Tab focus within the open drawer", async ({ page }) => {
    await openMobileDrawer(page);

    for (let index = 0; index < 8; index += 1) {
      await page.keyboard.press("Shift+Tab");

      await expectFocusInside(getMobileDrawer(page));
    }
  });

  test("restores focus after closing with Escape", async ({ page }) => {
    const trigger = getMobileMenuToggle(page);

    await trigger.focus();

    await page.keyboard.press("Enter");

    await expect(getMobileDrawer(page)).toBeVisible();

    await closeMobileDrawerWithEscape(page);

    await expect(trigger).toBeFocused();
  });

  test("restores focus after backdrop dismissal", async ({ page }) => {
    const trigger = getMobileMenuToggle(page);

    await trigger.focus();

    await openMobileDrawer(page);

    await closeMobileDrawerWithBackdrop(page);

    await expect(trigger).toBeFocused();
  });

  test("does not leave focus inside a hidden drawer", async ({ page }) => {
    await openMobileDrawer(page);

    await closeMobileDrawerWithEscape(page);

    const focus = await getFocusedElementDetails(page);

    expect(focus).not.toBeNull();

    expect(focus.testId).toBe(TEST_IDS.mobileMenuToggle);
  });
});

/* =========================================================
 * 35. Search dialog focus management
 * ======================================================= */

test.describe("Application shell — search focus management", () => {
  test.beforeEach(async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });
  });

  test("moves focus directly to the search input", async ({ page }) => {
    await openGlobalSearch(page);

    await expect(getSearchInput(page)).toBeFocused();
  });

  test("keeps Tab focus inside the search dialog", async ({ page }) => {
    await openGlobalSearch(page);

    await searchApplication(page, "Dashboard");

    for (let index = 0; index < 8; index += 1) {
      await page.keyboard.press("Tab");

      await expectFocusInside(getSearchDialog(page));
    }
  });

  test("keeps reverse Tab focus inside the search dialog", async ({ page }) => {
    await openGlobalSearch(page);

    for (let index = 0; index < 6; index += 1) {
      await page.keyboard.press("Shift+Tab");

      await expectFocusInside(getSearchDialog(page));
    }
  });

  test("restores focus to the originating search trigger", async ({ page }) => {
    const trigger = getSearchTrigger(page);

    await trigger.focus();

    await page.keyboard.press("Enter");

    await expect(getSearchDialog(page)).toBeVisible();

    await closeGlobalSearch(page);

    await expect(trigger).toBeFocused();
  });
});

/* =========================================================
 * 36. Mobile browser interactions
 * ======================================================= */

test.describe("Application shell — touch interactions", () => {
  test("opens and closes mobile navigation using touch", async ({
    page,
  }, testInfo) => {
    const hasTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);

    test.skip(
      !hasTouch,
      `Requires a touch-enabled Playwright project: ${testInfo.project.name}`,
    );

    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    await getMobileMenuToggle(page).tap();

    await expect(getMobileDrawer(page)).toBeVisible();

    await getMobileNavigation(page)
      .getByRole("link", {
        name: ACCESSIBLE_NAMES.dashboard,
      })
      .tap();

    await expectMobileDrawerClosed(page);
  });

  test("supports touch navigation in collapsed mobile layout", async ({
    page,
  }) => {
    const hasTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);

    test.skip(!hasTouch, "Requires a touch-enabled browser context");

    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    await getMobileMenuToggle(page).tap();

    await expectDrawerInsideViewport(page);

    await expectNoHorizontalOverflow(page);
  });
});

/* =========================================================
 * 37. Runtime security regression
 * ======================================================= */

test.describe("Application shell — security regression", () => {
  test("does not interpret HTML search input as executable markup", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await page.evaluate(() => {
      window.__e2eSearchExecuted = false;
    });

    await openGlobalSearch(page);

    await searchApplication(
      page,
      '<img src=x onerror="window.__e2eSearchExecuted=true">',
    );

    await expect(getSearchInput(page)).toHaveValue(
      '<img src=x onerror="window.__e2eSearchExecuted=true">',
    );

    expect(await page.evaluate(() => window.__e2eSearchExecuted)).toBe(false);

    await expect(getSearchDialog(page).locator("img[onerror]")).toHaveCount(0);
  });

  test("does not execute script-like search text", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await openGlobalSearch(page);

    await searchApplication(page, '<script>alert("e2e")</script>');

    await expect(getSearchDialog(page).locator("script")).toHaveCount(0);
  });

  test("does not treat external URLs as registered search destinations", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    const initialOrigin = new URL(page.url()).origin;

    await openGlobalSearch(page);

    await searchApplication(page, "https://example.com");

    await expect(
      getSearchDialog(page).locator('a[href^="https://example.com"]'),
    ).toHaveCount(0);

    expect(new URL(page.url()).origin).toBe(initialOrigin);
  });

  test("does not enable upcoming routes using localStorage metadata", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await page.evaluate(() => {
      localStorage.setItem("role", "admin");

      localStorage.setItem("authenticated", "true");

      localStorage.setItem("cadWorkspace", "true");
    });

    await reloadDashboard(page);

    await expectOnlyRegisteredNavigation(page, getDesktopNavigation(page));

    await expectUpcomingRoutesUnavailable(page, getDesktopNavigation(page));
  });

  test("does not create executable markup from URL query parameters", async ({
    page,
  }) => {
    const payload = encodeURIComponent('<script>alert("e2e")</script>');

    await page.goto(`${ROUTES.dashboard}?search=${payload}`);

    await waitForDashboard(page);

    const injectedScripts = await page
      .locator("script")
      .evaluateAll(
        (elements) =>
          elements.filter((element) =>
            element.textContent?.includes('alert("e2e")'),
          ).length,
      );

    expect(injectedScripts).toBe(0);
  });
});

/* =========================================================
 * 38. Reload and application recovery
 * ======================================================= */

test.describe("Application shell — reload and recovery", () => {
  test("reloads the Dashboard without runtime errors", async ({ page }) => {
    await openDashboard(page);

    await reloadDashboard(page);
  });

  test("supports repeated page reloads", async ({ page }) => {
    await openDashboard(page);

    for (let index = 0; index < 3; index += 1) {
      await reloadDashboard(page);

      await expect(getLayout(page)).toHaveCount(1);

      await expect(getHeader(page)).toHaveCount(1);
    }
  });

  test("does not preserve an open search dialog after reload", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await openGlobalSearch(page);

    await reloadDashboard(page);

    await expect(getSearchDialog(page)).toBeHidden();
  });

  test("restores a usable application after visiting an unknown route", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await openUnknownRoute(page);

    await returnToDashboard(page);

    await expectDesktopLayout(page);

    await openGlobalSearch(page);

    await closeGlobalSearch(page);

    await collapseSidebar(page);

    await expandSidebar(page);
  });
});

/* =========================================================
 * 39. Application lifecycle regression
 * ======================================================= */

test.describe("Application shell — lifecycle regression", () => {
  test("does not accumulate visible application shells", async ({ page }) => {
    await openDashboard(page);

    for (let index = 0; index < 3; index += 1) {
      await openUnknownRoute(page);

      await returnToDashboard(page);

      await expect(getLayout(page)).toHaveCount(1);
    }
  });

  test("does not accumulate search dialogs after repeated interactions", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    for (let index = 0; index < 3; index += 1) {
      await openGlobalSearch(page);

      await expect(getSearchDialog(page)).toHaveCount(1);

      await closeGlobalSearch(page);
    }
  });

  test("does not leave an active drawer after repeated breakpoint changes", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    for (let index = 0; index < 3; index += 1) {
      await openMobileDrawer(page);

      await page.setViewportSize(VIEWPORTS.desktop);

      await expectMobileDrawerClosed(page);

      await page.setViewportSize(VIEWPORTS.mobile);

      await expectMobileDrawerClosed(page);
    }
  });
});

/* =========================================================
 * 40. Cross-browser compatibility
 *
 * Playwright projects determine which browsers execute
 * these tests. No browser is launched manually here.
 * ======================================================= */

test.describe("Application shell — cross-browser compatibility", () => {
  test("runs successfully in a supported browser engine", async ({
    page,
    browserName,
  }) => {
    expect(["chromium", "firefox", "webkit"]).toContain(browserName);

    await openDashboard(page);

    await expect(getLayout(page)).toBeVisible();
  });

  test("supports desktop interactions across browser engines", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.desktop,
    });

    await collapseSidebar(page);

    await expandSidebar(page);

    await selectTheme(page, "light");

    await selectTheme(page, "dark");

    await openGlobalSearch(page);

    await searchApplication(page, "Dashboard");

    await expect(await getDashboardSearchResult(page)).toBeVisible();

    await closeGlobalSearch(page);

    await expectNoHorizontalOverflow(page);
  });

  test("supports mobile interactions across browser engines", async ({
    page,
  }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    await openMobileDrawer(page);

    await expectDrawerInsideViewport(page);

    await closeMobileDrawerWithEscape(page);

    await expectNoHorizontalOverflow(page);
  });
});

/* =========================================================
 * 41. Final desktop regression
 * ======================================================= */

test.describe("Application shell — final desktop regression", () => {
  test("completes the desktop application shell workflow", async ({ page }) => {
    await openRoot(page);

    await page.setViewportSize(VIEWPORTS.desktop);

    await expectDesktopLayout(page);

    await ensureSidebarExpanded(page);

    await collapseSidebar(page);

    await selectTheme(page, "light");

    await reloadDashboard(page);

    await expectTheme(page, "light");

    await expectSidebarWidth(page, APPLICATION.sidebarCollapsedWidth);

    await expandSidebar(page);

    await openGlobalSearchWithShortcut(page);

    await searchApplication(page, "Dashboard");

    const result = await getDashboardSearchResult(page);

    await result.click();

    await expect(getSearchDialog(page)).toBeHidden();

    await expectCurrentPath(page, ROUTES.dashboard);

    await expectOnlyRegisteredNavigation(page, getDesktopNavigation(page));

    await expectNoHorizontalOverflow(page);

    await openUnknownRoute(page);

    await returnToDashboard(page);

    await expectTheme(page, "light");

    await expectDesktopLayout(page);

    await expectNoHorizontalOverflow(page);
  });
});

/* =========================================================
 * 42. Final mobile regression
 * ======================================================= */

test.describe("Application shell — final mobile regression", () => {
  test("completes the mobile application shell workflow", async ({ page }) => {
    await openDashboard(page, {
      viewport: VIEWPORTS.mobile,
    });

    await expectMobileLayout(page);

    await openMobileDrawer(page);

    await expectDrawerInsideViewport(page);

    await expectOnlyRegisteredNavigation(page, getMobileNavigation(page));

    await getMobileNavigation(page)
      .getByRole("link", {
        name: ACCESSIBLE_NAMES.dashboard,
      })
      .click();

    await expectMobileDrawerClosed(page);

    await expectCurrentPath(page, ROUTES.dashboard);

    await expectNoHorizontalOverflow(page);

    await openMobileDrawer(page);

    await closeMobileDrawerWithEscape(page);

    await openMobileDrawer(page);

    await page.setViewportSize(VIEWPORTS.desktop);

    await expectDesktopLayout(page);

    await expectMobileDrawerClosed(page);

    await selectTheme(page, "dark");

    await page.setViewportSize(VIEWPORTS.mobile);

    await expectMobileLayout(page);

    await expectTheme(page, "dark");

    await reloadDashboard(page);

    await expectTheme(page, "dark");

    await expectMobileDrawerClosed(page);

    await expectNoHorizontalOverflow(page);
  });
});

/* =========================================================
 * 43. Pending production verification
 *
 * These are explicit skipped backlog entries.
 * They must not be counted as passed tests.
 * ======================================================= */

test.describe("Application shell — pending production verification", () => {
  test.skip("renders the workspace Footer and live CAD status", async () => {
    // Requires an implemented production workspace route.
  });

  test.skip("verifies backend service connectivity indicators", async () => {
    // Requires a verified backend service.
  });

  test.skip("verifies native CAD engine status", async () => {
    // Requires the implemented CAD kernel integration.
  });

  test.skip("verifies native touch swipe gestures across browser engines", async () => {
    // Requires browser-specific touch gesture support
    // or real-device testing.
  });

  test.skip("verifies full RTL application layout", async () => {
    // Requires a production direction preference
    // or a supported RTL application configuration.
  });

  test.skip("verifies screen-reader route announcements", async () => {
    // Requires assistive technology verification.
  });

  test.skip("verifies complete WCAG accessibility compliance", async () => {
    // Requires automated accessibility auditing
    // and manual accessibility verification.
  });

  test.skip("verifies server-side authentication and authorization", async () => {
    // Requires production authentication and backend APIs.
  });

  test.skip("verifies production deployment under a custom router basename", async () => {
    // Requires a deployment configured with a non-root base path.
  });
});

/* =========================================================
 * End of application-shell.spec.js
 * ======================================================= */

// web/tests/e2e/foundation.spec.js

import { test, expect } from '@playwright/test';

/**
 * JewelCAD Studio
 *
 * Phase 1 — Step 1.8.6
 * Foundation End-to-End Testing
 *
 * Test coverage:
 *
 * - Application bootstrap and React mounting
 * - Dashboard and routing
 * - Unknown route recovery
 * - Responsive layouts
 * - Light and dark appearance
 * - Keyboard navigation and accessibility
 * - Browser errors and failed requests
 * - Offline and reconnect behavior
 * - Reload stability
 * - Browser context isolation
 * - WebGL2, WASM and Worker capabilities
 * - Cross-origin isolation
 * - Production preview compatibility
 *
 * Verification boundaries:
 *
 * - This suite has not been executed against the project.
 * - Selectors are based on the previously delivered
 *   application architecture and must be verified locally.
 * - The application defaults to dark mode. Browser color
 *   scheme emulation does not override an explicit app theme.
 * - Browser capability checks do not verify native CAD.
 * - Required native kernel testing fails explicitly until
 *   a verified native integration test is implemented.
 * - Accessibility checks are foundational smoke tests,
 *   not comprehensive WCAG certification.
 * - No previous application source files are modified.
 */

/* =========================================================
 * Foundation test configuration
 * ======================================================= */

const FOUNDATION_CONFIG = Object.freeze({
  applicationName: 'JewelCAD Studio',

  routes: Object.freeze({
    root: '',
    dashboard: 'dashboard',
    notFound: '404',
    unknown: '__foundation_unknown_route__',
  }),

  selectors: Object.freeze({
    root: '#root',

    application: '#jewelcad-application',

    applicationTestId: 'jewelcad-application-root',

    main: '#jewelcad-main-content',

    bootstrapFailure: '#jewelcad-bootstrap-error',

    bootstrapLoader: [
      '#bootstrap-loader',
      '#app-bootstrap-loader',
      '#initial-loader',
      '#jewelcad-bootstrap-loader',
      '[data-jewelcad-bootstrap-loader]',
    ].join(', '),

    skipLink: 'a[href="#jewelcad-main-content"]',

    document: 'html',
  }),

  attributes: Object.freeze({
    bootstrapStatus: 'data-jewelcad-bootstrap-status',

    mounted: 'data-jewelcad-mounted',

    theme: 'data-theme',

    themeMode: 'data-theme-mode',

    colorScheme: 'data-color-scheme',

    reducedMotion: 'data-reduced-motion',

    networkStatus: 'data-network-status',
  }),

  timeouts: Object.freeze({
    bootstrap: 45000,

    route: 15000,

    theme: 10000,

    network: 15000,

    worker: 10000,

    reload: 45000,
  }),

  storage: Object.freeze({
    isolationKey: 'jewelcad-e2e-isolation-probe',

    databaseName: 'jewelcad-e2e-isolation-db',

    objectStoreName: 'probe',

    recordKey: 'test-record',
  }),

  layout: Object.freeze({
    overflowTolerancePx: 2,

    minimumContentWidthPx: 1,
  }),
});

/* =========================================================
 * URL helpers
 *
 * Relative URLs preserve the configured Vite base path.
 * ======================================================= */

function resolveApplicationUrl(baseURL, route = '') {
  if (!baseURL) {
    throw new Error('Playwright baseURL is required.');
  }

  const base = new URL(baseURL);

  if (!base.pathname.endsWith('/')) {
    base.pathname = `${base.pathname}/`;
  }

  const relativeRoute = String(route).replace(/^\/+/, '');

  return new URL(relativeRoute, base).toString();
}

function normalizePathname(pathname) {
  const normalized = pathname.replace(/\/+/g, '/').replace(/\/$/, '');

  return normalized || '/';
}

function getExpectedPathname(baseURL, route) {
  return normalizePathname(new URL(resolveApplicationUrl(baseURL, route)).pathname);
}

async function expectApplicationRoute(page, baseURL, route) {
  const expectedPathname = getExpectedPathname(baseURL, route);

  await expect
    .poll(() => normalizePathname(new URL(page.url()).pathname), {
      timeout: FOUNDATION_CONFIG.timeouts.route,

      message: `Expected application route: ${expectedPathname}`,
    })
    .toBe(expectedPathname);
}

/* =========================================================
 * Application navigation helpers
 * ======================================================= */

async function waitForApplicationBootstrap(page) {
  const html = page.locator(FOUNDATION_CONFIG.selectors.document);

  const root = page.locator(FOUNDATION_CONFIG.selectors.root);

  const application = page.getByTestId(FOUNDATION_CONFIG.selectors.applicationTestId);

  await expect(root).toHaveCount(1);

  await expect(html).toHaveAttribute(FOUNDATION_CONFIG.attributes.bootstrapStatus, 'mounted', {
    timeout: FOUNDATION_CONFIG.timeouts.bootstrap,
  });

  await expect(html).toHaveAttribute(FOUNDATION_CONFIG.attributes.mounted, 'true', {
    timeout: FOUNDATION_CONFIG.timeouts.bootstrap,
  });

  await expect(application).toHaveCount(1);

  await expect(application).toBeVisible({
    timeout: FOUNDATION_CONFIG.timeouts.bootstrap,
  });

  await expect(page.locator(FOUNDATION_CONFIG.selectors.bootstrapFailure)).toHaveCount(0);

  await expect(page.locator(FOUNDATION_CONFIG.selectors.bootstrapLoader)).toHaveCount(0);

  return application;
}

async function navigateToApplication(page, baseURL, route = '') {
  const url = resolveApplicationUrl(baseURL, route);

  const response = await page.goto(url, {
    waitUntil: 'domcontentloaded',
  });

  expect(response).not.toBeNull();

  expect(response.ok(), `Application navigation failed: ${response.status()}`).toBe(true);

  await waitForApplicationBootstrap(page);

  return response;
}

async function openDashboard(page, baseURL) {
  await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);

  await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);

  const main = page.locator(FOUNDATION_CONFIG.selectors.main);

  await expect(main).toBeVisible();

  return main;
}

/* =========================================================
 * Browser diagnostics
 *
 * Errors are collected without suppressing browser failures.
 * No broad console-error allowlist is applied.
 * ======================================================= */

function sanitizeDiagnosticText(value) {
  return String(value ?? '')
    .replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, 'Bearer [REDACTED]')
    .replace(/([?&](?:token|password|secret|api_key|access_token)=)[^&#\s]+/gi, '$1[REDACTED]')
    .slice(0, 2000);
}

function sanitizeDiagnosticUrl(value) {
  try {
    const url = new URL(value);

    url.username = '';

    url.password = '';

    url.search = '';

    url.hash = '';

    return url.toString();
  } catch {
    return '[unavailable URL]';
  }
}

function createBrowserDiagnostics(page) {
  const consoleErrors = [];

  const consoleWarnings = [];

  const pageErrors = [];

  const failedRequests = [];

  const httpErrors = [];

  function handleConsole(message) {
    const entry = {
      type: message.type(),

      text: sanitizeDiagnosticText(message.text()),

      location: sanitizeDiagnosticUrl(message.location()?.url),
    };

    if (message.type() === 'error') {
      consoleErrors.push(entry);
    }

    if (message.type() === 'warning') {
      consoleWarnings.push(entry);
    }
  }

  function handlePageError(error) {
    pageErrors.push({
      name: error.name,

      message: sanitizeDiagnosticText(error.message),
    });
  }

  function handleRequestFailure(request) {
    failedRequests.push({
      url: sanitizeDiagnosticUrl(request.url()),

      method: request.method(),

      resourceType: request.resourceType(),

      error: sanitizeDiagnosticText(request.failure()?.errorText),
    });
  }

  function handleResponse(response) {
    if (response.status() < 400) {
      return;
    }

    httpErrors.push({
      url: sanitizeDiagnosticUrl(response.url()),

      status: response.status(),

      resourceType: response.request().resourceType(),
    });
  }

  page.on('console', handleConsole);

  page.on('pageerror', handlePageError);

  page.on('requestfailed', handleRequestFailure);

  page.on('response', handleResponse);

  return {
    getSnapshot() {
      return {
        consoleErrors: [...consoleErrors],

        consoleWarnings: [...consoleWarnings],

        pageErrors: [...pageErrors],

        failedRequests: [...failedRequests],

        httpErrors: [...httpErrors],
      };
    },

    dispose() {
      page.off('console', handleConsole);

      page.off('pageerror', handlePageError);

      page.off('requestfailed', handleRequestFailure);

      page.off('response', handleResponse);
    },
  };
}

async function attachJson(testInfo, name, value) {
  await testInfo.attach(name, {
    body: JSON.stringify(value, null, 2),

    contentType: 'application/json',
  });
}

function getCriticalRequestFailures(diagnostics) {
  const criticalTypes = new Set(['document', 'script', 'stylesheet']);

  return diagnostics.failedRequests.filter((request) => criticalTypes.has(request.resourceType));
}

function getCriticalHttpErrors(diagnostics) {
  const criticalTypes = new Set(['document', 'script', 'stylesheet']);

  return diagnostics.httpErrors.filter((response) => criticalTypes.has(response.resourceType));
}

function expectHealthyApplication(diagnostics) {
  expect(diagnostics.pageErrors, 'Uncaught browser application errors').toEqual([]);

  expect(diagnostics.consoleErrors, 'Browser console errors').toEqual([]);

  expect(getCriticalRequestFailures(diagnostics), 'Failed application resources').toEqual([]);

  expect(getCriticalHttpErrors(diagnostics), 'Application HTTP resource errors').toEqual([]);
}

/* =========================================================
 * Automatic diagnostic fixture
 * ======================================================= */

const foundationTest = test.extend({
  browserDiagnostics: [
    async ({ page }, use, testInfo) => {
      const diagnostics = createBrowserDiagnostics(page);

      try {
        await use(diagnostics);
      } finally {
        const snapshot = diagnostics.getSnapshot();

        diagnostics.dispose();

        const hasDiagnostics =
          snapshot.consoleErrors.length > 0 ||
          snapshot.consoleWarnings.length > 0 ||
          snapshot.pageErrors.length > 0 ||
          snapshot.failedRequests.length > 0 ||
          snapshot.httpErrors.length > 0;

        if (hasDiagnostics || testInfo.status !== testInfo.expectedStatus) {
          await attachJson(testInfo, 'browser-diagnostics', snapshot);
        }
      }
    },
    {
      auto: true,
    },
  ],
});

/* =========================================================
 * Application appearance helpers
 * ======================================================= */

async function getApplicationAppearance(page) {
  return page.evaluate(() => {
    const html = document.documentElement;

    const body = document.body;

    const htmlStyles = window.getComputedStyle(html);

    const bodyStyles = window.getComputedStyle(body);

    return {
      theme: html.getAttribute('data-theme'),

      themeMode: html.getAttribute('data-theme-mode'),

      colorScheme: html.getAttribute('data-color-scheme'),

      reducedMotion: html.getAttribute('data-reduced-motion'),

      highContrast: html.getAttribute('data-high-contrast'),

      fontScale: html.getAttribute('data-font-scale'),

      systemDark: window.matchMedia('(prefers-color-scheme: dark)').matches,

      systemReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,

      computedColorScheme: htmlStyles.colorScheme,

      backgroundColor: bodyStyles.backgroundColor,

      textColor: bodyStyles.color,

      fontFamily: bodyStyles.fontFamily,
    };
  });
}

async function expectValidApplicationAppearance(page) {
  const html = page.locator('html');

  await expect(html).toHaveAttribute('data-theme', /^(light|dark)$/, {
    timeout: FOUNDATION_CONFIG.timeouts.theme,
  });

  await expect(html).toHaveAttribute('data-theme-mode', /^(light|dark|system)$/);

  const appearance = await getApplicationAppearance(page);

  expect(['light', 'dark']).toContain(appearance.theme);

  expect(['light', 'dark', 'system']).toContain(appearance.themeMode);

  expect(appearance.colorScheme).toBe(appearance.theme);

  expect(appearance.backgroundColor).not.toBe('');

  expect(appearance.textColor).not.toBe('');

  expect(appearance.fontFamily).not.toBe('');

  if (appearance.themeMode === 'system') {
    expect(appearance.theme).toBe(appearance.systemDark ? 'dark' : 'light');
  } else {
    expect(appearance.theme).toBe(appearance.themeMode);
  }

  return appearance;
}

/* =========================================================
 * Responsive layout helpers
 * ======================================================= */

async function getLayoutMetrics(page) {
  return page.evaluate(
    ({ applicationSelector, mainSelector }) => {
      const application = document.querySelector(applicationSelector);

      const main = document.querySelector(mainSelector);

      const documentElement = document.documentElement;

      const applicationRect = application?.getBoundingClientRect();

      const mainRect = main?.getBoundingClientRect();

      return {
        viewportWidth: window.innerWidth,

        viewportHeight: window.innerHeight,

        documentWidth: documentElement.clientWidth,

        documentScrollWidth: documentElement.scrollWidth,

        bodyScrollWidth: document.body.scrollWidth,

        applicationWidth: applicationRect?.width ?? 0,

        applicationHeight: applicationRect?.height ?? 0,

        applicationLeft: applicationRect?.left ?? 0,

        applicationRight: applicationRect?.right ?? 0,

        mainWidth: mainRect?.width ?? 0,

        mainHeight: mainRect?.height ?? 0,

        mainLeft: mainRect?.left ?? 0,

        mainRight: mainRect?.right ?? 0,
      };
    },
    {
      applicationSelector: FOUNDATION_CONFIG.selectors.application,

      mainSelector: FOUNDATION_CONFIG.selectors.main,
    },
  );
}

async function expectResponsiveLayout(page) {
  const tolerance = FOUNDATION_CONFIG.layout.overflowTolerancePx;

  await expect
    .poll(
      async () => {
        const metrics = await getLayoutMetrics(page);

        return Math.max(
          0,
          metrics.documentScrollWidth - metrics.documentWidth,
          metrics.bodyScrollWidth - metrics.documentWidth,
        );
      },
      {
        timeout: 10000,

        message: 'Application must not have horizontal page overflow.',
      },
    )
    .toBeLessThanOrEqual(tolerance);

  const metrics = await getLayoutMetrics(page);

  expect(metrics.applicationWidth).toBeGreaterThanOrEqual(
    FOUNDATION_CONFIG.layout.minimumContentWidthPx,
  );

  expect(metrics.mainWidth).toBeGreaterThanOrEqual(FOUNDATION_CONFIG.layout.minimumContentWidthPx);

  expect(metrics.applicationHeight).toBeGreaterThan(0);

  expect(metrics.mainHeight).toBeGreaterThan(0);

  expect(metrics.applicationLeft).toBeGreaterThanOrEqual(-tolerance);

  expect(metrics.applicationRight).toBeLessThanOrEqual(metrics.viewportWidth + tolerance);

  expect(metrics.mainLeft).toBeGreaterThanOrEqual(-tolerance);

  expect(metrics.mainRight).toBeLessThanOrEqual(metrics.viewportWidth + tolerance);

  return metrics;
}

/* =========================================================
 * Browser capability detection
 *
 * No application geometry is generated by these probes.
 * ======================================================= */

async function detectBrowserCapabilities(page) {
  return page.evaluate(async () => {
    const result = {
      secureContext: window.isSecureContext === true,

      crossOriginIsolated: window.crossOriginIsolated === true,

      webgl2: false,

      webgl2Error: null,

      webAssembly: typeof WebAssembly === 'object',

      wasmCompilation: false,

      wasmInstantiation: false,

      wasmError: null,

      worker: typeof Worker === 'function',

      sharedArrayBuffer: typeof SharedArrayBuffer === 'function',

      atomics: typeof Atomics === 'object',

      indexedDB: typeof indexedDB === 'object',

      localStorage: false,

      sessionStorage: false,

      resizeObserver: typeof ResizeObserver === 'function',

      devicePixelRatio: window.devicePixelRatio,

      hardwareConcurrency: navigator.hardwareConcurrency ?? null,

      nativeGeometryVerified: false,

      manufacturingCertified: false,
    };

    /*
     * WebGL2 context creation.
     *
     * Release the temporary context immediately after
     * detection to avoid exhausting browser GPU resources.
     */

    const canvas = document.createElement('canvas');

    canvas.width = 1;

    canvas.height = 1;

    let context;

    try {
      context = canvas.getContext('webgl2', {
        antialias: false,

        preserveDrawingBuffer: false,

        failIfMajorPerformanceCaveat: false,
      });

      result.webgl2 = Boolean(context);
    } catch (error) {
      result.webgl2Error = String(error.message ?? error);
    } finally {
      if (context) {
        context.getExtension('WEBGL_lose_context')?.loseContext();
      }

      canvas.remove();
    }

    /*
     * Minimal valid WebAssembly module:
     *
     * WASM magic bytes and version 1 header.
     *
     * This verifies browser compilation and instantiation,
     * not OpenCascade bindings or native CAD operations.
     */

    if (result.webAssembly) {
      try {
        const moduleBytes = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);

        const module = await WebAssembly.compile(moduleBytes);

        result.wasmCompilation = module instanceof WebAssembly.Module;

        const instance = await WebAssembly.instantiate(module);

        result.wasmInstantiation = instance instanceof WebAssembly.Instance;
      } catch (error) {
        result.wasmError = String(error.message ?? error);
      }
    }

    try {
      result.localStorage = typeof window.localStorage === 'object';
    } catch {
      result.localStorage = false;
    }

    try {
      result.sessionStorage = typeof window.sessionStorage === 'object';
    } catch {
      result.sessionStorage = false;
    }

    return result;
  });
}

/* =========================================================
 * Dedicated Worker round-trip probe
 *
 * This tests actual browser Worker messaging.
 *
 * It does not mock or invoke geometry.worker.js.
 * ======================================================= */

async function probeBrowserWorker(page) {
  return page.evaluate(
    async ({ timeoutMs }) => {
      if (typeof Worker !== 'function') {
        return {
          supported: false,

          roundTripSucceeded: false,

          error: 'Worker API unavailable.',
        };
      }

      const source = `
        self.addEventListener('message', (event) => {
          self.postMessage({
            type: 'foundation-worker-response',
            requestId: event.data.requestId,
            value: event.data.value + 1
          });
        });
      `;

      const blob = new Blob([source], {
        type: 'text/javascript',
      });

      const url = URL.createObjectURL(blob);

      let worker;

      let timer;

      try {
        worker = new Worker(url, {
          name: 'jewelcad-foundation-probe',
        });

        const response = await new Promise((resolve, reject) => {
          timer = setTimeout(() => reject(new Error('Worker round-trip timed out.')), timeoutMs);

          worker.addEventListener('message', (event) => resolve(event.data), {
            once: true,
          });

          worker.addEventListener(
            'error',
            (event) => reject(new Error(event.message || 'Worker execution failed.')),
            {
              once: true,
            },
          );

          worker.addEventListener(
            'messageerror',
            () => reject(new Error('Worker message decoding failed.')),
            {
              once: true,
            },
          );

          worker.postMessage({
            requestId: 'foundation-worker-001',

            value: 41,
          });
        });

        return {
          supported: true,

          roundTripSucceeded:
            response.type === 'foundation-worker-response' &&
            response.requestId === 'foundation-worker-001' &&
            response.value === 42,

          response,

          error: null,
        };
      } catch (error) {
        return {
          supported: true,

          roundTripSucceeded: false,

          error: String(error.message ?? error),
        };
      } finally {
        clearTimeout(timer);

        worker?.terminate();

        URL.revokeObjectURL(url);
      }
    },
    {
      timeoutMs: FOUNDATION_CONFIG.timeouts.worker,
    },
  );
}

/* =========================================================
 * Capability policy enforcement
 *
 * Policies are inherited from playwright.config.js.
 * ======================================================= */

function getCapabilityPolicies(testInfo) {
  const metadata = {
    ...testInfo.config.metadata,

    ...testInfo.project.metadata,
  };

  const policies = {
    webgl2: metadata.webgl2Policy ?? 'optional',

    wasm: metadata.wasmPolicy ?? 'optional',

    crossOriginIsolation: metadata.crossOriginIsolationPolicy ?? 'optional',

    nativeKernel: metadata.nativeKernelPolicy ?? 'disabled',
  };

  for (const name of ['webgl2', 'wasm', 'crossOriginIsolation']) {
    expect(['optional', 'required'], `Invalid capability policy: ${name}`).toContain(
      policies[name],
    );
  }

  expect(['disabled', 'optional', 'required']).toContain(policies.nativeKernel);

  return policies;
}

function enforceCapabilityPolicy(capabilityName, supported, policy, testInfo) {
  expect(typeof supported).toBe('boolean');

  if (policy === 'required') {
    expect(supported, `${capabilityName} is required for ${testInfo.project.name}.`).toBe(true);

    return;
  }

  if (!supported) {
    testInfo.annotations.push({
      type: 'capability-unavailable',

      description: `${capabilityName} is unavailable in ${testInfo.project.name}.`,
    });
  }
}

/* =========================================================
 * Application bootstrap tests
 * ======================================================= */

foundationTest.describe('Application bootstrap', () => {
  foundationTest('mounts exactly one React application', async ({ page, baseURL }) => {
    await navigateToApplication(page, baseURL);

    await expect(page.locator('#root')).toHaveCount(1);

    await expect(page.locator('#jewelcad-application')).toHaveCount(1);

    await expect(page.getByTestId('jewelcad-application-root')).toBeVisible();
  });

  foundationTest('completes application initialization', async ({ page, baseURL }) => {
    await navigateToApplication(page, baseURL);

    const html = page.locator('html');

    await expect(html).toHaveAttribute('data-jewelcad-bootstrap-status', 'mounted');

    await expect(html).toHaveAttribute('data-jewelcad-mounted', 'true');
  });

  foundationTest('removes the static bootstrap loader', async ({ page, baseURL }) => {
    await navigateToApplication(page, baseURL);

    await expect(page.locator(FOUNDATION_CONFIG.selectors.bootstrapLoader)).toHaveCount(0);
  });

  foundationTest('does not display a fatal bootstrap error', async ({ page, baseURL }) => {
    await navigateToApplication(page, baseURL);

    await expect(page.locator(FOUNDATION_CONFIG.selectors.bootstrapFailure)).toHaveCount(0);
  });

  foundationTest('sets the application document title', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    await expect(page).toHaveTitle(/JewelCAD/i);
  });
});

/* =========================================================
 * Dashboard tests
 * ======================================================= */

foundationTest.describe('Dashboard foundation', () => {
  foundationTest('renders the dashboard main content', async ({ page, baseURL }) => {
    const main = await openDashboard(page, baseURL);

    await expect(main).toBeVisible();

    await expect(main.getByRole('heading').first()).toBeVisible();

    await expect(main).toContainText(/dashboard|welcome|jewelcad/i);
  });

  foundationTest('renders a visible dashboard heading', async ({ page, baseURL }) => {
    const main = await openDashboard(page, baseURL);

    const heading = main
      .getByRole('heading', {
        name: /dashboard|welcome/i,
      })
      .first();

    await expect(heading).toBeVisible();
  });

  foundationTest('does not expose a fatal application state', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    await expect(page.locator(FOUNDATION_CONFIG.selectors.bootstrapFailure)).toHaveCount(0);

    await expect(page.getByTestId(FOUNDATION_CONFIG.selectors.applicationTestId)).toBeVisible();
  });

  foundationTest('loads dashboard directly without prior navigation', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);
  });
});

/* =========================================================
 * Routing tests
 * ======================================================= */

foundationTest.describe('Application routing', () => {
  foundationTest('redirects the root route to dashboard', async ({ page, baseURL }) => {
    await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.root);

    await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);
  });

  foundationTest('renders the explicit 404 route', async ({ page, baseURL }) => {
    await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.notFound);

    await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.notFound);

    const main = page.locator(FOUNDATION_CONFIG.selectors.main);

    await expect(main).toContainText(/404|not found|page not found/i);
  });

  foundationTest('handles an unknown application route', async ({ page, baseURL }) => {
    await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.unknown);

    const main = page.locator(FOUNDATION_CONFIG.selectors.main);

    await expect(main).toContainText(/404|not found|page not found/i);

    await expect(page.getByTestId(FOUNDATION_CONFIG.selectors.applicationTestId)).toBeVisible();
  });

  foundationTest('recovers from a 404 page to dashboard', async ({ page, baseURL }) => {
    await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.unknown);

    const main = page.locator(FOUNDATION_CONFIG.selectors.main);

    const dashboardAction = main
      .getByRole('link', {
        name: /dashboard/i,
      })
      .or(
        main.getByRole('button', {
          name: /dashboard/i,
        }),
      )
      .first();

    await expect(dashboardAction).toBeVisible();

    await dashboardAction.click();

    await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);
  });

  foundationTest(
    'does not navigate to an external origin during recovery',
    async ({ page, baseURL }) => {
      await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.unknown);

      const main = page.locator(FOUNDATION_CONFIG.selectors.main);

      const dashboardAction = main
        .getByRole('link', {
          name: /dashboard/i,
        })
        .or(
          main.getByRole('button', {
            name: /dashboard/i,
          }),
        )
        .first();

      await dashboardAction.click();

      await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);

      expect(new URL(page.url()).origin).toBe(new URL(baseURL).origin);
    },
  );
});

/* =========================================================
 * Responsive layout tests
 * ======================================================= */

foundationTest.describe('Responsive application layout', () => {
  foundationTest('fits the configured browser viewport', async ({ page, baseURL }, testInfo) => {
    await openDashboard(page, baseURL);

    const metrics = await expectResponsiveLayout(page);

    await attachJson(testInfo, 'responsive-layout-metrics', metrics);
  });

  const responsiveViewports = [
    {
      name: 'compact mobile',

      width: 320,

      height: 568,
    },

    {
      name: 'standard mobile',

      width: 390,

      height: 844,
    },

    {
      name: 'tablet',

      width: 768,

      height: 1024,
    },

    {
      name: 'small desktop',

      width: 1024,

      height: 768,
    },

    {
      name: 'standard desktop',

      width: 1440,

      height: 900,
    },

    {
      name: 'large desktop',

      width: 1920,

      height: 1080,
    },
  ];

  for (const viewport of responsiveViewports) {
    foundationTest(
      `supports ${viewport.name} ${viewport.width}x${viewport.height}`,
      async ({ page, baseURL }, testInfo) => {
        foundationTest.skip(
          testInfo.project.name !== 'chromium',
          'Explicit viewport matrix runs once on desktop Chromium.',
        );

        await page.setViewportSize({
          width: viewport.width,

          height: viewport.height,
        });

        await openDashboard(page, baseURL);

        const metrics = await expectResponsiveLayout(page);

        await attachJson(testInfo, 'viewport-metrics', metrics);
      },
    );
  }

  foundationTest('keeps the 404 page responsive', async ({ page, baseURL }) => {
    await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.unknown);

    await expectResponsiveLayout(page);
  });

  foundationTest(
    'preserves application mounting after viewport resize',
    async ({ page, baseURL }, testInfo) => {
      foundationTest.skip(
        testInfo.project.name !== 'chromium',
        'Resize regression runs on desktop Chromium.',
      );

      await openDashboard(page, baseURL);

      await page.setViewportSize({
        width: 390,

        height: 844,
      });

      await expectResponsiveLayout(page);

      await page.setViewportSize({
        width: 1440,

        height: 900,
      });

      await expectResponsiveLayout(page);

      await expect(page.getByTestId(FOUNDATION_CONFIG.selectors.applicationTestId)).toHaveCount(1);
    },
  );
});

/* =========================================================
 * Theme and appearance tests
 * ======================================================= */

foundationTest.describe('Application appearance', () => {
  foundationTest(
    'applies a valid centralized application theme',
    async ({ page, baseURL }, testInfo) => {
      await openDashboard(page, baseURL);

      const appearance = await expectValidApplicationAppearance(page);

      await attachJson(testInfo, 'application-appearance', appearance);
    },
  );

  for (const colorScheme of ['light', 'dark']) {
    foundationTest(
      `supports browser ${colorScheme} appearance preference`,
      async ({ page, baseURL }, testInfo) => {
        await page.emulateMedia({
          colorScheme,
        });

        await openDashboard(page, baseURL);

        const appearance = await expectValidApplicationAppearance(page);

        expect(appearance.systemDark).toBe(colorScheme === 'dark');

        /*
         * Explicit application theme preferences must
         * not be overwritten by OS theme preferences.
         *
         * System mode must follow browser preferences.
         */

        if (appearance.themeMode === 'system') {
          expect(appearance.theme).toBe(colorScheme);
        }

        await attachJson(testInfo, `appearance-${colorScheme}`, appearance);
      },
    );
  }

  foundationTest('responds correctly to system appearance changes', async ({ page, baseURL }) => {
    await page.emulateMedia({
      colorScheme: 'light',
    });

    await openDashboard(page, baseURL);

    const initial = await expectValidApplicationAppearance(page);

    await page.emulateMedia({
      colorScheme: 'dark',
    });

    if (initial.themeMode === 'system') {
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    } else {
      await expect(page.locator('html')).toHaveAttribute('data-theme', initial.theme);
    }

    await expectValidApplicationAppearance(page);
  });

  foundationTest('preserves application appearance after reload', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    const before = await expectValidApplicationAppearance(page);

    await page.reload({
      waitUntil: 'domcontentloaded',
    });

    await waitForApplicationBootstrap(page);

    const after = await expectValidApplicationAppearance(page);

    expect(after.theme).toBe(before.theme);

    expect(after.themeMode).toBe(before.themeMode);
  });

  foundationTest('respects the reduced-motion browser preference', async ({ page, baseURL }) => {
    await page.emulateMedia({
      reducedMotion: 'reduce',
    });

    await openDashboard(page, baseURL);

    const appearance = await getApplicationAppearance(page);

    expect(appearance.systemReducedMotion).toBe(true);

    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'true');
  });
});

/* =========================================================
 * Accessibility foundation tests
 * ======================================================= */

foundationTest.describe('Application accessibility', () => {
  foundationTest('provides a document language', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    await expect(page.locator('html')).toHaveAttribute('lang', /^[a-z]{2,3}(?:-[a-zA-Z0-9]+)*$/);
  });

  foundationTest('provides a unique main content landmark', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    await expect(page.getByRole('main')).toHaveCount(1);

    await expect(page.getByRole('main')).toBeVisible();
  });

  foundationTest('provides visible page headings', async ({ page, baseURL }) => {
    const main = await openDashboard(page, baseURL);

    await expect(main.getByRole('heading').first()).toBeVisible();
  });

  foundationTest('provides an accessible skip-to-content link', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    const skipLink = page.locator(FOUNDATION_CONFIG.selectors.skipLink);

    await expect(skipLink).toHaveCount(1);

    await expect(skipLink).toHaveAccessibleName(/skip|main content/i);
  });

  foundationTest('supports keyboard activation of the skip link', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    const skipLink = page.locator(FOUNDATION_CONFIG.selectors.skipLink);

    await skipLink.focus();

    await expect(skipLink).toBeFocused();

    await page.keyboard.press('Enter');

    await expect
      .poll(() =>
        page.evaluate(() => {
          const main = document.getElementById('jewelcad-main-content');

          return Boolean(
            main && (document.activeElement === main || main.contains(document.activeElement)),
          );
        }),
      )
      .toBe(true);
  });

  foundationTest('supports keyboard focus navigation', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    await page.keyboard.press('Tab');

    const focus = await page.evaluate(() => {
      const element = document.activeElement;

      return {
        exists: Boolean(element),

        isDocumentBody: element === document.body,

        connected: element?.isConnected ?? false,
      };
    });

    expect(focus.exists).toBe(true);

    expect(focus.connected).toBe(true);

    expect(focus.isDocumentBody).toBe(false);
  });

  foundationTest('provides accessible 404 recovery controls', async ({ page, baseURL }) => {
    await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.unknown);

    const main = page.locator(FOUNDATION_CONFIG.selectors.main);

    const action = main
      .getByRole('link', {
        name: /dashboard/i,
      })
      .or(
        main.getByRole('button', {
          name: /dashboard/i,
        }),
      )
      .first();

    await expect(action).toBeVisible();

    await expect(action).toBeEnabled();

    await expect(action).toHaveAccessibleName(/dashboard/i);
  });

  foundationTest('does not contain duplicate document IDs', async ({ page, baseURL }, testInfo) => {
    await openDashboard(page, baseURL);

    const duplicateIds = await page.evaluate(() => {
      const counts = new Map();

      for (const element of document.querySelectorAll('[id]')) {
        if (!element.id) {
          continue;
        }

        counts.set(element.id, (counts.get(element.id) ?? 0) + 1);
      }

      return [...counts.entries()]
        .filter(([, count]) => count > 1)
        .map(([id, count]) => ({
          id,
          count,
        }));
    });

    await attachJson(testInfo, 'duplicate-document-ids', duplicateIds);

    expect(duplicateIds).toEqual([]);
  });
});

/* =========================================================
 * Browser error and resource tests
 * ======================================================= */

foundationTest.describe('Browser application health', () => {
  foundationTest(
    'loads dashboard without uncaught application errors',
    async ({ page, baseURL, browserDiagnostics }) => {
      await openDashboard(page, baseURL);

      const diagnostics = browserDiagnostics.getSnapshot();

      expect(diagnostics.pageErrors).toEqual([]);
    },
  );

  foundationTest(
    'loads dashboard without browser console errors',
    async ({ page, baseURL, browserDiagnostics }) => {
      await openDashboard(page, baseURL);

      const diagnostics = browserDiagnostics.getSnapshot();

      expect(diagnostics.consoleErrors).toEqual([]);
    },
  );

  foundationTest(
    'loads required application resources successfully',
    async ({ page, baseURL, browserDiagnostics }) => {
      await openDashboard(page, baseURL);

      const diagnostics = browserDiagnostics.getSnapshot();

      expectHealthyApplication(diagnostics);
    },
  );

  foundationTest(
    'renders the 404 page without uncaught errors',
    async ({ page, baseURL, browserDiagnostics }) => {
      await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.unknown);

      const diagnostics = browserDiagnostics.getSnapshot();

      expect(diagnostics.pageErrors).toEqual([]);
    },
  );
});

/* =========================================================
 * Network state helpers
 * ======================================================= */

async function expectBrowserOnlineState(page, expected) {
  await expect
    .poll(() => page.evaluate(() => navigator.onLine), {
      timeout: FOUNDATION_CONFIG.timeouts.network,
    })
    .toBe(expected);
}

async function expectApplicationNetworkState(page, expected) {
  const application = page.getByTestId(FOUNDATION_CONFIG.selectors.applicationTestId);

  await expect(application).toHaveAttribute(FOUNDATION_CONFIG.attributes.networkStatus, expected, {
    timeout: FOUNDATION_CONFIG.timeouts.network,
  });
}

/* =========================================================
 * Network failure and recovery tests
 * ======================================================= */

foundationTest.describe('Network resilience', () => {
  foundationTest('reports an online browser connection', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    await expectBrowserOnlineState(page, true);

    await expectApplicationNetworkState(page, 'online');
  });

  foundationTest('detects offline browser state', async ({ page, context, baseURL }) => {
    await openDashboard(page, baseURL);

    try {
      await context.setOffline(true);

      await expectBrowserOnlineState(page, false);

      await expectApplicationNetworkState(page, 'offline');

      await expect(page.getByTestId(FOUNDATION_CONFIG.selectors.applicationTestId)).toBeVisible();
    } finally {
      await context.setOffline(false);
    }
  });

  foundationTest(
    'recovers after reconnecting to the network',
    async ({ page, context, baseURL }) => {
      await openDashboard(page, baseURL);

      try {
        await context.setOffline(true);

        await expectApplicationNetworkState(page, 'offline');

        await context.setOffline(false);

        await expectBrowserOnlineState(page, true);

        await expectApplicationNetworkState(page, 'online');

        await expect(page.getByTestId(FOUNDATION_CONFIG.selectors.applicationTestId)).toBeVisible();
      } finally {
        await context.setOffline(false);
      }
    },
  );

  foundationTest(
    'preserves the current route during network interruption',
    async ({ page, context, baseURL }) => {
      await openDashboard(page, baseURL);

      const originalUrl = page.url();

      try {
        await context.setOffline(true);

        await expectApplicationNetworkState(page, 'offline');

        expect(page.url()).toBe(originalUrl);

        await context.setOffline(false);

        await expectApplicationNetworkState(page, 'online');

        expect(page.url()).toBe(originalUrl);
      } finally {
        await context.setOffline(false);
      }
    },
  );

  foundationTest('remains mounted after a controlled failed request', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    const probeUrl = resolveApplicationUrl(baseURL, '__e2e_network_probe__');

    const routeHandler = async (route) => {
      await route.abort('failed');
    };

    await page.route(probeUrl, routeHandler);

    try {
      const result = await page.evaluate(async (url) => {
        try {
          await fetch(url, {
            cache: 'no-store',
          });

          return {
            rejected: false,
          };
        } catch {
          return {
            rejected: true,
          };
        }
      }, probeUrl);

      expect(result.rejected).toBe(true);

      await expect(page.getByTestId(FOUNDATION_CONFIG.selectors.applicationTestId)).toBeVisible();

      await expect(page.locator(FOUNDATION_CONFIG.selectors.bootstrapFailure)).toHaveCount(0);
    } finally {
      await page.unroute(probeUrl, routeHandler);
    }
  });
});

/* =========================================================
 * Reload and navigation stability
 * ======================================================= */

foundationTest.describe('Application reload stability', () => {
  foundationTest('reloads dashboard successfully', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    const response = await page.reload({
      waitUntil: 'domcontentloaded',
    });

    expect(response).not.toBeNull();

    expect(response.ok()).toBe(true);

    await waitForApplicationBootstrap(page);

    await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);
  });

  foundationTest(
    'does not create duplicate application roots after reload',
    async ({ page, baseURL }) => {
      await openDashboard(page, baseURL);

      for (let index = 0; index < 2; index += 1) {
        await page.reload({
          waitUntil: 'domcontentloaded',
        });

        await waitForApplicationBootstrap(page);

        await expect(page.locator('#root')).toHaveCount(1);

        await expect(page.getByTestId(FOUNDATION_CONFIG.selectors.applicationTestId)).toHaveCount(
          1,
        );
      }
    },
  );

  foundationTest('preserves 404 handling after reload', async ({ page, baseURL }) => {
    await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.unknown);

    await page.reload({
      waitUntil: 'domcontentloaded',
    });

    await waitForApplicationBootstrap(page);

    await expect(page.locator(FOUNDATION_CONFIG.selectors.main)).toContainText(
      /404|not found|page not found/i,
    );
  });

  foundationTest('supports browser back and forward navigation', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.notFound);

    await page.goBack({
      waitUntil: 'domcontentloaded',
    });

    await waitForApplicationBootstrap(page);

    await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);

    await page.goForward({
      waitUntil: 'domcontentloaded',
    });

    await waitForApplicationBootstrap(page);

    await expect(page.locator(FOUNDATION_CONFIG.selectors.main)).toContainText(
      /404|not found|page not found/i,
    );
  });
});

/* =========================================================
 * IndexedDB isolation helpers
 * ======================================================= */

async function writeIndexedDbProbe(page) {
  return page.evaluate(
    ({ databaseName, storeName, recordKey }) =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open(databaseName, 1);

        request.onupgradeneeded = () => {
          const database = request.result;

          if (!database.objectStoreNames.contains(storeName)) {
            database.createObjectStore(storeName);
          }
        };

        request.onerror = () => {
          reject(request.error);
        };

        request.onsuccess = () => {
          const database = request.result;

          const transaction = database.transaction(storeName, 'readwrite');

          transaction.objectStore(storeName).put('isolated-context-value', recordKey);

          transaction.oncomplete = () => {
            database.close();

            resolve(true);
          };

          transaction.onerror = () => {
            database.close();

            reject(transaction.error);
          };

          transaction.onabort = () => {
            database.close();

            reject(transaction.error ?? new Error('IndexedDB transaction aborted.'));
          };
        };
      }),
    {
      databaseName: FOUNDATION_CONFIG.storage.databaseName,

      storeName: FOUNDATION_CONFIG.storage.objectStoreName,

      recordKey: FOUNDATION_CONFIG.storage.recordKey,
    },
  );
}

async function readIndexedDbProbe(page) {
  return page.evaluate(
    ({ databaseName, storeName, recordKey }) =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open(databaseName, 1);

        request.onupgradeneeded = () => {
          const database = request.result;

          if (!database.objectStoreNames.contains(storeName)) {
            database.createObjectStore(storeName);
          }
        };

        request.onerror = () => {
          reject(request.error);
        };

        request.onsuccess = () => {
          const database = request.result;

          const transaction = database.transaction(storeName, 'readonly');

          const recordRequest = transaction.objectStore(storeName).get(recordKey);

          let value = null;

          recordRequest.onsuccess = () => {
            value = recordRequest.result ?? null;
          };

          transaction.oncomplete = () => {
            database.close();

            resolve(value);
          };

          transaction.onerror = () => {
            database.close();

            reject(transaction.error);
          };

          transaction.onabort = () => {
            database.close();

            reject(transaction.error ?? new Error('IndexedDB transaction aborted.'));
          };
        };
      }),
    {
      databaseName: FOUNDATION_CONFIG.storage.databaseName,

      storeName: FOUNDATION_CONFIG.storage.objectStoreName,

      recordKey: FOUNDATION_CONFIG.storage.recordKey,
    },
  );
}

/* =========================================================
 * Isolated browser context helper
 * ======================================================= */

async function createIsolatedBrowserContext(browser, baseURL) {
  return browser.newContext({
    baseURL,

    permissions: [],

    ignoreHTTPSErrors: false,

    bypassCSP: false,

    serviceWorkers: 'block',

    storageState: {
      cookies: [],

      origins: [],
    },
  });
}

/* =========================================================
 * Browser context isolation
 * ======================================================= */

foundationTest.describe('Browser context isolation', () => {
  foundationTest(
    'does not share localStorage between contexts',
    async ({ page, browser, baseURL }) => {
      await openDashboard(page, baseURL);

      const key = FOUNDATION_CONFIG.storage.isolationKey;

      await page.evaluate(
        ({ storageKey }) => {
          localStorage.setItem(storageKey, 'context-one');
        },
        {
          storageKey: key,
        },
      );

      const firstValue = await page.evaluate((storageKey) => localStorage.getItem(storageKey), key);

      expect(firstValue).toBe('context-one');

      const isolatedContext = await createIsolatedBrowserContext(browser, baseURL);

      try {
        const isolatedPage = await isolatedContext.newPage();

        await openDashboard(isolatedPage, baseURL);

        const isolatedValue = await isolatedPage.evaluate(
          (storageKey) => localStorage.getItem(storageKey),
          key,
        );

        expect(isolatedValue).toBeNull();
      } finally {
        await isolatedContext.close();
      }
    },
  );

  foundationTest(
    'does not share sessionStorage between contexts',
    async ({ page, browser, baseURL }) => {
      await openDashboard(page, baseURL);

      const key = FOUNDATION_CONFIG.storage.isolationKey;

      await page.evaluate((storageKey) => {
        sessionStorage.setItem(storageKey, 'session-one');
      }, key);

      expect(await page.evaluate((storageKey) => sessionStorage.getItem(storageKey), key)).toBe(
        'session-one',
      );

      const isolatedContext = await createIsolatedBrowserContext(browser, baseURL);

      try {
        const isolatedPage = await isolatedContext.newPage();

        await openDashboard(isolatedPage, baseURL);

        expect(
          await isolatedPage.evaluate((storageKey) => sessionStorage.getItem(storageKey), key),
        ).toBeNull();
      } finally {
        await isolatedContext.close();
      }
    },
  );

  foundationTest(
    'does not share cookies between contexts',
    async ({ context, browser, page, baseURL }) => {
      await openDashboard(page, baseURL);

      const cookieName = 'jewelcad_e2e_context_probe';

      await context.addCookies([
        {
          name: cookieName,

          value: 'context-one',

          url: new URL(baseURL).origin,

          httpOnly: true,

          secure: new URL(baseURL).protocol === 'https:',

          sameSite: 'Lax',
        },
      ]);

      const currentCookies = await context.cookies();

      expect(currentCookies.some((cookie) => cookie.name === cookieName)).toBe(true);

      const isolatedContext = await createIsolatedBrowserContext(browser, baseURL);

      try {
        const isolatedCookies = await isolatedContext.cookies();

        expect(isolatedCookies.some((cookie) => cookie.name === cookieName)).toBe(false);
      } finally {
        await isolatedContext.close();
      }
    },
  );

  foundationTest(
    'does not share IndexedDB records between contexts',
    async ({ page, browser, baseURL }) => {
      await openDashboard(page, baseURL);

      const supported = await page.evaluate(() => typeof indexedDB === 'object');

      expect(supported, 'IndexedDB is required for foundation recovery storage.').toBe(true);

      await writeIndexedDbProbe(page);

      expect(await readIndexedDbProbe(page)).toBe('isolated-context-value');

      const isolatedContext = await createIsolatedBrowserContext(browser, baseURL);

      try {
        const isolatedPage = await isolatedContext.newPage();

        await openDashboard(isolatedPage, baseURL);

        expect(await readIndexedDbProbe(isolatedPage)).toBeNull();
      } finally {
        await isolatedContext.close();
      }
    },
  );

  foundationTest('starts each test with isolated probe storage', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    const storage = await page.evaluate(
      (storageKey) => ({
        local: localStorage.getItem(storageKey),

        session: sessionStorage.getItem(storageKey),
      }),
      FOUNDATION_CONFIG.storage.isolationKey,
    );

    expect(storage.local).toBeNull();

    expect(storage.session).toBeNull();
  });
});

/* =========================================================
 * Browser permission tests
 * ======================================================= */

foundationTest.describe('Browser permission isolation', () => {
  foundationTest(
    'does not automatically grant sensitive permissions',
    async ({ page, baseURL }, testInfo) => {
      await openDashboard(page, baseURL);

      const permissions = await page.evaluate(async () => {
        if (!navigator.permissions || typeof navigator.permissions.query !== 'function') {
          return {
            supported: false,

            states: {},
          };
        }

        const states = {};

        for (const name of ['geolocation', 'camera', 'microphone', 'notifications']) {
          try {
            const permission = await navigator.permissions.query({
              name,
            });

            states[name] = permission.state;
          } catch {
            states[name] = 'unsupported';
          }
        }

        return {
          supported: true,

          states,
        };
      });

      await attachJson(testInfo, 'browser-permissions', permissions);

      for (const state of Object.values(permissions.states)) {
        expect(['prompt', 'denied', 'unsupported']).toContain(state);
      }
    },
  );
});

/* =========================================================
 * WebGL2 capability tests
 * ======================================================= */

foundationTest.describe('WebGL2 browser capabilities', () => {
  foundationTest(
    'detects WebGL2 availability and enforces project policy',
    async ({ page, baseURL }, testInfo) => {
      await openDashboard(page, baseURL);

      const capabilities = await detectBrowserCapabilities(page);

      const policies = getCapabilityPolicies(testInfo);

      await attachJson(testInfo, 'webgl2-capability', {
        supported: capabilities.webgl2,

        error: capabilities.webgl2Error,

        policy: policies.webgl2,

        browser: testInfo.project.name,

        nativeGeometryVerified: false,
      });

      enforceCapabilityPolicy('WebGL2', capabilities.webgl2, policies.webgl2, testInfo);
    },
  );

  foundationTest(
    'keeps the application mounted after a temporary WebGL2 probe',
    async ({ page, baseURL }) => {
      await openDashboard(page, baseURL);

      await detectBrowserCapabilities(page);

      await expect(page.getByTestId(FOUNDATION_CONFIG.selectors.applicationTestId)).toBeVisible();

      await expect(page.locator(FOUNDATION_CONFIG.selectors.bootstrapFailure)).toHaveCount(0);
    },
  );
});

/* =========================================================
 * WebAssembly capability tests
 * ======================================================= */

foundationTest.describe('WebAssembly browser capabilities', () => {
  foundationTest(
    'detects WebAssembly runtime availability',
    async ({ page, baseURL }, testInfo) => {
      await openDashboard(page, baseURL);

      const capabilities = await detectBrowserCapabilities(page);

      const policies = getCapabilityPolicies(testInfo);

      await attachJson(testInfo, 'wasm-runtime-capability', {
        supported: capabilities.webAssembly,

        compiled: capabilities.wasmCompilation,

        instantiated: capabilities.wasmInstantiation,

        error: capabilities.wasmError,

        policy: policies.wasm,

        nativeGeometryVerified: false,
      });

      enforceCapabilityPolicy(
        'WebAssembly runtime',
        capabilities.webAssembly,
        policies.wasm,
        testInfo,
      );
    },
  );

  foundationTest(
    'compiles and instantiates a minimal WASM module',
    async ({ page, baseURL }, testInfo) => {
      await openDashboard(page, baseURL);

      const capabilities = await detectBrowserCapabilities(page);

      const policies = getCapabilityPolicies(testInfo);

      const supported =
        capabilities.webAssembly && capabilities.wasmCompilation && capabilities.wasmInstantiation;

      enforceCapabilityPolicy(
        'WebAssembly compilation and instantiation',
        supported,
        policies.wasm,
        testInfo,
      );

      if (supported) {
        expect(capabilities.wasmError).toBeNull();
      }
    },
  );
});

/* =========================================================
 * Worker capability tests
 * ======================================================= */

foundationTest.describe('Browser Worker capabilities', () => {
  foundationTest('provides the dedicated Worker API', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    const supported = await page.evaluate(() => typeof Worker === 'function');

    expect(supported).toBe(true);
  });

  foundationTest(
    'supports a real browser Worker message round-trip',
    async ({ page, baseURL }, testInfo) => {
      await openDashboard(page, baseURL);

      const result = await probeBrowserWorker(page);

      await attachJson(testInfo, 'browser-worker-probe', result);

      expect(result.supported).toBe(true);

      /*
       * This probe uses a Blob worker. A production CSP
       * may intentionally block blob: worker sources.
       *
       * If blocked, replace this probe in a later step
       * with an approved same-origin worker fixture.
       * Do not weaken production CSP to pass this test.
       */

      expect(result.roundTripSucceeded, result.error ?? 'Worker round-trip failed.').toBe(true);

      expect(result.response).toMatchObject({
        type: 'foundation-worker-response',

        requestId: 'foundation-worker-001',

        value: 42,
      });
    },
  );
});

/* =========================================================
 * Cross-origin isolation tests
 * ======================================================= */

foundationTest.describe('Cross-origin isolation capabilities', () => {
  foundationTest(
    'detects cross-origin isolation and enforces project policy',
    async ({ page, baseURL }, testInfo) => {
      await openDashboard(page, baseURL);

      const capabilities = await detectBrowserCapabilities(page);

      const policies = getCapabilityPolicies(testInfo);

      await attachJson(testInfo, 'cross-origin-isolation', {
        secureContext: capabilities.secureContext,

        crossOriginIsolated: capabilities.crossOriginIsolated,

        sharedArrayBuffer: capabilities.sharedArrayBuffer,

        atomics: capabilities.atomics,

        policy: policies.crossOriginIsolation,
      });

      enforceCapabilityPolicy(
        'Cross-origin isolation',
        capabilities.crossOriginIsolated,
        policies.crossOriginIsolation,
        testInfo,
      );

      if (capabilities.crossOriginIsolated) {
        expect(capabilities.secureContext).toBe(true);
      }
    },
  );

  foundationTest(
    'verifies shared memory prerequisites when isolation is required',
    async ({ page, baseURL }, testInfo) => {
      await openDashboard(page, baseURL);

      const capabilities = await detectBrowserCapabilities(page);

      const policies = getCapabilityPolicies(testInfo);

      if (policies.crossOriginIsolation !== 'required') {
        testInfo.annotations.push({
          type: 'shared-memory-policy',

          description: 'Shared memory is not required by this browser project.',
        });

        return;
      }

      expect(capabilities.crossOriginIsolated).toBe(true);

      expect(capabilities.sharedArrayBuffer).toBe(true);

      expect(capabilities.atomics).toBe(true);
    },
  );

  foundationTest(
    'reports isolation-related HTTP response headers',
    async ({ page, baseURL }, testInfo) => {
      const response = await navigateToApplication(page, baseURL);

      const headers = await response.allHeaders();

      const policies = getCapabilityPolicies(testInfo);

      const isolationHeaders = {
        crossOriginOpenerPolicy: headers['cross-origin-opener-policy'] ?? null,

        crossOriginEmbedderPolicy: headers['cross-origin-embedder-policy'] ?? null,

        crossOriginResourcePolicy: headers['cross-origin-resource-policy'] ?? null,
      };

      await attachJson(testInfo, 'cross-origin-response-headers', isolationHeaders);

      if (policies.crossOriginIsolation === 'required') {
        expect(isolationHeaders.crossOriginOpenerPolicy).toBe('same-origin');

        expect(['require-corp', 'credentialless']).toContain(
          isolationHeaders.crossOriginEmbedderPolicy,
        );
      }
    },
  );
});

/* =========================================================
 * Native CAD verification boundaries
 * ======================================================= */

foundationTest.describe('Native CAD verification boundaries', () => {
  foundationTest(
    'reports browser capabilities without claiming native CAD verification',
    async ({ page, baseURL }, testInfo) => {
      await openDashboard(page, baseURL);

      const capabilities = await detectBrowserCapabilities(page);

      await attachJson(testInfo, 'foundation-capability-report', {
        ...capabilities,

        browserProject: testInfo.project.name,

        policies: getCapabilityPolicies(testInfo),

        nativeKernelTestExecuted: false,

        nativeGeometryVerified: false,

        manufacturingCertified: false,
      });

      expect(capabilities.nativeGeometryVerified).toBe(false);

      expect(capabilities.manufacturingCertified).toBe(false);
    },
  );

  foundationTest(
    'enforces the native kernel verification policy',
    async ({ browserDiagnostics: _browserDiagnostics }, testInfo) => {
    const policies = getCapabilityPolicies(testInfo);

    /*
     * Native CAD verification is intentionally not
     * implemented by the foundation test suite.
     *
     * Phase 4 must introduce verified OpenCascade
     * initialization, binding checks and exact
     * geometry fixtures.
     *
     * A required policy must never pass merely because
     * the browser supports WebAssembly.
     */

    if (policies.nativeKernel === 'required') {
      throw new Error(
        [
          'Native CAD verification is required,',
          'but Phase 1 does not contain a verified',
          'OpenCascade native integration test.',
          'Complete the Phase 4 CAD feasibility tests',
          'before enabling this policy.',
        ].join(' '),
      );
    }

    testInfo.annotations.push({
      type: 'native-cad-unverified',

      description: `Native CAD policy: ${policies.nativeKernel}. No native geometry verification performed.`,
      },
    );

    expect(['disabled', 'optional']).toContain(policies.nativeKernel);
  });
});

/* =========================================================
 * Production preview compatibility
 * ======================================================= */

foundationTest.describe('Production preview compatibility', () => {
  foundationTest(
    'serves the application document successfully',
    async ({ page, baseURL }, testInfo) => {
      const response = await navigateToApplication(page, baseURL);

      const headers = await response.allHeaders();

      expect(response.status()).toBeGreaterThanOrEqual(200);

      expect(response.status()).toBeLessThan(300);

      expect(headers['content-type'] ?? '').toMatch(/text\/html/i);

      await attachJson(testInfo, 'application-document-response', {
        status: response.status(),

        contentType: headers['content-type'] ?? null,

        serverMode:
          testInfo.project.metadata?.serverMode ??
          testInfo.config.metadata?.serverMode ??
          'unknown',
      });
    },
  );

  foundationTest('supports direct navigation to a client-side route', async ({ page, baseURL }) => {
    await openDashboard(page, baseURL);

    await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);
  });

  foundationTest('supports SPA fallback for unknown routes', async ({ page, baseURL }) => {
    const response = await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.unknown);

    expect(response.ok()).toBe(true);

    await expect(page.locator(FOUNDATION_CONFIG.selectors.main)).toContainText(
      /404|not found|page not found/i,
    );
  });

  foundationTest(
    'loads production preview without the Vite development client',
    async ({ page, baseURL }, testInfo) => {
      const serverMode =
        testInfo.project.metadata?.serverMode ?? testInfo.config.metadata?.serverMode;

      foundationTest.skip(serverMode !== 'preview', 'Production-only assertion.');

      const developmentRequests = [];

      function handleRequest(request) {
        const pathname = new URL(request.url()).pathname;

        if (pathname.endsWith('/@vite/client') || pathname.endsWith('/@react-refresh')) {
          developmentRequests.push(pathname);
        }
      }

      page.on('request', handleRequest);

      try {
        await openDashboard(page, baseURL);

        expect(developmentRequests).toEqual([]);

        const developmentScripts = await page.evaluate(() =>
          [...document.scripts]
            .map((script) => script.src)
            .filter(
              (source) => source.includes('/@vite/client') || source.includes('/@react-refresh'),
            ),
        );

        expect(developmentScripts).toEqual([]);
      } finally {
        page.off('request', handleRequest);
      }
    },
  );

  foundationTest(
    'preserves application health after production route reload',
    async ({ page, baseURL, browserDiagnostics }, testInfo) => {
      const serverMode =
        testInfo.project.metadata?.serverMode ?? testInfo.config.metadata?.serverMode;

      foundationTest.skip(serverMode !== 'preview', 'Production-only assertion.');

      await openDashboard(page, baseURL);

      await page.reload({
        waitUntil: 'domcontentloaded',
      });

      await waitForApplicationBootstrap(page);

      await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);

      expectHealthyApplication(browserDiagnostics.getSnapshot());
    },
  );
});

/* =========================================================
 * Foundation regression smoke test
 * ======================================================= */

foundationTest.describe('Foundation regression', () => {
  foundationTest(
    'completes the primary application navigation lifecycle',
    async ({ page, baseURL, browserDiagnostics }, testInfo) => {
      foundationTest.setTimeout(120000);

      await navigateToApplication(page, baseURL);

      await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);

      await expectValidApplicationAppearance(page);

      await expectResponsiveLayout(page);

      await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.unknown);

      const main = page.locator(FOUNDATION_CONFIG.selectors.main);

      await expect(main).toContainText(/404|not found|page not found/i);

      const dashboardAction = main
        .getByRole('link', {
          name: /dashboard/i,
        })
        .or(
          main.getByRole('button', {
            name: /dashboard/i,
          }),
        )
        .first();

      await dashboardAction.click();

      await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);

      await page.reload({
        waitUntil: 'domcontentloaded',
      });

      await waitForApplicationBootstrap(page);

      await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);

      const appearance = await expectValidApplicationAppearance(page);

      const layout = await expectResponsiveLayout(page);

      const diagnostics = browserDiagnostics.getSnapshot();

      expectHealthyApplication(diagnostics);

      await attachJson(testInfo, 'foundation-regression-result', {
        browser: testInfo.project.name,

        applicationMounted: true,

        dashboardRendered: true,

        routeRecoveryCompleted: true,

        reloadCompleted: true,

        appearance,

        layout,

        diagnostics,

        nativeGeometryVerified: false,

        manufacturingCertified: false,
      });
    },
  );
});

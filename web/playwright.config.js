// web/playwright.config.js

import { defineConfig, devices } from '@playwright/test';

import path from 'node:path';

import { fileURLToPath } from 'node:url';

/**
 * JewelCAD Studio
 *
 * Phase 1 — Step 1.8.5
 * Playwright End-to-End Testing Configuration
 *
 * Configuration decisions:
 *
 * - Development server is the default local testing target.
 * - Production preview is the default CI testing target.
 * - Chromium, Firefox and WebKit are included.
 * - Mobile projects use browser emulation, not physical devices.
 * - Browser permissions are denied by default.
 * - Existing application source files remain unchanged.
 * - Tests must not depend on execution order.
 * - WebGL and WASM capabilities must be detected at runtime.
 * - Browser support does not establish native CAD correctness.
 * - Manufacturing certification is outside this configuration.
 *
 * Verification limitations:
 *
 * - Configuration has not been executed against the local project.
 * - Browser binaries must be installed before running tests.
 * - Actual E2E specifications are implemented in Step 1.8.6.
 * - CI workflow is implemented in Step 1.8.7.
 * - Vite base path defaults to "/" unless explicitly configured.
 */

/* =========================================================
 * Directory configuration
 * ======================================================= */

const CURRENT_FILE = fileURLToPath(import.meta.url);

const WEB_ROOT = path.dirname(CURRENT_FILE);

const PROJECT_ROOT = path.resolve(WEB_ROOT, '..');

const TEST_ROOT = path.resolve(WEB_ROOT, 'tests');

const E2E_ROOT = WEB_ROOT;

const TEST_RESULTS_ROOT = path.resolve(WEB_ROOT, 'test-results');

const REPORT_ROOT = path.resolve(WEB_ROOT, 'playwright-report');

const MACHINE_REPORT_ROOT = path.resolve(WEB_ROOT, 'playwright-results');

const FIXTURES_ROOT = path.resolve(TEST_ROOT, 'fixtures');

/* =========================================================
 * Environment parsing
 * ======================================================= */

function readBoolean(name, fallback = false) {
  const value = process.env[name];

  if (value === undefined || value === '') {
    return fallback;
  }

  const normalized = value.trim().toLowerCase();

  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }

  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }

  throw new Error(`[Playwright] ${name} must be a valid boolean.`);
}

function readInteger(name, fallback, { minimum = 0, maximum = Number.MAX_SAFE_INTEGER } = {}) {
  const rawValue = process.env[name];

  if (rawValue === undefined || rawValue === '') {
    return fallback;
  }

  if (!/^\d+$/.test(rawValue.trim())) {
    throw new Error(`[Playwright] ${name} must be an integer.`);
  }

  const value = Number(rawValue);

  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
    throw new Error(`[Playwright] ${name} must be between ${minimum} and ${maximum}.`);
  }

  return value;
}

function readEnum(name, fallback, allowedValues) {
  const rawValue = process.env[name];

  const value =
    rawValue === undefined || rawValue === '' ? fallback : rawValue.trim().toLowerCase();

  if (!allowedValues.includes(value)) {
    throw new Error(
      [
        `[Playwright] Invalid ${name}: ${value}.`,
        `Allowed values: ${allowedValues.join(', ')}.`,
      ].join(' '),
    );
  }

  return value;
}

function readString(name, fallback) {
  const value = process.env[name];

  if (value === undefined || value.trim() === '') {
    return fallback;
  }

  return value.trim();
}

function readList(name, fallback, allowedValues) {
  const rawValue = process.env[name];

  if (rawValue === undefined || rawValue.trim() === '') {
    return [...fallback];
  }

  const values = [
    ...new Set(
      rawValue
        .split(',')
        .map((value) => value.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];

  if (values.length === 0) {
    throw new Error(`[Playwright] ${name} cannot be empty.`);
  }

  for (const value of values) {
    if (!allowedValues.includes(value)) {
      throw new Error(
        [
          `[Playwright] Invalid value in ${name}: ${value}.`,
          `Allowed values: ${allowedValues.join(', ')}.`,
        ].join(' '),
      );
    }
  }

  return values;
}

/* =========================================================
 * Runtime environment
 * ======================================================= */

const IS_CI = readBoolean('CI', false);

const SERVER_MODES = Object.freeze({
  DEVELOPMENT: 'development',
  PREVIEW: 'preview',
  EXTERNAL: 'external',
});

const SERVER_MODE = readEnum(
  'PLAYWRIGHT_SERVER_MODE',
  IS_CI ? SERVER_MODES.PREVIEW : SERVER_MODES.DEVELOPMENT,
  Object.values(SERVER_MODES),
);

const IS_DEVELOPMENT_SERVER = SERVER_MODE === SERVER_MODES.DEVELOPMENT;

const IS_PREVIEW_SERVER = SERVER_MODE === SERVER_MODES.PREVIEW;

const IS_EXTERNAL_SERVER = SERVER_MODE === SERVER_MODES.EXTERNAL;

/* =========================================================
 * Server host and port
 * ======================================================= */

const SERVER_HOST = readString('PLAYWRIGHT_HOST', '127.0.0.1');

const ALLOWED_SERVER_HOSTS = ['127.0.0.1', 'localhost'];

if (!ALLOWED_SERVER_HOSTS.includes(SERVER_HOST)) {
  throw new Error('[Playwright] Managed test servers must use a loopback host.');
}

const DEVELOPMENT_PORT = readInteger('PLAYWRIGHT_DEV_PORT', 5173, {
  minimum: 1024,
  maximum: 65535,
});

const PREVIEW_PORT = readInteger('PLAYWRIGHT_PREVIEW_PORT', 4173, {
  minimum: 1024,
  maximum: 65535,
});

const SERVER_PORT = IS_PREVIEW_SERVER ? PREVIEW_PORT : DEVELOPMENT_PORT;

/* =========================================================
 * Base path and URL validation
 * ======================================================= */

function normalizeBasePath(value) {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    !/^\/[A-Za-z0-9/_-]*$/.test(value)
  ) {
    throw new Error('[Playwright] Invalid application base path.');
  }

  const normalized = value.replace(/\/+/g, '/');

  return normalized.endsWith('/') ? normalized : `${normalized}/`;
}

const APPLICATION_BASE_PATH = normalizeBasePath(readString('PLAYWRIGHT_BASE_PATH', '/'));

function validateBaseUrl(value) {
  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error('[Playwright] PLAYWRIGHT_BASE_URL is invalid.');
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('[Playwright] Base URL must use HTTP or HTTPS.');
  }

  if (url.username || url.password) {
    throw new Error('[Playwright] Credentials are not allowed in the base URL.');
  }

  if (url.search || url.hash) {
    throw new Error('[Playwright] Base URL cannot contain a query or fragment.');
  }

  if (!url.pathname.endsWith('/')) {
    url.pathname = `${url.pathname}/`;
  }

  return url.toString();
}

const MANAGED_BASE_URL = validateBaseUrl(
  `http://${SERVER_HOST}:${SERVER_PORT}${APPLICATION_BASE_PATH}`,
);

const EXTERNAL_BASE_URL = process.env.PLAYWRIGHT_BASE_URL;

const ALLOW_EXTERNAL_SERVER = readBoolean('PLAYWRIGHT_ALLOW_EXTERNAL_SERVER', false);

if (IS_EXTERNAL_SERVER && (!EXTERNAL_BASE_URL || !ALLOW_EXTERNAL_SERVER)) {
  throw new Error(
    [
      '[Playwright] External server testing requires:',
      'PLAYWRIGHT_BASE_URL',
      'PLAYWRIGHT_ALLOW_EXTERNAL_SERVER=true',
      'Use an authorized, isolated testing environment.',
    ].join(' '),
  );
}

if (!IS_EXTERNAL_SERVER && EXTERNAL_BASE_URL) {
  const configuredUrl = validateBaseUrl(EXTERNAL_BASE_URL);

  if (configuredUrl !== MANAGED_BASE_URL) {
    throw new Error(
      [
        '[Playwright] Managed server URL mismatch.',
        `Expected ${MANAGED_BASE_URL}.`,
        'Use external mode for a separately hosted application.',
      ].join(' '),
    );
  }
}

const BASE_URL = IS_EXTERNAL_SERVER ? validateBaseUrl(EXTERNAL_BASE_URL) : MANAGED_BASE_URL;

/* =========================================================
 * Test execution settings
 * ======================================================= */

const FULLY_PARALLEL = readBoolean('PLAYWRIGHT_FULLY_PARALLEL', true);

const MAX_WORKERS = readInteger('PLAYWRIGHT_WORKERS', IS_CI ? 2 : 4, {
  minimum: 1,
  maximum: 32,
});

const TEST_RETRIES = readInteger('PLAYWRIGHT_RETRIES', IS_CI ? 2 : 0, {
  minimum: 0,
  maximum: 5,
});

const MAX_FAILURES = readInteger('PLAYWRIGHT_MAX_FAILURES', IS_CI ? 10 : 0, {
  minimum: 0,
  maximum: 1000,
});

const HEADLESS = readBoolean('PLAYWRIGHT_HEADLESS', true);

const SLOW_MO_MS = readInteger('PLAYWRIGHT_SLOW_MO_MS', 0, {
  minimum: 0,
  maximum: 2000,
});

const REPEAT_EACH = readInteger('PLAYWRIGHT_REPEAT_EACH', 1, {
  minimum: 1,
  maximum: 20,
});

const REUSE_EXISTING_SERVER = readBoolean('PLAYWRIGHT_REUSE_SERVER', !IS_CI);

if (IS_CI && REUSE_EXISTING_SERVER) {
  throw new Error('[Playwright] CI must start an isolated test server.');
}

/* =========================================================
 * Timeout configuration
 * ======================================================= */

const TIMEOUTS = Object.freeze({
  test: readInteger('PLAYWRIGHT_TEST_TIMEOUT_MS', 60000, {
    minimum: 1000,
    maximum: 600000,
  }),

  expect: readInteger('PLAYWRIGHT_EXPECT_TIMEOUT_MS', 10000, {
    minimum: 1000,
    maximum: 120000,
  }),

  action: readInteger('PLAYWRIGHT_ACTION_TIMEOUT_MS', 15000, {
    minimum: 1000,
    maximum: 120000,
  }),

  navigation: readInteger('PLAYWRIGHT_NAVIGATION_TIMEOUT_MS', 30000, {
    minimum: 1000,
    maximum: 180000,
  }),

  server: readInteger('PLAYWRIGHT_SERVER_TIMEOUT_MS', IS_CI ? 240000 : 120000, {
    minimum: 10000,
    maximum: 900000,
  }),

  global: readInteger('PLAYWRIGHT_GLOBAL_TIMEOUT_MS', IS_CI ? 1800000 : 0, {
    minimum: 0,
    maximum: 7200000,
  }),

  geometryInitialization: readInteger('PLAYWRIGHT_GEOMETRY_INIT_TIMEOUT_MS', 60000, {
    minimum: 1000,
    maximum: 300000,
  }),
});

/* =========================================================
 * Browser project configuration
 * ======================================================= */

const BROWSER_PROJECT_NAMES = Object.freeze({
  CHROMIUM: 'chromium',

  FIREFOX: 'firefox',

  WEBKIT: 'webkit',

  MOBILE_CHROME: 'mobile-chrome',

  MOBILE_SAFARI: 'mobile-safari',

  TABLET_CHROME: 'tablet-chrome',

  TABLET_SAFARI: 'tablet-safari',

  SMALL_DESKTOP: 'small-desktop',

  LARGE_DESKTOP: 'large-desktop',

  DARK_MODE: 'dark-mode',

  REDUCED_MOTION: 'reduced-motion',
});

const DEFAULT_BROWSER_PROJECTS = [
  BROWSER_PROJECT_NAMES.CHROMIUM,

  BROWSER_PROJECT_NAMES.FIREFOX,

  BROWSER_PROJECT_NAMES.WEBKIT,

  BROWSER_PROJECT_NAMES.MOBILE_CHROME,

  BROWSER_PROJECT_NAMES.MOBILE_SAFARI,
];

const ENABLED_BROWSER_PROJECTS = readList(
  'PLAYWRIGHT_PROJECTS',
  DEFAULT_BROWSER_PROJECTS,
  Object.values(BROWSER_PROJECT_NAMES),
);

/* =========================================================
 * Browser appearance
 * ======================================================= */

const COLOR_SCHEME = readEnum('PLAYWRIGHT_COLOR_SCHEME', 'dark', [
  'light',
  'dark',
  'no-preference',
]);

const REDUCED_MOTION = readEnum('PLAYWRIGHT_REDUCED_MOTION', 'reduce', ['reduce', 'no-preference']);

const BROWSER_LOCALE = readString('PLAYWRIGHT_LOCALE', 'en-IN');

const BROWSER_TIMEZONE = readString('PLAYWRIGHT_TIMEZONE', 'Asia/Kolkata');

const DESKTOP_VIEWPORT = Object.freeze({
  width: 1440,

  height: 900,
});

const SMALL_DESKTOP_VIEWPORT = Object.freeze({
  width: 1024,

  height: 768,
});

const LARGE_DESKTOP_VIEWPORT = Object.freeze({
  width: 1920,

  height: 1080,
});

const TABLET_VIEWPORT = Object.freeze({
  width: 820,

  height: 1180,
});

/* =========================================================
 * Artifact configuration
 * ======================================================= */

const SCREENSHOT_MODE = readEnum('PLAYWRIGHT_SCREENSHOT', 'only-on-failure', [
  'off',
  'on',
  'only-on-failure',
]);

const VIDEO_MODE = readEnum('PLAYWRIGHT_VIDEO', 'retain-on-failure', [
  'off',
  'on',
  'retain-on-failure',
  'on-first-retry',
]);

const TRACE_MODE = readEnum('PLAYWRIGHT_TRACE', 'retain-on-failure', [
  'off',
  'on',
  'retain-on-failure',
  'on-first-retry',
  'on-all-retries',
]);

const ARTIFACT_PRESERVATION = readEnum('PLAYWRIGHT_PRESERVE_OUTPUT', 'always', [
  'always',
  'never',
  'failures-only',
]);

const VIDEO_SIZE = Object.freeze({
  width: 1280,

  height: 720,
});

/* =========================================================
 * Browser security configuration
 * ======================================================= */

const BROWSER_SECURITY = Object.freeze({
  permissions: [],

  ignoreHTTPSErrors: false,

  bypassCSP: false,

  acceptDownloads: false,

  javaScriptEnabled: true,

  offline: false,

  serviceWorkers: 'block',
});

/**
 * Service workers are blocked by default to prevent
 * persistent browser caching from affecting test isolation.
 *
 * Tests requiring the application's MSW browser worker
 * must explicitly enable service workers in their context.
 *
 * Browser permissions are not automatically granted.
 * Tests requiring permissions must request only the
 * permissions needed within an isolated context.
 */

/* =========================================================
 * WebGL and WASM capability policy
 * ======================================================= */

const CAD_CAPABILITY_POLICY = Object.freeze({
  webgl2: readEnum('PLAYWRIGHT_WEBGL2_POLICY', 'optional', ['optional', 'required']),

  webAssembly: readEnum('PLAYWRIGHT_WASM_POLICY', 'optional', ['optional', 'required']),

  crossOriginIsolation: readEnum('PLAYWRIGHT_CROSS_ORIGIN_ISOLATION_POLICY', 'optional', [
    'optional',
    'required',
  ]),

  nativeKernel: readEnum('PLAYWRIGHT_NATIVE_KERNEL_POLICY', 'disabled', [
    'disabled',
    'optional',
    'required',
  ]),

  softwareWebGL: readBoolean('PLAYWRIGHT_SOFTWARE_WEBGL', false),

  nativeGeometryVerified: false,

  manufacturingCertified: false,
});

/**
 * Capability detection must occur inside the browser:
 *
 * WebGL2:
 *   document.createElement('canvas').getContext('webgl2')
 *
 * WebAssembly:
 *   typeof WebAssembly === 'object'
 *
 * Worker support:
 *   typeof Worker === 'function'
 *
 * Cross-origin isolation:
 *   globalThis.crossOriginIsolated === true
 *
 * Shared memory:
 *   typeof SharedArrayBuffer === 'function'
 *
 * Native CAD readiness:
 *   Verify the actual application kernel handshake,
 *   selected WASM build, verified bindings and fixtures.
 *
 * The metadata policies below do not automatically skip
 * or fail tests. Step 1.8.6 must enforce them explicitly.
 *
 * Software WebGL is optional and Chromium-specific.
 * It does not establish physical GPU performance.
 *
 * Do not disable browser sandboxing, web security,
 * certificate validation or cross-origin protections.
 */

/* =========================================================
 * Chromium launch configuration
 * ======================================================= */

function createChromiumLaunchOptions() {
  const args = [];

  if (CAD_CAPABILITY_POLICY.softwareWebGL) {
    args.push('--use-gl=angle', '--use-angle=swiftshader');
  }

  return {
    slowMo: SLOW_MO_MS,

    args,
  };
}

function createDefaultLaunchOptions() {
  return {
    slowMo: SLOW_MO_MS,
  };
}

/* =========================================================
 * Shared browser context configuration
 * ======================================================= */

const SHARED_BROWSER_USE = {
  baseURL: BASE_URL,

  headless: HEADLESS,

  locale: BROWSER_LOCALE,

  timezoneId: BROWSER_TIMEZONE,

  colorScheme: COLOR_SCHEME,

  reducedMotion: REDUCED_MOTION,

  viewport: {
    ...DESKTOP_VIEWPORT,
  },

  screen: {
    ...DESKTOP_VIEWPORT,
  },

  deviceScaleFactor: 1,

  isMobile: false,

  hasTouch: false,

  permissions: [...BROWSER_SECURITY.permissions],

  ignoreHTTPSErrors: BROWSER_SECURITY.ignoreHTTPSErrors,

  bypassCSP: BROWSER_SECURITY.bypassCSP,

  acceptDownloads: BROWSER_SECURITY.acceptDownloads,

  javaScriptEnabled: BROWSER_SECURITY.javaScriptEnabled,

  offline: BROWSER_SECURITY.offline,

  serviceWorkers: BROWSER_SECURITY.serviceWorkers,

  actionTimeout: TIMEOUTS.action,

  navigationTimeout: TIMEOUTS.navigation,

  testIdAttribute: 'data-testid',

  screenshot: SCREENSHOT_MODE,

  video:
    VIDEO_MODE === 'off'
      ? 'off'
      : {
          mode: VIDEO_MODE,

          size: {
            ...VIDEO_SIZE,
          },
        },

  trace: TRACE_MODE,

  storageState: {
    cookies: [],

    origins: [],
  },

  launchOptions: createDefaultLaunchOptions(),
};

/* =========================================================
 * Browser project metadata
 * ======================================================= */

function createProjectMetadata({
  browser,
  deviceCategory,
  emulatedDevice = null,
  softwareWebGL = false,
}) {
  return {
    browser,

    deviceCategory,

    emulatedDevice,

    softwareWebGL,

    serverMode: SERVER_MODE,

    webgl2Policy: CAD_CAPABILITY_POLICY.webgl2,

    wasmPolicy: CAD_CAPABILITY_POLICY.webAssembly,

    crossOriginIsolationPolicy: CAD_CAPABILITY_POLICY.crossOriginIsolation,

    nativeKernelPolicy: CAD_CAPABILITY_POLICY.nativeKernel,

    geometryInitializationTimeoutMs: TIMEOUTS.geometryInitialization,

    nativeGeometryVerified: false,

    manufacturingCertified: false,
  };
}

/* =========================================================
 * Desktop browser project factory
 * ======================================================= */

function createDesktopProject({
  name,
  browserName,
  deviceName,
  viewport = DESKTOP_VIEWPORT,
  overrides = {},
}) {
  const device = devices[deviceName];

  if (!device) {
    throw new Error(`[Playwright] Unknown device descriptor: ${deviceName}`);
  }

  return {
    name,

    metadata: createProjectMetadata({
      browser: browserName,

      deviceCategory: 'desktop',

      emulatedDevice: deviceName,

      softwareWebGL: browserName === 'chromium' && CAD_CAPABILITY_POLICY.softwareWebGL,
    }),

    use: {
      ...device,

      browserName,

      viewport: {
        ...viewport,
      },

      screen: {
        ...viewport,
      },

      deviceScaleFactor: 1,

      isMobile: false,

      hasTouch: false,

      launchOptions:
        browserName === 'chromium' ? createChromiumLaunchOptions() : createDefaultLaunchOptions(),

      ...overrides,
    },
  };
}

/* =========================================================
 * Mobile browser project factory
 * ======================================================= */

function createMobileProject({ name, browserName, deviceName, overrides = {} }) {
  const device = devices[deviceName];

  if (!device) {
    throw new Error(`[Playwright] Unknown mobile device: ${deviceName}`);
  }

  return {
    name,

    metadata: createProjectMetadata({
      browser: browserName,

      deviceCategory: 'mobile',

      emulatedDevice: deviceName,

      softwareWebGL: browserName === 'chromium' && CAD_CAPABILITY_POLICY.softwareWebGL,
    }),

    use: {
      ...device,

      browserName,

      isMobile: true,

      hasTouch: true,

      launchOptions:
        browserName === 'chromium' ? createChromiumLaunchOptions() : createDefaultLaunchOptions(),

      ...overrides,
    },
  };
}

/* =========================================================
 * Tablet browser project factory
 * ======================================================= */

function createTabletProject({ name, browserName, deviceName }) {
  const device = devices[deviceName];

  if (!device) {
    throw new Error(`[Playwright] Unknown tablet device: ${deviceName}`);
  }

  return {
    name,

    metadata: createProjectMetadata({
      browser: browserName,

      deviceCategory: 'tablet',

      emulatedDevice: deviceName,

      softwareWebGL: browserName === 'chromium' && CAD_CAPABILITY_POLICY.softwareWebGL,
    }),

    use: {
      ...device,

      browserName,

      viewport: {
        ...TABLET_VIEWPORT,
      },

      screen: {
        ...TABLET_VIEWPORT,
      },

      isMobile: true,

      hasTouch: true,

      launchOptions:
        browserName === 'chromium' ? createChromiumLaunchOptions() : createDefaultLaunchOptions(),
    },
  };
}

/* =========================================================
 * Available browser projects
 * ======================================================= */

const AVAILABLE_PROJECTS = [
  /* Desktop Chromium */

  createDesktopProject({
    name: BROWSER_PROJECT_NAMES.CHROMIUM,

    browserName: 'chromium',

    deviceName: 'Desktop Chrome',
  }),

  /* Desktop Firefox */

  createDesktopProject({
    name: BROWSER_PROJECT_NAMES.FIREFOX,

    browserName: 'firefox',

    deviceName: 'Desktop Firefox',
  }),

  /* Desktop WebKit */

  createDesktopProject({
    name: BROWSER_PROJECT_NAMES.WEBKIT,

    browserName: 'webkit',

    deviceName: 'Desktop Safari',
  }),

  /* Android mobile browser emulation */

  createMobileProject({
    name: BROWSER_PROJECT_NAMES.MOBILE_CHROME,

    browserName: 'chromium',

    deviceName: 'Pixel 7',
  }),

  /* iPhone mobile browser emulation */

  createMobileProject({
    name: BROWSER_PROJECT_NAMES.MOBILE_SAFARI,

    browserName: 'webkit',

    deviceName: 'iPhone 13',
  }),

  /* Android tablet-sized browser emulation */

  createTabletProject({
    name: BROWSER_PROJECT_NAMES.TABLET_CHROME,

    browserName: 'chromium',

    deviceName: 'Pixel 7',
  }),

  /* iPad browser emulation */

  createTabletProject({
    name: BROWSER_PROJECT_NAMES.TABLET_SAFARI,

    browserName: 'webkit',

    deviceName: 'iPad (gen 7)',
  }),

  /* Compact desktop viewport */

  createDesktopProject({
    name: BROWSER_PROJECT_NAMES.SMALL_DESKTOP,

    browserName: 'chromium',

    deviceName: 'Desktop Chrome',

    viewport: SMALL_DESKTOP_VIEWPORT,
  }),

  /* Large desktop viewport */

  createDesktopProject({
    name: BROWSER_PROJECT_NAMES.LARGE_DESKTOP,

    browserName: 'chromium',

    deviceName: 'Desktop Chrome',

    viewport: LARGE_DESKTOP_VIEWPORT,
  }),

  /* Dark appearance */

  createDesktopProject({
    name: BROWSER_PROJECT_NAMES.DARK_MODE,

    browserName: 'chromium',

    deviceName: 'Desktop Chrome',

    overrides: {
      colorScheme: 'dark',
    },
  }),

  /* Accessibility: reduced motion */

  createDesktopProject({
    name: BROWSER_PROJECT_NAMES.REDUCED_MOTION,

    browserName: 'chromium',

    deviceName: 'Desktop Chrome',

    overrides: {
      reducedMotion: 'reduce',
    },
  }),
];

const PROJECTS = AVAILABLE_PROJECTS.filter((project) =>
  ENABLED_BROWSER_PROJECTS.includes(project.name),
);

if (PROJECTS.length === 0) {
  throw new Error('[Playwright] At least one browser project is required.');
}

/* =========================================================
 * Vite server environment
 * ======================================================= */

const SERVER_ENVIRONMENT = {
  ...process.env,

  BROWSER: 'none',

  FORCE_COLOR: '0',

  VITE_APP_BASE_PATH: APPLICATION_BASE_PATH,
};

/**
 * Application feature flags are intentionally inherited
 * from the existing Vite environment configuration.
 *
 * This configuration does not enable unimplemented
 * authentication, backend, native CAD or manufacturing
 * functionality.
 *
 * Explicit --base arguments below configure Vite's
 * actual application base path.
 */

/* =========================================================
 * Development server command
 * ======================================================= */

function createDevelopmentServerCommand() {
  return [
    'npm run dev --',

    `--host ${SERVER_HOST}`,

    `--port ${DEVELOPMENT_PORT}`,

    '--strictPort',

    `--base ${APPLICATION_BASE_PATH}`,
  ].join(' ');
}

/* =========================================================
 * Production preview server command
 * ======================================================= */

function createPreviewServerCommand() {
  const buildCommand = ['npm run build --', `--base ${APPLICATION_BASE_PATH}`].join(' ');

  const previewCommand = [
    'npm run preview --',

    `--host ${SERVER_HOST}`,

    `--port ${PREVIEW_PORT}`,

    '--strictPort',

    `--base ${APPLICATION_BASE_PATH}`,
  ].join(' ');

  return `${buildCommand} && ${previewCommand}`;
}

/* =========================================================
 * Managed web server configuration
 * ======================================================= */

function createWebServerConfiguration() {
  if (IS_EXTERNAL_SERVER) {
    return undefined;
  }

  return {
    command: IS_DEVELOPMENT_SERVER
      ? createDevelopmentServerCommand()
      : createPreviewServerCommand(),

    cwd: WEB_ROOT,

    url: BASE_URL,

    timeout: TIMEOUTS.server,

    reuseExistingServer: REUSE_EXISTING_SERVER,

    env: SERVER_ENVIRONMENT,

    stdout: IS_CI ? 'pipe' : 'ignore',

    stderr: 'pipe',
  };
}

/* =========================================================
 * Test discovery
 * ======================================================= */

const TEST_MATCH = ['**/*.spec.js', '**/*.spec.jsx', '**/*.e2e.js', '**/*.e2e.jsx'];

const TEST_IGNORE = [
  '**/node_modules/**',

  '**/dist/**',

  '**/coverage/**',

  '**/fixtures/**',

  '**/test-results/**',

  '**/playwright-report/**',

  '**/playwright-results/**',

  '**/*.test.js',

  '**/*.test.jsx',

  '**/*.unit.js',

  '**/*.unit.jsx',

  '**/*.integration.js',

  '**/*.integration.jsx',
];

/* =========================================================
 * Reporter configuration
 * ======================================================= */

const CONSOLE_REPORTER = readEnum('PLAYWRIGHT_CONSOLE_REPORTER', IS_CI ? 'dot' : 'list', [
  'dot',
  'list',
  'line',
]);

const REPORTERS = [
  [CONSOLE_REPORTER],

  [
    'html',
    {
      outputFolder: REPORT_ROOT,

      open: 'never',
    },
  ],

  [
    'json',
    {
      outputFile: path.resolve(MACHINE_REPORT_ROOT, 'results.json'),
    },
  ],

  [
    'junit',
    {
      outputFile: path.resolve(MACHINE_REPORT_ROOT, 'junit.xml'),

      includeProjectInTestName: true,

      stripANSIControlSequences: true,
    },
  ],
];

/* =========================================================
 * Screenshot assertion configuration
 * ======================================================= */

const SCREENSHOT_ASSERTIONS = {
  animations: 'disabled',

  caret: 'hide',

  scale: 'css',

  threshold: 0.2,

  maxDiffPixelRatio: 0.01,

  timeout: TIMEOUTS.expect,
};

/**
 * Screenshot tolerances are provisional UI regression
 * thresholds, not CAD dimensional tolerances.
 *
 * Baselines must be reviewed before being committed.
 *
 * Cross-browser and operating-system screenshot
 * differences are expected.
 */

/* =========================================================
 * Application testing metadata
 * ======================================================= */

const TEST_METADATA = {
  application: 'JewelCAD Studio',

  phase: 'Phase 1',

  step: '1.8.5',

  configurationVersion: '1.0.0',

  environment: IS_CI ? 'ci' : 'local',

  serverMode: SERVER_MODE,

  baseURL: BASE_URL,

  browserProjects: [...ENABLED_BROWSER_PROJECTS],

  webgl2Policy: CAD_CAPABILITY_POLICY.webgl2,

  wasmPolicy: CAD_CAPABILITY_POLICY.webAssembly,

  crossOriginIsolationPolicy: CAD_CAPABILITY_POLICY.crossOriginIsolation,

  nativeKernelPolicy: CAD_CAPABILITY_POLICY.nativeKernel,

  geometryInitializationTimeoutMs: TIMEOUTS.geometryInitialization,

  nativeGeometryVerified: false,

  manufacturingCertified: false,
};

/* =========================================================
 * Exported testing environment
 * ======================================================= */

export const playwrightEnvironment = Object.freeze({
  isCI: IS_CI,

  serverMode: SERVER_MODE,

  isDevelopmentServer: IS_DEVELOPMENT_SERVER,

  isPreviewServer: IS_PREVIEW_SERVER,

  isExternalServer: IS_EXTERNAL_SERVER,

  host: SERVER_HOST,

  port: IS_EXTERNAL_SERVER ? null : SERVER_PORT,

  baseURL: BASE_URL,

  basePath: APPLICATION_BASE_PATH,

  workers: MAX_WORKERS,

  retries: TEST_RETRIES,

  headless: HEADLESS,

  fullyParallel: FULLY_PARALLEL,

  browserProjects: Object.freeze([...ENABLED_BROWSER_PROJECTS]),

  timeouts: TIMEOUTS,

  capabilities: CAD_CAPABILITY_POLICY,

  directories: Object.freeze({
    project: PROJECT_ROOT,

    web: WEB_ROOT,

    tests: TEST_ROOT,

    e2e: E2E_ROOT,

    fixtures: FIXTURES_ROOT,

    testResults: TEST_RESULTS_ROOT,

    htmlReport: REPORT_ROOT,

    machineReports: MACHINE_REPORT_ROOT,
  }),
});

/* =========================================================
 * Configuration validation
 * ======================================================= */

function validateConfiguration() {
  const projectNames = PROJECTS.map((project) => project.name);

  if (new Set(projectNames).size !== projectNames.length) {
    throw new Error('[Playwright] Duplicate browser project names.');
  }

  if (TIMEOUTS.expect > TIMEOUTS.test) {
    throw new Error('[Playwright] Assertion timeout exceeds test timeout.');
  }

  if (TIMEOUTS.action > TIMEOUTS.test) {
    throw new Error('[Playwright] Action timeout exceeds test timeout.');
  }

  if (TIMEOUTS.navigation > TIMEOUTS.test) {
    throw new Error('[Playwright] Navigation timeout exceeds test timeout.');
  }

  if (TIMEOUTS.global !== 0 && TIMEOUTS.global < TIMEOUTS.test) {
    throw new Error('[Playwright] Global timeout is shorter than test timeout.');
  }

  if (
    CAD_CAPABILITY_POLICY.nativeKernel === 'required' &&
    CAD_CAPABILITY_POLICY.webAssembly !== 'required'
  ) {
    throw new Error(
      [
        '[Playwright] Required native kernel testing',
        'also requires PLAYWRIGHT_WASM_POLICY=required.',
      ].join(' '),
    );
  }

  if (IS_CI && !HEADLESS) {
    throw new Error(
      [
        '[Playwright] CI browser execution must be headless',
        'unless a separate graphical test environment is configured.',
      ].join(' '),
    );
  }

  return true;
}

validateConfiguration();

/* =========================================================
 * Playwright configuration
 * ======================================================= */

export default defineConfig({
  /* Test discovery */

  testDir: E2E_ROOT,

  testMatch: TEST_MATCH,

  testIgnore: TEST_IGNORE,

  /* Execution */

  fullyParallel: FULLY_PARALLEL,

  workers: MAX_WORKERS,

  retries: TEST_RETRIES,

  repeatEach: REPEAT_EACH,

  maxFailures: MAX_FAILURES,

  forbidOnly: IS_CI,

  /* Timeouts */

  timeout: TIMEOUTS.test,

  globalTimeout: TIMEOUTS.global,

  /* Test isolation */

  preserveOutput: ARTIFACT_PRESERVATION,

  /* Output */

  outputDir: TEST_RESULTS_ROOT,

  /* Snapshot management */

  snapshotPathTemplate:
    '{testDir}/__snapshots__/{testFilePath}/{projectName}/{platform}/{arg}{ext}',

  updateSnapshots: 'none',

  /* Assertions */

  expect: {
    timeout: TIMEOUTS.expect,

    toHaveScreenshot: {
      ...SCREENSHOT_ASSERTIONS,
    },

    toMatchSnapshot: {
      threshold: 0.2,

      maxDiffPixelRatio: 0.01,
    },
  },

  /* Browser context */

  use: {
    ...SHARED_BROWSER_USE,
  },

  /* Browser projects */

  projects: PROJECTS,

  /* Reporting */

  reporter: REPORTERS,

  /* Application metadata */

  metadata: TEST_METADATA,

  /* Vite application server */

  webServer: createWebServerConfiguration(),
});

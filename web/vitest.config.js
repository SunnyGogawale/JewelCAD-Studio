// web/vitest.config.js

import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import { defineConfig, mergeConfig } from 'vitest/config';

import viteConfig from './vite.config.js';

/**
 * JewelCAD Studio
 * Phase 1 — Step 1.8.1
 *
 * Testing architecture:
 *
 * - Vitest for unit and integration testing.
 * - React Testing Library for React JSX components.
 * - jsdom for browser-oriented component testing.
 * - Node environment for pure geometry and worker logic.
 * - MSW for isolated API request mocking.
 * - V8 for source-code coverage.
 * - Playwright for independent browser E2E testing.
 *
 * Implementation decisions:
 *
 * - Reuse the existing Vite configuration and path aliases.
 * - Disable Vite development server proxy during tests.
 * - Keep OpenCascade.js initialization disabled by default.
 * - Execute test files in isolated worker processes.
 * - Disable concurrent test execution within individual files.
 * - Use deterministic test ordering.
 * - Never connect to production APIs or databases.
 * - Exclude generated files, fixtures and test utilities
 *   from production source-code coverage.
 *
 * Verification limitations:
 *
 * - Coverage thresholds are initial engineering targets,
 *   not measured project coverage.
 * - Existing Vite configuration compatibility must be
 *   verified against the local project.
 * - setup.js will be implemented in Step 1.8.2.
 * - Native WebGL2, WASM and browser Worker behavior require
 *   real browser integration tests.
 * - jsdom does not provide a real GPU rendering context.
 * - No automated tests have been executed by this configuration yet.
 */

/* =========================================================
 * Configuration version
 * ======================================================= */

export const VITEST_CONFIG_VERSION = '1.0.0';

/* =========================================================
 * Absolute project paths
 * ======================================================= */

const CURRENT_FILE = fileURLToPath(import.meta.url);

const WEB_ROOT = dirname(CURRENT_FILE);

const PROJECT_ROOT = resolve(WEB_ROOT, '..');

const SRC_ROOT = resolve(WEB_ROOT, 'src');

const TEST_ROOT = resolve(WEB_ROOT, 'tests');

const TEST_SETUP_FILE = resolve(SRC_ROOT, 'test/setup.js');

const COVERAGE_ROOT = resolve(WEB_ROOT, 'coverage');

const TEST_REPORT_ROOT = resolve(WEB_ROOT, 'test-results/vitest');

/* =========================================================
 * Environment detection
 * ======================================================= */

export function parseBooleanEnvironment(value, fallback = false) {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value !== 'string') {
    return fallback;
  }

  const normalized = value.trim().toLowerCase();

  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }

  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }

  return fallback;
}

export function parseIntegerEnvironment(value, fallback, { minimum = 1, maximum = 64 } = {}) {
  if (typeof value !== 'number' && typeof value !== 'string') {
    return fallback;
  }

  if (typeof value === 'string' && !/^\d+$/.test(value.trim())) {
    return fallback;
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > maximum) {
    return fallback;
  }

  return parsed;
}

const IS_CI = parseBooleanEnvironment(process.env.CI, false);

const COVERAGE_ENABLED = parseBooleanEnvironment(process.env.VITEST_COVERAGE, false);

const COVERAGE_ENFORCED = parseBooleanEnvironment(process.env.VITEST_ENFORCE_COVERAGE, true);

const VERBOSE_REPORTING = parseBooleanEnvironment(process.env.VITEST_VERBOSE, false);

/* =========================================================
 * Test execution limits
 * ======================================================= */

export const TEST_EXECUTION_CONFIG = Object.freeze({
  testTimeoutMs: 10000,

  hookTimeoutMs: 15000,

  teardownTimeoutMs: 10000,

  slowTestThresholdMs: 1000,

  maximumConcurrency: 1,

  maximumWorkers: parseIntegerEnvironment(process.env.VITEST_MAX_WORKERS, IS_CI ? 2 : 4, {
    minimum: 1,
    maximum: 16,
  }),

  minimumWorkers: 1,

  retryCount: 0,

  repeatCount: 0,

  randomSeed: 20261209,

  isolateTestFiles: true,

  shuffleTests: false,

  allowConcurrentTests: false,
});

/* =========================================================
 * Centralized test discovery
 * ======================================================= */

export const TEST_INCLUDE_PATTERNS = Object.freeze([
  'src/**/*.{test,spec}.{js,jsx,mjs,cjs}',

  'tests/unit/**/*.{test,spec}.{js,jsx,mjs,cjs}',

  'tests/integration/**/*.{test,spec}.{js,jsx,mjs,cjs}',

  'tests/geometry/**/*.{test,spec}.{js,jsx,mjs,cjs}',

  'tests/workers/**/*.{test,spec}.{js,jsx,mjs,cjs}',
]);

/* =========================================================
 * Test exclusions
 *
 * Playwright and performance benchmarks are intentionally
 * excluded from the default Vitest execution.
 * ======================================================= */

export const TEST_EXCLUDE_PATTERNS = Object.freeze([
  '**/node_modules/**',

  '**/dist/**',

  '**/build/**',

  '**/coverage/**',

  '**/.git/**',

  '**/.cache/**',

  '**/.vite/**',

  '**/.vitest/**',

  '**/test-results/**',

  '**/playwright-report/**',

  '**/playwright/.cache/**',

  '**/tests/e2e/**',

  '**/tests/performance/**',

  '**/tests/fixtures/**',

  '**/tests/manual/**',

  '**/__fixtures__/**',

  '**/__mocks__/**',

  '**/*.e2e.{js,jsx,mjs,cjs}',

  '**/*.e2e.{test,spec}.{js,jsx,mjs,cjs}',

  '**/*.benchmark.{js,jsx,mjs,cjs}',

  '**/*.bench.{js,jsx,mjs,cjs}',

  '**/playwright.config.{js,mjs,cjs,ts}',

  '**/vite.config.{js,mjs,cjs,ts}',

  '**/vitest.config.{js,mjs,cjs,ts}',
]);

/* =========================================================
 * Test environments
 *
 * Default: jsdom.
 *
 * Pure Node tests can use the following file annotation:
 *
 * @vitest-environment node
 *
 * Node-specific file names are also supported through
 * environmentMatchGlobs in Vitest 3.x.
 *
 * environmentMatchGlobs is deprecated in newer Vitest
 * releases. This configuration intentionally targets
 * the project's existing Vitest 3.x dependency.
 * ======================================================= */

export const TEST_ENVIRONMENT_PATTERNS = Object.freeze([
  ['**/*.node.test.{js,jsx,mjs,cjs}', 'node'],

  ['**/*.node.spec.{js,jsx,mjs,cjs}', 'node'],

  ['**/*.worker.test.{js,mjs,cjs}', 'node'],

  ['**/*.worker.spec.{js,mjs,cjs}', 'node'],

  ['tests/geometry/**/*.{test,spec}.{js,mjs,cjs}', 'node'],

  ['tests/workers/**/*.{test,spec}.{js,mjs,cjs}', 'node'],
]);

/* =========================================================
 * Source-code coverage targets
 *
 * These are initial Phase 1 quality gates.
 * They must not be interpreted as measured coverage.
 * ======================================================= */

export const COVERAGE_THRESHOLDS = Object.freeze({
  lines: 70,

  statements: 70,

  functions: 65,

  branches: 60,
});

/* =========================================================
 * Critical module coverage targets
 *
 * Higher thresholds for numerical conversions,
 * schema validation and CAD protocol handling.
 * ======================================================= */

export const CRITICAL_COVERAGE_THRESHOLDS = Object.freeze({
  'src/constants/units.js': {
    lines: 90,

    statements: 90,

    functions: 85,

    branches: 80,
  },

  'src/schemas/project.schema.js': {
    lines: 85,

    statements: 85,

    functions: 80,

    branches: 75,
  },

  'src/cad/kernel/kernelProtocol.js': {
    lines: 85,

    statements: 85,

    functions: 80,

    branches: 75,
  },

  'src/workspaceStore/useWorkspaceStore.js': {
    lines: 80,

    statements: 80,

    functions: 80,

    branches: 70,
  },
});

/* =========================================================
 * Coverage inclusion
 *
 * Includes untested production source files.
 * ======================================================= */

export const COVERAGE_INCLUDE_PATTERNS = Object.freeze(['src/**/*.{js,jsx,mjs,cjs}']);

/* =========================================================
 * Coverage exclusions
 *
 * Do not exclude CAD or application business logic merely
 * because it is difficult to test.
 *
 * Native browser rendering and WASM verification remain
 * separate integration testing requirements.
 * ======================================================= */

export const COVERAGE_EXCLUDE_PATTERNS = Object.freeze([
  '**/node_modules/**',

  '**/dist/**',

  '**/build/**',

  '**/coverage/**',

  '**/test-results/**',

  '**/playwright-report/**',

  '**/.vite/**',

  '**/.vitest/**',

  '**/*.test.{js,jsx,mjs,cjs}',

  '**/*.spec.{js,jsx,mjs,cjs}',

  '**/*.bench.{js,jsx,mjs,cjs}',

  '**/*.benchmark.{js,jsx,mjs,cjs}',

  '**/*.stories.{js,jsx,mjs,cjs}',

  '**/*.story.{js,jsx,mjs,cjs}',

  '**/*.d.ts',

  '**/__tests__/**',

  '**/__mocks__/**',

  '**/__fixtures__/**',

  'src/test/**',

  'src/assets/**',

  'src/**/*.generated.{js,jsx,mjs,cjs}',

  'src/**/*.mock.{js,jsx,mjs,cjs}',

  'src/**/*.fixture.{js,jsx,mjs,cjs}',

  'src/**/generated/**',

  'src/**/vendor/**',

  'public/**',

  'tests/**',
]);

/* =========================================================
 * Deterministic test environment
 *
 * These values are test-only configuration.
 *
 * Vite environment values are supplied as strings because
 * env.js is responsible for parsing and validating them.
 *
 * The exact VITE variable names must match the existing
 * web/src/config/env.js environment schema.
 * ======================================================= */

export const TEST_ENVIRONMENT_VARIABLES = Object.freeze({
  NODE_ENV: 'test',

  TZ: 'UTC',

  LANG: 'en_US.UTF-8',

  LC_ALL: 'en_US.UTF-8',

  VITE_APP_NAME: 'JewelCAD Studio',

  VITE_APP_VERSION: '0.1.0',

  VITE_APP_ENV: 'test',

  VITE_APP_LOCALE: 'en-IN',

  VITE_APP_TIMEZONE: 'Asia/Kolkata',

  VITE_API_BASE_URL: 'http://localhost:5000/api/v1',

  VITE_API_TIMEOUT: '5000',

  VITE_ENABLE_AUTHENTICATION: 'false',

  VITE_ENABLE_BACKEND_API: 'false',

  VITE_ENABLE_MOCK_DATA: 'true',

  VITE_ENABLE_CAD_KERNEL: 'false',

  VITE_ENABLE_WASM: 'false',

  VITE_ENABLE_GEOMETRY_WORKER: 'false',

  VITE_ENABLE_AUTOSAVE: 'false',

  VITE_ENABLE_LOCAL_RECOVERY: 'false',

  VITE_ENABLE_EXTERNAL_ASSETS: 'false',

  VITE_ENABLE_AI_ASSISTANT: 'false',

  VITE_ENABLE_COLLABORATION: 'false',

  VITE_ENABLE_DEVTOOLS: 'false',

  VITE_ENABLE_PERFORMANCE_MONITORING: 'false',

  VITE_ENABLE_MSW: 'false',

  VITE_ENABLE_TELEMETRY: 'false',

  VITE_ENABLE_REMOTE_LOGGING: 'false',

  VITE_ENABLE_API_PROXY: 'false',
});

/* =========================================================
 * Test environment initialization
 *
 * Set the timezone before Vitest creates worker processes.
 *
 * Do not load production credentials into the test runtime.
 * ======================================================= */

process.env.TZ = 'UTC';

/* =========================================================
 * Fallback path aliases
 *
 * Existing Vite aliases remain authoritative.
 * These aliases ensure that all Phase 1 modules can be
 * resolved consistently by Vitest.
 * ======================================================= */

export const TEST_PATH_ALIASES = Object.freeze({
  '@': SRC_ROOT,

  '@app': resolve(SRC_ROOT, 'app'),

  '@assets': resolve(SRC_ROOT, 'assets'),

  '@config': resolve(SRC_ROOT, 'config'),

  '@constants': resolve(SRC_ROOT, 'constants'),

  '@components': resolve(SRC_ROOT, 'components'),

  '@pages': resolve(SRC_ROOT, 'pages'),

  '@layouts': resolve(SRC_ROOT, 'layouts'),

  '@routes': resolve(SRC_ROOT, 'routes'),

  '@theme': resolve(SRC_ROOT, 'theme'),

  '@contexts': resolve(SRC_ROOT, 'contexts'),

  '@providers': resolve(SRC_ROOT, 'providers'),

  '@hooks': resolve(SRC_ROOT, 'hooks'),

  '@store': resolve(SRC_ROOT, 'store'),

  '@workspaceStore': resolve(SRC_ROOT, 'workspaceStore'),

  '@services': resolve(SRC_ROOT, 'services'),

  '@schemas': resolve(SRC_ROOT, 'schemas'),

  '@utils': resolve(SRC_ROOT, 'utils'),

  '@styles': resolve(SRC_ROOT, 'styles'),

  '@features': resolve(SRC_ROOT, 'features'),

  '@cad': resolve(SRC_ROOT, 'cad'),

  '@kernel': resolve(SRC_ROOT, 'cad/kernel'),

  '@geometry': resolve(SRC_ROOT, 'cad/geometry'),

  '@viewport': resolve(SRC_ROOT, 'cad/viewport'),

  '@commands': resolve(SRC_ROOT, 'cad/commands'),

  '@jewellery': resolve(SRC_ROOT, 'jewellery'),

  '@manufacturing': resolve(SRC_ROOT, 'manufacturing'),

  '@workers': resolve(SRC_ROOT, 'workers'),

  '@test': resolve(SRC_ROOT, 'test'),
});

/* =========================================================
 * Coverage reporter configuration
 * ======================================================= */

export function createCoverageReporters({ ci = IS_CI } = {}) {
  const reporters = ['text', 'text-summary', 'html', 'json', 'json-summary', 'lcov'];

  if (ci) {
    reporters.push('cobertura');
  }

  return reporters;
}

/* =========================================================
 * Coverage configuration factory
 * ======================================================= */

export function createCoverageConfiguration({
  enabled = COVERAGE_ENABLED,

  enforceThresholds = COVERAGE_ENFORCED,

  ci = IS_CI,
} = {}) {
  return {
    provider: 'v8',

    enabled,

    all: true,

    clean: true,

    cleanOnRerun: true,

    reportOnFailure: true,

    reportsDirectory: COVERAGE_ROOT,

    reporter: createCoverageReporters({
      ci,
    }),

    include: [...COVERAGE_INCLUDE_PATTERNS],

    exclude: [...COVERAGE_EXCLUDE_PATTERNS],

    extension: ['.js', '.jsx', '.mjs', '.cjs'],

    excludeAfterRemap: true,

    allowExternal: false,

    skipFull: false,

    ...(enforceThresholds
      ? {
          thresholds: {
            ...COVERAGE_THRESHOLDS,

            ...CRITICAL_COVERAGE_THRESHOLDS,

            perFile: false,

            autoUpdate: false,
          },
        }
      : {}),
  };
}

/* =========================================================
 * Test reporters
 * ======================================================= */

export function createTestReporters({
  ci = IS_CI,

  verbose = VERBOSE_REPORTING,
} = {}) {
  if (ci) {
    return ['default', 'junit', 'json'];
  }

  if (verbose) {
    return ['verbose'];
  }

  return ['default'];
}

/* =========================================================
 * Test output files
 * ======================================================= */

export function createTestOutputFiles({ ci = IS_CI } = {}) {
  if (!ci) {
    return undefined;
  }

  return {
    junit: resolve(TEST_REPORT_ROOT, 'junit.xml'),

    json: resolve(TEST_REPORT_ROOT, 'results.json'),
  };
}

/* =========================================================
 * jsdom environment options
 *
 * Use a stable local URL to support:
 *
 * - React Router.
 * - localStorage.
 * - sessionStorage.
 * - URL parsing.
 * - Browser history.
 * - Cookie-related unit tests.
 *
 * No remote resources or script execution are enabled.
 * ======================================================= */

export const JSDOM_ENVIRONMENT_OPTIONS = Object.freeze({
  url: 'http://localhost:5173/',

  pretendToBeVisual: true,

  contentType: 'text/html',

  storageQuota: 10000000,
});

/* =========================================================
 * Fake timer configuration
 *
 * Fake timers are not automatically enabled globally.
 * Individual tests must explicitly call vi.useFakeTimers().
 *
 * Avoid mocking nextTick with the forks pool because
 * Node child-process internals rely on it.
 * ======================================================= */

export const FAKE_TIMER_CONFIG = Object.freeze({
  loopLimit: 10000,

  shouldClearNativeTimers: true,

  toFake: [
    'setTimeout',

    'clearTimeout',

    'setInterval',

    'clearInterval',

    'setImmediate',

    'clearImmediate',

    'Date',

    'performance',
  ],
});

/* =========================================================
 * Test configuration factory
 * ======================================================= */

export function createVitestTestConfiguration({
  ci = IS_CI,

  coverageEnabled = COVERAGE_ENABLED,

  enforceCoverage = COVERAGE_ENFORCED,

  verbose = VERBOSE_REPORTING,
} = {}) {
  const outputFile = createTestOutputFiles({
    ci,
  });

  return {
    name: 'jewelcad-studio-web',

    root: WEB_ROOT,

    dir: WEB_ROOT,

    /* -----------------------------------------------------
     * Test discovery
     * --------------------------------------------------- */

    include: [...TEST_INCLUDE_PATTERNS],

    exclude: [...TEST_EXCLUDE_PATTERNS],

    includeSource: [],

    /* -----------------------------------------------------
     * React and browser environment
     * --------------------------------------------------- */

    environment: 'jsdom',

    environmentOptions: {
      jsdom: {
        ...JSDOM_ENVIRONMENT_OPTIONS,
      },
    },

    environmentMatchGlobs: TEST_ENVIRONMENT_PATTERNS.map(([pattern, environment]) => [
      pattern,
      environment,
    ]),

    globals: true,

    css: true,

    /* -----------------------------------------------------
     * Centralized setup
     *
     * setup.js must conditionally install DOM-specific
     * mocks when running inside the Node environment.
     * --------------------------------------------------- */

    setupFiles: [TEST_SETUP_FILE],

    env: {
      ...TEST_ENVIRONMENT_VARIABLES,
    },

    /* -----------------------------------------------------
     * Deterministic isolation
     * --------------------------------------------------- */

    isolate: true,

    pool: 'forks',

    poolOptions: {
      forks: {
        isolate: true,

        singleFork: false,
      },
    },

    fileParallelism: true,

    minWorkers: TEST_EXECUTION_CONFIG.minimumWorkers,

    maxWorkers: TEST_EXECUTION_CONFIG.maximumWorkers,

    maxConcurrency: TEST_EXECUTION_CONFIG.maximumConcurrency,

    sequence: {
      shuffle: false,

      concurrent: false,

      seed: TEST_EXECUTION_CONFIG.randomSeed,

      hooks: 'stack',

      setupFiles: 'list',
    },

    /* -----------------------------------------------------
     * Mock cleanup
     *
     * clearMocks removes call history.
     * mockReset resets mock implementations.
     * restoreMocks restores original implementations.
     *
     * Each test must configure its own required mocks.
     * --------------------------------------------------- */

    clearMocks: true,

    mockReset: true,

    restoreMocks: true,

    unstubGlobals: true,

    unstubEnvs: true,

    /* -----------------------------------------------------
     * Test lifecycle limits
     * --------------------------------------------------- */

    testTimeout: TEST_EXECUTION_CONFIG.testTimeoutMs,

    hookTimeout: TEST_EXECUTION_CONFIG.hookTimeoutMs,

    teardownTimeout: TEST_EXECUTION_CONFIG.teardownTimeoutMs,

    slowTestThreshold: TEST_EXECUTION_CONFIG.slowTestThresholdMs,

    retry: TEST_EXECUTION_CONFIG.retryCount,

    bail: 0,

    /* -----------------------------------------------------
     * Test integrity
     * --------------------------------------------------- */

    allowOnly: !ci,

    passWithNoTests: false,

    dangerouslyIgnoreUnhandledErrors: false,

    update: false,

    /* -----------------------------------------------------
     * Timer testing
     * --------------------------------------------------- */

    fakeTimers: {
      ...FAKE_TIMER_CONFIG,

      toFake: [...FAKE_TIMER_CONFIG.toFake],
    },

    /* -----------------------------------------------------
     * Watch mode
     * --------------------------------------------------- */

    watch: !ci,

    watchExclude: [
      '**/node_modules/**',

      '**/dist/**',

      '**/coverage/**',

      '**/test-results/**',

      '**/playwright-report/**',
    ],

    /* -----------------------------------------------------
     * Reporting
     * --------------------------------------------------- */

    reporters: createTestReporters({
      ci,

      verbose,
    }),

    ...(outputFile
      ? {
          outputFile,
        }
      : {}),

    silent: false,

    printConsoleTrace: false,

    hideSkippedTests: false,

    /* -----------------------------------------------------
     * Coverage
     * --------------------------------------------------- */

    coverage: createCoverageConfiguration({
      enabled: coverageEnabled,

      enforceThresholds: enforceCoverage,

      ci,
    }),

    /* -----------------------------------------------------
     * Type checking
     *
     * JewelCAD Studio currently uses JavaScript and JSX.
     * ESLint remains responsible for static code checks.
     * --------------------------------------------------- */

    typecheck: {
      enabled: false,
    },

    /* -----------------------------------------------------
     * Vitest UI
     *
     * UI is enabled explicitly through the CLI.
     * --------------------------------------------------- */

    ui: false,

    open: false,

    /* -----------------------------------------------------
     * Dependency transformation
     *
     * Vite handles React JSX and ESM transformations.
     * Inline selected dependencies that may otherwise
     * encounter ESM/CJS interoperability issues.
     * --------------------------------------------------- */

    server: {
      deps: {
        inline: [
          '@mui/material',

          '@mui/system',

          '@mui/icons-material',

          '@emotion/react',

          '@emotion/styled',

          '@react-three/fiber',

          '@react-three/drei',
        ],
      },
    },
  };
}

/* =========================================================
 * Vite configuration resolution
 *
 * Supports existing Vite configuration exports as:
 *
 * - Plain configuration object.
 * - Configuration function.
 * - Asynchronous configuration function.
 * - Promise-based configuration.
 * ======================================================= */

export async function resolveExistingViteConfig(configEnvironment = {}) {
  const environment = {
    ...configEnvironment,

    command: 'serve',

    mode: 'test',

    isSsrBuild: false,

    isPreview: false,
  };

  const resolved =
    typeof viteConfig === 'function' ? await viteConfig(environment) : await viteConfig;

  if (!resolved || typeof resolved !== 'object' || Array.isArray(resolved)) {
    throw new Error('[JewelCAD Vitest] Existing Vite configuration is invalid.');
  }

  return resolved;
}

/* =========================================================
 * Path alias resolution
 *
 * Existing Vite aliases take precedence.
 *
 * Supports object-based and array-based Vite aliases.
 * ======================================================= */

export function resolveTestAliases(existingAliases) {
  const fallbackAliases = Object.entries(TEST_PATH_ALIASES).map(([find, replacement]) => ({
    find,

    replacement,
  }));

  const normalizedExistingAliases = Array.isArray(existingAliases)
    ? existingAliases
    : Object.entries(existingAliases ?? {}).map(([find, replacement]) => ({
        find,

        replacement,
      }));

  const existingNames = new Set(
    normalizedExistingAliases
      .filter((alias) => typeof alias.find === 'string')
      .map((alias) => alias.find),
  );

  const missingAliases = fallbackAliases.filter((alias) => !existingNames.has(alias.find));

  return [...normalizedExistingAliases, ...missingAliases];
}

/* =========================================================
 * Test-only Vite overrides
 *
 * Preserve the React plugin, JSX transformation,
 * asset handling and existing CAD worker configuration.
 *
 * Do not add another React Vite plugin.
 * ======================================================= */

export function createTestViteOverrides() {
  return {
    root: WEB_ROOT,

    cacheDir: resolve(WEB_ROOT, 'node_modules/.vite-vitest'),

    clearScreen: false,

    resolve: {
      dedupe: [
        'react',

        'react-dom',

        'react-redux',

        'three',

        '@react-three/fiber',

        '@emotion/react',

        '@emotion/styled',
      ],
    },

    /* -----------------------------------------------------
     * Disable application development server behavior.
     * --------------------------------------------------- */

    server: {
      host: '127.0.0.1',

      open: false,

      hmr: false,

      strictPort: false,

      cors: false,

      proxy: {},
    },

    /* -----------------------------------------------------
     * Worker configuration
     *
     * Keep ES module worker support consistent with
     * geometry.worker.js and kernelClient.js.
     *
     * Real browser Worker APIs are not supplied by jsdom.
     * Tests must use injected worker implementations.
     * --------------------------------------------------- */

    worker: {
      format: 'es',
    },

    /* -----------------------------------------------------
     * Dependency optimization
     *
     * Avoid attempting to prebundle an unselected
     * OpenCascade.js WASM distribution.
     * --------------------------------------------------- */

    optimizeDeps: {
      exclude: ['opencascade.js'],
    },

    /* -----------------------------------------------------
     * Test-specific compile-time definitions.
     * --------------------------------------------------- */

    define: {
      __APP_BUILD_MODE__: JSON.stringify('test'),

      __APP_IS_PRODUCTION_BUILD__: JSON.stringify(false),
    },
  };
}

/* =========================================================
 * Complete Vitest configuration factory
 * ======================================================= */

export async function createVitestConfiguration(configEnvironment = {}, options = {}) {
  const existingViteConfig = await resolveExistingViteConfig(configEnvironment);

  const testOverrides = createTestViteOverrides();

  const mergedConfiguration = mergeConfig(
    existingViteConfig,

    testOverrides,
  );

  /**
   * mergeConfig performs recursive merging.
   *
   * Assign the proxy configuration explicitly after
   * merging so that existing development proxy entries
   * cannot remain active during tests.
   */

  mergedConfiguration.server = {
    ...mergedConfiguration.server,

    host: '127.0.0.1',

    open: false,

    hmr: false,

    cors: false,

    proxy: {},
  };

  mergedConfiguration.resolve = {
    ...mergedConfiguration.resolve,

    alias: resolveTestAliases(existingViteConfig.resolve?.alias),
  };

  /**
   * Keep test mode explicit.
   *
   * Existing production build settings are retained
   * without executing a production build.
   */

  mergedConfiguration.mode = 'test';

  /**
   * Vitest owns the complete test configuration.
   *
   * Do not merge an existing test object because array
   * merging could duplicate setup files or test patterns.
   */

  mergedConfiguration.test = createVitestTestConfiguration(options);

  return mergedConfiguration;
}

/* =========================================================
 * Configuration validation
 *
 * Structural validation only.
 * Does not execute tests or verify native CAD operations.
 * ======================================================= */

export function validateVitestConfiguration(configuration) {
  const errors = [];

  const test = configuration?.test;

  if (!test) {
    return {
      valid: false,

      errors: ['Vitest test configuration is missing.'],
    };
  }

  if (test.environment !== 'jsdom') {
    errors.push('The default test environment must be jsdom.');
  }

  if (!Array.isArray(test.setupFiles) || !test.setupFiles.includes(TEST_SETUP_FILE)) {
    errors.push('The centralized test setup file is missing.');
  }

  if (test.isolate !== true) {
    errors.push('Test file isolation must be enabled.');
  }

  if (test.pool !== 'forks') {
    errors.push('The test process pool must use forks.');
  }

  if (test.sequence?.shuffle !== false) {
    errors.push('Random test ordering must be disabled.');
  }

  if (test.sequence?.concurrent !== false) {
    errors.push('Concurrent execution within test files must be disabled.');
  }

  if (test.clearMocks !== true || test.mockReset !== true || test.restoreMocks !== true) {
    errors.push('Automatic mock cleanup must be enabled.');
  }

  if (test.unstubGlobals !== true || test.unstubEnvs !== true) {
    errors.push('Global and environment stubs must be restored.');
  }

  if (test.passWithNoTests !== false) {
    errors.push('Empty test suites must not report success.');
  }

  if (test.dangerouslyIgnoreUnhandledErrors !== false) {
    errors.push('Unhandled test errors must not be ignored.');
  }

  if (!test.exclude?.includes('**/tests/e2e/**')) {
    errors.push('Playwright tests must be excluded.');
  }

  if (!test.exclude?.includes('**/tests/performance/**')) {
    errors.push('Performance benchmarks must be excluded.');
  }

  if (test.coverage?.provider !== 'v8') {
    errors.push('The coverage provider must be V8.');
  }

  if (test.env?.VITE_ENABLE_CAD_KERNEL !== 'false') {
    errors.push('Native CAD initialization must be disabled by default.');
  }

  if (test.env?.VITE_ENABLE_BACKEND_API !== 'false') {
    errors.push('Backend API integration must be disabled by default.');
  }

  if (Object.keys(configuration.server?.proxy ?? {}).length > 0) {
    errors.push('Development API proxy entries must be disabled.');
  }

  if (
    !Number.isSafeInteger(test.minWorkers) ||
    !Number.isSafeInteger(test.maxWorkers) ||
    test.minWorkers < 1 ||
    test.maxWorkers < test.minWorkers
  ) {
    errors.push('Test worker limits are invalid.');
  }

  if (configuration.worker?.format !== 'es') {
    errors.push('CAD worker output must use ES modules.');
  }

  return {
    valid: errors.length === 0,

    errors,

    version: VITEST_CONFIG_VERSION,

    testsExecuted: false,

    coverageMeasured: false,

    nativeCadVerified: false,
  };
}

/* =========================================================
 * Safe test configuration diagnostics
 *
 * Does not expose raw environment variables, credentials,
 * API tokens or private project information.
 * ======================================================= */

export function getVitestConfigurationDiagnostics(configuration) {
  const test = configuration?.test ?? {};

  return {
    version: VITEST_CONFIG_VERSION,

    name: test.name ?? 'unknown',

    environment: test.environment ?? 'unknown',

    mode: configuration?.mode ?? 'unknown',

    pool: test.pool ?? 'unknown',

    isolate: test.isolate === true,

    minimumWorkers: test.minWorkers ?? null,

    maximumWorkers: test.maxWorkers ?? null,

    maximumConcurrency: test.maxConcurrency ?? null,

    testTimeoutMs: test.testTimeout ?? null,

    hookTimeoutMs: test.hookTimeout ?? null,

    setupFileCount: test.setupFiles?.length ?? 0,

    includePatternCount: test.include?.length ?? 0,

    excludePatternCount: test.exclude?.length ?? 0,

    coverage: {
      provider: test.coverage?.provider ?? null,

      enabled: test.coverage?.enabled === true,

      thresholdsEnforced: Boolean(test.coverage?.thresholds),

      targets: test.coverage?.thresholds
        ? {
            lines: test.coverage.thresholds.lines,

            statements: test.coverage.thresholds.statements,

            functions: test.coverage.thresholds.functions,

            branches: test.coverage.thresholds.branches,
          }
        : null,
    },

    ci: {
      watchEnabled: test.watch === true,

      exclusiveTestsAllowed: test.allowOnly === true,

      retryCount: test.retry ?? null,
    },

    validation: validateVitestConfiguration(configuration),

    verification: {
      testsExecuted: false,

      coverageMeasured: false,

      browserWorkerVerified: false,

      webgl2Verified: false,

      nativeCadVerified: false,

      manufacturingCertified: false,
    },
  };
}

/* =========================================================
 * Isolated configuration test utilities
 *
 * These utilities test configuration behavior.
 * They do not create a real Vitest worker or execute
 * application test suites.
 * ======================================================= */

export function createTestConfigurationFixture({
  ci = false,

  coverageEnabled = false,

  enforceCoverage = true,
} = {}) {
  return {
    mode: 'test',

    root: WEB_ROOT,

    server: {
      proxy: {},
    },

    worker: {
      format: 'es',
    },

    resolve: {
      alias: resolveTestAliases({}),
    },

    test: createVitestTestConfiguration({
      ci,

      coverageEnabled,

      enforceCoverage,
    }),
  };
}

/* =========================================================
 * Configuration self-checks
 * ======================================================= */

export function runVitestConfigurationSelfChecks() {
  const results = [];

  function record(name, passed) {
    results.push({
      name,

      passed: passed === true,
    });
  }

  const localConfiguration = createTestConfigurationFixture();

  const ciConfiguration = createTestConfigurationFixture({
    ci: true,

    coverageEnabled: true,

    enforceCoverage: true,
  });

  record(
    'Local test configuration is structurally valid',

    validateVitestConfiguration(localConfiguration).valid,
  );

  record(
    'CI test configuration is structurally valid',

    validateVitestConfiguration(ciConfiguration).valid,
  );

  record(
    'Boolean environment values are parsed',

    parseBooleanEnvironment('true') === true && parseBooleanEnvironment('false', true) === false,
  );

  record(
    'Invalid integer values use the fallback',

    parseIntegerEnvironment('invalid', 4) === 4,
  );

  record(
    'Out-of-range worker counts are rejected',

    parseIntegerEnvironment('100', 4, {
      minimum: 1,

      maximum: 16,
    }) === 4,
  );

  record(
    'CI watch mode is disabled',

    ciConfiguration.test.watch === false,
  );

  record(
    'CI exclusive tests are prohibited',

    ciConfiguration.test.allowOnly === false,
  );

  record(
    'CI does not retry failing tests automatically',

    ciConfiguration.test.retry === 0,
  );

  record(
    'Empty test suites fail',

    ciConfiguration.test.passWithNoTests === false,
  );

  record(
    'Coverage enforcement is enabled when requested',

    ciConfiguration.test.coverage.thresholds.lines === COVERAGE_THRESHOLDS.lines,
  );

  const reportOnlyCoverage = createCoverageConfiguration({
    enabled: true,

    enforceThresholds: false,
  });

  record(
    'Report-only coverage mode is supported',

    reportOnlyCoverage.enabled === true && reportOnlyCoverage.thresholds === undefined,
  );

  record(
    'Playwright tests are excluded',

    localConfiguration.test.exclude.includes('**/tests/e2e/**'),
  );

  record(
    'CAD kernel is disabled by default',

    localConfiguration.test.env.VITE_ENABLE_CAD_KERNEL === 'false',
  );

  record(
    'Worker tests support the Node environment',

    localConfiguration.test.environmentMatchGlobs.some(
      ([pattern, environment]) => pattern.includes('worker.test') && environment === 'node',
    ),
  );

  const existingAliasPath = resolve(WEB_ROOT, 'custom-test-alias');

  const aliases = resolveTestAliases({
    '@config': existingAliasPath,
  });

  record(
    'Existing Vite aliases take precedence',

    aliases.find((alias) => alias.find === '@config')?.replacement === existingAliasPath,
  );

  record(
    'Missing aliases are supplied automatically',

    aliases.some((alias) => alias.find === '@kernel'),
  );

  record(
    'Automatic mock restoration is enabled',

    localConfiguration.test.restoreMocks === true &&
      localConfiguration.test.unstubGlobals === true &&
      localConfiguration.test.unstubEnvs === true,
  );

  const passed = results.filter((result) => result.passed).length;

  return {
    success: passed === results.length,

    total: results.length,

    passed,

    failed: results.length - passed,

    results,

    applicationTestsExecuted: false,

    coverageMeasured: false,

    nativeCadVerified: false,
  };
}

/* =========================================================
 * Public configuration service
 * ======================================================= */

export const vitestConfigurationService = Object.freeze({
  version: VITEST_CONFIG_VERSION,

  paths: Object.freeze({
    webRoot: WEB_ROOT,

    projectRoot: PROJECT_ROOT,

    srcRoot: SRC_ROOT,

    testRoot: TEST_ROOT,

    setupFile: TEST_SETUP_FILE,

    coverageRoot: COVERAGE_ROOT,

    reportRoot: TEST_REPORT_ROOT,
  }),

  execution: TEST_EXECUTION_CONFIG,

  coverageThresholds: COVERAGE_THRESHOLDS,

  criticalCoverageThresholds: CRITICAL_COVERAGE_THRESHOLDS,

  createConfiguration: createVitestConfiguration,

  createTestConfiguration: createVitestTestConfiguration,

  createCoverageConfiguration,

  createTestConfigurationFixture,

  resolveExistingViteConfig,

  resolveTestAliases,

  validateConfiguration: validateVitestConfiguration,

  getDiagnostics: getVitestConfigurationDiagnostics,

  runSelfChecks: runVitestConfigurationSelfChecks,
});

/* =========================================================
 * Default Vitest configuration
 *
 * Reuses the existing Vite configuration rather than
 * duplicating React plugins, aliases or worker settings.
 * ======================================================= */

export default defineConfig(async (configEnvironment) => {
  const configuration = await createVitestConfiguration(configEnvironment);

  const validation = validateVitestConfiguration(configuration);

  if (!validation.valid) {
    throw new Error(
      ['[JewelCAD Vitest] Invalid test configuration.', ...validation.errors].join('\n'),
    );
  }

  return configuration;
});

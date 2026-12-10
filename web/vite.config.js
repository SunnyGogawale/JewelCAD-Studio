import path from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// ============================================================
// JEWELCAD STUDIO
// Centralized Vite Configuration
// Phase 1 - Step 1.2.3
// ============================================================

// ============================================================
// 01. PROJECT DIRECTORY RESOLUTION
// ============================================================

const currentFile = fileURLToPath(import.meta.url);

const WEB_ROOT = path.dirname(currentFile);

const PROJECT_ROOT = path.resolve(WEB_ROOT, '..');

const SRC_ROOT = path.resolve(WEB_ROOT, 'src');

const PUBLIC_ROOT = path.resolve(WEB_ROOT, 'public');

const DIST_ROOT = path.resolve(WEB_ROOT, 'dist');

const CACHE_ROOT = path.resolve(WEB_ROOT, 'node_modules', '.vite');

// ============================================================
// 02. ENVIRONMENT PARSING UTILITIES
// ============================================================

/**
 * Parse a strict Boolean environment value.
 *
 * Supported values:
 * true
 * false
 * 1
 * 0
 */
function parseBoolean(value, fallback = false, name = 'Boolean value') {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }

  const normalizedValue = String(value).trim().toLowerCase();

  if (normalizedValue === 'true' || normalizedValue === '1') {
    return true;
  }

  if (normalizedValue === 'false' || normalizedValue === '0') {
    return false;
  }

  throw new Error(`[JewelCAD Studio] Invalid ${name}: "${value}". Expected true or false.`);
}

/**
 * Parse and validate an integer environment value.
 */
function parseInteger(
  value,
  fallback,
  { name = 'Integer value', min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER } = {},
) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }

  const normalizedValue = String(value).trim();

  if (!/^-?\d+$/.test(normalizedValue)) {
    throw new Error(`[JewelCAD Studio] Invalid ${name}: "${value}". Expected an integer.`);
  }

  const parsedValue = Number(normalizedValue);

  if (!Number.isSafeInteger(parsedValue) || parsedValue < min || parsedValue > max) {
    throw new Error(
      `[JewelCAD Studio] Invalid ${name}. Expected a value between ${min} and ${max}.`,
    );
  }

  return parsedValue;
}

/**
 * Parse and validate an HTTP or HTTPS URL.
 */
function parseHttpUrl(value, name) {
  let parsedUrl;

  try {
    parsedUrl = new URL(value);
  } catch {
    throw new Error(`[JewelCAD Studio] Invalid ${name}: "${value}".`);
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error(`[JewelCAD Studio] ${name} must use HTTP or HTTPS.`);
  }

  if (parsedUrl.username || parsedUrl.password) {
    throw new Error(`[JewelCAD Studio] ${name} must not contain credentials.`);
  }

  if (parsedUrl.search || parsedUrl.hash) {
    throw new Error(`[JewelCAD Studio] ${name} must not contain a query or fragment.`);
  }

  return parsedUrl;
}

/**
 * Validate the application's public base path.
 */
function normalizeBasePath(value = '/') {
  const basePath = String(value).trim() || '/';

  if (
    !basePath.startsWith('/') ||
    basePath.startsWith('//') ||
    /[?#\\\s]/.test(basePath) ||
    basePath.split('/').some((segment) => {
      return segment === '.' || segment === '..';
    })
  ) {
    throw new Error(`[JewelCAD Studio] Invalid VITE_APP_BASE_PATH: "${value}".`);
  }

  return basePath.endsWith('/') ? basePath : `${basePath}/`;
}

// ============================================================
// 03. CENTRALIZED SOURCE PATH ALIASES
// ============================================================

const aliases = {
  '@': SRC_ROOT,

  '@app': path.resolve(SRC_ROOT, 'app'),

  '@assets': path.resolve(SRC_ROOT, 'assets'),

  '@config': path.resolve(SRC_ROOT, 'config'),

  '@constants': path.resolve(SRC_ROOT, 'constants'),

  '@components': path.resolve(SRC_ROOT, 'components'),

  '@pages': path.resolve(SRC_ROOT, 'pages'),

  '@layouts': path.resolve(SRC_ROOT, 'layouts'),

  '@routes': path.resolve(SRC_ROOT, 'routes'),

  '@theme': path.resolve(SRC_ROOT, 'theme'),

  '@contexts': path.resolve(SRC_ROOT, 'contexts'),

  '@providers': path.resolve(SRC_ROOT, 'providers'),

  '@hooks': path.resolve(SRC_ROOT, 'hooks'),

  '@store': path.resolve(SRC_ROOT, 'store'),

  '@workspaceStore': path.resolve(SRC_ROOT, 'workspaceStore'),

  '@services': path.resolve(SRC_ROOT, 'services'),

  '@schemas': path.resolve(SRC_ROOT, 'schemas'),

  '@utils': path.resolve(SRC_ROOT, 'utils'),

  '@styles': path.resolve(SRC_ROOT, 'styles'),

  '@features': path.resolve(SRC_ROOT, 'features'),

  '@cad': path.resolve(SRC_ROOT, 'cad'),

  '@kernel': path.resolve(SRC_ROOT, 'cad', 'kernel'),

  '@geometry': path.resolve(SRC_ROOT, 'cad', 'geometry'),

  '@viewport': path.resolve(SRC_ROOT, 'cad', 'viewport'),

  '@commands': path.resolve(SRC_ROOT, 'cad', 'commands'),

  '@jewellery': path.resolve(SRC_ROOT, 'jewellery'),

  '@manufacturing': path.resolve(SRC_ROOT, 'manufacturing'),

  '@workers': path.resolve(SRC_ROOT, 'workers'),

  '@test': path.resolve(SRC_ROOT, 'test'),
};

// ============================================================
// 04. DEVELOPMENT SECURITY HEADERS
// ============================================================

function createSecurityHeaders({ crossOriginIsolation = false } = {}) {
  const headers = {
    'X-Content-Type-Options': 'nosniff',

    'X-Frame-Options': 'DENY',

    'Referrer-Policy': 'strict-origin-when-cross-origin',

    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };

  if (crossOriginIsolation) {
    headers['Cross-Origin-Opener-Policy'] = 'same-origin';

    headers['Cross-Origin-Embedder-Policy'] = 'require-corp';

    headers['Cross-Origin-Resource-Policy'] = 'same-origin';
  }

  return headers;
}

// ============================================================
// 05. BACKEND API PROXY CONFIGURATION
// ============================================================

function createApiProxy({ enabled, target, timeout }) {
  if (!enabled) {
    return undefined;
  }

  const targetUrl = parseHttpUrl(target, 'VITE_DEV_API_PROXY_TARGET');

  if (targetUrl.pathname !== '/') {
    throw new Error('[JewelCAD Studio] API proxy target must be an origin without an API path.');
  }

  return {
    '^/api(?:/|$)': {
      target: targetUrl.origin,

      changeOrigin: true,

      secure: true,

      ws: false,

      timeout,

      proxyTimeout: timeout,

      configure(proxy) {
        proxy.on('error', (error) => {
          console.error('[JewelCAD Studio] Development API proxy error:', error.message);
        });
      },
    },
  };
}

// ============================================================
// 06. PRODUCTION VENDOR CHUNK CONFIGURATION
// ============================================================

/**
 * Create predictable chunks for selected third-party libraries.
 *
 * Application-level lazy loading remains necessary.
 * Manual chunks alone do not make modules lazy.
 */
function resolveVendorChunk(moduleId) {
  const normalizedId = moduleId.replace(/\\/g, '/');

  if (!normalizedId.includes('/node_modules/')) {
    return undefined;
  }

  // Keep React and its runtime dependencies together.

  if (/\/node_modules\/(?:react|react-dom|scheduler|react-is)\//.test(normalizedId)) {
    return 'vendor-react';
  }

  // Keep Material UI and Emotion in a shared UI chunk.

  if (/\/node_modules\/(?:@mui|@emotion)\//.test(normalizedId)) {
    return 'vendor-ui';
  }

  // Keep the Three.js rendering ecosystem together.

  if (/\/node_modules\/(?:three|three-stdlib|@react-three)\//.test(normalizedId)) {
    return 'vendor-three';
  }

  // Let Rollup handle all remaining dependencies automatically.

  return undefined;
}

// ============================================================
// 07. CENTRALIZED VITE CONFIGURATION
// ============================================================

export default defineConfig(({ command, mode }) => {
  // ----------------------------------------------------------
  // 07.1. Environment loading
  // ----------------------------------------------------------

  const env = loadEnv(mode, WEB_ROOT, 'VITE_');

  const isDevelopment = mode === 'development';

  const isProductionBuild = command === 'build' && mode !== 'development';

  const appBasePath = normalizeBasePath(env.VITE_APP_BASE_PATH || '/');

  // ----------------------------------------------------------
  // 07.2. Development server settings
  // ----------------------------------------------------------

  const devHost = env.VITE_DEV_HOST || 'localhost';

  const devPort = parseInteger(env.VITE_DEV_PORT, 5173, {
    name: 'VITE_DEV_PORT',
    min: 1,
    max: 65535,
  });

  const strictPort = parseBoolean(env.VITE_DEV_STRICT_PORT, true, 'VITE_DEV_STRICT_PORT');

  const autoOpenBrowser = parseBoolean(env.VITE_DEV_OPEN_BROWSER, false, 'VITE_DEV_OPEN_BROWSER');

  const enableHmr = parseBoolean(env.VITE_DEV_HMR, true, 'VITE_DEV_HMR');

  const enablePolling = parseBoolean(env.VITE_DEV_USE_POLLING, false, 'VITE_DEV_USE_POLLING');

  // ----------------------------------------------------------
  // 07.3. Backend API configuration
  // ----------------------------------------------------------

  const apiBaseUrl = env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

  const apiTimeout = parseInteger(env.VITE_API_TIMEOUT_MS, 30000, {
    name: 'VITE_API_TIMEOUT_MS',
    min: 1000,
    max: 300000,
  });

  const enableBackendApi = parseBoolean(
    env.VITE_ENABLE_BACKEND_API,
    false,
    'VITE_ENABLE_BACKEND_API',
  );

  const enableApiProxy = parseBoolean(
    env.VITE_DEV_ENABLE_API_PROXY,
    enableBackendApi,
    'VITE_DEV_ENABLE_API_PROXY',
  );

  const defaultProxyTarget = apiBaseUrl.startsWith('/')
    ? 'http://localhost:5000'
    : parseHttpUrl(apiBaseUrl, 'VITE_API_BASE_URL').origin;

  const apiProxyTarget = env.VITE_DEV_API_PROXY_TARGET || defaultProxyTarget;

  // ----------------------------------------------------------
  // 07.4. CAD and WebAssembly feasibility configuration
  // ----------------------------------------------------------

  const enableCadKernel = parseBoolean(env.VITE_ENABLE_CAD_KERNEL, false, 'VITE_ENABLE_CAD_KERNEL');

  const enableWasmThreads = parseBoolean(
    env.VITE_CAD_WASM_ENABLE_THREADS,
    false,
    'VITE_CAD_WASM_ENABLE_THREADS',
  );

  const enableWasmSimd = parseBoolean(
    env.VITE_CAD_WASM_ENABLE_SIMD,
    false,
    'VITE_CAD_WASM_ENABLE_SIMD',
  );

  const enableCrossOriginIsolation = parseBoolean(
    env.VITE_ENABLE_CROSS_ORIGIN_ISOLATION,
    false,
    'VITE_ENABLE_CROSS_ORIGIN_ISOLATION',
  );

  const crossOriginIsolation = enableCrossOriginIsolation || (enableCadKernel && enableWasmThreads);

  // ----------------------------------------------------------
  // 07.5. Production build configuration
  // ----------------------------------------------------------

  const enableSourceMaps = parseBoolean(env.VITE_BUILD_SOURCEMAP, false, 'VITE_BUILD_SOURCEMAP');

  const enableBuildMinification = parseBoolean(env.VITE_BUILD_MINIFY, true, 'VITE_BUILD_MINIFY');

  const enableBuildManifest = parseBoolean(env.VITE_BUILD_MANIFEST, true, 'VITE_BUILD_MANIFEST');

  const enableManualChunks = parseBoolean(
    env.VITE_BUILD_MANUAL_CHUNKS,
    true,
    'VITE_BUILD_MANUAL_CHUNKS',
  );

  const chunkSizeWarningLimit = parseInteger(env.VITE_BUILD_CHUNK_WARNING_LIMIT_KB, 1000, {
    name: 'VITE_BUILD_CHUNK_WARNING_LIMIT_KB',
    min: 100,
    max: 10000,
  });

  // ----------------------------------------------------------
  // 07.6. Preview server configuration
  // ----------------------------------------------------------

  const previewPort = parseInteger(env.VITE_PREVIEW_PORT, 4173, {
    name: 'VITE_PREVIEW_PORT',
    min: 1,
    max: 65535,
  });

  // ----------------------------------------------------------
  // 07.7. Shared server security headers
  // ----------------------------------------------------------

  const securityHeaders = createSecurityHeaders({
    crossOriginIsolation,
  });

  // ----------------------------------------------------------
  // 07.8. Development configuration diagnostics
  // ----------------------------------------------------------

  if (command === 'serve' && isDevelopment) {
    console.info('\n[JewelCAD Studio] Vite configuration');

    console.info(`Environment: ${mode}`);

    console.info(`Application base: ${appBasePath}`);

    console.info(`Development port: ${devPort}`);

    console.info(`Backend API: ${enableBackendApi ? 'enabled' : 'disabled'}`);

    console.info(`API proxy: ${enableApiProxy ? 'enabled' : 'disabled'}`);

    console.info(`CAD kernel flag: ${enableCadKernel ? 'enabled' : 'disabled'}`);

    console.info(`WASM threads requested: ${enableWasmThreads}`);

    console.info(`WASM SIMD requested: ${enableWasmSimd}`);

    console.info(`Cross-origin isolation: ${crossOriginIsolation}`);

    console.info('');
  }

  // ==========================================================
  // 08. FINAL VITE CONFIGURATION
  // ==========================================================

  return {
    // --------------------------------------------------------
    // 08.1. Application directories
    // --------------------------------------------------------

    root: WEB_ROOT,

    base: appBasePath,

    publicDir: PUBLIC_ROOT,

    envDir: WEB_ROOT,

    envPrefix: 'VITE_',

    cacheDir: CACHE_ROOT,

    appType: 'spa',

    clearScreen: false,

    ssr: {
      resolve: {
        externalConditions: ['node', 'module-sync'],
      },
    },

    // --------------------------------------------------------
    // 08.2. React JSX configuration
    // --------------------------------------------------------

    plugins: [
      react({
        jsxRuntime: 'automatic',

        include: /\.(js|jsx|ts|tsx)$/,
      }),
    ],

    // --------------------------------------------------------
    // 08.3. Source resolution
    // --------------------------------------------------------

    resolve: {
      alias: aliases,

      extensions: ['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],

      dedupe: [
        'react',
        'react-dom',
        'three',
        '@react-three/fiber',
        '@emotion/react',
        '@emotion/styled',
      ],

      preserveSymlinks: false,
    },

    // --------------------------------------------------------
    // 08.4. Static asset configuration
    // --------------------------------------------------------

    assetsInclude: [
      '**/*.wasm',

      '**/*.glb',
      '**/*.gltf',

      '**/*.obj',
      '**/*.mtl',

      '**/*.stl',

      '**/*.step',
      '**/*.stp',

      '**/*.iges',
      '**/*.igs',

      '**/*.brep',

      '**/*.dxf',

      '**/*.hdr',
      '**/*.exr',

      '**/*.fbx',

      '**/*.3dm',
    ],

    // --------------------------------------------------------
    // 08.5. Dependency optimization
    // --------------------------------------------------------

    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',

        '@mui/material',
        '@emotion/react',
        '@emotion/styled',

        'react-router-dom',

        'three',
        '@react-three/fiber',
        '@react-three/drei',

        '@reduxjs/toolkit',
        'react-redux',

        'zustand',

        '@tanstack/react-query',

        'axios',

        'zod',

        'idb',
      ],

      // OpenCascade will be evaluated independently.
      // Do not add an uninstalled CAD kernel to include.
      exclude: ['opencascade.js'],

      esbuildOptions: {
        target: 'es2022',
      },
    },

    // --------------------------------------------------------
    // 08.6. Geometry Web Worker configuration
    // --------------------------------------------------------

    worker: {
      format: 'es',

      rollupOptions: {
        output: {
          entryFileNames: 'assets/workers/[name]-[hash].js',

          chunkFileNames: 'assets/workers/chunks/[name]-[hash].js',

          assetFileNames: 'assets/workers/[name]-[hash][extname]',
        },
      },
    },

    // --------------------------------------------------------
    // 08.7. Development server configuration
    // --------------------------------------------------------

    server: {
      host: devHost,

      port: devPort,

      strictPort,

      open: autoOpenBrowser,

      hmr: enableHmr
        ? {
            overlay: true,
          }
        : false,

      // Keep Vite's host validation enabled.
      allowedHosts: [],

      cors: false,

      headers: securityHeaders,

      proxy: createApiProxy({
        enabled: enableApiProxy,
        target: apiProxyTarget,
        timeout: apiTimeout,
      }),

      fs: {
        strict: true,

        // Required for the npm monorepo workspace.
        allow: [PROJECT_ROOT],

        deny: [
          '.env',
          '.env.*',

          '*.{crt,pem,key,p12,pfx}',

          '**/.git/**',

          '**/.npmrc',

          '**/secrets/**',

          '**/credentials/**',

          '**/server/storage/**',

          '**/local-projects/**',

          '**/recovery/**',

          '**/backups/**',
        ],
      },

      watch: {
        usePolling: enablePolling,

        ignored: [
          '**/node_modules/**',

          '**/.git/**',

          '**/dist/**',

          '**/coverage/**',

          '**/playwright-report/**',

          '**/test-results/**',

          '**/generated/**',

          '**/local-projects/**',

          '**/backups/**',
        ],
      },

      warmup: {
        clientFiles: ['./src/main.jsx', './src/App.jsx'],
      },
    },

    // --------------------------------------------------------
    // 08.8. CSS configuration
    // --------------------------------------------------------

    css: {
      devSourcemap: isDevelopment,
    },

    // --------------------------------------------------------
    // 08.9. JavaScript transformation
    // --------------------------------------------------------

    esbuild: {
      legalComments: 'eof',
    },

    // --------------------------------------------------------
    // 08.10. Production build configuration
    // --------------------------------------------------------

    build: {
      target: 'es2022',

      outDir: DIST_ROOT,

      assetsDir: 'assets',

      emptyOutDir: true,

      copyPublicDir: true,

      sourcemap: enableSourceMaps,

      minify: enableBuildMinification ? 'esbuild' : false,

      cssMinify: enableBuildMinification,

      cssCodeSplit: true,

      manifest: enableBuildManifest,

      // Prevent binary geometry assets from being inlined
      // as Base64 strings inside JavaScript bundles.
      assetsInlineLimit: 0,

      chunkSizeWarningLimit,

      reportCompressedSize: true,

      modulePreload: {
        polyfill: true,
      },

      rollupOptions: {
        output: {
          entryFileNames: 'assets/js/[name]-[hash].js',

          chunkFileNames: 'assets/js/chunks/[name]-[hash].js',

          assetFileNames(assetInfo) {
            const assetName = assetInfo.names?.[0] || assetInfo.name || '';

            if (/\.css$/i.test(assetName)) {
              return 'assets/css/[name]-[hash][extname]';
            }

            if (/\.wasm$/i.test(assetName)) {
              return 'assets/wasm/[name]-[hash][extname]';
            }

            if (/\.(glb|gltf|obj|mtl|stl|step|stp|iges|igs|brep|dxf|fbx|3dm)$/i.test(assetName)) {
              return 'assets/models/[name]-[hash][extname]';
            }

            if (/\.(hdr|exr)$/i.test(assetName)) {
              return 'assets/environments/[name]-[hash][extname]';
            }

            if (/\.(png|jpe?g|svg|gif|webp|avif|ico)$/i.test(assetName)) {
              return 'assets/images/[name]-[hash][extname]';
            }

            if (/\.(woff2?|ttf|otf|eot)$/i.test(assetName)) {
              return 'assets/fonts/[name]-[hash][extname]';
            }

            return 'assets/misc/[name]-[hash][extname]';
          },

          ...(enableManualChunks
            ? {
                manualChunks: resolveVendorChunk,
              }
            : {}),
        },
      },
    },

    // --------------------------------------------------------
    // 08.11. Production preview server
    // --------------------------------------------------------

    preview: {
      host: devHost,

      port: previewPort,

      strictPort: true,

      open: false,

      cors: false,

      headers: securityHeaders,

      // Production deployments must configure their own
      // reverse proxy. Do not rely on the development proxy.
      proxy: {},
    },

    // --------------------------------------------------------
    // 08.12. Application build constants
    // --------------------------------------------------------

    define: {
      __APP_VERSION__: JSON.stringify(env.VITE_APP_VERSION || '0.1.0'),

      __APP_BUILD_MODE__: JSON.stringify(mode),

      __APP_IS_PRODUCTION_BUILD__: JSON.stringify(isProductionBuild),
    },
  };
});

import js from '@eslint/js';
import globals from 'globals';

import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

import eslintConfigPrettier from 'eslint-config-prettier';

// ============================================================
// JEWELCAD STUDIO
// Phase 1 - Step 1.2.4
// Centralized ESLint 9 Flat Configuration
// ============================================================

const SOURCE_FILES = ['src/**/*.{js,jsx,mjs,cjs}'];

const WORKER_FILES = ['src/workers/**/*.{js,mjs}', 'src/**/*.worker.{js,mjs}'];

const TEST_FILES = [
  'src/**/*.{test,spec}.{js,jsx,mjs}',
  'src/**/__tests__/**/*.{js,jsx,mjs}',
  'src/test/**/*.{js,jsx,mjs}',
  'tests/**/*.{js,jsx,mjs}',
];

const NODE_FILES = [
  '*.config.{js,mjs,cjs}',
  'scripts/**/*.{js,mjs,cjs}',
  'tests/e2e/**/*.{js,mjs}',
  'tests/geometry/**/*.{js,mjs}',
  'tests/performance/**/*.{js,mjs}',
];

const CAD_FILES = [
  'src/cad/**/*.{js,jsx,mjs}',
  'src/jewellery/**/*.{js,jsx,mjs}',
  'src/manufacturing/**/*.{js,jsx,mjs}',
  'src/workers/**/*.{js,mjs}',
];

export default [
  // ==========================================================
  // 01. GLOBAL FILE EXCLUSIONS
  // ==========================================================

  {
    name: 'jewelcad/global-ignores',

    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/out/**',
      '**/coverage/**',
      '**/.vite/**',
      '**/.cache/**',
      '**/.turbo/**',
      '**/.git/**',

      // Testing artifacts

      '**/playwright-report/**',
      '**/test-results/**',
      '**/playwright/.cache/**',
      '**/playwright/.auth/**',
      '**/vitest-report/**',

      // OpenCascade and WebAssembly runtime

      '**/public/wasm/**',
      '**/public/vendor/**',
      '**/public/third-party/**',
      '**/vendor/**',
      '**/third-party/**',
      '**/generated/**',
      '**/build-wasm/**',
      '**/occt-build/**',

      '**/opencascade.js',
      '**/opencascade.full.js',
      '**/opencascade.wasm.js',
      '**/opencascade.worker.js',
      '**/*.wasm',
      '**/*.wasm.js',
      '**/*.wasm.mjs',

      // Generated JavaScript

      '**/*.min.js',
      '**/*.min.mjs',
      '**/*.bundle.js',
      '**/*.generated.js',
      '**/*.generated.mjs',
      '**/*.generated.jsx',

      // Precision CAD geometry

      '**/*.step',
      '**/*.stp',
      '**/*.stl',
      '**/*.brep',
      '**/*.iges',
      '**/*.igs',
      '**/*.obj',
      '**/*.mtl',
      '**/*.glb',
      '**/*.gltf',
      '**/*.3dm',
      '**/*.dxf',
      '**/*.fbx',

      // Rendering and binary assets

      '**/*.hdr',
      '**/*.exr',
      '**/*.bin',
      '**/*.png',
      '**/*.jpg',
      '**/*.jpeg',
      '**/*.webp',
      '**/*.gif',
      '**/*.svg',
      '**/*.ico',

      // Shader source files

      '**/*.glsl',
      '**/*.vert',
      '**/*.frag',
      '**/*.wgsl',

      // Local storage and recovery

      '**/local-projects/**',
      '**/user-data/**',
      '**/autosave/**',
      '**/backups/**',
      '**/tmp/**',
      '**/temp/**',

      // Electron build outputs

      '**/release/**',
      '**/release-builds/**',
      '**/dist-electron/**',

      // Environment files and lockfiles

      '**/.env',
      '**/.env.*',
      '**/package-lock.json',
      '**/npm-shrinkwrap.json',
      '**/yarn.lock',
      '**/pnpm-lock.yaml',
    ],
  },

  // ==========================================================
  // 02. BASE JAVASCRIPT CONFIGURATION
  // ==========================================================

  {
    name: 'jewelcad/javascript',

    files: ['**/*.{js,jsx,mjs,cjs}'],

    languageOptions: {
      ecmaVersion: 2022,

      sourceType: 'module',

      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },

    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },

    rules: {
      ...js.configs.recommended.rules,

      // Variable declarations

      'no-var': 'error',
      'prefer-const': 'error',

      'no-unused-vars': [
        'error',
        {
          vars: 'all',
          args: 'after-used',
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],

      'no-shadow': 'error',
      'no-use-before-define': [
        'error',
        {
          functions: false,
          classes: true,
          variables: true,
        },
      ],

      'no-param-reassign': [
        'error',
        {
          props: false,
        },
      ],

      // Comparison and control flow

      eqeqeq: ['error', 'always'],

      curly: ['error', 'all'],

      'no-else-return': [
        'warn',
        {
          allowElseIf: false,
        },
      ],

      'no-lonely-if': 'warn',
      'no-unneeded-ternary': 'warn',
      'no-nested-ternary': 'warn',
      'no-constant-binary-expression': 'error',

      // Modern JavaScript

      'prefer-template': 'warn',
      'prefer-object-spread': 'error',
      'prefer-rest-params': 'error',
      'prefer-spread': 'error',
      'object-shorthand': ['warn', 'always'],

      // Error handling

      'no-throw-literal': 'error',
      'no-return-assign': ['error', 'always'],
      'no-promise-executor-return': 'error',
      'no-async-promise-executor': 'error',
      'require-atomic-updates': 'error',
      'no-unsafe-optional-chaining': 'error',
      'no-unreachable-loop': 'error',

      // Object and array safety

      'no-array-constructor': 'error',
      'no-new-object': 'error',
      'no-new-wrappers': 'error',
      'no-proto': 'error',
      'no-extend-native': 'error',
      'no-prototype-builtins': 'error',
      'no-sparse-arrays': 'error',
      'array-callback-return': 'error',
      'no-object-constructor': 'error',

      // Security-conscious rules

      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-caller': 'error',
      'no-alert': 'warn',
      'no-debugger': 'error',

      'no-console': [
        'warn',
        {
          allow: ['warn', 'error', 'info'],
        },
      ],

      // Maintainability

      complexity: ['warn', 20],

      'max-depth': ['warn', 5],

      'max-params': ['warn', 6],

      'max-nested-callbacks': ['warn', 4],

      'max-lines-per-function': [
        'warn',
        {
          max: 250,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
    },
  },

  // ==========================================================
  // 03. BROWSER APPLICATION CONFIGURATION
  // ==========================================================

  {
    name: 'jewelcad/browser-application',

    files: SOURCE_FILES,

    ignores: [...WORKER_FILES, ...TEST_FILES],

    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2021,

        // Vite build-time constants

        __APP_VERSION__: 'readonly',
        __APP_BUILD_MODE__: 'readonly',
        __APP_IS_PRODUCTION_BUILD__: 'readonly',
      },
    },

    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'event',
          message: 'Pass the event explicitly to the event handler.',
        },
        {
          name: 'eval',
          message: 'Dynamic JavaScript evaluation is prohibited.',
        },
      ],

      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['node:*'],
              message: 'Node.js built-in modules must not be imported into browser source files.',
            },
            {
              group: ['**/server/**'],
              message: 'Use the centralized API service instead of importing backend source files.',
            },
          ],
        },
      ],
    },
  },

  // ==========================================================
  // 04. REACT 19 AND JSX CONFIGURATION
  // ==========================================================

  {
    name: 'jewelcad/react',

    files: SOURCE_FILES,

    ignores: WORKER_FILES,

    plugins: {
      react,
      'react-hooks': reactHooks,
    },

    settings: {
      react: {
        version: 'detect',
      },
    },

    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },

    rules: {
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,

      // React 19 automatic JSX runtime

      'react/react-in-jsx-scope': 'off',
      'react/jsx-uses-react': 'off',
      'react/jsx-uses-vars': 'error',

      // Component standards

      'react/display-name': 'warn',
      'react/prop-types': 'off',
      'react/no-direct-mutation-state': 'error',
      'react/no-deprecated': 'error',
      'react/no-unused-state': 'warn',
      'react/no-redundant-should-component-update': 'error',
      'react/no-unstable-nested-components': 'warn',
      'react/no-access-state-in-setstate': 'error',

      // JSX standards

      'react/jsx-key': 'error',
      'react/jsx-no-duplicate-props': 'error',
      'react/jsx-no-undef': 'error',
      'react/jsx-no-comment-textnodes': 'error',
      'react/jsx-no-script-url': 'error',
      'react/jsx-no-target-blank': 'error',

      'react/jsx-pascal-case': [
        'error',
        {
          allowAllCaps: true,
          allowNamespace: true,
        },
      ],

      'react/jsx-boolean-value': ['warn', 'never'],

      'react/jsx-curly-brace-presence': [
        'warn',
        {
          props: 'never',
          children: 'never',
        },
      ],

      'react/jsx-fragments': ['warn', 'syntax'],

      'react/jsx-no-useless-fragment': 'warn',

      'react/jsx-no-constructed-context-values': 'warn',

      'react/jsx-props-no-spreading': 'off',

      'react/no-array-index-key': 'warn',

      'react/self-closing-comp': [
        'warn',
        {
          component: true,
          html: true,
        },
      ],

      'react/no-danger': 'error',

      // React Three Fiber supports custom JSX properties.

      'react/no-unknown-property': 'off',

      // React Hooks

      'react-hooks/rules-of-hooks': 'error',

      'react-hooks/exhaustive-deps': 'warn',
    },
  },

  // ==========================================================
  // 05. REACT FAST REFRESH CONFIGURATION
  // ==========================================================

  {
    name: 'jewelcad/react-fast-refresh',

    files: ['src/**/*.jsx'],

    ignores: TEST_FILES,

    plugins: {
      'react-refresh': reactRefresh,
    },

    rules: {
      'react-refresh/only-export-components': [
        'warn',
        {
          allowConstantExport: true,
        },
      ],
    },
  },

  // ==========================================================
  // 06. MATERIAL UI AND APPLICATION COMPONENTS
  // ==========================================================

  {
    name: 'jewelcad/material-ui',

    files: [
      'src/components/**/*.{js,jsx}',
      'src/pages/**/*.{js,jsx}',
      'src/layouts/**/*.{js,jsx}',
      'src/theme/**/*.{js,jsx}',
      'src/providers/**/*.{js,jsx}',
      'src/contexts/**/*.{js,jsx}',
    ],

    ignores: TEST_FILES,

    rules: {
      'react/no-unknown-property': 'error',

      'react/jsx-no-constructed-context-values': 'warn',

      'react/no-unstable-nested-components': 'warn',

      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@material-ui/core',
              message: 'Use @mui/material instead.',
            },
            {
              name: '@material-ui/icons',
              message: 'Use @mui/icons-material instead.',
            },
            {
              name: '@mui/styles',
              message: 'Use the centralized Material UI theme, styled API or sx property.',
            },
          ],

          patterns: [
            {
              group: ['@material-ui/*', '@mui/styles/*'],
              message: 'Legacy Material UI styling packages are not supported.',
            },
            {
              group: ['node:*', '**/server/**'],
              message: 'Backend modules cannot be imported into frontend components.',
            },
          ],
        },
      ],
    },
  },

  // ==========================================================
  // 07. CAD AND THREE.JS CONFIGURATION
  // ==========================================================

  {
    name: 'jewelcad/cad-geometry',

    files: CAD_FILES,

    rules: {
      // Geometry calculations must use explicit comparisons.

      eqeqeq: ['error', 'always'],

      'no-implicit-coercion': 'error',

      'no-bitwise': 'warn',

      'no-loss-of-precision': 'error',

      'no-unsafe-negation': 'error',

      'no-unsafe-optional-chaining': [
        'error',
        {
          disallowArithmeticOperators: true,
        },
      ],

      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: 'Use an explicit seeded random generator for reproducible CAD operations.',
        },
        {
          object: 'Number',
          property: 'MIN_VALUE',
          message: 'Use centralized geometry tolerances instead of Number.MIN_VALUE.',
        },
        {
          object: 'Number',
          property: 'EPSILON',
          message: 'Use an operation-specific CAD tolerance instead of Number.EPSILON.',
        },
      ],

      // Geometry algorithms may require greater complexity.

      complexity: ['warn', 30],

      'max-depth': ['warn', 6],

      'max-params': ['warn', 8],

      'max-lines-per-function': [
        'warn',
        {
          max: 350,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
    },
  },

  // ==========================================================
  // 08. REACT THREE FIBER JSX CONFIGURATION
  // ==========================================================

  {
    name: 'jewelcad/react-three-fiber',

    files: [
      'src/cad/**/*.{jsx,js}',
      'src/jewellery/**/*.{jsx,js}',
      'src/components/workspace/**/*.{jsx,js}',
    ],

    rules: {
      // Support Three.js JSX properties such as:
      // position, rotation, geometry, material,
      // castShadow, receiveShadow and attach.

      'react/no-unknown-property': 'off',

      'react-hooks/rules-of-hooks': 'error',

      'react-hooks/exhaustive-deps': 'warn',

      'react/jsx-key': 'error',

      'react/no-direct-mutation-state': 'error',
    },
  },

  // ==========================================================
  // 09. GEOMETRY WEB WORKER CONFIGURATION
  // ==========================================================

  {
    name: 'jewelcad/geometry-workers',

    files: WORKER_FILES,

    languageOptions: {
      ecmaVersion: 2022,

      sourceType: 'module',

      globals: {
        ...globals.worker,
        ...globals.es2021,

        WebAssembly: 'readonly',
        SharedArrayBuffer: 'readonly',
        Atomics: 'readonly',
        structuredClone: 'readonly',

        __APP_VERSION__: 'readonly',
        __APP_BUILD_MODE__: 'readonly',
        __APP_IS_PRODUCTION_BUILD__: 'readonly',
      },
    },

    rules: {
      'no-console': [
        'warn',
        {
          allow: ['warn', 'error', 'info'],
        },
      ],

      'no-restricted-globals': [
        'error',
        {
          name: 'window',
          message: 'Web Workers cannot access the browser window.',
        },
        {
          name: 'document',
          message: 'Web Workers cannot access the DOM.',
        },
        {
          name: 'localStorage',
          message: 'Web Workers cannot access localStorage.',
        },
        {
          name: 'sessionStorage',
          message: 'Web Workers cannot access sessionStorage.',
        },
        {
          name: 'alert',
          message: 'Send worker errors through the worker protocol.',
        },
        {
          name: 'importScripts',
          message: 'Use ES module imports for geometry workers.',
        },
      ],

      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              message: 'Geometry workers must remain independent of React.',
            },
            {
              name: 'react-dom',
              message: 'Geometry workers cannot access the DOM.',
            },
            {
              name: '@mui/material',
              message: 'UI libraries must not run inside geometry workers.',
            },
            {
              name: '@react-three/fiber',
              message: 'React Three Fiber belongs to the rendering thread.',
            },
            {
              name: '@react-three/drei',
              message: 'Drei components belong to the rendering thread.',
            },
            {
              name: 'react-redux',
              message: 'Use the centralized geometry worker protocol.',
            },
          ],

          patterns: [
            {
              group: [
                'react/*',
                'react-dom/*',
                '@mui/*',
                '@react-three/*',
                '@components/*',
                '@pages/*',
                '@layouts/*',
                '@contexts/*',
                '@providers/*',
                '@store/*',
                '@workspaceStore/*',
                'node:*',
                '**/server/**',
              ],
              message: 'Geometry workers must remain independent of UI and backend modules.',
            },
          ],
        },
      ],

      'no-async-promise-executor': 'error',
      'no-promise-executor-return': 'error',
      'require-atomic-updates': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
    },
  },

  // ==========================================================
  // 10. NODE.JS CONFIGURATION AND BUILD SCRIPTS
  // ==========================================================

  {
    name: 'jewelcad/node-configuration',

    files: NODE_FILES,

    languageOptions: {
      ecmaVersion: 2022,

      sourceType: 'module',

      globals: {
        ...globals.nodeBuiltin,
        ...globals.es2021,
      },
    },

    rules: {
      'no-console': 'off',

      'no-process-exit': 'warn',

      'no-restricted-globals': [
        'error',
        {
          name: 'window',
          message: 'Browser globals are unavailable in Node.js.',
        },
        {
          name: 'document',
          message: 'DOM globals are unavailable in Node.js.',
        },
      ],

      'no-restricted-imports': 'off',

      complexity: ['warn', 30],

      'max-lines-per-function': 'off',
    },
  },

  // ==========================================================
  // 11. COMMONJS CONFIGURATION
  // ==========================================================

  {
    name: 'jewelcad/commonjs',

    files: ['**/*.cjs'],

    languageOptions: {
      sourceType: 'commonjs',

      globals: {
        ...globals.node,
      },
    },

    rules: {
      'no-console': 'off',
    },
  },

  // ==========================================================
  // 12. VITEST AND REACT TESTING LIBRARY
  // ==========================================================

  {
    name: 'jewelcad/vitest',

    files: [
      'src/**/*.{test,spec}.{js,jsx,mjs}',
      'src/**/__tests__/**/*.{js,jsx,mjs}',
      'src/test/**/*.{js,jsx,mjs}',
      'tests/unit/**/*.{js,jsx,mjs}',
      'tests/integration/**/*.{js,jsx,mjs}',
    ],

    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2021,

        describe: 'readonly',
        it: 'readonly',
        test: 'readonly',
        expect: 'readonly',
        assert: 'readonly',
        vi: 'readonly',
        vitest: 'readonly',

        beforeAll: 'readonly',
        afterAll: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',

        suite: 'readonly',
        bench: 'readonly',
        expectTypeOf: 'readonly',
        assertType: 'readonly',

        __APP_VERSION__: 'readonly',
        __APP_BUILD_MODE__: 'readonly',
        __APP_IS_PRODUCTION_BUILD__: 'readonly',
      },
    },

    rules: {
      'no-console': 'off',

      'no-restricted-imports': 'off',

      'no-restricted-globals': 'off',

      'no-restricted-properties': 'off',

      'max-lines-per-function': 'off',

      'max-nested-callbacks': 'off',

      'max-params': 'off',

      complexity: 'off',

      'no-magic-numbers': 'off',

      'react/display-name': 'off',

      'react/no-array-index-key': 'off',

      'react-refresh/only-export-components': 'off',

      'no-unused-expressions': 'error',

      'no-empty-function': 'off',
    },
  },

  // ==========================================================
  // 13. PLAYWRIGHT END-TO-END TESTING
  // ==========================================================

  {
    name: 'jewelcad/playwright',

    files: ['tests/e2e/**/*.{js,mjs}'],

    languageOptions: {
      globals: {
        ...globals.nodeBuiltin,
        ...globals.es2021,

        // Browser globals used inside page.evaluate callbacks.

        ...globals.browser,
      },
    },

    rules: {
      'no-console': 'off',

      'no-restricted-globals': 'off',

      'no-restricted-imports': 'off',

      'max-lines-per-function': 'off',

      'max-nested-callbacks': 'off',

      'max-params': 'off',

      complexity: 'off',

      'no-await-in-loop': 'off',

      'no-empty-function': 'off',

      'no-unused-expressions': 'error',
    },
  },

  // ==========================================================
  // 14. GEOMETRY AND PERFORMANCE TESTING
  // ==========================================================

  {
    name: 'jewelcad/geometry-performance-tests',

    files: ['tests/geometry/**/*.{js,mjs}', 'tests/performance/**/*.{js,mjs}'],

    languageOptions: {
      globals: {
        ...globals.nodeBuiltin,
        ...globals.es2021,

        WebAssembly: 'readonly',
        SharedArrayBuffer: 'readonly',
        Atomics: 'readonly',

        describe: 'readonly',
        it: 'readonly',
        test: 'readonly',
        expect: 'readonly',
        vi: 'readonly',

        beforeAll: 'readonly',
        afterAll: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
      },
    },

    rules: {
      'no-console': 'off',

      'no-restricted-properties': 'off',

      'no-magic-numbers': 'off',

      'max-lines-per-function': 'off',

      'max-nested-callbacks': 'off',

      complexity: 'off',

      'no-await-in-loop': 'off',

      'no-loss-of-precision': 'error',

      'no-unsafe-optional-chaining': 'error',
    },
  },

  // ==========================================================
  // 15. PRETTIER COMPATIBILITY
  // ==========================================================

  // Must remain the final configuration entry.

  eslintConfigPrettier,
];

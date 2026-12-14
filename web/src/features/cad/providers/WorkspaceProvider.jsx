
// web/src/features/cad/providers/WorkspaceProvider.jsx

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
} from 'react';

import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import {
  useWorkspaceStore,
  getWorkspaceDiagnostics,
} from '../store/workspaceStore.js';

import {
  useWorkspaceLifecycle,
  useWorkspaceInitialized,
  useWorkspaceCapabilities,
  useWorkspaceActions,
} from '../hooks/useWorkspace.js';

import {
  useWorkspaceShortcuts,
  getWorkspaceShortcutDiagnostics,
} from '../hooks/useWorkspaceShortcuts.js';

import {
  resolveWorkspaceTokens,
  createWorkspaceRootSx,
  getWorkspaceThemeDiagnostics,
} from '../theme/workspaceTokens.js';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.1.8
 *
 * Centralized CAD workspace provider.
 *
 * Integration assumptions:
 * - Existing application-level Material UI ThemeProvider.
 * - Previously delivered workspace store and hook contracts.
 * - One shared Zustand workspace.
 * - No independent CAD theme or duplicated workspace state.
 *
 * Local source contracts and build results remain unverified.
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_PROVIDER_VERSION = '1.0.0';

const EMPTY_OPTIONS = Object.freeze({});

const EMPTY_SX = Object.freeze({});

const RESTRICTED_CAPABILITIES = Object.freeze({
  exactCadModelling: false,
  geometryWorkerExecution: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
});

const RESTRICTED_OPERATION_NAMES = new Set([
  'exactcadmodelling',
  'exactcadmodeling',
  'geometryworkerexecution',
  'geometryworker',
  'geometryexport',
  'manufacturingvalidation',
  'projectpersistence',
  'projectintegration',
  'backendintegration',
]);

const EDITABLE_SELECTOR = [
  'input',
  'textarea',
  'select',
  'button',
  'a[href]',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="textbox"]',
  '[role="combobox"]',
  '[role="button"]',
  '[role="slider"]',
  '[role="menuitem"]',
  '[role="checkbox"]',
  '[data-workspace-focus="preserve"]',
].join(',');

// ============================================================
// 2. CONTEXT DEFINITIONS
// ============================================================

const WorkspaceContext = createContext(null);

const WorkspaceThemeContext = createContext(null);

const WorkspaceLifecycleContext = createContext(null);

const WorkspaceShortcutContext = createContext(null);

const WorkspaceCapabilityContext = createContext(null);

const WorkspaceFocusContext = createContext(null);

const WorkspaceDiagnosticsContext = createContext(null);

WorkspaceContext.displayName =
  'JewelCADWorkspaceContext';

WorkspaceThemeContext.displayName =
  'JewelCADWorkspaceThemeContext';

WorkspaceLifecycleContext.displayName =
  'JewelCADWorkspaceLifecycleContext';

WorkspaceShortcutContext.displayName =
  'JewelCADWorkspaceShortcutContext';

WorkspaceCapabilityContext.displayName =
  'JewelCADWorkspaceCapabilityContext';

WorkspaceFocusContext.displayName =
  'JewelCADWorkspaceFocusContext';

WorkspaceDiagnosticsContext.displayName =
  'JewelCADWorkspaceDiagnosticsContext';

// ============================================================
// 3. GENERAL UTILITIES
// ============================================================

const isPlainObject = (value) => {
  if (
    value === null ||
    typeof value !== 'object'
  ) {
    return false;
  }

  const prototype =
    Object.getPrototypeOf(value);

  return (
    prototype === Object.prototype ||
    prototype === null
  );
};

const isElement = (value) =>
  Boolean(
    value &&
    value.nodeType === 1 &&
    typeof value.contains === 'function'
  );

const normalizeOperationName = (operation) =>
  typeof operation === 'string'
    ? operation
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
    : '';

const isRestrictedOperation = (operation) =>
  RESTRICTED_OPERATION_NAMES.has(
    normalizeOperationName(operation)
  );

const normalizeError = (error) =>
  error instanceof Error
    ? error
    : new Error(
        typeof error === 'string'
          ? error
          : 'Unknown workspace error.'
      );

const safeInvoke = (
  callback,
  ...args
) => {
  if (typeof callback !== 'function') {
    return undefined;
  }

  try {
    return callback(...args);
  } catch (error) {
    if (import.meta.env?.DEV) {
      console.error(
        '[JewelCAD] Workspace callback failed:',
        error
      );
    }

    return undefined;
  }
};

const assignRef = (
  ref,
  value
) => {
  if (typeof ref === 'function') {
    ref(value);
    return;
  }

  if (
    ref &&
    typeof ref === 'object'
  ) {
    ref.current = value;
  }
};

const requireContext = (
  context,
  hookName
) => {
  if (context === null) {
    throw new Error(
      `${hookName} must be used inside WorkspaceProvider.`
    );
  }

  return context;
};

// ============================================================
// 4. PROVIDER OPTION NORMALIZATION
// ============================================================

const normalizeProviderOptions = (
  options = EMPTY_OPTIONS
) => {
  const source =
    isPlainObject(options)
      ? options
      : EMPTY_OPTIONS;

  return {
    enabled:
      source.enabled !== false,

    initializeOnMount:
      source.initializeOnMount !== false,

    cleanupOnUnmount:
      source.cleanupOnUnmount === true,

    keyboardShortcuts:
      source.keyboardShortcuts !== false,

    autoFocus:
      source.autoFocus === true,

    focusOnPointerDown:
      source.focusOnPointerDown !== false,

    enableDeleteShortcut:
      source.enableDeleteShortcut !== false,

    reducedMotion:
      typeof source.reducedMotion === 'boolean'
        ? source.reducedMotion
        : undefined,

    shortcutOptions:
      isPlainObject(source.shortcutOptions)
        ? source.shortcutOptions
        : EMPTY_OPTIONS,
  };
};

// ============================================================
// 5. FOCUS UTILITIES
// ============================================================

const isEditableTarget = (target) => {
  if (
    !isElement(target) ||
    typeof target.closest !== 'function'
  ) {
    return false;
  }

  return Boolean(
    target.isContentEditable ||
    target.closest(EDITABLE_SELECTOR)
  );
};

const containsFocus = (element) => {
  if (!isElement(element)) {
    return false;
  }

  const activeElement =
    element.ownerDocument?.activeElement;

  return Boolean(
    activeElement &&
    (
      activeElement === element ||
      element.contains(activeElement)
    )
  );
};

const focusElement = (
  element,
  preventScroll = true
) => {
  if (
    !isElement(element) ||
    !element.isConnected ||
    typeof element.focus !== 'function'
  ) {
    return false;
  }

  try {
    element.focus({
      preventScroll,
    });

    return containsFocus(element);
  } catch {
    return false;
  }
};

const resolveFocusTarget = (
  root,
  target
) => {
  if (!isElement(root)) {
    return null;
  }

  if (target === undefined || target === null) {
    return root;
  }

  if (typeof target === 'string') {
    try {
      return root.querySelector(target);
    } catch {
      return null;
    }
  }

  if (
    isElement(target) &&
    (
      target === root ||
      root.contains(target)
    )
  ) {
    return target;
  }

  return null;
};

// ============================================================
// 6. CAPABILITY PROTECTION
// ============================================================

const resolveProtectedCapabilities = (
  capabilities
) =>
  Object.freeze({
    ...(
      isPlainObject(capabilities)
        ? capabilities
        : EMPTY_OPTIONS
    ),

    ...RESTRICTED_CAPABILITIES,
  });

const createRestrictedOperationResult = (
  operation
) => ({
  ok: false,

  changed: false,

  code: 'WORKSPACE_OPERATION_DISABLED',

  operation,

  message:
    'This operation is disabled in the current CAD workspace phase.',
});

// ============================================================
// 7. PROVIDER ROOT STYLE RESOLUTION
// ============================================================

const normalizeSx = (sx) => {
  if (Array.isArray(sx)) {
    return sx;
  }

  if (
    typeof sx === 'function' ||
    isPlainObject(sx)
  ) {
    return [sx];
  }

  return [];
};

const createProviderRootSx = (
  tokens,
  enabled,
  sx
) => [
  createWorkspaceRootSx(tokens),

  {
    isolation: 'isolate',

    outline: 'none',

    '&:focus-visible': {
      outline:
        tokens.accessibility.focus.outline,

      outlineOffset: -2,
    },

    '&[data-workspace-enabled="false"]': {
      cursor: 'default',
    },
  },

  ...normalizeSx(sx),

  // Disabled-state styling is applied last.
  !enabled && {
    cursor: 'default',
  },
];

// ============================================================
// 8. PROVIDER DIAGNOSTIC HELPERS
// ============================================================

const createDiagnosticFailure = (
  source,
  error
) => ({
  status: 'invalid',

  source,

  errors: [
    normalizeError(error).message,
  ],

  warnings: [],
});

const runDiagnostic = (
  source,
  callback
) => {
  try {
    return callback();
  } catch (error) {
    return createDiagnosticFailure(
      source,
      error
    );
  }
};

const resolveDiagnosticStatus = (
  diagnostics
) => {
  if (
    diagnostics.some(
      (item) =>
        item?.status === 'invalid' ||
        item?.valid === false ||
        item?.ok === false ||
        (
          Array.isArray(item?.errors) &&
          item.errors.length > 0
        ) ||
        (
          Array.isArray(item?.issues) &&
          item.issues.length > 0
        )
    )
  ) {
    return 'invalid';
  }

  if (
    diagnostics.some(
      (item) =>
        item?.status === 'warning' ||
        (
          Array.isArray(item?.warnings) &&
          item.warnings.length > 0
        )
    )
  ) {
    return 'warning';
  }

  return 'healthy';
};

// ============================================================
// 9. PROVIDER OWNERSHIP REGISTRY
// ============================================================

const activeProviderOwners = new Set();

const registerProviderOwner = (
  providerId
) => {
  activeProviderOwners.add(providerId);

  return () => {
    activeProviderOwners.delete(
      providerId
    );
  };
};

// ============================================================
// 10. WORKSPACE PROVIDER COMPONENT
// ============================================================

export const WorkspaceProvider = forwardRef(
  function WorkspaceProvider(
    {
      children,

      options = EMPTY_OPTIONS,

      sx = EMPTY_SX,

      className,

      id,

      ariaLabel = 'JewelCAD Studio CAD workspace',

      onReady,

      onError,

      onShortcutExecuted,

      onShortcutError,

      onFocus,

      onBlur,

      onPointerDown,
    },
    forwardedRef
  ) {
    // --------------------------------------------------------
    // Provider identity and nesting protection
    // --------------------------------------------------------

    const parentWorkspace =
      useContext(WorkspaceContext);

    const generatedId = useId();

    const providerId =
      `jewelcad-workspace-${generatedId}`;

    const rootRef = useRef(null);

    const mountedRef = useRef(false);

    const readyNotifiedRef = useRef(false);

    const previousFocusRef = useRef(null);

    const callbacksRef = useRef({
      onReady,
      onError,
      onShortcutExecuted,
      onShortcutError,
      onFocus,
      onBlur,
      onPointerDown,
    });

    // --------------------------------------------------------
    // Normalized provider configuration
    // --------------------------------------------------------

    const normalizedOptions = useMemo(
      () =>
        normalizeProviderOptions(options),
      [options]
    );

    const {
      enabled,
      initializeOnMount,
      cleanupOnUnmount,
      keyboardShortcuts,
      autoFocus,
      focusOnPointerDown,
      enableDeleteShortcut,
      reducedMotion: reducedMotionOverride,
      shortcutOptions,
    } = normalizedOptions;

    // --------------------------------------------------------
    // Existing centralized Material UI theme
    // --------------------------------------------------------

    const theme = useTheme();

    const prefersReducedMotion = useMediaQuery(
      '(prefers-reduced-motion: reduce)',
      {
        noSsr: true,
      }
    );

    const reducedMotion =
      reducedMotionOverride ??
      prefersReducedMotion;

    const mode =
      theme.palette?.mode === 'dark'
        ? 'dark'
        : 'light';

    const tokens = useMemo(
      () =>
        resolveWorkspaceTokens(
          theme,
          {
            mode,
            reducedMotion,
          }
        ),
      [
        theme,
        mode,
        reducedMotion,
      ]
    );

    // --------------------------------------------------------
    // Zustand workspace lifecycle
    // --------------------------------------------------------

    const lifecycle = useWorkspaceLifecycle({
      enabled:
        enabled && parentWorkspace === null,

      initialize:
        initializeOnMount,

      cleanupOnUnmount,
    });

    const initialized =
      useWorkspaceInitialized();

    const actions =
      useWorkspaceActions();

    const {
      capabilities: storeCapabilities,
    } = useWorkspaceCapabilities();

    const ready =
      enabled && initialized;

    const protectedCapabilities = useMemo(
      () =>
        resolveProtectedCapabilities(
          storeCapabilities
        ),
      [storeCapabilities]
    );

    // --------------------------------------------------------
    // Callback synchronization
    // --------------------------------------------------------

    useEffect(() => {
      callbacksRef.current = {
        onReady,
        onError,
        onShortcutExecuted,
        onShortcutError,
        onFocus,
        onBlur,
        onPointerDown,
      };
    }, [
      onReady,
      onError,
      onShortcutExecuted,
      onShortcutError,
      onFocus,
      onBlur,
      onPointerDown,
    ]);

    // --------------------------------------------------------
    // Root ref management
    // --------------------------------------------------------

    const setRootRef = useCallback(
      (element) => {
        rootRef.current = element;

        assignRef(
          forwardedRef,
          element
        );
      },
      [forwardedRef]
    );

    // --------------------------------------------------------
    // Mount and ownership management
    // --------------------------------------------------------

    useEffect(() => {
      mountedRef.current = true;

      const releaseOwner =
        registerProviderOwner(providerId);

      return () => {
        mountedRef.current = false;

        previousFocusRef.current = null;

        releaseOwner();
      };
    }, [providerId]);

    // --------------------------------------------------------
    // Focus management
    // --------------------------------------------------------

    const getRootElement = useCallback(
      () => rootRef.current,
      []
    );

    const hasWorkspaceFocus = useCallback(
      () =>
        containsFocus(rootRef.current),
      []
    );

    const focusWorkspace = useCallback(
      (
        target,
        preventScroll = true
      ) => {
        if (
          !mountedRef.current ||
          !enabled
        ) {
          return false;
        }

        const element =
          resolveFocusTarget(
            rootRef.current,
            target
          );

        return focusElement(
          element,
          preventScroll
        );
      },
      [enabled]
    );

    const blurWorkspace = useCallback(
      () => {
        const root =
          rootRef.current;

        if (
          !isElement(root) ||
          !containsFocus(root)
        ) {
          return false;
        }

        const activeElement =
          root.ownerDocument?.activeElement;

        if (
          typeof activeElement?.blur ===
          'function'
        ) {
          activeElement.blur();

          return true;
        }

        return false;
      },
      []
    );

    const rememberWorkspaceFocus =
      useCallback(() => {
        const root =
          rootRef.current;

        if (
          !isElement(root) ||
          !containsFocus(root)
        ) {
          return false;
        }

        previousFocusRef.current =
          root.ownerDocument.activeElement;

        return true;
      }, []);

    const restoreWorkspaceFocus =
      useCallback(() => {
        if (
          !mountedRef.current ||
          !enabled
        ) {
          return false;
        }

        const previous =
          previousFocusRef.current;

        if (
          isElement(previous) &&
          previous.isConnected &&
          rootRef.current?.contains(previous)
        ) {
          return focusElement(previous);
        }

        return focusElement(
          rootRef.current
        );
      }, [enabled]);

    // --------------------------------------------------------
    // Pointer focus protection
    // --------------------------------------------------------

    const handlePointerDown = useCallback(
      (event) => {
        safeInvoke(
          callbacksRef.current.onPointerDown,
          event
        );

        if (
          event.defaultPrevented ||
          !enabled ||
          !focusOnPointerDown ||
          event.button !== 0 ||
          isEditableTarget(event.target)
        ) {
          return;
        }

        const root =
          rootRef.current;

        if (!isElement(root)) {
          return;
        }

        const target =
          event.target;

        // Only focus the workspace root when the user
        // interacts with its non-interactive surface.
        if (
          target === root ||
          target?.tagName === 'CANVAS' ||
          target?.closest?.(
            '[data-workspace-viewport="true"]'
          )
        ) {
          focusElement(root);
        }
      },
      [
        enabled,
        focusOnPointerDown,
      ]
    );

    const handleFocus = useCallback(
      (event) => {
        const root =
          rootRef.current;

        if (
          isElement(root) &&
          isElement(event.target) &&
          root.contains(event.target)
        ) {
          previousFocusRef.current =
            event.target;
        }

        safeInvoke(
          callbacksRef.current.onFocus,
          event
        );
      },
      []
    );

    const handleBlur = useCallback(
      (event) => {
        safeInvoke(
          callbacksRef.current.onBlur,
          event
        );
      },
      []
    );

    // --------------------------------------------------------
    // Optional initial focus
    // --------------------------------------------------------

    useEffect(() => {
      if (
        !ready ||
        !autoFocus
      ) {
        return;
      }

      const root =
        rootRef.current;

      if (!isElement(root)) {
        return;
      }

      const document =
        root.ownerDocument;

      const activeElement =
        document.activeElement;

      // Never steal focus from another active control.
      if (
        activeElement &&
        activeElement !== document.body &&
        !root.contains(activeElement)
      ) {
        return;
      }

      focusElement(root);
    }, [
      ready,
      autoFocus,
    ]);

    // --------------------------------------------------------
    // Shortcut callbacks
    // --------------------------------------------------------

    const handleShortcutExecuted =
      useCallback(
        (shortcut, result) => {
          safeInvoke(
            callbacksRef.current.onShortcutExecuted,
            shortcut,
            result
          );
        },
        []
      );

    const handleShortcutError =
      useCallback(
        (result, shortcut) => {
          safeInvoke(
            callbacksRef.current.onShortcutError,
            result,
            shortcut
          );
        },
        []
      );

    // --------------------------------------------------------
    // Centralized keyboard shortcuts
    // --------------------------------------------------------

    const resolvedShortcutOptions =
      useMemo(
        () => ({
          ...shortcutOptions,

          enabled:
            ready &&
            keyboardShortcuts &&
            parentWorkspace === null &&
            shortcutOptions.enabled !== false,

          workspaceRef:
            rootRef,

          requireWorkspaceFocus:
            true,

          enableDeleteShortcut:
            enableDeleteShortcut &&
            shortcutOptions.enableDeleteShortcut !== false,

          onShortcutExecuted:
            handleShortcutExecuted,

          onShortcutError:
            handleShortcutError,
        }),
        [
          shortcutOptions,
          ready,
          keyboardShortcuts,
          parentWorkspace,
          enableDeleteShortcut,
          handleShortcutExecuted,
          handleShortcutError,
        ]
      );

    const shortcuts =
      useWorkspaceShortcuts(
        resolvedShortcutOptions
      );

    // --------------------------------------------------------
    // Capability and operation protection
    // --------------------------------------------------------

    const isCapabilityEnabled =
      useCallback(
        (capability) => {
          if (
            !enabled ||
            typeof capability !== 'string' ||
            isRestrictedOperation(capability)
          ) {
            return false;
          }

          return (
            protectedCapabilities[capability] === true
          );
        },
        [
          enabled,
          protectedCapabilities,
        ]
      );

    const isOperationSupported =
      useCallback(
        (operation) => {
          if (
            !enabled ||
            !useWorkspaceStore.getState().initialized ||
            typeof operation !== 'string' ||
            !operation.trim() ||
            isRestrictedOperation(operation)
          ) {
            return false;
          }

          return (
            actions.isOperationSupported(
              operation
            ) === true
          );
        },
        [
          enabled,
          actions,
        ]
      );

    const requestOperation =
      useCallback(
        (operation) => {
          if (
            !isOperationSupported(operation)
          ) {
            return createRestrictedOperationResult(
              operation
            );
          }

          return {
            ok: true,

            changed: false,

            operation,

            supported: true,
          };
        },
        [isOperationSupported]
      );

    // --------------------------------------------------------
    // Safe explicit lifecycle controls
    // --------------------------------------------------------

    const initializeWorkspace =
      useCallback(() => {
        if (!enabled) {
          return {
            ok: false,
            changed: false,
            code: 'WORKSPACE_DISABLED',
          };
        }

        return actions.initializeWorkspace();
      }, [
        enabled,
        actions,
      ]);

    const resetWorkspace =
      useCallback(() => {
        if (!enabled) {
          return {
            ok: false,
            changed: false,
            code: 'WORKSPACE_DISABLED',
          };
        }

        return actions.resetWorkspace();
      }, [
        enabled,
        actions,
      ]);

    const cleanupWorkspace =
      useCallback(() => {
        if (
          activeProviderOwners.size > 1
        ) {
          return {
            ok: false,
            changed: false,
            code: 'MULTIPLE_WORKSPACE_OWNERS',

            message:
              'Cleanup is unavailable while multiple workspace providers are mounted.',
          };
        }

        return actions.cleanupWorkspace();
      }, [actions]);

    // --------------------------------------------------------
    // Integration diagnostics
    // --------------------------------------------------------

    const getDiagnostics = useCallback(
      () => {
        const storeDiagnostics =
          runDiagnostic(
            'workspaceStore',
            getWorkspaceDiagnostics
          );

        const themeDiagnostics =
          runDiagnostic(
            'workspaceTheme',
            () =>
              getWorkspaceThemeDiagnostics(
                theme,
                {
                  mode,
                  reducedMotion,
                }
              )
          );

        const shortcutDiagnostics =
          runDiagnostic(
            'workspaceShortcuts',
            getWorkspaceShortcutDiagnostics
          );

        const errors = [];
        const warnings = [];

        const currentState =
          useWorkspaceStore.getState();

        if (
          enabled &&
          !currentState.initialized
        ) {
          warnings.push(
            'The CAD workspace is not initialized.'
          );
        }

        if (
          mountedRef.current &&
          !rootRef.current
        ) {
          errors.push(
            'Workspace root element is unavailable.'
          );
        }

        if (
          activeProviderOwners.size > 1
        ) {
          warnings.push(
            'Multiple workspace providers share the same Zustand store.'
          );
        }

        if (
          tokens.mode !== mode
        ) {
          errors.push(
            'Workspace tokens and application theme modes do not match.'
          );
        }

        if (
          !Object.isFrozen(tokens)
        ) {
          warnings.push(
            'Workspace design tokens are not immutable.'
          );
        }

        for (
          const capability of
          Object.keys(RESTRICTED_CAPABILITIES)
        ) {
          if (
            currentState.capabilities?.[capability] === true
          ) {
            errors.push(
              `Restricted store capability is enabled: ${capability}`
            );
          }
        }

        warnings.push(
          'Local repository integration remains unverified.'
        );

        const providerDiagnostics = {
          status:
            errors.length > 0
              ? 'invalid'
              : warnings.length > 0
                ? 'warning'
                : 'healthy',

          errors,
          warnings,
        };

        return {
          version:
            WORKSPACE_PROVIDER_VERSION,

          providerId,

          status:
            resolveDiagnosticStatus([
              providerDiagnostics,
              storeDiagnostics,
              themeDiagnostics,
              shortcutDiagnostics,
            ]),

          enabled,

          initialized:
            currentState.initialized,

          ready:
            enabled &&
            currentState.initialized,

          mounted:
            mountedRef.current,

          rootAvailable:
            Boolean(rootRef.current),

          hasFocus:
            containsFocus(rootRef.current),

          activeProviderOwners:
            activeProviderOwners.size,

          themeMode:
            mode,

          reducedMotion,

          keyboardShortcutsEnabled:
            resolvedShortcutOptions.enabled,

          capabilities: {
            ...currentState.capabilities,
            ...RESTRICTED_CAPABILITIES,
          },

          store:
            storeDiagnostics,

          theme:
            themeDiagnostics,

          shortcuts:
            shortcutDiagnostics,

          errors,
          warnings,

          sourceContractsVerified: false,

          localBuildVerified: false,

          deferredPhase3Steps: 5,
        };
      },
      [
        providerId,
        enabled,
        theme,
        mode,
        reducedMotion,
        tokens,
        resolvedShortcutOptions.enabled,
      ]
    );

    // --------------------------------------------------------
    // Ready notification
    // --------------------------------------------------------

    useEffect(() => {
      if (!ready) {
        readyNotifiedRef.current = false;
        return;
      }

      if (
        readyNotifiedRef.current
      ) {
        return;
      }

      readyNotifiedRef.current = true;

      try {
        callbacksRef.current.onReady?.({
          providerId,

          initialized: true,

          mode,

          capabilities:
            protectedCapabilities,

          getDiagnostics,
        });
      } catch (error) {
        safeInvoke(
          callbacksRef.current.onError,
          normalizeError(error)
        );
      }
    }, [
      ready,
      providerId,
      mode,
      protectedCapabilities,
      getDiagnostics,
    ]);

    // --------------------------------------------------------
    // Optimized theme context
    // --------------------------------------------------------

    const themeContextValue = useMemo(
      () => ({
        theme,

        mode,

        isDark:
          mode === 'dark',

        reducedMotion,

        tokens,
      }),
      [
        theme,
        mode,
        reducedMotion,
        tokens,
      ]
    );

    // --------------------------------------------------------
    // Optimized lifecycle context
    // --------------------------------------------------------

    const lifecycleContextValue =
      useMemo(
        () => ({
          enabled,

          initialized:
            lifecycle.initialized,

          ready,

          initializeOnMount,

          cleanupOnUnmount,

          initializeWorkspace,

          resetWorkspace,

          cleanupWorkspace,
        }),
        [
          enabled,
          lifecycle.initialized,
          ready,
          initializeOnMount,
          cleanupOnUnmount,
          initializeWorkspace,
          resetWorkspace,
          cleanupWorkspace,
        ]
      );

    // --------------------------------------------------------
    // Optimized capability context
    // --------------------------------------------------------

    const capabilityContextValue =
      useMemo(
        () => ({
          capabilities:
            protectedCapabilities,

          restrictedCapabilities:
            RESTRICTED_CAPABILITIES,

          isCapabilityEnabled,

          isOperationSupported,

          requestOperation,
        }),
        [
          protectedCapabilities,
          isCapabilityEnabled,
          isOperationSupported,
          requestOperation,
        ]
      );

    // --------------------------------------------------------
    // Optimized focus context
    // --------------------------------------------------------

    const focusContextValue =
      useMemo(
        () => ({
          workspaceRef:
            rootRef,

          getRootElement,

          hasWorkspaceFocus,

          focusWorkspace,

          blurWorkspace,

          rememberWorkspaceFocus,

          restoreWorkspaceFocus,
        }),
        [
          getRootElement,
          hasWorkspaceFocus,
          focusWorkspace,
          blurWorkspace,
          rememberWorkspaceFocus,
          restoreWorkspaceFocus,
        ]
      );

    // --------------------------------------------------------
    // Optimized shortcut context
    // --------------------------------------------------------

    const shortcutContextValue =
      useMemo(
        () => ({
          ...shortcuts,

          enabled:
            resolvedShortcutOptions.enabled,
        }),
        [
          shortcuts,
          resolvedShortcutOptions.enabled,
        ]
      );

    // --------------------------------------------------------
    // Optimized diagnostics context
    // --------------------------------------------------------

    const diagnosticsContextValue =
      useMemo(
        () => ({
          getDiagnostics,
        }),
        [getDiagnostics]
      );

    // --------------------------------------------------------
    // Minimal root context
    // --------------------------------------------------------

    const workspaceContextValue =
      useMemo(
        () => ({
          providerId,

          version:
            WORKSPACE_PROVIDER_VERSION,

          enabled,

          initialized,

          ready,
        }),
        [
          providerId,
          enabled,
          initialized,
          ready,
        ]
      );

    // --------------------------------------------------------
    // Root styling
    // --------------------------------------------------------

    const rootSx = useMemo(
      () =>
        createProviderRootSx(
          tokens,
          enabled,
          sx
        ),
      [
        tokens,
        enabled,
        sx,
      ]
    );

    // --------------------------------------------------------
    // Prevent nested workspace providers
    // --------------------------------------------------------

    if (parentWorkspace !== null) {
      throw new Error(
        'Nested WorkspaceProvider instances are not supported.'
      );
    }

    // --------------------------------------------------------
    // Provider composition
    // --------------------------------------------------------

    return (
      <WorkspaceContext.Provider
        value={workspaceContextValue}
      >
        <WorkspaceThemeContext.Provider
          value={themeContextValue}
        >
          <WorkspaceLifecycleContext.Provider
            value={lifecycleContextValue}
          >
            <WorkspaceCapabilityContext.Provider
              value={capabilityContextValue}
            >
              <WorkspaceFocusContext.Provider
                value={focusContextValue}
              >
                <WorkspaceShortcutContext.Provider
                  value={shortcutContextValue}
                >
                  <WorkspaceDiagnosticsContext.Provider
                    value={diagnosticsContextValue}
                  >
                    <Box
                      ref={setRootRef}
                      id={id ?? providerId}
                      className={className}
                      component="section"
                      role="region"
                      aria-label={ariaLabel}
                      aria-disabled={!enabled}
                      tabIndex={enabled ? 0 : -1}
                      data-workspace-root="true"
                      data-workspace-id={providerId}
                      data-workspace-enabled={
                        enabled ? 'true' : 'false'
                      }
                      data-workspace-initialized={
                        initialized ? 'true' : 'false'
                      }
                      data-workspace-ready={
                        ready ? 'true' : 'false'
                      }
                      data-workspace-theme={mode}
                      data-workspace-reduced-motion={
                        reducedMotion ? 'true' : 'false'
                      }
                      onPointerDown={handlePointerDown}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                      sx={rootSx}
                    >
                      {children}
                    </Box>
                  </WorkspaceDiagnosticsContext.Provider>
                </WorkspaceShortcutContext.Provider>
              </WorkspaceFocusContext.Provider>
            </WorkspaceCapabilityContext.Provider>
          </WorkspaceLifecycleContext.Provider>
        </WorkspaceThemeContext.Provider>
      </WorkspaceContext.Provider>
    );
  }
);

WorkspaceProvider.displayName =
  'WorkspaceProvider';

// ============================================================
// 11. ROOT CONTEXT HOOKS
// ============================================================

export const useWorkspaceContext = () =>
  requireContext(
    useContext(WorkspaceContext),
    'useWorkspaceContext'
  );

export const useOptionalWorkspaceContext =
  () =>
    useContext(WorkspaceContext);

export const useWorkspaceProviderReady =
  () =>
    useWorkspaceContext().ready;

export const useWorkspaceProviderEnabled =
  () =>
    useWorkspaceContext().enabled;

export const useWorkspaceProviderId =
  () =>
    useWorkspaceContext().providerId;

// ============================================================
// 12. THEME CONTEXT HOOKS
// ============================================================

export const useWorkspaceTheme = () =>
  requireContext(
    useContext(WorkspaceThemeContext),
    'useWorkspaceTheme'
  );

export const useWorkspaceTokens = () =>
  useWorkspaceTheme().tokens;

export const useWorkspaceThemeMode = () =>
  useWorkspaceTheme().mode;

export const useWorkspaceReducedMotion =
  () =>
    useWorkspaceTheme().reducedMotion;

// ============================================================
// 13. LIFECYCLE CONTEXT HOOK
// ============================================================

export const useWorkspaceLifecycleContext =
  () =>
    requireContext(
      useContext(WorkspaceLifecycleContext),
      'useWorkspaceLifecycleContext'
    );

// ============================================================
// 14. CAPABILITY CONTEXT HOOKS
// ============================================================

export const useWorkspaceCapabilityContext =
  () =>
    requireContext(
      useContext(WorkspaceCapabilityContext),
      'useWorkspaceCapabilityContext'
    );

export const useWorkspaceProtectedCapabilities =
  () =>
    useWorkspaceCapabilityContext().capabilities;

export const useWorkspaceOperationGuard =
  () => {
    const {
      isOperationSupported,
      requestOperation,
    } = useWorkspaceCapabilityContext();

    return useMemo(
      () => ({
        isOperationSupported,
        requestOperation,
      }),
      [
        isOperationSupported,
        requestOperation,
      ]
    );
  };

// ============================================================
// 15. FOCUS CONTEXT HOOK
// ============================================================

export const useWorkspaceFocus = () =>
  requireContext(
    useContext(WorkspaceFocusContext),
    'useWorkspaceFocus'
  );

// ============================================================
// 16. SHORTCUT CONTEXT HOOK
// ============================================================

export const useWorkspaceShortcutContext =
  () =>
    requireContext(
      useContext(WorkspaceShortcutContext),
      'useWorkspaceShortcutContext'
    );

// ============================================================
// 17. DIAGNOSTICS CONTEXT HOOK
// ============================================================

export const useWorkspaceProviderDiagnostics =
  () =>
    requireContext(
      useContext(WorkspaceDiagnosticsContext),
      'useWorkspaceProviderDiagnostics'
    );

// ============================================================
// 18. PROVIDER OWNERSHIP DIAGNOSTICS
// ============================================================

export const getWorkspaceProviderOwnership =
  () => ({
    activeProviderCount:
      activeProviderOwners.size,

    providerIds: [
      ...activeProviderOwners,
    ],

    sharedWorkspace:
      true,

    nestedProvidersSupported:
      false,
  });

// ============================================================
// 19. PUBLIC EXPORTS
// ============================================================

export {
  WorkspaceContext,
  WorkspaceThemeContext,
  WorkspaceLifecycleContext,
  WorkspaceCapabilityContext,
  WorkspaceFocusContext,
  WorkspaceShortcutContext,
  WorkspaceDiagnosticsContext,

  RESTRICTED_CAPABILITIES
    as WORKSPACE_RESTRICTED_CAPABILITIES,
};

// ============================================================
// 20. DEFAULT EXPORT
// ============================================================

export default WorkspaceProvider;

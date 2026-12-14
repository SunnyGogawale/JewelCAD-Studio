
// web/src/features/cad/components/WorkspaceViewport.jsx

import {
  Component,
  Suspense,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';

import { useTheme } from '@mui/material/styles';

import {
  Canvas,
  useThree,
} from '@react-three/fiber';

import * as THREE from 'three';

import {
  useWorkspaceStore,
} from '../store/workspaceStore.js';

import {
  useWorkspaceActions,
} from '../hooks/useWorkspace.js';

import {
  useWorkspaceContext,
  useWorkspaceTokens,
  useWorkspaceFocus,
} from '../providers/WorkspaceProvider.jsx';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.2.4
 * CAD Workspace 3D Viewport
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 * - Perspective camera FOV in degrees
 *
 * Architecture:
 * - Zustand owns serializable workspace state.
 * - React Three Fiber owns the WebGL rendering lifecycle.
 * - Three.js camera and renderer instances remain local.
 * - Material UI uses the existing centralized theme.
 *
 * Integration assumptions:
 * - Mounted inside WorkspaceProvider.
 * - Rendered through WorkspaceLayout viewport slot.
 * - Camera state is available through viewport.cameras.
 * - setViewportSize accepts width, height and DPR.
 *
 * Repository source files were unavailable for inspection.
 * Local source contracts and runtime integration are unverified.
 *
 * This step implements the viewport foundation only.
 * Scene, grid, axes, camera interaction and object rendering
 * will be implemented in subsequent steps.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_VIEWPORT_VERSION = '1.0.0';

export const WORKSPACE_VIEWPORT_STATUS =
  Object.freeze({
    IDLE: 'idle',

    CHECKING: 'checking',

    LOADING: 'loading',

    READY: 'ready',

    UNSUPPORTED: 'unsupported',

    CONTEXT_LOST: 'context-lost',

    ERROR: 'error',

    DISABLED: 'disabled',
  });

export const WORKSPACE_VIEWPORT_DEFAULTS =
  Object.freeze({
    minDpr: 1,

    maxDpr: 2,

    antialias: true,

    alpha: false,

    shadows: false,

    frameloop: 'demand',

    powerPreference: 'high-performance',

    showStatusOverlay: true,

    showCameraOverlay: true,

    showCoordinateOverlay: true,

    showResetCamera: true,

    clearSelectionOnMiss: true,

    focusOnPointerDown: true,

    autoRestoreContext: true,

    maxContextRestoreAttempts: 2,

    contextRestoreTimeout: 10000,

    resizeDebounceMs: 50,

    minimumWidth: 1,

    minimumHeight: 1,
  });

export const WORKSPACE_VIEWPORT_CAMERA_TYPES =
  Object.freeze({
    PERSPECTIVE: 'perspective',

    ORTHOGRAPHIC: 'orthographic',
  });

export const WORKSPACE_VIEWPORT_FALLBACK_CAMERA =
  Object.freeze({
    perspective: Object.freeze({
      position: Object.freeze([
        120,
        100,
        120,
      ]),

      target: Object.freeze([
        0,
        0,
        0,
      ]),

      up: Object.freeze([
        0,
        1,
        0,
      ]),

      fov: 45,

      near: 0.1,

      far: 100000,

      zoom: 1,
    }),

    orthographic: Object.freeze({
      position: Object.freeze([
        0,
        100,
        120,
      ]),

      target: Object.freeze([
        0,
        0,
        0,
      ]),

      up: Object.freeze([
        0,
        1,
        0,
      ]),

      frustumSize: 200,

      near: 0.1,

      far: 100000,

      zoom: 1,
    }),
  });

const RESTRICTED_CAPABILITIES =
  Object.freeze({
    exactCadModelling: false,

    geometryWorkerExecution: false,

    geometryExport: false,

    manufacturingValidation: false,

    projectPersistence: false,

    projectIntegration: false,

    backendIntegration: false,
  });

const EMPTY_OPTIONS = Object.freeze({});

const EMPTY_SX = Object.freeze({});

const DEFAULT_UP = Object.freeze([
  0,
  1,
  0,
]);

// ============================================================
// 2. GENERAL UTILITIES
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

const isFiniteNumber = (value) =>
  typeof value === 'number' &&
  Number.isFinite(value);

const clamp = (
  value,
  minimum,
  maximum
) =>
  Math.min(
    maximum,
    Math.max(
      minimum,
      value
    )
  );

const normalizeNumber = (
  value,
  fallback,
  minimum,
  maximum
) =>
  isFiniteNumber(value)
    ? clamp(
        value,
        minimum,
        maximum
      )
    : fallback;

const normalizeInteger = (
  value,
  fallback,
  minimum,
  maximum
) =>
  Math.round(
    normalizeNumber(
      value,
      fallback,
      minimum,
      maximum
    )
  );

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

const getToken = (
  tokens,
  path,
  fallback
) =>
  path
    .split('.')
    .reduce(
      (current, key) =>
        current?.[key],
      tokens
    ) ?? fallback;

const safeInvoke = (
  callback,
  ...args
) => {
  if (
    typeof callback !== 'function'
  ) {
    return undefined;
  }

  try {
    return callback(...args);
  } catch (error) {
    if (import.meta.env?.DEV) {
      console.error(
        '[JewelCAD] Viewport callback failed:',
        error
      );
    }

    return undefined;
  }
};

const normalizeVector3 = (
  value,
  fallback
) => {
  if (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every(isFiniteNumber)
  ) {
    return [...value];
  }

  if (
    isPlainObject(value) &&
    isFiniteNumber(value.x) &&
    isFiniteNumber(value.y) &&
    isFiniteNumber(value.z)
  ) {
    return [
      value.x,
      value.y,
      value.z,
    ];
  }

  return [...fallback];
};

const vectorsEqual = (
  first,
  second,
  tolerance = 0.000001
) =>
  first.length === second.length &&
  first.every(
    (value, index) =>
      Math.abs(
        value - second[index]
      ) <= tolerance
  );

const createViewportError = (
  code,
  message
) => ({
  code,

  message,

  timestamp:
    Date.now(),
});

const getBrowserDpr = () => {
  if (
    typeof window === 'undefined'
  ) {
    return 1;
  }

  return isFiniteNumber(
    window.devicePixelRatio
  )
    ? window.devicePixelRatio
    : 1;
};

// ============================================================
// 3. VIEWPORT CONFIGURATION
// ============================================================

export const resolveWorkspaceViewportConfig = (
  options = EMPTY_OPTIONS
) => {
  const source =
    isPlainObject(options)
      ? options
      : EMPTY_OPTIONS;

  const defaults =
    WORKSPACE_VIEWPORT_DEFAULTS;

  const minDpr =
    normalizeNumber(
      source.minDpr,
      defaults.minDpr,
      0.5,
      2
    );

  const maxDpr =
    normalizeNumber(
      source.maxDpr,
      defaults.maxDpr,
      minDpr,
      3
    );

  const supportedFrameloops = [
    'always',

    'demand',
  ];

  const supportedPowerPreferences = [
    'default',

    'high-performance',

    'low-power',
  ];

  return Object.freeze({
    minDpr,

    maxDpr,

    antialias:
      source.antialias !== false,

    alpha:
      source.alpha === true,

    shadows:
      source.shadows === true,

    frameloop:
      supportedFrameloops.includes(
        source.frameloop
      )
        ? source.frameloop
        : defaults.frameloop,

    powerPreference:
      supportedPowerPreferences.includes(
        source.powerPreference
      )
        ? source.powerPreference
        : defaults.powerPreference,

    showStatusOverlay:
      source.showStatusOverlay !== false,

    showCameraOverlay:
      source.showCameraOverlay !== false,

    showCoordinateOverlay:
      source.showCoordinateOverlay !== false,

    showResetCamera:
      source.showResetCamera !== false,

    clearSelectionOnMiss:
      source.clearSelectionOnMiss !== false,

    focusOnPointerDown:
      source.focusOnPointerDown !== false,

    autoRestoreContext:
      source.autoRestoreContext !== false,

    maxContextRestoreAttempts:
      normalizeInteger(
        source.maxContextRestoreAttempts,
        defaults.maxContextRestoreAttempts,
        0,
        5
      ),

    contextRestoreTimeout:
      normalizeInteger(
        source.contextRestoreTimeout,
        defaults.contextRestoreTimeout,
        1000,
        60000
      ),

    resizeDebounceMs:
      normalizeInteger(
        source.resizeDebounceMs,
        defaults.resizeDebounceMs,
        0,
        1000
      ),

    minimumWidth:
      normalizeInteger(
        source.minimumWidth,
        defaults.minimumWidth,
        1,
        1000
      ),

    minimumHeight:
      normalizeInteger(
        source.minimumHeight,
        defaults.minimumHeight,
        1,
        1000
      ),
  });
};

export const resolveWorkspaceViewportDpr = (
  config = WORKSPACE_VIEWPORT_DEFAULTS,
  devicePixelRatio = getBrowserDpr()
) =>
  normalizeNumber(
    devicePixelRatio,
    config.minDpr,
    config.minDpr,
    config.maxDpr
  );

// ============================================================
// 4. WEBGL CAPABILITY DETECTION
// ============================================================

export const detectWorkspaceWebGLSupport =
  () => {
    if (
      typeof window === 'undefined' ||
      typeof document === 'undefined'
    ) {
      return {
        supported: false,

        webgl2: false,

        reason:
          'BROWSER_ENVIRONMENT_UNAVAILABLE',
      };
    }

    let canvas = null;

    let context = null;

    try {
      canvas =
        document.createElement(
          'canvas'
        );

      context =
        canvas.getContext(
          'webgl2',
          {
            alpha: false,

            antialias: false,

            depth: true,

            stencil: false,

            failIfMajorPerformanceCaveat:
              false,
          }
        );

      if (!context) {
        return {
          supported: false,

          webgl2: false,

          reason:
            'WEBGL2_UNAVAILABLE',
        };
      }

      return {
        supported: true,

        webgl2: true,

        reason: null,

        capabilities: {
          maxTextureSize:
            context.getParameter(
              context.MAX_TEXTURE_SIZE
            ),

          maxRenderbufferSize:
            context.getParameter(
              context.MAX_RENDERBUFFER_SIZE
            ),

          maxVertexAttributes:
            context.getParameter(
              context.MAX_VERTEX_ATTRIBS
            ),

          maxCombinedTextureUnits:
            context.getParameter(
              context.MAX_COMBINED_TEXTURE_IMAGE_UNITS
            ),
        },
      };
    } catch {
      return {
        supported: false,

        webgl2: false,

        reason:
          'WEBGL_INITIALIZATION_FAILED',
      };
    } finally {
      if (context) {
        try {
          context
            .getExtension(
              'WEBGL_lose_context'
            )
            ?.loseContext();
        } catch {
          // Temporary capability probe cleanup.
        }
      }

      context = null;

      canvas = null;
    }
  };

// ============================================================
// 5. STORE SELECTORS
// ============================================================

const selectInitialized = (state) =>
  state.initialized === true;

const selectActiveTool = (state) =>
  state.activeTool ?? 'select';

const selectViewportId = (state) =>
  state.activeViewportId ??
  state.viewport?.id ??
  'main';

const selectViewportView = (state) =>
  state.viewport?.view ??
  'perspective';

const selectCameraType = (state) =>
  state.viewport?.cameraType ===
  'orthographic'
    ? 'orthographic'
    : 'perspective';

const selectPerspectiveCamera = (state) =>
  state.viewport?.cameras?.perspective ??
  WORKSPACE_VIEWPORT_FALLBACK_CAMERA.perspective;

const selectOrthographicCamera = (state) =>
  state.viewport?.cameras?.orthographic ??
  WORKSPACE_VIEWPORT_FALLBACK_CAMERA.orthographic;

const selectSelectionCount = (state) =>
  Array.isArray(
    state.selectedObjectIds
  )
    ? state.selectedObjectIds.length
    : 0;

const selectObjectCount = (state) =>
  Array.isArray(state.objectIds)
    ? state.objectIds.length
    : 0;

// ============================================================
// 6. CAMERA STATE NORMALIZATION
// ============================================================

export const normalizeWorkspaceViewportCamera = (
  cameraType,
  source
) => {
  const type =
    cameraType === 'orthographic'
      ? 'orthographic'
      : 'perspective';

  const fallback =
    WORKSPACE_VIEWPORT_FALLBACK_CAMERA[
      type
    ];

  const camera =
    isPlainObject(source)
      ? source
      : fallback;

  const position =
    normalizeVector3(
      camera.position,
      fallback.position
    );

  const target =
    normalizeVector3(
      camera.target,
      fallback.target
    );

  if (
    vectorsEqual(
      position,
      target
    )
  ) {
    position[2] += 1;
  }

  const near =
    normalizeNumber(
      camera.near,
      fallback.near,
      0.001,
      10000
    );

  const far =
    normalizeNumber(
      camera.far,
      fallback.far,
      near + 1,
      10000000
    );

  const zoom =
    normalizeNumber(
      camera.zoom,
      fallback.zoom,
      0.001,
      1000
    );

  const normalized = {
    type,

    position,

    target,

    up: [...DEFAULT_UP],

    near,

    far,

    zoom,
  };

  if (
    type === 'perspective'
  ) {
    return {
      ...normalized,

      fov:
        normalizeNumber(
          camera.fov,
          fallback.fov,
          5,
          150
        ),
    };
  }

  return {
    ...normalized,

    frustumSize:
      normalizeNumber(
        camera.frustumSize,
        fallback.frustumSize,
        0.01,
        1000000
      ),
  };
};

// ============================================================
// 7. CAMERA CREATION
// ============================================================

export const createWorkspaceViewportCamera = (
  cameraType,
  source,
  width = 1,
  height = 1
) => {
  const config =
    normalizeWorkspaceViewportCamera(
      cameraType,
      source
    );

  const aspect =
    Math.max(
      1,
      width
    ) /
    Math.max(
      1,
      height
    );

  let camera;

  if (
    config.type === 'orthographic'
  ) {
    const halfHeight =
      config.frustumSize / 2;

    const halfWidth =
      halfHeight * aspect;

    camera =
      new THREE.OrthographicCamera(
        -halfWidth,
        halfWidth,
        halfHeight,
        -halfHeight,
        config.near,
        config.far
      );
  } else {
    camera =
      new THREE.PerspectiveCamera(
        config.fov,
        aspect,
        config.near,
        config.far
      );
  }

  camera.name =
    `JewelCAD-${config.type}-camera`;

  camera.position.fromArray(
    config.position
  );

  camera.up.fromArray(
    config.up
  );

  camera.zoom =
    config.zoom;

  camera.lookAt(
    ...config.target
  );

  camera.updateProjectionMatrix();

  camera.updateMatrixWorld(true);

  return camera;
};

// ============================================================
// 8. CAMERA STATE APPLICATION
// ============================================================

export const applyWorkspaceViewportCameraState = (
  camera,
  source,
  width,
  height
) => {
  if (
    !camera?.isCamera
  ) {
    return false;
  }

  const type =
    camera.isOrthographicCamera
      ? 'orthographic'
      : 'perspective';

  const config =
    normalizeWorkspaceViewportCamera(
      type,
      source
    );

  const aspect =
    Math.max(
      1,
      width
    ) /
    Math.max(
      1,
      height
    );

  camera.position.fromArray(
    config.position
  );

  camera.up.fromArray(
    config.up
  );

  camera.near =
    config.near;

  camera.far =
    config.far;

  camera.zoom =
    config.zoom;

  if (
    camera.isPerspectiveCamera
  ) {
    camera.aspect =
      aspect;

    camera.fov =
      config.fov;
  }

  if (
    camera.isOrthographicCamera
  ) {
    const halfHeight =
      config.frustumSize / 2;

    const halfWidth =
      halfHeight * aspect;

    camera.left =
      -halfWidth;

    camera.right =
      halfWidth;

    camera.top =
      halfHeight;

    camera.bottom =
      -halfHeight;
  }

  camera.lookAt(
    ...config.target
  );

  camera.updateProjectionMatrix();

  camera.updateMatrixWorld(true);

  return true;
};

// ============================================================
// 9. REACT THREE FIBER CAMERA BRIDGE
// ============================================================

const WorkspaceViewportCameraBridge = memo(
  function WorkspaceViewportCameraBridge() {
    const cameraType =
      useWorkspaceStore(
        selectCameraType
      );

    const perspectiveState =
      useWorkspaceStore(
        selectPerspectiveCamera
      );

    const orthographicState =
      useWorkspaceStore(
        selectOrthographicCamera
      );

    const set =
      useThree(
        (state) => state.set
      );

    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    const width =
      useThree(
        (state) =>
          state.size.width
      );

    const height =
      useThree(
        (state) =>
          state.size.height
      );

    const cameraRegistry =
      useMemo(
        () => ({
          perspective:
            createWorkspaceViewportCamera(
              'perspective',
              WORKSPACE_VIEWPORT_FALLBACK_CAMERA.perspective
            ),

          orthographic:
            createWorkspaceViewportCamera(
              'orthographic',
              WORKSPACE_VIEWPORT_FALLBACK_CAMERA.orthographic
            ),
        }),
        []
      );

    useEffect(() => {
      const camera =
        cameraRegistry[
          cameraType
        ];

      const source =
        cameraType === 'orthographic'
          ? orthographicState
          : perspectiveState;

      applyWorkspaceViewportCameraState(
        camera,
        source,
        width,
        height
      );

      set({
        camera,
      });

      invalidate();
    }, [
      cameraRegistry,
      cameraType,
      perspectiveState,
      orthographicState,
      width,
      height,
      set,
      invalidate,
    ]);

    return null;
  }
);

// ============================================================
// 10. VIEWPORT RESIZE BRIDGE
// ============================================================

const WorkspaceViewportResizeBridge = memo(
  function WorkspaceViewportResizeBridge({
    config,

    enabled,

    onResize,
  }) {
    const width =
      useThree(
        (state) =>
          state.size.width
      );

    const height =
      useThree(
        (state) =>
          state.size.height
      );

    const gl =
      useThree(
        (state) =>
          state.gl
      );

    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    const actions =
      useWorkspaceActions();

    const lastSizeRef =
      useRef(null);

    useEffect(() => {
      if (!enabled) {
        return undefined;
      }

      if (
        width < config.minimumWidth ||
        height < config.minimumHeight
      ) {
        return undefined;
      }

      const timer =
        window.setTimeout(
          () => {
            const nextSize = {
              width:
                Math.round(width),

              height:
                Math.round(height),

              devicePixelRatio:
                gl.getPixelRatio(),
            };

            const previous =
              lastSizeRef.current;

            if (
              previous &&
              previous.width ===
                nextSize.width &&
              previous.height ===
                nextSize.height &&
              previous.devicePixelRatio ===
                nextSize.devicePixelRatio
            ) {
              return;
            }

            const state =
              useWorkspaceStore.getState();

            if (
              state.initialized !== true
            ) {
              return;
            }

            if (
              typeof actions.setViewportSize !==
              'function'
            ) {
              return;
            }

            try {
              const result =
                actions.setViewportSize(
                  nextSize.width,
                  nextSize.height,
                  nextSize.devicePixelRatio
                );

              if (
                result === false ||
                result?.ok === false
              ) {
                return;
              }

              lastSizeRef.current =
                nextSize;

              safeInvoke(
                onResize,
                nextSize
              );

              invalidate();
            } catch (error) {
              if (import.meta.env?.DEV) {
                console.error(
                  '[JewelCAD] Viewport resize failed:',
                  error
                );
              }
            }
          },
          config.resizeDebounceMs
        );

      return () => {
        window.clearTimeout(
          timer
        );
      };
    }, [
      width,
      height,
      gl,
      enabled,
      config.minimumWidth,
      config.minimumHeight,
      config.resizeDebounceMs,
      actions,
      invalidate,
      onResize,
    ]);

    return null;
  }
);

// ============================================================
// 11. SCENE BACKGROUND BRIDGE
// ============================================================

const WorkspaceViewportBackground = memo(
  function WorkspaceViewportBackground({
    color,
  }) {
    const scene =
      useThree(
        (state) =>
          state.scene
      );

    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    useEffect(() => {
      const previousBackground =
        scene.background;

      const background =
        new THREE.Color(
          color
        );

      scene.background =
        background;

      invalidate();

      return () => {
        if (
          scene.background ===
          background
        ) {
          scene.background =
            previousBackground;
        }
      };
    }, [
      scene,
      color,
      invalidate,
    ]);

    return null;
  }
);

// ============================================================
// 12. DEVICE PIXEL RATIO BRIDGE
// ============================================================

const WorkspaceViewportDprBridge = memo(
  function WorkspaceViewportDprBridge({
    config,

    onDprChange,
  }) {
    const setDpr =
      useThree(
        (state) =>
          state.setDpr
      );

    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    useEffect(() => {
      let mediaQuery = null;

      let currentDpr = null;

      const synchronizeDpr =
        () => {
          const nextDpr =
            resolveWorkspaceViewportDpr(
              config
            );

          if (
            currentDpr !== nextDpr
          ) {
            currentDpr =
              nextDpr;

            setDpr(
              nextDpr
            );

            invalidate();

            safeInvoke(
              onDprChange,
              nextDpr
            );
          }
        };

      const removeMediaListener =
        () => {
          mediaQuery?.removeEventListener?.(
            'change',
            handleDprChange
          );
        };

      const registerMediaListener =
        () => {
          removeMediaListener();

          if (
            typeof window.matchMedia !==
            'function'
          ) {
            return;
          }

          mediaQuery =
            window.matchMedia(
              `(resolution: ${getBrowserDpr()}dppx)`
            );

          mediaQuery.addEventListener?.(
            'change',
            handleDprChange
          );
        };

      function handleDprChange() {
        synchronizeDpr();

        registerMediaListener();
      }

      synchronizeDpr();

      registerMediaListener();

      window.addEventListener(
        'resize',
        synchronizeDpr
      );

      return () => {
        removeMediaListener();

        window.removeEventListener(
          'resize',
          synchronizeDpr
        );
      };
    }, [
      config,
      setDpr,
      invalidate,
      onDprChange,
    ]);

    return null;
  }
);

// ============================================================
// 13. WEBGL CONTEXT LIFECYCLE
// ============================================================

const WorkspaceViewportContextBridge = memo(
  function WorkspaceViewportContextBridge({
    config,

    onContextLost,

    onContextRestored,

    onContextRestoreFailed,
  }) {
    const gl =
      useThree(
        (state) =>
          state.gl
      );

    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    const attemptsRef =
      useRef(0);

    const timeoutRef =
      useRef(null);

    useEffect(() => {
      const canvas =
        gl.domElement;

      if (!canvas) {
        return undefined;
      }

      const clearRestoreTimeout =
        () => {
          if (
            timeoutRef.current !== null
          ) {
            window.clearTimeout(
              timeoutRef.current
            );

            timeoutRef.current =
              null;
          }
        };

      const handleContextLost =
        (event) => {
          clearRestoreTimeout();

          if (
            config.autoRestoreContext &&
            attemptsRef.current <
              config.maxContextRestoreAttempts
          ) {
            event.preventDefault();

            attemptsRef.current += 1;
          }

          safeInvoke(
            onContextLost,
            {
              attempts:
                attemptsRef.current,

              recoverable:
                config.autoRestoreContext &&
                attemptsRef.current <=
                  config.maxContextRestoreAttempts,
            }
          );

          timeoutRef.current =
            window.setTimeout(
              () => {
                safeInvoke(
                  onContextRestoreFailed,
                  createViewportError(
                    'WEBGL_RESTORE_TIMEOUT',
                    'The graphics context could not be restored.'
                  )
                );
              },
              config.contextRestoreTimeout
            );
        };

      const handleContextRestored =
        () => {
          clearRestoreTimeout();

          attemptsRef.current =
            0;

          invalidate();

          safeInvoke(
            onContextRestored
          );
        };

      canvas.addEventListener(
        'webglcontextlost',
        handleContextLost,
        false
      );

      canvas.addEventListener(
        'webglcontextrestored',
        handleContextRestored,
        false
      );

      return () => {
        clearRestoreTimeout();

        canvas.removeEventListener(
          'webglcontextlost',
          handleContextLost,
          false
        );

        canvas.removeEventListener(
          'webglcontextrestored',
          handleContextRestored,
          false
        );
      };
    }, [
      gl,
      config.autoRestoreContext,
      config.maxContextRestoreAttempts,
      config.contextRestoreTimeout,
      invalidate,
      onContextLost,
      onContextRestored,
      onContextRestoreFailed,
    ]);

    return null;
  }
);

// ============================================================
// 14. RENDERER INITIALIZATION BRIDGE
// ============================================================

const WorkspaceViewportRendererBridge = memo(
  function WorkspaceViewportRendererBridge({
    onReady,
  }) {
    const gl =
      useThree(
        (state) =>
          state.gl
      );

    const invalidate =
      useThree(
        (state) =>
          state.invalidate
      );

    useEffect(() => {
      const context =
        gl.getContext();

      const diagnostics = {
        initialized: true,

        webgl2:
          typeof WebGL2RenderingContext !==
            'undefined' &&
          context instanceof
            WebGL2RenderingContext,

        pixelRatio:
          gl.getPixelRatio(),

        maxTextureSize:
          gl.capabilities.maxTextureSize,

        maxTextures:
          gl.capabilities.maxTextures,

        maxVertexTextures:
          gl.capabilities.maxVertexTextures,

        precision:
          gl.capabilities.precision,

        antialias:
          context
            .getContextAttributes()
            ?.antialias ?? false,
      };

      safeInvoke(
        onReady,
        diagnostics
      );

      invalidate();
    }, [
      gl,
      invalidate,
      onReady,
    ]);

    return null;
  }
);

// ============================================================
// 15. LOCAL CANVAS ERROR BOUNDARY
// ============================================================

class WorkspaceCanvasErrorBoundary
  extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(
    error,
    errorInfo
  ) {
    safeInvoke(
      this.props.onError,
      error,
      errorInfo
    );
  }

  render() {
    if (
      this.state.hasError
    ) {
      return (
        this.props.fallback ??
        null
      );
    }

    return this.props.children;
  }
}

// ============================================================
// 16. VIEWPORT ICONS
// ============================================================

const ViewportIcon = memo(
  function ViewportIcon({
    name,

    size = 20,
  }) {
    const icons = {
      cube: (
        <>
          <path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z" />
          <path d="m3 8 9 5 9-5" />
          <path d="M12 13v8" />
        </>
      ),

      reset: (
        <>
          <path d="M3 11a9 9 0 1 1 3 7" />
          <path d="M3 4v7h7" />
        </>
      ),

      camera: (
        <>
          <rect
            x="3"
            y="6"
            width="18"
            height="14"
            rx="2"
          />
          <circle cx="12" cy="13" r="4" />
          <path d="m8 6 2-3h4l2 3" />
        </>
      ),

      warning: (
        <>
          <path d="M12 3 2 21h20L12 3Z" />
          <path d="M12 9v5" />
          <path d="M12 17h.01" />
        </>
      ),

      monitor: (
        <>
          <rect
            x="3"
            y="3"
            width="18"
            height="14"
            rx="2"
          />
          <path d="M12 17v4" />
          <path d="M8 21h8" />
        </>
      ),

      lock: (
        <>
          <rect
            x="5"
            y="10"
            width="14"
            height="11"
            rx="2"
          />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </>
      ),

      focus: (
        <>
          <path d="M8 3H3v5" />
          <path d="M16 3h5v5" />
          <path d="M21 16v5h-5" />
          <path d="M3 16v5h5" />
          <circle cx="12" cy="12" r="3" />
        </>
      ),
    };

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {icons[name] ?? icons.cube}
      </svg>
    );
  }
);

// ============================================================
// 17. VIEWPORT STATUS MESSAGES
// ============================================================

export const getWorkspaceViewportStatusMessage = (
  status
) => {
  const messages = {
    idle: {
      title:
        'Preparing viewport',

      description:
        'Waiting for workspace initialization.',
    },

    checking: {
      title:
        'Checking graphics support',

      description:
        'Checking WebGL 2 availability.',
    },

    loading: {
      title:
        'Initializing 3D viewport',

      description:
        'Preparing the graphics renderer.',
    },

    ready: {
      title:
        'Viewport ready',

      description:
        'The preview renderer is available.',
    },

    unsupported: {
      title:
        'Graphics support unavailable',

      description:
        'WebGL 2 is required. Enable hardware acceleration or use a supported browser.',
    },

    'context-lost': {
      title:
        'Graphics connection interrupted',

      description:
        'Waiting for the graphics context to recover.',
    },

    error: {
      title:
        'Unable to initialize viewport',

      description:
        'Retry the viewport without resetting your workspace.',
    },

    disabled: {
      title:
        'Viewport disabled',

      description:
        'Workspace interactions are currently unavailable.',
    },
  };

  return (
    messages[status] ??
    messages.error
  );
};

// ============================================================
// 18. VIEWPORT FALLBACK UI
// ============================================================

const WorkspaceViewportFallback = memo(
  function WorkspaceViewportFallback({
    status,

    error,

    onRetry,
  }) {
    const message =
      getWorkspaceViewportStatusMessage(
        status
      );

    const loading = [
      'idle',

      'checking',

      'loading',

      'context-lost',
    ].includes(status);

    const retryAvailable = [
      'unsupported',

      'error',

      'context-lost',
    ].includes(status);

    return (
      <Box
        role={
          status === 'error' ||
          status === 'unsupported'
            ? 'alert'
            : 'status'
        }
        aria-live="polite"
        sx={{
          position: 'absolute',

          inset: 0,

          zIndex: 5,

          display: 'flex',

          alignItems: 'center',

          justifyContent: 'center',

          p: 3,

          backgroundColor:
            'background.default',
        }}
      >
        <Stack
          alignItems="center"
          spacing={2}
          sx={{
            maxWidth: 420,

            width: '100%',

            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              width: 64,

              height: 64,

              display: 'flex',

              alignItems: 'center',

              justifyContent: 'center',

              borderRadius: '16px',

              color:
                'primary.main',

              backgroundColor:
                'action.hover',
            }}
          >
            {loading ? (
              <CircularProgress
                size={28}
                thickness={3}
                aria-label={
                  message.title
                }
              />
            ) : (
              <ViewportIcon
                name={
                  status === 'disabled'
                    ? 'lock'
                    : 'monitor'
                }
                size={32}
              />
            )}
          </Box>

          <Typography
            variant="h6"
            fontWeight={600}
          >
            {message.title}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            {message.description}
          </Typography>

          {import.meta.env?.DEV &&
            error?.code && (
              <Alert
                severity="warning"
                sx={{
                  width: '100%',

                  textAlign: 'left',
                }}
              >
                {error.code}
              </Alert>
            )}

          {retryAvailable &&
            typeof onRetry ===
              'function' && (
                <Button
                  variant="contained"
                  onClick={onRetry}
                  startIcon={
                    <ViewportIcon
                      name="reset"
                      size={17}
                    />
                  }
                  data-workspace-focus="preserve"
                  sx={{
                    textTransform: 'none',
                  }}
                >
                  Retry viewport
                </Button>
              )}
        </Stack>
      </Box>
    );
  }
);

// ============================================================
// 19. VIEWPORT CAMERA OVERLAY
// ============================================================

const formatViewportView = (
  view
) => {
  if (
    typeof view !== 'string'
  ) {
    return 'Perspective';
  }

  return view
    .replace(
      /[-_]/g,
      ' '
    )
    .replace(
      /\b\w/g,
      (character) =>
        character.toUpperCase()
    );
};

const WorkspaceViewportCameraOverlay = memo(
  function WorkspaceViewportCameraOverlay({
    cameraType,

    viewportView,

    activeTool,

    showResetCamera,

    onResetCamera,
  }) {
    return (
      <Stack
        direction="row"
        spacing={0.75}
        alignItems="center"
        sx={{
          position: 'absolute',

          top: 12,

          left: 12,

          zIndex: 3,

          maxWidth:
            'calc(100% - 24px)',

          pointerEvents: 'none',
        }}
      >
        <Stack
          direction="row"
          spacing={0.75}
          alignItems="center"
          sx={{
            px: 1.25,

            py: 0.75,

            border: 1,

            borderColor: 'divider',

            borderRadius: 1.5,

            backgroundColor:
              'background.paper',
          }}
        >
          <Box
            sx={{
              display: 'flex',

              color:
                'primary.main',
            }}
          >
            <ViewportIcon
              name="camera"
              size={16}
            />
          </Box>

          <Typography
            variant="caption"
            fontWeight={600}
            noWrap
          >
            {formatViewportView(
              viewportView
            )}
          </Typography>

          <Divider
            orientation="vertical"
            flexItem
          />

          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
          >
            {cameraType === 'orthographic'
              ? 'Ortho'
              : 'Perspective'}
          </Typography>
        </Stack>

        {showResetCamera && (
          <Tooltip
            title="Reset camera"
            placement="bottom"
          >
            <IconButton
              size="small"
              aria-label="Reset camera"
              onClick={
                onResetCamera
              }
              data-workspace-focus="preserve"
              sx={{
                pointerEvents: 'auto',

                border: 1,

                borderColor:
                  'divider',

                backgroundColor:
                  'background.paper',

                borderRadius: 1.5,

                width: 32,

                height: 32,
              }}
            >
              <ViewportIcon
                name="reset"
                size={16}
              />
            </IconButton>
          </Tooltip>
        )}

        <Box
          sx={{
            display: {
              xs: 'none',
              sm: 'block',
            },

            px: 1,

            py: 0.75,

            borderRadius: 1.5,

            backgroundColor:
              'background.paper',

            border: 1,

            borderColor:
              'divider',
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
          >
            Tool: {
              formatViewportView(
                activeTool
              )
            }
          </Typography>
        </Box>
      </Stack>
    );
  }
);

// ============================================================
// 20. COORDINATE SYSTEM OVERLAY
// ============================================================

const WorkspaceViewportCoordinateOverlay = memo(
  function WorkspaceViewportCoordinateOverlay({
    tokens,
  }) {
    const xColor =
      getToken(
        tokens,
        'axes.x.color',
        '#E05252'
      );

    const yColor =
      getToken(
        tokens,
        'axes.y.color',
        '#3EAD68'
      );

    const zColor =
      getToken(
        tokens,
        'axes.z.color',
        '#528DE8'
      );

    return (
      <Stack
        spacing={0.5}
        sx={{
          position: 'absolute',

          bottom: 12,

          left: 12,

          zIndex: 3,

          pointerEvents: 'none',

          p: 1,

          border: 1,

          borderColor:
            'divider',

          borderRadius: 1.5,

          backgroundColor:
            'background.paper',
        }}
      >
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          role="img"
          aria-label="Coordinate convention: X red, Y green, Z blue. This legend does not rotate with the camera."
        >
          <circle
            cx="28"
            cy="38"
            r="3"
            fill="currentColor"
          />

          <line
            x1="28"
            y1="38"
            x2="53"
            y2="38"
            stroke={xColor}
            strokeWidth="2"
          />

          <line
            x1="28"
            y1="38"
            x2="28"
            y2="10"
            stroke={yColor}
            strokeWidth="2"
          />

          <line
            x1="28"
            y1="38"
            x2="10"
            y2="54"
            stroke={zColor}
            strokeWidth="2"
          />

          <text
            x="54"
            y="42"
            fill={xColor}
            fontSize="10"
            fontWeight="700"
          >
            X
          </text>

          <text
            x="24"
            y="8"
            fill={yColor}
            fontSize="10"
            fontWeight="700"
          >
            Y
          </text>

          <text
            x="2"
            y="61"
            fill={zColor}
            fontSize="10"
            fontWeight="700"
          >
            Z
          </text>
        </svg>

        <Typography
          variant="caption"
          color="text.secondary"
          textAlign="center"
          sx={{
            fontSize: 9,
          }}
        >
          Y-up · mm
        </Typography>
      </Stack>
    );
  }
);

// ============================================================
// 21. VIEWPORT STATUS OVERLAY
// ============================================================

const WorkspaceViewportStatusOverlay = memo(
  function WorkspaceViewportStatusOverlay({
    objectCount,

    selectionCount,

    devicePixelRatio,
  }) {
    return (
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        sx={{
          position: 'absolute',

          bottom: 12,

          right: 12,

          zIndex: 3,

          pointerEvents: 'none',

          px: 1.25,

          py: 0.75,

          border: 1,

          borderColor:
            'divider',

          borderRadius: 1.5,

          backgroundColor:
            'background.paper',
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            width: 6,

            height: 6,

            borderRadius: '50%',

            backgroundColor:
              'success.main',
          }}
        />

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            fontSize: 10,
          }}
        >
          {objectCount} objects
        </Typography>

        <Divider
          orientation="vertical"
          flexItem
        />

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            fontSize: 10,
          }}
        >
          {selectionCount} selected
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            fontSize: 10,

            display: {
              xs: 'none',
              md: 'block',
            },
          }}
        >
          DPR {
            devicePixelRatio.toFixed(2)
          }
        </Typography>
      </Stack>
    );
  }
);

// ============================================================
// 22. VIEWPORT CURSOR
// ============================================================

export const resolveWorkspaceViewportCursor = (
  activeTool,
  ready = true
) => {
  if (!ready) {
    return 'default';
  }

  const cursors = {
    select: 'default',

    move: 'move',

    rotate: 'crosshair',

    scale: 'nwse-resize',

    pan: 'grab',

    orbit: 'grab',

    zoom: 'zoom-in',
  };

  return (
    cursors[activeTool] ??
    'default'
  );
};

// ============================================================
// 23. VIEWPORT BACKGROUND COLOR
// ============================================================

export const resolveWorkspaceViewportBackground = (
  tokens,
  theme
) => {
  const darkMode =
    theme?.palette?.mode ===
    'dark';

  const fallback =
    darkMode
      ? '#10191D'
      : '#E8EFF1';

  const candidates = [
    getToken(
      tokens,
      'viewport.background',
      null
    ),

    getToken(
      tokens,
      'viewport.backgroundColor',
      null
    ),

    getToken(
      tokens,
      'surfaces.viewport',
      null
    ),
  ];

  return (
    candidates.find(
      (value) =>
        typeof value === 'string' &&
        value.trim()
    ) ??
    fallback
  );
};

// ============================================================
// 24. VIEWPORT ROOT STYLES
// ============================================================

export const createWorkspaceViewportRootSx = ({
  background,

  activeTool,

  ready,
}) => ({
  position: 'relative',

  isolation: 'isolate',

  width: '100%',

  height: '100%',

  minWidth: 0,

  minHeight: 0,

  overflow: 'hidden',

  boxSizing: 'border-box',

  backgroundColor:
    background,

  cursor:
    resolveWorkspaceViewportCursor(
      activeTool,
      ready
    ),

  '& canvas': {
    display: 'block',

    outline: 'none',

    touchAction: 'none',
  },

  '&:focus-visible': {
    outline: '2px solid',

    outlineColor:
      'primary.main',

    outlineOffset: '-2px',
  },
});

// ============================================================
// 25. MAIN WORKSPACE VIEWPORT
// ============================================================

export const WorkspaceViewport = memo(
  function WorkspaceViewport({
    children,

    options = EMPTY_OPTIONS,

    disabled = false,

    className,

    sx = EMPTY_SX,

    onReady,

    onError,

    onResize,

    onContextLost,

    onContextRestored,

    onPointerMissed,

    onPointerDown,

    onStatusChange,
  }) {
    // --------------------------------------------------------
    // Centralized workspace and theme
    // --------------------------------------------------------

    const theme =
      useTheme();

    const tokens =
      useWorkspaceTokens();

    const workspace =
      useWorkspaceContext();

    const focus =
      useWorkspaceFocus();

    const actions =
      useWorkspaceActions();

    const config =
      useMemo(
        () =>
          resolveWorkspaceViewportConfig(
            options
          ),
        [options]
      );

    // --------------------------------------------------------
    // Workspace subscriptions
    // --------------------------------------------------------

    const initialized =
      useWorkspaceStore(
        selectInitialized
      );

    const activeTool =
      useWorkspaceStore(
        selectActiveTool
      );

    const viewportId =
      useWorkspaceStore(
        selectViewportId
      );

    const viewportView =
      useWorkspaceStore(
        selectViewportView
      );

    const cameraType =
      useWorkspaceStore(
        selectCameraType
      );

    const objectCount =
      useWorkspaceStore(
        selectObjectCount
      );

    const selectionCount =
      useWorkspaceStore(
        selectSelectionCount
      );

    const enabled =
      workspace.enabled === true &&
      !disabled;

    const workspaceReady =
      enabled &&
      initialized &&
      workspace.ready === true;

    // --------------------------------------------------------
    // Local rendering lifecycle
    // --------------------------------------------------------

    const rootRef =
      useRef(null);

    const mountedRef =
      useRef(false);

    const rendererReadyRef =
      useRef(false);

    const [status, setStatus] =
      useState(
        WORKSPACE_VIEWPORT_STATUS.IDLE
      );

    const [error, setError] =
      useState(null);

    const [webglSupport, setWebglSupport] =
      useState(null);

    const [canvasGeneration, setCanvasGeneration] =
      useState(0);

    const [devicePixelRatio, setDevicePixelRatio] =
      useState(
        () =>
          resolveWorkspaceViewportDpr(
            config
          )
      );

    const [rendererDiagnostics, setRendererDiagnostics] =
      useState(null);

    // --------------------------------------------------------
    // Safe component lifecycle
    // --------------------------------------------------------

    useEffect(() => {
      mountedRef.current =
        true;

      return () => {
        mountedRef.current =
          false;

        rendererReadyRef.current =
          false;
      };
    }, []);

    // --------------------------------------------------------
    // Status synchronization
    // --------------------------------------------------------

    const updateStatus =
      useCallback(
        (nextStatus) => {
          if (
            mountedRef.current
          ) {
            setStatus(
              nextStatus
            );
          }
        },
        []
      );

    useEffect(() => {
      safeInvoke(
        onStatusChange,
        status
      );
    }, [
      status,
      onStatusChange,
    ]);

    // --------------------------------------------------------
    // WebGL availability
    // --------------------------------------------------------

    useEffect(() => {
      if (!enabled) {
        rendererReadyRef.current =
          false;

        updateStatus(
          WORKSPACE_VIEWPORT_STATUS.DISABLED
        );

        return undefined;
      }

      if (!workspaceReady) {
        updateStatus(
          WORKSPACE_VIEWPORT_STATUS.IDLE
        );

        return undefined;
      }

      let cancelled =
        false;

      updateStatus(
        WORKSPACE_VIEWPORT_STATUS.CHECKING
      );

      const timer =
        window.setTimeout(
          () => {
            if (cancelled) {
              return;
            }

            const support =
              detectWorkspaceWebGLSupport();

            if (
              cancelled ||
              !mountedRef.current
            ) {
              return;
            }

            setWebglSupport(
              support
            );

            if (
              !support.supported
            ) {
              const nextError =
                createViewportError(
                  support.reason,
                  'WebGL 2 support is unavailable.'
                );

              setError(
                nextError
              );

              updateStatus(
                WORKSPACE_VIEWPORT_STATUS.UNSUPPORTED
              );

              safeInvoke(
                onError,
                nextError
              );

              return;
            }

            setError(null);

            updateStatus(
              WORKSPACE_VIEWPORT_STATUS.LOADING
            );
          },
          0
        );

      return () => {
        cancelled =
          true;

        window.clearTimeout(
          timer
        );
      };
    }, [
      enabled,
      workspaceReady,
      canvasGeneration,
      updateStatus,
      onError,
    ]);

    // --------------------------------------------------------
    // Renderer initialization
    // --------------------------------------------------------

    const handleRendererReady =
      useCallback(
        (diagnostics) => {
          if (
            !mountedRef.current
          ) {
            return;
          }

          setRendererDiagnostics(
            diagnostics
          );

          setError(null);

          updateStatus(
            WORKSPACE_VIEWPORT_STATUS.READY
          );

          if (
            !rendererReadyRef.current
          ) {
            rendererReadyRef.current =
              true;

            safeInvoke(
              onReady,
              {
                viewportId,

                renderer:
                  diagnostics,

                coordinateSystem: {
                  handedness:
                    'right',

                  upAxis:
                    'Y',

                  lengthUnit:
                    'mm',

                  rotationUnit:
                    'rad',
                },
              }
            );
          }
        },
        [
          viewportId,
          updateStatus,
          onReady,
        ]
      );

    // --------------------------------------------------------
    // Canvas error handling
    // --------------------------------------------------------

    const handleCanvasError =
      useCallback(
        (canvasError) => {
          if (
            !mountedRef.current
          ) {
            return;
          }

          rendererReadyRef.current =
            false;

          const nextError =
            createViewportError(
              'CANVAS_RENDER_FAILED',
              'The viewport renderer encountered an error.'
            );

          setError(
            nextError
          );

          updateStatus(
            WORKSPACE_VIEWPORT_STATUS.ERROR
          );

          if (import.meta.env?.DEV) {
            console.error(
              '[JewelCAD] Canvas error:',
              canvasError
            );
          }

          safeInvoke(
            onError,
            nextError
          );
        },
        [
          updateStatus,
          onError,
        ]
      );

    // --------------------------------------------------------
    // WebGL context loss
    // --------------------------------------------------------

    const handleContextLost =
      useCallback(
        (details) => {
          rendererReadyRef.current =
            false;

          updateStatus(
            WORKSPACE_VIEWPORT_STATUS.CONTEXT_LOST
          );

          safeInvoke(
            onContextLost,
            details
          );
        },
        [
          updateStatus,
          onContextLost,
        ]
      );

    // --------------------------------------------------------
    // WebGL context restoration
    // --------------------------------------------------------

    const handleContextRestored =
      useCallback(() => {
        if (
          !mountedRef.current
        ) {
          return;
        }

        rendererReadyRef.current =
          true;

        setError(null);

        updateStatus(
          WORKSPACE_VIEWPORT_STATUS.READY
        );

        safeInvoke(
          onContextRestored
        );
      }, [
        updateStatus,
        onContextRestored,
      ]);

    const handleContextRestoreFailed =
      useCallback(
        (restoreError) => {
          if (
            !mountedRef.current
          ) {
            return;
          }

          setError(
            restoreError
          );

          updateStatus(
            WORKSPACE_VIEWPORT_STATUS.ERROR
          );

          safeInvoke(
            onError,
            restoreError
          );
        },
        [
          updateStatus,
          onError,
        ]
      );

    // --------------------------------------------------------
    // Safe renderer retry
    //
    // Does not reset workspace objects, selection or history.
    // --------------------------------------------------------

    const handleRetry =
      useCallback(() => {
        if (
          !workspaceReady
        ) {
          return;
        }

        rendererReadyRef.current =
          false;

        setError(null);

        setWebglSupport(null);

        setRendererDiagnostics(null);

        updateStatus(
          WORKSPACE_VIEWPORT_STATUS.CHECKING
        );

        setCanvasGeneration(
          (previous) =>
            previous + 1
        );
      }, [
        workspaceReady,
        updateStatus,
      ]);

    // --------------------------------------------------------
    // Camera reset
    // --------------------------------------------------------

    const handleResetCamera =
      useCallback(() => {
        if (
          !workspaceReady ||
          status !==
            WORKSPACE_VIEWPORT_STATUS.READY
        ) {
          return;
        }

        if (
          typeof actions.resetCamera !==
          'function'
        ) {
          return;
        }

        try {
          actions.resetCamera(
            selectCameraType(
              useWorkspaceStore.getState()
            )
          );
        } catch {
          safeInvoke(
            onError,
            createViewportError(
              'CAMERA_RESET_FAILED',
              'Unable to reset the workspace camera.'
            )
          );
        }
      }, [
        workspaceReady,
        status,
        actions,
        onError,
      ]);

    // --------------------------------------------------------
    // Pointer focus management
    // --------------------------------------------------------

    const handlePointerDown =
      useCallback(
        (event) => {
          if (
            !workspaceReady ||
            status !==
              WORKSPACE_VIEWPORT_STATUS.READY
          ) {
            return;
          }

          const target =
            event.target;

          const interactive =
            target?.closest?.(
              'button, input, textarea, select, a, [contenteditable="true"], [data-workspace-focus="preserve"]'
            );

          if (
            !interactive &&
            config.focusOnPointerDown
          ) {
            safeInvoke(
              focus.focusWorkspace
            );
          }

          safeInvoke(
            onPointerDown,
            event
          );
        },
        [
          workspaceReady,
          status,
          config.focusOnPointerDown,
          focus,
          onPointerDown,
        ]
      );

    // --------------------------------------------------------
    // Empty viewport selection handling
    // --------------------------------------------------------

    const handlePointerMissed =
      useCallback(
        (event) => {
          if (
            !workspaceReady ||
            status !==
              WORKSPACE_VIEWPORT_STATUS.READY
          ) {
            return;
          }

          safeInvoke(
            onPointerMissed,
            event
          );

          if (
            !config.clearSelectionOnMiss
          ) {
            return;
          }

          const state =
            useWorkspaceStore.getState();

          if (
            state.activeTool !== 'select'
          ) {
            return;
          }

          if (
            event.button !== undefined &&
            event.button !== 0
          ) {
            return;
          }

          if (
            event.shiftKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.altKey
          ) {
            return;
          }

          if (
            !Array.isArray(
              state.selectedObjectIds
            ) ||
            state.selectedObjectIds.length === 0
          ) {
            return;
          }

          safeInvoke(
            actions.clearSelection
          );
        },
        [
          workspaceReady,
          status,
          config.clearSelectionOnMiss,
          actions,
          onPointerMissed,
        ]
      );

    // --------------------------------------------------------
    // DPR synchronization
    // --------------------------------------------------------

    const handleDprChange =
      useCallback(
        (nextDpr) => {
          if (
            mountedRef.current
          ) {
            setDevicePixelRatio(
              nextDpr
            );
          }
        },
        []
      );

    // --------------------------------------------------------
    // Background synchronization
    // --------------------------------------------------------

    const background =
      useMemo(
        () =>
          resolveWorkspaceViewportBackground(
            tokens,
            theme
          ),
        [
          tokens,
          theme,
        ]
      );

    // --------------------------------------------------------
    // Renderer configuration
    // --------------------------------------------------------

    const rendererOptions =
      useMemo(
        () => ({
          antialias:
            config.antialias,

          alpha:
            config.alpha,

          depth:
            true,

          stencil:
            false,

          powerPreference:
            config.powerPreference,

          preserveDrawingBuffer:
            false,

          failIfMajorPerformanceCaveat:
            false,
        }),
        [
          config.antialias,
          config.alpha,
          config.powerPreference,
        ]
      );

    const initialCamera =
      useMemo(
        () => ({
          position: [
            ...WORKSPACE_VIEWPORT_FALLBACK_CAMERA.perspective.position,
          ],

          up: [
            0,
            1,
            0,
          ],

          fov:
            WORKSPACE_VIEWPORT_FALLBACK_CAMERA.perspective.fov,

          near:
            WORKSPACE_VIEWPORT_FALLBACK_CAMERA.perspective.near,

          far:
            WORKSPACE_VIEWPORT_FALLBACK_CAMERA.perspective.far,
        }),
        []
      );

    // --------------------------------------------------------
    // Reduced-motion support
    // --------------------------------------------------------

    const reducedMotion =
      getToken(
        tokens,
        'transitions.reducedMotion',
        false
      ) === true;

    const frameloop =
      reducedMotion
        ? 'demand'
        : config.frameloop;

    // --------------------------------------------------------
    // Canvas visibility
    // --------------------------------------------------------

    const canRenderCanvas =
      workspaceReady &&
      webglSupport?.supported === true &&
      [
        WORKSPACE_VIEWPORT_STATUS.LOADING,

        WORKSPACE_VIEWPORT_STATUS.READY,

        WORKSPACE_VIEWPORT_STATUS.CONTEXT_LOST,
      ].includes(status);

    const ready =
      workspaceReady &&
      status ===
        WORKSPACE_VIEWPORT_STATUS.READY;

    // --------------------------------------------------------
    // Viewport styles
    // --------------------------------------------------------

    const rootSx =
      useMemo(
        () => [
          createWorkspaceViewportRootSx({
            background,

            activeTool,

            ready,
          }),

          ...normalizeSx(sx),
        ],
        [
          background,
          activeTool,
          ready,
          sx,
        ]
      );

    // --------------------------------------------------------
    // Main viewport rendering
    // --------------------------------------------------------

    return (
      <Box
        ref={rootRef}
        component="section"
        role="region"
        aria-label="CAD 3D viewport"
        aria-busy={
          status ===
            WORKSPACE_VIEWPORT_STATUS.LOADING ||
          status ===
            WORKSPACE_VIEWPORT_STATUS.CHECKING
        }
        className={className}
        data-workspace-viewport="true"
        data-workspace-viewport-id={
          viewportId
        }
        data-workspace-viewport-status={
          status
        }
        data-workspace-camera-type={
          cameraType
        }
        data-workspace-webgl-supported={
          webglSupport?.supported === true
            ? 'true'
            : 'false'
        }
        data-workspace-renderer-ready={
          rendererDiagnostics?.initialized === true &&
          ready
            ? 'true'
            : 'false'
        }
        onPointerDown={
          handlePointerDown
        }
        sx={rootSx}
      >
        {/* ==================================================
            WEBGL CANVAS
        ================================================== */}

        {canRenderCanvas && (
          <WorkspaceCanvasErrorBoundary
            key={canvasGeneration}
            onError={
              handleCanvasError
            }
            fallback={null}
          >
            <Canvas
              gl={rendererOptions}
              camera={initialCamera}
              dpr={devicePixelRatio}
              frameloop={frameloop}
              shadows={config.shadows}
              onPointerMissed={
                handlePointerMissed
              }
              resize={{
                scroll: false,

                debounce: {
                  scroll: 50,

                  resize: 0,
                },
              }}
              style={{
                width: '100%',

                height: '100%',

                position: 'absolute',

                inset: 0,
              }}
            >
              {/* Camera state bridge */}

              <WorkspaceViewportCameraBridge />

              {/* Viewport dimensions */}

              <WorkspaceViewportResizeBridge
                config={config}
                enabled={workspaceReady}
                onResize={onResize}
              />

              {/* Device pixel ratio */}

              <WorkspaceViewportDprBridge
                config={config}
                onDprChange={
                  handleDprChange
                }
              />

              {/* Centralized theme background */}

              <WorkspaceViewportBackground
                color={background}
              />

              {/* WebGL lifecycle */}

              <WorkspaceViewportContextBridge
                config={config}
                onContextLost={
                  handleContextLost
                }
                onContextRestored={
                  handleContextRestored
                }
                onContextRestoreFailed={
                  handleContextRestoreFailed
                }
              />

              {/* Renderer diagnostics */}

              <WorkspaceViewportRendererBridge
                onReady={
                  handleRendererReady
                }
              />

              {/* Future WorkspaceScene integration */}

              <Suspense fallback={null}>
                {children}
              </Suspense>
            </Canvas>
          </WorkspaceCanvasErrorBoundary>
        )}

        {/* ==================================================
            CAMERA INFORMATION
        ================================================== */}

        {ready &&
          config.showCameraOverlay && (
            <WorkspaceViewportCameraOverlay
              cameraType={
                cameraType
              }
              viewportView={
                viewportView
              }
              activeTool={
                activeTool
              }
              showResetCamera={
                config.showResetCamera
              }
              onResetCamera={
                handleResetCamera
              }
            />
          )}

        {/* ==================================================
            STATIC COORDINATE LEGEND
        ================================================== */}

        {ready &&
          config.showCoordinateOverlay && (
            <WorkspaceViewportCoordinateOverlay
              tokens={tokens}
            />
          )}

        {/* ==================================================
            VIEWPORT STATUS
        ================================================== */}

        {ready &&
          config.showStatusOverlay && (
            <WorkspaceViewportStatusOverlay
              objectCount={
                objectCount
              }
              selectionCount={
                selectionCount
              }
              devicePixelRatio={
                devicePixelRatio
              }
            />
          )}

        {/* ==================================================
            LOADING AND ERROR STATES
        ================================================== */}

        {!ready && (
          <WorkspaceViewportFallback
            status={status}
            error={error}
            onRetry={
              handleRetry
            }
          />
        )}
      </Box>
    );
  }
);

WorkspaceViewport.displayName =
  'WorkspaceViewport';

// ============================================================
// 26. CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspaceViewportConfig = (
  config
) => {
  const errors = [];

  const warnings = [];

  if (!isPlainObject(config)) {
    return {
      valid: false,

      status: 'invalid',

      errors: [
        'Invalid viewport configuration.',
      ],

      warnings,
    };
  }

  if (
    !isFiniteNumber(config.minDpr) ||
    config.minDpr <= 0
  ) {
    errors.push(
      'Minimum DPR must be greater than zero.'
    );
  }

  if (
    !isFiniteNumber(config.maxDpr) ||
    config.maxDpr < config.minDpr
  ) {
    errors.push(
      'Maximum DPR must not be below minimum DPR.'
    );
  }

  if (
    ![
      'always',
      'demand',
    ].includes(config.frameloop)
  ) {
    errors.push(
      'Invalid viewport rendering mode.'
    );
  }

  if (
    config.maxDpr > 2
  ) {
    warnings.push(
      'DPR above 2 may increase GPU memory usage.'
    );
  }

  if (
    config.frameloop === 'always'
  ) {
    warnings.push(
      'Continuous rendering may increase CPU and GPU usage.'
    );
  }

  if (
    config.shadows
  ) {
    warnings.push(
      'Shadow rendering requires compatible scene lighting.'
    );
  }

  if (
    config.autoRestoreContext &&
    config.maxContextRestoreAttempts === 0
  ) {
    warnings.push(
      'Automatic context recovery has no configured attempts.'
    );
  }

  return {
    valid:
      errors.length === 0,

    status:
      errors.length > 0
        ? 'invalid'
        : warnings.length > 0
          ? 'warning'
          : 'healthy',

    errors,

    warnings,
  };
};

// ============================================================
// 27. INTEGRATION DIAGNOSTICS
// ============================================================

export const getWorkspaceViewportDiagnostics = (
  options = EMPTY_OPTIONS
) => {
  const config =
    resolveWorkspaceViewportConfig(
      options
    );

  const validation =
    validateWorkspaceViewportConfig(
      config
    );

  const errors = [
    ...validation.errors,
  ];

  const warnings = [
    ...validation.warnings,
  ];

  let workspace = null;

  try {
    const state =
      useWorkspaceStore.getState();

    const cameraType =
      selectCameraType(
        state
      );

    const cameraSource =
      cameraType === 'orthographic'
        ? selectOrthographicCamera(
            state
          )
        : selectPerspectiveCamera(
            state
          );

    const camera =
      normalizeWorkspaceViewportCamera(
        cameraType,
        cameraSource
      );

    workspace = {
      initialized:
        selectInitialized(
          state
        ),

      viewportId:
        selectViewportId(
          state
        ),

      view:
        selectViewportView(
          state
        ),

      activeTool:
        selectActiveTool(
          state
        ),

      cameraType,

      camera,

      viewportSize: {
        width:
          state.viewport?.width ??
          null,

        height:
          state.viewport?.height ??
          null,

        devicePixelRatio:
          state.viewport?.devicePixelRatio ??
          null,
      },

      objectCount:
        selectObjectCount(
          state
        ),

      selectionCount:
        selectSelectionCount(
          state
        ),

      actions: {
        setViewportSize:
          typeof state.setViewportSize ===
          'function',

        resetCamera:
          typeof state.resetCamera ===
          'function',

        clearSelection:
          typeof state.clearSelection ===
          'function',
      },
    };

    for (
      const [action, available] of
      Object.entries(
        workspace.actions
      )
    ) {
      if (!available) {
        errors.push(
          `Required workspace action unavailable: ${action}`
        );
      }
    }

    for (
      const capability of
      Object.keys(
        RESTRICTED_CAPABILITIES
      )
    ) {
      if (
        state.capabilities?.[
          capability
        ] === true
      ) {
        errors.push(
          `Restricted capability enabled: ${capability}`
        );
      }
    }
  } catch {
    errors.push(
      'Workspace store diagnostics unavailable.'
    );
  }

  warnings.push(
    'Existing repository source contracts remain unverified.'
  );

  warnings.push(
    'WebGL availability must be verified in the running browser.'
  );

  warnings.push(
    'The coordinate overlay is a static legend, not an interactive orientation gizmo.'
  );

  warnings.push(
    'Camera interaction, scene lighting, grid, axes and preview object rendering remain pending.'
  );

  warnings.push(
    'All five unresolved Phase 3 steps remain deferred.'
  );

  return {
    version:
      WORKSPACE_VIEWPORT_VERSION,

    status:
      errors.length > 0
        ? 'invalid'
        : 'warning',

    configuration:
      config,

    validation,

    workspace,

    renderer: {
      library:
        'Three.js',

      revision:
        THREE.REVISION,

      integration:
        'React Three Fiber',

      requiredGraphicsApi:
        'WebGL 2',

      devicePixelRatio:
        resolveWorkspaceViewportDpr(
          config
        ),
    },

    coordinateSystem: {
      handedness:
        'right',

      upAxis:
        'Y',

      lengthUnit:
        'mm',

      rotationUnit:
        'rad',

      perspectiveFovUnit:
        'deg',
    },

    features: {
      responsiveViewport: true,

      webglCapabilityDetection: true,

      perspectiveCamera: true,

      orthographicCamera: true,

      centralizedCameraState: true,

      viewportResizeSynchronization: true,

      devicePixelRatioOptimization: true,

      themeBackgroundSynchronization: true,

      demandRendering: true,

      reducedMotionSupport: true,

      contextLossHandling: true,

      rendererRetry: true,

      pointerFocusFoundation: true,

      emptyViewportSelectionHandling: true,

      staticCoordinateLegend: true,

      interactiveCameraControls: false,

      sceneLighting: false,

      gridRendering: false,

      axesRendering: false,

      previewObjectRendering: false,

      transformGizmos: false,

      exactCadModelling: false,

      geometryWorkerExecution: false,

      backendIntegration: false,
    },

    capabilities: {
      ...RESTRICTED_CAPABILITIES,
    },

    errors,

    warnings,

    sourceContractsVerified:
      false,

    localBuildVerified:
      false,

    deferredPhase3Steps:
      5,
  };
};

// ============================================================
// 28. DEFAULT EXPORT
// ============================================================

export default WorkspaceViewport;

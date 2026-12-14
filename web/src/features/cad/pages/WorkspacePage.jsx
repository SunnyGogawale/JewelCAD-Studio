
// web/src/features/cad/pages/WorkspacePage.jsx

import {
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
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from '@mui/material';

import { useFrame, useThree } from '@react-three/fiber';

import {
  useWorkspaceStore,
  getWorkspaceDiagnostics,
} from '../store/workspaceStore.js';

import {
  useWorkspaceActions,
} from '../hooks/useWorkspace.js';

import {
  getWorkspaceShortcutDefinitions,
  getWorkspaceShortcutLabel,
} from '../hooks/useWorkspaceShortcuts.js';

import {
  WorkspaceProvider,
  useWorkspaceContext,
  useWorkspaceTokens,
} from '../providers/WorkspaceProvider.jsx';

import WorkspaceErrorBoundary
  from '../components/WorkspaceErrorBoundary.jsx';

import WorkspaceLayout
  from '../components/WorkspaceLayout.jsx';

import WorkspaceHeader
  from '../components/WorkspaceHeader.jsx';

import WorkspaceToolbar
  from '../components/WorkspaceToolbar.jsx';

import WorkspaceViewport
  from '../components/WorkspaceViewport.jsx';

import WorkspaceScene
  from '../components/WorkspaceScene.jsx';

import WorkspaceCamera
  from '../components/WorkspaceCamera.jsx';

import WorkspaceGrid
  from '../components/WorkspaceGrid.jsx';

import WorkspaceAxes
  from '../components/WorkspaceAxes.jsx';

import WorkspaceObjectExplorer
  from '../components/WorkspaceObjectExplorer.jsx';

import WorkspaceProperties
  from '../components/WorkspaceProperties.jsx';

import WorkspaceLayers
  from '../components/WorkspaceLayers.jsx';

import WorkspaceStatusBar
  from '../components/WorkspaceStatusBar.jsx';

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_PAGE_VERSION = '1.0.0';

export const WORKSPACE_PAGE_DEFAULTS = Object.freeze({
  enabled: true,
  initializeOnMount: true,
  cleanupOnUnmount: false,
  keyboardShortcuts: true,
  showRendererStatistics: true,
  rendererStatisticsInterval: 1000,
  showShortcutHelp: true,
  allowWorkspaceReset: true,
  maximumRecoveryAttempts: 3,
});

export const WORKSPACE_PAGE_CAPABILITIES = Object.freeze({
  exactCadModelling: false,
  geometryWorkerExecution: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
});

export const WORKSPACE_PAGE_COORDINATES = Object.freeze({
  handedness: 'right',
  upAxis: 'Y',
  lengthUnit: 'mm',
  angleUnit: 'rad',
});

export const WORKSPACE_PAGE_COMPONENTS = Object.freeze([
  'WorkspaceErrorBoundary',
  'WorkspaceProvider',
  'WorkspaceLayout',
  'WorkspaceHeader',
  'WorkspaceToolbar',
  'WorkspaceViewport',
  'WorkspaceScene',
  'WorkspaceCamera',
  'WorkspaceGrid',
  'WorkspaceAxes',
  'WorkspaceObjectExplorer',
  'WorkspaceProperties',
  'WorkspaceLayers',
  'WorkspaceStatusBar',
]);

const EMPTY_OBJECT = Object.freeze({});

const EMPTY_ARRAY = Object.freeze([]);

const NOOP = () => {};

// ============================================================
// 2. GENERAL UTILITIES
// ============================================================

const isFiniteNumber = (value) =>
  typeof value === 'number' &&
  Number.isFinite(value);

const normalizeCount = (value) =>
  isFiniteNumber(value) && value >= 0
    ? Math.floor(value)
    : null;

const normalizeText = (value, fallback = '') =>
  typeof value === 'string' && value.trim()
    ? value.trim()
    : fallback;

const clamp = (value, minimum, maximum) =>
  Math.min(maximum, Math.max(minimum, value));

const safeInvoke = (callback, ...args) => {
  if (typeof callback !== 'function') {
    return;
  }

  try {
    callback(...args);
  } catch (error) {
    if (import.meta.env?.DEV) {
      console.error(
        '[JewelCAD] Workspace page callback failed:',
        error
      );
    }
  }
};

const createFailure = (message, code) => ({
  ok: false,
  changed: false,
  message,
  code,
});

const createSuccess = (details = EMPTY_OBJECT) => ({
  ok: true,
  ...details,
});

// ============================================================
// 3. PAGE CONFIGURATION
// ============================================================

export const resolveWorkspacePageConfig = (
  options = EMPTY_OBJECT
) => {
  const source =
    options && typeof options === 'object'
      ? options
      : EMPTY_OBJECT;

  const result = {
    ...WORKSPACE_PAGE_DEFAULTS,
  };

  for (
    const key of Object.keys(
      WORKSPACE_PAGE_DEFAULTS
    )
  ) {
    if (
      typeof WORKSPACE_PAGE_DEFAULTS[key] ===
      'boolean'
    ) {
      result[key] =
        typeof source[key] === 'boolean'
          ? source[key]
          : WORKSPACE_PAGE_DEFAULTS[key];
    }
  }

  result.rendererStatisticsInterval =
    isFiniteNumber(
      source.rendererStatisticsInterval
    )
      ? clamp(
          source.rendererStatisticsInterval,
          250,
          10000
        )
      : WORKSPACE_PAGE_DEFAULTS
          .rendererStatisticsInterval;

  result.maximumRecoveryAttempts =
    isFiniteNumber(
      source.maximumRecoveryAttempts
    )
      ? Math.floor(
          clamp(
            source.maximumRecoveryAttempts,
            0,
            10
          )
        )
      : WORKSPACE_PAGE_DEFAULTS
          .maximumRecoveryAttempts;

  return Object.freeze(result);
};

// ============================================================
// 4. CENTRALIZED STORE SELECTORS
// ============================================================

const selectInitialized = (state) =>
  state.initialized === true;

const selectActiveTool = (state) =>
  state.activeTool ?? 'select';

const selectObjectCount = (state) =>
  state.objectIds?.length ?? 0;

const selectSelectionCount = (state) =>
  state.selectedObjectIds?.length ?? 0;

const selectCapabilities = (state) =>
  state.capabilities ?? EMPTY_OBJECT;

const selectViewport = (state) =>
  state.viewport ?? EMPTY_OBJECT;

// ============================================================
// 5. REQUIRED ACTION CONTRACTS
// ============================================================

export const WORKSPACE_PAGE_REQUIRED_ACTIONS =
  Object.freeze([
    'initializeWorkspace',
    'resetWorkspace',
    'cleanupWorkspace',

    'setActiveTool',
    'setViewportSize',
    'setViewportView',
    'setCameraType',
    'updateCamera',
    'resetCamera',

    'addPreviewObject',
    'removePreviewObject',

    'selectObject',
    'clearSelection',

    'updateObjectTransform',
    'setObjectVisibility',
    'setObjectLocked',

    'setGridVisibility',
    'setSnappingEnabled',
    'setConstructionPlaneVisibility',

    'setPanelVisibility',

    'undo',
    'redo',
  ]);

// ============================================================
// 6. INTEGRATION CONTRACT VALIDATION
// ============================================================

export const validateWorkspacePageContracts = (
  state = useWorkspaceStore.getState()
) => {
  const errors = [];
  const warnings = [];

  const missingActions =
    WORKSPACE_PAGE_REQUIRED_ACTIONS.filter(
      (action) =>
        typeof state[action] !== 'function'
    );

  for (const action of missingActions) {
    errors.push(
      `Missing workspace action: ${action}`
    );
  }

  if (
    !state.objectsById ||
    typeof state.objectsById !== 'object'
  ) {
    errors.push(
      'Invalid preview object registry.'
    );
  }

  if (!Array.isArray(state.objectIds)) {
    errors.push(
      'Invalid preview object identifiers.'
    );
  }

  if (
    !Array.isArray(
      state.selectedObjectIds
    )
  ) {
    errors.push(
      'Invalid workspace selection state.'
    );
  }

  if (!state.viewport) {
    errors.push(
      'Workspace viewport state is unavailable.'
    );
  }

  if (!state.panels) {
    errors.push(
      'Workspace panel state is unavailable.'
    );
  }

  for (
    const capability of Object.keys(
      WORKSPACE_PAGE_CAPABILITIES
    )
  ) {
    if (
      state.capabilities?.[capability] === true
    ) {
      errors.push(
        `Restricted capability enabled: ${capability}`
      );
    }
  }

  const coordinates =
    state.coordinateSystem;

  if (coordinates) {
    for (
      const [key, value] of Object.entries(
        WORKSPACE_PAGE_COORDINATES
      )
    ) {
      if (
        coordinates[key] !== undefined &&
        coordinates[key] !== value
      ) {
        errors.push(
          `Unexpected coordinate setting: ${key}`
        );
      }
    }
  } else {
    warnings.push(
      'Coordinate system metadata is unavailable.'
    );
  }

  return {
    valid: errors.length === 0,

    status:
      errors.length > 0
        ? 'invalid'
        : warnings.length > 0
          ? 'warning'
          : 'healthy',

    missingActions,

    errors,

    warnings,
  };
};

// ============================================================
// 7. WEBGL STATUS NORMALIZATION
// ============================================================

const VALID_WEBGL_STATUSES = Object.freeze([
  'unknown',
  'idle',
  'checking',
  'loading',
  'ready',
  'unsupported',
  'context-lost',
  'error',
  'disabled',
]);

export const normalizeWorkspacePageWebGLStatus = (
  input
) => {
  const source =
    typeof input === 'string'
      ? { status: input }
      : input ?? EMPTY_OBJECT;

  const status =
    normalizeText(
      source.status,
      'unknown'
    ).toLowerCase();

  return {
    status:
      VALID_WEBGL_STATUSES.includes(status)
        ? status
        : 'unknown',

    supported:
      typeof source.supported === 'boolean'
        ? source.supported
        : null,

    version:
      normalizeText(
        source.version
      ) || null,
  };
};

// ============================================================
// 8. ACTUAL RENDERER STATISTICS
//
// This bridge runs inside React Three Fiber Canvas.
//
// It reads Three.js renderer.info.
// It does not simulate FPS or GPU memory usage.
//
// Demand rendering does not provide a meaningful continuous
// FPS measurement while the viewport is idle.
// ============================================================

export const readWorkspaceRendererStatistics = (
  renderer,
  frameLoop = null
) => {
  if (!renderer?.info) {
    return null;
  }

  const render =
    renderer.info.render ?? EMPTY_OBJECT;

  const memory =
    renderer.info.memory ?? EMPTY_OBJECT;

  return {
    timestamp: Date.now(),

    frameLoop,

    fps: null,

    frameTimeMs: null,

    drawCalls:
      normalizeCount(render.calls),

    triangles:
      normalizeCount(render.triangles),

    lines:
      normalizeCount(render.lines),

    points:
      normalizeCount(render.points),

    geometries:
      normalizeCount(memory.geometries),

    textures:
      normalizeCount(memory.textures),

    frame:
      normalizeCount(render.frame),
  };
};

// ============================================================
// 9. RENDERER STATISTICS BRIDGE
// ============================================================

export const WorkspaceRendererStatisticsBridge =
  memo(
    function WorkspaceRendererStatisticsBridge({
      enabled = true,

      interval = 1000,

      onStatistics,
    }) {
      const renderer =
        useThree((state) => state.gl);

      const frameLoop =
        useThree((state) => state.frameloop);

      const lastSampleRef =
        useRef(0);

      const callbackRef =
        useRef(onStatistics);

      useEffect(() => {
        callbackRef.current =
          onStatistics;
      }, [onStatistics]);

      useEffect(() => {
        lastSampleRef.current = 0;

        if (!enabled) {
          return undefined;
        }

        return () => {
          safeInvoke(
            callbackRef.current,
            null
          );
        };
      }, [
        enabled,
        renderer,
      ]);

      useFrame(() => {
        if (!enabled) {
          return;
        }

        const now =
          performance.now();

        if (
          lastSampleRef.current !== 0 &&
          now - lastSampleRef.current < interval
        ) {
          return;
        }

        lastSampleRef.current =
          now;

        const statistics =
          readWorkspaceRendererStatistics(
            renderer,
            frameLoop
          );

        safeInvoke(
          callbackRef.current,
          statistics
        );
      });

      return null;
    }
  );

// ============================================================
// 10. SHORTCUT HELP UTILITIES
// ============================================================

const resolveShortcutDefinitions = () => {
  try {
    const definitions =
      getWorkspaceShortcutDefinitions();

    return Array.isArray(definitions)
      ? definitions
      : EMPTY_ARRAY;
  } catch {
    return EMPTY_ARRAY;
  }
};

const resolveShortcutLabel = (
  shortcut
) => {
  if (!shortcut) {
    return '—';
  }

  try {
    const label =
      getWorkspaceShortcutLabel(
        shortcut.id
      );

    if (
      typeof label === 'string' &&
      label.trim()
    ) {
      return label;
    }
  } catch {
    // The actual shortcut contract must be verified locally.
  }

  return normalizeText(
    shortcut.shortcutLabel,
    '—'
  );
};

const groupShortcutDefinitions = (
  definitions
) => {
  const groups = new Map();

  for (
    const shortcut of definitions
  ) {
    if (
      !shortcut ||
      typeof shortcut !== 'object'
    ) {
      continue;
    }

    const category =
      normalizeText(
        shortcut.category,
        'General'
      );

    if (!groups.has(category)) {
      groups.set(category, []);
    }

    groups.get(category).push(shortcut);
  }

  return [...groups.entries()];
};

// ============================================================
// 11. KEYBOARD SHORTCUT HELP DIALOG
// ============================================================

const WorkspaceShortcutHelpDialog =
  memo(
    function WorkspaceShortcutHelpDialog({
      open,
      onClose,
    }) {
      const definitions =
        useMemo(
          resolveShortcutDefinitions,
          []
        );

      const groups =
        useMemo(
          () =>
            groupShortcutDefinitions(
              definitions
            ),
          [definitions]
        );

      return (
        <Dialog
          open={open}
          onClose={onClose}
          fullWidth
          maxWidth="sm"
          aria-labelledby="workspace-shortcut-title"
        >
          <DialogTitle
            id="workspace-shortcut-title"
          >
            Keyboard Shortcuts
          </DialogTitle>

          <DialogContent dividers>
            {groups.length === 0 ? (
              <Alert severity="info">
                Shortcut definitions are unavailable.
              </Alert>
            ) : (
              <Stack spacing={2.5}>
                {groups.map(
                  ([category, shortcuts]) => (
                    <Stack
                      key={category}
                      spacing={1}
                    >
                      <Typography
                        variant="subtitle2"
                        color="primary.main"
                        sx={{
                          textTransform:
                            'capitalize',
                        }}
                      >
                        {category}
                      </Typography>

                      {shortcuts.map(
                        (shortcut, index) => (
                          <Stack
                            key={
                              shortcut.id ??
                              `${category}-${index}`
                            }
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                            spacing={2}
                          >
                            <Typography
                              variant="body2"
                            >
                              {shortcut.label ??
                                shortcut.name ??
                                shortcut.description ??
                                shortcut.id}
                            </Typography>

                            <Chip
                              size="small"
                              variant="outlined"
                              label={
                                resolveShortcutLabel(
                                  shortcut
                                )
                              }
                              sx={{
                                fontFamily:
                                  'monospace',
                              }}
                            />
                          </Stack>
                        )
                      )}

                      <Divider />
                    </Stack>
                  )
                )}
              </Stack>
            )}

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: 'block',
                mt: 2,
              }}
            >
              Workspace shortcuts are available
              when the workspace has focus.
            </Typography>
          </DialogContent>

          <DialogActions>
            <Button onClick={onClose}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      );
    }
  );

// ============================================================
// 12. INTEGRATION FAILURE PRESENTATION
// ============================================================

const WorkspaceIntegrationFailure =
  memo(
    function WorkspaceIntegrationFailure({
      diagnostics,
      onRetry,
    }) {
      return (
        <Box
          role="alert"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',

            width: '100%',
            minHeight: 320,

            p: 3,

            bgcolor:
              'background.default',
          }}
        >
          <Stack
            spacing={2}
            sx={{
              width: '100%',
              maxWidth: 560,
            }}
          >
            <Alert severity="error">
              Workspace integration could not
              be initialized safely.
            </Alert>

            <Typography
              variant="body2"
              color="text.secondary"
            >
              Verify the previously delivered
              workspace files and centralized
              store contracts.
            </Typography>

            {import.meta.env?.DEV && (
              <Stack spacing={0.75}>
                {diagnostics.errors.map(
                  (error, index) => (
                    <Typography
                      key={`${index}-${error}`}
                      variant="caption"
                      color="error.main"
                    >
                      {error}
                    </Typography>
                  )
                )}
              </Stack>
            )}

            <Button
              variant="outlined"
              onClick={onRetry}
            >
              Recheck integration
            </Button>
          </Stack>
        </Box>
      );
    }
  );

// ============================================================
// 13. SCENE COMPOSITION
//
// Every R3F component is mounted inside WorkspaceViewport.
//
// WorkspaceViewport owns camera creation.
// WorkspaceCamera owns interactive camera controls.
//
// WorkspaceScene owns preview object rendering.
// Grid and axes are independent reference geometry.
// ============================================================

export const WorkspacePageScene =
  memo(
    function WorkspacePageScene({
      cameraRef,

      enabled = true,

      showRendererStatistics = true,

      rendererStatisticsInterval = 1000,

      sceneOptions = EMPTY_OBJECT,

      cameraOptions = EMPTY_OBJECT,

      gridOptions = EMPTY_OBJECT,

      axesOptions = EMPTY_OBJECT,

      onRendererStatistics,

      onCameraReady,

      onCameraError,

      onSceneReady,

      onObjectSelect,

      onObjectHover,
    }) {
      return (
        <>
          <WorkspaceScene
            enabled={enabled}
            options={sceneOptions}
            onReady={onSceneReady}
            onObjectSelect={onObjectSelect}
            onObjectHover={onObjectHover}
          />

          <WorkspaceGrid
            enabled={enabled}
            options={gridOptions}
          />

          <WorkspaceAxes
            enabled={enabled}
            options={axesOptions}
          />

          <WorkspaceCamera
            ref={cameraRef}
            enabled={enabled}
            options={cameraOptions}
            onReady={onCameraReady}
            onError={onCameraError}
          />

          <WorkspaceRendererStatisticsBridge
            enabled={
              enabled &&
              showRendererStatistics
            }
            interval={
              rendererStatisticsInterval
            }
            onStatistics={
              onRendererStatistics
            }
          />
        </>
      );
    }
  );

// ============================================================
// 14. CAMERA COMMAND EXECUTION
// ============================================================

export const executeWorkspacePageCameraCommand = (
  controller,
  command,
  ...args
) => {
  const allowedCommands = [
    'resetCamera',
    'setView',
    'setProjection',
    'setTarget',
    'fitToScene',
    'fitToObject',
    'fitToSelection',
  ];

  if (
    !allowedCommands.includes(command)
  ) {
    return createFailure(
      'Unsupported camera command.',
      'UNSUPPORTED_CAMERA_COMMAND'
    );
  }

  if (
    !controller ||
    typeof controller[command] !== 'function'
  ) {
    return createFailure(
      'Camera controller is unavailable.',
      'CAMERA_UNAVAILABLE'
    );
  }

  try {
    const result =
      controller[command](...args);

    if (
      result &&
      typeof result === 'object' &&
      typeof result.ok === 'boolean'
    ) {
      return result;
    }

    if (result === false) {
      return createFailure(
        'Camera command was rejected.',
        'CAMERA_COMMAND_REJECTED'
      );
    }

    return createSuccess({
      command,
      result,
      verified: false,
    });
  } catch (error) {
    return createFailure(
      import.meta.env?.DEV
        ? error?.message ??
          'Camera command failed.'
        : 'Camera command failed.',

      'CAMERA_COMMAND_FAILED'
    );
  }
};

// ============================================================
// 15. CAMERA COMMAND BAR
// ============================================================

const WorkspacePageCommandBar =
  memo(
    function WorkspacePageCommandBar({
      enabled,

      selectionCount,

      objectCount,

      onCommand,
    }) {
      return (
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.75}
          sx={{
            width: '100%',
            minWidth: 0,
            px: 1,
            py: 0.5,

            overflowX: 'auto',

            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Button
            size="small"
            disabled={
              !enabled ||
              objectCount === 0
            }
            onClick={() =>
              onCommand('fitToScene')
            }
            sx={{
              flexShrink: 0,
              whiteSpace: 'nowrap',
              textTransform: 'none',
            }}
          >
            Fit All
          </Button>

          <Button
            size="small"
            disabled={
              !enabled ||
              selectionCount === 0
            }
            onClick={() =>
              onCommand('fitToSelection')
            }
            sx={{
              flexShrink: 0,
              whiteSpace: 'nowrap',
              textTransform: 'none',
            }}
          >
            Fit Selection
          </Button>

          <Button
            size="small"
            disabled={!enabled}
            onClick={() =>
              onCommand('resetCamera')
            }
            sx={{
              flexShrink: 0,
              whiteSpace: 'nowrap',
              textTransform: 'none',
            }}
          >
            Reset View
          </Button>

          <Divider
            orientation="vertical"
            flexItem
          />

          {[
            'perspective',
            'top',
            'bottom',
            'front',
            'back',
            'left',
            'right',
          ].map((view) => (
            <Button
              key={view}
              size="small"
              disabled={!enabled}
              onClick={() =>
                onCommand(
                  'setView',
                  view
                )
              }
              sx={{
                flexShrink: 0,
                whiteSpace: 'nowrap',
                textTransform: 'capitalize',
              }}
            >
              {view}
            </Button>
          ))}

          <Box sx={{ flex: 1 }} />

          <Chip
            size="small"
            variant="outlined"
            label="Preview Mode"
            sx={{
              flexShrink: 0,
            }}
          />
        </Stack>
      );
    }
  );

// ============================================================
// 16. PAGE DIAGNOSTICS
// ============================================================

export const getWorkspacePageDiagnostics = ({
  options = EMPTY_OBJECT,

  webglStatus = 'unknown',

  rendererStatistics = null,

  cameraReady = false,

  sceneReady = false,
} = EMPTY_OBJECT) => {
  const state =
    useWorkspaceStore.getState();

  const contracts =
    validateWorkspacePageContracts(state);

  const config =
    resolveWorkspacePageConfig(options);

  let storeDiagnostics = null;

  try {
    storeDiagnostics =
      getWorkspaceDiagnostics();
  } catch {
    // Keep diagnostics available if store diagnostics fail.
  }

  const webgl =
    normalizeWorkspacePageWebGLStatus(
      webglStatus
    );

  const warnings = [
    ...contracts.warnings,
  ];

  if (webgl.status !== 'ready') {
    warnings.push(
      'WebGL readiness is unconfirmed.'
    );
  }

  if (!cameraReady) {
    warnings.push(
      'Camera controller is not ready.'
    );
  }

  if (!sceneReady) {
    warnings.push(
      'Scene readiness is unconfirmed.'
    );
  }

  if (
    config.showRendererStatistics &&
    !rendererStatistics
  ) {
    warnings.push(
      'Renderer statistics are unavailable.'
    );
  }

  warnings.push(
    'Application routing integration requires verification.'
  );

  warnings.push(
    'Source contracts and browser runtime require local verification.'
  );

  return {
    version:
      WORKSPACE_PAGE_VERSION,

    status:
      contracts.valid
        ? 'warning'
        : 'invalid',

    configuration:
      config,

    contracts,

    initialized:
      state.initialized === true,

    activeTool:
      state.activeTool ?? null,

    objectCount:
      state.objectIds?.length ?? 0,

    selectionCount:
      state.selectedObjectIds?.length ?? 0,

    components:
      [...WORKSPACE_PAGE_COMPONENTS],

    webgl,

    cameraReady,

    sceneReady,

    rendererStatistics,

    coordinateSystem:
      state.coordinateSystem ??
      WORKSPACE_PAGE_COORDINATES,

    store:
      storeDiagnostics,

    capabilities: {
      ...WORKSPACE_PAGE_CAPABILITIES,
    },

    integration: {
      centralizedStore: true,
      centralizedTheme: true,
      providerLifecycle: true,
      errorBoundary: true,
      responsiveLayout: true,
      viewportComposition: true,
      previewScene: true,
      cameraControls: true,
      gridAndAxes: true,
      objectExplorer: true,
      propertiesPanel: true,
      layersPanel: true,
      statusBar: true,
      shortcutHelp: true,
      rendererStatisticsBridge: true,

      duplicateStoreCreation: false,
      independentThemeProvider: false,
      independentCameraCreation: false,
      automaticPreviewObjectCreation: false,
      automaticProjectPersistence: false,
    },

    errors:
      contracts.errors,

    warnings,

    deferredPhase3Steps: 5,

    sourceContractsVerified: false,

    localBuildVerified: false,

    runtimeVerified: false,
  };
};

// ============================================================
// 17. WORKSPACE PAGE CONTENT
//
// Must be rendered inside WorkspaceProvider.
// ============================================================

export const WorkspacePageContent =
  memo(
    function WorkspacePageContent({
      config,

      projectName = 'Untitled Design',

      logo,

      disabled = false,

      layoutOptions = EMPTY_OBJECT,

      headerOptions = EMPTY_OBJECT,

      toolbarOptions = EMPTY_OBJECT,

      viewportOptions = EMPTY_OBJECT,

      sceneOptions = EMPTY_OBJECT,

      cameraOptions = EMPTY_OBJECT,

      gridOptions = EMPTY_OBJECT,

      axesOptions = EMPTY_OBJECT,

      explorerOptions = EMPTY_OBJECT,

      propertiesOptions = EMPTY_OBJECT,

      layersOptions = EMPTY_OBJECT,

      statusBarOptions = EMPTY_OBJECT,

      onThemeToggle,

      onReady,

      onError,

      onDiagnostics,

      onObjectSelect,

      onObjectHover,
    }) {
      const workspace =
        useWorkspaceContext();

      const tokens =
        useWorkspaceTokens();

      const actions =
        useWorkspaceActions();

      const initialized =
        useWorkspaceStore(
          selectInitialized
        );

      const activeTool =
        useWorkspaceStore(
          selectActiveTool
        );

      const objectCount =
        useWorkspaceStore(
          selectObjectCount
        );

      const selectionCount =
        useWorkspaceStore(
          selectSelectionCount
        );

      const capabilities =
        useWorkspaceStore(
          selectCapabilities
        );

      const viewport =
        useWorkspaceStore(
          selectViewport
        );

      // ------------------------------------------------------
      // LOCAL UI AND RENDERER STATE
      //
      // No duplicate workspace domain state.
      // No Three.js objects in Zustand.
      // ------------------------------------------------------

      const cameraRef =
        useRef(null);

      const mountedRef =
        useRef(false);

      const readyReportedRef =
        useRef(false);

      const [
        shortcutHelpOpen,
        setShortcutHelpOpen,
      ] = useState(false);

      const [
        webgl,
        setWebgl,
      ] = useState({
        status: 'unknown',
        supported: null,
        version: null,
      });

      const [
        rendererStatistics,
        setRendererStatistics,
      ] = useState(null);

      const [
        cameraReady,
        setCameraReady,
      ] = useState(false);

      const [
        sceneReady,
        setSceneReady,
      ] = useState(false);

      const [
        viewportError,
        setViewportError,
      ] = useState(null);

      const [
        actionError,
        setActionError,
      ] = useState(null);

      const [
        contractRevision,
        setContractRevision,
      ] = useState(0);

      // ------------------------------------------------------
      // MOUNT LIFECYCLE
      //
      // WorkspaceProvider owns initialization and cleanup.
      // ------------------------------------------------------

      useEffect(() => {
        mountedRef.current = true;

        return () => {
          mountedRef.current = false;
          readyReportedRef.current = false;
        };
      }, []);

      // ------------------------------------------------------
      // CONTRACT VALIDATION
      // ------------------------------------------------------

      const contracts =
        useMemo(
          () =>
            validateWorkspacePageContracts(),
          [
            initialized,
            capabilities,
            contractRevision,
          ]
        );

      const enabled =
        config.enabled &&
        workspace.enabled === true &&
        !disabled &&
        contracts.valid;

      const workspaceReady =
        enabled &&
        initialized &&
        workspace.ready === true;

      const graphicsReady =
        workspaceReady &&
        webgl.status === 'ready' &&
        cameraReady &&
        sceneReady &&
        !viewportError;

      // ------------------------------------------------------
      // ERROR REPORTING
      // ------------------------------------------------------

      const reportActionError =
        useCallback(
          (input) => {
            if (!mountedRef.current) {
              return;
            }

            const message =
              typeof input === 'string'
                ? input
                : input?.message ??
                  input?.result?.message ??
                  'Workspace operation failed.';

            setActionError(message);

            safeInvoke(
              onError,
              {
                source: 'workspace-action',
                message,
              }
            );
          },
          [onError]
        );

      const handleAction =
        useCallback(() => {
          if (mountedRef.current) {
            setActionError(null);
          }
        }, []);

      // ------------------------------------------------------
      // VIEWPORT STATUS
      // ------------------------------------------------------

      const handleViewportStatus =
        useCallback((input) => {
          if (!mountedRef.current) {
            return;
          }

          const next =
            normalizeWorkspacePageWebGLStatus(
              input
            );

          setWebgl((previous) => {
            if (
              previous.status === next.status &&
              previous.supported === next.supported &&
              previous.version === next.version
            ) {
              return previous;
            }

            return next;
          });

          if (next.status !== 'ready') {
            setRendererStatistics(null);
          }

          if (next.status === 'ready') {
            setViewportError(null);
          }
        }, []);

      const handleViewportReady =
        useCallback(() => {
          if (!mountedRef.current) {
            return;
          }

          setViewportError(null);

          setWebgl({
            status: 'ready',
            supported: true,
            version: null,
          });
        }, []);

      const handleViewportError =
        useCallback(
          (error) => {
            if (!mountedRef.current) {
              return;
            }

            setViewportError(
              error ??
              new Error(
                'Viewport initialization failed.'
              )
            );

            setCameraReady(false);
            setSceneReady(false);
            setRendererStatistics(null);

            setWebgl({
              status: 'error',
              supported: null,
              version: null,
            });

            safeInvoke(
              onError,
              {
                source: 'viewport',
                message:
                  error?.message ??
                  'Viewport initialization failed.',
              }
            );
          },
          [onError]
        );

      const handleContextLost =
        useCallback(() => {
          if (!mountedRef.current) {
            return;
          }

          setWebgl({
            status: 'context-lost',
            supported: true,
            version: null,
          });

          setRendererStatistics(null);
        }, []);

      const handleContextRestored =
        useCallback(() => {
          if (!mountedRef.current) {
            return;
          }

          // Wait for the viewport to confirm readiness.

          setWebgl({
            status: 'loading',
            supported: true,
            version: null,
          });

          setViewportError(null);
        }, []);

      // ------------------------------------------------------
      // CAMERA LIFECYCLE
      // ------------------------------------------------------

      const handleCameraReady =
        useCallback(() => {
          if (mountedRef.current) {
            setCameraReady(true);
          }
        }, []);

      const handleCameraError =
        useCallback(
          (error) => {
            if (!mountedRef.current) {
              return;
            }

            setCameraReady(false);

            reportActionError(
              error?.message ??
              'Camera controller failed.'
            );
          },
          [reportActionError]
        );

      // ------------------------------------------------------
      // SCENE LIFECYCLE
      // ------------------------------------------------------

      const handleSceneReady =
        useCallback(() => {
          if (mountedRef.current) {
            setSceneReady(true);
          }
        }, []);

      // ------------------------------------------------------
      // ACTUAL RENDERER STATISTICS
      // ------------------------------------------------------

      const handleRendererStatistics =
        useCallback((statistics) => {
          if (!mountedRef.current) {
            return;
          }

          setRendererStatistics(
            statistics
          );
        }, []);

      // ------------------------------------------------------
      // CAMERA COMMANDS
      // ------------------------------------------------------

      const handleCameraCommand =
        useCallback(
          (command, ...args) => {
            if (!graphicsReady) {
              return;
            }

            const result =
              executeWorkspacePageCameraCommand(
                cameraRef.current,
                command,
                ...args
              );

            if (result.ok === false) {
              reportActionError(result);
            } else {
              setActionError(null);
            }
          },
          [
            graphicsReady,
            reportActionError,
          ]
        );

      // ------------------------------------------------------
      // PANEL VISIBILITY
      // ------------------------------------------------------

      const handleRequestPanel =
        useCallback(
          (panelId) => {
            if (!workspaceReady) {
              return;
            }

            const supportedPanels = [
              'toolbar',
              'objectExplorer',
              'properties',
              'layers',
              'statusBar',
            ];

            if (
              !supportedPanels.includes(panelId)
            ) {
              reportActionError(
                'Unsupported workspace panel.'
              );

              return;
            }

            if (
              typeof actions.setPanelVisibility !==
              'function'
            ) {
              reportActionError(
                'Panel visibility action is unavailable.'
              );

              return;
            }

            try {
              const result =
                actions.setPanelVisibility(
                  panelId,
                  true
                );

              if (result?.ok === false) {
                reportActionError(result);
              }
            } catch (error) {
              reportActionError(error);
            }
          },
          [
            workspaceReady,
            actions,
            reportActionError,
          ]
        );

      // ------------------------------------------------------
      // SHORTCUT HELP
      // ------------------------------------------------------

      const handleOpenShortcutHelp =
        useCallback(() => {
          if (config.showShortcutHelp) {
            setShortcutHelpOpen(true);
          }
        }, [config.showShortcutHelp]);

      const handleCloseShortcutHelp =
        useCallback(() => {
          setShortcutHelpOpen(false);
        }, []);

      // ------------------------------------------------------
      // INTEGRATION DIAGNOSTICS
      // ------------------------------------------------------

      const buildDiagnostics =
        useCallback(
          () =>
            getWorkspacePageDiagnostics({
              options: config,
              webglStatus: webgl,
              rendererStatistics,
              cameraReady,
              sceneReady,
            }),
          [
            config,
            webgl,
            rendererStatistics,
            cameraReady,
            sceneReady,
          ]
        );

      useEffect(() => {
        if (!graphicsReady) {
          readyReportedRef.current = false;
          return;
        }

        if (readyReportedRef.current) {
          return;
        }

        readyReportedRef.current = true;

        const diagnostics =
          buildDiagnostics();

        safeInvoke(
          onReady,
          diagnostics
        );

        safeInvoke(
          onDiagnostics,
          diagnostics
        );
      }, [
        graphicsReady,
        buildDiagnostics,
        onReady,
        onDiagnostics,
      ]);

      // ------------------------------------------------------
      // VIEWPORT CONFIGURATION
      // ------------------------------------------------------

      const resolvedViewportOptions =
        useMemo(
          () => ({
            ...viewportOptions,

            // Preserve demand rendering.

            frameloop: 'demand',
          }),
          [viewportOptions]
        );

      // ------------------------------------------------------
      // HEADER
      // ------------------------------------------------------

      const header =
        useMemo(
          () => (
            <WorkspaceHeader
              projectName={projectName}
              logo={logo}
              options={headerOptions}
              disabled={!workspaceReady}
              loading={!initialized}
              onThemeToggle={onThemeToggle}
              onAction={handleAction}
              onActionError={reportActionError}
              onRequestPanel={handleRequestPanel}
              onOpenShortcutHelp={
                config.showShortcutHelp
                  ? handleOpenShortcutHelp
                  : undefined
              }
            />
          ),
          [
            projectName,
            logo,
            headerOptions,
            workspaceReady,
            initialized,
            onThemeToggle,
            handleAction,
            reportActionError,
            handleRequestPanel,
            config.showShortcutHelp,
            handleOpenShortcutHelp,
          ]
        );

      // ------------------------------------------------------
      // COMMAND BAR
      // ------------------------------------------------------

      const commandBar =
        useMemo(
          () => (
            <WorkspacePageCommandBar
              enabled={graphicsReady}
              selectionCount={selectionCount}
              objectCount={objectCount}
              onCommand={handleCameraCommand}
            />
          ),
          [
            graphicsReady,
            selectionCount,
            objectCount,
            handleCameraCommand,
          ]
        );

      // ------------------------------------------------------
      // TOOLBAR
      // ------------------------------------------------------

      const toolbar =
        useMemo(
          () => (
            <WorkspaceToolbar
              options={toolbarOptions}
              disabled={!workspaceReady}
              onAction={handleAction}
              onActionError={reportActionError}
            />
          ),
          [
            toolbarOptions,
            workspaceReady,
            handleAction,
            reportActionError,
          ]
        );

      // ------------------------------------------------------
      // THREE.JS SCENE
      // ------------------------------------------------------

      const scene =
        useMemo(
          () => (
            <WorkspacePageScene
              cameraRef={cameraRef}
              enabled={workspaceReady}
              showRendererStatistics={
                config.showRendererStatistics
              }
              rendererStatisticsInterval={
                config.rendererStatisticsInterval
              }
              sceneOptions={sceneOptions}
              cameraOptions={cameraOptions}
              gridOptions={gridOptions}
              axesOptions={axesOptions}
              onRendererStatistics={
                handleRendererStatistics
              }
              onCameraReady={handleCameraReady}
              onCameraError={handleCameraError}
              onSceneReady={handleSceneReady}
              onObjectSelect={onObjectSelect}
              onObjectHover={onObjectHover}
            />
          ),
          [
            workspaceReady,
            config.showRendererStatistics,
            config.rendererStatisticsInterval,
            sceneOptions,
            cameraOptions,
            gridOptions,
            axesOptions,
            handleRendererStatistics,
            handleCameraReady,
            handleCameraError,
            handleSceneReady,
            onObjectSelect,
            onObjectHover,
          ]
        );

      // ------------------------------------------------------
      // VIEWPORT
      // ------------------------------------------------------

      const viewportContent =
        useMemo(
          () => (
            <WorkspaceViewport
              options={resolvedViewportOptions}
              disabled={!enabled}
              onReady={handleViewportReady}
              onError={handleViewportError}
              onStatusChange={handleViewportStatus}
              onContextLost={handleContextLost}
              onContextRestored={
                handleContextRestored
              }
            >
              {scene}
            </WorkspaceViewport>
          ),
          [
            resolvedViewportOptions,
            enabled,
            handleViewportReady,
            handleViewportError,
            handleViewportStatus,
            handleContextLost,
            handleContextRestored,
            scene,
          ]
        );

      // ------------------------------------------------------
      // OBJECT EXPLORER
      // ------------------------------------------------------

      const objectExplorer =
        useMemo(
          () => (
            <WorkspaceObjectExplorer
              options={explorerOptions}
              disabled={!workspaceReady}
              onAction={handleAction}
              onActionError={reportActionError}
            />
          ),
          [
            explorerOptions,
            workspaceReady,
            handleAction,
            reportActionError,
          ]
        );

      // ------------------------------------------------------
      // PROPERTIES PANEL
      // ------------------------------------------------------

      const properties =
        useMemo(
          () => (
            <WorkspaceProperties
              options={propertiesOptions}
              disabled={!workspaceReady}
              onAction={handleAction}
              onActionError={reportActionError}
            />
          ),
          [
            propertiesOptions,
            workspaceReady,
            handleAction,
            reportActionError,
          ]
        );

      // ------------------------------------------------------
      // LAYERS PANEL
      // ------------------------------------------------------

      const layers =
        useMemo(
          () => (
            <WorkspaceLayers
              options={layersOptions}
              disabled={!workspaceReady}
              onAction={handleAction}
              onActionError={reportActionError}
            />
          ),
          [
            layersOptions,
            workspaceReady,
            handleAction,
            reportActionError,
          ]
        );

      // ------------------------------------------------------
      // STATUS BAR
      // ------------------------------------------------------

      const statusBar =
        useMemo(
          () => (
            <WorkspaceStatusBar
              options={{
                ...statusBarOptions,

                showRendererStatistics:
                  config.showRendererStatistics,
              }}
              disabled={!enabled}
              loading={!initialized}
              error={viewportError}
              webglStatus={webgl}
              rendererStatistics={
                rendererStatistics
              }
              onAction={handleAction}
              onActionError={reportActionError}
              onOpenShortcutHelp={
                config.showShortcutHelp
                  ? handleOpenShortcutHelp
                  : undefined
              }
            />
          ),
          [
            statusBarOptions,
            config.showRendererStatistics,
            config.showShortcutHelp,
            enabled,
            initialized,
            viewportError,
            webgl,
            rendererStatistics,
            handleAction,
            reportActionError,
            handleOpenShortcutHelp,
          ]
        );

      // ------------------------------------------------------
      // CENTRALIZED LAYOUT SLOTS
      // ------------------------------------------------------

      const slots =
        useMemo(
          () => ({
            header,
            commandBar,
            toolbar,

            viewport:
              viewportContent,

            objectExplorer,
            properties,
            layers,
            statusBar,
          }),
          [
            header,
            commandBar,
            toolbar,
            viewportContent,
            objectExplorer,
            properties,
            layers,
            statusBar,
          ]
        );

      // ------------------------------------------------------
      // CONTRACT FAILURE GUARD
      // ------------------------------------------------------

      if (!contracts.valid) {
        return (
          <WorkspaceIntegrationFailure
            diagnostics={contracts}
            onRetry={() =>
              setContractRevision(
                (previous) => previous + 1
              )
            }
          />
        );
      }

      // ------------------------------------------------------
      // PAGE RENDER
      // ------------------------------------------------------

      return (
        <Box
          data-workspace-page="true"
          data-workspace-ready={graphicsReady}
          data-active-tool={activeTool}
          data-camera-type={
            viewport.cameraType ?? 'unknown'
          }
          data-theme-mode={
            tokens.mode ?? 'unknown'
          }
          sx={{
            display: 'flex',
            flexDirection: 'column',

            width: '100%',
            height: '100%',

            minWidth: 0,
            minHeight: 0,

            overflow: 'hidden',

            bgcolor:
              'background.default',

            color:
              'text.primary',
          }}
        >
          {actionError && (
            <Alert
              severity="warning"
              onClose={() =>
                setActionError(null)
              }
              sx={{
                flexShrink: 0,
                borderRadius: 0,
              }}
            >
              {actionError}
            </Alert>
          )}

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              minHeight: 0,
              overflow: 'hidden',
            }}
          >
            <WorkspaceLayout
              options={layoutOptions}
              slots={slots}
              loading={!initialized}
              disabled={!enabled}
            />
          </Box>

          {config.showShortcutHelp && (
            <WorkspaceShortcutHelpDialog
              open={shortcutHelpOpen}
              onClose={handleCloseShortcutHelp}
            />
          )}
        </Box>
      );
    }
  );

// ============================================================
// 18. MAIN WORKSPACE PAGE
//
// Required component hierarchy:
//
// WorkspaceErrorBoundary
//   WorkspaceProvider
//     WorkspacePageContent
//       WorkspaceLayout
//         WorkspaceViewport
//           Canvas
//             WorkspacePageScene
//
// No additional Zustand store.
// No additional Material UI ThemeProvider.
// ============================================================

export const WorkspacePage =
  memo(
    function WorkspacePage({
      options = EMPTY_OBJECT,

      projectName = 'Untitled Design',

      logo,

      disabled = false,

      providerOptions = EMPTY_OBJECT,

      layoutOptions = EMPTY_OBJECT,

      headerOptions = EMPTY_OBJECT,

      toolbarOptions = EMPTY_OBJECT,

      viewportOptions = EMPTY_OBJECT,

      sceneOptions = EMPTY_OBJECT,

      cameraOptions = EMPTY_OBJECT,

      gridOptions = EMPTY_OBJECT,

      axesOptions = EMPTY_OBJECT,

      explorerOptions = EMPTY_OBJECT,

      propertiesOptions = EMPTY_OBJECT,

      layersOptions = EMPTY_OBJECT,

      statusBarOptions = EMPTY_OBJECT,

      className,

      sx,

      onThemeToggle,

      onReady,

      onError,

      onDiagnostics,

      onObjectSelect,

      onObjectHover,

      onRecovered = NOOP,
    }) {
      const config =
        useMemo(
          () =>
            resolveWorkspacePageConfig(
              options
            ),
          [options]
        );

      const resolvedProviderOptions =
        useMemo(
          () => ({
            ...providerOptions,

            enabled:
              config.enabled &&
              !disabled,

            initializeOnMount:
              config.initializeOnMount,

            keyboardShortcuts:
              config.keyboardShortcuts,

            // Never reset workspace state during
            // ordinary component recovery.

            cleanupOnUnmount:
              config.cleanupOnUnmount,
          }),
          [
            providerOptions,
            config.enabled,
            config.initializeOnMount,
            config.keyboardShortcuts,
            config.cleanupOnUnmount,
            disabled,
          ]
        );

      const handleBoundaryError =
        useCallback(
          (error) => {
            safeInvoke(
              onError,
              {
                source: 'error-boundary',

                message:
                  error?.message ??
                  'Workspace rendering failed.',
              }
            );
          },
          [onError]
        );

      const handleProviderError =
        useCallback(
          (error) => {
            safeInvoke(
              onError,
              {
                source: 'workspace-provider',

                message:
                  error?.message ??
                  'Workspace initialization failed.',
              }
            );
          },
          [onError]
        );

      return (
        <Box
          className={className}
          sx={[
            {
              display: 'flex',

              width: '100%',

              height: '100%',

              minWidth: 0,

              minHeight: 0,

              overflow: 'hidden',
            },

            ...(Array.isArray(sx)
              ? sx
              : sx
                ? [sx]
                : []),
          ]}
        >
          <WorkspaceErrorBoundary
            allowReset={
              config.allowWorkspaceReset
            }
            maxRetries={
              config.maximumRecoveryAttempts
            }
            onError={handleBoundaryError}
            onRecovered={onRecovered}
          >
            <WorkspaceProvider
              options={resolvedProviderOptions}
              onError={handleProviderError}
              ariaLabel="JewelCAD Studio Workspace"
              sx={{
                width: '100%',
                height: '100%',
                minWidth: 0,
                minHeight: 0,
              }}
            >
              <WorkspacePageContent
                config={config}
                projectName={projectName}
                logo={logo}
                disabled={disabled}
                layoutOptions={layoutOptions}
                headerOptions={headerOptions}
                toolbarOptions={toolbarOptions}
                viewportOptions={viewportOptions}
                sceneOptions={sceneOptions}
                cameraOptions={cameraOptions}
                gridOptions={gridOptions}
                axesOptions={axesOptions}
                explorerOptions={explorerOptions}
                propertiesOptions={propertiesOptions}
                layersOptions={layersOptions}
                statusBarOptions={statusBarOptions}
                onThemeToggle={onThemeToggle}
                onReady={onReady}
                onError={onError}
                onDiagnostics={onDiagnostics}
                onObjectSelect={onObjectSelect}
                onObjectHover={onObjectHover}
              />
            </WorkspaceProvider>
          </WorkspaceErrorBoundary>
        </Box>
      );
    }
  );

WorkspacePage.displayName =
  'WorkspacePage';

// ============================================================
// 19. CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspacePageConfig = (
  config
) => {
  const errors = [];
  const warnings = [];

  if (
    !config ||
    typeof config !== 'object'
  ) {
    return {
      valid: false,
      status: 'invalid',
      errors: [
        'Invalid workspace page configuration.',
      ],
      warnings,
    };
  }

  if (
    !isFiniteNumber(
      config.rendererStatisticsInterval
    ) ||
    config.rendererStatisticsInterval < 250 ||
    config.rendererStatisticsInterval > 10000
  ) {
    errors.push(
      'Invalid renderer statistics interval.'
    );
  }

  if (
    !Number.isInteger(
      config.maximumRecoveryAttempts
    ) ||
    config.maximumRecoveryAttempts < 0 ||
    config.maximumRecoveryAttempts > 10
  ) {
    errors.push(
      'Invalid workspace recovery limit.'
    );
  }

  if (config.cleanupOnUnmount) {
    warnings.push(
      'Cleanup on unmount may remove workspace state during error recovery.'
    );
  }

  if (!config.initializeOnMount) {
    warnings.push(
      'Workspace initialization must be managed externally.'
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
// 20. DEFAULT EXPORT
// ============================================================

export default WorkspacePage;

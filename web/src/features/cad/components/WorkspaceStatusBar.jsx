
// web/src/features/cad/components/WorkspaceStatusBar.jsx

import {
  memo,
  useCallback,
  useMemo,
  useState,
} from 'react';

import {
  Box,
  Chip,
  Divider,
  IconButton,
  Popover,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';

import {
  alpha,
  useTheme,
} from '@mui/material/styles';

import {
  useWorkspaceStore,
} from '../store/workspaceStore.js';

import {
  useWorkspaceActions,
} from '../hooks/useWorkspace.js';

import {
  getWorkspaceShortcutLabel,
} from '../hooks/useWorkspaceShortcuts.js';

import {
  useWorkspaceContext,
  useWorkspaceTokens,
} from '../providers/WorkspaceProvider.jsx';

import {
  getWorkspaceToken,
} from '../theme/workspaceTokens.js';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.2.12
 * CAD Workspace Status Bar
 *
 * Centralized workspace status presentation.
 *
 * Renderer statistics must be supplied by the
 * actual viewport or renderer integration.
 *
 * No simulated FPS, GPU usage or memory statistics.
 * No additional dependencies.
 * No backend or persistent project integration.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_STATUS_BAR_VERSION =
  '1.0.0';

export const WORKSPACE_STATUS_BAR_STATES =
  Object.freeze({
    INITIALIZING: 'initializing',
    READY: 'ready',
    DISABLED: 'disabled',
    LOADING: 'loading',
    WARNING: 'warning',
    ERROR: 'error',
  });

export const WORKSPACE_WEBGL_STATES =
  Object.freeze({
    UNKNOWN: 'unknown',
    IDLE: 'idle',
    CHECKING: 'checking',
    LOADING: 'loading',
    READY: 'ready',
    UNSUPPORTED: 'unsupported',
    CONTEXT_LOST: 'context-lost',
    ERROR: 'error',
    DISABLED: 'disabled',
  });

export const WORKSPACE_STATUS_BAR_DEFAULTS =
  Object.freeze({
    enabled: true,

    showWorkspaceStatus: true,
    showActiveTool: true,
    showViewport: true,
    showCamera: true,
    showObjectStatistics: true,
    showSelection: true,
    showGrid: true,
    showSnapping: true,
    showConstructionPlane: true,
    showCoordinateSystem: true,
    showUnits: true,
    showHistory: true,
    showWebGL: true,
    showRendererStatistics: true,
    showShortcutHints: true,
    showDiagnostics: true,
    showVersion: false,

    enableGridToggle: true,
    enableSnappingToggle: true,
    enableConstructionPlaneToggle: true,
    enableHistoryControls: true,

    compact: false,

    maximumStatisticsAgeMs: 5000,
  });

export const WORKSPACE_STATUS_BAR_COORDINATES =
  Object.freeze({
    handedness: 'right',
    upAxis: 'Y',
    lengthUnit: 'mm',
    angleUnit: 'rad',
  });

const EMPTY_OBJECT =
  Object.freeze({});

const EMPTY_ARRAY =
  Object.freeze([]);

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

// ============================================================
// 2. GENERAL UTILITIES
// ============================================================

const isFiniteNumber = (value) =>
  typeof value === 'number' &&
  Number.isFinite(value);

const normalizeText = (value) =>
  typeof value === 'string'
    ? value.trim()
    : '';

const normalizeKey = (value) =>
  normalizeText(value).toLowerCase();

const normalizeCount = (value) =>
  isFiniteNumber(value) &&
  value >= 0
    ? Math.floor(value)
    : null;

const normalizeMetric = (value) =>
  isFiniteNumber(value) &&
  value >= 0
    ? value
    : null;

const formatLabel = (
  value,
  fallback = 'Unknown'
) => {
  const normalized =
    normalizeText(value);

  if (!normalized) {
    return fallback;
  }

  return normalized
    .replace(/[-_]/g, ' ')
    .replace(
      /\b\w/g,
      (character) =>
        character.toUpperCase()
    );
};

const formatCount = (value) =>
  value === null ||
  value === undefined
    ? '—'
    : new Intl.NumberFormat(
        'en-US'
      ).format(value);

const formatDecimal = (
  value,
  digits = 1
) =>
  isFiniteNumber(value)
    ? value.toFixed(digits)
    : '—';

const createFailure = (
  message,
  code = 'STATUS_ACTION_FAILED'
) => ({
  ok: false,
  changed: false,
  message,
  code,
});

const createSuccess = (
  changed = true,
  details = EMPTY_OBJECT
) => ({
  ok: true,
  changed,
  ...details,
});

const safeInvoke = (
  callback,
  ...args
) => {
  if (
    typeof callback !== 'function'
  ) {
    return;
  }

  try {
    callback(...args);
  } catch (error) {
    if (import.meta.env?.DEV) {
      console.error(
        '[JewelCAD] Status bar callback:',
        error
      );
    }
  }
};

// ============================================================
// 3. CONFIGURATION
// ============================================================

export const resolveWorkspaceStatusBarConfig = (
  options = EMPTY_OBJECT
) => {
  const source =
    options &&
    typeof options === 'object'
      ? options
      : EMPTY_OBJECT;

  const result = {
    ...WORKSPACE_STATUS_BAR_DEFAULTS,
  };

  for (
    const key of Object.keys(
      WORKSPACE_STATUS_BAR_DEFAULTS
    )
  ) {
    if (
      typeof WORKSPACE_STATUS_BAR_DEFAULTS[key] ===
      'boolean'
    ) {
      result[key] =
        typeof source[key] === 'boolean'
          ? source[key]
          : WORKSPACE_STATUS_BAR_DEFAULTS[key];
    }
  }

  result.maximumStatisticsAgeMs =
    isFiniteNumber(
      source.maximumStatisticsAgeMs
    )
      ? Math.max(
          1000,
          Math.min(
            60000,
            source.maximumStatisticsAgeMs
          )
        )
      : WORKSPACE_STATUS_BAR_DEFAULTS
          .maximumStatisticsAgeMs;

  return Object.freeze(result);
};

// ============================================================
// 4. ZUSTAND SELECTORS
// ============================================================

const selectInitialized = (state) =>
  state.initialized === true;

const selectActiveTool = (state) =>
  state.activeTool ?? 'select';

const selectViewportId = (state) =>
  state.activeViewportId ??
  state.viewport?.id ??
  null;

const selectViewportView = (state) =>
  state.viewport?.view ??
  'perspective';

const selectCameraType = (state) =>
  state.viewport?.cameraType ??
  null;

const selectViewportWidth = (state) =>
  state.viewport?.width ?? null;

const selectViewportHeight = (state) =>
  state.viewport?.height ?? null;

const selectViewportDpr = (state) =>
  state.viewport?.devicePixelRatio ??
  null;

const selectObjectsById = (state) =>
  state.objectsById ?? EMPTY_OBJECT;

const selectObjectIds = (state) =>
  state.objectIds ?? EMPTY_ARRAY;

const selectSelectedIds = (state) =>
  state.selectedObjectIds ??
  EMPTY_ARRAY;

const selectGridVisible = (state) =>
  state.grid?.visible === true;

const selectSnappingEnabled = (state) =>
  state.snapping?.enabled === true;

const selectTranslationSnap = (state) =>
  state.snapping?.translation ??
  state.snapping?.translationStep ??
  null;

const selectConstructionPlane = (state) =>
  state.constructionPlane ??
  EMPTY_OBJECT;

const selectCanUndo = (state) =>
  Array.isArray(state.history?.past) &&
  state.history.past.length > 0;

const selectCanRedo = (state) =>
  Array.isArray(state.history?.future) &&
  state.history.future.length > 0;

const selectUndoCount = (state) =>
  state.history?.past?.length ?? 0;

const selectRedoCount = (state) =>
  state.history?.future?.length ?? 0;

const selectCapabilities = (state) =>
  state.capabilities ?? EMPTY_OBJECT;

const selectCoordinateSystem = (state) =>
  state.coordinateSystem ??
  WORKSPACE_STATUS_BAR_COORDINATES;

// ============================================================
// 5. OBJECT STATISTICS
// ============================================================

export const calculateWorkspaceStatusStatistics = ({
  objectsById = EMPTY_OBJECT,
  objectIds = EMPTY_ARRAY,
  selectedObjectIds = EMPTY_ARRAY,
} = EMPTY_OBJECT) => {
  const ids =
    Array.isArray(objectIds)
      ? [...new Set(objectIds)]
      : [];

  const selectedIds =
    new Set(
      Array.isArray(selectedObjectIds)
        ? selectedObjectIds
        : []
    );

  const statistics = {
    total: 0,
    visible: 0,
    hidden: 0,
    locked: 0,
    unlocked: 0,
    selected: 0,
    staleObjects: 0,
    staleSelections: 0,
  };

  const validIds =
    new Set();

  for (const id of ids) {
    if (
      !Object.prototype.hasOwnProperty.call(
        objectsById,
        id
      )
    ) {
      statistics.staleObjects += 1;
      continue;
    }

    const object =
      objectsById[id];

    if (
      !object ||
      typeof object !== 'object'
    ) {
      statistics.staleObjects += 1;
      continue;
    }

    validIds.add(id);

    statistics.total += 1;

    if (object.visible !== false) {
      statistics.visible += 1;
    } else {
      statistics.hidden += 1;
    }

    if (object.locked === true) {
      statistics.locked += 1;
    } else {
      statistics.unlocked += 1;
    }

    if (selectedIds.has(id)) {
      statistics.selected += 1;
    }
  }

  for (const id of selectedIds) {
    if (!validIds.has(id)) {
      statistics.staleSelections += 1;
    }
  }

  return statistics;
};

// ============================================================
// 6. WORKSPACE STATUS RESOLUTION
// ============================================================

export const resolveWorkspaceStatusBarState = ({
  initialized = false,
  enabled = true,
  ready = false,
  loading = false,
  error = null,
  webglStatus = 'unknown',
} = EMPTY_OBJECT) => {
  if (!enabled) {
    return {
      id: 'disabled',
      label: 'Disabled',
      color: 'default',
      message:
        'Workspace interaction is disabled.',
    };
  }

  if (
    error ||
    webglStatus === 'error'
  ) {
    return {
      id: 'error',
      label: 'Workspace Error',
      color: 'error',
      message:
        'The workspace encountered an error.',
    };
  }

  if (
    webglStatus === 'unsupported' ||
    webglStatus === 'context-lost'
  ) {
    return {
      id: 'warning',
      label: 'Graphics Unavailable',
      color: 'warning',
      message:
        'The graphics viewport requires attention.',
    };
  }

  if (
    !initialized ||
    !ready
  ) {
    return {
      id: 'initializing',
      label: 'Initializing',
      color: 'info',
      message:
        'Preparing the workspace.',
    };
  }

  if (
    loading ||
    webglStatus === 'checking' ||
    webglStatus === 'loading'
  ) {
    return {
      id: 'loading',
      label: 'Loading',
      color: 'info',
      message:
        'Preparing viewport resources.',
    };
  }

  if (
    webglStatus !== 'ready'
  ) {
    return {
      id: 'warning',
      label: 'Viewport Pending',
      color: 'warning',
      message:
        'Workspace state is ready, but renderer readiness is unconfirmed.',
    };
  }

  return {
    id: 'ready',
    label: 'Ready',
    color: 'success',
    message:
      'Workspace and graphics viewport are ready.',
  };
};

// ============================================================
// 7. WEBGL STATUS NORMALIZATION
// ============================================================

export const normalizeWorkspaceWebGLStatus = (
  input
) => {
  const source =
    typeof input === 'string'
      ? { status: input }
      : input ?? EMPTY_OBJECT;

  const candidate =
    normalizeKey(
      source.status
    );

  const status =
    Object.values(
      WORKSPACE_WEBGL_STATES
    ).includes(candidate)
      ? candidate
      : 'unknown';

  const labels = {
    unknown: 'WebGL Unknown',
    idle: 'WebGL Idle',
    checking: 'Checking WebGL',
    loading: 'WebGL Loading',
    ready: 'WebGL Ready',
    unsupported: 'WebGL Unsupported',
    'context-lost': 'Context Lost',
    error: 'WebGL Error',
    disabled: 'WebGL Disabled',
  };

  const colors = {
    unknown: 'default',
    idle: 'default',
    checking: 'info',
    loading: 'info',
    ready: 'success',
    unsupported: 'error',
    'context-lost': 'warning',
    error: 'error',
    disabled: 'default',
  };

  return {
    status,

    label:
      labels[status],

    color:
      colors[status],

    version:
      normalizeText(
        source.version
      ) || null,

    supported:
      typeof source.supported ===
      'boolean'
        ? source.supported
        : null,

    contextLost:
      status === 'context-lost',
  };
};

// ============================================================
// 8. RENDERER STATISTICS
//
// Input is supplied by the actual renderer.
//
// Missing values remain null.
// FPS is never estimated from object count.
// Renderer memory counts are not GPU memory bytes.
// ============================================================

export const normalizeWorkspaceRendererStatistics = (
  input,
  {
    now = Date.now(),
    maximumAgeMs = 5000,
  } = EMPTY_OBJECT
) => {
  const source =
    input &&
    typeof input === 'object'
      ? input
      : EMPTY_OBJECT;

  const timestamp =
    isFiniteNumber(
      source.timestamp
    )
      ? source.timestamp
      : null;

  const ageMs =
    timestamp !== null
      ? now - timestamp
      : null;

  const fresh =
    ageMs !== null &&
    ageMs >= 0 &&
    ageMs <= maximumAgeMs;

  const fps =
    normalizeMetric(
      source.fps
    );

  const frameTimeMs =
    normalizeMetric(
      source.frameTimeMs
    );

  const drawCalls =
    normalizeCount(
      source.drawCalls ??
      source.render?.calls
    );

  const triangles =
    normalizeCount(
      source.triangles ??
      source.render?.triangles
    );

  const lines =
    normalizeCount(
      source.lines ??
      source.render?.lines
    );

  const points =
    normalizeCount(
      source.points ??
      source.render?.points
    );

  const geometries =
    normalizeCount(
      source.geometries ??
      source.memory?.geometries
    );

  const textures =
    normalizeCount(
      source.textures ??
      source.memory?.textures
    );

  const available =
    [
      fps,
      frameTimeMs,
      drawCalls,
      triangles,
      lines,
      points,
      geometries,
      textures,
    ].some(
      (value) =>
        value !== null
    );

  return {
    available,

    fresh,

    timestamp,

    ageMs,

    fps,

    frameTimeMs,

    drawCalls,

    triangles,

    lines,

    points,

    geometries,

    textures,

    frameLoop:
      normalizeText(
        source.frameLoop
      ) || null,

    source:
      available
        ? 'renderer-supplied'
        : 'unavailable',
  };
};

// ============================================================
// 9. CAMERA AND VIEWPORT STATUS
// ============================================================

export const resolveWorkspaceCameraStatus = (
  cameraType,
  viewportView
) => {
  const normalizedType =
    normalizeKey(cameraType);

  const normalizedView =
    normalizeKey(viewportView);

  return {
    type:
      normalizedType || 'unknown',

    projection:
      normalizedType === 'orthographic'
        ? 'Orthographic'
        : normalizedType === 'perspective'
          ? 'Perspective'
          : 'Unknown',

    shortLabel:
      normalizedType === 'orthographic'
        ? 'Ortho'
        : normalizedType === 'perspective'
          ? 'Persp'
          : '—',

    view:
      formatLabel(
        normalizedView,
        'Unknown'
      ),
  };
};

// ============================================================
// 10. SHORTCUT LABELS
// ============================================================

export const resolveWorkspaceStatusShortcut = (
  ids,
  fallback = ''
) => {
  const candidates =
    Array.isArray(ids)
      ? ids
      : [ids];

  for (
    const id of candidates
  ) {
    try {
      const label =
        getWorkspaceShortcutLabel(id);

      if (
        typeof label === 'string' &&
        label.trim()
      ) {
        return label;
      }
    } catch {
      // Try another supported identifier.
    }
  }

  return fallback;
};

// ============================================================
// 11. ACTION EXECUTION
// ============================================================

const executeWorkspaceStatusAction = (
  action,
  ...args
) => {
  if (
    typeof action !== 'function'
  ) {
    return createFailure(
      'Workspace action is unavailable.',
      'ACTION_UNAVAILABLE'
    );
  }

  try {
    const result =
      action(...args);

    if (
      result &&
      typeof result === 'object' &&
      typeof result.ok === 'boolean'
    ) {
      return result;
    }

    if (result === false) {
      return createFailure(
        'Workspace rejected the operation.'
      );
    }

    return {
      ok: null,
      requiresVerification: true,
    };
  } catch (error) {
    return createFailure(
      import.meta.env?.DEV
        ? error?.message ||
          'Workspace operation failed.'
        : 'Workspace operation failed.'
    );
  }
};

// ============================================================
// 12. STATUS BAR TOGGLE ACTIONS
// ============================================================

const STATUS_TOGGLE_DEFINITIONS =
  Object.freeze({
    grid: Object.freeze({
      action: 'setGridVisibility',
      capability: 'gridControls',
      read: (state) =>
        state.grid?.visible === true,
    }),

    snapping: Object.freeze({
      action: 'setSnappingEnabled',
      capability: 'snapping',
      read: (state) =>
        state.snapping?.enabled === true,
    }),

    constructionPlane: Object.freeze({
      action:
        'setConstructionPlaneVisibility',

      capability:
        'constructionPlanes',

      read: (state) =>
        state.constructionPlane?.visible === true,
    }),
  });

export const toggleWorkspaceStatusSetting = ({
  setting,
  actions,
}) => {
  const definition =
    Object.prototype.hasOwnProperty.call(
      STATUS_TOGGLE_DEFINITIONS,
      setting
    )
      ? STATUS_TOGGLE_DEFINITIONS[setting]
      : null;

  if (!definition) {
    return createFailure(
      'Unsupported workspace setting.'
    );
  }

  const state =
    useWorkspaceStore.getState();

  if (
    state.initialized !== true
  ) {
    return createFailure(
      'Workspace is not initialized.'
    );
  }

  if (
    state.capabilities?.[
      definition.capability
    ] === false
  ) {
    return createFailure(
      'This workspace capability is disabled.'
    );
  }

  const previous =
    definition.read(state);

  const next =
    !previous;

  const result =
    executeWorkspaceStatusAction(
      actions?.[definition.action],
      next
    );

  if (result.ok === false) {
    return result;
  }

  const actual =
    definition.read(
      useWorkspaceStore.getState()
    );

  if (actual !== next) {
    return createFailure(
      'Workspace setting change could not be verified.',
      'STATE_VERIFICATION_FAILED'
    );
  }

  return createSuccess(
    true,
    {
      setting,
      previous,
      value: actual,
      verified: true,
    }
  );
};

// ============================================================
// 13. HISTORY ACTIONS
// ============================================================

export const executeWorkspaceStatusHistory = ({
  operation,
  actions,
}) => {
  if (
    operation !== 'undo' &&
    operation !== 'redo'
  ) {
    return createFailure(
      'Unsupported history operation.'
    );
  }

  const state =
    useWorkspaceStore.getState();

  if (
    state.initialized !== true ||
    state.capabilities?.undoRedo === false
  ) {
    return createFailure(
      'Workspace history is unavailable.'
    );
  }

  const beforeUndo =
    selectUndoCount(state);

  const beforeRedo =
    selectRedoCount(state);

  if (
    operation === 'undo' &&
    beforeUndo === 0
  ) {
    return createFailure(
      'There is nothing to undo.'
    );
  }

  if (
    operation === 'redo' &&
    beforeRedo === 0
  ) {
    return createFailure(
      'There is nothing to redo.'
    );
  }

  const result =
    executeWorkspaceStatusAction(
      actions?.[operation]
    );

  if (result.ok === false) {
    return result;
  }

  const nextState =
    useWorkspaceStore.getState();

  const afterUndo =
    selectUndoCount(nextState);

  const afterRedo =
    selectRedoCount(nextState);

  const verified =
    operation === 'undo'
      ? afterUndo < beforeUndo
      : afterRedo < beforeRedo;

  if (!verified) {
    return createFailure(
      'History operation could not be verified.',
      'HISTORY_VERIFICATION_FAILED'
    );
  }

  return createSuccess(
    true,
    {
      operation,

      undoCount:
        afterUndo,

      redoCount:
        afterRedo,

      verified: true,
    }
  );
};

// ============================================================
// 14. INLINE SVG ICONS
// ============================================================

const ICON_PATHS =
  Object.freeze({
    cursor:
      'M4 2v19l5-5 4 7 3-2-4-7h8L4 2z',

    cube:
      'M12 2 3 7v10l9 5 9-5V7l-9-5zm0 2.3L18 7.6l-6 3.3-6-3.3L12 4.3zM5 9.3l6 3.3v6.8l-6-3.3V9.3zm8 10.1v-6.8l6-3.3v6.8l-6 3.3z',

    camera:
      'M3 5h18v14H3V5zm2 2v10h14V7H5zm7 1a4 4 0 100 8 4 4 0 000-8zm0 2a2 2 0 110 4 2 2 0 010-4z',

    viewport:
      'M2 3h20v16H2V3zm2 2v12h16V5H4zm4 16h8v2H8z',

    grid:
      'M3 3h18v18H3V3zm2 2v4h4V5H5zm6 0v4h2V5h-2zm4 0v4h4V5h-4zM5 11v2h4v-2H5zm6 0v2h2v-2h-2zm4 0v2h4v-2h-4zM5 15v4h4v-4H5zm6 0v4h2v-4h-2zm4 0v4h4v-4h-4z',

    magnet:
      'M3 3h6v9a3 3 0 006 0V3h6v9a9 9 0 01-18 0V3zm2 2v4h2V5H5zm12 0v4h2V5h-2z',

    plane:
      'M2 7 16 3l6 14-14 4L2 7zm3 1.5L9 18l10-2.8L15 5.5 5 8.5z',

    eye:
      'M12 4C6 4 2 8 0 12c2 4 6 8 12 8s10-4 12-8c-2-4-6-8-12-8zm0 2c4.5 0 8 2.8 9.8 6-1.8 3.2-5.3 6-9.8 6s-8-2.8-9.8-6C4 8.8 7.5 6 12 6zm0 2a4 4 0 100 8 4 4 0 000-8z',

    lock:
      'M12 2a5 5 0 00-5 5v3H4v12h16V10h-3V7a5 5 0 00-5-5zm-3 5a3 3 0 016 0v3H9V7zm-3 5h12v8H6z',

    undo:
      'M8 3 1 10l7 7v-5h7a5 5 0 010 10h-3v-2h3a3 3 0 000-6H8v3L1 10l7-7z',

    redo:
      'm16 3 7 7-7 7v-5H9a5 5 0 000 10h3v-2H9a3 3 0 010-6h7v3l7-7-7-7z',

    ruler:
      'M2 7h20v10H2V7zm2 2v6h16V9h-2v3h-2V9h-2v4h-2V9h-2v3H8V9H4z',

    activity:
      'M2 12h4l3-8 5 16 3-8h5v2h-4l-4 10L9 10l-2 4H2z',

    info:
      'M12 2a10 10 0 100 20 10 10 0 000-20zm-1 5h2v2h-2zm0 4h2v6h-2z',

    keyboard:
      'M2 5h20v14H2V5zm2 2v10h16V7H4zm2 2h2v2H6zm4 0h2v2h-2zm4 0h2v2h-2zm4 0h1v2h-1zM6 13h2v2H6zm4 0h8v2h-8z',

    close:
      'm6 4.6 6 6 6-6L19.4 6l-6 6 6 6-1.4 1.4-6-6-6 6L4.6 18l6-6-6-6L6 4.6z',
  });

const StatusIcon = memo(
  function StatusIcon({
    name,
    size = 14,
    color = 'currentColor',
  }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={color}
        aria-hidden="true"
        focusable="false"
        style={{
          display: 'block',
          flexShrink: 0,
        }}
      >
        <path
          d={
            ICON_PATHS[name] ??
            ICON_PATHS.info
          }
        />
      </svg>
    );
  }
);

// ============================================================
// 15. STATUS COLOR RESOLUTION
// ============================================================

const resolveStatusColor = (
  theme,
  color
) => {
  switch (color) {
    case 'success':
      return theme.palette.success.main;

    case 'warning':
      return theme.palette.warning.main;

    case 'error':
      return theme.palette.error.main;

    case 'info':
      return theme.palette.info.main;

    case 'primary':
      return theme.palette.primary.main;

    default:
      return theme.palette.text.secondary;
  }
};

// ============================================================
// 16. STATUS INDICATOR
// ============================================================

const StatusIndicator = memo(
  function StatusIndicator({
    label,
    color = 'default',
    tooltip,
  }) {
    const theme =
      useTheme();

    const resolvedColor =
      resolveStatusColor(
        theme,
        color
      );

    return (
      <Tooltip
        title={tooltip ?? label}
        placement="top"
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.75}
          sx={{
            flexShrink: 0,
            whiteSpace: 'nowrap',
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              width: 7,
              height: 7,
              borderRadius: '50%',

              bgcolor:
                resolvedColor,

              boxShadow:
                `0 0 0 3px ${alpha(
                  resolvedColor,
                  0.12
                )}`,
            }}
          />

          <Typography
            component="span"
            sx={{
              fontSize: 10,
              fontWeight: 600,
              color:
                resolvedColor,
            }}
          >
            {label}
          </Typography>
        </Stack>
      </Tooltip>
    );
  }
);

// ============================================================
// 17. STATUS INFORMATION ITEM
// ============================================================

const StatusInformation = memo(
  function StatusInformation({
    icon,
    label,
    value,
    tooltip,
    color = 'text.secondary',
    valueColor = 'text.primary',
  }) {
    return (
      <Tooltip
        title={
          tooltip ??
          `${label}: ${value}`
        }
        placement="top"
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.5}
          sx={{
            flexShrink: 0,
            whiteSpace: 'nowrap',
            color,
          }}
        >
          {icon && (
            <StatusIcon
              name={icon}
              size={13}
            />
          )}

          {label && (
            <Typography
              component="span"
              sx={{
                fontSize: 10,
                color,
              }}
            >
              {label}
            </Typography>
          )}

          <Typography
            component="span"
            sx={{
              fontSize: 10,
              fontWeight: 600,

              fontVariantNumeric:
                'tabular-nums',

              color:
                valueColor,
            }}
          >
            {value}
          </Typography>
        </Stack>
      </Tooltip>
    );
  }
);

// ============================================================
// 18. STATUS TOGGLE BUTTON
// ============================================================

const StatusToggle = memo(
  function StatusToggle({
    icon,
    label,
    active,
    disabled,
    shortcut,
    tooltip,
    onClick,
  }) {
    const theme =
      useTheme();

    const title =
      [
        tooltip ??
          `${label}: ${active ? 'On' : 'Off'}`,

        shortcut
          ? `(${shortcut})`
          : '',
      ]
        .filter(Boolean)
        .join(' ');

    return (
      <Tooltip
        title={title}
        placement="top"
      >
        <span
          style={{
            display: 'inline-flex',
            flexShrink: 0,
          }}
        >
          <Box
            component="button"
            type="button"
            disabled={disabled}
            aria-label={label}
            aria-pressed={active}
            onClick={onClick}
            sx={{
              display: 'inline-flex',

              alignItems: 'center',

              gap: 0.5,

              minHeight: 27,

              px: 0.75,
              py: 0.25,

              border:
                '1px solid transparent',

              borderRadius: 0.75,

              fontFamily:
                'inherit',

              whiteSpace:
                'nowrap',

              color:
                active
                  ? 'primary.main'
                  : 'text.secondary',

              bgcolor:
                active
                  ? alpha(
                      theme.palette.primary.main,
                      0.12
                    )
                  : 'transparent',

              cursor:
                disabled
                  ? 'default'
                  : 'pointer',

              opacity:
                disabled
                  ? 0.5
                  : 1,

              '&:hover:not(:disabled)': {
                bgcolor:
                  'action.hover',
              },

              '&:focus-visible': {
                outline:
                  `2px solid ${theme.palette.primary.main}`,

                outlineOffset: 1,
              },
            }}
          >
            <StatusIcon
              name={icon}
              size={14}
            />

            <Typography
              component="span"
              sx={{
                fontSize: 10,
                fontWeight:
                  active ? 700 : 500,
              }}
            >
              {label}
            </Typography>
          </Box>
        </span>
      </Tooltip>
    );
  }
);

// ============================================================
// 19. STATUS ICON BUTTON
// ============================================================

const StatusActionButton = memo(
  function StatusActionButton({
    icon,
    label,
    disabled = false,
    onClick,
    expanded,
  }) {
    return (
      <Tooltip
        title={label}
        placement="top"
      >
        <span
          style={{
            display: 'inline-flex',
            flexShrink: 0,
          }}
        >
          <IconButton
            size="small"
            disabled={disabled}
            aria-label={label}
            aria-expanded={expanded}
            onClick={onClick}
            sx={{
              width: 27,
              height: 27,
              p: 0.5,
            }}
          >
            <StatusIcon
              name={icon}
              size={15}
            />
          </IconButton>
        </span>
      </Tooltip>
    );
  }
);

// ============================================================
// 20. STATUS SEPARATOR
// ============================================================

const StatusSeparator = memo(
  function StatusSeparator() {
    return (
      <Divider
        orientation="vertical"
        flexItem
        sx={{
          my: 0.75,
          mx: 0.25,
        }}
      />
    );
  }
);

// ============================================================
// 21. DIAGNOSTIC INFORMATION ROW
// ============================================================

const DiagnosticRow = memo(
  function DiagnosticRow({
    label,
    value,
  }) {
    return (
      <Stack
        direction="row"
        alignItems="flex-start"
        justifyContent="space-between"
        spacing={2}
      >
        <Typography
          variant="caption"
          color="text.secondary"
        >
          {label}
        </Typography>

        <Typography
          variant="caption"
          sx={{
            fontWeight: 600,
            textAlign: 'right',
            overflowWrap: 'anywhere',
          }}
        >
          {value}
        </Typography>
      </Stack>
    );
  }
);

// ============================================================
// 22. DIAGNOSTICS POPOVER
// ============================================================

const WorkspaceStatusDiagnosticsPopover =
  memo(
    function WorkspaceStatusDiagnosticsPopover({
      anchorEl,
      onClose,
      status,
      webgl,
      renderer,
      statistics,
      camera,
      viewport,
      coordinates,
      capabilities,
    }) {
      const restrictedEnabled =
        Object.keys(
          RESTRICTED_CAPABILITIES
        ).filter(
          (key) =>
            capabilities?.[key] === true
        );

      return (
        <Popover
          open={Boolean(anchorEl)}
          anchorEl={anchorEl}
          onClose={onClose}
          anchorOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          transformOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          slotProps={{
            paper: {
              sx: {
                width: 340,

                maxWidth:
                  'calc(100vw - 24px)',

                maxHeight:
                  '70vh',

                borderRadius: 2,

                border:
                  '1px solid',

                borderColor:
                  'divider',
              },
            },
          }}
        >
          <Stack
            spacing={1.25}
            sx={{ p: 2 }}
          >
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
            >
              <StatusIcon
                name="info"
                size={19}
              />

              <Typography
                variant="subtitle2"
                sx={{ flex: 1 }}
              >
                Workspace Diagnostics
              </Typography>

              <IconButton
                size="small"
                aria-label="Close diagnostics"
                onClick={onClose}
              >
                <StatusIcon
                  name="close"
                />
              </IconButton>
            </Stack>

            <Divider />

            <DiagnosticRow
              label="Workspace"
              value={status.label}
            />

            <DiagnosticRow
              label="WebGL"
              value={webgl.label}
            />

            <DiagnosticRow
              label="Viewport"
              value={
                viewport.id ??
                'Unavailable'
              }
            />

            <DiagnosticRow
              label="Resolution"
              value={
                viewport.width &&
                viewport.height
                  ? `${viewport.width} × ${viewport.height}`
                  : 'Unavailable'
              }
            />

            <DiagnosticRow
              label="Device pixel ratio"
              value={
                formatDecimal(
                  viewport.dpr,
                  2
                )
              }
            />

            <DiagnosticRow
              label="Projection"
              value={
                camera.projection
              }
            />

            <DiagnosticRow
              label="View"
              value={camera.view}
            />

            <Divider />

            <DiagnosticRow
              label="Total objects"
              value={statistics.total}
            />

            <DiagnosticRow
              label="Visible objects"
              value={statistics.visible}
            />

            <DiagnosticRow
              label="Hidden objects"
              value={statistics.hidden}
            />

            <DiagnosticRow
              label="Locked objects"
              value={statistics.locked}
            />

            <DiagnosticRow
              label="Selected objects"
              value={statistics.selected}
            />

            <DiagnosticRow
              label="Stale registry IDs"
              value={statistics.staleObjects}
            />

            <DiagnosticRow
              label="Stale selection IDs"
              value={statistics.staleSelections}
            />

            <Divider />

            <DiagnosticRow
              label="Coordinate system"
              value={
                `${coordinates.handedness}-handed`
              }
            />

            <DiagnosticRow
              label="Up axis"
              value={coordinates.upAxis}
            />

            <DiagnosticRow
              label="Length unit"
              value={coordinates.lengthUnit}
            />

            <DiagnosticRow
              label="Angle unit"
              value={coordinates.angleUnit}
            />

            <Divider />

            <Typography
              variant="subtitle2"
              sx={{ fontSize: 12 }}
            >
              Renderer Statistics
            </Typography>

            <DiagnosticRow
              label="Statistics source"
              value={renderer.source}
            />

            <DiagnosticRow
              label="Sample freshness"
              value={
                !renderer.available
                  ? 'Unavailable'
                  : renderer.fresh
                    ? 'Recent sample'
                    : 'Stale or undated sample'
              }
            />

            <DiagnosticRow
              label="FPS"
              value={
                formatDecimal(
                  renderer.fps
                )
              }
            />

            <DiagnosticRow
              label="Frame time"
              value={
                renderer.frameTimeMs === null
                  ? '—'
                  : `${formatDecimal(
                      renderer.frameTimeMs,
                      2
                    )} ms`
              }
            />

            <DiagnosticRow
              label="Draw calls"
              value={
                formatCount(
                  renderer.drawCalls
                )
              }
            />

            <DiagnosticRow
              label="Triangles"
              value={
                formatCount(
                  renderer.triangles
                )
              }
            />

            <DiagnosticRow
              label="Geometries"
              value={
                formatCount(
                  renderer.geometries
                )
              }
            />

            <DiagnosticRow
              label="Textures"
              value={
                formatCount(
                  renderer.textures
                )
              }
            />

            <Divider />

            <Typography
              variant="subtitle2"
              sx={{ fontSize: 12 }}
            >
              Integration Status
            </Typography>

            <Chip
              size="small"
              color={
                restrictedEnabled.length > 0
                  ? 'error'
                  : 'default'
              }
              label={
                restrictedEnabled.length > 0
                  ? 'Capability mismatch detected'
                  : 'Preview workspace'
              }
            />

            {restrictedEnabled.map(
              (capability) => (
                <Typography
                  key={capability}
                  variant="caption"
                  color="error.main"
                >
                  Restricted capability enabled:
                  {' '}{capability}
                </Typography>
              )
            )}

            <DiagnosticRow
              label="Deferred Phase 3 steps"
              value="5"
            />

            <DiagnosticRow
              label="Source verification"
              value="Pending"
            />

            <DiagnosticRow
              label="Runtime verification"
              value="Pending"
            />

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Preview geometry is not
              manufacturing-ready.
            </Typography>
          </Stack>
        </Popover>
      );
    }
  );

// ============================================================
// 23. MAIN WORKSPACE STATUS BAR
// ============================================================

export const WorkspaceStatusBar = memo(
  function WorkspaceStatusBar({
    options = EMPTY_OBJECT,

    disabled = false,

    loading = false,

    error = null,

    webglStatus = 'unknown',

    rendererStatistics = null,

    className,

    sx,

    onAction,

    onActionError,

    onOpenShortcutHelp,
  }) {
    const theme =
      useTheme();

    const workspace =
      useWorkspaceContext();

    const tokens =
      useWorkspaceTokens();

    const actions =
      useWorkspaceActions();

    // ======================================================
    // CENTRALIZED STORE SUBSCRIPTIONS
    // ======================================================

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

    const viewportWidth =
      useWorkspaceStore(
        selectViewportWidth
      );

    const viewportHeight =
      useWorkspaceStore(
        selectViewportHeight
      );

    const viewportDpr =
      useWorkspaceStore(
        selectViewportDpr
      );

    const objectsById =
      useWorkspaceStore(
        selectObjectsById
      );

    const objectIds =
      useWorkspaceStore(
        selectObjectIds
      );

    const selectedIds =
      useWorkspaceStore(
        selectSelectedIds
      );

    const gridVisible =
      useWorkspaceStore(
        selectGridVisible
      );

    const snappingEnabled =
      useWorkspaceStore(
        selectSnappingEnabled
      );

    const translationSnap =
      useWorkspaceStore(
        selectTranslationSnap
      );

    const constructionPlane =
      useWorkspaceStore(
        selectConstructionPlane
      );

    const canUndo =
      useWorkspaceStore(
        selectCanUndo
      );

    const canRedo =
      useWorkspaceStore(
        selectCanRedo
      );

    const undoCount =
      useWorkspaceStore(
        selectUndoCount
      );

    const redoCount =
      useWorkspaceStore(
        selectRedoCount
      );

    const capabilities =
      useWorkspaceStore(
        selectCapabilities
      );

    const coordinates =
      useWorkspaceStore(
        selectCoordinateSystem
      );

    // ======================================================
    // LOCAL PRESENTATION STATE
    // ======================================================

    const [
      diagnosticsAnchor,
      setDiagnosticsAnchor,
    ] = useState(null);

    const [
      feedback,
      setFeedback,
    ] = useState(null);

    // ======================================================
    // CONFIGURATION
    // ======================================================

    const config =
      useMemo(
        () =>
          resolveWorkspaceStatusBarConfig(
            options
          ),
        [options]
      );

    const enabled =
      workspace.enabled === true &&
      config.enabled &&
      !disabled;

    const ready =
      initialized &&
      enabled &&
      workspace.ready === true &&
      !loading &&
      !error;

    // ======================================================
    // DERIVED STATISTICS
    // ======================================================

    const statistics =
      useMemo(
        () =>
          calculateWorkspaceStatusStatistics({
            objectsById,
            objectIds,

            selectedObjectIds:
              selectedIds,
          }),
        [
          objectsById,
          objectIds,
          selectedIds,
        ]
      );

    const webgl =
      useMemo(
        () =>
          normalizeWorkspaceWebGLStatus(
            webglStatus
          ),
        [webglStatus]
      );

    const renderer =
      normalizeWorkspaceRendererStatistics(
        rendererStatistics,
        {
          maximumAgeMs:
            config.maximumStatisticsAgeMs,
        }
      );

    const camera =
      useMemo(
        () =>
          resolveWorkspaceCameraStatus(
            cameraType,
            viewportView
          ),
        [
          cameraType,
          viewportView,
        ]
      );

    const viewport =
      useMemo(
        () => ({
          id: viewportId,
          width: viewportWidth,
          height: viewportHeight,
          dpr: viewportDpr,
        }),
        [
          viewportId,
          viewportWidth,
          viewportHeight,
          viewportDpr,
        ]
      );

    const status =
      useMemo(
        () =>
          resolveWorkspaceStatusBarState({
            initialized,
            enabled,
            ready:
              workspace.ready === true,

            loading,
            error,

            webglStatus:
              webgl.status,
          }),
        [
          initialized,
          enabled,
          workspace.ready,
          loading,
          error,
          webgl.status,
        ]
      );

    const planeVisible =
      constructionPlane.visible === true;

    const planeName =
      formatLabel(
        constructionPlane.type ??
        constructionPlane.plane ??
        constructionPlane.activePlane,
        'Unknown'
      );

    const lengthUnit =
      coordinates.lengthUnit ??
      'mm';

    const upAxis =
      coordinates.upAxis ??
      'Y';

    // ======================================================
    // SHORTCUT LABELS
    // ======================================================

    const shortcuts =
      useMemo(
        () => ({
          grid:
            resolveWorkspaceStatusShortcut(
              [
                'toggle-grid',
                'grid.toggle',
                'toggleGrid',
              ]
            ),

          snapping:
            resolveWorkspaceStatusShortcut(
              [
                'toggle-snapping',
                'snapping.toggle',
                'toggleSnapping',
              ]
            ),

          plane:
            resolveWorkspaceStatusShortcut(
              [
                'toggle-construction-plane',
                'constructionPlane.toggle',
                'toggleConstructionPlane',
              ]
            ),

          undo:
            resolveWorkspaceStatusShortcut(
              [
                'undo',
                'history.undo',
                'history-undo',
              ]
            ),

          redo:
            resolveWorkspaceStatusShortcut(
              [
                'redo',
                'history.redo',
                'history-redo',
              ]
            ),
        }),
        []
      );

    // ======================================================
    // ACTION FEEDBACK
    // ======================================================

    const reportResult =
      useCallback(
        (
          operation,
          result
        ) => {
          if (
            result?.ok === true
          ) {
            setFeedback(null);

            safeInvoke(
              onAction,
              {
                operation,
                result,
              }
            );
          } else {
            const message =
              result?.message ??
              'Workspace action failed.';

            setFeedback(message);

            safeInvoke(
              onActionError,
              {
                operation,
                message,
                result,
              }
            );
          }
        },
        [
          onAction,
          onActionError,
        ]
      );

    // ======================================================
    // GRID CONTROL
    // ======================================================

    const handleGridToggle =
      useCallback(() => {
        if (
          !ready ||
          !config.enableGridToggle
        ) {
          return;
        }

        const result =
          toggleWorkspaceStatusSetting({
            setting: 'grid',
            actions,
          });

        reportResult(
          'toggle-grid',
          result
        );
      }, [
        ready,
        config.enableGridToggle,
        actions,
        reportResult,
      ]);

    // ======================================================
    // SNAPPING CONTROL
    // ======================================================

    const handleSnappingToggle =
      useCallback(() => {
        if (
          !ready ||
          !config.enableSnappingToggle
        ) {
          return;
        }

        const result =
          toggleWorkspaceStatusSetting({
            setting: 'snapping',
            actions,
          });

        reportResult(
          'toggle-snapping',
          result
        );
      }, [
        ready,
        config.enableSnappingToggle,
        actions,
        reportResult,
      ]);

    // ======================================================
    // CONSTRUCTION PLANE CONTROL
    // ======================================================

    const handlePlaneToggle =
      useCallback(() => {
        if (
          !ready ||
          !config.enableConstructionPlaneToggle
        ) {
          return;
        }

        const result =
          toggleWorkspaceStatusSetting({
            setting:
              'constructionPlane',

            actions,
          });

        reportResult(
          'toggle-construction-plane',
          result
        );
      }, [
        ready,
        config.enableConstructionPlaneToggle,
        actions,
        reportResult,
      ]);

    // ======================================================
    // UNDO CONTROL
    // ======================================================

    const handleUndo =
      useCallback(() => {
        if (
          !ready ||
          !canUndo ||
          !config.enableHistoryControls
        ) {
          return;
        }

        const result =
          executeWorkspaceStatusHistory({
            operation: 'undo',
            actions,
          });

        reportResult(
          'undo',
          result
        );
      }, [
        ready,
        canUndo,
        config.enableHistoryControls,
        actions,
        reportResult,
      ]);

    // ======================================================
    // REDO CONTROL
    // ======================================================

    const handleRedo =
      useCallback(() => {
        if (
          !ready ||
          !canRedo ||
          !config.enableHistoryControls
        ) {
          return;
        }

        const result =
          executeWorkspaceStatusHistory({
            operation: 'redo',
            actions,
          });

        reportResult(
          'redo',
          result
        );
      }, [
        ready,
        canRedo,
        config.enableHistoryControls,
        actions,
        reportResult,
      ]);

    // ======================================================
    // DIAGNOSTICS
    // ======================================================

    const handleOpenDiagnostics =
      useCallback((event) => {
        setDiagnosticsAnchor(
          event.currentTarget
        );
      }, []);

    const handleCloseDiagnostics =
      useCallback(() => {
        setDiagnosticsAnchor(null);
      }, []);

    // ======================================================
    // ROOT STYLING
    // ======================================================

    const rootSx =
      useMemo(
        () => ({
          display: 'flex',

          flexDirection: 'column',

          width: '100%',

          minWidth: 0,

          minHeight:
            config.compact ? 30 : 34,

          bgcolor:
            getWorkspaceToken(
              tokens,
              'surfaces.statusBar',
              theme.palette.background.paper
            ),

          borderTop:
            '1px solid',

          borderColor:
            'divider',

          color:
            'text.secondary',

          overflow:
            'hidden',

          userSelect:
            'none',
        }),
        [
          tokens,
          theme,
          config.compact,
        ]
      );

    // ======================================================
    // RENDER
    // ======================================================

    return (
      <Box
        component="footer"
        aria-label="CAD Workspace Status Bar"
        className={className}
        data-workspace-status-bar="true"
        data-workspace-status={status.id}
        sx={[
          rootSx,
          ...(Array.isArray(sx)
            ? sx
            : sx
              ? [sx]
              : []),
        ]}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{
            minWidth: 0,

            minHeight:
              config.compact ? 30 : 34,

            px: 1.25,

            overflowX: 'auto',
            overflowY: 'hidden',

            scrollbarWidth:
              'thin',

            whiteSpace:
              'nowrap',

            '&::-webkit-scrollbar': {
              height: 3,
            },

            '&::-webkit-scrollbar-thumb': {
              bgcolor: 'divider',
              borderRadius: 2,
            },
          }}
        >
          {/* Workspace readiness */}

          {config.showWorkspaceStatus && (
            <Box
              role="status"
              aria-live="polite"
              sx={{
                flexShrink: 0,
              }}
            >
              <StatusIndicator
                label={status.label}
                color={status.color}
                tooltip={status.message}
              />
            </Box>
          )}

          {/* Active tool */}

          {config.showActiveTool && (
            <>
              <StatusSeparator />

              <StatusInformation
                icon="cursor"
                label="Tool"
                value={
                  formatLabel(
                    activeTool,
                    'Select'
                  )
                }
                tooltip={
                  `Active CAD tool: ${formatLabel(activeTool)}`
                }
              />
            </>
          )}

          {/* Viewport */}

          {config.showViewport && (
            <>
              <StatusSeparator />

              <StatusInformation
                icon="viewport"
                label=""
                value={camera.view}
                tooltip={
                  `Viewport: ${viewportId ?? 'Unknown'}`
                }
              />
            </>
          )}

          {/* Camera projection */}

          {config.showCamera && (
            <StatusInformation
              icon="camera"
              label=""
              value={
                camera.shortLabel
              }
              tooltip={
                `Camera projection: ${camera.projection}`
              }
            />
          )}

          {/* Object statistics */}

          {config.showObjectStatistics && (
            <>
              <StatusSeparator />

              <StatusInformation
                icon="cube"
                label="Objects"
                value={
                  statistics.total
                }
              />

              <StatusInformation
                icon="eye"
                label=""
                value={
                  statistics.visible
                }
                tooltip={
                  `${statistics.visible} visible objects`
                }
              />

              <StatusInformation
                icon="lock"
                label=""
                value={
                  statistics.locked
                }
                tooltip={
                  `${statistics.locked} locked objects`
                }
              />
            </>
          )}

          {/* Selection */}

          {config.showSelection && (
            <>
              <StatusSeparator />

              <StatusInformation
                icon="cursor"
                label="Selected"
                value={
                  statistics.selected
                }
                valueColor={
                  statistics.selected > 0
                    ? 'primary.main'
                    : 'text.primary'
                }
              />
            </>
          )}

          {/* Grid */}

          {config.showGrid && (
            <>
              <StatusSeparator />

              <StatusToggle
                icon="grid"
                label="Grid"
                active={gridVisible}
                shortcut={
                  config.showShortcutHints
                    ? shortcuts.grid
                    : ''
                }
                disabled={
                  !ready ||
                  !config.enableGridToggle ||
                  capabilities.gridControls === false ||
                  typeof actions.setGridVisibility !==
                    'function'
                }
                onClick={
                  handleGridToggle
                }
              />
            </>
          )}

          {/* Snapping */}

          {config.showSnapping && (
            <StatusToggle
              icon="magnet"
              label="Snap"
              active={
                snappingEnabled
              }
              shortcut={
                config.showShortcutHints
                  ? shortcuts.snapping
                  : ''
              }
              tooltip={
                isFiniteNumber(
                  translationSnap
                )
                  ? `Snapping: ${snappingEnabled ? 'On' : 'Off'} · ${translationSnap} ${lengthUnit}`
                  : `Snapping: ${snappingEnabled ? 'On' : 'Off'}`
              }
              disabled={
                !ready ||
                !config.enableSnappingToggle ||
                capabilities.snapping === false ||
                typeof actions.setSnappingEnabled !==
                  'function'
              }
              onClick={
                handleSnappingToggle
              }
            />
          )}

          {/* Construction plane */}

          {config.showConstructionPlane && (
            <StatusToggle
              icon="plane"
              label="Plane"
              active={
                planeVisible
              }
              shortcut={
                config.showShortcutHints
                  ? shortcuts.plane
                  : ''
              }
              tooltip={
                `Construction plane: ${planeName}`
              }
              disabled={
                !ready ||
                !config.enableConstructionPlaneToggle ||
                capabilities.constructionPlanes === false ||
                typeof actions.setConstructionPlaneVisibility !==
                  'function'
              }
              onClick={
                handlePlaneToggle
              }
            />
          )}

          {/* Coordinate system */}

          {config.showCoordinateSystem && (
            <>
              <StatusSeparator />

              <StatusInformation
                label=""
                value={`${upAxis}-Up`}
                tooltip={
                  `${coordinates.handedness ?? 'right'}-handed coordinate system`
                }
              />
            </>
          )}

          {/* Measurement units */}

          {config.showUnits && (
            <StatusInformation
              icon="ruler"
              label=""
              value={lengthUnit}
              tooltip={
                `Length: ${lengthUnit}; angles: ${coordinates.angleUnit ?? 'rad'}`
              }
            />
          )}

          {/* Flexible space */}

          <Box
            sx={{
              flex: 1,
              minWidth: 4,
            }}
          />

          {/* History */}

          {config.showHistory && (
            <>
              <StatusSeparator />

              <StatusActionButton
                icon="undo"
                label={
                  [
                    `Undo (${undoCount})`,
                    config.showShortcutHints
                      ? shortcuts.undo
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')
                }
                disabled={
                  !ready ||
                  !canUndo ||
                  !config.enableHistoryControls ||
                  capabilities.undoRedo === false ||
                  typeof actions.undo !== 'function'
                }
                onClick={handleUndo}
              />

              <StatusActionButton
                icon="redo"
                label={
                  [
                    `Redo (${redoCount})`,
                    config.showShortcutHints
                      ? shortcuts.redo
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')
                }
                disabled={
                  !ready ||
                  !canRedo ||
                  !config.enableHistoryControls ||
                  capabilities.undoRedo === false ||
                  typeof actions.redo !== 'function'
                }
                onClick={handleRedo}
              />
            </>
          )}

          {/* WebGL status */}

          {config.showWebGL && (
            <>
              <StatusSeparator />

              <StatusIndicator
                label={webgl.label}
                color={webgl.color}
              />
            </>
          )}

          {/* Actual renderer statistics */}

          {config.showRendererStatistics && (
            <>
              <StatusSeparator />

              {renderer.available &&
              renderer.fresh ? (
                <>
                  {renderer.fps !== null && (
                    <StatusInformation
                      icon="activity"
                      label="FPS"
                      value={
                        formatDecimal(
                          renderer.fps,
                          0
                        )
                      }
                      tooltip="Measured renderer FPS"
                    />
                  )}

                  {renderer.drawCalls !== null && (
                    <StatusInformation
                      label="Calls"
                      value={
                        formatCount(
                          renderer.drawCalls
                        )
                      }
                      tooltip="Renderer draw calls"
                    />
                  )}

                  {renderer.triangles !== null && (
                    <StatusInformation
                      label="Tris"
                      value={
                        formatCount(
                          renderer.triangles
                        )
                      }
                      tooltip="Rendered triangles"
                    />
                  )}
                </>
              ) : (
                <StatusInformation
                  icon="activity"
                  label="Renderer"
                  value="—"
                  tooltip={
                    renderer.available
                      ? 'Renderer sample is stale or undated'
                      : 'Renderer statistics have not been supplied'
                  }
                />
              )}
            </>
          )}

          {/* Shortcut help */}

          {config.showShortcutHints &&
            typeof onOpenShortcutHelp ===
              'function' && (
              <StatusActionButton
                icon="keyboard"
                label="Keyboard shortcuts"
                onClick={
                  onOpenShortcutHelp
                }
              />
            )}

          {/* Diagnostics */}

          {config.showDiagnostics && (
            <StatusActionButton
              icon="info"
              label="Workspace diagnostics"
              expanded={
                Boolean(
                  diagnosticsAnchor
                )
              }
              onClick={
                handleOpenDiagnostics
              }
            />
          )}

          {/* Component version */}

          {config.showVersion && (
            <StatusInformation
              label=""
              value={
                `v${WORKSPACE_STATUS_BAR_VERSION}`
              }
            />
          )}
        </Stack>

        {/* Action error feedback */}

        {feedback && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            role="alert"
            sx={{
              px: 1.25,
              py: 0.5,

              bgcolor:
                alpha(
                  theme.palette.error.main,
                  0.08
                ),

              color:
                'error.main',

              borderTop:
                '1px solid',

              borderColor:
                'divider',
            }}
          >
            <StatusIcon
              name="info"
              size={14}
            />

            <Typography
              variant="caption"
              sx={{
                flex: 1,
              }}
            >
              {feedback}
            </Typography>

            <IconButton
              size="small"
              aria-label="Dismiss workspace error"
              onClick={() =>
                setFeedback(null)
              }
            >
              <StatusIcon
                name="close"
                size={12}
              />
            </IconButton>
          </Stack>
        )}

        {/* Diagnostics popover */}

        {config.showDiagnostics && (
          <WorkspaceStatusDiagnosticsPopover
            anchorEl={diagnosticsAnchor}
            onClose={
              handleCloseDiagnostics
            }
            status={status}
            webgl={webgl}
            renderer={renderer}
            statistics={statistics}
            camera={camera}
            viewport={viewport}
            coordinates={coordinates}
            capabilities={capabilities}
          />
        )}
      </Box>
    );
  }
);

WorkspaceStatusBar.displayName =
  'WorkspaceStatusBar';

// ============================================================
// 24. CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspaceStatusBarConfig = (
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
        'Invalid status bar configuration.',
      ],

      warnings,
    };
  }

  if (
    !isFiniteNumber(
      config.maximumStatisticsAgeMs
    ) ||
    config.maximumStatisticsAgeMs < 1000 ||
    config.maximumStatisticsAgeMs > 60000
  ) {
    errors.push(
      'Invalid renderer statistics age limit.'
    );
  }

  if (
    config.enableGridToggle &&
    !config.showGrid
  ) {
    warnings.push(
      'Grid control is enabled but hidden.'
    );
  }

  if (
    config.enableSnappingToggle &&
    !config.showSnapping
  ) {
    warnings.push(
      'Snapping control is enabled but hidden.'
    );
  }

  if (
    config.enableConstructionPlaneToggle &&
    !config.showConstructionPlane
  ) {
    warnings.push(
      'Construction plane control is enabled but hidden.'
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
// 25. INTEGRATION DIAGNOSTICS
// ============================================================

export const getWorkspaceStatusBarDiagnostics = ({
  options = EMPTY_OBJECT,
  webglStatus = 'unknown',
  rendererStatistics = null,
} = EMPTY_OBJECT) => {
  const state =
    useWorkspaceStore.getState();

  const config =
    resolveWorkspaceStatusBarConfig(
      options
    );

  const validation =
    validateWorkspaceStatusBarConfig(
      config
    );

  const statistics =
    calculateWorkspaceStatusStatistics({
      objectsById:
        state.objectsById ??
        EMPTY_OBJECT,

      objectIds:
        state.objectIds ??
        EMPTY_ARRAY,

      selectedObjectIds:
        state.selectedObjectIds ??
        EMPTY_ARRAY,
    });

  const webgl =
    normalizeWorkspaceWebGLStatus(
      webglStatus
    );

  const renderer =
    normalizeWorkspaceRendererStatistics(
      rendererStatistics,
      {
        maximumAgeMs:
          config.maximumStatisticsAgeMs,
      }
    );

  const requiredActions = [
    'setGridVisibility',
    'setSnappingEnabled',
    'setConstructionPlaneVisibility',
    'undo',
    'redo',
  ];

  const actionAvailability =
    Object.fromEntries(
      requiredActions.map(
        (action) => [
          action,

          typeof state[action] ===
            'function',
        ]
      )
    );

  const errors = [
    ...validation.errors,
  ];

  const warnings = [
    ...validation.warnings,
  ];

  for (
    const action of requiredActions
  ) {
    if (
      !actionAvailability[action]
    ) {
      errors.push(
        `Missing workspace action: ${action}`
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

  if (
    statistics.staleObjects > 0
  ) {
    warnings.push(
      'Stale object registry identifiers detected.'
    );
  }

  if (
    statistics.staleSelections > 0
  ) {
    warnings.push(
      'Stale selection identifiers detected.'
    );
  }

  if (
    webgl.status === 'unknown'
  ) {
    warnings.push(
      'WebGL status has not been supplied by the viewport.'
    );
  }

  if (!renderer.available) {
    warnings.push(
      'Renderer statistics are unavailable.'
    );
  } else if (!renderer.fresh) {
    warnings.push(
      'Renderer statistics are stale or undated.'
    );
  }

  warnings.push(
    'WorkspacePage integration remains pending.'
  );

  warnings.push(
    'Existing store and provider contracts require local verification.'
  );

  return {
    version:
      WORKSPACE_STATUS_BAR_VERSION,

    status:
      errors.length > 0
        ? 'invalid'
        : 'warning',

    initialized:
      state.initialized === true,

    configuration:
      config,

    validation,

    activeTool:
      state.activeTool ?? null,

    viewport: {
      id:
        state.activeViewportId ??
        state.viewport?.id ??
        null,

      width:
        state.viewport?.width ??
        null,

      height:
        state.viewport?.height ??
        null,

      devicePixelRatio:
        state.viewport?.devicePixelRatio ??
        null,

      camera:
        resolveWorkspaceCameraStatus(
          state.viewport?.cameraType,
          state.viewport?.view
        ),
    },

    statistics,

    grid: {
      visible:
        state.grid?.visible === true,
    },

    snapping: {
      enabled:
        state.snapping?.enabled === true,
    },

    constructionPlane: {
      visible:
        state.constructionPlane?.visible === true,
    },

    history: {
      canUndo:
        selectCanUndo(state),

      canRedo:
        selectCanRedo(state),

      undoCount:
        selectUndoCount(state),

      redoCount:
        selectRedoCount(state),
    },

    coordinateSystem:
      state.coordinateSystem ??
      WORKSPACE_STATUS_BAR_COORDINATES,

    webgl,

    renderer,

    actions:
      actionAvailability,

    features: {
      workspaceStatus: true,
      activeToolStatus: true,
      viewportStatus: true,
      cameraStatus: true,
      objectStatistics: true,
      selectionStatistics: true,
      gridControl: true,
      snappingControl: true,
      constructionPlaneControl: true,
      coordinateSystemStatus: true,
      historyControls: true,
      webglStatusIntegration: true,
      optionalRendererStatistics: true,
      shortcutHints: true,
      diagnosticsPopover: true,
      centralizedTheme: true,
      keyboardAccessibility: true,
      responsiveOverflow: true,

      independentWorkspaceState: false,
      fabricatedRendererStatistics: false,
      rendererPolling: false,
      directThreeJsMutation: false,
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
// 26. DEFAULT EXPORT
// ============================================================

export default WorkspaceStatusBar;

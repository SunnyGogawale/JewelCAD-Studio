
// web/src/features/cad/components/WorkspaceToolbar.jsx

import {
  memo,
  useCallback,
  useMemo,
} from 'react';

import {
  Box,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';

import { useTheme } from '@mui/material/styles';

import {
  useWorkspaceStore,
  getSupportedWorkspaceTools,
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

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.2.3
 * CAD Workspace Toolbar
 *
 * Integration assumptions:
 * - Mounted inside WorkspaceProvider.
 * - Rendered through WorkspaceLayout's toolbar slot.
 * - Store tool identifiers are lowercase strings.
 * - setActiveTool is a synchronous workspace action.
 *
 * Existing repository files were unavailable for inspection.
 * Local source contracts, compilation and runtime integration
 * remain unverified.
 *
 * Advanced CAD modelling operations remain disabled.
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_TOOLBAR_VERSION = '1.0.0';

export const WORKSPACE_TOOLBAR_ORIENTATIONS =
  Object.freeze({
    VERTICAL: 'vertical',

    HORIZONTAL: 'horizontal',

    AUTO: 'auto',
  });

export const WORKSPACE_TOOLBAR_DEFAULTS =
  Object.freeze({
    orientation: 'auto',

    showGroupLabels: false,

    showAdvancedTools: true,

    showShortcutLabels: true,

    showWorkspaceControls: true,

    showToolStatus: true,

    compact: false,

    disabled: false,
  });

const EMPTY_OPTIONS = Object.freeze({});

const EMPTY_SX = Object.freeze({});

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
// 2. TOOL DEFINITIONS
// ============================================================

const createTool = ({
  id,

  label,

  icon,

  description,

  shortcutId = null,

  fallbackShortcut = null,

  capability = null,

  supported = true,

  previewOnly = false,

  type = 'tool',
}) =>
  Object.freeze({
    id,

    label,

    icon,

    description,

    shortcutId,

    fallbackShortcut,

    capability,

    supported,

    previewOnly,

    type,
  });

export const WORKSPACE_SELECTION_TOOLS =
  Object.freeze([
    createTool({
      id: 'select',

      label: 'Select',

      icon: 'select',

      description:
        'Select preview objects in the workspace.',

      shortcutId: 'select',

      fallbackShortcut: 'V',
    }),
  ]);

export const WORKSPACE_TRANSFORM_TOOLS =
  Object.freeze([
    createTool({
      id: 'move',

      label: 'Move',

      icon: 'move',

      description:
        'Activate the preview translation tool.',

      shortcutId: 'move',

      fallbackShortcut: 'G',
    }),

    createTool({
      id: 'rotate',

      label: 'Rotate',

      icon: 'rotate',

      description:
        'Activate the preview rotation tool.',

      shortcutId: 'rotate',

      fallbackShortcut: 'R',
    }),

    createTool({
      id: 'scale',

      label: 'Scale',

      icon: 'scale',

      description:
        'Activate the preview scaling tool.',

      shortcutId: 'scale',

      fallbackShortcut: 'S',
    }),
  ]);

export const WORKSPACE_NAVIGATION_TOOLS =
  Object.freeze([
    createTool({
      id: 'pan',

      label: 'Pan',

      icon: 'pan',

      description:
        'Activate viewport panning mode.',

      shortcutId: 'pan',

      fallbackShortcut: 'H',
    }),

    createTool({
      id: 'orbit',

      label: 'Orbit',

      icon: 'orbit',

      description:
        'Activate viewport orbit mode.',

      shortcutId: 'orbit',

      fallbackShortcut: 'O',
    }),

    createTool({
      id: 'zoom',

      label: 'Zoom',

      icon: 'zoom',

      description:
        'Activate viewport zoom mode.',

      shortcutId: 'zoom',

      fallbackShortcut: 'Z',
    }),
  ]);

export const WORKSPACE_ADVANCED_TOOLS =
  Object.freeze([
    createTool({
      id: 'sketch',

      label: 'Sketch',

      icon: 'sketch',

      description:
        'Exact CAD sketching is not enabled.',

      capability: 'exactCadModelling',

      supported: false,

      previewOnly: true,
    }),

    createTool({
      id: 'curve',

      label: 'Curve',

      icon: 'curve',

      description:
        'Parametric curve modelling is not enabled.',

      capability: 'exactCadModelling',

      supported: false,

      previewOnly: true,
    }),

    createTool({
      id: 'extrude',

      label: 'Extrude',

      icon: 'extrude',

      description:
        'Solid extrusion is not enabled.',

      capability: 'exactCadModelling',

      supported: false,

      previewOnly: true,
    }),

    createTool({
      id: 'revolve',

      label: 'Revolve',

      icon: 'revolve',

      description:
        'Solid revolution is not enabled.',

      capability: 'exactCadModelling',

      supported: false,

      previewOnly: true,
    }),

    createTool({
      id: 'boolean',

      label: 'Boolean',

      icon: 'boolean',

      description:
        'Boolean geometry operations are not enabled.',

      capability: 'exactCadModelling',

      supported: false,

      previewOnly: true,
    }),

    createTool({
      id: 'ring',

      label: 'Ring Builder',

      icon: 'ring',

      description:
        'Jewellery ring modelling is not enabled.',

      capability: 'exactCadModelling',

      supported: false,

      previewOnly: true,
    }),

    createTool({
      id: 'gemstone',

      label: 'Gemstone',

      icon: 'gemstone',

      description:
        'Gemstone modelling is not enabled.',

      capability: 'exactCadModelling',

      supported: false,

      previewOnly: true,
    }),
  ]);

export const WORKSPACE_CONTROL_TOOLS =
  Object.freeze([
    createTool({
      id: 'grid',

      label: 'Toggle Grid',

      icon: 'grid',

      description:
        'Show or hide the workspace grid.',

      shortcutId: 'toggleGrid',

      fallbackShortcut: 'Shift + G',

      type: 'control',
    }),

    createTool({
      id: 'snapping',

      label: 'Toggle Snapping',

      icon: 'snap',

      description:
        'Enable or disable workspace snapping.',

      shortcutId: 'toggleSnapping',

      fallbackShortcut: 'Shift + S',

      type: 'control',
    }),

    createTool({
      id: 'constructionPlane',

      label: 'Construction Plane',

      icon: 'plane',

      description:
        'Show or hide the construction plane.',

      shortcutId: 'toggleConstructionPlane',

      fallbackShortcut: 'Shift + P',

      type: 'control',
    }),
  ]);

// ============================================================
// 3. TOOL GROUPS
// ============================================================

const createGroup = (
  id,
  label,
  tools
) =>
  Object.freeze({
    id,

    label,

    tools,
  });

export const WORKSPACE_TOOLBAR_GROUPS =
  Object.freeze([
    createGroup(
      'selection',
      'Selection',
      WORKSPACE_SELECTION_TOOLS
    ),

    createGroup(
      'transform',
      'Transform',
      WORKSPACE_TRANSFORM_TOOLS
    ),

    createGroup(
      'navigation',
      'Navigation',
      WORKSPACE_NAVIGATION_TOOLS
    ),

    createGroup(
      'advanced',
      'CAD Modelling',
      WORKSPACE_ADVANCED_TOOLS
    ),

    createGroup(
      'controls',
      'Workspace Controls',
      WORKSPACE_CONTROL_TOOLS
    ),
  ]);

export const WORKSPACE_TOOLBAR_TOOLS =
  Object.freeze(
    WORKSPACE_TOOLBAR_GROUPS.flatMap(
      (group) => group.tools
    )
  );

const TOOL_REGISTRY = Object.freeze(
  Object.fromEntries(
    WORKSPACE_TOOLBAR_TOOLS.map(
      (tool) => [
        tool.id,
        tool,
      ]
    )
  )
);

// ============================================================
// 4. GENERAL UTILITIES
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
        '[JewelCAD] Toolbar callback failed:',
        error
      );
    }

    return undefined;
  }
};

const createActionResult = ({
  ok,

  toolId,

  code,

  changed = false,

  message = null,
}) => ({
  ok,

  toolId,

  code,

  changed,

  ...(typeof message === 'string'
    ? { message }
    : {}),
});

// ============================================================
// 5. CONFIGURATION
// ============================================================

export const resolveWorkspaceToolbarConfig = (
  options = EMPTY_OPTIONS
) => {
  const source =
    isPlainObject(options)
      ? options
      : EMPTY_OPTIONS;

  const orientations =
    Object.values(
      WORKSPACE_TOOLBAR_ORIENTATIONS
    );

  return Object.freeze({
    orientation:
      orientations.includes(
        source.orientation
      )
        ? source.orientation
        : 'auto',

    showGroupLabels:
      source.showGroupLabels === true,

    showAdvancedTools:
      source.showAdvancedTools !== false,

    showShortcutLabels:
      source.showShortcutLabels !== false,

    showWorkspaceControls:
      source.showWorkspaceControls !== false,

    showToolStatus:
      source.showToolStatus !== false,

    compact:
      source.compact === true,

    disabled:
      source.disabled === true,
  });
};

export const getWorkspaceToolbarTool = (
  toolId
) => {
  if (
    typeof toolId !== 'string' ||
    !Object.prototype.hasOwnProperty.call(
      TOOL_REGISTRY,
      toolId
    )
  ) {
    return null;
  }

  return TOOL_REGISTRY[toolId];
};

export const getWorkspaceToolbarGroups = (
  options = EMPTY_OPTIONS
) => {
  const config =
    resolveWorkspaceToolbarConfig(
      options
    );

  return WORKSPACE_TOOLBAR_GROUPS.filter(
    (group) => {
      if (
        group.id === 'advanced' &&
        !config.showAdvancedTools
      ) {
        return false;
      }

      if (
        group.id === 'controls' &&
        !config.showWorkspaceControls
      ) {
        return false;
      }

      return true;
    }
  );
};

// ============================================================
// 6. STORE SELECTORS
// ============================================================

const selectActiveTool = (state) =>
  typeof state.activeTool === 'string'
    ? state.activeTool
    : null;

const selectInitialized = (state) =>
  state.initialized === true;

const selectGridVisible = (state) =>
  state.grid?.visible === true;

const selectSnappingEnabled = (state) =>
  state.snapping?.enabled === true;

const selectConstructionPlaneVisible = (
  state
) =>
  state.constructionPlane?.visible === true;

const selectSelectionCount = (state) =>
  Array.isArray(
    state.selectedObjectIds
  )
    ? state.selectedObjectIds.length
    : 0;

const selectCapabilities = (state) =>
  state.capabilities;

// ============================================================
// 7. SUPPORTED TOOL RESOLUTION
// ============================================================

export const resolveSupportedToolbarTools =
  () => {
    try {
      const source =
        getSupportedWorkspaceTools();

      let entries = [];

      if (Array.isArray(source)) {
        entries = source;
      } else if (
        source instanceof Set
      ) {
        entries = [...source];
      } else if (
        isPlainObject(source)
      ) {
        entries =
          Object.entries(source)
            .filter(
              ([, value]) =>
                value === true ||
                typeof value === 'string' ||
                (
                  isPlainObject(value) &&
                  value.supported !== false
                )
            )
            .map(
              ([key, value]) =>
                typeof value === 'string'
                  ? value
                  : value?.id ??
                    value?.value ??
                    key
            );
      }

      const identifiers =
        entries
          .map((entry) => {
            if (
              typeof entry === 'string'
            ) {
              return entry;
            }

            if (
              entry?.supported === false ||
              entry?.enabled === false
            ) {
              return null;
            }

            return (
              entry?.id ??
              entry?.value ??
              entry?.name ??
              null
            );
          })
          .filter(
            (entry) =>
              typeof entry === 'string'
          );

      return Object.freeze([
        ...new Set(identifiers),
      ]);
    } catch {
      // Fail closed if the existing tool contract
      // cannot be resolved.

      return Object.freeze([]);
    }
  };

// ============================================================
// 8. TOOL AVAILABILITY
// ============================================================

export const resolveWorkspaceToolAvailability = ({
  tool,

  ready,

  supportedTools = [],

  capabilities,

  actions,
}) => {
  if (!tool) {
    return {
      available: false,

      reason: 'INVALID_TOOL',
    };
  }

  if (tool.previewOnly === true) {
    return ready
      ? {
          available: true,

          reason: 'PREVIEW_ONLY',
        }
      : {
          available: false,

          reason: 'WORKSPACE_NOT_READY',
        };
  }

  if (!tool.supported) {
    return {
      available: false,

      reason: 'FUTURE_PHASE',
    };
  }

  if (!ready) {
    return {
      available: false,

      reason: 'WORKSPACE_NOT_READY',
    };
  }

  if (
    tool.capability &&
    capabilities?.[tool.capability] !== true
  ) {
    return {
      available: false,

      reason: 'CAPABILITY_DISABLED',
    };
  }

  if (tool.type === 'tool') {
    if (
      !supportedTools.includes(
        tool.id
      )
    ) {
      return {
        available: false,

        reason: 'UNSUPPORTED_TOOL',
      };
    }

    if (
      typeof actions?.setActiveTool !==
      'function'
    ) {
      return {
        available: false,

        reason: 'ACTION_UNAVAILABLE',
      };
    }
  }

  if (tool.type === 'control') {
    const controlActions = {
      grid: 'setGridVisibility',

      snapping: 'setSnappingEnabled',

      constructionPlane:
        'setConstructionPlaneVisibility',
    };

    const controlCapabilities = {
      grid: 'gridControls',

      snapping: 'snapping',

      constructionPlane:
        'constructionPlanes',
    };

    const action =
      controlActions[tool.id];

    const capability =
      controlCapabilities[tool.id];

    if (
      capability &&
      capabilities?.[capability] === false
    ) {
      return {
        available: false,

        reason: 'CAPABILITY_DISABLED',
      };
    }

    if (
      !action ||
      typeof actions?.[action] !==
        'function'
    ) {
      return {
        available: false,

        reason: 'ACTION_UNAVAILABLE',
      };
    }
  }

  return {
    available: true,

    reason: null,
  };
};

const getUnavailableMessage = (
  reason
) => {
  const messages = {
    INVALID_TOOL:
      'Invalid workspace tool.',

    FUTURE_PHASE:
      'Available in a future CAD development phase.',

    PREVIEW_ONLY:
      'Preview only. CAD geometry will not change.',

    WORKSPACE_NOT_READY:
      'Workspace is not ready.',

    CAPABILITY_DISABLED:
      'This workspace capability is disabled.',

    UNSUPPORTED_TOOL:
      'Tool is not supported by the workspace store.',

    ACTION_UNAVAILABLE:
      'Required workspace action is unavailable.',
  };

  return (
    messages[reason] ??
    'Tool is unavailable.'
  );
};

// ============================================================
// 9. SHORTCUT RESOLUTION
// ============================================================

export const resolveToolbarShortcutLabel = (
  tool
) => {
  if (!tool) {
    return '';
  }

  const candidates = [
    tool.shortcutId,

    tool.id,

    `tool.${tool.id}`,

    `tool-${tool.id}`,

    `workspace.${tool.id}`,
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      const label =
        getWorkspaceShortcutLabel(
          candidate
        );

      if (
        typeof label === 'string' &&
        label.trim()
      ) {
        return label;
      }
    } catch {
      // Try the next identifier.
    }
  }

  return tool.fallbackShortcut ?? '';
};

// ============================================================
// 10. SVG ICONS
// ============================================================

const ToolbarIcon = memo(
  function ToolbarIcon({
    name,

    size = 21,
  }) {
    const icons = {
      select: (
        <path d="m5 3 14 10-7 1-3 7L5 3Z" />
      ),

      move: (
        <>
          <path d="M12 3v18M3 12h18" />
          <path d="m9 6 3-3 3 3" />
          <path d="m9 18 3 3 3-3" />
          <path d="m6 9-3 3 3 3" />
          <path d="m18 9 3 3-3 3" />
        </>
      ),

      rotate: (
        <>
          <path d="M20 10a8 8 0 1 0-2 8" />
          <path d="M20 4v6h-6" />
        </>
      ),

      scale: (
        <>
          <rect
            x="3"
            y="11"
            width="10"
            height="10"
            rx="1"
          />
          <path d="M13 3h8v8" />
          <path d="m21 3-9 9" />
        </>
      ),

      pan: (
        <>
          <path d="M8 13V5a1.5 1.5 0 0 1 3 0v6" />
          <path d="M11 11V3a1.5 1.5 0 0 1 3 0v8" />
          <path d="M14 11V5a1.5 1.5 0 0 1 3 0v7" />
          <path d="M17 12V8a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a7 7 0 0 1-5-2l-4-5a2 2 0 0 1 3-2l2 2" />
        </>
      ),

      orbit: (
        <>
          <circle cx="12" cy="12" r="3" />
          <ellipse
            cx="12"
            cy="12"
            rx="10"
            ry="5"
            transform="rotate(-35 12 12)"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="10"
            ry="5"
            transform="rotate(35 12 12)"
          />
        </>
      ),

      zoom: (
        <>
          <circle cx="10" cy="10" r="6" />
          <path d="m15 15 6 6" />
          <path d="M7 10h6M10 7v6" />
        </>
      ),

      sketch: (
        <>
          <path d="m4 17 12-12 3 3L7 20H4v-3Z" />
          <path d="m13 8 3 3" />
          <path d="M11 20h10" />
        </>
      ),

      curve: (
        <>
          <path d="M4 19C5 3 19 21 20 5" />
          <circle cx="4" cy="19" r="2" />
          <circle cx="20" cy="5" r="2" />
          <path d="M4 17V9M20 7v8" />
        </>
      ),

      extrude: (
        <>
          <path d="m4 12 8-4 8 4-8 4-8-4Z" />
          <path d="M4 12v5l8 4 8-4v-5" />
          <path d="M12 16v5" />
          <path d="M12 8V2" />
          <path d="m9 5 3-3 3 3" />
        </>
      ),

      revolve: (
        <>
          <ellipse cx="12" cy="12" rx="8" ry="4" />
          <path d="M12 2v20" />
          <path d="M5 7a9 9 0 0 1 14 0" />
          <path d="m16 7 3 1 1-3" />
        </>
      ),

      boolean: (
        <>
          <circle cx="9" cy="12" r="6" />
          <circle cx="15" cy="12" r="6" />
          <path d="M12 7v10" />
        </>
      ),

      ring: (
        <>
          <circle cx="12" cy="14" r="7" />
          <path d="m8 6 2-3h4l2 3-4 4-4-4Z" />
        </>
      ),

      gemstone: (
        <>
          <path d="m3 8 4-5h10l4 5-9 13L3 8Z" />
          <path d="M3 8h18" />
          <path d="m7 3 5 18 5-18" />
        </>
      ),

      grid: (
        <>
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="1"
          />
          <path d="M9 3v18M15 3v18" />
          <path d="M3 9h18M3 15h18" />
        </>
      ),

      snap: (
        <>
          <path d="M5 4v9a7 7 0 0 0 14 0V4h-4v9a3 3 0 0 1-6 0V4H5Z" />
          <path d="M5 8h4M15 8h4" />
        </>
      ),

      plane: (
        <>
          <path d="m3 12 9-5 9 5-9 5-9-5Z" />
          <path d="M12 3v18" />
          <path d="m9 6 3-3 3 3" />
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
    };

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {icons[name] ?? icons.select}
      </svg>
    );
  }
);

// ============================================================
// 11. TOOLTIP CONTENT
// ============================================================

const ToolbarTooltip = memo(
  function ToolbarTooltip({
    tool,

    shortcut,

    availability,

    active,
  }) {
    return (
      <Box
        sx={{
          maxWidth: 230,

          py: 0.5,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1.5}
        >
          <Typography
            variant="body2"
            fontWeight={600}
            color="inherit"
          >
            {tool.label}
          </Typography>

          {shortcut &&
            tool.supported && (
              <Box
                component="kbd"
                sx={{
                  px: 0.75,

                  py: 0.25,

                  fontSize: 10,

                  border: '1px solid',

                  borderColor:
                    'currentColor',

                  borderRadius: '4px',

                  whiteSpace: 'nowrap',

                  fontFamily: 'inherit',
                }}
              >
                {shortcut}
              </Box>
            )}
        </Stack>

        <Typography
          variant="caption"
          color="inherit"
          sx={{
            display: 'block',

            mt: 0.5,

            opacity: 0.85,
          }}
        >
          {tool.description}
        </Typography>

        {tool.previewOnly === true && (
          <Typography
            variant="caption"
            color="inherit"
            sx={{
              display: 'block',

              mt: 0.75,

              fontWeight: 600,
            }}
          >
            {getUnavailableMessage('PREVIEW_ONLY')}
          </Typography>
        )}

        {!availability.available && (
          <Typography
            variant="caption"
            color="inherit"
            sx={{
              display: 'block',

              mt: 0.75,

              fontWeight: 600,
            }}
          >
            {getUnavailableMessage(
              availability.reason
            )}
          </Typography>
        )}

        {active &&
          availability.available && (
            <Typography
              variant="caption"
              color="inherit"
              sx={{
                display: 'block',

                mt: 0.5,
              }}
            >
              Currently active
            </Typography>
          )}
      </Box>
    );
  }
);

// ============================================================
// 12. TOOL BUTTON STYLES
// ============================================================

export const createWorkspaceToolbarButtonSx = ({
  tokens,

  active = false,

  compact = false,

  orientation = 'vertical',
}) => {
  const horizontal =
    orientation === 'horizontal';

  const buttonSize =
    compact
      ? 34
      : horizontal
        ? 42
        : 40;

  const radius =
    getToken(
      tokens,
      'radius.medium',
      8
    );

  return {
    position: 'relative',

    width: buttonSize,

    height: buttonSize,

    minWidth: buttonSize,

    flexShrink: 0,

    borderRadius:
      typeof radius === 'number'
        ? `${radius}px`
        : radius,

    color:
      active
        ? 'primary.main'
        : 'text.secondary',

    backgroundColor:
      active
        ? 'action.selected'
        : 'transparent',

    border: '1px solid',

    borderColor:
      active
        ? 'primary.main'
        : 'transparent',

    transition:
      getToken(
        tokens,
        'transitions.reducedMotion',
        false
      )
        ? 'none'
        : 'background-color 120ms ease, color 120ms ease, border-color 120ms ease',

    '&:hover': {
      color: 'primary.main',

      backgroundColor:
        'action.hover',

      borderColor:
        active
          ? 'primary.main'
          : 'divider',
    },

    '&.Mui-disabled': {
      color:
        'text.disabled',

      borderColor:
        'transparent',

      backgroundColor:
        'transparent',
    },

    '&:focus-visible': {
      outline: '2px solid',

      outlineColor:
        'primary.main',

      outlineOffset: 2,
    },

    '&::after': {
      content:
        active
          ? '""'
          : 'none',

      position: 'absolute',

      backgroundColor:
        'primary.main',

      borderRadius: '4px',

      ...(horizontal
        ? {
            bottom: 2,

            left: '30%',

            right: '30%',

            height: 2,
          }
        : {
            left: 2,

            top: '30%',

            bottom: '30%',

            width: 2,
          }),
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  };
};

// ============================================================
// 13. TOOL BUTTON COMPONENT
// ============================================================

const WorkspaceToolButton = memo(
  function WorkspaceToolButton({
    tool,

    active,

    availability,

    shortcut,

    compact,

    orientation,

    tokens,

    onActivate,
  }) {
    const handleClick =
      useCallback(() => {
        if (
          availability.available
        ) {
          onActivate(tool.id);
        }
      }, [
        availability.available,
        onActivate,
        tool.id,
      ]);

    const buttonSx =
      useMemo(
        () =>
          createWorkspaceToolbarButtonSx({
            tokens,

            active,

            compact,

            orientation,
          }),
        [
          tokens,
          active,
          compact,
          orientation,
        ]
      );

    const label = [
      tool.label,

      shortcut
        ? `Shortcut: ${shortcut}`
        : null,

      tool.previewOnly === true
        ? getUnavailableMessage('PREVIEW_ONLY')
        : null,

      !availability.available
        ? getUnavailableMessage(
            availability.reason
          )
        : null,
    ]
      .filter(Boolean)
      .join('. ');

    return (
      <Tooltip
        title={
          <ToolbarTooltip
            tool={tool}
            shortcut={shortcut}
            availability={availability}
            active={active}
          />
        }
        placement={
          orientation === 'horizontal'
            ? 'top'
            : 'right'
        }
        arrow
        enterDelay={300}
      >
        <Box
          component="span"
          sx={{
            display: 'inline-flex',

            flexShrink: 0,

            position: 'relative',
          }}
        >
          <IconButton
            disabled={
              !availability.available
            }
            onClick={handleClick}
            aria-label={label}
            aria-pressed={
              tool.supported
                ? active
                : undefined
            }
            data-workspace-tool={tool.id}
            data-workspace-tool-active={
              active
                ? 'true'
                : 'false'
            }
            data-workspace-tool-supported={
              tool.supported
                ? 'true'
                : 'false'
            }
            data-workspace-focus="preserve"
            sx={buttonSx}
          >
            <ToolbarIcon
              name={tool.icon}
              size={
                compact
                  ? 18
                  : 21
              }
            />

            {!tool.supported && tool.previewOnly !== true && (
              <Box
                aria-hidden="true"
                sx={{
                  position: 'absolute',

                  bottom: 2,

                  right: 2,

                  display: 'flex',

                  color: 'text.disabled',

                  backgroundColor:
                    'background.paper',

                  borderRadius: '3px',
                }}
              >
                <ToolbarIcon
                  name="lock"
                  size={10}
                />
              </Box>
            )}
          </IconButton>
        </Box>
      </Tooltip>
    );
  }
);

// ============================================================
// 14. TOOL GROUP COMPONENT
// ============================================================

const WorkspaceToolGroup = memo(
  function WorkspaceToolGroup({
    group,

    activeTool,

    controlStates,

    availabilityById,

    shortcutLabels,

    config,

    orientation,

    tokens,

    onActivate,
  }) {
    const horizontal =
      orientation === 'horizontal';

    return (
      <Stack
        role="group"
        aria-label={group.label}
        direction={
          horizontal
            ? 'row'
            : 'column'
        }
        alignItems="center"
        spacing={
          config.compact
            ? 0.25
            : 0.5
        }
        sx={{
          flexShrink: 0,

          minWidth: 0,
        }}
      >
        {config.showGroupLabels &&
          !horizontal && (
            <Tooltip
              title={group.label}
              placement="right"
            >
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  fontSize: 8,

                  fontWeight: 600,

                  textTransform:
                    'uppercase',

                  textAlign: 'center',

                  maxWidth: '100%',

                  overflow: 'hidden',

                  textOverflow:
                    'ellipsis',

                  whiteSpace: 'nowrap',
                }}
              >
                {group.label}
              </Typography>
            </Tooltip>
          )}

        {group.tools.map(
          (tool) => {
            const active =
              tool.type === 'control'
                ? controlStates[
                    tool.id
                  ] === true
                : activeTool === tool.id;

            return (
              <WorkspaceToolButton
                key={tool.id}
                tool={tool}
                active={active}
                availability={
                  availabilityById[
                    tool.id
                  ]
                }
                shortcut={
                  shortcutLabels[
                    tool.id
                  ]
                }
                compact={
                  config.compact
                }
                orientation={
                  orientation
                }
                tokens={tokens}
                onActivate={
                  onActivate
                }
              />
            );
          }
        )}
      </Stack>
    );
  }
);

// ============================================================
// 15. ROOT TOOLBAR STYLES
// ============================================================

export const createWorkspaceToolbarRootSx = ({
  tokens,

  orientation,

  compact,
}) => {
  const horizontal =
    orientation === 'horizontal';

  return {
    width: '100%',

    height: '100%',

    minWidth: 0,

    minHeight: 0,

    display: 'flex',

    flexDirection:
      horizontal
        ? 'row'
        : 'column',

    alignItems: 'center',

    boxSizing: 'border-box',

    backgroundColor:
      'background.paper',

    color:
      'text.primary',

    overflow: 'hidden',

    p:
      compact
        ? 0.5
        : 0.75,

    gap: 0.75,

    fontFamily:
      getToken(
        tokens,
        'typography.fontFamily',
        'inherit'
      ),
  };
};

const createScrollableToolbarSx = (
  orientation
) => {
  const horizontal =
    orientation === 'horizontal';

  return {
    display: 'flex',

    flexDirection:
      horizontal
        ? 'row'
        : 'column',

    alignItems: 'center',

    flex: '1 1 auto',

    minHeight: 0,

    minWidth: 0,

    width: '100%',

    gap: 0.75,

    overflowX:
      horizontal
        ? 'auto'
        : 'hidden',

    overflowY:
      horizontal
        ? 'hidden'
        : 'auto',

    scrollbarWidth: 'thin',

    scrollbarColor:
      'auto',

    overscrollBehavior:
      'contain',

    '&::-webkit-scrollbar': {
      width: 4,

      height: 4,
    },

    '&::-webkit-scrollbar-thumb': {
      backgroundColor:
        'action.disabled',

      borderRadius: 4,
    },

    '&::-webkit-scrollbar-track': {
      backgroundColor:
        'transparent',
    },
  };
};

// ============================================================
// 16. ACTIVE TOOL STATUS
// ============================================================

const WorkspaceToolbarStatus = memo(
  function WorkspaceToolbarStatus({
    activeTool,

    ready,

    selectionCount,

    orientation,
  }) {
    const tool =
      getWorkspaceToolbarTool(
        activeTool
      );

    const label =
      ready
        ? tool?.label ??
          'No active tool'
        : 'Not ready';

    return (
      <Tooltip
        title={
          `${label} · ${selectionCount} selected`
        }
        placement={
          orientation === 'horizontal'
            ? 'top'
            : 'right'
        }
      >
        <Stack
          role="status"
          aria-label={
            `Active tool: ${label}. ${selectionCount} selected objects.`
          }
          direction={
            orientation === 'horizontal'
              ? 'row'
              : 'column'
          }
          alignItems="center"
          spacing={0.5}
          sx={{
            flexShrink: 0,

            minWidth: 0,

            px: 0.5,

            py: 0.75,
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              width: 6,

              height: 6,

              borderRadius: '50%',

              backgroundColor:
                ready
                  ? 'success.main'
                  : 'warning.main',
            }}
          />

          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{
              fontSize: 9,

              maxWidth: 48,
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
// 17. MAIN WORKSPACE TOOLBAR
// ============================================================

export const WorkspaceToolbar = memo(
  function WorkspaceToolbar({
    options = EMPTY_OPTIONS,

    disabled = false,

    className,

    sx = EMPTY_SX,

    onToolChange,

    onAction,

    onActionError,
  }) {
    // --------------------------------------------------------
    // Centralized theme and workspace context
    // --------------------------------------------------------

    const theme =
      useTheme();

    const tokens =
      useWorkspaceTokens();

    const workspace =
      useWorkspaceContext();

    const actions =
      useWorkspaceActions();

    const isMobile =
      useMediaQuery(
        theme.breakpoints.down('sm')
      );

    const config =
      useMemo(
        () =>
          resolveWorkspaceToolbarConfig(
            options
          ),
        [options]
      );

    const orientation =
      config.orientation === 'auto'
        ? isMobile
          ? 'horizontal'
          : 'vertical'
        : config.orientation;

    const horizontal =
      orientation === 'horizontal';

    // --------------------------------------------------------
    // Optimized store subscriptions
    // --------------------------------------------------------

    const activeTool =
      useWorkspaceStore(
        selectActiveTool
      );

    const initialized =
      useWorkspaceStore(
        selectInitialized
      );

    const gridVisible =
      useWorkspaceStore(
        selectGridVisible
      );

    const snappingEnabled =
      useWorkspaceStore(
        selectSnappingEnabled
      );

    const constructionPlaneVisible =
      useWorkspaceStore(
        selectConstructionPlaneVisible
      );

    const selectionCount =
      useWorkspaceStore(
        selectSelectionCount
      );

    const capabilities =
      useWorkspaceStore(
        selectCapabilities
      );

    const ready =
      workspace.enabled === true &&
      workspace.ready === true &&
      initialized &&
      !disabled &&
      !config.disabled;

    // --------------------------------------------------------
    // Supported tools
    // --------------------------------------------------------

    const supportedTools =
      useMemo(
        () =>
          resolveSupportedToolbarTools(),
        [capabilities]
      );

    const groups =
      useMemo(
        () =>
          getWorkspaceToolbarGroups(
            config
          ),
        [config]
      );

    // --------------------------------------------------------
    // Workspace control states
    // --------------------------------------------------------

    const controlStates =
      useMemo(
        () => ({
          grid:
            gridVisible,

          snapping:
            snappingEnabled,

          constructionPlane:
            constructionPlaneVisible,
        }),
        [
          gridVisible,
          snappingEnabled,
          constructionPlaneVisible,
        ]
      );

    // --------------------------------------------------------
    // Tool availability
    // --------------------------------------------------------

    const availabilityById =
      useMemo(
        () =>
          Object.fromEntries(
            WORKSPACE_TOOLBAR_TOOLS.map(
              (tool) => [
                tool.id,

                resolveWorkspaceToolAvailability({
                  tool,

                  ready,

                  supportedTools,

                  capabilities,

                  actions,
                }),
              ]
            )
          ),
        [
          ready,
          supportedTools,
          capabilities,
          actions,
        ]
      );

    // --------------------------------------------------------
    // Keyboard shortcut labels
    // --------------------------------------------------------

    const shortcutLabels =
      useMemo(
        () =>
          Object.fromEntries(
            WORKSPACE_TOOLBAR_TOOLS.map(
              (tool) => [
                tool.id,

                config.showShortcutLabels
                  ? resolveToolbarShortcutLabel(
                      tool
                    )
                  : '',
              ]
            )
          ),
        [config.showShortcutLabels]
      );

    // --------------------------------------------------------
    // Centralized action notifications
    // --------------------------------------------------------

    const notifyAction =
      useCallback(
        (result) => {
          safeInvoke(
            onAction,
            result
          );

          if (
            result?.ok === false
          ) {
            safeInvoke(
              onActionError,
              result
            );
          }

          return result;
        },
        [
          onAction,
          onActionError,
        ]
      );

    // --------------------------------------------------------
    // Active tool execution
    // --------------------------------------------------------

    const executeToolAction =
      useCallback(
        (toolId) => {
          const tool =
            getWorkspaceToolbarTool(
              toolId
            );

          const state =
            useWorkspaceStore.getState();

          const currentAvailability =
            resolveWorkspaceToolAvailability({
              tool,

              ready:
                ready &&
                state.initialized === true,

              supportedTools:
                resolveSupportedToolbarTools(),

              capabilities:
                state.capabilities,

              actions,
            });

          if (
            !currentAvailability.available
          ) {
            return notifyAction(
              createActionResult({
                ok: false,

                toolId,

                code:
                  currentAvailability.reason,
              })
            );
          }

          if (tool.previewOnly === true) {
            return notifyAction(
              createActionResult({
                ok: false,

                toolId,

                code: 'PREVIEW_ONLY',

                message:
                  `${tool.label} is preview-only. CAD geometry remains unchanged.`,
              })
            );
          }

          if (
            tool.type !== 'tool'
          ) {
            return notifyAction(
              createActionResult({
                ok: false,

                toolId,

                code: 'INVALID_TOOL_TYPE',
              })
            );
          }

          const previousTool =
            state.activeTool;

          if (
            previousTool === toolId
          ) {
            return notifyAction(
              createActionResult({
                ok: true,

                toolId,

                code: 'ALREADY_ACTIVE',
              })
            );
          }

          try {
            const result =
              actions.setActiveTool(
                toolId
              );

            if (
              result === false ||
              result?.ok === false
            ) {
              return notifyAction(
                createActionResult({
                  ok: false,

                  toolId,

                  code:
                    result?.code ??
                    'TOOL_REJECTED',
                })
              );
            }

            const currentTool =
              useWorkspaceStore
                .getState()
                .activeTool;

            if (
              currentTool !== toolId
            ) {
              return notifyAction(
                createActionResult({
                  ok: false,

                  toolId,

                  code: 'TOOL_NOT_UPDATED',
                })
              );
            }

            safeInvoke(
              onToolChange,
              {
                previousTool,

                activeTool:
                  currentTool,
              }
            );

            return notifyAction(
              createActionResult({
                ok: true,

                toolId,

                code: 'SUCCESS',

                changed: true,
              })
            );
          } catch (error) {
            if (import.meta.env?.DEV) {
              console.error(
                '[JewelCAD] Tool activation failed:',
                error
              );
            }

            return notifyAction(
              createActionResult({
                ok: false,

                toolId,

                code: 'TOOL_ACTION_FAILED',
              })
            );
          }
        },
        [
          ready,
          actions,
          notifyAction,
          onToolChange,
        ]
      );

    // --------------------------------------------------------
    // Workspace control execution
    // --------------------------------------------------------

    const executeControlAction =
      useCallback(
        (toolId) => {
          const tool =
            getWorkspaceToolbarTool(
              toolId
            );

          const state =
            useWorkspaceStore.getState();

          const availability =
            resolveWorkspaceToolAvailability({
              tool,

              ready:
                ready &&
                state.initialized === true,

              supportedTools:
                resolveSupportedToolbarTools(),

              capabilities:
                state.capabilities,

              actions,
            });

          if (
            !availability.available
          ) {
            return notifyAction(
              createActionResult({
                ok: false,

                toolId,

                code:
                  availability.reason,
              })
            );
          }

          if (
            tool.type !== 'control'
          ) {
            return notifyAction(
              createActionResult({
                ok: false,

                toolId,

                code: 'INVALID_CONTROL_TYPE',
              })
            );
          }

          const controls = {
            grid: {
              current:
                selectGridVisible(
                  state
                ),

              action:
                actions.setGridVisibility,

              selector:
                selectGridVisible,
            },

            snapping: {
              current:
                selectSnappingEnabled(
                  state
                ),

              action:
                actions.setSnappingEnabled,

              selector:
                selectSnappingEnabled,
            },

            constructionPlane: {
              current:
                selectConstructionPlaneVisible(
                  state
                ),

              action:
                actions.setConstructionPlaneVisibility,

              selector:
                selectConstructionPlaneVisible,
            },
          };

          const control =
            controls[toolId];

          if (
            !control ||
            typeof control.action !==
              'function'
          ) {
            return notifyAction(
              createActionResult({
                ok: false,

                toolId,

                code: 'ACTION_UNAVAILABLE',
              })
            );
          }

          try {
            const nextValue =
              !control.current;

            const result =
              control.action(
                nextValue
              );

            if (
              result === false ||
              result?.ok === false
            ) {
              return notifyAction(
                createActionResult({
                  ok: false,

                  toolId,

                  code:
                    result?.code ??
                    'CONTROL_REJECTED',
                })
              );
            }

            const currentValue =
              control.selector(
                useWorkspaceStore.getState()
              );

            if (
              currentValue !== nextValue
            ) {
              return notifyAction(
                createActionResult({
                  ok: false,

                  toolId,

                  code: 'CONTROL_NOT_UPDATED',
                })
              );
            }

            return notifyAction({
              ...createActionResult({
                ok: true,

                toolId,

                code: 'SUCCESS',

                changed: true,
              }),

              value:
                currentValue,
            });
          } catch (error) {
            if (import.meta.env?.DEV) {
              console.error(
                '[JewelCAD] Workspace control failed:',
                error
              );
            }

            return notifyAction(
              createActionResult({
                ok: false,

                toolId,

                code: 'CONTROL_ACTION_FAILED',
              })
            );
          }
        },
        [
          ready,
          actions,
          notifyAction,
        ]
      );

    // --------------------------------------------------------
    // Unified toolbar action dispatcher
    // --------------------------------------------------------

    const handleActivate =
      useCallback(
        (toolId) => {
          const tool =
            getWorkspaceToolbarTool(
              toolId
            );

          if (!tool) {
            return notifyAction(
              createActionResult({
                ok: false,

                toolId,

                code: 'INVALID_TOOL',
              })
            );
          }

          if (
            tool.type === 'control'
          ) {
            return executeControlAction(
              toolId
            );
          }

          return executeToolAction(
            toolId
          );
        },
        [
          executeToolAction,
          executeControlAction,
          notifyAction,
        ]
      );

    // --------------------------------------------------------
    // Responsive styles
    // --------------------------------------------------------

    const rootSx =
      useMemo(
        () => [
          createWorkspaceToolbarRootSx({
            tokens,

            orientation,

            compact:
              config.compact,
          }),

          ...normalizeSx(sx),
        ],
        [
          tokens,
          orientation,
          config.compact,
          sx,
        ]
      );

    const scrollableSx =
      useMemo(
        () =>
          createScrollableToolbarSx(
            orientation
          ),
        [orientation]
      );

    // --------------------------------------------------------
    // Main toolbar rendering
    // --------------------------------------------------------

    return (
      <Box
        component="section"
        role="region"
        aria-label="CAD workspace tools"
        aria-disabled={!ready}
        className={className}
        data-workspace-toolbar="true"
        data-workspace-toolbar-orientation={
          orientation
        }
        data-workspace-toolbar-ready={
          ready
            ? 'true'
            : 'false'
        }
        sx={rootSx}
      >
        <Box
          sx={scrollableSx}
        >
          {groups.map(
            (group, index) => (
              <Stack
                key={group.id}
                direction={
                  horizontal
                    ? 'row'
                    : 'column'
                }
                alignItems="center"
                spacing={0.75}
                sx={{
                  flexShrink: 0,

                  minWidth: 0,

                  width:
                    horizontal
                      ? 'auto'
                      : '100%',
                }}
              >
                {index > 0 && (
                  <Divider
                    orientation={
                      horizontal
                        ? 'vertical'
                        : 'horizontal'
                    }
                    flexItem
                    sx={{
                      borderColor:
                        'divider',

                      ...(horizontal
                        ? {
                            mx: 0.25,
                          }
                        : {
                            width: '75%',

                            alignSelf:
                              'center',

                            my: 0.25,
                          }),
                    }}
                  />
                )}

                <WorkspaceToolGroup
                  group={group}
                  activeTool={activeTool}
                  controlStates={
                    controlStates
                  }
                  availabilityById={
                    availabilityById
                  }
                  shortcutLabels={
                    shortcutLabels
                  }
                  config={config}
                  orientation={
                    orientation
                  }
                  tokens={tokens}
                  onActivate={
                    handleActivate
                  }
                />
              </Stack>
            )
          )}
        </Box>

        {config.showToolStatus && (
          <>
            <Divider
              orientation={
                horizontal
                  ? 'vertical'
                  : 'horizontal'
              }
              flexItem
            />

            <WorkspaceToolbarStatus
              activeTool={activeTool}
              ready={ready}
              selectionCount={
                selectionCount
              }
              orientation={
                orientation
              }
            />
          </>
        )}
      </Box>
    );
  }
);

WorkspaceToolbar.displayName =
  'WorkspaceToolbar';

// ============================================================
// 18. TOOLBAR VALIDATION
// ============================================================

export const validateWorkspaceToolbarConfig = (
  config
) => {
  const errors = [];

  const warnings = [];

  if (!isPlainObject(config)) {
    return {
      valid: false,

      status: 'invalid',

      errors: [
        'Invalid toolbar configuration.',
      ],

      warnings,
    };
  }

  if (
    !Object.values(
      WORKSPACE_TOOLBAR_ORIENTATIONS
    ).includes(config.orientation)
  ) {
    errors.push(
      'Invalid toolbar orientation.'
    );
  }

  const booleanOptions = [
    'showGroupLabels',

    'showAdvancedTools',

    'showShortcutLabels',

    'showWorkspaceControls',

    'showToolStatus',

    'compact',

    'disabled',
  ];

  for (const option of booleanOptions) {
    if (
      typeof config[option] !== 'boolean'
    ) {
      errors.push(
        `Invalid toolbar option: ${option}`
      );
    }
  }

  const identifiers =
    WORKSPACE_TOOLBAR_TOOLS.map(
      (tool) => tool.id
    );

  if (
    new Set(identifiers).size !==
    identifiers.length
  ) {
    errors.push(
      'Duplicate toolbar tool identifiers.'
    );
  }

  for (
    const tool of
    WORKSPACE_ADVANCED_TOOLS
  ) {
    if (
      tool.supported !== false ||
      tool.previewOnly !== true
    ) {
      errors.push(
        `Advanced CAD tool must remain preview-only: ${tool.id}`
      );
    }
  }

  if (
    config.orientation === 'auto'
  ) {
    warnings.push(
      'Automatic orientation requires a compatible responsive WorkspaceLayout slot.'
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
// 19. INTEGRATION DIAGNOSTICS
// ============================================================

export const getWorkspaceToolbarDiagnostics = (
  options = EMPTY_OPTIONS
) => {
  const config =
    resolveWorkspaceToolbarConfig(
      options
    );

  const validation =
    validateWorkspaceToolbarConfig(
      config
    );

  const errors = [
    ...validation.errors,
  ];

  const warnings = [
    ...validation.warnings,
  ];

  const supportedTools =
    resolveSupportedToolbarTools();

  let workspace = null;

  let tools = [];

  try {
    const state =
      useWorkspaceStore.getState();

    const requiredActions = [
      'setActiveTool',

      'setGridVisibility',

      'setSnappingEnabled',

      'setConstructionPlaneVisibility',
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

    for (
      const [action, available] of
      Object.entries(
        actionAvailability
      )
    ) {
      if (!available) {
        errors.push(
          `Required workspace action unavailable: ${action}`
        );
      }
    }

    workspace = {
      initialized:
        state.initialized === true,

      activeTool:
        selectActiveTool(state),

      selectionCount:
        selectSelectionCount(state),

      gridVisible:
        selectGridVisible(state),

      snappingEnabled:
        selectSnappingEnabled(state),

      constructionPlaneVisible:
        selectConstructionPlaneVisible(
          state
        ),

      revision:
        state.revision ?? null,

      actions:
        actionAvailability,
    };

    tools =
      WORKSPACE_TOOLBAR_TOOLS.map(
        (tool) => ({
          id:
            tool.id,

          label:
            tool.label,

          type:
            tool.type,

          supported:
            tool.supported,

          shortcut:
            resolveToolbarShortcutLabel(
              tool
            ),

          availability:
            resolveWorkspaceToolAvailability({
              tool,

              ready:
                state.initialized === true &&
                !config.disabled,

              supportedTools,

              capabilities:
                state.capabilities,

              actions:
                state,
            }),
        })
      );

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

    const expectedTools = [
      ...WORKSPACE_SELECTION_TOOLS,

      ...WORKSPACE_TRANSFORM_TOOLS,

      ...WORKSPACE_NAVIGATION_TOOLS,
    ];

    for (
      const tool of expectedTools
    ) {
      if (
        !supportedTools.includes(
          tool.id
        )
      ) {
        warnings.push(
          `Store tool identifier requires verification: ${tool.id}`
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
    'Active tools currently represent workspace state only. Actual viewport interaction requires subsequent implementation.'
  );

  warnings.push(
    'Grid, snapping and construction plane controls update state only until their rendering and interaction modules are integrated.'
  );

  warnings.push(
    'Advanced CAD modelling tools are exposed as preview-only controls; geometry execution remains disabled.'
  );

  warnings.push(
    'All five unresolved Phase 3 steps remain deferred.'
  );

  return {
    version:
      WORKSPACE_TOOLBAR_VERSION,

    status:
      errors.length > 0
        ? 'invalid'
        : 'warning',

    configuration:
      config,

    validation,

    workspace,

    supportedTools,

    tools,

    statistics: {
      totalTools:
        WORKSPACE_TOOLBAR_TOOLS.length,

      previewTools:
        WORKSPACE_SELECTION_TOOLS.length +
        WORKSPACE_TRANSFORM_TOOLS.length +
        WORKSPACE_NAVIGATION_TOOLS.length,

      advancedDisabledTools:
        WORKSPACE_ADVANCED_TOOLS.length,

      workspaceControls:
        WORKSPACE_CONTROL_TOOLS.length,

      totalGroups:
        WORKSPACE_TOOLBAR_GROUPS.length,
    },

    features: {
      responsiveToolbar: true,

      centralizedWorkspaceState: true,

      activeToolHighlighting: true,

      keyboardShortcutLabels: true,

      centralizedThemeIntegration: true,

      capabilityProtection: true,

      disabledAdvancedTools: true,

      accessibleToolButtons: true,

      viewportRendering: false,

      exactCadModelling: false,

      geometryOperations: false,

      backendIntegration: false,
    },

    coordinateSystem: {
      handedness: 'right',

      upAxis: 'Y',

      lengthUnit: 'mm',

      rotationUnit: 'rad',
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
// 20. DEFAULT EXPORT
// ============================================================

export default WorkspaceToolbar;


// web/src/features/cad/components/WorkspaceLayout.jsx

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  Box,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';

import useMediaQuery from '@mui/material/useMediaQuery';

import { useTheme } from '@mui/material/styles';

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
  useWorkspaceLifecycleContext,
} from '../providers/WorkspaceProvider.jsx';

import {
  resolveWorkspaceTokens,
  createWorkspaceRootSx,
  createWorkspacePanelSx,
  createWorkspaceViewportSx,
  createWorkspaceToolbarSx,
  createWorkspaceStatusBarSx,
} from '../theme/workspaceTokens.js';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.2.1
 *
 * Responsive CAD workspace layout.
 *
 * Integration assumptions:
 * - WorkspaceLayout is mounted inside WorkspaceProvider.
 * - WorkspaceErrorBoundary wraps WorkspaceProvider.
 * - The previously delivered Zustand store exposes panels,
 *   initialized, objectIds and selectedObjectIds.
 * - Panel visibility is controlled through setPanelVisibility.
 * - Workspace design tokens follow the previously delivered
 *   workspaceTokens.js contract.
 *
 * Source files were not available for direct inspection.
 * Local compilation and runtime integration remain unverified.
 *
 * This file implements layout only.
 * No Three.js rendering, geometry execution, project persistence,
 * manufacturing validation or backend functionality is enabled.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. VERSION AND CONSTANTS
// ============================================================

export const WORKSPACE_LAYOUT_VERSION = '1.0.0';

export const WORKSPACE_LAYOUT_PANELS = Object.freeze({
  TOOLBAR: 'toolbar',
  OBJECT_EXPLORER: 'objectExplorer',
  PROPERTIES: 'properties',
  LAYERS: 'layers',
  STATUS_BAR: 'statusBar',
});

export const WORKSPACE_LAYOUT_SLOTS = Object.freeze({
  HEADER: 'header',
  COMMAND_BAR: 'commandBar',
  TOOLBAR: 'toolbar',
  VIEWPORT: 'viewport',
  OBJECT_EXPLORER: 'objectExplorer',
  PROPERTIES: 'properties',
  LAYERS: 'layers',
  STATUS_BAR: 'statusBar',
  LOADING: 'loading',
  EMPTY: 'empty',
  DISABLED: 'disabled',
});

export const WORKSPACE_LAYOUT_DEFAULTS = Object.freeze({
  headerHeight: 56,

  commandBarHeight: 44,

  toolbarWidth: 56,

  objectExplorerWidth: 260,

  objectExplorerMinWidth: 180,

  objectExplorerMaxWidth: 420,

  propertiesWidth: 300,

  propertiesMinWidth: 220,

  propertiesMaxWidth: 460,

  layersHeight: 200,

  layersMinHeight: 100,

  layersMaxHeight: 420,

  statusBarHeight: 30,

  minimumViewportWidth: 320,

  minimumViewportHeight: 240,

  resizeHandleSize: 6,

  keyboardResizeStep: 16,

  keyboardResizeLargeStep: 40,

  desktopBreakpoint: 'lg',

  tabletBreakpoint: 'md',

  mobileDrawerWidth: 320,
});

const EMPTY_SLOTS = Object.freeze({});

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

// ============================================================
// 2. GENERAL UTILITIES
// ============================================================

const isFiniteNumber = (value) =>
  typeof value === 'number' &&
  Number.isFinite(value);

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

const clamp = (
  value,
  minimum,
  maximum
) => {
  const safeMaximum =
    Math.max(minimum, maximum);

  return Math.min(
    Math.max(value, minimum),
    safeMaximum
  );
};

const normalizeNumber = (
  value,
  fallback,
  minimum = 0,
  maximum = 10000
) =>
  clamp(
    isFiniteNumber(value)
      ? value
      : fallback,
    minimum,
    maximum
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
        '[JewelCAD] Workspace layout callback failed:',
        error
      );
    }

    return undefined;
  }
};

const getPanelVisibility = (
  panels,
  panelId,
  fallback = true
) => {
  const value =
    panels?.[panelId];

  if (typeof value === 'boolean') {
    return value;
  }

  if (
    value &&
    typeof value.visible === 'boolean'
  ) {
    return value.visible;
  }

  return fallback;
};

const getTokenValue = (
  tokens,
  path,
  fallback
) => {
  if (
    !tokens ||
    typeof path !== 'string'
  ) {
    return fallback;
  }

  const value = path
    .split('.')
    .reduce(
      (current, key) =>
        current?.[key],
      tokens
    );

  return value ?? fallback;
};

const getTokenNumber = (
  tokens,
  paths,
  fallback
) => {
  for (const path of paths) {
    const value =
      getTokenValue(
        tokens,
        path,
        undefined
      );

    if (isFiniteNumber(value)) {
      return value;
    }
  }

  return fallback;
};

// ============================================================
// 3. LAYOUT CONFIGURATION
// ============================================================

export const resolveWorkspaceLayoutConfig = (
  tokens,
  options = EMPTY_OPTIONS
) => {
  const source =
    isPlainObject(options)
      ? options
      : EMPTY_OPTIONS;

  const defaults =
    WORKSPACE_LAYOUT_DEFAULTS;

  const objectExplorerMinWidth =
    normalizeNumber(
      source.objectExplorerMinWidth,

      getTokenNumber(
        tokens,
        [
          'dimensions.objectExplorer.minWidth',
        ],
        defaults.objectExplorerMinWidth
      ),

      120,
      600
    );

  const objectExplorerMaxWidth =
    normalizeNumber(
      source.objectExplorerMaxWidth,

      getTokenNumber(
        tokens,
        [
          'dimensions.objectExplorer.maxWidth',
        ],
        defaults.objectExplorerMaxWidth
      ),

      objectExplorerMinWidth,
      800
    );

  const propertiesMinWidth =
    normalizeNumber(
      source.propertiesMinWidth,

      getTokenNumber(
        tokens,
        [
          'dimensions.propertiesPanel.minWidth',
        ],
        defaults.propertiesMinWidth
      ),

      140,
      600
    );

  const propertiesMaxWidth =
    normalizeNumber(
      source.propertiesMaxWidth,

      getTokenNumber(
        tokens,
        [
          'dimensions.propertiesPanel.maxWidth',
        ],
        defaults.propertiesMaxWidth
      ),

      propertiesMinWidth,
      800
    );

  const layersMinHeight =
    normalizeNumber(
      source.layersMinHeight,

      getTokenNumber(
        tokens,
        [
          'dimensions.layersPanel.minHeight',
        ],
        defaults.layersMinHeight
      ),

      60,
      500
    );

  const layersMaxHeight =
    normalizeNumber(
      source.layersMaxHeight,

      getTokenNumber(
        tokens,
        [
          'dimensions.layersPanel.maxHeight',
        ],
        defaults.layersMaxHeight
      ),

      layersMinHeight,
      800
    );

  return Object.freeze({
    headerHeight:
      normalizeNumber(
        source.headerHeight,

        getTokenNumber(
          tokens,
          [
            'dimensions.header.height',
          ],
          defaults.headerHeight
        ),

        40,
        100
      ),

    commandBarHeight:
      normalizeNumber(
        source.commandBarHeight,
        defaults.commandBarHeight,
        32,
        100
      ),

    toolbarWidth:
      normalizeNumber(
        source.toolbarWidth,

        getTokenNumber(
          tokens,
          [
            'dimensions.toolbar.width',
          ],
          defaults.toolbarWidth
        ),

        40,
        100
      ),

    objectExplorerWidth:
      normalizeNumber(
        source.objectExplorerWidth,

        getTokenNumber(
          tokens,
          [
            'dimensions.objectExplorer.width',
            'dimensions.objectExplorer.defaultWidth',
          ],
          defaults.objectExplorerWidth
        ),

        objectExplorerMinWidth,
        objectExplorerMaxWidth
      ),

    objectExplorerMinWidth,

    objectExplorerMaxWidth,

    propertiesWidth:
      normalizeNumber(
        source.propertiesWidth,

        getTokenNumber(
          tokens,
          [
            'dimensions.propertiesPanel.width',
            'dimensions.propertiesPanel.defaultWidth',
          ],
          defaults.propertiesWidth
        ),

        propertiesMinWidth,
        propertiesMaxWidth
      ),

    propertiesMinWidth,

    propertiesMaxWidth,

    layersHeight:
      normalizeNumber(
        source.layersHeight,

        getTokenNumber(
          tokens,
          [
            'dimensions.layersPanel.height',
            'dimensions.layersPanel.defaultHeight',
          ],
          defaults.layersHeight
        ),

        layersMinHeight,
        layersMaxHeight
      ),

    layersMinHeight,

    layersMaxHeight,

    statusBarHeight:
      normalizeNumber(
        source.statusBarHeight,

        getTokenNumber(
          tokens,
          [
            'dimensions.statusBar.height',
          ],
          defaults.statusBarHeight
        ),

        24,
        64
      ),

    minimumViewportWidth:
      normalizeNumber(
        source.minimumViewportWidth,
        defaults.minimumViewportWidth,
        200,
        1000
      ),

    minimumViewportHeight:
      normalizeNumber(
        source.minimumViewportHeight,
        defaults.minimumViewportHeight,
        160,
        800
      ),

    resizeHandleSize:
      normalizeNumber(
        source.resizeHandleSize,
        defaults.resizeHandleSize,
        4,
        16
      ),

    keyboardResizeStep:
      normalizeNumber(
        source.keyboardResizeStep,
        defaults.keyboardResizeStep,
        4,
        100
      ),

    keyboardResizeLargeStep:
      normalizeNumber(
        source.keyboardResizeLargeStep,
        defaults.keyboardResizeLargeStep,
        8,
        200
      ),

    mobileDrawerWidth:
      normalizeNumber(
        source.mobileDrawerWidth,
        defaults.mobileDrawerWidth,
        240,
        600
      ),

    enablePanelResize:
      source.enablePanelResize !== false,

    showHeader:
      source.showHeader !== false,

    showCommandBar:
      source.showCommandBar !== false,

    showEmptyState:
      source.showEmptyState !== false,

    showLoadingState:
      source.showLoadingState !== false,

    showDisabledState:
      source.showDisabledState !== false,
  });
};

// ============================================================
// 4. OPTIMIZED STORE SELECTORS
// ============================================================

const selectToolbarVisible = (state) =>
  getPanelVisibility(
    state.panels,
    WORKSPACE_LAYOUT_PANELS.TOOLBAR
  );

const selectObjectExplorerVisible = (state) =>
  getPanelVisibility(
    state.panels,
    WORKSPACE_LAYOUT_PANELS.OBJECT_EXPLORER
  );

const selectPropertiesVisible = (state) =>
  getPanelVisibility(
    state.panels,
    WORKSPACE_LAYOUT_PANELS.PROPERTIES
  );

const selectLayersVisible = (state) =>
  getPanelVisibility(
    state.panels,
    WORKSPACE_LAYOUT_PANELS.LAYERS
  );

const selectStatusBarVisible = (state) =>
  getPanelVisibility(
    state.panels,
    WORKSPACE_LAYOUT_PANELS.STATUS_BAR
  );

const selectObjectCount = (state) =>
  Array.isArray(state.objectIds)
    ? state.objectIds.length
    : 0;

const selectSelectionCount = (state) =>
  Array.isArray(state.selectedObjectIds)
    ? state.selectedObjectIds.length
    : 0;

const selectActiveTool = (state) =>
  typeof state.activeTool === 'string'
    ? state.activeTool
    : 'select';

// ============================================================
// 5. LAYOUT ICON COMPONENT
// ============================================================

const LayoutIcon = memo(
  function LayoutIcon({
    name,
    size = 18,
  }) {
    const paths = {
      close: (
        <>
          <path d="m6 6 12 12" />
          <path d="M18 6 6 18" />
        </>
      ),

      menu: (
        <>
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </>
      ),

      explorer: (
        <>
          <rect
            x="3"
            y="4"
            width="18"
            height="16"
            rx="2"
          />
          <path d="M9 4v16" />
          <path d="M12 9h6" />
          <path d="M12 13h6" />
          <path d="M12 17h4" />
        </>
      ),

      properties: (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
          <circle cx="8" cy="7" r="2" />
          <circle cx="16" cy="12" r="2" />
          <circle cx="10" cy="17" r="2" />
        </>
      ),

      layers: (
        <>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 12 9 5 9-5" />
          <path d="m3 16 9 5 9-5" />
        </>
      ),

      cube: (
        <>
          <path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z" />
          <path d="m3 8 9 5 9-5" />
          <path d="M12 13v8" />
        </>
      ),

      expand: (
        <>
          <path d="M8 3H3v5" />
          <path d="M16 3h5v5" />
          <path d="M21 16v5h-5" />
          <path d="M3 16v5h5" />
        </>
      ),

      collapse: (
        <>
          <path d="m9 18 6-6-6-6" />
        </>
      ),

      select: (
        <path d="m5 3 14 10-7 1-3 7L5 3Z" />
      ),

      move: (
        <>
          <path d="M12 3v18" />
          <path d="M3 12h18" />
          <path d="m9 6 3-3 3 3" />
          <path d="m9 18 3 3 3-3" />
          <path d="m6 9-3 3 3 3" />
          <path d="m18 9 3 3-3 3" />
        </>
      ),

      rotate: (
        <>
          <path d="M20 11a8 8 0 1 0-3 7" />
          <path d="M20 4v7h-7" />
        </>
      ),

      scale: (
        <>
          <rect
            x="4"
            y="10"
            width="10"
            height="10"
            rx="1"
          />
          <path d="M14 10 21 3" />
          <path d="M15 3h6v6" />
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
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {paths[name] ?? paths.cube}
      </svg>
    );
  }
);

// ============================================================
// 6. CONTAINER SIZE OBSERVATION
// ============================================================

const useWorkspaceContainerSize = (
  elementRef
) => {
  const [size, setSize] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const element =
      elementRef.current;

    if (!element) {
      return undefined;
    }

    let active = true;

    let animationFrame = null;

    const updateSize = () => {
      if (!active) {
        return;
      }

      const rect =
        element.getBoundingClientRect();

      const width =
        Math.max(
          0,
          Math.round(rect.width)
        );

      const height =
        Math.max(
          0,
          Math.round(rect.height)
        );

      setSize((previous) => {
        if (
          previous.width === width &&
          previous.height === height
        ) {
          return previous;
        }

        return {
          width,
          height,
        };
      });
    };

    const scheduleUpdate = () => {
      if (!active) {
        return;
      }

      if (
        animationFrame !== null
      ) {
        cancelAnimationFrame(
          animationFrame
        );
      }

      animationFrame =
        requestAnimationFrame(() => {
          animationFrame = null;

          updateSize();
        });
    };

    updateSize();

    let observer = null;

    if (
      typeof ResizeObserver !==
      'undefined'
    ) {
      observer =
        new ResizeObserver(
          scheduleUpdate
        );

      observer.observe(element);
    } else {
      window.addEventListener(
        'resize',
        scheduleUpdate
      );
    }

    return () => {
      active = false;

      observer?.disconnect();

      window.removeEventListener(
        'resize',
        scheduleUpdate
      );

      if (
        animationFrame !== null
      ) {
        cancelAnimationFrame(
          animationFrame
        );
      }
    };
  }, [elementRef]);

  return size;
};

// ============================================================
// 7. PANEL RESIZE LIMITS
// ============================================================

const resolveHorizontalPanelLimits = ({
  containerWidth,

  toolbarWidth,

  explorerWidth,

  propertiesWidth,

  explorerVisible,

  propertiesVisible,

  config,
}) => {
  const availableWidth =
    Math.max(
      0,

      containerWidth -
        toolbarWidth -
        config.minimumViewportWidth -
        config.resizeHandleSize *
          (
            Number(explorerVisible) +
            Number(propertiesVisible)
          )
    );

  const explorerMaximum =
    explorerVisible
      ? Math.max(
          config.objectExplorerMinWidth,

          Math.min(
            config.objectExplorerMaxWidth,

            availableWidth -
              (
                propertiesVisible
                  ? propertiesWidth
                  : 0
              )
          )
        )
      : config.objectExplorerMaxWidth;

  const propertiesMaximum =
    propertiesVisible
      ? Math.max(
          config.propertiesMinWidth,

          Math.min(
            config.propertiesMaxWidth,

            availableWidth -
              (
                explorerVisible
                  ? explorerWidth
                  : 0
              )
          )
        )
      : config.propertiesMaxWidth;

  return {
    explorerMaximum,

    propertiesMaximum,
  };
};

// ============================================================
// 8. ACCESSIBLE PANEL RESIZE HANDLE
// ============================================================

const WorkspaceResizeHandle = memo(
  function WorkspaceResizeHandle({
    orientation = 'vertical',

    direction = 1,

    value,

    minimum,

    maximum,

    label,

    controls,

    size = 6,

    step = 16,

    largeStep = 40,

    disabled = false,

    onResize,

    onResizeStart,

    onResizeEnd,

    onReset,
  }) {
    const theme =
      useTheme();

    const dragRef =
      useRef(null);

    const handleRef =
      useRef(null);

    const [dragging, setDragging] =
      useState(false);

    const horizontal =
      orientation === 'horizontal';

    const cursor =
      horizontal
        ? 'row-resize'
        : 'col-resize';

    const finishDrag =
      useCallback(
        (event, cancelled = false) => {
          const drag =
            dragRef.current;

          if (!drag) {
            return;
          }

          if (
            event?.pointerId !== undefined &&
            event.pointerId !== drag.pointerId
          ) {
            return;
          }

          dragRef.current = null;

          const element =
            handleRef.current;

          try {
            if (
              element?.hasPointerCapture?.(
                drag.pointerId
              )
            ) {
              element.releasePointerCapture(
                drag.pointerId
              );
            }
          } catch {
            // Pointer capture may already be released.
          }

          setDragging(false);

          safeInvoke(
            onResizeEnd,
            {
              value:
                drag.lastValue,

              cancelled,
            }
          );
        },
        [onResizeEnd]
      );

    const handlePointerDown =
      useCallback(
        (event) => {
          if (
            disabled ||
            event.button !== 0 ||
            dragRef.current
          ) {
            return;
          }

          event.preventDefault();

          event.stopPropagation();

          const coordinate =
            horizontal
              ? event.clientY
              : event.clientX;

          dragRef.current = {
            pointerId:
              event.pointerId,

            startCoordinate:
              coordinate,

            startValue:
              value,

            lastValue:
              value,
          };

          try {
            event.currentTarget
              .setPointerCapture(
                event.pointerId
              );
          } catch {
            dragRef.current = null;
            return;
          }

          event.currentTarget.focus({
            preventScroll: true,
          });

          setDragging(true);

          safeInvoke(
            onResizeStart,
            {
              value,
              orientation,
            }
          );
        },
        [
          disabled,
          horizontal,
          value,
          orientation,
          onResizeStart,
        ]
      );

    const handlePointerMove =
      useCallback(
        (event) => {
          const drag =
            dragRef.current;

          if (
            !drag ||
            drag.pointerId !==
              event.pointerId
          ) {
            return;
          }

          const coordinate =
            horizontal
              ? event.clientY
              : event.clientX;

          const delta =
            (
              coordinate -
              drag.startCoordinate
            ) * direction;

          const nextValue =
            Math.round(
              clamp(
                drag.startValue + delta,
                minimum,
                maximum
              )
            );

          if (
            nextValue ===
            drag.lastValue
          ) {
            return;
          }

          drag.lastValue =
            nextValue;

          safeInvoke(
            onResize,
            nextValue
          );
        },
        [
          horizontal,
          direction,
          minimum,
          maximum,
          onResize,
        ]
      );

    const handleKeyDown =
      useCallback(
        (event) => {
          if (disabled) {
            return;
          }

          const increment =
            event.shiftKey
              ? largeStep
              : step;

          let nextValue =
            value;

          if (
            !horizontal &&
            event.key === 'ArrowLeft'
          ) {
            nextValue -=
              increment * direction;
          } else if (
            !horizontal &&
            event.key === 'ArrowRight'
          ) {
            nextValue +=
              increment * direction;
          } else if (
            horizontal &&
            event.key === 'ArrowUp'
          ) {
            nextValue -=
              increment * direction;
          } else if (
            horizontal &&
            event.key === 'ArrowDown'
          ) {
            nextValue +=
              increment * direction;
          } else if (
            event.key === 'Home'
          ) {
            nextValue = minimum;
          } else if (
            event.key === 'End'
          ) {
            nextValue = maximum;
          } else {
            return;
          }

          event.preventDefault();

          event.stopPropagation();

          const resolvedValue =
            clamp(
              nextValue,
              minimum,
              maximum
            );

          safeInvoke(
            onResize,
            resolvedValue
          );

          safeInvoke(
            onResizeEnd,
            {
              value: resolvedValue,
              cancelled: false,
            }
          );
        },
        [
          disabled,
          horizontal,
          direction,
          value,
          minimum,
          maximum,
          step,
          largeStep,
          onResize,
          onResizeEnd,
        ]
      );

    useEffect(() => {
      if (disabled) {
        finishDrag(
          undefined,
          true
        );
      }
    }, [
      disabled,
      finishDrag,
    ]);

    useEffect(() => {
      const handleWindowBlur = () =>
        finishDrag(
          undefined,
          true
        );

      window.addEventListener(
        'blur',
        handleWindowBlur
      );

      return () => {
        window.removeEventListener(
          'blur',
          handleWindowBlur
        );

        dragRef.current = null;
      };
    }, [finishDrag]);

    return (
      <Box
        ref={handleRef}
        role="separator"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-controls={controls}
        aria-orientation={orientation}
        aria-valuemin={minimum}
        aria-valuemax={maximum}
        aria-valuenow={value}
        aria-disabled={disabled}
        data-workspace-focus="preserve"
        data-workspace-resize-handle="true"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={(event) =>
          finishDrag(event, true)
        }
        onLostPointerCapture={(event) =>
          finishDrag(event, true)
        }
        onKeyDown={handleKeyDown}
        onDoubleClick={() => {
          if (!disabled) {
            safeInvoke(onReset);
          }
        }}
        sx={{
          position: 'relative',

          flexShrink: 0,

          width:
            horizontal
              ? '100%'
              : size,

          height:
            horizontal
              ? size
              : '100%',

          minWidth:
            horizontal
              ? 0
              : size,

          minHeight:
            horizontal
              ? size
              : 0,

          cursor:
            disabled
              ? 'default'
              : cursor,

          touchAction: 'none',

          userSelect: 'none',

          outline: 'none',

          backgroundColor:
            dragging
              ? 'primary.main'
              : 'divider',

          '&:hover': {
            backgroundColor:
              disabled
                ? 'divider'
                : 'primary.main',
          },

          '&:focus-visible': {
            outline:
              `2px solid ${theme.palette.primary.main}`,

            outlineOffset: -1,

            zIndex: 2,
          },

          '&::after': {
            content: '""',

            position: 'absolute',

            left:
              horizontal
                ? 'calc(50% - 12px)'
                : 'calc(50% - 1px)',

            top:
              horizontal
                ? 'calc(50% - 1px)'
                : 'calc(50% - 12px)',

            width:
              horizontal
                ? 24
                : 2,

            height:
              horizontal
                ? 2
                : 24,

            borderRadius: 4,

            backgroundColor:
              dragging
                ? 'primary.contrastText'
                : 'text.disabled',
          },
        }}
      />
    );
  }
);

// ============================================================
// 9. GENERIC SLOT RENDERER
// ============================================================

const WorkspaceSlot = memo(
  function WorkspaceSlot({
    slot,

    fallback = null,
  }) {
    if (
      slot === undefined ||
      slot === null
    ) {
      return fallback;
    }

    return slot;
  }
);

// ============================================================
// 10. PANEL HEADER
// ============================================================

const WorkspacePanelHeader = memo(
  function WorkspacePanelHeader({
    title,

    icon,

    onClose,

    closeLabel,
  }) {
    return (
      <Box
        sx={{
          display: 'flex',

          alignItems: 'center',

          justifyContent: 'space-between',

          gap: 1,

          px: 1.5,

          minHeight: 40,

          flexShrink: 0,

          borderBottom: 1,

          borderColor: 'divider',

          backgroundColor:
            'background.paper',
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{
            minWidth: 0,
          }}
        >
          {icon && (
            <Box
              sx={{
                display: 'flex',

                color:
                  'text.secondary',
              }}
            >
              <LayoutIcon
                name={icon}
                size={16}
              />
            </Box>
          )}

          <Typography
            component="h2"
            variant="subtitle2"
            fontWeight={600}
            noWrap
          >
            {title}
          </Typography>
        </Stack>

        {onClose && (
          <Tooltip
            title={
              closeLabel ??
              `Hide ${title}`
            }
          >
            <IconButton
              size="small"
              onClick={onClose}
              aria-label={
                closeLabel ??
                `Hide ${title}`
              }
              data-workspace-focus="preserve"
            >
              <LayoutIcon
                name="close"
                size={15}
              />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    );
  }
);

// ============================================================
// 11. GENERIC WORKSPACE PANEL
// ============================================================

const WorkspacePanel = memo(
  function WorkspacePanel({
    id,

    title,

    icon,

    tokens,

    width,

    height,

    slot,

    fallback,

    onClose,

    sx = EMPTY_SX,
  }) {
    return (
      <Box
        id={id}
        component="aside"
        aria-label={title}
        data-workspace-panel={title}
        sx={[
          createWorkspacePanelSx(
            tokens
          ),

          {
            display: 'flex',

            flexDirection: 'column',

            flexShrink: 0,

            width,

            height,

            minWidth: 0,

            minHeight: 0,

            overflow: 'hidden',

            backgroundColor:
              'background.paper',
          },

          ...normalizeSx(sx),
        ]}
      >
        <WorkspacePanelHeader
          title={title}
          icon={icon}
          onClose={onClose}
        />

        <Box
          sx={{
            display: 'flex',

            flexDirection: 'column',

            flex: '1 1 auto',

            minWidth: 0,

            minHeight: 0,

            overflow: 'auto',
          }}
        >
          <WorkspaceSlot
            slot={slot}
            fallback={fallback}
          />
        </Box>
      </Box>
    );
  }
);

// ============================================================
// 12. PANEL PLACEHOLDER
// ============================================================

const WorkspacePanelPlaceholder = memo(
  function WorkspacePanelPlaceholder({
    icon = 'cube',

    title,

    description,
  }) {
    return (
      <Stack
        spacing={1.25}
        alignItems="center"
        justifyContent="center"
        sx={{
          flex: '1 1 auto',

          minHeight: 100,

          p: 2,

          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            display: 'flex',

            color: 'text.disabled',
          }}
        >
          <LayoutIcon
            name={icon}
            size={30}
          />
        </Box>

        <Typography
          variant="body2"
          fontWeight={500}
          color="text.secondary"
        >
          {title}
        </Typography>

        {description && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              maxWidth: 220,

              lineHeight: 1.6,
            }}
          >
            {description}
          </Typography>
        )}
      </Stack>
    );
  }
);

// ============================================================
// 13. DEFAULT WORKSPACE HEADER
// ============================================================

const DefaultWorkspaceHeader = memo(
  function DefaultWorkspaceHeader({
    mode,
  }) {
    return (
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
        sx={{
          width: '100%',

          height: '100%',

          px: 2,

          minWidth: 0,
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              display: 'flex',

              alignItems: 'center',

              justifyContent: 'center',

              width: 34,

              height: 34,

              borderRadius: 1.5,

              backgroundColor:
                'primary.main',

              color:
                'primary.contrastText',

              flexShrink: 0,
            }}
          >
            <LayoutIcon
              name="cube"
              size={22}
            />
          </Box>

          <Box
            sx={{
              minWidth: 0,
            }}
          >
            <Typography
              variant="subtitle2"
              fontWeight={700}
              noWrap
            >
              JewelCAD Studio
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              noWrap
            >
              CAD Workspace
            </Typography>
          </Box>
        </Stack>

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: {
                xs: 'none',
                sm: 'block',
              },
            }}
          >
            {mode === 'dark'
              ? 'Dark mode'
              : 'Light mode'}
          </Typography>

          <Box
            sx={{
              px: 1,

              py: 0.5,

              border: 1,

              borderColor: 'divider',

              borderRadius: 1,

              whiteSpace: 'nowrap',
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
            >
              Preview mode
            </Typography>
          </Box>
        </Stack>
      </Stack>
    );
  }
);

// ============================================================
// 14. DEFAULT COMMAND BAR
// ============================================================

const DefaultWorkspaceCommandBar = memo(
  function DefaultWorkspaceCommandBar({
    enabled,

    compact,

    visibility,

    activeDrawer,

    onTogglePanel,
  }) {
    const panelItems = [
      {
        id:
          WORKSPACE_LAYOUT_PANELS.TOOLBAR,

        label: 'Toolbar',

        icon: 'menu',
      },

      {
        id:
          WORKSPACE_LAYOUT_PANELS.OBJECT_EXPLORER,

        label: 'Object Explorer',

        icon: 'explorer',
      },

      {
        id:
          WORKSPACE_LAYOUT_PANELS.PROPERTIES,

        label: 'Properties',

        icon: 'properties',
      },

      {
        id:
          WORKSPACE_LAYOUT_PANELS.LAYERS,

        label: 'Layers',

        icon: 'layers',
      },
    ];

    return (
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.5}
        sx={{
          width: '100%',

          height: '100%',

          px: 1,

          overflowX: 'auto',

          overflowY: 'hidden',
        }}
      >
        {panelItems.map((item) => {
          const selected =
            compact
              ? activeDrawer === item.id
              : visibility[item.id] === true;

          return (
            <Tooltip
              key={item.id}
              title={item.label}
            >
              <span>
                <IconButton
                  size="small"
                  disabled={!enabled}
                  aria-label={item.label}
                  aria-pressed={selected}
                  onClick={() =>
                    onTogglePanel(item.id)
                  }
                  data-workspace-focus="preserve"
                  sx={{
                    borderRadius: 1,

                    color:
                      selected
                        ? 'primary.main'
                        : 'text.secondary',

                    backgroundColor:
                      selected
                        ? 'action.selected'
                        : 'transparent',
                  }}
                >
                  <LayoutIcon
                    name={item.icon}
                    size={19}
                  />
                </IconButton>
              </span>
            </Tooltip>
          );
        })}

        <Divider
          orientation="vertical"
          flexItem
          sx={{
            mx: 1,
            my: 0.75,
          }}
        />

        <Typography
          variant="caption"
          color="text.secondary"
          noWrap
        >
          Workspace controls
        </Typography>

        <Box
          sx={{
            flex: 1,
          }}
        />

        <Typography
          variant="caption"
          color="text.secondary"
          noWrap
          sx={{
            display: {
              xs: 'none',
              sm: 'block',
            },
          }}
        >
          Right-handed · Y-up · mm
        </Typography>
      </Stack>
    );
  }
);

// ============================================================
// 15. DEFAULT TOOLBAR PLACEHOLDER
// ============================================================

const DefaultWorkspaceToolbar = memo(
  function DefaultWorkspaceToolbar() {
    const tools = [
      {
        name: 'select',
        label: 'Select',
      },

      {
        name: 'move',
        label: 'Move',
      },

      {
        name: 'rotate',
        label: 'Rotate',
      },

      {
        name: 'scale',
        label: 'Scale',
      },
    ];

    return (
      <Stack
        spacing={1}
        alignItems="center"
        sx={{
          width: '100%',

          p: 0.75,
        }}
      >
        {tools.map((tool) => (
          <Tooltip
            key={tool.name}
            title={
              `${tool.label} — toolbar integration pending`
            }
            placement="right"
          >
            <span>
              <IconButton
                disabled
                aria-label={
                  `${tool.label} unavailable`
                }
                size="small"
                sx={{
                  width: 36,

                  height: 36,

                  borderRadius: 1,
                }}
              >
                <LayoutIcon
                  name={tool.name}
                  size={19}
                />
              </IconButton>
            </span>
          </Tooltip>
        ))}
      </Stack>
    );
  }
);

// ============================================================
// 16. DEFAULT STATUS BAR
// ============================================================

const DefaultWorkspaceStatusBar = memo(
  function DefaultWorkspaceStatusBar({
    ready,

    enabled,
  }) {
    const objectCount =
      useWorkspaceStore(
        selectObjectCount
      );

    const selectionCount =
      useWorkspaceStore(
        selectSelectionCount
      );

    const activeTool =
      useWorkspaceStore(
        selectActiveTool
      );

    return (
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{
          width: '100%',

          height: '100%',

          px: 1.5,

          overflowX: 'auto',

          whiteSpace: 'nowrap',
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.75}
        >
          <Box
            aria-hidden="true"
            sx={{
              width: 7,

              height: 7,

              borderRadius: '50%',

              backgroundColor:
                !enabled
                  ? 'text.disabled'
                  : ready
                    ? 'success.main'
                    : 'warning.main',
            }}
          />

          <Typography
            variant="caption"
            color="text.secondary"
          >
            {!enabled
              ? 'Disabled'
              : ready
                ? 'Workspace ready'
                : 'Initializing'}
          </Typography>
        </Stack>

        <Divider
          orientation="vertical"
          flexItem
          sx={{ my: 0.5 }}
        />

        <Typography
          variant="caption"
          color="text.secondary"
        >
          Objects: {objectCount}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          Selected: {selectionCount}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            textTransform: 'capitalize',
          }}
        >
          Tool: {activeTool}
        </Typography>

        <Box sx={{ flex: 1 }} />

        <Typography
          variant="caption"
          color="text.secondary"
        >
          Units: mm
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          Rotation: rad
        </Typography>
      </Stack>
    );
  }
);

// ============================================================
// 17. VIEWPORT LOADING STATE
// ============================================================

const DefaultWorkspaceLoading = memo(
  function DefaultWorkspaceLoading() {
    return (
      <Stack
        role="status"
        aria-live="polite"
        alignItems="center"
        justifyContent="center"
        spacing={2}
        sx={{
          width: '100%',

          height: '100%',

          minHeight: 200,

          p: 3,
        }}
      >
        <CircularProgress
          size={32}
          thickness={3}
        />

        <Typography
          variant="body2"
          fontWeight={500}
        >
          Initializing CAD workspace
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          textAlign="center"
        >
          Preparing workspace configuration
          and interface.
        </Typography>
      </Stack>
    );
  }
);

// ============================================================
// 18. VIEWPORT EMPTY STATE
// ============================================================

const DefaultWorkspaceEmpty = memo(
  function DefaultWorkspaceEmpty() {
    return (
      <Stack
        alignItems="center"
        justifyContent="center"
        spacing={2}
        sx={{
          width: '100%',

          height: '100%',

          minHeight: 200,

          p: 3,

          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            display: 'flex',

            alignItems: 'center',

            justifyContent: 'center',

            width: 80,

            height: 80,

            border: 1,

            borderColor: 'divider',

            borderRadius: 3,

            color: 'text.secondary',

            backgroundColor:
              'background.paper',
          }}
        >
          <LayoutIcon
            name="cube"
            size={42}
          />
        </Box>

        <Typography
          variant="h6"
          fontWeight={600}
        >
          CAD Viewport
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            maxWidth: 360,

            lineHeight: 1.8,
          }}
        >
          The workspace layout is ready.
          Interactive 3D rendering will be
          connected during the upcoming
          viewport implementation.
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          Y-up coordinate system · Millimeters
        </Typography>
      </Stack>
    );
  }
);

// ============================================================
// 19. WORKSPACE DISABLED STATE
// ============================================================

const DefaultWorkspaceDisabled = memo(
  function DefaultWorkspaceDisabled() {
    return (
      <Stack
        alignItems="center"
        justifyContent="center"
        spacing={2}
        sx={{
          width: '100%',

          height: '100%',

          minHeight: 200,

          p: 3,

          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            color: 'text.secondary',
          }}
        >
          <LayoutIcon
            name="lock"
            size={42}
          />
        </Box>

        <Typography
          variant="h6"
          fontWeight={600}
        >
          Workspace disabled
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
        >
          Workspace interactions are
          currently unavailable.
        </Typography>
      </Stack>
    );
  }
);

// ============================================================
// 20. RESPONSIVE PANEL DRAWER
// ============================================================

const WorkspaceMobileDrawer = memo(
  function WorkspaceMobileDrawer({
    open,

    title,

    icon,

    anchor = 'left',

    width = 320,

    slot,

    fallback,

    onClose,
  }) {
    return (
      <Drawer
        open={open}
        anchor={anchor}
        onClose={onClose}
        variant="temporary"
        ModalProps={{
          keepMounted: false,
        }}
        PaperProps={{
          'aria-label': title,

          'data-workspace-focus':
            'preserve',

          sx: {
            width,

            maxWidth: '90vw',

            display: 'flex',

            flexDirection: 'column',

            minHeight: 0,

            overflow: 'hidden',

            backgroundColor:
              'background.paper',
          },
        }}
      >
        <WorkspacePanelHeader
          title={title}
          icon={icon}
          onClose={onClose}
          closeLabel={`Close ${title}`}
        />

        <Box
          sx={{
            display: 'flex',

            flexDirection: 'column',

            flex: '1 1 auto',

            minHeight: 0,

            overflow: 'auto',
          }}
        >
          <WorkspaceSlot
            slot={slot}
            fallback={fallback}
          />
        </Box>
      </Drawer>
    );
  }
);

// ============================================================
// 21. LAYOUT SIZE STATE
// ============================================================

const createInitialPanelSizes = (
  config
) => ({
  objectExplorer:
    config.objectExplorerWidth,

  properties:
    config.propertiesWidth,

  layers:
    config.layersHeight,
});

const normalizePanelSizes = (
  sizes,
  config
) => ({
  objectExplorer:
    normalizeNumber(
      sizes?.objectExplorer,

      config.objectExplorerWidth,

      config.objectExplorerMinWidth,

      config.objectExplorerMaxWidth
    ),

  properties:
    normalizeNumber(
      sizes?.properties,

      config.propertiesWidth,

      config.propertiesMinWidth,

      config.propertiesMaxWidth
    ),

  layers:
    normalizeNumber(
      sizes?.layers,

      config.layersHeight,

      config.layersMinHeight,

      config.layersMaxHeight
    ),
});

// ============================================================
// 22. MAIN WORKSPACE LAYOUT COMPONENT
// ============================================================

export const WorkspaceLayout = memo(
  function WorkspaceLayout({
    children,

    slots = EMPTY_SLOTS,

    options = EMPTY_OPTIONS,

    sx = EMPTY_SX,

    className,

    loading = false,

    disabled = false,

    onLayoutChange,

    onPanelResize,

    onPanelVisibilityChange,

    onViewportResize,
  }) {
    // --------------------------------------------------------
    // Workspace context
    // --------------------------------------------------------

    const workspace =
      useWorkspaceContext();

    const lifecycle =
      useWorkspaceLifecycleContext();

    const focus =
      useWorkspaceFocus();

    const actions =
      useWorkspaceActions();

    const theme =
      useTheme();

    const providerTokens =
      useWorkspaceTokens();

    const tokens = useMemo(
      () =>
        providerTokens ??
        resolveWorkspaceTokens(theme),
      [
        providerTokens,
        theme,
      ]
    );

    const config = useMemo(
      () =>
        resolveWorkspaceLayoutConfig(
          tokens,
          options
        ),
      [
        tokens,
        options,
      ]
    );

    const layoutId =
      useId();

    const rootRef =
      useRef(null);

    const bodyRef =
      useRef(null);

    const viewportRef =
      useRef(null);

    const callbacksRef =
      useRef({
        onLayoutChange,

        onPanelResize,

        onPanelVisibilityChange,

        onViewportResize,
      });

    useEffect(() => {
      callbacksRef.current = {
        onLayoutChange,

        onPanelResize,

        onPanelVisibilityChange,

        onViewportResize,
      };
    }, [
      onLayoutChange,
      onPanelResize,
      onPanelVisibilityChange,
      onViewportResize,
    ]);

    // --------------------------------------------------------
    // Workspace readiness
    // --------------------------------------------------------

    const enabled =
      workspace.enabled &&
      !disabled;

    const ready =
      enabled &&
      workspace.ready &&
      lifecycle.initialized &&
      !loading;

    const initializing =
      enabled &&
      (
        loading ||
        !workspace.ready ||
        !lifecycle.initialized
      );

    // --------------------------------------------------------
    // Responsive layout
    // --------------------------------------------------------

    const desktopMedia =
      useMediaQuery(
        theme.breakpoints.up(
          WORKSPACE_LAYOUT_DEFAULTS
            .desktopBreakpoint
        ),
        {
          noSsr: true,
        }
      );

    const tabletMedia =
      useMediaQuery(
        theme.breakpoints.up(
          WORKSPACE_LAYOUT_DEFAULTS
            .tabletBreakpoint
        ),
        {
          noSsr: true,
        }
      );

    const containerSize =
      useWorkspaceContainerSize(
        rootRef
      );

    const bodySize =
      useWorkspaceContainerSize(
        bodyRef
      );

    const viewportSize =
      useWorkspaceContainerSize(
        viewportRef
      );

    const minimumDesktopWidth =
      config.toolbarWidth +
      config.objectExplorerMinWidth +
      config.propertiesMinWidth +
      config.minimumViewportWidth +
      config.resizeHandleSize * 2;

    const desktop =
      desktopMedia &&
      (
        containerSize.width === 0 ||
        containerSize.width >=
          minimumDesktopWidth
      );

    const tablet =
      !desktop &&
      tabletMedia;

    const mobile =
      !desktop &&
      !tablet;

    const compact =
      !desktop;

    const layoutMode =
      desktop
        ? 'desktop'
        : tablet
          ? 'tablet'
          : 'mobile';

    // --------------------------------------------------------
    // Centralized panel visibility
    // --------------------------------------------------------

    const toolbarVisible =
      useWorkspaceStore(
        selectToolbarVisible
      );

    const objectExplorerVisible =
      useWorkspaceStore(
        selectObjectExplorerVisible
      );

    const propertiesVisible =
      useWorkspaceStore(
        selectPropertiesVisible
      );

    const layersVisible =
      useWorkspaceStore(
        selectLayersVisible
      );

    const statusBarVisible =
      useWorkspaceStore(
        selectStatusBarVisible
      );

    const visibility = useMemo(
      () => ({
        toolbar:
          toolbarVisible,

        objectExplorer:
          objectExplorerVisible,

        properties:
          propertiesVisible,

        layers:
          layersVisible,

        statusBar:
          statusBarVisible,
      }),
      [
        toolbarVisible,
        objectExplorerVisible,
        propertiesVisible,
        layersVisible,
        statusBarVisible,
      ]
    );

    // --------------------------------------------------------
    // Local presentation-only panel dimensions
    // --------------------------------------------------------

    const [panelSizes, setPanelSizes] =
      useState(() =>
        createInitialPanelSizes(
          config
        )
      );

    useEffect(() => {
      setPanelSizes((previous) => {
        const next =
          normalizePanelSizes(
            previous,
            config
          );

        if (
          next.objectExplorer ===
            previous.objectExplorer &&
          next.properties ===
            previous.properties &&
          next.layers ===
            previous.layers
        ) {
          return previous;
        }

        return next;
      });
    }, [config]);

    const [activeDrawer, setActiveDrawer] =
      useState(null);

    const [resizeActive, setResizeActive] =
      useState(false);

    useEffect(() => {
      if (
        desktop ||
        !enabled
      ) {
        setActiveDrawer(null);
      }
    }, [
      desktop,
      enabled,
    ]);

    // --------------------------------------------------------
    // Effective desktop panel sizes
    // --------------------------------------------------------

    const showDesktopToolbar =
      desktop &&
      toolbarVisible;

    const showDesktopExplorer =
      desktop &&
      objectExplorerVisible;

    const showDesktopProperties =
      desktop &&
      propertiesVisible;

    const minimumLayersSpace =
      config.minimumViewportHeight +
      config.layersMinHeight +
      config.resizeHandleSize;

    const showDesktopLayers =
      desktop &&
      layersVisible &&
      (
        bodySize.height === 0 ||
        bodySize.height >=
          minimumLayersSpace
      );

    const effectiveToolbarWidth =
      showDesktopToolbar
        ? config.toolbarWidth
        : 0;

    const horizontalResizeSpace =
      config.resizeHandleSize *
      (
        Number(showDesktopExplorer) +
        Number(showDesktopProperties)
      );

    const availableSidePanelWidth =
      containerSize.width > 0
        ? Math.max(
            0,

            containerSize.width -
              effectiveToolbarWidth -
              config.minimumViewportWidth -
              horizontalResizeSpace
          )
        : config.objectExplorerMaxWidth +
          config.propertiesMaxWidth;

    const effectiveExplorerWidth =
      showDesktopExplorer
        ? clamp(
            panelSizes.objectExplorer,

            config.objectExplorerMinWidth,

            Math.min(
              config.objectExplorerMaxWidth,

              availableSidePanelWidth -
                (
                  showDesktopProperties
                    ? config.propertiesMinWidth
                    : 0
                )
            )
          )
        : 0;

    const effectivePropertiesWidth =
      showDesktopProperties
        ? clamp(
            panelSizes.properties,

            config.propertiesMinWidth,

            Math.min(
              config.propertiesMaxWidth,

              availableSidePanelWidth -
                effectiveExplorerWidth
            )
          )
        : 0;

    const panelLimits = useMemo(
      () =>
        resolveHorizontalPanelLimits({
          containerWidth:
            containerSize.width ||
            (
              config.minimumViewportWidth +
              config.objectExplorerMaxWidth +
              config.propertiesMaxWidth +
              config.toolbarWidth +
              config.resizeHandleSize * 2
            ),

          toolbarWidth:
            effectiveToolbarWidth,

          explorerWidth:
            effectiveExplorerWidth,

          propertiesWidth:
            effectivePropertiesWidth,

          explorerVisible:
            showDesktopExplorer,

          propertiesVisible:
            showDesktopProperties,

          config,
        }),
      [
        containerSize.width,
        effectiveToolbarWidth,
        effectiveExplorerWidth,
        effectivePropertiesWidth,
        showDesktopExplorer,
        showDesktopProperties,
        config,
      ]
    );

    const layersMaximum =
      bodySize.height > 0
        ? Math.max(
            config.layersMinHeight,

            Math.min(
              config.layersMaxHeight,

              bodySize.height -
                config.minimumViewportHeight -
                config.resizeHandleSize
            )
          )
        : config.layersMaxHeight;

    const effectiveLayersHeight =
      showDesktopLayers
        ? clamp(
            panelSizes.layers,

            config.layersMinHeight,

            layersMaximum
          )
        : 0;

    // --------------------------------------------------------
    // Responsive drawer controls
    // --------------------------------------------------------

    const closeDrawer =
      useCallback(() => {
        setActiveDrawer(null);
      }, []);

    const toggleDrawer =
      useCallback(
        (panelId) => {
          if (!enabled) {
            return;
          }

          if (
            !Object.values(
              WORKSPACE_LAYOUT_PANELS
            ).includes(panelId)
          ) {
            return;
          }

          setActiveDrawer(
            (previous) =>
              previous === panelId
                ? null
                : panelId
          );
        },
        [enabled]
      );

    // --------------------------------------------------------
    // Panel visibility controls
    // --------------------------------------------------------

    const setPanelVisible =
      useCallback(
        (panelId, visible) => {
          if (
            !ready ||
            typeof visible !== 'boolean' ||
            !Object.values(
              WORKSPACE_LAYOUT_PANELS
            ).includes(panelId)
          ) {
            return false;
          }

          const previous =
            getPanelVisibility(
              useWorkspaceStore
                .getState()
                .panels,

              panelId
            );

          if (previous === visible) {
            return true;
          }

          const result =
            actions.setPanelVisibility(
              panelId,
              visible
            );

          if (
            result === false ||
            result?.ok === false
          ) {
            return false;
          }

          const current =
            getPanelVisibility(
              useWorkspaceStore
                .getState()
                .panels,

              panelId
            );

          if (current !== visible) {
            return false;
          }

          safeInvoke(
            callbacksRef.current
              .onPanelVisibilityChange,

            {
              panelId,

              visible: current,
            }
          );

          return true;
        },
        [
          ready,
          actions,
        ]
      );

    const togglePanel =
      useCallback(
        (panelId) => {
          if (!ready) {
            return;
          }

          if (
            compact ||
            (
              panelId ===
                WORKSPACE_LAYOUT_PANELS.LAYERS &&
              bodySize.height > 0 &&
              bodySize.height <
                minimumLayersSpace
            )
          ) {
            toggleDrawer(panelId);
            return;
          }

          const current =
            getPanelVisibility(
              useWorkspaceStore
                .getState()
                .panels,

              panelId
            );

          setPanelVisible(
            panelId,
            !current
          );
        },
        [
          ready,
          compact,
          bodySize.height,
          minimumLayersSpace,
          toggleDrawer,
          setPanelVisible,
        ]
      );

    const hideObjectExplorer =
      useCallback(() => {
        setPanelVisible(
          WORKSPACE_LAYOUT_PANELS
            .OBJECT_EXPLORER,

          false
        );
      }, [setPanelVisible]);

    const hideProperties =
      useCallback(() => {
        setPanelVisible(
          WORKSPACE_LAYOUT_PANELS
            .PROPERTIES,

          false
        );
      }, [setPanelVisible]);

    const hideLayers =
      useCallback(() => {
        setPanelVisible(
          WORKSPACE_LAYOUT_PANELS
            .LAYERS,

          false
        );
      }, [setPanelVisible]);

    // --------------------------------------------------------
    // Panel resizing
    // --------------------------------------------------------

    const updatePanelSize =
      useCallback(
        (panelId, value) => {
          if (
            !ready ||
            !config.enablePanelResize ||
            !isFiniteNumber(value)
          ) {
            return;
          }

          const limits = {
            objectExplorer: [
              config.objectExplorerMinWidth,
              panelLimits.explorerMaximum,
            ],

            properties: [
              config.propertiesMinWidth,
              panelLimits.propertiesMaximum,
            ],

            layers: [
              config.layersMinHeight,
              layersMaximum,
            ],
          };

          const range =
            limits[panelId];

          if (!range) {
            return;
          }

          const nextValue =
            Math.round(
              clamp(
                value,
                range[0],
                range[1]
              )
            );

          setPanelSizes(
            (previous) => {
              if (
                previous[panelId] ===
                nextValue
              ) {
                return previous;
              }

              return {
                ...previous,

                [panelId]:
                  nextValue,
              };
            }
          );
        },
        [
          ready,
          config,
          panelLimits,
          layersMaximum,
        ]
      );

    const resizeExplorer =
      useCallback(
        (value) =>
          updatePanelSize(
            'objectExplorer',
            value
          ),
        [updatePanelSize]
      );

    const resizeProperties =
      useCallback(
        (value) =>
          updatePanelSize(
            'properties',
            value
          ),
        [updatePanelSize]
      );

    const resizeLayers =
      useCallback(
        (value) =>
          updatePanelSize(
            'layers',
            value
          ),
        [updatePanelSize]
      );

    const resetExplorerSize =
      useCallback(
        () =>
          resizeExplorer(
            config.objectExplorerWidth
          ),
        [
          resizeExplorer,
          config.objectExplorerWidth,
        ]
      );

    const resetPropertiesSize =
      useCallback(
        () =>
          resizeProperties(
            config.propertiesWidth
          ),
        [
          resizeProperties,
          config.propertiesWidth,
        ]
      );

    const resetLayersSize =
      useCallback(
        () =>
          resizeLayers(
            config.layersHeight
          ),
        [
          resizeLayers,
          config.layersHeight,
        ]
      );

    const handleResizeStart =
      useCallback(() => {
        setResizeActive(true);
      }, []);

    const handleResizeEnd =
      useCallback(
        (panelId, result) => {
          setResizeActive(false);

          safeInvoke(
            callbacksRef.current
              .onPanelResize,

            {
              panelId,

              value:
                result?.value,

              cancelled:
                result?.cancelled === true,
            }
          );
        },
        []
      );

    const handleExplorerResizeEnd =
      useCallback(
        (result) =>
          handleResizeEnd(
            'objectExplorer',
            result
          ),
        [handleResizeEnd]
      );

    const handlePropertiesResizeEnd =
      useCallback(
        (result) =>
          handleResizeEnd(
            'properties',
            result
          ),
        [handleResizeEnd]
      );

    const handleLayersResizeEnd =
      useCallback(
        (result) =>
          handleResizeEnd(
            'layers',
            result
          ),
        [handleResizeEnd]
      );

    // --------------------------------------------------------
    // Layout change notifications
    // --------------------------------------------------------

    const layoutSnapshot = useMemo(
      () => ({
        version:
          WORKSPACE_LAYOUT_VERSION,

        mode:
          layoutMode,

        desktop,

        tablet,

        mobile,

        enabled,

        ready,

        resizing:
          resizeActive,

        width:
          containerSize.width,

        height:
          containerSize.height,

        viewportWidth:
          viewportSize.width,

        viewportHeight:
          viewportSize.height,

        panelSizes: {
          objectExplorer:
            effectiveExplorerWidth,

          properties:
            effectivePropertiesWidth,

          layers:
            effectiveLayersHeight,

          toolbar:
            effectiveToolbarWidth,
        },

        panelVisibility: {
          ...visibility,
        },

        activeDrawer,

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

        capabilities: {
          ...RESTRICTED_CAPABILITIES,
        },
      }),
      [
        layoutMode,
        desktop,
        tablet,
        mobile,
        enabled,
        ready,
        resizeActive,
        containerSize.width,
        containerSize.height,
        viewportSize.width,
        viewportSize.height,
        effectiveExplorerWidth,
        effectivePropertiesWidth,
        effectiveLayersHeight,
        effectiveToolbarWidth,
        visibility,
        activeDrawer,
      ]
    );

    useEffect(() => {
      safeInvoke(
        callbacksRef.current
          .onLayoutChange,

        layoutSnapshot
      );
    }, [layoutSnapshot]);

    // --------------------------------------------------------
    // Viewport size notification
    //
    // The actual viewport component will own camera and
    // renderer size synchronization in a later step.
    // --------------------------------------------------------

    useEffect(() => {
      if (
        viewportSize.width <= 0 ||
        viewportSize.height <= 0
      ) {
        return;
      }

      safeInvoke(
        callbacksRef.current
          .onViewportResize,

        {
          width:
            viewportSize.width,

          height:
            viewportSize.height,

          devicePixelRatio:
            typeof window !== 'undefined'
              ? window.devicePixelRatio || 1
              : 1,
        }
      );
    }, [
      viewportSize.width,
      viewportSize.height,
    ]);

    // --------------------------------------------------------
    // Workspace viewport focus
    // --------------------------------------------------------

    const handleViewportPointerDown =
      useCallback(
        (event) => {
          if (
            !ready ||
            event.button !== 0 ||
            event.defaultPrevented
          ) {
            return;
          }

          if (
            event.target ===
            event.currentTarget
          ) {
            focus.focusWorkspace();
          }
        },
        [
          ready,
          focus,
        ]
      );

    // --------------------------------------------------------
    // Layout slots
    // --------------------------------------------------------

    const resolvedSlots =
      isPlainObject(slots)
        ? slots
        : EMPTY_SLOTS;

    const viewportSlot =
      resolvedSlots.viewport ??
      children;

    const explorerFallback =
      useMemo(
        () => (
          <WorkspacePanelPlaceholder
            icon="explorer"
            title="Object Explorer"
            description="The object hierarchy will be connected in the upcoming Object Explorer implementation."
          />
        ),
        []
      );

    const propertiesFallback =
      useMemo(
        () => (
          <WorkspacePanelPlaceholder
            icon="properties"
            title="Properties"
            description="Object properties and transformation controls will be available in a later step."
          />
        ),
        []
      );

    const layersFallback =
      useMemo(
        () => (
          <WorkspacePanelPlaceholder
            icon="layers"
            title="Layers"
            description="Layer management integration is pending."
          />
        ),
        []
      );

    const toolbarFallback =
      useMemo(
        () => (
          <DefaultWorkspaceToolbar />
        ),
        []
      );

    // --------------------------------------------------------
    // Responsive drawer configuration
    // --------------------------------------------------------

    const drawerConfig =
      useMemo(() => {
        switch (activeDrawer) {
          case WORKSPACE_LAYOUT_PANELS
            .TOOLBAR:

            return {
              title: 'CAD Toolbar',

              icon: 'menu',

              anchor: 'left',

              slot:
                resolvedSlots.toolbar,

              fallback:
                toolbarFallback,
            };

          case WORKSPACE_LAYOUT_PANELS
            .OBJECT_EXPLORER:

            return {
              title: 'Object Explorer',

              icon: 'explorer',

              anchor: 'left',

              slot:
                resolvedSlots.objectExplorer,

              fallback:
                explorerFallback,
            };

          case WORKSPACE_LAYOUT_PANELS
            .PROPERTIES:

            return {
              title: 'Properties',

              icon: 'properties',

              anchor: 'right',

              slot:
                resolvedSlots.properties,

              fallback:
                propertiesFallback,
            };

          case WORKSPACE_LAYOUT_PANELS
            .LAYERS:

            return {
              title: 'Layers',

              icon: 'layers',

              anchor: 'right',

              slot:
                resolvedSlots.layers,

              fallback:
                layersFallback,
            };

          default:
            return null;
        }
      }, [
        activeDrawer,
        resolvedSlots,
        toolbarFallback,
        explorerFallback,
        propertiesFallback,
        layersFallback,
      ]);

    // --------------------------------------------------------
    // Stable panel identifiers
    // --------------------------------------------------------

    const explorerId =
      `${layoutId}-object-explorer`;

    const propertiesId =
      `${layoutId}-properties`;

    const layersId =
      `${layoutId}-layers`;

    // --------------------------------------------------------
    // Root layout styles
    // --------------------------------------------------------

    const rootSx =
      useMemo(
        () => [
          createWorkspaceRootSx(
            tokens
          ),

          {
            display: 'flex',

            flexDirection: 'column',

            flex: '1 1 auto',

            width: '100%',

            height: '100%',

            minWidth: 0,

            minHeight: 0,

            overflow: 'hidden',

            position: 'relative',

            backgroundColor:
              'background.default',

            userSelect:
              resizeActive
                ? 'none'
                : 'auto',
          },

          ...normalizeSx(sx),
        ],
        [
          tokens,
          resizeActive,
          sx,
        ]
      );

    const resizeDisabled =
      !ready ||
      !config.enablePanelResize;

    // --------------------------------------------------------
    // Main layout rendering
    // --------------------------------------------------------

    return (
      <Box
        ref={rootRef}
        className={className}
        data-workspace-layout="true"
        data-workspace-layout-mode={
          layoutMode
        }
        data-workspace-layout-ready={
          ready ? 'true' : 'false'
        }
        data-workspace-resizing={
          resizeActive
            ? 'true'
            : 'false'
        }
        aria-label="CAD workspace layout"
        aria-busy={initializing}
        sx={rootSx}
      >
        {/* ==================================================
            WORKSPACE HEADER
        ================================================== */}

        {config.showHeader && (
          <Box
            component="header"
            data-workspace-slot="header"
            sx={{
              display: 'flex',

              alignItems: 'center',

              flexShrink: 0,

              height:
                config.headerHeight,

              minWidth: 0,

              overflow: 'hidden',

              borderBottom: 1,

              borderColor: 'divider',

              backgroundColor:
                'background.paper',
            }}
          >
            <WorkspaceSlot
              slot={
                resolvedSlots.header
              }
              fallback={
                <DefaultWorkspaceHeader
                  mode={
                    theme.palette.mode
                  }
                />
              }
            />
          </Box>
        )}

        {/* ==================================================
            WORKSPACE COMMAND BAR
        ================================================== */}

        {config.showCommandBar && (
          <Box
            component="nav"
            aria-label="Workspace commands"
            data-workspace-slot="commandBar"
            sx={{
              display: 'flex',

              alignItems: 'center',

              flexShrink: 0,

              height:
                config.commandBarHeight,

              minWidth: 0,

              overflow: 'hidden',

              borderBottom: 1,

              borderColor: 'divider',

              backgroundColor:
                'background.paper',
            }}
          >
            <WorkspaceSlot
              slot={
                resolvedSlots.commandBar
              }
              fallback={
                <DefaultWorkspaceCommandBar
                  enabled={ready}
                  compact={compact}
                  visibility={visibility}
                  activeDrawer={
                    activeDrawer
                  }
                  onTogglePanel={
                    togglePanel
                  }
                />
              }
            />
          </Box>
        )}

        {/* ==================================================
            WORKSPACE BODY
        ================================================== */}

        <Box
          ref={bodyRef}
          sx={{
            display: 'flex',

            flexDirection: 'row',

            flex: '1 1 auto',

            minWidth: 0,

            minHeight: 0,

            overflow: 'hidden',

            position: 'relative',
          }}
        >
          {/* ================================================
              LEFT CAD TOOLBAR
          ================================================ */}

          {showDesktopToolbar && (
            <Box
              component="nav"
              aria-label="CAD modelling toolbar"
              data-workspace-slot="toolbar"
              sx={[
                createWorkspaceToolbarSx(
                  tokens
                ),

                {
                  display: 'flex',

                  flexDirection: 'column',

                  alignItems: 'center',

                  flexShrink: 0,

                  width:
                    effectiveToolbarWidth,

                  minWidth:
                    effectiveToolbarWidth,

                  height: '100%',

                  overflowX: 'hidden',

                  overflowY: 'auto',

                  borderRight: 1,

                  borderColor:
                    'divider',

                  backgroundColor:
                    'background.paper',
                },
              ]}
            >
              <WorkspaceSlot
                slot={
                  resolvedSlots.toolbar
                }
                fallback={
                  toolbarFallback
                }
              />
            </Box>
          )}

          {/* ================================================
              OBJECT EXPLORER
          ================================================ */}

          {showDesktopExplorer && (
            <>
              <WorkspacePanel
                id={explorerId}
                title="Object Explorer"
                icon="explorer"
                tokens={tokens}
                width={
                  effectiveExplorerWidth
                }
                height="100%"
                slot={
                  resolvedSlots.objectExplorer
                }
                fallback={
                  explorerFallback
                }
                onClose={
                  ready
                    ? hideObjectExplorer
                    : undefined
                }
              />

              <WorkspaceResizeHandle
                label="Resize Object Explorer"
                controls={explorerId}
                orientation="vertical"
                direction={1}
                value={
                  effectiveExplorerWidth
                }
                minimum={
                  config.objectExplorerMinWidth
                }
                maximum={
                  panelLimits.explorerMaximum
                }
                size={
                  config.resizeHandleSize
                }
                step={
                  config.keyboardResizeStep
                }
                largeStep={
                  config.keyboardResizeLargeStep
                }
                disabled={resizeDisabled}
                onResize={
                  resizeExplorer
                }
                onResizeStart={
                  handleResizeStart
                }
                onResizeEnd={
                  handleExplorerResizeEnd
                }
                onReset={
                  resetExplorerSize
                }
              />
            </>
          )}

          {/* ================================================
              CENTRAL VIEWPORT COLUMN
          ================================================ */}

          <Box
            sx={{
              display: 'flex',

              flexDirection: 'column',

              flex: '1 1 auto',

              minWidth: 0,

              minHeight: 0,

              overflow: 'hidden',

              position: 'relative',
            }}
          >
            {/* ==============================================
                CAD VIEWPORT CONTAINER
            ============================================== */}

            <Box
              ref={viewportRef}
              component="section"
              aria-label="CAD viewport"
              data-workspace-viewport="true"
              data-workspace-slot="viewport"
              onPointerDown={
                handleViewportPointerDown
              }
              sx={[
                createWorkspaceViewportSx(
                  tokens
                ),

                {
                  display: 'flex',

                  flexDirection: 'column',

                  flex: '1 1 auto',

                  width: '100%',

                  minWidth: 0,

                  minHeight: 0,

                  position: 'relative',

                  overflow: 'hidden',
                },
              ]}
            >
              {!enabled ? (
                config.showDisabledState ? (
                  <WorkspaceSlot
                    slot={
                      resolvedSlots.disabled
                    }
                    fallback={
                      <DefaultWorkspaceDisabled />
                    }
                  />
                ) : null
              ) : initializing ? (
                config.showLoadingState ? (
                  <WorkspaceSlot
                    slot={
                      resolvedSlots.loading
                    }
                    fallback={
                      <DefaultWorkspaceLoading />
                    }
                  />
                ) : null
              ) : (
                <WorkspaceSlot
                  slot={viewportSlot}
                  fallback={
                    config.showEmptyState
                      ? (
                        <WorkspaceSlot
                          slot={
                            resolvedSlots.empty
                          }
                          fallback={
                            <DefaultWorkspaceEmpty />
                          }
                        />
                      )
                      : null
                  }
                />
              )}
            </Box>

            {/* ==============================================
                COLLAPSIBLE LAYERS PANEL
            ============================================== */}

            {showDesktopLayers && (
              <>
                <WorkspaceResizeHandle
                  label="Resize Layers panel"
                  controls={layersId}
                  orientation="horizontal"
                  direction={-1}
                  value={
                    effectiveLayersHeight
                  }
                  minimum={
                    config.layersMinHeight
                  }
                  maximum={
                    layersMaximum
                  }
                  size={
                    config.resizeHandleSize
                  }
                  step={
                    config.keyboardResizeStep
                  }
                  largeStep={
                    config.keyboardResizeLargeStep
                  }
                  disabled={resizeDisabled}
                  onResize={
                    resizeLayers
                  }
                  onResizeStart={
                    handleResizeStart
                  }
                  onResizeEnd={
                    handleLayersResizeEnd
                  }
                  onReset={
                    resetLayersSize
                  }
                />

                <WorkspacePanel
                  id={layersId}
                  title="Layers"
                  icon="layers"
                  tokens={tokens}
                  width="100%"
                  height={
                    effectiveLayersHeight
                  }
                  slot={
                    resolvedSlots.layers
                  }
                  fallback={
                    layersFallback
                  }
                  onClose={
                    ready
                      ? hideLayers
                      : undefined
                  }
                />
              </>
            )}
          </Box>

          {/* ================================================
              RIGHT PROPERTIES PANEL
          ================================================ */}

          {showDesktopProperties && (
            <>
              <WorkspaceResizeHandle
                label="Resize Properties panel"
                controls={propertiesId}
                orientation="vertical"
                direction={-1}
                value={
                  effectivePropertiesWidth
                }
                minimum={
                  config.propertiesMinWidth
                }
                maximum={
                  panelLimits.propertiesMaximum
                }
                size={
                  config.resizeHandleSize
                }
                step={
                  config.keyboardResizeStep
                }
                largeStep={
                  config.keyboardResizeLargeStep
                }
                disabled={resizeDisabled}
                onResize={
                  resizeProperties
                }
                onResizeStart={
                  handleResizeStart
                }
                onResizeEnd={
                  handlePropertiesResizeEnd
                }
                onReset={
                  resetPropertiesSize
                }
              />

              <WorkspacePanel
                id={propertiesId}
                title="Properties"
                icon="properties"
                tokens={tokens}
                width={
                  effectivePropertiesWidth
                }
                height="100%"
                slot={
                  resolvedSlots.properties
                }
                fallback={
                  propertiesFallback
                }
                onClose={
                  ready
                    ? hideProperties
                    : undefined
                }
              />
            </>
          )}

          {/* ================================================
              DISABLED INTERACTION OVERLAY

              Protects panel content from pointer interaction.
              Custom slots must also respect workspace readiness
              and enforce capability checks internally.
          ================================================ */}

          {!enabled && (
            <Box
              aria-hidden="true"
              sx={{
                position: 'absolute',

                inset: 0,

                zIndex: 3,

                cursor: 'not-allowed',

                backgroundColor:
                  'transparent',
              }}
            />
          )}
        </Box>

        {/* ==================================================
            WORKSPACE STATUS BAR
        ================================================== */}

        {statusBarVisible && (
          <Box
            component="footer"
            aria-label="Workspace status"
            data-workspace-slot="statusBar"
            sx={[
              createWorkspaceStatusBarSx(
                tokens
              ),

              {
                display: 'flex',

                alignItems: 'center',

                flexShrink: 0,

                height:
                  config.statusBarHeight,

                minWidth: 0,

                overflow: 'hidden',

                borderTop: 1,

                borderColor:
                  'divider',

                backgroundColor:
                  'background.paper',
              },
            ]}
          >
            <WorkspaceSlot
              slot={
                resolvedSlots.statusBar
              }
              fallback={
                <DefaultWorkspaceStatusBar
                  ready={ready}
                  enabled={enabled}
                />
              }
            />
          </Box>
        )}

        {/* ==================================================
            RESPONSIVE WORKSPACE DRAWERS
        ================================================== */}

        {drawerConfig && (
          <WorkspaceMobileDrawer
            key={activeDrawer}
            open={
              enabled &&
              Boolean(activeDrawer)
            }
            title={
              drawerConfig.title
            }
            icon={
              drawerConfig.icon
            }
            anchor={
              drawerConfig.anchor
            }
            width={
              config.mobileDrawerWidth
            }
            slot={
              drawerConfig.slot
            }
            fallback={
              drawerConfig.fallback
            }
            onClose={closeDrawer}
          />
        )}
      </Box>
    );
  }
);

WorkspaceLayout.displayName =
  'WorkspaceLayout';

// ============================================================
// 23. LAYOUT CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspaceLayoutConfig = (
  config
) => {
  const errors = [];

  const warnings = [];

  if (!isPlainObject(config)) {
    return {
      valid: false,

      status: 'invalid',

      errors: [
        'Workspace layout configuration is unavailable.',
      ],

      warnings,
    };
  }

  const requiredNumbers = [
    'headerHeight',

    'commandBarHeight',

    'toolbarWidth',

    'objectExplorerWidth',

    'objectExplorerMinWidth',

    'objectExplorerMaxWidth',

    'propertiesWidth',

    'propertiesMinWidth',

    'propertiesMaxWidth',

    'layersHeight',

    'layersMinHeight',

    'layersMaxHeight',

    'statusBarHeight',

    'minimumViewportWidth',

    'minimumViewportHeight',

    'resizeHandleSize',

    'keyboardResizeStep',

    'keyboardResizeLargeStep',

    'mobileDrawerWidth',
  ];

  for (const key of requiredNumbers) {
    if (
      !isFiniteNumber(config[key]) ||
      config[key] <= 0
    ) {
      errors.push(
        `Invalid layout dimension: ${key}`
      );
    }
  }

  const ranges = [
    {
      name: 'Object Explorer',

      minimum:
        config.objectExplorerMinWidth,

      value:
        config.objectExplorerWidth,

      maximum:
        config.objectExplorerMaxWidth,
    },

    {
      name: 'Properties',

      minimum:
        config.propertiesMinWidth,

      value:
        config.propertiesWidth,

      maximum:
        config.propertiesMaxWidth,
    },

    {
      name: 'Layers',

      minimum:
        config.layersMinHeight,

      value:
        config.layersHeight,

      maximum:
        config.layersMaxHeight,
    },
  ];

  for (const range of ranges) {
    if (
      range.minimum >
      range.maximum
    ) {
      errors.push(
        `${range.name} minimum exceeds maximum.`
      );
    }

    if (
      range.value <
        range.minimum ||
      range.value >
        range.maximum
    ) {
      errors.push(
        `${range.name} default size is outside its supported range.`
      );
    }
  }

  if (
    config.keyboardResizeLargeStep <
    config.keyboardResizeStep
  ) {
    warnings.push(
      'Large keyboard resize increment is smaller than the normal increment.'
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
// 24. WORKSPACE LAYOUT DIAGNOSTICS
// ============================================================

export const getWorkspaceLayoutDiagnostics = (
  theme,

  options = EMPTY_OPTIONS
) => {
  const errors = [];

  const warnings = [];

  let tokens = null;

  let config = null;

  let validation = null;

  try {
    tokens =
      resolveWorkspaceTokens(
        theme
      );

    config =
      resolveWorkspaceLayoutConfig(
        tokens,
        options
      );

    validation =
      validateWorkspaceLayoutConfig(
        config
      );

    errors.push(
      ...validation.errors
    );

    warnings.push(
      ...validation.warnings
    );
  } catch (error) {
    errors.push(
      import.meta.env?.DEV
        ? (
          error instanceof Error
            ? error.message
            : 'Layout token resolution failed.'
        )
        : 'Layout configuration is unavailable.'
    );
  }

  let storeDiagnostics = null;

  try {
    const state =
      useWorkspaceStore.getState();

    storeDiagnostics = {
      initialized:
        state.initialized === true,

      panels: {
        toolbar:
          selectToolbarVisible(
            state
          ),

        objectExplorer:
          selectObjectExplorerVisible(
            state
          ),

        properties:
          selectPropertiesVisible(
            state
          ),

        layers:
          selectLayersVisible(
            state
          ),

        statusBar:
          selectStatusBarVisible(
            state
          ),
      },

      objectCount:
        selectObjectCount(state),

      selectionCount:
        selectSelectionCount(state),

      hasPanelVisibilityAction:
        typeof state.setPanelVisibility ===
        'function',
    };

    if (
      !storeDiagnostics
        .hasPanelVisibilityAction
    ) {
      errors.push(
        'Workspace panel visibility action is unavailable.'
      );
    }

    for (
      const capability of
      Object.keys(RESTRICTED_CAPABILITIES)
    ) {
      if (
        state.capabilities?.[capability] ===
        true
      ) {
        errors.push(
          `Restricted capability enabled: ${capability}`
        );
      }
    }
  } catch {
    errors.push(
      'Workspace store diagnostics are unavailable.'
    );
  }

  warnings.push(
    'Workspace source contracts have not been verified against the local repository.'
  );

  warnings.push(
    'Three.js viewport rendering is not implemented in this layout step.'
  );

  warnings.push(
    'Custom slot components must enforce their own readiness and capability guards.'
  );

  warnings.push(
    'All five unresolved Phase 3 steps remain deferred.'
  );

  return {
    version:
      WORKSPACE_LAYOUT_VERSION,

    status:
      errors.length > 0
        ? 'invalid'
        : 'warning',

    themeMode:
      theme?.palette?.mode ??
      tokens?.mode ??
      null,

    configuration:
      config,

    validation,

    store:
      storeDiagnostics,

    supportedLayouts: [
      'desktop',

      'tablet',

      'mobile',
    ],

    supportedSlots:
      Object.values(
        WORKSPACE_LAYOUT_SLOTS
      ),

    features: {
      responsiveLayout: true,

      desktopPanels: true,

      mobileDrawers: true,

      panelResize: true,

      keyboardPanelResize: true,

      panelVisibility: true,

      viewportSizeObservation: true,

      workspaceFocusIntegration: true,

      centralizedThemeIntegration: true,

      actualViewportRendering: false,

      geometryOperations: false,

      persistentPanelPreferences: false,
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
// 25. DEFAULT EXPORT
// ============================================================

export default WorkspaceLayout;

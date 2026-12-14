
// web/src/features/cad/components/WorkspaceHeader.jsx

import {
  memo,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  Box,
  Chip,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';

import { useTheme } from '@mui/material/styles';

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
  useWorkspaceFocus,
  useWorkspaceCapabilityContext,
} from '../providers/WorkspaceProvider.jsx';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.2.2
 *
 * Centralized CAD workspace header.
 *
 * Integration assumptions:
 * - Mounted inside WorkspaceProvider.
 * - Rendered through WorkspaceLayout's header slot.
 * - Existing workspace actions are synchronous.
 * - Panel identifiers match the previously delivered store.
 *
 * Existing repository files were unavailable for inspection.
 * Local compilation and runtime integration remain unverified.
 *
 * Project name is presentation-only.
 * Theme changes are delegated to the existing application theme.
 * No project persistence or unsupported CAD operations are enabled.
 *
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_HEADER_VERSION = '1.0.0';

export const WORKSPACE_HEADER_DEFAULTS = Object.freeze({
  brandName: 'JewelCAD Studio',

  workspaceTitle: 'CAD Workspace',

  projectName: 'Untitled Design',

  showBrand: true,

  showProjectName: true,

  showHistoryControls: true,

  showPanelControls: true,

  showThemeControl: true,

  showWorkspaceStatus: true,

  showPreviewBadge: true,

  showCommandMenu: true,

  showShortcutLabels: true,
});

export const WORKSPACE_HEADER_PANELS = Object.freeze([
  Object.freeze({
    id: 'toolbar',

    label: 'CAD Toolbar',

    icon: 'toolbar',
  }),

  Object.freeze({
    id: 'objectExplorer',

    label: 'Object Explorer',

    icon: 'explorer',
  }),

  Object.freeze({
    id: 'properties',

    label: 'Properties',

    icon: 'properties',
  }),

  Object.freeze({
    id: 'layers',

    label: 'Layers',

    icon: 'layers',
  }),

  Object.freeze({
    id: 'statusBar',

    label: 'Status Bar',

    icon: 'statusBar',
  }),
]);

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

const normalizeText = (
  value,
  fallback,
  maximumLength = 120
) => {
  if (typeof value !== 'string') {
    return fallback;
  }

  const normalized =
    value.trim();

  return normalized
    ? normalized.slice(
        0,
        maximumLength
      )
    : fallback;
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

const getTokenValue = (
  tokens,
  path,
  fallback
) => {
  const value = path
    .split('.')
    .reduce(
      (current, key) =>
        current?.[key],
      tokens
    );

  return value ?? fallback;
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
        '[JewelCAD] Header callback failed:',
        error
      );
    }

    return undefined;
  }
};

const createActionResult = (
  ok,
  action,
  code,
  changed = false
) => ({
  ok,

  action,

  code,

  changed,
});

// ============================================================
// 3. HEADER CONFIGURATION
// ============================================================

export const resolveWorkspaceHeaderConfig = (
  options = EMPTY_OPTIONS
) => {
  const source =
    isPlainObject(options)
      ? options
      : EMPTY_OPTIONS;

  const defaults =
    WORKSPACE_HEADER_DEFAULTS;

  return Object.freeze({
    brandName:
      normalizeText(
        source.brandName,
        defaults.brandName,
        80
      ),

    workspaceTitle:
      normalizeText(
        source.workspaceTitle,
        defaults.workspaceTitle,
        80
      ),

    projectName:
      normalizeText(
        source.projectName,
        defaults.projectName,
        120
      ),

    showBrand:
      source.showBrand !== false,

    showProjectName:
      source.showProjectName !== false,

    showHistoryControls:
      source.showHistoryControls !== false,

    showPanelControls:
      source.showPanelControls !== false,

    showThemeControl:
      source.showThemeControl !== false,

    showWorkspaceStatus:
      source.showWorkspaceStatus !== false,

    showPreviewBadge:
      source.showPreviewBadge !== false,

    showCommandMenu:
      source.showCommandMenu !== false,

    showShortcutLabels:
      source.showShortcutLabels !== false,
  });
};

// ============================================================
// 4. STORE SELECTORS
// ============================================================

const getPanelVisibility = (
  panels,
  panelId
) => {
  const panel =
    panels?.[panelId];

  if (typeof panel === 'boolean') {
    return panel;
  }

  if (
    panel &&
    typeof panel.visible === 'boolean'
  ) {
    return panel.visible;
  }

  return false;
};

const selectToolbarVisible = (state) =>
  getPanelVisibility(
    state.panels,
    'toolbar'
  );

const selectExplorerVisible = (state) =>
  getPanelVisibility(
    state.panels,
    'objectExplorer'
  );

const selectPropertiesVisible = (state) =>
  getPanelVisibility(
    state.panels,
    'properties'
  );

const selectLayersVisible = (state) =>
  getPanelVisibility(
    state.panels,
    'layers'
  );

const selectStatusBarVisible = (state) =>
  getPanelVisibility(
    state.panels,
    'statusBar'
  );

const selectCanUndo = (state) =>
  Array.isArray(state.history?.past) &&
  state.history.past.length > 0;

const selectCanRedo = (state) =>
  Array.isArray(state.history?.future) &&
  state.history.future.length > 0;

const selectUndoCount = (state) =>
  Array.isArray(state.history?.past)
    ? state.history.past.length
    : 0;

const selectRedoCount = (state) =>
  Array.isArray(state.history?.future)
    ? state.history.future.length
    : 0;

const selectObjectCount = (state) =>
  Array.isArray(state.objectIds)
    ? state.objectIds.length
    : 0;

const selectSelectionCount = (state) =>
  Array.isArray(state.selectedObjectIds)
    ? state.selectedObjectIds.length
    : 0;

// ============================================================
// 5. HEADER ICONS
// ============================================================

const HeaderIcon = memo(
  function HeaderIcon({
    name,
    size = 20,
  }) {
    const paths = {
      logo: (
        <>
          <path d="m3 8 4-5h10l4 5-9 13L3 8Z" />
          <path d="M3 8h18" />
          <path d="m7 3 5 18 5-18" />
          <path d="m7 3 5 5 5-5" />
        </>
      ),

      undo: (
        <>
          <path d="m9 5-6 6 6 6" />
          <path d="M3 11h11a6 6 0 0 1 6 6v2" />
        </>
      ),

      redo: (
        <>
          <path d="m15 5 6 6-6 6" />
          <path d="M21 11H10a6 6 0 0 0-6 6v2" />
        </>
      ),

      menu: (
        <>
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </>
      ),

      chevronDown: (
        <path d="m6 9 6 6 6-6" />
      ),

      toolbar: (
        <>
          <rect
            x="4"
            y="3"
            width="7"
            height="18"
            rx="1.5"
          />
          <path d="M15 5h5" />
          <path d="M15 12h5" />
          <path d="M15 19h5" />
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
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
          <circle cx="8" cy="6" r="2" />
          <circle cx="16" cy="12" r="2" />
          <circle cx="10" cy="18" r="2" />
        </>
      ),

      layers: (
        <>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 12 9 5 9-5" />
          <path d="m3 16 9 5 9-5" />
        </>
      ),

      statusBar: (
        <>
          <rect
            x="3"
            y="4"
            width="18"
            height="16"
            rx="2"
          />
          <path d="M3 15h18" />
          <path d="M6 17.5h4" />
          <path d="M15 17.5h3" />
        </>
      ),

      sun: (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m5 5 1.5 1.5" />
          <path d="m17.5 17.5 1.5 1.5" />
          <path d="m5 19 1.5-1.5" />
          <path d="m17.5 6.5 1.5-1.5" />
        </>
      ),

      moon: (
        <path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z" />
      ),

      check: (
        <path d="m5 12 4 4L19 6" />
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

      cube: (
        <>
          <path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z" />
          <path d="m3 8 9 5 9-5" />
          <path d="M12 13v8" />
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

      info: (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5" />
          <path d="M12 8h.01" />
        </>
      ),

      file: (
        <>
          <path d="M6 3h8l4 4v14H6V3Z" />
          <path d="M14 3v5h4" />
          <path d="M9 13h6" />
          <path d="M9 17h6" />
        </>
      ),

      keyboard: (
        <>
          <rect
            x="2"
            y="5"
            width="20"
            height="14"
            rx="2"
          />
          <path d="M6 9h.01" />
          <path d="M10 9h.01" />
          <path d="M14 9h.01" />
          <path d="M18 9h.01" />
          <path d="M6 13h.01" />
          <path d="M10 13h.01" />
          <path d="M14 13h.01" />
          <path d="M18 13h.01" />
          <path d="M8 16h8" />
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
        {paths[name] ?? paths.cube}
      </svg>
    );
  }
);

// ============================================================
// 6. SHORTCUT LABEL RESOLUTION
// ============================================================

const resolvePlatform = () => {
  if (typeof navigator === 'undefined') {
    return 'windows';
  }

  const platform = [
    navigator.userAgentData?.platform,
    navigator.platform,
    navigator.userAgent,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (
    platform.includes('mac') ||
    platform.includes('iphone') ||
    platform.includes('ipad')
  ) {
    return 'macos';
  }

  if (platform.includes('linux')) {
    return 'linux';
  }

  return 'windows';
};

const getFallbackShortcutLabel = (
  action
) => {
  const mac =
    resolvePlatform() === 'macos';

  const labels = {
    undo:
      mac
        ? '⌘ Z'
        : 'Ctrl + Z',

    redo:
      mac
        ? '⌘ Shift Z'
        : 'Ctrl + Shift + Z',
  };

  return labels[action] ?? '';
};

export const resolveHeaderShortcutLabel = (
  action
) => {
  const candidates = {
    undo: [
      'undo',
      'history.undo',
      'history-undo',
    ],

    redo: [
      'redo',
      'history.redo',
      'history-redo',
    ],
  };

  const ids =
    candidates[action] ?? [action];

  for (const id of ids) {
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
      // Continue to the next supported identifier.
    }
  }

  return getFallbackShortcutLabel(
    action
  );
};

// ============================================================
// 7. SHARED HEADER ACTION BUTTON
// ============================================================

const HeaderActionButton = memo(
  function HeaderActionButton({
    icon,

    label,

    shortcut,

    disabled = false,

    selected,

    onClick,

    expanded,

    controls,

    hasPopup,

    sx = EMPTY_SX,
  }) {
    const tooltip =
      shortcut
        ? `${label} (${shortcut})`
        : label;

    return (
      <Tooltip
        title={tooltip}
        placement="bottom"
        arrow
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
            onClick={onClick}
            aria-label={tooltip}
            aria-pressed={selected}
            aria-expanded={expanded}
            aria-controls={controls}
            aria-haspopup={hasPopup}
            data-workspace-focus="preserve"
            sx={[
              {
                width: 34,

                height: 34,

                borderRadius: 1.25,

                flexShrink: 0,

                color:
                  selected
                    ? 'primary.main'
                    : 'text.secondary',

                backgroundColor:
                  selected
                    ? 'action.selected'
                    : 'transparent',

                '&:hover': {
                  backgroundColor:
                    'action.hover',

                  color:
                    'primary.main',
                },

                '&:focus-visible': {
                  outline:
                    '2px solid',

                  outlineColor:
                    'primary.main',

                  outlineOffset: 1,
                },
              },

              ...normalizeSx(sx),
            ]}
          >
            <HeaderIcon
              name={icon}
              size={19}
            />
          </IconButton>
        </span>
      </Tooltip>
    );
  }
);

// ============================================================
// 8. BRAND COMPONENT
// ============================================================

const WorkspaceBrand = memo(
  function WorkspaceBrand({
    brandName,

    workspaceTitle,

    logo,

    tokens,
  }) {
    const brandRadius =
      getTokenValue(
        tokens,
        'radius.medium',
        8
      );

    return (
      <Stack
        direction="row"
        spacing={1.25}
        alignItems="center"
        sx={{
          minWidth: 0,

          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: {
              xs: 30,
              sm: 36,
            },

            height: {
              xs: 30,
              sm: 36,
            },

            display: 'flex',

            alignItems: 'center',

            justifyContent: 'center',

            borderRadius:
              typeof brandRadius === 'number'
                ? `${brandRadius}px`
                : brandRadius,

            overflow: 'hidden',

            backgroundColor:
              'primary.main',

            color:
              'primary.contrastText',

            flexShrink: 0,
          }}
        >
          {logo ?? (
            <HeaderIcon
              name="logo"
              size={23}
            />
          )}
        </Box>

        <Box
          sx={{
            minWidth: 0,

            display: {
              xs: 'none',
              sm: 'block',
            },
          }}
        >
          <Typography
            variant="subtitle2"
            fontWeight={700}
            noWrap
            sx={{
              lineHeight: 1.3,

              letterSpacing: '-0.2px',
            }}
          >
            {brandName}
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{
              display: {
                xs: 'none',
                md: 'block',
              },

              lineHeight: 1.3,
            }}
          >
            {workspaceTitle}
          </Typography>
        </Box>
      </Stack>
    );
  }
);

// ============================================================
// 9. PROJECT TITLE COMPONENT
// ============================================================

const WorkspaceProjectTitle = memo(
  function WorkspaceProjectTitle({
    projectName,
  }) {
    return (
      <Tooltip
        title={
          `${projectName} — local preview workspace`
        }
        placement="bottom"
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.75}
          sx={{
            minWidth: 0,

            maxWidth: {
              xs: 125,
              sm: 180,
              md: 240,
              lg: 320,
            },

            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              display: {
                xs: 'none',
                md: 'flex',
              },

              flexShrink: 0,

              color:
                'text.secondary',
            }}
          >
            <HeaderIcon
              name="file"
              size={17}
            />
          </Box>

          <Typography
            variant="body2"
            fontWeight={500}
            noWrap
            sx={{
              minWidth: 0,

              fontSize: {
                xs: 11,
                sm: 13,
              },
            }}
          >
            {projectName}
          </Typography>
        </Stack>
      </Tooltip>
    );
  }
);

// ============================================================
// 10. WORKSPACE STATUS INDICATOR
// ============================================================

export const resolveWorkspaceHeaderStatus = ({
  enabled,

  initialized,

  ready,

  loading,
}) => {
  if (!enabled) {
    return {
      id: 'disabled',

      label: 'Disabled',

      color: 'text.disabled',

      description:
        'Workspace interactions are disabled.',
    };
  }

  if (
    loading ||
    !initialized ||
    !ready
  ) {
    return {
      id: 'initializing',

      label: 'Initializing',

      color: 'warning.main',

      description:
        'Workspace initialization is in progress.',
    };
  }

  return {
    id: 'ready',

    label: 'Ready',

    color: 'success.main',

    description:
      'Preview workspace is ready.',
  };
};

const WorkspaceStatusIndicator = memo(
  function WorkspaceStatusIndicator({
    status,
  }) {
    return (
      <Tooltip
        title={status.description}
        placement="bottom"
      >
        <Stack
          direction="row"
          spacing={0.75}
          alignItems="center"
          role="status"
          aria-label={
            `Workspace status: ${status.label}`
          }
          sx={{
            flexShrink: 0,
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              width: 8,

              height: 8,

              borderRadius: '50%',

              backgroundColor:
                status.color,
            }}
          />

          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{
              display: {
                xs: 'none',
                md: 'block',
              },
            }}
          >
            {status.label}
          </Typography>
        </Stack>
      </Tooltip>
    );
  }
);

// ============================================================
// 11. PREVIEW MODE BADGE
// ============================================================

const WorkspacePreviewBadge = memo(
  function WorkspacePreviewBadge() {
    return (
      <Tooltip
        title="Preview workspace. Exact CAD modelling, manufacturing and export are not enabled."
        placement="bottom"
      >
        <Chip
          label="Preview"
          size="small"
          variant="outlined"
          sx={{
            display: {
              xs: 'none',
              lg: 'inline-flex',
            },

            height: 24,

            fontSize: 10,

            fontWeight: 600,

            color:
              'text.secondary',

            borderColor:
              'divider',

            '& .MuiChip-label': {
              px: 1,
            },
          }}
        />
      </Tooltip>
    );
  }
);

// ============================================================
// 12. MENU ITEM COMPONENT
// ============================================================

const WorkspaceHeaderMenuItem = memo(
  function WorkspaceHeaderMenuItem({
    label,

    icon,

    shortcut,

    selected,

    disabled = false,

    onClick,
  }) {
    const checkable =
      typeof selected === 'boolean';

    return (
      <MenuItem
        disabled={disabled}
        selected={selected === true}
        role={
          checkable
            ? 'menuitemcheckbox'
            : 'menuitem'
        }
        aria-checked={
          checkable
            ? selected
            : undefined
        }
        onClick={onClick}
        data-workspace-focus="preserve"
        sx={{
          minHeight: 38,

          gap: 1,

          borderRadius: 1,

          mx: 0.5,

          px: 1.25,
        }}
      >
        <ListItemIcon
          sx={{
            minWidth: '30px !important',

            color:
              selected
                ? 'primary.main'
                : 'text.secondary',
          }}
        >
          <HeaderIcon
            name={icon}
            size={18}
          />
        </ListItemIcon>

        <ListItemText
          primary={label}
          primaryTypographyProps={{
            variant: 'body2',

            fontSize: 13,
          }}
        />

        {shortcut && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              ml: 2,

              whiteSpace: 'nowrap',
            }}
          >
            {shortcut}
          </Typography>
        )}

        {selected === true && (
          <Box
            sx={{
              ml: 1,

              display: 'flex',

              color:
                'primary.main',
            }}
          >
            <HeaderIcon
              name="check"
              size={15}
            />
          </Box>
        )}
      </MenuItem>
    );
  }
);

// ============================================================
// 13. MENU STYLES
// ============================================================

const createMenuPaperSx = (
  tokens
) => ({
  minWidth: 240,

  maxWidth: 'calc(100vw - 24px)',

  mt: 0.75,

  border: 1,

  borderColor: 'divider',

  borderRadius:
    `${getTokenValue(
      tokens,
      'radius.large',
      12
    )}px`,

  backgroundColor:
    'background.paper',

  overflow: 'hidden',
});

const MENU_ANCHOR_ORIGIN = {
  vertical: 'bottom',

  horizontal: 'right',
};

const MENU_TRANSFORM_ORIGIN = {
  vertical: 'top',

  horizontal: 'right',
};

// ============================================================
// 14. HISTORY CONTROL COMPONENT
// ============================================================

const WorkspaceHistoryControls = memo(
  function WorkspaceHistoryControls({
    ready,

    canUndo,

    canRedo,

    undoLabel,

    redoLabel,

    onUndo,

    onRedo,
  }) {
    return (
      <Stack
        direction="row"
        spacing={0.25}
        alignItems="center"
        role="group"
        aria-label="Workspace history controls"
        sx={{
          display: {
            xs: 'none',
            md: 'flex',
          },
        }}
      >
        <HeaderActionButton
          icon="undo"
          label="Undo"
          shortcut={undoLabel}
          disabled={
            !ready ||
            !canUndo
          }
          onClick={onUndo}
        />

        <HeaderActionButton
          icon="redo"
          label="Redo"
          shortcut={redoLabel}
          disabled={
            !ready ||
            !canRedo
          }
          onClick={onRedo}
        />
      </Stack>
    );
  }
);

// ============================================================
// 15. MAIN WORKSPACE HEADER
// ============================================================

export const WorkspaceHeader = memo(
  function WorkspaceHeader({
    projectName,

    logo,

    options = EMPTY_OPTIONS,

    loading = false,

    disabled = false,

    className,

    sx = EMPTY_SX,

    onThemeToggle,

    onAction,

    onActionError,

    onPanelVisibilityChange,

    onRequestPanel,

    onOpenShortcutHelp,
  }) {
    // --------------------------------------------------------
    // Centralized workspace context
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

    const {
      isCapabilityEnabled,
    } =
      useWorkspaceCapabilityContext();

    // --------------------------------------------------------
    // Header configuration
    // --------------------------------------------------------

    const config =
      useMemo(
        () =>
          resolveWorkspaceHeaderConfig(
            options
          ),
        [options]
      );

    const resolvedProjectName =
      normalizeText(
        projectName,
        config.projectName,
        120
      );

    const enabled =
      workspace.enabled &&
      !disabled;

    const ready =
      enabled &&
      workspace.initialized &&
      workspace.ready &&
      !loading;

    const darkMode =
      theme.palette.mode === 'dark';

    const status =
      useMemo(
        () =>
          resolveWorkspaceHeaderStatus({
            enabled,

            initialized:
              workspace.initialized,

            ready,

            loading,
          }),
        [
          enabled,
          workspace.initialized,
          ready,
          loading,
        ]
      );

    // --------------------------------------------------------
    // Store subscriptions
    // --------------------------------------------------------

    const canUndo =
      useWorkspaceStore(
        selectCanUndo
      );

    const canRedo =
      useWorkspaceStore(
        selectCanRedo
      );

    const toolbarVisible =
      useWorkspaceStore(
        selectToolbarVisible
      );

    const explorerVisible =
      useWorkspaceStore(
        selectExplorerVisible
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

    const panelVisibility =
      useMemo(
        () => ({
          toolbar:
            toolbarVisible,

          objectExplorer:
            explorerVisible,

          properties:
            propertiesVisible,

          layers:
            layersVisible,

          statusBar:
            statusBarVisible,
        }),
        [
          toolbarVisible,
          explorerVisible,
          propertiesVisible,
          layersVisible,
          statusBarVisible,
        ]
      );

    // --------------------------------------------------------
    // Capability guards
    // --------------------------------------------------------

    const historySupported =
      isCapabilityEnabled(
        'undoRedo'
      );

    const historyReady =
      ready &&
      historySupported;

    // --------------------------------------------------------
    // Shortcut labels
    // --------------------------------------------------------

    const shortcutLabels =
      useMemo(
        () => ({
          undo:
            config.showShortcutLabels
              ? resolveHeaderShortcutLabel(
                  'undo'
                )
              : '',

          redo:
            config.showShortcutLabels
              ? resolveHeaderShortcutLabel(
                  'redo'
                )
              : '',
        }),
        [config.showShortcutLabels]
      );

    // --------------------------------------------------------
    // Menu state
    // --------------------------------------------------------

    const menuId =
      useId();

    const commandMenuId =
      `${menuId}-commands`;

    const panelMenuId =
      `${menuId}-panels`;

    const [commandAnchor, setCommandAnchor] =
      useState(null);

    const [panelAnchor, setPanelAnchor] =
      useState(null);

    const commandMenuOpen =
      Boolean(commandAnchor);

    const panelMenuOpen =
      Boolean(panelAnchor);

    const openCommandMenu =
      useCallback((event) => {
        setPanelAnchor(null);

        setCommandAnchor(
          event.currentTarget
        );
      }, []);

    const closeCommandMenu =
      useCallback(() => {
        setCommandAnchor(null);
      }, []);

    const openPanelMenu =
      useCallback(
        (event) => {
          if (!ready) {
            return;
          }

          setCommandAnchor(null);

          setPanelAnchor(
            event.currentTarget
          );
        },
        [ready]
      );

    const closePanelMenu =
      useCallback(() => {
        setPanelAnchor(null);
      }, []);

    const closeAllMenus =
      useCallback(() => {
        setCommandAnchor(null);

        setPanelAnchor(null);
      }, []);

    // --------------------------------------------------------
    // Action notifications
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
    // Undo / redo actions
    // --------------------------------------------------------

    const executeHistoryAction =
      useCallback(
        (action) => {
          closeAllMenus();

          if (
            !historyReady ||
            !useWorkspaceStore
              .getState()
              .initialized
          ) {
            return notifyAction(
              createActionResult(
                false,
                action,
                'WORKSPACE_NOT_READY'
              )
            );
          }

          const state =
            useWorkspaceStore.getState();

          const available =
            action === 'undo'
              ? selectCanUndo(state)
              : selectCanRedo(state);

          if (!available) {
            return notifyAction(
              createActionResult(
                false,
                action,
                'HISTORY_UNAVAILABLE'
              )
            );
          }

          const handler =
            action === 'undo'
              ? actions.undo
              : actions.redo;

          if (
            typeof handler !== 'function'
          ) {
            return notifyAction(
              createActionResult(
                false,
                action,
                'ACTION_UNAVAILABLE'
              )
            );
          }

          try {
            const beforeRevision =
              state.revision;

            const result =
              handler();

            if (
              result === false ||
              result?.ok === false
            ) {
              return notifyAction(
                createActionResult(
                  false,
                  action,
                  result?.code ??
                    'ACTION_REJECTED'
                )
              );
            }

            const afterState =
              useWorkspaceStore.getState();

            const changed =
              result?.changed === true ||
              beforeRevision !==
                afterState.revision ||
              state.history !==
                afterState.history;

            return notifyAction(
              createActionResult(
                changed,
                action,
                changed
                  ? 'SUCCESS'
                  : 'NO_CHANGE',
                changed
              )
            );
          } catch (error) {
            if (import.meta.env?.DEV) {
              console.error(
                '[JewelCAD] History action failed:',
                error
              );
            }

            return notifyAction(
              createActionResult(
                false,
                action,
                'HISTORY_ACTION_FAILED'
              )
            );
          }
        },
        [
          historyReady,
          actions,
          closeAllMenus,
          notifyAction,
        ]
      );

    const handleUndo =
      useCallback(
        () =>
          executeHistoryAction(
            'undo'
          ),
        [executeHistoryAction]
      );

    const handleRedo =
      useCallback(
        () =>
          executeHistoryAction(
            'redo'
          ),
        [executeHistoryAction]
      );

    // --------------------------------------------------------
    // Panel visibility actions
    // --------------------------------------------------------

    const handleTogglePanel =
      useCallback(
        (panelId) => {
          if (
            !ready ||
            !useWorkspaceStore
              .getState()
              .initialized
          ) {
            return notifyAction(
              createActionResult(
                false,
                'togglePanel',
                'WORKSPACE_NOT_READY'
              )
            );
          }

          const panel =
            WORKSPACE_HEADER_PANELS.find(
              (item) =>
                item.id === panelId
            );

          if (!panel) {
            return notifyAction(
              createActionResult(
                false,
                'togglePanel',
                'INVALID_PANEL'
              )
            );
          }

          const state =
            useWorkspaceStore.getState();

          const previous =
            getPanelVisibility(
              state.panels,
              panelId
            );

          const nextVisible =
            !previous;

          if (
            typeof actions.setPanelVisibility !==
            'function'
          ) {
            return notifyAction(
              createActionResult(
                false,
                'togglePanel',
                'ACTION_UNAVAILABLE'
              )
            );
          }

          try {
            const result =
              actions.setPanelVisibility(
                panelId,
                nextVisible
              );

            if (
              result === false ||
              result?.ok === false
            ) {
              return notifyAction(
                createActionResult(
                  false,
                  'togglePanel',
                  result?.code ??
                    'ACTION_REJECTED'
                )
              );
            }

            const current =
              getPanelVisibility(
                useWorkspaceStore
                  .getState()
                  .panels,

                panelId
              );

            if (
              current !== nextVisible
            ) {
              return notifyAction(
                createActionResult(
                  false,
                  'togglePanel',
                  'VISIBILITY_NOT_UPDATED'
                )
              );
            }

            safeInvoke(
              onPanelVisibilityChange,
              {
                panelId,

                visible:
                  current,
              }
            );

            return notifyAction({
              ...createActionResult(
                true,
                'togglePanel',
                'SUCCESS',
                true
              ),

              panelId,

              visible:
                current,
            });
          } catch (error) {
            if (import.meta.env?.DEV) {
              console.error(
                '[JewelCAD] Panel action failed:',
                error
              );
            }

            return notifyAction(
              createActionResult(
                false,
                'togglePanel',
                'PANEL_ACTION_FAILED'
              )
            );
          }
        },
        [
          ready,
          actions,
          notifyAction,
          onPanelVisibilityChange,
        ]
      );

    // --------------------------------------------------------
    // Responsive panel request
    //
    // Optional parent callback for future mobile drawer
    // integration. No duplicated drawer state is maintained.
    // --------------------------------------------------------

    const handleRequestPanel =
      useCallback(
        (panelId) => {
          closeAllMenus();

          if (
            !ready ||
            typeof onRequestPanel !==
              'function'
          ) {
            return;
          }

          if (
            !WORKSPACE_HEADER_PANELS.some(
              (panel) =>
                panel.id === panelId
            )
          ) {
            return;
          }

          safeInvoke(
            onRequestPanel,
            panelId
          );
        },
        [
          ready,
          closeAllMenus,
          onRequestPanel,
        ]
      );

    // --------------------------------------------------------
    // Theme control
    //
    // Never create a separate Material UI ThemeProvider.
    // The application owns the actual theme preference.
    // --------------------------------------------------------

    const themeToggleAvailable =
      typeof onThemeToggle ===
      'function';

    const handleThemeToggle =
      useCallback(() => {
        closeAllMenus();

        if (
          !themeToggleAvailable
        ) {
          return;
        }

        const nextMode =
          darkMode
            ? 'light'
            : 'dark';

        try {
          const result =
            onThemeToggle(nextMode);

          if (
            result &&
            typeof result.then ===
              'function'
          ) {
            Promise.resolve(result)
              .then((resolved) => {
                if (
                  resolved === false ||
                  resolved?.ok === false
                ) {
                  notifyAction(
                    createActionResult(
                      false,
                      'toggleTheme',
                      'THEME_CHANGE_REJECTED'
                    )
                  );

                  return;
                }

                notifyAction({
                  ...createActionResult(
                    true,
                    'toggleTheme',
                    'THEME_CHANGE_REQUESTED'
                  ),

                  requestedMode:
                    nextMode,
                });
              })
              .catch(() => {
                notifyAction(
                  createActionResult(
                    false,
                    'toggleTheme',
                    'THEME_CHANGE_FAILED'
                  )
                );
              });

            return;
          }

          if (
            result === false ||
            result?.ok === false
          ) {
            notifyAction(
              createActionResult(
                false,
                'toggleTheme',
                'THEME_CHANGE_REJECTED'
              )
            );

            return;
          }

          notifyAction({
            ...createActionResult(
              true,
              'toggleTheme',
              'THEME_CHANGE_REQUESTED'
            ),

            requestedMode:
              nextMode,
          });
        } catch {
          notifyAction(
            createActionResult(
              false,
              'toggleTheme',
              'THEME_CHANGE_FAILED'
            )
          );
        }
      }, [
        themeToggleAvailable,
        darkMode,
        onThemeToggle,
        closeAllMenus,
        notifyAction,
      ]);

    // --------------------------------------------------------
    // Workspace focus
    // --------------------------------------------------------

    const pendingFocusRef = useRef(null);

    const handleFocusWorkspace =
      useCallback(() => {
        closeAllMenus();

        if (!ready) {
          return;
        }

        // Wait until MUI restores focus after closing the menu.
        // A direct button click does not require a delay.
        const restoreFocus = () => {
          const result =
            focus.focusWorkspace();

          notifyAction(
            createActionResult(
              result === true,
              'focusWorkspace',
              result === true
                ? 'SUCCESS'
                : 'FOCUS_UNAVAILABLE'
            )
          );
        };

        if (
          commandMenuOpen ||
          panelMenuOpen
        ) {
          // Menu focus restoration is managed by MUI.
          // The menu's transition callback handles pending focus.
          pendingFocusRef.current =
            restoreFocus;

          return;
        }

        restoreFocus();
      }, [
        ready,
        focus,
        notifyAction,
        closeAllMenus,
        commandMenuOpen,
        panelMenuOpen,
        pendingFocusRef,
      ]);

    // --------------------------------------------------------
    // Pending menu focus
    // --------------------------------------------------------

    const handleMenuExited =
      useCallback(() => {
        const pending =
          pendingFocusRef.current;

        pendingFocusRef.current =
          null;

        if (ready) {
          safeInvoke(pending);
        }
      }, [
        pendingFocusRef,
        ready,
      ]);

    // --------------------------------------------------------
    // Shortcut help callback
    // --------------------------------------------------------

    const handleShortcutHelp =
      useCallback(() => {
        closeAllMenus();

        if (
          typeof onOpenShortcutHelp ===
          'function'
        ) {
          safeInvoke(
            onOpenShortcutHelp
          );
        }
      }, [
        closeAllMenus,
        onOpenShortcutHelp,
      ]);

    // --------------------------------------------------------
    // Header styles
    // --------------------------------------------------------

    const rootSx =
      useMemo(
        () => [
          {
            width: '100%',

            height: '100%',

            minWidth: 0,

            display: 'flex',

            alignItems: 'center',

            justifyContent:
              'space-between',

            gap: {
              xs: 0.5,
              sm: 1,
              md: 1.5,
            },

            px: {
              xs: 0.75,
              sm: 1.5,
              md: 2,
            },

            boxSizing: 'border-box',

            overflow: 'hidden',

            backgroundColor:
              'background.paper',

            color:
              'text.primary',

            fontFamily:
              getTokenValue(
                tokens,
                'typography.fontFamily',
                theme.typography.fontFamily
              ),
          },

          ...normalizeSx(sx),
        ],
        [
          tokens,
          theme.typography.fontFamily,
          sx,
        ]
      );

    const menuPaperSx =
      useMemo(
        () =>
          createMenuPaperSx(
            tokens
          ),
        [tokens]
      );

    const themeLabel =
      darkMode
        ? 'Switch to light mode'
        : 'Switch to dark mode';

    const themeIcon =
      darkMode
        ? 'sun'
        : 'moon';

    // --------------------------------------------------------
    // Main header rendering
    // --------------------------------------------------------

    return (
      <Box
        className={className}
        role="group"
        aria-label="CAD workspace header"
        data-workspace-header="true"
        data-workspace-header-ready={
          ready
            ? 'true'
            : 'false'
        }
        data-workspace-theme={
          darkMode
            ? 'dark'
            : 'light'
        }
        sx={rootSx}
      >
        {/* ==================================================
            LEFT SECTION — BRAND AND PROJECT TITLE
        ================================================== */}

        <Stack
          direction="row"
          spacing={{
            xs: 0.75,
            sm: 1.5,
          }}
          alignItems="center"
          sx={{
            flex: '1 1 auto',

            minWidth: 0,

            overflow: 'hidden',
          }}
        >
          {config.showBrand && (
            <WorkspaceBrand
              brandName={
                config.brandName
              }
              workspaceTitle={
                config.workspaceTitle
              }
              logo={logo}
              tokens={tokens}
            />
          )}

          {config.showBrand &&
            config.showProjectName && (
              <Divider
                orientation="vertical"
                flexItem
                sx={{
                  my: 0.75,

                  display: {
                    xs: 'none',
                    sm: 'block',
                  },
                }}
              />
            )}

          {config.showProjectName && (
            <WorkspaceProjectTitle
              projectName={
                resolvedProjectName
              }
            />
          )}
        </Stack>

        {/* ==================================================
            RIGHT SECTION — WORKSPACE CONTROLS
        ================================================== */}

        <Stack
          direction="row"
          alignItems="center"
          spacing={{
            xs: 0.25,
            sm: 0.5,
            md: 0.75,
          }}
          sx={{
            flexShrink: 0,

            minWidth: 0,
          }}
        >
          {/* ================================================
              UNDO / REDO
          ================================================ */}

          {config.showHistoryControls && (
            <WorkspaceHistoryControls
              ready={
                historyReady
              }
              canUndo={
                canUndo
              }
              canRedo={
                canRedo
              }
              undoLabel={
                shortcutLabels.undo
              }
              redoLabel={
                shortcutLabels.redo
              }
              onUndo={
                handleUndo
              }
              onRedo={
                handleRedo
              }
            />
          )}

          {config.showHistoryControls &&
            config.showPanelControls && (
              <Divider
                orientation="vertical"
                flexItem
                sx={{
                  my: 0.5,

                  display: {
                    xs: 'none',
                    md: 'block',
                  },
                }}
              />
            )}

          {/* ================================================
              PANEL MENU
          ================================================ */}

          {config.showPanelControls && (
            <Box
              sx={{
                display: {
                  xs: 'none',
                  sm: 'flex',
                },
              }}
            >
              <HeaderActionButton
                icon="explorer"
                label="Workspace panels"
                disabled={!ready}
                selected={
                  panelMenuOpen
                }
                expanded={
                  panelMenuOpen
                }
                controls={
                  panelMenuOpen
                    ? panelMenuId
                    : undefined
                }
                hasPopup="menu"
                onClick={
                  openPanelMenu
                }
              />
            </Box>
          )}

          {/* ================================================
              THEME CONTROL
          ================================================ */}

          {config.showThemeControl && (
            <Box
              sx={{
                display: {
                  xs: 'none',
                  sm: 'flex',
                },
              }}
            >
              <HeaderActionButton
                icon={themeIcon}
                label={
                  themeToggleAvailable
                    ? themeLabel
                    : 'Theme control requires application integration'
                }
                disabled={
                  !themeToggleAvailable
                }
                onClick={
                  handleThemeToggle
                }
              />
            </Box>
          )}

          {/* ================================================
              PREVIEW BADGE
          ================================================ */}

          {config.showPreviewBadge && (
            <WorkspacePreviewBadge />
          )}

          {/* ================================================
              WORKSPACE STATUS
          ================================================ */}

          {config.showWorkspaceStatus && (
            <WorkspaceStatusIndicator
              status={status}
            />
          )}

          {/* ================================================
              RESPONSIVE COMMAND MENU
          ================================================ */}

          {config.showCommandMenu && (
            <HeaderActionButton
              icon="menu"
              label="Workspace commands"
              selected={
                commandMenuOpen
              }
              expanded={
                commandMenuOpen
              }
              controls={
                commandMenuOpen
                  ? commandMenuId
                  : undefined
              }
              hasPopup="menu"
              onClick={
                openCommandMenu
              }
            />
          )}
        </Stack>

        {/* ==================================================
            WORKSPACE PANEL MENU
        ================================================== */}

        <Menu
          id={panelMenuId}
          anchorEl={panelAnchor}
          open={
            panelMenuOpen &&
            ready
          }
          onClose={closePanelMenu}
          anchorOrigin={
            MENU_ANCHOR_ORIGIN
          }
          transformOrigin={
            MENU_TRANSFORM_ORIGIN
          }
          PaperProps={{
            sx: menuPaperSx,

            'data-workspace-focus':
              'preserve',
          }}
          MenuListProps={{
            'aria-label':
              'Workspace panel visibility',
          }}
          TransitionProps={{
            onExited:
              handleMenuExited,
          }}
        >
          <Box
            sx={{
              px: 2,

              py: 1,
            }}
          >
            <Typography
              variant="caption"
              fontWeight={600}
              color="text.secondary"
            >
              WORKSPACE PANELS
            </Typography>
          </Box>

          {WORKSPACE_HEADER_PANELS.map(
            (panel) => (
              <WorkspaceHeaderMenuItem
                key={panel.id}
                label={panel.label}
                icon={panel.icon}
                selected={
                  panelVisibility[
                    panel.id
                  ]
                }
                disabled={!ready}
                onClick={() =>
                  handleTogglePanel(
                    panel.id
                  )
                }
              />
            )
          )}
        </Menu>

        {/* ==================================================
            WORKSPACE COMMAND MENU
        ================================================== */}

        <Menu
          id={commandMenuId}
          anchorEl={commandAnchor}
          open={commandMenuOpen}
          onClose={closeCommandMenu}
          anchorOrigin={
            MENU_ANCHOR_ORIGIN
          }
          transformOrigin={
            MENU_TRANSFORM_ORIGIN
          }
          PaperProps={{
            sx: menuPaperSx,

            'data-workspace-focus':
              'preserve',
          }}
          MenuListProps={{
            'aria-label':
              'Workspace commands',
          }}
          TransitionProps={{
            onExited:
              handleMenuExited,
          }}
        >
          <Box
            sx={{
              px: 2,

              py: 1.25,
            }}
          >
            <Typography
              variant="subtitle2"
              fontWeight={600}
              noWrap
            >
              {config.workspaceTitle}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Preview workspace
            </Typography>
          </Box>

          <Divider />

          {config.showHistoryControls && [
            <WorkspaceHeaderMenuItem
              key="undo"
              label="Undo"
              icon="undo"
              shortcut={
                shortcutLabels.undo
              }
              disabled={
                !historyReady ||
                !canUndo
              }
              onClick={
                handleUndo
              }
            />,

            <WorkspaceHeaderMenuItem
              key="redo"
              label="Redo"
              icon="redo"
              shortcut={
                shortcutLabels.redo
              }
              disabled={
                !historyReady ||
                !canRedo
              }
              onClick={
                handleRedo
              }
            />,

            <Divider
              key="history-divider"
              sx={{ my: 0.5 }}
            />,
          ]}

          {config.showPanelControls && [
            <Box
              key="panel-heading"
              sx={{
                px: 2,

                py: 0.75,
              }}
            >
              <Typography
                variant="caption"
                fontWeight={600}
                color="text.secondary"
              >
                PANEL VISIBILITY
              </Typography>
            </Box>,

            ...WORKSPACE_HEADER_PANELS.map(
              (panel) => (
                <WorkspaceHeaderMenuItem
                  key={panel.id}
                  label={panel.label}
                  icon={panel.icon}
                  selected={
                    panelVisibility[
                      panel.id
                    ]
                  }
                  disabled={!ready}
                  onClick={() =>
                    handleTogglePanel(
                      panel.id
                    )
                  }
                />
              )
            ),

            <Divider
              key="panel-divider"
              sx={{ my: 0.5 }}
            />,
          ]}

          {typeof onRequestPanel ===
            'function' && [
              <Box
                key="open-panel-heading"
                sx={{
                  px: 2,

                  py: 0.75,
                }}
              >
                <Typography
                  variant="caption"
                  fontWeight={600}
                  color="text.secondary"
                >
                  OPEN PANEL
                </Typography>
              </Box>,

              ...WORKSPACE_HEADER_PANELS
                .filter(
                  (panel) =>
                    panel.id !==
                    'statusBar'
                )
                .map((panel) => (
                  <WorkspaceHeaderMenuItem
                    key={
                      `open-${panel.id}`
                    }
                    label={
                      `Open ${panel.label}`
                    }
                    icon={panel.icon}
                    disabled={!ready}
                    onClick={() =>
                      handleRequestPanel(
                        panel.id
                      )
                    }
                  />
                )),

              <Divider
                key="open-panel-divider"
                sx={{ my: 0.5 }}
              />,
            ]}

          <WorkspaceHeaderMenuItem
            label="Focus workspace"
            icon="focus"
            disabled={!ready}
            onClick={
              handleFocusWorkspace
            }
          />

          {config.showThemeControl && (
            <WorkspaceHeaderMenuItem
              label={themeLabel}
              icon={themeIcon}
              disabled={
                !themeToggleAvailable
              }
              onClick={
                handleThemeToggle
              }
            />
          )}

          {typeof onOpenShortcutHelp ===
            'function' && (
              <WorkspaceHeaderMenuItem
                label="Keyboard shortcuts"
                icon="keyboard"
                onClick={
                  handleShortcutHelp
                }
              />
            )}

          <Divider sx={{ my: 0.5 }} />

          <Box
            sx={{
              px: 2,

              py: 1.25,
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
            >
              <Box
                sx={{
                  display: 'flex',

                  color:
                    'text.secondary',
                }}
              >
                <HeaderIcon
                  name="lock"
                  size={15}
                />
              </Box>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                Advanced CAD operations disabled
              </Typography>
            </Stack>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: 'block',

                mt: 0.75,
              }}
            >
              Right-handed · Y-up · mm · rad
            </Typography>
          </Box>
        </Menu>
      </Box>
    );
  }
);

WorkspaceHeader.displayName =
  'WorkspaceHeader';

// ============================================================
// 16. HEADER CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspaceHeaderConfig = (
  config
) => {
  const errors = [];

  const warnings = [];

  if (!isPlainObject(config)) {
    return {
      valid: false,

      status: 'invalid',

      errors: [
        'Header configuration is unavailable.',
      ],

      warnings,
    };
  }

  const requiredStrings = [
    'brandName',

    'workspaceTitle',

    'projectName',
  ];

  for (const key of requiredStrings) {
    if (
      typeof config[key] !== 'string' ||
      !config[key].trim()
    ) {
      errors.push(
        `Invalid header configuration: ${key}`
      );
    }
  }

  const requiredBooleans = [
    'showBrand',

    'showProjectName',

    'showHistoryControls',

    'showPanelControls',

    'showThemeControl',

    'showWorkspaceStatus',

    'showPreviewBadge',

    'showCommandMenu',

    'showShortcutLabels',
  ];

  for (const key of requiredBooleans) {
    if (
      typeof config[key] !== 'boolean'
    ) {
      errors.push(
        `Invalid header option: ${key}`
      );
    }
  }

  if (
    !config.showCommandMenu &&
    (
      config.showHistoryControls ||
      config.showPanelControls ||
      config.showThemeControl
    )
  ) {
    warnings.push(
      'Some controls may be unavailable on small screens when the command menu is disabled.'
    );
  }

  const panelIds =
    WORKSPACE_HEADER_PANELS.map(
      (panel) => panel.id
    );

  if (
    new Set(panelIds).size !==
    panelIds.length
  ) {
    errors.push(
      'Duplicate workspace panel identifiers.'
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
// 17. HEADER INTEGRATION DIAGNOSTICS
// ============================================================

export const getWorkspaceHeaderDiagnostics = (
  options = EMPTY_OPTIONS
) => {
  const config =
    resolveWorkspaceHeaderConfig(
      options
    );

  const validation =
    validateWorkspaceHeaderConfig(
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

    workspace = {
      initialized:
        state.initialized === true,

      revision:
        state.revision ?? null,

      objectCount:
        selectObjectCount(state),

      selectionCount:
        selectSelectionCount(state),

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

      panels:
        Object.fromEntries(
          WORKSPACE_HEADER_PANELS.map(
            (panel) => [
              panel.id,

              getPanelVisibility(
                state.panels,
                panel.id
              ),
            ]
          )
        ),

      actions: {
        undo:
          typeof state.undo ===
          'function',

        redo:
          typeof state.redo ===
          'function',

        setPanelVisibility:
          typeof state.setPanelVisibility ===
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
        state.capabilities?.[capability] ===
        true
      ) {
        errors.push(
          `Restricted capability enabled: ${capability}`
        );
      }
    }

    if (
      !Object.prototype.hasOwnProperty.call(
        state.capabilities ?? {},
        'undoRedo'
      )
    ) {
      warnings.push(
        'The undoRedo capability identifier requires local store verification.'
      );
    }
  } catch {
    errors.push(
      'Workspace store diagnostics are unavailable.'
    );
  }

  warnings.push(
    'Existing repository source contracts remain unverified.'
  );

  warnings.push(
    'Application-level theme toggle integration requires an onThemeToggle callback.'
  );

  warnings.push(
    'Responsive drawer opening requires parent layout integration.'
  );

  warnings.push(
    'Project name is presentation-only. Project persistence is disabled.'
  );

  warnings.push(
    'All five unresolved Phase 3 steps remain deferred.'
  );

  return {
    version:
      WORKSPACE_HEADER_VERSION,

    status:
      errors.length > 0
        ? 'invalid'
        : 'warning',

    configuration:
      config,

    validation,

    workspace,

    shortcutLabels: {
      undo:
        resolveHeaderShortcutLabel(
          'undo'
        ),

      redo:
        resolveHeaderShortcutLabel(
          'redo'
        ),
    },

    supportedPanels:
      WORKSPACE_HEADER_PANELS.map(
        (panel) => panel.id
      ),

    features: {
      branding: true,

      projectNamePlaceholder: true,

      workspaceStatus: true,

      responsiveHeader: true,

      commandMenu: true,

      panelVisibilityControls: true,

      undoRedoControls: true,

      keyboardShortcutLabels: true,

      centralizedThemeIntegration: true,

      themeToggleCallback: true,

      mobilePanelRequestCallback: true,

      workspaceFocus: true,

      projectPersistence: false,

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
// 18. DEFAULT EXPORT
// ============================================================

export default WorkspaceHeader;


// web/src/features/cad/hooks/useWorkspaceShortcuts.js

import {
  useEffect,
  useMemo,
  useRef,
} from 'react';

import {
  useWorkspaceStore,
  getSupportedWorkspaceTools,
} from '../store/workspaceStore.js';

import {
  useWorkspaceActions,
} from './useWorkspace.js';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.1.6
 *
 * Centralized CAD workspace keyboard shortcuts.
 *
 * Integration assumptions:
 * - Step 4.1.4 and Step 4.1.5 exports match delivered source.
 * - Keyboard shortcuts are registered by the workspace root.
 * - Local repository integration remains unverified.
 * - Shortcut bindings are proposed defaults.
 * - All five unresolved Phase 3 steps remain deferred.
 *
 * Exact CAD modelling, geometry worker execution,
 * geometry export, manufacturing validation,
 * project persistence and project integration remain disabled.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

const EMPTY_OPTIONS = Object.freeze({});

const SUPPORTED_TOOLS = Object.freeze(
  getSupportedWorkspaceTools()
);

const MODIFIER_KEYS = Object.freeze([
  'Control',
  'Meta',
  'Alt',
  'Shift',
  'AltGraph',
]);

const SHORTCUT_CATEGORIES = Object.freeze({
  TOOLS: 'tools',
  VIEWPORT: 'viewport',
  SELECTION: 'selection',
  HISTORY: 'history',
  WORKSPACE: 'workspace',
  PANELS: 'panels',
});

const DEFAULT_OPTIONS = Object.freeze({
  enabled: true,
  requireWorkspaceFocus: true,
  enableToolShortcuts: true,
  enableViewportShortcuts: true,
  enableSelectionShortcuts: true,
  enableHistoryShortcuts: true,
  enableWorkspaceShortcuts: true,
  enablePanelShortcuts: true,
  enableDeleteShortcut: true,
  preventDefault: true,
  stopPropagation: false,
});

const EDITABLE_SELECTOR = [
  'input',
  'textarea',
  'select',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="textbox"]',
  '[role="searchbox"]',
  '[role="combobox"]',
  '[role="spinbutton"]',
  '[role="slider"]',
  '[role="listbox"]',
  '[role="menu"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[data-workspace-shortcuts="disabled"]',
].join(',');

const INTERACTIVE_SELECTOR = [
  'button',
  'a[href]',
  'summary',
  '[role="button"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="tab"]',
].join(',');

const BLOCKING_OVERLAY_SELECTOR = [
  'dialog[open]',
  '[role="dialog"][aria-modal="true"]',
  '[role="alertdialog"][aria-modal="true"]',
  '[data-workspace-shortcuts-block="true"]',
].join(',');

// ============================================================
// 2. SHORTCUT DEFINITION FACTORY
// ============================================================

const createShortcut = ({
  id,
  label,
  description,
  category,
  key,
  primary = false,
  shift = false,
  alt = false,
  repeat = false,
  destructive = false,
  payload = null,
}) =>
  Object.freeze({
    id,
    label,
    description,
    category,

    binding: Object.freeze({
      key,
      primary,
      shift,
      alt,
    }),

    repeat,
    destructive,
    payload,
  });

// ============================================================
// 3. CENTRALIZED SHORTCUT DEFINITIONS
// ============================================================

export const WORKSPACE_SHORTCUTS = Object.freeze([
  // ----------------------------------------------------------
  // Active tools
  // ----------------------------------------------------------

  createShortcut({
    id: 'tool.select',
    label: 'Select Tool',
    description: 'Activate the selection tool.',
    category: SHORTCUT_CATEGORIES.TOOLS,
    key: 'v',
    payload: 'select',
  }),

  createShortcut({
    id: 'tool.move',
    label: 'Move Tool',
    description: 'Activate the move tool.',
    category: SHORTCUT_CATEGORIES.TOOLS,
    key: 'g',
    payload: 'move',
  }),

  createShortcut({
    id: 'tool.rotate',
    label: 'Rotate Tool',
    description: 'Activate the rotation tool.',
    category: SHORTCUT_CATEGORIES.TOOLS,
    key: 'r',
    payload: 'rotate',
  }),

  createShortcut({
    id: 'tool.scale',
    label: 'Scale Tool',
    description: 'Activate the scale tool.',
    category: SHORTCUT_CATEGORIES.TOOLS,
    key: 's',
    payload: 'scale',
  }),

  createShortcut({
    id: 'tool.pan',
    label: 'Pan Tool',
    description: 'Activate the pan tool.',
    category: SHORTCUT_CATEGORIES.TOOLS,
    key: 'h',
    payload: 'pan',
  }),

  createShortcut({
    id: 'tool.orbit',
    label: 'Orbit Tool',
    description: 'Activate the orbit tool.',
    category: SHORTCUT_CATEGORIES.TOOLS,
    key: 'o',
    payload: 'orbit',
  }),

  createShortcut({
    id: 'tool.zoom',
    label: 'Zoom Tool',
    description: 'Activate the zoom tool.',
    category: SHORTCUT_CATEGORIES.TOOLS,
    key: 'z',
    payload: 'zoom',
  }),

  // ----------------------------------------------------------
  // Viewport and camera
  // ----------------------------------------------------------

  createShortcut({
    id: 'view.perspective',
    label: 'Perspective View',
    description: 'Switch to the perspective viewport.',
    category: SHORTCUT_CATEGORIES.VIEWPORT,
    key: '0',
    payload: 'perspective',
  }),

  createShortcut({
    id: 'view.front',
    label: 'Front View',
    description: 'Switch to the front orthographic view.',
    category: SHORTCUT_CATEGORIES.VIEWPORT,
    key: '1',
    payload: 'front',
  }),

  createShortcut({
    id: 'view.back',
    label: 'Back View',
    description: 'Switch to the back orthographic view.',
    category: SHORTCUT_CATEGORIES.VIEWPORT,
    key: '2',
    payload: 'back',
  }),

  createShortcut({
    id: 'view.right',
    label: 'Right View',
    description: 'Switch to the right orthographic view.',
    category: SHORTCUT_CATEGORIES.VIEWPORT,
    key: '3',
    payload: 'right',
  }),

  createShortcut({
    id: 'view.left',
    label: 'Left View',
    description: 'Switch to the left orthographic view.',
    category: SHORTCUT_CATEGORIES.VIEWPORT,
    key: '4',
    payload: 'left',
  }),

  createShortcut({
    id: 'view.top',
    label: 'Top View',
    description: 'Switch to the top orthographic view.',
    category: SHORTCUT_CATEGORIES.VIEWPORT,
    key: '5',
    payload: 'top',
  }),

  createShortcut({
    id: 'view.bottom',
    label: 'Bottom View',
    description: 'Switch to the bottom orthographic view.',
    category: SHORTCUT_CATEGORIES.VIEWPORT,
    key: '6',
    payload: 'bottom',
  }),

  createShortcut({
    id: 'camera.toggleProjection',
    label: 'Toggle Camera Projection',
    description:
      'Switch between perspective and orthographic cameras.',
    category: SHORTCUT_CATEGORIES.VIEWPORT,
    key: 'p',
  }),

  createShortcut({
    id: 'camera.reset',
    label: 'Reset Camera',
    description: 'Reset the active camera.',
    category: SHORTCUT_CATEGORIES.VIEWPORT,
    key: 'home',
  }),

  // ----------------------------------------------------------
  // Selection
  // ----------------------------------------------------------

  createShortcut({
    id: 'selection.selectAll',
    label: 'Select All Objects',
    description: 'Select all visible and unlocked preview objects.',
    category: SHORTCUT_CATEGORIES.SELECTION,
    key: 'a',
    primary: true,
  }),

  createShortcut({
    id: 'selection.clear',
    label: 'Clear Selection',
    description: 'Clear the current object selection.',
    category: SHORTCUT_CATEGORIES.SELECTION,
    key: 'd',
    shift: true,
  }),

  createShortcut({
    id: 'selection.delete',
    label: 'Delete Selected Objects',
    description: 'Delete selected preview objects after confirmation.',
    category: SHORTCUT_CATEGORIES.SELECTION,
    key: 'delete',
    destructive: true,
  }),

  createShortcut({
    id: 'selection.deleteBackspace',
    label: 'Delete Selected Objects',
    description: 'Alternative delete shortcut.',
    category: SHORTCUT_CATEGORIES.SELECTION,
    key: 'backspace',
    destructive: true,
  }),

  createShortcut({
    id: 'workspace.escape',
    label: 'Cancel Active Tool',
    description: 'Return to Select and clear the current selection.',
    category: SHORTCUT_CATEGORIES.SELECTION,
    key: 'escape',
  }),

  // ----------------------------------------------------------
  // History
  // ----------------------------------------------------------

  createShortcut({
    id: 'history.undo',
    label: 'Undo',
    description: 'Undo the previous workspace operation.',
    category: SHORTCUT_CATEGORIES.HISTORY,
    key: 'z',
    primary: true,
  }),

  createShortcut({
    id: 'history.redo',
    label: 'Redo',
    description: 'Redo the previously undone operation.',
    category: SHORTCUT_CATEGORIES.HISTORY,
    key: 'z',
    primary: true,
    shift: true,
  }),

  createShortcut({
    id: 'history.redoAlternative',
    label: 'Redo',
    description: 'Alternative redo shortcut.',
    category: SHORTCUT_CATEGORIES.HISTORY,
    key: 'y',
    primary: true,
  }),

  // ----------------------------------------------------------
  // Workspace controls
  // ----------------------------------------------------------

  createShortcut({
    id: 'grid.toggle',
    label: 'Toggle Grid',
    description: 'Show or hide the workspace grid.',
    category: SHORTCUT_CATEGORIES.WORKSPACE,
    key: 'g',
    shift: true,
  }),

  createShortcut({
    id: 'snapping.toggle',
    label: 'Toggle Snapping',
    description: 'Enable or disable workspace snapping.',
    category: SHORTCUT_CATEGORIES.WORKSPACE,
    key: 's',
    shift: true,
  }),

  createShortcut({
    id: 'axes.toggle',
    label: 'Toggle Axes',
    description: 'Show or hide the coordinate axes.',
    category: SHORTCUT_CATEGORIES.WORKSPACE,
    key: 'a',
    shift: true,
  }),

  createShortcut({
    id: 'plane.toggle',
    label: 'Toggle Construction Plane',
    description: 'Show or hide the active construction plane.',
    category: SHORTCUT_CATEGORIES.WORKSPACE,
    key: 'p',
    shift: true,
  }),

  // ----------------------------------------------------------
  // Workspace panels
  // ----------------------------------------------------------

  createShortcut({
    id: 'panel.toolbar',
    label: 'Toggle Toolbar',
    description: 'Show or hide the workspace toolbar.',
    category: SHORTCUT_CATEGORIES.PANELS,
    key: '1',
    shift: true,
    payload: 'toolbar',
  }),

  createShortcut({
    id: 'panel.objectExplorer',
    label: 'Toggle Object Explorer',
    description: 'Show or hide the object explorer.',
    category: SHORTCUT_CATEGORIES.PANELS,
    key: '2',
    shift: true,
    payload: 'objectExplorer',
  }),

  createShortcut({
    id: 'panel.properties',
    label: 'Toggle Properties',
    description: 'Show or hide the properties panel.',
    category: SHORTCUT_CATEGORIES.PANELS,
    key: '3',
    shift: true,
    payload: 'properties',
  }),

  createShortcut({
    id: 'panel.layers',
    label: 'Toggle Layers',
    description: 'Show or hide the layers panel.',
    category: SHORTCUT_CATEGORIES.PANELS,
    key: '4',
    shift: true,
    payload: 'layers',
  }),

  createShortcut({
    id: 'panel.statusBar',
    label: 'Toggle Status Bar',
    description: 'Show or hide the workspace status bar.',
    category: SHORTCUT_CATEGORIES.PANELS,
    key: '5',
    shift: true,
    payload: 'statusBar',
  }),
]);

// ============================================================
// 4. PLATFORM DETECTION
// ============================================================

export const getWorkspaceShortcutPlatform = () => {
  if (typeof navigator === 'undefined') {
    return 'unknown';
  }

  const platform = String(
    navigator.userAgentData?.platform ??
      navigator.platform ??
      navigator.userAgent ??
      ''
  ).toLowerCase();

  if (
    platform.includes('mac') ||
    platform.includes('iphone') ||
    platform.includes('ipad')
  ) {
    return 'mac';
  }

  if (platform.includes('win')) {
    return 'windows';
  }

  if (platform.includes('linux')) {
    return 'linux';
  }

  return 'unknown';
};

const isMacPlatform = (platform) =>
  platform === 'mac';

// ============================================================
// 5. KEY NORMALIZATION
// ============================================================

const normalizeKey = (key) => {
  if (typeof key !== 'string') {
    return '';
  }

  const normalized = key.toLowerCase();

  switch (normalized) {
    case 'esc':
      return 'escape';

    case 'del':
      return 'delete';

    case 'spacebar':
    case ' ':
      return 'space';

    default:
      return normalized;
  }
};

const normalizeKeyboardEventKey = (event) => {
  const key = normalizeKey(event.key);

  // Shift + number keys may produce symbols such as ! or @.
  // Physical digit codes preserve the intended panel shortcut.
  if (
    event.shiftKey &&
    /^Digit[0-9]$/.test(event.code ?? '')
  ) {
    return event.code.slice(-1);
  }

  return key;
};

// ============================================================
// 6. SHORTCUT REGISTRY
// ============================================================

const createBindingSignature = ({
  key,
  primary = false,
  shift = false,
  alt = false,
}) =>
  [
    primary ? 'primary' : '',
    shift ? 'shift' : '',
    alt ? 'alt' : '',
    normalizeKey(key),
  ]
    .filter(Boolean)
    .join('+');

const shortcutRegistry = new Map();
const shortcutIdRegistry = new Map();

for (const shortcut of WORKSPACE_SHORTCUTS) {
  const signature = createBindingSignature(
    shortcut.binding
  );

  if (shortcutRegistry.has(signature)) {
    throw new Error(
      `Duplicate workspace shortcut binding: ${signature}`
    );
  }

  if (shortcutIdRegistry.has(shortcut.id)) {
    throw new Error(
      `Duplicate workspace shortcut ID: ${shortcut.id}`
    );
  }

  shortcutRegistry.set(signature, shortcut);
  shortcutIdRegistry.set(shortcut.id, shortcut);
}

// ============================================================
// 7. SHORTCUT LABEL FORMATTING
// ============================================================

const formatKeyLabel = (key, platform) => {
  const normalized = normalizeKey(key);

  const specialKeys = {
    escape: 'Esc',
    delete: 'Delete',
    backspace: isMacPlatform(platform)
      ? 'Delete'
      : 'Backspace',
    home: 'Home',
    end: 'End',
    enter: 'Enter',
    space: 'Space',
    tab: 'Tab',
    arrowup: '↑',
    arrowdown: '↓',
    arrowleft: '←',
    arrowright: '→',
  };

  return (
    specialKeys[normalized] ??
    normalized.toUpperCase()
  );
};

export const formatWorkspaceShortcut = (
  shortcut,
  platform = getWorkspaceShortcutPlatform()
) => {
  if (!shortcut?.binding) {
    return '';
  }

  const {
    key,
    primary,
    shift,
    alt,
  } = shortcut.binding;

  const parts = [];

  if (primary) {
    parts.push(
      isMacPlatform(platform)
        ? 'Cmd'
        : 'Ctrl'
    );
  }

  if (shift) {
    parts.push('Shift');
  }

  if (alt) {
    parts.push(
      isMacPlatform(platform)
        ? 'Option'
        : 'Alt'
    );
  }

  parts.push(formatKeyLabel(key, platform));

  return parts.join(' + ');
};

export const getWorkspaceShortcut = (id) =>
  shortcutIdRegistry.get(id) ?? null;

export const getWorkspaceShortcutLabel = (
  id,
  platform = getWorkspaceShortcutPlatform()
) =>
  formatWorkspaceShortcut(
    getWorkspaceShortcut(id),
    platform
  );

export const getWorkspaceShortcutDefinitions = (
  platform = getWorkspaceShortcutPlatform()
) =>
  WORKSPACE_SHORTCUTS.map((shortcut) => ({
    ...shortcut,

    binding: {
      ...shortcut.binding,
    },

    shortcutLabel: formatWorkspaceShortcut(
      shortcut,
      platform
    ),
  }));

export const getWorkspaceShortcutsByCategory = (
  platform = getWorkspaceShortcutPlatform()
) => {
  const groups = Object.fromEntries(
    Object.values(SHORTCUT_CATEGORIES).map(
      (category) => [category, []]
    )
  );

  for (
    const shortcut of
    getWorkspaceShortcutDefinitions(platform)
  ) {
    groups[shortcut.category].push(shortcut);
  }

  return groups;
};

// ============================================================
// 8. DOM AND FOCUS PROTECTION
// ============================================================

const isElement = (value) =>
  Boolean(
    value &&
      value.nodeType === 1 &&
      typeof value.matches === 'function'
  );

const matchesOrClosest = (element, selector) =>
  isElement(element) &&
  Boolean(
    element.matches(selector) ||
      element.closest(selector)
  );

const getEventPath = (event) =>
  typeof event.composedPath === 'function'
    ? event.composedPath()
    : [event.target];

const isEditableEvent = (event) => {
  const path = getEventPath(event);

  if (
    path.some(
      (element) =>
        isElement(element) &&
        (
          element.isContentEditable ||
          matchesOrClosest(
            element,
            EDITABLE_SELECTOR
          )
        )
    )
  ) {
    return true;
  }

  const activeElement =
    typeof document !== 'undefined'
      ? document.activeElement
      : null;

  return Boolean(
    activeElement &&
      (
        activeElement.isContentEditable ||
        matchesOrClosest(
          activeElement,
          EDITABLE_SELECTOR
        )
      )
  );
};

const isInteractiveEvent = (event) => {
  const path = getEventPath(event);

  return path.some((element) =>
    matchesOrClosest(
      element,
      INTERACTIVE_SELECTOR
    )
  );
};

const isVisibleElement = (element) => {
  if (
    !isElement(element) ||
    element.hidden ||
    element.closest('[hidden], [aria-hidden="true"]')
  ) {
    return false;
  }

  if (
    typeof window === 'undefined' ||
    typeof window.getComputedStyle !== 'function'
  ) {
    return false;
  }

  const style = window.getComputedStyle(element);

  return (
    style.display !== 'none' &&
    style.visibility !== 'hidden' &&
    element.getClientRects().length > 0
  );
};

const hasBlockingOverlay = () => {
  if (typeof document === 'undefined') {
    return false;
  }

  return Array.from(
    document.querySelectorAll(
      BLOCKING_OVERLAY_SELECTOR
    )
  ).some(isVisibleElement);
};

const resolveWorkspaceElement = (options) => {
  const {
    workspaceRef,
    workspaceElement,
  } = options;

  if (isElement(workspaceRef?.current)) {
    return workspaceRef.current;
  }

  if (isElement(workspaceElement)) {
    return workspaceElement;
  }

  return null;
};

const isWorkspaceFocused = (
  event,
  options
) => {
  if (!options.requireWorkspaceFocus) {
    return true;
  }

  const workspaceElement =
    resolveWorkspaceElement(options);

  if (!workspaceElement) {
    return false;
  }

  const path = getEventPath(event);

  if (path.includes(workspaceElement)) {
    return true;
  }

  const activeElement =
    workspaceElement.ownerDocument?.activeElement;

  return Boolean(
    activeElement &&
      workspaceElement.contains(activeElement)
  );
};

// ============================================================
// 9. BROWSER SHORTCUT PROTECTION
// ============================================================

const RESERVED_PRIMARY_KEYS = new Set([
  'b',
  'c',
  'f',
  'h',
  'j',
  'k',
  'l',
  'n',
  'o',
  'p',
  'q',
  'r',
  's',
  't',
  'u',
  'v',
  'w',
  'x',
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '+',
  '=',
  '-',
  'tab',
  'home',
  'end',
]);

const isReservedBrowserShortcut = (
  event,
  platform
) => {
  const key = normalizeKeyboardEventKey(event);

  const primary = isMacPlatform(platform)
    ? event.metaKey
    : event.ctrlKey;

  if (/^f([1-9]|1[0-2])$/.test(key)) {
    return true;
  }

  if (
    event.altKey &&
    [
      'arrowleft',
      'arrowright',
      'home',
      'tab',
      'f4',
    ].includes(key)
  ) {
    return true;
  }

  if (
    primary &&
    RESERVED_PRIMARY_KEYS.has(key)
  ) {
    return true;
  }

  if (
    event.ctrlKey &&
    event.metaKey
  ) {
    return true;
  }

  if (
    event.altKey &&
    (event.ctrlKey || event.metaKey)
  ) {
    return true;
  }

  return false;
};

// ============================================================
// 10. KEYBOARD EVENT MATCHING
// ============================================================

export const matchWorkspaceShortcut = (
  event,
  platform = getWorkspaceShortcutPlatform()
) => {
  if (!event) {
    return null;
  }

  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.keyCode === 229 ||
    MODIFIER_KEYS.includes(event.key)
  ) {
    return null;
  }

  if (
    typeof event.getModifierState === 'function' &&
    event.getModifierState('AltGraph')
  ) {
    return null;
  }

  if (
    isReservedBrowserShortcut(event, platform)
  ) {
    return null;
  }

  const mac = isMacPlatform(platform);

  // Ignore the non-primary platform modifier.
  if (
    (mac && event.ctrlKey) ||
    (!mac && event.metaKey)
  ) {
    return null;
  }

  const signature = createBindingSignature({
    key: normalizeKeyboardEventKey(event),

    primary: mac
      ? event.metaKey
      : event.ctrlKey,

    shift: event.shiftKey,
    alt: event.altKey,
  });

  const shortcut =
    shortcutRegistry.get(signature) ?? null;

  if (!shortcut) {
    return null;
  }

  if (
    event.repeat &&
    !shortcut.repeat
  ) {
    return null;
  }

  return shortcut;
};

// ============================================================
// 11. OPTIONS NORMALIZATION
// ============================================================

const normalizeOptions = (
  options = EMPTY_OPTIONS
) => {
  const input =
    options &&
    typeof options === 'object'
      ? options
      : EMPTY_OPTIONS;

  return {
    ...DEFAULT_OPTIONS,
    ...input,

    enabled:
      input.enabled !== false,

    requireWorkspaceFocus:
      input.requireWorkspaceFocus !== false,

    enableToolShortcuts:
      input.enableToolShortcuts !== false,

    enableViewportShortcuts:
      input.enableViewportShortcuts !== false,

    enableSelectionShortcuts:
      input.enableSelectionShortcuts !== false,

    enableHistoryShortcuts:
      input.enableHistoryShortcuts !== false,

    enableWorkspaceShortcuts:
      input.enableWorkspaceShortcuts !== false,

    enablePanelShortcuts:
      input.enablePanelShortcuts !== false,

    enableDeleteShortcut:
      input.enableDeleteShortcut !== false,

    preventDefault:
      input.preventDefault !== false,

    stopPropagation:
      input.stopPropagation === true,

    platform:
      ['mac', 'windows', 'linux', 'unknown']
        .includes(input.platform)
        ? input.platform
        : getWorkspaceShortcutPlatform(),
  };
};

const isCategoryEnabled = (
  category,
  options
) => {
  switch (category) {
    case SHORTCUT_CATEGORIES.TOOLS:
      return options.enableToolShortcuts;

    case SHORTCUT_CATEGORIES.VIEWPORT:
      return options.enableViewportShortcuts;

    case SHORTCUT_CATEGORIES.SELECTION:
      return options.enableSelectionShortcuts;

    case SHORTCUT_CATEGORIES.HISTORY:
      return options.enableHistoryShortcuts;

    case SHORTCUT_CATEGORIES.WORKSPACE:
      return options.enableWorkspaceShortcuts;

    case SHORTCUT_CATEGORIES.PANELS:
      return options.enablePanelShortcuts;

    default:
      return false;
  }
};

// ============================================================
// 12. RESULT HELPERS
// ============================================================

const success = (data = {}) => ({
  ok: true,
  ...data,
});

const failure = (
  code,
  message,
  data = {}
) => ({
  ok: false,
  code,
  message,
  ...data,
});

const normalizeActionResult = (result) => {
  if (
    result &&
    typeof result.ok === 'boolean'
  ) {
    return result;
  }

  return failure(
    'INVALID_ACTION_RESULT',
    'Workspace action returned an invalid result.'
  );
};

// ============================================================
// 13. SUPPORTED TOOL RESOLUTION
// ============================================================

const resolveSupportedTool = (tool) => {
  if (SUPPORTED_TOOLS.includes(tool)) {
    return tool;
  }

  if (
    tool === 'move' &&
    SUPPORTED_TOOLS.includes('translate')
  ) {
    return 'translate';
  }

  if (
    tool === 'translate' &&
    SUPPORTED_TOOLS.includes('move')
  ) {
    return 'move';
  }

  return null;
};

// ============================================================
// 14. SHORTCUT AVAILABILITY
// ============================================================

export const isWorkspaceShortcutAvailable = (
  shortcut,
  state = useWorkspaceStore.getState(),
  options = DEFAULT_OPTIONS
) => {
  if (
    !shortcut ||
    !state.initialized ||
    options.enabled === false
  ) {
    return false;
  }

  const normalizedOptions =
    normalizeOptions(options);

  if (
    !isCategoryEnabled(
      shortcut.category,
      normalizedOptions
    )
  ) {
    return false;
  }

  if (shortcut.destructive) {
    if (!normalizedOptions.enableDeleteShortcut) {
      return false;
    }

    if (
      !Array.isArray(state.selectedObjectIds) ||
      state.selectedObjectIds.length === 0
    ) {
      return false;
    }

    return state.selectedObjectIds.every(
      (id) => {
        const object = state.objectsById[id];

        return Boolean(
          object &&
            object.visible &&
            !object.locked
        );
      }
    );
  }

  if (
    shortcut.category ===
    SHORTCUT_CATEGORIES.TOOLS
  ) {
    return Boolean(
      resolveSupportedTool(shortcut.payload)
    );
  }

  if (
    shortcut.category ===
    SHORTCUT_CATEGORIES.VIEWPORT
  ) {
    return (
      state.capabilities.cameraControls === true
    );
  }

  if (
    shortcut.category ===
    SHORTCUT_CATEGORIES.SELECTION &&
    state.capabilities.objectSelection !== true
  ) {
    return false;
  }

  if (
    shortcut.category ===
    SHORTCUT_CATEGORIES.HISTORY &&
    state.capabilities.undoRedo !== true
  ) {
    return false;
  }

  if (
    shortcut.id === 'grid.toggle' ||
    shortcut.id === 'axes.toggle'
  ) {
    return state.capabilities.gridControls === true;
  }

  if (shortcut.id === 'snapping.toggle') {
    return state.capabilities.snapping === true;
  }

  if (shortcut.id === 'plane.toggle') {
    return (
      state.capabilities.constructionPlanes === true
    );
  }

  switch (shortcut.id) {
    case 'history.undo':
      return state.history.past.length > 0;

    case 'history.redo':
    case 'history.redoAlternative':
      return state.history.future.length > 0;

    case 'selection.clear':
      return state.selectedObjectIds.length > 0;

    case 'selection.selectAll':
      return state.objectIds.some((id) => {
        const object = state.objectsById[id];

        return Boolean(
          object &&
            object.visible &&
            !object.locked
        );
      });

    default:
      break;
  }

  if (
    shortcut.category ===
    SHORTCUT_CATEGORIES.PANELS
  ) {
    return Object.prototype.hasOwnProperty.call(
      state.panels,
      shortcut.payload
    );
  }

  return true;
};

// ============================================================
// 15. SAFE DELETE CONFIRMATION
// ============================================================

const createDeleteRequest = (state) => {
  const objectIds = [
    ...state.selectedObjectIds,
  ];

  const objects = objectIds.map((id) => {
    const object = state.objectsById[id];

    return {
      id,
      name: object?.name ?? id,
    };
  });

  return {
    objectIds,
    objects,
    count: objectIds.length,
    revision: state.revision,
  };
};

const defaultConfirmDelete = (request) => {
  if (
    typeof window === 'undefined' ||
    typeof window.confirm !== 'function'
  ) {
    return false;
  }

  const message =
    request.count === 1
      ? `Delete "${request.objects[0].name}"?`
      : `Delete ${request.count} selected preview objects?`;

  return window.confirm(
    `${message}\n\nThis operation can be undone.`
  );
};

let deleteRequestPending = false;

const releaseDeleteRequest = () => {
  deleteRequestPending = false;
};

const executeDeleteShortcut = async (
  actions,
  options
) => {
  if (deleteRequestPending) {
    return failure(
      'DELETE_CONFIRMATION_PENDING',
      'A delete confirmation is already active.'
    );
  }

  const initialState =
    useWorkspaceStore.getState();

  const shortcut = getWorkspaceShortcut(
    'selection.delete'
  );

  if (
    !isWorkspaceShortcutAvailable(
      shortcut,
      initialState,
      options
    )
  ) {
    return failure(
      'DELETE_UNAVAILABLE',
      'Selected objects cannot be deleted.'
    );
  }

  const request =
    createDeleteRequest(initialState);

  const originalObjects = new Map(
    request.objectIds.map((id) => [
      id,
      initialState.objectsById[id],
    ])
  );

  const confirmDelete =
    typeof options.confirmDelete === 'function'
      ? options.confirmDelete
      : defaultConfirmDelete;

  deleteRequestPending = true;

  try {
    const confirmed = await confirmDelete({
      ...request,

      objectIds: [...request.objectIds],

      objects: request.objects.map(
        (object) => ({ ...object })
      ),
    });

    if (confirmed !== true) {
      return success({
        changed: false,
        cancelled: true,
      });
    }

    if (
      typeof options.isExecutionActive ===
        'function' &&
      !options.isExecutionActive()
    ) {
      return failure(
        'SHORTCUT_EXECUTION_CANCELLED',
        'The workspace shortcut owner is no longer active.'
      );
    }

    const latestState =
      useWorkspaceStore.getState();

    if (!latestState.initialized) {
      return failure(
        'WORKSPACE_NOT_INITIALIZED',
        'The workspace is no longer initialized.'
      );
    }

    if (
      latestState.revision !== request.revision
    ) {
      return failure(
        'WORKSPACE_CHANGED',
        'The workspace changed during delete confirmation.'
      );
    }

    const currentSelection =
      latestState.selectedObjectIds;

    const selectionUnchanged =
      currentSelection.length ===
        request.objectIds.length &&
      request.objectIds.every((id) =>
        currentSelection.includes(id)
      );

    if (!selectionUnchanged) {
      return failure(
        'SELECTION_CHANGED',
        'The selection changed during delete confirmation.'
      );
    }

    const objectsUnchanged =
      request.objectIds.every((id) => {
        const object =
          latestState.objectsById[id];

        return Boolean(
          object &&
            object === originalObjects.get(id) &&
            object.visible &&
            !object.locked
        );
      });

    if (!objectsUnchanged) {
      return failure(
        'OBJECTS_CHANGED',
        'Selected objects changed during delete confirmation.'
      );
    }

    return normalizeActionResult(
      actions.removePreviewObjects(
        request.objectIds
      )
    );
  } catch (error) {
    return failure(
      'DELETE_CONFIRMATION_FAILED',
      error instanceof Error
        ? error.message
        : 'Unable to confirm object deletion.'
    );
  } finally {
    releaseDeleteRequest();
  }
};

// ============================================================
// 16. SHORTCUT EXECUTION
// ============================================================

export const executeWorkspaceShortcut = async (
  shortcutId,
  options = EMPTY_OPTIONS
) => {
  const normalizedOptions =
    normalizeOptions(options);

  const shortcut =
    getWorkspaceShortcut(shortcutId);

  if (!shortcut) {
    return failure(
      'SHORTCUT_NOT_FOUND',
      'The requested workspace shortcut does not exist.'
    );
  }

  const state =
    useWorkspaceStore.getState();

  const actions =
    normalizedOptions.actions ?? state;

  if (
    typeof normalizedOptions.isExecutionActive ===
      'function' &&
    !normalizedOptions.isExecutionActive()
  ) {
    return failure(
      'SHORTCUT_EXECUTION_CANCELLED',
      'The workspace shortcut owner is no longer active.'
    );
  }

  if (
    !isWorkspaceShortcutAvailable(
      shortcut,
      state,
      normalizedOptions
    )
  ) {
    return failure(
      'SHORTCUT_UNAVAILABLE',
      'The requested shortcut is currently unavailable.'
    );
  }

  try {
    // --------------------------------------------------------
    // Active tools
    // --------------------------------------------------------

    if (
      shortcut.category ===
      SHORTCUT_CATEGORIES.TOOLS
    ) {
      const tool = resolveSupportedTool(
        shortcut.payload
      );

      if (!tool) {
        return failure(
          'UNSUPPORTED_TOOL',
          'The requested preview tool is unavailable.'
        );
      }

      return normalizeActionResult(
        actions.setActiveTool(tool)
      );
    }

    // --------------------------------------------------------
    // Viewport presets
    // --------------------------------------------------------

    if (shortcut.id.startsWith('view.')) {
      return normalizeActionResult(
        actions.setViewportView(
          shortcut.payload
        )
      );
    }

    // --------------------------------------------------------
    // Workspace panels
    // --------------------------------------------------------

    if (
      shortcut.category ===
      SHORTCUT_CATEGORIES.PANELS
    ) {
      return normalizeActionResult(
        actions.togglePanel(
          shortcut.payload
        )
      );
    }

    // --------------------------------------------------------
    // Individual workspace operations
    // --------------------------------------------------------

    switch (shortcut.id) {
      case 'camera.toggleProjection': {
        const cameraType =
          state.viewport.cameraType ===
          'perspective'
            ? 'orthographic'
            : 'perspective';

        return normalizeActionResult(
          actions.setCameraType(cameraType)
        );
      }

      case 'camera.reset':
        return normalizeActionResult(
          actions.resetCamera()
        );

      case 'selection.selectAll':
        return normalizeActionResult(
          actions.selectAllObjects()
        );

      case 'selection.clear':
        return normalizeActionResult(
          actions.clearSelection()
        );

      case 'selection.delete':
      case 'selection.deleteBackspace':
        return executeDeleteShortcut(
          actions,
          normalizedOptions
        );

      case 'workspace.escape': {
        const toolResult =
          normalizeActionResult(
            actions.resetActiveTool()
          );

        if (!toolResult.ok) {
          return toolResult;
        }

        const selectionResult =
          normalizeActionResult(
            actions.clearSelection()
          );

        if (!selectionResult.ok) {
          return selectionResult;
        }

        return success({
          changed:
            toolResult.changed === true ||
            selectionResult.changed === true,
        });
      }

      case 'history.undo':
        return normalizeActionResult(
          actions.undo()
        );

      case 'history.redo':
      case 'history.redoAlternative':
        return normalizeActionResult(
          actions.redo()
        );

      case 'grid.toggle':
        return normalizeActionResult(
          actions.toggleGrid()
        );

      case 'snapping.toggle':
        return normalizeActionResult(
          actions.toggleSnapping()
        );

      case 'axes.toggle':
        return normalizeActionResult(
          actions.setAxesVisibility(
            !state.grid.showAxes
          )
        );

      case 'plane.toggle':
        return normalizeActionResult(
          actions.toggleConstructionPlane()
        );

      default:
        return failure(
          'UNSUPPORTED_SHORTCUT',
          'The requested shortcut is not implemented.'
        );
    }
  } catch (error) {
    return failure(
      'SHORTCUT_EXECUTION_FAILED',
      error instanceof Error
        ? error.message
        : 'Workspace shortcut execution failed.'
    );
  }
};

// ============================================================
// 17. KEYBOARD EVENT GUARDS
// ============================================================

const shouldIgnoreKeyboardEvent = (
  event,
  options
) => {
  if (
    !event ||
    !options.enabled ||
    event.defaultPrevented ||
    event.isComposing ||
    event.keyCode === 229
  ) {
    return true;
  }

  if (
    typeof document !== 'undefined' &&
    document.visibilityState === 'hidden'
  ) {
    return true;
  }

  if (
    typeof options.isExecutionActive ===
      'function' &&
    !options.isExecutionActive()
  ) {
    return true;
  }

  if (
    !useWorkspaceStore.getState().initialized
  ) {
    return true;
  }

  if (isEditableEvent(event)) {
    return true;
  }

  if (isInteractiveEvent(event)) {
    return true;
  }

  if (hasBlockingOverlay()) {
    return true;
  }

  if (!isWorkspaceFocused(event, options)) {
    return true;
  }

  if (
    typeof options.shouldHandleEvent ===
      'function' &&
    options.shouldHandleEvent(event) === false
  ) {
    return true;
  }

  return false;
};

// ============================================================
// 18. CENTRALIZED EVENT LISTENER REGISTRY
// ============================================================

const listenerOwners = new Map();

let listenerOwnerSequence = 0;
let listenerAttached = false;

const pressedKeys = new Set();

let lastExecutedShortcut = null;
let lastExecutionResult = null;
let executionCount = 0;

const getPhysicalKey = (event) =>
  event.code ||
  normalizeKeyboardEventKey(event);

const getEligibleListenerOwner = (event) => {
  const owners = Array.from(
    listenerOwners.values()
  ).reverse();

  for (const owner of owners) {
    const options = normalizeOptions(
      owner.getOptions()
    );

    try {
      if (
        !shouldIgnoreKeyboardEvent(
          event,
          options
        )
      ) {
        return {
          owner,
          options,
        };
      }
    } catch {
      continue;
    }
  }

  return null;
};

const notifyShortcutResult = (
  result,
  shortcut,
  options
) => {
  if (
    typeof options.isExecutionActive ===
      'function' &&
    !options.isExecutionActive()
  ) {
    return;
  }

  try {
    if (
      result.ok &&
      typeof options.onShortcutExecuted ===
        'function'
    ) {
      options.onShortcutExecuted(
        shortcut,
        result
      );
    }

    if (
      !result.ok &&
      typeof options.onShortcutError ===
        'function'
    ) {
      options.onShortcutError(
        result,
        shortcut
      );
    }
  } catch (error) {
    if (import.meta.env?.DEV) {
      console.error(
        '[JewelCAD] Shortcut callback failed:',
        error
      );
    }
  }
};

// ============================================================
// 19. GLOBAL KEYDOWN HANDLER
// ============================================================

const handleGlobalKeyDown = (event) => {
  const eligible =
    getEligibleListenerOwner(event);

  if (!eligible) {
    return;
  }

  const { options } = eligible;

  const shortcut = matchWorkspaceShortcut(
    event,
    options.platform
  );

  if (!shortcut) {
    return;
  }

  const state =
    useWorkspaceStore.getState();

  if (
    !isWorkspaceShortcutAvailable(
      shortcut,
      state,
      options
    )
  ) {
    return;
  }

  const physicalKey =
    getPhysicalKey(event);

  if (
    !shortcut.repeat &&
    pressedKeys.has(physicalKey)
  ) {
    return;
  }

  pressedKeys.add(physicalKey);

  if (
    options.preventDefault &&
    event.cancelable
  ) {
    event.preventDefault();
  }

  if (options.stopPropagation) {
    event.stopPropagation();
  }

  lastExecutedShortcut = shortcut.id;
  executionCount += 1;

  executeWorkspaceShortcut(
    shortcut.id,
    options
  )
    .then((result) => {
      lastExecutionResult = {
        shortcutId: shortcut.id,
        ok: result.ok,
        changed: result.changed === true,
        cancelled: result.cancelled === true,
        code: result.code ?? null,
      };

      notifyShortcutResult(
        result,
        shortcut,
        options
      );
    })
    .catch((error) => {
      const result = failure(
        'SHORTCUT_EXECUTION_FAILED',
        error instanceof Error
          ? error.message
          : 'Unexpected shortcut execution error.'
      );

      lastExecutionResult = {
        shortcutId: shortcut.id,
        ok: false,
        changed: false,
        cancelled: false,
        code: result.code,
      };

      notifyShortcutResult(
        result,
        shortcut,
        options
      );
    });
};

// ============================================================
// 20. KEYUP AND WINDOW BLUR HANDLERS
// ============================================================

const handleGlobalKeyUp = (event) => {
  pressedKeys.delete(
    getPhysicalKey(event)
  );
};

const handleWindowBlur = () => {
  pressedKeys.clear();
};

const handleVisibilityChange = () => {
  if (
    typeof document !== 'undefined' &&
    document.visibilityState === 'hidden'
  ) {
    pressedKeys.clear();
  }
};

// ============================================================
// 21. EVENT LISTENER MANAGEMENT
// ============================================================

const attachGlobalListeners = () => {
  if (
    listenerAttached ||
    typeof window === 'undefined' ||
    typeof document === 'undefined'
  ) {
    return;
  }

  window.addEventListener(
    'keydown',
    handleGlobalKeyDown,
    false
  );

  window.addEventListener(
    'keyup',
    handleGlobalKeyUp,
    false
  );

  window.addEventListener(
    'blur',
    handleWindowBlur
  );

  document.addEventListener(
    'visibilitychange',
    handleVisibilityChange
  );

  listenerAttached = true;
};

const detachGlobalListeners = () => {
  if (
    !listenerAttached ||
    typeof window === 'undefined' ||
    typeof document === 'undefined'
  ) {
    return;
  }

  window.removeEventListener(
    'keydown',
    handleGlobalKeyDown,
    false
  );

  window.removeEventListener(
    'keyup',
    handleGlobalKeyUp,
    false
  );

  window.removeEventListener(
    'blur',
    handleWindowBlur
  );

  document.removeEventListener(
    'visibilitychange',
    handleVisibilityChange
  );

  pressedKeys.clear();

  listenerAttached = false;
};

const registerShortcutOwner = (getOptions) => {
  if (typeof getOptions !== 'function') {
    throw new TypeError(
      'Workspace shortcut owner requires an options getter.'
    );
  }

  listenerOwnerSequence += 1;

  const ownerId =
    listenerOwnerSequence;

  listenerOwners.set(ownerId, {
    id: ownerId,

    getOptions: () => {
      const options = getOptions();

      return {
        ...options,

        isExecutionActive: () =>
          listenerOwners.has(ownerId) &&
          getOptions().enabled !== false,
      };
    },
  });

  attachGlobalListeners();

  let released = false;

  return () => {
    if (released) {
      return;
    }

    released = true;

    listenerOwners.delete(ownerId);

    if (listenerOwners.size === 0) {
      detachGlobalListeners();
    }
  };
};

// ============================================================
// 22. SHORTCUT INTEGRATION DIAGNOSTICS
// ============================================================

export const getWorkspaceShortcutDiagnostics =
  () => {
    const state =
      useWorkspaceStore.getState();

    const issues = [];
    const warnings = [];

    const shortcutIds =
      WORKSPACE_SHORTCUTS.map(
        (shortcut) => shortcut.id
      );

    const bindingSignatures =
      WORKSPACE_SHORTCUTS.map(
        (shortcut) =>
          createBindingSignature(
            shortcut.binding
          )
      );

    if (
      new Set(shortcutIds).size !==
      shortcutIds.length
    ) {
      issues.push(
        'Duplicate shortcut identifiers detected.'
      );
    }

    if (
      new Set(bindingSignatures).size !==
      bindingSignatures.length
    ) {
      issues.push(
        'Duplicate shortcut bindings detected.'
      );
    }

    if (
      listenerOwners.size === 0 &&
      listenerAttached
    ) {
      issues.push(
        'Keyboard listeners exist without an active owner.'
      );
    }

    if (
      listenerOwners.size > 0 &&
      !listenerAttached &&
      typeof window !== 'undefined'
    ) {
      issues.push(
        'Active shortcut owners have no registered listener.'
      );
    }

    const unsupportedTools =
      WORKSPACE_SHORTCUTS
        .filter(
          (shortcut) =>
            shortcut.category ===
            SHORTCUT_CATEGORIES.TOOLS
        )
        .filter(
          (shortcut) =>
            !resolveSupportedTool(
              shortcut.payload
            )
        )
        .map(
          (shortcut) => shortcut.payload
        );

    if (unsupportedTools.length > 0) {
      warnings.push(
        `Unavailable preview tools: ${unsupportedTools.join(', ')}`
      );
    }

    if (!state.initialized) {
      warnings.push(
        'The workspace is not initialized.'
      );
    }

    if (listenerOwners.size > 1) {
      warnings.push(
        'Multiple shortcut owners are registered. Only one eligible owner handles each event.'
      );
    }

    warnings.push(
      'Local repository integration remains unverified.'
    );

    warnings.push(
      'All five unresolved Phase 3 steps remain deferred.'
    );

    return {
      status:
        issues.length === 0
          ? 'healthy'
          : 'invalid',

      platform:
        getWorkspaceShortcutPlatform(),

      workspaceInitialized:
        state.initialized,

      registeredShortcutCount:
        WORKSPACE_SHORTCUTS.length,

      uniqueShortcutCount:
        shortcutRegistry.size,

      activeListenerOwners:
        listenerOwners.size,

      listenerAttached,

      pressedKeyCount:
        pressedKeys.size,

      deleteConfirmationPending:
        deleteRequestPending,

      executionCount,

      lastExecutedShortcut,

      lastExecutionResult:
        lastExecutionResult
          ? { ...lastExecutionResult }
          : null,

      supportedTools: [
        ...SUPPORTED_TOOLS,
      ],

      unsupportedTools,

      sourceContractsVerified: false,

      deferredPhase3Steps: 5,

      issues,
      warnings,
    };
  };

// ============================================================
// 23. CENTRALIZED REACT SHORTCUT HOOK
// ============================================================

export const useWorkspaceShortcuts = (
  options = EMPTY_OPTIONS
) => {
  const actions =
    useWorkspaceActions();

  const normalizedOptions =
    normalizeOptions(options);

  const optionsRef = useRef({
    ...normalizedOptions,
    actions,
  });

  const enabled =
    normalizedOptions.enabled;

  const platform =
    normalizedOptions.platform;

  // Update committed options without re-registering listeners.
  useEffect(() => {
    optionsRef.current = {
      ...normalizeOptions(options),
      actions,
    };
  }, [
    options,
    actions,
  ]);

  // Register one owner per mounted hook.
  // Cleanup is safe during React Strict Mode effect replay.
  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    return registerShortcutOwner(
      () => optionsRef.current
    );
  }, [enabled]);

  const shortcuts = useMemo(
    () =>
      getWorkspaceShortcutDefinitions(
        platform
      ),
    [platform]
  );

  const shortcutsByCategory = useMemo(
    () =>
      getWorkspaceShortcutsByCategory(
        platform
      ),
    [platform]
  );

  const shortcutUtilities = useMemo(
    () => ({
      getShortcut: (id) =>
        getWorkspaceShortcut(id),

      getShortcutLabel: (id) =>
        getWorkspaceShortcutLabel(
          id,
          platform
        ),

      isShortcutAvailable: (id) =>
        isWorkspaceShortcutAvailable(
          getWorkspaceShortcut(id),
          useWorkspaceStore.getState(),
          optionsRef.current
        ),

      executeShortcut: (id) =>
        executeWorkspaceShortcut(
          id,
          optionsRef.current
        ),

      getDiagnostics: () =>
        getWorkspaceShortcutDiagnostics(),
    }),
    [platform]
  );

  return useMemo(
    () => ({
      enabled,
      platform,
      shortcuts,
      shortcutsByCategory,
      ...shortcutUtilities,
    }),
    [
      enabled,
      platform,
      shortcuts,
      shortcutsByCategory,
      shortcutUtilities,
    ]
  );
};

// ============================================================
// 24. SHORTCUT LABEL HOOK
// ============================================================

export const useWorkspaceShortcutLabel = (
  shortcutId,
  platform = getWorkspaceShortcutPlatform()
) =>
  useMemo(
    () =>
      getWorkspaceShortcutLabel(
        shortcutId,
        platform
      ),
    [
      shortcutId,
      platform,
    ]
  );

// ============================================================
// 25. SHORTCUT CATALOG HOOK
// ============================================================

export const useWorkspaceShortcutCatalog = (
  platform = getWorkspaceShortcutPlatform()
) =>
  useMemo(
    () => ({
      platform,

      shortcuts:
        getWorkspaceShortcutDefinitions(
          platform
        ),

      categories:
        getWorkspaceShortcutsByCategory(
          platform
        ),

      totalShortcuts:
        WORKSPACE_SHORTCUTS.length,
    }),
    [platform]
  );

// ============================================================
// 26. REACTIVE SHORTCUT AVAILABILITY HOOK
// ============================================================

export const useWorkspaceShortcutAvailability = (
  shortcutId,
  options = EMPTY_OPTIONS
) => {
  const selector = useMemo(
    () => {
      const shortcut =
        getWorkspaceShortcut(shortcutId);

      const normalizedOptions =
        normalizeOptions(options);

      return (state) =>
        isWorkspaceShortcutAvailable(
          shortcut,
          state,
          normalizedOptions
        );
    },
    [
      shortcutId,
      options,
    ]
  );

  return useWorkspaceStore(selector);
};

// ============================================================
// 27. PUBLIC EXPORTS
// ============================================================

export {
  SHORTCUT_CATEGORIES,
  DEFAULT_OPTIONS as WORKSPACE_SHORTCUT_DEFAULT_OPTIONS,
};

// ============================================================
// 28. DEFAULT EXPORT
// ============================================================

export default useWorkspaceShortcuts;

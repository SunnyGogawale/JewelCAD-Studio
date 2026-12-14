
// web/src/features/cad/components/WorkspaceObjectExplorer.jsx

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
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  SvgIcon,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';

import { alpha } from '@mui/material/styles';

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
  useWorkspaceTokens,
} from '../providers/WorkspaceProvider.jsx';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.2.9
 * CAD Workspace Object Explorer
 *
 * Responsibilities:
 * - Display the centralized preview object registry.
 * - Synchronize object selection with Zustand.
 * - Search and filter preview objects.
 * - Manage visibility, locking and renaming.
 * - Confirm destructive operations.
 * - Provide accessible keyboard navigation.
 *
 * Restrictions:
 * - No independent object registry.
 * - No direct Three.js scene mutations.
 * - No geometry creation or modification.
 * - No project persistence.
 * - No backend integration.
 *
 * Hierarchy is display-only.
 * Reparenting and grouping remain disabled.
 *
 * Store action signatures require local verification.
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_OBJECT_EXPLORER_VERSION =
  '1.0.0';

export const WORKSPACE_OBJECT_FILTERS =
  Object.freeze({
    ALL: 'all',
    VISIBLE: 'visible',
    HIDDEN: 'hidden',
    LOCKED: 'locked',
    UNLOCKED: 'unlocked',
    SELECTED: 'selected',
  });

export const WORKSPACE_OBJECT_SORT_OPTIONS =
  Object.freeze({
    DEFAULT: 'default',
    NAME_ASC: 'name-asc',
    NAME_DESC: 'name-desc',
    TYPE: 'type',
  });

export const WORKSPACE_OBJECT_TYPES =
  Object.freeze({
    BOX: 'box',
    CUBE: 'cube',
    SPHERE: 'sphere',
    CYLINDER: 'cylinder',
    CONE: 'cone',
    TORUS: 'torus',
    RING: 'ring',
    PLANE: 'plane',
    GEMSTONE: 'gemstone',
    DIAMOND: 'diamond',
    GROUP: 'group',
    MESH: 'mesh',
    UNKNOWN: 'unknown',
  });

export const WORKSPACE_OBJECT_EXPLORER_DEFAULTS =
  Object.freeze({
    enabled: true,

    showSearch: true,
    showFilters: true,
    showSorting: true,
    showStatistics: true,

    showObjectType: true,
    showVisibilityControls: true,
    showLockControls: true,
    showContextMenu: true,

    enableMultiSelection: true,
    enableRangeSelection: true,
    enableRename: true,
    enableDelete: true,

    confirmDeletion: true,

    maximumNameLength: 120,
    maximumSearchLength: 200,

    rowHeight: 38,
    indentation: 14,
    maximumHierarchyDepth: 12,

    searchDebounceMs: 150,

    emptyMessage:
      'No preview objects available.',
  });

const EMPTY_OBJECT =
  Object.freeze({});

const EMPTY_ARRAY =
  Object.freeze([]);

const EMPTY_SELECTION =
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
    hierarchyEditing: false,
  });

// ============================================================
// 2. GENERAL UTILITIES
// ============================================================

const clamp = (
  value,
  minimum,
  maximum
) =>
  Math.min(
    maximum,
    Math.max(minimum, value)
  );

const normalizeNumber = (
  value,
  fallback,
  minimum,
  maximum
) =>
  clamp(
    typeof value === 'number' &&
      Number.isFinite(value)
      ? value
      : fallback,
    minimum,
    maximum
  );

const normalizeText = (
  value,
  fallback = ''
) =>
  typeof value === 'string'
    ? value.trim()
    : fallback;

const isValidId = (value) =>
  typeof value === 'string' &&
  value.trim().length > 0;

const uniqueIds = (values) =>
  [
    ...new Set(
      Array.isArray(values)
        ? values.filter(isValidId)
        : []
    ),
  ];

const normalizeSearch = (value) =>
  normalizeText(value)
    .toLocaleLowerCase();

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
    return;
  }

  try {
    callback(...args);
  } catch (error) {
    if (import.meta.env?.DEV) {
      console.error(
        '[JewelCAD] Object Explorer callback:',
        error
      );
    }
  }
};

const createFailure = (
  message,
  code = 'OBJECT_EXPLORER_ERROR'
) => ({
  ok: false,
  changed: false,
  code,
  message,
});

const normalizeActionResult = (
  result
) => {
  if (
    result &&
    typeof result === 'object' &&
    typeof result.ok === 'boolean'
  ) {
    return result;
  }

  if (result === false) {
    return createFailure(
      'The workspace rejected the operation.'
    );
  }

  // Unknown action contracts must not be
  // reported as confirmed success.

  return {
    ok: null,
    changed: null,
    unverified: true,
    message:
      'The workspace action result could not be verified.',
  };
};

// ============================================================
// 3. CONFIGURATION
// ============================================================

export const resolveWorkspaceObjectExplorerConfig =
  (options = EMPTY_OBJECT) => {
    const source =
      options &&
      typeof options === 'object'
        ? options
        : EMPTY_OBJECT;

    const defaults =
      WORKSPACE_OBJECT_EXPLORER_DEFAULTS;

    return Object.freeze({
      ...defaults,

      enabled:
        source.enabled !== false,

      showSearch:
        source.showSearch !== false,

      showFilters:
        source.showFilters !== false,

      showSorting:
        source.showSorting !== false,

      showStatistics:
        source.showStatistics !== false,

      showObjectType:
        source.showObjectType !== false,

      showVisibilityControls:
        source.showVisibilityControls !== false,

      showLockControls:
        source.showLockControls !== false,

      showContextMenu:
        source.showContextMenu !== false,

      enableMultiSelection:
        source.enableMultiSelection !== false,

      enableRangeSelection:
        source.enableRangeSelection !== false,

      enableRename:
        source.enableRename !== false,

      enableDelete:
        source.enableDelete !== false,

      // Destructive operations always require
      // confirmation during this development phase.

      confirmDeletion: true,

      maximumNameLength:
        Math.round(
          normalizeNumber(
            source.maximumNameLength,
            defaults.maximumNameLength,
            1,
            120
          )
        ),

      maximumSearchLength:
        Math.round(
          normalizeNumber(
            source.maximumSearchLength,
            defaults.maximumSearchLength,
            1,
            500
          )
        ),

      rowHeight:
        normalizeNumber(
          source.rowHeight,
          defaults.rowHeight,
          32,
          64
        ),

      indentation:
        normalizeNumber(
          source.indentation,
          defaults.indentation,
          8,
          24
        ),

      maximumHierarchyDepth:
        Math.round(
          normalizeNumber(
            source.maximumHierarchyDepth,
            defaults.maximumHierarchyDepth,
            1,
            20
          )
        ),

      searchDebounceMs:
        Math.round(
          normalizeNumber(
            source.searchDebounceMs,
            defaults.searchDebounceMs,
            0,
            1000
          )
        ),

      emptyMessage:
        normalizeText(
          source.emptyMessage,
          defaults.emptyMessage
        ) || defaults.emptyMessage,
    });
  };

// ============================================================
// 4. ZUSTAND SELECTORS
// ============================================================

const selectInitialized = (state) =>
  state.initialized === true;

const selectObjectsById = (state) =>
  state.objectsById ?? EMPTY_OBJECT;

const selectObjectIds = (state) =>
  state.objectIds ?? EMPTY_ARRAY;

const selectSelectedObjectIds = (state) =>
  state.selectedObjectIds ??
  EMPTY_SELECTION;

const selectPrimarySelectedObjectId =
  (state) =>
    state.primarySelectedObjectId ??
    null;

const selectCapabilities = (state) =>
  state.capabilities ?? EMPTY_OBJECT;

// ============================================================
// 5. OBJECT NORMALIZATION
// ============================================================

export const normalizeWorkspaceExplorerObject =
  (object, id) => {
    if (
      !object ||
      typeof object !== 'object' ||
      !isValidId(id)
    ) {
      return null;
    }

    return {
      id,

      name:
        normalizeText(object.name) ||
        normalizeText(object.label) ||
        id,

      type:
        normalizeText(
          object.type ??
          object.geometryType ??
          object.kind,
          'unknown'
        ).toLowerCase() ||
        'unknown',

      visible:
        object.visible !== false,

      locked:
        object.locked === true,

      parentId:
        isValidId(object.parentId) &&
        object.parentId !== id
          ? object.parentId
          : null,

      preview:
        true,

      manufacturingReady:
        false,
    };
  };

export const createWorkspaceExplorerRegistry =
  (
    objectsById,
    objectIds
  ) => {
    const registry = [];

    const ids =
      uniqueIds(objectIds);

    for (const id of ids) {
      if (
        !Object.prototype.hasOwnProperty.call(
          objectsById,
          id
        )
      ) {
        continue;
      }

      const object =
        normalizeWorkspaceExplorerObject(
          objectsById[id],
          id
        );

      if (object) {
        registry.push(object);
      }
    }

    return registry;
  };

// ============================================================
// 6. HIERARCHY RESOLUTION
//
// Invalid parents and circular references are handled
// without modifying the original registry.
// ============================================================

export const resolveWorkspaceObjectHierarchy =
  (
    objects,
    maximumDepth = 12
  ) => {
    const registry =
      new Map(
        objects.map(
          (object) => [
            object.id,
            object,
          ]
        )
      );

    const children =
      new Map();

    const roots = [];

    const warnings = [];

    const validParent = (
      object
    ) => {
      let parentId =
        object.parentId;

      if (!parentId) {
        return null;
      }

      const visited =
        new Set([
          object.id,
        ]);

      while (parentId) {
        if (
          visited.has(parentId)
        ) {
          warnings.push({
            id: object.id,
            code:
              'CIRCULAR_HIERARCHY',
          });

          return null;
        }

        visited.add(parentId);

        const parent =
          registry.get(parentId);

        if (!parent) {
          warnings.push({
            id: object.id,
            code:
              'MISSING_PARENT',
          });

          return null;
        }

        parentId =
          parent.parentId;
      }

      return object.parentId;
    };

    for (const object of objects) {
      const parentId =
        validParent(object);

      if (!parentId) {
        roots.push(object);
        continue;
      }

      if (
        !children.has(parentId)
      ) {
        children.set(
          parentId,
          []
        );
      }

      children
        .get(parentId)
        .push(object);
    }

    const rows = [];

    const visited =
      new Set();

    const walk = (
      object,
      depth = 0
    ) => {
      if (
        visited.has(object.id)
      ) {
        return;
      }

      visited.add(object.id);

      const descendants =
        children.get(object.id) ??
        EMPTY_ARRAY;

      rows.push({
        ...object,

        depth:
          Math.min(
            depth,
            maximumDepth
          ),

        hasChildren:
          descendants.length > 0,

        childCount:
          descendants.length,
      });

      for (
        const child of descendants
      ) {
        walk(
          child,
          depth + 1
        );
      }
    };

    for (const root of roots) {
      walk(root);
    }

    // Ensure malformed hierarchy metadata
    // never causes objects to disappear.

    for (const object of objects) {
      if (
        !visited.has(object.id)
      ) {
        walk(object);
      }
    }

    return {
      rows,
      children,
      warnings,
    };
  };

// ============================================================
// 7. SEARCH AND FILTERING
// ============================================================

export const matchesWorkspaceObjectSearch =
  (
    object,
    search
  ) => {
    const normalized =
      normalizeSearch(search);

    if (!normalized) {
      return true;
    }

    const terms =
      normalized
        .split(/\s+/)
        .filter(Boolean);

    const searchable =
      [
        object.id,
        object.name,
        object.type,
      ]
        .join(' ')
        .toLowerCase();

    return terms.every(
      (term) =>
        searchable.includes(term)
    );
  };

export const matchesWorkspaceObjectFilter =
  (
    object,
    filter,
    selectedIds
  ) => {
    switch (filter) {
      case 'visible':
        return object.visible;

      case 'hidden':
        return !object.visible;

      case 'locked':
        return object.locked;

      case 'unlocked':
        return !object.locked;

      case 'selected':
        return selectedIds.has(
          object.id
        );

      case 'all':
      default:
        return true;
    }
  };

export const sortWorkspaceExplorerObjects =
  (
    objects,
    sort
  ) => {
    const result =
      [...objects];

    switch (sort) {
      case 'name-asc':
        return result.sort(
          (a, b) =>
            a.name.localeCompare(
              b.name,
              undefined,
              {
                numeric: true,
                sensitivity: 'base',
              }
            )
        );

      case 'name-desc':
        return result.sort(
          (a, b) =>
            b.name.localeCompare(
              a.name,
              undefined,
              {
                numeric: true,
                sensitivity: 'base',
              }
            )
        );

      case 'type':
        return result.sort(
          (a, b) =>
            a.type.localeCompare(
              b.type
            ) ||
            a.name.localeCompare(
              b.name
            )
        );

      default:
        return result;
    }
  };

// ============================================================
// 8. OBJECT STATISTICS
// ============================================================

export const calculateWorkspaceObjectStatistics =
  (
    objects,
    selectedIds = EMPTY_ARRAY
  ) => {
    const selection =
      new Set(selectedIds);

    const statistics = {
      total: objects.length,
      visible: 0,
      hidden: 0,
      locked: 0,
      unlocked: 0,
      selected: 0,
      deletableSelected: 0,
      byType: {},
    };

    for (const object of objects) {
      if (object.visible) {
        statistics.visible += 1;
      } else {
        statistics.hidden += 1;
      }

      if (object.locked) {
        statistics.locked += 1;
      } else {
        statistics.unlocked += 1;
      }

      if (
        selection.has(object.id)
      ) {
        statistics.selected += 1;

        if (!object.locked) {
          statistics.deletableSelected += 1;
        }
      }

      const type =
        object.type;

      // Define own properties to avoid
      // inherited property collisions.

      if (
        !Object.prototype.hasOwnProperty.call(
          statistics.byType,
          type
        )
      ) {
        Object.defineProperty(
          statistics.byType,
          type,
          {
            value: 0,
            writable: true,
            enumerable: true,
            configurable: true,
          }
        );
      }

      statistics.byType[type] += 1;
    }

    return statistics;
  };

// ============================================================
// 9. RANGE SELECTION
// ============================================================

export const resolveWorkspaceObjectSelectionRange =
  (
    visibleIds,
    anchorId,
    targetId
  ) => {
    const ids =
      uniqueIds(visibleIds);

    const start =
      ids.indexOf(anchorId);

    const end =
      ids.indexOf(targetId);

    if (end < 0) {
      return [];
    }

    if (start < 0) {
      return [targetId];
    }

    return ids.slice(
      Math.min(start, end),
      Math.max(start, end) + 1
    );
  };

// ============================================================
// 10. OBJECT NAME VALIDATION
// ============================================================

export const validateWorkspaceExplorerObjectName =
  (
    value,
    maximumLength = 120
  ) => {
    const name =
      normalizeText(value);

    if (!name) {
      return {
        valid: false,
        message:
          'Object name is required.',
      };
    }

    if (
      name.length >
      maximumLength
    ) {
      return {
        valid: false,
        message:
          `Object name cannot exceed ${maximumLength} characters.`,
      };
    }

    if (
      Array.from(name).some(
        (character) => {
          const codePoint =
            character.codePointAt(0);

          return (
            codePoint <= 0x1f ||
            codePoint === 0x7f
          );
        }
      )
    ) {
      return {
        valid: false,
        message:
          'Object name contains unsupported characters.',
      };
    }

    return {
      valid: true,
      value: name,
      message: '',
    };
  };

// ============================================================
// 11. INLINE SVG ICONS
//
// No additional icon package is required.
// ============================================================

const ICON_PATHS =
  Object.freeze({
    search:
      'M10 2a8 8 0 105.29 14l5.7 5.7 1.42-1.42-5.7-5.7A8 8 0 0010 2zm0 2a6 6 0 110 12 6 6 0 010-12z',

    cube:
      'M12 2 3 7v10l9 5 9-5V7l-9-5zm0 2.3L18 7.6l-6 3.3-6-3.3L12 4.3zM5 9.3l6 3.3v6.8l-6-3.3V9.3zm8 10.1v-6.8l6-3.3v6.8l-6 3.3z',

    sphere:
      'M12 2a10 10 0 100 20 10 10 0 000-20zm0 2c1.8 0 3.6 3.2 4 7H8c.4-3.8 2.2-7 4-7zM4.1 11a8 8 0 014.4-6.2A15 15 0 006 11H4.1zm0 2H6a15 15 0 002.5 6.2A8 8 0 014.1 13zM12 20c-1.8 0-3.6-3.2-4-7h8c-.4 3.8-2.2 7-4 7zm3.5-.8A15 15 0 0018 13h1.9a8 8 0 01-4.4 6.2zM18 11a15 15 0 00-2.5-6.2 8 8 0 014.4 6.2H18z',

    cylinder:
      'M12 2C7 2 4 4 4 7v10c0 3 3 5 8 5s8-2 8-5V7c0-3-3-5-8-5zm0 2c3.5 0 6 1.3 6 3s-2.5 3-6 3-6-1.3-6-3 2.5-3 6-3zm-6 6.4c1.5 1 3.5 1.6 6 1.6s4.5-.6 6-1.6V17c0 1.7-2.5 3-6 3s-6-1.3-6-3v-6.6z',

    cone:
      'M12 2 3 19c0 2 4 3 9 3s9-1 9-3L12 2zm0 4.5 6.5 12.2c-1 .7-3.4 1.3-6.5 1.3s-5.5-.6-6.5-1.3L12 6.5z',

    ring:
      'M12 2a10 10 0 100 20 10 10 0 000-20zm0 2a8 8 0 110 16 8 8 0 010-16zm0 3a5 5 0 100 10 5 5 0 000-10zm0 2a3 3 0 110 6 3 3 0 010-6z',

    diamond:
      'M5 3h14l4 6-11 13L1 9l4-6zm1 2L3.5 8h5L6 5zm3 0 3 3 3-3H9zm9 0-2.5 3h5L18 5zM4 10l6 8-3-8H4zm5 0 3 9 3-9H9zm8 0-3 8 6-8h-3z',

    plane:
      'M2 6h20v12H2V6zm2 2v8h16V8H4z',

    folder:
      'M10 4H2v16h20V6H12l-2-2zM4 8h16v10H4V8z',

    eye:
      'M12 4C6 4 2 8 0 12c2 4 6 8 12 8s10-4 12-8c-2-4-6-8-12-8zm0 2c4.5 0 8 3 9.7 6-1.7 3-5.2 6-9.7 6S4 15 2.3 12C4 9 7.5 6 12 6zm0 2a4 4 0 100 8 4 4 0 000-8z',

    eyeOff:
      'M3 2 1.6 3.4l4 4C3 9 1.3 11 0 12c2 4 6 8 12 8 2.2 0 4.2-.6 6-1.6l3 3 1.4-1.4L3 2zm9 4c4.5 0 8 3 9.7 6a16 16 0 01-2.5 3l1.4 1.4C22 15 23 13.5 24 12c-2-4-6-8-12-8-1.4 0-2.8.2-4 .7l1.6 1.6L12 6zM7 9l2 2a4 4 0 005 5l2 2c-1.2.4-2.5.6-4 .6-4.5 0-8-3-9.7-6A15 15 0 017 9z',

    lock:
      'M12 2a5 5 0 00-5 5v3H4v12h16V10h-3V7a5 5 0 00-5-5zm-3 5a3 3 0 016 0v3H9V7zm-3 5h12v8H6v-8zm5 2v4h2v-4h-2z',

    unlock:
      'M12 2a5 5 0 00-5 5v3H4v12h16V10H9V7a3 3 0 016 0h2a5 5 0 00-5-5zM6 12h12v8H6v-8zm5 2v4h2v-4h-2z',

    more:
      'M12 3a2 2 0 100 4 2 2 0 000-4zm0 7a2 2 0 100 4 2 2 0 000-4zm0 7a2 2 0 100 4 2 2 0 000-4z',

    edit:
      'm17 2 5 5L8 21H3v-5L17 2zm0 2.8L5 16.8V19h2.2L19.2 7 17 4.8z',

    delete:
      'M9 3h6l1 2h5v2H3V5h5l1-2zM5 9h14l-1 13H6L5 9zm2.2 2 .7 9h8.2l.7-9H7.2zM10 12h1v6h-1v-6zm3 0h1v6h-1v-6z',

    chevron:
      'm9 5 7 7-7 7-1.4-1.4 5.6-5.6-5.6-5.6L9 5z',

    expand:
      'm5 9 7 7 7-7-1.4-1.4-5.6 5.6-5.6-5.6L5 9z',

    close:
      'm6 4.6 6 6 6-6L19.4 6l-6 6 6 6-1.4 1.4-6-6-6 6L4.6 18l6-6-6-6L6 4.6z',

    check:
      'm9 16.2-4.2-4.2L3.4 13.4 9 19l12-12-1.4-1.4L9 16.2z',

    layers:
      'm12 2 11 6-11 6L1 8l11-6zm0 2.3L5.2 8l6.8 3.7L18.8 8 12 4.3zM2 12l10 5.5L22 12v2.3l-10 5.5-10-5.5V12zm0 5 10 5.5L22 17v2l-10 5-10-5v-2z',
  });

const ExplorerIcon = memo(
  function ExplorerIcon({
    name,
    sx,
    ...props
  }) {
    return (
      <SvgIcon
        fontSize="small"
        sx={sx}
        {...props}
      >
        <path
          d={
            ICON_PATHS[name] ??
            ICON_PATHS.cube
          }
        />
      </SvgIcon>
    );
  }
);

export const resolveWorkspaceObjectIcon =
  (type) => {
    switch (type) {
      case 'box':
      case 'cube':
        return 'cube';

      case 'sphere':
        return 'sphere';

      case 'cylinder':
        return 'cylinder';

      case 'cone':
        return 'cone';

      case 'torus':
      case 'ring':
        return 'ring';

      case 'gemstone':
      case 'diamond':
        return 'diamond';

      case 'plane':
        return 'plane';

      case 'group':
        return 'folder';

      default:
        return 'cube';
    }
  };

// ============================================================
// 12. DEBOUNCED SEARCH HOOK
// ============================================================

const useDebouncedValue = (
  value,
  delay
) => {
  const [
    debounced,
    setDebounced,
  ] = useState(value);

  useEffect(() => {
    const timeout =
      setTimeout(
        () =>
          setDebounced(value),
        delay
      );

    return () => {
      clearTimeout(timeout);
    };
  }, [
    value,
    delay,
  ]);

  return debounced;
};

// ============================================================
// 13. ACTION EXECUTION
// ============================================================

const executeExplorerAction = (
  action,
  ...args
) => {
  if (
    typeof action !== 'function'
  ) {
    return createFailure(
      'This workspace operation is unavailable.',
      'ACTION_UNAVAILABLE'
    );
  }

  try {
    return normalizeActionResult(
      action(...args)
    );
  } catch (error) {
    return createFailure(
      import.meta.env?.DEV
        ? error?.message ||
          'Workspace operation failed.'
        : 'Workspace operation failed.',
      'ACTION_FAILED'
    );
  }
};

// ============================================================
// 14. OBJECT ROW
// ============================================================

const WorkspaceObjectExplorerRow =
  memo(
    function WorkspaceObjectExplorerRow({
      object,

      selected,
      primarySelected,
      focused,
      expanded,

      disabled,

      config,
      tokens,

      rowId,

      onSelect,
      onToggleExpanded,
      onToggleVisibility,
      onToggleLock,
      onContextMenu,
      onRename,
      onFocusRow,
    }) {
      const selectedColor =
        getToken(
          tokens,
          'explorer.selectedBackground',
          alpha(
            '#0F969C',
            0.16
          )
        );

      const hoverColor =
        getToken(
          tokens,
          'explorer.hoverBackground',
          alpha(
            '#0F969C',
            0.08
          )
        );

      const handleClick =
        (event) => {
          onSelect(
            object.id,
            event
          );
        };

      const stopAndRun =
        (callback) =>
          (event) => {
            event.stopPropagation();

            callback(
              object.id,
              event
            );
          };

      return (
        <Box
          id={rowId}
          role="option"
          aria-selected={selected}
          aria-disabled={disabled}
          data-object-id={object.id}
          data-workspace-object-row="true"
          tabIndex={-1}
          onMouseDown={() =>
            onFocusRow(object.id)
          }
          onClick={handleClick}
          onDoubleClick={() => {
            if (
              !disabled &&
              !object.locked &&
              config.enableRename
            ) {
              onRename(object.id);
            }
          }}
          onContextMenu={(event) => {
            event.preventDefault();

            if (
              config.showContextMenu
            ) {
              onContextMenu(
                object.id,
                event
              );
            }
          }}
          sx={{
            display: 'flex',

            alignItems: 'center',

            gap: 0.25,

            minHeight:
              config.rowHeight,

            minWidth: 0,

            pl:
              `${6 + object.depth * config.indentation}px`,

            pr: 0.5,

            borderLeft:
              '2px solid',

            borderLeftColor:
              primarySelected
                ? 'primary.main'
                : 'transparent',

            bgcolor:
              selected
                ? selectedColor
                : 'transparent',

            outline:
              focused
                ? '1px solid'
                : 'none',

            outlineColor:
              'primary.main',

            outlineOffset: -1,

            opacity:
              object.visible
                ? 1
                : 0.65,

            cursor:
              disabled
                ? 'default'
                : 'pointer',

            userSelect: 'none',

            '&:hover': {
              bgcolor:
                selected
                  ? selectedColor
                  : hoverColor,
            },
          }}
        >
          {object.hasChildren ? (
            <IconButton
              size="small"
              tabIndex={-1}
              aria-label={
                expanded
                  ? 'Collapse children'
                  : 'Expand children'
              }
              onClick={
                stopAndRun(
                  onToggleExpanded
                )
              }
              sx={{
                p: 0.25,
              }}
            >
              <ExplorerIcon
                name={
                  expanded
                    ? 'expand'
                    : 'chevron'
                }
                sx={{
                  fontSize: 15,
                }}
              />
            </IconButton>
          ) : (
            <Box
              sx={{
                width: 19,
                flexShrink: 0,
              }}
            />
          )}

          {config.enableMultiSelection && (
            <Checkbox
              checked={selected}
              disabled={disabled}
              size="small"
              tabIndex={-1}
              inputProps={{
                'aria-label':
                  `Select ${object.name}`,
              }}
              onClick={(event) => {
                event.stopPropagation();

                onSelect(
                  object.id,
                  {
                    ctrlKey: true,
                    metaKey: false,
                    shiftKey: false,
                  }
                );
              }}
              sx={{
                p: 0.25,

                '& .MuiSvgIcon-root': {
                  fontSize: 16,
                },
              }}
            />
          )}

          <ExplorerIcon
            name={
              resolveWorkspaceObjectIcon(
                object.type
              )
            }
            sx={{
              color:
                selected
                  ? 'primary.main'
                  : 'text.secondary',

              fontSize: 19,

              flexShrink: 0,
            }}
          />

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              px: 0.5,
            }}
          >
            <Typography
              noWrap
              title={object.name}
              sx={{
                fontSize: 12,

                fontWeight:
                  selected
                    ? 600
                    : 400,

                color:
                  'text.primary',
              }}
            >
              {object.name}
            </Typography>

            {config.showObjectType && (
              <Typography
                noWrap
                sx={{
                  fontSize: 10,

                  color:
                    'text.secondary',

                  textTransform:
                    'capitalize',
                }}
              >
                {object.type}
              </Typography>
            )}
          </Box>

          {config.showVisibilityControls && (
            <Tooltip
              title={
                object.visible
                  ? 'Hide object'
                  : 'Show object'
              }
            >
              <span>
                <IconButton
                  size="small"
                  tabIndex={-1}
                  disabled={disabled}
                  aria-label={
                    `${object.visible ? 'Hide' : 'Show'} ${object.name}`
                  }
                  aria-pressed={
                    object.visible
                  }
                  onClick={
                    stopAndRun(
                      onToggleVisibility
                    )
                  }
                  sx={{
                    p: 0.4,
                  }}
                >
                  <ExplorerIcon
                    name={
                      object.visible
                        ? 'eye'
                        : 'eyeOff'
                    }
                    sx={{
                      fontSize: 16,
                    }}
                  />
                </IconButton>
              </span>
            </Tooltip>
          )}

          {config.showLockControls && (
            <Tooltip
              title={
                object.locked
                  ? 'Unlock object'
                  : 'Lock object'
              }
            >
              <span>
                <IconButton
                  size="small"
                  tabIndex={-1}
                  disabled={disabled}
                  aria-label={
                    `${object.locked ? 'Unlock' : 'Lock'} ${object.name}`
                  }
                  aria-pressed={
                    object.locked
                  }
                  onClick={
                    stopAndRun(
                      onToggleLock
                    )
                  }
                  sx={{
                    p: 0.4,

                    color:
                      object.locked
                        ? 'warning.main'
                        : 'text.secondary',
                  }}
                >
                  <ExplorerIcon
                    name={
                      object.locked
                        ? 'lock'
                        : 'unlock'
                    }
                    sx={{
                      fontSize: 15,
                    }}
                  />
                </IconButton>
              </span>
            </Tooltip>
          )}

          {config.showContextMenu && (
            <IconButton
              size="small"
              tabIndex={-1}
              aria-label={
                `Actions for ${object.name}`
              }
              onClick={
                stopAndRun(
                  onContextMenu
                )
              }
              sx={{
                p: 0.25,
              }}
            >
              <ExplorerIcon
                name="more"
                sx={{
                  fontSize: 17,
                }}
              />
            </IconButton>
          )}
        </Box>
      );
    }
  );

// ============================================================
// 15. EXPLORER STATISTICS COMPONENT
// ============================================================

const WorkspaceExplorerStatistics =
  memo(
    function WorkspaceExplorerStatistics({
      statistics,
      displayedCount,
    }) {
      return (
        <Stack
          direction="row"
          spacing={0.5}
          useFlexGap
          flexWrap="wrap"
          sx={{
            px: 1,
            py: 0.75,
          }}
        >
          <Chip
            size="small"
            label={
              `${statistics.total} objects`
            }
            variant="outlined"
          />

          <Chip
            size="small"
            label={
              `${statistics.selected} selected`
            }
            color={
              statistics.selected
                ? 'primary'
                : 'default'
            }
            variant="outlined"
          />

          {statistics.hidden > 0 && (
            <Chip
              size="small"
              label={
                `${statistics.hidden} hidden`
              }
              variant="outlined"
            />
          )}

          {statistics.locked > 0 && (
            <Chip
              size="small"
              label={
                `${statistics.locked} locked`
              }
              color="warning"
              variant="outlined"
            />
          )}

          {displayedCount !==
            statistics.total && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                alignSelf: 'center',
              }}
            >
              {displayedCount} shown
            </Typography>
          )}
        </Stack>
      );
    }
  );

// ============================================================
// 16. EMPTY STATE
// ============================================================

const WorkspaceExplorerEmptyState =
  memo(
    function WorkspaceExplorerEmptyState({
      filtered,
      message,
      onClear,
    }) {
      return (
        <Stack
          alignItems="center"
          justifyContent="center"
          spacing={1}
          sx={{
            minHeight: 180,
            p: 2,
            textAlign: 'center',
          }}
        >
          <ExplorerIcon
            name="layers"
            sx={{
              fontSize: 36,
              color: 'text.disabled',
            }}
          />

          <Typography
            variant="body2"
            color="text.secondary"
          >
            {filtered
              ? 'No matching objects.'
              : message}
          </Typography>

          {filtered ? (
            <Button
              size="small"
              onClick={onClear}
            >
              Clear filters
            </Button>
          ) : (
            <Typography
              variant="caption"
              color="text.disabled"
            >
              Preview objects will appear here
              when available.
            </Typography>
          )}
        </Stack>
      );
    }
  );

// ============================================================
// 17. MAIN OBJECT EXPLORER
// ============================================================

export const WorkspaceObjectExplorer =
  memo(
    function WorkspaceObjectExplorer({
      options = EMPTY_OBJECT,

      disabled = false,

      className,

      sx,

      onSelectionChange,

      onObjectAction,

      onActionError,
    }) {
      const instanceId =
        useId();

      const tokens =
        useWorkspaceTokens();

      const actions =
        useWorkspaceActions();

      const initialized =
        useWorkspaceStore(
          selectInitialized
        );

      const objectsById =
        useWorkspaceStore(
          selectObjectsById
        );

      const objectIds =
        useWorkspaceStore(
          selectObjectIds
        );

      const selectedObjectIds =
        useWorkspaceStore(
          selectSelectedObjectIds
        );

      const primarySelectedObjectId =
        useWorkspaceStore(
          selectPrimarySelectedObjectId
        );

      const capabilities =
        useWorkspaceStore(
          selectCapabilities
        );

      const config =
        useMemo(
          () =>
            resolveWorkspaceObjectExplorerConfig(
              options
            ),
          [options]
        );

      const [
        search,
        setSearch,
      ] = useState('');

      const [
        filter,
        setFilter,
      ] = useState('all');

      const [
        sort,
        setSort,
      ] = useState('default');

      const [
        collapsedIds,
        setCollapsedIds,
      ] = useState(
        () => new Set()
      );

      const [
        focusedId,
        setFocusedId,
      ] = useState(null);

      const [
        contextMenu,
        setContextMenu,
      ] = useState(null);

      const [
        renameDialog,
        setRenameDialog,
      ] = useState(null);

      const [
        deleteDialog,
        setDeleteDialog,
      ] = useState(null);

      const [
        feedback,
        setFeedback,
      ] = useState(null);

      const [
        renameValue,
        setRenameValue,
      ] = useState('');

      const [
        renameError,
        setRenameError,
      ] = useState('');

      const listRef =
        useRef(null);

      const anchorIdRef =
        useRef(null);

      const operationRef =
        useRef(false);

      const mountedRef =
        useRef(false);

      const debouncedSearch =
        useDebouncedValue(
          search,
          config.searchDebounceMs
        );

      const ready =
        initialized &&
        config.enabled &&
        !disabled;

      const selectionEnabled =
        ready &&
        capabilities.objectSelection !== false;

      const registry =
        useMemo(
          () =>
            createWorkspaceExplorerRegistry(
              objectsById,
              objectIds
            ),
          [
            objectsById,
            objectIds,
          ]
        );

      const registryMap =
        useMemo(
          () =>
            new Map(
              registry.map(
                (object) => [
                  object.id,
                  object,
                ]
              )
            ),
          [registry]
        );

      const selectedSet =
        useMemo(
          () =>
            new Set(
              selectedObjectIds.filter(
                (id) =>
                  registryMap.has(id)
              )
            ),
          [
            selectedObjectIds,
            registryMap,
          ]
        );

      const statistics =
        useMemo(
          () =>
            calculateWorkspaceObjectStatistics(
              registry,
              selectedObjectIds
            ),
          [
            registry,
            selectedObjectIds,
          ]
        );

      const hierarchy =
        useMemo(
          () =>
            resolveWorkspaceObjectHierarchy(
              sortWorkspaceExplorerObjects(
                registry,
                sort
              ),
              config.maximumHierarchyDepth
            ),
          [
            registry,
            sort,
            config.maximumHierarchyDepth,
          ]
        );

      const filtered =
        Boolean(
          debouncedSearch.trim()
        ) ||
        filter !== 'all';

      const displayedRows =
        useMemo(() => {
          if (filtered) {
            // Filtered results are displayed
            // as a flat list to avoid hiding
            // matching descendants.

            return hierarchy.rows
              .filter(
                (object) =>
                  matchesWorkspaceObjectSearch(
                    object,
                    debouncedSearch
                  ) &&
                  matchesWorkspaceObjectFilter(
                    object,
                    filter,
                    selectedSet
                  )
              )
              .map(
                (object) => ({
                  ...object,
                  depth: 0,
                  hasChildren: false,
                })
              );
          }

          return hierarchy.rows.filter(
            (object) => {
              let parentId =
                object.parentId;

              const visited =
                new Set([
                  object.id,
                ]);

              while (
                parentId &&
                !visited.has(parentId)
              ) {
                visited.add(parentId);

                if (
                  collapsedIds.has(
                    parentId
                  )
                ) {
                  return false;
                }

                parentId =
                  registryMap.get(
                    parentId
                  )?.parentId;
              }

              return true;
            }
          );
        }, [
          hierarchy,
          filtered,
          debouncedSearch,
          filter,
          selectedSet,
          collapsedIds,
          registryMap,
        ]);

      const displayedIds =
        useMemo(
          () =>
            displayedRows.map(
              (object) =>
                object.id
            ),
          [displayedRows]
        );

      const effectiveFocusedId =
        displayedIds.includes(
          focusedId
        )
          ? focusedId
          : displayedIds.includes(
                primarySelectedObjectId
              )
            ? primarySelectedObjectId
            : displayedIds[0] ??
              null;

      const menuObject =
        contextMenu
          ? registryMap.get(
              contextMenu.id
            )
          : null;

      const getRowId =
        useCallback(
          (id) =>
            `${instanceId}-object-${encodeURIComponent(id)}`,
          [instanceId]
        );

      // ======================================================
      // LIFECYCLE
      // ======================================================

      useEffect(() => {
        mountedRef.current =
          true;

        return () => {
          mountedRef.current =
            false;

          operationRef.current =
            false;
        };
      }, []);

      useEffect(() => {
        if (!feedback) {
          return undefined;
        }

        const timeout =
          setTimeout(
            () =>
              setFeedback(null),
            4500
          );

        return () => {
          clearTimeout(timeout);
        };
      }, [feedback]);

      useEffect(() => {
        if (
          anchorIdRef.current &&
          !registryMap.has(
            anchorIdRef.current
          )
        ) {
          anchorIdRef.current =
            null;
        }
      }, [registryMap]);

      // ======================================================
      // FEEDBACK
      // ======================================================

      const reportResult =
        useCallback(
          (
            action,
            result,
            ids = EMPTY_ARRAY
          ) => {
            if (
              result.ok === false
            ) {
              if (
                mountedRef.current
              ) {
                setFeedback({
                  severity: 'error',

                  message:
                    result.message ||
                    'Workspace operation failed.',
                });
              }

              safeInvoke(
                onActionError,
                {
                  action,
                  ids,
                  result,
                }
              );
            } else if (
              result.unverified
            ) {
              if (
                mountedRef.current
              ) {
                setFeedback({
                  severity: 'warning',

                  message:
                    result.message,
                });
              }
            }

            safeInvoke(
              onObjectAction,
              {
                action,
                ids,
                result,
              }
            );

            return result;
          },
          [
            onActionError,
            onObjectAction,
          ]
        );

      const focusList =
        useCallback(() => {
          listRef.current?.focus({
            preventScroll: true,
          });
        }, []);

      const focusObject =
        useCallback(
          (id) => {
            if (!id) {
              return;
            }

            setFocusedId(id);

            focusList();

            const element =
              typeof document !==
              'undefined'
                ? document.getElementById(
                    getRowId(id)
                  )
                : null;

            element?.scrollIntoView({
              block: 'nearest',
              inline: 'nearest',
            });
          },
          [
            focusList,
            getRowId,
          ]
        );

      // ======================================================
      // SELECTION
      // ======================================================

      const handleSelect =
        useCallback(
          (
            id,
            event = EMPTY_OBJECT
          ) => {
            if (
              !selectionEnabled ||
              !registryMap.has(id)
            ) {
              return;
            }

            const additive =
              config.enableMultiSelection &&
              Boolean(
                event.ctrlKey ||
                event.metaKey
              );

            const range =
              config.enableMultiSelection &&
              config.enableRangeSelection &&
              Boolean(event.shiftKey);

            let result;

            if (range) {
              const rangeIds =
                resolveWorkspaceObjectSelectionRange(
                  displayedIds,
                  anchorIdRef.current ??
                    primarySelectedObjectId,
                  id
                );

              const ids =
                additive
                  ? uniqueIds([
                      ...useWorkspaceStore
                        .getState()
                        .selectedObjectIds,
                      ...rangeIds,
                    ])
                  : rangeIds;

              // Contract assumption:
              // selectObjects(ids, additive).

              result =
                executeExplorerAction(
                  actions.selectObjects,
                  ids,
                  false
                );
            } else if (additive) {
              result =
                executeExplorerAction(
                  actions.toggleObjectSelection,
                  id
                );

              anchorIdRef.current =
                id;
            } else {
              // Contract assumption:
              // selectObject(id, additive).

              result =
                executeExplorerAction(
                  actions.selectObject,
                  id,
                  false
                );

              anchorIdRef.current =
                id;
            }

            reportResult(
              'select',
              result,
              [id]
            );

            if (
              result.ok !== false
            ) {
              focusObject(id);

              const current =
                useWorkspaceStore.getState();

              safeInvoke(
                onSelectionChange,
                {
                  selectedObjectIds:
                    [
                      ...(
                        current.selectedObjectIds ??
                        EMPTY_ARRAY
                      ),
                    ],

                  primarySelectedObjectId:
                    current.primarySelectedObjectId ??
                    null,

                  source:
                    'object-explorer',
                }
              );
            }
          },
          [
            selectionEnabled,
            registryMap,
            config.enableMultiSelection,
            config.enableRangeSelection,
            displayedIds,
            primarySelectedObjectId,
            actions,
            reportResult,
            focusObject,
            onSelectionChange,
          ]
        );

      const handleClearSelection =
        useCallback(() => {
          if (
            !selectionEnabled
          ) {
            return;
          }

          anchorIdRef.current =
            null;

          const result =
            executeExplorerAction(
              actions.clearSelection
            );

          reportResult(
            'clear-selection',
            result
          );
        }, [
          selectionEnabled,
          actions,
          reportResult,
        ]);

      const handleSelectAllDisplayed =
        useCallback(() => {
          if (
            !selectionEnabled ||
            !config.enableMultiSelection
          ) {
            return;
          }

          const result =
            executeExplorerAction(
              actions.selectObjects,
              displayedIds,
              false
            );

          reportResult(
            'select-displayed',
            result,
            displayedIds
          );
        }, [
          selectionEnabled,
          config.enableMultiSelection,
          displayedIds,
          actions,
          reportResult,
        ]);

      // ======================================================
      // HIERARCHY EXPANSION
      // ======================================================

      const handleToggleExpanded =
        useCallback((id) => {
          setCollapsedIds(
            (previous) => {
              const next =
                new Set(previous);

              if (next.has(id)) {
                next.delete(id);
              } else {
                next.add(id);
              }

              return next;
            }
          );
        }, []);

      // ======================================================
      // OBJECT VISIBILITY
      // ======================================================

      const handleToggleVisibility =
        useCallback(
          (id) => {
            if (!ready) {
              return;
            }

            const current =
              useWorkspaceStore
                .getState()
                .objectsById?.[id];

            if (!current) {
              return;
            }

            const result =
              executeExplorerAction(
                actions.setObjectVisibility,
                id,
                current.visible === false
              );

            reportResult(
              'visibility',
              result,
              [id]
            );
          },
          [
            ready,
            actions,
            reportResult,
          ]
        );

      // ======================================================
      // OBJECT LOCKING
      // ======================================================

      const handleToggleLock =
        useCallback(
          (id) => {
            if (!ready) {
              return;
            }

            const current =
              useWorkspaceStore
                .getState()
                .objectsById?.[id];

            if (!current) {
              return;
            }

            const result =
              executeExplorerAction(
                actions.setObjectLocked,
                id,
                current.locked !== true
              );

            reportResult(
              'lock',
              result,
              [id]
            );
          },
          [
            ready,
            actions,
            reportResult,
          ]
        );

      // ======================================================
      // CONTEXT MENU
      // ======================================================

      const handleOpenContextMenu =
        useCallback(
          (id, event) => {
            if (
              !ready ||
              !registryMap.has(id)
            ) {
              return;
            }

            setContextMenu({
              id,

              mouseX:
                Number.isFinite(
                  event.clientX
                )
                  ? event.clientX
                  : 0,

              mouseY:
                Number.isFinite(
                  event.clientY
                )
                  ? event.clientY
                  : 0,
            });
          },
          [
            ready,
            registryMap,
          ]
        );

      const handleCloseContextMenu =
        useCallback(() => {
          setContextMenu(null);
        }, []);

      // ======================================================
      // RENAME
      // ======================================================

      const handleOpenRename =
        useCallback(
          (id) => {
            if (
              !ready ||
              !config.enableRename
            ) {
              return;
            }

            const object =
              registryMap.get(id);

            if (
              !object ||
              object.locked
            ) {
              return;
            }

            setContextMenu(null);

            setRenameValue(
              object.name
            );

            setRenameError('');

            setRenameDialog({
              id,
              originalName:
                object.name,
            });
          },
          [
            ready,
            config.enableRename,
            registryMap,
          ]
        );

      const handleCloseRename =
        useCallback(() => {
          setRenameDialog(null);
          setRenameValue('');
          setRenameError('');
        }, []);

      const handleConfirmRename =
        useCallback(() => {
          if (
            !ready ||
            !renameDialog ||
            operationRef.current
          ) {
            return;
          }

          const current =
            useWorkspaceStore
              .getState()
              .objectsById?.[
                renameDialog.id
              ];

          if (
            !current ||
            current.locked
          ) {
            setRenameError(
              'This object is no longer editable.'
            );

            return;
          }

          const validation =
            validateWorkspaceExplorerObjectName(
              renameValue,
              config.maximumNameLength
            );

          if (
            !validation.valid
          ) {
            setRenameError(
              validation.message
            );

            return;
          }

          if (
            validation.value ===
            current.name
          ) {
            handleCloseRename();
            return;
          }

          operationRef.current =
            true;

          try {
            const result =
              executeExplorerAction(
                actions.renamePreviewObject,
                renameDialog.id,
                validation.value
              );

            const actual =
              useWorkspaceStore
                .getState()
                .objectsById?.[
                  renameDialog.id
                ];

            reportResult(
              'rename',
              result,
              [renameDialog.id]
            );

            if (
              result.ok === false ||
              actual?.name !==
                validation.value
            ) {
              setRenameError(
                result.message ||
                'Object rename could not be verified.'
              );

              return;
            }

            handleCloseRename();
          } finally {
            operationRef.current =
              false;
          }
        }, [
          ready,
          renameDialog,
          renameValue,
          config.maximumNameLength,
          actions,
          reportResult,
          handleCloseRename,
        ]);

      // ======================================================
      // DELETE CONFIRMATION
      // ======================================================

      const handleRequestDelete =
        useCallback(
          (ids) => {
            if (
              !ready ||
              !config.enableDelete
            ) {
              return;
            }

            const state =
              useWorkspaceStore.getState();

            const validIds =
              uniqueIds(ids).filter(
                (id) => {
                  const object =
                    state.objectsById?.[id];

                  return (
                    object &&
                    object.locked !== true
                  );
                }
              );

            if (
              validIds.length === 0
            ) {
              setFeedback({
                severity: 'warning',

                message:
                  'No unlocked objects are available for deletion.',
              });

              return;
            }

            setContextMenu(null);

            setDeleteDialog({
              ids: validIds,

              names:
                validIds.map(
                  (id) =>
                    state.objectsById[id]
                      .name || id
                ),
            });
          },
          [
            ready,
            config.enableDelete,
          ]
        );

      const handleCloseDelete =
        useCallback(() => {
          setDeleteDialog(null);
        }, []);

      const handleConfirmDelete =
        useCallback(() => {
          if (
            !ready ||
            !deleteDialog ||
            operationRef.current
          ) {
            return;
          }

          const state =
            useWorkspaceStore.getState();

          // Revalidate every ID immediately
          // before the destructive operation.

          const ids =
            deleteDialog.ids.filter(
              (id) => {
                const object =
                  state.objectsById?.[id];

                return (
                  object &&
                  object.locked !== true
                );
              }
            );

          if (
            ids.length !==
            deleteDialog.ids.length
          ) {
            handleCloseDelete();

            setFeedback({
              severity: 'warning',

              message:
                'The object registry changed. Review your selection and confirm deletion again.',
            });

            return;
          }

          operationRef.current =
            true;

          try {
            // Never perform automatic recursive
            // deletion of hierarchy descendants.

            const hasChildren =
              state.objectIds.some(
                (id) =>
                  ids.includes(
                    state.objectsById?.[id]
                      ?.parentId
                  )
              );

            if (hasChildren) {
              reportResult(
                'delete',
                createFailure(
                  'Deleting parent objects is disabled until hierarchy editing is implemented.',
                  'HIERARCHY_DELETE_DISABLED'
                ),
                ids
              );

              handleCloseDelete();

              return;
            }

            const result =
              executeExplorerAction(
                actions.removePreviewObjects,
                ids
              );

            const current =
              useWorkspaceStore.getState();

            const remaining =
              ids.filter(
                (id) =>
                  Boolean(
                    current.objectsById?.[id]
                  )
              );

            reportResult(
              'delete',
              result,
              ids
            );

            if (
              remaining.length > 0 &&
              result.ok !== false
            ) {
              setFeedback({
                severity: 'warning',

                message:
                  'One or more objects could not be removed.',
              });
            }

            handleCloseDelete();

            anchorIdRef.current =
              null;
          } finally {
            operationRef.current =
              false;
          }
        }, [
          ready,
          deleteDialog,
          actions,
          reportResult,
          handleCloseDelete,
        ]);

      // ======================================================
      // FILTER MANAGEMENT
      // ======================================================

      const handleClearFilters =
        useCallback(() => {
          setSearch('');
          setFilter('all');
          setSort('default');
        }, []);

      // ======================================================
      // KEYBOARD NAVIGATION
      // ======================================================

      const handleKeyDown =
        useCallback(
          (event) => {
            if (
              !ready ||
              event.defaultPrevented ||
              event.isComposing
            ) {
              return;
            }

            // Do not intercept text input,
            // dialog or nested button events.

            if (
              event.target !==
              event.currentTarget
            ) {
              return;
            }

            const key =
              event.key;

            const index =
              displayedIds.indexOf(
                effectiveFocusedId
              );

            let nextId = null;

            switch (key) {
              case 'ArrowDown':
                nextId =
                  displayedIds[
                    Math.min(
                      index + 1,
                      displayedIds.length - 1
                    )
                  ];

                break;

              case 'ArrowUp':
                nextId =
                  displayedIds[
                    Math.max(
                      index - 1,
                      0
                    )
                  ];

                break;

              case 'Home':
                nextId =
                  displayedIds[0];

                break;

              case 'End':
                nextId =
                  displayedIds[
                    displayedIds.length - 1
                  ];

                break;

              case 'Enter':
              case ' ':
                event.preventDefault();
                event.stopPropagation();

                if (
                  effectiveFocusedId
                ) {
                  handleSelect(
                    effectiveFocusedId,
                    event
                  );
                }

                return;

              case 'F2':
                event.preventDefault();
                event.stopPropagation();

                handleOpenRename(
                  effectiveFocusedId
                );

                return;

              case 'Delete':
              case 'Backspace':
                event.preventDefault();
                event.stopPropagation();

                if (
                  !event.repeat
                ) {
                  handleRequestDelete(
                    selectedObjectIds.length
                      ? selectedObjectIds
                      : [
                          effectiveFocusedId,
                        ]
                  );
                }

                return;

              case 'Escape':
                event.preventDefault();
                event.stopPropagation();

                handleClearSelection();

                return;

              case 'a':
              case 'A':
                if (
                  event.ctrlKey ||
                  event.metaKey
                ) {
                  event.preventDefault();
                  event.stopPropagation();

                  handleSelectAllDisplayed();
                }

                return;

              default:
                return;
            }

            event.preventDefault();
            event.stopPropagation();

            if (nextId) {
              focusObject(nextId);

              if (
                event.shiftKey &&
                config.enableRangeSelection
              ) {
                handleSelect(
                  nextId,
                  event
                );
              }
            }
          },
          [
            ready,
            displayedIds,
            effectiveFocusedId,
            selectedObjectIds,
            config.enableRangeSelection,
            handleSelect,
            handleOpenRename,
            handleRequestDelete,
            handleClearSelection,
            handleSelectAllDisplayed,
            focusObject,
          ]
        );

      // ======================================================
      // SHORTCUT LABELS
      // ======================================================

      const deleteShortcut =
        useMemo(() => {
          try {
            return (
              getWorkspaceShortcutLabel(
                'delete-selection'
              ) ||
              'Delete'
            );
          } catch {
            return 'Delete';
          }
        }, []);

      // ======================================================
      // COMPONENT RENDER
      // ======================================================

      return (
        <Box
          component="section"
          aria-label="CAD Object Explorer"
          className={className}
          data-workspace-object-explorer="true"
          sx={{
            display: 'flex',

            flexDirection: 'column',

            width: '100%',

            height: '100%',

            minHeight: 0,

            minWidth: 0,

            overflow: 'hidden',

            bgcolor:
              getToken(
                tokens,
                'surfaces.panel',
                'background.paper'
              ),

            ...sx,
          }}
        >
          {/* Explorer header */}

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{
              px: 1.25,
              py: 1,
              minHeight: 42,
            }}
          >
            <ExplorerIcon
              name="layers"
              sx={{
                color: 'primary.main',
              }}
            />

            <Typography
              variant="subtitle2"
              sx={{
                flex: 1,
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              Object Explorer
            </Typography>

            <Chip
              size="small"
              label={statistics.total}
              sx={{
                height: 20,
                fontSize: 11,
              }}
            />
          </Stack>

          <Divider />

          {/* Search and filtering */}

          <Stack
            spacing={0.75}
            sx={{
              p: 1,
            }}
          >
            {config.showSearch && (
              <TextField
                fullWidth
                size="small"
                value={search}
                placeholder="Search objects..."
                disabled={!ready}
                onChange={(event) =>
                  setSearch(
                    event.target.value.slice(
                      0,
                      config.maximumSearchLength
                    )
                  )
                }
                inputProps={{
                  'aria-label':
                    'Search preview objects',
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment
                      position="start"
                    >
                      <ExplorerIcon
                        name="search"
                        sx={{
                          fontSize: 17,
                          color:
                            'text.secondary',
                        }}
                      />
                    </InputAdornment>
                  ),

                  endAdornment:
                    search ? (
                      <InputAdornment
                        position="end"
                      >
                        <IconButton
                          size="small"
                          aria-label="Clear search"
                          onClick={() =>
                            setSearch('')
                          }
                        >
                          <ExplorerIcon
                            name="close"
                            sx={{
                              fontSize: 15,
                            }}
                          />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                }}
                sx={{
                  '& .MuiInputBase-input': {
                    fontSize: 12,
                  },
                }}
              />
            )}

            {(config.showFilters ||
              config.showSorting) && (
              <Stack
                direction="row"
                spacing={0.75}
              >
                {config.showFilters && (
                  <TextField
                    select
                    fullWidth
                    size="small"
                    value={filter}
                    disabled={!ready}
                    onChange={(event) =>
                      setFilter(
                        event.target.value
                      )
                    }
                    SelectProps={{
                      displayEmpty: true,

                      inputProps: {
                        'aria-label':
                          'Filter objects',
                      },
                    }}
                    sx={{
                      '& .MuiSelect-select': {
                        fontSize: 11,
                      },
                    }}
                  >
                    <MenuItem value="all">
                      All objects
                    </MenuItem>

                    <MenuItem value="visible">
                      Visible
                    </MenuItem>

                    <MenuItem value="hidden">
                      Hidden
                    </MenuItem>

                    <MenuItem value="locked">
                      Locked
                    </MenuItem>

                    <MenuItem value="unlocked">
                      Unlocked
                    </MenuItem>

                    <MenuItem value="selected">
                      Selected
                    </MenuItem>
                  </TextField>
                )}

                {config.showSorting && (
                  <TextField
                    select
                    fullWidth
                    size="small"
                    value={sort}
                    disabled={!ready}
                    onChange={(event) =>
                      setSort(
                        event.target.value
                      )
                    }
                    SelectProps={{
                      inputProps: {
                        'aria-label':
                          'Sort objects',
                      },
                    }}
                    sx={{
                      '& .MuiSelect-select': {
                        fontSize: 11,
                      },
                    }}
                  >
                    <MenuItem value="default">
                      Default
                    </MenuItem>

                    <MenuItem value="name-asc">
                      Name A–Z
                    </MenuItem>

                    <MenuItem value="name-desc">
                      Name Z–A
                    </MenuItem>

                    <MenuItem value="type">
                      Object type
                    </MenuItem>
                  </TextField>
                )}
              </Stack>
            )}
          </Stack>

          {/* Selection actions */}

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.5}
            sx={{
              px: 0.75,
              pb: 0.75,
            }}
          >
            {config.enableMultiSelection && (
              <Button
                size="small"
                disabled={
                  !selectionEnabled ||
                  displayedIds.length === 0
                }
                onClick={
                  handleSelectAllDisplayed
                }
                sx={{
                  fontSize: 10,
                }}
              >
                Select all
              </Button>
            )}

            <Button
              size="small"
              disabled={
                !selectionEnabled ||
                selectedSet.size === 0
              }
              onClick={
                handleClearSelection
              }
              sx={{
                fontSize: 10,
              }}
            >
              Clear
            </Button>

            <Box
              sx={{
                flex: 1,
              }}
            />

            {config.enableDelete && (
              <Tooltip
                title={
                  `Delete selected (${deleteShortcut})`
                }
              >
                <span>
                  <IconButton
                    size="small"
                    color="error"
                    disabled={
                      !ready ||
                      statistics.deletableSelected === 0
                    }
                    aria-label="Delete selected objects"
                    onClick={() =>
                      handleRequestDelete(
                        selectedObjectIds
                      )
                    }
                  >
                    <ExplorerIcon
                      name="delete"
                    />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Stack>

          <Divider />

          {/* Feedback */}

          {feedback && (
            <Alert
              severity={
                feedback.severity
              }
              onClose={() =>
                setFeedback(null)
              }
              sx={{
                m: 0.75,
                fontSize: 11,
              }}
            >
              {feedback.message}
            </Alert>
          )}

          {!initialized && (
            <Alert
              severity="info"
              sx={{
                m: 1,
                fontSize: 12,
              }}
            >
              Waiting for workspace
              initialization.
            </Alert>
          )}

          {/* Object registry */}

          <Box
            ref={listRef}
            role="listbox"
            aria-label="Preview objects"
            aria-multiselectable={
              config.enableMultiSelection
            }
            aria-activedescendant={
              effectiveFocusedId
                ? getRowId(
                    effectiveFocusedId
                  )
                : undefined
            }
            tabIndex={ready ? 0 : -1}
            onKeyDown={handleKeyDown}
            sx={{
              flex: 1,

              minHeight: 0,

              overflowY: 'auto',

              overflowX: 'hidden',

              outline: 'none',

              py: 0.5,

              '&:focus-visible': {
                outline:
                  '1px solid',

                outlineColor:
                  'primary.main',

                outlineOffset: -1,
              },

              scrollbarWidth: 'thin',
            }}
          >
            {displayedRows.length === 0 ? (
              <WorkspaceExplorerEmptyState
                filtered={filtered}
                message={
                  config.emptyMessage
                }
                onClear={
                  handleClearFilters
                }
              />
            ) : (
              displayedRows.map(
                (object) => (
                  <WorkspaceObjectExplorerRow
                    key={object.id}
                    object={object}
                    rowId={
                      getRowId(
                        object.id
                      )
                    }
                    selected={
                      selectedSet.has(
                        object.id
                      )
                    }
                    primarySelected={
                      primarySelectedObjectId ===
                      object.id
                    }
                    focused={
                      effectiveFocusedId ===
                      object.id
                    }
                    expanded={
                      !collapsedIds.has(
                        object.id
                      )
                    }
                    disabled={!ready}
                    config={config}
                    tokens={tokens}
                    onSelect={
                      handleSelect
                    }
                    onToggleExpanded={
                      handleToggleExpanded
                    }
                    onToggleVisibility={
                      handleToggleVisibility
                    }
                    onToggleLock={
                      handleToggleLock
                    }
                    onContextMenu={
                      handleOpenContextMenu
                    }
                    onRename={
                      handleOpenRename
                    }
                    onFocusRow={
                      setFocusedId
                    }
                  />
                )
              )
            )}
          </Box>

          {/* Statistics footer */}

          {config.showStatistics && (
            <>
              <Divider />

              <WorkspaceExplorerStatistics
                statistics={statistics}
                displayedCount={
                  displayedRows.length
                }
              />
            </>
          )}

          {/* Object context menu */}

          <Menu
            open={
              Boolean(
                contextMenu &&
                menuObject
              )
            }
            onClose={
              handleCloseContextMenu
            }
            anchorReference="anchorPosition"
            anchorPosition={
              contextMenu
                ? {
                    top:
                      contextMenu.mouseY,

                    left:
                      contextMenu.mouseX,
                  }
                : undefined
            }
            MenuListProps={{
              dense: true,
              'aria-label':
                'Object actions',
            }}
          >
            <MenuItem
              disabled
              sx={{
                opacity:
                  '1 !important',

                maxWidth: 240,
              }}
            >
              <ListItemText
                primary={
                  menuObject?.name
                }
                secondary={
                  menuObject?.type
                }
                primaryTypographyProps={{
                  noWrap: true,
                  fontWeight: 700,
                }}
              />
            </MenuItem>

            <Divider />

            <MenuItem
              disabled={
                !selectionEnabled
              }
              onClick={() => {
                handleSelect(
                  menuObject?.id
                );

                handleCloseContextMenu();
              }}
            >
              <ListItemIcon>
                <ExplorerIcon
                  name="check"
                />
              </ListItemIcon>

              <ListItemText>
                Select object
              </ListItemText>
            </MenuItem>

            <MenuItem
              disabled={!ready}
              onClick={() => {
                handleToggleVisibility(
                  menuObject?.id
                );

                handleCloseContextMenu();
              }}
            >
              <ListItemIcon>
                <ExplorerIcon
                  name={
                    menuObject?.visible
                      ? 'eyeOff'
                      : 'eye'
                  }
                />
              </ListItemIcon>

              <ListItemText>
                {menuObject?.visible
                  ? 'Hide object'
                  : 'Show object'}
              </ListItemText>
            </MenuItem>

            <MenuItem
              disabled={!ready}
              onClick={() => {
                handleToggleLock(
                  menuObject?.id
                );

                handleCloseContextMenu();
              }}
            >
              <ListItemIcon>
                <ExplorerIcon
                  name={
                    menuObject?.locked
                      ? 'unlock'
                      : 'lock'
                  }
                />
              </ListItemIcon>

              <ListItemText>
                {menuObject?.locked
                  ? 'Unlock object'
                  : 'Lock object'}
              </ListItemText>
            </MenuItem>

            <MenuItem
              disabled={
                !ready ||
                !config.enableRename ||
                menuObject?.locked
              }
              onClick={() =>
                handleOpenRename(
                  menuObject?.id
                )
              }
            >
              <ListItemIcon>
                <ExplorerIcon
                  name="edit"
                />
              </ListItemIcon>

              <ListItemText>
                Rename
              </ListItemText>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                F2
              </Typography>
            </MenuItem>

            <Divider />

            <MenuItem
              disabled={
                !ready ||
                !config.enableDelete ||
                menuObject?.locked
              }
              onClick={() =>
                handleRequestDelete([
                  menuObject?.id,
                ])
              }
              sx={{
                color: 'error.main',
              }}
            >
              <ListItemIcon>
                <ExplorerIcon
                  name="delete"
                  sx={{
                    color: 'error.main',
                  }}
                />
              </ListItemIcon>

              <ListItemText>
                Delete object
              </ListItemText>
            </MenuItem>
          </Menu>

          {/* Rename dialog */}

          <Dialog
            open={
              Boolean(renameDialog)
            }
            onClose={
              handleCloseRename
            }
            fullWidth
            maxWidth="xs"
            aria-labelledby={
              `${instanceId}-rename-title`
            }
          >
            <Box
              component="form"
              onSubmit={(event) => {
                event.preventDefault();

                handleConfirmRename();
              }}
            >
              <DialogTitle
                id={
                  `${instanceId}-rename-title`
                }
              >
                Rename preview object
              </DialogTitle>

              <DialogContent>
                <TextField
                  autoFocus
                  fullWidth
                  margin="dense"
                  label="Object name"
                  value={renameValue}
                  error={
                    Boolean(renameError)
                  }
                  helperText={
                    renameError ||
                    `${renameValue.length}/${config.maximumNameLength}`
                  }
                  inputProps={{
                    maxLength:
                      config.maximumNameLength,
                  }}
                  onChange={(event) => {
                    setRenameValue(
                      event.target.value
                    );

                    setRenameError('');
                  }}
                />
              </DialogContent>

              <DialogActions>
                <Button
                  onClick={
                    handleCloseRename
                  }
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  disabled={
                    !ready ||
                    !renameValue.trim()
                  }
                >
                  Rename
                </Button>
              </DialogActions>
            </Box>
          </Dialog>

          {/* Delete confirmation dialog */}

          <Dialog
            open={
              Boolean(deleteDialog)
            }
            onClose={
              handleCloseDelete
            }
            fullWidth
            maxWidth="xs"
            aria-labelledby={
              `${instanceId}-delete-title`
            }
          >
            <DialogTitle
              id={
                `${instanceId}-delete-title`
              }
            >
              Delete preview objects?
            </DialogTitle>

            <DialogContent>
              <DialogContentText>
                You are about to remove{' '}
                {deleteDialog?.ids.length ?? 0}{' '}
                preview object(s) from
                the current workspace.
              </DialogContentText>

              <Box
                sx={{
                  mt: 1.5,

                  maxHeight: 180,

                  overflowY: 'auto',

                  bgcolor:
                    'action.hover',

                  borderRadius: 1,

                  p: 1,
                }}
              >
                {deleteDialog?.names.map(
                  (name, index) => (
                    <Typography
                      key={
                        deleteDialog.ids[index]
                      }
                      variant="body2"
                      sx={{
                        py: 0.5,

                        overflowWrap:
                          'anywhere',
                      }}
                    >
                      {name}
                    </Typography>
                  )
                )}
              </Box>

              <Alert
                severity="warning"
                sx={{
                  mt: 1.5,
                }}
              >
                Locked objects are protected.
                Parent-object deletion remains
                disabled.
              </Alert>
            </DialogContent>

            <DialogActions>
              <Button
                autoFocus
                onClick={
                  handleCloseDelete
                }
              >
                Cancel
              </Button>

              <Button
                color="error"
                variant="contained"
                disabled={!ready}
                onClick={
                  handleConfirmDelete
                }
              >
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      );
    }
  );

WorkspaceObjectExplorer.displayName =
  'WorkspaceObjectExplorer';

// ============================================================
// 18. CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspaceObjectExplorerConfig =
  (config) => {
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
          'Invalid Object Explorer configuration.',
        ],

        warnings,
      };
    }

    if (
      !Number.isInteger(
        config.maximumNameLength
      ) ||
      config.maximumNameLength < 1 ||
      config.maximumNameLength > 120
    ) {
      errors.push(
        'Invalid maximum object name length.'
      );
    }

    if (
      config.confirmDeletion !== true
    ) {
      errors.push(
        'Delete confirmation must remain enabled.'
      );
    }

    if (
      config.enableRangeSelection &&
      !config.enableMultiSelection
    ) {
      warnings.push(
        'Range selection requires multiple selection.'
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

export const getWorkspaceObjectExplorerDiagnostics =
  (
    options = EMPTY_OBJECT
  ) => {
    const state =
      useWorkspaceStore.getState();

    const config =
      resolveWorkspaceObjectExplorerConfig(
        options
      );

    const validation =
      validateWorkspaceObjectExplorerConfig(
        config
      );

    const registry =
      createWorkspaceExplorerRegistry(
        state.objectsById ??
          EMPTY_OBJECT,

        state.objectIds ??
          EMPTY_ARRAY
      );

    const hierarchy =
      resolveWorkspaceObjectHierarchy(
        registry,
        config.maximumHierarchyDepth
      );

    const statistics =
      calculateWorkspaceObjectStatistics(
        registry,

        state.selectedObjectIds ??
          EMPTY_ARRAY
      );

    const registryIds =
      new Set(
        registry.map(
          (object) =>
            object.id
        )
      );

    const staleSelections =
      (
        state.selectedObjectIds ??
        EMPTY_ARRAY
      ).filter(
        (id) =>
          !registryIds.has(id)
      );

    const requiredActions = [
      'selectObject',
      'selectObjects',
      'toggleObjectSelection',
      'clearSelection',
      'setObjectVisibility',
      'setObjectLocked',
      'renamePreviewObject',
      'removePreviewObjects',
    ];

    const actionAvailability =
      Object.fromEntries(
        requiredActions.map(
          (name) => [
            name,

            typeof state[name] ===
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

    if (
      staleSelections.length > 0
    ) {
      warnings.push(
        'Stale selection IDs detected in the workspace store.'
      );
    }

    if (
      hierarchy.warnings.length > 0
    ) {
      warnings.push(
        'Invalid hierarchy metadata detected.'
      );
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

    warnings.push(
      'Store action signatures require local verification.'
    );

    warnings.push(
      'Hierarchy is display-only. Reparenting and grouping are disabled.'
    );

    warnings.push(
      'Object Explorer has not been mounted in WorkspacePage.'
    );

    warnings.push(
      'Local build and runtime execution remain unverified.'
    );

    return {
      version:
        WORKSPACE_OBJECT_EXPLORER_VERSION,

      status:
        errors.length > 0
          ? 'invalid'
          : 'warning',

      initialized:
        state.initialized === true,

      configuration:
        config,

      validation,

      statistics,

      selection: {
        selectedObjectIds:
          [
            ...(
              state.selectedObjectIds ??
              EMPTY_ARRAY
            ),
          ],

        primarySelectedObjectId:
          state.primarySelectedObjectId ??
          null,

        staleSelections,
      },

      hierarchy: {
        objectCount:
          hierarchy.rows.length,

        warnings:
          hierarchy.warnings,

        reparenting:
          false,

        grouping:
          false,

        recursiveDeletion:
          false,
      },

      actions:
        actionAvailability,

      features: {
        centralizedRegistry: true,

        search: true,

        filtering: true,

        sorting: true,

        multipleSelection: true,

        rangeSelection: true,

        visibility: true,

        locking: true,

        renaming: true,

        confirmedDeletion: true,

        keyboardNavigation: true,

        centralizedTheme: true,

        hierarchyDisplay: true,

        directGeometryMutation: false,

        separateObjectRegistry: false,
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

export default WorkspaceObjectExplorer;

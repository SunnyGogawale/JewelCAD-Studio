
// web/src/features/cad/components/WorkspaceLayers.jsx

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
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
  useWorkspaceContext,
  useWorkspaceTokens,
} from '../providers/WorkspaceProvider.jsx';

import {
  getWorkspaceToken,
} from '../theme/workspaceTokens.js';

/**
 * JewelCAD Studio
 * Phase 4 — Step 4.2.11
 * CAD Workspace Layers Panel
 *
 * Layer groups are derived from the existing
 * centralized preview object registry.
 *
 * This component does not introduce:
 * - A separate object registry
 * - Persistent layer state
 * - Layer creation or deletion
 * - Layer reordering
 * - Object reassignment
 * - Direct Three.js mutations
 *
 * Existing store contracts require local verification.
 * All five unresolved Phase 3 steps remain deferred.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

export const WORKSPACE_LAYERS_VERSION = '1.0.0';

export const WORKSPACE_LAYER_FILTERS = Object.freeze({
  ALL: 'all',
  VISIBLE: 'visible',
  HIDDEN: 'hidden',
  LOCKED: 'locked',
  UNLOCKED: 'unlocked',
  SELECTED: 'selected',
});

export const WORKSPACE_LAYER_GROUP_TYPES = Object.freeze({
  DEFAULT: 'default',
  METAL: 'metal',
  GEMSTONES: 'gemstones',
  SETTINGS: 'settings',
  CONSTRUCTION: 'construction',
  PRIMITIVES: 'primitives',
  OTHER: 'other',
});

export const WORKSPACE_LAYER_DEFINITIONS = Object.freeze([
  Object.freeze({
    id: 'metal',
    name: 'Metal Components',
    color: '#D4AF37',
    icon: 'ring',
    order: 10,
  }),

  Object.freeze({
    id: 'gemstones',
    name: 'Gemstones',
    color: '#75C9F1',
    icon: 'gem',
    order: 20,
  }),

  Object.freeze({
    id: 'settings',
    name: 'Settings & Prongs',
    color: '#B0BEC5',
    icon: 'setting',
    order: 30,
  }),

  Object.freeze({
    id: 'construction',
    name: 'Construction Geometry',
    color: '#AB82FF',
    icon: 'plane',
    order: 40,
  }),

  Object.freeze({
    id: 'primitives',
    name: 'Preview Primitives',
    color: '#0F969C',
    icon: 'cube',
    order: 50,
  }),

  Object.freeze({
    id: 'default',
    name: 'Default Layer',
    color: '#6DA5C0',
    icon: 'layers',
    order: 60,
  }),

  Object.freeze({
    id: 'other',
    name: 'Other Objects',
    color: '#90A4AE',
    icon: 'cube',
    order: 70,
  }),
]);

export const WORKSPACE_LAYERS_DEFAULTS = Object.freeze({
  enabled: true,

  showSearch: true,
  showFilters: true,
  showStatistics: true,
  showEmptyLayers: false,
  showObjectTypes: true,
  showObjectCounts: true,
  showManagementControls: true,
  showFooter: true,

  enableSelection: true,
  enableVisibility: true,
  enableLocking: true,
  enableGroupSelection: true,

  defaultExpanded: true,
  defaultCollapsed: false,

  maximumSearchLength: 120,

  defaultFilter: 'all',

  emptyMessage:
    'Preview objects will appear here when added to the workspace.',
});

const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);

const RESTRICTED_CAPABILITIES = Object.freeze({
  exactCadModelling: false,
  geometryWorkerExecution: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,

  layerCreation: false,
  layerDeletion: false,
  layerReordering: false,
  layerReassignment: false,
  persistentLayerManagement: false,
});

// ============================================================
// 2. GENERAL UTILITIES
// ============================================================

const isValidId = (value) =>
  typeof value === 'string' &&
  value.trim().length > 0;

const normalizeText = (value) =>
  typeof value === 'string'
    ? value.trim()
    : '';

const normalizeKey = (value) =>
  normalizeText(value).toLowerCase();

const uniqueIds = (values) =>
  [
    ...new Set(
      Array.isArray(values)
        ? values.filter(isValidId)
        : []
    ),
  ];

const createFailure = (
  message,
  code = 'LAYER_OPERATION_FAILED'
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
  if (typeof callback !== 'function') {
    return;
  }

  try {
    callback(...args);
  } catch (error) {
    if (import.meta.env?.DEV) {
      console.error(
        '[JewelCAD] Layers callback:',
        error
      );
    }
  }
};

const executeAction = (
  action,
  ...args
) => {
  if (typeof action !== 'function') {
    return createFailure(
      'The requested workspace action is unavailable.',
      'ACTION_UNAVAILABLE'
    );
  }

  try {
    const result = action(...args);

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

    return {
      ok: null,
      changed: null,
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
// 3. CONFIGURATION
// ============================================================

export const resolveWorkspaceLayersConfig = (
  options = EMPTY_OBJECT
) => {
  const source =
    options &&
    typeof options === 'object'
      ? options
      : EMPTY_OBJECT;

  const defaults =
    WORKSPACE_LAYERS_DEFAULTS;

  const maximumSearchLength =
    Number.isFinite(
      source.maximumSearchLength
    )
      ? Math.max(
          1,
          Math.min(
            120,
            Math.floor(
              source.maximumSearchLength
            )
          )
        )
      : defaults.maximumSearchLength;

  const defaultFilter =
    Object.values(
      WORKSPACE_LAYER_FILTERS
    ).includes(source.defaultFilter)
      ? source.defaultFilter
      : defaults.defaultFilter;

  return Object.freeze({
    ...defaults,

    enabled:
      source.enabled !== false,

    showSearch:
      source.showSearch !== false,

    showFilters:
      source.showFilters !== false,

    showStatistics:
      source.showStatistics !== false,

    showEmptyLayers:
      source.showEmptyLayers === true,

    showObjectTypes:
      source.showObjectTypes !== false,

    showObjectCounts:
      source.showObjectCounts !== false,

    showManagementControls:
      source.showManagementControls !== false,

    showFooter:
      source.showFooter !== false,

    enableSelection:
      source.enableSelection !== false,

    enableVisibility:
      source.enableVisibility !== false,

    enableLocking:
      source.enableLocking !== false,

    enableGroupSelection:
      source.enableGroupSelection !== false,

    defaultExpanded:
      source.defaultExpanded !== false,

    defaultCollapsed:
      source.defaultCollapsed === true,

    maximumSearchLength,

    defaultFilter,

    emptyMessage:
      normalizeText(
        source.emptyMessage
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
  state.selectedObjectIds ?? EMPTY_ARRAY;

const selectPrimarySelectedObjectId = (state) =>
  state.primarySelectedObjectId ?? null;

const selectCapabilities = (state) =>
  state.capabilities ?? EMPTY_OBJECT;

const createLayerObjectSelector = (id) =>
  (state) =>
    state.objectsById?.[id] ?? null;

const createLayerSelectionSelector = (id) =>
  (state) =>
    state.selectedObjectIds?.includes(id) === true;

// ============================================================
// 5. LAYER DEFINITION LOOKUP
// ============================================================

const LAYER_DEFINITION_MAP =
  Object.freeze(
    Object.fromEntries(
      WORKSPACE_LAYER_DEFINITIONS.map(
        (definition) => [
          definition.id,
          definition,
        ]
      )
    )
  );

export const getWorkspaceLayerDefinition = (
  id
) =>
  Object.prototype.hasOwnProperty.call(
    LAYER_DEFINITION_MAP,
    id
  )
    ? LAYER_DEFINITION_MAP[id]
    : LAYER_DEFINITION_MAP.default;

// ============================================================
// 6. DERIVED LAYER CLASSIFICATION
//
// Classification is visual only.
// It does not change object metadata.
//
// Explicit supported layer IDs take precedence.
// Otherwise object type and name are used.
// ============================================================

export const resolveWorkspaceObjectLayer = (
  object
) => {
  if (
    !object ||
    typeof object !== 'object'
  ) {
    return 'default';
  }

  const explicitLayer =
    normalizeKey(
      object.layerId ??
      object.layer?.id ??
      object.layer
    );

  if (
    explicitLayer &&
    Object.prototype.hasOwnProperty.call(
      LAYER_DEFINITION_MAP,
      explicitLayer
    )
  ) {
    return explicitLayer;
  }

  const type =
    normalizeKey(
      object.geometry?.type ??
      object.primitiveType ??
      object.type ??
      object.kind
    );

  const name =
    normalizeKey(
      object.name
    );

  const category =
    normalizeKey(
      object.category ??
      object.metadata?.category
    );

  const material =
    normalizeKey(
      typeof object.material === 'string'
        ? object.material
        : object.material?.preset ??
          object.materialPreset
    );

  const searchable =
    [
      type,
      name,
      category,
    ].join(' ');

  if (
    /\b(construction|reference|guide|datum|workplane)\b/.test(
      searchable
    ) ||
    type === 'plane'
  ) {
    return 'construction';
  }

  if (
    /\b(gemstone|gem|diamond|ruby|emerald|sapphire|stone)\b/.test(
      searchable
    ) ||
    material === 'gemstonepreview'
  ) {
    return 'gemstones';
  }

  if (
    /\b(prong|setting|bezel|basket|claw|mount)\b/.test(
      searchable
    )
  ) {
    return 'settings';
  }

  if (
    /\b(ring|band|shank|metal|pendant|bracelet)\b/.test(
      searchable
    ) ||
    [
      'gold',
      'rosegold',
      'silver',
      'platinum',
    ].includes(material)
  ) {
    return 'metal';
  }

  if (
    [
      'box',
      'cube',
      'sphere',
      'cylinder',
      'cone',
      'torus',
      'capsule',
      'ring',
    ].includes(type)
  ) {
    return 'primitives';
  }

  if (type) {
    return 'other';
  }

  return 'default';
};

// ============================================================
// 7. OBJECT NORMALIZATION
// ============================================================

export const normalizeWorkspaceLayerObject = (
  object,
  id,
  selectedIds = EMPTY_ARRAY
) => {
  if (
    !object ||
    typeof object !== 'object' ||
    !isValidId(id)
  ) {
    return null;
  }

  const layerId =
    resolveWorkspaceObjectLayer(
      object
    );

  const type =
    normalizeText(
      object.geometry?.type ??
      object.primitiveType ??
      object.type ??
      object.kind
    ) || 'Unknown';

  const selected =
    selectedIds instanceof Set
      ? selectedIds.has(id)
      : selectedIds.includes(id);

  return {
    id,

    name:
      normalizeText(
        object.name
      ) || id,

    type,

    layerId,

    visible:
      object.visible !== false,

    locked:
      object.locked === true,

    selected,

    preview: true,

    persistent: false,
  };
};

// ============================================================
// 8. DERIVED LAYER STATISTICS
// ============================================================

export const calculateWorkspaceLayerStatistics = (
  objects = EMPTY_ARRAY
) => {
  const statistics = {
    total: 0,
    visible: 0,
    hidden: 0,
    locked: 0,
    unlocked: 0,
    selected: 0,
    selectable: 0,
  };

  for (const object of objects) {
    statistics.total += 1;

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

    if (object.selected) {
      statistics.selected += 1;
    }

    if (
      object.visible &&
      !object.locked
    ) {
      statistics.selectable += 1;
    }
  }

  return statistics;
};

// ============================================================
// 9. BUILD DERIVED LAYERS
// ============================================================

export const deriveWorkspaceLayers = ({
  objectsById = EMPTY_OBJECT,
  objectIds = EMPTY_ARRAY,
  selectedObjectIds = EMPTY_ARRAY,
  showEmptyLayers = false,
} = EMPTY_OBJECT) => {
  const selectedIds =
    new Set(
      uniqueIds(
        selectedObjectIds
      )
    );

  const groups =
    new Map(
      WORKSPACE_LAYER_DEFINITIONS.map(
        (definition) => [
          definition.id,
          {
            ...definition,
            objects: [],
          },
        ]
      )
    );

  const staleObjectIds = [];

  const normalizedObjects = [];

  for (
    const id of uniqueIds(objectIds)
  ) {
    if (
      !Object.prototype.hasOwnProperty.call(
        objectsById,
        id
      )
    ) {
      staleObjectIds.push(id);
      continue;
    }

    const object =
      normalizeWorkspaceLayerObject(
        objectsById[id],
        id,
        selectedIds
      );

    if (!object) {
      staleObjectIds.push(id);
      continue;
    }

    normalizedObjects.push(
      object
    );

    const group =
      groups.get(
        object.layerId
      ) ?? groups.get('default');

    group.objects.push(
      object
    );
  }

  const layers =
    [...groups.values()]
      .map((group) => ({
        ...group,

        statistics:
          calculateWorkspaceLayerStatistics(
            group.objects
          ),

        derived: true,

        persistent: false,
      }))
      .filter(
        (group) =>
          showEmptyLayers ||
          group.objects.length > 0
      )
      .sort(
        (first, second) =>
          first.order -
          second.order
      );

  const existingIds =
    new Set(
      normalizedObjects.map(
        (object) => object.id
      )
    );

  const staleSelectedIds =
    [...selectedIds].filter(
      (id) =>
        !existingIds.has(id)
    );

  return {
    layers,

    objects:
      normalizedObjects,

    statistics:
      calculateWorkspaceLayerStatistics(
        normalizedObjects
      ),

    staleObjectIds,

    staleSelectedIds,

    layerCount:
      layers.length,

    derived: true,

    persistent: false,
  };
};

// ============================================================
// 10. SEARCH AND FILTERING
// ============================================================

export const matchesWorkspaceLayerFilter = (
  object,
  filter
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
      return object.selected;

    case 'all':
    default:
      return true;
  }
};

export const filterWorkspaceLayers = (
  layers,
  {
    search = '',
    filter = 'all',
    showEmptyLayers = false,
  } = EMPTY_OBJECT
) => {
  const keywords =
    normalizeKey(search)
      .split(/\s+/)
      .filter(Boolean);

  const activeFilter =
    Object.values(
      WORKSPACE_LAYER_FILTERS
    ).includes(filter)
      ? filter
      : 'all';

  return layers
    .map((layer) => {
      const layerSearchText =
        normalizeKey(
          `${layer.name} ${layer.id}`
        );

      const objects =
        layer.objects.filter(
          (object) => {
            if (
              !matchesWorkspaceLayerFilter(
                object,
                activeFilter
              )
            ) {
              return false;
            }

            if (
              keywords.length === 0
            ) {
              return true;
            }

            const searchable =
              normalizeKey(
                [
                  layerSearchText,
                  object.name,
                  object.id,
                  object.type,
                ].join(' ')
              );

            return keywords.every(
              (keyword) =>
                searchable.includes(
                  keyword
                )
            );
          }
        );

      return {
        ...layer,

        filteredObjects:
          objects,

        filteredCount:
          objects.length,

        filteredStatistics:
          calculateWorkspaceLayerStatistics(
            objects
          ),
      };
    })
    .filter(
      (layer) =>
        layer.filteredCount > 0 ||
        (
          showEmptyLayers &&
          keywords.length === 0 &&
          activeFilter === 'all'
        )
    );
};

// ============================================================
// 11. LIVE OBJECT VALIDATION
// ============================================================

const getLiveLayerObject = (
  id
) => {
  const state =
    useWorkspaceStore.getState();

  if (
    !isValidId(id) ||
    state.initialized !== true ||
    !Object.prototype.hasOwnProperty.call(
      state.objectsById ?? EMPTY_OBJECT,
      id
    )
  ) {
    return null;
  }

  return normalizeWorkspaceLayerObject(
    state.objectsById[id],
    id,
    state.selectedObjectIds ??
      EMPTY_ARRAY
  );
};

export const canSelectWorkspaceLayerObject = (
  object
) =>
  Boolean(
    object &&
    object.visible &&
    !object.locked
  );

// ============================================================
// 12. OBJECT SELECTION
//
// Expected store contracts:
// selectObject(id, additive)
// selectObjects(ids, additive)
// toggleObjectSelection(id)
//
// These signatures must be verified locally.
// ============================================================

export const selectWorkspaceLayerObject = ({
  id,
  additive = false,
  actions,
}) => {
  const state =
    useWorkspaceStore.getState();

  if (
    state.capabilities?.objectSelection === false
  ) {
    return createFailure(
      'Object selection is disabled.'
    );
  }

  const object =
    getLiveLayerObject(id);

  if (
    !canSelectWorkspaceLayerObject(
      object
    )
  ) {
    return createFailure(
      'Hidden or locked objects cannot be selected.'
    );
  }

  const previousIds =
    uniqueIds(
      state.selectedObjectIds
    );

  const wasSelected =
    previousIds.includes(id);

  const expectedIds =
    additive
      ? wasSelected
        ? previousIds.filter(
            (value) => value !== id
          )
        : [...previousIds, id]
      : [id];

  const result =
    additive
      ? executeAction(
          actions.toggleObjectSelection,
          id
        )
      : executeAction(
          actions.selectObject,
          id,
          false
        );

  if (result.ok === false) {
    return result;
  }

  const actualIds =
    uniqueIds(
      useWorkspaceStore
        .getState()
        .selectedObjectIds
    );

  const verified =
    actualIds.length ===
      expectedIds.length &&
    expectedIds.every(
      (value) =>
        actualIds.includes(value)
    );

  if (!verified) {
    return createFailure(
      'Object selection could not be verified.',
      'SELECTION_VERIFICATION_FAILED'
    );
  }

  const changed =
    previousIds.length !==
      actualIds.length ||
    previousIds.some(
      (value) =>
        !actualIds.includes(value)
    );

  return createSuccess(
    changed,
    {
      selectedIds:
        actualIds,

      verified: true,
    }
  );
};

// ============================================================
// 13. GROUP SELECTION
//
// Selects eligible objects from the filtered group.
// No layer record is created in Zustand.
// ============================================================

export const selectWorkspaceLayerGroup = ({
  layerId,
  objectIds,
  additive = false,
  actions,
}) => {
  const state =
    useWorkspaceStore.getState();

  if (
    state.initialized !== true ||
    state.capabilities?.objectSelection === false
  ) {
    return createFailure(
      'Workspace selection is unavailable.'
    );
  }

  const eligibleIds =
    uniqueIds(objectIds)
      .filter((id) => {
        const object =
          getLiveLayerObject(id);

        return (
          canSelectWorkspaceLayerObject(
            object
          ) &&
          object.layerId === layerId
        );
      });

  if (
    eligibleIds.length === 0
  ) {
    return createFailure(
      'This layer contains no selectable objects.'
    );
  }

  const previousIds =
    uniqueIds(
      state.selectedObjectIds
    );

  const expectedIds =
    additive
      ? uniqueIds([
          ...previousIds,
          ...eligibleIds,
        ])
      : eligibleIds;

  const result =
    executeAction(
      actions.selectObjects,
      eligibleIds,
      additive
    );

  if (result.ok === false) {
    return result;
  }

  const actualIds =
    uniqueIds(
      useWorkspaceStore
        .getState()
        .selectedObjectIds
    );

  const verified =
    actualIds.length ===
      expectedIds.length &&
    expectedIds.every(
      (id) =>
        actualIds.includes(id)
    );

  if (!verified) {
    return createFailure(
      'Layer selection could not be verified.',
      'GROUP_SELECTION_VERIFICATION_FAILED'
    );
  }

  const changed =
    previousIds.length !==
      actualIds.length ||
    previousIds.some(
      (id) =>
        !actualIds.includes(id)
    );

  return createSuccess(
    changed,
    {
      layerId,

      selectedIds:
        actualIds,

      verified: true,
    }
  );
};

// ============================================================
// 14. OBJECT VISIBILITY
// ============================================================

export const setWorkspaceLayerObjectVisibility = ({
  id,
  visible,
  actions,
}) => {
  if (
    typeof visible !== 'boolean'
  ) {
    return createFailure(
      'Invalid visibility value.'
    );
  }

  const object =
    getLiveLayerObject(id);

  if (!object) {
    return createFailure(
      'The object no longer exists.'
    );
  }

  if (
    object.visible === visible
  ) {
    return createSuccess(false);
  }

  const result =
    executeAction(
      actions.setObjectVisibility,
      id,
      visible
    );

  if (result.ok === false) {
    return result;
  }

  const actual =
    getLiveLayerObject(id);

  if (
    !actual ||
    actual.visible !== visible
  ) {
    return createFailure(
      'Visibility change could not be verified.'
    );
  }

  return createSuccess(
    true,
    {
      id,
      visible,
      verified: true,
    }
  );
};

// ============================================================
// 15. OBJECT LOCKING
// ============================================================

export const setWorkspaceLayerObjectLocked = ({
  id,
  locked,
  actions,
}) => {
  if (
    typeof locked !== 'boolean'
  ) {
    return createFailure(
      'Invalid locking value.'
    );
  }

  const object =
    getLiveLayerObject(id);

  if (!object) {
    return createFailure(
      'The object no longer exists.'
    );
  }

  if (
    object.locked === locked
  ) {
    return createSuccess(false);
  }

  const result =
    executeAction(
      actions.setObjectLocked,
      id,
      locked
    );

  if (result.ok === false) {
    return result;
  }

  const actual =
    getLiveLayerObject(id);

  if (
    !actual ||
    actual.locked !== locked
  ) {
    return createFailure(
      'Lock change could not be verified.'
    );
  }

  return createSuccess(
    true,
    {
      id,
      locked,
      verified: true,
    }
  );
};

// ============================================================
// 16. INLINE ICONS
// ============================================================

const ICON_PATHS = Object.freeze({
  layers:
    'M12 2 1 8l11 6 11-6L12 2zM3 11l9 5 9-5 2 1-11 6-11-6 2-1zm0 5 9 5 9-5 2 1-11 6-11-6 2-1z',

  cube:
    'M12 2 3 7v10l9 5 9-5V7l-9-5zm0 2.3L18 7.6l-6 3.3-6-3.3L12 4.3zM5 9.3l6 3.3v6.8l-6-3.3V9.3zm8 10.1v-6.8l6-3.3v6.8l-6 3.3z',

  ring:
    'M12 3a9 9 0 100 18 9 9 0 000-18zm0 4a5 5 0 110 10 5 5 0 010-10z',

  gem:
    'M5 3h14l4 6-11 13L1 9l4-6zm1 2L3.5 8h17L18 5H6zm-1 5 7 8 7-8H5z',

  setting:
    'M4 3h3v10h10V3h3v12l-8 7-8-7V3zm3 12 5 4 5-4H7z',

  plane:
    'M2 7 16 3l6 14-14 4L2 7zm3 1.5L9 18l10-2.8L15 5.5 5 8.5z',

  eye:
    'M12 4C6 4 2 8 0 12c2 4 6 8 12 8s10-4 12-8c-2-4-6-8-12-8zm0 2c4.5 0 8 2.8 9.8 6-1.8 3.2-5.3 6-9.8 6s-8-2.8-9.8-6C4 8.8 7.5 6 12 6zm0 2a4 4 0 100 8 4 4 0 000-8z',

  eyeOff:
    'm3 2 19 19-1.5 1.5L1.5 3.5 3 2zm9 2c6 0 10 4 12 8a18 18 0 01-4 5l-1.5-1.5A16 16 0 0021.8 12C20 8.8 16.5 6 12 6c-1 0-2 .1-3 .4L7.4 4.8A14 14 0 0112 4zM4 7l1.5 1.5A16 16 0 002.2 12c1.8 3.2 5.3 6 9.8 6 1.5 0 2.8-.3 4-.8l1.5 1.5A14 14 0 0112 20C6 20 2 16 0 12a18 18 0 014-5z',

  lock:
    'M12 2a5 5 0 00-5 5v3H4v12h16V10h-3V7a5 5 0 00-5-5zm-3 5a3 3 0 016 0v3H9V7zm-3 5h12v8H6z',

  unlock:
    'M12 2a5 5 0 00-5 5v3H4v12h16V10H9V7a3 3 0 016 0h2a5 5 0 00-5-5zM6 12h12v8H6z',

  chevron:
    'm9 5 7 7-7 7-1.5-1.5L13 12 7.5 6.5 9 5z',

  search:
    'M10 2a8 8 0 105 14.2l6 6 1.4-1.4-6-6A8 8 0 0010 2zm0 2a6 6 0 110 12 6 6 0 010-12z',

  close:
    'm6 4.6 6 6 6-6L19.4 6l-6 6 6 6-1.4 1.4-6-6-6 6L4.6 18l6-6-6-6L6 4.6z',

  plus:
    'M11 3h2v8h8v2h-8v8h-2v-8H3v-2h8V3z',

  trash:
    'M9 2h6l1 2h5v2H3V4h5l1-2zm-3 6h12l-1 14H7L6 8zm4 2v10h2V10h-2zm4 0v10h2V10h-2z',

  select:
    'M4 3v18l5-5 4 7 3-2-4-7h7L4 3z',

  collapse:
    'm5 15 7-7 7 7-1.4 1.4L12 10.8l-5.6 5.6L5 15z',

  expand:
    'm5 9 7 7 7-7-1.4-1.4-5.6 5.6-5.6-5.6L5 9z',

  check:
    'm3 12 6 6L21 6l-1.5-1.5L9 15 4.5 10.5 3 12z',

  info:
    'M12 2a10 10 0 100 20 10 10 0 000-20zm-1 5h2v2h-2zm0 4h2v6h-2z',
});

const LayerIcon = memo(
  function LayerIcon({
    name,
    size = 18,
    color = 'currentColor',
    rotation = 0,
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
          transform:
            `rotate(${rotation}deg)`,
        }}
      >
        <path
          d={
            ICON_PATHS[name] ??
            ICON_PATHS.layers
          }
        />
      </svg>
    );
  }
);

// ============================================================
// 17. ACCESSIBLE ICON ACTION
// ============================================================

const LayerActionButton = memo(
  function LayerActionButton({
    title,
    icon,
    disabled = false,
    color = 'default',
    onClick,
    pressed,
  }) {
    return (
      <Tooltip
        title={title}
        placement="top"
      >
        <span
          style={{
            display: 'inline-flex',
          }}
        >
          <IconButton
            size="small"
            color={color}
            disabled={disabled}
            aria-label={title}
            aria-pressed={pressed}
            onClick={onClick}
            sx={{
              width: 28,
              height: 28,
              p: 0.5,
              flexShrink: 0,
            }}
          >
            <LayerIcon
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
// 18. STATISTICS SUMMARY
// ============================================================

const WorkspaceLayerStatistics = memo(
  function WorkspaceLayerStatistics({
    statistics,
    layerCount,
  }) {
    const items = [
      {
        label: 'Layers',
        value: layerCount,
        color: 'primary.main',
      },
      {
        label: 'Objects',
        value: statistics.total,
        color: 'text.primary',
      },
      {
        label: 'Visible',
        value: statistics.visible,
        color: 'success.main',
      },
      {
        label: 'Locked',
        value: statistics.locked,
        color: 'warning.main',
      },
    ];

    return (
      <Box
        sx={{
          display: 'grid',

          gridTemplateColumns:
            'repeat(4, minmax(0, 1fr))',

          gap: 0.75,

          px: 1.25,
          py: 1,

          '@container (max-width: 240px)': {
            gridTemplateColumns:
              'repeat(2, minmax(0, 1fr))',
          },
        }}
      >
        {items.map((item) => (
          <Box
            key={item.label}
            sx={{
              p: 0.75,

              minWidth: 0,

              bgcolor:
                'action.hover',

              borderRadius: 1,

              textAlign: 'center',
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                color: item.color,
                fontWeight: 700,
                fontVariantNumeric:
                  'tabular-nums',
              }}
            >
              {item.value}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                fontSize: 10,
              }}
            >
              {item.label}
            </Typography>
          </Box>
        ))}
      </Box>
    );
  }
);

// ============================================================
// 19. INDIVIDUAL OBJECT ROW
//
// Subscribes to its own object and selection state.
// No independent object state is maintained.
// ============================================================

const WorkspaceLayerObjectRow = memo(
  function WorkspaceLayerObjectRow({
    id,
    layerColor,
    ready,
    config,
    onSelect,
    onVisibility,
    onLock,
  }) {
    const theme =
      useTheme();

    const objectSelector =
      useMemo(
        () =>
          createLayerObjectSelector(id),
        [id]
      );

    const selectionSelector =
      useMemo(
        () =>
          createLayerSelectionSelector(id),
        [id]
      );

    const object =
      useWorkspaceStore(
        objectSelector
      );

    const selected =
      useWorkspaceStore(
        selectionSelector
      );

    const normalized =
      useMemo(
        () =>
          normalizeWorkspaceLayerObject(
            object,
            id,
            selected
              ? [id]
              : EMPTY_ARRAY
          ),
        [
          object,
          id,
          selected,
        ]
      );

    if (!normalized) {
      return null;
    }

    const selectable =
      ready &&
      config.enableSelection &&
      canSelectWorkspaceLayerObject(
        normalized
      );

    const handleSelect =
      (event) => {
        if (!selectable) {
          return;
        }

        onSelect(
          id,
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey
        );
      };

    return (
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.5}
        data-workspace-layer-object={id}
        data-selected={
          selected ? 'true' : 'false'
        }
        sx={{
          minHeight: 36,

          pl: 3.5,
          pr: 0.75,

          borderLeft:
            '2px solid',

          borderColor:
            selected
              ? 'primary.main'
              : 'transparent',

          bgcolor:
            selected
              ? alpha(
                  theme.palette.primary.main,
                  theme.palette.mode === 'dark'
                    ? 0.16
                    : 0.09
                )
              : 'transparent',

          '&:hover': {
            bgcolor:
              selected
                ? alpha(
                    theme.palette.primary.main,
                    0.18
                  )
                : 'action.hover',
          },
        }}
      >
        <Box
          component="button"
          type="button"
          disabled={!selectable}
          aria-pressed={selected}
          aria-label={
            `Select ${normalized.name}`
          }
          onClick={handleSelect}
          sx={{
            display: 'flex',

            alignItems: 'center',

            gap: 0.75,

            flex: 1,

            minWidth: 0,

            p: 0.5,

            border: 0,

            bgcolor: 'transparent',

            color: 'text.primary',

            textAlign: 'left',

            cursor:
              selectable
                ? 'pointer'
                : 'default',

            opacity:
              normalized.visible
                ? 1
                : 0.55,

            '&:focus-visible': {
              outline:
                `2px solid ${theme.palette.primary.main}`,

              outlineOffset: -2,

              borderRadius: 1,
            },
          }}
        >
          <LayerIcon
            name="cube"
            size={15}
            color={layerColor}
          />

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <Typography
              noWrap
              component="span"
              sx={{
                display: 'block',

                fontSize: 11,

                fontWeight:
                  selected
                    ? 700
                    : 500,
              }}
            >
              {normalized.name}
            </Typography>

            {config.showObjectTypes && (
              <Typography
                noWrap
                component="span"
                color="text.secondary"
                sx={{
                  display: 'block',
                  fontSize: 9,
                  textTransform:
                    'capitalize',
                }}
              >
                {normalized.type}
              </Typography>
            )}
          </Box>

          {selected && (
            <LayerIcon
              name="check"
              size={13}
              color={
                theme.palette.primary.main
              }
            />
          )}
        </Box>

        <LayerActionButton
          title={
            normalized.visible
              ? `Hide ${normalized.name}`
              : `Show ${normalized.name}`
          }
          icon={
            normalized.visible
              ? 'eye'
              : 'eyeOff'
          }
          pressed={
            normalized.visible
          }
          disabled={
            !ready ||
            !config.enableVisibility
          }
          onClick={() =>
            onVisibility(
              id,
              !normalized.visible
            )
          }
        />

        <LayerActionButton
          title={
            normalized.locked
              ? `Unlock ${normalized.name}`
              : `Lock ${normalized.name}`
          }
          icon={
            normalized.locked
              ? 'lock'
              : 'unlock'
          }
          color={
            normalized.locked
              ? 'warning'
              : 'default'
          }
          pressed={
            normalized.locked
          }
          disabled={
            !ready ||
            !config.enableLocking
          }
          onClick={() =>
            onLock(
              id,
              !normalized.locked
            )
          }
        />
      </Stack>
    );
  }
);

// ============================================================
// 20. LAYER GROUP
// ============================================================

const WorkspaceLayerGroup = memo(
  function WorkspaceLayerGroup({
    layer,
    expanded,
    ready,
    config,
    reducedMotion,
    onToggle,
    onGroupSelect,
    onObjectSelect,
    onVisibility,
    onLock,
  }) {
    const theme =
      useTheme();

    const objects =
      layer.filteredObjects ??
      layer.objects;

    const selectableIds =
      useMemo(
        () =>
          objects
            .filter(
              canSelectWorkspaceLayerObject
            )
            .map(
              (object) => object.id
            ),
        [objects]
      );

    const selectedCount =
      layer.statistics.selected;

    const allSelected =
      selectableIds.length > 0 &&
      objects
        .filter(
          canSelectWorkspaceLayerObject
        )
        .every(
          (object) => object.selected
        );

    return (
      <Box
        component="section"
        aria-label={layer.name}
        data-workspace-layer={layer.id}
        sx={{
          borderBottom:
            '1px solid',

          borderColor:
            'divider',
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.5}
          sx={{
            minHeight: 38,

            px: 0.75,

            bgcolor:
              alpha(
                layer.color,
                theme.palette.mode === 'dark'
                  ? 0.045
                  : 0.025
              ),
          }}
        >
          <IconButton
            size="small"
            aria-label={
              expanded
                ? `Collapse ${layer.name}`
                : `Expand ${layer.name}`
            }
            aria-expanded={expanded}
            onClick={() =>
              onToggle(layer.id)
            }
            sx={{
              width: 24,
              height: 24,
            }}
          >
            <LayerIcon
              name="chevron"
              size={13}
              rotation={
                expanded ? 90 : 0
              }
            />
          </IconButton>

          <Box
            sx={{
              width: 25,
              height: 25,

              display: 'grid',
              placeItems: 'center',

              borderRadius: 0.75,

              bgcolor:
                alpha(
                  layer.color,
                  0.12
                ),
            }}
          >
            <LayerIcon
              name={layer.icon}
              size={16}
              color={layer.color}
            />
          </Box>

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <Typography
              noWrap
              sx={{
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {layer.name}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: 'block',
                fontSize: 9,
              }}
            >
              {layer.statistics.visible}{' '}
              visible

              {selectedCount > 0 &&
                ` · ${selectedCount} selected`}
            </Typography>
          </Box>

          {config.showObjectCounts && (
            <Chip
              size="small"
              label={
                objects.length ===
                  layer.objects.length
                  ? layer.objects.length
                  : `${objects.length}/${layer.objects.length}`
              }
              sx={{
                height: 19,
                fontSize: 10,
              }}
            />
          )}

          {config.enableGroupSelection && (
            <LayerActionButton
              title={
                `Select eligible displayed objects in ${layer.name}`
              }
              icon={
                allSelected
                  ? 'check'
                  : 'select'
              }
              color={
                allSelected
                  ? 'primary'
                  : 'default'
              }
              disabled={
                !ready ||
                !config.enableSelection ||
                selectableIds.length === 0
              }
              onClick={(event) =>
                onGroupSelect(
                  layer.id,
                  selectableIds,
                  event.ctrlKey ||
                  event.metaKey ||
                  event.shiftKey
                )
              }
            />
          )}
        </Stack>

        <Collapse
          in={expanded}
          timeout={
            reducedMotion
              ? 0
              : 'auto'
          }
          unmountOnExit
        >
          <Box>
            {objects.length > 0 ? (
              objects.map(
                (object) => (
                  <WorkspaceLayerObjectRow
                    key={object.id}
                    id={object.id}
                    layerColor={layer.color}
                    ready={ready}
                    config={config}
                    onSelect={onObjectSelect}
                    onVisibility={onVisibility}
                    onLock={onLock}
                  />
                )
              )
            ) : (
              <Typography
                variant="caption"
                color="text.disabled"
                sx={{
                  display: 'block',
                  pl: 4,
                  py: 1,
                }}
              >
                No preview objects
              </Typography>
            )}
          </Box>
        </Collapse>
      </Box>
    );
  }
);

// ============================================================
// 21. EMPTY STATE
// ============================================================

const WorkspaceLayersEmptyState = memo(
  function WorkspaceLayersEmptyState({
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
          flex: 1,
          minHeight: 120,
          p: 2,
          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            width: 48,
            height: 48,

            display: 'grid',
            placeItems: 'center',

            bgcolor: 'action.hover',

            borderRadius: 2,

            color: 'text.disabled',
          }}
        >
          <LayerIcon
            name={
              filtered
                ? 'search'
                : 'layers'
            }
            size={26}
          />
        </Box>

        <Typography
          variant="subtitle2"
          color="text.secondary"
          sx={{
            fontSize: 12,
          }}
        >
          {filtered
            ? 'No matching objects'
            : 'No preview layers'}
        </Typography>

        <Typography
          variant="caption"
          color="text.disabled"
        >
          {filtered
            ? 'Try a different search or filter.'
            : message}
        </Typography>

        {filtered && (
          <Button
            size="small"
            onClick={onClear}
          >
            Clear filters
          </Button>
        )}
      </Stack>
    );
  }
);

// ============================================================
// 22. MAIN WORKSPACE LAYERS COMPONENT
// ============================================================

export const WorkspaceLayers = memo(
  function WorkspaceLayers({
    options = EMPTY_OBJECT,

    disabled = false,

    collapsed,

    className,

    sx,

    onCollapsedChange,

    onObjectSelect,

    onLayerSelect,

    onObjectVisibilityChange,

    onObjectLockChange,

    onActionError,
  }) {
    const theme =
      useTheme();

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
          resolveWorkspaceLayersConfig(
            options
          ),
        [options]
      );

    // Local UI state only.
    // Object state remains in Zustand.

    const [
      search,
      setSearch,
    ] = useState('');

    const [
      filter,
      setFilter,
    ] = useState(
      config.defaultFilter
    );

    const [
      internalCollapsed,
      setInternalCollapsed,
    ] = useState(
      config.defaultCollapsed
    );

    const [
      expandedLayers,
      setExpandedLayers,
    ] = useState(
      () =>
        new Set(
          config.defaultExpanded
            ? WORKSPACE_LAYER_DEFINITIONS.map(
                (layer) => layer.id
              )
            : []
        )
    );

    const [
      feedback,
      setFeedback,
    ] = useState(null);

    const isCollapsed =
      typeof collapsed === 'boolean'
        ? collapsed
        : internalCollapsed;

    const reducedMotion =
      tokens?.accessibility?.reducedMotion === true ||
      tokens?.transitions?.reducedMotion === true;

    const ready =
      initialized &&
      workspace.enabled === true &&
      workspace.ready === true &&
      config.enabled &&
      !disabled;

    const effectiveConfig =
      useMemo(
        () => ({
          ...config,

          enableSelection:
            config.enableSelection &&
            capabilities.objectSelection !== false,

          enableVisibility:
            config.enableVisibility &&
            capabilities.objectVisibility !== false,

          enableLocking:
            config.enableLocking &&
            capabilities.objectLocking !== false,
        }),
        [
          config,
          capabilities.objectSelection,
          capabilities.objectVisibility,
          capabilities.objectLocking,
        ]
      );

    // ======================================================
    // DERIVED DATA
    // ======================================================

    const derived =
      useMemo(
        () =>
          deriveWorkspaceLayers({
            objectsById,
            objectIds,
            selectedObjectIds,

            showEmptyLayers:
              config.showEmptyLayers,
          }),
        [
          objectsById,
          objectIds,
          selectedObjectIds,
          config.showEmptyLayers,
        ]
      );

    const filteredLayers =
      useMemo(
        () =>
          filterWorkspaceLayers(
            derived.layers,
            {
              search,
              filter,

              showEmptyLayers:
                config.showEmptyLayers,
            }
          ),
        [
          derived.layers,
          search,
          filter,
          config.showEmptyLayers,
        ]
      );

    const isFiltered =
      search.trim().length > 0 ||
      filter !== 'all';

    const displayedObjectCount =
      useMemo(
        () =>
          filteredLayers.reduce(
            (total, layer) =>
              total +
              layer.filteredCount,
            0
          ),
        [filteredLayers]
      );

    // ======================================================
    // FEEDBACK CLEANUP
    // ======================================================

    useEffect(() => {
      if (!feedback) {
        return undefined;
      }

      const timeout =
        setTimeout(
          () =>
            setFeedback(null),
          5000
        );

      return () =>
        clearTimeout(timeout);
    }, [feedback]);

    // ======================================================
    // SELECTION SYNCHRONIZATION
    //
    // Expand the primary object's group when
    // selection changes in another component.
    // ======================================================

    const primaryObjectLayerId =
      primarySelectedObjectId
        ? resolveWorkspaceObjectLayer(
            objectsById[
              primarySelectedObjectId
            ]
          )
        : null;

    useEffect(() => {
      if (
        !primaryObjectLayerId
      ) {
        return;
      }

      setExpandedLayers(
        (previous) => {
          if (
            previous.has(
              primaryObjectLayerId
            )
          ) {
            return previous;
          }

          const next =
            new Set(previous);

          next.add(
            primaryObjectLayerId
          );

          return next;
        }
      );
    }, [
      primarySelectedObjectId,
      primaryObjectLayerId,
    ]);

    // ======================================================
    // FEEDBACK HANDLER
    // ======================================================

    const reportResult =
      useCallback(
        (
          action,
          result,
          details = EMPTY_OBJECT
        ) => {
          if (
            result?.ok !== true
          ) {
            setFeedback({
              severity: 'error',

              message:
                result?.message ||
                'Workspace operation failed.',
            });

            safeInvoke(
              onActionError,
              {
                action,
                result,
                ...details,
              }
            );
          }

          return result;
        },
        [onActionError]
      );

    // ======================================================
    // PANEL COLLAPSE
    // ======================================================

    const handleCollapse =
      useCallback(() => {
        const next =
          !isCollapsed;

        if (
          typeof collapsed !== 'boolean'
        ) {
          setInternalCollapsed(next);
        }

        safeInvoke(
          onCollapsedChange,
          next
        );
      }, [
        isCollapsed,
        collapsed,
        onCollapsedChange,
      ]);

    // ======================================================
    // GROUP EXPANSION
    // ======================================================

    const handleToggleLayer =
      useCallback((id) => {
        setExpandedLayers(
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

    const handleExpandAll =
      useCallback(() => {
        setExpandedLayers(
          new Set(
            WORKSPACE_LAYER_DEFINITIONS.map(
              (layer) => layer.id
            )
          )
        );
      }, []);

    const handleCollapseAll =
      useCallback(() => {
        setExpandedLayers(
          new Set()
        );
      }, []);

    const handleClearFilters =
      useCallback(() => {
        setSearch('');
        setFilter('all');
      }, []);

    // ======================================================
    // OBJECT SELECTION
    // ======================================================

    const handleObjectSelect =
      useCallback(
        (
          id,
          additive = false
        ) => {
          if (
            !ready ||
            !effectiveConfig.enableSelection
          ) {
            return;
          }

          const result =
            selectWorkspaceLayerObject({
              id,
              additive,
              actions,
            });

          reportResult(
            'select-object',
            result,
            { id }
          );

          if (
            result.ok === true
          ) {
            safeInvoke(
              onObjectSelect,
              {
                id,
                additive,

                selectedIds:
                  result.selectedIds,
              }
            );
          }
        },
        [
          ready,
          effectiveConfig.enableSelection,
          actions,
          reportResult,
          onObjectSelect,
        ]
      );

    // ======================================================
    // GROUP SELECTION
    // ======================================================

    const handleGroupSelect =
      useCallback(
        (
          layerId,
          ids,
          additive = false
        ) => {
          if (
            !ready ||
            !effectiveConfig.enableSelection ||
            !effectiveConfig.enableGroupSelection
          ) {
            return;
          }

          const result =
            selectWorkspaceLayerGroup({
              layerId,

              objectIds: ids,

              additive,

              actions,
            });

          reportResult(
            'select-layer-group',
            result,
            { layerId }
          );

          if (
            result.ok === true
          ) {
            safeInvoke(
              onLayerSelect,
              {
                layerId,
                additive,

                selectedIds:
                  result.selectedIds,

                derived: true,
              }
            );
          }
        },
        [
          ready,
          effectiveConfig.enableSelection,
          effectiveConfig.enableGroupSelection,
          actions,
          reportResult,
          onLayerSelect,
        ]
      );

    // ======================================================
    // VISIBILITY CONTROL
    // ======================================================

    const handleVisibility =
      useCallback(
        (
          id,
          visible
        ) => {
          if (
            !ready ||
            !effectiveConfig.enableVisibility
          ) {
            return;
          }

          const result =
            setWorkspaceLayerObjectVisibility({
              id,
              visible,
              actions,
            });

          reportResult(
            'visibility',
            result,
            { id }
          );

          if (
            result.ok === true &&
            result.changed
          ) {
            safeInvoke(
              onObjectVisibilityChange,
              {
                id,
                visible,
              }
            );
          }
        },
        [
          ready,
          effectiveConfig.enableVisibility,
          actions,
          reportResult,
          onObjectVisibilityChange,
        ]
      );

    // ======================================================
    // LOCK CONTROL
    // ======================================================

    const handleLock =
      useCallback(
        (
          id,
          locked
        ) => {
          if (
            !ready ||
            !effectiveConfig.enableLocking
          ) {
            return;
          }

          const result =
            setWorkspaceLayerObjectLocked({
              id,
              locked,
              actions,
            });

          reportResult(
            'locking',
            result,
            { id }
          );

          if (
            result.ok === true &&
            result.changed
          ) {
            safeInvoke(
              onObjectLockChange,
              {
                id,
                locked,
              }
            );
          }
        },
        [
          ready,
          effectiveConfig.enableLocking,
          actions,
          reportResult,
          onObjectLockChange,
        ]
      );

    // ======================================================
    // RENDER
    // ======================================================

    return (
      <Box
        component="section"
        aria-label="CAD Workspace Layers"
        className={className}
        data-workspace-layers="true"
        data-derived-layers="true"
        sx={{
          display: 'flex',

          flexDirection: 'column',

          width: '100%',

          height:
            isCollapsed
              ? 'auto'
              : '100%',

          minWidth: 0,
          minHeight: 0,

          overflow: 'hidden',

          containerType:
            'inline-size',

          bgcolor:
            getWorkspaceToken(
              tokens,
              'surfaces.panel',
              theme.palette.background.paper
            ),

          ...sx,
        }}
      >
        {/* Panel header */}

        <Stack
          direction="row"
          alignItems="center"
          spacing={0.75}
          sx={{
            px: 1.25,
            py: 0.75,
            minHeight: 42,
          }}
        >
          <LayerIcon
            name="layers"
            size={19}
            color={
              theme.palette.primary.main
            }
          />

          <Typography
            variant="subtitle2"
            sx={{
              flex: 1,
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            Layers
          </Typography>

          <Chip
            label={
              derived.layerCount
            }
            size="small"
            variant="outlined"
            sx={{
              height: 20,
              fontSize: 10,
            }}
          />

          {config.showManagementControls && (
            <>
              <LayerActionButton
                title="Layer creation is not implemented"
                icon="plus"
                disabled
              />

              <LayerActionButton
                title="Layer deletion is not implemented"
                icon="trash"
                disabled
              />
            </>
          )}

          <LayerActionButton
            title={
              isCollapsed
                ? 'Expand Layers panel'
                : 'Collapse Layers panel'
            }
            icon={
              isCollapsed
                ? 'expand'
                : 'collapse'
            }
            onClick={
              handleCollapse
            }
          />
        </Stack>

        <Divider />

        {!isCollapsed && (
          <>
            {/* Statistics */}

            {config.showStatistics && (
              <WorkspaceLayerStatistics
                statistics={
                  derived.statistics
                }
                layerCount={
                  derived.layerCount
                }
              />
            )}

            {/* Search and filtering */}

            {(
              config.showSearch ||
              config.showFilters
            ) && (
              <Stack
                spacing={0.75}
                sx={{
                  px: 1.25,
                  pb: 1,
                  pt: 0.5,
                }}
              >
                {config.showSearch && (
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Search layers or objects"
                    value={search}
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
                        'Search layers and objects',

                      maxLength:
                        config.maximumSearchLength,

                      autoComplete: 'off',
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment
                          position="start"
                        >
                          <LayerIcon
                            name="search"
                            size={15}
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
                              aria-label="Clear layer search"
                              onClick={() =>
                                setSearch('')
                              }
                            >
                              <LayerIcon
                                name="close"
                                size={13}
                              />
                            </IconButton>
                          </InputAdornment>
                        ) : null,
                    }}
                    sx={{
                      '& .MuiInputBase-input': {
                        fontSize: 11,
                        py: 0.9,
                      },
                    }}
                  />
                )}

                {config.showFilters && (
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Filter objects"
                    value={filter}
                    onChange={(event) => {
                      const value =
                        event.target.value;

                      if (
                        Object.values(
                          WORKSPACE_LAYER_FILTERS
                        ).includes(value)
                      ) {
                        setFilter(value);
                      }
                    }}
                    sx={{
                      '& .MuiInputBase-input': {
                        fontSize: 11,
                        py: 0.9,
                      },

                      '& .MuiInputLabel-root': {
                        fontSize: 12,
                      },
                    }}
                  >
                    <MenuItem value="all">
                      All objects
                    </MenuItem>

                    <MenuItem value="visible">
                      Visible objects
                    </MenuItem>

                    <MenuItem value="hidden">
                      Hidden objects
                    </MenuItem>

                    <MenuItem value="locked">
                      Locked objects
                    </MenuItem>

                    <MenuItem value="unlocked">
                      Unlocked objects
                    </MenuItem>

                    <MenuItem value="selected">
                      Selected objects
                    </MenuItem>
                  </TextField>
                )}
              </Stack>
            )}

            {/* Group controls */}

            <Stack
              direction="row"
              alignItems="center"
              spacing={0.25}
              sx={{
                px: 1.25,
                py: 0.5,

                borderTop:
                  '1px solid',

                borderBottom:
                  '1px solid',

                borderColor:
                  'divider',
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  flex: 1,
                  fontSize: 10,
                }}
              >
                {displayedObjectCount} of{' '}
                {derived.statistics.total}{' '}
                objects
              </Typography>

              <LayerActionButton
                title="Expand all layer groups"
                icon="expand"
                onClick={
                  handleExpandAll
                }
              />

              <LayerActionButton
                title="Collapse all layer groups"
                icon="collapse"
                onClick={
                  handleCollapseAll
                }
              />
            </Stack>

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

            {/* Initialization */}

            {!initialized ? (
              <Alert
                severity="info"
                sx={{
                  m: 1,
                  fontSize: 11,
                }}
              >
                Waiting for workspace
                initialization.
              </Alert>
            ) : (
              <Box
                sx={{
                  flex: 1,
                  minHeight: 0,

                  overflowY: 'auto',
                  overflowX: 'hidden',

                  scrollbarWidth: 'thin',
                }}
              >
                {derived.staleObjectIds.length > 0 && (
                  <Alert
                    severity="warning"
                    sx={{
                      m: 0.75,
                      fontSize: 11,
                    }}
                  >
                    Stale object identifiers
                    were excluded from the
                    Layers panel.
                  </Alert>
                )}

                {filteredLayers.length > 0 ? (
                  filteredLayers.map(
                    (layer) => (
                      <WorkspaceLayerGroup
                        key={layer.id}
                        layer={layer}
                        expanded={
                          expandedLayers.has(
                            layer.id
                          )
                        }
                        ready={ready}
                        config={effectiveConfig}
                        reducedMotion={reducedMotion}
                        onToggle={
                          handleToggleLayer
                        }
                        onGroupSelect={
                          handleGroupSelect
                        }
                        onObjectSelect={
                          handleObjectSelect
                        }
                        onVisibility={
                          handleVisibility
                        }
                        onLock={
                          handleLock
                        }
                      />
                    )
                  )
                ) : (
                  <WorkspaceLayersEmptyState
                    filtered={isFiltered}
                    message={
                      config.emptyMessage
                    }
                    onClear={
                      handleClearFilters
                    }
                  />
                )}
              </Box>
            )}

            {/* Panel footer */}

            {config.showFooter && (
              <>
                <Divider />

                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={0.75}
                  sx={{
                    px: 1.25,
                    py: 0.75,
                  }}
                >
                  <LayerIcon
                    name="info"
                    size={13}
                    color={
                      theme.palette.text.secondary
                    }
                  />

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      fontSize: 10,
                      flex: 1,
                    }}
                  >
                    Derived preview layers
                  </Typography>

                  <Tooltip
                    title="Layer creation, deletion, reordering and persistence are not implemented."
                  >
                    <Box>
                      <LayerIcon
                        name="lock"
                        size={13}
                        color={
                          theme.palette.text.disabled
                        }
                      />
                    </Box>
                  </Tooltip>
                </Stack>
              </>
            )}
          </>
        )}
      </Box>
    );
  }
);

WorkspaceLayers.displayName =
  'WorkspaceLayers';

// ============================================================
// 23. CONFIGURATION VALIDATION
// ============================================================

export const validateWorkspaceLayersConfig = (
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
        'Invalid workspace layers configuration.',
      ],

      warnings,
    };
  }

  if (
    !Number.isInteger(
      config.maximumSearchLength
    ) ||
    config.maximumSearchLength < 1 ||
    config.maximumSearchLength > 120
  ) {
    errors.push(
      'Invalid maximum search length.'
    );
  }

  if (
    !Object.values(
      WORKSPACE_LAYER_FILTERS
    ).includes(
      config.defaultFilter
    )
  ) {
    errors.push(
      'Invalid default layer filter.'
    );
  }

  if (
    config.enableGroupSelection &&
    !config.enableSelection
  ) {
    warnings.push(
      'Group selection requires object selection.'
    );
  }

  const ids =
    WORKSPACE_LAYER_DEFINITIONS.map(
      (layer) => layer.id
    );

  if (
    new Set(ids).size !==
    ids.length
  ) {
    errors.push(
      'Duplicate layer definition identifiers.'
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
// 24. INTEGRATION DIAGNOSTICS
// ============================================================

export const getWorkspaceLayersDiagnostics = (
  options = EMPTY_OBJECT
) => {
  const state =
    useWorkspaceStore.getState();

  const config =
    resolveWorkspaceLayersConfig(
      options
    );

  const validation =
    validateWorkspaceLayersConfig(
      config
    );

  const derived =
    deriveWorkspaceLayers({
      objectsById:
        state.objectsById ??
        EMPTY_OBJECT,

      objectIds:
        state.objectIds ??
        EMPTY_ARRAY,

      selectedObjectIds:
        state.selectedObjectIds ??
        EMPTY_ARRAY,

      showEmptyLayers:
        config.showEmptyLayers,
    });

  const requiredActions = [
    'selectObject',
    'selectObjects',
    'toggleObjectSelection',
    'setObjectVisibility',
    'setObjectLocked',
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

  if (
    derived.staleObjectIds.length > 0
  ) {
    warnings.push(
      'Stale registry object identifiers detected.'
    );
  }

  if (
    derived.staleSelectedIds.length > 0
  ) {
    warnings.push(
      'Stale selected object identifiers detected.'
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
    'Layer groups are derived from preview objects.'
  );

  warnings.push(
    'Layer classification rules are provisional.'
  );

  warnings.push(
    'Centralized selection action signatures require verification.'
  );

  warnings.push(
    'Persistent layer management is not implemented.'
  );

  warnings.push(
    'WorkspacePage integration and runtime verification remain pending.'
  );

  return {
    version:
      WORKSPACE_LAYERS_VERSION,

    status:
      errors.length > 0
        ? 'invalid'
        : 'warning',

    initialized:
      state.initialized === true,

    configuration:
      config,

    validation,

    coordinateSystem: {
      handedness: 'right',
      upAxis: 'Y',
      lengthUnit: 'mm',
      angleUnit: 'rad',
    },

    statistics: {
      ...derived.statistics,

      layers:
        derived.layerCount,
    },

    layers:
      derived.layers.map(
        (layer) => ({
          id: layer.id,
          name: layer.name,
          color: layer.color,

          statistics:
            layer.statistics,

          derived: true,
          persistent: false,
        })
      ),

    staleObjectIds:
      derived.staleObjectIds,

    staleSelectedIds:
      derived.staleSelectedIds,

    actions:
      actionAvailability,

    features: {
      derivedLayers: true,
      layerGrouping: true,
      layerSearch: true,
      objectFiltering: true,
      layerStatistics: true,
      groupExpansion: true,
      panelCollapse: true,
      objectSelection: true,
      groupSelection: true,
      multipleSelection: true,
      selectionSynchronization: true,
      objectVisibility: true,
      objectLocking: true,
      lockedObjectProtection: true,
      hiddenObjectSelectionProtection: true,
      centralizedTheme: true,
      keyboardAccessibility: true,

      independentObjectRegistry: false,
      persistentLayerState: false,
      layerCreation: false,
      layerDeletion: false,
      layerReordering: false,
      layerReassignment: false,
      layerVisibilityBatchMutation: false,
      layerLockingBatchMutation: false,
      directGeometryMutation: false,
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

export default WorkspaceLayers;
